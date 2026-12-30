# ESCIE ARCHITECTURE

## Source-of-truth rule

ESCIE is file-based. Content, world definitions, records, configuration, and system contracts live in repository files. Runtime JavaScript is responsible for behavior and composition; it must not become the canonical storage location for editorial content.

## Layers

1. Public experience — index.html, style.css, app.js, navigation and UI modules.
2. Canonical content — data/*.js. These files define music, projects, people, places, moments, fragments, bodies, paths, investigation, archive, symbols, signals, games and related records.
   - `data/world-content.js` owns authored game objects/rooms/NPC profiles.
   - `data/world-city.js` owns authored Montréal street, district, transit, landmark, building, interior and travel data.
   - `data/world-items.js` owns authored equipment/vehicle definitions.
   - `data/world-quests.js` owns authored quest definitions.
3. Record composition / validation — data/registry.js and data/record-contract.js.
4. World definition — world/city-reference.js, world/world-simulation.js, NPC, law, vehicle, equipment, RPG and dialogue files.
5. 3D presentation — world/3d-reality.js. It renders the canonical world; it does not become a second database.
6. World interface — world/index.html, world/world.css, world/game-shell.css. The pause/map is the only 2D system interface.
7. Persistence — the world save/state layer. Saved player state is runtime state, not canonical editorial content.
8. External/reference data — documented source references remain identifiable in data/config files.
9. Central operations — EscieCentral is a separate private application and repository. The public site does not ship Central UI, session logic, or private operational state.

## Public-world presentation rule

The public World Engine is exploratory: search, type, connections, trails and Glass Eye context are allowed. It does not expose a reality-level filter. Ambiguity belongs in the records and their context, not in a player-facing sorting control.


## TRACE / relationship architecture

TRACE is the public relationship surface. The underlying relationship engine remains defined by `THE_WEB_ARCHITECTURE.md` (legacy filename retained during migration) and implemented by `relationship.js`.

- Nodes resolve from the canonical record/registry layer.
- Relationships are explicit FROM → TYPE → TO records.
- Connection, confidence, canon and truth are separate concepts.
- Reverse traversal is read-only and cannot manufacture unsupported relationship types.
- Public rendering consumes the public-safe relationship projection.
- Unresolved, unknown and contradictory states remain states; they are never silently resolved.
- Central remains private and the release firewall remains authoritative.

## Communication contract

Systems communicate through explicit APIs on window.ESCIE_* and named CustomEvents. A system should consume another system's public API instead of reaching into private variables.

- Canonical records → registry → public UI / investigation / archive / Glass Eye.
- Montreal reference → simulation → 3D city presentation.
- Simulation → NPC / law / vehicles / economy → RPG consequences.
- Player input → 3D interaction → world consequences → persistence.
- Pause/map → system panels only; gameplay remains 3D.

## File ownership

- data/: what exists and what it means.
- world/*.js: how the playable world behaves.
- world/3d-reality.js: how the world is rendered and physically interacted with.
- world/*.css: presentation only.
- world/index.html: shell and interface structure only.
- tests/: contracts and regression protection.

## Anti-duplication rules

- Do not create a second source of truth for a record, NPC, item, quest, relationship, location or world fact.
- Do not duplicate Montreal definitions in the renderer when the simulation/reference layer already owns them.
- Do not duplicate RPG progression in UI code.
- Do not put new editorial records directly inside rendering code.
- Do not reintroduce the removed Reality Filter.
- Do not turn gameplay into a 2D database interface.

## Change workflow

Preserve → identify owner file → update the source of truth → consume through its API → validate contracts → deploy.

When a new feature needs data, create/update a data/config file first, then make runtime consume it.

## Canonical game pipeline

File data → canonical simulation → NPC/life → law → RPG/economy → 3D presentation → player action → consequences → save state.

The game remains one layer of the same ESCIE reality, not a separate universe.

## Cross-layer universe contract

`data/universe-contract.js` is the shared architectural contract consumed by Central, the public site and THE WORLD. It defines ownership boundaries and protects the confirmed design invariants:

- the public ESCIE site is the canonical doorway;
- THE WORLD is an extension of the same reality, not a separate universe;
- gameplay remains 3D;
- the map/pause interface is the only 2D game interface;
- the removed Reality Filter stays removed;
- Central may observe/correlate/propose, but important canonical changes require human approval;
- player/game state cannot silently rewrite canonical truth.

Any future change that violates this contract is a regression, not a stylistic variation.


## Performance distribution

Performance is treated as an architectural resource, not a single global optimization target.

- `core/performance.js` owns shared timing primitives and budgets; it does not own gameplay or content.
- The public layer prioritizes first paint, interaction and readable navigation. Noncritical resize work is throttled and script loading is deferred in dependency order.
- THE WORLD reserves the hottest frame budget for movement, camera and rendering. Expensive environment updates are sampled below frame frequency, mobile pixel ratio is capped, and the existing adaptive quality system can shed noncritical effects when frame time rises.
- World simulation remains event/heartbeat driven rather than frame driven wherever possible. Player saves are state-transition work, not render-loop work.
- Central prioritizes correctness and auditability; it does not compete with the public/game render loop.
- Every performance contract must remain testable without changing the canonical ownership boundaries.


## Case Files / public discovery boundary

The public site is the lived/exhibited ESCIE universe. It does not expose Central's private investigation state.

The cross-repository flow is:

CENTRAL → CASE FILES → PUBLIC ESCIE → AUDIENCE → CASE FILES

- Central is private research, creation, source tracking, candidate relationships and editorial work.
- Case Files are the controlled bridge for approved context, deeper investigation and release preparation.
- Public sections receive finished artifacts, not raw investigation state.
- Audience interpretation is allowed to remain open; the site does not require a single solution.
- Public Case Files may eventually reveal deeper layers, but private material never becomes public automatically.

### Public section roles

- NOW — current pulse.
- ART — things ESCIE makes.
- THE WORLD — Montréal and physical reality.
- TRACE — genuine relationships only.
- ARCHIVE — memory of released public work.
- THE CASE FILES — deeper approved investigation layers.
- GLASS EYE — seeing/hearing through the screen.
- ESCIE — the artist and selected human context.

### Discovery rule

Public work should feel discovered rather than assigned as a puzzle. Do not manufacture relationships, force interpretations, expose internal evidence IDs prematurely, or use reality-classification labels.

### November 22, 2026

The first discovery sequence is a Case File output. D01–D12 are finished artifacts mapped into ART, THE WORLD and GLASS EYE, with NOW optionally surfacing the current artifact. The campaign remains manually published while Central connections are not operational. The sealed-release gate remains closed until explicit artist approval.

## Visibility vocabularies (fail-closed map)

Three existing vocabularies describe whether a record may appear
publicly. No fourth vocabulary is added; this section maps them.

| System | Public value | Non-public values | Absent/unknown |
| --- | --- | --- | --- |
| Record contract (`data/record-contract.js`, `record.js`) | `visibility: "public"` | `private`, `withheld`, `limited` | treated as `withheld` |
| Trace contract (`data/trace-contract.js`) | `PUBLIC` + `RELEASED` | `PRIVATE`, `INTERNAL`; `LOCKED`, `READY` | `PRIVATE` + `LOCKED` |
| Central projection (`data/public-live.js`) | `visibility=PUBLIC`, `publication_state=PUBLISHED`, `release_state=RELEASED` | anything else | treated as `WITHHELD` |

Rules that hold across all three:

- Public requires an explicit public value. A missing, empty, or
  unrecognized visibility is never public.
- Public also requires explicit publication (`published: true` or
  `publication_state: PUBLISHED`) and, where release fields exist, an
  explicit released state.
- `player_visible` and `public_disclosure` are explicit opt-ins;
  absent means false.
- Hidden presentation is not privacy: until the Pages publish
  allowlist lands, everything committed to this public repository is
  URL-reachable. No campaign, phase, or future-release data belongs
  here, even hidden.
