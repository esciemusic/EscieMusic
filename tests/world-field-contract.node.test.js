const fs=require("fs");
const assert=require("assert");
const src=fs.readFileSync("world-engine.js","utf8");
function assertNo(re,m){assert(!re.test(src),m)}
assert(src.includes("world-discovery-field"),"World must expose a discovery field rather than a navigation bar");
assert(src.includes("world-node-door"),"World discovery controls must be node doors");
assertNo(/role="tablist"/,"World must not model its conceptual layers as tab navigation");
assertNo(/role="tab"/,"World must not expose tab semantics for its conceptual layers");
assertNo(/aria-selected=/,"World node doors must not expose selected-tab semantics");
assert(src.includes("PEOPLE")&&src.includes("PLACES")&&src.includes("MOMENTS")&&src.includes("OBJECTS"),"World must expose the canonical Level 2 layer nodes");
assert(src.includes("FRAGMENTS")&&src.includes("PROOF")&&src.includes("BODIES")&&src.includes("ARCHIVES")&&src.includes("CONNECTIONS"),"World must expose the canonical deeper layer nodes");
assert(src.includes("ATLAS // THE WORLD"),"World atlas must remain the spatial center");
console.log("ESCIE WORLD FIELD CONTRACT: PASS");
