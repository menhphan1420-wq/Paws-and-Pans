// Four more minigames, added to GAMES. Same shape as the ones in minigames.js; play.js draws them.

// ---------------- Secret Recipe (guess the hidden ingredients) ----------------
const FOODS = ['🐟', '🥚', '🍄', '🥕', '🧀', '🍅', '🌽', '🧅', '🍤'];
// exact = right ingredient in the right place, near = right ingredient elsewhere
function recipeScore(code, guess) {
  const exact = guess.filter((v, i) => v === code[i]).length;
  const both = [...new Set(guess)].reduce((a, n) => a + Math.min(guess.filter(v => v === n).length, code.filter(v => v === n).length), 0);
  return [exact, both - exact];
}
function recipeCheck(s) {
  if (s.cur.includes(-1)) return '';
  const [exact, near] = recipeScore(s.code, s.cur);
  s.rows.push({ guess: s.cur, exact, near });
  if (exact === s.code.length) { if (s.plus) s.bonus = (s.tries - s.rows.length) * 10; return 'win'; }
  s.cur = s.code.map((v, i) => s.pinned.includes(i) ? v : -1);
  return s.rows.length >= s.tries ? 'lose' : '';
}

// ---------------- Paw Four (four in a row against your friend) ----------------
function fourDrop(b, w, col, who) { for (let y = b.length / w - 1; y >= 0; y--) if (!b[y * w + col]) { b[y * w + col] = who; return y * w + col; } return -1; }
function fourLines(w, h) {
  const out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
    const xe = x + dx * 3, ye = y + dy * 3;
    if (xe >= 0 && xe < w && ye >= 0 && ye < h) out.push([0, 1, 2, 3].map(k => (y + dy * k) * w + x + dx * k));
  }
  return out;
}
const fourCache = {};
const linesFor = (w, h) => fourCache[w + 'x' + h] || (fourCache[w + 'x' + h] = fourLines(w, h));
const fourWon = (b, w, who) => linesFor(w, b.length / w).find(l => l.every(i => b[i] === who));
function fourValue(b, w, who) {
  let v = 0;
  for (const l of linesFor(w, b.length / w)) {
    let mine = 0, theirs = 0;
    for (const i of l) if (b[i] === who) mine++; else if (b[i]) theirs++;
    if (!theirs) v += [0, 1, 6, 30, 1000][mine]; else if (!mine) v -= [0, 1, 7, 45, 1000][theirs];
  }
  return v;
}
// best column for `who`, looking `depth` moves ahead
function fourBest(b, w, who, depth, alpha = -1e9, beta = 1e9) {
  let best = -1e9, col = -1;
  const order = range(w).sort((a, c) => Math.abs(a - (w - 1) / 2) - Math.abs(c - (w - 1) / 2));
  for (const x of order) {
    const at = fourDrop(b, w, x, who);
    if (at < 0) continue;
    const v = fourWon(b, w, who) ? 1e6 + depth : depth <= 1 || b.every(Boolean) ? fourValue(b, w, who) : -fourBest(b, w, 3 - who, depth - 1, -beta, -alpha).v;
    b[at] = 0;
    if (v > best) { best = v; col = x; }
    alpha = Math.max(alpha, v);
    if (alpha >= beta) break;
  }
  return { col, v: best };
}
function fourRival(s) {
  const free = range(s.w).filter(x => !s.board[x]);
  // easy takes a win, usually blocks yours, and otherwise plays anywhere
  if (s.depth === 1) {
    for (const who of [2, 1]) for (const x of free) {
      const at = fourDrop(s.board, s.w, x, who), hit = fourWon(s.board, s.w, who);
      s.board[at] = 0;
      if (hit && (who === 2 || Math.random() < 0.7)) return x;
    }
    return free[rnd(free.length)];
  }
  return fourBest(s.board, s.w, 2, s.depth).col;
}
function fourPlay(s, col) {
  if (s.board[col]) return '';
  if (s.plus) remember(s, ['board', 'moves', 'last']);
  s.hint = -1;
  fourDrop(s.board, s.w, col, 1); s.moves++;
  if (fourWon(s.board, s.w, 1)) { s.win = fourWon(s.board, s.w, 1); if (s.plus) s.bonus = Math.max(0, 12 - s.moves) * 10; return 'win'; }
  if (s.board.every(Boolean)) return 'lose';
  s.last = fourDrop(s.board, s.w, fourRival(s), 2);
  if (fourWon(s.board, s.w, 2)) { s.win = fourWon(s.board, s.w, 2); return 'lose'; }
  return s.board.every(Boolean) ? 'lose' : '';
}

