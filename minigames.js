// Minigames: one for each friend, each with a classic and a Plus version. Pure game rules; play.js draws them.
const GAME_LEVELS = [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']];
const GAME_PAY = { easy: { coins: 60, hearts: 1 }, medium: { coins: 140, hearts: 2 }, hard: { coins: 300, hearts: 3 } };
const PLUS_BONUS = 1.25, PASS_MAX = 9;
const CAT_GAMES = { mochi: ['sudoku', 'flood'], soot: ['mines', 'snake'], biscuit: ['memory', 'recipe'], tabby: ['slide', 'four'], snow: ['merge', 'picture'], luna: ['lights', 'pipes'], patches: ['echo', 'jars'], king: ['whack', 'reversi'] };

const shuffled = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const range = n => Array.from({ length: n }, (_, i) => i);
const rnd = n => Math.floor(Math.random() * n);
const lvl = level => ({ easy: 0, medium: 1, hard: 2 })[level];
const btn = (name, label, left, arg = '') => `<button data-act="${name}" data-arg="${arg}" ${left === 0 ? 'disabled' : ''}>${label}${left === undefined ? '' : ' ×' + left}</button>`;
// undo keeps copies of the parts of a game that moves change
const remember = (s, keys) => { (s.hist || (s.hist = [])).push(JSON.stringify(keys.map(k => s[k]))); if (s.hist.length > 40) s.hist.shift(); };
const undo = (s, keys) => { if (!s.hist || !s.hist.length) return false; JSON.parse(s.hist.pop()).forEach((v, i) => s[keys[i]] = v); return true; };

// ---------------- Minesweeper ----------------
function around(s, i) {
  const x = i % s.w, y = Math.floor(i / s.w), out = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const nx = x + dx, ny = y + dy;
    if ((dx || dy) && nx >= 0 && ny >= 0 && nx < s.w && ny < s.h) out.push(ny * s.w + nx);
  }
  return out;
}
const minesNear = (s, i) => around(s, i).filter(j => s.mines[j]).length;
function placeMines(s, i) {
  const safe = new Set([i, ...around(s, i)]);
  const spots = new Set(shuffled(range(s.w * s.h).filter(j => !safe.has(j))).slice(0, s.m));
  s.mines = range(s.w * s.h).map(j => spots.has(j) ? 1 : 0);
}
const cleared = s => s.open.filter((o, i) => o && !s.mines[i]).length === s.w * s.h - s.m;
// Returns 'lose', 'win' or ''. Mines are placed after the first open, so it is always safe.
function openSquare(s, i) {
  if (s.flag[i]) return '';
  if (!s.mines) placeMines(s, i);
  let todo = [i];
  if (s.open[i]) { // tapping a number with all its flags placed opens the rest
    const near = around(s, i);
    if (near.filter(j => s.flag[j]).length !== minesNear(s, i)) return '';
    todo = near.filter(j => !s.flag[j] && !s.open[j]);
  }
  while (todo.length) {
    const j = todo.pop();
    if (s.open[j] || s.flag[j]) continue;
    if (s.mines[j]) {
      if (!s.plus || --s.lives <= 0) { s.open[j] = 1; return 'lose'; }
      s.flag[j] = 1; continue; // Plus: a heart is lost and the mine gets marked
    }
    s.open[j] = 1;
    if (!minesNear(s, j)) todo.push(...around(s, j));
  }
  return cleared(s) ? 'win' : '';
}

