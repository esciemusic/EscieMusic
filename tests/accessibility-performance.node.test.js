const fs=require("fs");
const path=require("path");
const assert=require("assert");
const root=path.resolve(__dirname,"..");
const index=fs.readFileSync(path.join(root,"index.html"),"utf8");
const style=fs.readFileSync(path.join(root,"style.css"),"utf8");
const aesthetic=fs.readFileSync(path.join(root,"aesthetic.css"),"utf8");
const visuals=fs.readFileSync(path.join(root,"ui","visuals.js"),"utf8");

assert(index.includes('rel="preconnect" href="https://fonts.googleapis.com"'),"Google Fonts origin must be preconnected");
assert(index.includes('family=DM+Serif+Display') && index.includes('family=IBM+Plex+Mono') && index.includes('family=Source+Sans+3'),"three public font families must be loaded");
assert(index.includes('href="accessibility-performance.css"'),"accessibility/performance layer must load");
assert(!/:(?:hover|focus-visible)[^{]*\{[^}]*outline\s*:\s*none/i.test(style),"public style must not remove focus outlines");
assert(!/:(?:hover|focus-visible)[^{]*\{[^}]*outline\s*:\s*none/i.test(aesthetic),"public aesthetic styles must not remove focus outlines");
assert(/iframe[^>]*(?:aria-hidden="true"[^>]*tabindex="-1"|tabindex="-1"[^>]*aria-hidden="true")/.test(visuals),"decorative visual iframes must be removed from the accessibility focus order");
assert(visuals.includes('loading="lazy"'),"visual media must remain lazy loaded");
console.log("Accessibility/performance contract: PASS");
