import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const component = readFileSync("components/SmartEnquiryPrompt.tsx", "utf8");
const route = readFileSync("app/api/contact-request/route.ts", "utf8");
const site = readFileSync("components/Site.tsx", "utf8");
const css = readFileSync("app/globals.css", "utf8");
const privacy = readFileSync("app/[lang]/privacy/page.tsx", "utf8");

assert.match(component, /ashu-website-disclaimer-accepted-v1/);
assert.match(component, /7 \* 24 \* 60 \* 60 \* 1000/);
assert.match(component, /channel === "whatsapp"/);
assert.match(component, /channel === "email"/);
assert.match(component, /consent/);
assert.match(component, /\/api\/contact-request/);
assert.match(component, /No marketing messages/);
assert.match(route, /ENABLE_CONTACT_CAPTURE !== "true"/);
assert.match(route, /consume_rate_limit/);
assert.match(route, /p_limit: 3/);
assert.match(route, /consent !== true/);
assert.match(route, /retentionUntil/);
assert.match(route, /Preferred channel/);
assert.match(site, /SmartEnquiryPrompt/);
assert.match(site, /ENABLE_CONTACT_CAPTURE === "true"/);
assert.match(css, /prefers-reduced-motion:reduce/);
assert.match(css, /smart-enquiry-card/);
assert.match(privacy, /contact prompt/);
console.log("Smart enquiry capture contract checks passed.");
