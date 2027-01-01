const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");

test("live public audit contract follows the current ESCIE doorway architecture",()=>{
  const audit=read("tests/live-public-audit.mjs");
  assert.match(audit,/.site-header/);
  assert.match(audit,/.index-trigger/);
  assert.doesNotMatch(audit,/hero backdoor missing: " \+ door/);





  assert.match(audit,/entry-world-globe/);
  assert.match(audit,/world-discovery-field/);
  assert.match(audit,/world-node-door/);
  assert.match(audit,/world-discovery-field-deeper/);
  assert.match(audit,/world-layer=people/);
  assert.match(audit,/#world-container \[role="tab"\]/);
  assert.match(audit,/#world-container \[data-world-explore\]/);
  assert.match(audit,/warnings/);
  assert.match(audit,/Montréal is home\. Everything else is still the world\./);
  assert.match(audit,/Pirata One/);
  assert.match(audit,/Orbitron/);
  assert.match(audit,/IBM Plex Mono/);
  assert.match(audit,/Source Sans 3/);
  assert.match(audit,/document\.fonts\.load/);
  assert.match(audit,/document\.fonts\.check/);
  assert.match(audit,/reducedMotion/);
  assert.match(audit,/390, 844/);
  assert.match(audit,/1440, 900/);
  assert.doesNotMatch(audit,/section-drop-trigger/);
  assert.doesNotMatch(audit,/page\.locator\('\[data-world-tab\]'\)/);
  assert.doesNotMatch(audit,/page\.locator\("\[aria-selected\]/);
  assert.doesNotMatch(audit,/floating audio player node missing/);
  assert.doesNotMatch(audit,/expected canonical section dropdown triggers/);
});

test("live public audit polls for Pages propagation before auditing",()=>{
  const audit=read("tests/live-public-audit.mjs");
  // Retry the initial load, cache-busted, until the stamped deployment SHA
  // matches EXPECTED_SHA; a single-shot check races CDN propagation and
  // turns green deploys red.
  assert.match(audit,/AUDIT_PROPAGATION_TIMEOUT_MS/);
  assert.match(audit,/300000/);
  assert.match(audit,/AUDIT_PROPAGATION_INTERVAL_MS/);
  assert.match(audit,/15000/);
  assert.match(audit,/escie_audit_attempt/);
  assert.match(audit,/meta\[name="escie-deployment-sha"\]/);
  assert.match(audit,/observedSha\.toLowerCase\(\) === expectedSha\.toLowerCase\(\)/);
  assert.match(audit,/propagationAttempts/);
  // Polling runs on a throwaway page so stale-deploy errors stay out.
  assert.match(audit,/pollPage/);
  // Hard failure is preserved when the revision never arrives.
  assert.match(audit,/live deployment revision mismatch/);
  // Public live-data endpoint unavailable (4xx or 5xx) is degraded, not fatal.
  assert.match(audit,/escie-public[\s\S]{0,80}status\(\) >= 400/);
});

test("World runtime is no longer expressed as tab navigation",()=>{
  const world=read("world-engine.js");
  const navigation=read("navigation.js");
  assert.match(world,/world-discovery-field/);
  assert.match(world,/world-node-door/);
  assert.match(world,/data-world-layer="people"/);
  assert.match(world,/data-world-layer="places"/);
  assert.match(world,/data-world-layer="moments"/);
  assert.match(world,/data-world-layer="objects"/);
  assert.doesNotMatch(world,/data-world-tab/);
  assert.doesNotMatch(world,/role="tablist"/);
  assert.doesNotMatch(world,/role="tab"/);
  assert.doesNotMatch(world,/aria-selected=/);
  assert.doesNotMatch(navigation,/#world-tab=/);
  // WORLD is held: no public Index door into it, infra stays in the engine.
  assert.doesNotMatch(navigation,/#world-layer=/);
  assert.match(navigation,/id:"world"[^}]*primary:false,public:false/);
  assert.match(navigation,/id:"trace"[^}]*primary:false,public:false/);
});
