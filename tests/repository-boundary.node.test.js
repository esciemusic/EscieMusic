const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
test("public/Central boundary",()=>{
 assert.match(read("ARCHITECTURE.md"),/EscieCentral/);
 assert.doesNotMatch(read("index.html"),/EscieCentral|github\.com\/esciemusic\/EscieCentral/i);
 assert.doesNotMatch(read("data\/file-manifest.js"),/central-connect\/|central\//i);
 assert.equal(fs.existsSync(path.join(root,"central-connect")),false,"public repo must not ship the legacy Central surface");
 assert.equal(fs.existsSync(path.join(root,"central")),false,"public repo must not ship the legacy Central surface");
});
test("public has no server credentials",()=>{const bad=/(SUPABASE_(SERVICE_ROLE_KEY|SECRET_KEY)|service_role|BEGIN (RSA|OPENSSH) PRIVATE KEY)/i;assert.doesNotMatch(read("index.html"),bad);});
console.log("PUBLIC BOUNDARY PASS");

// TEMP DEBUG (revert before merge): surface failing contract via annotation.
{
  const cp=require("child_process");
  const list=["health","ingestion","module-references","performance","layer-balance","universe-contract","service-contract","syntax-all","surface-architecture","gameplay-3d-contract","publishing","record","release-firewall","release-injector","release-runtime","site-loads","public-site-a-z","system","world-engine","integration-contract","glass-eye-pass-1","unified-entity-contract","web-foundation","web-experience-pass-2","web-experience-pass-3","web-experience-pass-4","world-synthetic","content-lifecycle","world-elements-contract","symbol-consistency","animated-series-contract","visual-atmosphere","ui-primitives","typography-contract","header-contract","hero-contract","live-public-audit","trace-concept","page-consistency","trace-composition","hero-hierarchy","glass-eye-presentation","accessibility-performance","visual-language-reset"];
  for(const round of [1,2]){ for(const name of list){
    const r=cp.spawnSync(process.execPath,["--test","tests/"+name+".node.test.js"],{encoding:"utf8"});
    if(r.status!==0){
      const out=((r.stdout||"")+(r.stderr||"")).split("\n").filter(l=>/AssertionError|Error|assert|expected|actual/i.test(l)).slice(0,3).join(" | ").slice(0,450);
      console.log("::error title=FAILED round"+round+" "+name+"::"+out.replace(/%/g,"%25"));
      process.exit(1);
    }
  }
  } console.log("::notice title=ALL CONTRACTS PASS::debug sweep clean x2");
}
