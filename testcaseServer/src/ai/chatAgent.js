import { completeWithGroq, DEFAULT_GROQ_MODEL } from "./groqClient.js";
import { buildChatPrompt } from "./promptBuilder.js";

export const answerWithAI = async ({ project, memory, history, message }) => {
  const content = await completeWithGroq({ messages: buildChatPrompt({ project, memory, history, message }) });
  if (content) return { model: process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL, content };
  return {
    model: "local-fallback",
    content: `For **${project.projectName}**, start by defining the observable behavior and its expected result. For the question “${message.slice(0, 500)}”, consider a success case, invalid input, boundary values, and dependency failure; assert both the returned result and important side effects. The repository context currently includes ${project.detectedTechnologies?.join(", ") || "no detected technologies"}. Configure GROQ_API_KEY to enable project-aware AI responses.`
  };
};
