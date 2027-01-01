/* Approved-drop infrastructure (locked 2026-12-31).
 * Central fields only: title/cover/date/Audiomack ID/YouTube ID/
 * Spotify link/approval. LISTEN = Audiomack embed, WATCH = YouTube
 * embed, skulls reveal them, counts platform-sourced or hidden,
 * empty = Still in the lab. Test fixtures are synthetic. */
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const child = require("child_process");
const root = path.join(__dirname, "..");
const projection = require(path.join(root, "drop-projection.js"));

const TODAY = "2026-12-31";
const good = {
  title: "TEST TRANSMISSION",
  cover: "https://example.com/cover.jpg",
  date: "2026-12-30",
  audiomack_id: "esciemgmt/test-transmission",
  youtube_id: "dQw4w9WgXcQ",
  spotify_url: "https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC",
  approval: true,
  internal_notes: "POISON-NOTES",
  lyrics: "POISON-LYRICS",
  plays: 999999
};

// Allowlist: only the seven Central fields survive, counts never do.
const drop = projection.normalizeDrop(good, TODAY);
assert(drop, "approved drop normalises");
assert.deepStrictEqual(Object.keys(drop).sort(),
  ["approval", "audiomack_id", "cover", "date", "spotify_url", "title", "youtube_id"]);
assert(!JSON.stringify(drop).includes("POISON"), "private fields stripped");
assert(!("plays" in drop), "counts are never carried in the projection");

// Approval gate, future gate, ID gate: fail closed.
assert.strictEqual(projection.normalizeDrop({ ...good, approval: false }, TODAY), null);
assert.strictEqual(projection.normalizeDrop({ ...good, approval: undefined }, TODAY), null);
assert.strictEqual(projection.normalizeDrop({ ...good, date: "2027-01-15" }, TODAY), null,
  "future-dated drop is not public yet");
assert.strictEqual(projection.normalizeDrop({ ...good, audiomack_id: "", youtube_id: "" }, TODAY), null);
assert.strictEqual(projection.normalizeDrop({ ...good, audiomack_id: "bad id!", youtube_id: "short" }, TODAY), null,
  "malformed IDs emit nothing");
assert.strictEqual(projection.normalizeDrop(null, TODAY), null);
assert.deepStrictEqual(projection.approvedDrops(undefined, TODAY), []);
assert.deepStrictEqual(projection.approvedDrops([], TODAY), [], "empty projection stays empty");

// Bad optional fields drop field-by-field, never emitted.
const scrubbed = projection.normalizeDrop({
  ...good, cover: "javascript:POISON", spotify_url: "https://example.com/track/x"
}, TODAY);
assert(scrubbed && !scrubbed.cover && !scrubbed.spotify_url, "unsafe cover/spotify dropped");

// Embed URLs are built only from validated IDs.
assert.strictEqual(projection.audiomackEmbedUrl(drop),
  "https://audiomack.com/embed/song/esciemgmt/test-transmission");
assert(projection.youtubeEmbedUrl(drop).startsWith(
  "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?"));
assert.strictEqual(projection.audiomackEmbedUrl({ audiomack_id: "../evil" }), "");
assert.strictEqual(projection.youtubeEmbedUrl({ youtube_id: "x" }), "");

// Counts: platform number or hidden. Nothing invented.
assert.strictEqual(projection.platformCount({ plays: 1234 }, "audiomack"), 1234);
assert.strictEqual(projection.platformCount({ statistics: { viewCount: "567" } }, "youtube"), 567);
assert.strictEqual(projection.platformCount({}, "audiomack"), null);
assert.strictEqual(projection.platformCount({ plays: "lots" }, "audiomack"), null);
assert.strictEqual(projection.platformCount(null, "youtube"), null);
assert.strictEqual(projection.formatCount(null), "", "missing count formats to hidden");
assert.strictEqual(projection.formatCount(1234), (1234).toLocaleString("en-CA"));

async function countFetches() {
  const okFetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ plays: 42 }) });
  assert.strictEqual(await projection.fetchCount(drop, "audiomack", okFetch), 42);
  const failFetch = () => Promise.reject(new Error("offline"));
  assert.strictEqual(await projection.fetchCount(drop, "audiomack", failFetch), null,
    "platform failure hides the count");
  const authFetch = () => Promise.resolve({ ok: false, json: () => Promise.resolve({}) });
  assert.strictEqual(await projection.fetchCount(drop, "youtube", authFetch), null);
}

