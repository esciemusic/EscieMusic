# ESCIE WORLD / THE WEB — GLOBAL CONTRACT REGISTRY

Status: DESIGNED → ACTIVE REGISTRY
Registry version: 1.0.0
Last verified: 2026-12-23

This document is the global architectural contract registry for the ESCIE ecosystem. It defines cross-project semantics and boundaries. It does NOT create a shared runtime, shared mutable database, or unified application.

## 1. Ecosystem boundary

ESCIE WORLD is the shared conceptual universe.
THE WEB is the relationship architecture.
TRACE is the public relationship/discovery experience.
Glass Eye is the audience sensory/participation layer.
ESCIE Central is the private control plane.
ESCIE Music is the public released experience.
EMPTYHELL is the independent playable representation.
EVERYBODY is the independent narrative/fictional representation.
COD ENCRYPTED is the independent secure communications application.

Each project owns its internal implementation and local truth.

## 2. Global identity contract

Every cross-project entity reference MUST be representable by:

- entity_id — stable ESCIE identifier
- entity_type — controlled entity type
- canonical_owner — project/system that owns canonical meaning
- status — lifecycle state
- version — contract/entity version
- created_at — creation timestamp
- updated_at — latest canonical update timestamp

Optional:
- aliases
- external_ids

External platform IDs are never automatically canonical ESCIE IDs.

Global identity is an interoperability envelope, not a shared database.

## 3. Ownership

Canonical ownership:
- ESCIE Music: public identity and released public experience
- ESCIE Central: private source/workflow/approval/release state
- THE WEB: relationship semantics
- TRACE: public relationship projection
- Glass Eye: visitor experience/local participation state
- EMPTYHELL: game/runtime state
- EVERYBODY: narrative canon
- COD ENCRYPTED: secure messaging/security state

Central coordinates through explicit interfaces and does not silently own another project's internal truth.

## 4. Relationship contract

Canonical relationship form:

FROM → TYPE → TO

A relationship MUST have explicit semantics. Generic related_to is prohibited.

Recommended fields:
- relationship_id
- from_entity_id
- relationship_type
- to_entity_id
- canonical_owner
- lifecycle
- canonical_status
- confidence
- basis
- evidence
- visibility
- public_disclosure
- version
- timestamps

A canonical relationship may be PRIVATE.

Canonical does NOT mean public.

Reverse traversal does not create a second canonical relationship.

A relationship becomes publicly traversable only when:
1. relationship is public-safe;
2. required endpoint entities are public-safe;
3. public disclosure permits traversal.

## 5. Public projection contract

The required conceptual pipeline is:

PRIVATE/SOURCE
→ CANONICAL RECORD
→ APPROVAL
→ RELEASE ELIGIBILITY
→ PUBLIC-SAFE PROJECTION
→ PUBLIC EXPERIENCE

Public surfaces MUST NOT require private Central state merely to render released content.

Public surfaces MUST NOT expose:
- Central credentials
- private source material
- unreleased material
- private evidence
- internal workflow state
- private case files

## 6. TRACE contract

TRACE consumes public-safe records and public-safe relationships.

TRACE does not consume:
- Central private database state
- private evidence
- raw visitor theories
- unreleased media
- private project state

TRACE is a projection/experience, not canonical ownership of every source entity.

## 7. Glass Eye contract

Glass Eye owns:
- sensory presentation
- visitor path
- local visitor memory
- participation submission state
- thread/session experience

Glass Eye does not own:
- canon
- relationship truth
- evidence truth
- Central workflow
- game state

Critical invariant:

VISITOR THREAD ≠ CANONICAL RELATIONSHIP

Audience activity may become a proposed input only through an explicit review/approval path.

## 8. EMPTYHELL contract

EMPTYHELL owns:
- playable world state
- simulation
- NPC/gameplay state
- player state
- game persistence
- game mechanics

EMPTYHELL may represent ESCIE WORLD.

Game state MUST NOT silently redefine global canon.

If game-derived information is proposed for canon:

GAME → PROPOSED INPUT → REVIEW → APPROVAL → CANON

## 9. EVERYBODY contract

EVERYBODY owns:
- narrative canon
- fictional characters
- episode continuity
- scripts
- production assets

Real-world inspiration is not automatically global canon.

Required transformation:

REAL EXPERIENCE → FICTIONAL ADAPTATION → EVERYBODY CANON

## 10. COD ENCRYPTED contract

COD ENCRYPTED remains security-independent.

Ecosystem integration MUST NOT weaken:
- cryptographic boundaries
- identity/key boundaries
- native security guarantees
- recovery guarantees

Raw private messaging state is not global canon or public TRACE data.

## 11. Central contract

Central may:
- capture
- classify
- analyze
- propose
- approve
- release
- distribute
- audit
- manage authorized project interfaces

Central MUST NOT:
- silently rewrite another project's canon
- bypass project security
- publish without release gates
- expose private source material
- convert audience activity directly into canon
- convert game state directly into canon

## 12. Versioning

Cross-project contracts use MAJOR.MINOR.PATCH.

