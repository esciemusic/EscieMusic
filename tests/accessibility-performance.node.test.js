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
assert(index.includes('href="accessibility-performance.css?v=a11y1"'),"accessibility/performance layer must load");
assert(!/:(?:hover|focus-visible)[^{]*\{[^}]*outline\s*:\s*none/i.test(style),"public style must not remove focus outlines");
assert(!/:(?:hover|focus-visible)[^{]*\{[^}]*outline\s*:\s*none/i.test(aesthetic),"public aesthetic styles must not remove focus outlines");
assert(/iframe[^>]*(?:aria-hidden="true"[^>]*tabindex="-1"|tabindex="-1"[^>]*aria-hidden="true")/.test(visuals),"decorative visual iframes must be removed from the accessibility focus order");
assert(visuals.includes('loading="lazy"'),"visual media must remain lazy loaded");
assert(!index.includes('aria-hidden="false"'),"focusable links must not carry redundant aria-hidden=false");
assert(index.includes('data-language="fr" lang="fr"') && index.includes('data-language="es" lang="es"') && index.includes('data-language="en" lang="en"'),"language options must declare their language for assistive tech");
assert((index.match(/data-skyline-layer="(?:night|dusk|day)" alt="" aria-hidden="true" decoding="async"/g)||[]).length===3,"hero skyline layers must decode asynchronously");
for(const labelled of ["hero-skyline-map","record-filters","art-carousel","footer-social"]){
  assert(new RegExp('class="[^"]*'+labelled+'[^"]*" role="group" aria-label=').test(index),labelled+" label must sit on a group role, not a generic div");
}
// WORLD is held: the globe stays in the DOM as infra but hidden from
// sight, assistive tech and the tab order, and its grid display must
// not override [hidden].
assert(/class="entry-world-globe" hidden aria-hidden="true" role="group" aria-label="The World"/.test(index),"held globe must stay hidden with its group label intact");
assert(fs.readFileSync(path.join(root,"entry-globe.css"),"utf8").includes(".entry-world-globe[hidden]{display:none!important}"),"held globe grid display must not override [hidden]");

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

// D polish guards (2026-12-28): header bars, background, tap/type/medallion floors.
const reset=fs.readFileSync(path.join(root,"visual-language-reset.css"),"utf8");
const atmosphere=fs.readFileSync(path.join(root,"atmosphere.css"),"utf8");
const header=fs.readFileSync(path.join(root,"header.css"),"utf8");
const globeCss=fs.readFileSync(path.join(root,"entry-globe.css"),"utf8");
const globeJs=fs.readFileSync(path.join(root,"entry-globe.js"),"utf8");
const typography=fs.readFileSync(path.join(root,"typography.css"),"utf8");
assert(!/--section-accent:#(?:4da3ff|9b59ff|9a9da3|6f3faf)/.test(aesthetic),"section header bars must not use flat saturated accent fills");
assert(reset.includes("border-radius:999px")&&reset.includes(".section-drop-symbol")&&reset.includes("width:34px;height:34px"),"header bar symbol must be a round 34px medallion, not a square tile");
assert(atmosphere.includes("rgba(3,3,6,.26)")&&atmosphere.includes("rgba(3,3,6,.38)")&&!atmosphere.includes("rgba(3,3,6,.62)"),"background overlay must stay under the D-polish ceiling so the skull moon shows");
for(const sel of [".glass-submit",".world-trace-back",".merch-filter",".section-motif-item",".world-index-toggle",".world-tabs button",".footer-social-link",".record-filter-grid select"]){
  assert(reset.includes(sel),sel+" must be covered by the 44px tap-target floor");
}
assert(/min-height:44px/.test(reset),"tap-target floor must be 44px");
assert(globeJs.includes("el.tabIndex=visible?0:-1")&&globeJs.includes('el.style.pointerEvents=visible?"auto":"none"'),"globe back-side points must leave the tab order and tap path");
assert(/\.entry-globe-enter\{[^}]*pointer-events:auto/.test(globeCss)&&!/\.entry-globe-enter\{[^}]*pointer-events:none/.test(globeCss),"held globe centre link infra must stay tap-ready for when WORLD returns");
assert(!/\.hero-path\{[^}]*font-size:10px/.test(reset),"hero paths must not render Pirata at 10px");
assert(reset.includes(".hero-path")&&/font-size:18px/.test(reset),"Pirata floor is 18px");
for(const css of [style,aesthetic,reset,atmosphere,header,globeCss,typography]){
  assert(!/font:(?:500|600|700|800)\s+[^;]*var\(--escie-font-(?:display|signal|escie)\)/.test(css),"Pirata only exists at weight 400; no 500-800 Pirata rules");
}
assert(!index.includes("Pinyon")&&!typography.includes("DM Serif"),"unused Pinyon load and unloaded DM Serif fallback stay removed");
assert(header.includes("width:34px;height:34px"),"header emblem must render at 34px, not a 24px smudge");
assert(reset.includes("width:28px;height:28px"),"small medallions/glyphs must render at 28px or larger");
assert(reset.includes("--faint:rgba(240,237,228,.66)")&&reset.includes("--escie-ui-faint:rgba(216,212,202,.66)")&&reset.includes("--escie-section-faint:rgba(216,212,202,.66)"),"faint text tokens must clear AA contrast on the dark ground");
assert(reset.includes("--escie-purple:#a78fae"),"purple text token must clear AA contrast on the dark ground");
assert(!globeCss.includes("opacity:.35}"),"globe selected state must not dim the medallion flat");
// Skull/header/tap/Pirata/a11y pass guards.
const worldEngine=fs.readFileSync(path.join(root,"world-engine.js"),"utf8");
assert(index.includes('id="glass-eye-panel"')&&worldEngine.includes('glass-eye-world-panel')&&!worldEngine.includes('id=\\"glass-eye-panel\\"'),"glass-eye-panel id must be unique");
for(const sel of [".index-map-link",".index-map-section-toggle","#now .empty-state a",".glass-participation-types button",".section-motif-item",".world-discovery-depth-toggle",".hero-scroll-cue"]){
  assert(reset.includes(sel),sel+" must reach the 44px tap floor");
}
assert(reset.includes(".glass-eye-section .glass-eye-body")&&reset.includes("font-family:var(--escie-font-body)"),"Orbitron sentences must read in the body face");
assert(reset.includes("font-weight:400;font-synthesis:none"),"Pirata renders at weight 400 only");
assert(reset.includes(".index-map-link-symbol{width:28px;height:28px}"),"index medallions render at 28px or larger");
assert(reset.includes(".social-icon,.entry-social-link .social-icon"),"social rows share one medallion treatment");
const sectionArchives=fs.readFileSync(path.join(root,"section-archives.js"),"utf8");
assert(sectionArchives.includes('img.setAttribute("aria-hidden","true")'),"decorative section photos are hidden from assistive tech");
assert(worldEngine.includes("esc(title(r))"),"encounter images carry meaningful alt text");
console.log("Accessibility/performance contract: PASS");

// A11y + i18n + mobile-fit guards (2026-12-29).
const a11yCss=fs.readFileSync(path.join(root,"accessibility-performance.css"),"utf8");
const appJs=fs.readFileSync(path.join(root,"app.js"),"utf8");
const languageJs=fs.readFileSync(path.join(root,"language.js"),"utf8");
assert(index.indexOf("accessibility-performance.css")>index.indexOf("visual-language-reset.css"),"accessibility layer must load last so its floors win");
assert(a11yCss.includes("overflow-x:clip")&&a11yCss.includes("min-height:44px")&&a11yCss.includes("font-size:max(16px,1em)"),"mobile overflow, tap and iOS-zoom floors present");
assert(!index.includes('behavior:"smooth"'),"no unconditional smooth scroll; reduced-motion visitors get auto");
assert(index.includes('hreflang="fr"')&&index.includes('hreflang="es"')&&index.includes("?lang=fr"),"shareable language alternates declared");
assert(index.includes('URLSearchParams(window.location.search).get("lang")'),"?lang= wins on first paint");
assert(languageJs.includes('url.searchParams.set("lang", normalized)'),"language switch updates the shareable URL");
assert(languageJs.includes("characterData:true")&&languageJs.includes("attributeFilter"),"dynamic copy and aria attributes re-translate");
assert((appJs.match(/<h3 id="record-inspector-title">/g)||[]).length>=3,"inspector dialog keeps its aria-labelledby target when opened");
assert(appJs.includes('event.key === "Tab" && !modal.hidden'),"inspector dialog traps Tab while aria-modal");
assert(notFound.includes("font-size:18px")&&notFound.includes("min-height:44px"),"404 links meet the Pirata and tap floors");
console.log("A11y/i18n/mobile guards: PASS");
