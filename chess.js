/* ESCIE chess — bottom-of-page board. Vanilla, no dependencies.
   Full legal move generation: castling, en passant, promotion,
   check / checkmate / stalemate / fifty-move / insufficient material.
   Engine half is environment-agnostic and exported for node tests;
   UI half only runs in a browser and only initialises when the
   section approaches the viewport, so the hero never pays for it. */
(function (global) {
  "use strict";

  var VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
  /* Small piece-square tables (white perspective, a8 first). */
  var PST = {
    p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10,
        5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5,
        5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40,
        -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30,
        -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30,
        -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10,
        -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10,
        -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10,
        -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5,
        -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5,
        -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10,
        -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5,
        0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10,
        -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30,
        -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30,
        -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10,
        20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20]
  };

  function sq(file, rank) { return rank * 8 + file; } /* rank 0 = rank 8 */
  function fileOf(i) { return i % 8; }
  function rankOf(i) { return Math.floor(i / 8); }
  function nameOf(i) { return "abcdefgh"[fileOf(i)] + (8 - rankOf(i)); }
  function opp(c) { return c === "w" ? "b" : "w"; }

  function startState() {
    var back = ["r", "n", "b", "q", "k", "b", "n", "r"];
    /* Egyptian queen side / Mayan king side gods, mirrored pairs */
    var gods = ["sekhmet", "anubis", "horus", "isis", "kukulkan", "itzamna", "jaguar", "chaac"];
    var board = new Array(64).fill(null);
    for (var f = 0; f < 8; f++) {
      board[sq(f, 0)] = { t: back[f], c: "b", v: gods[f] };
      board[sq(f, 1)] = { t: "p", c: "b", v: "pawn" };
      board[sq(f, 6)] = { t: "p", c: "w", v: "pawn" };
      board[sq(f, 7)] = { t: back[f], c: "w", v: gods[f] };
    }
    return { board: board, turn: "w", castling: { K: 1, Q: 1, k: 1, q: 1 },
             ep: -1, half: 0, full: 1 };
  }
  function clone(s) {
    return { board: s.board.slice(), turn: s.turn,
             castling: { K: s.castling.K, Q: s.castling.Q, k: s.castling.k, q: s.castling.q },
             ep: s.ep, half: s.half, full: s.full };
  }

  function attacked(board, target, by) {
    var tf = fileOf(target), tr = rankOf(target), f, r, i, p;
    /* pawns: a white pawn attacks upward (rank decreases) */
    var pr = by === "w" ? tr + 1 : tr - 1;
    if (pr >= 0 && pr < 8) for (var df = -1; df <= 1; df += 2) {
      f = tf + df; if (f < 0 || f > 7) continue;
      p = board[sq(f, pr)]; if (p && p.c === by && p.t === "p") return true;
    }
    var kn = [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
    for (i = 0; i < 8; i++) {
      f = tf + kn[i][0]; r = tr + kn[i][1];
      if (f < 0 || f > 7 || r < 0 || r > 7) continue;
      p = board[sq(f, r)]; if (p && p.c === by && p.t === "n") return true;
    }
    for (var kf = -1; kf <= 1; kf++) for (var kr = -1; kr <= 1; kr++) {
      if (!kf && !kr) continue;
      f = tf + kf; r = tr + kr;
      if (f < 0 || f > 7 || r < 0 || r > 7) continue;
      p = board[sq(f, r)]; if (p && p.c === by && p.t === "k") return true;
    }
    var dirs = [[1,0,"rq"],[-1,0,"rq"],[0,1,"rq"],[0,-1,"rq"],
                [1,1,"bq"],[1,-1,"bq"],[-1,1,"bq"],[-1,-1,"bq"]];
    for (i = 0; i < 8; i++) {
      f = tf; r = tr;
      for (;;) {
        f += dirs[i][0]; r += dirs[i][1];
        if (f < 0 || f > 7 || r < 0 || r > 7) break;
        p = board[sq(f, r)];
        if (p) { if (p.c === by && dirs[i][2].indexOf(p.t) >= 0) return true; break; }
      }
    }
    return false;
  }
  function kingSq(board, c) {
    for (var i = 0; i < 64; i++) { var p = board[i]; if (p && p.t === "k" && p.c === c) return i; }
    return -1;
  }
  function inCheck(s, c) { return attacked(s.board, kingSq(s.board, c), opp(c)); }

  function pseudoMoves(s, c) {
    var moves = [], board = s.board;
    function add(from, to, extra) {
      var m = { from: from, to: to, piece: board[from].t,
                capture: board[to] ? board[to].t : null };
      if (extra) for (var k in extra) m[k] = extra[k];
      moves.push(m);
    }
    for (var i = 0; i < 64; i++) {
      var p = board[i]; if (!p || p.c !== c) continue;
      var f = fileOf(i), r = rankOf(i), df, dr, nf, nr, t, q;
      if (p.t === "p") {
        var dir = c === "w" ? -1 : 1;
        var startRank = c === "w" ? 6 : 1;
        var promoRank = c === "w" ? 0 : 7;
        nr = r + dir;
        if (nr >= 0 && nr < 8 && !board[sq(f, nr)]) {
          if (nr === promoRank) ["q","r","b","n"].forEach(function (pr) {
            add(i, sq(f, nr), { promotion: pr }); });
          else {
            add(i, sq(f, nr));
            if (r === startRank && !board[sq(f, r + 2 * dir)])
              add(i, sq(f, r + 2 * dir), { double: true });
          }
        }
        for (df = -1; df <= 1; df += 2) {
          nf = f + df; if (nf < 0 || nf > 7 || nr < 0 || nr > 7) continue;
          t = sq(nf, nr); q = board[t];
          if (q && q.c !== c) {
            if (nr === promoRank) ["q","r","b","n"].forEach(function (pr) {
              add(i, t, { promotion: pr }); });
            else add(i, t);
          } else if (!q && t === s.ep) {
            add(i, t, { enPassant: true, capture: "p" });
          }
        }
      } else if (p.t === "n" || p.t === "k") {
        var steps = p.t === "n"
          ? [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]
          : [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
        for (var si = 0; si < steps.length; si++) {
          nf = f + steps[si][0]; nr = r + steps[si][1];
          if (nf < 0 || nf > 7 || nr < 0 || nr > 7) continue;
          q = board[sq(nf, nr)];
          if (!q || q.c !== c) add(i, sq(nf, nr));
        }
        if (p.t === "k") {
          var home = c === "w" ? 7 : 0;
          var rights = c === "w" ? ["K", "Q"] : ["k", "q"];
          if (i === sq(4, home) && !inCheck(s, c)) {
            if (s.castling[rights[0]] && !board[sq(5, home)] && !board[sq(6, home)] &&
                board[sq(7, home)] && board[sq(7, home)].t === "r" && board[sq(7, home)].c === c &&
                !attacked(board, sq(5, home), opp(c)) && !attacked(board, sq(6, home), opp(c)))
              add(i, sq(6, home), { castle: "K" });
            if (s.castling[rights[1]] && !board[sq(3, home)] && !board[sq(2, home)] && !board[sq(1, home)] &&
                board[sq(0, home)] && board[sq(0, home)].t === "r" && board[sq(0, home)].c === c &&
                !attacked(board, sq(3, home), opp(c)) && !attacked(board, sq(2, home), opp(c)))
              add(i, sq(2, home), { castle: "Q" });
          }
        }
      } else {
        var rays = p.t === "r" ? [[1,0],[-1,0],[0,1],[0,-1]]
                 : p.t === "b" ? [[1,1],[1,-1],[-1,1],[-1,-1]]
                 : [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
        for (var ri = 0; ri < rays.length; ri++) {
          nf = f; nr = r;
          for (;;) {
            nf += rays[ri][0]; nr += rays[ri][1];
            if (nf < 0 || nf > 7 || nr < 0 || nr > 7) break;
            q = board[sq(nf, nr)];
            if (!q) add(i, sq(nf, nr));
            else { if (q.c !== c) add(i, sq(nf, nr)); break; }
          }
        }
      }
    }
    return moves;
  }

  function applyMove(s, m) {
    var n = clone(s), board = n.board, p = board[m.from];
    board[m.from] = null;
    if (m.enPassant) board[sq(fileOf(m.to), rankOf(m.from))] = null;
    board[m.to] = m.promotion ? { t: m.promotion, c: p.c, v: { q: "isis", r: "sekhmet", b: "horus", n: "anubis" }[m.promotion] } : p;
    if (m.castle) {
      var home = p.c === "w" ? 7 : 0;
      if (m.castle === "K") { board[sq(5, home)] = board[sq(7, home)]; board[sq(7, home)] = null; }
      else { board[sq(3, home)] = board[sq(0, home)]; board[sq(0, home)] = null; }
    }
    if (p.t === "k") {
      if (p.c === "w") { n.castling.K = 0; n.castling.Q = 0; }
      else { n.castling.k = 0; n.castling.q = 0; }
    }
    [[sq(7,7),"K"],[sq(0,7),"Q"],[sq(7,0),"k"],[sq(0,0),"q"]].forEach(function (pair) {
      if (m.from === pair[0] || m.to === pair[0]) n.castling[pair[1]] = 0;
    });
    n.ep = m.double ? sq(fileOf(m.from), (rankOf(m.from) + rankOf(m.to)) / 2) : -1;
    n.half = (p.t === "p" || m.capture) ? 0 : s.half + 1;
    if (s.turn === "b") n.full = s.full + 1;
    n.turn = opp(s.turn);
    return n;
  }

  function legalMoves(s, c) {
    c = c || s.turn;
    return pseudoMoves(s, c).filter(function (m) {
      return !inCheck(applyMove(s, m), c);
    });
  }

  function insufficientMaterial(board) {
    var rest = [];
    for (var i = 0; i < 64; i++) { var p = board[i]; if (p && p.t !== "k") rest.push(p); }
    if (rest.length === 0) return true;
    if (rest.length === 1 && (rest[0].t === "b" || rest[0].t === "n")) return true;
    return false;
  }

  /* status: {over, result: 'checkmate'|'stalemate'|'draw'|null, winner, check} */
  function status(s) {
    var moves = legalMoves(s, s.turn), check = inCheck(s, s.turn);
    if (moves.length === 0) {
      if (check) return { over: true, result: "checkmate", winner: opp(s.turn), check: true };
      return { over: true, result: "stalemate", winner: null, check: false };
    }
    if (s.half >= 100 || insufficientMaterial(s.board))
      return { over: true, result: "draw", winner: null, check: check };
    return { over: false, result: null, winner: null, check: check };
  }

  function notation(s, m) {
    if (m.castle) var base = m.castle === "K" ? "O-O" : "O-O-O";
    else if (m.piece === "p") {
      base = (m.capture ? "abcdefgh"[fileOf(m.from)] + "x" : "") + nameOf(m.to);
      if (m.promotion) base += "=" + m.promotion.toUpperCase();
    } else {
      /* disambiguate same-type pieces that can also reach the square */
      var others = legalMoves(s, s.turn).filter(function (o) {
        return o.piece === m.piece && o.to === m.to && o.from !== m.from; });
      var dis = "";
      if (others.length) {
        var sameFile = others.some(function (o) { return fileOf(o.from) === fileOf(m.from); });
        dis = sameFile ? String(8 - rankOf(m.from)) : "abcdefgh"[fileOf(m.from)];
      }
      base = m.piece.toUpperCase() + dis + (m.capture ? "x" : "") + nameOf(m.to);
    }
    var next = applyMove(s, m), st = status(next);
    if (st.result === "checkmate") base += "#";
    else if (st.check) base += "+";
    return base;
  }

  function evaluate(s) { /* centipawns, white perspective */
    var score = 0;
    for (var i = 0; i < 64; i++) {
      var p = s.board[i]; if (!p) continue;
      var idx = p.c === "w" ? i : sq(fileOf(i), 7 - rankOf(i));
      var v = VALUES[p.t] + PST[p.t][idx];
      score += p.c === "w" ? v : -v;
    }
    return score;
  }
  function ordered(moves) {
    return moves.sort(function (a, b) {
      return ((b.capture ? VALUES[b.capture] : 0) + (b.promotion ? 900 : 0)) -
             ((a.capture ? VALUES[a.capture] : 0) + (a.promotion ? 900 : 0));
    });
  }
  function search(s, depth, alpha, beta) {
    if (depth === 0) return (s.turn === "w" ? 1 : -1) * evaluate(s);
    var moves = ordered(legalMoves(s, s.turn));
    if (moves.length === 0) return inCheck(s, s.turn) ? -100000 - depth : 0;
    if (s.half >= 100 || insufficientMaterial(s.board)) return 0;
    var best = -Infinity;
    for (var i = 0; i < moves.length; i++) {
      var sc = -search(applyMove(s, moves[i]), depth - 1, -beta, -alpha);
      if (sc > best) best = sc;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best;
  }
  /* depth 1 easy (with blunders), 2 medium, 3 hard */
  function bestMove(s, depth, random) {
    var moves = ordered(legalMoves(s, s.turn));
    if (!moves.length) return null;
    var scored = moves.map(function (m) {
      return { m: m, sc: -search(applyMove(s, m), depth - 1, -Infinity, Infinity) };
    }).sort(function (a, b) { return b.sc - a.sc; });
    if (depth <= 1 && random) {
      var pool = scored.filter(function (x) { return x.sc >= scored[0].sc - 220; });
      return pool[Math.floor(random() * pool.length)].m;
    }
    var top = scored.filter(function (x) { return x.sc === scored[0].sc; });
    return top[Math.floor((random ? random() : 0) * top.length)].m;
  }

  var Engine = { startState: startState, clone: clone, legalMoves: legalMoves,
    applyMove: applyMove, status: status, notation: notation, inCheck: inCheck,
    bestMove: bestMove, evaluate: evaluate, nameOf: nameOf, opp: opp };
  if (typeof module !== "undefined" && module.exports) module.exports = Engine;
  global.ESCIE_CHESS = Engine;

  /* ---------------- UI (browser only) ---------------- */
  if (typeof document === "undefined") return;

  var GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };

  /* Gods v6: pawns are 9mm bullets; back row Egyptian queen side
     (Sekhmet/Anubis/Horus/Isis) and Mayan king side
     (Kukulkan/Itzamna/jaguar/Chaac), mirrored refined pairs.
     Gold army vivid gold + subtle purple accent; navy army blue
     enamel detailing + gold trim. Individual assets per god. */
  var GOD = { kukulkan: "Kukulkan", isis: "Isis", sekhmet: "Sekhmet", chaac: "Chaac",
              horus: "Horus", itzamna: "Itzamna", anubis: "Anubis", jaguar: "Jaguar", pawn: "" };
  function pieceSVG(t,c,v){
    var key = (c === "w" ? "gold-" : "blue-") + (v || {k:"kukulkan",q:"isis",r:"sekhmet",b:"horus",n:"anubis",p:"pawn"}[t]);
    var a=(window.ESCIE_CHESS_ASSETS||{})[key]||"";
    var wrap = 'chess-piece-wrap piece-'+t+' piece-'+c+' ptype-'+t+' pcolor-'+c;
    if (!a) return '<span class="'+wrap+'" aria-hidden="true"><span class="chess-piece is-'+c+'">'+GLYPH[t]+'</span></span>';
    return '<span class="'+wrap+'" aria-hidden="true"><img class="chess-piece-img" src="'+a+'" alt="" draggable="false"></span>';
  }
  var STR = {
    en: { title: "Escie Chess", lede: "You made it to the end. Make your move.",
      yourMove: "Your move.", thinking: "The house is thinking…",
      check: "Check.", checkmateYou: "Checkmate. The board is yours.",
      checkmateHouse: "Checkmate. The house takes it.",
      stalemate: "Stalemate. Nobody moves.", draw: "Draw. The board rests.",
      newGame: "NEW GAME", undo: "UNDO", level: "LEVEL", adaptive:"ADAPTIVE", flip:"FLIP BOARD", tilt:"3D / FLAT",
      easy: "STREET", medium: "CITY", hard: "HOUSE", scenery: "SCENERY",
      side: "PLAY AS", white: "GOLD", black: "NAVY",
      promote: "Promote to", to: "to", boardLabel: "Chess board",
      piece: { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" },
      colour: { w: "gold", b: "navy" }, empty: "empty",
      legalTarget: "legal move", selected: "selected", moves: "Moves", legend: "THE GODS", caliber: { k: "8\u00d768mm", q: ".30-06", r: "12 gauge", b: ".223", n: ".45 hollow point", p: "9mm" } },
    fr: { title: "Escie Chess", lede: "Tu es arrivé au bout. À toi de jouer.",
      yourMove: "À toi de jouer.", thinking: "La maison réfléchit…",
      check: "Échec.", checkmateYou: "Échec et mat. L'échiquier est à toi.",
      checkmateHouse: "Échec et mat. La maison l'emporte.",
      stalemate: "Pat. Personne ne bouge.", draw: "Nulle. L'échiquier se repose.",
      newGame: "NOUVELLE PARTIE", undo: "ANNULER", level: "NIVEAU", adaptive:"ADAPTATIF", flip:"RETOURNER", tilt:"3D / PLAT",
      easy: "RUE", medium: "VILLE", hard: "MAISON", scenery: "DÉCOR",
      side: "JOUER", white: "OR", black: "MARINE",
      promote: "Promouvoir en", to: "en", boardLabel: "Échiquier",
      piece: { k: "roi", q: "dame", r: "tour", b: "fou", n: "cavalier", p: "pion" },
      colour: { w: "blanc", b: "noir" }, empty: "vide",
      legalTarget: "coup légal", selected: "sélectionné", moves: "Coups", legend: "LES DIEUX", caliber: { k: "8\u00d768mm", q: ".30-06", r: "calibre 12", b: ".223", n: ".45 pointe creuse", p: "9mm" } },
    es: { title: "Escie Chess", lede: "Llegaste al final. Haz tu jugada.",
      yourMove: "Tu turno.", thinking: "La casa está pensando…",
      check: "Jaque.", checkmateYou: "Jaque mate. El tablero es tuyo.",
      checkmateHouse: "Jaque mate. La casa se lo lleva.",
      stalemate: "Ahogado. Nadie se mueve.", draw: "Tablas. El tablero descansa.",
      newGame: "NUEVA PARTIDA", undo: "DESHACER", level: "NIVEL", adaptive:"ADAPTATIVO", flip:"GIRAR", tilt:"3D / PLANO",
      easy: "CALLE", medium: "CIUDAD", hard: "CASA", scenery: "ESCENA",
      side: "JUGAR COMO", white: "ORO", black: "AZUL",
      promote: "Coronar como", to: "a", boardLabel: "Tablero de ajedrez",
      piece: { k: "rey", q: "dama", r: "torre", b: "alfil", n: "caballo", p: "peón" },
      colour: { w: "blanco", b: "negro" }, empty: "vacío",
      legalTarget: "jugada legal", selected: "seleccionado", moves: "Jugadas", legend: "LOS DIOSES", caliber: { k: "8\u00d768mm", q: ".30-06", r: "calibre 12", b: ".223", n: ".45 punta hueca", p: "9mm" } }
  };
  function lang() {
    var l = (global.ESCIE_STATE && global.ESCIE_STATE.language) || "";
    if (!STR[l]) { try { l = localStorage.getItem("escie-language") || "en"; } catch (e) { l = "en"; } }
    return STR[l] ? l : "en";
  }

  function init() {
    var root = document.getElementById("chess-root");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";

    var state = startState(), history = [], log = [], gameSeq = 0;
    var player = "w", orientation = "w", depth = 2, adaptive = true, scenery = "city", tilt = true, ratedGame = false, selected = -1, targets = [], busy = false, pendingPromo = null, inspected = null;

    root.innerHTML =
      '<p class="chess-status" id="chess-status" role="status" aria-live="polite"></p>' +
      '<div class="chess-slab is-tilt" id="chess-slab"><div class="chess-board" id="chess-board" role="group"></div></div>' +
      '<div class="chess-promo" id="chess-promo" hidden></div>' +
      '<div class="chess-controls">' +
        '<button type="button" class="chess-btn" id="chess-new"></button>' +
        '<button type="button" class="chess-btn" id="chess-undo"></button>' + '<button type="button" class="chess-btn" id="chess-flip"></button>' + '<button type="button" class="chess-btn" id="chess-tilt" aria-pressed="true"></button>' +
        '<label class="chess-field"><span id="chess-scenery-label"></span>' +
          '<select id="chess-scenery" class="chess-select">' +
            '<option value="street"></option><option value="city" selected></option><option value="house"></option>' +
          '</select></label>' +
        '<label class="chess-field"><span id="chess-level-label"></span>' +
          '<select id="chess-level" class="chess-select">' +
            '<option value="1">I</option><option value="2" selected>II</option><option value="3">III</option>' +
          '</select></label>' +
        '<label class="chess-field"><span id="chess-side-label"></span>' +
          '<select id="chess-side" class="chess-select">' +
            '<option value="w" selected></option><option value="b"></option>' +
          '</select></label>' +
      '</div>' +
      '<div class="chess-legend" id="chess-legend"></div>' +
      '<ol class="chess-moves" id="chess-moves" aria-label=""></ol>';

    var boardEl = root.querySelector("#chess-board");
    var statusEl = root.querySelector("#chess-status");
    var promoEl = root.querySelector("#chess-promo");
    var movesEl = root.querySelector("#chess-moves");
    var squares = [];
    for (var i = 0; i < 64; i++) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chess-sq";
      (function (btn) { btn.addEventListener("click", function () { onSquare(+btn.dataset.sq); }); })(b);
      boardEl.appendChild(b); squares.push(b);
    }

    function t() { return STR[lang()]; }
    function displayOrder() {
      var order = [];
      for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++)
        order.push(orientation === "w" ? sq(f, r) : sq(7 - f, 7 - r));
      return order;
    }
    function statusText() {
      var st = status(state), s = t();
      if (st.result === "checkmate") return st.winner === player ? s.checkmateYou : s.checkmateHouse;
      if (st.result === "stalemate") return s.stalemate;
      if (st.result === "draw") return s.draw;
      if (busy) return s.thinking;
      return (st.check ? s.check + " " : "") + s.yourMove;
    }

    function loadAdaptive(){ try{ var d=JSON.parse(localStorage.getItem("escie-chess-adaptive")||"{}"); if(d.depth>=1&&d.depth<=3) depth=d.depth; }catch(e){} }
    function saveAdaptive(){ try{ localStorage.setItem("escie-chess-adaptive", JSON.stringify({depth:depth})); }catch(e){} }
    function rateIfOver(){ var st=status(state); if(!adaptive||ratedGame||!st.over) return; ratedGame=true;
      if(st.result==="checkmate"){ depth = st.winner===player ? Math.min(3,depth+1) : Math.max(1,depth-1); saveAdaptive(); } }
    loadAdaptive();
    function render() { rateIfOver();
      var s = t(), order = displayOrder();
      var title = document.getElementById("chess-heading");
      var lede = document.getElementById("chess-lede");
      if (title) title.textContent = s.title;
      if (lede) lede.textContent = s.lede;
      boardEl.setAttribute("aria-label", s.boardLabel); boardEl.dataset.orientation = orientation;
      root.querySelector("#chess-new").textContent = s.newGame;
      root.querySelector("#chess-undo").textContent = s.undo; root.querySelector("#chess-flip").textContent = s.flip; root.querySelector("#chess-tilt").textContent = tilt ? "3D \u2713 / " + s.tilt.split("/")[1].trim() : "3D / " + s.tilt.split("/")[1].trim() + " \u2713";
      root.querySelector("#chess-undo").disabled = busy || history.length === 0;
      root.querySelector("#chess-scenery-label").textContent = s.scenery; root.querySelector("#chess-level-label").textContent = s.level;
      root.querySelector("#chess-side-label").textContent = s.side; root.querySelector("#chess-level").value = String(depth);
      var scn = root.querySelector("#chess-scenery");
      scn.options[0].textContent = s.easy; scn.options[1].textContent = s.medium; scn.options[2].textContent = s.hard;
      var side = root.querySelector("#chess-side");
      side.options[0].textContent = s.white; side.options[1].textContent = s.black;
      movesEl.setAttribute("aria-label", s.moves);
      statusEl.textContent = inspected ? inspected : statusText() + (log.length ? "  " + log[log.length-1] : "");
      var legendEl = root.querySelector("#chess-legend");
      var legendKey = lang() + "|" + player;
      if (legendEl.dataset.key !== legendKey) { legendEl.dataset.key = legendKey;
      legendEl.innerHTML = '<span class="chess-legend-title">' + s.legend + '</span>' +
        [["k","kukulkan"],["q","isis"],["r","sekhmet"],["r","chaac"],["b","horus"],["b","itzamna"],["n","anubis"],["n","jaguar"],["p","pawn"]].map(function(e){
          var pt=e[0], v=e[1], nm = s.piece[pt]; nm = nm.charAt(0).toUpperCase() + nm.slice(1);
          var sub = v === "pawn" ? s.caliber.p : GOD[v];
          return '<span class="chess-legend-item">' + pieceSVG(pt, player, v) + '<span>' + nm + '<small>' + sub + '</small></span></span>';
        }).join(""); }

      var targetSet = {};
      targets.forEach(function (m) { targetSet[m.to] = m; });
      var last = history.length ? history[history.length - 1].move : null;
      var checkSq = inCheck(state, state.turn) ? kingSq(state.board, state.turn) : -1;
      order.forEach(function (idx, pos) {
        var btn = squares[pos], p = state.board[idx];
        btn.dataset.sq = idx;
        var light = (fileOf(idx) + rankOf(idx)) % 2 === 0;
        btn.className = "chess-sq " + (light ? "is-light" : "is-dark") +
          (idx === selected ? " is-selected" : "") +
          (targetSet[idx] ? " is-target" + (targetSet[idx].capture ? " is-capture" : "") : "") +
          (last && (idx === last.from || idx === last.to) ? " is-last" : "") +
          (idx === checkSq ? " is-check" : "");
        var pieceKey = p ? p.c + p.t + (p.v || "") : "";
        if (btn.dataset.pieceKey !== pieceKey) { btn.dataset.pieceKey = pieceKey; btn.innerHTML = p ? pieceSVG(p.t,p.c,p.v) : ""; }
        var label = nameOf(idx) + ", " + (p ? s.colour[p.c] + " " + s.piece[p.t] : s.empty);
        if (idx === selected) label += ", " + s.selected;
        if (targetSet[idx]) label += ", " + s.legalTarget;
        btn.setAttribute("aria-label", label);
        btn.setAttribute("aria-pressed", idx === selected ? "true" : "false");
        btn.disabled = busy || status(state).over;
      });
      movesEl.innerHTML = "";
      for (var mi = 0; mi < log.length; mi += 2) {
        var li = document.createElement("li");
        li.textContent = log[mi] + (log[mi + 1] ? "  " + log[mi + 1] : "");
        movesEl.appendChild(li);
      }
      movesEl.scrollTop = movesEl.scrollHeight;
    }

    function doMove(m) {
      history.push({ state: state, move: m });
      var mp = state.board[m.from], s2 = t();
      var colourName = mp.c === "w" ? s2.white : s2.black;
      var pieceName = s2.piece[m.promotion || mp.t];
      pieceName = pieceName.charAt(0).toUpperCase() + pieceName.slice(1);
      log.push(colourName + " \u2014 " + pieceName + " \u2014 " + s2.to + " " + nameOf(m.to));
      state = applyMove(state, m);
      selected = -1; targets = []; pendingPromo = null; promoEl.hidden = true; inspected = null;
      render();
    }
    function houseMove() {
      if (status(state).over || state.turn === player) { busy = false; render(); return; }
      busy = true; render();
      var seq = gameSeq;
      setTimeout(function () { if (seq !== gameSeq) return;
        var m = bestMove(state, depth, Math.random);
        busy = false;
        if (m) doMove(m); else render();
      }, 350);
    }
    function onSquare(idx) {
      if (busy || status(state).over || state.turn !== player || pendingPromo) return;
      var target = targets.filter(function (m) { return m.to === idx; });
      if (selected >= 0 && target.length) {
        if (target[0].promotion) { showPromo(target); return; }
        doMove(target[0]); houseMove(); return;
      }
      var p = state.board[idx];
      if (p) { var pn = t().piece[p.t]; inspected = (p.c === "w" ? t().white : t().black) + " \u2014 " + pn.charAt(0).toUpperCase() + pn.slice(1) + (p.v && p.v !== "pawn" ? " " + GOD[p.v] : " \u2014 " + t().caliber[p.t]) + " \u2014 " + nameOf(idx); }
      else inspected = null;
      if (p && p.c === player) {
        selected = idx === selected ? -1 : idx;
        targets = selected >= 0
          ? legalMoves(state, player).filter(function (m) { return m.from === idx; }) : [];
      } else { selected = -1; targets = []; }
      render();
    }
    function showPromo(options) {
      pendingPromo = options;
      promoEl.innerHTML = "";
      var label = document.createElement("span");
      label.className = "chess-promo-label"; label.textContent = t().promote;
      promoEl.appendChild(label);
      options.forEach(function (m) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "chess-btn chess-promo-btn";
        b.innerHTML = pieceSVG(m.promotion,player);
        b.setAttribute("aria-label", t().promote + " " + t().piece[m.promotion]);
        b.addEventListener("click", function () { doMove(m); houseMove(); });
        promoEl.appendChild(b);
      });
      promoEl.hidden = false;
      var first = promoEl.querySelector("button"); if (first) first.focus();
    }
    function newGame() {
      gameSeq++;
      state = startState(); history = []; log = [];
      selected = -1; targets = []; busy = false; pendingPromo = null; promoEl.hidden = true; ratedGame = false;
      render(); houseMove();
    }
    root.querySelector("#chess-new").addEventListener("click", newGame);
    root.querySelector("#chess-undo").addEventListener("click", function () {
      if (busy || !history.length) return;
      /* take back the house reply and the player's move together */
      var steps = state.turn === player && history.length >= 2 ? 2 : 1;
      for (var i = 0; i < steps; i++) { state = history.pop().state; log.pop(); }
      selected = -1; targets = []; render();
    });
    function applyScenery(){ var slab=root; var a=(window.ESCIE_CHESS_ASSETS||{})["scenery-"+scenery]; if(slab){slab.dataset.scenery=scenery; if(a) slab.style.setProperty("--chess-scenery","url("+a+")");} try{localStorage.setItem("escie-chess-scenery",scenery);}catch(e){} }
    try{ var savedScenery=localStorage.getItem("escie-chess-scenery"); if(savedScenery==="street"||savedScenery==="city"||savedScenery==="house") scenery=savedScenery; }catch(e){}
    root.querySelector("#chess-scenery").value=scenery; applyScenery();
    root.querySelector("#chess-scenery").addEventListener("change", function (e) { scenery=e.target.value; applyScenery(); /* scenery never affects CPU strength */ });
    /* Level sets starting strength only; adaptation continues after every rated game regardless. */
    var levelSel=root.querySelector("#chess-level"); levelSel.value=String(depth);
    levelSel.addEventListener("change", function (e) { depth=Math.max(1,Math.min(3,+e.target.value||2)); saveAdaptive(); render(); });
    root.querySelector("#chess-flip").addEventListener("click", function(){ orientation = opp(orientation); selected=-1; targets=[]; render(); });
    root.querySelector("#chess-tilt").addEventListener("click", function(e){ tilt=!tilt; root.querySelector("#chess-slab").classList.toggle("is-tilt",tilt); e.currentTarget.setAttribute("aria-pressed", tilt?"true":"false"); render(); });
    root.querySelector("#chess-side").addEventListener("change", function (e) { player = e.target.value; orientation = player; newGame(); });
    document.querySelectorAll("[data-language]").forEach(function (btn) {
      btn.addEventListener("click", function () { setTimeout(render, 0); });
    });
    /* parallax: scenery drifts slower than slab on scroll/pointer */
    if (!window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var ticking=false;
      function parallax(){
        var r=root.getBoundingClientRect(), vh=window.innerHeight||800;
        var p=Math.max(-1,Math.min(1,(r.top+r.height/2-vh/2)/vh));
        root.style.backgroundPosition="center, "+(50+p*4)+"% "+(50+p*7)+"%";
        ticking=false;
      }
      window.addEventListener("scroll",function(){ if(!ticking){ticking=true;requestAnimationFrame(parallax);} },{passive:true});
      parallax();
    }
    render();
  }

  function paintHeading() {
    var s = STR[lang()], title = document.getElementById("chess-heading"), lede = document.getElementById("chess-lede");
    if (title) title.textContent = s.title;
    if (lede) lede.textContent = s.lede;
  }
  function boot() {
    paintHeading();
    document.querySelectorAll("[data-language]").forEach(function (btn) {
      btn.addEventListener("click", function () { setTimeout(paintHeading, 0); });
    });
    var section = document.getElementById("chess");
    if (!section) return;
    if ("IntersectionObserver" in global) {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); init(); }
      }, { rootMargin: "500px 0px" });
      io.observe(section);
    } else init();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(typeof window !== "undefined" ? window : globalThis);
