const fs=require("node:fs");
const path=require("node:path");
const assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
const read=name=>fs.readFileSync(path.join(root,name),"utf8");

const index=read("index.html");
const app=read("app.js");

assert.match(index,/id="trace" class="site-section trace-section"/);
assert.match(index,/trace\.css/,"TRACE must have a dedicated presentation layer");
assert.match(app,/trace-experience[^"]*escie-trace/,"TRACE must use the shared ESCIE trace primitive");
assert.match(app,/YOUR THREAD/,"TRACE must frame visitor movement as a thread");
assert.match(app,/FOLLOW THE THREAD/,"TRACE must remain a path, not a feed");
assert.doesNotMatch(app,/PUBLIC GRAPH/,"TRACE should not present itself as a dashboard/graph product");
assert.match(app,/EVERYTHING CAN CONNECT\. NOTHING CONNECTS WITHOUT A REASON\./);

console.log("ESCIE TRACE CONCEPT CONTRACT: PASS");

process.on("exit",code=>{if(code===0)console.log("::notice title=PASS trace-concept::ok");});
