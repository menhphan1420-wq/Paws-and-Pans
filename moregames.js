// The second set of extra minigames, so every friend has two. Same shape as in minigames.js.

// ---------------- Paint Bowl (flood fill from the top-left corner) ----------------
const PAINT = ['#ff6f7d', '#ffc94a', '#5fd6a4', '#63c5ff', '#b79cff', '#ff9f4a'];
function floodArea(cells, side) {
  const seen = new Set([0]), todo = [0];
  while (todo.length) for (const j of slideNeighbours(todo.pop(), side)) if (!seen.has(j) && cells[j] === cells[0]) { seen.add(j); todo.push(j); }
  return seen;
}
function flood(cells, side, color) { for (const i of floodArea(cells, side)) cells[i] = color; }
// the color that grows the painted area the most
function floodBest(cells, side, colors) {
  let best = -1, size = -1;
  for (let c = 0; c < colors; c++) {
    if (c === cells[0]) continue;
    const next = [...cells]; flood(next, side, c);
    const n = floodArea(next, side).size;
    if (n > size) { size = n; best = c; }
  }
  return best;
}
function floodMove(s, color) {
  if (color === s.cells[0]) return '';
  remember(s, ['cells', 'left']);
  s.hint = -1; flood(s.cells, s.side, color); s.left--;
  if (s.cells.every(v => v === s.cells[0])) { if (s.plus) s.bonus = s.left * 5; return 'win'; }
  return s.left <= 0 ? 'lose' : '';
}

// ---------------- Lantern Lines (turn the pipes until everything is lit) ----------------
// each tile is a set of openings: 1 up, 2 right, 4 down, 8 left
const turnTile = m => ((m << 1) | (m >> 3)) & 15;
function pipeLit(tiles, side) {
  const mid = Math.floor(side / 2) * side + Math.floor(side / 2), lit = new Set([mid]), todo = [mid];
  while (todo.length) {
    const i = todo.pop(), x = i % side, y = Math.floor(i / side);
    [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]].forEach(([dx, dy, out, back]) => {
      const nx = x + dx, ny = y + dy, j = ny * side + nx;
      if (nx >= 0 && ny >= 0 && nx < side && ny < side && tiles[i] & out && tiles[j] & back && !lit.has(j)) { lit.add(j); todo.push(j); }
    });
  }
  return lit;
}
// a random tree joining every square, so there is always a solution
function pipeTree(side) {
  const tiles = Array(side * side).fill(0), seen = new Set([rnd(side * side)]);
  while (seen.size < side * side) {
    const edges = [];
    for (const i of seen) for (const j of slideNeighbours(i, side)) if (!seen.has(j)) edges.push([i, j]);
    const [i, j] = edges[rnd(edges.length)], d = j - i;
    tiles[i] |= d === -side ? 1 : d === 1 ? 2 : d === side ? 4 : 8;
    tiles[j] |= d === -side ? 4 : d === 1 ? 8 : d === side ? 1 : 2;
    seen.add(j);
  }
  return tiles;
}
const pipeDone = s => pipeLit(s.tiles, s.side).size === s.tiles.length;
function pipeSvg(m) {
  const ends = [[1, 50, 0], [2, 100, 50], [4, 50, 100], [8, 0, 50]].filter(e => m & e[0]);
  return `<svg viewBox="0 0 100 100">${ends.map(([, x, y]) => `<path d="M50 50L${x} ${y}" stroke="currentColor" stroke-width="18" stroke-linecap="round"/>`).join('')}<circle cx="50" cy="50" r="${ends.length === 1 ? 22 : 9}" fill="currentColor"/></svg>`;
}

// ---------------- Spice Jars (sort the colors) ----------------
const JAR = 4;
const jarCanPour = (jars, a, b) => a !== b && jars[a].length > 0 && jars[b].length < JAR && (!jars[b].length || jars[b].at(-1) === jars[a].at(-1));
function jarPour(jars, a, b) { const c = jars[a].at(-1); do jars[b].push(jars[a].pop()); while (jars[a].at(-1) === c && jars[b].length < JAR); }
const jarFull = j => j.length === JAR && j.every(v => v === j[0]);
const jarsDone = jars => jars.every(j => !j.length || jarFull(j));
// search for a way to finish; gives up after `limit` positions
function jarSolvable(start, limit = 20000) {
  const seen = new Set();
  const go = jars => {
    if (jarsDone(jars)) return true;
    const key = jars.map(j => j.join('')).sort().join('|');
    if (seen.has(key) || seen.size > limit) return false;
    seen.add(key);
    for (let a = 0; a < jars.length; a++) for (let b = 0; b < jars.length; b++) {
      if (!jarCanPour(jars, a, b) || jarFull(jars[a]) || (!jars[b].length && jars[a].every(v => v === jars[a][0]))) continue;
      const next = jars.map(j => [...j]); jarPour(next, a, b);
      if (go(next)) return true;
    }
    return false;
  };
  return go(start);
}
function makeJars(colors) {
  for (;;) {
    const all = shuffled(range(colors * JAR).map(i => Math.floor(i / JAR)));
    const jars = [...range(colors).map(i => all.slice(i * JAR, i * JAR + JAR)), [], []];
    if (!jars.some(jarFull) && jarSolvable(jars.map(j => [...j]))) return jars;
  }
}
const jarsStuck = jars => !jars.some((_, a) => jars.some((_, b) => jarCanPour(jars, a, b) && !(jars[b].length === 0 && jars[a].every(v => v === jars[a][0]))));

