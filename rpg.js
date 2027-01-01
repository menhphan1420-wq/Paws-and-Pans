// RPG mode: the world you walk around, its people and menus, and the way into a battle.
// Uses the rules in rpgcore.js and the drawing and battle code on the main page.
const RPG_DAY = 240, RPG_NIGHT = 180;
const RPG_KEYS = { up: ['Up', 'KeyW'], down: ['Down', 'KeyS'], left: ['Left', 'KeyA'], right: ['Right', 'KeyD'], dash: ['Dash', 'Space'], act: ['Talk or use', 'KeyE'] };
const RPG_STAGE = { town: 'night', meadow: 'sunny', hollow: 'autumn', tide: 'sea', savanna: 'autumn', dojo: 'sakura', frost: 'snow', candy: 'candy', woods: 'night', grill: 'volcano', moon: 'space', larder: 'night' };
let rpg = null; // the running visit: world, hero, monsters
let rpgWorld = null;
const rpgEl = i => $(i), rpgMap = () => $('rmap');
const rpgKey = k => rpg.h.keys[k] || RPG_KEYS[k][1];
const rpgWalk = (x, y) => {
  if (x < 0 || y < 0 || x >= WORLD_W || y >= WORLD_H) return false;
  const t = rpgWorld.tiles[Math.floor(y) * WORLD_W + Math.floor(x)];
  return t !== T.block && t !== T.water;
};
// moves a body of radius s, sliding along walls
function rpgMove(o, dx, dy, s = 0.28) {
  const free = (x, y) => rpgWalk(x - s, y - s) && rpgWalk(x + s, y - s) && rpgWalk(x - s, y + s) && rpgWalk(x + s, y + s);
  const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 0.2) || 1;
  for (let i = 0; i < steps; i++) { if (free(o.x + dx / steps, o.y)) o.x += dx / steps; if (free(o.x, o.y + dy / steps)) o.y += dy / steps; }
}
const rpgRoomAt = (x, y) => rpgWorld.rooms.find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
const rpgNight = () => rpg.h.clock % (RPG_DAY + RPG_NIGHT) >= RPG_DAY;
const rpgEvent = () => (rpgNight() ? ['', 'blood', '', 'blue', '', 'harvest'][Math.floor(rpg.h.clock / (RPG_DAY + RPG_NIGHT)) % 6] : '');
const RPG_EVENT = { blood: '🩸 Blood Moon: more drops', blue: '💫 Blue Moon: stars are falling', harvest: '🌕 Harvest Moon: more gold' };
function rpgSave() { if (!rpg) return; save.rpg = rpg.h; persist(); }

function openRpg() {
  chunkKey = ''; hudKey = ''; darkKey = ''; sprites.clear(); // gear may have changed since last time
  if (!rpgWorld) rpgWorld = makeWorld(7);
  const h = readyHeroRpg(save.rpg);
  const things = rpgWorld.things.map(t => ({ ...t, x: t.x + 0.5, y: t.y + 0.5, homeX: t.x + 0.5, homeY: t.y + 0.5, deadUntil: 0, stunUntil: 0, vx: 0, vy: 0, turn: 0 }));
  rpg = { h, things, keys: new Set(), stick: null, face: 1, dash: 0, rest: 0, dx: 0, dy: 1, last: performance.now(), grace: 0, near: null, open: '', stars: [], fighting: false, land: -1, banner: 0, step: 0, saved: 0 };
  rpgSave();
  if (!(h.x && rpgWalk(h.x, h.y))) Object.assign(h, rpgWorld.start);
  h.hp = Math.min(heroStats(h).hp, Math.max(1, h.hp));
  run = null; goFull(); ctx().resume();
  rpgShow();
  if (!h.tip) { h.tip = true; rpgDialog('npc', 'elder'); }
  rpgNextSong();
  cancelAnimationFrame(rpg.frame); rpg.frame = requestAnimationFrame(rpgLoop);
}
// puts the world on screen in place of the menu or a battle
function rpgShow() {
  $('menu').style.display = 'none'; $('pause').style.display = 'none'; $('drink').style.display = 'none'; $('player').style.display = 'none';
  inMenu = false; syncBgm(); $('rpg').hidden = false;
}
function leaveRpg() {
  rpgSave(); cancelAnimationFrame(rpg.frame); rpg = null; $('rpg').hidden = true; $('rbox').hidden = true; home();
}

// ---- walking ----
function rpgLoop(ms) {
  if (!rpg) return;
  rpg.frame = requestAnimationFrame(rpgLoop);
  const dt = Math.max(0, Math.min(0.05, (ms - rpg.last) / 1000)); rpg.last = ms;
  if (rpg.fighting) return;
  if (!rpg.open) rpgStep(dt, ms / 1000);
  if (rpg && !rpg.fighting) rpgDraw(ms);
}
function rpgStep(dt, t) {
  const h = rpg.h, s = heroStats(h), k = c => rpg.keys.has(c);
  h.clock += dt; rpg.grace = Math.max(0, rpg.grace - dt);
  let dx = (k(rpgKey('right')) || k('ArrowRight')) - (k(rpgKey('left')) || k('ArrowLeft')), dy = (k(rpgKey('down')) || k('ArrowDown')) - (k(rpgKey('up')) || k('ArrowUp'));
  if (rpg.stick) { const a = rpg.stick.x - rpg.stick.sx, b = rpg.stick.y - rpg.stick.sy, d = Math.hypot(a, b); if (d > 10) { dx = a / Math.max(d, 40); dy = b / Math.max(d, 40); } }
  const len = Math.hypot(dx, dy);
  if (len > 1) { dx /= len; dy /= len; }
  if (len) { rpg.dx = dx / Math.min(1, len); rpg.dy = dy / Math.min(1, len); if (dx) rpg.face = dx < 0 ? -1 : 1; rpg.step += dt; }
  rpg.rest = Math.max(0, rpg.rest - dt); rpg.dash = Math.max(0, rpg.dash - dt);
  const speed = 4.6 * s.speed * (h.boon.speed > h.clock ? 1.5 : 1);
  if (rpg.dash) rpgMove(h, rpg.dx * speed * 3.1 * dt, rpg.dy * speed * 3.1 * dt); else rpgMove(h, dx * speed * dt, dy * speed * dt);
  h.hp = Math.min(s.hp, h.hp + s.hp * 0.008 * s.regen * dt);
  const land = regionAt(h.x, h.y);
  if (land !== rpg.land && land >= 0) { rpg.land = land; rpg.banner = performance.now(); h.seen[R_REGIONS[land].id] = 1; rpgSave(); }
  const room = rpgRoomAt(Math.floor(h.x), Math.floor(h.y)), tile = rpgWorld.tiles[Math.floor(h.y) * WORLD_W + Math.floor(h.x)];
  if (room && tile === T.hidden && !h.secrets[room.id]) { h.secrets[room.id] = 1; toast(`🔍 Secret found! (${Object.keys(h.secrets).length}/${rpgWorld.rooms.length})`); rpgSave(); }
  // the town's Night Peddler only comes out after dark
  const night = rpgNight(), event = rpgEvent();
  if (event === 'blue' && rpg.stars.length < 5 && Math.random() < dt * 0.4) {
    const x = h.x + (Math.random() - 0.5) * 14, y = h.y + (Math.random() - 0.5) * 9;
    if (rpgWalk(x, y) && !rpgRoomAt(Math.floor(x), Math.floor(y))) rpg.stars.push({ x, y });
  }
  if (event !== 'blue') rpg.stars = [];
  rpg.stars = rpg.stars.filter(st => { if (Math.hypot(st.x - h.x, st.y - h.y) > 0.7) return true; give(h, 'bluestar'); toast('💫 You caught a Blue Star!'); rpgSave(); return false; });
  rpg.near = null;
  for (const o of rpg.things) {
    let d = Math.hypot(o.x - h.x, o.y - h.y);
    if (d > 16) continue;
    if (o.room && !h.secrets[o.room]) continue;
    if (o.type === 'chest') { if (d < 0.85 && !h.chests[o.id]) rpgChest(o); }
    else if (o.type === 'tree') {
      if (d < 0.95 && fruitRipe(h, o)) { const got = pickFruit(h, o); toast(`${got.fruit.icon} ${got.fruit.name}: ${got.note}`); rpgSave(); }
    }
    else if (['npc', 'statue', 'boat', 'station', 'vault'].includes(o.type)) { if (o.id === 'black' && !night) continue; if (d < 1.4 && (!rpg.near || d < rpg.near.d)) rpg.near = { o, d }; }
    else if (o.deadUntil <= t) { if (d < (o.type === 'boss' ? 2.2 : 1.6) && (!rpg.near || d < rpg.near.d)) rpg.near = { o, d }; }
  }
  const act = $('ract'); act.hidden = !rpg.near;
  if (rpg.near) { const n = rpg.near.o; act.textContent = `${n.type === 'mob' || n.type === 'boss' ? '⚔ Fight ' + foeInfo(n.id).name : n.type === 'statue' ? '🗿 Look' : n.type === 'boat' ? '⛵ Sail' : n.type === 'station' ? '🛠 Station' : n.type === 'vault' ? '🗄 Class Chest' : '💬 Talk'}${isPhone() ? '' : ' (' + keyName(rpgKey('act')) + ')'}`; }
  rpg.saved += dt; if (rpg.saved > 4) { rpg.saved = 0; rpgSave(); }
}
function rpgDash() { if (!rpg || rpg.open || rpg.fighting || rpg.rest) return; rpg.dash = 0.18; rpg.rest = 0.7 * heroStats(rpg.h).dash + 0.18; }
function rpgUse() {
  if (!rpg || rpg.open || rpg.fighting || !rpg.near) return;
  const o = rpg.near.o;
  if (o.type === 'mob' || o.type === 'boss') rpgFight(o); else rpgDialog(o.type, o.id);
}
const rpgLoot = drops => drops.map(([id, n]) => `${R_ITEMS[id].icon} ${R_ITEMS[id].name}${n > 1 ? ' ×' + n : ''}`);
function rpgChest(o) {
  const got = openChest(rpg.h, o);
  if (!got) return;
  rpgSave();
  toast(`🎁 ${[`🪙 ${got.gold}`, ...rpgLoot(got.drops), ...(got.relic ? [`${got.relic.icon} Relic: ${got.relic.name}`] : [])].join(' · ')}`);
}