- MAJOR: breaking semantic/interface change
- MINOR: backward-compatible capability
- PATCH: implementation correction without contract change

Deprecated interfaces remain readable for a migration window.

Consumers MUST reject incompatible major versions rather than silently guessing.

## 13. Revocation

Public lifecycle:

CANONICAL → PUBLIC → REVOKED → NO LONGER PUBLICLY PROJECTED

Revocation does not require destruction of internal historical records.

If a relationship endpoint becomes private, the public relationship projection MUST disappear unless the relationship remains independently public-safe under its contract.

## 14. Failure isolation

- Central unavailable → released public content continues.
- Public unavailable → Central remains private/operational.
- TRACE unavailable → core public records remain independently available where applicable.
- Glass Eye unavailable → World/TRACE remain independent.
- EMPTYHELL unavailable → public ESCIE remains independent.
- EVERYBODY unavailable → other projects remain independent.
- COD unavailable → no other project substitutes for secure communication.

Failure MUST fail closed at security/publication boundaries.

## 15. Classification vocabulary

IMPLEMENTED = verified actual system behavior.
DESIGNED = architecture/contract exists; implementation not necessarily verified.
PLANNED = intended future work.
PROPOSED = not approved.
UNKNOWN = insufficient evidence.
PARTIAL = some implementation exists, but contract/completion is incomplete.
DEPRECATED = previously valid; migration required.
REJECTED = explicitly not to be implemented.

Discussion is never treated as implementation evidence.

## 16. Current verification matrix

| Contract | Status | Evidence |
|---|---|---|
| Project separation | IMPLEMENTED | Separate repositories and boundaries |
| Public release firewall | IMPLEMENTED | ESCIE Music public-publishing contract |
| Public relationship engine | IMPLEMENTED | ESCIE Music relationship contract |
| Central control-plane boundary | IMPLEMENTED FOUNDATION | EscieCentral README, architecture, backend and release gates |
| Global identity envelope | PARTIAL | ESCIE Music, ESCIE Central, EMPTYHELL, and COD identity envelopes verified at implementation level; EVERYBODY still pending; end-to-end matrix pending |
| Canonical/private relationship distinction | IMPLEMENTED / SYNCHRONIZED | Canonical relationships may remain private; public traversal is separately gated |
| TRACE boundary | IMPLEMENTED / PARTIAL | Public projection exists; cross-project registry still being hardened |
| Glass Eye contract | PARTIAL | Architecture established; full implementation not verified |
| EMPTYHELL global integration | PARTIAL | Independent game foundation verified; global bridge not complete |
| EVERYBODY implementation | UNKNOWN | No authoritative ESCIE implementation evidence verified |
| COD security boundary | PARTIAL | Security-core repository and fail-closed native boundary verified; production messaging incomplete; global identity envelope now implemented |
| Version negotiation | IMPLEMENTED | ESCIE Music has fail-closed MAJOR compatibility negotiation; a verified cross-project identity-contract compatibility matrix covers ESCIE Music, ESCIE Central, EMPTYHELL, and COD ENCRYPTED; bounded same-MAJOR migration-window readability is now explicitly enforced and tested |
| Revocation | DESIGNED | Contract defined; end-to-end verification pending |
| Failure isolation | DESIGNED / PARTIAL | Boundaries defined; cross-project tests pending |
| Cross-project contract tests | PARTIAL | Project-local identity contract tests now exist; end-to-end cross-project matrix still pending |

## 17. Non-negotiable rejected architectures

The ecosystem MUST NOT become:
- one giant ESCIE application
- one shared mutable repository
- one shared runtime database
- public importing Central internals
- automatic Central→public publishing
- audience→canon automatic promotion
- game→canon automatic promotion
- generic related_to graph semantics
- public evidence dashboard
- Glass Eye as a social feed/ARG/game dependency
- public Reality Filter
- game embedded as an iframe dependency of the public site
- unreleased/private sealed case material entering public TRACE

## 18. Next verification gate

The cross-project version-compatibility matrix is established for currently verified projects. The next implementation audit should harden revocation and failure-isolation behavior one boundary at a time. Global identity implementation remains a secondary verification track.

1. ESCIE Music
2. ESCIE Central
3. EMPTYHELL (implementation envelope verified; integration audit pending)
4. EVERYBODY
5. COD ENCRYPTED

For each project, classify:
IMPLEMENTED / PARTIAL / MISSING / UNKNOWN / DEPRECATED / REJECTED.

No project architecture should be redesigned unless the global contract exposes a real incompatibility.

### EMPTYHELL current verification

- Repository verified: `esciemusic/emptyhell`.
- Foundation verified from repository README and visual direction.
- EMPTYHELL now exposes a project-owned global identity constructor at `src/contracts/global-identity.js` for explicit cross-project entity references. It emits `entity_id`, `entity_type`, `canonical_owner: EMPTYHELL`, `status`, `version`, `created_at`, `updated_at`, and `identity_contract_version: 1.0.0`.
- TDD coverage exists at `tests/unit/contracts/global-identity.test.js` for required fields, ownership, and semantic version shape. Runtime execution was independently sanity-checked in this pass; full repository test/build execution remains unverified.
- The identity helper is an interoperability boundary only; it does not promote game state, audience activity, or fictional material to canon.
- Classification: **PARTIAL — global identity envelope implemented for explicit cross-project references; full game-state integration and end-to-end contract verification remain pending**.


