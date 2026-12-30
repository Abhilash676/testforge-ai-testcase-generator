import { containsPromptInjection, isLikelyGithubUrl, sanitizeText } from "../utils/security.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fail = (errors) => ({ ok: false, errors });
const pass = (value) => ({ ok: true, value });

export const signupValidator = (body) => {
  const name = sanitizeText(body.name || "");
  const email = sanitizeText(body.email || "").toLowerCase();
  const password = String(body.password || "");
  const errors = [];
  if (!name) errors.push({ field: "name", message: "Name is required" });
  if (!emailPattern.test(email)) errors.push({ field: "email", message: "A valid email is required" });
  if (password.length < 8) errors.push({ field: "password", message: "Password must be at least 8 characters" });
  return errors.length ? fail(errors) : pass({ name, email, password });
};

export const loginValidator = (body) => {
  const email = sanitizeText(body.email || "").toLowerCase();
  const password = String(body.password || "");
  const errors = [];
  if (!emailPattern.test(email)) errors.push({ field: "email", message: "A valid email is required" });
  if (!password) errors.push({ field: "password", message: "Password is required" });
  return errors.length ? fail(errors) : pass({ email, password });
};

export const projectValidator = (body) => {
  const projectName = sanitizeText(body.projectName || "");
  const repositoryUrl = sanitizeText(body.repositoryUrl || "");
  const errors = [];
  if (!projectName) errors.push({ field: "projectName", message: "Project name is required" });
  if (projectName.length > 120) errors.push({ field: "projectName", message: "Project name must be 120 characters or fewer" });
  if (repositoryUrl && !isLikelyGithubUrl(repositoryUrl)) errors.push({ field: "repositoryUrl", message: "Repository URL must point to a GitHub owner/repository" });
  return errors.length ? fail(errors) : pass({ projectName, repositoryUrl });
};

export const githubImportValidator = (body) => {
  const projectId = String(body.projectId || "").trim();
  const repositoryUrl = sanitizeText(body.repositoryUrl || "");
  const branch = sanitizeText(body.branch || "main");
  const errors = [];
  if (!/^[a-f\d]{24}$/i.test(projectId)) errors.push({ field: "projectId", message: "A valid project id is required" });
  if (!isLikelyGithubUrl(repositoryUrl)) errors.push({ field: "repositoryUrl", message: "A valid GitHub repository URL is required" });
  if (!branch || branch.length > 200) errors.push({ field: "branch", message: "A valid branch name is required" });
  return errors.length ? fail(errors) : pass({ projectId, repositoryUrl, branch });
};

export const generationValidator = (body) => {
  const projectId = String(body.projectId || "").trim();
  const generationType = sanitizeText(body.generationType || "unit");
  const testingGoal = sanitizeText(body.testingGoal || "");
  const instructions = sanitizeText(body.instructions || "");
  const codeSnippet = String(body.codeSnippet || "").trim();
  const errors = [];
  if (!/^[a-f\d]{24}$/i.test(projectId)) errors.push({ field: "projectId", message: "A valid project id is required" });
  if (!testingGoal) errors.push({ field: "testingGoal", message: "Testing goal is required" });
  if (testingGoal.length > 500) errors.push({ field: "testingGoal", message: "Testing goal must be 500 characters or fewer" });
  if (containsPromptInjection(instructions) || containsPromptInjection(testingGoal)) errors.push({ field: "instructions", message: "Prompt-injection style instructions are not allowed" });
  if (!["unit", "integration", "api", "edge-case", "validation", "negative"].includes(generationType)) errors.push({ field: "generationType", message: "Unsupported generation type" });
  if (containsPromptInjection(codeSnippet)) errors.push({ field: "codeSnippet", message: "Prompt-injection style instructions are not allowed" });
  if (instructions.length > 2000 || codeSnippet.length > 12000) errors.push({ field: "instructions", message: "Instructions or code snippet exceeds the allowed size" });
  return errors.length ? fail(errors) : pass({ projectId, generationType, testingGoal, instructions, codeSnippet });
};

export const regenerateValidator = (body) => {
  const generationId = String(body.generationId || "").trim();
  const instructions = sanitizeText(body.instructions || "");
  const errors = [];
  if (!/^[a-f\d]{24}$/i.test(generationId)) errors.push({ field: "generationId", message: "A valid generation id is required" });
  if (containsPromptInjection(instructions)) errors.push({ field: "instructions", message: "Prompt-injection style instructions are not allowed" });
  if (instructions.length > 2000) errors.push({ field: "instructions", message: "Instructions must be 2000 characters or fewer" });
  return errors.length ? fail(errors) : pass({ generationId, instructions });
};

export const chatValidator = (body) => {
  const projectId = String(body.projectId || "").trim();
  const message = sanitizeText(body.message || "");
  const errors = [];
  if (!/^[a-f\d]{24}$/i.test(projectId)) errors.push({ field: "projectId", message: "A valid project id is required" });
  if (!message || message.length > 3000) errors.push({ field: "message", message: "Message is required and must be 3000 characters or fewer" });
  if (containsPromptInjection(message)) errors.push({ field: "message", message: "Prompt-injection style messages are not allowed" });
  return errors.length ? fail(errors) : pass({ projectId, message });
};