// ---- drawing the world ----
const rpgHash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
function rpgBlock(sx, sy, S, reg, x, y) {
  const [floor, , base, top] = reg.pal, n = rpgHash(x, y), d = reg.decor || '';
  box(sx, sy, S + 1, S + 1, 0, floor, 0);
  box(sx + 1, sy + S * 0.3, S - 2, S * 0.68, S * 0.2, base, 2);
  oval(sx + S / 2 + (n % 5 - 2), sy + S * 0.36, S * 0.47, S * (0.3 + (n % 3) * 0.04), top, 2);
  oval(sx + S * 0.34, sy + S * 0.25, S * 0.12, S * 0.08, '#ffffff33', 0);
  if (n % 7 === 0) circle(sx + S * 0.66, sy + S * 0.4, S * 0.07, d === 'candy' ? '#fff' : '#ffffff77');
}
function rpgTile(x, y, sx, sy, S, ms) {
  const i = regionAt(x, y), reg = R_REGIONS[i] || R_REGIONS[0], t = rpgWorld.tiles[y * WORLD_W + x], h = rpg.h, n = rpgHash(x, y);
  const room = rpgRoomAt(x, y), inside = room && rpg.inRoom === room.id, open = room && (inside || h.secrets[room.id]);
  if (t === T.block || (!open && (t === T.hidden || t === T.door))) {
    rpgBlock(sx, sy, S, reg, x, y);
    // the only sign of a way through: a thin crack
    if (t === T.door) stroke([[sx + S * 0.5, sy + S * 0.18], [sx + S * 0.42, sy + S * 0.42], [sx + S * 0.56, sy + S * 0.6], [sx + S * 0.48, sy + S * 0.88]], '#1d143899', 1.5);
    return;
  }
  if (t === T.water) { box(sx, sy, S + 1, S + 1, 0, reg.water === 'lava' ? '#e8603c' : '#3f8fd0', 0); return; }
  box(sx, sy, S + 1, S + 1, 0, t === T.door || t === T.hidden ? '#8a7560' : t === T.path ? '#d9bc8a' : reg.pal[0], 0);
  if (t === T.path) { if (n % 3 === 0) circle(sx + (n % 29) / 29 * S, sy + (n % 31) / 31 * S, 2, '#b8975f'); }
  else if (n % 4 === 0) circle(sx + (n % 23) / 23 * S * 0.8 + S * 0.1, sy + (n % 19) / 19 * S * 0.8 + S * 0.1, S * 0.05, reg.pal[1]);
}
// the ground is painted in blocks of 4 by 4 tiles and kept until something about it changes
const CHUNK = 4, chunks = new Map(); // small blocks, so building one is never felt
let chunkKey = '';
function rpgChunk(cx, cy, S, dpr) {
  const at = cx + ',' + cy;
  let c = chunks.get(at);
  if (c) { chunks.delete(at); chunks.set(at, c); return c; }
  c = document.createElement('canvas'); c.width = c.height = Math.round(CHUNK * S * dpr);
  const was = g; g = c.getContext('2d', { alpha: false }); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  // one tile of margin, so shapes that hang over an edge are whole
  for (let y = cy * CHUNK - 1; y <= (cy + 1) * CHUNK; y++) for (let x = cx * CHUNK - 1; x <= (cx + 1) * CHUNK; x++)
    if (x >= 0 && y >= 0 && x < WORLD_W && y < WORLD_H) rpgTile(x, y, (x - cx * CHUNK) * S, (y - cy * CHUNK) * S, S, 0);
  g = was; chunks.set(at, c);
  if (chunks.size > 90) chunks.delete(chunks.keys().next().value);
  return c;
}
function rpgPerson(sx, sy, S, col, ms, night) {
  const k = S / 62, bob = calm ? 0 : Math.sin(ms / 400 + sx) * 1.5;
  g.save(); g.translate(sx, sy + S * 0.25); g.scale(k, k);
  oval(0, 0, 20, 6, '#0004', 0); oval(0, -18 + bob, 17, 19, night ? '#3a2f55' : '#fff4dc'); poly([[-13, -24 + bob], [13, -24 + bob], [16, -4], [-16, -4]], col);
  catHead(0, -46 + bob, 19, { col, ear: '#ffb3c6' }, '');
  g.restore();
}
function rpgChestArt(sx, sy, S, open, hidden) {
  const w = S * 0.68, x = sx - w / 2, y = sy - S * 0.18;
  oval(sx, sy + S * 0.3, w * 0.6, S * 0.1, '#0004', 0);
  box(x, y, w, S * 0.46, 5, hidden ? '#8a5ab8' : '#a8673a', 2.5);
  if (open) box(x, y - S * 0.26, w, S * 0.16, 5, hidden ? '#6b4594' : '#86502c', 2.5); else { box(x - 2, y - S * 0.14, w + 4, S * 0.22, 7, hidden ? '#b98ae0' : '#c98a4a', 2.5); box(sx - 4, y - 2, 8, 11, 2, '#ffd24a', 2); }
}
function rpgTreeArt(sx, sy, S, icon, ripe) {
  oval(sx, sy + S * 0.32, S * 0.5, S * 0.13, '#0004', 0);
  box(sx - S * 0.11, sy - S * 0.45, S * 0.22, S * 0.78, S * 0.08, '#8a5a3a', 2.5);
  for (const [x, y, r] of [[-0.36, -0.62, 0.38], [0.36, -0.62, 0.38], [0, -0.95, 0.46]]) circle(sx + x * S, sy + y * S, r * S, ripe ? '#4fae5c' : '#6f8f68', 2.5);
  if (ripe) for (const [x, y] of [[-0.38, -0.6], [0.36, -0.55], [0.02, -1.02]]) text(icon, sx + x * S, sy + y * S + S * 0.12, S * 0.34, '#fff', 'center', false);
}
function rpgBoatArt(sx, sy, S) {
  oval(sx, sy + S * 0.3, S * 0.95, S * 0.24, '#3f8fd0', 2);
  poly([[sx - S * 0.7, sy], [sx + S * 0.7, sy], [sx + S * 0.45, sy + S * 0.34], [sx - S * 0.45, sy + S * 0.34]], '#a8673a');
  stroke([[sx, sy], [sx, sy - S * 0.95]], '#5a3a28', 4);
  poly([[sx + 3, sy - S * 0.92], [sx + S * 0.55, sy - S * 0.2], [sx + 3, sy - S * 0.2]], '#fff4dc');
  poly([[sx - 3, sy - S * 0.95], [sx - S * 0.3, sy - S * 0.83], [sx - 3, sy - S * 0.71]], '#ff6f7d');
}
// steps off the boat at the crossroads of an earlier land
function rpgSail(id) {
  const i = regionIndex(id), from = regionIndex(rpg.who);
  if (i < 0 || i >= from) return;
  const [ox, oy] = regionOrigin(i), h = rpg.h;
  h.x = ox + RW / 2 + 0.5; h.y = oy + RH / 2 + 0.5; rpg.grace = 3; rpg.land = -1; rpg.dash = 0;
  rpgClose(); toast(`⛵ You sailed to ${R_REGIONS[i].name}.`);
}