// ---------------- Sudoku ----------------
function peers(i, j) { return i !== j && (Math.floor(i / 9) === Math.floor(j / 9) || i % 9 === j % 9 || (Math.floor(i / 27) === Math.floor(j / 27) && Math.floor(i % 9 / 3) === Math.floor(j % 9 / 3))); }
const PEERS = range(81).map(i => range(81).filter(j => peers(i, j)));
function countSolutions(grid, limit = 2) {
  let best = -1, options = null;
  for (let i = 0; i < 81; i++) {
    if (grid[i]) continue;
    const used = new Set(PEERS[i].map(j => grid[j]));
    const free = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => !used.has(n));
    if (!options || free.length < options.length) { best = i; options = free; if (free.length < 2) break; }
  }
  if (best < 0) return 1;
  let found = 0;
  for (const n of options) { grid[best] = n; found += countSolutions(grid, limit - found); if (found >= limit) break; }
  grid[best] = 0;
  return found;
}
function makeSudoku(givens) {
  const order = () => shuffled([0, 1, 2]).flatMap(band => shuffled([0, 1, 2]).map(k => band * 3 + k));
  const rows = order(), cols = order(), digits = shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const sol = rows.flatMap(r => cols.map(c => digits[(3 * (r % 3) + Math.floor(r / 3) + c) % 9]));
  const puz = [...sol]; let left = 81;
  for (const i of shuffled(range(81))) { // only remove a number if the answer stays unique
    if (left <= givens) break;
    const n = puz[i]; puz[i] = 0;
    if (countSolutions([...puz]) === 1) left--; else puz[i] = n;
  }
  return { sol, puz, cur: [...puz] };
}
function fillSudoku(s, n) {
  const i = s.sel, open = i >= 0 && !s.puz[i];
  if (!open) { if (n) s.pick = s.pick === n ? 0 : n; return ''; } // no square to write in: just show where this number is
  if (n) s.pick = n;
  if (s.noting && n) {
    if (s.cur[i] === s.sol[i]) return '';
    remember(s, ['cur', 'notes']);
    const at = s.notes[i].indexOf(n); at < 0 ? s.notes[i].push(n) : s.notes[i].splice(at, 1); s.cur[i] = 0; return '';
  }
  if (s.cur[i] === n && !(n === 0 && s.notes[i].length)) return '';
  remember(s, ['cur', 'notes']);
  s.cur[i] = n; s.notes[i] = [];
  if (s.plus && n === s.sol[i]) for (const j of PEERS[i]) s.notes[j] = s.notes[j].filter(v => v !== n);
  return s.cur.every((v, k) => v === s.sol[k]) ? 'win' : '';
}
// pencil every number that still fits into every empty square
function pencilAll(s) {
  remember(s, ['cur', 'notes']);
  s.cur.forEach((v, i) => { if (!v) s.notes[i] = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => !PEERS[i].some(j => s.cur[j] === n)); });
}

// ---------------- Sliding puzzle ----------------
const slideSolved = t => t.every((v, i) => v === (i + 1) % t.length);
const slideNeighbours = (i, side) => [i % side ? i - 1 : -1, i % side < side - 1 ? i + 1 : -1, i - side, i + side].filter(j => j >= 0 && j < side * side);
// Slides the whole run between the tapped tile and the gap.
function slideTile(s, i) {
  const gap = s.tiles.indexOf(0), side = s.side;
  const sameRow = Math.floor(i / side) === Math.floor(gap / side), sameCol = i % side === gap % side;
  if (i === gap || (!sameRow && !sameCol)) return '';
  remember(s, ['tiles']);
  const d = (i > gap ? 1 : -1) * (sameRow ? 1 : side);
  for (let j = gap; j !== i; j += d) { s.tiles[j] = s.tiles[j + d]; s.tiles[j + d] = 0; }
  s.moves++;
  return slideSolved(s.tiles) ? 'win' : '';
}