### Relationship contract semantic synchronization — 2026-12-22

The public THE WEB relationship implementation is now synchronized with the global relationship boundary.

- Canonical relationships may remain private or limited; canon is not synonymous with public disclosure.
- Public projection remains separately gated by public visibility, lifecycle, explicit disclosure, and released public endpoints.
- Added TDD coverage for private canonical relationships and the separate public-projection gate.
- No public projection path was broadened by this change.
- No audience activity, game state, private evidence, or fictional material is promoted to canon by this contract.

Classification: IMPLEMENTED / SEMANTICALLY SYNCHRONIZED.

Verification note: implementation and tests are committed, but no push-triggered GitHub Actions run is exposed for commit 1075013f589078f293eb3654373fae2d29f3816d; runtime CI remains UNVERIFIED rather than green.


### COD ENCRYPTED global identity boundary — 2026-12-23

COD ENCRYPTED now exposes a project-owned global identity constructor at `helpers/globalIdentity.tsx` for explicit cross-project references.

- Emits the required global identity fields with `canonical_owner: COD_ENCRYPTED` and `identity_contract_version: 1.0.0`.
- Restricts entity types to non-content security references (`cod_identity`, `cod_device`, `cod_security_reference`).
- Rejects non-MAJOR.MINOR.PATCH versions and unsupported major versions instead of guessing.
- Does not expose private keys, ciphertext, message contents, or raw private messaging state.
- Added TDD coverage at `helpers/globalIdentity.spec.tsx` for the envelope and incompatible-version rejection.
- The repository remains a security-core mirror; production messaging cryptography is still blocked behind its existing native/protocol/release gates.

Classification: **PARTIAL — global identity envelope implemented; production messaging protocol and end-to-end cross-project verification remain pending**.

Verification note: files and commits were verified through GitHub; the repository does not expose a package/build manifest in the current tree, so the new spec could not be executed in this run. The test remains authored rather than falsely marked green.


### Version negotiation foundation — 2026-12-24

ESCIE Music now exposes a project-local contract version negotiation helper at `data/version-contract.js`.

- Valid MAJOR.MINOR.PATCH versions with the same MAJOR are considered readable across the compatibility boundary.
- Different MAJOR versions are rejected with an explicit `incompatible-major` result.
- Missing or malformed versions are rejected with `invalid-version`; the consumer does not guess.
- Added TDD coverage at `tests/version-contract.node.test.js`.
- The helper is a compatibility gate only; it does not create a shared runtime, shared database, or automatic migration.
- Local execution of the four new test cases passed in an isolated Node.js run. Repository-wide CI remains unverified because the environment could not resolve `raw.githubusercontent.com`.

Classification: **IMPLEMENTED FOUNDATION — project-local fail-closed negotiation exists; cross-project compatibility matrix and migration-window enforcement remain pending**.


### Cross-project version compatibility matrix — 2026-12-25

The first explicit compatibility matrix has been added without creating a shared runtime or database.

- Matrix implementation: `data/global-compatibility-matrix.js`.
- TDD coverage: `tests/global-compatibility-matrix.node.test.js`.
- Verified identity-contract version: `1.0.0` for ESCIE Music, ESCIE Central, EMPTYHELL, and COD ENCRYPTED.
- Evidence is tied to each project's current identity implementation path; EVERYBODY remains excluded because its implementation status is UNKNOWN.
- Same-MAJOR compatibility is accepted; incompatible MAJOR versions and malformed/missing versions fail closed.
- The four matrix tests passed in an isolated Node.js execution on 2026-12-25.
- This matrix is an evidence snapshot, not a shared runtime registry and must be refreshed when a project's identity-contract version changes.

Classification: **IMPLEMENTED — current verified projects are compatibility-mapped; bounded same-MAJOR migration-window readability is implemented and tested. Revocation and end-to-end cross-project runtime tests remain pending**.


### Migration-window enforcement — 2026-12-26

ESCIE Music now exposes an explicit bounded migration-window readability gate in `data/version-contract.js`.

- Deprecated interfaces may remain readable only when producer and consumer versions share the same MAJOR.
- A migration window requires explicit `starts_at` and `expires_at` timestamps and uses an exclusive expiry boundary.
- Outside the window, the deprecated version is rejected with `migration-window-closed`.
- Invalid windows fail closed.
- A migration window cannot override an incompatible MAJOR version.
- The helper authorizes readability only; it performs no automatic data migration or canon/publication change.
- Added TDD coverage for open-window readability, expiry, major-version rejection, and invalid-window rejection.

Classification: **IMPLEMENTED — bounded migration-window enforcement exists at the contract layer; project-wide adoption and cross-project runtime verification remain pending**.
