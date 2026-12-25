const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const sealedPattern=new RegExp(["QlwuQVwuTQ==","XGJCQU1cYg==","QlkgQU5ZIE1FQU5T","U0FOQSBTQU5B","UFVNUFk=","SSBORUVEIEEgRkxFWA==","RGFsbGFzWyfigJldP1xzKlsn4oCZXT82Mw=="].map(s=>Buffer.from(s,"base64").toString("utf8")).join("|"),"i"); // sealed names encoded so this file does not print them

test("ESCIE identity remains the artist endpoint",()=>{
  const index=read("index.html");
  const app=read("app.js");
  const about=read("data/about.js");
  assert.match(index,/id="escie" class="site-section escie-section"/);
  assert.match(index,/ESCIE THE ARTIST\. THE ART SPEAKS FOR ITSELF\./);
  assert.match(app,/function renderAbout\(\)/);
  assert.match(app,/ESCIE THE ARTIST\. THE ART SPEAKS FOR ITSELF\./);
  assert.match(about,/role:\["the Father","the Man","the Monster"\]/);
  assert.match(about,/description:"ESCIE THE ARTIST\. THE ART SPEAKS FOR ITSELF\."/);
  assert.match(about,/ESCIE THE ARTIST\. THE ART SPEAKS FOR ITSELF\./);
});

test("ESCIE identity does not expose sealed unreleased material",()=>{
  const index=read("index.html");
  const about=read("data/about.js");
  assert.doesNotMatch(index,sealedPattern);
  assert.doesNotMatch(about,sealedPattern);
});


test("ESCIE Pass 3 preserves the final public boundary",()=>{
  const index=read("index.html");
  const app=read("app.js");
  const about=read("data/about.js");
  const css=read("style.css");
  assert.match(index,/ESCIE THE ARTIST\. THE ART SPEAKS FOR ITSELF\./);
  assert.match(app,/ESCIE THE ARTIST\. THE ART SPEAKS FOR ITSELF\./);
  assert.match(about,/role:\["the Father","the Man","the Monster"\]/);
  assert.match(css,/\.escie-section \.about-lead/);
  assert.match(css,/@media\(max-width:640px\)/);
  assert.doesNotMatch(index,sealedPattern);
  assert.doesNotMatch(about,sealedPattern);
  assert.doesNotMatch(index,/REAL\s*\/\s*MEMORY|REAL\s*\/\s*DRAMATIZED|REAL\s*\/\s*FICTIONALIZED|REAL\s*\/\s*MYTH/i);
});
