import Chat from "../models/Chat.js";
import { answerWithAI } from "../ai/chatAgent.js";
import { retrieveSimilarMemory } from "../embeddings/memoryService.js";
import { ApiError } from "../utils/ApiError.js";
import { getProjectForUser } from "./projectService.js";

export const createChatResponse = async (userId, input) => {
  const project = await getProjectForUser(userId, input.projectId);
  const [memory, recent] = await Promise.all([
    retrieveSimilarMemory({ projectId: project._id, query: input.message }),
    Chat.find({ projectId: project._id }).sort({ createdAt: -1 }).limit(8).lean()
  ]);
  const history = recent.reverse();
  const answer = await answerWithAI({ project, memory, history, message: input.message });
  try {
    return await Chat.create({
      projectId: project._id,
      userMessage: input.message,
      assistantMessage: answer.content
    });
  } catch (error) {
    throw new ApiError(500, "Could not save the assistant conversation");
  }
};