// ---------------- Paw Picture (nonogram) ----------------
const runs = line => { const out = []; let n = 0; for (const v of line) if (v === 1) n++; else if (n) { out.push(n); n = 0; } if (n) out.push(n); return out.join(' ') || '0'; };
const rowOf = (g, n, y) => range(n).map(x => g[y * n + x]);
const colOf = (g, n, x) => range(n).map(y => g[y * n + x]);
// can the puzzle be finished by looking at one line at a time, with no guessing?
function lineSolvable(rows, cols) {
  const n = rows.length, grid = Array(n * n).fill(-1), byClue = {};
  for (let m = 0; m < 1 << n; m++) { const line = range(n).map(i => m >> i & 1); (byClue[runs(line)] || (byClue[runs(line)] = [])).push(line); }
  for (let changed = true; changed;) {
    changed = false;
    for (let k = 0; k < n * 2; k++) {
      const at = range(n).map(i => k < n ? k * n + i : i * n + (k - n));
      const fits = byClue[k < n ? rows[k] : cols[k - n]].filter(l => l.every((v, i) => grid[at[i]] < 0 || grid[at[i]] === v));
      at.forEach((c, i) => { if (grid[c] < 0 && fits.every(l => l[i] === fits[0][i])) { grid[c] = fits[0][i]; changed = true; } });
    }
  }
  return !grid.includes(-1);
}
function makePicture(n) {
  for (;;) {
    const sol = range(n * n).map(() => Math.random() < 0.58 ? 1 : 0);
    const rows = range(n).map(y => runs(rowOf(sol, n, y))), cols = range(n).map(x => runs(colOf(sol, n, x)));
    if (lineSolvable(rows, cols)) return { sol, rows, cols };
  }
}
// the square a board button stands for, or -1 for a clue
const pictureSquare = (s, i) => { const x = i % (s.side + 1) - 1, y = Math.floor(i / (s.side + 1)) - 1; return x < 0 || y < 0 ? -1 : y * s.side + x; };
// any picture that matches every clue counts
const pictureDone = s => range(s.side).every(k => runs(rowOf(s.cells, s.side, k)) === s.rows[k] && runs(colOf(s.cells, s.side, k)) === s.cols[k]);

// ---------------- Snack Snake ----------------
const TURN = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
function snakeSpot(s) {
  const taken = new Set([...s.body, ...s.rocks, s.food, s.gold]);
  const free = range(s.side * s.side).filter(i => !taken.has(i));
  return free.length ? free[rnd(free.length)] : -1;
}
function snakeTurn(s, dir) {
  const last = s.turns.length ? s.turns[s.turns.length - 1] : s.dir;
  if (s.turns.length < 2 && dir !== last && TURN[dir][0] + TURN[last][0] !== 0) s.turns.push(dir);
  return '';
}
// one square forward; returns '', 'win' or 'lose'
function snakeStep(s) {
  if (s.turns.length) s.dir = s.turns.shift();
  const [dx, dy] = TURN[s.dir], head = s.body[0];
  let x = head % s.side + dx, y = Math.floor(head / s.side) + dy;
  if (s.plus) { x = (x + s.side) % s.side; y = (y + s.side) % s.side; } // Plus wraps around the walls
  if (x < 0 || y < 0 || x >= s.side || y >= s.side) return 'lose';
  const next = y * s.side + x, eats = next === s.food || next === s.gold;
  if (!eats) s.body.pop();
  if (s.body.includes(next) || s.rocks.includes(next)) return 'lose';
  s.body.unshift(next);
  if (next === s.food) {
    s.score++; s.food = -1; s.food = snakeSpot(s);
    if (s.plus) {
      if (s.gold < 0 && Math.random() < 0.25) { s.gold = snakeSpot(s); s.goldT = 40; }
      if (s.score % 3 === 0) { const r = snakeSpot(s), h = s.body[0]; // never right next to the head
        if (r >= 0 && Math.abs(r % s.side - h % s.side) + Math.abs(Math.floor(r / s.side) - Math.floor(h / s.side)) > 3) s.rocks.push(r); }
    }
  } else if (next === s.gold) { s.score += 3; s.gold = -1; }
  return s.score >= s.target ? 'win' : '';
}

