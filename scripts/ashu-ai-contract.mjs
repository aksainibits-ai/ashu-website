import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const route = readFileSync(new URL("../app/api/chatbot/route.ts", import.meta.url), "utf8");
const widget = readFileSync(new URL("../components/LegalChatbot.tsx", import.meta.url), "utf8");

const required = [
  ["individual-case classifier", /classifyQuestion\(message:string\)/],
  ["case-specific questions are blocked before model invocation", /classification==="case_specific"[\s\S]*?let result=null/],
  ["prompt-injection requests are not passed to the model", /classification==="prompt_injection"/],
  ["sensitive contact and identity data are rejected", /hasSensitiveDetails\(message\)/],
  ["AI provider remains optional", /if\(process\.env\.OPENAI_API_KEY\)/],
  ["approved knowledge fallback remains available", /result\?\?=await fallback\(message,language\)/],
  ["origin validation remains enabled", /Invalid request origin/],
  ["rate limiting remains enabled", /enforceRateLimit\(request,"chatbot"/],
  ["answers are not cached", /"Cache-Control":"no-store"/],
  ["system prompt forbids fabricated legal citations", /Never invent statutory sections, case names, citations/],
  ["system prompt requires uncertainty handling", /If uncertain or the question depends on current law/],
];
for (const [label, pattern] of required) {
  assert.match(route, pattern, `Missing safety contract: ${label}`);
}
assert.match(widget, /maxLength=\{1400\}/, "Chat input limit must match API validation");
assert.match(widget, /No chat history is saved/, "Visitor-facing privacy notice must remain present");
console.log(`Ashu AI safety contract passed: ${required.length + 2} checks.`);
