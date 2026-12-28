const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");

test("page consistency pass establishes one shared spatial rhythm",()=>{
  const html=read("index.html");
  const css=read("page-rhythm.css");

  assert.match(html,/page-rhythm\.css/);
  assert.match(css,/--escie-page-gutter/);
  assert.match(css,/--escie-page-max/);
  assert.match(css,/--escie-section-gap/);
  assert.match(css,/--escie-section-line/);
  assert.match(css,/\.site-section:not\(#entry\)/);
  assert.match(css,/\.section-inner/);
  assert.match(css,/\.section-drop-trigger/);
  assert.match(css,/\.section-visual/);
  assert.match(css,/\.section-lede/);
  assert.match(css,/\.content-container/);
  assert.match(css,/\.hero-symbol-doors/);
  assert.match(css,/prefers-reduced-motion/);
});

test("page consistency pass preserves the authored ESCIE type system",()=>{
  const css=read("page-rhythm.css");
  assert.match(css,/var\(--escie-font-tiny\)/);
  assert.match(css,/var\(--escie-font-escie\)/);
  assert.doesNotMatch(css,/font-family:\s*Arial\b/);
  assert.doesNotMatch(css,/font-family:\s*Helvetica\b/);
});

process.on("exit",code=>{if(code===0)console.log("::notice title=CHECK page-consistency::ok");});
