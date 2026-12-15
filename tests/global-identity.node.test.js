const test=require("node:test");
const assert=require("node:assert/strict");

test("Global identity envelope is present on normalized ESCIE records",()=>{
  const {normalizeEscieRecord,validateEscieRecord}=require("../data/record-contract.js");
  const record=normalizeEscieRecord({id:"person-a",type:"person",title:"Person A"});

  assert.equal(record.entity_id,"person-a");
  assert.equal(record.canonical_owner,"ESCIE_MUSIC");
  assert.equal(record.version,"1.0.0");
  assert.ok(record.created_at);
  assert.ok(record.updated_at);

  const result=validateEscieRecord(record);
  assert.equal(result.ok,true);
});

test("Global identity envelope preserves explicit cross-project identity",()=>{
  const {normalizeEscieRecord}=require("../data/record-contract.js");
  const record=normalizeEscieRecord({
    id:"local-a",
    type:"person",
    entity_id:"escie:person:abc",
    canonical_owner:"EVERYBODY",
    version:"2.1.0",
    created_at:"2026-12-01T00:00:00.000Z",
    updated_at:"2026-12-02T00:00:00.000Z"
  });

  assert.equal(record.entity_id,"escie:person:abc");
  assert.equal(record.canonical_owner,"EVERYBODY");
  assert.equal(record.version,"2.1.0");
  assert.equal(record.created_at,"2026-12-01T00:00:00.000Z");
  assert.equal(record.updated_at,"2026-12-02T00:00:00.000Z");
});