// ---------------- Paw Merge (2048) ----------------
function addTile(b) { const free = range(b.length).filter(i => !b[i]); if (free.length) b[free[rnd(free.length)]] = Math.random() < 0.9 ? 2 : 4; }
// Slides every line toward one side and returns the points scored, or -1 when nothing moved.
function mergeMove(b, side, dir) {
  let points = 0, moved = false;
  for (let line = 0; line < side; line++) {
    const at = range(side).map(k => dir === 'left' ? line * side + k : dir === 'right' ? line * side + side - 1 - k : dir === 'up' ? k * side + line : (side - 1 - k) * side + line);
    const vals = at.map(i => b[i]).filter(Boolean), out = [];
    for (let k = 0; k < vals.length; k++) {
      if (vals[k] === vals[k + 1]) { out.push(vals[k] * 2); points += vals[k] * 2; k++; } else out.push(vals[k]);
    }
    at.forEach((i, k) => { const v = out[k] || 0; if (b[i] !== v) moved = true; b[i] = v; });
  }
  return moved ? points : -1;
}
const mergeStuck = (b, side) => ['left', 'right', 'up', 'down'].every(d => mergeMove([...b], side, d) < 0);
function mergeStep(s, dir) {
  const board = [...s.board], points = mergeMove(board, s.side, dir);
  if (points < 0) return '';
  if (s.plus) remember(s, ['board', 'score']);
  s.board = board; s.score += points;
  if (Math.max(...board) >= s.goal) return 'win';
  addTile(s.board);
  return mergeStuck(s.board, s.side) && !(s.plus && (s.undos || s.hammer || s.mix)) ? 'lose' : '';
}

// ---------------- Lights Out ----------------
function press(b, side, i) { const x = i % side, y = Math.floor(i / side); for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < side && ny < side) b[ny * side + nx] ^= 1; } }
// Which squares to press to turn everything off (solved as equations over 0/1). Null if impossible.
function lightsSolve(b, side) {
  const n = side * side;
  const rows = range(n).map(i => { const r = Array(n + 1).fill(0); range(n).forEach(j => { const t = Array(n).fill(0); press(t, side, j); r[j] = t[i]; }); r[n] = b[i]; return r; });
  const pivots = []; let rank = 0;
  for (let c = 0; c < n && rank < n; c++) {
    const p = rows.findIndex((r, i) => i >= rank && r[c]); if (p < 0) continue;
    [rows[rank], rows[p]] = [rows[p], rows[rank]];
    for (let i = 0; i < n; i++) if (i !== rank && rows[i][c]) rows[i] = rows[i].map((v, k) => v ^ rows[rank][k]);
    pivots[rank++] = c;
  }
  if (rows.slice(rank).some(r => r[n])) return null;
  const out = Array(n).fill(0); pivots.forEach((c, i) => out[c] = rows[i][n]);
  return out;
}

