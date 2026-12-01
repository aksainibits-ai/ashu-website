import { readdir, readFile } from "node:fs/promises";

const directory = ".lighthouseci";
const files = (await readdir(directory)).filter((name) => /^lhr-.*\.json$/.test(name));
if (!files.length) {
  console.error("No Lighthouse result JSON files were produced.");
  process.exit(1);
}
const rows = [];
for (const file of files) {
  const report = JSON.parse(await readFile(directory + "/" + file, "utf8"));
  const categories = report.categories || {};
  const audits = report.audits || {};
  const score = (key) => Number.isFinite(categories[key]?.score) ? Math.round(categories[key].score * 100) : "n/a";
  const metric = (key) => audits[key]?.displayValue || "n/a";
  rows.push({
    page: new URL(report.finalDisplayedUrl || report.requestedUrl).pathname,
    performance: score("performance"),
    accessibility: score("accessibility"),
    bestPractices: score("best-practices"),
    seo: score("seo"),
    LCP: metric("largest-contentful-paint"),
    TBT: metric("total-blocking-time"),
    CLS: metric("cumulative-layout-shift"),
  });
}
rows.sort((a, b) => a.page.localeCompare(b.page));
console.log("Lighthouse mobile results (scores /100; timings are Lighthouse display values):");
console.table(rows);
