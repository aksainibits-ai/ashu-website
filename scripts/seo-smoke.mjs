import { spawn } from "node:child_process";

const base = process.env.BASE_URL || "http://127.0.0.1:3000";
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "3000"], { stdio: "ignore", env: process.env });
const failures = [];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function request(path) { return fetch(new URL(path, base), { redirect: "manual" }); }

try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try { const response = await request("/api/health"); if (response.ok) { ready = true; break; } } catch {}
    await sleep(1000);
  }
  if (!ready) throw new Error("Next.js production server did not become ready within 60 seconds");
  const publicPages = ["", "about", "experience", "qualifications", "practice-areas", "courts", "blog", "legal-guide", "appointments", "contact", "disclaimer", "privacy", "faqs"];
  const pages = publicPages.flatMap((page) => ["/en" + (page ? "/" + page : ""), "/hi" + (page ? "/" + page : "")]);
  for (const path of pages) {
    const response = await request(path);
    if (!response.ok) { failures.push(path + ": HTTP " + response.status); continue; }
    const html = await response.text();
    if (!/<title>[^<]+<\/title>/i.test(html)) failures.push(path + ": missing title");
    if (!/<meta name="description" content="[^"]+"/i.test(html)) failures.push(path + ": missing meta description");
    if (!/<link rel="canonical" href="[^"]+"/i.test(html)) failures.push(path + ": missing canonical URL");
    if (!/<link rel="alternate" href[Ll]ang="en" href="[^"]+"/i.test(html) || !/<link rel="alternate" href[Ll]ang="hi" href="[^"]+"/i.test(html)) failures.push(path + ": missing bilingual hreflang alternates");
    if (path.includes("/appointments") && (!html.includes("Request an appointment") && !html.includes("अपॉइंटमेंट का अनुरोध करें"))) failures.push(path + ": appointment request form is not rendered");
    if (path.includes("/appointments") && !(path.startsWith("/hi/") ? html.includes("लंबित") : html.toLowerCase().includes("pending"))) failures.push(path + ": pending-until-office-confirmation notice is missing");
    for (const header of ["x-content-type-options", "x-frame-options", "referrer-policy", "strict-transport-security", "x-permitted-cross-domain-policies"]) {
      if (!response.headers.get(header)) failures.push(path + ": missing " + header + " header");
    }
  }
  const rejectedAppointment = await fetch(new URL("/api/appointments", base), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({}) });
  if (rejectedAppointment.status !== 403) failures.push("appointment API should reject requests without a valid same-origin header (expected 403, got " + rejectedAppointment.status + ")");
  const sitemapResponse = await request("/sitemap.xml");
  if (!sitemapResponse.ok) failures.push("/sitemap.xml: HTTP " + sitemapResponse.status);
  else {
    const xml = await sitemapResponse.text();
    for (const path of ["/en/legal-guide", "/hi/legal-guide", "/en/appointments", "/hi/appointments", "/en/about", "/hi/about", "/en/practice-areas", "/hi/practice-areas", "/en/courts", "/hi/courts", "/en/blog", "/hi/blog", "/en/contact", "/hi/contact"]) if (!xml.includes(path)) failures.push("sitemap missing " + path);
  }
  const robotsResponse = await request("/robots.txt");
  if (!robotsResponse.ok) failures.push("/robots.txt: HTTP " + robotsResponse.status);
  else if (!(await robotsResponse.text()).includes("/sitemap.xml")) failures.push("robots.txt does not reference sitemap.xml");
  if (failures.length) { console.error("SEO/production smoke checks failed:\n- " + failures.join("\n- ")); process.exitCode = 1; }
  else console.log("Passed route, metadata, sitemap, robots and security-header checks for " + pages.length + " localized pages.");
} finally { server.kill("SIGTERM"); }
