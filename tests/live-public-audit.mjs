import { chromium } from "playwright";
import fs from "node:fs";

const baseURL = process.env.LIVE_URL;
const expectedSha = process.env.EXPECTED_SHA || "";
if (!baseURL) throw new Error("LIVE_URL is required");
if (expectedSha && !/^[0-9a-f]{40}$/i.test(expectedSha)) throw new Error("EXPECTED_SHA must be a 40-character commit SHA");

// Pages CDN propagation takes minutes after deploy-pages returns, so when an
// expected revision is given the audit polls for it (cache-busted, every
// ~15s, up to ~5 minutes) before auditing. Without this the single-shot
// check almost always observes the previous deploy and turns the run red
// even though the deploy itself landed.
const propagationTimeoutMs = Number(process.env.AUDIT_PROPAGATION_TIMEOUT_MS || 300000);
const propagationIntervalMs = Number(process.env.AUDIT_PROPAGATION_INTERVAL_MS || 15000);

const browser = await chromium.launch({ headless: true });

// Poll on a throwaway page so console/network errors from the stale deploy
// still being served during propagation never enter the audit results.
let observedSha = "";
let propagationAttempts = 0;
const propagationStartedAt = Date.now();
{
  const pollPage = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  try {
    while (true) {
      propagationAttempts += 1;
      const pollURL = new URL(baseURL);
      pollURL.searchParams.set("escie_audit_sha", expectedSha || Date.now().toString());
      pollURL.searchParams.set("escie_audit_attempt", propagationAttempts + "-" + Date.now());
      try {
        await pollPage.goto(pollURL.toString(), { waitUntil: "domcontentloaded", timeout: 30000 });
        observedSha = await pollPage.evaluate(() =>
          document.querySelector('meta[name="escie-deployment-sha"]')?.getAttribute("content") || ""
        );
      } catch {
        // Transient navigation failure while the new deploy propagates:
        // keep polling until the deadline instead of failing the audit.
      }
      if (!expectedSha || observedSha.toLowerCase() === expectedSha.toLowerCase()) break;
      if (Date.now() - propagationStartedAt >= propagationTimeoutMs) break;
      await pollPage.waitForTimeout(propagationIntervalMs);
    }
  } finally {
    await pollPage.close().catch(() => {});
  }
}
const propagationWaitMs = Date.now() - propagationStartedAt;

const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const failures = [];
const warnings = [];
let publicDataDegraded = false;
const checks = [];
const check = (ok, message) => {
  checks.push({ ok: Boolean(ok), message });
  if (!ok) failures.push(message);
};

const forbiddenRuntime = [
  ...["RGFsbGFzIOKAmTYz","RGFsbGFzICc2Mw==","UHVtcHkgdG8gdGhlIENoZXN0"].map(s=>Buffer.from(s,"base64").toString("utf8")), // sealed names encoded so this file does not print them
  "BACC 2 BASICS",
  "EscieCentral",
  "central-api",
  "SUPABASE_SERVICE_ROLE_KEY",
  "SUPABASE_ACCESS_TOKEN",
  "ESCIE_RELEASE_QUEUE_JSON"
];
const obsoletePublicLanguage = [
  /SIGNAL STATUS/i,
  /TRANSMISSION COUNTDOWN/i,
  /CURRENT TRANSMISSION/i
];

const sameOrigin = new URL(baseURL).origin;
const auditURL = new URL(baseURL);
auditURL.searchParams.set("escie_audit_sha", expectedSha || Date.now().toString());

page.on("pageerror", error => failures.push("page error: " + error.message));
page.on("console", message => {
  if (message.type() !== "error") return;
  const text = message.text();
  if (/Failed to load resource: the server responded with (?:a status of )?5\d\d/i.test(text)) {
    warnings.push("console resource warning: " + text);
    return;
  }
  // The public live-data endpoint being unavailable (any 4xx/5xx) is the
  // degraded state the TRACE empty state already handles honestly; it is
  // recorded as a warning below, not a deploy failure.
  let locationUrl = "";
  try { locationUrl = message.location()?.url || ""; } catch {}
  if (/supabase\.co\/functions\/v1\/escie-public/i.test(locationUrl)) {
    warnings.push("console resource warning: " + text + " (" + locationUrl + ")");
    return;
  }
  failures.push("console error: " + text);
});
page.on("response", response => {
  if (/central-api|supabase\.co\/functions\/v1\/central|esciecentral/i.test(response.url())) {
    failures.push("public runtime contacted Central/private API: " + response.url());
    return;
  }
  if (/supabase\.co\/functions\/v1\/escie-public/i.test(response.url()) && response.status() >= 400) {
    publicDataDegraded = true;
    warnings.push("public live-data endpoint returned " + response.status() + ": " + response.url());
    return;
  }
  const type = response.request().resourceType();
  if (!["document", "script", "stylesheet", "xhr", "fetch"].includes(type)) return;
  if (response.status() >= 400) failures.push("runtime request failed: " + response.status() + " " + response.url());
});

