const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const css=fs.readFileSync(path.join(root,"ui-primitives.css"),"utf8");
const index=fs.readFileSync(path.join(root,"index.html"),"utf8");
const world=fs.readFileSync(path.join(root,"world","index.html"),"utf8");

for(const token of [
  ".escie-symbol-glyph",
  ".escie-node",
  ".escie-signal",
  ".escie-field-label",
  ".escie-trace",
  ".escie-lens",
  ".escie-index"
]){
  assert.match(css,new RegExp(token.replace(/[.*+?^$\\{}()|[\]\\]/g,"\\$&")),token+" primitive must exist");
}

assert.match(css,/prefers-reduced-motion:reduce/,"primitives must honor reduced motion");
assert.match(css,/min-height:48px/,"mobile lens must preserve a reachable target");
assert.ok(index.includes('<link rel="stylesheet" href="ui-primitives.css">'),"home must load UI primitives");
assert.ok(world.includes('<link rel="stylesheet" href="../ui-primitives.css">'),"World must load UI primitives");
assert.ok(index.indexOf('ui-primitives.css')>index.indexOf('atmosphere.css'),"primitives must load after atmosphere");

console.log("ESCIE UI primitives contract: PASS");

process.on("exit",code=>{if(code===0)console.log("::notice title=PASS ui-primitives::ok");});
