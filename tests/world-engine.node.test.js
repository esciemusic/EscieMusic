const fs=require("fs");
const path="world-engine.js";
const src=fs.readFileSync(path,"utf8");
const css=fs.readFileSync("aesthetic.css","utf8");
const vm=require("vm");
try{new vm.Script(src,{filename:path});}catch(e){throw new Error("world-engine must remain valid JavaScript: "+e.message)}
function assert(c,m){if(!c)throw new Error(m)}
assert(!/\\nfunction/.test(src),"world-engine contains an escaped newline regression");
assert(/function pathContext\(\)/.test(src),"world-engine missing pathContext");
assert(/function investigationSummary\(\)/.test(src),"world-engine missing investigationSummary");
assert(/Look closer. Tell ESCIE what you noticed./.test(src),"Glass Eye audience-eye descriptor missing");
assert(/Places connected to where you are\./.test(src),"Glass Eye discovery surface must use plain wording");
assert(/WANDER/.test(src),"Glass Eye wandering surface missing");
assert(!/\beval\s*\(|new Function\s*\(/.test(src),"dynamic code execution is forbidden");
assert(/const raf=typeof requestAnimationFrame==="function"\?requestAnimationFrame:fn=>setTimeout\(fn,0\)/.test(src),"world-engine needs a requestAnimationFrame fallback");
assert(/let searchFrame=null;/.test(src), "search scheduler needs shared frame state for cancellation");
assert(/function scheduleSearchRender\(render,filtered\)/.test(src), "search scheduler must accept render and filtered callbacks");
assert(/caf\(searchFrame\);/.test(src)&&/searchFrame=raf\(\(\)=>\{/.test(src)&&/render\(filtered\(\)\)/.test(src), "search rendering must use the compatibility scheduler");
assert(/root\.querySelector\("\.world-detail"\)/.test(src)&&/const focused=focusElement\(el\)/.test(src),"node navigation must restore keyboard focus");
assert(/world-discovery-field/.test(src),"World must expose a discovery field rather than a navigation bar");
assert(/world-node-door/.test(src),"World discovery controls must be node doors");
assert(!/role="tablist"/.test(src),"World must not model conceptual layers as tab navigation");
assert(!/role="tab"/.test(src),"World must not expose tab semantics for conceptual layers");
assert(!/aria-selected=/.test(src),"World node doors must not expose selected-tab semantics");
assert(/PEOPLE/.test(src)&&/PLACES/.test(src)&&/MOMENTS/.test(src)&&/OBJECTS/.test(src),"World must expose canonical Level 2 layer nodes");
assert(/FRAGMENTS/.test(src)&&/PROOF/.test(src)&&/BODIES/.test(src)&&/ARCHIVES/.test(src)&&/CONNECTIONS/.test(src),"World must expose canonical deeper layer nodes");

assert(/id=\\"glass-eye-world-panel\\" role=\\"region\\" aria-label=\\"The Glass Eye\\"/.test(src),"Glass Eye needs an accessible region");
assert(/const reduceMotion=\(\)=>typeof window\.matchMedia==="function"/.test(src),"World Engine needs reduced-motion detection");
assert(/function safeMediaURL\(value\)/.test(src),"World Engine media must use a safe URL boundary");
assert(/function syncWorldLayer\(\)/.test(src),"World Engine needs a spatial atmosphere layer");
assert(/container\.dataset\.worldSeason=String\(env\.season/.test(src),"World Engine must expose live season to the visual layer");
assert(/container\.dataset\.worldSurface=String\(.*visual_state/.test(src),"World Engine must expose live surface to the visual layer");
assert(/function worldNow\(\)/.test(src),"World Engine needs a present-tense environment surface");
assert(/function worldNowMarkup\(\)/.test(src),"World Engine needs a present-tense environment renderer");
assert(/function refreshWorldClock\(container\)/.test(src),"World Engine present clock needs live refresh");
assert(/function scheduleWorldRefresh\(container\)/.test(src),"World Engine clock needs one-shot refresh scheduling");
assert(/setTimeout\(tick,delay\)/.test(src)&&/scheduleWorldRefresh\(container\)/.test(src),"World Engine clock should reschedule without a persistent interval");
assert(!/setInterval\(/.test(src),"World Engine must not use a persistent interval timer");
assert(/localStorage\.removeItem\("escie_world_trail"\)/.test(src),"TRACE clear must clear persistent local trace");
assert(/function persistTrace\(\)/.test(src)&&/localStorage\.setItem\("escie_world_trail"/.test(src),"TRACE navigation must persist the visitor-local path");
assert(/function backtrackTrace\(\)/.test(src)&&/state\.trail\.pop\(\)/.test(src),"TRACE must support explicit one-point backtracking");
assert(/data-trace-back/.test(src)&&/BACK ONE POINT/.test(src),"TRACE must expose a distinct one-point backtrack control");
assert(/data-trace-node/.test(src)&&/openWorldNode\(id,\{preserveTrail:true\}\)/.test(src),"TRACE point returns must not fabricate a new trail step");


assert(/function isPublicWorldRecord\(r\)/.test(src),"World Engine needs a public-record release boundary");
assert(/function encounterContext\(r\)/.test(src),"World encounters need optional place/time context");
assert(/encounterContext\(r\)/.test(src),"World encounter detail must render contextual provenance when available");
assert(/r\.public_disclosure===false/.test(src),"World Engine must exclude explicitly non-public records");
assert(/\["withheld","private","internal","draft"\]\.includes\(visibility\)/.test(src),"World Engine must exclude non-public visibility states");
assert(/r\.released===false\|\|r\.published===false/.test(src),"World Engine must exclude unreleased or unpublished records");
assert(/function worldContentSnapshot\(\)/.test(src)&&/isPublicWorldRecord\(r\)/.test(src),"World content change detection must use the same public-record boundary");
assert(/function worldHome\(\)\{ const returnWelcome=returnWelcomeMarkup\(\); rememberWorldReturn\(\);/.test(src),"World return welcome must evaluate before updating the visit timestamp");
assert(/\["http:","https:"\]\.includes\(parsed\.protocol\)/.test(src),"World Engine media must allow only HTTP(S) URLs");
assert(/const reduceMotion=\(\)=>typeof window\.matchMedia==="function"/.test(src),"World Engine needs reduced-motion detection");
assert(!/scrollIntoView\(/.test(src),"World Engine must not force section scrolling");
assert(/function writeWorldHash\(hash,mode\)/.test(src),"World Engine needs centralized history writes");
assert(/function personalMemoryCount\(id\)/.test(src),"World memory needs a visitor-local memory bridge");
assert(/function memorySignals\(r\)/.test(src),"World memory needs visitor-specific memory signals");
assert(/memory\.state\(\)/.test(src)&&/target_id/.test(src),"World memory must read the existing Glass Eye local memory rather than inventing a second memory store");
assert(/YOUR MEMORY/.test(src)&&/you noticed this before/.test(src),"World memory must distinguish the visitor's memory from World continuity");
assert(/function meaningSignals\(r\)/.test(src),"World meaning needs an evidence-based signal collector");
assert(/function meaningMarkup\(r\)/.test(src),"World meaning needs a visitor-facing accumulation renderer");
assert(/function curiosityMarkup\(r\)/.test(src),"World curiosity needs an evidence-based curiosity renderer");
assert(/function discoveryDepthData\(r\)/.test(src),"World discovery depth needs an evidence-derived context collector");
assert(/function discoveryDepthMarkup\(r\)/.test(src),"World discovery depth needs a visitor-facing deeper-context renderer");
assert(/GO DEEPER/.test(src)&&/There is more here\./.test(src),"World curiosity should offer depth without adding a new navigation layer");
assert(/WHERE/.test(src)&&/WHEN/.test(src)&&/SOURCE/.test(src)&&/SIGNALS/.test(src)&&/MOTIFS/.test(src),"World discovery depth should reuse existing record evidence");
assert(/data-depth-toggle/.test(src)&&/state\.depthOpenFor/.test(src),"World discovery depth must be an explicit visitor choice");
assert(/aria-expanded=/.test(src)&&/Follow the evidence beneath the first impression/.test(src),"World discovery depth must be accessible and explain its purpose");

assert(/See what\\'s connected/.test(src),"World detail should invite seeing connections in plain words");
assert(/recurring motif appears here/.test(src),"World curiosity should use recurring motifs as real evidence");
assert(/opens more than one thread/.test(src),"World curiosity should use multiple public connections as real evidence");
assert(/There is another thread attached to this record/.test(src),"World curiosity should surface an actual connection rather than inventing mystery");
assert(/curiosityMarkup\(r\)/.test(src),"World encounter detail must render curiosity only from existing evidence");

assert(/function returnMarkup\(r\)/.test(src),"World return needs a visitor-facing return signal");
assert(/function personalMemoryEntries\(id\)/.test(src),"World continuity needs access to the visitor's prior path entries");
assert(/function personalMemoryLastSeen\(id\)/.test(src),"World continuity needs the last local observation timestamp");
assert(/function memoryRelatedIds\(\)/.test(src),"World continuity should derive discovery from existing visitor memory");
assert(/function memoryDiscoveredIds\(\)/.test(src),"Remembered discovery should distinguish deliberate depth discoveries from general visited memory");
assert(/const discoveredIds=memoryDiscoveredIds\(\)/.test(src),"Discovery should read the visitor's deliberate depth discoveries");
assert(/discovered\?"DISCOVERED BEFORE"/.test(src),"A deliberately remembered discovery should remain legible on return");
assert(/RETURNING THREAD/.test(src),"World continuity should surface a remembered thread without changing canon");
assert(/LAST NOTICED/.test(src),"World return should make continuity perceptible without claiming the World remembers");
assert(/You are back at something you noticed before/.test(src),"World return must acknowledge a return without anthropomorphizing the World");
assert(/YOUR MEMORY/.test(src)&&/You have been here before/.test(src),"World return must use visitor memory as its evidence");
assert(/MEANING GATHERS/.test(src)&&/Nothing here is assigned a final meaning/.test(src),"World meaning must remain open rather than assign interpretation");
assert(/public connection/.test(src)&&/recurring motif/.test(src)&&/shared signal/.test(src),"World meaning must surface accumulated evidence rather than invented conclusions");
assert(/function connectionSentence\(from,x\)/.test(src),"World associations need a shared plain-sentence renderer");
assert(/function connectionMarkup\(x,from\)/.test(src),"World associations need a shared connection renderer");
assert(/function discoveryAssociationMarkup\(x\)/.test(src),"World discovery needs to explain why a surfaced thread belongs");
assert(/relationLabel=relation\?"connected here":""/.test(src),"World discovery should use plain connected wording");
assert(/A thread connected to something you noticed before/.test(src),"Returning discovery should explain its continuity without claiming the World remembers");
assert(!/CONNECTED THROUGH|LEADS TO|LEADS HERE/.test(src),"World associations must not use direction jargon");
assert(/connected to/.test(src),"World associations need a truthful plain fallback sentence");
assert(/function recordGlassEyeEvent\(type,target\)/.test(src),"World navigation must bridge into local Glass Eye memory");
assert(/memory\.record\(\{type:type,target_id:String\(target\|\|""\)/.test(src),"World navigation memory bridge must record a local event");
assert(/recordGlassEyeEvent\("ENTERED",target\)/.test(src),"World node navigation must record an ENTERED event locally");
assert(/recordGlassEyeEvent\("DISCOVERED",id\)/.test(src),"Chosen discovery depth must be remembered as a local discovery event");
assert(/const opening=state\.depthOpenFor!==id/.test(src),"Discovery depth memory must only record when the visitor opens depth");
assert(/function traceConstellationMarkup\(rs\)/.test(src),"TRACE needs a constellation renderer");
assert(/const discoveredIds=memoryDiscoveredIds\(\)/.test(src),"TRACE constellation must reuse remembered discovery memory");
assert(/world-trace-discovered/.test(src)&&/DISCOVERED · /.test(src),"TRACE constellation must visibly distinguish deliberate discoveries");
assert(/Deliberate discoveries remain marked within your own thread/.test(src),"TRACE constellation must explain remembered discoveries without turning them into a score");

assert(/writeWorldHash\("#world-node=.*,"push"\)/.test(src),"World node navigation must create a browser-history step");
assert(/writeWorldHash\("#world-street=.*,"push"\)/.test(src),"World street navigation must create a browser-history step");
assert(/writeWorldHash\("#world-place=.*,"push"\)/.test(src),"World place navigation must create a browser-history step");
assert(/window\.addEventListener\("popstate"/.test(src)&&/window\.addEventListener\("hashchange"/.test(src),"World deep links must restore on browser back/forward and hash changes");
assert(/function clearWorldTransition\(options\)/.test(src),"World Engine needs centralized transition cleanup");
assert(/clearWorldTransition\(\{preserveReturn:!!options\.preserveReturn\}\)/.test(src),"World node navigation must clear stale transition state");
assert(/state\.exploreOpen=false;/.test(src)&&/state\.outsideOpen=false;/.test(src),"Deep-link restoration must clear stale overlay state");
assert(!/history\.replaceState\(null,"","#world-node=/.test(src),"World node navigation must not replace browser history");

assert(/function lunarPhase\(date\)/.test(src),"World Engine needs a deterministic lunar phase calculation");
assert(/function celestialContext\(\)/.test(src),"World Engine needs celestial context");
assert(/moonIllumination/.test(src)&&/moonAge/.test(src),"Celestial context must expose lunar age and illumination");
assert(/skyPhase/.test(src)&&/DAWN/.test(src)&&/DUSK/.test(src),"Celestial context must expose continuous sky phases");
assert(/localMinutes=function/.test(src),"Astronomical phase calculation must use local Montréal time safely");
assert(/focus\(\{preventScroll:true\}\)/.test(src),"World focus restoration must avoid scroll jumps");
assert(/focusOrigin:null/.test(src)&&/focusDetailRequest:false/.test(src),"World navigation must track focus origin and intent");
assert(/function focusNodeControl\(id\)/.test(src)&&/function restoreWorldFocus\(\)/.test(src),"World transitions must restore focus to the originating control");
assert(/state\.focusDetailRequest=event\.detail===0/.test(src),"World should only force detail focus for keyboard-style activation");
assert(/state\.focusRestoreRequest=!!restore/.test(src),"Closing a World encounter must restore the originating control");
assert(/state\.focusDetailRequest=false;\n   state\.focusRestoreRequest=false;\n   state\.focusOrigin=null;/.test(src),"Back/forward restoration must clear stale focus state");
assert(!/scrollIntoView\(/.test(src),"World Engine must not force scrolling during focus restoration");
assert(/touch-action:manipulation/.test(css),"World mobile controls should use manipulation touch behavior");

/* Glass Eye lens slice 1 guards */
{
  const about=require("../data/about.js");
  const locations=require("../data/locations.js");
  const relationships=require("../data/relationships.js");
  const publicIds=new Set([about.id].concat(locations.map(r=>r.id)));
  assert(about.visibility==="public"&&about.public_disclosure===true,"identity record must be public so the anchor thread resolves");
  assert(about.presentation==="bandana-symbol","identity node presentation must stay symbolic");
  for(const field of ["face","photo","image","likeness","portrait","avatar"]){
    assert(!(field in about),"identity record must carry no "+field+" field");
  }
  for(const rel of relationships){
    assert(publicIds.has(rel.from),"relationship "+rel.id+" from-endpoint must resolve to a public record");
    assert(publicIds.has(rel.to),"relationship "+rel.id+" to-endpoint must resolve to a public record");
  }
  for(const place of locations){
    assert(relationships.some(r=>r.from===place.id||r.to===place.id),"public place "+place.id+" must not be orphaned");
  }
  assert(/ESCIE_ABOUT/.test(src)&&/identity/.test(src),"records() must merge the identity record");
  assert(/function lensMarkup\(r\)/.test(src),"Glass Eye reveal gate renderer missing");
  assert(/data-lens-toggle/.test(src)&&/aria-expanded/.test(src)&&/world-lens-region/.test(src),"reveal gate needs an aria-expanded toggle controlling the region");
  assert(/\(open\?"":" hidden"\)/.test(src),"connections region must stay hidden until look closer");
  assert(/See what\\'s connected/.test(src)&&/Hide these/.test(src),"lens button must use plain human wording");
  assert(/is part of it/.test(src)&&/a neighbourhood in/.test(src)&&/anchored in/.test(src),"connected rows must read as plain sentences");
  assert(/function pathStripMarkup\(\)/.test(src)&&/You came from/.test(src)&&/Go back/.test(src)&&/data-trace-back/.test(src),"came-from line with plain Go back missing");
  const lensSrc=src.slice(src.indexOf("function connectionSentence"),src.indexOf("function roomContents"));
  for(const jargon of ["PART OF","CONTAINS","ANCHORED IN","ANCHORS","WHAT CONNECTS HERE","YOUR PATH","LOOK CLOSER","FOLLOW THE THREAD","SEARCH HERE","COPY LINK"]){
    assert(!lensSrc.includes(jargon),"lens UI must not show jargon label: "+jargon);
  }
  assert(!/SEARCH HERE|COPY LINK/.test(src),"detail actions must be plain Search places / Copy link");
  assert(/Search places/.test(src)&&/Copy link/.test(src),"quiet plain detail actions missing");
  assert(/links\.length>1/.test(src)&&/world-connections-carousel/.test(src)&&/data-carousel-track/.test(src),"multiple connected places must use the carousel, single stays simple flow");
  assert(/data-carousel-dir/.test(src)&&/world-carousel-dots/.test(src),"carousel needs quiet arrows and dots");
  const traceCss=fs.readFileSync("trace.css","utf8");
  assert(/scroll-snap-type:x mandatory/.test(traceCss)&&/flex:0 0 82%/.test(traceCss),"carousel must snap with next place peeking");
  assert(/prefers-reduced-motion:reduce/.test(traceCss),"carousel must respect reduced motion");
  assert(!/SEARCH THIS NODE|COPY NODE LINK/.test(src),"detail actions must not use database jargon");
  const app=fs.readFileSync("app.js","utf8");
  assert(/Start in Parc-Extension/.test(app)&&/Start with a place\. See what it is connected to\./.test(app)&&/#world-node=parc-extension/.test(app),"Glass Eye panel entry must be one plain sentence and one button");
  assert(!/OPEN THE WORLD AND LOOK CLOSER/.test(app),"old Glass Eye door jargon must be gone");
  assert(/LEAVE SOMETHING BEHIND/.test(app),"participation form stays until cuhz decides otherwise");
  const language=fs.readFileSync("language.js","utf8");
  for(const phrase of ["Voir ce qui est relié","Ver qué está conectado","Vous venez de","Venías de","Commencer à Parc-Extension","Empezar en Parc-Extension","un quartier de","un barrio de"]){
    assert(language.includes(phrase),"lens strings need EN/FR/ES coverage: "+phrase);
  }
  const typography=fs.readFileSync("typography.css","utf8");
  assert(/--escie-font-display:"Pirata One"/.test(typography)&&/--escie-font-signal:"Pirata One"/.test(typography),"Pirata One identity+signal lock must stay intact");
  assert(/STILL IN THE LAB/.test(app),"still-in-the-lab empty state must stay intact");
  // Place header images: five approved places, one lazy embedded-WebP file each.
  const placeIds=["montreal","little-italy","parc-extension","mile-end","rosemont"];
  for(const id of placeIds){
    assert(src.includes('"'+id+'":{file:"place-'+id+'.js"'),"place image mapping missing for "+id);
    const imgFile=fs.readFileSync("place-"+id+".js","utf8");
    assert(imgFile.includes('window.ESCIE_PLACE_IMAGES["'+id+'"]="data:image/webp;base64,'),"place image file must register embedded WebP for "+id);
    assert(imgFile.length<280000,"place image file too heavy for "+id+": "+imgFile.length);
  }
  assert(/placeImageMarkup\(place\)/.test(src)&&/placeImageMarkup\(r\)/.test(src),"place detail headers must render the place image");
  assert(/hydratePlaceImages\(container\)/.test(src)&&/document\.createElement\("script"\)/.test(src),"place images must lazy-load only when a place opens");
  assert(!/place-(montreal|little-italy|parc-extension|mile-end|rosemont)\.js/.test(fs.readFileSync("index.html","utf8")),"place images must not block first paint from index.html");
  for(const alt of ["Silhouette de Montréal depuis le mont Royal","portrait commémoratif fondu dans le ciel","Quai de la station de métro Parc","boutique de bagels du Mile End","Autobus 197 Rosemont sous le viaduc","Silueta de Montréal desde el monte Royal","retrato conmemorativo fundido en el cielo","Andén de la estación de metro Parc","tienda de bagels de Mile End","Autobús 197 Rosemont bajo el paso elevado"]){
    assert(language.includes(alt),"place image alt needs EN/FR/ES coverage: "+alt);
  }
  assert(/\[alt\]/.test(language),"language engine must translate alt text");
  assert(/\.world-place-image\{/.test(traceCss)&&/mask-image:linear-gradient/.test(traceCss),"place image must fade into the page");
  // ART tab header images: four approved tabs, one lazy embedded-WebP file each.
  const indexHtml=fs.readFileSync("index.html","utf8");
  const styleCss=fs.readFileSync("style.css","utf8");
  for(const id of ["music","words","visual","projects"]){
    assert(indexHtml.includes('data-art-image="'+id+'" data-art-image-file="art-'+id+'.js"'),"ART header mapping missing for "+id);
    const imgFile=fs.readFileSync("art-"+id+".js","utf8");
    assert(imgFile.includes('window.ESCIE_ART_IMAGES["'+id+'"]="data:image/webp;base64,'),"ART header file must register embedded WebP for "+id);
    assert(imgFile.length<280000,"ART header file too heavy for "+id+": "+imgFile.length);
  }
  assert(/function hydrateArtImage/.test(indexHtml)&&/IntersectionObserver/.test(indexHtml)&&/if\(artOpened\)hydrateArtImage/.test(indexHtml),"ART headers must lazy-load only when ART opens or a tab switches");
  assert(!/<script[^>]+src="art-(music|words|visual|projects)\.js"/.test(indexHtml),"ART headers must not block first paint from index.html");
  for(const alt of ["Coin d'enregistrement vide la nuit","table d'échecs dorée","Graffiti sur un mur de béton","corridor d'immeuble","Rincón de grabación vacío","mesa de ajedrez dorada","pared de concreto de un callejón","pasillo de edificio"]){
    assert(language.includes(alt),"ART header alt needs EN/FR/ES coverage: "+alt);
  }
  assert(/\.art-tab-image\{/.test(styleCss)&&/mask-image:linear-gradient/.test(styleCss),"ART header must fade into the page");
  assert(/\.art-carousel-tab\{[^}]*min-height:44px/.test(styleCss)&&/\.art-carousel-arrow\{[^}]*min-height:44px/.test(styleCss),"ART tab tap targets must stay at least 44px");
  // Street + category card header images: twenty-five approved, one lazy embedded-WebP file each.
  const streetMap=[["PARC-EXTENSION:HUTCHISON","street-hutchison"],["LITTLE ITALY:SAINT_LAURENT","street-saint-laurent"],["MILE END:SAINT_VIATEUR","street-saint-viateur"],["ROSEMONT:BEAUBIEN","street-beaubien"],["DOWNTOWN:SAINTE_CATHERINE","street-sainte-catherine"],["PARC-EXTENSION:OGILVY","street-ogilvy"],["PARC-EXTENSION:JEAN_TALON","street-jean-talon-parcex"],["PARC-EXTENSION:DUROCHER","street-durocher"],["PARC-EXTENSION:BEAUMONT","street-beaumont"],["PARC-EXTENSION:PARC","street-parc-metro"],["PARC-EXTENSION:ACADIE","street-acadie"],["PARC-EXTENSION:HOME","street-home"],["MILE END:SAINT_URBAIN","street-saint-urbain"],["MILE END:LAURIER","street-laurier"],["MILE END:MONT_ROYAL","street-mont-royal"],["MILE END:ROSEMONT","street-rosemont-edge"],["ROSEMONT:IBERVILLE","street-iberville"],["ROSEMONT:ROSEMONT","street-rosemont-metro"],["ROSEMONT:JEAN_TALON","street-jean-talon-metro"]];
  for(const [node,key] of streetMap){
    assert(src.includes('"'+node+'":{key:"'+key+'",file:"'+key+'.js"'),"street image mapping missing for "+node);
    const imgFile=fs.readFileSync(key+".js","utf8");
    assert(imgFile.includes('window.ESCIE_STREET_IMAGES["'+key+'"]="data:image/webp;base64,'),"street image file must register embedded WebP for "+key);
    assert(imgFile.length<280000,"street image file too heavy for "+key+": "+imgFile.length);
  }
  for(const id of ["places","people","moments","objects","fragments","proof","bodies","connections","archives"]){
    assert(src.includes('"'+id+'":{key:"card-'+id+'",file:"card-'+id+'.js"'),"card image mapping missing for "+id);
    const imgFile=fs.readFileSync("card-"+id+".js","utf8");
    assert(imgFile.includes('window.ESCIE_CARD_IMAGES["card-'+id+'"]="data:image/webp;base64,'),"card image file must register embedded WebP for "+id);
    assert(imgFile.length<280000,"card image file too heavy for "+id+": "+imgFile.length);
  }
  assert(/streetImageMarkup\(district,street\)/.test(src)&&/cardImageMarkup\(state\.layer\)/.test(src),"street and category headers must render their images");
  assert(/data-street-image/.test(src)&&/data-card-image/.test(src)&&/ESCIE_STREET_IMAGES/.test(src)&&/ESCIE_CARD_IMAGES/.test(src),"street/card images must lazy-load through the shared hydrator");
  assert(!/(street-(hutchison|saint-laurent|saint-viateur|beaubien|sainte-catherine|ogilvy|jean-talon-parcex|durocher|beaumont|parc-metro|acadie|home|saint-urbain|laurier|mont-royal|rosemont-edge|iberville|rosemont-metro|jean-talon-metro)|card-(places|people|moments|objects|fragments|proof|bodies|connections|archives))\.js/.test(indexHtml),"street/card images must not block first paint from index.html");
  // Places header: approved rooftop still + moving smoke canvas, lazy, reduced-motion still.
  assert(/"places":\{key:"card-places",file:"card-places\.js",alt:"Hooded silhouette smoking on a skyscraper rooftop over Montréal at night",smoke:true\}/.test(src),"Places header mapping with smoke flag missing");
  assert(/world-places-smoke/.test(src)&&/initPlacesSmoke\(fig\)/.test(src)&&/IntersectionObserver/.test(src)&&/visibilitychange/.test(src),"Places smoke must init on load and pause offscreen/hidden");
  assert(/reduceMotion\(\)/.test(src)&&/draw\(3\.2\)/.test(src),"Places smoke must render one still frame under reduced motion");
  assert(/\.world-places-smoke\{[^}]*mix-blend-mode:screen/.test(traceCss)&&/\.world-places-header\{position:relative\}/.test(traceCss),"Places smoke canvas must overlay the header in screen blend");
  for(const alt of ["Hooded silhouette smoking on a skyscraper rooftop","Silhouette encapuchonnée fumant sur le toit","Silueta encapuchada fumando en la azotea"]){
    assert(language.includes(alt),"Places header alt needs EN/FR/ES coverage: "+alt);
  }
  const city=fs.readFileSync("data/world-city.js","utf8");
  assert(/"LITTLE ITALY":\[\s*\{id:"SAINT_LAURENT"/.test(city)&&/\{id:"SAINTE_CATHERINE",label:"SAINTE-CATHERINE"/.test(city),"Saint-Laurent and Sainte-Catherine street nodes must exist");
  assert(/\["little-italy","parc-extension","mile-end","rosemont"\]\.includes/.test(src),"Mile End and Rosemont must open neighborhood detail so their streets are reachable");
  for(const alt of ["rue Hutchison","Petite-Italie","rue Saint-Viateur","station de métro Beaubien","centre-ville de Montréal","Table d'échecs vide","banc vide","cassette vierge","Éclats de miroir","Enveloppe scellée","Manteaux et bottes","calle Hutchison","Pequeña Italia","calle Saint-Viateur","estación de metro Beaubien","centro de Montréal","Mesa de ajedrez vacía","banco vacío","casete en blanco","Fragmentos de espejo","Sobre sellado","Abrigos y botas","Avenue Ogilvy","rue Jean-Talon dans Parc-Extension","rue Durocher","avenue Beaumont","pyramide de verre","station de métro Acadie","auvents bandana","rue Saint-Urbain","station de métro Laurier","Belvédère Kondiaronk","limite du Mile End","coin de Jean-Talon","station de métro Rosemont","plaza Saint-Hubert à Jean-Talon","Avenida Ogilvy","calle Jean-Talon en Parc-Extension","calle Durocher","avenida Beaumont","pirámide de cristal","estación de metro Acadie","toldos bandana","calle Saint-Urbain","estación de metro Laurier","Mirador Kondiaronk","límite de Mile End","esquina de Jean-Talon","estación de metro Rosemont","plaza Saint-Hubert en Jean-Talon"]){
    assert(language.includes(alt),"street/card alt needs EN/FR/ES coverage: "+alt);
  }
  assert(/Nothing has been opened here yet\./.test(src),"empty category honesty must stay intact");
  // Category door icons v3: sinister glyph set approved by cuhz, ids/viewBox preserved.
  const sprite=fs.readFileSync("assets/escie-symbols.svg","utf8");
  const aestheticCss=fs.readFileSync("aesthetic.css","utf8");
  for(const id of ["people","place","moment","object","art","fragment","proof","body","archives","connection"]){
    assert(new RegExp('<symbol id="'+id+'" viewBox="0 0 32 32"').test(sprite),"category icon symbol missing or viewBox changed: "+id);
  }
  assert(/#e0aa3e/.test(sprite)&&/#b07fff/.test(sprite),"category icons must keep gold and ultraviolet accents");
  assert(/\.world-node-door \.world-entry-glyph\{width:22px;height:22px/.test(aestheticCss),"category door icons must render at 22px");
  assert(/\.world-node-door\{[^}]*min-height:44px/.test(aestheticCss),"category door tap target must stay at least 44px");
  assert(/\["connections","CONNECTIONS","connection"\]/.test(src),"Connections door must use the approved connection icon");
  // Connections header: approved burning-Montréal constellation still, lazy layer view.
  assert(/"connections":\{key:"card-connections",file:"card-connections\.js",alt:"Burning Montréal rooftops under a blood moon and gold constellation lines at night"\}/.test(src),"Connections header mapping missing");
  assert(/connections:'data-world-layer="connections"'/.test(src)&&/\["connections","CONNECTIONS","connection"\]/.test(src),"Connections door must open its deeper layer view");
  assert(/connections:"ESCIE_PATHS"/.test(src),"Connections layer rows must come from the paths registry");
  assert(!/href="#trace" aria-label="CONNECTIONS"/.test(src),"Connections door must not bypass its header view");
  for(const alt of ["Burning Montréal rooftops under a blood moon","Toits de Montréal en flammes sous une lune de sang","Tejados de Montréal en llamas bajo una luna de sangre"]){
    assert(language.includes(alt),"Connections header alt needs EN/FR/ES coverage: "+alt);
  }
  // Archives header: approved vault still, lazy deeper layer view.
  assert(/"archives":\{key:"card-archives",file:"card-archives\.js",alt:"Montréal archive vault with tapes, boxes and a gold keystone medallion at night"\}/.test(src),"Archives header mapping missing");
  assert(/archives:'data-world-layer="archives"'/.test(src)&&/\["archives","ARCHIVES","archives"\]/.test(src),"Archives door must open its deeper layer view");
  assert(/archives:"ESCIE_ARCHIVE"/.test(src),"Archives layer rows must come from the archive registry");
  assert(!/href="#archives" aria-label="ARCHIVES"/.test(src),"Archives WORLD door must not bypass its header view");
  for(const alt of ["Montréal archive vault with tapes","Voûte d'archives de Montréal avec bandes","Bóveda de archivos de Montréal con cintas"]){
    assert(language.includes(alt),"Archives header alt needs EN/FR/ES coverage: "+alt);
  }
  // Room headers: approved apartment + street corner v7 stills, lazy room view.
  assert(/"world-apartment":\{key:"room-apartment",file:"room-apartment\.js",alt:"Montréal apartment room at night, spiral staircase and skyline through the window"\}/.test(src),"Apartment room image mapping missing");
  assert(/"world-street-corner":\{key:"room-street-corner",file:"room-street-corner\.js",alt:"Montréal street corner at night, lit stone building under a blood moon"\}/.test(src),"Street corner room image mapping missing");
  for(const key of ["room-apartment","room-street-corner"]){
    const roomFile=fs.readFileSync(key+".js","utf8");
    assert(roomFile.includes('window.ESCIE_ROOM_IMAGES["'+key+'"]="data:image/webp;base64,'),"room image file must register embedded WebP for "+key);
    assert(roomFile.length<280000,"room image file too heavy for "+key+": "+roomFile.length);
  }
  assert(/roomImageMarkup\(room\)/.test(src)&&/data-room-image/.test(src)&&/ESCIE_ROOM_IMAGES/.test(src),"room headers must render and lazy-load through the shared hydrator");
  assert(!/(room-apartment|room-street-corner)\.js/.test(indexHtml),"room images must not block first paint from index.html");
  for(const alt of ["Montréal apartment room at night","Pièce d'appartement à Montréal la nuit","Habitación de apartamento en Montréal de noche","Montréal street corner at night","Coin de rue à Montréal la nuit","Esquina de calle en Montréal de noche"]){
    assert(language.includes(alt),"Room header alt needs EN/FR/ES coverage: "+alt);
  }
  // Glass participation header: approved v5 eye still, lazy, form untouched.
  const appSrc=fs.readFileSync("app.js","utf8");
  assert(/data-glass-image="glass-participation" data-lazy-image-file="card-glass-participation\.js"/.test(appSrc)&&/ESCIE_GLASS_IMAGES/.test(appSrc),"Glass participation header must render and lazy-load");
  const glassFile=fs.readFileSync("card-glass-participation.js","utf8");
  assert(glassFile.includes('window.ESCIE_GLASS_IMAGES["glass-participation"]="data:image/webp;base64,'),"glass image file must register embedded WebP");
  assert(glassFile.length<280000,"glass image file too heavy: "+glassFile.length);
  assert(!/card-glass-participation\.js/.test(indexHtml),"glass image must not block first paint from index.html");
  assert(/data-glass-participation-form/.test(appSrc)&&/SUBMIT TO THE GLASS EYE/.test(appSrc),"participation form behaviour must stay intact");
  assert(/\.glass-participation-image\{[^}]*aspect-ratio:1280\/853/.test(aestheticCss),"Glass header must reserve aspect ratio");
  for(const alt of ["A real eye dissolved into purple smoke","Un œil réel dissous dans la fumée violette","Un ojo real disuelto en humo morado"]){
    assert(language.includes(alt),"Glass header alt needs EN/FR/ES coverage: "+alt);
  }
  // Arrows v2: one bone-claw sprite system replaces text arrow glyphs in UI.
  for(const id of ["arrow-right","arrow-left","arrow-up","arrow-down","arrow-external","arrow-back","arrow-expand","arrow-nested"]){
    assert(new RegExp('<symbol id="'+id+'" viewBox="0 0 32 32"').test(sprite),"arrow symbol missing: "+id);
  }
  for(const f of ["index.html","app.js","world-engine.js","ui/game.js","world/index.html"]){
    assert(!/[\u2197\u2190\u2192\u2039\u203a\u21b3\u25b8\u2193]/.test(fs.readFileSync(f,"utf8")),f+" must not keep text arrow glyphs in UI");
  }
  assert(/\.escie-arrow\{width:28px;height:28px/.test(styleCss),"arrow glyphs must render at the 28px medallion floor");
  assert(/\.record-carousel-arrow\{width:44px;height:44px;min-width:44px;min-height:44px\}/.test(styleCss),"record carousel tap target must stay at least 44px");
  // Identity header image: approved v3, one lazy embedded-WebP file, no face.
  assert(src.includes('"escie":{key:"identity-escie",file:"identity-escie.js"'),"identity image mapping missing");
  const identityFile=fs.readFileSync("identity-escie.js","utf8");
  assert(identityFile.includes('window.ESCIE_IDENTITY_IMAGES["identity-escie"]="data:image/webp;base64,'),"identity file must register embedded WebP");
  assert(identityFile.length<280000,"identity image file too heavy: "+identityFile.length);
  assert(/identityImageMarkup\(r\)/.test(src)&&/data-identity-image/.test(src)&&/ESCIE_IDENTITY_IMAGES/.test(src),"identity header must render and lazy-load through the shared hydrator");
  assert(!/identity-escie\.js/.test(indexHtml),"identity image must not block first paint from index.html");
  for(const alt of ["Hooded silhouette on a fanged skull throne","Silhouette encapuchonnée sur un trône de crânes","Silueta encapuchada en un trono de calaveras"]){
    assert(language.includes(alt),"identity alt needs EN/FR/ES coverage: "+alt);
  }
  assert(/Still in the lab/.test(indexHtml),"Still in the lab honesty must stay intact");
  const sealed=new RegExp(["QlwuQVwuTQ==","XGJCQU1cYg==","QlkgQU5ZIE1FQU5T","U0FOQSBTQU5B","UFVNUFk=","SSBORUVEIEEgRkxFWA==","RGFsbGFzWyfigJldP1xzKlsn4oCZXT82Mw=="].map(x=>Buffer.from(x,"base64").toString("utf8")).join("|"),"i"); // sealed names encoded so this file does not print them
  for(const f of ["world-engine.js","app.js","language.js","data/about.js","data/relationships.js","data/world-city.js","trace.css","place-montreal.js","place-little-italy.js","place-parc-extension.js","place-mile-end.js","place-rosemont.js","index.html","style.css","art-music.js","art-words.js","art-visual.js","art-projects.js","street-hutchison.js","street-saint-laurent.js","street-saint-viateur.js","street-beaubien.js","street-sainte-catherine.js","card-places.js","card-people.js","card-moments.js","card-objects.js","card-fragments.js","card-proof.js","card-bodies.js","card-connections.js","card-archives.js","room-apartment.js","room-street-corner.js","card-glass-participation.js","street-ogilvy.js","street-jean-talon-parcex.js","street-durocher.js","street-beaumont.js","street-parc-metro.js","street-acadie.js","street-home.js","street-saint-urbain.js","street-laurier.js","street-mont-royal.js","street-rosemont-edge.js","street-iberville.js","street-rosemont-metro.js","street-jean-talon-metro.js","assets/escie-symbols.svg","aesthetic.css","identity-escie.js"]){
    assert(!sealed.test(fs.readFileSync(f,"utf8")),f+" must not expose the sealed project");
  }
}

console.log("ESCIE world-engine contracts OK");
