const VERSION_PATTERN=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

function parse(value){
  if(typeof value!=="string"||!VERSION_PATTERN.test(value)) return null;
  const [major,minor,patch]=value.split(".").map(Number);
  return {major,minor,patch};
}

function assertGlobalCompatibility(producerVersion,consumerVersion){
  const producer=parse(producerVersion);
  const consumer=parse(consumerVersion);
  if(!producer||!consumer) return {compatible:false,reason:"invalid-version"};
  if(producer.major!==consumer.major) return {compatible:false,reason:"incompatible-major"};
  return {compatible:true,reason:"same-major"};
}

/*
 * Evidence snapshot for the verified project-local identity envelopes.
 * This is a compatibility manifest, not a shared runtime registry/database.
 * Refresh when a project's identity_contract_version changes.
 */
const GLOBAL_COMPATIBILITY_MATRIX=Object.freeze([
  Object.freeze({project:"ESCIE_MUSIC",canonical_owner:"ESCIE_MUSIC",identity_contract_version:"1.0.0",evidence:"data/record-contract.js#identity_contract_version"}),
  Object.freeze({project:"ESCIE_CENTRAL",canonical_owner:"ESCIE_CENTRAL",identity_contract_version:"1.0.0",evidence:"schema/record.schema.json#identity_contract_version"}),
  Object.freeze({project:"EMPTYHELL",canonical_owner:"EMPTYHELL",identity_contract_version:"1.0.0",evidence:"src/contracts/global-identity.js#IDENTITY_CONTRACT_VERSION"}),
  Object.freeze({project:"COD_ENCRYPTED",canonical_owner:"COD_ENCRYPTED",identity_contract_version:"1.0.0",evidence:"helpers/globalIdentity.tsx#IDENTITY_CONTRACT_VERSION"})
]);

if(typeof module!=="undefined"&&module.exports){
  module.exports={GLOBAL_COMPATIBILITY_MATRIX,assertGlobalCompatibility};
}