// ---------------- Royal Flip (reversi against Sir Loaf) ----------------
// 1 is you, 2 is your friend
function flips(b, n, i, who) {
  if (b[i]) return [];
  const x = i % n, y = Math.floor(i / n), out = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const run = [];
    for (let nx = x + dx, ny = y + dy; nx >= 0 && ny >= 0 && nx < n && ny < n; nx += dx, ny += dy) {
      const j = ny * n + nx;
      if (b[j] === 3 - who) run.push(j); else { if (b[j] === who) out.push(...run); break; }
    }
  }
  return out;
}
const flipMoves = (b, n, who) => range(n * n).filter(i => flips(b, n, i, who).length);
function flipPut(b, n, i, who) { for (const j of flips(b, n, i, who)) b[j] = who; b[i] = who; }
// corners are worth a lot, the squares beside them are risky
function squareWorth(n, i) {
  const x = Math.min(i % n, n - 1 - i % n), y = Math.min(Math.floor(i / n), n - 1 - Math.floor(i / n));
  return !x && !y ? 100 : x < 2 && y < 2 ? (x && y ? -40 : -20) : !x || !y ? 10 : 1;
}
const flipCount = (b, who) => b.filter(v => v === who).length;
function flipValue(b, n, who) {
  let v = 0;
  b.forEach((c, i) => { if (c) v += (c === who ? 1 : -1) * squareWorth(n, i); });
  return v + 5 * (flipMoves(b, n, who).length - flipMoves(b, n, 3 - who).length);
}
function flipSearch(b, n, who, depth, alpha = -1e9, beta = 1e9) {
  let moves = flipMoves(b, n, who);
  if (!moves.length && !flipMoves(b, n, 3 - who).length) return { move: -1, v: (flipCount(b, who) - flipCount(b, 3 - who)) * 10000 };
  if (!depth) return { move: -1, v: flipValue(b, n, who) };
  if (!moves.length) return { move: -1, v: -flipSearch(b, n, 3 - who, depth - 1, -beta, -alpha).v };
  let best = -1e9, move = moves[0];
  for (const i of moves) {
    const next = [...b]; flipPut(next, n, i, who);
    const v = -flipSearch(next, n, 3 - who, depth - 1, -beta, -alpha).v;
    if (v > best) { best = v; move = i; }
    alpha = Math.max(alpha, v);
    if (alpha >= beta) break;
  }
  return { move, v: best };
}
function flipRival(s) {
  const moves = flipMoves(s.board, s.side, 2);
  if (s.depth === 0) return moves[rnd(moves.length)];
  return flipSearch(s.board, s.side, 2, s.depth).move;
}
function flipPlay(s, i) {
  if (!flips(s.board, s.side, i, 1).length) return '';
  if (s.plus) remember(s, ['board', 'last']);
  s.hint = -1; flipPut(s.board, s.side, i, 1); s.last = -1;
  // your friend keeps playing while you have nowhere to go
  while (flipMoves(s.board, s.side, 2).length) {
    s.last = flipRival(s); flipPut(s.board, s.side, s.last, 2);
    if (flipMoves(s.board, s.side, 1).length) return '';
  }
  if (flipMoves(s.board, s.side, 1).length) return '';
  const lead = flipCount(s.board, 1) - flipCount(s.board, 2);
  if (s.plus) s.bonus = Math.max(0, lead) * 2;
  return lead > 0 ? 'win' : 'lose';
}

