/* ESCIE RECORD CONTRACT
 * One reusable metadata shape for every record type.
 * Empty arrays are intentional: absence of data is not permission to invent it.
 *
 * GLOBAL IDENTITY:
 * Every cross-project record is representable by entity_id,
 * entity_type/type, canonical_owner, status, version,
 * created_at and updated_at. Legacy records may derive
 * entity_id from id and owner from this public system until
 * an explicit cross-project identity is supplied.
 */
const ESCIE_RECORD_CONTRACT={
  version:"1.4.0",
  identity_contract_version:"1.0.0",
  canonical_owner:"ESCIE_MUSIC",
  visibilities:["public","private","withheld","limited"],
  statuses:["development","active","published","archived","silence"],
  release_statuses:["locked","released"],
  release_modes:["progressive"],
  fields:[
    "id","entity_id","type","entity_type","canonical_owner","version","created_at","updated_at",
    "title","description","status","visibility","published",
    "certainty","knowledge",
    "date","date_start","date_end",
    "people","locations","media","evidence","symbols","tags",
    "relationships","related_content","project","parent","source",
    "origin","transformation","archive_state","release_status","release_mode",
    "episode","scene","conditions","interactions","discoveries","questions","player_state","provenance",
    "game_id","game_version","player_visible","canonical_write"
  ]
};

function normalizeEscieRecord(record,type){
  if(!record||typeof record!=="object") return null;
  const normalized=Object.assign({},record);
  normalized.id=record.id||record.recordId||null;
  normalized.entity_id=record.entity_id||record.id||record.recordId||null;
  normalized.type=record.type||record.entity_type||type||"record";
  normalized.entity_type=record.entity_type||normalized.type;
  normalized.canonical_owner=record.canonical_owner||ESCIE_RECORD_CONTRACT.canonical_owner;
  normalized.version=record.version||"1.0.0";
  normalized.created_at=record.created_at||new Date().toISOString();
  normalized.updated_at=record.updated_at||normalized.created_at;
  normalized.title=record.title||record.name||"UNTITLED";
  normalized.description=record.description||"";
  normalized.visibility=record.visibility||"withheld"; // fail-closed: absent visibility is never public
  normalized.status=record.status||"development";
  normalized.published=record.published===true;
  normalized.visibility=String(normalized.visibility).toLowerCase();
  normalized.status=String(normalized.status).toLowerCase();
  normalized.certainty=record.certainty||null;
  normalized.knowledge=record.knowledge||null;
  normalized.date=record.date||null;
  normalized.date_start=record.date_start||null;
  normalized.date_end=record.date_end||null;
  normalized.project=record.project||null;
  normalized.parent=record.parent||null;
  normalized.source=record.source||null;
  normalized.origin=record.origin||null;
  normalized.transformation=record.transformation||null;
  normalized.archive_state=record.archive_state||null;
  normalized.release_status=record.release_status ? String(record.release_status).toLowerCase() : null;
  normalized.release_mode=record.release_mode ? String(record.release_mode).toLowerCase() : null;
  normalized.episode=record.episode||null;
  normalized.scene=record.scene||null;
  normalized.conditions=Array.isArray(record.conditions)?record.conditions:[];
  normalized.interactions=Array.isArray(record.interactions)?record.interactions:[];
  normalized.discoveries=Array.isArray(record.discoveries)?record.discoveries:[];
  normalized.questions=Array.isArray(record.questions)?record.questions:[];
  normalized.player_state=record.player_state||null;
  normalized.provenance=record.provenance||null;
  normalized.game_id=record.game_id||null;
  normalized.game_version=record.game_version||null;
  normalized.player_visible=record.player_visible===true; // fail-closed: explicit opt-in only
  normalized.canonical_write=record.canonical_write===true;
  normalized.people=Array.isArray(record.people)?record.people:[];
  normalized.locations=Array.isArray(record.locations)?record.locations:[];
  normalized.media=Array.isArray(record.media)?record.media:[];
  normalized.evidence=Array.isArray(record.evidence)?record.evidence:[];
  normalized.symbols=Array.isArray(record.symbols)?record.symbols:[];
  normalized.tags=Array.isArray(record.tags)?record.tags:[];
  normalized.relationships=Array.isArray(record.relationships)?record.relationships:[];
  normalized.related_content=Array.isArray(record.related_content)?record.related_content:[];
  return normalized;
}

function validateEscieRecord(record){
  const errors=[];
  const warnings=[];
  if(!record||typeof record!=="object") return {ok:false,errors:["record is not an object"],warnings:[]};
  if(!record.id) errors.push("missing id");
  if(!record.entity_id) errors.push("missing entity_id");
  if(!record.canonical_owner) errors.push("missing canonical_owner");
  if(!record.version) errors.push("missing version");
  if(!record.created_at) errors.push("missing created_at");
  if(!record.updated_at) errors.push("missing updated_at");
  if(!record.title||record.title==="UNTITLED") warnings.push("missing title");
  if(!ESCIE_RECORD_CONTRACT.visibilities.includes(String(record.visibility||"").toLowerCase())) warnings.push("missing or unknown visibility (treated as withheld): "+record.visibility);
  if(!ESCIE_RECORD_CONTRACT.statuses.includes(String(record.status||"development").toLowerCase())) warnings.push("unknown status: "+record.status);
  if(record.release_status && !ESCIE_RECORD_CONTRACT.release_statuses.includes(String(record.release_status).toLowerCase())) errors.push("unknown release_status: "+record.release_status);
  if(record.release_mode && !ESCIE_RECORD_CONTRACT.release_modes.includes(String(record.release_mode).toLowerCase())) errors.push("unknown release_mode: "+record.release_mode);
  if(String(record.release_mode||"").toLowerCase()==="progressive" && record.type!=="project") warnings.push("progressive release_mode is normally reserved for project records");
  ["people","locations","media","evidence","symbols","tags","relationships","related_content","conditions","interactions","discoveries","questions"].forEach(key=>{if(!Array.isArray(record[key])) errors.push(key+" must be an array");});
  if(Array.isArray(record.media)){
    record.media.forEach((item,index)=>{
      if(typeof item==="string"){
        if(!item.trim()) warnings.push("media["+index+"] is empty");
        return;
      }
      if(!item||typeof item!=="object"){
        errors.push("media["+index+"] must be an object or URL string");
        return;
      }
      const url=item.url||item.src||item.href||item.embed;
      if(!url) errors.push("media["+index+"] is missing a URL");
      const type=String(item.type||item.kind||"").toLowerCase();
      if(type&&!["audio","video","image","photo","iframe","embed"].includes(type)){
        errors.push("media["+index+"] has unsupported type: "+type);
      }
    });
  }
  return {ok:errors.length===0,errors,warnings};
}

if(typeof window!=="undefined"){
  window.ESCIE_RECORD_CONTRACT=ESCIE_RECORD_CONTRACT;
  window.normalizeEscieRecord=normalizeEscieRecord;
  window.validateEscieRecord=validateEscieRecord;
}
if(typeof module!=="undefined"&&module.exports){
  module.exports={ESCIE_RECORD_CONTRACT,normalizeEscieRecord,validateEscieRecord};
}