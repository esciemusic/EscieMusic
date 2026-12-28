const build = require("../publishing/build.js");
const validate = require("../publishing/validate.js");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const publicRecords = build.buildPublicRecords([
  { id: "public-a", type: "art", title: "Public A", published: true, visibility: "public" },
  { id: "private-a", type: "art", title: "Private A", published: true, visibility: "private" },
  { id: "limited-a", type: "art", title: "Limited A", published: true, visibility: "limited" },
  { id: "draft-a", type: "art", title: "Draft A", published: false, visibility: "public" },
  { id: "implicit-a", type: "art", title: "Implicit A", visibility: "public" }
]);

assert(publicRecords.length === 1, "Public build filtering failed.");
assert(publicRecords[0].id === "public-a", "Unexpected non-public record survived filtering.");

const duplicateBuild = {
  records: [
    { id: "duplicate-a", data: { id: "duplicate-a", type: "art", title: "One", published: true, visibility: "public" } },
    { id: "duplicate-a", data: { id: "duplicate-a", type: "art", title: "Two", published: true, visibility: "public" } }
  ]
};

const duplicateValidation = validate.validateBuild(duplicateBuild);
assert(!duplicateValidation.valid, "Duplicate public IDs must fail validation.");
assert(
  duplicateValidation.errors.some((entry) =>
    Array.isArray(entry.errors) && entry.errors.includes("Duplicate public record id.")
  ),
  "Duplicate-ID validation error was not reported."
);

let duplicateBuildRejected = false;
try {
  build.createBuildPlan({
    records: [
      { id: "duplicate-source", type: "art", title: "One", published: true, visibility: "public" },
      { id: "duplicate-source", type: "art", title: "Two", published: true, visibility: "public" }
    ]
  });
} catch (error) {
  duplicateBuildRejected = /Duplicate public record id: duplicate-source/.test(String(error && error.message));
}

assert(duplicateBuildRejected, "Build planning must reject duplicate public record ids before deduplication.");

const privateDuplicatePlan = build.createBuildPlan({
  records: [
    { id: "private-duplicate", type: "art", title: "Private One", published: true, visibility: "private" },
    { id: "private-duplicate", type: "art", title: "Private Two", published: true, visibility: "private" },
    { id: "public-a", type: "art", title: "Public A", published: true, visibility: "public" }
  ]
});

assert(
  privateDuplicatePlan.records.length === 1 &&
  privateDuplicatePlan.records[0].id === "public-a",
  "Non-public duplicate ids must not block the public build."
);

console.log("ESCIE publishing contracts OK");


const publicationCases = [
  { id: "status-published", type: "art", status: "published", visibility: "public" },
  { id: "not-published", type: "art", status: "active", visibility: "public" },
  { id: "limited-publication", type: "art", published: true, visibility: "limited" },
  { id: "withheld-disclosure", type: "art", published: true, visibility: "public", public_disclosure: false }
];

assert(
  validate.validatePublicRecord(publicationCases[0]).valid,
  "Published status must satisfy public validation."
);
assert(
  !validate.validatePublicRecord(publicationCases[1]).valid,
  "Unpublished active records must fail public validation."
);
assert(
  !validate.validatePublicRecord(publicationCases[2]).valid,
  "Limited records must fail public validation."
);
assert(
  !validate.validatePublicRecord(publicationCases[3]).valid,
  "Records denying public disclosure must fail public validation."
);


const invalidSection=validate.validatePublicRecord({id:"invalid-section",type:"art",published:true,visibility:"public",public_sections:["art","not-a-public-section"]});
assert(!invalidSection.valid,"Unknown public section must fail validation.");
assert(invalidSection.errors.some(error=>/Unknown public section/.test(error)),"Unknown public section error was not reported.");

const disclosureDenied=validate.validatePublicRecord({id:"disclosure-denied",type:"art",published:true,visibility:"public",public_disclosure:false});
assert(!disclosureDenied.valid,"Explicitly denied public disclosure must fail validation.");

const locked=validate.validatePublicRecord({id:"locked-record",type:"art",published:true,visibility:"public",release_status:"locked"});
assert(!locked.valid,"Locked records must fail the public release gate.");

console.log("ESCIE public publication safety extensions OK");
const releaseStateCases=[
  {id:"central-private",type:"art",published:true,visibility:"public",release_state:"PRIVATE"},
  {id:"central-approved",type:"art",published:true,visibility:"public",release_state:"APPROVED"},
  {id:"central-locked",type:"art",published:true,visibility:"public",release_state:"LOCKED"},
  {id:"central-released",type:"art",published:true,visibility:"public",release_state:"RELEASED"}
];
assert(build.buildPublicRecords(releaseStateCases).length===1,"Public build must expose only Central RELEASED records when release_state is present.");
assert(build.buildPublicRecords(releaseStateCases)[0].id==="central-released","Only the Central RELEASED record may cross the public build gate.");

process.on("exit",code=>{if(code===0)console.log("::notice title=PASS publishing::ok");});
