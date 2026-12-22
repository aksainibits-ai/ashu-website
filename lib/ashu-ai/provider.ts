import OpenAI from "openai";

export type AshuAiProviderName = "openai" | "openai-compatible";

export type AshuAiProvider = {
  name: AshuAiProviderName;
  model: string;
  client: OpenAI;
};

/**
 * Resolves an optional server-side chat-completions provider.
 * With no credentials configured, returns null and leaves the curated
 * knowledge/FAQ fallback as the active assistant.
 */
export function createAshuAiProvider(env: NodeJS.ProcessEnv = process.env): AshuAiProvider | null {
  const explicitProvider = env.ASHU_AI_PROVIDER?.trim().toLowerCase();
  const inferredProvider = env.ASHU_AI_BASE_URL?.trim()
    ? "openai-compatible"
    : (env.ASHU_AI_API_KEY?.trim() || env.OPENAI_API_KEY?.trim())
      ? "openai"
      : "none";
  const providerName = explicitProvider || inferredProvider;

  if (providerName === "none") return null;
  if (providerName !== "openai" && providerName !== "openai-compatible") return null;

  const apiKey = env.ASHU_AI_API_KEY?.trim() || env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;

  const baseURL = env.ASHU_AI_BASE_URL?.trim();
  if (providerName === "openai-compatible" && !baseURL) return null;

  const client = new OpenAI({
    apiKey,
    ...(providerName === "openai-compatible" && baseURL ? { baseURL } : {}),
    timeout: 12_000,
    maxRetries: 0,
  });

  return {
    name: providerName,
    model: env.ASHU_AI_MODEL?.trim() || env.OPENAI_MODEL?.trim() || "gpt-4.1-mini",
    client,
  };
}
