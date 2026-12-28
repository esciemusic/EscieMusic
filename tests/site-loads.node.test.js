const fs = require("fs");

const html = fs.readFileSync("index.html", "utf8");
const scripts = [...html.matchAll(/<script\s+src="([^"]+)"[^>]*><\/script>/g)].map((match) => match[1]);

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(scripts.length > 0, "index.html should load JavaScript modules");
assert(!html.includes("\\\
"), "index.html must not contain malformed literal newline escapes");
assert(/<section id="world"[^>]*>/.test(html), "THE WORLD section must remain part of the public doorway");
assert(html.includes("data/now.js"), "NOW editorial registry must load before app.js");
assert(html.includes("WHAT IS HERE RIGHT NOW."), "NOW must describe the present-tense work/event foreground");
const nowSource=fs.readFileSync("data/now.js","utf8");
assert(nowSource.includes("ESCIE_NOW"), "NOW editorial registry must exist");
assert(nowSource.includes("entries: []"), "NOW must allow an intentionally empty foreground");
assert(fs.readFileSync("app.js","utf8").includes("getNowConfig"), "NOW must use the curated present-tense registry");
assert(fs.readFileSync("app.js","utf8").includes("STILL IN THE LAB."), "NOW must fail quietly without inventing activity");
assert(!fs.readFileSync("app.js","utf8").includes("ACTIVE SIGNAL"), "NOW must not be framed as a signal dashboard");
assert(!fs.readFileSync("app.js","utf8").includes("CURRENT TRANSMISSION"), "NOW must not be framed as a transmission dashboard");
const games = fs.readFileSync("data/games.js", "utf8");
assert(games.includes('status:"EXTERNAL_PLATFORM_EVALUATION"'), "playable game hosting must remain externally evaluated");
assert(games.includes("public_link:null"), "playable game must remain unlinked until an external host is chosen");
const merch=fs.readFileSync("data/merch.js","utf8");
const sealedMerch=["YmFtLXRlZS1ibHVl","YmFtLXBvc3Rlcg==","QkFNIC8gQlkgQU5ZIE1FQU5TIFRFRQ=="].map(s=>Buffer.from(s,"base64").toString("utf8")); // sealed names encoded so this file does not print them
assert(sealedMerch.every(s=>!merch.includes(s)),"sealed-release merchandise must not be exposed in public merch metadata");
assert(html.includes("SEE · HEAR · FOLLOW · MISS · RETURN"),"Glass Eye must retain the confirmed audience-eye descriptor");
assert(html.includes('data/glass-eye-participation.js'),"Glass Eye participation bridge must load");
assert(fs.readFileSync("data/locations.js","utf8").includes('id:"montreal"'),"World must retain Montréal as the geographic anchor");
assert(fs.readFileSync("data/merch.js","utf8").includes("HEART ON MY SLEEVE"),"merch layer must use HEART ON MY SLEEVE");
const nestedSource = html.slice(html.indexOf("function initNestedDropdowns"), html.indexOf("if(document.readyState"));
assert(nestedSource.includes('root.matches(selector)'), "nested dropdown enhancer must handle dynamically inserted root nodes");
assert(nestedSource.includes('querySelector(":scope > h3")'), "nested dropdown titles must only use direct card headings");
assert(nestedSource.includes('Array.from(group.children).filter'), "nested dropdown sibling closing must stay scoped to direct siblings");
assert(nestedSource.includes('nested-drop-index" aria-hidden="true"><svg class="escie-arrow"'), "nested dropdowns must use one directional node marker plus one open-state control");



const counts = new Map();
scripts.forEach((src) => counts.set(src, (counts.get(src) || 0) + 1));

const duplicates = [...counts.entries()]
  .filter(([, count]) => count > 1)
  .map(([src]) => src);

assert(duplicates.length === 0, "index.html contains duplicate script loads: " + duplicates.join(", "));

[
  "record.js",
  "relationship.js",
  "app.js"
].forEach((required) => {
  assert(scripts.includes(required), "index.html is missing required script: " + required);
});

const appIndex = scripts.indexOf("app.js");
assert(scripts.indexOf("data/now.js") < appIndex, "NOW editorial registry must load before app.js");
assert(scripts.indexOf("record.js") < appIndex, "record contract must load before app.js");
assert(scripts.indexOf("relationship.js") < appIndex, "relationship contract must load before app.js");

