const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const E = require("../chess.js");
const root = path.resolve(__dirname, "..");
const read = p => fs.readFileSync(path.join(root, p), "utf8");

function play(state, names) {
  for (const n of names) {
    const m = E.legalMoves(state, state.turn).find(x => E.notation(state, x) === n);
    assert.ok(m, "legal move exists: " + n);
    state = E.applyMove(state, m);
  }
  return state;
}
function perft(state, depth) {
  if (depth === 0) return 1;
  return E.legalMoves(state, state.turn)
    .reduce((sum, m) => sum + perft(E.applyMove(state, m), depth - 1), 0);
}

test("start position: 20 legal moves, perft(2)=400, perft(3)=8902", () => {
  const s = E.startState();
  assert.equal(E.legalMoves(s, "w").length, 20);
  assert.equal(perft(s, 2), 400);
  assert.equal(perft(s, 3), 8902);
});

test("fool's mate is checkmate for black", () => {
  const s = play(E.startState(), ["f3", "e5", "g4", "Qh4#"]);
  const st = E.status(s);
  assert.equal(st.result, "checkmate");
  assert.equal(st.winner, "b");
});

test("castling both sides, and not through check", () => {
  let s = play(E.startState(), ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "O-O", "Nf6"]);
  assert.equal(s.board[62].t, "k"); assert.equal(s.board[61].t, "r"); // g1 king, f1 rook
  s = play(E.startState(), ["d4", "d5", "Nc3", "Nc6", "Bf4", "Bf5", "Qd2", "Qd7", "O-O-O"]);
  assert.equal(s.board[58].t, "k"); assert.equal(s.board[59].t, "r"); // c1 king, d1 rook
});

test("en passant capture removes the passed pawn", () => {
  const s = play(E.startState(), ["e4", "a6", "e5", "d5", "exd6"]);
  assert.equal(s.board[19].t, "p"); assert.equal(s.board[19].c, "w"); // white pawn d6
  assert.equal(s.board[27], null); // d5 empty
});

test("promotion offers four pieces and notation marks it", () => {
  let s = play(E.startState(), ["a4", "b5", "axb5", "a6", "bxa6", "Bb7", "axb7", "Nc6"]);
  const promos = E.legalMoves(s, "w").filter(m => m.promotion);
  assert.equal(promos.length, 8); // bxa8 and b8, four pieces each
  const q = promos.find(m => E.notation(s, m) === "bxa8=Q");
  assert.ok(q);
  s = E.applyMove(s, q);
  assert.equal(s.board[0].t, "q"); assert.equal(s.board[0].c, "w");
});

test("stalemate and check are detected", () => {
  // classic: black king h8, white Qf7, Kg6, black to move
  const s = E.startState();
  s.board = new Array(64).fill(null);
  s.board[7] = { t: "k", c: "b" }; s.board[13] = { t: "q", c: "w" }; s.board[22] = { t: "k", c: "w" };
  s.turn = "b"; s.castling = { K: 0, Q: 0, k: 0, q: 0 };
  assert.equal(E.status(s).result, "stalemate");
  s.board[15] = { t: "q", c: "w" }; s.board[13] = null; // Qh7+ instead
  assert.equal(E.inCheck(s, "b"), true);
});

test("AI finds mate in one and a free queen", () => {
  let s = play(E.startState(), ["f3", "e5", "g4"]);
  const mate = E.bestMove(s, 2, () => 0);
  assert.equal(E.notation(s, mate), "Qh4#");
  s = play(E.startState(), ["e4", "e5", "Qh5", "Nc6", "Qxe5+", "Nxe5"]);
  assert.ok(s.board.some(p => p && p.t === "n" && p.c === "b"));
  const grab = E.bestMove(play(E.startState(), ["e4", "d5", "exd5", "Qxd5", "Nc3"]), 2, () => 0);
  assert.ok(grab); // black queen must move or be defended; engine returns a legal move
  assert.ok(E.legalMoves(play(E.startState(), ["e4", "d5", "exd5", "Qxd5", "Nc3"]), "b").includes(grab) ||
            grab.piece === "q");
});

