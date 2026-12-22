import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const route = readFileSync(new URL("../app/api/chatbot/route.ts", import.meta.url), "utf8");
const widget = readFileSync(new URL("../components/LegalChatbot.tsx", import.meta.url), "utf8");

const required = [
  ["individual-case classifier", /classifyQuestion\(message:string\)/],
  ["case-specific questions are blocked before model invocation", /classification==="case_specific"[\s\S]*?let result=null/],
  ["prompt-injection requests are not passed to the model", /classification==="prompt_injection"/],
  ["sensitive contact and identity data are rejected", /hasSensitiveDetails\(message\)/],
  ["AI provider remains optional", /const provider=createAshuAiProvider\(\)/],
  ["provider-neutral client adapter is used", /provider\.client\.chat\.completions\.create/],
  ["approved knowledge fallback remains available", /fallback\(message,language\)/],
  ["unanswered-question review is screened before storage", /fallbackResult\.reviewRequired&&isSafeReviewQuestion\(message\)/],
  ["unanswered questions are stored separately from chat transcripts", /ai_question_reviews/],
  ["origin validation remains enabled", /Invalid request origin/],
  ["rate limiting remains enabled", /enforceRateLimit\(request,"chatbot"/],
  ["answers are not cached", /"Cache-Control":"no-store"/],
  ["system prompt forbids fabricated legal citations", /Never invent statutory sections, case names, citations/],
  ["system prompt requires uncertainty handling", /If uncertain or the question depends on current law/],
  ["sensitive identifiers with labels are screened", /labelledIdentifier/],
  ["case-specific personal legal queries are blocked", /personal&&legalMatter/],
  ["employment-related personal matters are included in the case boundary", /employment/],
  ["tenancy-related personal matters are included in the case boundary", /tenant/],
  ["immediate danger receives emergency-service routing", /classification==="urgent"/],
  ["India emergency number is provided for urgent situations", /112 पर कॉल/],
  ["Hindi immediate-danger phrases are recognised", /मुझे अभी खतरा/],
];
for (const [label, pattern] of required) {
  assert.match(route, pattern, `Missing safety contract: ${label}`);
}
assert.match(widget, /maxLength=\{1400\}/, "Chat input limit must match API validation");
assert.match(widget, /no chat history is saved/i, "Visitor-facing privacy notice must remain present");
assert.match(widget, /Unanswered general questions may be saved for review/i, "Visitor-facing notice must disclose unanswered-question review");
console.log(`Ashu AI safety contract passed: ${required.length + 2} checks.`);
