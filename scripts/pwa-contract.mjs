import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
const appManifest = readFileSync("app/manifest.tsx", "utf8");
const rootLayout = readFileSync("app/layout.tsx", "utf8");
const siteShell = readFileSync("components/Site.tsx", "utf8");
const serviceWorker = readFileSync("public/sw.js", "utf8");
const offlinePage = readFileSync("public/offline.html", "utf8");
const desktopLighthouse = JSON.parse(readFileSync("lighthouserc.desktop.json", "utf8"));

assert.equal(manifest.start_url, "/en/?source=pwa", "PWA start URL must remain canonical");
assert.equal(manifest.scope, "/", "PWA scope must cover both language routes");
assert.ok(manifest.icons.some(icon => icon.src === "/icon-192.png" && icon.sizes === "192x192" && icon.type === "image/png"), "192px PNG icon must be declared");
assert.ok(manifest.icons.some(icon => icon.src === "/icon-512.png" && icon.sizes === "512x512" && icon.type === "image/png"), "512px PNG icon must be declared");
assert.ok(manifest.icons.some(icon => icon.src === "/icon-512.png" && icon.purpose === "maskable"), "Maskable icon must be declared");
for (const [path, expectedSize] of [["public/icon-192.png", 192], ["public/icon-512.png", 512], ["public/apple-touch-icon.png", 180]]) {
  assert.ok(existsSync(path), `Missing PWA icon: ${path}`);
  const png = readFileSync(path);
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", `${path} must be a PNG`);
  assert.equal(png.readUInt32BE(16), expectedSize, `${path} has an incorrect width`);
  assert.equal(png.readUInt32BE(20), expectedSize, `${path} has an incorrect height`);
}
assert.match(appManifest, /icon-192\.png/);
assert.match(appManifest, /icon-512\.png/);
assert.match(rootLayout, /apple-touch-icon\.png/);
assert.ok(siteShell.includes("ashu-theme-v1"), "Theme preference must persist across visits");
assert.ok(siteShell.includes("window.localStorage.setItem"), "Theme preference must be stored locally");
assert.match(serviceWorker, /ashu-public-v4/);
assert.match(serviceWorker, /\/offline\.html/);
assert.match(serviceWorker, /url\.pathname\.startsWith\("\/api\/"\)/);
assert.match(serviceWorker, /url\.pathname\.includes\("\/admin"\)/);
assert.match(offlinePage, /You’re currently offline/);
assert.match(offlinePage, /आप अभी ऑफ़लाइन हैं/);
assert.equal(desktopLighthouse.ci.collect.settings.formFactor, "desktop", "Desktop Lighthouse run must use desktop emulation");
assert.equal(desktopLighthouse.ci.collect.settings.screenEmulation.mobile, false, "Desktop Lighthouse run must not use mobile emulation");
console.log("PWA contract passed: install icons, manifest, offline fallback, private-route cache exclusions and desktop test profile.");