async function openRoute(hash) {
  const url = new URL(auditURL);
  url.hash = hash.replace(/^#/, "");
  await page.goto(url.toString(), { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
}

async function auditBoundary(label) {
  const html = await page.locator("html").evaluate(el => el.outerHTML);
  const visibleText = await page.locator("body").innerText();

  for (const pattern of obsoletePublicLanguage) {
    check(!pattern.test(visibleText), label + " exposes obsolete public language: " + pattern);
  }
  for (const secret of forbiddenRuntime) {
    check(!html.toLowerCase().includes(secret.toLowerCase()), label + " exposes forbidden runtime material: " + secret);
  }

  const assets = await page.locator("script[src],link[rel='stylesheet'][href]").evaluateAll(nodes =>
    [...new Set(nodes.map(node => new URL(node.getAttribute("src") || node.getAttribute("href"), location.href).href))]
  );
  const sameOriginAssets = assets.filter(url => url.startsWith(sameOrigin + "/"));
  const results = await page.evaluate(async urls => Promise.all(urls.map(async url => {
    try {
      const response = await fetch(url, { cache: "no-store" });
      return {
        url,
        status: response.status,
        contentType: response.headers.get("content-type") || "",
        text: response.ok ? await response.text() : ""
      };
    } catch (error) {
      return { url, status: 0, contentType: "", text: "", error: String(error) };
    }
  })), sameOriginAssets);

  for (const asset of results) {
    check(asset.status >= 200 && asset.status < 400, label + " same-origin asset failed: " + asset.status + " " + asset.url);
    const isScript = /\.js(?:[?#]|$)/i.test(asset.url);
    const isStyle = /\.css(?:[?#]|$)/i.test(asset.url);
    if (isScript) check(/javascript|ecmascript|text\/plain/i.test(asset.contentType), label + " JavaScript asset has unexpected content type: " + asset.url + " (" + asset.contentType + ")");
    if (isStyle) check(/css|text\/plain/i.test(asset.contentType), label + " stylesheet has unexpected content type: " + asset.url + " (" + asset.contentType + ")");
    for (const secret of forbiddenRuntime) {
      check(!asset.text.toLowerCase().includes(secret.toLowerCase()), label + " runtime asset exposes forbidden material: " + secret + " (" + asset.url + ")");
    }
  }
}

async function auditSharedShell(label) {
  check((await page.title()).includes("ESCIE"), label + " ESCIE title missing");
  check(await page.locator("#main-content").count() === 1, label + " main content missing");
  check(await page.locator(".site-header").count() === 1, label + " site header missing");
  check(await page.locator(".site-logo").count() === 1, label + " ESCIE glyph logo missing");
  check(await page.locator(".site-preferences").count() === 1, label + " preference controls missing");
  check(await page.locator(".index-trigger").count() === 1, label + " Index trigger missing");
  check(await page.locator(".index-trigger").getAttribute("aria-controls") === "main-navigation", label + " Index trigger is not bound to the Index");
  check(await page.locator(".index-trigger").getAttribute("aria-expanded") === "false", label + " Index should start closed");
  await page.locator(".index-trigger").click();
  check(await page.locator(".index-trigger").getAttribute("aria-expanded") === "true", label + " Index did not open");
  check(await page.locator("#main-navigation").isVisible(), label + " Index did not become visible");
  await page.locator(".index-trigger").click();
  check(await page.locator(".index-trigger").getAttribute("aria-expanded") === "false", label + " Index did not close");

  for (const language of ["en", "fr", "es"]) {
    const button = page.locator('[data-language="' + language + '"]');
    check(await button.count() === 1, label + " language control missing: " + language);
  }
  check(await page.locator("#theme-toggle").count() === 1, label + " theme control missing");

  check(await page.locator(".hero-symbol-door").count() === 0, label + " competing hero verb doors returned");
  for (const door of ["WATCH", "LISTEN", "BOOKING"]) {
    check(await page.locator(".hero-fate").filter({ hasText: door }).count() === 1, label + " Fate door missing: " + door);
  }
  check(await page.locator(".entry-globe-point-label").count() === 4, label + " globe medallion labels missing");
  check(await page.locator(".entry-world-globe").count() === 1, label + " real World globe doorway missing");
  check(await page.locator('.world-globe[role="group"]').count() === 1, label + " globe accessibility surface missing");

  const targetControls = page.locator(".index-trigger,.preference-button,.hero-fate");
  for (let i = 0; i < Math.min(await targetControls.count(), 20); i++) {
    const box = await targetControls.nth(i).boundingBox();
    if (box) check(box.width >= 40 && box.height >= 40, label + " primary control is too small: " + i);
  }
}

async function auditWorld(label) {
  await openRoute("#world");
  check(await page.locator("#world").count() === 1, label + " THE WORLD section missing");
  check(await page.locator("#world-container").count() === 1, label + " World container missing");
  await page.waitForSelector("#world-container .world-discovery-field", { timeout: 15000 }).catch(() => {});
  check(await page.locator("#world-container .world-discovery-field").count() >= 1, label + " World discovery field missing");
  // Empty World layers are hidden by design (hide-empty-layers): a layer
  // door renders only when that layer has public records, so PEOPLE /
  // MOMENTS / OBJECTS may legitimately be absent while their registries
  // are empty. PLACES (Montréal home records) and ART are always present.
  check(await page.locator("#world-container .world-node-door").count() >= 2, label + " World node doors missing");

  const text = await page.locator("#world-container").innerText();
  for (const node of ["PLACES", "ART"]) {
    check(text.includes(node), label + " canonical Level 2 World node missing: " + node);
  }
  check(text.includes("Montréal is home. Everything else is still the world."), label + " canonical World statement missing");

  check(await page.locator('#world-container [role="tab"],#world-container [role="tablist"],#world-container [aria-selected],#world-container [data-world-tab]').count() === 0, label + " World still exposes tab semantics");
  // Deeper field renders only when a deeper layer has public records.
  const deeperCount = await page.locator(".world-discovery-field-deeper").count();
  check(deeperCount <= 1, label + " deeper World field duplicated");

  const deeperToggle = page.locator("#world-container [data-world-explore]:visible").first();
  if (deeperCount === 1) {
    check(await deeperToggle.count() === 1, label + " deeper World control missing");
  }
  if (await deeperToggle.count()) {
    check(await deeperToggle.getAttribute("aria-expanded") === "false", label + " deeper World field should start closed");
    await deeperToggle.scrollIntoViewIfNeeded();
    await deeperToggle.click({ force: true });
    await page.waitForTimeout(120);
    const expanded = await page.locator("#world-container [data-world-explore]:visible").first().getAttribute("aria-expanded");
    check(expanded === "true", label + " deeper World field did not open");
    const deeper = await page.locator(".world-discovery-field-deeper").innerText();
    // Only deeper layers with public records render a door (hide-empty).
    check(["FRAGMENTS", "PROOF", "BODIES", "ARCHIVES", "CONNECTIONS"].some(node => deeper.includes(node)),
      label + " deeper World field opened with no canonical node");
  }

  const people = page.locator('#world-container [data-world-layer="people"]').first();
  // PEOPLE door is hidden while the people registry is empty (hide-empty);
  // when it renders, its route is exercised below.
  check(await people.count() <= 1, label + " PEOPLE node door duplicated");
  if (await people.count()) {
    await people.click();
    check((await page.evaluate(() => location.hash)).includes("world-layer=people"), label + " PEOPLE node did not create a layer route");
    check(await page.locator('#world-container [role="tab"],#world-container [role="tablist"],#world-container [aria-selected],#world-container [data-world-tab]').count() === 0, label + " layer route reintroduced tab semantics");
  }

  await auditBoundary(label);
  check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2), label + " horizontal overflow");
}

async function auditTrace(label) {
  await openRoute("#trace");
  check(await page.locator("#trace").count() === 1, label + " TRACE section missing");
  check(await page.locator("#trace-container").count() === 1, label + " TRACE container missing");
  check(await page.locator("#trace-container .escie-trace").count() === 1, label + " TRACE shared primitive missing");
  const text = await page.locator("#trace-container").innerText();
  check(text.includes("FOLLOW THE THREAD."), label + " TRACE path language missing");
  check(text.includes("YOUR THREAD") || text.includes("START ANYWHERE.") || text.includes("Nothing is connected here yet. Still in the lab."), label + " TRACE thread entry state missing");
  check(!text.includes("PUBLIC GRAPH"), label + " TRACE still exposes graph-product language");
  const traceConnections = await page.locator("#trace-container .trace-connection").count();
  if (publicDataDegraded && traceConnections === 0) {
    warnings.push(label + " TRACE is in the honest empty state because the public data endpoint is degraded");
    // Language pass renamed the empty-state line to the lab voice.
    check(text.includes("Nothing is connected here yet. Still in the lab.") || text.includes("STILL IN THE LAB"), label + " TRACE degraded state is not explicit");
  } else if (traceConnections === 0) {
    check(text.includes("Nothing is connected here yet. Still in the lab."), label + " TRACE empty state is not explicit");
  }
  const firstConnection = page.locator("#trace-container .trace-connection-main").first();
  if (await firstConnection.count()) {
    check(await firstConnection.getAttribute("aria-expanded") === "false", label + " TRACE connection should start closed");
    await firstConnection.scrollIntoViewIfNeeded();
    await firstConnection.click({ force: true });
    check(await firstConnection.getAttribute("aria-expanded") === "true", label + " TRACE connection did not open");
    check(await firstConnection.locator("xpath=..").locator(".trace-connection-detail").isVisible(), label + " TRACE connection detail did not become visible");
  }
  check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2), label + " TRACE horizontal overflow");
}

async function auditTypographyAndTheme(label) {
  await openRoute("#entry");
  await page.evaluate(() => document.fonts.ready);
  const bodyFont = await page.locator("body").evaluate(el => getComputedStyle(el).fontFamily);
  const displayFont = await page.locator(".hero-identity-link").evaluate(el => getComputedStyle(el).fontFamily);
  // Locked typography (typography.css): Pirata One carries display/signal,
  // Orbitron is the tiny face below the Pirata floor (the Index trigger),
  // IBM Plex Mono is data/mono only.
  const tinyFont = await page.locator(".index-trigger").evaluate(el => getComputedStyle(el).fontFamily);
  check(/Source Sans 3/i.test(bodyFont), label + " body is not using Source Sans 3: " + bodyFont);
  check(/Pirata One/i.test(displayFont), label + " display is not using Pirata One: " + displayFont);
  check(/^\s*"?Orbitron"?\b/i.test(tinyFont), label + " tiny interface text is not using Orbitron: " + tinyFont);
  // fonts.check alone is brittle: a declared face that nothing on this view
  // happened to render yet reports unloaded. Explicitly load each face
  // first, then verify it is actually available.
  for (const [spec, name] of [['12px "Source Sans 3"', "Source Sans 3"], ['18px "Pirata One"', "Pirata One"], ['12px "Orbitron"', "Orbitron"], ['12px "IBM Plex Mono"', "IBM Plex Mono"]]) {
    check(await page.evaluate(async fontSpec => {
      try { await document.fonts.load(fontSpec); } catch {}
      return document.fonts.check(fontSpec);
    }, spec), label + " " + name + " font is not loaded");
  }

  const theme = page.locator("#theme-toggle");
  await theme.click();
  check(await page.locator("html").getAttribute("data-theme") === "light", label + " light mode did not activate");
  await theme.click();
  check(await page.locator("html").getAttribute("data-theme") !== "light", label + " dark mode did not restore");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload({ waitUntil: "domcontentloaded", timeout: 30000 });
  const animationDuration = await page.locator("#entry-tagline").evaluate(el => getComputedStyle(el).animationDuration);
  check(animationDuration === "0s" || animationDuration === "0.001s", label + " reduced-motion hero animation is not disabled");
  await page.emulateMedia({ reducedMotion: "no-preference" });
}

async function auditViewport(label, width, height) {
  await page.setViewportSize({ width, height });
  await openRoute("#entry");
  await auditSharedShell(label);
  await auditTypographyAndTheme(label);
  await auditWorld(label);
  await auditTrace(label);
  check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2), label + " horizontal overflow");
  await page.screenshot({ path: "artifacts/public-" + label + ".png", fullPage: true });
}

auditURL.searchParams.set("escie_audit_attempt", "final-" + Date.now());
await page.goto(auditURL.toString(), { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
observedSha = "";
const deploymentMeta = page.locator('meta[name="escie-deployment-sha"]').first();
check(await deploymentMeta.count() === 1, "deployment revision marker missing");
if (await deploymentMeta.count()) {
  observedSha = (await deploymentMeta.getAttribute("content")) || "";
  check(/^[0-9a-f]{40}$/i.test(observedSha), "deployment revision marker is invalid");
  if (expectedSha) check(observedSha.toLowerCase() === expectedSha.toLowerCase(), "live deployment revision mismatch: expected " + expectedSha + " but observed " + observedSha);
}

await auditViewport("mobile", 390, 844);
await auditViewport("desktop", 1440, 900);

fs.mkdirSync("artifacts", { recursive: true });
fs.writeFileSync("artifacts/audit-manifest.json", JSON.stringify({
  status: failures.length ? "FAIL" : "PASS",
  baseURL,
  checkedAt: new Date().toISOString(),
  expectedSha: expectedSha || null,
  observedSha: observedSha || null,
  deploymentIdentity: expectedSha ? observedSha.toLowerCase() === expectedSha.toLowerCase() : "not-required",
  propagationAttempts,
  propagationWaitMs,
  viewports: [{ width: 390, height: 844 }, { width: 1440, height: 900 }],
  checks,
  warnings,
  failures
}, null, 2));

await browser.close();
if (failures.length) {
  console.error(JSON.stringify({ status: "FAIL", failures }, null, 2));
  process.exit(1);
}
console.log(JSON.stringify({ status: "PASS", checks: checks.length }, null, 2));