// ---------------- the games ----------------
const GAMES = {
  mines: {
    name: 'Minesweeper', icon: '💣', help: 'Open every safe square. Right-click, press and hold, or use Flag mode to mark mines. Tap a number with all its flags to open the rest.',
    extras: ['3 hearts: a mine costs one heart instead of the game', '💡 Safe squares on demand', '📡 Radar that clears a 3×3 area', 'Bigger boards'],
    create(level, plus) { const [w, h, m] = (plus ? [[9, 10, 13], [10, 11, 21], [10, 14, 32]] : [[8, 8, 8], [9, 9, 14], [10, 12, 26]])[lvl(level)]; return { w, h, m, mines: null, open: Array(w * h).fill(0), flag: Array(w * h).fill(0), flagging: false, lives: 3, safe: 3, radar: 1, aim: false }; },
    view(s, over) {
      const cells = s.open.map((o, i) => { const boom = over && s.mines && s.mines[i], n = o && !boom && s.mines ? minesNear(s, i) : 0;
        return [(o ? 'open' : '') + (boom && o ? ' boom' : ''), boom ? '💣' : s.flag[i] ? '🚩' : n || '', n ? `color:${['#2565c7', '#23804a', '#c23342', '#5b3fa8', '#8a4a12', '#0b7c86', '#222', '#666'][n - 1]}` : '']; });
      const pad = `<button data-act="flag" class="${s.flagging ? 'on' : ''}">🚩 Flag ${s.flagging ? 'on' : 'off'}</button>` + (s.plus ? btn('safe', '💡 Safe', s.safe) + `<button data-act="radar" class="${s.aim ? 'on' : ''}" ${s.radar ? '' : 'disabled'}>📡 Radar ×${s.radar}</button>` : '');
      return { cols: s.w, ratio: s.w / s.h, cells, pad, status: `${s.m - s.flag.filter(Boolean).length} mines left${s.plus ? ' · ' + '❤️'.repeat(Math.max(0, s.lives)) : ''}${s.aim ? ' · tap a square to scan' : ''}` };
    },
    tap(s, i, flag) {
      if (s.aim) { // radar: flag every mine and open every safe square around the tap
        if (!s.mines) placeMines(s, i);
        s.aim = false; s.radar--;
        let result = '';
        for (const j of [i, ...around(s, i)]) if (s.mines[j]) s.flag[j] = 1; else { s.flag[j] = 0; result = openSquare(s, j) || result; }
        return result || (cleared(s) ? 'win' : '');
      }
      if ((flag || s.flagging) && !s.open[i]) { s.flag[i] = s.flag[i] ? 0 : 1; return ''; }
      return openSquare(s, i);
    },
    act(s, name) {
      if (name === 'flag') s.flagging = !s.flagging;
      if (name === 'radar' && s.radar) s.aim = !s.aim;
      if (name === 'safe' && s.safe) {
        if (!s.mines) { s.safe--; return openSquare(s, rnd(s.w * s.h)); }
        const left = range(s.w * s.h).filter(i => !s.open[i] && !s.mines[i]);
        // prefer a square that touches what is already open
        const near = left.filter(i => around(s, i).some(j => s.open[j]));
        const pick = (near.length ? near : left)[rnd((near.length ? near : left).length)];
        s.safe--; s.flag[pick] = 0; return openSquare(s, pick);
      }
      return '';
    },
  },
  sudoku: {
    name: 'Sudoku', icon: '🔢', help: 'Fill every row, column and box with 1 to 9. Press a number to see where it already is (green) and where it cannot go (shaded). ✏️ pencils small marks, ⌫ erases.',
    extras: ['✏️ Pencil notes that tidy themselves', '🪄 Pencil all the notes at once', '💡 3 hints', 'Wrong numbers are marked at once'], undo: true,
    create(level, plus) { return { sel: -1, pick: 0, notes: range(81).map(() => []), noting: false, hints: 3, ...makeSudoku([44, 35, 29][lvl(level)]) }; },
    view(s) {
      const pick = s.pick || 0;
      const cells = s.cur.map((n, i) => {
        const bad = n && (PEERS[i].some(j => s.cur[j] === n) || (s.plus && n !== s.sol[i]));
        const same = pick && n === pick, shut = pick && !n && PEERS[i].some(j => s.cur[j] === pick);
        const notes = s.notes[i].length ? `<i class="notes">${[...s.notes[i]].sort().map(v => v === pick ? `<b>${v}</b>` : v).join('')}</i>` : '';
        return [(s.puz[i] ? 'given' : 'mine') + (i === s.sel ? ' sel' : bad ? ' bad' : same ? ' same' : shut ? ' shut' : ''), n || notes];
      });
      const pad = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => { const left = 9 - s.cur.filter(v => v === n).length;
        return `<button data-act="num" data-arg="${n}" class="num${n === pick ? ' on' : ''}${left > 0 ? '' : ' used'}" aria-label="${n}, ${Math.max(0, left)} left">${n}<sub>${Math.max(0, left)}</sub></button>`; }).join('') +
        `<br><button data-act="note" class="${s.noting ? 'on' : ''}" aria-pressed="${s.noting}">✏️ Pencil ${s.noting ? 'on' : 'off'}</button><button data-act="num" data-arg="0">⌫ Erase</button>` + btn('undo', '↩️ Undo') +
        (s.plus ? btn('fill', '🪄 Notes') + btn('hint', '💡 Hint', s.hints) : '');
      return { cols: 9, ratio: 1, cells, pad, status: pick ? `${pick}: ${Math.max(0, 9 - s.cur.filter(v => v === pick).length)} still to place` : '' };
    },
    tap(s, i) {
      if (s.sel === i) s.sel = -1; // tap again to let go, so the number buttons only highlight
      else { s.sel = i; if (s.cur[i]) s.pick = s.cur[i]; }
      return '';
    },
    act(s, name, arg) {
      if (name === 'num') return fillSudoku(s, +arg);
      if (name === 'note') s.noting = !s.noting;
      if (name === 'undo') undo(s, ['cur', 'notes']);
      if (name === 'fill' && s.plus) pencilAll(s);
      if (name === 'hint' && s.hints) {
        const i = s.sel >= 0 && s.cur[s.sel] !== s.sol[s.sel] ? s.sel : s.cur.findIndex((v, k) => v !== s.sol[k]);
        if (i >= 0) { s.hints--; s.sel = i; const was = s.noting; s.noting = false; const r = fillSudoku(s, s.sol[i]); s.noting = was; return r; }
      }
      return '';
    },
    key(s, e) {
      const m = e.code.match(/^(?:Digit|Numpad)([0-9])$/), move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 }[e.code];
      if (m) return fillSudoku(s, +m[1]);
      if (e.code === 'Backspace' || e.code === 'Delete') return fillSudoku(s, 0);
      if (move) { e.preventDefault(); s.sel = s.sel < 0 ? 0 : (s.sel + move + 81) % 81; return ''; }
      if (e.code === 'KeyN') { s.noting = !s.noting; return ''; }
      return null;
    },
  },
  memory: {
    name: 'Memory match', icon: '🃏', help: 'Flip two cards at a time and find every pair of dishes.',
    extras: ['👀 Peek at every card, twice', '⭐ A golden pair worth bonus coins', '🔥 Streaks: matches in a row add coins', 'A tries limit that makes it a challenge'],
    create(level, plus) {
      const pairs = [6, 8, 12][lvl(level)], ids = shuffled(DISHES.map(d => d.id)).slice(0, pairs), cards = shuffled([...ids, ...ids]);
      return { cards, done: Array(pairs * 2).fill(0), up: [], moves: 0, limit: plus ? [16, 22, 34][lvl(level)] : 0, gold: ids[0], streak: 0, bonus: 0, peeks: 2, peek: 0, wait: 0 };
    },
    view(s) {
      const cells = s.cards.map((c, i) => { const show = s.done[i] || s.up.includes(i) || s.peek > 0;
        return [(s.done[i] ? 'open won' : show ? 'open' : '') + (s.plus && show && c === s.gold ? ' gold' : ''), show ? `<canvas data-dishpic="${c}"></canvas>` : '🐾']; });
      return { cols: 4, ratio: 4 / (s.cards.length / 4), cells, pad: s.plus ? btn('peek', '👀 Peek', s.peeks) : '',
        status: s.plus ? `${s.limit - s.moves} tries left · streak ${s.streak} · bonus 🪙 ${s.bonus}` : `${s.moves} tries` };
    },
    tap(s, i) {
      if (s.done[i] || s.up.includes(i) || s.peek > 0) return '';
      if (s.up.length > 1) s.up = [];
      s.up.push(i);
      if (s.up.length < 2) return '';
      s.moves++;
      const [a, b] = s.up;
      if (s.cards[a] === s.cards[b]) {
        s.done[a] = s.done[b] = 1; s.up = [];
        if (s.plus) { s.streak++; s.bonus += (s.streak > 1 ? 5 * (s.streak - 1) : 0) + (s.cards[a] === s.gold ? 30 : 0); }
        if (s.done.every(Boolean)) return 'win';
      } else { s.streak = 0; s.wait = 0.8; }
      return s.plus && s.moves >= s.limit ? 'lose' : '';
    },
    act(s, name) { if (name === 'peek' && s.peeks && s.peek <= 0) { s.peeks--; s.peek = 1.5; s.up = []; } return ''; },
    tick(s, dt) {
      if (s.wait > 0 && (s.wait -= dt) <= 0) { if (s.up.length > 1) s.up = []; return ''; }
      if (s.peek > 0) s.peek -= dt;
      return '';
    },
  },
  slide: {
    name: 'Sliding puzzle', icon: '🧩', help: 'Slide the tiles into order, with the gap at the end.',
    undo: true,
    extras: ['🖼 Puzzle a picture of your friend', '🔍 Look at the finished picture', '✅ Tiles that are in place glow'],
    create(level, plus) {
      const side = [3, 4, 4][lvl(level)], tiles = range(side * side).map(i => (i + 1) % (side * side));
      let gap = tiles.length - 1, last = -1;
      for (let k = 0, steps = [40, 60, 300][lvl(level)]; k < steps || slideSolved(tiles); k++) { // random legal moves, so it can always be solved
        const next = shuffled(slideNeighbours(gap, side).filter(j => j !== last))[0];
        [tiles[gap], tiles[next]] = [tiles[next], tiles[gap]]; last = gap; gap = next;
      }
      return { side, tiles, moves: 0, numbers: true, look: false };
    },
    view(s, over, picture) {
      const cells = s.tiles.map((n, i) => {
        if (s.look) n = (i + 1) % s.tiles.length;
        if (!n) return ['gap', ''];
        if (!s.plus) return ['', n];
        const c = (n - 1) % s.side, r = Math.floor((n - 1) / s.side);
        return ['pic' + (!s.look && n === i + 1 ? ' placed' : ''), s.numbers ? `<i>${n}</i>` : '', `background-image:url(${picture});background-size:${s.side * 100}% ${s.side * 100}%;background-position:${c * 100 / (s.side - 1)}% ${r * 100 / (s.side - 1)}%`];
      });
      return { cols: s.side, ratio: 1, cells, status: `${s.moves} moves`,
        pad: btn('undo', '↩️ Undo') + (s.plus ? `<button data-act="look" class="${s.look ? 'on' : ''}">🔍 Picture</button><button data-act="numbers" class="${s.numbers ? 'on' : ''}">🔢 Numbers</button>` : '') };
    },
    tap(s, i) { return s.look ? '' : slideTile(s, i); },
    act(s, name) { if (name === 'undo' && undo(s, ['tiles'])) s.moves++; if (name === 'look') s.look = !s.look; if (name === 'numbers') s.numbers = !s.numbers; return ''; },
  },
  merge: {
    name: 'Paw Merge', icon: '🔶', help: 'Swipe or use the arrows. Equal tiles join. Reach the goal tile before the board fills up.',
    extras: ['↩️ 3 undos', '🔨 Hammer away any tile, twice', '🌀 One reshuffle', 'Higher goals on a 5×5 board'],
    create(level, plus) {
      const side = plus ? 5 : 4, board = Array(side * side).fill(0); addTile(board); addTile(board);
      return { side, board, score: 0, goal: (plus ? [256, 1024, 2048] : [128, 512, 1024])[lvl(level)], undos: 3, hammer: 2, mix: 1, aim: false };
    },
    view(s) {
      const hue = v => ['#fff4dc', '#ffe3a8', '#ffc94a', '#ffad5c', '#ff8a6b', '#ff6f7d', '#e8628f', '#b56cd0', '#7b7bea', '#63c5ff', '#5fd6a4'][Math.min(10, Math.log2(v) - 1)];
      const pad = `<span class="arrows">${btn('left', '←')}${btn('up', '↑')}${btn('down', '↓')}${btn('right', '→')}</span>` +
        (s.plus ? '<br>' + btn('undo', '↩️ Undo', s.undos) + `<button data-act="hammer" class="${s.aim ? 'on' : ''}" ${s.hammer ? '' : 'disabled'}>🔨 ×${s.hammer}</button>` + btn('mix', '🌀 Mix', s.mix) : '');
      return { cols: s.side, ratio: 1, cells: s.board.map(v => [v ? 'tile' : 'empty', v || '', v ? `background:${hue(v)}` : '']), pad, status: `Goal ${s.goal} · score ${s.score}${s.aim ? ' · tap a tile to smash it' : ''}` };
    },
    tap(s, i) { if (s.aim && s.board[i] && s.board.filter(Boolean).length > 1) { remember(s, ['board', 'score']); s.board[i] = 0; s.hammer--; s.aim = false; } return ''; },
    act(s, name) {
      if (['left', 'right', 'up', 'down'].includes(name)) return mergeStep(s, name);
      if (name === 'undo' && s.undos && undo(s, ['board', 'score'])) s.undos--;
      if (name === 'hammer' && s.hammer) s.aim = !s.aim;
      if (name === 'mix' && s.mix) { s.mix--; s.board = shuffled([...s.board]); }
      return '';
    },
    key(s, e) { const d = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.code]; if (!d) return null; e.preventDefault(); return mergeStep(s, d); },
  },
  lights: {
    name: 'Lights Out', icon: '💡', help: 'Tapping a lantern flips it and its neighbours. Put every lantern out.',
    undo: true,
    extras: ['💡 Hints that show a correct tap', '⭐ Beat the par for bonus coins', 'Up to a 6×6 board'],
    create(level, plus) {
      const side = (plus ? [4, 5, 6] : [3, 4, 5])[lvl(level)], board = Array(side * side).fill(0);
      while (!board.some(Boolean)) shuffled(range(side * side)).slice(0, [3, 6, 9][lvl(level)] + (plus ? 2 : 0)).forEach(i => press(board, side, i));
      return { side, board, moves: 0, par: lightsSolve(board, side).filter(Boolean).length, hints: 3, hint: -1 };
    },
    view(s) {
      return { cols: s.side, ratio: 1, cells: s.board.map((v, i) => [(v ? 'lit' : 'dark') + (i === s.hint ? ' hint' : ''), v ? '🏮' : '']),
        pad: btn('undo', '↩️ Undo') + (s.plus ? btn('hint', '💡 Hint', s.hints) : ''), status: `${s.moves} taps${s.plus ? ' · par ' + s.par : ''}` };
    },
    tap(s, i) {
      remember(s, ['board']);
      press(s.board, s.side, i); s.moves++; s.hint = -1;
      if (s.board.some(Boolean)) return '';
      if (s.plus) s.bonus = s.moves <= s.par ? 50 : 0;
      return 'win';
    },
    act(s, name) {
      if (name === 'undo' && undo(s, ['board'])) { s.moves++; s.hint = -1; }
      if (name === 'hint' && s.hints && s.hint < 0) { s.hints--; s.hint = lightsSolve(s.board, s.side).indexOf(1); }
      return '';
    },
  },
  echo: {
    name: 'Paw Says', icon: '🎵', help: 'Watch the pads light up, then tap them in the same order. It grows each round.',
    extras: ['6 pads instead of 4', '❤️ 3 hearts', '🔁 Replay the pattern twice', 'It plays faster every round'], live: true,
    create(level, plus) { const pads = plus ? 6 : 4; return { pads, rounds: [5, 8, 12][lvl(level)], seq: [rnd(pads)], at: 0, t: -0.8, showing: true, flash: -1, flashT: 0, lives: plus ? 3 : 1, replays: 2 }; },
    view(s) {
      const col = ['#ff6f7d', '#ffc94a', '#5fd6a4', '#63c5ff', '#b79cff', '#ff9f4a'];
      const lit = s.showing ? (s.t >= 0 && (s.t % s.gap) < s.gap * 0.65 ? s.seq[Math.floor(s.t / s.gap)] : -1) : s.flashT > 0 ? s.flash : -1;
      return { cols: s.pads === 6 ? 3 : 2, ratio: s.pads === 6 ? 1.5 : 1, cells: range(s.pads).map(i => ['pad' + (i === lit ? ' lit' : ''), '🐾', `background:${col[i]}`]),
        pad: s.plus ? btn('replay', '🔁 Replay', s.replays) : '', status: `Round ${s.seq.length}/${s.rounds} · ${s.showing ? 'watch…' : 'your turn'}${s.plus ? ' · ' + '❤️'.repeat(Math.max(0, s.lives)) : ''}`, sound: lit };
    },
    tap(s, i) {
      if (s.showing) return '';
      s.flash = i; s.flashT = 0.25;
      if (i !== s.seq[s.at]) {
        if (--s.lives <= 0) return 'lose';
        s.at = 0; s.showing = true; s.t = -0.8; return '';
      }
      if (++s.at < s.seq.length) return '';
      if (s.seq.length >= s.rounds) return 'win';
      s.seq.push(rnd(s.pads)); s.at = 0; s.showing = true; s.t = -0.8;
      return '';
    },
    act(s, name) { if (name === 'replay' && s.replays && !s.showing) { s.replays--; s.at = 0; s.showing = true; s.t = -0.4; } return ''; },
    tick(s, dt) {
      s.gap = s.plus ? Math.max(0.32, 0.62 - s.seq.length * 0.025) : 0.6;
      if (s.flashT > 0) s.flashT -= dt;
      if (s.showing && (s.t += dt) >= s.seq.length * s.gap) { s.showing = false; s.at = 0; }
      return '';
    },
  },
  whack: {
    name: 'Monster Tap', icon: '🔨', help: 'Tap the runaway food as it pops up. Reach the target before time runs out.',
    extras: ['✨ Golden monsters worth 5', '🌶 Chilies to avoid', '🔥 Combos double your points', '❄️ Freeze time once', 'A bigger 4×4 field'], live: true,
    create(level, plus) {
      const side = plus ? 4 : 3;
      return { side, holes: Array(side * side).fill(null), score: 0, target: (plus ? [30, 50, 75] : [15, 22, 30])[lvl(level)], time: 30, next: 0.4, stay: [1.3, 1.05, 0.85][lvl(level)], combo: 0, freeze: 1, frozen: 0, started: false };
    },
    view(s) {
      const cells = s.holes.map(h => !h ? ['hole', ''] : ['hole up ' + h.kind, h.kind === 'chili' ? '🌶' : `<canvas data-foe="${h.foe}" width="112" height="112"></canvas>`]);
      return { cols: s.side, ratio: 1, cells, pad: !s.started ? btn('go', '▶ Start') : s.plus ? btn('freeze', '❄️ Freeze', s.freeze) : '',
        status: `${s.score}/${s.target} points · ${Math.ceil(s.time)} s${s.plus && s.combo >= 5 ? ' · 🔥 ×2' : ''}${s.frozen > 0 ? ' · frozen' : ''}` };
    },
    tap(s, i) {
      const h = s.holes[i];
      if (!s.started) return '';
      if (!h) { s.combo = 0; return ''; }
      s.holes[i] = null;
      if (h.kind === 'chili') { s.score = Math.max(0, s.score - 5); s.combo = 0; return ''; }
      s.combo++;
      s.score += (h.kind === 'gold' ? 5 : 1) * (s.plus && s.combo >= 5 ? 2 : 1);
      return s.score >= s.target ? 'win' : '';
    },
    act(s, name) { if (name === 'go') s.started = true; if (name === 'freeze' && s.freeze && s.started) { s.freeze--; s.frozen = 4; } return ''; },
    tick(s, dt) {
      if (!s.started) return '';
      if (s.frozen > 0) s.frozen -= dt;
      else {
        s.time -= dt;
        s.holes = s.holes.map(h => { if (h && (h.t -= dt) <= 0) { if (h.kind !== 'chili') s.combo = 0; return null; } return h; });
        if ((s.next -= dt) <= 0) {
          const free = range(s.holes.length).filter(i => !s.holes[i]);
          if (free.length) { const r = Math.random(), kind = s.plus && r < 0.18 ? 'chili' : s.plus && r < 0.28 ? 'gold' : 'foe'; s.holes[free[rnd(free.length)]] = { kind, foe: rnd(4), t: s.stay }; }
          s.next = s.stay * 0.45;
        }
      }
      return s.time <= 0 ? 'lose' : '';
    },
  },
};
function newGame(type, level, plus = false) { return { type, level, plus, time0: 0, ...GAMES[type].create(level, plus) }; }
if (typeof module !== 'undefined') module.exports = { GAMES, CAT_GAMES, newGame, openSquare, countSolutions, slideTile, mergeMove, lightsSolve, press };