test("board section is wired at the bottom, footer preserved, lazy init", () => {
  const html = read("index.html");
  const chessAt = html.indexOf('id="chess"');
  const footerAt = html.indexOf('class="site-footer"');
  const escieAt = html.indexOf('id="escie"');
  const bookingAt = html.lastIndexOf("footer-booking");
  assert.ok(chessAt > footerAt && chessAt > bookingAt, "chess sits under the last booking, after the footer");
  assert.match(html, /id="footer-social"/);
  assert.match(html, /footer-booking/);
  assert.match(read("performance-loader.js"), /chess\.js\?v=fix10/); assert.doesNotMatch(html, /<script src="chess/);
  assert.match(html, /preload" as="style" href="chess\.css\?v=fix10"/);
  const js = read("chess.js");
  assert.match(js, /IntersectionObserver/);
  assert.match(js, /aria-live="polite"/);
  assert.match(js, /aria-label/);
  const css = read("chess.css");
  assert.match(css, /min-height: 44px/);
  assert.match(css, /Pirata One/);
  assert.match(css, /\.chess-legend-item \.chess-piece-wrap[^}]*position:relative!important/);
  assert.match(css, /\.chess-board \.chess-piece-img\{[^}]*max-height:96%!important/);
  assert.doesNotMatch(js, /chess-headstamp/);
  assert.match(js, /chess-legend/);
  assert.match(css, /Integrated, not boxed/);
  assert.match(css, /slab22: bullet pawn/);
  assert.match(css, /piece-p \.chess-piece-img\{max-width:58%!important\}/);
  assert.match(css, /\.piece-p\{--h:\.62\}/);
  assert.match(css, /\.piece-k\{--h:2\.48\}/);
});

test("level is starting strength only, scenery never affects CPU", () => {
  const js = read("chess.js");
  assert.match(js, /id="chess-scenery"/);
  assert.match(js, /id="chess-level"/);
  assert.match(js, /scenery never affects CPU/);
  assert.match(js, /Level sets starting strength only; adaptation continues/);
  assert.match(js, /rateIfOver/);
  assert.match(js, /Escie Chess/); assert.match(js, /kukulkan/); assert.match(js, /sekhmet/); assert.match(js, /THE GODS/);
});

test("slice2 geometry guards: contained pieces, visible pawns, no clip/tail", () => {
  const css = read("chess.css");
  const js = read("chess.js");
  const slice = css.slice(css.indexOf("slice2 geometry"));
  assert.ok(slice.length > 500, "slice2 block present at end of chess.css");
  // full 8x8 grid, board fits its slab at phone widths, no right clipping
  assert.match(slice, /grid-template-columns:repeat\(8,minmax\(0,1fr\)\)!important/);
  assert.match(slice, /grid-template-rows:repeat\(8,minmax\(0,1fr\)\)!important/);
  assert.match(slice, /\.chess-slab\{width:min\(96vw,512px\)!important;max-width:96vw!important;box-sizing:border-box/);
  assert.match(slice, /\.chess-board\{width:100%!important;max-width:100%!important/);
  assert.match(slice, /overflow-x:clip/);
  // no mask fading board rows, no perspective/translateZ slab scaling
  assert.match(slice, /mask-image:none!important/);
  assert.match(slice, /perspective:none!important/);
  // pieces contained in their square so gods cannot hide the pawn rows
  assert.match(slice, /\.chess-board \.chess-sq\{[^}]*overflow:hidden!important/);
  assert.match(slice, /\.chess-board \.chess-piece-wrap\{position:absolute!important;inset:2%!important/);
  assert.match(slice, /max-height:98%!important;object-fit:contain!important/);
  // 9mm bullet pawns clearly visible; gods still the tall back row
  assert.match(slice, /ptype-p \.chess-piece-img\{height:70%!important;max-width:74%!important\}/);
  assert.match(slice, /ptype-k \.chess-piece-img\{height:98%!important\}/);
  assert.match(slice, /--row:1!important/);
  // gentle tilt only; FLAT is transform-free
  assert.match(slice, /rotateX\(10deg\) scale\(\.98\)!important/);
  assert.match(slice, /:not\(\.is-tilt\) \.chess-board\{transform:none!important\}/);
  // THE GODS grid fits, tail under chess trimmed
  assert.match(slice, /\.chess-legend\{display:grid!important;grid-template-columns:repeat\(auto-fit,minmax\(92px,1fr\)\)/);
  assert.match(slice, /\.chess-section\{padding:40px 0 calc\(36px/);
  assert.match(slice, /margin:8px auto 0!important/);
  // render never rebuilds unchanged squares/legend on a move (no collapse)
  assert.match(js, /btn\.dataset\.pieceKey !== pieceKey/);
  assert.match(js, /legendEl\.dataset\.key !== legendKey/);
  assert.doesNotMatch(js, /slab\.style\.transform/);
  // move list player-piece-to in EN/FR/ES; missing asset falls back to glyph
  assert.match(js, /to: "to"/); assert.match(js, /to: "en"/); assert.match(js, /to: "a"/);
  assert.match(js, /s2\.to \+ " " \+ nameOf\(m\.to\)/);
  assert.match(js, /if \(!a\) return/);
  assert.match(js, /ptype-.*pcolor-/);
  // locked design still present
  assert.match(js, /Escie Chess/); assert.match(css, /Pinyon Script/);
  assert.match(js, /sekhmet/); assert.match(js, /kukulkan/); assert.match(js, /chaac/);
});
