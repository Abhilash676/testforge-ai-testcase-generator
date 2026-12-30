import { completeWithGroq, DEFAULT_GROQ_MODEL } from "./groqClient.js";
import { buildTestGenerationPrompt } from "./promptBuilder.js";

export const generateTestsWithAI = async ({ project, memory, input }) => {
  const content = await completeWithGroq({ messages: buildTestGenerationPrompt({ project, memory, input }) });
  if (content) return { model: process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL, content };

  const goal = input.testingGoal.trim();
  const snippet = input.codeSnippet?.trim();
  const contextLine = snippet ? `Use the supplied snippet/API contract as the test subject:\n\n\`${snippet.slice(0, 500)}\`` :
    `Use the ${project.detectedTechnologies?.join(", ") || "project"} repository context as the test subject.`;
  return {
    model: "local-fallback",
    content: `# Test Strategy\n\nCreate ${input.generationType} tests for **${goal}**. Keep each test independent and assert observable behavior rather than implementation details.\n\n${contextLine}\n\n# Test Cases\n\n1. **Expected behavior**: provide valid representative input; verify the primary success result.\n2. **Boundary behavior**: use the smallest, largest, or empty boundary value relevant to the goal; verify the documented boundary outcome.\n3. **Invalid input**: supply malformed or missing data; verify a controlled validation error and no unintended side effect.\n4. **Failure handling**: simulate a dependency failure; verify the error is surfaced and resources are cleaned up.\n\n# Mock Data\n\nPrepare one valid fixture, one boundary fixture, and one invalid fixture based on the actual API or function contract. Mock external services and persistence at their module boundaries.\n\n# Assertions\n\nAssert the response/result, error shape, and relevant dependency calls. Verify that invalid input does not trigger writes or external requests.\n\n# Edge Cases\n\nCover empty values, duplicate requests, unexpected dependency responses, and repeated calls where applicable.\n\n# Execution Notes\n\nAdapt imports and test APIs to the repository's configured test runner. The repository scan detected: ${project.detectedTechnologies?.join(", ") || "no known technologies"}. This fallback is a test plan, not an executed test suite.`
  };
};
