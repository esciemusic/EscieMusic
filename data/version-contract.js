/* ESCIE GLOBAL CONTRACT VERSION NEGOTIATION
 * Cross-project consumers fail closed on malformed or incompatible MAJOR versions.
 * MINOR/PATCH differences remain readable within the same MAJOR.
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
  if(!producer||!consumer){
    return {compatible:false,producer:producerVersion??null,consumer:consumerVersion??null,reason:"invalid-version"};
  }
  if(producer.major!==consumer.major){
    return {compatible:false,producer:producerVersion,consumer:consumerVersion,reason:"incompatible-major"};
  }
  return {compatible:true,producer:producerVersion,consumer:consumerVersion,reason:"same-major"};
}

if(typeof window!=="undefined"){
  window.parseContractVersion=parseContractVersion;
  window.negotiateContractVersion=negotiateContractVersion;
}
if(typeof module!=="undefined"&&module.exports){
  module.exports={parseContractVersion,negotiateContractVersion};
}
