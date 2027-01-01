/*
 * ESCIE PRIVATE RELEASE INJECTOR
 *
 * Reads ESCIE_RELEASE_QUEUE_JSON from the GitHub Actions environment.
 * Only records explicitly marked released are written into the Pages artifact.
 * The queue never belongs in the public repository.
 * Emitted tracks are rebuilt from a field allowlist: any other field on a
 * queue record (notes, lyrics, internal ids, unreleased metadata riding
 * along on a released track) is stripped, never published verbatim.
 * Adding a public field is a deliberate change to the allowlist below.
 *
 * Drop projection (locked 2026-12-31): Central holds only title / cover /
 * date / Audiomack ID / YouTube ID / Spotify link / approval. A released
 * record contributes a public drop only when approval is explicit, the
 * date is not in the future, and at least one platform ID is well-formed.
 * Audiomack embed = LISTEN, YouTube embed = WATCH; counts are never
 * stored or emitted here — they come from the platforms or stay hidden.
 * Schema: DROP_INFRA.md. Browser gate: drop-projection.js (same rules).
 */
const fs=require("fs");
const raw=process.env.ESCIE_RELEASE_QUEUE_JSON||"";
const output="data/release-runtime.js";
if(!raw.trim()) console.log("Release injector: no private queue supplied; emitting empty public release runtime.");
function fail(message){throw new Error("Release injector: "+message);}
let queue={tracks:[]};
if(raw.trim()){
  try{queue=JSON.parse(raw);}catch(error){fail("ESCIE_RELEASE_QUEUE_JSON is not valid JSON");}
}
if(!queue||typeof queue!=="object"||!Array.isArray(queue.tracks)) fail("queue must be an object with a tracks array");
const allowedStatuses=new Set(["locked","released"]);
queue.tracks.forEach(track=>{
  if(!track||typeof track!=="object") fail("every queue entry must be an object");
  if(!track.id) fail("every queue entry requires an id");
  if(!allowedStatuses.has(String(track.release_status||"").toLowerCase())) fail("invalid release_status for "+track.id);
});
const released=queue.tracks.filter(track=>track&&String(track.release_status).toLowerCase()==="released");
const seen=new Set();
released.forEach(track=>{
  if(seen.has(track.id)) fail("duplicate released track id: "+track.id);
  seen.add(track.id);
  if(!track.title||!track.number||!track.role) fail("released track requires id, number, title and role: "+track.id);
  ["id","number","title","role","project"].forEach(field=>{
    const value=track[field];
    if(!(typeof value==="string"&&value.trim())&&!(typeof value==="number"&&Number.isFinite(value))) fail("released track field must be a string or number: "+track.id+" "+field);
  });
  if(track.published!==true) fail("released track must be published: "+track.id);
  if(track.visibility!=="public") fail("released track must be public: "+track.id);
  if(track.status&& !["development","active","published","archived","silence"].includes(String(track.status).toLowerCase())) fail("invalid status: "+track.id);
  if(!track.project) fail("released track requires a project: "+track.id);
});
released.sort((a,b)=>String(a.number||"").localeCompare(String(b.number||""),undefined,{numeric:true}));

/* Public projection: allowlist only, type-checked. Everything else on the
 * private queue record stays private. No audio requirement yet: the media
 * schema is undecided, so a released record without audio still emits. */
function publicString(value){
  if(typeof value==="string"&&value.trim()) return value;
  if(typeof value==="number"&&Number.isFinite(value)) return String(value);
  return undefined;
}
function publicStringList(value){
  if(!Array.isArray(value)) return undefined;
  const list=value.map(publicString).filter(Boolean);
  return list.length?list:undefined;
}
function publicURL(value){
  const raw=typeof value==="string"?value.trim():"";
  if(!raw) return undefined;
  if(raw.startsWith("/")&&!raw.startsWith("//")) return raw;
  try{
    const parsed=new URL(raw);
    return ["http:","https:"].includes(parsed.protocol)?parsed.href:undefined;
  }catch(error){return undefined;}
}
function publicMedia(value){
  if(!Array.isArray(value)) return undefined;
  const media=value.map(item=>{
    if(typeof item==="string"){
      const url=publicURL(item);
      return url?{url}:null;
    }
    if(!item||typeof item!=="object") return null;
    const url=publicURL(item.url||item.src||item.href||item.embed||item.asset);
    if(!url) return null;
    const out={url};
    const id=publicString(item.id); if(id) out.id=id;
    ["type","kind"].forEach(field=>{
      const kind=publicString(item[field]);
      if(kind) out[field]=kind.toLowerCase();
    });
    ["title","label","caption","alt"].forEach(field=>{
      const text=publicString(item[field]);
      if(text) out[field]=text;
    });
    const poster=publicURL(item.poster);
    if(poster) out.poster=poster;
    return out;
  }).filter(Boolean);
  return media.length?media:undefined;
}
/* Approved-drop projection: mirror of drop-projection.js normalizeDrop.
   Fail-closed: unapproved, future-dated, or ID-less drops emit nothing. */
