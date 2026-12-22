import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const provider = readFileSync("lib/ashu-ai/provider.ts", "utf8");
const route = readFileSync("app/api/chatbot/route.ts", "utf8");
const env = readFileSync(".env.example", "utf8");

assert.match(provider, /ASHU_AI_PROVIDER/);
assert.match(provider, /openai-compatible/);
assert.match(provider, /ASHU_AI_BASE_URL/);
assert.match(provider, /ASHU_AI_API_KEY/);
assert.match(provider, /if \(!apiKey\) return null/);
assert.match(provider, /timeout: 12_000/);
assert.match(route, /createAshuAiProvider\(\)/);
assert.match(route, /provider\.client\.chat\.completions\.create/);
assert.match(route, /generateAiAnswer\(message,language,provider\)/);
assert.doesNotMatch(route, /new OpenAI\(/);
assert.match(env, /ASHU_AI_PROVIDER=none/);
assert.match(env, /ASHU_AI_BASE_URL=/);
assert.match(env, /ASHU_AI_API_KEY=/);
console.log("Ashu AI provider contract passed: no-key fallback, OpenAI and OpenAI-compatible adapter configuration.");