Object.assign(GAMES, {
  recipe: {
    name: 'Secret Recipe', icon: '🧑‍🍳', help: 'Guess the hidden ingredients in order. ● means right one, right place. ○ means right one, wrong place. Use Rule out to cross off ingredients you know are wrong.',
    extras: ['🔁 Ingredients can repeat', '💡 2 hints that fill in a correct ingredient', '⭐ Bonus coins for every try left over', 'Longer recipes and more ingredients'],
    create(level, plus) {
      const [len, kinds, tries] = (plus ? [[4, 5, 8], [4, 6, 8], [5, 7, 10]] : [[3, 5, 8], [4, 5, 8], [4, 6, 8]])[lvl(level)];
      const code = plus ? range(len).map(() => rnd(kinds)) : shuffled(range(kinds)).slice(0, len);
      return { code, kinds, tries, rows: [], cur: Array(len).fill(-1), pinned: [], hints: 2 };
    },
    view(s, over) {
      const len = s.code.length, cells = [];
      for (let r = 0; r < s.tries; r++) {
        const done = s.rows[r], now = r === s.rows.length && !over;
        for (let i = 0; i < len; i++) { const v = done ? done.guess[i] : now ? s.cur[i] : -1; cells.push([(now ? 'now' : done ? 'past' : 'later') + (now && s.pinned.includes(i) ? ' pinned' : ''), v >= 0 ? FOODS[v] : '']); }
        cells.push(['score', done ? '●'.repeat(done.exact) + '○'.repeat(done.near) || '–' : '']);
      }
      const pad = range(s.kinds).map(n => `<button data-act="food" data-arg="${n}" class="${(s.out || []).includes(n) ? 'out' : ''}">${FOODS[n]}</button>`).join('') +
        '<br><button data-act="erase" aria-label="Erase">⌫</button><button data-act="check" class="alt">✔ Check</button>' + `<button data-act="rule" class="${s.ruling ? 'on' : ''}">🚫 Rule out</button>` + (s.plus ? btn('hint', '💡 Hint', s.hints) : '');
      return { cols: len + 1, ratio: (len + 1) / s.tries, cells, pad,
        status: over ? `The recipe was ${s.code.map(v => FOODS[v]).join(' ')}` : `${s.tries - s.rows.length} tries left` };
    },
    tap(s, i) {
      const len = s.code.length, r = Math.floor(i / (len + 1)), c = i % (len + 1);
      if (r === s.rows.length && c < len && !s.pinned.includes(c)) s.cur[c] = -1;
      return '';
    },
    act(s, name, arg) {
      if (name === 'rule') s.ruling = !s.ruling;
      if (name === 'food' && s.ruling) { const out = s.out || (s.out = []), at = out.indexOf(+arg); at < 0 ? out.push(+arg) : out.splice(at, 1); }
      else if (name === 'food') { const i = s.cur.indexOf(-1); if (i >= 0) s.cur[i] = +arg; }
      if (name === 'erase') for (let i = s.cur.length - 1; i >= 0; i--) if (s.cur[i] >= 0 && !s.pinned.includes(i)) { s.cur[i] = -1; break; }
      if (name === 'check') return recipeCheck(s);
      if (name === 'hint' && s.hints) {
        const i = s.code.findIndex((v, k) => !s.pinned.includes(k));
        if (i >= 0) { s.hints--; s.pinned.push(i); s.cur[i] = s.code[i]; }
      }
      return '';
    },
  },
  four: {
    name: 'Paw Four', icon: '🔴', help: 'Take turns dropping paws into a column. Line up four in a row before your friend does.',
    extras: ['↩️ 2 undos', '💡 2 hints', '⭐ Bonus coins for a quick win', 'A wider 8×7 board'],
    create(level, plus) { const w = plus ? 8 : 7, h = plus ? 7 : 6; return { w, board: Array(w * h).fill(0), depth: [1, 3, 5][lvl(level)], moves: 0, last: -1, hint: -1, undos: 2, hints: 2, win: null }; },
    view(s) {
      const cells = s.board.map((v, i) => ['slot' + (v === 1 ? ' you' : v === 2 ? ' them' : '') + (s.win && s.win.includes(i) ? ' line' : i === s.last ? ' last' : '') + (i % s.w === s.hint ? ' hint' : ''), v ? '🐾' : '']);
      return { cols: s.w, ratio: s.w / (s.board.length / s.w), cells, pad: s.plus ? btn('undo', '↩️ Undo', s.undos) + btn('hint', '💡 Hint', s.hints) : '', status: 'You are red. Tap a column.' };
    },
    tap(s, i) { return fourPlay(s, i % s.w); },
    act(s, name) {
      if (name === 'undo' && s.undos && undo(s, ['board', 'moves', 'last'])) { s.undos--; s.hint = -1; }
      if (name === 'hint' && s.hints && s.hint < 0) { s.hints--; s.hint = fourBest([...s.board], s.w, 1, 5).col; }
      return '';
    },
    key(s, e) { const m = e.code.match(/^(?:Digit|Numpad)([1-8])$/); return m && +m[1] <= s.w ? fourPlay(s, +m[1] - 1) : null; },
  },
  picture: {
    name: 'Paw Picture', icon: '🖼️', help: 'The numbers tell how many filled squares sit together in each row and column. Tap to fill, tap again for ✖. Drag to paint a whole line.', undo: true,
    extras: ['💡 3 hints', '🔎 Check for mistakes, twice', '✅ Finished clues fade out', 'Bigger pictures, up to 10×10'],
    create(level, plus) {
      const side = (plus ? [6, 8, 10] : [5, 6, 8])[lvl(level)];
      return { side, ...makePicture(side), cells: Array(side * side).fill(0), crossing: false, hints: 3, checks: 2, wrong: [] };
    },
    view(s) {
      const n = s.side, cells = [['corner', '']];
      const clue = (kind, k, want, line) => [`clue ${kind}` + (s.plus && runs(line) === want ? ' done' : ''), want.split(' ').map(v => `<span>${v}</span>`).join('')];
      for (let x = 0; x < n; x++) cells.push(clue('top', x, s.cols[x], colOf(s.cells, n, x)));
      for (let y = 0; y < n; y++) {
        cells.push(clue('side', y, s.rows[y], rowOf(s.cells, n, y)));
        for (let x = 0; x < n; x++) { const i = y * n + x, v = s.cells[i]; cells.push(['sq' + (v === 1 ? ' full' : '') + (s.wrong.includes(i) ? ' bad' : ''), v === 2 ? '✖' : '']); }
      }
      const pad = `<button data-act="cross" class="${s.crossing ? 'on' : ''}">✖ Cross ${s.crossing ? 'on' : 'off'}</button>` + btn('undo', '↩️ Undo') + (s.plus ? btn('hint', '💡 Hint', s.hints) + btn('check', '🔎 Check', s.checks) : '');
      return { cols: n + 1, ratio: 1, template: `minmax(0,1.9fr) repeat(${n},minmax(0,1fr))`, cells, pad, status: s.wrong.length ? `${s.wrong.length} squares are wrong` : '' };
    },
    tap(s, i, cross) {
      const x = i % (s.side + 1) - 1, y = Math.floor(i / (s.side + 1)) - 1;
      if (x < 0 || y < 0) return '';
      const k = y * s.side + x, mark = cross || s.crossing ? 2 : 1;
      remember(s, ['cells']);
      s.cells[k] = cross || s.crossing ? (s.cells[k] === mark ? 0 : mark) : (s.cells[k] + 1) % 3;
      s.wrong = [];
      return pictureDone(s) ? 'win' : '';
    },
    // dragging: the first square decides what the whole stroke writes
    stroke(s, i) { const k = pictureSquare(s, i); if (k < 0) return null; remember(s, ['cells']); const mark = s.crossing ? 2 : 1; return s.cells[k] === mark ? 0 : mark; },
    paint(s, i, v) { const k = pictureSquare(s, i); if (k < 0) return ''; s.cells[k] = v; s.wrong = []; return pictureDone(s) ? 'win' : ''; },
    act(s, name) {
      if (name === 'undo' && undo(s, ['cells'])) s.wrong = [];
      if (name === 'cross') s.crossing = !s.crossing;
      if (name === 'hint' && s.hints) {
        const left = range(s.side * s.side).filter(i => s.sol[i] ? s.cells[i] !== 1 : s.cells[i] === 1);
        if (left.length) { remember(s, ['cells']); s.hints--; const k = left[rnd(left.length)]; s.cells[k] = s.sol[k] ? 1 : 2; s.wrong = []; return pictureDone(s) ? 'win' : ''; }
      }
      if (name === 'check' && s.checks) { s.checks--; s.wrong = range(s.side * s.side).filter(i => s.cells[i] === 1 ? !s.sol[i] : s.cells[i] === 2 && s.sol[i]); }
      return '';
    },
  },
  snake: {
    name: 'Snack Snake', icon: '🐍', help: 'Swipe or use the arrows to lead the snack line. Eat enough fish without bumping into the walls or yourself.',
    extras: ['✨ Golden snacks worth 3', '🌀 Walls wrap around', '🪨 Rocks appear as you eat', '🐢 Slow down once', 'A bigger field and higher targets'], live: true,
    create(level, plus) {
      const side = plus ? 11 : 9, mid = Math.floor(side / 2) * side;
      const s = { side, body: [mid + 2, mid + 1, mid], dir: 'right', turns: [], rocks: [], food: -1, gold: -1, goldT: 0, score: 0, target: (plus ? [10, 16, 24] : [6, 10, 15])[lvl(level)], every: [4, 3, 2][lvl(level)], wait: 0, slows: 1, slow: 0, started: false };
      s.food = mid + side - 3;
      return s;
    },
    view(s) {
      const cells = range(s.side * s.side).map(i => i === s.body[0] ? ['sn head', '🐱'] : s.body.includes(i) ? ['sn body', ''] : i === s.food ? ['sn', '🐟'] : i === s.gold ? ['sn gold', '✨'] : s.rocks.includes(i) ? ['sn', '🪨'] : ['sn', '']);
      const pad = (s.started ? '' : btn('go', '▶ Start')) + `<span class="arrows">${btn('left', '←')}${btn('up', '↑')}${btn('down', '↓')}${btn('right', '→')}</span>` + (s.plus && s.started ? btn('slow', '🐢 Slow', s.slows) : '');
      return { cols: s.side, ratio: 1, cells, pad, status: `${s.score}/${s.target} snacks${s.slow > 0 ? ' · slowed' : ''}` };
    },
    tap() { return ''; },
    act(s, name) {
      if (name === 'go') s.started = true;
      if (TURN[name]) return snakeTurn(s, name);
      if (name === 'slow' && s.slows && s.started) { s.slows--; s.slow = 6; }
      return '';
    },
    key(s, e) { const d = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.code]; if (!d) return null; e.preventDefault(); s.started = true; return snakeTurn(s, d); },
    tick(s, dt) {
      if (!s.started) return '';
      if (s.slow > 0) s.slow -= dt;
      if (s.gold >= 0 && (s.goldT -= 1) <= 0) s.gold = -1;
      if (++s.wait < s.every * (s.slow > 0 ? 2 : 1)) return '';
      s.wait = 0;
      return snakeStep(s);
    },
  },
});
if (typeof module !== 'undefined') module.exports = { recipeScore, fourBest, fourWon, makePicture, lineSolvable, snakeStep, snakeTurn };
