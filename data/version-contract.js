/* ESCIE GLOBAL CONTRACT VERSION NEGOTIATION
 * Cross-project consumers fail closed on malformed or incompatible MAJOR versions.
 * MINOR/PATCH differences remain readable within the same MAJOR.
 * Deprecated same-MAJOR versions may be readable only during an explicit,
 * bounded migration window. No automatic migration is performed.
 */
const VERSION_PATTERN=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
function parseContractVersion(value){
  if(typeof value!=="string"||!VERSION_PATTERN.test(value)) return null;
  const parts=value.split(".").map(Number);
  return {major:parts[0],minor:parts[1],patch:parts[2]};
}
function negotiateContractVersion(producerVersion,consumerVersion){
  const producer=parseContractVersion(producerVersion);
  const consumer=parseContractVersion(consumerVersion);
  if(!producer||!consumer) return {compatible:false,producer:producerVersion??null,consumer:consumerVersion??null,reason:"invalid-version"};
  if(producer.major!==consumer.major) return {compatible:false,producer:producerVersion,consumer:consumerVersion,reason:"incompatible-major"};
  return {compatible:true,producer:producerVersion,consumer:consumerVersion,reason:"same-major"};
}
function isReadableDuringMigration(deprecatedVersion,currentVersion,window,at){
  const deprecated=parseContractVersion(deprecatedVersion);
  const current=parseContractVersion(currentVersion);
  if(!deprecated||!current) return {readable:false,reason:"invalid-version"};
  if(deprecated.major!==current.major) return {readable:false,reason:"incompatible-major"};
  if(!window||typeof window.starts_at!=="string"||typeof window.expires_at!=="string"||typeof at!=="string") return {readable:false,reason:"invalid-migration-window"};
  const starts=Date.parse(window.starts_at);
  const expires=Date.parse(window.expires_at);
  const observed=Date.parse(at);
  if(!Number.isFinite(starts)||!Number.isFinite(expires)||!Number.isFinite(observed)||expires<=starts) return {readable:false,reason:"invalid-migration-window"};
  if(observed<starts||observed>=expires) return {readable:false,reason:"migration-window-closed"};
  return {readable:true,reason:"migration-window-open"};
}
if(typeof window!=="undefined"){
  window.parseContractVersion=parseContractVersion;
  window.negotiateContractVersion=negotiateContractVersion;
  window.isReadableDuringMigration=isReadableDuringMigration;
}
if(typeof module!=="undefined"&&module.exports) module.exports={parseContractVersion,negotiateContractVersion,isReadableDuringMigration};
