// The minigame screens. Uses the helpers and save data in index.html.
let gameCat = null, gameType = '', endedState = null, gameSound = -1, portraitKey = '', portraitUrl = '';
const isUnlocked = id => !!save.unlocked[id];
const current_ = () => save.games[gameType];
function openGames() {
  run = null; panel('games');
  $('gamelist').innerHTML = CATS.map(c => {
    const open = isUnlocked(c.id);
    const buttons = CAT_GAMES[c.id].map(t => `<button class="${open ? 'alt' : ''}" data-play="${c.id}" data-game="${t}">${GAMES[t].icon} ${GAMES[t].name}${save.games[t] ? ' · resume' : ''}</button>`).join('');
    return `<div class="order"><canvas data-gface="${c.id}" width="128" height="116" style="width:56px;height:51px;flex:none"></canvas><div class="txt"><b>${c.name}</b><br><small>${open ? `🍪 ${save.passes[c.id] || 0} treats` : '🔒 Serve ' + c.name + ' a dish to unlock'}</small><br>${buttons}</div></div>`;
  }).join('');
  for (const el of $('gamelist').querySelectorAll('canvas')) { g = el.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); catHead(32, 35, 20, CATS.find(c => c.id === el.dataset.gface)); g = screen; }
}
$('opengames').onclick = openGames;
function openPlay(id, type) {
  gameType = type || activeGame(id) || CAT_GAMES[id][0];
  run = null; gameCat = CATS.find(c => c.id === id); endedState = null; $('gnote').textContent = ''; $('board').textContent = '';
  const s = current_();
  if (s && s.type === 'echo') { s.showing = true; s.t = -0.8; } // show the pattern again after coming back
  if (s && s.type === 'snake') { s.started = false; s.turns = []; } // wait for Start, so it cannot crash unseen
  $('pad').sig = null; gameSound = -1;
  panel('play'); drawGame();
}
// a square picture of the friend, for the Plus sliding puzzle
function portrait() {
  const key = gameCat.id + gameCat.name + gameCat.col;
  if (key !== portraitKey) {
    const el = document.createElement('canvas'); el.width = el.height = 384; g = el.getContext('2d');
    nightScene(384, 300, 0, 0); box(0, 270, 384, 114, 0, '#ffd9a8', 0);
    box(122, 250, 140, 140, 50, gameCat.col, 6); box(160, 288, 64, 96, 30, '#ffffff77', 0);
    catHead(192, 190, 105, gameCat, 'happy'); text(gameCat.name, 192, 362, 46);
    g = screen; portraitKey = key; portraitUrl = el.toDataURL();
  }
  return portraitUrl;
}
function drawGame() {
  const id = gameCat.id, type = gameType, game = GAMES[type], s = save.games[type] || endedState, plus = s ? s.plus : !!save.plus[type];
  $('gtitle').textContent = `${game.icon} ${game.name}${plus ? '+' : ''} with ${gameCat.name}`;
  $('ghelp').textContent = game.help;
  $('gquit').hidden = !save.games[type];
  $('gpick').innerHTML = CAT_GAMES[id].length < 2 ? '' : CAT_GAMES[id].map(t => `<button data-pick="${t}" class="${t === type ? 'on' : ''}" aria-pressed="${t === type}">${GAMES[t].icon} ${GAMES[t].name}</button>`).join(''); $('gquit').textContent = 'Give up';
  let start = '';
  if (!isUnlocked(id)) start = `<p>🔒 Serve ${gameCat.name} a dish once to unlock ${game.name} for good.</p><button class="big alt" data-cookfor="${id}">Cook for ${gameCat.name}</button>`;
  else if (!save.games[type]) {
    const treats = save.passes[id] || 0;
    start = `<p><button data-version="0" class="${plus ? '' : 'on'}" aria-pressed="${!plus}">Classic</button> <button data-version="1" class="${plus ? 'on' : ''}" aria-pressed="${plus}">${game.name}+ ✨</button></p>` +
      (plus ? `<ul class="extras">${game.extras.map(x => `<li>${x}</li>`).join('')}<li>×${PLUS_BONUS} coins</li></ul>` : '') +
      GAME_LEVELS.map(([l, n]) => `<button data-start="${l}">${n}<br><small>🪙 ${payFor(l, plus, treats)}${treats ? ' · +' + GAME_PAY[l].hearts + ' ♥' : ''}</small></button>`).join('') +
      `<p><small>${treats ? `🍪 ${treats} treat${treats === 1 ? '' : 's'}: a win uses one for the full reward.` : `No treats left: wins pay a little. Cook for ${gameCat.name} to get full rewards.`}</small></p>` +
      (save.records[type + plus] ? `<p><small>Fastest win: ${save.records[type + plus]} s</small></p>` : '');
  }
  $('gstart').innerHTML = start;
  const board = $('board'); board.hidden = !s;
  if (!s) { board.textContent = ''; $('pad').textContent = ''; $('gstatus').textContent = ''; return; }
  const view = game.view(s, !save.games[type], type === 'slide' && s.plus ? portrait() : '');
  board.className = type;
  board.style.gridTemplateColumns = view.template || `repeat(${view.cols},1fr)`;
  // as wide as fits, but never so tall that the board needs scrolling on a normal screen
  board.style.width = `min(100%, 380px, max(230px, calc((100vh - 330px) * ${view.ratio})))`;
  // buttons are updated in place, so a tap is not lost while a live game redraws
  while (board.children.length > view.cells.length) board.lastChild.remove();
  while (board.children.length < view.cells.length) { const b = document.createElement('button'); b.dataset.cell = board.children.length; board.append(b); }
  view.cells.forEach(([cls, html, style], i) => {
    const b = board.children[i], sig = cls + '|' + html + '|' + (style || '');
    if (b.sig === sig) return;
    b.sig = sig; b.className = cls; b.innerHTML = html; b.style.cssText = style || '';
    paintDishes(b);
    for (const el of b.querySelectorAll('[data-foe]')) { g = el.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); monster(28, 52, FOES[el.dataset.foe], .52); g = screen; }
  });
  const pad = save.games[type] ? view.pad : '';
  if ($('pad').sig !== pad) { $('pad').sig = pad; $('pad').innerHTML = pad; }
  $('pad').hidden = !pad;
  $('gstatus').textContent = view.status;
  const sound = view.sound ?? -1;
  if (sound !== gameSound) { gameSound = sound; if (sound >= 0 && save.games[type]) beep([330, 392, 494, 587, 659, 784][sound]); }
}
function beep(freq) {
  ctx(); ac.resume();
  const o = ac.createOscillator(), v = ac.createGain();
  o.type = 'triangle'; o.frequency.value = freq;
  v.gain.setValueAtTime(0.25, ac.currentTime); v.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.3);
  o.connect(v); v.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.32);
}
function payFor(level, plus, treats) { const full = GAME_PAY[level].coins * (plus ? PLUS_BONUS : 1); return Math.round(treats ? full : full * 0.2); }
function startGame(level) {
  const id = gameCat.id, type = gameType;
  if (save.games[type] || !isUnlocked(id)) return;
  save.games[type] = newGame(type, level, !!save.plus[type]); endedState = null; gameSound = -1;
  persist(); $('gnote').textContent = ''; $('board').textContent = ''; $('pad').sig = null; drawGame(); $('gscroll').scrollTop = 0;
}
// applies the outcome of a move: '', 'win' or 'lose'
function settle(result) {
  const id = gameCat.id, s = current_();
  if (!result) { persist(); return drawGame(); }
  delete save.games[s.type]; endedState = s;
  if (result === 'win') {
    const treats = save.passes[id] || 0, before = level_(id);
    const coins = payFor(s.level, s.plus, treats) + (s.bonus || 0), hearts = treats ? GAME_PAY[s.level].hearts : 0;
    if (treats) save.passes[id] = treats - 1;
    save.coins += coins; save.hearts[id] += hearts;
    const secs = Math.max(1, Math.round(s.time0)), key = s.type + s.plus;
    if (s.type !== 'whack' && (!save.records[key] || secs < save.records[key])) save.records[key] = secs;
    $('gnote').innerHTML = `<b>You won in ${secs} s! 🪙 ${coins}${hearts ? ` and +${hearts} ♥ from ${gameCat.name}` : ''}${level_(id) > before ? ' · level up, max health +5' : ''}</b>`;
  } else $('gnote').innerHTML = `<b>${{ mines: 'Boom! That was a mine.', memory: 'Out of tries.', merge: 'No moves left.', echo: 'Wrong pad.', whack: 'Time is up.', recipe: 'Out of tries.', four: 'No four for you this time.', snake: 'Bonk!', flood: 'Out of moves.', jars: 'No pour left.', reversi: 'Your friend holds more of the board.' }[s.type] || 'Not this time.'} ${gameCat.name} is happy to play again.</b>`;
  persist(); drawGame(); $('gscroll').scrollTop = 0;
  if (result === 'win') { save.stats.wins = (save.stats.wins || 0) + 1; persist(); act('won:' + s.type); act('deed:game'); }
}
function gameInput(fn) { const s = current_(); if (s) settle(fn(GAMES[s.type], s)); }
function gameKey(e) {
  const s = current_(), game = s && GAMES[s.type];
  if (!game || !game.key) return;
  const result = game.key(s, e);
  if (result !== null) settle(result);
}
$('play').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.version !== undefined) { save.plus[gameType] = d.version === '1'; endedState = null; $('gnote').textContent = ''; persist(); drawGame(); }
  if (d.start) startGame(d.start);
  if (d.pick && d.pick !== gameType) { $('gnote').textContent = ''; openPlay(gameCat.id, d.pick); }
  // live games react on press (below); this click covers the keyboard
  if (d.cell !== undefined) { const s = current_(); if (s && (!GAMES[s.type].live || !e.detail)) gameInput((game, s) => game.tap(s, +d.cell)); }
  if (d.act) gameInput((game, s) => game.act(s, d.act, d.arg));
  if (d.cookfor) { cat = CATS.find(c => c.id === d.cookfor); tab = 'menu'; kitchen(); }
});
let swipe = null, swiped = false;
$('board').addEventListener('pointerdown', e => {
  swipe = [e.clientX, e.clientY]; swiped = false;
  const b = e.target.closest('button'), s = current_();
  if (b && s && GAMES[s.type].live) gameInput((game, s) => game.tap(s, +b.dataset.cell));
});
$('board').addEventListener('pointerup', e => {
  const s = current_(); if (!swipe || !s || (s.type !== 'merge' && s.type !== 'snake')) return;
  const dx = e.clientX - swipe[0], dy = e.clientY - swipe[1]; swipe = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
  swiped = true;
  if (s.type === 'snake') s.started = true;
  gameInput((game, s) => game.act(s, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')));
});
$('board').addEventListener('click', e => { if (swiped) { e.stopPropagation(); swiped = false; } }, true);
$('board').addEventListener('contextmenu', e => {
  e.preventDefault(); const b = e.target.closest('button'), s = current_();
  if (b && s && (s.type === 'mines' || s.type === 'picture' || s.type === 'pipes')) gameInput((game, s) => game.tap(s, +b.dataset.cell, true));
});
$('gquit').onclick = () => {
  if ($('gquit').textContent === 'Give up') { $('gquit').textContent = 'Tap again to give up'; return; }
  delete save.games[gameType]; endedState = null; persist(); $('gnote').textContent = 'Game put away.'; $('board').textContent = ''; drawGame();
};
// clock: only runs while the game is on screen
setInterval(() => {
  if (!gameCat || $('play').hidden || $('menu').style.display === 'none' || document.hidden) return;
  const s = current_(); if (!s) return;
  const game = GAMES[s.type];
  if (s.started !== false) s.time0 += 0.1;
  if (!game.tick) return;
  const result = game.tick(s, 0.1);
  if (result) settle(result); else drawGame();
}, 100);