// the health box and the night are their own layers, so neither is rebuilt with every step
let hudKey = '', darkKey = '';
function rpgHud(night, event) {
  const h = rpg.h, s = heroStats(h), reg = R_REGIONS[Math.max(0, rpg.land)], el = $('rhud'), ratio = menuPixels() / UI;
  const key = [h.lvl, h.gold, Math.ceil(h.hp), s.hp, h.xp, night, reg.id, event, UI, ratio].join();
  if (key === hudKey) return;
  hudKey = key;
  const w = 290 * UI, hh = 124 * UI;
  el.width = Math.round(w * ratio); el.height = Math.round(hh * ratio); el.style.width = w + 'px'; el.style.height = hh + 'px';
  g = el.getContext('2d'); g.setTransform(ratio * UI, 0, 0, ratio * UI, 0, 0);
  box(8, 8, 190, 66, 12, '#1d1438dd', 2.5);
  text(`Lv ${h.lvl} · 🪙 ${h.gold}`, 18, 28, 15, '#ffd879', 'left');
  box(18, 36, 170, 12, 6, '#000', 0); box(18, 36, Math.max(10, 170 * h.hp / s.hp), 12, 6, '#5fd6a4', 0);
  text(`${Math.ceil(h.hp)} / ${s.hp}`, 103, 47, 11);
  box(18, 55, 170, 8, 4, '#000', 0); box(18, 55, Math.max(8, 170 * h.xp / xpNeed(h.lvl)), 8, 4, '#63c5ff', 0);
  text(`${night ? '🌙' : '☀️'} ${reg.name}`, 12, 94, 14, '#fff', 'left');
  if (event) text(RPG_EVENT[event], 12, 114, 13, '#ffd24a', 'left');
}
function rpgDark(night, event, hx, hy, S, W, H) {
  const el = $('rdark');
  if (el.hidden !== !night) el.hidden = !night;
  if (!night) return;
  const key = [event, S, W, H].join();
  if (key !== darkKey) {
    darkKey = key;
    const col = event === 'blood' ? '#3a0612c4' : event === 'blue' ? '#06164ac4' : event === 'harvest' ? '#3a2606b0' : '#0b0820b8';
    el.style.background = `radial-gradient(circle closest-side, #0b082000 ${S * 2}px, ${col} ${Math.round(Math.max(W, H) * 0.65)}px)`;
  }
  const half = el.offsetWidth / 2;
  el.style.transform = `translate3d(${Math.round(hx - half)}px, ${Math.round(hy - half)}px, 0)`;
}
// every visible water ripple in one path per colour
function rpgWaves(x0, x1, y0, y1, S, ms, X, Y) {
  for (const lava of [false, true]) {
    g.beginPath();
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      if (rpgWorld.tiles[y * WORLD_W + x] !== T.water || (R_REGIONS[Math.max(0, regionAt(x, y))].water === 'lava') !== lava) continue;
      const sx = X(x), sy = Y(y), w = Math.sin(ms / 500 + x + y) * S * 0.08;
      g.moveTo(sx + S * 0.2, sy + S * 0.4 + w); g.lineTo(sx + S * 0.45, sy + S * 0.33 + w); g.lineTo(sx + S * 0.7, sy + S * 0.4 + w);
    }
    g.strokeStyle = lava ? '#ffd24a' : '#bfe9ff'; g.lineWidth = 2.5; g.lineCap = 'round'; g.stroke();
  }
}
function rpgDraw(ms) {
  const cvs = rpgMap(), dpr = pixels(), W = cvs.clientWidth, H = cvs.clientHeight;
  if (!W) return;
  const pw = Math.round(W * dpr), ph = Math.round(H * dpr);
  if (cvs.width !== pw) cvs.width = pw;
  if (cvs.height !== ph) cvs.height = ph;
  g = cvs.getContext('2d', { alpha: false }); g.setTransform(1, 0, 0, 1, 0, 0);
  // a tile is a whole number of canvas pixels, so the ground is copied without any resampling
  const h = rpg.h, S = Math.round(Math.max(34, Math.min(120, Math.min(W, H) / 9)) * dpr) / dpr, t = ms / 1000;
  watchPace(ms);
  const cam = (p, size, view) => Math.round(Math.max(0, Math.min(size * S - view, p * S - view / 2)) * dpr);
  const px = cam(h.x, WORLD_W, W), py = cam(h.y, WORLD_H, H), cx = px / dpr, cy = py / dpr, X = x => x * S - cx, Y = y => y * S - cy;
  const here = rpgRoomAt(Math.floor(h.x), Math.floor(h.y)), tile = rpgWorld.tiles[Math.floor(h.y) * WORLD_W + Math.floor(h.x)];
  rpg.inRoom = here && (tile === T.hidden || tile === T.door) ? here.id : '';
  g.fillStyle = '#1d1438'; g.fillRect(0, 0, pw, ph);
  // repaint the ground only when a secret shows or the size changes
  const key = [S, dpr, rpg.inRoom, Object.keys(h.secrets).length].join();
  if (key !== chunkKey) { chunkKey = key; chunks.clear(); }
  const side = CHUNK * S, sidePx = Math.round(side * dpr), lastX = Math.ceil(WORLD_W / CHUNK), lastY = Math.ceil(WORLD_H / CHUNK);
  const gx0 = Math.floor(cx / side), gy0 = Math.floor(cy / side), gx1 = Math.min(lastX, Math.ceil((cx + W) / side)), gy1 = Math.min(lastY, Math.ceil((cy + H) / side));
  for (let y = gy0; y < gy1; y++) for (let x = gx0; x < gx1; x++) g.drawImage(rpgChunk(x, y, S, dpr), x * sidePx - px, y * sidePx - py);
  // paint one block just off screen ahead of time, so walking into it costs nothing
  ahead: for (let y = Math.max(0, gy0 - 1); y < Math.min(lastY, gy1 + 1); y++) for (let x = Math.max(0, gx0 - 1); x < Math.min(lastX, gx1 + 1); x++)
    if (!chunks.has(x + ',' + y)) { rpgChunk(x, y, S, dpr); break ahead; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  rpgWaves(Math.max(0, Math.floor(cx / S)), Math.min(WORLD_W, Math.ceil((cx + W) / S)), Math.max(0, Math.floor(cy / S)), Math.min(WORLD_H, Math.ceil((cy + H) / S)), S, ms, X, Y);
  // signs on the roads out of this land; red where the monsters are far above you
  for (const road of rpgWorld.roads) {
    if (road.a !== rpg.land && road.b !== rpg.land) continue;
    const to = R_REGIONS[road.a === rpg.land ? road.b : road.a];
    label(`${to.name} · Lv ${to.level}`, X(road.x + 0.5), Y(road.y) - S * 0.9, Math.round(Math.max(11, S * 0.24)), to.level > h.lvl + 5 ? '#ff8a8a' : '#fff4dc');
  }
  const night = rpgNight(), bobs = calm ? 0 : 1;
  const list = rpg.things.filter(o => (!o.room || h.secrets[o.room]) && X(o.x) > -S * 3 && X(o.x) < W + S * 3 && Y(o.y) > -S * 2 && Y(o.y) < H + S * 4).map(o => ({ y: o.y, o }));
  list.push({ y: h.y, me: true });
  list.sort((a, b) => a.y - b.y);
  // each character is painted once and then copied; walking and breathing just move the copy
  const hero = () => sprite(`hero|${S}|${h.cls}|${h.classes[h.cls]}`, S * 2.4, S * 2.4, S * 1.2, S * 1.9, dpr, () => chef(0, 0, S / 82, { kind: 'knife' }));
  for (const e of list) {
    if (e.me) {
      const hop = bobs * Math.abs(Math.sin(rpg.step * 9)) * S * 0.06;
      g.save(); g.translate(X(h.x), Y(h.y) + S * 0.3); g.scale(rpg.face, 1);
      if (rpg.dash) { g.globalAlpha = 0.3; stamp(hero(), -rpg.dx * rpg.face * S * 0.6, -rpg.dy * S * 0.6); g.globalAlpha = 1; }
      stamp(hero(), 0, -hop);
      g.restore();
      continue;
    }
    const o = e.o, sx = X(o.x), sy = Y(o.y);
    if (o.type === 'chest') {
      const open = !!h.chests[o.id];
      stamp(sprite(`chest|${S}|${open}|${!!o.hidden}`, S * 1.4, S * 1.4, S * 0.7, S * 0.9, dpr, () => rpgChestArt(0, 0, S, open, o.hidden)), sx, sy);
    } else if (o.type === 'npc') {
      if (o.id === 'black' && !night) continue;
      const npc = R_NPCS.find(n => n.id === o.id);
      stamp(sprite(`npc|${o.id}|${S}`, S * 1.4, S * 2, S * 0.7, S * 1.5, dpr, () => rpgPerson(0, 0, S, npc.col, 0, o.id === 'black')), sx, sy + bobs * Math.sin(ms / 400 + o.homeX) * S * 0.025);
      label(npc.name, sx, sy - S * 1.15, Math.round(Math.max(11, S * 0.24)), '#fff4dc');
      if (npc.role === 'quest') { const st = h.quests[npc.quest], q = quest(npc.quest); if (!st) label('!', sx, sy - S * 1.4, 24, '#ffd24a'); else if (!st.done && questCount(h, q) >= q.need) label('?', sx, sy - S * 1.4, 24, '#9dffc4'); }
    } else if (o.type === 'boat') {
      stamp(sprite(`boat|${S}`, S * 2.2, S * 1.9, S * 1.1, S * 1.25, dpr, () => rpgBoatArt(0, 0, S)), sx, sy + bobs * Math.sin(ms / 500 + o.homeX) * S * 0.04);
      label('⛵ Ferry', sx, sy - S * 1.2, Math.round(Math.max(11, S * 0.24)), '#9fe0ff');
    } else if (o.type === 'tree') {
      const ripe = fruitRipe(h, o), fruit = R_FRUITS.find(f => f.id === o.fruit);
      stamp(sprite(`tree|${o.fruit}|${ripe}|${S}`, S * 2, S * 2.2, S, S * 1.7, dpr, () => rpgTreeArt(0, 0, S, fruit.icon, ripe)), sx, sy);
    } else if (o.type === 'station' || o.type === 'vault') {
      const bench = o.type === 'station';
      stamp(sprite(`safe|${o.type}|${S}`, S * 1.6, S * 1.5, S * 0.8, S * 1, dpr, () => {
        oval(0, S * 0.34, S * 0.6, S * 0.14, '#0004', 0);
        if (bench) { box(-S * 0.55, -S * 0.05, S * 1.1, S * 0.18, 4, '#d99a55', 2.5); box(-S * 0.45, S * 0.12, S * 0.14, S * 0.24, 2, '#a86f3a', 2); box(S * 0.31, S * 0.12, S * 0.14, S * 0.24, 2, '#a86f3a', 2); text('🛠️', 0, -S * 0.3, S * 0.5, '#fff'); }
        else { box(-S * 0.5, -S * 0.35, S, S * 0.7, 6, '#7d5bc4', 2.5); box(-S * 0.5, -S * 0.12, S, S * 0.09, 2, '#ffd24a', 2); text('🎓', 0, -S * 0.5, S * 0.42, '#fff'); }
      }), sx, sy);
      label(bench ? 'Station' : 'Class Chest', sx, sy - S * 0.95, Math.round(Math.max(11, S * 0.22)), '#b8ffd9');
    } else if (o.type === 'statue') {
      const c = classInfo(o.id), dim = h.cls === o.id;
      stamp(sprite(`statue|${o.id}|${S}|${dim}`, S * 1.2, S * 1.6, S * 0.6, S * 1.1, dpr, () => {
        oval(0, S * 0.3, S * 0.4, S * 0.12, '#0004', 0); box(-S * 0.33, 0, S * 0.66, S * 0.32, 4, '#8d8aa0', 2.5); box(-S * 0.2, -S * 0.6, S * 0.4, S * 0.62, S * 0.2, '#b9b6c8', 2.5);
        g.globalAlpha = dim ? 0.5 : 1; text(c.icon, 0, -S * 0.62, S * 0.42, '#fff'); g.globalAlpha = 1;
      }), sx, sy);
    } else if (o.deadUntil <= t) {
      const f = foeInfo(o.id), boss = o.type === 'boss', size = boss ? S / 58 : S / 100;
      const art = sprite(`foe|${o.id}|${boss}|${S}`, size * 190, size * 200, size * 95, size * 165, dpr, () => monster(0, 0, { ...f, ing: f.shape, boss }, size, {}));
      const squash = bobs * Math.abs(Math.sin(t * 3 + o.homeX)) * 0.04;
      g.drawImage(art.c, sx - art.ax, sy + S * 0.3 - art.ay * (1 + squash), art.w, art.h * (1 + squash));
      if (boss) label('👑 ' + f.name, sx, sy - S * (f.secret ? 1.7 : 1.9), Math.round(Math.max(12, S * 0.26)), h.bosses[o.id] ? '#c9b8e8' : '#ffd24a');
    }
  }
  for (const st of rpg.stars) label('💫', X(st.x), Y(st.y) + Math.sin(t * 5 + st.x) * 3, Math.round(S * 0.5));
  const event = rpgEvent(), reg = R_REGIONS[Math.max(0, rpg.land)];
  rpgDark(night, event, X(h.x), Y(h.y), S, W, H);
  const age = ms - rpg.banner;
  if (age < 2600) { g.globalAlpha = Math.min(1, (2600 - age) / 600); label(reg.name, W / 2, H * 0.22, Math.round(30 * UI), '#ffd879'); label(reg.id === 'town' ? 'Safe ground' : 'Monsters around level ' + reg.level, W / 2, H * 0.22 + 24 * UI, Math.round(14 * UI)); g.globalAlpha = 1; }
  if (rpg.stick) { g.globalAlpha = 0.45; circle(rpg.stick.sx, rpg.stick.sy, 44, '#fff4dc', 3); const a = rpg.stick.x - rpg.stick.sx, b = rpg.stick.y - rpg.stick.sy, d = Math.max(1, Math.hypot(a, b) / 40); circle(rpg.stick.sx + a / d, rpg.stick.sy + b / d, 20, '#ff6f7d', 3); g.globalAlpha = 1; }
  rpgHud(night, event);
  g = screen;
}

// ---- battles ----
let rpgSong = null;
// reads the next battle's music ahead of time, so meeting a monster does not stall
function rpgNextSong() {
  if (rpgSong) return rpgSong;
  return (rpgSong = (async () => {
    for (let tries = 0; tries < 4; tries++) {
      const rec = tries < 3 ? anySong() : STORY_SONGS[0];
      try { const out = await prepare(rec); return { rec, buf: out.buf, info: applyInfo(out.a, rec) }; } catch (e) { }
    }
    rpgSong = null; return null;
  })());
}
async function rpgFight(o) {
  const h = rpg.h, stats = battleStats(h, o.id), f = stats.foe;
  rpg.fighting = true; rpg.keys.clear(); rpg.stick = null; $('ract').hidden = true;
  $('rbox').hidden = false; $('rbox').innerHTML = `<div class="rcard"><h2>❗ ${f.name}</h2><p>${f.boss ? f.trait : 'A wild monster!'}</p>${f.abilities.map(a => `<p><small>${R_ABILITIES[a].icon} <b>${R_ABILITIES[a].name}</b>: ${R_ABILITIES[a].text}</small></p>`).join('')}<p><small>Get your fingers on ${binds.fight.map(keyName).join(' ')}…</small></p></div>`;
  const [song] = await Promise.all([rpgNextSong(), new Promise(r => setTimeout(r, f.abilities.length ? 1800 : 900))]);
  rpgSong = null;
  if (!rpg) return;
  if (!song) { rpg.fighting = false; rpg.grace = 3; $('rbox').hidden = true; toast('No music could be loaded for the battle.'); return; }
  // a long song that grows each time the foe outlasts it; bosses get longer ones
  const full = makeNotes(song.info, level, 4), part = longPart(full, song.buf.duration, 0, f.boss);
  const c = classInfo(h.cls), tier = h.classes[h.cls] || 1, medal = R_ITEMS[h.equip.medal], meal = R_ITEMS[h.equip.food];
  const kit = makeKit({ tier, effects: medal?.fx ? [medal.fx] : [], custom: { mech: c.mech, v: classValues(c, tier), icon: c.icon, title: c.tiers[tier - 1] }, food: meal && h.bag[meal.id] ? { id: meal.id, name: meal.name, icon: meal.icon, ...meal.potion } : null });
  const stage = SHOP.stage.find(s => s.id === RPG_STAGE[f.region]);
  const info = {
    stats, o, place: stage, won: false, event: rpgEvent(), foe: { ...f, ing: f.shape },
    drank: () => { take(h, meal.id); rpgSave(); },
    skills: battleSkills(h), coins: 0, full, part, power: makePower(h), tricks: makeFoe(f.abilities), luck: h.boon.grape ? 1.5 : 0,
  };
  // fruit eaten for a battle is used up by this one
  for (const fr of R_FRUITS) if (h.boon[fr.id] === 1) delete h.boon[fr.id];
  $('rbox').hidden = true; $('rpg').hidden = true;
  begin({ mode: 'fight', rpg: info, lanes: 4, keys: [...binds.fight], notes: part.notes, chart: part.notes.map(n => ({ ...n })), level, bpm: song.info.bpm, story: null, foes: [0], buffer: song.buf,
    hurt: stats.hurt, hp: Math.max(1, h.hp), max: stats.max, foe: 0, foeHp: stats.hits, left: stats.hits, past: 0, encore: 0, encoreAt: 0, partStart: part.start,
    boss: f.boss, king: f.boss ? info.foe : null, bossDown: false, bossAt: 0, bounty: 0, loot: { fish: 0, egg: 0, mush: 0, pepper: 0 }, hitAt: 0, hurtAt: 0, kit }, part.from, part.dur);
}
// called by the battle when it is over: won, knocked out, or left
function rpgBattleEnd(r, how) {
  const h = rpg.h, info = r.rpg, o = info.o, f = info.stats.foe, t = performance.now() / 1000;
  $('pause').style.display = 'none'; $('drink').style.display = 'none';
  h.gold += how === 'lost' ? 0 : Math.round(info.coins);
  rpgShow(); rpg.keys.clear(); rpg.stick = null; rpg.last = performance.now(); rpg.fighting = false; rpg.grace = 1.5;
  let body;
  if (how === 'won') {
    h.hp = Math.max(1, Math.min(info.stats.max, r.hp));
    const got = winBattle(h, o.id, info.event, Math.random, info.luck);
    const extra = Math.round(got.gold * (REWARD[r.level] - 1)); h.gold += extra;
    o.deadUntil = t + (f.boss ? 300 : 45);
    const c = r.count, n = Object.values(c).reduce((a, b) => a + b, 0), acc = n ? Object.keys(WEIGHT).reduce((a, k) => a + c[k] * WEIGHT[k], 0) / n : 0;
    body = `<h2>${f.boss ? '👑 ' : '⚔ '}${f.name} beaten!</h2><p>+${got.xp} XP · <span class="coins">+🪙 ${got.gold + extra + Math.round(info.coins)}</span></p>` +
      (got.drops.length ? `<p>${rpgLoot(got.drops).join('<br>')}</p>` : '') +
      got.skills.map(({ skill: s, n }) => rpgRow(s.icon, `${s.last ? 'Active' : 'New passive'}: ${s.name}${s.last ? ' ×' + n : ''}`, s.text, '', s.rarity)).join('') + (got.ups ? `<p><b>⭐ Level up! You are level ${h.lvl}.</b><br><small>${h.points} stat points to spend in the menu.</small></p>` : '') +
      `<p><small>Accuracy ${(acc * 100).toFixed(1)}% · best combo ${r.best}${r.encore ? ' · music repeated ' + r.encore + '×' : ''}</small></p>`;
  } else if (how === 'lost') {
    const loss = Math.floor(h.gold * 0.1); h.gold -= loss; h.hp = heroStats(h).hp; Object.assign(h, rpgWorld.start);
    body = `<h2>You were knocked out</h2><p>${f.name} was too much this time. You wake up in Whisker Market${loss ? `, 🪙 ${loss} lighter` : ''}.</p>`;
  } else {
    h.hp = Math.max(1, Math.min(info.stats.max, r.hp));
    body = `<h2>You slipped away</h2><p>${f.name} is still out there.</p>`;
  }
  rpgSave();
  rpg.open = 'result';
  $('rbox').hidden = false; $('rbox').innerHTML = `<div class="rcard">${body}<p><button class="big" data-r="close">Continue</button></p></div>`;
  rpgNextSong();
}

// ---- people, statues and the menu ----
function rpgClose() { rpg.open = ''; $('rbox').hidden = true; rpg.keys.clear(); rpg.capture = null; rpg.grace = Math.max(rpg.grace, 0.5); rpgSave(); }
const rpgBuffs = it => Object.entries(it.buff || {}).map(([k, v]) => ({ atk: `+${Math.round(v * 100)}% damage`, def: `+${v} guard`, hp: `+${v} HP`, luck: `+${Math.round(v * 100)}% drops`, gold: `+${Math.round(v * 100)}% gold`, heal: `+${Math.round(v * 100)}% healing`, regen: `+${Math.round(v * 100)}% regen`, speed: `+${Math.round(v * 100)}% speed`, dash: `dash ready ${Math.round(v * 100)}% sooner`, xp: `+${Math.round(v * 100)}% XP` })[k]).join(', ');
const rpgRow = (icon, title, sub, button = '', cls = '') => `<div class="rrow ${cls}"><span>${icon}</span><div><b>${title}</b><small>${sub}</small></div>${button}</div>`;
const rpgBtn = (act, label, off) => `<button data-r="${act}"${off ? ' disabled' : ''}>${label}</button>`;
function rpgDialog(type, id) { rpg.open = type === 'npc' ? 'npc' : type; rpg.gtab = 'gear'; rpg.who = id; rpg.shopTab = 'buy'; rpg.keys.clear(); rpg.stick = null; $('ract').hidden = true; rpgPaint(); }
function rpgMenu(tab) { if (rpg.fighting || rpg.open === 'result') return; rpg.open = 'menu'; rpg.tab = tab || rpg.tab || 'hero'; rpg.keys.clear(); rpg.stick = null; rpgPaint(); }
function rpgPaint() {
  const h = rpg.h, box_ = $('rbox'), old = box_.querySelector('.scroll'), top = old && !box_.hidden && rpg.painted === rpg.open + rpg.who + rpg.tab + rpg.shopTab + rpg.gtab ? old.scrollTop : 0;
  rpg.painted = rpg.open + rpg.who + rpg.tab + rpg.shopTab + rpg.gtab;
  let head = '', body = '', foot = rpgBtn('close', 'Close');
  if (rpg.open === 'boat') {
    head = '⛵ The Ferry';
    body = `<p class="bubble">Far from home? I can row you back to any land before this one.</p>` +
      R_REGIONS.slice(0, regionIndex(rpg.who)).map(r => rpgRow('🏝️', r.name, r.id === 'town' ? 'Shops and healer' : 'Monsters around level ' + r.level, rpgBtn('sail:' + r.id, 'Sail'))).join('');
  } else if (rpg.open === 'statue') {
    const c = classInfo(rpg.who), v = classValues(c, 1);
    head = `${c.icon} Statue of the ${c.tiers[0]}`;
    const own = h.classes[c.id], trick = R_SIGS[c.id];
    body = `<p style="text-align:center">${classPic(c.id, own || 1, 130)} ${(own || 1) < 5 ? '→ ' + classPic(c.id, 5, 130) : ''}</p><p>${c.text(classValues(c, own || 1))}</p><p>✨ <b>${trick.name}</b> (tier 5): ${COVEN[c.mech].lines[4](classValues(c, 5))}</p>` +
      R_SYNERGIES.filter(y => y.needs.cls === c.id).map(y => `<p>🔗 <b>${y.name}</b> with ${y.needs.pas.map(k => R_PASSIVES.find(p => p.kind === k).name.replace(/ I$/, '')).join(' + ')}: ${y.text}.</p>`).join('') +
      `<p><small>Tiers: ${c.tiers.join(' → ')}${own ? ' · you are tier ' + own : ''}</small></p><p>${h.cls === c.id ? '<b>✓ This is your class now.</b>' : h.rack.includes(c.id) || h.rack.length < h.slots ? rpgBtn('learn', 'Become this class (free)') : rpgBtn('swap', 'Take it in place of your ' + classInfo(h.cls).tiers[h.classes[h.cls] - 1])}</p>` +
      `<p><small>Class Chest: ${h.rack.length}/${h.slots} slots used${h.rack.includes(c.id) || h.rack.length < h.slots ? '' : '. It is full. A replaced class keeps its tier if you take it again'}.</small></p>`;
  } else if (rpg.open === 'vault') {
    head = '🗄 Class Chest';
    body = `<p><small>One class is in use. The others wait here.</small></p><h3>${h.rack.length} / ${h.slots} slots</h3>` + h.rack.map(id => {
      const c = classInfo(id), tier = h.classes[id], on = h.cls === id;
      return rpgRow(classPic(id, tier), `${c.tiers[tier - 1]} · tier ${tier}`, c.text(classValues(c, tier)), on ? '<b>In use</b>' : `<span class="rbtns">${rpgBtn('use:' + id, 'Use')}${rpgBtn('drop:' + id, rpg.sure === id ? 'Sure?' : 'Remove')}</span>`, on ? 'rare' : '');
    }).join('') + (h.rack.length < h.slots ? '<p><small>There is room. Visit a statue to add a class.</small></p>' : '') +
      (h.slots < R_CLASSES.length ? `<p>${rpgBtn('slot', 'Buy a slot · 🪙 ' + slotCost(h), h.gold < slotCost(h))} <span class="coins">🪙 ${h.gold}</span></p>` : '');
  } else if (rpg.open === 'station') {
    head = '🛠 Station';
    body = `<p class="rtabs">${[['gear', 'Gear'], ['skills', 'Skills'], ['relics', 'Relics']].map(([k, l]) => `<button data-r="gtab:${k}" class="${rpg.gtab === k ? 'on' : ''}">${l}</button>`).join('')}</p>` +
      (rpg.gtab === 'skills' ? rpgSkills(true) : rpg.gtab === 'relics' ? rpgRelics(true) : rpgWorn(true) + rpgOwned(true, ['weapon', 'armor', 'charm', 'medal', 'food']));
  } else if (rpg.open === 'npc') {
    const n = R_NPCS.find(x => x.id === rpg.who);
    head = n.name;
    if (n.line) body = `<p class="bubble">${n.line}</p>`;
    if (n.role === 'healer') { h.hp = heroStats(h).hp; rpgSave(); }
    if (n.role === 'elder') body += `<p><small>Move with ${['up', 'left', 'down', 'right'].map(k => keyName(rpgKey(k))).join(' ')}, dash with ${keyName(rpgKey('dash'))}, talk with ${keyName(rpgKey('act'))}. On a phone, drag to walk. ☰ opens your menu. Battles use ${binds.fight.map(keyName).join(' ')}, with actives on 1 2 3, at the difficulty picked on the home screen.</small></p>`;
    if (['shop', 'potion', 'forge', 'black'].includes(n.role)) {
      const forge = n.role === 'forge', tabs = forge ? [['buy', 'Cores'], ['up', 'Raise class'], ['sell', 'Sell']] : [['buy', 'Buy'], ['sell', 'Sell']];
      body += `<p>${tabs.map(([k, l]) => `<button data-r="stab:${k}" class="${rpg.shopTab === k ? 'on' : ''}">${l}</button>`).join(' ')} <span class="coins">🪙 ${h.gold}</span></p>`;
      if (rpg.shopTab === 'buy') body += shopStock(n.role).map(it => rpgRow(it.icon, `${it.name}${h.bag[it.id] ? ' <i>(have ' + h.bag[it.id] + ')</i>' : ''}`, [rpgBuffs(it), it.text].filter(Boolean).join(' · '), rpgBtn('buy:' + it.id, '🪙 ' + it.price, h.gold < it.price), it.rarity)).join('') || '<p>Nothing for you yet. Come back stronger.</p>';
      if (rpg.shopTab === 'buy' && n.role === 'potion') body += '<h3>Actives for your slots</h3>' + forSale(h).map(s => rpgRow(s.icon, `${s.name} <i>×${h.stock[s.id] || 0}/${STACK_MAX}</i>`, s.text, rpgBtn('buyact:' + s.id, '🪙 ' + ACTIVE_PRICE, h.gold < ACTIVE_PRICE || (h.stock[s.id] || 0) >= STACK_MAX))).join('');
      else if (rpg.shopTab === 'sell') body += Object.entries(h.bag).filter(([i]) => sellPrice(R_ITEMS[i])).map(([i, c]) => rpgRow(R_ITEMS[i].icon, `${R_ITEMS[i].name} ×${c}`, Object.values(h.equip).includes(i) ? 'equipped' : '', rpgBtn('sell:' + i, '+🪙 ' + sellPrice(R_ITEMS[i]), Object.values(h.equip).includes(i) && c === 1), R_ITEMS[i].rarity)).join('') || '<p>You have nothing to sell.</p>';
      else body += Object.keys(h.classes).map(rpgClassRow(true)).join('');
    }
    if (n.role === 'quest') {
      const q = quest(n.quest), st = h.quests[n.quest], have = st ? questCount(h, q) : 0;
      const reward = `🪙 ${q.gold} · ${q.xp} XP · ${q.relic ? q.relic.icon + ' ' + q.relic.name : R_ITEMS[q.item].icon + ' ' + R_ITEMS[q.item].name}`;
      body = st?.done ? '<p class="bubble">Thank you again!</p>' : `<p class="bubble">${q.text}</p><p>Reward: ${reward}</p>` + (!st ? `<p>${rpgBtn('accept', 'Accept')}</p>` : `<p>${have} / ${q.need}</p><p>${rpgBtn('turnin', 'Hand in', have < q.need)}</p>`);
    }
  } else {
    head = 'Menu';
    body = `<p class="rtabs">${[['hero', 'Hero'], ['skills', 'Skills'], ['bag', 'Bag'], ['classes', 'Classes'], ['quests', 'Quests'], ['map', 'Map'], ['keys', 'Keys']].map(([k, l]) => `<button data-r="tab:${k}" class="${rpg.tab === k ? 'on' : ''}">${l}</button>`).join('')}</p>`;
    foot = rpgBtn('close', 'Back to the world') + ' ' + rpgBtn('leave', 'Leave RPG');
    const s = heroStats(h);
    if (rpg.tab === 'hero') {
      const c = classInfo(h.cls), tier = h.classes[h.cls];
      body += `<p><b>Level ${h.lvl}</b> · ${h.xp}/${xpNeed(h.lvl)} XP · 🪙 ${h.gold}</p><p>❤ ${s.hp} HP · ⚔ ${s.atk} attack · 🛡 ${s.def} guard · 🍀 +${Math.round(s.luck * 100)}% drops</p>` +
        `<p style="text-align:center">${classPic(c.id, tier, 120)}</p><p>${c.icon} <b>${c.tiers[tier - 1]}</b> (tier ${tier})<br><small>${c.text(classValues(c, tier))}</small></p>` +
        `<p>🔗 <b>Synergies on:</b> ${synergies(h).map(y => y.icon + ' ' + y.name).join(', ') || 'none yet (see Skills)'}</p>` +
        (R_FRUITS.some(f => h.boon[f.id] === 1) ? `<p>Fruit for your next battle: ${R_FRUITS.filter(f => h.boon[f.id] === 1).map(f => f.icon).join(' ')}</p>` : '') + `<h3>Stat points: ${h.points}</h3>` +
        [['atk', '⚔ Damage', '+3% attack'], ['hp', '❤ Health', '+14 HP'], ['def', '🛡 Guard', '+3 guard'], ['luck', '🍀 Luck', '+2% drops']].map(([k, l, d]) => rpgRow('', `${l} · ${h.skills[k]}`, d + ' each', rpgBtn('skill:' + k, '+1', !h.points))).join('') +
        rpgWorn(false);
    } else if (rpg.tab === 'skills') {
      body += rpgSkills(false);
    } else if (rpg.tab === 'bag') {
      body += rpgRelics(false) + rpgOwned(false, ['weapon', 'armor', 'charm', 'medal', 'food', 'core', 'material']);
    } else if (rpg.tab === 'classes') {
      const where = id => R_REGIONS[regionAt(...(t => [t.x, t.y])(rpgWorld.things.find(t => t.type === 'statue' && t.id === id)))].name;
      body += `<p><small>Statues give a class, free. Switch between the ones you keep at a Class Chest. Smith Anko in town raises tiers.</small></p>` + rpgClassRow(false)(h.cls) + '<h3>Statues</h3>' +
        R_CLASSES.map(c => rpgRow(classPic(c.id, h.classes[c.id] || 1), c.tiers[(h.classes[c.id] || 1) - 1], `${where(c.id)} · ✨ ${R_SIGS[c.id].name}`, h.cls === c.id ? '<b>✓</b>' : '')).join('');
    } else if (rpg.tab === 'quests') {
      body += Object.keys(h.quests).map(n => { const q = quest(+n), who = R_NPCS.find(x => x.quest === +n), done = h.quests[n].done; return rpgRow(done ? '✅' : '📜', `${who.name} · ${R_REGIONS.find(r => r.id === who.region).name}`, done ? 'Done' : `${q.text} (${questCount(h, q)}/${q.need})`); }).join('') || '<p>No quests yet. Look for people with a ! over them.</p>';
    } else if (rpg.tab === 'map') {
      body += `<canvas id="rmini" width="${WORLD_W * 4}" height="${WORLD_H * 4}"></canvas><p><small>Secrets ${Object.keys(h.secrets).length}/${rpgWorld.rooms.length} · Chests ${Object.keys(h.chests).length}/${rpgWorld.things.filter(t => t.type === 'chest').length} · Bosses ${Object.keys(h.bosses).length}/${R_BOSSES.length}</small></p>`;
    } else {
      body += Object.keys(RPG_KEYS).map(k => `<div class="bind"><span>${RPG_KEYS[k][0]}</span>${rpgBtn('key:' + k, rpg.capture === k ? 'Press a key…' : keyName(rpgKey(k)))}</div>`).join('') + `<p><small>Arrow keys also walk. Esc opens and closes this menu. Battle keys are set in Settings on the home screen.</small></p><p>${rpgBtn('resetkeys', 'Reset keys')}</p>`;
    }
  }
  box_.hidden = false;
  box_.innerHTML = `<div class="rcard"><h2>${head}</h2><div class="scroll">${body}</div><p>${foot}</p></div>`;
  box_.querySelector('.scroll').scrollTop = top;
  if ($('rmini')) rpgMini();
}
// gear and skills are shown anywhere, but only a Station lets you change them
const atStation = '<p><small>🛠 Change these at a Station. Every land has one by its crossroads.</small></p>';
function rpgWorn(can) {
  const h = rpg.h;
  return (can ? '' : atStation) + '<h3>Equipped</h3>' + ['weapon', 'armor', 'charm', 'medal', 'food', 'relic'].map(k => {
    const it = k === 'relic' ? R_RELICS.find(x => x.id === h.equip.relic) : R_ITEMS[h.equip[k]];
    return rpgRow(it?.icon || '➖', it ? it.name : 'No ' + k, it ? [k === 'food' ? '×' + (h.bag[it.id] || 0) : rpgBuffs(it), it.text].filter(Boolean).join(' · ') : 'Nothing worn', it && can ? rpgBtn('off:' + k, 'Remove') : '', it?.rarity || '');
  }).join('');
}
function rpgRelics(can) {
  const h = rpg.h;
  return '<h3>Relics</h3>' + (h.relics.map(i => R_RELICS.find(x => x.id === i)).map(r => rpgRow(r.icon, r.name, [rpgBuffs(r), r.text].filter(Boolean).join(' · '), can ? rpgBtn('relic:' + r.id, h.equip.relic === r.id ? 'Worn ✓' : 'Wear') : h.equip.relic === r.id ? '<b>✓</b>' : '')).join('') || '<p><small>None yet. Look in hidden rooms and help people.</small></p>');
}
function rpgOwned(can, kinds) {
  const h = rpg.h, names = { weapon: 'Weapons', armor: 'Armor', charm: 'Charms', medal: 'Medals', food: 'Food', core: 'Cores', material: 'Materials' };
  return kinds.map(kind => {
    const have = Object.keys(h.bag).filter(i => R_ITEMS[i].kind === kind);
    return have.length ? `<h3>${names[kind]}</h3>` + have.map(i => { const it = R_ITEMS[i], wear = kind in h.equip, on = h.equip[kind] === i; return rpgRow(it.icon, `${it.name} ×${h.bag[i]}`, [rpgBuffs(it), it.text].filter(Boolean).join(' · '), !wear ? '' : can ? rpgBtn('equip:' + i, on ? 'Equipped ✓' : 'Equip') : on ? '<b>✓</b>' : '', it.rarity); }).join('') : '';
  }).join('');
}
function rpgSkills(can) {
  const h = rpg.h;
  const count = s => s.last ? ` <i>×${h.stock[s.id] || 0}/${STACK_MAX}</i>` : '';
  const btn = (s, label) => can ? rpgBtn('wear:' + s.id, label) : '';
  const slot = (list, id, i, key) => { const s = list.find(x => x.id === id); return s ? rpgRow(s.icon, (key ? i + 1 + ' · ' : '') + s.name + count(s), s.text, btn(s, 'Take off'), s.rarity) : rpgRow('➖', (key ? i + 1 + ' · ' : '') + 'Empty slot', can ? 'Wear one from below' : 'Nothing worn', ''); };
  const spare = (list, on) => list.filter(s => !on.includes(s.id) && skillOwned(h, s)).sort((a, b) => b.grade - a.grade)
    .map(s => rpgRow(s.icon, s.name + count(s), s.text, btn(s, 'Wear'), s.rarity)).join('') || '<p><small>Nothing spare.</small></p>';
  const needs = y => [y.needs.cls && classInfo(y.needs.cls).tiers[0] + ' class', ...(y.needs.pas || []).map(k => R_PASSIVES.find(p => p.kind === k).name.replace(/ I$/, '')), y.needs.loaded && y.needs.loaded + ' items loaded'].filter(Boolean).join(' + ');
  return (can ? `<p>${rpgBtn('best', 'Wear my best')}</p>` : atStation) +
    `<p><small>In battle, 1 2 3 (or tap) uses one item from that slot’s stack. Every active lasts a number of notes; pressing again adds time.</small></p>` +
    '<h3>Active</h3>' + h.act.map((id, i) => slot(R_ACTIVES, id, i, true)).join('') +
    '<h3>Passive</h3>' + h.pas.map((id, i) => slot(R_PASSIVES, id, i)).join('') +
    '<h3>Your other actives</h3>' + spare(R_ACTIVES, h.act) + '<h3>Your other passives</h3>' + spare(R_PASSIVES, h.pas) +
    '<h3>Synergies</h3>' + R_SYNERGIES.map(y => ({ y, on: synergies(h).includes(y) })).sort((a, b) => b.on - a.on || (b.y.needs.cls === h.cls) - (a.y.needs.cls === h.cls)).map(({ y, on }) => rpgRow(y.icon, y.name + (on ? ' ✓' : ''), `${needs(y)} → ${y.text}`, '', on ? 'epic' : '')).join('');
}
function rpgClassRow(forge) {
  return id => {
    const h = rpg.h, c = classInfo(id), tier = h.classes[id], need = upgradeNeeds(h, id);
    const wants = need ? `Next: 🪙 ${need.gold}, ${R_ITEMS[need.core].name}, ${need.mats}× ${R_ITEMS[need.mat].name} (have ${h.bag[need.mat] || 0})` : 'Highest tier';
    return rpgRow(classPic(c.id, tier), `${c.tiers[tier - 1]} · tier ${tier}`, `${c.text(classValues(c, tier))}<br>${wants}`, forge && need ? rpgBtn('up:' + id, 'Raise', !need.ready) : '', h.cls === id ? 'rare' : '');
  };
}
function rpgMini() {
  const h = rpg.h, c = $('rmini').getContext('2d'), P = 4;
  R_REGIONS.forEach((reg, i) => {
    const ox = reg.pos[0] * RW, oy = (2 - reg.pos[1]) * RH, seen = h.seen[reg.id];
    c.fillStyle = seen ? reg.pal[0] : '#2a2150'; c.fillRect(ox * P, oy * P, RW * P, RH * P);
    if (seen) for (let y = oy; y < oy + RH; y++) for (let x = ox; x < ox + RW; x++) {
      const t = rpgWorld.tiles[y * WORLD_W + x], room = rpgRoomAt(x, y);
      const col = t === T.block || ((t === T.hidden || t === T.door) && !h.secrets[room?.id]) ? reg.pal[2] : t === T.water ? '#3f8fd0' : t === T.path ? '#d9bc8a' : t === T.hidden || t === T.door ? '#b98ae0' : '';
      if (col) { c.fillStyle = col; c.fillRect(x * P, y * P, P, P); }
    }
    c.strokeStyle = '#1d1438'; c.lineWidth = 3; c.strokeRect(ox * P, oy * P, RW * P, RH * P);
    c.font = '700 13px Fredoka, sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.fillStyle = '#fff';
    for (const [s, dy] of [[seen ? reg.name : '???', 22], ['Lv ' + reg.level, 40]]) { c.strokeText(s, (ox + RW / 2) * P, oy * P + dy); c.fillText(s, (ox + RW / 2) * P, oy * P + dy); }
  });
  for (const t of rpgWorld.things) {
    if (!h.seen[R_REGIONS[regionAt(t.x, t.y)].id] || (t.room && !h.secrets[t.room])) continue;
    const col = t.type === 'boss' ? '#ff4d5f' : t.type === 'npc' ? '#fff' : t.type === 'statue' ? '#c9c6d8' : t.type === 'boat' ? '#63e0ff' : t.type === 'tree' ? '#3ddc5a' : t.type === 'station' || t.type === 'vault' ? '#7dffc4' : t.type === 'chest' && !h.chests[t.id] ? '#ffd24a' : '';
    if (col) { c.fillStyle = col; c.fillRect(t.x * P - 1, t.y * P - 1, P + 2, P + 2); }
  }
  c.fillStyle = '#63c5ff'; c.strokeStyle = '#1d1438'; c.lineWidth = 3; c.beginPath(); c.arc(h.x * P, h.y * P, 7, 0, 7); c.fill(); c.stroke();
}
function rpgClick(cmd) {
  const h = rpg.h, [a, b] = cmd.split(':');
  if (a === 'close') return rpgClose();
  if (a === 'leave') return leaveRpg();
  if (a === 'tab') { rpg.tab = b; rpg.capture = null; }
  if (a === 'stab') rpg.shopTab = b;
  if (a === 'gtab') rpg.gtab = b;
  // gear only changes at a Station, stored classes only at a Class Chest
  if (['wear', 'best', 'equip', 'off', 'relic'].includes(a) && rpg.open !== 'station') return;
  if (['use', 'drop', 'slot'].includes(a) && rpg.open !== 'vault') return;
  if (a === 'use') useClass(h, b);
  if (a === 'drop' && rpg.sure === b) dropClass(h, b);
  rpg.sure = a === 'drop' && rpg.sure !== b ? b : '';
  if (a === 'slot' && buySlot(h)) toast(`🗄 A new slot: ${h.slots} in all.`);
  if (a === 'swap' && learnClass(h, rpg.who, true)) toast(`${classInfo(rpg.who).icon} You are now a ${classInfo(rpg.who).tiers[h.classes[rpg.who] - 1]}!`);
  if (['use', 'learn', 'swap'].includes(a)) h.hp = Math.min(h.hp, heroStats(h).hp);
  if (a === 'sail') return rpgSail(b);
  if (a === 'wear') wearSkill(h, b);
  if (a === 'best') wearBest(h);
  if (a === 'buyact') buyActive(h, b);
  if (a === 'buy') buy(h, b);
  if (a === 'sell') sell(h, b);
  if (a === 'equip') equip(h, b);
  if (a === 'off') { h.equip[b] = ''; h.hp = Math.min(h.hp, heroStats(h).hp); }
  if (a === 'relic') { h.equip.relic = h.equip.relic === b ? '' : b; h.hp = Math.min(h.hp, heroStats(h).hp); }
  if (a === 'skill' && h.points) { h.points--; h.skills[b]++; }
  if (a === 'up' && upgradeClass(h, b)) toast(`⭐ Now a ${classInfo(b).tiers[h.classes[b] - 1]}!`);
  if (a === 'learn' && learnClass(h, rpg.who)) toast(`${classInfo(rpg.who).icon} You are now a ${classInfo(rpg.who).tiers[h.classes[rpg.who] - 1]}!`);
  if (a === 'accept') acceptQuest(h, R_NPCS.find(x => x.id === rpg.who).quest);
  if (a === 'turnin') { const got = finishQuest(h, R_NPCS.find(x => x.id === rpg.who).quest); if (got) toast(`📜 Quest done! 🪙 ${got.gold} · ${got.xp} XP${got.ups ? ' · level up!' : ''}`); }
  if (a === 'key') rpg.capture = b;
  if (a === 'resetkeys') h.keys = {};
  rpgSave(); rpgPaint();
}

// ---- controls ----
$('openrpg').onclick = openRpg;
$('rbox').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b && rpg) rpgClick(b.dataset.r); });
$('rmenu').onclick = () => { if (rpg) rpg.open === 'menu' ? rpgClose() : rpgMenu(); };
$('ract').onclick = rpgUse;
$('rdash').onpointerdown = e => { e.preventDefault(); rpgDash(); };
// the world takes the keys before the rest of the game sees them
addEventListener('keydown', e => {
  if (!rpg || run) return;
  e.stopImmediatePropagation();
  if (rpg.fighting) return;
  if (rpg.capture) {
    e.preventDefault();
    if (e.code !== 'Escape') { const was = rpgKey(rpg.capture); for (const k in RPG_KEYS) if (rpgKey(k) === e.code) rpg.h.keys[k] = was; rpg.h.keys[rpg.capture] = e.code; }
    rpg.capture = null; rpgSave(); rpgPaint(); return;
  }
  if (e.code === 'Escape' || e.code === 'Tab') { e.preventDefault(); if (!e.repeat) rpg.open ? rpgClose() : rpgMenu(); return; }
  if (rpg.open) { if (rpg.open === 'result' && (e.code === 'Enter' || e.code === rpgKey('act')) && !e.repeat) { e.preventDefault(); rpgClose(); } return; }
  e.preventDefault();
  rpg.keys.add(e.code);
  if (e.repeat) return;
  if (e.code === rpgKey('dash')) rpgDash();
  if (e.code === rpgKey('act') || e.code === 'Enter') rpgUse();
  if (e.code === 'KeyM') rpgMenu('map');
}, true);
addEventListener('keyup', e => { if (rpg) rpg.keys.delete(e.code); }, true);
addEventListener('blur', () => { if (rpg) { rpg.keys.clear(); rpg.stick = null; rpgSave(); } });
// drag anywhere on the map to walk
rpgMap().addEventListener('pointerdown', e => { e.preventDefault(); if (rpg && !rpg.open && !rpg.stick) rpg.stick = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY }; });
addEventListener('pointermove', e => { if (rpg?.stick?.id === e.pointerId) { rpg.stick.x = e.clientX; rpg.stick.y = e.clientY; } });
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, e => { if (rpg?.stick?.id === e.pointerId) rpg.stick = null; });
rpgMap().addEventListener('contextmenu', e => e.preventDefault());
