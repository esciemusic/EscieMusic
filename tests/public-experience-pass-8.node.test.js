const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");

const root=path.resolve(__dirname,"..");
const read=file=>fs.readFileSync(path.join(root,file),"utf8");

test("Public Experience Pass 8 scrolls deep hero World links to the opened World section",()=>{
  const app=read("app.js");
  assert.match(app,/const isDeepWorldRoute=\/\^\(world-node=\|world-tab=\)\/.test\(hashRoute\)/);
  assert.match(app,/accordion\.open\(activeRoute, isDeepWorldRoute\)/);
});

test("Public Experience Pass 8 gives direct deep links a real section scroll target",()=>{
  const index=read("index.html");
  assert.match(index,/else if\(shouldScroll&&target\.classList\.contains\("section-open"\)\)\{/);
  assert.match(index,/window\.scrollTo\(\{top:Math\.max\(0,top\),behavior:"smooth"\}\)/);
});

test("Public Experience Pass 8 keeps the Index compact while exposing section depth",()=>{
  const app=read("app.js");
  assert.match(app,/class="index-map-count"/);
  assert.match(app,/entries\.length/);
  assert.match(app,/aria-label="[^"]*Open/);
});

test("Public Experience Pass 8 makes globe node identity visible to keyboard users",()=>{
  const style=read("style.css");
  const aesthetic=read("aesthetic.css");
  assert.doesNotMatch(style,/\.entry-globe-point::after\{/);
  assert.match(aesthetic,/\.entry-globe-point::after\{/);
  assert.match(aesthetic,/\.entry-globe-point:focus-visible::after/);
  assert.match(aesthetic,/\.entry-globe-point:hover::after/);
});

test("Public Experience Pass 8 keeps HOME primary with WORLD and TRACE held",()=>{
  const nav=read("navigation.js");
  assert.match(nav,/order:\["home"\]/);
  assert.match(nav,/id:"home".*primary:true.*order:1/);
  assert.match(nav,/id:"world".*primary:false,public:false.*order:2/);
  assert.match(nav,/id:"trace".*primary:false,public:false.*order:3/);
});
