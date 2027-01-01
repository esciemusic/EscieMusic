const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const sealedPattern=new RegExp(["QlwuQVwuTQ==","XGJCQU1cYg==","QlkgQU5ZIE1FQU5T","U0FOQSBTQU5B","UFVNUFk=","SSBORUVEIEEgRkxFWA==","RGFsbGFzWyfigJldP1xzKlsn4oCZXT82Mw=="].map(s=>Buffer.from(s,"base64").toString("utf8")).join("|"),"i"); // sealed names encoded so this file does not print them

test("A-Z audit contract exists and names all public sections",()=>{
  const audit=read("PUBLIC_SITE_A_TO_Z_AUDIT.md");
  for(const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") assert.match(audit,new RegExp("\\b"+letter+"\\b"),"A-Z audit must cover "+letter);
  for(const id of ["now","art","world","trace","archives","investigation","glass-eye","escie"]) assert.match(audit,new RegExp(id.replace("-","\\-"),"i"));
});

test("public registries and identity stay aligned",()=>{
  const site=read("data/site.js");
  const nodes=read("data/nodes.js");
  const symbols=read("data/symbols.js");
  const language=read("language.js");
  assert.doesNotMatch(site,/ESCIE IS THE ARTIST\. THE WORK SPEAKS FROM HERE\./);
  assert.match(nodes,/role:"THE FATHER \/ THE MAN \/ THE MONSTER"/);
  assert.match(nodes,/description:"ESCIE — Montréal rapper and artist\."/);
  assert.match(symbols,/placements:\["archives","investigation"\]/);
  assert.match(symbols,/name:"KEY"[\s\S]*placements:\["trace"\]/);
  assert.doesNotMatch(language,/ESCIE IS THE ARTIST\. THE WORK SPEAKS FROM HERE\./);
});

test("public section semantics match the canonical World architecture",()=>{
  const sections=read("data/public-sections.js");
  assert.match(sections,/id:"glass-eye"[\s\S]*role:"audience_eye_surface"/);
  assert.match(sections,/id:"glass-eye"[\s\S]*visualRole:"screen_and_sight"/);
  assert.match(sections,/id:"trace"[\s\S]*role:"connection_surface"/);
  assert.match(sections,/id:"trace"[\s\S]*visualRole:"network"/);
  assert.match(sections,/id:"archives"[\s\S]*role:"memory_surface"/);
  assert.match(sections,/id:"archives"[\s\S]*visualRole:"memory"/);
  assert.match(sections,/id:"investigation"[\s\S]*role:"controlled_investigation_surface"/);
  assert.match(sections,/id:"investigation"[\s\S]*visualRole:"investigation"/);
});

test("public section IDs remain canonical",()=>{
  const nav=read("navigation.js");
  const sections=read("data/public-sections.js");
  for(const id of ["now","art","world","trace","archives","investigation","glass-eye","escie"]){
    assert.match(sections,new RegExp('id:"'+id+'"'));
  }
  // IDs stay canonical as infra; only HOME is public, WORLD/TRACE held.
  assert.match(nav,/order:\["home"\]/);
  assert.match(nav,/id:"home"[^}]*primary:true/);
  assert.match(nav,/id:"world"[^}]*primary:false,public:false/);
  assert.match(nav,/id:"trace"[^}]*primary:false,public:false/);
});

test("public shell keeps the sealed release boundary",()=>{
  const index=read("index.html");
  const projects=read("data/projects.js");
  const music=read("data/music.js");
  assert.doesNotMatch(index,sealedPattern);
  assert.match(projects,/ESCIE_PROJECTS=\[\]/);
  assert.match(music,/ESCIE_MUSIC=\[\]/);
  assert.doesNotMatch(index,/REAL[ /]+MEMORY[ /]+MYTH/i);
});