Object.assign(GAMES, {
  flood: {
    name: 'Paint Bowl', icon: '🎨', help: 'Pick a color to paint outward from the top-left corner. The small number on each color is how many squares it would add. Make the whole board one color before you run out of moves.',
    extras: ['💡 2 hints', '⭐ Bonus coins for every move left over', 'Bigger bowls'], undo: true,
    create(level, plus) {
      const side = (plus ? [10, 12, 14] : [8, 10, 12])[lvl(level)], colors = [4, 5, 6][lvl(level)], cells = range(side * side).map(() => rnd(colors));
      let need = 0; for (const t = [...cells]; !t.every(v => v === t[0]); need++) flood(t, side, floodBest(t, side, colors));
      return { side, colors, cells, left: need + [4, 3, 2][lvl(level)], hints: 2, hint: -1 };
    },
    view(s) {
      const area = floodArea(s.cells, s.side);
      const gain = c => { if (c === s.cells[0]) return 0; const t = [...s.cells]; flood(t, s.side, c); return floodArea(t, s.side).size - area.size; };
      const pad = range(s.colors).map(c => `<button data-act="color" data-arg="${c}" class="paint${c === s.hint ? ' on' : ''}" style="background:${PAINT[c]}" aria-label="Color ${c + 1}, adds ${gain(c)}">${c === s.hint ? '💡' : c + 1}<sub>+${gain(c)}</sub></button>`).join('') +
        '<br>' + btn('undo', '↩️ Undo') + (s.plus ? btn('hint', '💡 Hint', s.hints) : '');
      return { cols: s.side, ratio: 1, cells: s.cells.map((v, i) => ['dab' + (area.has(i) ? ' mine' : ''), v + 1, `background:${PAINT[v]}`]), pad, status: `${s.left} moves left` };
    },
    tap(s, i) { return s.left > 0 ? floodMove(s, s.cells[i]) : ''; },
    act(s, name, arg) {
      if (name === 'color') return s.left > 0 ? floodMove(s, +arg) : '';
      if (name === 'undo' && undo(s, ['cells', 'left'])) s.hint = -1;
      if (name === 'hint' && s.hints && s.hint < 0) { s.hints--; s.hint = floodBest(s.cells, s.side, s.colors); }
      return '';
    },
  },
  pipes: {
    name: 'Lantern Lines', icon: '🏮', help: 'Tap a tile to turn it. Connect every tile to the lantern in the middle. Right-click, press and hold, or use Lock to keep a tile you are sure of.',
    undo: true,
    extras: ['💡 3 hints that set a tile right and lock it', '⭐ Bonus coins for few turns', 'Bigger nets, up to 7×7'],
    create(level, plus) {
      const side = (plus ? [5, 6, 7] : [4, 5, 6])[lvl(level)], sol = pipeTree(side);
      let tiles, par;
      do {
        par = 0;
        tiles = sol.map(m => { const k = rnd(4); let t = m; for (let i = 0; i < k; i++) t = turnTile(t);
          let back = 0; for (let u = t; u !== m; u = turnTile(u)) back++; par += back; return t; });
      } while (pipeLit(tiles, side).size === side * side);
      return { side, sol, tiles, par, moves: 0, hints: 3, lock: Array(side * side).fill(0), locking: false };
    },
    view(s) {
      const lit = pipeLit(s.tiles, s.side), mid = Math.floor(s.tiles.length / 2);
      return { cols: s.side, ratio: 1, cells: s.tiles.map((m, i) => ['pipe' + (lit.has(i) ? ' lit' : '') + (s.lock[i] ? ' locked' : '') + (i === mid ? ' source' : ''), pipeSvg(m)]),
        pad: `<button data-act="lock" class="${s.locking ? 'on' : ''}">🔒 Lock ${s.locking ? 'on' : 'off'}</button>` + btn('undo', '↩️ Undo') + (s.plus ? btn('hint', '💡 Hint', s.hints) : ''),
        status: `${lit.size}/${s.tiles.length} lit · ${s.moves} turns${s.plus ? ' · par ' + s.par : ''}` };
    },
    tap(s, i, lock) {
      if (lock || s.locking) { s.lock[i] ^= 1; return ''; }
      if (s.lock[i]) return '';
      remember(s, ['tiles', 'lock']);
      s.tiles[i] = turnTile(s.tiles[i]); s.moves++;
      if (!pipeDone(s)) return '';
      if (s.plus) s.bonus = s.moves <= s.par ? 40 : 0;
      return 'win';
    },
    act(s, name) {
      if (name === 'lock') s.locking = !s.locking;
      if (name === 'undo') undo(s, ['tiles', 'lock']);
      if (name === 'hint' && s.hints) {
        const wrong = range(s.tiles.length).filter(i => s.tiles[i] !== s.sol[i]);
        if (wrong.length) { remember(s, ['tiles', 'lock']); s.hints--; const i = wrong[rnd(wrong.length)]; s.tiles[i] = s.sol[i]; s.lock[i] = 1; return pipeDone(s) ? 'win' : ''; }
      }
      return '';
    },
  },
  jars: {
    name: 'Spice Jars', icon: '🫙', help: 'Tap a jar, then another, to pour. Spices only go onto the same color. Give every color its own jar.',
    undo: true,
    extras: ['❓ Mystery layers stay hidden until they reach the top', '🫙 One extra empty jar', 'One more spice'],
    create(level, plus) {
      const jars = makeJars((plus ? [4, 6, 8] : [3, 5, 7])[lvl(level)]);
      return { jars, sel: -1, moves: 0, extra: 1, seen: jars.map(j => j.map((_, k) => k === j.length - 1 ? 1 : 0)) };
    },
    view(s, over) {
      const marks = ['●', '▲', '■', '★', '♦', '♥', '✚', '☾'], cols = Math.min(5, Math.ceil(s.jars.length / 2));
      const cells = s.jars.map((j, a) => ['jar' + (a === s.sel ? ' sel' : '') + (jarFull(j) ? ' done' : ''), range(JAR).map(k => {
        if (k >= j.length) return '<i></i>';
        const hidden = s.plus && !over && !(s.seen[a] && s.seen[a][k]) && k < j.length - 1;
        return hidden ? '<i class="hide">?</i>' : `<i style="background:${[...PAINT, '#c98a5e', '#f7a8d0'][j[k]]}">${marks[j[k]]}</i>`;
      }).join('')]);
      return { cols, ratio: cols / 4, cells, pad: btn('undo', '↩️ Undo') + (s.plus ? btn('jar', '🫙 Extra jar', s.extra) : ''), status: `${s.moves} pour${s.moves === 1 ? '' : 's'}${!over && jarsStuck(s.jars) ? ' · no pour left, undo' : ''}` };
    },
    tap(s, i) {
      if (s.sel < 0) { if (s.jars[i].length) s.sel = i; return ''; }
      const a = s.sel; s.sel = -1;
      if (!jarCanPour(s.jars, a, i)) { if (a !== i && s.jars[i].length) s.sel = i; return ''; }
      remember(s, ['jars', 'seen']);
      jarPour(s.jars, a, i); s.moves++;
      // whatever is now on top has been seen, and so has what was just poured
      s.jars.forEach((j, n) => { const seen = s.seen[n] || (s.seen[n] = []); seen.length = j.length; if (j.length) seen[j.length - 1] = 1; });
      if (jarsDone(s.jars)) return 'win';
      return ''; // stuck is not the end: Undo is always there
    },
    act(s, name) {
      if (name === 'undo' && undo(s, ['jars', 'seen'])) s.sel = -1;
      if (name === 'jar' && s.extra) { s.extra--; s.jars.push([]); s.seen.push([]); }
      return '';
    },
  },
  reversi: {
    name: 'Royal Flip', icon: '👑', help: 'Trap your friend’s pieces between yours to flip them. Have more pieces when the board fills up.',
    extras: ['↩️ 2 undos', '💡 2 hints', '⭐ Bonus coins for a big lead'],
    create(level, plus) {
      const side = level === 'easy' ? 6 : 8, board = Array(side * side).fill(0), m = side / 2;
      board[(m - 1) * side + m - 1] = board[m * side + m] = 2;
      board[(m - 1) * side + m] = board[m * side + m - 1] = 1;
      return { side, board, depth: [0, 1, 4][lvl(level)], last: -1, hint: -1, undos: 2, hints: 2 };
    },
    view(s, over) {
      const can = over ? [] : flipMoves(s.board, s.side, 1);
      return { cols: s.side, ratio: 1, cells: s.board.map((v, i) => ['flip' + (v === 1 ? ' you' : v === 2 ? ' them' : can.includes(i) ? ' can' : '') + (i === s.last ? ' last' : '') + (i === s.hint ? ' hint' : ''), v ? '🐾' : '']),
        pad: s.plus ? btn('undo', '↩️ Undo', s.undos) + btn('hint', '💡 Hint', s.hints) : '', status: `You (red) ${flipCount(s.board, 1)} · ${flipCount(s.board, 2)} them` };
    },
    tap(s, i) { return flipPlay(s, i); },
    act(s, name) {
      if (name === 'undo' && s.undos && undo(s, ['board', 'last'])) { s.undos--; s.hint = -1; }
      if (name === 'hint' && s.hints && s.hint < 0) { s.hints--; s.hint = flipSearch(s.board, s.side, 1, 3).move; }
      return '';
    },
  },
});
