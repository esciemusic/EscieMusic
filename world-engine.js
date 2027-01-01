(function(){
"use strict";
window.ESCIE_WORLD_ENGINE_ACTIVE=true;
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
const safeDecode=value=>{try{return decodeURIComponent(String(value??""));}catch(_e){return String(value??"");}};
const coll=(name,fallback=[])=>{const v=window[name];return Array.isArray(v)?v:(v&&Array.isArray(v.records)?v.records:fallback)};
const state={layer:"atlas",q:"",type:"ALL",selected:null,trail:[],visited:[],eyeOpen:false,revealedFor:null,exploreOpen:false,outsideOpen:false,returningFrom:null,returnFlash:null,street:null,roomOrigin:null,depthOpenFor:null,attentionSince:0,attentionNoticed:false,focusOrigin:null,focusDetailRequest:false,focusRestoreRequest:false};
function glyph(name,label){const safe=String(name||"").replace(/[^a-z0-9-]/gi,"");if(!safe)return "";return '<svg class="escie-symbol-glyph world-entry-glyph symbol-'+esc(safe)+'" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#'+esc(safe)+'"></use></svg>';}
const raf=typeof requestAnimationFrame==="function"?requestAnimationFrame:fn=>setTimeout(fn,0);
const caf=typeof cancelAnimationFrame==="function"?cancelAnimationFrame:clearTimeout;
const reduceMotion=()=>typeof window.matchMedia==="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let searchFrame=null;
function scheduleSearchRender(render,filtered){
 caf(searchFrame);
 searchFrame=raf(()=>{
   searchFrame=null;
   if(typeof render!=="function"||typeof filtered!=="function")return;
   render(filtered());
 });
}
function isPublicWorldRecord(r){
 if(!r||typeof r!=="object")return false;
 if(r.public_disclosure===false)return false;
 const visibility=String(r.visibility||"").toLowerCase();
 if(["withheld","private","internal","draft"].includes(visibility))return false;
 const status=String(r.status||"").toLowerCase();
 if(["withheld","private","internal","draft"].includes(status))return false;
 if(r.released===false||r.published===false)return false;
 return true;
}
function records(){
 const identity=window.ESCIE_ABOUT&&typeof window.ESCIE_ABOUT==="object"?[window.ESCIE_ABOUT]:[];
 const sources=[identity,coll("ESCIE_LIVE_RECORDS"),coll("ESCIE_MUSIC"),coll("ESCIE_PEOPLE"),coll("ESCIE_LOCATIONS"),coll("ESCIE_MOMENTS"),coll("ESCIE_OBJECTS"),coll("ESCIE_FRAGMENTS"),coll("ESCIE_BODIES"),coll("ESCIE_PATHS"),coll("ESCIE_PROOF"),coll("ESCIE_NODES"),coll("ESCIE_PROJECTS"),coll("ESCIE_ARCHIVE"),coll("ESCIE_INVESTIGATION"),coll("ESCIE_SYMBOLS")];
 const seen=new Set(),out=[];
 sources.flat().forEach(r=>{if(!isPublicWorldRecord(r))return;const id=r.id||r.recordId||r.slug||r.title;if(id&&!seen.has(id)){seen.add(id);out.push({...r,id})}});
 return out;
}
function type(r){return String(r.type||r.kind||r.category||"WORK").trim().toUpperCase()||"WORK"}
function title(r){return String(r.title||r.name||r.label||"UNTITLED").trim()||"UNTITLED"}
function searchText(r){return [r.id,r.type,r.kind,r.category,r.title,r.name,r.label,r.description,r.summary,r.story,r.date,r.release_date,r.moment_date,r.created_at,Array.isArray(r.tags)?r.tags.join(" "):""] .map(v=>String(v??"")).join(" ").toLowerCase()}
function rels(){
 const local=coll("ESCIE_RELATIONSHIPS").concat(coll("ESCIE_LIVE_RELATIONSHIPS"));
 const contract=window.ESCIE_RELATIONSHIP;
 const seen=new Set();
 return local.concat(coll("ESCIE_RELATIONSHIPS_PUBLIC")).map(r=>r&&({...r,from:r.from||r.source_id||r.sourceId,to:r.to||r.target_id||r.targetId})).filter(r=>{
   if(!r||!r.from||!r.to)return false;
   if(contract&&typeof contract.normalize==="function")r=contract.normalize(r);
   if(contract&&typeof contract.validate==="function"&&!contract.validate(r).valid)return false;
   if(contract&&typeof contract.canDisclose==="function"){
     if(!contract.canDisclose(r))return false;
   }else{
     if(r.public_disclosure!==true)return false;
     if(r.visibility!==undefined&&String(r.visibility).toLowerCase()!=="public")return false;
     if(r.status!==undefined&&["withheld","archived","inactive"].includes(String(r.status).toLowerCase()))return false;
   }
   const key=[String(r.from),String(r.type||"related"),String(r.to)].join("|");
   if(seen.has(key))return false;
   seen.add(key);return true;
 });
}
function related(id){
 const map=new Map(records().map(r=>[String(r.id),r])),out=[];
 rels().forEach(x=>{
   if(String(x.from)===String(id)&&map.has(String(x.to)))out.push({r:x,node:map.get(String(x.to))});
   else if(String(x.to)===String(id)&&map.has(String(x.from)))out.push({r:{...x,type:inverse(x.type)},node:map.get(String(x.from))});
 });
 const selected=map.get(String(id));
 if(selected&&Array.isArray(selected.related_records))selected.related_records.forEach(rid=>{if(map.has(String(rid))&&!out.some(x=>String(x.node.id)===String(rid)))out.push({r:{type:"related"},node:map.get(String(rid))})});
 return out;
}
function inverse(t){const inv={created_by:"created",part_of:"contains",anchored_in:"anchors",located_at:"location_of",recorded_at:"recording_location_of",performed_at:"performance_location_of",inspired_by:"inspires",supports:"supported_by",contradicts:"contradicted_by"};return inv[t]||t||"related"}
function liveContents(){
 const live=window.ESCIE_WORLD_LIVE&&window.ESCIE_WORLD_LIVE.data;
 if(!live||!Array.isArray(live.contents))return [];
 const map=new Map(records().map(r=>[String(r.id),r]));
 return live.contents.map(function(x){
   const id=String(x&&x.record_id||"");
   const target=map.get(id)||{id:id,type:x.type||"OBJECT",title:x.title||id,description:x.description||"Something in this place."};
   return {node:target,presence:x.presence||"PRESENT",weight:x.weight,context:x.context||{}};
 }).filter(x=>x.node&&x.node.id);
}
function liveDiscoveries(node){
 const live=window.ESCIE_WORLD_LIVE&&window.ESCIE_WORLD_LIVE.data;
 if(!live||!Array.isArray(live.discoveries)||!node)return [];
 const map=new Map(records().map(r=>[String(r.id),r]));
 return live.discoveries.map(function(x){
   const id=String(x&&x.record_id||"");
   const target=map.get(id)||{
     id:id,
     type:x.type||"WORK",
     title:x.title||id,
     description:x.description||"A place in the World."
   };
   return {node:target,r:{type:x.relationship||"related",weight:x.weight}};
 }).filter(Boolean);
}
function liveEnvironment(){return window.ESCIE_WORLD_LIVE&&window.ESCIE_WORLD_LIVE.data&&window.ESCIE_WORLD_LIVE.data.environment||null;}
function livePlace(){
 const data=window.ESCIE_WORLD_LIVE&&window.ESCIE_WORLD_LIVE.data;
 return data&&data.place||null;
}
function liveEncounter(){
 const data=window.ESCIE_WORLD_LIVE&&window.ESCIE_WORLD_LIVE.data;
 return data&&data.encounter||null;
}
function liveObjectContext(){
 const data=window.ESCIE_WORLD_LIVE&&window.ESCIE_WORLD_LIVE.data;
 if(!data||!data.object)return null;
 const place=data.place||{};
 const object=data.object||{};
 const context=object.context&&typeof object.context==="object"?object.context:{};
 return {
   presence:object.presence||"PRESENT",
   weight:object.weight,
   notice:String(context.notice||context.context||"").trim(),
   origin:place,
   originRecordId:place.record_id||null
 };
}
function placeIdentity(room){
 const p=livePlace()||{};
 const meta=p.metadata&&typeof p.metadata==="object"?p.metadata:{};
 return {
   role:meta.role||"",
   texture:Array.isArray(meta.texture)?meta.texture:[],
   anchors:Array.isArray(meta.anchors)?meta.anchors:[],
   name:p.name||title(room)
 };
}
function placeAtmosphere(record,layer){
 const env=liveEnvironment()||{};
 const visual=env.visual_state&&typeof env.visual_state==="object"?env.visual_state:{};
 const audio=env.audio_state&&typeof env.audio_state==="object"?env.audio_state:{};
 const r=record&&typeof record==="object"?record:{};
 const rawTags=Array.isArray(r.tags)?r.tags:Array.isArray(r.profile&&r.profile.tags)?r.profile.tags:[];
 const text=[r.title,r.name,r.description].filter(Boolean).join(" ").toLowerCase();
 const tags=rawTags.map(function(x){return String(x).toLowerCase();}).join(" ");
 const source=text+" "+tags;
 let character=String(layer||"place").toUpperCase()==="NEIGHBORHOOD"?"DISTRICT":String(layer||"place").toUpperCase()==="STREET"?"STREET":String(layer||"place").toUpperCase()==="ROOM"?"ROOM":"LIVED";
 if(/apartment|home|room|kitchen|bedroom|hallway|interior/.test(source))character="INTERIOR";
 else if(/alley|street|corner|sidewalk|avenue|boulevard|road|station/.test(source))character="STREET";
 else if(/park|garden|river|mountain|forest|yard|outdoor/.test(source))character="OPEN_AIR";
 else if(/church|school|store|shop|bar|cafe|restaurant|building/.test(source))character="PUBLIC_PLACE";
 return {weather:env.weather||"UNKNOWN",temperature:env.temperature,light:visual.light||env.daylight||"UNKNOWN",surface:visual.surface||"NATURAL",signal:visual.signal||"AMBIENT",sound:audio.primary||"AMBIENT_CITY",season:env.season||"UNKNOWN",character:character,layer:String(layer||"place").toUpperCase()};
}
function worldNow(){
 const env=liveEnvironment()||{};
 const d=new Date();
 let dateLabel="",timeLabel="";
 if(!Number.isNaN(d.getTime())){
  const locale={fr:"fr-CA",es:"es"}[(window.ESCIE_STATE&&window.ESCIE_STATE.language)||"en"]||"en-CA";
  dateLabel=new Intl.DateTimeFormat(locale,{weekday:"long",month:"long",day:"numeric",timeZone:"America/Toronto"}).format(d);
  timeLabel=new Intl.DateTimeFormat(locale,{hour:"numeric",minute:"2-digit",timeZone:"America/Toronto"}).format(d);
 }
 return {date:dateLabel,time:timeLabel,season:String(env.season||"").trim(),weather:String(env.weather||"").trim(),temperature:env.temperature};
}
const CELESTIAL_LAYERS=["UNIVERSE","SUN","MOON","STARS","CELESTIAL_EVENT"];
function lunarPhase(date){
 const synodic=29.530588853;
 const known=Date.UTC(2000,0,6,18,14,0);
 const days=(date.getTime()-known)/86400000;
 const age=((days%synodic)+synodic)%synodic;
 const names=["NEW MOON","WAXING CRESCENT","FIRST QUARTER","WAXING GIBBOUS","FULL MOON","WANING GIBBOUS","LAST QUARTER","WANING CRESCENT"];
 const index=Math.round(age/synodic*8)%8;
 return {age,name:names[index],illumination:(1-Math.cos(age/synodic*2*Math.PI))/2};
}
function celestialContext(){
 const env=liveEnvironment()||{};
 const now=new Date();
 const parts=new Intl.DateTimeFormat("en-US",{hour:"numeric",minute:"numeric",hour12:false,timeZone:"America/Toronto"}).formatToParts(now);
 const hour=Number(parts.find(function(p){return p.type==="hour";})?.value||0);
 const minute=Number(parts.find(function(p){return p.type==="minute";})?.value||0);
 const clock=hour+(minute/60);
 const localMinutes=function(d){
  const ps=new Intl.DateTimeFormat("en-US",{hour:"numeric",minute:"numeric",hour12:false,timeZone:"America/Toronto"}).formatToParts(d);
  return Number(ps.find(function(p){return p.type==="hour";})?.value||0)*60+Number(ps.find(function(p){return p.type==="minute";})?.value||0);
 };
 const nowMinutes=hour*60+minute;
 const sunrise=env.sunrise?new Date(env.sunrise):null;
 const sunset=env.sunset?new Date(env.sunset):null;
 let phase=clock<6?"NIGHT":clock<8?"DAWN":clock>=20?"NIGHT":clock>=18?"DUSK":"DAY";
 if(sunrise&&!isNaN(sunrise)&&sunset&&!isNaN(sunset)){
  const sr=localMinutes(sunrise), ss=localMinutes(sunset);
  if(nowMinutes>=sr-45&&nowMinutes<sr+45)phase="DAWN";
  else if(nowMinutes>=ss-45&&nowMinutes<ss+45)phase="DUSK";
  else if(nowMinutes>=sr+45&&nowMinutes<ss-45)phase="DAY";
  else phase="NIGHT";
 }
 const night=phase==="NIGHT";
 const moon=lunarPhase(now);
 return {
  universe:"EARTH",
  sun:night?"BELOW_HORIZON":"ABOVE_HORIZON",
  skyPhase:phase,
  moon:moon.name,
  moonAge:moon.age,
  moonIllumination:moon.illumination,
  stars:night?"VISIBLE_IF_SKY_ALLOWS":"DAYLIGHT",
  sunrise:sunrise&&!isNaN(sunrise)?sunrise.toISOString():null,
  sunset:sunset&&!isNaN(sunset)?sunset.toISOString():null,
  daylight:env.daylight||env.visual_state?.light||null
 };
}
function celestialMarkup(){
 const c=celestialContext();
 const active=[];
 if(c.sun==="ABOVE_HORIZON")active.push("DAYLIGHT");
 else active.push("NIGHT SKY");
 if(c.stars==="VISIBLE_IF_SKY_ALLOWS")active.push("STARS");
 return '<div class="world-celestial" data-world-moon="'+esc(c.moon)+'" data-world-sun="'+esc(c.sun)+'" aria-label="Celestial context"><span class="world-kicker">UNDER THIS SKY</span><span>'+esc(active.join(" · "))+' · '+esc(c.moon)+'</span></div>';
}
const WORLD_LAYERS=[
 "EXISTENCE","PRESENCE","PLACE","TIME","LIFE","EXPERIENCE","INTERPRETATION","ART","PERSPECTIVE","VISITOR","PARTICIPATION","MEMORY","OUTSIDE_WORLD"
];
const WORLD_LAYER_RULES={
 EXISTENCE:function(){return true;},
 PRESENCE:function(r){return !!r;},
 PLACE:function(r){return /PLACE|LOCATION|ROOM|BUILDING|STREET|NEIGHBORHOOD|HOME/i.test(String(r?.type||r?.kind||""));},
 TIME:function(r){return !!(r?.date||r?.moment_date||r?.event_date||r?.release_date||r?.occurred_at||r?.temporal_state||r?.time_state);},
 LIFE:function(r){return /PERSON|PEOPLE|ANIMAL/i.test(String(r?.type||r?.kind||""));},
 EXPERIENCE:function(r){return !!(r?.description||r?.atmosphere||r?.mood||r?.experience);},
 INTERPRETATION:function(r){return !!(r?.interpretation||r?.theory||r?.reason||r?.notes);},
 ART:function(r){return /ART|MUSIC|POEM|PAINT|DRAW|WRITING|PHOTO|VIDEO|AUDIO/i.test(String(r?.type||r?.kind||""));},
 PERSPECTIVE:function(r){return !!(r?.perspective||r?.point_of_view||r?.voice);},
 VISITOR:function(){return !!state.selected;},
 PARTICIPATION:function(r){return !!(r?.glass_eye||r?.contributor||r?.submission);},
 MEMORY:function(r){return !!(r?.memory||r?.remembered||r?.source==="memory");},
 OUTSIDE_WORLD:function(r){return !!(r?.outside_world||r?.external); }
};
function worldLayerCoverage(r){
 return WORLD_LAYERS.filter(function(layer){return WORLD_LAYER_RULES[layer](r);});
}
function worldLayerFor(r){
 const x=String(r?.type||r?.kind||"").toUpperCase();
 if(/ART|MUSIC|POEM|PAINT|DRAW|WRITING/.test(x))return "ART";
 if(/PERSON|PEOPLE/.test(x))return "LIFE";
 if(/OBJECT/.test(x))return "PRESENCE";
 if(/PLACE|LOCATION|ROOM|BUILDING|STREET|NEIGHBORHOOD/.test(x))return "PLACE";
 return "EXPERIENCE";
}
function worldLayerMarkup(r){
 const layer=worldLayerFor(r); return '<span class="world-layer-mark" data-world-layer="'+esc(layer)+'">'+esc(layer.replace(/_/g," "))+'</span>';
}

function worldReturnState(){
 const key="escie_world_return_state";
 try{return JSON.parse(localStorage.getItem(key)||"{}")||{};}catch(e){return {};}
}
function rememberWorldReturn(){
 const now=Date.now(); const data=worldReturnState();
 data.lastVisit=now; data.visits=Math.max(0,Number(data.visits||0))+1;
 try{localStorage.setItem("escie_world_return_state",JSON.stringify(data));}catch(e){}
 return data;
}
function returnWelcomeMarkup(){
 const data=worldReturnState();
 if(!data.lastVisit)return "";
 const elapsed=Date.now()-Number(data.lastVisit||0);
 if(elapsed<6*60*60*1000)return "";
 return '<div class="world-return-welcome" role="status"><span class="world-kicker">RETURN</span><strong>THE WORLD KEPT GOING.</strong><p>Things may be different from the last time you were here.</p></div>';
}
function worldChangeState(){
 const key="escie_world_last_seen"; try{return JSON.parse(localStorage.getItem(key)||"{}")||{};}catch(e){return {};}
}
function worldChangeSnapshot(){
 const env=state.environment||{}; return {weather:String(env.weather||""),temperature:String(env.temperature??""),season:String(env.season||""),light:String(env.light||""),signal:String(env.signal||"")};
}
function worldContentSnapshot(){
 const nodes=[];
 try{
   const src=Array.isArray(window.ESCIE_WORLD_DATA)?window.ESCIE_WORLD_DATA:(window.ESCIE_WORLD_DATA?.records||[]);
   src.forEach(function(r){
     const id=String(r?.id||"");
     if(id&&isPublicWorldRecord(r))nodes.push(id);
   });
 }catch(e){}
 return nodes.sort().slice(0,200);
}
function worldContentChangeMarkup(){
 const key="escie_world_content_seen"; let previous=[];
 try{previous=JSON.parse(localStorage.getItem(key)||"[]");if(!Array.isArray(previous))previous=[];}catch(e){}
 const current=worldContentSnapshot(); if(!current.length)return "";
 const added=current.filter(id=>!previous.includes(id));
 try{localStorage.setItem(key,JSON.stringify(current));}catch(e){}
 if(!previous.length||!added.length)return "";
 const id=added[0];
 return '<div class="world-return-change world-content-change" role="status"><span class="world-kicker">WHILE YOU WERE GONE</span><strong>SOMETHING NEW IS HERE.</strong><p>The World has a new public presence to discover.</p><button type="button" class="world-return-thread-button" data-return-new="'+esc(String(id))+'">SEE WHAT CHANGED</button></div>';
}
function worldReturnTrailMarkup(){
 const trail=Array.isArray(state.trail)?state.trail:[]; if(!trail.length)return "";
 const last=trail[trail.length-1]; const label=String(last?.title||last?.name||last?.id||"").trim(); if(!label)return "";
 return '<div class="world-return-thread"><span class="world-kicker">YOUR LAST THREAD</span><strong>'+esc(label)+'</strong><p>You can continue from where you left off, or wander somewhere else.</p><button type="button" class="world-return-thread-button" data-return-thread="'+esc(String(last.id||""))+'">RETURN TO IT</button></div>';
}
function worldWanderMarkup(){
 const trail=Array.isArray(state.trail)?state.trail:[]; if(!trail.length)return "";
 return '<div class="world-wander-prompt"><span class="world-kicker">OR WANDER</span><p>You do not have to follow the thread you left behind.</p><button type="button" class="world-return-thread-button" data-wander-world>WANDER THE WORLD</button></div>';
}
function worldSerendipityMarkup(){
 const pool=Array.isArray(state.trail)?state.trail.slice():[]; const current=String(state.selected||"");
 const candidates=pool.filter(function(x){return x&&String(x.id||"")!==current;}); if(!candidates.length)return "";
 const pick=candidates[Math.floor(Math.random()*candidates.length)]; const id=String(pick.id||""); const label=String(pick.title||pick.name||id).trim(); if(!id||!label)return "";
 return '<div class="world-serendipity"><span class="world-kicker">ANOTHER THREAD</span><strong>'+esc(label)+'</strong><p>Not everything needs a reason. You can follow this one simply because it is here.</p><button type="button" class="world-return-thread-button" data-serendipity-node="'+esc(id)+'">FOLLOW IT</button></div>';
}
function rememberWorldSnapshot(){
 try{localStorage.setItem("escie_world_last_seen",JSON.stringify({at:Date.now(),snapshot:worldChangeSnapshot()}));}catch(e){}
}
function worldChangedSinceLastVisit(){
 const previous=worldChangeState(), current=worldChangeSnapshot(); if(!previous.at)return null;
 const changes=[]; Object.keys(current).forEach(k=>{if(String(previous.snapshot?.[k]??"")!==String(current[k]??"")&&current[k])changes.push(k);});
 return changes.length?changes:null;
}
function returnChangeMarkup(){
 const changes=worldChangedSinceLastVisit(); if(!changes)return "";
 const labels={weather:"weather",temperature:"temperature",season:"season",light:"light",signal:"signal"};
 const readable=changes.map(k=>labels[k]||k).slice(0,3).join(", ");
 return '<div class="world-return-change" role="status"><span class="world-kicker">WHILE YOU WERE GONE</span><strong>THE WORLD MOVED.</strong><p>'+esc(readable.charAt(0).toUpperCase()+readable.slice(1))+' changed since your last visit.</p></div>';
}
function worldNowMarkup(){
 const now=worldNow();
 const line=[now.date,now.time].filter(Boolean).join(" · ");
 const conditions=[now.weather,now.temperature==null?"":String(now.temperature)+"°"].filter(Boolean).join(" · ");
 if(!line&&!conditions)return "";
 return '<section class="world-now" aria-label="World now"><div><span class="world-kicker">NOW</span><strong>'+esc(line||"THE PRESENT")+'</strong></div><div class="world-now-conditions"><span>'+esc(conditions||"")+'</span><span>'+esc(now.season||"")+'</span></div></section>';
}
function refreshWorldClock(container){
 const root=container&&container.querySelector(".world-now");
 if(!root)return;
 const now=worldNow();
 const line=[now.date,now.time].filter(Boolean).join(" · ");
 const conditions=[now.weather,now.temperature==null?"":String(now.temperature)+"°"].filter(Boolean).join(" · ");
 const strong=root.querySelector("strong");
 const spans=root.querySelectorAll(".world-now-conditions span");
 if(strong)strong.textContent=line||"THE PRESENT";
 if(spans[0])spans[0].textContent=conditions;
 if(spans[1])spans[1].textContent=now.season||"";
}
function scheduleWorldRefresh(container){
 if(!container)return;
 if(container._escieWorldRefreshTimer)clearTimeout(container._escieWorldRefreshTimer);
 const tick=function(){
  if(!document.hidden){refreshWorldClock(container);}
  scheduleWorldRefresh(container);
 };
 const delay=30000;
 container._escieWorldRefreshTimer=setTimeout(tick,delay);
}
function filtered(){
 const q=state.q.toLowerCase().trim();
 return records().filter(r=>(state.type==="ALL"||type(r)===state.type)&&(!q||searchText(r).includes(q)));
}
function card(r){
 const links=related(r.id);
 const kind=type(r);
 const symbol={PEOPLE:"people",PERSON:"people",PLACE:"place",LOCATION:"place",MOMENT:"moment",OBJECT:"object",FRAGMENT:"fragment",BODY:"body",BODIES:"body",PROOF:"proof",ART:"art",MUSIC:"music",WORDS:"words",VISUAL:"visual",PROJECT:"project",ARCHIVE:"archives",ARCHIVES:"archives"}[kind]||"world";
 const depth=links.length?"DEEPER THREAD":"SURFACE";
 const why=links.length?"Connected.":"";
 const description=String(r.description||r.summary||r.story||"A doorway into the World.").slice(0,220);
 return '<button type="button" class="world-card world-node-card world-card-'+esc(kind.toLowerCase())+'" data-node="'+esc(r.id)+'" data-depth="'+(links.length?"deep":"surface")+'" data-world-kind="'+esc(kind)+'">'+
   '<div class="world-card-signal" aria-hidden="true">'+glyph(symbol,kind)+'</div>'+
   '<div class="world-card-main"><span class="world-kicker">'+esc(kind)+' // '+depth+'</span><h3 data-no-translate class="record-identity">'+esc(title(r))+'</h3><p>'+esc(description)+'</p>'+(why?'<small class="world-card-thread">'+esc(why)+'</small>':'')+'</div>'+
   '<span class="world-arrow" aria-hidden="true">OPEN</span></button>';
}
function persistTrace(){try{localStorage.setItem("escie_world_trail",JSON.stringify(state.trail));localStorage.setItem("escie_world_visited",JSON.stringify(state.visited));}catch(e){}}
function remember(id){if(id==null)return;const value=String(id).trim();if(!value)return;if(!state.visited.includes(value))state.visited.push(value);if(state.trail[state.trail.length-1]!==value)state.trail.push(value);state.trail=state.trail.slice(-12);state.visited=state.visited.slice(-100);persistTrace()}
function backtrackTrace(){if(state.trail.length<2)return false;state.trail.pop();persistTrace();const previous=String(state.trail[state.trail.length-1]||"").trim();if(!previous)return false;state.selected=null;state.street=null;state.placeStreet=null;state.roomOrigin=null;openWorldNode(previous,{preserveTrail:true});return true;}
function rememberReturn(target,from){const t=String(target||"").trim(),f=String(from||"").trim();if(!t)return;state.returningFrom=f||null;state.returnFlash={from:f,to:t,at:Date.now()};}
 
function returnToPlace(id,from){
 const target=String(id||"").trim();if(!target)return;
 rememberReturn(target,from);
 if(state.focusDetailRequest){
  state.focusDetailRequest=false;
  state.focusRestoreRequest=true;
  state.focusOrigin={nodeId:String(from||"")};
 }
 openWorldNode(target,{preserveTrail:true,preserveReturn:true});
 window.clearTimeout(window.__ESCIE_WORLD_RETURN_TIMER);
 window.__ESCIE_WORLD_RETURN_TIMER=window.setTimeout(function(){state.returningFrom=null;state.returnFlash=null;if(typeof window.__ESCIE_WORLD_DRAW==="function")window.__ESCIE_WORLD_DRAW();},4200);
}
function pathContext(){const rs=records(),out=[];for(let i=1;i<state.trail.length;i++){const from=rs.find(r=>String(r.id)===String(state.trail[i-1])),to=rs.find(r=>String(r.id)===String(state.trail[i]));if(!from||!to)continue;const link=related(from.id).find(x=>String(x.node.id)===String(to.id));out.push({from,to,relationship:link&&link.r&&link.r.type?String(link.r.type).replace(/_/g," "):"WANDERED"});}return out;}
function investigationSummary(){const p=pathContext();const unknowns=state.visited.map(id=>records().find(r=>String(r.id)===String(id))).filter(Boolean).filter(r=>String(r.certainty||"").toUpperCase()==="UNKNOWN").length;return {steps:p.length,unknowns};}
function loadTrail(){try{const a=JSON.parse(localStorage.getItem("escie_world_trail")||"[]");const b=JSON.parse(localStorage.getItem("escie_world_visited")||"[]");if(Array.isArray(a))state.trail=a.filter(v=>typeof v==="string"&&v.trim()).slice(-12);if(Array.isArray(b))state.visited=b.filter(v=>typeof v==="string"&&v.trim()).slice(-100)}catch(e){state.trail=[];state.visited=[]}}
function focusElement(el){
 if(!el||!el.isConnected||typeof el.focus!=="function")return false;
 try{el.focus({preventScroll:true});}catch(_e){try{el.focus();}catch(_e2){return false;}}
 return document.activeElement===el;
}
function focusDetail(){
 if(!state.focusDetailRequest)return false;
 const root=$("world-container");
 const el=root?root.querySelector(".world-detail"):null;
 if(!el)return false;
 el.setAttribute("tabindex","-1");
 const focused=focusElement(el);
 if(focused)state.focusDetailRequest=false;
 return focused;
}
function focusNodeControl(id){
 const target=String(id||"");
 if(!target)return false;
 const root=$("world-container");
 const nodes=root?root.querySelectorAll("[data-node]"):[];
 for(let i=0;i<nodes.length;i++){
  if(String(nodes[i].getAttribute("data-node")||"")===target)return focusElement(nodes[i]);
 }
 return false;
}
function restoreWorldFocus(){
 if(!state.focusRestoreRequest||!state.focusOrigin)return false;
 const focused=focusNodeControl(state.focusOrigin.nodeId);
 if(focused){state.focusRestoreRequest=false;state.focusOrigin=null;}
 return focused;
}

function safeMediaURL(value){
 const raw=String(value==null?"":value).trim();
 if(!raw)return "";
 try{
   const parsed=new URL(raw,window.location.href);
   if(["http:","https:"].includes(parsed.protocol))return parsed.href;
   if(parsed.origin===window.location.origin&&(parsed.protocol==="http:"||parsed.protocol==="https:"))return parsed.href;
 }catch(e){}
 return "";
}
function mediaPreview(r){
 const media=(r&&r.media&&typeof r.media==="object")?r.media:{};
 const url=safeMediaURL(media.url||r.media_url||r.image_url||r.thumbnail||"");
 const kind=String(media.type||r.media_type||"").toLowerCase();
 if(!url){
   const quote=r.quote||r.excerpt||r.fragment||r.text;
   if(quote)return '<div class="world-encounter-artifact world-encounter-writing"><span class="world-kicker">TRACE // WORDS</span><blockquote>'+esc(String(quote).slice(0,420))+'</blockquote></div>';
   return '<div class="world-encounter-artifact"><span class="world-kicker">TRACE // '+esc(type(r))+'</span><div class="world-artifact-mark" aria-hidden="true"></div><p>A piece of the World, waiting to be seen in full.</p></div>';
 }
 if(kind.includes("audio"))return '<div class="world-encounter-media world-encounter-audio"><span class="world-kicker">SOUND</span><audio controls preload="metadata" src="'+esc(url)+'"></audio></div>';
 if(kind.includes("video")||new RegExp("\\.(mp4|webm|mov)(?:$|\\?)","i").test(url))return '<div class="world-encounter-media"><span class="world-kicker">MOVING IMAGE</span><video controls preload="metadata" playsinline src="'+esc(url)+'"></video></div>';
 return '<div class="world-encounter-media"><span class="world-kicker">IMAGE</span><img loading="lazy" src="'+esc(url)+'" alt="'+esc(title(r))+'" /></div>';
}
function encounterMeta(r){
 const tags=Array.isArray(r.tags)?r.tags.slice(0,6):[];
 return tags.length?'<div class="world-encounter-meta">'+tags.map(function(x){return '<span>'+esc(String(x).replace(/-/g," "))+'</span>';}).join('')+'</div>':'';
}
function liveWorldNode(id){
 const live=window.ESCIE_WORLD_LIVE&&window.ESCIE_WORLD_LIVE.data;
 if(!live)return null;
 const target=String(id||"");
 const candidates=(Array.isArray(live.discoveries)?live.discoveries:[]).map(x=>String(x.record_id||""));
 if(!candidates.includes(target))return null;
 const base=records().find(r=>String(r.id)===target);
 return base||null;
}
function writeWorldHash(hash,mode){
 const method=mode==="push"?"pushState":"replaceState";
 try{history[method](null,"",hash);}catch(_e){location.hash=hash;}
}
function clearWorldTransition(options){
 options=options||{};
 window.clearTimeout(window.__ESCIE_WORLD_RETURN_TIMER);
 state.attentionSince=0;
 state.attentionNoticed=false;
 if(!options.preserveReturn){state.returningFrom=null;state.returnFlash=null;}
}
function recordGlassEyeEvent(type,target){
 const memory=window.ESCIE_GLASS_EYE_MEMORY;
 if(memory&&typeof memory.record==="function")memory.record({type:type,target_id:String(target||""),timestamp:new Date().toISOString(),data:{source:"world-navigation"}});
}
function openWorldNode(id,options){
 const target=String(id||"").trim();
 if(!target)return;
 options=options||{};
 clearWorldTransition({preserveReturn:!!options.preserveReturn});
 const local=records().find(r=>String(r.id)===target);
 const live=liveWorldNode(target);
 const node=local||live||{id:target,type:"PLACE",title:target.replace(/^world-/,"").replace(/-/g," "),description:"A place in the World."};
 state.selected=target;
 state.depthOpenFor=null;
 state.eyeOpen=false;state.revealedFor=null;
 state.attentionSince=Date.now();state.attentionNoticed=false;
 if(!options.preserveTrail)remember(target);
 recordGlassEyeEvent("ENTERED",target);
 try{
   state.street=null;
   if(!options.preserveSpatial)state.placeStreet=null;
   const api=window.ESCIE_WORLD_LIVE;
   if(api&&typeof api.navigate==="function")api.navigate(target);
 }catch(_e){}
 const originHash=state.roomOrigin&&state.roomOrigin.placeId?"&world-origin="+encodeURIComponent(String(state.roomOrigin.placeId))+(state.roomOrigin.street&&state.roomOrigin.street.id?"&world-origin-street="+encodeURIComponent(String(state.roomOrigin.street.id)):""):"";
 writeWorldHash("#world-node="+encodeURIComponent(target)+originHash,"push");
 if(typeof window.__ESCIE_WORLD_DRAW==="function")window.__ESCIE_WORLD_DRAW();
 focusDetail();
}
function prettyName(r){
 const raw=String(title(r)||"").trim();
 if(raw==="ESCIE")return raw;
 return raw.toLowerCase().replace(/(^|[\s\-])(\S)/g,function(m,sep,ch){return sep+ch.toUpperCase();});
}
function connectionSentence(from,x){
 const here=prettyName(from),there=prettyName(x.node);
 const type=String(x.r&&x.r.type||"related").trim();
 if(type==="part_of")return '<span data-no-translate>'+esc(here)+'</span> is part of it';
 if(type==="contains")return 'a neighbourhood in <span data-no-translate>'+esc(here)+'</span>';
 if(type==="anchored_in")return '<span data-no-translate>'+esc(here)+'</span> is anchored here';
 if(type==="anchors")return 'anchored in <span data-no-translate>'+esc(here)+'</span>';
 if(type==="located_at")return '<span data-no-translate>'+esc(here)+'</span> is in this place';
 if(type==="location_of")return 'inside <span data-no-translate>'+esc(here)+'</span>';
 return 'connected to <span data-no-translate>'+esc(here)+'</span>';
}
function relationshipContext(r){return String(r&&((r.context||r.reason||r.description)||"")).trim();}
function connectionMarkup(x,from){
 return '<button type="button" data-node="'+esc(x.node.id)+'"><strong data-no-translate>'+esc(prettyName(x.node))+'</strong><small>'+connectionSentence(from||x.node,x)+'</small><span aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-right"></use></svg></span></button>';
}
const PLACE_IMAGES={
 "montreal":{file:"place-montreal.js",alt:"Montréal skyline from Mount Royal at night"},
 "world-montreal":{file:"place-montreal.js",key:"montreal",alt:"Montréal skyline from Mount Royal at night"},
 "little-italy":{file:"place-little-italy.js",alt:"Little Italy arch and church at night, memorial portrait faded in the sky"},
 "parc-extension":{file:"place-parc-extension.js",alt:"Parc métro platform at night"},
 "mile-end":{file:"place-mile-end.js",alt:"Mile End bagel shop corner at night"},
 "rosemont":{file:"place-rosemont.js",alt:"197 Rosemont bus under the overpass at night"}
};
const STREET_IMAGES={
 "PARC-EXTENSION:HUTCHISON":{key:"street-hutchison",file:"street-hutchison.js",alt:"Hutchison Street walk-ups and spiral staircases at night"},
 "LITTLE ITALY:SAINT_LAURENT":{key:"street-saint-laurent",file:"street-saint-laurent.js",alt:"Saint-Laurent Boulevard arch and church in Little Italy at night"},
 "MILE END:SAINT_VIATEUR":{key:"street-saint-viateur",file:"street-saint-viateur.js",alt:"Saint-Viateur Street snow sidewalk and storefronts at night"},
 "ROSEMONT:BEAUBIEN":{key:"street-beaubien",file:"street-beaubien.js",alt:"Beaubien métro entrance pavilion at night"},
 "DOWNTOWN:SAINTE_CATHERINE":{key:"street-sainte-catherine",file:"street-sainte-catherine.js",alt:"Sainte-Catherine Street downtown Montréal at night"},
 "PARC-EXTENSION:OGILVY":{key:"street-ogilvy",file:"street-ogilvy.js",alt:"Ogilvy Avenue and Parc métro entrance in Parc-Extension at night"},
 "PARC-EXTENSION:JEAN_TALON":{key:"street-jean-talon-parcex",file:"street-jean-talon-parcex.js",alt:"Jean-Talon Street storefront strip in Parc-Extension at night"},
 "PARC-EXTENSION:DUROCHER":{key:"street-durocher",file:"street-durocher.js",alt:"Durocher Street brick duplex in Parc-Extension at night"},
 "PARC-EXTENSION:BEAUMONT":{key:"street-beaumont",file:"street-beaumont.js",alt:"Beaumont Avenue corner building in Parc-Extension at night"},
 "PARC-EXTENSION:PARC":{key:"street-parc-metro",file:"street-parc-metro.js",alt:"Parc métro escalators under the glass pyramid at night"},
 "PARC-EXTENSION:ACADIE":{key:"street-acadie",file:"street-acadie.js",alt:"Acadie métro entrance pavilion in Parc-Extension at night"},
 "PARC-EXTENSION:HOME":{key:"street-home",file:"street-home.js",alt:"Chess rook walk-up with bandana awnings and spiral staircase under a skull moon at night"},
 "MILE END:SAINT_URBAIN":{key:"street-saint-urbain",file:"street-saint-urbain.js",alt:"Saint-Urbain Street brick corner in Mile End at night"},
 "MILE END:LAURIER":{key:"street-laurier",file:"street-laurier.js",alt:"Laurier métro canopy in Mile End at night"},
 "MILE END:MONT_ROYAL":{key:"street-mont-royal",file:"street-mont-royal.js",alt:"Kondiaronk Lookout on Mount Royal over Montréal at night"},
 "MILE END:ROSEMONT":{key:"street-rosemont-edge",file:"street-rosemont-edge.js",alt:"Rosemont Edge viaduct at the Mile End boundary at night"},
 "ROSEMONT:IBERVILLE":{key:"street-iberville",file:"street-iberville.js",alt:"Iberville Street at the Jean-Talon corner in Rosemont at night"},
 "ROSEMONT:ROSEMONT":{key:"street-rosemont-metro",file:"street-rosemont-metro.js",alt:"Rosemont métro plaza and boulevard at night"},
 "ROSEMONT:JEAN_TALON":{key:"street-jean-talon-metro",file:"street-jean-talon-metro.js",alt:"Saint-Hubert plaza canopy and storefronts at Jean-Talon at night"}
};
const CARD_IMAGES={
 "places":{key:"card-places",file:"card-places.js",alt:"Hooded silhouette smoking on a skyscraper rooftop over Montréal at night",smoke:true},
 "people":{key:"card-people",file:"card-people.js",alt:"Empty alley chess table with two chairs at night"},
 "moments":{key:"card-moments",file:"card-moments.js",alt:"Snow falling through gold street light over an empty bench at night"},
 "objects":{key:"card-objects",file:"card-objects.js",alt:"Keys, blank cassette, chess pawn and bottle on a dark table at night"},
 "fragments":{key:"card-fragments",file:"card-fragments.js",alt:"Mirror shards reflecting the Montréal skyline at night"},
 "proof":{key:"card-proof",file:"card-proof.js",alt:"Sealed envelope and face-down photograph under a gold lamp at night"},
 "bodies":{key:"card-bodies",file:"card-bodies.js",alt:"Empty winter coats and boots by an apartment door at night"},
 "connections":{key:"card-connections",file:"card-connections.js",alt:"Burning Montréal rooftops under a blood moon and gold constellation lines at night"},
 "archives":{key:"card-archives",file:"card-archives.js",alt:"Montréal archive vault with tapes, boxes and a gold keystone medallion at night"}
};
const IDENTITY_IMAGES={
 "escie":{key:"identity-escie",file:"identity-escie.js",alt:"Hooded silhouette on a fanged skull throne before the Montréal skyline at night"}
};
const ROOM_IMAGES={
 "world-apartment":{key:"room-apartment",file:"room-apartment.js",alt:"Montréal apartment room at night, spiral staircase and skyline through the window"},
 "world-street-corner":{key:"room-street-corner",file:"room-street-corner.js",alt:"Montréal street corner at night, lit stone building under a blood moon"}
};
const placeImageLoads={};
function lazyImageFigure(spec,attr,extraClass){
 const smoke=spec.smoke?'<canvas class="world-places-smoke" aria-hidden="true"></canvas>':"";
 return '<figure class="world-place-image '+extraClass+(spec.smoke?" world-places-header":"")+'" '+attr+'="'+esc(spec.key)+'" data-lazy-image-file="'+esc(spec.file)+'"><img alt="'+esc(spec.alt)+'" width="1280" height="853" loading="lazy" decoding="async">'+smoke+'</figure>';
}
/* Places header smoke: canvas curl + ember breathe + city haze over the
   approved rooftop still. Pauses offscreen / hidden tab, one still frame
   under prefers-reduced-motion, stops when the figure leaves the DOM. */
function initPlacesSmoke(fig){
 const cv=fig&&fig.querySelector?fig.querySelector(".world-places-smoke"):null;
 if(!cv||cv.dataset.smokeInit)return;
 cv.dataset.smokeInit="1";
 const ctx=cv.getContext("2d");
 if(!ctx)return;
 const EMBER={x:0.299,y:0.400};
 let W=0,H=0,dpr=1,running=false,frameId=0,start=0,elapsed=0,visible=true;
 function resize(){
  dpr=Math.min(window.devicePixelRatio||1,2);
  W=fig.clientWidth;H=fig.clientHeight;
  cv.width=Math.max(1,Math.round(W*dpr));cv.height=Math.max(1,Math.round(H*dpr));
  ctx.setTransform(dpr,0,0,dpr,0,0);
 }
 function puff(x,y,r,c0,c1){
  const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(r,0.1));
  g.addColorStop(0,c0);g.addColorStop(0.55,c1);g.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,Math.max(r,0.1),0,Math.PI*2);ctx.fill();
 }
 function draw(t){
  if(!W||!H)return;
  ctx.clearRect(0,0,W,H);
  /* object-fit:cover crop math so the ember stays on the cigarette. */
  const scale=Math.max(W/1280,H/853),dw=1280*scale,dh=853*scale;
  const ox=(W-dw)/2,oy=(H-dh)/2,ex=ox+EMBER.x*dw,ey=oy+EMBER.y*dh;
  const banks=[
   {y:0.40,r:0.34,per:63,ph:0.0,amp:0.07,al:0.16},
   {y:0.55,r:0.42,per:81,ph:2.1,amp:0.085,al:0.145},
   {y:0.68,r:0.38,per:47,ph:4.4,amp:0.06,al:0.13},
   {y:0.34,r:0.26,per:71,ph:1.2,amp:0.055,al:0.11}
  ];
  for(const b of banks){
   const bx=ox+(0.5+b.amp*Math.sin((t/b.per)*Math.PI*2+b.ph))*dw;
   const by=oy+b.y*dh+0.008*dh*Math.sin((t/(b.per*0.7))*Math.PI*2+b.ph*2);
   puff(bx,by,b.r*dw,"rgba(122,72,220,"+b.al+")","rgba(80,40,170,"+(b.al*0.45)+")");
   puff(bx-0.34*dw,by+0.03*dh,b.r*0.7*dw,"rgba(100,58,200,"+(b.al*0.8)+")","rgba(64,32,150,"+(b.al*0.36)+")");
   puff(bx+0.36*dw,by-0.02*dh,b.r*0.75*dw,"rgba(110,64,210,"+(b.al*0.85)+")","rgba(70,36,160,"+(b.al*0.38)+")");
  }
  const N=46,LIFE=9;
  for(let i=0;i<N;i++){
   const age=((t/LIFE)+(i/N))%1;
   const sway=Math.sin(age*7.5-t*0.55+i*0.35)*(0.004+age*0.030)*dw;
   const x=ex+sway+age*age*0.045*dw;
   const y=ey-age*0.235*dh;
   const r=(0.0035+age*0.026)*dw;
   const a=0.34*Math.sin(Math.PI*Math.min(age*1.15,1))*(1-age*0.55);
   puff(x,y,r,"rgba(205,200,235,"+a.toFixed(3)+")","rgba(150,140,205,"+(a*0.4).toFixed(3)+")");
  }
  const glow=0.55+0.45*Math.sin((t/4.6)*Math.PI*2-1.2);
  puff(ex,ey,0.016*dw,"rgba(255,150,60,"+(0.5*glow).toFixed(3)+")","rgba(220,80,30,"+(0.22*glow).toFixed(3)+")");
  puff(ex,ey,0.0045*dw,"rgba(255,205,140,"+(0.85*glow).toFixed(3)+")","rgba(255,140,60,"+(0.4*glow).toFixed(3)+")");
 }
 function frame(now){
  if(!running)return;
  if(!cv.isConnected){running=false;return;}
  draw((now-start)/1000);
  frameId=raf(frame);
 }
 function play(){
  if(reduceMotion()||running||!visible||document.hidden||!cv.isConnected)return;
  running=true;start=performance.now()-elapsed*1000;
  frameId=raf(frame);
 }
 function pause(){
  if(!running)return;
  elapsed=(performance.now()-start)/1000;
  running=false;caf(frameId);
 }
 resize();
 if(reduceMotion()){draw(3.2);}
 else{
  draw(0);play();
  if("IntersectionObserver" in window){
   new IntersectionObserver(function(es){
    visible=es[0].isIntersecting;
    if(visible)play();else pause();
   },{threshold:0.05}).observe(fig);
  }
  document.addEventListener("visibilitychange",function(){
   if(!cv.isConnected)return;
   if(document.hidden)pause();else play();
  });
 }
 window.addEventListener("resize",function(){
  if(!cv.isConnected)return;
  resize();
  if(reduceMotion())draw(3.2);
 });
}
function placeImageMarkup(r){
 const id=String(r&&r.id||"");
 const spec=PLACE_IMAGES[id];
 if(!spec)return "";
 return lazyImageFigure({key:spec.key||id,file:spec.file,alt:spec.alt},"data-place-image","");
}
function streetImageMarkup(district,street){
 const spec=STREET_IMAGES[String(district||"").toUpperCase()+":"+String(street&&street.id||"")];
 if(!spec)return "";
 return lazyImageFigure(spec,"data-street-image","world-street-image");
}
function cardImageMarkup(layer){
 const spec=CARD_IMAGES[String(layer||"")];
 if(!spec)return "";
 return lazyImageFigure(spec,"data-card-image","world-card-image");
}
function identityImageMarkup(r){
 const spec=IDENTITY_IMAGES[String(r&&r.id||"")];
 if(!spec)return "";
 return lazyImageFigure(spec,"data-identity-image","world-identity-image");
}
function roomImageMarkup(r){
 const spec=ROOM_IMAGES[String(r&&r.id||"")];
 if(!spec)return "";
 return lazyImageFigure(spec,"data-room-image","world-room-image");
}
function hydratePlaceImages(container){
 if(!container||!container.querySelectorAll)return;
 const registries=[["data-place-image","ESCIE_PLACE_IMAGES"],["data-street-image","ESCIE_STREET_IMAGES"],["data-card-image","ESCIE_CARD_IMAGES"],["data-identity-image","ESCIE_IDENTITY_IMAGES"],["data-room-image","ESCIE_ROOM_IMAGES"]];
 registries.forEach(function(pair){
  container.querySelectorAll("["+pair[0]+"]").forEach(function(fig){
   const key=fig.getAttribute(pair[0]);
   const file=fig.getAttribute("data-lazy-image-file")||fig.getAttribute("data-place-image-file");
   const img=fig.querySelector("img");
   if(!key||!file||!img)return;
   const apply=function(){
    const src=window[pair[1]]&&window[pair[1]][key];
    if(src&&img.getAttribute("src")!==src){img.src=src;fig.classList.add("is-loaded");initPlacesSmoke(fig);}
   };
   if(window[pair[1]]&&window[pair[1]][key]){apply();return;}
   if(!placeImageLoads[key]){
    placeImageLoads[key]=new Promise(function(resolve){
     const script=document.createElement("script");
     script.src=file;script.async=true;
     script.onload=function(){resolve(true);};
     script.onerror=function(){fig.classList.add("is-missing");resolve(false);};
     document.head.appendChild(script);
    });
   }
   placeImageLoads[key].then(apply);
  });
 });
}
function lensMarkup(r){
 const links=related(r.id);
 if(!links.length)return "";
 const open=!!state.eyeOpen&&String(state.revealedFor||"")===String(r.id);
 const connections=links.map(function(x){return connectionMarkup(x,r);}).join("");
 const many=links.length>1;
 const body=many?
  '<div class="world-connections world-connections-carousel" data-carousel-track tabindex="0" aria-label="Connected places, swipe sideways">'+connections+'</div>'+
  '<div class="world-carousel-controls"><button type="button" data-carousel-dir="-1" aria-label="Previous place"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-left"></use></svg></button><span class="world-carousel-dots" aria-hidden="true">'+links.map(function(_,i){return '<i'+(i===0?' class="is-active"':"")+'></i>';}).join("")+'</span><button type="button" data-carousel-dir="1" aria-label="Next place"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-right"></use></svg></button></div>'
  :'<div class="world-connections">'+connections+'</div>';
 return '<section class="world-lens" aria-label="Connected places">'+
  '<button type="button" class="world-lens-toggle" data-lens-toggle="'+esc(r.id)+'" aria-expanded="'+(open?"true":"false")+'" aria-controls="world-lens-region"><strong>'+(open?"Hide these":"See what\'s connected")+'</strong><span aria-hidden="true">'+(open?"−":'<svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-right"></use></svg>')+'</span></button>'+
  '<div id="world-lens-region" class="world-lens-region"'+(open?"":" hidden")+'>'+body+
  '</div></section>';
}
function pathStripMarkup(){
 const map=new Map(records().map(function(r){return [String(r.id),r];}));
 const steps=state.trail.map(function(id){return map.get(String(id));}).filter(Boolean);
 if(steps.length<2)return "";
 const previous=steps[steps.length-2];
 return '<nav class="world-came-from" aria-label="Go back"><span>You came from <span data-no-translate>'+esc(prettyName(previous))+'</span></span>'+
  '<button type="button" class="world-go-back" data-trace-back><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-back"></use></svg> Go back</button></nav>';
}
function discoveryRail(node){
 const live=liveDiscoveries(node);
 const neighbors=(live.length?live:related(node.id)).slice(0,4);
 if(!neighbors.length)return "";
 return '<div class="world-discovery-rail"><div class="world-discovery-links">'+neighbors.map(function(x){return connectionMarkup(x,node);}).join('')+'</div></div>';
}
function roomContents(room){
 const live=liveContents();
 if(live.length)return live.map(function(x){return x.node;});
 const all=records().filter(function(r){return r&&String(r.id)!==String(room.id);});
 const linked=related(room.id).map(function(x){return x.node;});
 const tagged=all.filter(function(r){const tags=Array.isArray(r.tags)?r.tags.map(String):[];return tags.includes(String(room.id))||tags.includes(String(room.slug||room.id));});
 const seen=new Set(),out=[]; linked.concat(tagged).forEach(function(r){if(r&&!seen.has(String(r.id))){seen.add(String(r.id));out.push(r);}}); return out;
}
function roomDetail(room){
 const contents=roomContents(room);
 const live=placeIdentity(room);
 const atmosphere=placeAtmosphere(room,"room");
 const profile=room&&room.profile&&typeof room.profile==="object"?room.profile:{};
 const texture=Array.isArray(profile.texture)?profile.texture:[];
 const anchors=Array.isArray(profile.anchors)?profile.anchors:[];
 const returnedId=state.returningFrom;
 const returnedObject=returnedId?contents.find(function(x){return String(x.id)===String(returnedId)}):null;
 const items=contents.map(function(r){
   const kind=type(r),label=kind==="MUSIC"?"MUSIC":kind==="ART"?"ART":kind==="PERSON"?"PERSON":kind==="MOMENT"?"MOMENT":kind;
   const returned=returnedId&&String(r.id)===String(returnedId);
   return '<button type="button" class="world-room-item'+(returned?' world-room-item-returned':'')+'" data-node="'+esc(r.id)+'">'+(returned?'<span class="world-room-return-mark" aria-hidden="true">RETURNED</span>':'')+'<span class="world-room-item-kind">'+esc(label)+'</span><strong>'+esc(title(r))+'</strong><small>'+esc(r.description||r.summary||"A piece of life in this room.")+'</small></button>';
 }).join('');
 const presence=contents.slice(0,6).map(function(r,i){
   const kind=String(type(r)||"OBJECT").toUpperCase();
   const label=kind==="OBJECT"?"OBJECT":kind;
   const returned=String(r.id)===String(returnedId);
   return '<span class="world-room-presence-item'+(returned?' world-room-presence-returned':'')+'" data-presence-index="'+i+'">'+(returned?'<span class="world-room-presence-return-mark">RETURNED</span>':'')+'<i aria-hidden="true"></i><b>'+esc(label)+'</b><span>'+esc(title(r))+'</span></span>';
 }).join('');
 const placeLabel=roomNeighborhood[String(room.id)]||"PLACE";
 const temporal=temporalMarkup(room);
const returnNotice=state.returnFlash&&state.returningFrom?'<div class="world-room-return-notice" role="status"><span class="world-kicker">RETURN</span><strong>BACK IN '+esc(live.name||title(room))+'</strong><p>You came back from '+esc(returnedObject?title(returnedObject):"the object")+'.</p></div>':'';
 const textureLine=texture.length?texture.map(function(x){return '<span>'+esc(String(x).replace(/-/g," "))+'</span>';}).join(''):'';
 const anchorLine=anchors.length?anchors.map(function(x){return '<span>'+esc(x)+'</span>';}).join(''):'';
 return `<div class="world-room-scene">${returnNotice}
   <div class="world-room-threshold">${roomImageMarkup(room)}<button type="button" class="world-home-return" data-node="world-montreal"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-back"></use></svg> ${esc(state.roomOrigin&&state.roomOrigin.place?title(state.roomOrigin.place):"MONTRÉAL")}</button><span class="world-kicker">MONTRÉAL / ${esc(roomNeighborhood[String(room.id)]||"PLACE")}</span><span class="world-kicker">${temporal}</span><span class="world-kicker">A ROOM IN THE HOME</span><h3 data-no-translate class="record-identity">${esc(title(room))}</h3><p>${esc(room.description||"A room in the Montréal home.")}</p></div>
   <div class="world-room-place" data-atmosphere-character="${esc(atmosphere.character)}" data-atmosphere-layer="${esc(atmosphere.layer)}" data-world-celestial-surface><div class="world-room-place-image" data-world-celestial-surface aria-hidden="true"><span></span><span></span><span></span></div><div class="world-room-place-copy"><span class="world-kicker">PLACE</span><strong>${esc(live.role||room.profile&&room.profile.role||"LIVED PLACE")}</strong><p>${esc(atmosphere.light+" · "+atmosphere.surface+" · "+atmosphere.sound)}</p></div></div>
   <div class="world-room-presence"><div class="world-room-presence-head"><span class="world-kicker">PRESENCE</span><p>The room is not a list. Look around first.</p></div><div class="world-room-presence-field">${presence||'<span class="world-room-presence-empty">Nothing is visibly present yet.</span>'}</div></div>
   <div class="world-room-details"><span class="world-kicker">THE AIR</span><div class="world-room-tags"><span>${esc(atmosphere.weather)}</span><span>${esc(atmosphere.temperature==null?"":String(atmosphere.temperature)+"°")}</span><span>${esc(atmosphere.signal)}</span></div></div>
   ${textureLine?'<div class="world-room-details"><span class="world-kicker">TEXTURE</span><div class="world-room-tags">'+textureLine+(anchorLine?anchorLine:'')+'</div></div>':''}
   <div class="world-room-life"><div class="world-room-life-head"><span class="world-kicker">WHAT LIVES HERE</span><p>People, moments, art, music, objects and traces appear as they are added to this place.</p></div>${items||'<div class="world-empty">Nothing has been opened here yet.</div>'}</div>
   ${contents.length?'<div class="world-room-next"><span class="world-kicker">NOTICE</span><p>Nothing here asks to be solved. Notice what is present, then choose where to look.</p></div>':''}</div>`;
}
function temporalContext(r){
 const explicit=r&&r.temporal_state||r&&r.time_state||r&&r.temporalState||null;
 if(explicit)return {state:String(explicit).toUpperCase(),field:"explicit",value:null,known:true};
 const now=Date.now();
 const candidates=["date","moment_date","event_date","release_date","occurred_at","created_at","updated_at"];
 let raw=null,field=null;
 for(const key of candidates){if(r&&r[key]){raw=r[key];field=key;break;}}
 if(!raw)return {state:"NOW",field:null,value:null,known:false};
 const t=Date.parse(String(raw));
 if(Number.isNaN(t))return {state:"DOCUMENTED",field:field,value:String(raw),known:true};
 const delta=t-now;
 let state="DOCUMENTED";
 if(Math.abs(delta)<86400000)state="NOW";
 else if(delta>0)state="AFTER";
 else if(delta<0)state="BEFORE";
 return {state:state,field:field,value:String(raw),known:true};
}
function temporalMarkup(r){
 const t=temporalContext(r);
 if(!t.known)return '<span class="world-time-state">NOW</span>';
 return '<span class="world-time-state" data-temporal-state="'+esc(t.state)+'">'+esc(t.state)+'</span>';
}
function encounterContext(r){
 const parts=[];
 const place=r.place||r.location||r.city||r.neighborhood;
 const date=r.date||r.release_date||r.moment_date||r.created_at;
 if(place)parts.push('<span><b>WHERE</b>'+esc(String(place))+'</span>');
 if(date)parts.push('<span><b>WHEN</b>'+esc(String(date))+'</span>');
 if(r.source)parts.push('<span><b>SOURCE</b>'+esc(String(r.source))+'</span>');
 return parts.length?'<div class="world-encounter-context">'+parts.join('')+'</div>':'';
}
function objectDetail(r){
 const temporal=temporalMarkup(r);
 const attentionCueText=attentionCue(r.id);
 const object=liveObjectContext()||{};
 const liveOrigin=object.origin||{};
 const contextualOrigin=state.roomOrigin&&state.roomOrigin.place?state.roomOrigin.place:null;
 const origin=contextualOrigin||liveOrigin;
 const originId=contextualOrigin?String(contextualOrigin.id):object.originRecordId||null;
 const originLabel=origin.name||title(origin)||"THE PLACE";
 const originKind=contextualOrigin?"ROOM":"PLACE";
 const originNeighborhood=contextualOrigin?roomNeighborhood[String(origin.id)]:"";
 const originPath=contextualOrigin?"MONTRÉAL / "+(originNeighborhood?String(originNeighborhood).toUpperCase()+" / ":"")+String(originLabel).toUpperCase():"MONTRÉAL / "+String(originLabel).toUpperCase();
 const links=related(r.id);
 const connections=links.length?links.map(function(x){return connectionMarkup(x,r);}).join(""):'<span class="world-empty">Nothing is explicitly connected to this object yet.</span>';
 const connectionHint=links.length?'<p class="world-object-connection-hint">Connections are invitations, not instructions. You decide whether this thread matters.</p>':'';
 const notice=object.notice||String(r.description||"").trim();
 const presence=object.presence||"PRESENT";
 const attention=attentionRecord(r.id);
 const reinterpretation=attention.count>1?'<div class="world-reinterpretation" role="note"><span class="world-kicker">LOOK AGAIN</span><p>You have returned to this. The World has not changed its meaning for you. You may have.</p></div>':attention.count===1?'<div class="world-reinterpretation" role="note"><span class="world-kicker">SECOND LOOK</span><p>What you noticed before does not have to be what you notice now.</p></div>':"";
 const rawContext=object.context&&typeof object.context==="object"?object.context:{};
 const depthKeys=Object.keys(rawContext).filter(function(k){return !["notice","context"].includes(String(k).toLowerCase())}).slice(0,4);
 const depthFacts=depthKeys.map(function(k){return '<span><b>'+esc(String(k).replace(/_/g," ").toUpperCase())+'</b>'+esc(String(rawContext[k]??""))+'</span>';}).join("");
 const depthFactsBlock=depthFacts?'<div class="world-object-depth-facts">'+depthFacts+'</div>':'';
 const objectId=String(r.id||"").toLowerCase();
 const objectKind=objectId.includes("window")?"WINDOW":objectId.includes("key")?"KEY":objectId.includes("nightlight")?"NIGHTLIGHT":objectId.includes("chair")?"CHAIR":"OBJECT";
 const sensory={
   WINDOW:["LOOK THROUGH","light / weather / outside","the boundary does not explain what is beyond it."],
   KEY:["HOLD","weight / metal / touch","an object can belong somewhere without telling you where."],
   NIGHTLIGHT:["STAY WITH","glow / darkness / safety","small light changes the shape of a room."],
   CHAIR:["PAUSE","absence / fabric / position","someone can leave a presence behind."]
 }[objectKind]||["NOTICE","surface / weight / memory","ordinary things can remain ordinary."];
 const returnButton=originId?'<button type="button" class="world-object-return" data-return-node="'+esc(originId)+'" data-return-from="'+esc(r.id)+'"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-back"></use></svg> RETURN TO '+esc(originLabel).toUpperCase()+'</button>':'<button type="button" class="world-object-return" data-close-node><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-back"></use></svg> RETURN TO THE WORLD</button>';
 return '<div class="world-object-encounter world-object-'+objectKind.toLowerCase()+'" aria-live="polite">'+reinterpretation
   +'<div class="world-object-threshold">'+returnButton+'<span class="world-kicker">'+attentionCueText+'</span><span class="world-kicker">'+temporal+'</span><span class="world-kicker">OBJECT // '+esc(objectKind)+' // ENCOUNTER</span><span class="world-object-presence">'+esc(presence)+'</span><h3 data-no-translate class="record-identity">'+esc(title(r))+'</h3><p class="world-object-line">'+esc(r.description||"An ordinary thing, carrying more than it explains.")+'</p></div>'
   +'<div class="world-object-body"><div class="world-object-mark" aria-hidden="true"><span></span><span></span><span></span></div><div class="world-object-copy"><span class="world-kicker">'+esc(sensory[0])+'</span><p>'+esc(notice||sensory[2])+'</p><small class="world-object-sense">'+esc(sensory[1])+'</small></div></div>'
   +'<div class="world-object-origin"><span class="world-kicker">YOU ARE HERE</span><div class="world-object-origin-line"><span class="world-object-origin-dot" aria-hidden="true"></span><span>'+esc(originPath)+'</span><span class="world-object-origin-type">'+esc(originKind)+'</span></div></div>'
   +'<div class="world-object-context"><div><span class="world-kicker">WHERE IT WAS FOUND</span><strong>'+esc(originLabel)+'</strong><small>the room remains behind you</small></div><div><span class="world-kicker">PRESENCE</span><strong>'+esc(presence.replace(/_/g," "))+'</strong><small>how it sits in the room</small></div></div>'
   +'<div class="world-object-depth"><span class="world-kicker">GO DEEPER</span><p>Stay with the object before following anything else.</p>'+depthFactsBlock+discoveryRail(r)+'</div>'
   +'<div class="world-object-connections"><span class="world-kicker">WHAT THIS TOUCHES</span>'+connectionHint+'<div class="world-connections">'+connections+'</div></div>'
   +'<div class="world-object-return-bottom">'+returnButton+'</div>'
   +'</div>';
}
function homePlaceDetail(place){
 const atmosphere=placeAtmosphere(place,"neighborhood");
 const neighborhoods=homeNeighborhoods();
 const live=placeIdentity(place);
 const roomCards=neighborhoods.map(function(place){
   return '<button type="button" class="world-room world-neighborhood-entry" data-node="'+esc(place.id)+'"><span class="world-room-mark" aria-hidden="true"></span><div><span class="world-kicker">NEIGHBORHOOD</span><strong>'+esc(title(place))+'</strong><p>'+esc(place.description||"A Montréal neighborhood in the World.")+'</p></div><span class="world-arrow" aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></span></button>';
 }).join("");
 const publicRecords=records().filter(function(r){return r&&isPublicWorldRecord(r);});
 const people=publicRecords.filter(function(r){return /PERSON|PEOPLE/i.test(String(type(r)))}).length;
 const places=publicRecords.filter(function(r){return /PLACE|LOCATION|ROOM|BUILDING|STREET/i.test(String(type(r)))}).length;
 const moments=publicRecords.filter(function(r){return /MOMENT|TIME/i.test(String(type(r)))}).length;
 return '<div class="world-home-place world-home-montréal">'+
   '<div class="world-home-place-threshold world-home-threshold-core">'+placeImageMarkup(place)+'<button type="button" class="world-home-return" data-close-node><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-back"></use></svg> All places</button><div class="world-home-core-line"><div class="world-home-core-mark" aria-hidden="true">'+glyph("montreal-mark","PLACE")+'</div><div><h3 data-no-translate class="record-identity">'+esc(live.name||title(place)||"MONTRÉAL")+'</h3></div></div><p>'+esc(place.description||"The place where ESCIE's world and the wider world meet.")+'</p></div>'+
   '<div class="world-home-place-atmosphere world-home-live-surface" data-atmosphere-character="'+esc(atmosphere.character)+'" data-atmosphere-layer="'+esc(atmosphere.layer)+'" data-world-celestial-surface><span class="world-kicker">THE WORLD, RIGHT NOW</span><strong>'+esc(atmosphere.weather)+'</strong><span>'+esc(atmosphere.light)+' · '+esc(atmosphere.surface)+' · '+esc(atmosphere.sound)+'</span></div>'+
   lensMarkup(place)+pathStripMarkup()+
   '<div class="world-home-place-copy"><p>Montréal is not a backdrop and not a border. It is the center from which the World opens: streets, rooms, people, memories, art and everything beyond them.</p></div>'+
   '<div class="world-home-presence" aria-label="Public World presence"><span><b>'+esc(String(neighborhoods.length))+'</b><small>NEIGHBORHOODS</small></span><span><b>'+esc(String(people))+'</b><small>PEOPLE</small></span><span><b>'+esc(String(places))+'</b><small>PLACES</small></span><span><b>'+esc(String(moments))+'</b><small>MOMENTS</small></span></div>'+
   '<div class="world-home-rooms"><div class="world-room-life-head"><span class="world-kicker">ENTER THE CITY</span><p>Start close. A neighborhood becomes a street, a place, a room, a person, a moment.</p></div>'+roomCards+'</div>'+
   '<div class="world-home-place-outside"><span class="world-kicker">BEYOND HOME</span><button type="button" data-outside-world><strong>THE WORLD CONTINUES</strong><small>Leave Montréal without leaving the World.</small></button></div>'+
 '</div>';
}
function cityStreetNodes(district){
 const city=window.ESCIE_WORLD_CITY||{};
 const groups=city.streetNodes||{};
 const key=String(district||"").toUpperCase();
 return Array.isArray(groups[key])?groups[key]:[];
}
function cityStreetContext(district,nodeId){
 const city=window.ESCIE_WORLD_CITY||{};
 const fn=city.streetContext;
 if(typeof fn==="function")return fn(district,nodeId);
 const node=cityStreetNodes(district).find(function(x){return String(x.id)===String(nodeId);});
 return node?{district:String(district||"").toUpperCase(),node:node.id,label:node.label,type:node.type,station:node.station||null}:null;
}
function neighborhoodPlaceRecords(place){
 const all=coll("ESCIE_LOCATIONS",[]).concat(coll("ESCIE_LIVE_RECORDS",[]),coll("ESCIE_ARCHIVE",[]));
 return all.filter(function(r){
   if(!r||!isPublicWorldRecord(r))return false;
   const tags=Array.isArray(r.tags)?r.tags.map(function(x){return String(x).toLowerCase();}):[];
   const hay=[r.id,r.slug,r.title,r.name,r.neighborhood,r.district,r.street,r.address].map(function(x){return String(x||"").toLowerCase();}).join(" ");
   return hay.includes(String(place.id||"").toLowerCase())||hay.includes(String(title(place)).toLowerCase())||tags.includes(String(place.id||"").toLowerCase());
 });
}
function streetPlaceRecords(place,street){
 const candidates=neighborhoodPlaceRecords(place);
 const label=String(street.label||"").toLowerCase();
 const id=String(street.id||"").toLowerCase();
 return candidates.filter(function(r){
   const tags=Array.isArray(r.tags)?r.tags.map(function(x){return String(x).toLowerCase();}):[];
   const hay=[r.id,r.slug,r.title,r.name,r.street,r.address,r.place].map(function(x){return String(x||"").toLowerCase();}).join(" ");
   return hay.includes(label)||hay.includes(id)||tags.includes(label)||tags.includes(id);
 });
}
function placeRecordDetail(place,street){
 const atmosphere=placeAtmosphere(place,"place");
const temporal=temporalMarkup(place);
 const live=placeIdentity(place);
 const contents=roomContents(place);
 const rooms=contents.filter(function(r){return String(type(r)).toUpperCase()==="ROOM"||String(r.kind||"").toUpperCase()==="ROOM";});
 const objects=contents.filter(function(r){return String(type(r)).toUpperCase()==="OBJECT"||String(r.kind||"").toUpperCase()==="OBJECT";});
 const deeper=rooms.length?rooms:contents.filter(function(r){return objects.indexOf(r)===-1;});
 const roomCards=rooms.slice(0,8).map(function(r){
   return '<button type="button" class="world-room world-place-child" data-node="'+esc(r.id)+'"><span class="world-room-mark" aria-hidden="true"></span><div><span class="world-kicker">ROOM</span><strong>'+esc(title(r))+'</strong><p>'+esc(r.description||"A lived space inside "+title(place)+".")+'</p></div><span class="world-arrow" aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></span></button>';
 }).join("");
 const objectCards=objects.slice(0,8).map(function(r){
   return '<button type="button" class="world-room world-place-child world-place-object" data-node="'+esc(r.id)+'"><span class="world-room-mark" aria-hidden="true"></span><div><span class="world-kicker">OBJECT</span><strong>'+esc(title(r))+'</strong><p>'+esc(r.description||"An object present in "+title(place)+".")+'</p></div><span class="world-arrow" aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></span></button>';
 }).join("");
 const fallback=(!rooms.length&&!objects.length&&deeper.length)?deeper.slice(0,8).map(function(r){
   return '<button type="button" class="world-room world-place-child" data-node="'+esc(r.id)+'"><span class="world-room-mark" aria-hidden="true"></span><div><span class="world-kicker">'+esc(type(r)||"WORLD OBJECT")+'</span><strong>'+esc(title(r))+'</strong><p>'+esc(r.description||"Something present inside "+title(place)+".")+'</p></div><span class="world-arrow" aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></span></button>';
 }).join(""):"";
 const sections=(roomCards?'<div class="world-place-inside-section"><div class="world-room-life-head"><span class="world-kicker">ROOMS</span><p>Enter the lived space. The World narrows again from here.</p></div>'+roomCards+'</div>':"")+
   (objectCards?'<div class="world-place-inside-section"><div class="world-room-life-head"><span class="world-kicker">PRESENT OBJECTS</span><p>Objects can be encountered without becoming another menu.</p></div>'+objectCards+'</div>':"")+
   (fallback?'<div class="world-place-inside-section"><div class="world-room-life-head"><span class="world-kicker">INSIDE</span></div>'+fallback+'</div>':"");
 return '<div class="world-home-place world-place-detail">'+
   '<div class="world-home-place-threshold"><button type="button" class="world-home-return" data-street-return="'+esc(state.street&&state.street.placeId||"")+'" data-street-id="'+esc(state.street&&state.street.node&&state.street.node.id||"")+'"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-back"></use></svg> '+esc(street&&street.label||"STREET")+'</button><span class="world-kicker">MONTRÉAL / '+esc(street&&street.label||"STREET")+'</span><span class="world-kicker">'+temporal+'</span><span class="world-kicker">PLACE / BUILDING</span><h3 data-no-translate class="record-identity">'+esc(live.name||title(place))+'</h3><p>'+esc(place.description||"A public place in the World.")+'</p></div>'+
   '<div class="world-home-place-atmosphere" data-atmosphere-character="'+esc(atmosphere.character)+'" data-atmosphere-layer="'+esc(atmosphere.layer)+'" data-world-celestial-surface><span class="world-kicker">RIGHT NOW</span><strong>'+esc(atmosphere.weather)+'</strong><span>'+esc(atmosphere.light)+' · '+esc(atmosphere.surface)+' · '+esc(atmosphere.sound)+'</span></div>'+
   '<div class="world-home-place-copy"><span class="world-kicker">PLACE CONTEXT</span><p>'+esc(live.role||"A place within the street.")+'</p></div>'+
   '<div class="world-home-rooms"><div class="world-room-life-head"><span class="world-kicker">INSIDE</span><p>Rooms and public World objects appear only when they are actually attached to this place.</p></div>'+sections+(sections?"":'<div class="world-empty">Nothing deeper has been opened here yet.</div>')+'</div>'+
 '</div>';
}
function streetDetail(place,street){
 const atmosphere=placeAtmosphere(place,"place");
 const district=String(state.street&&state.street.district||title(place)).toUpperCase();
 const context=cityStreetContext(district,street.id)||street;
 const city=window.ESCIE_WORLD_CITY||{};
 const edges=(city.streetEdges&&city.streetEdges[district])||[];
 const neighbors=[];
 edges.forEach(function(edge){
   if(!Array.isArray(edge))return;
   if(String(edge[0])===String(street.id))neighbors.push(edge[1]);
   if(String(edge[1])===String(street.id))neighbors.push(edge[0]);
 });
 const nodes=cityStreetNodes(district);
 const nearby=neighbors.map(function(id){return nodes.find(function(n){return String(n.id)===String(id);});}).filter(Boolean);
 const places=streetPlaceRecords(place,street);
 const placeCards=places.length?places.slice(0,8).map(function(r){
   return '<button type="button" class="world-room world-street-place" data-node="'+esc(r.id)+'"><span class="world-room-mark" aria-hidden="true"></span><div><span class="world-kicker">PLACE / BUILDING</span><strong>'+esc(title(r))+'</strong><p>'+esc(r.description||"A place on "+street.label+".")+'</p></div><span class="world-arrow" aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></span></button>';
 }).join(""):'<div class="world-empty">No public place is attached to this street yet.</div>';
 const neighborCards=nearby.length?nearby.map(function(n){
   return '<button type="button" class="world-street-neighbor" data-street-id="'+esc(n.id)+'" data-street-district="'+esc(district)+'"><span class="world-kicker">'+esc(n.type||"STREET")+'</span><strong>'+esc(n.label)+'</strong><span aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></span></button>';
 }).join(""):'<span class="world-empty">This street has no adjacent public street recorded yet.</span>';
 return '<div class="world-home-place world-street-detail">'+
   '<div class="world-home-place-threshold">'+streetImageMarkup(district,street)+'<button type="button" class="world-home-return" data-neighborhood-id="'+esc(place.id)+'"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-back"></use></svg> '+esc(title(place))+'</button><span class="world-kicker">MONTRÉAL / '+esc(title(place))+'</span><span class="world-kicker">STREET</span><h3 data-no-translate class="record-identity">'+esc(street.label)+'</h3><p>A street-level threshold inside '+esc(title(place))+'.</p></div>'+
   '<div class="world-home-place-atmosphere" data-atmosphere-character="'+esc(atmosphere.character)+'" data-atmosphere-layer="'+esc(atmosphere.layer)+'" data-world-celestial-surface><span class="world-kicker">RIGHT NOW</span><strong>'+esc(atmosphere.weather)+'</strong><span>'+esc(atmosphere.light)+' · '+esc(atmosphere.surface)+' · '+esc(atmosphere.sound)+'</span></div>'+
   '<div class="world-home-place-copy"><span class="world-kicker">STREET CONTEXT</span><p>'+esc((context.classification||context.type||street.type||"STREET"))+(context.station?" · METRO / "+String(context.station):"")+(context.speed?" · "+String(context.speed)+" KM/H":"")+'</p></div>'+
   '<div class="world-home-rooms"><div class="world-room-life-head"><span class="world-kicker">PLACES ON THIS STREET</span><p>Only public records actually attached to this street appear here.</p></div>'+placeCards+'</div>'+
   '<div class="world-home-rooms world-street-neighbors"><div class="world-room-life-head"><span class="world-kicker">CONTINUE</span><p>Move to an adjacent street when one is part of the canonical city graph.</p></div><div class="world-street-neighbor-grid">'+neighborCards+'</div></div>'+
 '</div>';
}
function neighborhoodDetail(place){
 const atmosphere=placeAtmosphere(place,"place");
 const childIds=neighborhoodRooms[String(place.id)||""]||[];
 const all=coll("ESCIE_LOCATIONS",[]).concat(coll("ESCIE_LIVE_RECORDS",[]),coll("ESCIE_ARCHIVE",[]));
 const children=childIds.map(function(id){return all.find(function(x){return x&&String(x.id)===String(id);});}).filter(Boolean);
 const streets=cityStreetNodes(title(place));
 const live=placeIdentity(place);
 const childCards=children.length?children.map(function(room){
   return '<button type="button" class="world-room world-neighborhood-child" data-node="'+esc(room.id)+'"><span class="world-room-mark" aria-hidden="true"></span><div><span class="world-kicker">PLACE INSIDE</span><strong>'+esc(title(room))+'</strong><p>'+esc(room.description||"A place inside "+title(place)+".")+'</p></div><span class="world-arrow" aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></span></button>';
 }).join(""):'<div class="world-empty">Nothing inside this neighborhood has been opened publicly yet.</div>';
 const streetCards=streets.length?streets.map(function(street){
   return '<button type="button" class="world-room world-neighborhood-street" data-street-id="'+esc(street.id)+'" data-street-district="'+esc(String(title(place)).toUpperCase())+'"><span class="world-room-mark" aria-hidden="true"></span><div><span class="world-kicker">'+esc(street.type||"STREET")+'</span><strong>'+esc(street.label)+'</strong><p>'+esc(street.station?"Transit / "+street.station:"A street in "+title(place)+".")+'</p></div><span class="world-arrow" aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></span></button>';
 }).join(""):'<div class="world-empty">The street layer has not been opened for this neighborhood yet.</div>';
 return '<div class="world-home-place world-neighborhood-place">'+
   '<div class="world-home-place-threshold">'+placeImageMarkup(place)+'<button type="button" class="world-home-return" data-node="world-montreal"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-back"></use></svg> Montréal</button><h3 data-no-translate class="record-identity">'+esc(live.name||title(place))+'</h3><p>'+esc(place.description||"A neighborhood in the Montréal home.")+'</p></div>'+
   lensMarkup(place)+pathStripMarkup()+
   '<div class="world-home-place-atmosphere" data-atmosphere-character="'+esc(atmosphere.character)+'" data-atmosphere-layer="'+esc(atmosphere.layer)+'" data-world-celestial-surface><span class="world-kicker">RIGHT NOW</span><strong>'+esc(atmosphere.weather)+'</strong><span>'+esc(atmosphere.light)+' · '+esc(atmosphere.surface)+' · '+esc(atmosphere.sound)+'</span></div>'+
   '<div class="world-home-place-copy"><p>Neighborhoods are the rooms of Montréal. From here, the World can narrow to a street, a building, or somewhere lived inside.</p></div>'+
   '<div class="world-home-rooms"><div class="world-room-life-head"><span class="world-kicker">STREETS</span><p>Walk into a real street node from the Montréal city graph.</p></div>'+streetCards+'</div>'+
   '<div class="world-home-rooms"><div class="world-room-life-head"><span class="world-kicker">PLACES WITHIN</span><p>Follow a place inward. Nothing here has to be a clue.</p></div>'+childCards+'</div>'+
 '</div>';
}
function personalMemoryEntries(id){
 const key=String(id||"");
 if(!key)return [];
 try{
  const memory=window.ESCIE_GLASS_EYE_MEMORY;
  if(memory&&typeof memory.state==="function"){
   const s=memory.state();
   const path=Array.isArray(s&&s.path)?s.path:[];
   return path.filter(function(e){return String(e&&e.target_id||"")===key;});
  }
 }catch(_e){}
 return [];
}
function personalMemoryCount(id){
 return personalMemoryEntries(id).length;
}
function personalMemoryLastSeen(id){
 const entries=personalMemoryEntries(id);
 const last=entries[entries.length-1];
 return last&&last.timestamp?String(last.timestamp):"";
}
function memorySignals(r){
 const id=String(r&&r.id||"");
 if(!id)return [];
 const count=personalMemoryCount(id);
 if(count>1)return ["you returned here "+count+" times"];
 if(count===1)return ["you noticed this before"];
 return [];
}
function meaningSignals(r){
 const id=String(r&&r.id||"");
 if(!id)return [];
 const links=related(id);
 const tags=Array.isArray(r.tags)?r.tags.map(function(x){return String(x).trim();}).filter(Boolean):[];
 const symbols=Array.isArray(r.symbols)?r.symbols.map(function(x){return String(x).trim();}).filter(Boolean):[];
 const memory=memorySignals(r);
 const signals=[];
 if(links.length)signals.push(links.length+" public connection"+(links.length===1?"":"s"));
 if(symbols.length)signals.push(symbols.length+" recurring motif"+(symbols.length===1?"":"s"));
 if(tags.length)signals.push(tags.length+" shared signal"+(tags.length===1?"":"s"));
 if(memory.length)signals.push(memory[0]);
 return signals.slice(0,4);
}
function meaningMarkup(r){
 const signals=meaningSignals(r);
 const memory=memorySignals(r);
 if(!signals.length)return "";
 return '<div class="world-meaning" role="note"><span class="world-kicker">MEANING GATHERS</span><p>Nothing here is assigned a final meaning. It gathers through what connects, returns, and repeats.</p><div class="world-meaning-signals">'+signals.map(function(x){return '<span>'+esc(x)+'</span>';}).join("")+'</div>'+
   (memory.length?'<small class="world-meaning-memory">YOUR MEMORY · '+esc(memory[0])+'</small>':'')+
   '</div>';
}
function returnMarkup(r){
 const id=String(r&&r.id||"");
 if(!id||!memorySignals(r).length)return "";
 const visited=personalMemoryCount(id);
 const lastSeen=personalMemoryLastSeen(id);
 const stamp=lastSeen?new Date(lastSeen).toLocaleString():"";
 return '<div class="world-return" role="status"><span class="world-kicker">RETURN</span><p>You are back at something you noticed before.</p><small>YOUR MEMORY · '+esc(visited>1?"This place has been part of your path before.":"You have been here before.")+(stamp?' · LAST NOTICED '+esc(stamp):'')+'</small></div>';
}
function detail(r){
 if(r&&state.street&&String(state.street.placeId)===String(r.id)&&state.street.node&&String(r.id)===String(state.street.placeId))return streetDetail(r,state.street.node);
 if(r&&state.placeStreet&&String(state.placeStreet.placeId)===String(r.id))return placeRecordDetail(r,state.placeStreet.place,state.placeStreet.street);
 if(r&&String(r.id)==="world-montreal")return homePlaceDetail(r);
 if(r&&["little-italy","parc-extension","mile-end","rosemont"].includes(String(r.id)))return neighborhoodDetail(r);
 if(r&&String(type(r)).toUpperCase()==="OBJECT")return objectDetail(r);
 const roomIds=["world-apartment","world-street-corner","world-parc-extension"];
 if(r&&roomIds.includes(String(r.id)))return roomDetail(r);
 const symbolRecord=r&&String(r.id||"").indexOf("symbol-")===0?coll("ESCIE_SYMBOLS").find(x=>x&&String(x.id)===String(r.id)):null;
 if(symbolRecord){
   const trail=coll("ESCIE_LIVE_RECORDS").concat(coll("ESCIE_MUSIC"),coll("ESCIE_ARCHIVE"),coll("ESCIE_INVESTIGATION")).filter(x=>x&&Array.isArray(x.symbols)&&x.symbols.includes(symbolRecord.id));
   return '<aside class="world-detail" aria-live="polite"><div class="world-detail-head"><div><span class="world-kicker">MOTIF // RECURRING</span><h3 data-no-translate class="record-identity">'+esc(symbolRecord.name||"SYMBOL")+'</h3></div><button type="button" class="world-close" data-close-node aria-label="Close symbol">×</button></div><div class="world-detail-meta"><span>'+esc(symbolRecord.status||"RECURRING")+'</span><span>'+esc((symbolRecord.placements||[]).join(" / ")||"UNPLACED")+'</span></div><p>'+esc(symbolRecord.motif||"Meaning intentionally left open.")+'</p><div class="world-kicker">PUBLIC RECORD LINKS</div><div class="world-connections">'+(trail.length?trail.map(x=>'<button type="button" data-node="'+esc(x.id)+'"><strong>'+esc(title(x))+'</strong><small>carries motif</small></button>').join(""):'<span class="world-empty">No public record is explicitly carrying this motif yet.</span>')+'</div><div class="world-detail-actions world-detail-actions-quiet"><button type="button" data-copy-node>Copy link</button></div></aside>';
 }
 const links=related(r.id);
 const kind=type(r);
 const symbol={PEOPLE:"people",PERSON:"people",PLACE:"place",LOCATION:"place",MOMENT:"moment",OBJECT:"object",FRAGMENT:"fragment",BODY:"body",BODIES:"body",PROOF:"proof",ART:"art",MUSIC:"music",WORDS:"words",VISUAL:"visual",PROJECT:"project",ARCHIVE:"archives",ARCHIVES:"archives"}[kind]||"world";
 const connections=links.length?links.map(function(x){return connectionMarkup(x,r);}).join(""):'<span class="world-empty">No public connection recorded yet.</span>';
 const returning=returnMarkup(r);
 return '<aside class="world-detail world-encounter-'+esc(kind.toLowerCase())+'" data-world-kind="'+esc(kind)+'" aria-live="polite">'+placeImageMarkup(r)+identityImageMarkup(r)+
   '<div class="world-detail-head"><div class="world-detail-identity"><div class="world-detail-signal" aria-hidden="true">'+glyph(symbol,kind)+'</div><div><span class="world-kicker">ENCOUNTER // '+esc(kind)+'</span><h3 data-no-translate class="record-identity">'+esc(title(r))+'</h3></div></div><button type="button" class="world-close" data-close-node aria-label="Close">×</button></div>'+
   mediaPreview(r)+'<p class="world-encounter-description">'+esc(r.description||r.summary||r.story||"No public description yet.")+'</p>'+returning+
   lensMarkup(r)+pathStripMarkup()+
   '<div class="world-detail-actions world-detail-actions-quiet"><button type="button" data-focus-search>Search places</button><button type="button" data-copy-node>Copy link</button></div></aside>';
}
function graphView(rows){
 const map=new Map(rows.map(r=>[String(r.id),r]));
 const edges=rels().filter(x=>map.has(String(x.from))&&map.has(String(x.to)));
 const nodes=rows.slice(0,80).map(r=>'<button type="button" class="world-graph-node" data-node="'+esc(r.id)+'"><i></i><span>'+esc(title(r))+'</span><small>'+esc(type(r))+'</small></button>').join("");
 return '<div class="world-graph"><div class="world-graph-note"><span class="world-kicker">RELATIONSHIP GRAPH</span><strong>What is connected here.</strong></div><div class="world-graph-grid">'+nodes+'</div></div>';
}
function trails(rows){
 const map=new Map(rows.map(r=>[String(r.id),r])),adj=new Map();
 rels().forEach(x=>{if(map.has(String(x.from))&&map.has(String(x.to))){if(!adj.has(String(x.from)))adj.set(String(x.from),[]);if(!adj.has(String(x.to)))adj.set(String(x.to),[]);adj.get(String(x.from)).push(x.to);adj.get(String(x.to)).push(x.from)}});
 const starts=rows.filter(r=>(adj.get(String(r.id))||[]).length).slice(0,6);
 return '<div class="world-list">'+(starts.length?starts.map(s=>{const ns=(adj.get(String(s.id))||[]).map(id=>map.get(String(id))).filter(Boolean).slice(0,3);return '<article class="world-card"><div class="world-card-main"><span class="world-kicker">TRAILHEAD</span><h3 data-no-translate class="record-identity">'+esc(title(s))+'</h3><p>'+ns.map(n=>'<button type="button" class="inline-node" data-node="'+esc(n.id)+'">'+esc(title(n))+'</button>').join(" · ")+'</p></div><span class="world-arrow" aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-right"></use></svg></span></article>'}).join(''):'<div class="world-intro"><p>Trails appear as public relationships accumulate.</p></div>')+'</div>';
}
function musicThreadheads(rs){
 return rs.filter(function(r){
   const k=String(r.type||r.kind||r.category||"").toUpperCase();
   return /MUSIC|SONG|TRACK|ALBUM|EP|SINGLE/.test(k) && related(r.id).length>0;
 }).slice(0,8);
}
function musicThreadMarkup(rs){
 const starts=musicThreadheads(rs);
 if(!starts.length)return "";
 const cards=starts.map(function(r){
   return '<button type="button" class="world-trace-music" data-node="'+esc(r.id)+'"><span class="world-kicker">MUSIC</span><strong>'+esc(title(r))+"</strong><small>Start a thread from this record.</small><span aria-hidden=\"true\"><svg class=\"escie-arrow\" viewBox=\"0 0 32 32\" focusable=\"false\" aria-hidden=\"true\"><use href=\"./assets/escie-symbols.svg#arrow-external\"></use></svg></span></button>";
 }).join("");
 return '<div class="world-trace-music-layer"><div class="world-trace-subhead"><span class="world-kicker">MUSIC AS A THREADHEAD</span><h4>START WITH A SONG.</h4><p>Music can be a doorway into people, places, moments, objects and memories when a public relationship already exists.</p></div><div class="world-trace-music-list">'+cards+"</div></div>";
}
function traceConstellationMarkup(rs){
 const ids=Array.isArray(state.trail)?state.trail.map(String):[];
 if(ids.length<2)return "";
 const map=new Map(rs.map(function(r){return [String(r.id),r];}));
 const discoveredIds=memoryDiscoveredIds();
 const names=ids.map(function(id){return map.get(id);}).filter(Boolean).slice(-9);
 const groups=[],current=[];
 for(let i=0;i<names.length;i++){
  const node=names[i];
  if(!current.length){current.push(node);continue;}
  const prev=current[current.length-1];
  const rel=related(prev.id).find(function(x){return String(x.node.id)===String(node.id);});
  if(rel){current.push(node);}
  else{if(current.length>1)groups.push(current.slice());current.length=0;current.push(node);}
 }
 if(current.length>1)groups.push(current.slice());
 if(!groups.length)return "";
 const points=groups.map(function(group){
   return '<div class="world-trace-constellation-group">'+group.map(function(r){
     const discovered=discoveredIds.has(String(r.id));
     return '<span class="world-trace-constellation-point'+(discovered?' world-trace-discovered':'')+'"><i aria-hidden="true"></i><strong>'+esc(title(r))+'</strong><small>'+esc(discovered?"DISCOVERED · "+type(r):type(r))+'</small></span>';
   }).join("")+'</div>';
 }).join("");
 const pointCount=groups.reduce(function(n,g){return n+g.length;},0);
 const linkCount=groups.reduce(function(n,g){return n+Math.max(0,g.length-1);},0);
 const discoveredCount=groups.reduce(function(n,g){return n+g.filter(function(r){return discoveredIds.has(String(r.id));}).length;},0);
 const discoveredMeta=discoveredCount?'<span>'+esc(String(discoveredCount))+' deliberate discovery'+(discoveredCount===1?'':'ies')+'</span>':"";
 return '<div class="world-trace-constellation"><div class="world-trace-subhead"><span class="world-kicker">CONSTELLATION</span><h4>THE THREAD IS BECOMING A PATTERN.</h4><p>Legitimate connections become visible as your route gathers into connected groups. Deliberate discoveries remain marked within your own thread.</p></div><div class="world-trace-constellation-groups">'+points+'</div><div class="world-trace-constellation-meta">'+esc(String(pointCount))+' connected points · '+esc(String(linkCount))+' links · '+esc(String(groups.length))+' thread'+(groups.length===1?'':'s')+(discoveredMeta?' · '+discoveredMeta:'')+'</div></div>';
}
function traceView(){
 const rs=records();
 const steps=state.trail.map((id,i)=>({node:rs.find(r=>String(r.id)===String(id)),index:i})).filter(x=>x.node);
 if(!steps.length)return '<section class="world-trace"><div class="world-trace-empty"><span class="world-kicker">TRACE</span><h3>NOTHING TO REMEMBER YET.</h3><p>Move through the World. Places, objects and encounters will leave a quiet trace here on this device.</p><button type="button" class="world-trace-return" data-world-explore><span class="world-kicker">START</span><strong>RETURN TO THE WORLD</strong></button></div>'+musicThreadMarkup(rs)+'</section>';
 const path=pathContext();
 const trailRows=records();
 const publicTrails=trails(trailRows);
 const items=steps.map(function(x,i){
   const next=steps[i+1];
   const relation=next&&path[i]?path[i].relationship:"";
   return '<button type="button" class="world-trace-step'+(i===steps.length-1?' world-trace-current':'')+'" data-trace-node="'+esc(x.node.id)+'"><span class="world-trace-number">'+String(i+1).padStart(2,"0")+'</span><span class="world-trace-copy"><span class="world-kicker">'+esc(type(x.node))+'</span><strong>'+esc(title(x.node))+'</strong>'+(relation?'<small>'+esc(relation)+'</small>':'')+'</span><span class="world-trace-arrow" aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></span></button>';
 }).join('');
 const constellation=traceConstellationMarkup(rs);
 const trailsMarkup=publicTrails.includes("world-card")?'<div class="world-trace-trails"><div class="world-trace-subhead"><span class="world-kicker">WORLD THREADS</span><h4>THE WEB ALREADY EXISTS.</h4><p>These are relationships established by the World. Your route is the part you choose to weave through them.</p></div>'+publicTrails+'</div>':"";
 const music=musicThreadMarkup(rs);
 const discovered=memoryDiscoveredIds();
 const uniqueTypes=new Set(steps.map(function(x){return type(x.node)})).size;
 const networkLinks=steps.reduce(function(n,x){return n+related(x.node.id).filter(function(y){return steps.some(function(s){return String(s.node.id)===String(y.node.id);});}).length;},0)/2;
 const routeMeta='<div class="world-trace-network"><div><span class="world-kicker">YOUR THREAD THROUGH THE WORLD</span><strong>'+esc(String(steps.length))+' points · '+esc(String(uniqueTypes))+' kinds · '+esc(String(Math.round(networkLinks)))+' links</strong><small>Your thread is built from what you chose to notice.</small></div><div class="world-trace-network-state"><span>'+esc(String(discovered.size))+' deliberate discovery'+(discovered.size===1?'':'s')+'</span><span>'+esc(String(state.visited.length))+' visited records</span></div></div>';
 return '<section class="world-trace"><div class="world-trace-head"><span class="world-kicker">TRACE // YOUR WEB</span><h3>YOU ARE MAKING A THREAD.</h3><p>WHERE CONNECTIONS LEAD. This is your local web: what you encountered, what connected, and where the thread can lead next. The World provides the relationships. You decide what becomes your path.</p></div>'+routeMeta+'<div class="world-trace-path">'+items+'</div><div class="world-trace-foot"><span>'+steps.length+' point'+(steps.length===1?'':'s')+' in your thread</span><span class="world-trace-controls">'+(steps.length>1?'<button type="button" class="world-trace-back" data-trace-back>BACK ONE POINT</button>':'')+'<button type="button" class="world-trace-clear" data-trace-clear>CLEAR TRACE</button></span></div>'+constellation+trailsMarkup+music+'</section>';
}
function discoveryReason(current,node,base){if(!current)return "OPEN THREAD";if(base.some(x=>String(x.id)===String(node.id))){const rel=related(current.id).find(x=>String(x.node.id)===String(node.id));return rel&&rel.type?"FOLLOWED FROM "+String(rel.type).replace(/_/g," "):"DIRECT CONNECTION";}if(state.trail.length>1){const previous=records().find(r=>String(r.id)===String(state.trail[state.trail.length-2]));if(previous&&type(node)===type(previous))return "CONTINUES THE THREAD";}if(type(node)===type(current))return "SAME KIND";if(Array.isArray(node.tags)&&Array.isArray(current.tags)&&node.tags.some(t=>current.tags.includes(t)))return "SHARED SIGNAL";return "UNEXPLORED";}
function memoryRelatedIds(){const ids=new Set();const memory=window.ESCIE_GLASS_EYE_MEMORY;if(!memory||typeof memory.state!=="function")return ids;try{const path=memory.state().path;const entries=Array.isArray(path)?path:[];entries.forEach(function(e){const id=String(e&&e.target_id||"");if(!id)return;related(id).forEach(function(x){ids.add(String(x.node.id));});});}catch(_e){}return ids;}
function memoryDiscoveredIds(){const ids=new Set();const memory=window.ESCIE_GLASS_EYE_MEMORY;if(!memory||typeof memory.state!=="function")return ids;try{const path=memory.state().path;const entries=Array.isArray(path)?path:[];entries.forEach(function(e){if(String(e&&e.type||"").toUpperCase()!=="DISCOVERED")return;const id=String(e&&e.target_id||"");if(id)ids.add(id);});}catch(_e){}return ids;}
function discovery(rows){
 const seen=new Set(state.visited.map(String));
 const current=state.selected?records().find(r=>String(r.id)===String(state.selected)):null;
 const base=current?related(current.id).map(x=>x.node):[];
 const baseLinks=current?related(current.id):[];
 const memoryLinks=memoryRelatedIds();
 const discoveredIds=memoryDiscoveredIds();
 const pool=base.concat(rows).filter(Boolean).filter(r=>!seen.has(String(r.id)));
 const scored=pool.map(r=>{
  const relation=baseLinks.find(x=>String(x.node.id)===String(r.id))||null;
  const connected=!!relation;
  const remembered=memoryLinks.has(String(r.id));
  const discovered=discoveredIds.has(String(r.id));
  let score=connected?10:0;
  if(remembered)score+=3;
  if(discovered)score+=2;
  if(current&&type(r)===type(current))score+=2;
  if(Array.isArray(r.tags)&&current&&Array.isArray(current.tags))score+=r.tags.filter(t=>current.tags.includes(t)).length;
  const reason=connected?discoveryReason(current,r,base):discovered?"DISCOVERED BEFORE":remembered?"RETURNING THREAD":discoveryReason(current,r,base);
  const relationLabel=relation?"connected here":"";
  const relationContext=relation?relationshipContext(relation.r):"";
  return {r,score,connected,remembered,discovered,reason,relationLabel,relationContext};
 }).sort((a,b)=>b.score-a.score);
 const out=[];const usedTypes=new Set();
 for(const x of scored){if(out.length>=3)break;if(!usedTypes.has(type(x.r))||x.connected){out.push(x);usedTypes.add(type(x.r));}}
 if(out.length<3)for(const x of scored){if(out.length>=3)break;if(!out.some(y=>String(y.r.id)===String(x.r.id)))out.push(x);}
 return out;
}
function discoveryAssociationMarkup(x){
 if(x.connected)return "<small>connected here</small>";
 if(x.remembered)return '<span class="world-kicker">RETURNING THREAD</span><small>A thread connected to something you noticed before.</small>';
 return '<span class="world-kicker">'+esc(x.reason||"UNEXPLORED")+"</span><small>Not an established connection yet. Follow only if it interests you.</small>";
}
function discoveryDepthData(r){
 const fields=[];
 const place=r&& (r.place||r.location||r.city||r.neighborhood);
 const date=r&& (r.date||r.release_date||r.moment_date||r.occurred_at||r.created_at);
 const source=r&&r.source;
 if(place)fields.push(["WHERE",String(place)]);
 if(date)fields.push(["WHEN",String(date)]);
 if(source)fields.push(["SOURCE",String(source)]);
 const tags=Array.isArray(r&&r.tags)?r.tags.map(function(x){return String(x).trim();}).filter(Boolean).slice(0,6):[];
 const symbols=Array.isArray(r&&r.symbols)?r.symbols.map(function(x){return String(x).trim();}).filter(Boolean).slice(0,6):[];
 if(tags.length)fields.push(["SIGNALS",tags.join(" · ")]);
 if(symbols.length)fields.push(["MOTIFS",symbols.join(" · ")]);
 const context=r&&r.context&&typeof r.context==="object"?r.context:null;
 if(context){
   Object.keys(context).filter(function(k){return !["notice","context"].includes(String(k).toLowerCase());}).slice(0,3).forEach(function(k){fields.push([String(k).replace(/_/g," ").toUpperCase(),String(context[k]??"")]);});
 }
 return fields.slice(0,7);
}
function discoveryDepthMarkup(r){
 const id=String(r&&r.id||"");
 if(!id)return "";
 const fields=discoveryDepthData(r);
 if(!fields.length)return "";
 const open=String(state.depthOpenFor||"")===id;
 const body=open?'<div class="world-depth-fields">'+fields.map(function(x){return '<span><b>'+esc(x[0])+'</b>'+esc(x[1])+'</span>';}).join("")+'</div>':"";
 return '<div class="world-discovery-depth" role="region" aria-label="Deeper record context"><button type="button" class="world-discovery-depth-toggle" data-depth-toggle="'+esc(id)+'" aria-expanded="'+(open?"true":"false")+'"><span class="world-kicker">'+(open?"CLOSE":"GO DEEPER")+'</span><strong>'+(open?"RECORD CONTEXT":"There is more here.")+'</strong><small>'+(open?"Existing record details, nothing added.":"Follow the evidence beneath the first impression.")+'</small></button>'+body+'</div>';
}
function curiosityMarkup(r){
 const id=String(r&&r.id||"");
 if(!id)return "";
 const links=related(id);
 const symbols=Array.isArray(r&&r.symbols)?r.symbols.filter(Boolean):[];
 if(!links.length&&!symbols.length)return "";
 let line="";
 if(symbols.length)line="A recurring motif appears here. Its meaning is not settled by this record.";
 else if(links.length>1)line="This record opens more than one thread. The connections may change what you notice here.";
 else line="There is another thread attached to this record. The connection is part of the evidence, not an answer.";
 return '<div class="world-curiosity" role="note"><span class="world-kicker">LOOK CLOSER</span><p>'+esc(line)+'</p></div>';
}
function gameMemory(){
 const api=window.ESCIE_GAME_GATEWAY;
 if(!api||typeof api.getMemory!=="function")return null;
 try{return api.getMemory()}catch(e){return null}
}
function gameUnlockedNodes(){const m=gameMemory();if(!m)return [];const keys=Array.isArray(m.world_unlocks)?m.world_unlocks.map(String).filter(x=>x.indexOf("query:")===0).map(x=>x.slice(6).toLowerCase()):[];if(!keys.length)return [];return records().map(r=>{const text=searchText(r);let score=0;keys.forEach(q=>{if(text.includes(q))score+=q.length>=6?3:1;if(String(title(r)).toLowerCase()===q)score+=8});return {r,score}}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,12).map(x=>x.r)}
function playableLayer(){
 const m=gameMemory();
 if(!m)return "";
 const discoveries=Array.isArray(m.discoveries)?m.discoveries:[];
 const unresolved=Array.isArray(m.unresolved)?m.unresolved:[];
 const items=Array.isArray(m.inventory)?m.inventory:[];
 const active=String(m.visited&&m.visited.length?m.visited[m.visited.length-1]:"");
 const parts=[];
 const unlocked=gameUnlockedNodes();
 parts.push('<div class="glass-eye-game-layer"><div><span class="world-kicker">PLAYABLE LAYER</span><h3>WHAT YOU FOUND IN THE GAME</h3><p>Your game memory can point back into the public world. It does not create canon; it only records your route and unresolved threads on this device.</p></div><div class="glass-eye-stats"><div><strong>'+esc(String(m.signals||0))+'</strong><span>SIGNAL</span></div><div><strong>'+esc(String(items.length))+'</strong><span>ITEMS</span></div><div><strong>'+esc(String(discoveries.length))+'</strong><span>DISCOVERIES</span></div><div><strong>'+esc(String(unresolved.length))+'</strong><span>UNRESOLVED</span></div></div>');
 if(active)parts.push('<div class="glass-eye-last"><span class="world-kicker">CURRENT GAME SCENE</span><button type="button" data-game-route="'+esc(active)+'">'+esc(active.replace(/-/g," ").toUpperCase())+' <svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></button></div>');
 if(unlocked.length)parts.push('<div class="world-kicker">UNLOCKED WORLD THREADS</div><div class="glass-eye-discovery">'+unlocked.map(r=>'<button type="button" data-node="'+esc(r.id)+'"><strong>'+esc(title(r))+'</strong><small>GAME UNLOCK · '+esc(type(r))+'</small></button>').join("")+'</div><p class="world-kicker">These are existing public-world records surfaced by your playable path. The game does not create or alter them.</p>');
 if(discoveries.length)parts.push('<div class="world-kicker">DISCOVERED THREADS</div><div class="glass-eye-discovery">'+discoveries.slice(-6).map(id=>'<button type="button" data-game-route="'+esc(id)+'"><strong>'+esc(String(id).replace(/^game-discovery-/,"").replace(/-/g," ").toUpperCase())+'</strong><small>PLAYER DISCOVERY · NOT CANONICAL PROOF</small></button>').join("")+'</div>');
 parts.push('<div class="glass-eye-actions"><button type="button" data-game-open>RETURN TO PLAYABLE LAYER</button></div></div>');
 return parts.join("");
}
function eyePanel(){
 const rows=filtered(),last=state.trail.length?records().find(r=>String(r.id)===String(state.trail[state.trail.length-1])):null,next=discovery(rows);
 const connected=next.filter(x=>x.connected);
 const wander=next.filter(x=>!x.connected);
 const button=x=>"<button type=\"button\" data-node=\""+esc(x.r.id)+"\"><strong>"+esc(title(x.r))+"</strong>"+discoveryAssociationMarkup(x)+"</button>";
 const follow=connected.length?"<div class=\"glass-eye-discovery-group\"><p>Places connected to where you are.</p><div class=\"glass-eye-discovery\">"+connected.map(button).join("")+"</div></div>":"";
 const roam=wander.length?"<div class=\"glass-eye-discovery-group\"><span class=\"world-kicker\">WANDER</span><p>These are nearby discoveries, not established connections.</p><div class=\"glass-eye-discovery\">"+wander.map(button).join("")+"</div></div>":"";
 return "<div id=\"glass-eye-world-panel\" role=\"region\" aria-label=\"The Glass Eye\" class=\"glass-eye-panel\"><div><span class=\"world-kicker\">GLASS EYE</span><h3>SEE · HEAR · FOLLOW · MISS · RETURN</h3><p>The audience eye. This is your side of the screen. Your path is remembered on this device, but it never becomes canon.</p></div>"+(last?"<div class=\"glass-eye-last\"><span class=\"world-kicker\">LAST SIGNAL</span><button type=\"button\" data-node=\""+esc(last.id)+"\">"+esc(title(last))+"</button></div>":"")+follow+roam+"<div class=\"glass-eye-actions\"><button type=\"button\" data-eye-clear>CLEAR MY PATH</button><button type=\"button\" data-eye-close>CLOSE EYE</button></div></div>";
}
function montrealRecord(){
 const rows=coll("ESCIE_LOCATIONS",[]).filter(r=>r&&String(r.visibility||"").toLowerCase()!=="withheld"&&r.public_disclosure!==false);
 return rows.find(r=>String(r.id||"").toLowerCase()==="montreal")||rows.find(r=>String(r.title||"").toUpperCase()==="MONTRÉAL")||null;
}
function homeNeighborhoods(){
 const locations=coll("ESCIE_LOCATIONS",[]);
 return ["little-italy","parc-extension","mile-end","rosemont"].map(id=>locations.find(r=>r&&String(r.id||"")===id)).filter(r=>r&&String(r.visibility||"").toLowerCase()!=="withheld"&&r.public_disclosure!==false);
}
const neighborhoodRooms={"parc-extension":["world-apartment","world-street-corner"],"little-italy":[]};
const roomNeighborhood={"world-apartment":"parc-extension","world-street-corner":"parc-extension","world-parc-extension":"parc-extension"};
function homeRooms(){
 const wanted=["little-italy","parc-extension"];
 const map=new Map(records().map(function(r){return [String(r.id),r];}));
 return wanted.map(function(id){return map.get(id);}).filter(function(r){return r&&isPublicWorldRecord(r);});
}
// Canonical World entry contracts: discovery-field node doors for people, places, moments, objects and art; deeper nodes for fragments, proof, bodies, archives and connections.
// Entry tone: Come in. Look around.
function worldLensMarkup(){
 const lensAttrs={objects:'data-world-layer="objects"',people:'data-world-layer="people"',places:'data-world-layer="places"',moments:'data-world-layer="moments"',fragments:'data-world-layer="fragments"',bodies:'data-world-layer="bodies"',proof:'data-world-layer="proof"',connections:'data-world-layer="connections"',archives:'data-world-layer="archives"'};
 const primary=[
  ["people","PEOPLE","people"],
  ["places","PLACES","place"],
  ["moments","MOMENTS","moment"],
  ["objects","OBJECTS","object"]
 ];
 const deeper=[
  ["fragments","FRAGMENTS","fragment"],
  ["proof","PROOF","proof"],
  ["bodies","BODIES","body"],
  ["connections","CONNECTIONS","connection"],
  ["archives","ARCHIVES","archives"]
 ];
 const layerHasRecords=function(layer){
   const map={people:"ESCIE_PEOPLE",places:"ESCIE_LOCATIONS",moments:"ESCIE_MOMENTS",objects:"ESCIE_OBJECTS",fragments:"ESCIE_FRAGMENTS",bodies:"ESCIE_BODIES",proof:"ESCIE_PROOF",connections:"ESCIE_PATHS",archives:"ESCIE_ARCHIVE"};
   return coll(map[layer],[]).some(function(r){return isPublicWorldRecord(r);});
 };
 const visiblePrimary=primary.filter(function(t){return layerHasRecords(t[0]);});
 const visibleDeeper=deeper.filter(function(t){return layerHasRecords(t[0]);});
 const advanced=state.exploreOpen;
 const door=(t,deep)=>'<button type="button" class="world-node-door '+(deep?"world-node-door-deeper":"")+'" '+lensAttrs[t[0]]+' aria-label="'+esc(t[1])+'">'+glyph(t[2],t[1])+'<span>'+esc(t[1])+'</span></button>';
 return '<div class="world-index-shell">'+
   '<div class="world-discovery-field" aria-label="World discovery field">'+
    '<span class="world-kicker">THE WORLD</span>'+
    '<div class="world-discovery-nodes">'+visiblePrimary.map(function(t){return door(t,false);}).join("")+
      '<a class="world-node-door world-node-door-art" href="#art" aria-label="ART">'+glyph("art","ART")+'<span>ART</span></a>'+
    '</div>'+
    (visibleDeeper.length?'<button type="button" class="world-index-toggle" data-world-explore aria-expanded="'+(advanced?"true":"false")+'"><span class="world-kicker">'+(advanced?"LOOK CLOSER":"DEEPER")+'</span><strong>'+(advanced?"CLOSE":"OPEN")+'</strong><span aria-hidden="true">'+(advanced?"−":"+")+'</span></button>':"")+
   '</div>'+
   (visibleDeeper.length?'<div class="world-discovery-field world-discovery-field-deeper"'+(advanced?"":" hidden")+' aria-label="Deeper World discovery field">'+
    '<span class="world-deeper-label">DEEPER</span>'+
    '<div class="world-discovery-nodes">'+visibleDeeper.map(function(t){return door(t,true);}).join("")+'</div>'+
   '</div>':"")+
  '</div>';
}
function lensRows(){
 const map={people:"ESCIE_PEOPLE",places:"ESCIE_LOCATIONS",moments:"ESCIE_MOMENTS",objects:"ESCIE_OBJECTS",fragments:"ESCIE_FRAGMENTS",bodies:"ESCIE_BODIES",proof:"ESCIE_PROOF",connections:"ESCIE_PATHS",archives:"ESCIE_ARCHIVE",path:"ESCIE_PATHS",timeline:"ESCIE_MOMENTS",symbols:"ESCIE_SYMBOLS",trails:"ESCIE_PATHS",trace:"ESCIE_PATHS"};
 const rows=state.layer==="atlas"?records():coll(map[state.layer],[]);
 const seenTitles=new Set();
 return rows.filter(function(r){
   if(!r||String(r.visibility||"").toLowerCase()==="withheld"||r.public_disclosure===false)return false;
   const key=title(r).toUpperCase();
   if(seenTitles.has(key))return false;
   seenTitles.add(key);return true;
 }).slice(0,60);
}
function atlasMarkup(){
 const rs=records();
 const home=rs.find(function(r){return String(r.id)==="world-montreal";})||montrealRecord()||{id:"world-montreal",type:"PLACE",title:"Montréal",description:"Home."};
 const homeId=String(home.id);
 const direct=related(homeId).map(function(x){return x.node;}).filter(Boolean);
 const pool=rs.filter(function(r){return String(r.id)!==homeId;});
 const score=function(r){
   const rel=related(r.id);
   const directHit=direct.some(function(x){return String(x.id)===String(r.id);});
   return (directHit?1000:0)+rel.length*10+(type(r)==="PLACE"?4:0);
 };
 const seenTitles=new Set();
 const nodes=pool.sort(function(a,b){return score(b)-score(a);}).filter(function(r){
   const key=title(r).toUpperCase();
   if(seenTitles.has(key))return false;
   seenTitles.add(key);return true;
 }).slice(0,8);
 const nodeMarkup=nodes.map(function(r,i){
   const rel=related(r.id).some(function(x){return String(x.node.id)===homeId;});
   return '<button type="button" class="world-atlas-node world-atlas-node-'+(i+1)+' '+(rel?"is-home-linked":"")+'" data-node="'+esc(r.id)+'"><span class="world-atlas-node-symbol" aria-hidden="true">'+glyph(({"PEOPLE":"people","PERSON":"people","PLACE":"place","LOCATION":"place","MOMENT":"moment","OBJECT":"object","FRAGMENT":"fragment","BODY":"body","BODIES":"body","PROOF":"proof","ART":"art","MUSIC":"music","ARCHIVE":"archives","ARCHIVES":"archives"}[type(r)]||"world"),type(r))+'</span><span><strong>'+esc(title(r))+'</strong><small>'+esc(type(r))+(rel?" · HOME LINK":"")+'</small></span></button>';
 }).join("");
 const directCount=direct.length;
 return '<section class="world-atlas" aria-label="World atlas"><div class="world-atlas-head"><div><span class="world-kicker">ATLAS // THE WORLD</span><h4>HOME IS A CENTER, NOT AN EDGE.</h4><p>Start with a place. Follow what is here.</p></div></div><div class="world-atlas-field"><div class="world-atlas-rings" aria-hidden="true"></div><button type="button" class="world-atlas-home" data-node="'+esc(homeId)+'"><span class="world-kicker">HOME</span><strong>MONTRÉAL</strong><small>'+(directCount?"Connected.":"Not connected yet.")+'</small></button>'+nodeMarkup+'</div><div class="world-atlas-foot"><span>CHOOSE ONE TO ENTER</span></div></section>';
}
function worldLensContent(){
 if(state.layer==="atlas")return atlasMarkup();
 if(state.layer==="trace")return traceView();
 const rows=lensRows();
 const header=cardImageMarkup(state.layer);
 const heading=header?'<div class="world-card-head">'+header+'<h3 data-no-translate class="record-identity">'+esc(String(state.layer).toUpperCase())+'</h3></div>':"";
 return '<div class="world-lens-content">'+heading+'<div class="world-list">'+(rows.length?rows.map(card).join(""):'<div class="world-empty">Nothing has been opened here yet.</div>')+'</div></div>';
}
function outsideWorldMarkup(){
 if(!state.outsideOpen)return "";
 const homeIds=new Set(["montreal","world-montreal","little-italy","parc-extension","mile-end","rosemont","world-parc-extension","world-apartment","world-street-corner"]);
 const places=records().filter(function(r){
   const k=String(type(r)).toUpperCase(),id=String(r.id||"").toLowerCase(),name=title(r).toLowerCase();
   if(!["PLACE","LOCATION"].includes(k)||homeIds.has(id))return false;
   return !name.includes("montréal")&&!name.includes("montreal");
 }).slice(0,8);
 const cards=places.length?places.map(function(r){
   return '<button type="button" class="world-outside-place" data-node="'+esc(r.id)+'"><span class="world-kicker">PLACE</span><strong>'+esc(title(r))+'</strong><small>'+esc(r.description||r.summary||"A place beyond Home.")+'</small><span aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></span></button>';
 }).join(""):'<div class="world-outside-empty"><span class="world-kicker">OPEN SPACE</span><p>The World does not end at Montréal. It simply has not been filled in here yet.</p><small>Places enter this threshold as they become part of the public World.</small></div>';
 return '<section class="world-outside-layer" aria-label="The world beyond Montréal"><div class="world-outside-head"><span class="world-kicker">BEYOND HOME</span><h4>THE WORLD OUTSIDE</h4><p>Montréal is where the World is entered from. It is not where the World ends.</p></div><div class="world-outside-places">'+cards+'</div></section>';
}
function worldHome(){ const returnWelcome=returnWelcomeMarkup(); rememberWorldReturn();
 const city=montrealRecord(),rooms=homeRooms();
 const roomCards=rooms.map(function(room){
   return '<button type="button" class="world-room" data-node="'+esc(room.id)+'"><span class="world-room-mark" aria-hidden="true"></span><div><span class="world-kicker">ROOM</span><strong>'+esc(title(room))+'</strong><p>'+esc(room.description||"A room in the Montréal home.")+'</p></div><span class="world-arrow" aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></span></button>';
 }).join("");
 const currentLayer=state.layer!=="atlas";
 const atlasActive=state.layer==="atlas";
 const outside=outsideWorldMarkup();
 const returnChange=returnChangeMarkup(); const contentChange=worldContentChangeMarkup(); const returnThread=worldReturnTrailMarkup(); rememberWorldSnapshot(); return '<div class="world-home">'+
   '<div class="world-home-intro"><span class="world-kicker">THE WORLD</span><h3>START HERE</h3><p>Montréal is home. Everything else is still the world.</p></div>'+worldNowMarkup()+returnWelcome+returnChange+contentChange+returnThread+
   (atlasActive?atlasMarkup():(currentLayer?worldLensContent():'<div class="world-home-house"><button type="button" class="world-home-city" data-node="world-montreal"><span class="world-kicker">HOME / PLACE</span><strong>'+esc(city&&city.title||"MONTRÉAL")+'</strong><p>WHERE HOME AND THE WORLD INTERTWINE.</p><span class="world-arrow" aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></span></button><div class="world-home-rooms"><div class="world-room-life-head"><span class="world-kicker">WHAT’S HERE</span><p>Look around first. People, places, moments, objects and art can enter through what is actually here.</p></div>'+(roomCards||'<span class="world-empty">Nothing has been opened yet.</span>')+'</div></div>'))+
   worldLensMarkup()+
   (currentLayer?'':'<button type="button" class="world-home-outside" data-outside-world aria-expanded="'+(state.outsideOpen?"true":"false")+'"><span class="world-kicker">WANDER</span><strong>'+(state.outsideOpen?"COME BACK INSIDE":"THE WORLD CONTINUES")+'</strong><p>'+(state.outsideOpen?"Return to Montréal home.":"Leave the immediate thread and see what exists beyond Home.")+'</p></button>'+outside)+
   (currentLayer?'':'<p class="world-home-note">The World gets deeper as you move through it. Nothing here asks you to solve it.</p>')+
 '</div>';
}
function mountWorld(){
 const container=$("world-container"); if(!container)return;
 container.classList.add("world-engine");
 function syncLiveState(){
   const live=window.ESCIE_WORLD_LIVE||{};
   container.dataset.worldLiveStatus=String(live.status||"OFFLINE").toLowerCase();
   if(live.data&&live.data.environment){
     const env=live.data.environment;
     container.dataset.worldWeather=String(env.weather||"UNKNOWN").toLowerCase();
     container.dataset.worldLight=String((env.visual_state&&env.visual_state.light)||env.daylight||"UNKNOWN").toLowerCase();
     container.dataset.worldSeason=String(env.season||"UNKNOWN").toLowerCase();
     container.dataset.worldSurface=String((env.visual_state&&env.visual_state.surface)||"NATURAL").toLowerCase();
   }
 }
 function syncWorldLayer(){
   let layer="home";
   if(state.street&&state.street.node)layer="street";
   else if(state.selected&&["world-apartment","world-street-corner","world-parc-extension"].includes(String(state.selected)))layer="room";
   else if(state.selected&&state.selected!=="world-montreal")layer="place";
   container.dataset.worldLayer=layer;
   const record=state.selected?records().find(function(r){return String(r.id)===String(state.selected);}):null;
   container.dataset.worldOntologyLayer=record?worldLayerFor(record):"EXISTENCE";
container.dataset.worldOntologyCoverage=record?worldLayerCoverage(record).join("|"):"EXISTENCE";
 const celestial=celestialContext();
 container.dataset.worldSun=celestial.sun;
 container.dataset.worldMoon=celestial.moon;
 container.dataset.worldStars=celestial.stars;
 container.dataset.worldSkyPhase=celestial.skyPhase;
 container.dataset.worldMoonIllumination=String(Math.round(celestial.moonIllumination*100));
 container.dataset.worldMoonlight=celestial.moonIllumination<.2?"LOW":celestial.moonIllumination<.65?"MEDIUM":"HIGH";
 container.dataset.worldCelestialLight=celestial.skyPhase==="NIGHT"?(celestial.moonIllumination<.2?"DARK":celestial.moonIllumination<.65?"MOONLIT":"BRIGHT_MOON"):(celestial.skyPhase==="DAWN"||celestial.skyPhase==="DUSK"?"TRANSITION":"DAYLIGHT");
 container.style.setProperty("--world-celestial-contrast",celestial.skyPhase==="NIGHT"?(celestial.moonIllumination<.2?".96":celestial.moonIllumination<.65?"1":"1.025"):(celestial.skyPhase==="DAWN"||celestial.skyPhase==="DUSK"?".985":"1.01"));
 }
 syncLiveState();
 loadTrail();
 window.ESCIE_WORLD_CLOCK_REFRESH=function(){refreshWorldClock(container);};
 refreshWorldClock(container);
 syncAttention(container);
 scheduleWorldRefresh(container);
 window.addEventListener("escie:world-state",function(){syncLiveState();draw();});
 const route=String(location.hash||"");
 const placeMatch=route.match(/(?:world-place=)([^&]+)/);
 const streetMatch=route.match(/(?:world-street=)([^&]+)/);
 const match=route.match(/(?:world-node=)([^&]+)/);
 state.selected=match?safeDecode(match[1]):null;
 if(streetMatch){
   const parts=safeDecode(streetMatch[1]).split(":");
   const placeId=parts.shift()||"";
   const streetId=parts.join(":");
   const place=records().find(function(r){return String(r.id)===String(placeId);})||(placeId==="montreal"?{id:"world-montreal",type:"PLACE",title:"Montréal",description:"Home."}:null);
   let district=place?String(title(place)).toUpperCase():"";
   let street=place?cityStreetNodes(district).find(function(x){return String(x.id)===String(streetId);}):null;
   if(place&&!street){district="DOWNTOWN";street=cityStreetNodes(district).find(function(x){return String(x.id)===String(streetId);});}
   if(place&&street){state.selected=String(place.id);state.street={placeId:String(place.id),node:street,district:district};}
 }
 if(placeMatch){
   const placeId=safeDecode(placeMatch[1]);
   const place=records().find(function(r){return String(r.id)===String(placeId);});
   if(place){state.selected=String(place.id);state.placeStreet={placeId:String(place.id),place:place,street:null};}
 }
 function attentionRecord(id){
 const key=String(id||"");if(!key)return {count:0,last:0};
 try{
  const raw=JSON.parse(localStorage.getItem("escie_world_attention")||"{}");
  if(raw&&typeof raw==="object"&&!Array.isArray(raw)&&raw[key])return raw[key];
  if(Array.isArray(raw)&&raw.includes(key))return {count:1,last:0};
 }catch(_e){}
 return {count:0,last:0};
}
function attentionMemory(id){return attentionRecord(id).count>0;}
function rememberAttention(id){
 const key=String(id||"");if(!key)return;
 try{
  const raw=JSON.parse(localStorage.getItem("escie_world_attention")||"{}");
  const data=raw&&typeof raw==="object"&&!Array.isArray(raw)?raw:{};
  const prev=attentionRecord(key);
  data[key]={count:Number(prev.count||0)+1,last:Date.now()};
  const keys=Object.keys(data);
  keys.slice(0,Math.max(0,keys.length-100)).forEach(function(k){delete data[k];});
  localStorage.setItem("escie_world_attention",JSON.stringify(data));
 }catch(_e){}
}
function syncAttention(container){
 const id=String(state.selected||"");
 const count=id?attentionRecord(id).count:0;
 if(container){
  container.dataset.worldAttention=count>1?"LOOK_AGAIN":count===1?"NOTICED_BEFORE":"UNNOTICED";
  container.dataset.worldAttentionCount=String(count);
 }
}
function attentionCue(id){
 const count=attentionRecord(id).count;
 if(count>1)return '<span class="world-attention-memory">LOOK AGAIN</span>';
 if(count===1)return '<span class="world-attention-memory">NOTICED BEFORE</span>';
 return "";
}
function draw(){
   syncWorldLayer();
   if(state.selected){
     const node=records().find(r=>String(r.id)===String(state.selected))||liveWorldNode(state.selected)||(
       String(state.selected)==="world-montreal"?{id:"world-montreal",type:"PLACE",title:"Montréal",description:"Home. The place where the World begins, without being the boundary of it."}:null
     );
     if(node){container.innerHTML=detail(node);hydratePlaceImages(container);focusDetail();restoreWorldFocus();syncAttention(container);return;}
     state.selected=null;
   }
   container.innerHTML=worldHome();
   hydratePlaceImages(container);
   const exploreButton=container.querySelector("[data-world-explore]");
   if(exploreButton){
     exploreButton.addEventListener("click",function(event){
       event.preventDefault();
       event.stopPropagation();
       state.exploreOpen=!state.exploreOpen;
       state.outsideOpen=false;
       if(!state.exploreOpen)state.layer="atlas";
       state.selected=null;
       history.replaceState(null,"","#world");
       draw();
     });
   }
   state.returningFrom=null;
   state.returnFlash=null;
 }
 window.__ESCIE_WORLD_DRAW=draw;
 container.addEventListener("click",function(event){
   const copyBtn=event.target.closest("[data-copy-node]");
   if(copyBtn){
     const url=location.href.split("#")[0]+"#world-node="+encodeURIComponent(String(state.selected||"world-montreal"));
     const done=function(ok){copyBtn.textContent=ok?"COPIED":"COPY FAILED";setTimeout(function(){copyBtn.textContent="Copy link";},2200);};
     if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(function(){done(true);},function(){done(false);});
     else done(false);
     return;
   }
   const searchBtn=event.target.closest("[data-focus-search]");
   if(searchBtn){
     let panel=container.querySelector(".world-search-panel");
     if(panel){panel.remove();return;}
     panel=document.createElement("div");panel.className="world-search-panel";
     panel.innerHTML='<label>Search places <input type="search" class="world-search-input" placeholder="Parc, Mile End, Rosemont…" autocomplete="off"></label><div class="world-search-results" role="listbox"></div>';
     searchBtn.closest(".world-detail-actions").after(panel);
     const input=panel.querySelector("input"),results=panel.querySelector(".world-search-results");
     const places=records().filter(function(r){return ["PLACE","LOCATION"].includes(String(type(r)).toUpperCase());});
     const paint=function(){
       const q=input.value.trim().toLowerCase();
       const hits=places.filter(function(r){return !q||searchText(r).includes(q);}).slice(0,12);
       results.innerHTML=hits.length?hits.map(function(r){return '<button type="button" data-node="'+esc(r.id)+'">'+esc(title(r))+'</button>';}).join(""):'<span class="world-empty">No place found.</span>';
     };
     input.addEventListener("input",paint);paint();input.focus();
     return;
   }
   state.focusDetailRequest=event.detail===0;
   state.focusRestoreRequest=false;
   const traceBack=event.target.closest("[data-trace-back]");
   if(traceBack){backtrackTrace();return;}
   const traceNode=event.target.closest("[data-trace-node]");
   if(traceNode){const id=traceNode.getAttribute("data-trace-node");if(id){if(state.focusDetailRequest)state.focusOrigin={nodeId:String(id)};openWorldNode(id,{preserveTrail:true});}return;}
   const traceClear=event.target.closest("[data-trace-clear]");
   if(traceClear){state.trail=[];state.visited=[];try{localStorage.removeItem("escie_world_trail");localStorage.removeItem("escie_world_visited")}catch(e){}draw();return;}
   const lens=event.target.closest("button[data-world-layer]");
   if(lens){
     state.layer=lens.getAttribute("data-world-layer")||"atlas";
     state.outsideOpen=false;
     state.selected=null;
     writeWorldHash("#world-layer="+encodeURIComponent(state.layer),"push");
     draw();
     return;
   }
   const outside=event.target.closest("[data-outside-world]");
   if(outside){
     state.outsideOpen=!state.outsideOpen;
     state.exploreOpen=false;
     state.moreOpen=false;
     state.layer="atlas";
     state.selected=null;
     history.replaceState(null,"","#world");
     draw();
     return;
   }
   const streetNode=event.target.closest("[data-street-id]");
   if(streetNode){
     const streetId=streetNode.getAttribute("data-street-id");
     const district=streetNode.getAttribute("data-street-district")||"";
     const placeId=state.selected&&records().find(function(r){return String(r.id)===String(state.selected);})?state.selected:null;
     const place=placeId?records().find(function(r){return String(r.id)===String(placeId);}):null;
     const targetPlace=place||records().find(function(r){return String(r.id)===String(district).toLowerCase();})||records().find(function(r){return String(r.id)===String(district);})||(String(district).toUpperCase()==="DOWNTOWN"?(records().find(function(r){return String(r.id)==="world-montreal";})||montrealRecord()):null);
     const street=cityStreetNodes(district).find(function(x){return String(x.id)===String(streetId);});
     if(targetPlace&&street){
       state.street={placeId:String(targetPlace.id),node:street,district:String(district).toUpperCase()};
       state.selected=String(targetPlace.id);
       remember("street:"+String(targetPlace.id)+":"+String(street.id));
       writeWorldHash("#world-street="+encodeURIComponent(String(targetPlace.id)+":"+String(street.id)),"push");
       draw();
       focusDetail();
     }
     return;
   }
   const streetReturn=event.target.closest("[data-street-return]");
   if(streetReturn){
     const placeId=streetReturn.getAttribute("data-street-return")||"";
     const streetId=streetReturn.getAttribute("data-street-id")||"";
     const place=records().find(function(r){return String(r.id)===String(placeId);});
     const street=place?cityStreetNodes(title(place)).find(function(x){return String(x.id)===String(streetId);}):null;
     if(place&&street){
       state.placeStreet=null;
       state.street={placeId:String(place.id),node:street};
       state.selected=String(place.id);
       writeWorldHash("#world-street="+encodeURIComponent(String(place.id)+":"+String(street.id)),"push");
       draw();
       focusDetail();
     }
     return;
   }
   const neighborhoodBack=event.target.closest("[data-neighborhood-id]");
   if(neighborhoodBack){
     const id=neighborhoodBack.getAttribute("data-neighborhood-id");
     state.street=null;
     if(id)openWorldNode(id);
     return;
   }
   const returnNode=event.target.closest("[data-return-node]");
   if(returnNode){
     const id=returnNode.getAttribute("data-return-node");
     const from=returnNode.getAttribute("data-return-from");
     if(id)returnToPlace(id,from);
     return;
   }
   const serendipityNode=event.target.closest("[data-serendipity-node]");
   if(serendipityNode){
     const id=serendipityNode.getAttribute("data-serendipity-node");
     if(id)openWorldNode(id,{preserveTrail:true});
     return;
   }
   const wanderWorld=event.target.closest("[data-wander-world]");
   if(wanderWorld){
     state.selected=null;state.street=null;state.placeStreet=null;state.roomOrigin=null;state.outsideOpen=true;state.exploreOpen=false;state.moreOpen=false;state.layer="atlas";history.replaceState(null,"","#world");draw();
     return;
   }
   const returnNew=event.target.closest("[data-return-new]");
   if(returnNew){
     const id=returnNew.getAttribute("data-return-new");
     if(id){state.outsideOpen=false;state.exploreOpen=false;openWorldNode(id,{preserveTrail:true});}
     return;
   }
   const returnThread=event.target.closest("[data-return-thread]");
   if(returnThread){
     const id=returnThread.getAttribute("data-return-thread");
     if(id){state.outsideOpen=false;state.exploreOpen=false;openWorldNode(id,{preserveTrail:true});}
     return;
   }
   const roomReturn=event.target.closest("[data-room-place-return]");
   if(roomReturn){
     const placeId=roomReturn.getAttribute("data-room-place-return")||"";
     const origin=state.roomOrigin;
     if(origin&&String(origin.placeId)===String(placeId)){state.selected=String(placeId);state.placeStreet=origin;state.roomOrigin=null;const streetHash=origin.street&&origin.street.id?"&world-place-street="+encodeURIComponent(String(origin.street.id)):"";writeWorldHash("#world-place="+encodeURIComponent(String(placeId))+streetHash,"replace");draw();focusDetail();}
     return;
   }
   const carouselArrow=event.target.closest("[data-carousel-dir]");
   if(carouselArrow){
     const region=carouselArrow.closest(".world-lens-region");
     const track=region?region.querySelector("[data-carousel-track]"):null;
     if(track){
       const slide=track.querySelector("button");
       const step=slide?slide.getBoundingClientRect().width+18:track.clientWidth*0.85;
       const reduce=typeof window.matchMedia==="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
       track.scrollBy({left:step*Number(carouselArrow.getAttribute("data-carousel-dir")||1),behavior:reduce?"auto":"smooth"});
       window.setTimeout(function(){
         const dots=region.querySelectorAll(".world-carousel-dots i");
         const index=Math.max(0,Math.min(dots.length-1,Math.round(track.scrollLeft/step)));
         dots.forEach(function(dot,i){dot.classList.toggle("is-active",i===index);});
       },reduce?0:350);
     }
     return;
   }
   const lensToggle=event.target.closest("[data-lens-toggle]");
   if(lensToggle){
     const id=lensToggle.getAttribute("data-lens-toggle")||"";
     const opening=!(state.eyeOpen&&String(state.revealedFor||"")===id);
     state.eyeOpen=opening;
     state.revealedFor=opening?id:null;
     if(opening)recordGlassEyeEvent("DISCOVERED",id);
     draw();
     const next=container.querySelector("[data-lens-toggle]");
     if(next&&typeof next.focus==="function"){try{next.focus({preventScroll:true});}catch(_e){next.focus();}}
     return;
   }
   const depthToggle=event.target.closest("[data-depth-toggle]");
   if(depthToggle){
     const id=depthToggle.getAttribute("data-depth-toggle")||"";
     const opening=state.depthOpenFor!==id;
     state.depthOpenFor=opening?id:null;
     if(opening)recordGlassEyeEvent("DISCOVERED",id);
     draw();
     focusDetail();
     return;
   }
   const node=event.target.closest("[data-node]");
   if(node){
     const id=node.getAttribute("data-node");
     if(state.focusDetailRequest)state.focusOrigin={nodeId:String(id||"")};
     if(state.street&&state.street.node){
       const streetPlace=streetPlaceRecords(records().find(function(r){return String(r.id)===String(state.street.placeId);})||{},state.street.node).find(function(r){return String(r.id)===String(id);});
       if(streetPlace){
         state.placeStreet={placeId:String(streetPlace.id),place:streetPlace,street:state.street.node};
         state.street=null;
         state.selected=String(streetPlace.id);
         writeWorldHash("#world-place="+encodeURIComponent(String(streetPlace.id)),"push");
         draw();
         focusDetail();
         return;
       }
     }
     if(id){
       if(state.placeStreet&&state.placeStreet.place&&roomContents(state.placeStreet.place).some(function(r){return String(r.id)===String(id);})){state.roomOrigin={placeId:String(state.placeStreet.place.id),place:state.placeStreet.place,street:state.placeStreet.street||null};}
       else if(["world-apartment","world-street-corner","world-parc-extension"].includes(String(state.selected))){const currentRoom=records().find(function(r){return String(r.id)===String(state.selected);});if(currentRoom&&roomContents(currentRoom).some(function(r){return String(r.id)===String(id);})){state.roomOrigin={placeId:String(currentRoom.id),place:currentRoom,street:null};}}
       else if(state.street){state.roomOrigin=null;}
       openWorldNode(id);
     }
     return;
   }
   if(event.target.closest("[data-close-node]")||event.target.closest("[data-outside-world]")){
     const restore=state.focusDetailRequest&&state.focusOrigin;
     state.selected=null;
     history.replaceState(null,"","#world");
     state.focusDetailRequest=false;
     state.focusRestoreRequest=!!restore;
     draw();
   }
 });
 function syncFromHash(){
   clearWorldTransition();
   state.focusDetailRequest=false;
   state.focusRestoreRequest=false;
   state.focusOrigin=null;
   state.exploreOpen=false;
   state.outsideOpen=false;
   state.moreOpen=false;
   state.eyeOpen=false;state.revealedFor=null;
   state.layer="atlas";
   const h=String(location.hash||"");
   const lm=h.match(/(?:world-layer=)([^&]+)/);
   if(lm){
     const wanted=safeDecode(lm[1]).toLowerCase();
     const knownLayers=["people","places","moments","objects","fragments","bodies","proof","connections","archives"];
     if(knownLayers.includes(wanted)){
       state.layer=wanted;
       state.selected=null;
       if(["fragments","proof","bodies","connections","archives"].includes(wanted))state.exploreOpen=true;
     }
   }
   const sm=h.match(/(?:world-street=)([^&]+)/);
   const pm=h.match(/(?:world-place=)([^&]+)/);
   const m=h.match(/(?:world-node=)([^&]+)/);
   const om=h.match(/(?:world-origin=)([^&]+)/);
   const osm=h.match(/(?:world-origin-street=)([^&]+)/);
   const psm=h.match(/(?:world-place-street=)([^&]+)/);
   state.street=null;
   state.roomOrigin=null;
   state.selected=pm?safeDecode(pm[1]):(m?safeDecode(m[1]):null);
   if(om&&state.selected){
     const origin=records().find(function(r){return String(r.id)===String(safeDecode(om[1]));});
     if(origin){
       const street= osm ? cityStreetNodes(origin).find(function(x){return String(x.id)===String(safeDecode(osm[1]));}) : null;
       state.roomOrigin={placeId:String(origin.id),place:origin,street:street||null};
       if(street)state.placeStreet={placeId:String(origin.id),place:origin,street:street};
     }
   }
   if(pm){const place=records().find(function(r){return String(r.id)===String(state.selected);});if(place){const street=psm?cityStreetNodes(title(place)).find(function(x){return String(x.id)===String(safeDecode(psm[1]));}):null;state.placeStreet={placeId:String(place.id),place:place,street:street||null};}}
   if(m&&om&&state.roomOrigin&&["world-apartment","world-street-corner","world-parc-extension"].includes(String(state.selected))){
     state.placeStreet=null;
   }
   if(sm){
     const parts=safeDecode(sm[1]).split(":");
     const placeId=parts.shift()||"";
     const streetId=parts.join(":");
     const place=records().find(function(r){return String(r.id)===String(placeId);})||(placeId==="montreal"?{id:"world-montreal",type:"PLACE",title:"Montréal",description:"Home."}:null);
     let district=place?String(title(place)).toUpperCase():"";
     let street=place?cityStreetNodes(district).find(function(x){return String(x.id)===String(streetId);}):null;
     if(place&&!street){district="DOWNTOWN";street=cityStreetNodes(district).find(function(x){return String(x.id)===String(streetId);});}
     if(place&&street){state.selected=String(place.id);state.street={placeId:String(place.id),node:street,district:district};}
   }
   if(state.selected&&records().some(function(r){return String(r.id)===String(state.selected);}))remember(state.selected);
   draw();
 }
 window.addEventListener("popstate",function(){syncFromHash();});
 window.addEventListener("hashchange",function(){syncFromHash();});
 // Street graph lazy-loads near #world / on deep link; re-resolve the
 // hash once it arrives so street deep links land selected.
 window.addEventListener("escie:world-city-loaded",function(){syncFromHash();});
 syncFromHash();
 draw();
}
if(typeof document!=="undefined"){
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mountWorld,{once:true});
 else mountWorld();
}
})();
