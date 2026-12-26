const test=require("node:test");
const assert=require("node:assert/strict");
const {negotiateContractVersion,isReadableDuringMigration}=require("../data/version-contract.js");
test("compatible contract versions negotiate when majors match",()=>{
  assert.deepEqual(negotiateContractVersion("1.4.0","1.2.0"),{compatible:true,producer:"1.4.0",consumer:"1.2.0",reason:"same-major"});
});
test("incompatible major versions are rejected",()=>{
  assert.deepEqual(negotiateContractVersion("2.0.0","1.4.0"),{compatible:false,producer:"2.0.0",consumer:"1.4.0",reason:"incompatible-major"});
});
test("malformed versions are rejected instead of guessed",()=>{
  assert.deepEqual(negotiateContractVersion("latest","1.0.0"),{compatible:false,producer:"latest",consumer:"1.0.0",reason:"invalid-version"});
});
test("missing versions are rejected closed",()=>{
  assert.deepEqual(negotiateContractVersion(null,"1.0.0"),{compatible:false,producer:null,consumer:"1.0.0",reason:"invalid-version"});
});
test("deprecated same-major version is readable inside an explicit migration window",()=>{
  assert.deepEqual(isReadableDuringMigration("1.1.0","1.4.0",{starts_at:"2026-12-01T00:00:00Z",expires_at:"2027-01-01T00:00:00Z"},"2026-12-26T12:00:00Z"),{readable:true,reason:"migration-window-open"});
});
test("deprecated version is rejected after migration window closes",()=>{
  assert.deepEqual(isReadableDuringMigration("1.1.0","1.4.0",{starts_at:"2026-12-01T00:00:00Z",expires_at:"2027-01-01T00:00:00Z"},"2027-01-01T00:00:00Z"),{readable:false,reason:"migration-window-closed"});
});
test("migration window cannot override a major-version break",()=>{
  assert.deepEqual(isReadableDuringMigration("2.0.0","1.4.0",{starts_at:"2026-12-01T00:00:00Z",expires_at:"2027-01-01T00:00:00Z"},"2026-12-26T12:00:00Z"),{readable:false,reason:"incompatible-major"});
});
test("invalid migration windows fail closed",()=>{
  assert.deepEqual(isReadableDuringMigration("1.1.0","1.4.0",{starts_at:"2027-01-01T00:00:00Z",expires_at:"2026-12-01T00:00:00Z"},"2026-12-26T12:00:00Z"),{readable:false,reason:"invalid-migration-window"});
});
