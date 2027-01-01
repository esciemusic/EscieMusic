const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");

test("every section is labelled by its heading and has a lede or threshold",()=>{
  const html=read("index.html");
  for(const id of ["entry","now","art","world","trace","archives","investigation","glass-eye","escie"]){
    assert.match(html,new RegExp(`<section id="${id}" class="[^"]*"[^>]*aria-labelledby="${id}-heading"`),id);
  }
  // Empty surfaces are held hidden until they have something to show;
  // their sections, headings and ledes stay as infra.
  for(const id of ["world","trace","archives","investigation","glass-eye"]){
    assert.match(html,new RegExp(`<section id="${id}" class="[^"]*door-held" hidden aria-hidden="true"`),id+" must stay held hidden");
  }
  for(const id of ["entry","art","escie"]){
    assert.doesNotMatch(html,new RegExp(`<section id="${id}"[^>]*\\bhidden\\b`),id+" must stay visible");
  }
  assert.match(html,/Montréal places in the music\. Start in Parc-Extension/);
});

test("hero external signal container exists for the social registry renderer",()=>{
  const html=read("index.html");
  const app=read("app.js");
  assert.match(html,/id="entry-social"[^>]*aria-label="External signal"/);
  assert.match(app,/renderSocialLinks\("entry-social"/);
  const css=read("atmosphere.css");
  assert.match(css,/\.entry-social-link/);
  assert.match(css,/min-height:44px/);
});

test("hero external links are icons only, labels stay at the bottom",()=>{
  const html=read("index.html");
  const app=read("app.js");
  const reset=read("visual-language-reset.css");
  // hero row renders icons only (aria-label/title still name each link)
  assert.match(app,/renderSocialLinks\("entry-social", "entry-social-link", false, true\)/);
  assert.match(app,/iconsOnly \? '' : '<span class="social-link-label">/);
  assert.match(reset,/\.entry-social-link \.social-link-label\{display:none\}/);
  // footer keeps its labels
  assert.match(app,/renderSocialLinks\("footer-social", "footer-social-link", true\)/);
  assert.doesNotMatch(reset,/\.footer-social-link \.social-link-label\{display:none\}/);
  // no duplicate labelled INSTAGRAM button in the hero paths
  const heroPaths=html.slice(html.indexOf('class="hero-paths hero-fates"'),html.indexOf('id="entry-social"'));
  assert.doesNotMatch(heroPaths,/INSTAGRAM/);
  assert.match(heroPaths,/LISTEN/);
  assert.match(heroPaths,/WATCH/);
  assert.match(heroPaths,/BOOKING/);
  assert.doesNotMatch(heroPaths,/BOOK \/ CONTACT/);
  // every hero platform has its own glyph, no shared fallback arrow
  for(const platform of ["instagram","youtube","tiktok","audiomack","soundcloud"]){
    assert.match(app,new RegExp(platform+": '<svg"),platform+" glyph");
  }
  // changed assets cache-busted so phones do not reuse labelled row code
  assert.match(html,/app\.js\?v=plain1/);
  assert.match(html,/visual-language-reset\.css\?v=retest2/);
});

test("art carousel controls are real buttons",()=>{
  const html=read("index.html");
  assert.doesNotMatch(html,/<span[^>]*role="button"[^>]*art-carousel/);
  assert.doesNotMatch(html,/<div[^>]*class="art-carousel-tab/);
  assert.match(html,/<button type="button"[^>]*class="art-carousel-tab/);
  assert.match(html,/<button type="button" class="art-carousel-arrow" data-art-prev/);
});

test("metadata and noscript carry the same official signal",()=>{
  const html=read("index.html");
  assert.match(html,/og:locale:alternate" content="fr_CA"/);
  assert.match(html,/"contactPoint"/);
  for(const url of ["instagram.com/officialescie","audiomack.com/esciemgmt","soundcloud.com/escie-232784638"]){
    assert.ok(html.split(url).length>=3,url+" in sameAs + noscript");
  }
  assert.match(html,/<noscript>[\s\S]*Still in the lab/);
});

test("player toggle state and translations stay consistent",()=>{
  const player=read("player-node.js");
  assert.match(player,/aria-expanded/);
  assert.match(player,/aria-live="polite"/);
  const language=read("language.js");
  for(const key of ["Expand player","Collapse player","Choose track","Montréal places in the music. Start in Parc-Extension."]){
    assert.ok(language.split(key).length>=4,key+" en/fr/es");
  }
});

test("empty MUSIC and NOW states carry still-in-the-lab copy, sealed project hidden",()=>{
  const app=read("app.js");
  assert.match(app,/STILL IN THE LAB/);
  assert.doesNotMatch(app,/MUSIC IS LOADING|NO TRACKS TRANSMITTED|MUSIC — LOADING/);
  const player=read("player-node.js");
  assert.match(player,/STILL IN THE LAB/);
  assert.match(player,/01|Still in the lab/);
  assert.doesNotMatch(player,/SOON|MUSIC LOADING/);
  const sealed=new RegExp(["QlwuQVwuTQ==","XGJCQU1cYg==","QlkgQU5ZIE1FQU5T","U0FOQSBTQU5B","UFVNUFk=","SSBORUVEIEEgRkxFWA==","RGFsbGFzWyfigJldP1xzKlsn4oCZXT82Mw=="].map(s=>Buffer.from(s,"base64").toString("utf8")).join("|"),"i"); // sealed names encoded so this file does not print them
  for(const f of ["index.html","app.js","language.js","player-node.js"]){
    assert.doesNotMatch(read(f),sealed,f+" must not expose the sealed project");
  }
  assert.match(read("data/social.js"),/audiomack\.com\/esciemgmt/);
  const language=read("language.js");
  for(const key of ["SONGS · RECORDINGS · PERFORMANCE","POETRY · WRITING · LYRICS","STILL IN THE LAB."]){
    assert.ok(language.split(key).length>=4,key+" en/fr/es");
  }
});

test("not-ready functions stay hidden from public view",()=>{
  const app=read("app.js"), navigation=read("navigation.js"), clothing=read("data/clothing.js"), merch=read("data/merch.js");
  assert.doesNotMatch(navigation,/CLOTHING|CURRENT WORK|#projects/);
  assert.doesNotMatch(app,/THE WORLD, WORN|AWAITING APPROVED VIDEO|HEAR \/ AWAITING|STORE NOT CONNECTED.*merch-container|THE GARMENTS ARE READY|NO PUBLIC WORK RECORDS YET/);
  assert.equal((clothing.match(/public_visibility:"hidden"/g)||[]).length,2);
  assert.equal((clothing.match(/release_status:"locked"/g)||[]).length,2);
  assert.match(merch,/public_visibility:"hidden"/);
  assert.match(app,/STILL IN THE LAB/);
});
