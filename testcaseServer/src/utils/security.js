import path from "path";

const BLOCKED_PROMPT_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/i,
  /disregard\s+(all\s+)?(previous|prior|above)\s+instructions?/i,
  /reveal\s+(the\s+)?(system|developer)\s+prompt/i,
  /(?:system|developer)\s+prompt\s*:/i,
  /act\s+as\s+(an?\s+)?(?:unrestricted|jailbroken)/i
];

export const sanitizeText = (value = "") => {
  return String(value).replace(/<\/?script\b[^>]*>/gi, "").replace(/[<>]/g, "").trim();
};

export const containsPromptInjection = (value = "") => {
  return BLOCKED_PROMPT_PATTERNS.some((pattern) => pattern.test(String(value)));
};

export const safeFileName = (fileName = "repository.zip") => {
  const baseName = path.basename(String(fileName).replace(/\\/g, "/"));
  return baseName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 180) || "repository.zip";
};

export const isLikelyGithubUrl = (value = "") => {
  try {
    const url = new URL(String(value).trim());
    const parts = url.pathname.split("/").filter(Boolean);
    return url.protocol === "https:" && url.hostname.toLowerCase() === "github.com" &&
      parts.length === 2 && parts.every((part) => !part.includes("..")) &&
      /^[\w.-]+$/.test(parts[0]) && /^[\w.-]+(?:\.git)?$/.test(parts[1]);
  } catch {
    return false;
  }
};