assert(fs.readFileSync("data/universe-contract.js","utf8").includes('version:"1.2.1"'),"universe contract should be current");
const universeContract=fs.readFileSync("data/universe-contract.js","utf8");
assert(!universeContract.includes("realityFilter"),"legacy Reality Filter contract must be removed entirely");
assert(!universeContract.includes("HEART ON MY SLEEVE"),"wardrobe identity must not occupy a primary public section");
assert(fs.readFileSync("data/glass-eye-participation.js","utf8").includes("submissionEndpoint"),"Glass Eye must use the moderated submission endpoint");
assert(fs.readFileSync("data/glass-eye-participation.js","utf8").includes("FormData"),"Glass Eye submissions must use the server-side submission bridge");
assert(fs.readFileSync("data/glass-eye-participation.js","utf8").includes("glass-eye-public"),"Glass Eye approved media must use the public moderation endpoint");
assert(fs.readFileSync("app.js","utf8").includes("glass-approved-media"),"approved Glass Eye media must render in the public record");
assert(fs.readFileSync("data/glass-eye-participation.js","utf8").includes("ONLY PHOTO, VIDEO OR AUDIO FILES ARE ACCEPTED"),"Glass Eye media input must enforce supported media types");
assert(fs.readFileSync("app.js","utf8").includes("data-trace-record-type"),"TRACE record-type filter must remain wired during internal migration");
assert(fs.readFileSync("app.js","utf8").includes("safeExternalURL"),"external storefront URLs must be protocol-validated");
assert(fs.readFileSync("app.js","utf8").includes('archive_state || record.archive?.state'),"THE ARCHIVES must recognize archived universal records");
assert(fs.readFileSync("app.js","utf8").includes("PRESERVED TRACE /"),"THE ARCHIVES must expose a preserved-trace hierarchy");
assert(fs.readFileSync("style.css","utf8").includes(".archive-record-index"),"THE ARCHIVES must retain its indexed archival list styling");
assert(fs.readFileSync("language.js","utf8").includes("OPEN THE RECORD TO FOLLOW ITS TRACE."),"THE ARCHIVES interface copy must be translatable");
assert(fs.readFileSync("app.js","utf8").includes("QUESTIONS STAY OPEN UNTIL THE RECORD CAN SUPPORT AN ANSWER."),"THE CASE FILES must preserve its evidence-first hierarchy");
assert(fs.readFileSync("app.js","utf8").includes("Array.isArray(item.evidence)"),"THE CASE FILES must surface authored evidence metadata when present");
assert(fs.readFileSync("style.css","utf8").includes(".investigation-case:focus-visible"),"THE CASE FILES records must expose a visible keyboard focus state");

assert(fs.readFileSync("aesthetic.css","utf8").includes(".archive-record:focus-visible"),"THE ARCHIVES records must expose a visible keyboard focus state");
assert(fs.readFileSync("aesthetic.css","utf8").includes('html[data-theme="light"] .archive-record:hover'),"THE ARCHIVES must retain a light-mode visual treatment");
assert(fs.readFileSync("aesthetic.css","utf8").includes(".archive-record-index::before"),"THE ARCHIVES must retain its archival index marker");


assert(fs.readFileSync("world-engine.js","utf8").includes("function worldHome()"),"THE WORLD must present Montréal as the home");
assert(fs.readFileSync("world-engine.js","utf8").includes("little-italy")&&fs.readFileSync("world-engine.js","utf8").includes("parc-extension"),"THE WORLD must currently expose only Little Italy and Parc-Extension as rooms");
assert(fs.readFileSync("world-engine.js","utf8").includes("WANDER"),"THE WORLD must provide an explicit way to leave the immediate Montréal thread");
assert(fs.readFileSync("data/locations.js","utf8").includes('id:"little-italy"'),"World data must define Little Italy as a public room");
assert(fs.readFileSync("data/locations.js","utf8").includes('id:"parc-extension"'),"World data must define Parc-Extension as a public room");
assert(fs.readFileSync("world-engine.js","utf8").includes("function mountWorld()"),"THE WORLD must mount its home experience");
assert(fs.readFileSync("world-engine.js","utf8").includes("container.classList.add(\"world-engine\")"),"THE WORLD engine must mark its live container before the legacy renderer can replace it");
assert(fs.readFileSync("world-engine.js","utf8").includes("world-node="),"THE WORLD room discovery must support direct node routes");

console.log("ESCIE site script-load contracts OK");

assert(!html.includes('<a href="#world">ENTER THE WORLD</a>'),"public entry must not expose the deferred game CTA");

// Canonical / robots / sitemap must agree on the one public URL, so search
// and share surfaces never point at a stale or split address.
const canonicalUrl = "https://esciemusic.github.io/EscieMusic/";
assert(html.includes('<link rel="canonical" href="' + canonicalUrl + '">'), "canonical must point at the live public URL");
assert(html.includes('<meta property="og:url" content="' + canonicalUrl + '">'), "og:url must match the canonical URL");
const robots = fs.readFileSync("robots.txt", "utf8");
assert(robots.includes("Sitemap: " + canonicalUrl + "sitemap.xml"), "robots.txt must advertise the live sitemap");
const sitemap = fs.readFileSync("sitemap.xml", "utf8");
assert(sitemap.includes("<loc>" + canonicalUrl + "</loc>"), "sitemap must list the canonical URL");
assert((sitemap.match(/<loc>/g) || []).length === 1, "sitemap must list only the public doorway, no hidden or not-ready surfaces");

process.on("exit",code=>{if(code===0)console.log("::notice title=CHECK site-loads::ok");});