function publicDrop(track){
  if(!(track.approval===true||track.approval==="approved")) return undefined;
  const title=publicString(track.title);
  const date=publicString(track.date||track.release_date);
  if(!title||!date||!/^\d{4}-\d{2}-\d{2}$/.test(date)) return undefined;
  if(date>new Date().toISOString().slice(0,10)) return undefined;
  let audiomackId=publicString(track.audiomack_id||track.audiomackId)||"";
  let youtubeId=publicString(track.youtube_id||track.youtubeId)||"";
  if(audiomackId&&!/^[a-z0-9][a-z0-9_-]*\/[a-z0-9][a-z0-9_-]*$/i.test(audiomackId)) audiomackId="";
  if(youtubeId&&!/^[A-Za-z0-9_-]{11}$/.test(youtubeId)) youtubeId="";
  if(!audiomackId&&!youtubeId) return undefined;
  const drop={title,date,approval:true};
  const coverRaw=publicString(track.cover||track.cover_url);
  if(coverRaw){
    const cover=coverRaw.startsWith("/")&&!coverRaw.startsWith("//")?coverRaw:(()=>{try{const u=new URL(coverRaw);return u.protocol==="https:"?u.href:undefined;}catch(error){return undefined;}})();
    if(cover) drop.cover=cover;
  }
  if(audiomackId) drop.audiomack_id=audiomackId.toLowerCase();
  if(youtubeId) drop.youtube_id=youtubeId;
  const spotifyRaw=publicString(track.spotify_url||track.spotify);
  if(spotifyRaw){
    try{
      const u=new URL(spotifyRaw);
      if(u.protocol==="https:"&&u.hostname==="open.spotify.com"&&/^\/(track|album|playlist|artist)\/[A-Za-z0-9]+/.test(u.pathname)) drop.spotify_url=u.href;
    }catch(error){/* invalid Spotify link is dropped, never emitted */}
  }
  return drop;
}

function publicTrack(track){
  const out={
    id:String(track.id),
    type:"music",
    number:String(track.number),
    title:String(track.title),
    role:String(track.role),
    project:String(track.project),
    published:true,
    visibility:"public",
    release_status:"released"
  };
  if(track.status) out.status=String(track.status).toLowerCase();
  ["description","summary","release_date","date","date_start","date_end","certainty"].forEach(field=>{
    const text=publicString(track[field]);
    if(text) out[field]=text;
  });
  ["tags","locations","symbols","people"].forEach(field=>{
    const list=publicStringList(track[field]);
    if(list) out[field]=list;
  });
  const media=publicMedia(track.media);
  if(media) out.media=media;
  const drop=publicDrop(track);
  if(drop) Object.assign(out,drop);
  return out;
}

const projectStructures={};
const projects=[];
released.forEach(track=>{
  if(!projectStructures[track.project]) projectStructures[track.project]=[];
  if(!projects.some(project=>project.id===track.project)){
    projects.push({id:String(track.project),title:publicString(track.project_title)||String(track.project),type:"project",status:"active",published:true,release_mode:"progressive",visibility:"public",description:publicString(track.project_description)||"",structure:[]});
  }
  projectStructures[track.project].push({number:track.number,title:track.title,role:track.role,trackId:track.id});
});
const relationships=released.map(track=>({id:"rel-"+track.project+"-contains-"+track.id.replace(/[^a-z0-9]+/gi,"-").replace(/^-|-$/g,""),from:track.project,type:"contains",to:track.id,status:"active",confidence:"verified",canonical_status:"canonical",visibility:"public",public_disclosure:true}));
const payload="/* GENERATED — public released subset only. */\n"+
"const ESCIE_RELEASE_RUNTIME="+JSON.stringify({music:released.map(publicTrack),drops:released.map(publicDrop).filter(Boolean).sort((a,b)=>b.date.localeCompare(a.date)),relationships,projectStructures,projects})+";\n"+
"if(typeof window!==\"undefined\")window.ESCIE_RELEASE_RUNTIME=ESCIE_RELEASE_RUNTIME;\n"+
"if(typeof module!==\"undefined\"&&module.exports)module.exports=ESCIE_RELEASE_RUNTIME;\n";
fs.writeFileSync(output,payload,{encoding:"utf8"});
console.log("Release injector: "+released.length+" transmitted record(s), "+released.map(publicDrop).filter(Boolean).length+" approved drop(s) emitted.");
