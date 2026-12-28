const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");

test("Trace composition keeps the connection field readable on mobile",()=>{
  const css=read("trace.css");
  assert.match(css,/\.trace-section \.trace-experience-head/);
  assert.match(css,/\.trace-section \.trace-discovery-tools/);
  assert.match(css,/\.trace-section \.trace-connection-field/);
  assert.match(css,/@media\s*\(max-width:700px\)/);
  assert.match(css,/max-width:\s*700px/);
  assert.match(css,/padding:[^;]*0/);
  assert.match(css,/overflow-wrap:\s*anywhere/);
  assert.match(css,/min-width:\s*0/);
});

test("Trace uses one readable content column rather than competing floating layers",()=>{
  const css=read("trace.css");
  assert.match(css,/\.trace-section \.trace-experience-head[^}]*max-width:\s*720px/s);
  assert.match(css,/\.trace-section \.trace-discovery-tools[^}]*max-width:\s*720px/s);
  assert.match(css,/\.trace-section \.trace-connection-field[^}]*max-width:\s*900px/s);
  assert.match(css,/\.trace-section \.trace-signal-grid/);
  assert.match(css,/\.trace-section \.trace-montreal-trace/);
});

test("Mobile break fix A: TRACE is a block column, not the flex breadcrumb",()=>{
  const css=read("trace.css");
  assert.match(css,/\.trace-section \.escie-trace\{display:block;overflow:visible/);
  assert.match(css,/@media\(max-width:700px\)\{[^}]*\.trace-section \.trace-experience-head h3\{max-width:100%/s);
});

process.on("exit",code=>{if(code===0)console.log("::notice title=PASS trace-composition::ok");});
