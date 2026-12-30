import OpenAI from "openai";

export const DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b";

export const getGroqClient = () => {
  if (!process.env.GROQ_API_KEY) return null;
  return new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
  });
};

export const completeWithGroq = async ({ messages, temperature = 0.25 }) => {
  const client = getGroqClient();
  if (!client) return null;
  try {
    const response = await client.chat.completions.create({
      model: process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL,
      messages,
      temperature,
      max_tokens: Number(process.env.GROQ_MAX_TOKENS) || 3000
    });
    return response.choices[0]?.message?.content?.trim() || null;
  } catch (error) {
    console.error("Groq completion failed:", error.message);
    return null;
  }
};