// Injector emits drops only for approved, released, non-future records.
function injectorDrops() {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "escie-drop-"));
  try {
    fs.mkdirSync(path.join(tempDir, "data"), { recursive: true });
    fs.copyFileSync(path.join(root, "publishing/inject-release.js"),
      path.join(tempDir, "inject-release.js"));
    const base = { project: "test-project", number: "001", role: "THE FIRST",
      release_status: "released", published: true, visibility: "public" };
    const queue = { tracks: [
      { ...base, id: "t-approved", ...good },
      { ...base, id: "t-unapproved", number: "002", title: "UNAPPROVED TITLE",
        date: "2026-12-30", audiomack_id: "esciemgmt/unapproved", approval: false },
      { ...base, id: "t-future", number: "003", title: "FUTURE TITLE",
        date: "2027-06-01", youtube_id: "dQw4w9WgXcQ", approval: true },
      { ...base, id: "t-locked", number: "004", title: "LOCKED TITLE",
        release_status: "locked", date: "2026-12-30",
        audiomack_id: "esciemgmt/locked", approval: true }
    ]};
    const result = child.spawnSync(process.execPath,
      [path.join(tempDir, "inject-release.js")],
      { cwd: tempDir, encoding: "utf8",
        env: { ...process.env, ESCIE_RELEASE_QUEUE_JSON: JSON.stringify(queue) } });
    assert.strictEqual(result.status, 0, result.stderr);
    const generated = fs.readFileSync(path.join(tempDir, "data/release-runtime.js"), "utf8");
    assert(!generated.includes("POISON"), "injector strips private fields from drops");
    assert(!generated.includes("LOCKED TITLE"), "locked record never emitted");
    const runtime = require(path.join(tempDir, "data/release-runtime.js"));
    assert.strictEqual(runtime.drops.length, 1, "only the approved drop is projected");
    assert.strictEqual(runtime.drops[0].audiomack_id, "esciemgmt/test-transmission");
    const unapproved = runtime.music.find(r => r.id === "t-unapproved");
    assert(unapproved && !unapproved.audiomack_id, "unapproved record carries no platform ID");
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

// Checked-in runtime is honestly empty; skulls + cards are wired.
const runtime = require(path.join(root, "data/release-runtime.js"));
assert.deepStrictEqual(runtime.drops, [], "checked-in projection is empty");
assert.deepStrictEqual(runtime.music, [], "checked-in music is empty");

const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const player = fs.readFileSync(path.join(root, "player-node.js"), "utf8");
const video = fs.readFileSync(path.join(root, "video-node.js"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const css = fs.readFileSync(path.join(root, "visual-language-reset.css"), "utf8");
assert(index.indexOf("drop-projection.js?v=drop1") > -1 &&
  index.indexOf("drop-projection.js?v=drop1") < index.indexOf("player-node.js?v=retest1") &&
  index.indexOf("drop-projection.js?v=drop1") < index.indexOf("video-node.js?v=retest1"),
  "projection loads before both skulls");
assert(player.includes("LISTEN") && player.includes("drop-embed-audio") &&
  player.includes("audiomackEmbedUrl") && player.includes("Still in the lab"),
  "audio skull reveals Audiomack LISTEN, lab state kept");
assert(video.includes("WATCH") && video.includes("drop-embed-video") &&
  video.includes("youtubeEmbedUrl") && video.includes("Still in the lab"),
  "video skull reveals YouTube WATCH, lab state kept");
assert(player.includes("drop-count\" hidden") && video.includes("drop-count\" hidden"),
  "counts start hidden in both skulls");
assert(app.includes("data-drop-listen") && app.includes("data-drop-watch") &&
  app.includes("normalizeDrop"), "music cards gate LISTEN/WATCH on approval");
assert(css.includes(".drop-embed-audio{height:252px") &&
  css.includes(".player-node.has-drop:not(.closed){width:min(340px,calc(100vw - 24px))}"),
  "embed fits phone width");
for (const [name, src] of [["player", player], ["video", video], ["app", app]]) {
  assert(!/plays:\s*\d|viewCount:\s*\d|PL[AA]YS ON AUDIOMACK"\s*\+?\s*\d/.test(src),
    name + " carries no invented count");
}

injectorDrops();
countFetches().then(() => console.log("drop-infra guards pass"));
