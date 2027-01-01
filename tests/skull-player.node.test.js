const assert = require("assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const player = fs.readFileSync(path.join(root, "player-node.js"), "utf8");
const skull = fs.readFileSync(path.join(root, "player-skull.js"), "utf8");
const css = fs.readFileSync(path.join(root, "atmosphere.css"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");

// Player API: app.js calls load() then play(); both must exist on the
// skull player, and play() resumes instead of toggle-pausing the track
// load() just started.
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
assert(player.includes("play:function()"), "skull player exposes play()");
assert(player.includes("pause:function()"), "skull player exposes pause()");
assert(player.includes("if(audio.paused)"), "play() resumes only when paused, never toggle-pauses after load()");
assert(app.includes('typeof player.play === "function"'), "app.js guards player.play before calling it");

// Skull image is lazy: not in first paint, loaded by the player itself.
assert(!index.includes("player-skull.js"), "skull image must not load in first paint");
assert(player.includes('s.src="player-skull.js?v=nohands1"'), "player lazy-loads the skull image, cache-busted");
assert(skull.includes("data:image/webp;base64,"), "skull is an embedded WebP");
assert(skull.length < 260000, "skull image stays under the lazy size cap");

// Frameless: no plinth, slab, panel or reopen pill anywhere.
for (const dead of ["player-plinth", "player-slab", "player-reopen", "player-marquee", "player-bar"]) {
  assert(!player.includes(dead), dead + " frame markup removed");
  assert(!css.includes("." + dead), dead + " frame styles removed");
}
const reset=fs.readFileSync(path.join(root,"visual-language-reset.css"),"utf8");
assert(reset.includes(".player-node{width:44px"), "collapsed is a smaller 56px frameless skull");
assert(reset.includes("env(safe-area-inset-bottom)"), "skulls respect the safe area");
assert(reset.includes("body{padding-bottom:calc(96px"), "page bottom padding clears the skulls");
assert(css.includes("opacity:.94;mix-blend-mode:normal"), "collapsed dark skull reads on dark page");
assert(css.includes(".player-skull-art{position:absolute;inset:0"), "collapsed skull art layer");
assert(reset.includes(".player-node:not(.closed){width:min(240px"), "expanded larger skull only");
assert(player.includes('sessionStorage.getItem(KEY)'), "dragged position remembered for session");
assert(player.includes('"escie-audio-skull-pos"'), "audio session position key");

// Floating controls at the jaw, eyes purely visual.
for (const label of ["Minimize player", "Previous track", "Next track", "Expand player"]) {
  assert(player.includes('aria-label="' + label), label + " control present");
}
assert(player.includes('aria-pressed'), "play toggle exposes pressed state");
assert(player.includes('class="player-eye left" aria-hidden="true"'), "left eye is visual only");
assert(player.includes('class="player-eye right" aria-hidden="true"'), "right eye is visual only");
assert(!/⏮|⏭|⏸/.test(player), "no unicode emoji controls remain");

// Floating track text honest: Still in the lab, no fake progress.
assert(player.includes("Still in the lab"), "empty track state stays honest");
assert(player.includes("player-tracks"), "floating track list present");
assert(css.includes(".player-teeth i{display:block;height:100%;width:0"), "teeth progress starts at zero");

// Eye sky: slow animation, paused offscreen/hidden, reduced motion off.
assert(css.includes("player-eye-drift"), "eye smoke drift animation present");
assert(css.includes(".player-node.eyes-paused .player-eye-layer,.player-node.eyes-paused .player-wisp{animation-play-state:paused}"), "eyes pause offscreen");
assert(player.includes("IntersectionObserver"), "offscreen pause wired");
assert(player.includes("visibilitychange"), "hidden-tab pause wired");
assert(css.includes("@media (prefers-reduced-motion:reduce){.player-eye-layer,.player-wisp{animation:none!important}"), "reduced motion stops eye sky");

// Tap targets at least 44px.
assert(css.includes(".player-controls button{position:absolute;min-width:44px;min-height:44px"), "floating control tap targets at least 44px");
assert(css.includes("width:100%;min-height:44px;padding:11px 4px"), "track rows at least 44px");

// Sealed material stays unnamed in player surfaces.
const sealed = new RegExp(["QlwuQVwuTQ==", "XGJCQU1cYg==", "QlkgQU5ZIE1FQU5T", "U0FOQSBTQU5B", "UFVNUFk="].map(s => Buffer.from(s, "base64").toString("utf8")).join("|"), "i");
for (const [name, src] of [["player-node.js", player], ["player-skull.js", skull], ["atmosphere.css", css]]) {
  assert(!sealed.test(src), name + " must not expose the sealed project");
}
// Both skulls (cuhz 2026-12-28): original dark/gold colours on both,
// AUDIO label bottom-right, VIDEO label bottom-left, jaw opens into
// mouth screen, fullscreen is the video itself with no skull.
const video = fs.readFileSync(path.join(root, "video-node.js"), "utf8");
const videoSkull = fs.readFileSync(path.join(root, "video-skull.js"), "utf8");
assert(index.includes('<script src="video-node.js?v=drop1" defer></script>'), "video node loads cache-busted, phone cannot reuse pre-accessory node");
assert(index.includes('<script src="player-node.js?v=drop1" defer></script>'), "audio node loads cache-busted, phone cannot reuse stale node");
assert(!index.includes('<script src="player-node.js" defer>') && !index.includes('<script src="video-node.js" defer>'), "no unversioned skull node scripts remain");
assert(!index.includes("video-skull.js"), "video skull images must not load in first paint");
assert(video.includes('s.src="video-skull.js?v=nohair1"'), "video node lazy-loads skull images, cache-busted");
assert(videoSkull.includes("ESCIE_SKULL_VIDEO_CLOSED") && videoSkull.includes("ESCIE_SKULL_VIDEO_OPEN"), "closed and open-jaw art embedded");
assert(videoSkull.length < 460000, "video skull images stay under the lazy size cap");
assert(reset.includes(".video-node{width:44px;left:calc(10px + env(safe-area-inset-left))"), "video icon smaller, bottom-left, safe-area");
assert(player.includes("window.innerWidth-SKULL-12"), "audio icon defaults bottom-right");
assert(player.includes('fill="#e0aa3e"') && !player.includes("#5ea8ff"), "audio controls original gold, no blue switch");
assert(video.includes("Still in the lab"), "video empty state stays honest");
assert(video.includes('<video class="video-screen" playsinline'), "real video element in the mouth");
assert(video.includes("window.ESCIE_VIDEO_PLAYER"), "video API exposed");
assert(video.includes("video.requestFullscreen"), "fullscreen targets the video itself");
assert(!video.includes("el.requestFullscreen"), "fullscreen never targets the skull node");
assert(video.includes("video.webkitEnterFullscreen"), "iOS fullscreen targets the video itself");
assert(css.includes(".video-screen:fullscreen{width:100%;height:100%;object-fit:contain;background:#000}"), "fullscreen video fills screen, no skull");
assert(!css.includes(".video-node:fullscreen"), "no skull fullscreen styling remains");
assert(video.includes('"escie-video-skull-pos"'), "video session position key");
assert(css.includes(".video-node.expanded{width:min(100vw,600px"), "mouth screen full-width on phone");
assert(css.includes(".video-jaw-controls button{width:44px;height:44px;min-width:44px;min-height:44px"), "video control tap targets at least 44px");
assert(css.includes("body:has(.video-node.expanded) .player-node{display:none}"), "audio hides while video expanded");
for (const [name, src] of [["video-node.js", video], ["video-skull.js", videoSkull]]) {
  assert(!sealed.test(src), name + " must not expose the sealed project");
}

// Audio skull fix 2026-12-28: full jaw, true aspect, no cover crop/washout.
// Original colours restored same day: dark/gold art, gold label/controls.
assert(reset.includes(".player-node{width:44px"), "audio icon width");
assert(reset.includes(".player-skull-btn{height:48px}"), "audio icon true aspect height");
assert(reset.includes(".player-node:not(.closed) .player-skull-btn{height:262px"), "expanded true aspect");
assert(!css.includes(".player-node:not(.closed) .player-skull{object-fit:cover"), "expanded skull not cropped");
assert(!css.includes("brightness(.6)"), "expanded skull not washed/darkened by legacy grade");
assert(player.includes('width="520" height="567"'), "audio asset dimensions");
assert(player.includes("SKULL_H=61"), "drag clamp uses skull height");
assert(player.includes('class="player-label" aria-hidden="true">AUDIO<'), "AUDIO label present");
assert(video.includes('class="video-label" aria-hidden="true">VIDEO<'), "VIDEO label present");
assert(css.includes(".player-label{position:absolute;left:50%;bottom:-16px;transform:translateX(-50%);color:#f0c35c"), "AUDIO label gold");
assert(!css.includes("bone-ash and blue"), "no inverted-colour copy remains");
assert((player.match(/aria-label="Minimize player"/g)||[]).length===1, "exactly one Minimize control");
assert(player.includes('"Player expanded — drag to move"'), "expanded aria-label is fresh, not stale");
assert(player.includes('body.inert=!open'), "collapsed player body leaves the tab order");
assert(reset.includes(".video-node.expanded .video-stage::before"), "expanded jaw backing is opaque");
assert(reset.includes("background:#02030a"), "mouth screen is opaque");
assert(!reset.includes("repeating-linear-gradient(0deg,rgba(255,220,150"), "no detached scanline rectangle");
console.log("skull-player guards pass");

assert(reset.includes("body.skulls-scrolling .player-node.closed"), "skulls almost invisible while scrolling");
assert(reset.includes("body.skulls-idle .player-node.closed"), "skulls sink when idle");
assert(reset.includes(".player-node.closed:hover"), "touch/hover restores legibility");
const appSrc = fs.readFileSync(path.join(root, "app.js"), "utf8");
assert(appSrc.includes("skulls-scrolling") && appSrc.includes("skulls-idle"), "scroll/idle ghost wiring present");

// Parent skull (cuhz 2026-12-29): speak-no-evil parent contains
// video see-no-evil + audio hear-no-evil, same skull, labels kept.
const parent = fs.readFileSync(path.join(root, "parent-skull.js"), "utf8");
const parentArt = fs.readFileSync(path.join(root, "parent-skull-art.js"), "utf8");
assert(index.includes('<script src="parent-skull.js?v=browserfix1" defer></script>'), "parent skull loads, cache-busted");
assert(!index.includes("parent-skull-art.js"), "parent art lazy, not first paint");
assert(parent.includes('s.src="parent-skull-art.js?v=nohands1"'), "parent lazy-loads speak art, cache-busted");
assert(parentArt.includes("ESCIE_SKULL_PARENT"), "speak-no-evil art embedded");
assert(parentArt.length < 180000, "parent art under lazy cap");
assert(parent.includes("Open audio and video players"), "parent aria label");
assert(parent.includes("parent-skull-open"), "parent toggle state");
assert(parent.includes("Escape"), "escape closes the family");
assert(parent.includes("n.inert=hide"), "contained children leave tab order");
assert(reset.includes("body:not(.parent-skull-open) .player-node.closed"), "audio contained at rest");
assert(reset.includes("body:not(.parent-skull-open) .video-node.closed"), "video contained at rest");
assert(reset.includes("body.parent-skull-open .player-node.closed"), "audio comes out above parent");
assert(reset.includes("body.parent-skull-open .video-node.closed"), "video comes out beside audio");
assert(reset.includes("body.skulls-scrolling .parent-skull"), "parent ghosts while scrolling");
assert(reset.includes("body:has(.video-node.expanded) .parent-skull{display:none}"), "parent hides while video expanded");
for (const [name, src] of [["parent-skull.js", parent], ["parent-skull-art.js", parentArt]]) {
  assert(!sealed.test(src), name + " must not expose the sealed project");
}

// Skull accessories (cuhz 2026-12-29): see = shades, no hair,
// hear = headphones, speak = black-and-gold bandana around the mouth.
assert(parentArt.includes("black-and-gold paisley bandana"), "speak wears black-and-gold bandana");
assert(skull.includes("over-ear headphones"), "hear wears headphones");
assert(videoSkull.includes("no hair, bald skull, shades remain"), "see bald, shades remain");
console.log("skull accessory guards pass");

// Skull family phone fix (cuhz screenshot 2026-12-29): parent smaller,
// open children solid so accessories read, contained at rest.
assert(reset.includes(".parent-skull{width:44px;height:48px"), "parent tap area 44px, art smaller inside");
assert(reset.includes("body.parent-skull-open .player-node.closed .player-skull-art"), "open audio solid, headphones read");
assert(reset.includes("body.parent-skull-open .video-node.closed .video-skullart"), "open video solid, shades read");
assert(reset.includes("body:not(.parent-skull-open) .video-node.closed"), "children contained at rest");
assert(parent.includes("escie-parent-skull-pos-v2"), "fresh family position, old big offset dropped");
assert(index.includes("visual-language-reset.css?v=browserfix1"), "skull CSS cache-busted for phones");
console.log("skull family phone-fix guards pass");

// Skull-moon background phone fix guards
const atmosphere = fs.readFileSync(path.join(root, "atmosphere.css"), "utf8");
const loader = fs.readFileSync(path.join(root, "performance-loader.js"), "utf8");
assert(index.includes('href="atmosphere.css?v=heroicons1"'), "atmosphere CSS cache-busted");
assert(index.includes('<script src="performance-loader.js?v=perf1" defer></script>'), "performance loader cache-busted");
assert(loader.includes('load("site-background.js?v=skull3")'), "skull-moon background cache-busted");
assert(atmosphere.includes("body{background:transparent}"), "body transparent so skull moon is not painted over");
console.log("skull-moon background guards pass");

// Parent grows (cuhz 2026-12-29): press -> parent scales up uniform,
// same skull art/aspect, children revealed inside it.
assert(reset.includes("body.parent-skull-open .parent-skull{transform:scale(3.8)"), "parent grows when pressed");
assert(reset.includes(".parent-skull{transform-origin:100% 100%"), "growth anchored bottom-right corner");
assert(reset.includes("body.parent-skull-open .parent-skull-art{opacity:.38;transform:scale(.9)}"), "same art scale open as rest, no distortion");
assert(reset.includes(".parent-skull-art{transform:scale(.9)}"), "parent art one consistent scale");
assert(reset.includes("left:calc(var(--skull-parent-x,calc(100vw - 52px)) - 131px)"), "video inside grown parent");
assert(reset.includes("left:calc(var(--skull-parent-x,calc(100vw - 52px)) - 51px)"), "audio inside grown parent");
assert(reset.includes("z-index:1201"), "children above grown parent art");
assert(parent.includes("minX=open?134:58"), "open clamp leaves room to grow + top-left video");
assert(parent.includes("drag.px+(e.clientX-drag.sx)"), "drag by delta, consistent at any scale");
console.log("parent-grow guards pass");

// Bigger open, eyes readable (cuhz phone check 2026-12-29): 3x left
// the two options in the parent's eyes too small to read.
assert(reset.includes("body.parent-skull-open .player-node.closed,\nbody.parent-skull-open .video-node.closed{width:68px}"), "child options 68px, up from 44px");
assert(reset.includes("font-size:13px;font-weight:700"), "AUDIO/VIDEO labels readable on pills");
assert(reset.includes("box-shadow:0 0 0 1px rgba(240,195,92,.55)"), "gold ring disc behind each child option");
assert(parent.includes("minY=open?276:72"), "open clamp leaves headroom for children above parent");
console.log("skull-eyes guards pass");

// Children above the parent (cuhz 2026-12-29): out of the eyes —
// video top-left, audio top-right, crowning the grown parent.
assert(reset.includes("left:calc(var(--skull-parent-x,calc(100vw - 52px)) - 160px)"), "video above parent top-left");
assert(reset.includes("left:calc(var(--skull-parent-x,calc(100vw - 52px)) - 22px)"), "audio above parent top-right");
assert(reset.includes("top:calc(var(--skull-parent-y,calc(100dvh - 76px)) - 246px)"), "children above the crown, not in the eyes");
assert(reset.includes("body.parent-skull-open .parent-skull-art{opacity:.95}"), "parent art full strength, eyes clear");
console.log("skull-above guards pass");

// Hands removed (cuhz 2026-12-29), accessories remain.
for (const [name, srcText] of [["parent", parentArt], ["audio", skull], ["video", videoSkull]]) {
  assert(srcText.includes("no hands"), name + " skull art has no hands");
  assert(!srcText.includes("skeletal hands"), name + " skull art drops hand pose copy");
}
assert(parentArt.includes("black-and-gold paisley bandana"), "bandana remains");
assert(skull.includes("over-ear headphones"), "headphones remain");
assert(videoSkull.includes("no hair, bald skull, shades remain"), "no hair, shades remain");
console.log("skull-nohands guards pass");

// Hair removed from video skull (cuhz 2026-12-29), shades remain.
assert(videoSkull.includes("no hair"), "video skull has no hair");
assert(!videoSkull.includes("black locs"), "video skull drops locs");
assert(index.includes('<script src="video-node.js?v=drop1" defer></script>'), "video node cache-busted nohair1");
assert(video.includes('s.src="video-skull.js?v=nohair1"'), "video art cache-busted nohair1");
console.log("skull-nohair guards pass");
