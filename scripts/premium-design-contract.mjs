import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const site = readFileSync("components/Site.tsx", "utf8");
const home = readFileSync("app/[lang]/page.tsx", "utf8");
const css = readFileSync("app/globals.css", "utf8");
const enquiry = readFileSync("components/SmartEnquiryPrompt.tsx", "utf8");
const privacy = readFileSync("app/[lang]/privacy/page.tsx", "utf8");

assert.match(site, /site-header sticky top-0/);
assert.match(site, /site-header-inner/);
assert.match(site, /page-heading mb-10/);
assert.match(site, /FirstVisitDisclaimer/);
assert.match(site, /LegalChatbot/);
assert.match(site, /SmartEnquiryPrompt/);
assert.match(home, /premium-hero/);
assert.match(home, /hero-architecture-card/);
assert.match(home, /profile\.name/);
assert.match(css, /Ashu Premium Legal design system/);
assert.match(css, /@media\(max-width:900px\)/);
assert.match(css, /@media\(max-width:640px\)/);
assert.match(css, /prefers-reduced-motion:reduce/);
assert.match(enquiry, /revealIfPermitted/);
assert.doesNotMatch(enquiry, /window\.setTimeout|addEventListener\("scroll"/);
assert.match(enquiry, /ashu-disclaimer-accepted/);
assert.match(privacy, /selected provider/);
assert.match(privacy, /OpenAI-compatible provider/);
assert.doesNotMatch(privacy, /may appear after engagement/);
console.log("Premium legal design contract passed: responsive chambers identity, retained functionality, accessibility and user-initiated enquiry.");
