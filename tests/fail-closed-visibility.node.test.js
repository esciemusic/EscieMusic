const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");

test("absent visibility normalizes to withheld, never public",()=>{
  const {normalizeEscieRecord}=require("../data/record-contract.js");
  const bare=normalizeEscieRecord({id:"x",type:"object",title:"X",published:true});
  assert.equal(bare.visibility,"withheld");
  assert.equal(bare.player_visible,false);
  const open=normalizeEscieRecord({id:"y",type:"object",title:"Y",published:true,visibility:"public",player_visible:true});
  assert.equal(open.visibility,"public");
  assert.equal(open.player_visible,true);
});

test("public publishing gate requires explicit public visibility",()=>{
  const publishing=require("../data/public-publishing.js");
  assert.equal(publishing.approved({id:"a",published:true}),false);
  assert.equal(publishing.approved({id:"a",published:true,visibility:"withheld"}),false);
  assert.equal(publishing.approved({id:"a",published:true,visibility:"unknown-value"}),false);
  assert.equal(publishing.approved({id:"a",published:true,visibility:"public"}),true);
  assert.equal(publishing.approved({id:"a",visibility:"public"}),false);
});

test("search index requires explicit public visibility",()=>{
  const index=require("../search/index.js");
  assert.equal(index.add({id:"a",title:"A",published:true}),null);
  assert.equal(index.add({id:"b",title:"B",published:true,visibility:"private"}),null);
  const entry=index.add({id:"c",title:"C",published:true,visibility:"public"});
  assert.equal(entry.id,"c");
});

test("registry public surfaces require explicit public and published",()=>{
  const registry=read("data/registry.js");
  assert.match(registry,/record\.published===true&&String\(record\.visibility\|\|""\)\.toLowerCase\(\)==="public"/);
  assert.doesNotMatch(registry,/record\.published!==false/);
});

test("live projection and record defaults are fail-closed",()=>{
  assert.match(read("data/public-live.js"),/row\.visibility\|\|"WITHHELD"/);
  assert.doesNotMatch(read("data/record-contract.js"),/visibility\|\|"public"/);
  assert.doesNotMatch(read("record.js"),/VISIBILITY\.PUBLIC,\s*\n\s*\n\s*public_disclosure:/);
});

test("bandana wording and held social doors match the locks",()=>{
  const agents=read("AGENTS.md");
  assert.doesNotMatch(agents,/white-cashew bandana/);
  assert.match(agents,/midnight-blue\s+and gold bandana, always on the left/);
  const readme=read("README.md");
  assert.doesNotMatch(readme,/youtube\.com|tiktok\.com/i);
  assert.match(readme,/instagram\.com\/officialescie/);
});
