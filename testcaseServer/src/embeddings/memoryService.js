import Embedding from "../models/Embedding.js";
import { cosineSimilarity, createEmbedding } from "./vector.js";

export const storeGenerationEmbedding = async ({ projectId, generation }) => {
  return Embedding.create({
    projectId,
    embedding: createEmbedding(`${generation.testingGoal}\n${generation.generatedContent}`),
    content: generation.generatedContent,
    metadata: {
      source: "generation",
      generationId: generation._id,
      generationType: generation.generationType,
      qualityScore: generation.qualityScore
    }
  });
};

export const retrieveSimilarMemory = async ({ projectId, query, limit = 4 }) => {
  const queryVector = createEmbedding(query);
  const embeddings = await Embedding.find({ projectId }).sort({ createdAt: -1 }).limit(100).lean();
  return embeddings
    .map((item) => ({
      content: item.content,
      metadata: item.metadata,
      score: cosineSimilarity(queryVector, item.embedding || [])
    }))
    .sort((left, right) => right.score - left.score)
    .slice(0, Math.max(0, limit));
};
