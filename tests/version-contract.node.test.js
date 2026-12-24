const test=require("node:test");
const assert=require("node:assert/strict");

test("compatible contract versions negotiate when majors match",()=>{
  const {negotiateContractVersion}=require("../data/version-contract.js");
  assert.deepEqual(
    negotiateContractVersion("1.4.0","1.2.0"),
    {compatible:true,producer:"1.4.0",consumer:"1.2.0",reason:"same-major"}
  );
});

test("incompatible major versions are rejected",()=>{
  const {negotiateContractVersion}=require("../data/version-contract.js");
  assert.deepEqual(
    negotiateContractVersion("2.0.0","1.4.0"),
    {compatible:false,producer:"2.0.0",consumer:"1.4.0",reason:"incompatible-major"}
  );
});

test("malformed versions are rejected instead of guessed",()=>{
  const {negotiateContractVersion}=require("../data/version-contract.js");
  assert.deepEqual(
    negotiateContractVersion("latest","1.0.0"),
    {compatible:false,producer:"latest",consumer:"1.0.0",reason:"invalid-version"}
  );
});

test("missing versions are rejected closed",()=>{
  const {negotiateContractVersion}=require("../data/version-contract.js");
  assert.deepEqual(
    negotiateContractVersion(null,"1.0.0"),
    {compatible:false,producer:null,consumer:"1.0.0",reason:"invalid-version"}
  );
});