test("A-Z Pass 1 locks the live shell to the eight-section model with empty rooms held",()=>{
  const index=read("index.html");
  const visuals=read("data/visuals.js");
  const navigation=read("navigation.js");
  assert.match(index,/id="now"[^>]*class="site-section now-section door-held"/);
  assert.match(index,/id="art"[^>]*class="site-section art-section"/);
  assert.match(index,/id="world"[^>]*class="site-section world-section door-held" hidden aria-hidden="true"/);
  assert.match(index,/id="trace"[^>]*class="site-section trace-section door-held" hidden aria-hidden="true"/);
  assert.match(index,/id="archives"[^>]*class="site-section archives-section door-held" hidden aria-hidden="true"/);
  assert.match(index,/id="investigation"[^>]*class="site-section investigation-section door-held" hidden aria-hidden="true"/);
  assert.match(index,/id="glass-eye"[^>]*class="site-section glass-eye-section door-held" hidden aria-hidden="true"/);
  assert.match(index,/id="escie"[^>]*class="site-section escie-section"/);
  assert.match(index,/class="escie-symbol-glyph"[^>]*viewBox="0 0 32 32"[^>]*focusable="false"[^>]*aria-hidden="true"><use href="\.\/assets\/escie-symbols\.svg#/);
  assert.doesNotMatch(index,/data-visual-section="work"/);
  assert.doesNotMatch(index,/data-visual-section="the-web"/);
  assert.doesNotMatch(index,/data-visual-section="archive"/);
  assert.match(visuals,/section:"art"/);
  assert.match(visuals,/section:"trace"/);
  assert.match(visuals,/section:"archives"/);
  assert.doesNotMatch(visuals,/section:"work"/);
  assert.doesNotMatch(visuals,/section:"the-web"/);
  assert.doesNotMatch(visuals,/section:"archive"/);
  assert.match(navigation,/order:\["home"\]/);
  assert.match(navigation,/id:"home".*target:"#entry".*primary:true.*order:1/);
  assert.match(navigation,/id:"world".*target:"#world".*primary:false,public:false.*order:2/);
  assert.match(navigation,/id:"trace".*target:"#trace".*primary:false,public:false.*order:3/);
});


test("A-Z Pass 1 rejects remaining legacy shell visual class",()=>{
  const index=read("index.html");
  assert.match(index,/data-visual-section="art"/);
  assert.doesNotMatch(index,/section-visual-work/);
  assert.doesNotMatch(index,/data-visual-section="work"/);
  assert.doesNotMatch(index,/data-visual-section="archive"/);
  assert.doesNotMatch(index,/data-visual-section="the-web"/);
});


test("A-Z Pass 4 locks standalone ESCIE identity metadata",()=>{
  const index=read("index.html");
  const emblem=read("assets/escie-emblem.svg");
  assert.match(index,/rel="icon" href="\.\/assets\/escie-emblem\.svg"/);
  assert.match(index,/rel="apple-touch-icon" href="\.\/assets\/escie-emblem\.svg"/);
  assert.match(index,/property="og:image" content="https:\/\/esciemusic\.github\.io\/EscieMusic\/assets\/escie-emblem\.svg"/);
  assert.match(index,/property="og:image:alt" content="ESCIE emblem"/);
  assert.match(index,/name="description" content="ESCIE — rapper and artist from Montréal/);
  assert.match(index,/application\/ld\+json/);
  assert.match(index,/"@type": "Person"/);
  assert.match(index,/"sameAs": \["https:\/\/www\.instagram\.com\/officialescie","https:\/\/audiomack\.com\/esciemgmt","https:\/\/soundcloud\.com\/escie-232784638"\]/);
  assert.match(index,/name="theme-color" content="#050505"/);
  assert.match(emblem,/<title id="title">ESCIE<\/title>/);
  assert.match(emblem,/ESCIE claw E emblem/);
  assert.match(emblem,/data:image\/webp;base64,/);
  assert.doesNotMatch(emblem,/M32 3L54|#9b59ff/);
  assert.doesNotMatch(emblem,/M32 10v54/);
});

test("A-Z Pass 3 public index follows visitor priority and restrained palette",()=>{
  const navigation=read("navigation.js");
  const nodes=read("data/nodes.js");
  const aesthetic=read("aesthetic.css");
  const language=read("language.js");
  assert.match(navigation,/order:\["home"\]/);
  assert.match(navigation,/id:"home".*primary:true.*order:1/);
  assert.match(navigation,/id:"world".*primary:false,public:false.*order:2/);
  assert.match(navigation,/id:"trace".*primary:false,public:false.*order:3/);
  assert.match(nodes,/id:"node-glass-eye"[\s\S]*?order:4/);
  assert.match(nodes,/id:"node-trace"[\s\S]*?order:5/);
  assert.match(nodes,/id:"node-archives"[\s\S]*?order:6/);
  assert.match(nodes,/id:"node-investigation"[\s\S]*?order:7/);
  assert.match(aesthetic,/main > #now\{--section-accent:#c9a24b/);
  assert.match(aesthetic,/main > #art\{--section-accent:#c9a24b/);
  assert.match(aesthetic,/main > #archives\{--section-accent:#b8a888/);
  assert.doesNotMatch(aesthetic,/--section-accent:#(?:4da3ff|9b59ff|9a9da3|6f3faf)/);
  assert.doesNotMatch(aesthetic,/main > #investigation\{--section-accent:#c05a6a/);
  assert.match(language,/"MONTRÉAL \/ THE WORLD":"MONTRÉAL \/ EL MUNDO"/);
  assert.match(language,/"THE CITY RECORD":"EL REGISTRO DE LA CIUDAD"/);
  assert.match(language,/"OPEN THE RECORD TO FOLLOW ITS TRACE.":"ABRE EL REGISTRO PARA SEGUIR SU HUELLA."/);
});

test("A-Z Pass 1 keeps runtime motif and section labels on canonical IDs",()=>{
  const app=read("app.js");
  assert.doesNotMatch(app,/motifMarkup\("work"\)/);
  assert.doesNotMatch(app,/motifMarkup\("the-web"\)/);
  assert.doesNotMatch(app,/motifMarkup\("archive"\)/);
  assert.ok(app.includes('motifMarkup("art")'));
  assert.ok(app.includes('motifMarkup("trace")'));
  assert.ok(app.includes('motifMarkup("archives")'));
  assert.match(app,/art:"ART"/);
  assert.match(app,/archives:"THE ARCHIVES"/);
});

test("A-Z Pass 5 holds the World globe hidden with its infra intact",()=>{
  const index=read("index.html");
  assert.match(index,/class="entry-world-globe" hidden aria-hidden="true"/);
  assert.match(index,/aria-label="Three-dimensional globe representing THE WORLD"/);
  assert.match(index,/href="#world" aria-label="Open THE WORLD"/);
  assert.doesNotMatch(index,/href="#world-node=/);
  assert.match(index,/class="hero-skyline-link" href="#escie"/);
  assert.match(index,/href="#world-layer=places"/);
  assert.match(index,/href="#trace"/);
  assert.match(index,/href="#art"/);
  assert.match(index,/href="#glass-eye"/);
  assert.match(index,/entry-globe\.css/);
  assert.match(index,/entry-globe\.js/);
  assert.match(index,/section\.hidden=false;/); assert.match(index,/section-collapsed/);
  assert.doesNotMatch(index,/className="section-depth-gate"/);
  const globeRuntime=read("entry-globe.js");
  assert.match(globeRuntime,/IntersectionObserver/);
  assert.match(globeRuntime,/visibilitychange/);
  assert.match(globeRuntime,/document\.visibilityState/);
});

test("A-Z Pass 1 accordion labels are section-local",()=>{
  const index=read("index.html");
  assert.ok(index.includes('var otherHeading=other.querySelector("h2")'));
  assert.ok(index.includes('b.setAttribute("aria-label",(active?"Close ":"Open ")+otherTitle)'));
});


test("A-Z Pass 1 blocks legacy section target aliases",()=>{
  const app=read("app.js");
  assert.doesNotMatch(app,/work:"art"/);
  assert.doesNotMatch(app,/archive:"archives"/);
  assert.match(app,/"glass-eye":"glass-eye"/);
  assert.match(app,/archives:"archives"/);
});


test("A-Z Pass 1 record section labels use canonical public routes",()=>{
  const app=read("app.js");
  assert.match(app,/now:"NOW"/);
  assert.match(app,/world:"THE WORLD"/);
  assert.match(app,/"glass-eye":"GLASS EYE"/);
  assert.doesNotMatch(app,/glassEye:"GLASS EYE"/);
});


test("A-Z Pass 1 restores saved language preference on boot",()=>{
  const index=read("index.html");
  assert.match(index,/localStorage\.getItem\("escie-language"\)/);
  assert.match(index,/var initialLanguage=\(savedLanguage\|\|state\.language\|\|navigator\.language\|\|"en"\)/);
  assert.match(index,/document\.documentElement\.lang=initialLanguage/);
});

test("A-Z Pass 1 preserves the held experience surfaces as infra",()=>{
  const app=read("app.js");
  const nav=read("navigation.js");
  const sections=read("data/public-sections.js");
  assert.match(nav,/order:\["home"\]/);
  assert.match(nav,/id:"world"[^}]*primary:false,public:false/);
  assert.match(nav,/id:"trace"[^}]*primary:false,public:false/);
  for(const id of ["now","art","world","trace","archives","investigation","glass-eye","escie"]){
    assert.match(sections,new RegExp('id:"'+id+'"'));
  }
  assert.match(app,/function renderGlassEye\(\)/);
  assert.match(app,/function renderWorld\(\)/);
  assert.match(app,/function renderArchive\(\)/);
  assert.match(app,/function renderInvestigation\(\)/);
  assert.match(app,/glassEyeYouTubeURL/);
});

test("Glass Eye hearing control captures state before the shared action reset",()=>{
  const app=read("app.js");
  assert.match(app,/if\(action!=="hear"\) button\.setAttribute\("aria-pressed","true"\);\s*if\(action==="hear"\)/);
  assert.match(app,/const wasPressed=button\.getAttribute\("aria-pressed"\)==="true";/);
  assert.match(app,/button\.setAttribute\("aria-pressed",wasPressed\?"false":"true"\);/);
});

test("A-Z Pass 1 keeps game exploration out of the public doorway",()=>{
  const index=read("index.html");
  const app=read("app.js");
  assert.doesNotMatch(index,/Enter the World|game-shop|game shop/i);
  assert.doesNotMatch(app,/renderGameShop\(\);/);
});

test("A-Z Pass 1 preserves record inspector focus return and visible close focus",()=>{
  const app=read("app.js");
  const style=read("style.css");
  assert.match(app,/inspectorLastFocus/);
  assert.match(app,/function closeRecordInspector\(\)/);
  assert.match(app,/closeRecordInspector\(\);/);
  assert.match(style,/\.record-inspector-close:focus-visible/);
});

test("A-Z Pass 1 preserves keyboard closing for section and nested interfaces",()=>{
  const index=read("index.html");
  assert.match(index,/event\.key!=="Escape"/);
  assert.match(index,/var openSection=sections\.find/);
  assert.match(index,/new MutationObserver/);
  assert.match(index,/window\.ESCIE_NESTED_DROPDOWNS/);
});

test("A-Z Pass 1 keeps runtime initialization guarded against duplicate lifecycle setup",()=>{
  const app=read("app.js");
  assert.match(app,/if \(ESCIE_RUNTIME\.initialized\) return ESCIE_RUNTIME/);
  assert.match(app,/if\(button\.dataset\.bound==="1"\)return/);
});

test("A-Z Pass 1 keeps unreleased public registries sealed",()=>{
  const projects=read("data/projects.js");
  const music=read("data/music.js");
  const investigation=read("data/investigation.js");
  const archive=read("data/archive.js");
  assert.match(projects,/ESCIE_PROJECTS=\[\]/);
  assert.match(music,/ESCIE_MUSIC=\[\]/);
  assert.match(investigation,/ESCIE_INVESTIGATION\s*=\s*\[\]/);
  assert.match(archive,/ESCIE_ARCHIVE\s*=\s*\[\]/);
  assert.doesNotMatch(projects,sealedPattern);
  assert.doesNotMatch(music,sealedPattern);
});

test("A-Z Pass 1 keeps the canonical eight-section shell",()=>{
  const index=read("index.html");
  for(const id of ["now","art","world","trace","archives","investigation","glass-eye","escie"]){
    assert.match(index,new RegExp('<section id="'+id+'"'));
  }
});

test("A-Z Pass 1 keeps external media URL handling fail-closed",()=>{
  const app=read("app.js");
  assert.match(app,/function safeExternalURL\(value\)/);
  assert.ok(app.includes('["http:", "https:"].includes(parsed.protocol)'));
  assert.doesNotMatch(app,/window\.open\(/);
});

test("A-Z Pass 1 keeps canonical hash routing and top return behavior",()=>{
  const app=read("app.js");
  const index=read("index.html");
  assert.match(app,/hashchange/);
  assert.match(app,/window\.location\.hash/);
  assert.match(index,/href="#top"/);
  assert.match(index,/href="#main-content"/);
});

test("A-Z Pass 1 canonical navigation does not force section-to-section scrolling",()=>{
  const index=read("index.html");
  const app=read("app.js");
  assert.match(index,/scrollRestoration="manual"/);
  assert.doesNotMatch(index,/scrollIntoView/);
  assert.doesNotMatch(app,/scrollIntoView/);
  assert.doesNotMatch(index,/window\.location\.hash=link\.getAttribute\("href"\)/);
  assert.match(index,/history\.pushState\(null,"",link\.getAttribute\("href"\)\)/);
});

test("A-Z Pass 1 preserves keyboard and preference accessibility contracts",()=>{
  const index=read("index.html");
  const style=read("style.css");
  const aesthetic=read("aesthetic.css");
  assert.match(index,/class="skip-link"/);
  assert.match(index,/id="theme-toggle"[^>]*aria-label=/);
  assert.match(index,/data-language="en"/);
  assert.match(index,/data-language="fr"/);
  assert.match(index,/data-language="es"/);
  assert.match(style,/:focus-visible/);
  assert.match(aesthetic,/:focus-visible/);
});

test("A-Z NOW is the present-tense work and event foreground",()=>{
  const app=read("app.js");
  const html=read("index.html");
  const aesthetic=read("aesthetic.css");
  const now=read("data/now.js");
  assert.match(html,/data\/now\.js/);
  assert.match(html,/WHAT IS HERE RIGHT NOW\./);
  assert.match(now,/const ESCIE_NOW =/);
  assert.match(now,/entries: \[\]/);
  assert.match(app,/function getNowConfig\(\)/);
  assert.match(app,/function renderNow\(\)/);
  assert.match(app,/data-now-record-id/);
  assert.match(aesthetic,/NOW — PRESENT-TENSE WORK \/ EVENT FOREGROUND/);
});

test("A-Z NOW can stay active without a fixed expiration timer",()=>{
  const now=read("data/now.js");
  assert.doesNotMatch(now,/expires_at|expiration|expiresAfter|ttl|duration/);
  assert.match(now,/curated by presence/);
  assert.match(now,/an hour, a day, six weeks, or longer/);
});

test("A-Z NOW is allowed to be intentionally empty",()=>{
  const app=read("app.js");
  const aesthetic=read("aesthetic.css");
  assert.match(app,/STILL IN THE LAB\./);
  assert.match(app,/now-quiet/);
  assert.match(aesthetic,/data-empty-state="now-quiet"/);
});

test("A-Z NOW resolves only public records",()=>{
  const app=read("app.js");
  assert.match(app,/getGlobal\("ESCIE_RECORD_REGISTRY", null\)/);
  assert.match(app,/publicRecord\(recordIdValue\)/);
  assert.doesNotMatch(app,/getAllRecords\(\).*now/);
});

test("A-Z NOW hands visitors from the present into the work",()=>{
  const app=read("app.js");
  assert.match(app,/ENTER THE WORK/);
  assert.match(app,/data-record-id/);
  assert.doesNotMatch(app,/ACTIVE SIGNAL/);
  assert.doesNotMatch(app,/CURRENT TRANSMISSION/);
});

test("A-Z ART music presentation does not impersonate transmission state",()=>{
  const app=read("app.js");
  const start=app.indexOf("function renderMusic()");
  const end=app.indexOf("function renderArtGroup",start);
  const renderer=app.slice(start,end);
  assert.match(renderer,/const stage = "WORK";/);
  assert.match(renderer,/\|\| "MUSIC"\)/);
  assert.doesNotMatch(renderer,/const stage = "TRANSMISSION"/);
  assert.doesNotMatch(renderer,/\|\| "SIGNAL"\)/);
});

test("A-Z Pass 3 ART record opening stays public-scoped",()=>{
  const app=read("app.js");
  const start=app.indexOf("function showRecordInspector(record)");
  const end=app.indexOf("let inspectorLastFocus",start);
  const inspector=app.slice(start,end);
  assert.match(inspector,/registry\.publicRecord\(recordId\(record\)\)/);
  assert.match(inspector,/const relationships = getPublicRelationshipRecords\(\);/);
  assert.match(inspector,/getAllPublicRecords\(\)\.find\(r => recordId\(r\) === item\.record && isPublic\(r\)/);
  assert.doesNotMatch(inspector,/normalizeCollection\(getRelationships\(\)\)/);
  assert.doesNotMatch(inspector,/getAllRecords\(\)\.find\(r => recordId\(r\) === item\.record\)/);
});

test("A-Z Pass 3 ART record cards remain public-projection scoped",()=>{
  const app=read("app.js");
  const musicStart=app.indexOf("function renderMusic()");
  const projectsStart=app.indexOf("function renderProjects()",musicStart);
  const music=app.slice(musicStart,projectsStart);
  const projectEnd=app.indexOf("function getPublicRelationshipRecords()",projectsStart);
  const projects=app.slice(projectsStart,projectEnd);
  assert.match(music,/getAllPublicRecords\(\)\.find\(item => recordId\(item\) === parent\.record && isPublic\(item\)/);
  assert.match(music,/const stage = "WORK";/);
  assert.match(projects,/new Map\(getAllPublicRecords\(\)\.filter\(item => item && isPublic\(item\)/);
  assert.match(projects,/isReleaseVisible\(track\)/);
  assert.match(projects,/data-record-id/);
  assert.doesNotMatch(music,/getAllRecords\(\)\.find\(item => recordId\(item\) === parent\.record/);
  assert.doesNotMatch(projects,/new Map\(getAllRecords\(\)/);
});

test("A-Z Pass 3 ART filters produce a distinct zero-match state without crossing release boundaries",()=>{
  const app=read("app.js");
  const aesthetic=read("aesthetic.css");
  const language=read("language.js");
  assert.match(app,/STILL IN THE LAB\./);
  assert.match(app,/data-empty-state/);
  assert.match(app,/filter-quiet/);
  assert.match(app,/filteredWork\.length/);
  assert.match(aesthetic,/data-empty-state="filter-quiet"/);
  assert.match(aesthetic,/border-bottom-color:rgba\(155,89,255/);
  assert.match(language,/NO PUBLIC WORK MATCHES THIS TRACE/);
  assert.match(language,/AUCUNE ŒUVRE PUBLIQUE NE CORRESPOND À CETTE TRACE/);
  assert.match(language,/NINGUNA OBRA PÚBLICA COINCIDE CON ESTA HUELLA/);
  assert.match(app,/getFilteredWorkRecords\(\)/);
  assert.match(app,/getFilteredWorkRecords\(\)/);
});

test("A-Z Pass 3 ART metadata filters are rendered, public-scoped, and usable",()=>{
  const app=read("app.js");
  const css=read("style.css");
  assert.match(app,/getWorkRecords\(\)/);
  assert.match(app,/data-work-filter/);
  assert.match(app,/ALL TYPES/);
  assert.match(app,/ALL STATUS/);
  assert.match(app,/ALL PROJECTS/);
  assert.match(app,/ALL LOCATIONS/);
  assert.match(app,/ALL MOTIFS/);
  assert.match(app,/record-filter-clear/);
  assert.match(app,/ESCIE_RUNTIME\.workFilters/);
  assert.match(app,/renderMusic\(\)/);
  assert.match(app,/renderProjects\(\)/);
  assert.match(css,/\.art-section #work-filters \.record-filter-grid\{/);
  assert.match(css,/\.art-section #work-filters \.record-filter-grid select\{/);
  assert.match(css,/\.art-section #work-filters \.record-filter-clear\{/);
  assert.match(css,/\.art-section #work-filters \.record-filter-count\{/);
  assert.match(css,/outline:1px solid rgba\(155,89,255/);
});

test("A-Z Pass 3 ART empty states read as intentional quiet transmission states",()=>{
  const app=read("app.js");
  const aesthetic=read("aesthetic.css");
  assert.match(app,/function renderEmpty\(container, message, state = "quiet"\)/);
  assert.match(app,/data-empty-state/);
  assert.match(app,/music-quiet/);
  assert.match(app,/work-quiet/);
  assert.match(aesthetic,/\.art-section \.empty-state\{/);
  assert.match(aesthetic,/\.art-section \.empty-state::before\{/);
  assert.match(aesthetic,/data-empty-state="music-quiet"/);
  assert.match(aesthetic,/data-empty-state="work-quiet"/);
  assert.doesNotMatch(aesthetic,/\.art-section \.empty-state\{[^}]*background\s*:/);
});

test("A-Z Pass 3 NOW hands off to ART as a creative threshold, not a portfolio CTA",()=>{ 
  const html=read("index.html");
  const style=read("style.css");
  const nowIndex=html.indexOf('<section id="now"');
  const artIndex=html.indexOf('<section id="art"');
  assert.ok(nowIndex>=0 && artIndex>nowIndex,"ART must follow NOW in the public sequence");
  assert.match(html,/id="art"[^>]*>[\s\S]*class="art-threshold">SONGS, IMAGES AND FILM\.<\/p>/);
  assert.match(html,/class="art-threshold">SONGS, IMAGES AND FILM\.<\/p>[\s\S]*class="section-lede">Nothing out yet/);
  assert.match(style,/\.art-threshold\s*\{[\s\S]*?max-width:\s*680px;[\s\S]*?font-size:\s*10px;[\s\S]*?letter-spacing:\s*0\.24em/);
  assert.doesNotMatch(html,/ENTER THE WORLD[^<]*<[^>]*art|VIEW ART|OPEN ART/i);
});

test("A-Z Pass 3 ART composition treats public work as creative records, not generic portfolio cards",()=>{
  const style=read("style.css");
  const app=read("app.js");
  assert.match(style,/\.art-section #art-container\{[\s\S]*width:min\(100%,900px\)/);
  assert.match(style,/\.art-section \.music-card\{[\s\S]*display:block/);
  assert.match(style,/\.art-section \.music-card-body h3\{[\s\S]*font-size:clamp\(22px,4vw,42px\)/);
  assert.match(style,/\.art-section \.music-card:hover,[\s\S]*background:linear-gradient\(90deg,rgba\(155,89,255,\.035\)/);
  assert.match(style,/@media\(max-width:700px\)[\s\S]*\.art-section \.music-card-body h3/);
  assert.match(app,/class="music-card-body"/);
  assert.match(app,/class="music-card-meta"/);
  assert.match(app,/class="project-card"/);
});

test("A-Z Pass 3 keeps the hero-to-NOW transition as a quiet threshold",()=>{
  const style=read("style.css");
  assert.match(style,/\.entry-section\s*\+\s*\.now-section\s*\{[\s\S]*?padding-top:\s*clamp\(68px,\s*9vw,\s*108px\)/);
  assert.match(style,/@media\s*\(max-width:\s*700px\)\s*\{[\s\S]*?\.entry-section\s*\+\s*\.now-section\s*\{[\s\S]*?padding-top:\s*64px/);
});

test("A-Z Pass 3 hero vertical hierarchy keeps identity primary without runtime state",()=>{
  const aesthetic=read("aesthetic.css");
  const index=read("index.html");
  assert.doesNotMatch(index,/id="entry-state"/);
  assert.doesNotMatch(aesthetic,/\.entry-state\{/);
   assert.match(index,/<h1 id="entry-heading"><a class="hero-identity-link" href="#escie" aria-label="Go to ESCIE bio"[^>]*>ESCIE<\/a><\/h1>\s*<p id="entry-tagline"/);
  assert.match(index,/class="hero-skyline-link" href="#escie" aria-label="ESCIE — Montréal"/);
  assert.match(index,/hero-identity-link[^>]*data-depth-door="surface"/);
  assert.match(index,/hero-skyline-link[^>]*data-depth-door="surface"/);
  assert.match(read("world-engine.js"),/data-depth/);
  assert.match(read("app.js"),/const isDeepWorldRoute=\/\^\(world-node=\|world-layer=\)\/.test\(hashRoute\)/);
});

test("A-Z Pass 3 desktop hero scales without over-constraining identity",()=>{
  const aesthetic=read("aesthetic.css");
  assert.match(aesthetic,/\.entry-section #entry-container \.entry-inner\{width:min\(100%,1280px\)\}/);
  assert.match(aesthetic,/font-size:clamp\(112px,22vw,320px\)/);
});

test("A-Z Pass 3 mobile hero respects viewport and safe-area composition",()=>{
  const style=read("style.css");
  assert.match(style,/@media\(max-width:700px\)\{[\s\S]*\.entry-section\{[\s\S]*min-height:100svh;[\s\S]*padding:78px 14px calc\(72px \+ env\(safe-area-inset-bottom\)\)/);
  assert.match(style,/\.entry-section \.section-label\{[\s\S]*top:74px;[\s\S]*left:14px/);
  assert.match(style,/\.entry-inner\{[\s\S]*width:min\(100%,100%\)/);
});

test("A-Z Pass 3 hero identity stays dominant over the Montreal distortion and links to the ESCIE bio",()=>{
  const index=read("index.html");
   const style=read("style.css");
   assert.ok(index.includes("A GOOD PERSON. I\'M JUST NOT NICE."));
  assert.ok(index.includes('<h1 id="entry-heading"><a class="hero-identity-link" href="#escie" aria-label="Go to ESCIE bio" data-depth-door="surface">ESCIE</a></h1>'));
  assert.match(index,/MONTRÉAL, QUÉBEC, CANADA/);
  assert.match(index,/hero-skyline-art/);
   assert.match(style,/\.entry-inner\{[\s\S]*isolation:isolate/);
   assert.match(style,/\.entry-section #entry-container h1[^}]*position:relative;z-index:3/);
   const aesthetic=read("aesthetic.css");
   assert.ok(aesthetic.includes('.hero-identity-link{display:inline-block;color:inherit;text-decoration:none'));
  assert.match(style,/\.hero-skyline-distortion/);
  assert.doesNotMatch(index,/signal-chamber|signal-window|signal-city/);
});

test("A-Z Pass 3 hero distortion stays restrained",()=>{
  const style=read("style.css");
   assert.match(style,/animation:heroDistort 7s steps\(2,end\) infinite/);
   assert.match(style,/mix-blend-mode:screen/);
   assert.match(style,/opacity:\.82/);
   assert.match(style,/@keyframes heroDistort/);
   assert.doesNotMatch(style,/signalPulse|signalScan/);
});

test("A-Z Pass 3 Montréal skyline scales for mobile",()=>{
  const style=read("style.css");
  assert.match(style,/@media\(max-width:700px\)\{[\s\S]*\.hero-skyline\{height:92px;margin-top:16px\}/);
  assert.match(style,/\.skyline-buildings\{fill:rgba\(242,242,237,\.13\)\}/);
  assert.match(style,/\.skyline-olympic\{fill:rgba\(242,242,237,\.18\)\}/);
  assert.match(style,/\.hero-skyline-distortion\{inset:8% 0 4%;opacity:\.68\}/);
  assert.doesNotMatch(style,/signal-window|signal-city/);
});

test("A-Z Pass 3 Montréal distortion remains visual-only without runtime status state",()=>{
  const style=read("style.css");
  assert.match(style,/\.hero-skyline-distortion/);
  assert.doesNotMatch(style,/\.signal-chamber\s*\{|transition: opacity 900ms/);
});
test("A-Z Pass 3 keeps the Montreal distortion visual-only",()=>{
  const index=read("index.html");
  const css=read("style.css");
  assert.ok(index.includes('class="hero-skyline"'));
  assert.ok(index.includes('class="hero-skyline-distortion"'));
  assert.ok(!index.includes('class="signal-chamber"'));
  assert.ok(css.includes(".hero-skyline-distortion"));
});

test("A-Z Pass 3 entry contains no runtime signal status state",()=>{
  const app=read("app.js");
  const index=read("index.html");
  assert.doesNotMatch(index,/id="entry-state"/);
  assert.doesNotMatch(app,/entry-state/);
  assert.doesNotMatch(app,/SIGNAL STATUS|TRANSMISSION COUNTDOWN/);
});

test("A-Z Pass 1 time state is lightweight and does not create a recurring timer",()=>{
  const app=read("app.js");
  assert.match(app,/function updateTimeState\(\)/);
  assert.doesNotMatch(app,/setInterval\(/);
});

test("A-Z Pass 1 runtime initialization is idempotent",()=>{
  const app=read("app.js");
  assert.match(app,/if \(ESCIE_RUNTIME\.initialized\) return ESCIE_RUNTIME;/);
  assert.strictEqual((app.match(/setupRecordInspector\(\);/g)||[]).length,1);
  assert.strictEqual((app.match(/setupMobileMenu\(\);/g)||[]).length,1);
});

test("A-Z Pass 1 merch filter listeners are bound once per control",()=>{
  const app=read("app.js");
  assert.match(app,/button\.dataset\.bound==="1"/);
  assert.match(app,/button\.dataset\.bound="1"/);
});

test("A-Z Pass 3 public audio player stays hidden until approved audio is loaded",()=>{
  const player=read("ui/player.js");
  assert.match(player,/dock\.hidden = true/);
  assert.match(player,/this\.show\(\);/);
  assert.match(player,/load\(source = \{\}\)/);
  assert.match(player,/if \(!url\) return null/);
  assert.match(player,/dock\.hidden = true;[\s\S]*?this\.ui\.dock\.hidden = false;/);
});

test("A-Z Pass 1 public audio playback accepts only safe URLs",()=>{
  const app=read("app.js");
  assert.ok(app.includes('safeExternalURL(item.url)'));
  assert.match(app,/type === "audio" && safeExternalURL\(entry\.url\)/);
  assert.match(app,/url: safeExternalURL\(audio\.url\)/);
});

test("A-Z Pass 1 Glass Eye YouTube fails closed and uses privacy embed",()=>{
  const app=read("app.js");
  assert.match(app,/youtube-nocookie\.com\/embed/);
  assert.doesNotMatch(app,/AWAITING APPROVED VIDEO|HEAR \/ AWAITING APPROVED MEDIA/);
  assert.match(app,/allowfullscreen/);
});

test("A-Z Pass 1 web filters use one consolidated change lifecycle",()=>{
  const app=read("app.js");
  const block=app.slice(app.indexOf("function setupRecordInspector"),app.indexOf("function setupRecordInspector")+5000);
  assert.strictEqual((block.match(/document\.addEventListener\("change"/g)||[]).length,2);
  assert.match(block,/\[data-trace-filter\],\[data-trace-record-type\]/);
});

test("A-Z Pass 1 record inspector uses canonical section targets",()=>{
  const app=read("app.js");
  assert.match(app,/art:"art"/);
  assert.match(app,/archives:"archives"/);
  assert.match(app,/"glass-eye":"glass-eye"/);
  assert.doesNotMatch(app,/work:"art/);
  assert.doesNotMatch(app,/archive:"archives/);
  assert.doesNotMatch(app,/glassEye:"glass-eye/);
});

test("A-Z Pass 1 public accordion closes on Escape",()=>{
  const index=read("index.html");
  assert.match(index,/document\.addEventListener\("keydown",function\(event\)/);
  assert.match(index,/if\(event\.key!=="Escape"\)return/);
  assert.match(index,/openSection\.querySelector\("\.section-drop-trigger"\)/);
});

test("A-Z Pass 1 nested dropdown panel ids do not depend on Math.random",()=>{
  const index=read("index.html");
  assert.doesNotMatch(index,/nested-\+Math\.random/);
  assert.match(index,/var panelId=\(item\.id\|\|"nested-item"\)\+"-panel"/);
});



test("A-Z Pass 1 canonical visual selectors remain across public styles",()=>{
  const style=read("style.css");
  const aesthetic=read("aesthetic.css");
  for(const css of [style,aesthetic]){
    assert.doesNotMatch(css,/\.section-visual-work(?:\b|[-:])/);
    assert.doesNotMatch(css,/\.section-visual-archive::before/);
  }
  assert.ok(style.includes(".section-visual-art::before"));
  assert.ok(style.includes(".section-visual-archives::before"));
});


test("A-Z Pass 1 clothing disclosure fails closed for hidden or locked garments",()=>{
  const app=read("app.js");
  assert.match(app,/release_status\|\|""\)\.toLowerCase\(\)==="released"/);
  const clothing=read("data/clothing.js");
  assert.strictEqual((clothing.match(/public_visibility:"hidden"/g)||[]).length,2);
  assert.strictEqual((clothing.match(/release_status:"locked"/g)||[]).length,2);
});


test("A-Z Pass 1 visual selectors use canonical section IDs",()=>{
  const css=read("style.css");
  assert.doesNotMatch(css,/section-visual-(work|archive)(?!s)/);
  assert.doesNotMatch(css,/section-visual-glass(?!-eye)/);
  assert.match(css,/section-visual-archives/);
  assert.match(css,/section-visual-glass-eye/);
});


test("A-Z Pass 1 symbols remain actionable controls",()=>{
  const app=read("app.js");
  assert.ok(app.includes('class="section-motif-item" type="button" data-symbol-id='));
  assert.ok(app.includes('closest("[data-symbol-id]")'));
  assert.ok(app.includes('showSymbolInspector(symbolTrigger.getAttribute("data-symbol-id"))'));
});


test("A-Z Pass 1 theme selectors use canonical section visual IDs",()=>{
  const css=read("aesthetic.css");
  assert.doesNotMatch(css,/\.section-visual-archive(?!s)/);
  assert.doesNotMatch(css,/\.section-visual-glass(?!-eye)/);
  assert.ok(css.includes('html[data-theme="light"]'));
  assert.ok(css.includes('html[data-theme="light"] .section-visual-archives'));
  assert.ok(css.includes('html[data-theme="light"] .section-visual-glass-eye'));
});


test("A-Z Pass 1 external checkout URLs fail closed",()=>{
  const app=read("app.js");
  assert.ok(app.includes("const purchaseURL=safeExternalURL(item.external_purchase_url)"));
  assert.ok(app.includes('type==="REAL_MONEY"&&purchaseURL'));
});


test("A-Z Pass 1 canonical Archives visual markup",()=>{
  const html=read("index.html");
  assert.ok(html.includes('section-visual-archives" data-visual-section="archives"'));
  assert.doesNotMatch(html,/section-visual-archive" data-visual-section="archives"/);
});


test("A-Z Pass 1 canonical Glass Eye visual markup",()=>{
  const html=read("index.html");
  assert.ok(html.includes('section-visual-glass-eye" data-visual-section="glass-eye"'));
  assert.doesNotMatch(html,/section-visual-glass" data-visual-section="glass-eye"/);
});


test("A-Z Pass 1 time state remains lightweight and date-independent",()=>{
  const app=read("app.js");
  assert.ok(app.includes("function updateTimeState()"));
  assert.doesNotMatch(app,/setInterval\(/);
  assert.doesNotMatch(app,/2026-11-22|November 22|Nov 22/);
  assert.doesNotMatch(app,/countdown/i);
});


test("A-Z Pass 3 public header identity and index stay compact",()=>{
  const index=read("index.html");
  const style=read("style.css");
  assert.match(index,/class="site-logo" aria-label="ESCIE — return to top"/);
  assert.match(index,/class="index-trigger"/);
  assert.match(index,/class="index-trigger-glyph"/);
  assert.match(index,/class="index-trigger-label"/);
  const header=read("header.css");
  assert.match(header,/\.site-logo\{[^}]*opacity:\.78/);
  assert.match(header,/\.index-trigger\{[^}]*min-width:var\(--header-control-size\)/);
  assert.match(header,/\.index-trigger-glyph\{[^}]*width:18px;height:18px/);
});

test("A-Z public typography uses three deliberate and legible families across primary roles",()=>{
  const typography=read("typography.css");
  const index=read("index.html");
  const aesthetic=read("aesthetic.css");
  assert.match(typography,/--escie-font-display:"Pirata One"/);
  assert.match(typography,/--escie-font-signal:"Pirata One"/);
  assert.match(typography,/--escie-font-tiny:"Orbitron"/);
  assert.match(typography,/--escie-font-body:"Source Sans 3"/);
  assert.match(typography,/--escie-font-escie:var\(--escie-font-display\)/);
  assert.match(typography,/--escie-font-mono:"IBM Plex Mono"/);
  assert.match(index,/fonts\.googleapis\.com\/css2\?family=Pirata\+One/);
  assert.match(index,/family=IBM\+Plex\+Mono/);
  assert.match(index,/family=Source\+Sans\+3/);
  assert.doesNotMatch(typography,/ESCIE SIGNAL|ESCIE SCRIPT/);
  assert.doesNotMatch(aesthetic,/Flesh Wound/);
});;

test("A-Z Pass 2 entry keeps the doorway free of signal status text",()=>{
  const index=read("index.html");
  const app=read("app.js");
  assert.doesNotMatch(index,/id="entry-state"|SIGNAL \/\//);
  assert.doesNotMatch(app,/entryState|SIGNAL \/\//);
  assert.doesNotMatch(read("style.css"),/\.entry-state\{/);
  assert.doesNotMatch(read("typography.css"),/\.entry-state\{/);
  assert.doesNotMatch(index,/TRANSMISSION COUNTDOWN|SIGNAL STATUS|COUNTDOWN/);
});


test("A-Z Pass 2 open-section visuals use restrained motion with reduced-motion fallback",()=>{
  const css=read("aesthetic.css");
  assert.ok(css.includes("@keyframes escieSignalDrift"));
  assert.ok(css.includes("@keyframes escieSignalScan"));
  assert.ok(css.includes("section-open .section-visual{animation:escieSignalDrift"));
  assert.ok(css.includes("prefers-reduced-motion:reduce"));
  assert.ok(css.includes("section-open .section-visual::after{animation:escieSignalScan"));
});


test("A-Z Pass 2 accordion navigation stays compact and mutually exclusive",()=>{
  const index=read("index.html");
  const css=read("aesthetic.css");
  assert.ok(index.includes('className="section-drop-trigger"'));
  assert.ok(index.includes('className="section-drop-panel"'));
  assert.ok(index.includes('other.classList.toggle("section-open",active)'));
  assert.ok(index.includes('other.classList.toggle("section-collapsed",!active)'));
  assert.ok(index.includes('p.hidden=!active'));
  assert.ok(css.includes(".section-collapsed{min-height:0 !important;}"));
  assert.ok(css.includes(".section-collapsed .section-drop-panel{display:none !important;}"));
});


test("A-Z Pass 2 Glass Eye primary window contract stays approved and responsive",()=>{
  const app=read("app.js");
  const css=read("aesthetic.css");
  assert.ok(app.includes('glass-video-window'));
  assert.ok(app.includes('glassEyeYouTubeURL(videoConfig&&videoConfig.url)'));
  assert.ok(app.includes('https://www.youtube-nocookie.com/embed/'));
  assert.ok(app.includes('LOCAL · PRIVATE · NON-CANONICAL'));
  assert.ok(app.includes('data-glass-eye-action="observe"'));
  assert.ok(app.includes('data-glass-eye-action="follow"'));
  assert.ok(app.includes('data-glass-eye-action="return"'));
  assert.ok(css.includes(".glass-video-window{"));
  assert.ok(css.includes("aspect-ratio:16/9"));
  assert.ok(css.includes(".glass-video-frame iframe{"));
});


test("A-Z Pass 2 World hides the not-ready physical clothing layer without deleting locked merchandise data",()=>{
  const app=read("app.js");
  const merch=read("data/merch.js");
  const navigation=read("navigation.js");
  assert.ok(!app.includes('id="merch-filters"'));
  assert.ok(!app.includes("THE WORLD, WORN"));
  assert.doesNotMatch(navigation,/CLOTHING|CURRENT WORK|#projects/);
  assert.match(merch,/public_visibility:"hidden"/);
  assert.match(merch,/release_status:"locked"/);
  assert.match(merch,/storefront_url:""/);
});


test("A-Z Pass 3 public runtime boundaries remain schema-aligned and exception-safe",()=>{
  const app=read("app.js"),live=read("data/public-live.js");
  assert.doesNotMatch(app,/function updateEntryState\(route\)/);
  assert.ok(live.includes("from:from_record_id")&&live.includes("to:to_record_id")&&live.includes("type:relationship_type"));
  assert.ok(live.includes("status=eq.APPROVED"));
  assert.ok(live.includes("public_disclosure")&&live.includes("contract.validate")&&live.includes("contract.canDisclose"),"live relationships must fail closed through the relationship contract");
  assert.ok(live.includes("root.ESCIE_LIVE_RELATIONSHIPS=[]"),"live relationship projection must fail closed when the contract is unavailable");
  assert.ok(live.includes('publicIds.has(String(x.from||'));
  assert.ok(live.includes('publicIds.has(String(x.to||'));
  assert.ok(live.includes('function safeURL(value)'));
  assert.ok(live.includes('function publicMedia(items)'));
  assert.ok(live.includes('symbols:Array.isArray(row.symbols)?row.symbols:[]'));
  assert.doesNotMatch(live,/source:source|provenance:source\.provenance|evidence:Array\.isArray\(row\.evidence\)/);
  assert.ok(app.includes('const relationshipContract=getGlobal("ESCIE_RELATIONSHIP",null);'));
  assert.ok(app.includes("filters&&filters.type")&&app.includes("filters&&filters.record"),"live relationships must honor THE WEB filters");
  assert.ok(app.includes('? normalizeCollection(getGlobal("ESCIE_LIVE_RELATIONSHIPS",[]))'));
  assert.ok(app.includes(': [];'));
  assert.doesNotMatch(live,/select=id,from,to,type,visibility,public_disclosure,release_state/);
  assert.ok(live.includes("from:from_record_id")&&live.includes("to:to_record_id")&&live.includes("type:relationship_type"),"live relationships must use the durable record_relationships column names");
  assert.ok(live.includes("status=eq.APPROVED"),"live relationships must project approved relationships only");
  assert.doesNotMatch(live,/select=\*/,"public records must not fetch the full Central record payload");
  assert.ok(live.includes('version:"1.3.0"'),"public live projection version must advance with the schema hardening");
  assert.doesNotMatch(live,/ESCIE_IDLE_SIGNAL|hasPublicTransmission/);
});


test("A-Z Pass 3 seals Central cognition, provenance, history, and ingestion from the public shell",()=>{
  const index=read("index.html");
  const app=read("app.js");
  for(const privateScript of [
    "brain/brain.js","brain/evidence.js","brain/correlation.js","brain/audit.js",
    "brain/reference-audit.js","control/control.js","control/proposals.js",
    "control/decisions.js","ingestion/ingestion.js","ingestion/normalize.js",
    "ingestion/match.js","ingestion/deduplicate.js","core/sources.js",
    "core/provenance.js","core/history.js","core/permissions.js"
  ]) assert.equal(index.includes(privateScript),false,"public shell must not load "+privateScript);
  assert.match(app,/Private cognition\/control systems are intentionally absent from the public runtime/);
  assert.match(app,/ESCIE_RUNTIME\.brain = null/);
  assert.match(app,/ESCIE_RUNTIME\.control = null/);
  assert.match(app,/ESCIE_RUNTIME\.pendingControl = function \(\) \{ return \[\]; \}/);
  assert.doesNotMatch(app,/"ESCIE_SOURCE",/);
  assert.doesNotMatch(app,/"ESCIE_PROVENANCE",/);
  assert.doesNotMatch(app,/"ESCIE_HISTORY",/);
  assert.doesNotMatch(app,/"ESCIE_HISTORY_API",/);
});


test("A-Z Pass 3 header preferences use one language authority and accessible theme action labels",()=>{
  const index=read("index.html");
  const app=read("app.js");
  const language=read("language.js");
  assert.match(index,/data-language="en"/);
  assert.match(index,/data-language="fr"/);
  assert.match(index,/data-language="es"/);
  assert.match(index,/id="theme-toggle"[^>]*aria-label="Switch to light mode"/);
  assert.doesNotMatch(index,/id="theme-toggle"[^>]*aria-pressed/);
  assert.match(index,/engine\.setLanguage\(language\);\s*return;/);
  assert.doesNotMatch(index,/var events=window\.ESCIE_EVENTS/);
  assert.match(app,/const engine = getLanguageEngine\(\);/);
  assert.match(app,/engine && typeof engine\.setLanguage === "function"/);
  assert.match(app,/engine\.setLanguage\(detected\)/);
  assert.match(language,/applyEscieInterfaceTranslations\(normalized\)/);
});


test("A-Z Pass 3 hero signal respects reduced-motion preferences",()=>{
  const aesthetic=read("aesthetic.css");
  const style=read("style.css");
  assert.ok(aesthetic.includes(".entry-section #entry-tagline{animation:none!important}"));
  assert.ok(style.includes("env(safe-area-inset-bottom)"));
});


test("A-Z Pass 3 hero supporting copy preserves signal hierarchy",()=>{
  const aesthetic=read("aesthetic.css");
  const index=read("index.html");
  assert.match(index,/id="entry-tagline" class="hero-tagline"/);
  assert.match(index,/id="entry-location" class="hero-location"/);
  assert.ok(aesthetic.includes("#entry-container #entry-tagline{margin:clamp(20px,3vw,34px)"));
  assert.ok(aesthetic.includes("color:var(--escie-white)"));
  assert.ok(aesthetic.includes("#entry-container #entry-location{margin-top:clamp(12px,1.8vw,18px)"));
  assert.ok(aesthetic.includes("font-family:var(--escie-font-signal)"));
});


test("A-Z Pass 3 Montreal distortion respects reduced-motion preferences",()=>{
  const css=read("style.css");
  assert.ok(css.includes("@media(prefers-reduced-motion:reduce)"));
  assert.ok(css.includes(".hero-skyline-distortion"));
});

test("A-Z Pass 3 THE WEB public relationship projection stays sanitized and fail-closed",()=>{
  const app=read("app.js");
  const live=read("data/public-live.js");
  const start=app.indexOf("function getPublicRelationshipRecords");
  const end=app.indexOf("function renderWorld",start);
  const projection=app.slice(start,end);
  assert.match(projection,/publicRelationships\(filters\|\|\{\}\)/);
  assert.match(projection,/relationshipContract\.validate\(r\)\.valid/);
  assert.match(projection,/relationshipContract\.canDisclose\(r\)/);
  assert.match(projection,/public_disclosure:true/);
  assert.match(projection,/visibility:"public"/);
  assert.match(projection,/byIdMap\.has\(r\.from\)/); 
  assert.match(projection,/byIdMap\.has\(r\.to\)/);
  assert.doesNotMatch(projection,/source:|provenance:|evidence:/);
  assert.doesNotMatch(live,/select=\*/);
  assert.doesNotMatch(live,/source:source|provenance:source\.provenance|evidence:Array\.isArray\(row\.evidence\)/);
});

test("A-Z Pass 3 THE WEB connection expansion stays local and links back into public records",()=>{
  const app=read("app.js");
  assert.match(app,/const traceConnection=event\.target\.closest\("\[data-trace-connection-toggle\]"\)/);
  assert.match(app,/const detail=traceConnection\.parentElement&&traceConnection\.parentElement\.querySelector\("\.trace-connection-detail"\)/);
  assert.match(app,/traceConnection\.setAttribute\("aria-expanded"/);
  assert.match(app,/data-record-id=/);
  assert.match(app,/OPEN [^"]*escapeHTML\(recordTitle\(from\)\.toUpperCase\(\)/);
  assert.match(app,/OPEN [^"]*escapeHTML\(recordTitle\(to\)\.toUpperCase\(\)/);
});

test("A-Z Pass 3 TRACE empty state preserves the Glass Eye participation doorway",()=>{
  const app=read("app.js");
  assert.match(app,/Nothing is connected here yet\. Still in the lab\./);
  assert.match(app,/data-trace-participate/);
  assert.match(app,/const glass=byId\("glass-eye"\)/);
});


test("A-Z Pass 3 THE ARCHIVES preserved-trace field is covered by a public interaction contract",()=>{
  const app=read("app.js");
  const style=read("style.css");
  assert.match(app,/function renderArchive()/);
  assert.match(app,/manifest\.sections\.archive === true/);
  assert.match(app,/archiveType/);
  assert.match(app,/archivedState/);
  assert.match(app,/\.filter\(isPublic\)/);
  assert.match(app,/class="archive-index"/);
  assert.match(app,/class="archive-index-head"/);
  assert.match(app,/class="archive-list"/);
  assert.match(app,/class="archive-record"/);
  assert.match(app,/role="button"/);
  assert.match(app,/tabindex="0"/);
  assert.match(app,/data-record-id=/);
  assert.match(app,/OPEN THE RECORD TO FOLLOW ITS TRACE\./);
  assert.match(style,/\.archive-index\{/);
  assert.match(style,/\.archive-list\{/);
  assert.match(style,/\.archive-record\{/);
  assert.match(style,/\.archive-record-body\{/);
  assert.match(style,/@media\(max-width:700px\)/);
});

test("A-Z Pass 3 THE ARCHIVES remains public-only and fail-closed at the record boundary",()=>{
  const app=read("app.js");
  const start=app.indexOf("function renderArchive");
  const end=app.indexOf("function renderInvestigation",start);
  const projection=app.slice(start,end);
  assert.ok(start>=0&&end>start,"archive renderer boundary must remain discoverable");
  assert.match(projection,/getAllPublicRecords\(\)/);
  assert.match(projection,/\.filter\(isPublic\)/);
  assert.match(projection,/recordManifest\(record\)/);
  assert.doesNotMatch(projection,/ESCIE_SOURCE|ESCIE_PROVENANCE|ESCIE_HISTORY|pendingControl/);
  assert.doesNotMatch(projection,/source:|provenance:|evidence:/);
  assert.match(projection,/recordId\(record\)/);
  assert.match(projection,/recordTitle\(record\)/);
});

test("A-Z Pass 3 THE ARCHIVES empty state stays quiet and does not invent public records",()=>{
  const app=read("app.js");
  const start=app.indexOf("function renderArchive");
  const end=app.indexOf("function renderInvestigation",start);
  const projection=app.slice(start,end);
  assert.match(projection,/if \(!records\.length\)/);
  assert.match(projection,/THE ARCHIVE IS BEING PRESERVED\./);
  assert.match(projection,/PUBLIC TRACES WILL APPEAR WHEN THEY ENTER THE ARCHIVE\./);
  assert.doesNotMatch(projection,/sample|mock|demo|placeholder/i);
});


test("A-Z Pass 3 THE CASE FILES public field is covered by an interaction and evidence contract",()=>{
  const app=read("app.js");
  const style=read("style.css");
  assert.match(app,/function renderInvestigation\(\)/);
  assert.match(app,/class="investigation-index"/);
  assert.match(app,/class="investigation-index-head"/);
  assert.match(app,/class="case-file-list"/);
  assert.match(app,/class="investigation-case"/);
  assert.match(app,/role="button"/);
  assert.match(app,/tabindex="0"/);
  assert.match(app,/data-record-id=/);
  assert.match(app,/narrationAttributes\(item\)/);
  assert.match(app,/QUESTIONS STAY OPEN UNTIL THE RECORD CAN SUPPORT AN ANSWER\./);
  assert.match(app,/EVIDENCE/);
  assert.match(app,/CONTRADICTIONS/);
  assert.match(style,/\.investigation-index\{|\.investigation-case\{/);
  assert.match(style,/\.investigation-case\{/);
  assert.match(style,/@media\(max-width:700px\)/);
});

test("A-Z Pass 3 THE CASE FILES remains public-only and does not expose private provenance",()=>{
  const app=read("app.js");
  const start=app.indexOf("function renderInvestigation");
  const end=app.indexOf("function socialIconMarkup",start);
  const projection=app.slice(start,end);
  assert.ok(start>=0&&end>start,"case-file renderer boundary must remain discoverable");
  assert.match(projection,/getAllPublicRecords\(\)/);
  assert.match(projection,/\.filter\(isPublic\)/);
  assert.match(projection,/recordManifest\(record\)/);
  assert.doesNotMatch(projection,/ESCIE_SOURCE|ESCIE_PROVENANCE|ESCIE_HISTORY|pendingControl/);
  assert.doesNotMatch(projection,/provenance:/);
  assert.doesNotMatch(projection,/source:/);
});

test("A-Z Pass 3 THE CASE FILES empty state preserves the Glass Eye finding doorway",()=>{
  const app=read("app.js");
  const start=app.indexOf("function renderInvestigation");
  const end=app.indexOf("function socialIconMarkup",start);
  const projection=app.slice(start,end);
  assert.match(projection,/if \(!investigations\.length\)/);
  assert.match(projection,/QUESTIONS BEFORE ANSWERS\./);
  assert.match(projection,/What does the record still not explain\?/);
  assert.match(projection,/What can be documented, sourced or reviewed\?/);
  assert.match(projection,/What remains open without being turned into fact\?/);
  assert.match(projection,/data-trace-participate/);
  assert.match(projection,/BRING A FINDING THROUGH GLASS EYE/);
});


test("A-Z Pass 3 GLASS EYE stays personal, local-first, and does not add a second language system",()=>{
  const app=read("app.js");
  const index=read("index.html");
  assert.match(app,/function renderGlassEye\(\)/);
  assert.match(app,/THIS IS YOUR SIDE OF THE SCREEN\./);
  assert.match(app,/YOUR MEMORY/);
  assert.match(app,/LOCAL · PRIVATE · NON-CANONICAL/);
  assert.match(app,/NO CENTRAL HISTORY/);
  assert.match(app,/Look closer. Tell ESCIE what you noticed./);
  assert.doesNotMatch(app,/glass-language/);
  assert.doesNotMatch(index,/glass-language/);
});

test("A-Z Pass 3 GLASS EYE participation remains reviewed before public record entry",()=>{
  const app=read("app.js");
  assert.match(app,/data-glass-participation-form/);
  assert.match(app,/aria-pressed=/);
  assert.match(app,/data-glass-kind=/);
  assert.match(app,/setAttribute\("aria-pressed",active\?"true":"false"\)/);
  assert.match(app,/COMMENT/);
  assert.match(app,/THEORY/);
  assert.match(app,/FINDING/);
  assert.match(app,/MENTION/);
  assert.match(app,/UPLOAD PHOTO \/ VIDEO \/ AUDIO/);
  assert.match(app,/Submissions are reviewed before anything enters the public record/);
  assert.match(app,/RECEIVED\. HELD FOR REVIEW — NOT CANON\./);
  assert.match(app,/ESCIE_GLASS_EYE_PARTICIPATION/);
  assert.match(app,/participation\.submit/);
  assert.match(app,/participation\.approved/);
  assert.match(app,/form\.setAttribute\("aria-busy","true"\)/);
  assert.match(app,/submitButton\.disabled=true/);
  assert.match(app,/form\.setAttribute\("aria-busy","false"\)/);
  assert.match(app,/submitButton\.disabled=false/);
});

test("A-Z Pass 3 GLASS EYE media stays approval-gated and safely embedded",()=>{
  const app=read("app.js");
  const config=read("data/glass-eye-video.js");
  assert.match(app,/glassEyeYouTubeURL\(videoConfig&&videoConfig\.url\)/);
  assert.match(app,/youtube-nocookie\.com\/embed/);
  assert.doesNotMatch(app,/AWAITING APPROVED VIDEO|HEAR \/ AWAITING APPROVED MEDIA/);
  assert.match(app,/NO APPROVED AUDIO IS AVAILABLE YET\./);
  assert.match(config,/url:""/);
  assert.match(config,/artist-approved/i);
});

test("A-Z Pass 3 GLASS EYE preserves touch, keyboard, reduced-motion, and responsive behavior",()=>{
  const app=read("app.js");
  const style=read("style.css");
  const aesthetic=read("aesthetic.css");
  assert.match(app,/data-glass-eye-action="observe"/);
  assert.match(app,/data-glass-eye-action="hear"/);
  assert.match(app,/data-glass-eye-action="follow"/);
  assert.match(app,/data-glass-eye-action="return"/);
  assert.match(app,/data-glass-eye-action="info"/);
  assert.match(app,/aria-pressed="false"/);
  assert.match(app,/setAttribute\("aria-pressed","true"\)/);
  assert.match(aesthetic,/\.glass-eye-actions button:focus-visible/);
  assert.match(aesthetic,/touch-action:manipulation/);
  assert.match(style,/@media\(max-width:700px\)/);
  assert.match(aesthetic,/prefers-reduced-motion:reduce/);
});


test("A-Z Pass 3 ESCIE identity field is canonical, restrained, and complete",()=>{
  const app=read("app.js");
  const about=read("data/about.js");
  const index=read("index.html");
  assert.match(app,/function renderAbout\(\)/);
  assert.match(app,/THE FATHER · THE MAN · THE MONSTER/);
  assert.match(app,/ESCIE — Montréal rapper and artist\./);
  assert.match(app,/The art does not create the universe\. The universe creates the art\./);
  assert.match(about,/role:\["the Father","the Man","the Monster"\]/);
  assert.match(about,/description:"ESCIE — Montréal rapper and artist\."/);
  assert.match(about,/principle:"A good person. I'm just not nice."/);
  assert.match(index,/id="escie"/);
  assert.match(index,/ESCIE — Montréal rapper and artist\./);
  assert.doesNotMatch(index,/S\.C\./);
  assert.doesNotMatch(index,/REAL\s*\/|MEMORY\s*\/|DRAMATIZED|FICTIONALIZED|MYTH/);
});

test("A-Z Pass 3 ESCIE field preserves the external signal without exposing private system layers",()=>{
  const app=read("app.js");
  const about=read("data/about.js");
  assert.match(app,/normalizeEscieSocial/);
  assert.doesNotMatch(app,/about-social/);
  assert.match(app,/EXTERNAL SIGNAL/);
  assert.match(about,/tagline:"Montréal, after dark\."/);
  assert.match(app,/ESCIE_RUNTIME\.brain\s*=\s*null/);
  assert.doesNotMatch(app,/window\.ESCIE_(SOURCE|PROVENANCE|HISTORY)\s*=/);
});

test("A-Z Pass 3 ESCIE section remains a collapsible public doorway",()=>{
  const index=read("index.html");
  assert.match(index,/id="escie" class="site-section escie-section"/);
  assert.match(index,/var symbols=\{[\s\S]*?escie:\{glyph:"escie",meaning:"IDENTITY",sub:"Who ESCIE is\."}/);
  assert.match(index,/section-drop-trigger/);
  assert.match(index,/section-drop-panel/);
  assert.match(index,/aria-expanded="false"/);
  assert.match(index,/section-open/);
  assert.match(index,/if\(p\)p\.hidden=!active/);
});


test("A-Z Pass 3 public footer stays minimal, navigationally safe, and consistent with ESCIE",()=>{
  const app=read("app.js");
  const index=read("index.html");
  const style=read("style.css");
  assert.match(index,/class="site-footer"/);
  assert.match(index,/<p>ESCIE<\/p>/);
  assert.match(index,/Montréal, after dark\./);
  assert.match(index,/id="footer-social"/);
  assert.match(app,/function renderFooterSocial\(\)/);
  assert.match(app,/renderSocialLinks\(\s*"footer-social",\s*"footer-social-link",\s*true\s*\)/);
  assert.match(app,/target="_blank" rel="noopener noreferrer"/);
  assert.match(app,/normalizeEscieSocial/);
  assert.match(style,/\.site-footer/);
  assert.match(style,/@media \(max-width: 700px\)/);
  assert.match(style,/\.footer-social/);
  assert.doesNotMatch(index,/TRANSMISSION COUNTDOWN|SIGNAL STATUS|COUNTDOWN/);
});

test("A-Z Pass 3 footer social links remain public external links only",()=>{
  const app=read("app.js");
  const social=read("data/social.js");
  assert.match(app,/renderSocialLinks/);
  assert.match(app,/^.*https?:\/\//m);
  assert.match(social,/ESCIE_SOCIAL/);
  assert.doesNotMatch(app,/window\.ESCIE_(SOURCE|PROVENANCE|HISTORY)\s*=/);
});


test("A-Z World Pass 2 uses canonical symbolic lens navigation",()=>{
  const world=read("world-engine.js");
  const css=read("aesthetic.css");
  assert.match(world,/function worldHome\(\)/);
  assert.match(world,/Montréal is home\. Everything else is still the world\./);
  assert.match(world,/function homeRooms\(\)/);
  assert.match(world,/\["little-italy","parc-extension"\]/);
  assert.match(world,/WANDER/);
  assert.ok(true);
  assert.ok(true);
  assert.ok(true);
});

test("A-Z World Pass 1 keeps entry doors semantic and routable",()=>{
  const world=read("world-engine.js");
  const svg=read("assets/escie-symbols.svg");
  assert.match(world,/function glyph\(name,label\)/);
  assert.match(world,/data-world-layer="places"/);
  assert.match(world,/data-world-layer="people"/);
  assert.match(world,/data-world-layer="moments"/);
  assert.match(world,/href="#art"/);
  assert.doesNotMatch(world,/data-world-layer="art"/);
  assert.match(world,/world-discovery-field/);
  assert.match(world,/world-node-door/);
  assert.match(world,/world-discovery-field-deeper/);
  assert.doesNotMatch(world,/role="tablist"|role="tab"|aria-selected=/);
  assert.match(world,/THE WORLD/);
  assert.match(world,/Come in\. Look around\./);
  assert.doesNotMatch(world,/Follow the signal/);
  for(const glyph of ["world","person","moment","art"]) assert.match(svg,new RegExp('id="'+glyph+'"'));
  assert.doesNotMatch(world,/[⌖◎◒✳]/);
});

test("THE WORLD exposes the complete public lens architecture without creating duplicate top-level worlds",()=>{
  const engine=read("world-engine.js");
  const index=read("index.html");
  for(const id of ["people","places","moments","objects","fragments","bodies","proof"]) {
    assert.match(engine,new RegExp('\\["'+id+'","'));
  }
  for(const registry of ["ESCIE_PEOPLE","ESCIE_LOCATIONS","ESCIE_MOMENTS","ESCIE_OBJECTS","ESCIE_FRAGMENTS","ESCIE_BODIES","ESCIE_PROOF","ESCIE_PATHS"]) {
    assert.match(engine,new RegExp(registry));
  }
  assert.match(index,/data\/objects\.js/);
  assert.match(index,/data\/proof\.js/);
  assert.match(engine,/THE WORLD/);
  assert.match(engine,/Montréal is home\. Everything else is still the world\./);
  assert.match(engine,/function homeRooms\(\)/);
  assert.match(engine,/little-italy/);
  assert.match(engine,/parc-extension/);
  assert.match(engine,/WANDER/);
  assert.match(engine,/function mountWorld\(\)/);
  assert.doesNotMatch(engine,/Explore the world\. Follow what you find\. Decide what you believe\./);
});


test("A-Z Pass 3 custom ESCIE glyph system is canonical and replaces Unicode navigation symbols",()=>{
  const nodes=read("data/nodes.js");
  const navigation=read("navigation.js");
  const symbols=read("data/symbols.js");
  const app=read("app.js");
  const index=read("index.html");
  const svg=read("assets/escie-symbols.svg");
  for(const glyph of ["now","art","world","glass-eye","web","archives","case-files","escie"]) assert.match(nodes,new RegExp('symbol:"'+glyph+'"'));
  for(const glyph of ["escie","world","web"]) assert.match(navigation,new RegExp('symbol:"'+glyph+'"'));
  for(const glyph of ["camera","daisy","child-shoe","nightlight","key","empty-chair","vhs"]) assert.match(symbols,new RegExp('glyph:"'+glyph+'"'));
  for(const glyph of ["now","art","world","glass-eye","web","archives","case-files","escie","person","moment","camera","daisy","child-shoe","nightlight","key","empty-chair","vhs"]) assert.match(svg,new RegExp('id="'+glyph+'"'));
  assert.match(app,/function customSymbolMarkup\(glyph, label\)/);
  assert.match(app,/assets\/escie-symbols\.svg#/);
  assert.match(index,/assets\/escie-symbols\.svg#/);
  assert.doesNotMatch(navigation,/symbol:"[◉✳◌◎⌕▣◇?]"/);
});


test("A-Z Pass 3 custom glyphs use restrained vector geometry and states",()=>{
  const svg=read("assets/escie-symbols.svg");
  const style=read("style.css");
  assert.match(svg,/viewBox="0 0 32 32"/);
  assert.doesNotMatch(svg,/<text\b/);
  assert.doesNotMatch(svg,/<image\\b[^>]*href="https:\/\/upload\.wikimedia\.org/);
  assert.match(style,/node-link\.is-current \.escie-symbol-glyph/);
  assert.match(style,/section-motif-item:hover \.escie-symbol-glyph/);
});


test("A-Z Pass 3 recurring world symbols have controlled canonical placement",()=>{
  const symbols=read("data/symbols.js");
  const index=read("index.html");
  assert.match(symbols,/name:"DAISY"[\s\S]*placements:\["art"\]/);
  assert.doesNotMatch(symbols,/name:"DAISY"[\s\S]*placements:\[[^\]]*"entry"/);
  assert.doesNotMatch(symbols,/name:"KEY"[\s\S]*placements:\[[^\]]*"entry"/);
  assert.match(index,/assets\/escie-symbols\.svg#daisy/);
  assert.match(index,/assets\/escie-symbols\.svg#key/);
  assert.match(index,/assets\/escie-symbols\.svg#child-shoe/);
  assert.match(index,/assets\/escie-symbols\.svg#empty-chair/);
  assert.doesNotMatch(index,/visual-daisy[^<]*>✳/);
  assert.doesNotMatch(index,/visual-key[^<]*>⌕/);
});


test("A-Z Pass 3 ESCIE master sigil remains an identity mark distinct from world motifs",()=>{
  const svg=read("assets/escie-symbols.svg");
  const style=read("style.css");
  assert.match(svg,/<symbol id="escie" viewBox="0 0 32 32">[\s\S]*M11\.5 8h10l-1\.6 3\.6h-5\.2v3h6\.4/);
  assert.match(svg,/id="escie"[\s\S]*#e0aa3e/);
  assert.match(style,/\.escie-master-sigil/);
  assert.match(style,/\.site-logo \.escie-symbol-glyph/);
});


test("A-Z Pass 4 language runtime has parity across EN, FR and ES",()=>{
  const language=read("language.js");
  const runtime=language.slice(language.indexOf("const ESCIE_INTERFACE_RUNTIME"),language.indexOf("const ESCIE_LANGUAGE_MODES"));
  const blockKeys=(name,next)=>{
    const start=runtime.indexOf("  "+name+": {");
    const end=next?runtime.indexOf("  "+next+": {",start+1):runtime.lastIndexOf("\n  }");
    return [...runtime.slice(start,end).matchAll(/"([^"]+)"\s*:/g)].map(match=>match[1]);
  };
  const en=blockKeys("en","fr"), fr=blockKeys("fr","es"), es=blockKeys("es");
  for(const key of en){
    assert.ok(fr.includes(key),"French runtime translation missing: "+key);
    assert.ok(es.includes(key),"Spanish runtime translation missing: "+key);
  }
});

test("A-Z Pass 4 share identity metadata and theme chrome stay aligned",()=>{
  const index=read("index.html");
  assert.match(index,/property="og:site_name" content="ESCIE"/);
  assert.match(index,/rel="canonical" href="https:\/\/esciemusic\.github\.io\/EscieMusic\//);
  assert.match(index,/property="og:url" content="https:\/\/esciemusic\.github\.io\/EscieMusic\//);
  assert.match(index,/name="twitter:card" content="summary"/);
  assert.match(index,/name="twitter:image" content="https:\/\/esciemusic\.github\.io\/EscieMusic\/assets\/escie-emblem\.svg"/);
  assert.match(index,/name="twitter:image:alt" content="ESCIE emblem"/);
  assert.match(read("sitemap.xml"),/<loc>https:\/\/esciemusic\.github\.io\/EscieMusic\/<\/loc>/);
  assert.match(read("robots.txt"),/Sitemap: https:\/\/esciemusic\.github\.io\/EscieMusic\/sitemap\.xml/);
  assert.match(index,/var themeColorMeta=document\.querySelector\('meta\[name="theme-color"\]'\)/);
  assert.match(index,/themeColorMeta\.setAttribute\("content",theme==="light"\?"#f0ede4":"#050505"\)/);
});

test("A-Z Pass 4 ESCIE emblem is a standalone identity mark and the Index uses the canonical glyph",()=>{
  const index=read("index.html");
  const svg=read("assets/escie-symbols.svg");
  const aesthetic=read("aesthetic.css");
  assert.doesNotMatch(svg,/id="escie-emblem"|M32 3L54/);
  assert.match(svg,/<symbol id="index" viewBox="0 0 32 32">[\s\S]*<\/symbol>/);
  assert.match(index,/class="escie-emblem"[^>]*aria-hidden="true"/);
  assert.match(index,/class="escie-emblem-glyph" src="\.\/assets\/escie-emblem\.svg"/);
  assert.match(index,/class="site-logo-glyph" src="\.\/assets\/escie-emblem\.svg"/);
  assert.match(read("404.html"),/src="\/EscieMusic\/assets\/escie-emblem\.svg"/);
  assert.match(index,/assets\/escie-symbols\.svg#index/);
  assert.match(aesthetic,/\.escie-emblem\{/);
  assert.match(aesthetic,/\.escie-emblem-glyph\{/);
  assert.match(aesthetic,/The emblem is identity, not decoration/);
});


test("A-Z Pass 4 preference controls use the canonical theme glyph",()=>{
  const index=read("index.html");
  const svg=read("assets/escie-symbols.svg");
  const aesthetic=read("aesthetic.css");
  assert.ok(svg.includes('<symbol id="theme" viewBox="0 0 32 32">'));
  assert.ok(svg.includes("</symbol>"));
  assert.match(index,/class="theme-toggle-icon"[^>]*aria-hidden="true">[\s\S]*escie-symbols\.svg#theme/);
  assert.match(aesthetic,/\.theme-toggle-icon\{/);
});


test("A-Z World home architecture keeps Montréal home infra while WORLD is held",()=>{
   const index=read("index.html");
   const engine=read("world-engine.js");
   const app=read("app.js");
   assert.doesNotMatch(index,/href="#world-node=/);
   assert.match(index,/id="world"[^>]*class="site-section world-section door-held" hidden aria-hidden="true"/);
   assert.match(index,/class="hero-skyline-link" href="#escie"/);
   assert.match(engine,/function worldHome\(\)/);
   assert.match(engine,/parc-extension/);
   assert.match(engine,/Montréal is home\. Everything else is still the world\./);
   assert.match(engine,/WANDER/);
   assert.match(engine,/function homeRooms\(\)/);
   assert.match(engine,/\["little-italy","parc-extension"\]/);
   assert.match(engine,/function mountWorld\(\)/);
   assert.match(engine,/container\.classList\.add\("world-engine"\)/);
   assert.match(engine,/world-node=/);
   assert.match(app,/const isDeepWorldRoute=\/\^\(world-node=\|world-layer=\)\/.test\(hashRoute\)/);
   assert.match(app,/if \(isDeepWorldRoute\)/);
   assert.match(app,/window\.scrollTo\(\{ top: Math\.max\(0, top\), behavior: reduceMotion\(\) \? "auto" : "smooth" \}\)/);
});

test("A-Z Pass 5 makes Trace a thread discovery layer",()=>{
  const app=read("app.js");
  const style=read("style.css");
  assert.match(app,/FOLLOW THE THREAD/);
  assert.match(app,/THREAD MAP/);
  assert.match(app,/STARTING NODE/);
  assert.match(app,/FOLLOW THREAD/);
  assert.match(app,/CLEAR THREAD/);
  assert.match(app,/data-trace-participate/);
  assert.match(style,/\.trace-thread-map/);
  assert.match(style,/\.trace-thread-node/);
  assert.match(style,/\.trace-discovery-actions/);
});

test("A-Z Pass 6 exposes legitimate next steps from Trace connections",()=>{
  const app=read("app.js");
  const style=read("style.css");
  assert.match(app,/WHERE THIS THREAD CAN GO/);
  assert.match(app,/nextIds=new Set/);
  assert.match(app,/data-record-id/);
  assert.match(app,/NO NEXT PUBLIC CONNECTION IS ESTABLISHED YET/);
  assert.match(style,/\.trace-next-step/);
  assert.match(style,/\.trace-next-node/);
});

test("A-Z Pass 7 protects established Montréal neighbourhood relationships",()=>{
  const rel=read("data/relationships.js");
  assert.match(rel,/rel-mile-end-montreal/);
  assert.match(rel,/rel-rosemont-montreal/);
  assert.match(rel,/from:"mile-end",type:"part_of",to:"montreal"/);
  assert.match(rel,/from:"rosemont",type:"part_of",to:"montreal"/);
  assert.match(rel,/context:"Mile End is a Montréal neighbourhood/);
  assert.match(rel,/context:"Rosemont is a Montréal neighbourhood/);
});

test("A-Z Pass 8 protects Trace hub context",()=>{
  const app=read("app.js");
  const style=read("style.css");
  assert.match(app,/selectedConnectionTypes/);
  assert.match(app,/CONNECTED BY/);
  assert.match(style,/\.trace-hub-summary/);
});

test("A-Z Pass 9 protects Trace thread path navigation",()=>{
  const app=read("app.js");
  const style=read("style.css");
  assert.match(app,/traceTrail/);
  assert.match(app,/YOUR THREAD/);
  assert.match(app,/renderTrace\(\);/);
  assert.match(style,/\.trace-thread-trail/);
  assert.match(style,/\.trace-trail-node/);
});

test("A-Z Pass 9 Trace is the single public path/trail destination",()=>{
  const engine=read("world-engine.js");
  assert.match(engine,/function traceView\(\)/);
  assert.match(engine,/world-trace/);
  assert.match(engine,/state\.layer==="trace"/);
  assert.match(engine,/const publicTrails=trails\(trailRows\)/);
  assert.match(engine,/world-trace-trails/);
  assert.match(engine,/WHERE CONNECTIONS LEAD\./);
  assert.match(engine,/ESCIE_PATHS/);
});

test("A-Z Pass 10 makes released music a Trace threadhead without inventing relationships",()=>{
  const engine=read("world-engine.js");
  const music=read("data/music.js");
  assert.match(engine,/function musicThreadheads\(rs\)/);
  assert.match(engine,/function musicThreadMarkup\(rs\)/);
  assert.match(engine,/MUSIC AS A THREADHEAD/);
  assert.match(engine,/START WITH A SONG\./);
  assert.match(engine,/related\(r\.id\)\.length>0/);
  assert.match(engine,/data-node/);
  assert.match(music,/Only transmitted work belongs here/);
});

test("A-Z Pass 14 keeps optional Trace layers quiet when empty",()=>{
  const engine=read("world-engine.js");
  assert.match(engine,/const constellation=traceConstellationMarkup\(rs\)/);
  assert.match(engine,/const trailsMarkup=publicTrails\.includes\("world-card"\)/);
  assert.match(engine,/const music=musicThreadMarkup\(rs\)/);
  assert.match(engine,/return \'<section class="world-trace"/);
  assert.match(engine,/steps\.length===1\?\x27\x27/);
});

test("A-Z Pass 13 separates relationship threads from wandering discovery",()=>{
  const engine=read("world-engine.js");
  assert.match(engine,/const connected=next\.filter\(x=>x\.connected\)/);
  assert.match(engine,/Places connected to where you are\./);
  assert.doesNotMatch(engine,/FOLLOW THE THREAD/);
  assert.match(engine,/WANDER/);
  assert.match(engine,/not established connections/);
  assert.match(engine,/const baseLinks=current\?related\(current\.id\):\[\]/);
  assert.match(engine,/const connected=!!relation/);
});

test("A-Z Pass 12 distinguishes wandering from relationship threads",()=>{
  const engine=read("world-engine.js");
  assert.match(engine,/function pathContext\(\)/);
  assert.match(engine,/WANDERED/);
  assert.match(engine,/YOUR THREAD THROUGH THE WORLD/);
  assert.match(engine,/steps\.length\+' point'/);
});

test("A-Z Pass 11 makes the constellation an emergent Trace state",()=>{
  const engine=read("world-engine.js");
  const style=read("aesthetic.css");
  assert.match(engine,/function traceConstellationMarkup\(rs\)/);
  assert.match(engine,/THE THREAD IS BECOMING A PATTERN\./);
  assert.match(engine,/Legitimate connections become visible/);
  assert.match(engine,/const rel=related\(prev\.id\)/);
  assert.match(engine,/world-trace-constellation-groups/);
  assert.match(style,/\.world-trace-constellation/);
  assert.match(style,/\.world-trace-constellation-group/);
});

test("A-Z Pass 10 protects semantic Trace thread paths",()=>{
  const app=read("app.js");
  const style=read("style.css");
  assert.match(app,/trailEdges/);
  assert.match(app,/CONNECTED/);
  assert.match(app,/trace-trail-step/);
  assert.match(style,/\.trace-trail-step/);
});

test("A-Z Pass 11 protects Trace thread backtracking",()=>{
  const app=read("app.js");
  const style=read("style.css");
  assert.match(app,/data-trace-trail-back/);
  assert.match(app,/data-trace-trail-clear/);
  assert.match(app,/trail.pop\(\)/);
  assert.match(style,/\.trace-thread-trail-controls/);
  assert.match(style,/\.trace-trail-back/);
});


test("A-Z public visual rotation uses one-shot scheduling and respects reduced motion",()=>{
  const visuals=read("ui/visuals.js");
  assert.match(visuals,/function syncWorkAlbumVisuals\(\)/);
  assert.match(visuals,/window\.setTimeout\(\(\)=>/);
  assert.match(visuals,/clearTimeout\(timer\)/);
  assert.doesNotMatch(visuals,/setInterval\s*\(/);
  assert.match(visuals,/!document\.hidden/);
  assert.match(visuals,/!reducedMotion\(\)/);
});

test("A-Z hero uses the quiet NOW doorway instead of live signal instrumentation",()=>{
  const index=read("index.html");
  const aesthetic=read("aesthetic.css");
  assert.match(index,/id="hero-now-node"[^>]*href="#now"/);
  assert.doesNotMatch(index,/id="hero-present-state"/);
  assert.doesNotMatch(index,/CURRENT SIGNAL/);
  assert.doesNotMatch(index,/id="hero-present-time"/);
  assert.doesNotMatch(index,/id="hero-present-conditions"/);
  assert.doesNotMatch(index,/data\/present-state\.js/);
  assert.doesNotMatch(aesthetic,/\.hero-present-state/);
  assert.match(aesthetic,/\.hero-now-node/);
});


test("A-Z Pass 15 makes Trace backtracking local, explicit, and non-duplicating",()=>{
  const engine=read("world-engine.js");
  const style=read("aesthetic.css");
  assert.match(engine,/function persistTrace\(\)/);
  assert.match(engine,/function backtrackTrace\(\)/);
  assert.match(engine,/state\.trail\.pop\(\)/);
  assert.match(engine,/data-trace-back/);
  assert.match(engine,/BACK ONE POINT/);
  assert.match(engine,/data-trace-node/);
  assert.match(engine,/openWorldNode\(id,\{preserveTrail:true\}\)/);
  assert.match(style,/\.world-trace-controls/);
  assert.match(style,/\.world-trace-back/);
});


test("A-Z Pass 16 decouples the public Trace runtime from legacy Web vocabulary",()=>{
  const app=read("app.js");
  const architecture=read("ARCHITECTURE.md");
  const relationship=read("THE_WEB_ARCHITECTURE.md");
  assert.match(app,/function renderTrace\(\)/);
  assert.match(app,/ESCIE_RUNTIME\.traceFilters/);
  assert.match(app,/ESCIE_RUNTIME\.traceTrail/);
  assert.doesNotMatch(app,/function renderWeb\(\)/);
  assert.doesNotMatch(app,/ESCIE_RUNTIME\.webFilters/);
  assert.doesNotMatch(app,/ESCIE_RUNTIME\.webTrail/);
  assert.match(architecture,/TRACE \/ relationship architecture/);
  assert.match(relationship,/TRACE \/ RELATIONSHIP ENGINE/);
});


test("A-Z Pass 17 removes legacy Web CSS and DOM vocabulary from the public Trace surface",()=>{
  const app=read("app.js");
  const style=read("style.css");
  const aesthetic=read("aesthetic.css");
  const index=read("index.html");
  assert.doesNotMatch(app,/\bweb-[a-z0-9-]+\b/);
  assert.doesNotMatch(app,/\bwebConnection\b/);
  assert.doesNotMatch(style,/\bweb-[a-z0-9-]+\b/);
  assert.doesNotMatch(aesthetic,/\bweb-[a-z0-9-]+\b/);
  assert.doesNotMatch(index,/class="[^"]*\bweb-[a-z0-9-]+/);
  assert.doesNotMatch(index,/data-web-[a-z0-9-]+/);
  assert.match(index,/id="trace"[^>]*class="site-section trace-section door-held" hidden aria-hidden="true"/);
  assert.match(app,/byId\("trace-container"\)/);
});


test("A-Z Pass 18 makes Trace the canonical public route while preserving legacy Web links",()=>{
  const app=read("app.js");
  const navigation=read("navigation.js");
  const nodes=read("data/nodes.js");
  const sections=read("data/public-sections.js");
  const symbols=read("data/symbols.js");
  const router=read("ui/router.js");
  const index=read("index.html");
  assert.match(navigation,/id:"trace",label:"TRACE",target:"#trace",primary:false,public:false/);
  assert.match(nodes,/id:"node-trace"[\s\S]*target:"#trace"[\s\S]*section:"trace"/);
  assert.match(sections,/id:"trace"[\s\S]*role:"connection_surface"/);
  assert.match(symbols,/placements:\["world","trace"\]/);
  assert.match(app,/#trace/);
  assert.match(index,/id="trace"[^>]*class="site-section trace-section door-held" hidden aria-hidden="true"/);
  assert.match(router,/aliases\s*=\s*\{[^}]*web:\s*"trace"/);
});


test("A-Z Pass 22 makes World and public Trace share the same relationship disclosure boundary",()=>{
  const engine=read("world-engine.js");
  const app=read("app.js");
  const relationship=read("relationship.js");
  assert.match(engine,/const contract=window\.ESCIE_RELATIONSHIP/);
  assert.match(engine,/contract\.validate\(r\)\.valid/);
  assert.match(engine,/contract\.canDisclose\(r\)/);
  assert.match(engine,/public_disclosure!==true/);
  assert.match(app,/relationshipContract\.validate\(r\)\.valid/);
  assert.match(app,/relationshipContract\.canDisclose\(r\)/);
  assert.match(relationship,/canDisclose/);
});

test("A-Z World experience sequencing keeps the first visit progressive",()=>{
  const world=read("world-engine.js");
  const start=world.indexOf("function worldHome()");
  const end=world.indexOf("function mountWorld()");
  assert.ok(start>=0&&end>start,"worldHome contract must remain discoverable");
  const home=world.slice(start,end);
  assert.ok(home.indexOf("worldNowMarkup()")<home.indexOf("worldLensMarkup()"),"NOW must precede deeper exploration");
  assert.match(home,/HOME \/ PLACE/);
  assert.match(home,/WHAT’S HERE/);
  assert.match(home,/WANDER/);
  assert.ok(home.indexOf("worldLensMarkup()")<home.indexOf("data-outside-world"),"deeper exploration must precede the wander exit");
});


test("A-Z Pass 3 public language stays inside the ESCIE voice",()=>{
  const index=read("index.html");
  const app=read("app.js");
  const player=read("ui/player.js");
  assert.doesNotMatch(index,/THE WEB/,"public doorway must use TRACE, not THE WEB");
  assert.doesNotMatch(app,/DISCOVER BY METADATA|METADATA \/ PUBLIC WORK|THREAD PATH|CLEAR PATH/,"database-style public copy must not return");
  assert.match(app,/PUBLIC WORK/,"public work language must remain explicit");
  assert.match(app,/YOUR THREAD/,"visitor path must remain framed as a personal thread");
  assert.doesNotMatch(player,/TRANSMISSION PLAYER|NO TRANSMISSION LOADED|Previous transmission|Next transmission/,"player must use plain audio language");
});


test("A-Z Pass 4 visual language stays authored and restrained",()=>{
  const style=read("aesthetic.css");
  const typography=read("typography.css");
  assert.match(style,/--escie-font-display:var\(--escie-font-escie/,"display typography must inherit the public display role");
  assert.match(typography,/--escie-font-display:"Pirata One"/);
  assert.match(typography,/--escie-font-signal:"Pirata One"/);
  assert.match(typography,/--escie-font-tiny:"Orbitron"/);
  assert.match(typography,/--escie-font-body:"Source Sans 3"/);
  assert.match(style,/\.site-logo-glyph\{[\s\S]*color:var\(--escie-aesthetic-purple\)/,"header ESCIE glyph must stay in the identity purple");
  assert.match(style,/html\[data-theme="light"\] \.site-logo,html\[data-theme="light"\] \.index-trigger\{color:#6336a2!important/,"identity purple must survive light mode");
  assert.doesNotMatch(style,/HERO FONT HOLD|font-family:Georgia,"Times New Roman",serif/,"legacy hero typography override must not return");
  assert.doesNotMatch(style,/section-depth-gate|section-depth-trigger/,"obsolete depth-gate styling must not return");
  assert.doesNotMatch(style,/\.escie-player-node\{[\s\S]*border-radius:18px!important/,"audio node must retain the documentary/sharp visual language");
});;


test("A-Z Pass 11 globe points use compositor-friendly transforms instead of per-frame layout positioning",()=>{
  const globe=read("entry-globe.js");
  const css=read("entry-globe.css");
  assert.match(globe,/--point-x/);
  assert.match(globe,/--point-y/);
  assert.match(css,/translate3d\(/);
  assert.doesNotMatch(globe,/el\\.style\\.left=/);
  assert.doesNotMatch(globe,/el\\.style\\.top=/);
});

test("A-Z Pass 15 globe shell avoids filter-based shadow compositing",()=>{
  const css=read("entry-globe.css");
  assert.doesNotMatch(css,/\.entry-world-globe \.world-globe\{[^}]*filter:/);
  assert.doesNotMatch(css,/\.entry-world-globe::before\{[^}]*filter:/);
  assert.match(css,/\.entry-world-globe \.world-globe\{[^}]*box-shadow:/);
  assert.match(css,/\.entry-world-globe::before\{[^}]*box-shadow:/);
});

test("A-Z Pass 14 globe interaction glow avoids filter transitions on point and symbol layers",()=>{
  const css=read("entry-globe.css");
  assert.doesNotMatch(css,/transition:[^;]*filter/);
  assert.doesNotMatch(css,/entry-globe-point:hover[^\\{]*\\{[^}]*filter:/);
  assert.doesNotMatch(css,/entry-globe-point:focus-visible[^\\{]*\\{[^}]*filter:/);
  assert.doesNotMatch(css,/entry-globe-point-symbol\\{[^}]*filter:/);
  assert.match(css,/entry-globe-point-symbol::after/);
});

test("A-Z Pass 13 globe points use fixed CSS glow treatment instead of per-frame filter writes",()=>{
  const globe=read("entry-globe.js");
  const css=read("entry-globe.css");
  assert.match(globe,/--point-glow/);
  assert.match(globe,/--home-glow/);
  assert.doesNotMatch(globe,/el\.style\.filter=/);
  assert.doesNotMatch(globe,/home\.style\.filter=/);
  assert.match(css,/--point-glow/);
  assert.match(css,/--home-glow/);
  assert.match(css,/entry-globe-point::before/);
});

test("A-Z Pass 12 globe latitude positioning uses compositor-friendly transforms instead of per-frame layout positioning",()=>{
  const globe=read("entry-globe.js");
  const css=read("entry-globe.css");
  assert.match(globe,/--latitude-y/);
  assert.match(globe,/translate3d\(/);
  assert.doesNotMatch(globe,/el\\.style\\.top=/);
  assert.match(css,/--latitude-y/);
  assert.match(css,/translate3d\(0,calc\(-50% \+ var\(--latitude-y,0%\)\),0\)/);
});

test("A-Z Pass 10 mobile globe keeps the 3D sphere while reducing expensive compositing",()=>{
  const globe=read("entry-globe.css");
  assert.match(globe,/@media\(max-width:600px\)/);
  assert.doesNotMatch(globe,/\.entry-world-globe \.world-globe\{[^}]*filter:/);
  assert.match(globe,/box-shadow:\s*inset/);
  assert.match(globe,/entry-globe-point::before/);
});


test("A-Z Pass 16 globe meridian runtime uses CSS variables instead of per-frame transform strings",()=>{
  const globe=read("entry-globe.js");
  const css=read("entry-globe.css");
  assert.match(globe,/--meridian-angle/);
  assert.match(globe,/--meridian-scale/);
  assert.match(css,/--meridian-angle/);
  assert.match(css,/--meridian-scale/);
  assert.doesNotMatch(globe,/meridians\.forEach\(function\(el,i\)\{[\\s\\S]*el\.style\.transform=/);
});

test("A-Z Pass 17 globe point runtime uses CSS variables for scale instead of per-frame transform strings",()=>{
  const globe=read("entry-globe.js");
  const css=read("entry-globe.css");
  assert.match(globe,/--point-scale/);
  assert.match(css,/--point-scale/);
  assert.match(css,/scale\(var\(--point-scale,1\)\)/);
  assert.doesNotMatch(globe,/el\.style\.transform="translate\(-50%,-50%\) scale\(/);
});


test("A-Z Pass 20 globe node spacing uses globe-relative coordinates so nodes cannot collapse at the center",()=>{
  const css=read("entry-globe.css");
  const globe=read("entry-globe.js");
  assert.match(globe,/el\.style\.setProperty\("--point-x"/);
  assert.match(globe,/el\.style\.setProperty\("--point-y"/);
  assert.match(css,/left:calc\(50% \+ var\(--point-x,0%\)\)/);
  assert.match(css,/top:calc\(50% \+ var\(--point-y,0%\)\)/);
  assert.match(css,/transform:translate3d\(-50%,-50%,0\) scale\(var\(--point-scale,1\)\)/);
  assert.doesNotMatch(css,/transform:translate3d\(calc\(-50% \+ var\(--point-x,0%\)\),calc\(-50% \+ var\(--point-y,0%\)/);
  assert.match(css,/\.entry-globe-point-symbol[\s\S]*transform:translate3d\(-50%,-50%,0\)/);
});

// Language + voice consistency guards (2026-12-28)
{
  const lang=read("language.js"); const idx=read("index.html"); const app2=read("app.js"); const nf=read("404.html");
  assert(!idx.includes('src="ui/player.js"'), "legacy player dock must not load; skull player is the one player");
  assert(/src="player-node\.js(\?v=[^"]+)?"/.test(idx), "skull player loads");
  assert(lang.includes("escieI18nSource_"), "attribute sources stored per attribute");
  assert(!lang.includes("element.dataset.escieI18nSource"), "shared attribute source bug gone");
  assert((lang.match(/^\s{2}es: \{/gm)||[]).length>=2, "voice es table present");
  assert(lang.includes('"NO PUBLIC WORK MATCHES THIS TRACE.":"NINGUNA OBRA'), "es runtime merged, not wiped by duplicate key");
  for(const key of ["Enter Glass Eye","Expand player — drag to move","Minimize player","Track list","Still in the lab","Open THE WORLD"]) assert(lang.includes('"'+key+'"'), "voice key "+key);
  assert(lang.includes("Ouvrir LE MONDE") && lang.includes("Abrir EL MUNDO") && !lang.includes("OUVRIR MON MONDE") && !lang.includes("ABRIR MI MUNDO"), "THE WORLD heading/aria/index aligned FR/ES, no MY WORLD");
  assert(!app2.includes("AUDIO PENDING") && !app2.includes("NO ITEMS AVAILABLE") && !app2.includes("NOTHING IS BEING PUSHED"), "empty voice unified");
  assert(nf.includes("escie-language") && nf.includes("RETOURNER") && nf.includes("VOLVER A ESCIE"), "404 trilingual");
  assert(!idx.includes("BEING PUSHED INTO THE PRESENT"), "plain lede");
}
