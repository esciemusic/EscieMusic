const fs=require("fs");
const path=require("path");
const assert=require("assert");
const root=path.resolve(__dirname,"..");
const index=fs.readFileSync(path.join(root,"index.html"),"utf8");
const style=fs.readFileSync(path.join(root,"style.css"),"utf8");
const aesthetic=fs.readFileSync(path.join(root,"aesthetic.css"),"utf8");
const visuals=fs.readFileSync(path.join(root,"ui","visuals.js"),"utf8");

assert(index.includes('rel="preconnect" href="https://fonts.googleapis.com"'),"Google Fonts origin must be preconnected");
assert(index.includes('family=Pirata+One') && index.includes('family=IBM+Plex+Mono') && index.includes('family=Source+Sans+3'),"three public font families must be loaded");
assert(index.includes('href="accessibility-performance.css"'),"accessibility/performance layer must load");
assert(!/:(?:hover|focus-visible)[^{]*\{[^}]*outline\s*:\s*none/i.test(style),"public style must not remove focus outlines");
assert(!/:(?:hover|focus-visible)[^{]*\{[^}]*outline\s*:\s*none/i.test(aesthetic),"public aesthetic styles must not remove focus outlines");
assert(/iframe[^>]*(?:aria-hidden="true"[^>]*tabindex="-1"|tabindex="-1"[^>]*aria-hidden="true")/.test(visuals),"decorative visual iframes must be removed from the accessibility focus order");
assert(visuals.includes('loading="lazy"'),"visual media must remain lazy loaded");
assert(!index.includes('aria-hidden="false"'),"focusable links must not carry redundant aria-hidden=false");
assert(index.includes('data-language="fr" lang="fr"') && index.includes('data-language="es" lang="es"') && index.includes('data-language="en" lang="en"'),"language options must declare their language for assistive tech");
assert((index.match(/data-skyline-layer="(?:night|dusk|day)" alt="" aria-hidden="true" decoding="async"/g)||[]).length===3,"hero skyline layers must decode asynchronously");
for(const labelled of ["hero-skyline-map","entry-world-globe","record-filters","art-carousel","footer-social"]){
  assert(new RegExp('class="[^"]*'+labelled+'[^"]*" role="group" aria-label=').test(index),labelled+" label must sit on a group role, not a generic div");
}
console.log("Accessibility/performance contract: PASS");
