const test=require("node:test");
const assert=require("node:assert/strict");
const {GLOBAL_COMPATIBILITY_MATRIX,assertGlobalCompatibility}=require("../data/global-compatibility-matrix.js");

test("all currently verified projects use the same global identity contract major",()=>{
  assert.ok(GLOBAL_COMPATIBILITY_MATRIX.length>=4);
  for(const entry of GLOBAL_COMPATIBILITY_MATRIX){
    assert.equal(entry.identity_contract_version,"1.0.0");
    assert.equal(assertGlobalCompatibility(entry.identity_contract_version,"1.0.0").compatible,true);
  }
});

test("the matrix is explicit about project ownership and evidence",()=>{
  const owners=new Set(GLOBAL_COMPATIBILITY_MATRIX.map(x=>x.canonical_owner));
  assert.deepEqual([...owners].sort(),["COD_ENCRYPTED","EMPTYHELL","ESCIE_CENTRAL","ESCIE_MUSIC"]);
  for(const entry of GLOBAL_COMPATIBILITY_MATRIX){
    assert.match(entry.evidence, /^.+#.+$/);
  }
});

test("an incompatible future major fails closed",()=>{
  assert.deepEqual(
    assertGlobalCompatibility("2.0.0","1.0.0"),
    {compatible:false,reason:"incompatible-major"}
  );
});

test("malformed or missing contract versions fail closed",()=>{
  assert.deepEqual(
    assertGlobalCompatibility("latest","1.0.0"),
    {compatible:false,reason:"invalid-version"}
  );
  assert.deepEqual(
    assertGlobalCompatibility(null,"1.0.0"),
    {compatible:false,reason:"invalid-version"}
  );
});
