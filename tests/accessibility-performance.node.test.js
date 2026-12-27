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

// Unknown paths must land on a branded, accessible doorway back home, and
// must never become an indexable surface of their own.
const notFound=fs.readFileSync(path.join(root,"404.html"),"utf8");
assert(notFound.includes('<meta name="robots" content="noindex, follow">'),"404 page must stay out of search indexes");
assert(notFound.includes('name="viewport"'),"404 page must declare a mobile viewport");
assert(notFound.includes('href="/EscieMusic/"'),"404 page must link back to the public doorway with an absolute path");
assert(notFound.includes('overflow-x:hidden'),"404 page must guard against mobile horizontal overflow");
assert(notFound.includes(':focus-visible'),"404 page links must expose a visible keyboard focus state");
assert(notFound.includes('rel="noopener noreferrer"'),"404 external links must be opener-safe");
assert(!fs.readFileSync(path.join(root,"sitemap.xml"),"utf8").includes("404"),"sitemap must list only the public doorway, never the 404 page");

// Prototype/not-ready surfaces stay hidden from search while their
// infrastructure remains in place.
const specimen=fs.readFileSync(path.join(root,"fonts","prototype","specimen.html"),"utf8");
assert(specimen.includes('<meta name="robots" content="noindex, nofollow">'),"prototype specimen must stay out of search indexes");
assert(specimen.includes('name="viewport"'),"prototype specimen must declare a mobile viewport");

// The public README is the repository doorway: it must point at the live
// site and the standing public-surface rules, with the approved wording.
const readme=fs.readFileSync(path.join(root,"README.md"),"utf8");
assert(readme.includes("https://esciemusic.github.io/EscieMusic/"),"README must link the live public site");
assert(readme.includes("AGENTS.md"),"README must point contributors at the standing rules");
assert(readme.includes("Still in the lab."),"README must keep the approved empty-state wording");
console.log("Accessibility/performance contract: PASS");
