import mongoose from "mongoose";
import Generation from "../models/Generation.js";
import { generateTestsWithAI } from "../ai/testGenerator.js";
import { retrieveSimilarMemory, storeGenerationEmbedding } from "../embeddings/memoryService.js";
import { ApiError } from "../utils/ApiError.js";
import { getProjectForUser } from "./projectService.js";

const calculateQualityScore = (content, feedback = {}) => {
  const text = String(content || "");
  let score = 35;
  for (const section of [/test strategy/i, /test cases/i, /mock data/i, /assertions/i, /edge cases/i]) {
    if (section.test(text)) score += 7;
  }
  if (/\b(expect|assert|should\s+return|expected result)\b/i.test(text)) score += 8;
  if (/```/.test(text)) score += 7;
  score += Math.min(10, Math.floor(text.length / 500));
  if (feedback.status === "approved") score += 8;
  if (feedback.status === "rejected") score -= 15;
  if (feedback.rating) score += (feedback.rating - 3) * 4;
  return Math.max(0, Math.min(100, Math.round(score)));
};

export const generateTests = async (userId, input) => {
  const project = await getProjectForUser(userId, input.projectId);
  const query = [input.testingGoal, input.instructions, input.codeSnippet].filter(Boolean).join("\n");
  const memory = await retrieveSimilarMemory({ projectId: project._id, query });
  const result = await generateTestsWithAI({ project, memory, input });
  const generation = await Generation.create({
    projectId: project._id,
    generationType: input.generationType || "unit",
    testingGoal: input.testingGoal,
    generatedContent: result.content,
    qualityScore: calculateQualityScore(result.content),
    metadata: { model: result.model, usedMemoryCount: memory.length }
  });
  await storeGenerationEmbedding({ projectId: project._id, generation });
  return generation;
};

export const regenerateTests = async (userId, input) => {
  if (!mongoose.isValidObjectId(input.generationId)) {
    throw new ApiError(404, "Generation not found");
  }
  const previous = await Generation.findById(input.generationId);
  if (!previous) throw new ApiError(404, "Generation not found");
  await getProjectForUser(userId, previous.projectId);
  const instructions = [
    "Improve the prior draft: add meaningful missing edge cases, precise expected outcomes, and non-duplicative assertions.",
    input.instructions,
    `Prior draft for context:\n${previous.generatedContent}`
  ].filter(Boolean).join("\n\n");
  return generateTests(userId, {
    projectId: previous.projectId.toString(),
    generationType: previous.generationType,
    testingGoal: previous.testingGoal,
    codeSnippet: previous.generatedContent,
    instructions
  });
};

export const updateGenerationFeedback = async ({ userId, generationId, feedback }) => {
  if (!mongoose.isValidObjectId(generationId)) throw new ApiError(404, "Generation not found");
  const generation = await Generation.findById(generationId);
  if (!generation) throw new ApiError(404, "Generation not found");
  await getProjectForUser(userId, generation.projectId);

  const status = feedback.status ?? generation.feedback.status;
  if (!["pending", "approved", "rejected"].includes(status)) {
    throw new ApiError(400, "Feedback status must be pending, approved, or rejected");
  }
  const rating = feedback.rating === undefined ? generation.feedback.rating : Number(feedback.rating);
  if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
    throw new ApiError(400, "Feedback rating must be an integer from 1 to 5");
  }
  generation.feedback = {
    status,
    rating,
    notes: String(feedback.notes ?? generation.feedback.notes ?? "").slice(0, 2000)
  };
  generation.qualityScore = calculateQualityScore(generation.generatedContent, generation.feedback);
  await generation.save();
  return generation;
};
