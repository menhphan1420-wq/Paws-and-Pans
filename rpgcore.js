// RPG mode: rules. The map, the numbers, rewards, quests and shops. No drawing.
const RPG = typeof require === 'function' && typeof R_REGIONS === 'undefined' ? require('./rpgdata.js') : { R_REGIONS, R_MOBS, R_BOSSES, R_CLASSES, R_EVOLVE, R_RELICS, R_ITEMS, R_NPCS };
const RW = 34, RH = 26, WORLD_W = RW * 4, WORLD_H = RH * 3;
const T = { floor: 0, block: 1, water: 2, door: 3, hidden: 4, path: 5, gate: 6 };

function seeded(seed) { let x = seed % 2147483647 || 1; return () => (x = (x * 48271) % 2147483647) / 2147483647; }
const regionIndex = id => RPG.R_REGIONS.findIndex(r => r.id === id);
const regionOrigin = i => [RPG.R_REGIONS[i].pos[0] * RW, (2 - RPG.R_REGIONS[i].pos[1]) * RH];
const regionAt = (x, y) => RPG.R_REGIONS.findIndex(r => r.pos[0] === Math.floor(x / RW) && 2 - r.pos[1] === Math.floor(y / RH));

// Builds the whole world. The same seed always gives the same map.
function makeWorld(seed = 7) {
  const rng = seeded(seed), tiles = new Uint8Array(WORLD_W * WORLD_H), keep = new Uint8Array(WORLD_W * WORLD_H);
  const at = (x, y) => y * WORLD_W + x, set = (x, y, t) => { tiles[at(x, y)] = t; };
  const things = [], rooms = [], gates = [];
  const int = (a, b) => a + Math.floor(rng() * (b - a + 1));
  RPG.R_REGIONS.forEach((reg, i) => {
    const [ox, oy] = regionOrigin(i);
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) if (x < 2 || y < 2 || x >= RW - 2 || y >= RH - 2) set(ox + x, oy + y, T.block);
    // clumps of trees, rocks or whatever grows here
    const clumps = reg.id === 'town' ? 6 : 26;
    for (let n = 0; n < clumps; n++) {
      const cx = int(4, RW - 5), cy = int(4, RH - 5), rx = int(1, 2), ry = int(1, 2);
      const t = reg.water && rng() < 0.3 ? T.water : T.block;
      for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if (rng() < 0.85 && Math.hypot(cx + x - RW / 2, cy + y - RH / 2) > 5) set(ox + cx + x, oy + cy + y, t);
    }
  });
  // the road from each land to the next, shut until you are strong enough
  for (let i = 0; i + 1 < RPG.R_REGIONS.length; i++) {
    const [ax, ay] = regionOrigin(i), [bx, by] = regionOrigin(i + 1), level = RPG.R_REGIONS[i + 1].level;
    const list = [];
    if (ay === by) {
      const edge = Math.max(ax, bx), y = ay + RH / 2;
      for (let dx = -4; dx < 4; dx++) for (let dy = -1; dy <= 1; dy++) { const t = dx === -1 || dx === 0 ? T.gate : T.path; set(edge + dx, y + dy, t); keep[at(edge + dx, y + dy)] = 1; if (t === T.gate) list.push([edge + dx, y + dy]); }
    } else {
      const edge = Math.max(ay, by), x = ax + RW / 2;
      for (let dy = -4; dy < 4; dy++) for (let dx = -1; dx <= 1; dx++) { const t = dy === -1 || dy === 0 ? T.gate : T.path; set(x + dx, edge + dy, t); keep[at(x + dx, edge + dy)] = 1; if (t === T.gate) list.push([x + dx, edge + dy]); }
    }
    gates.push({ level, tiles: list, to: i + 1, x: list[4][0], y: list[4][1] });
  }
  // hidden rooms: solid from outside, with a way through one wall that looks like any other
  RPG.R_REGIONS.forEach((reg, i) => {
    const [ox, oy] = regionOrigin(i), corners = [0, 1, 2, 3].sort(() => rng() - 0.5);
    const hiddenBoss = RPG.R_BOSSES.find(b => b.secret && b.region === reg.id);
    for (let n = 0; n < (reg.id === 'town' ? 1 : 2); n++) {
      const c = corners[n], x = ox + (c % 2 ? RW - 12 : 3), y = oy + (c > 1 ? RH - 10 : 3), id = reg.id + '_s' + n;
      for (let dy = 0; dy < 7; dy++) for (let dx = 0; dx < 9; dx++) { const inside = dx >= 2 && dx <= 6 && dy >= 2 && dy <= 4; set(x + dx, y + dy, inside ? T.hidden : T.block); keep[at(x + dx, y + dy)] = 1; }
      const top = c > 1, doorX = x + int(3, 5);
      for (const dy of top ? [0, 1] : [5, 6]) set(doorX, y + dy, T.door);
      const out = [doorX, top ? y - 1 : y + 7];
      set(...out, T.floor);
      rooms.push({ id, region: i, x, y, w: 9, h: 7, door: [doorX, top ? y : y + 6], out });
      if (n === 1 && hiddenBoss) things.push({ type: 'boss', id: hiddenBoss.id, x: x + 4, y: y + 3, room: id });
      else things.push({ type: 'chest', id: id + 'c', x: x + 4, y: y + 3, room: id, region: i, hidden: true });
    }
  });
  // people, statues, chests, lairs and monsters, each with a clear way to it
  const inRoom = (x, y) => rooms.some(r => x >= r.x - 1 && x <= r.x + r.w && y >= r.y - 1 && y <= r.y + r.h);
  const spot = (i, far = 2) => {
    const [ox, oy] = regionOrigin(i);
    for (let tries = 0; tries < 500; tries++) {
      const x = ox + int(3, RW - 4), y = oy + int(3, RH - 4);
      if (!inRoom(x, y) && !keep[at(x, y)] && !things.some(t => Math.abs(t.x - x) + Math.abs(t.y - y) < far) && Math.abs(x - ox - RW / 2) + Math.abs(y - oy - RH / 2) > 3) { set(x, y, T.floor); return { x, y }; }
    }
    return { x: ox + RW / 2 + int(-3, 3), y: oy + RH / 2 + int(-3, 3) };
  };
  const [tx, ty] = [regionOrigin(0)[0] + RW / 2, regionOrigin(0)[1] + RH / 2];
  const townAt = { elder: [-2, -3], shop: [-7, -3], forge: [6, -3], potion: [-7, 4], healer: [6, 4], black: [0, 7] };
  for (const npc of RPG.R_NPCS) {
    const i = regionIndex(npc.region), p = npc.region === 'town' ? { x: tx + townAt[npc.id][0], y: ty + townAt[npc.id][1] } : spot(i, 6);
    if (npc.region === 'town') for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) set(p.x + dx, p.y + dy, T.floor);
    things.push({ type: 'npc', id: npc.id, ...p });
  }
  for (const c of RPG.R_CLASSES) {
    if (!c.learn.gold) continue;
    let i = 0; RPG.R_REGIONS.forEach((r, n) => { if (r.level <= c.learn.level) i = n; });
    things.push({ type: 'statue', id: c.id, ...spot(i, 4) });
  }
  for (const b of RPG.R_BOSSES) if (!b.secret) things.push({ type: 'boss', id: b.id, ...spot(regionIndex(b.region), 7) });
  RPG.R_REGIONS.forEach((reg, i) => {
    for (let n = 0; n < 3; n++) things.push({ type: 'chest', id: reg.id + '_c' + n, region: i, ...spot(i, 4) });
    const mobs = RPG.R_MOBS.filter(m => m.region === reg.id);
    if (mobs.length) for (let n = 0; n < 9; n++) things.push({ type: 'mob', id: mobs[n % mobs.length].id, key: reg.id + '_m' + n, ...spot(i, 4) });
  });
  // carve the ways: cheapest route from each land's middle, never through a hidden room
  RPG.R_REGIONS.forEach((reg, i) => {
    const [ox, oy] = regionOrigin(i), start = at(ox + RW / 2, oy + RH / 2);
    const cost = new Map([[start, 0]]), from = new Map(), open = [[0, start]];
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(ox + RW / 2 + x, oy + RH / 2 + y, T.path);
    while (open.length) {
      let best = 0; for (let n = 1; n < open.length; n++) if (open[n][0] < open[best][0]) best = n;
      const [d, p] = open.splice(best, 1)[0]; if (d > cost.get(p)) continue;
      const px = p % WORLD_W, py = Math.floor(p / WORLD_W);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = px + dx, y = py + dy, q = at(x, y);
        if (x < ox + 2 || x >= ox + RW - 2 || y < oy + 2 || y >= oy + RH - 2 || keep[q]) continue;
        const nd = d + (tiles[q] === T.block || tiles[q] === T.water ? 6 : tiles[q] === T.path ? 0.6 : 1);
        if (nd < (cost.get(q) ?? 1e9)) { cost.set(q, nd); from.set(q, p); open.push([nd, q]); }
      }
    }
    const walk = (x, y, road) => {
      for (let p = at(x, y); p !== undefined && p !== start; p = from.get(p)) if (tiles[p] !== T.door && tiles[p] !== T.hidden && (road || tiles[p] === T.block || tiles[p] === T.water)) tiles[p] = road ? T.path : T.floor;
    };
    for (const t of things) if (regionAt(t.x, t.y) === i && !t.room) walk(t.x, t.y, t.type === 'boss');
    for (const r of rooms) if (r.region === i) walk(r.out[0], r.out[1], false);
    // the roads to the gates
    const mid = [[ox + 4, oy + RH / 2], [ox + RW - 5, oy + RH / 2], [ox + RW / 2, oy + 4], [ox + RW / 2, oy + RH - 5]];
    for (const g of gates) if (g.to === i || g.to === i + 1) {
      const near = mid.reduce((a, b) => Math.hypot(a[0] - g.x, a[1] - g.y) < Math.hypot(b[0] - g.x, b[1] - g.y) ? a : b);
      for (let p = at(...near); p !== undefined && p !== start; p = from.get(p)) tiles[p] = T.path;
    }
  });
  return { tiles, things, rooms, gates, w: WORLD_W, h: WORLD_H, start: { x: tx + 0.5, y: ty + 0.5 } };
}

// ---- the hero ----
function newHero() {
  return { x: 0, y: 0, lvl: 1, xp: 0, gold: 60, hp: 999, points: 0, skills: { hp: 0, atk: 0, def: 0, luck: 0 }, bag: { juice: 2, weapon0: 1, armor0: 1 },
    equip: { weapon: 'weapon0', armor: 'armor0', charm: '', medal: '', food: 'juice', relic: '' }, classes: { cleaver: 1 }, cls: 'cleaver', relics: [], chests: {}, secrets: {}, bosses: {}, kills: {}, quests: {}, seen: { town: 1 }, clock: 0, keys: {}, tip: false };
}
// fills anything an older or damaged save lacks
function readyHeroRpg(h) {
  const base = newHero(), out = { ...base, ...(h || {}) };
  for (const k of ['skills', 'equip']) out[k] = { ...base[k], ...(out[k] || {}) };
  for (const k in out.equip) if (out.equip[k] && !(k === 'relic' ? RPG.R_RELICS.some(r => r.id === out.equip[k]) : RPG.R_ITEMS[out.equip[k]])) out.equip[k] = '';
  return out;
}
const xpNeed = lvl => Math.round(30 + 20 * Math.pow(lvl, 1.6));
function gainXp(h, amount) {
  h.xp += amount; let ups = 0;
  while (h.xp >= xpNeed(h.lvl) && h.lvl < 99) { h.xp -= xpNeed(h.lvl); h.lvl++; h.points += 2; ups++; }
  if (ups) h.hp = heroStats(h).hp;
  return ups;
}
function heroStats(h) {
  const buffs = [h.equip.weapon, h.equip.armor, h.equip.charm].map(id => RPG.R_ITEMS[id]?.buff).filter(Boolean);
  const r = RPG.R_RELICS.find(x => x.id === h.equip.relic); if (r) buffs.push(r.buff);
  const sum = k => buffs.reduce((a, b) => a + (b[k] || 0), 0);
  return {
    atk: Math.round((10 + 3 * (h.lvl - 1)) * (1 + sum('atk') + h.skills.atk * 0.03)),
    hp: Math.round(100 + 12 * (h.lvl - 1) + sum('hp') + h.skills.hp * 14),
    def: Math.max(0, Math.round(sum('def') + h.skills.def * 3)),
    luck: sum('luck') + h.skills.luck * 0.02, gold: sum('gold'), heal: 1 + sum('heal'), regen: 1 + sum('regen'), speed: 1 + sum('speed'), dash: 1 - sum('dash'), xp: 1 + sum('xp'),
  };
}

// ---- monsters and battles ----
const foeInfo = id => RPG.R_BOSSES.find(b => b.id === id) || RPG.R_MOBS.find(m => m.id === id);
const isBossId = id => RPG.R_BOSSES.some(b => b.id === id);
function foeStats(id) {
  const f = foeInfo(id), i = regionIndex(f.region), boss = isBossId(id), level = RPG.R_REGIONS[i].level + (boss ? (f.secret ? 5 : 2) : 0);
  // health is counted in "hits": one Perfect from a hero of the monster's level with no gear
  const hits = Math.round((boss ? (f.secret ? 85 : 90) : 22 + i) * (f.tough || 1));
  return { ...f, boss, level, hits, hp: hits * (10 + 3 * (level - 1)), dmg: Math.round((6 + 1.9 * level) * (boss ? 1.2 : 1)) };
}
// the numbers one battle uses
function battleStats(h, id) {
  const s = heroStats(h), f = foeStats(id), ref = 10 + 3 * (f.level - 1);
  return {
    damage: Math.max(-0.7, Math.min(3, s.atk / ref - 1)),
    guard: Math.min(0.6, s.def / (s.def + 50 + 5 * f.level)),
    heal: s.heal * s.hp / 100, find: 0,
    // never less than a share of your health, so no amount of health makes you unkillable
    hurt: Math.max(f.dmg, s.hp * 0.015), max: s.hp, hits: f.hits, foe: f,
  };
}
const tierOf = i => (i < 4 ? 2 : i < 7 ? 3 : i < 9 ? 4 : 5);
const gearStep = level => [1, 6, 12, 18, 25, 33, 43].reduce((a, need, n) => (level >= need ? n : a), 0);
const give = (h, id, n = 1) => { h.bag[id] = (h.bag[id] || 0) + n; };
function take(h, id, n = 1) {
  if ((h.bag[id] || 0) < n) return false;
  h.bag[id] -= n;
  if (!h.bag[id]) { delete h.bag[id]; for (const k in h.equip) if (h.equip[k] === id) h.equip[k] = ''; }
  return true;
}
// rewards for winning. event: '', 'blood', 'blue', 'harvest'
function winBattle(h, id, event = '', rng = Math.random) {
  const f = foeStats(id), s = heroStats(h), i = regionIndex(f.region), drops = [];
  const first = f.boss && !h.bosses[id];
  if (f.boss) h.bosses[id] = (h.bosses[id] || 0) + 1; else h.kills[id] = (h.kills[id] || 0) + 1;
  const xp = Math.round((8 + 4 * f.level) * (f.boss ? 7 : 1) * s.xp);
  const gold = Math.round((5 + 2 * f.level) * (f.boss ? 9 : 1) * (1 + s.gold) * (f.rich || 1) * (event === 'harvest' ? 1.5 : 1));
  const chance = p => rng() < p * (1 + s.luck);
  const drop = (item, n = 1) => { give(h, item, n); drops.push([item, n]); };
  if (f.boss) {
    if (first || chance(0.2)) drop(f.keep);
    if (first || chance(0.35)) drop('core' + tierOf(i));
    drop(gearStep(f.level) >= 0 && rng() < 0.5 ? 'bigjuice' : 'juice', 2);
  } else {
    if (chance(0.75)) drop(f.mat, rng() < 0.25 ? 2 : 1);
    if (chance(0.12)) drop(['donut', 'pudding', 'cola'][Math.floor(rng() * 3)]);
    if (chance(0.03)) drop(['weapon', 'armor', 'charm'][Math.floor(rng() * 3)] + gearStep(f.level));
    if (chance(0.012)) drop('core' + tierOf(i));
  }
  if (event === 'blood') { if (rng() < 0.2 && !f.boss) drop(f.mat); if (rng() < 0.3) drop('bloodtear'); }
  h.gold += gold;
  const ups = gainXp(h, xp);
  return { xp, gold, drops, ups, first };
}

// ---- chests and hidden places ----
function openChest(h, chest, rng) {
  if (h.chests[chest.id]) return null;
  h.chests[chest.id] = 1;
  const i = chest.region, level = RPG.R_REGIONS[i].level, roll = rng || seeded([...chest.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 99991 + 1);
  const gold = Math.round((20 + level * 9) * (chest.hidden ? 2.5 : 1)), drops = [];
  h.gold += gold;
  const drop = (id, n = 1) => { give(h, id, n); drops.push([id, n]); };
  let relic = null;
  if (chest.hidden) {
    // half the hidden chests hold a relic, the rest a treasure found nowhere else
    const free = RPG.R_RELICS.filter((r, n) => n % 2 === 1 && !h.relics.includes(r.id));
    if (i % 2 === 0 && free.length) { relic = free[0]; h.relics.push(relic.id); }
    else {
      const treasures = Object.values(RPG.R_ITEMS).filter(x => x.chest && x.level <= level + 7 && !h.bag[x.id]);
      drop(treasures.length ? treasures[treasures.length - 1].id : 'apple');
    }
    drop('core' + tierOf(i));
  } else {
    const pick = roll();
    if (pick < 0.4) drop(['weapon', 'armor', 'charm'][Math.floor(roll() * 3)] + gearStep(level + 2));
    else if (pick < 0.75) drop(level < 10 ? 'juice' : level < 25 ? 'bigjuice' : 'apple', 2);
    else if (pick < 0.9) drop(['tonic', 'tea', 'rootpie'][Math.floor(roll() * 3)], 2);
    else drop('core' + tierOf(i));
  }
  return { gold, drops, relic };
}

// ---- quests: one from each person in the wild ----
function quest(n) {
  const npc = RPG.R_NPCS.find(x => x.quest === n), i = regionIndex(npc.region), mobs = RPG.R_MOBS.filter(m => m.region === npc.region);
  const boss = RPG.R_BOSSES.find(b => b.region === npc.region && !b.secret), level = RPG.R_REGIONS[i].level;
  const kinds = ['kill', 'collect', 'kill', 'boss', 'collect', 'secrets', 'kill', 'chests'];
  const type = kinds[n % kinds.length], pick = mobs[n % mobs.length];
  const need = { kill: 5 + Math.floor(i / 2), collect: 4 + Math.floor(i / 3), boss: 1, secrets: 2, chests: 4 }[type];
  const target = type === 'kill' ? pick.id : type === 'collect' ? pick.mat : type === 'boss' ? boss.id : '';
  const text = { kill: `Defeat ${need} ${pick.name}.`, collect: `Bring me ${need} ${pick.loot}.`, boss: `Defeat ${boss.name}.`, secrets: `Find ${need} hidden rooms.`, chests: `Open ${need} chests.` }[type];
  // every other quest pays with a relic while there are any
  const relic = n % 2 === 1 ? RPG.R_RELICS[[0, 2, 4, 6, 8, 10][(n - 1) / 2]] : null;
  return { n, type, need, target, text, xp: 40 + level * 30, gold: 60 + level * 25, relic: relic || null, item: relic ? '' : n % 4 === 0 ? 'core' + tierOf(i) : 'bigjuice' };
}
const count = o => Object.keys(o).length;
function questCount(h, q) {
  const state = h.quests[q.n];
  if (!state) return 0;
  const now = { kill: () => (h.kills[q.target] || 0) - state.base, collect: () => h.bag[q.target] || 0, boss: () => (h.bosses[q.target] ? 1 : 0), secrets: () => count(h.secrets) - state.base, chests: () => count(h.chests) - state.base }[q.type]();
  return Math.max(0, Math.min(q.need, now));
}
function acceptQuest(h, n) {
  if (h.quests[n]) return;
  const q = quest(n);
  h.quests[n] = { done: false, base: q.type === 'kill' ? h.kills[q.target] || 0 : q.type === 'secrets' ? count(h.secrets) : q.type === 'chests' ? count(h.chests) : 0 };
}
function finishQuest(h, n) {
  const q = quest(n), state = h.quests[n];
  if (!state || state.done || questCount(h, q) < q.need) return null;
  if (q.type === 'collect') take(h, q.target, q.need);
  state.done = true; h.gold += q.gold;
  if (q.relic && !h.relics.includes(q.relic.id)) h.relics.push(q.relic.id);
  if (q.item) give(h, q.item, q.item === 'bigjuice' ? 3 : 1);
  return { ...q, ups: gainXp(h, q.xp) };
}

// ---- shops, classes and the bag ----
function shopStock(kind, level) {
  const all = Object.values(RPG.R_ITEMS);
  if (kind === 'shop') return all.filter(x => ['weapon', 'armor', 'charm', 'medal'].includes(x.kind) && x.price && !x.sold && x.level <= level + 6);
  if (kind === 'potion') return all.filter(x => x.kind === 'food' && x.price && !x.sold);
  if (kind === 'forge') return all.filter(x => x.kind === 'core' && x.level <= level);
  if (kind === 'black') return all.filter(x => x.sold === 'black');
  return [];
}
const sellPrice = it => it.sell || Math.floor((it.price || 0) * 0.35);
function buy(h, id) { const it = RPG.R_ITEMS[id]; if (!it.price || h.gold < it.price) return false; h.gold -= it.price; give(h, id); return true; }
function sell(h, id) { const it = RPG.R_ITEMS[id], worn = Object.values(h.equip).includes(id) && h.bag[id] === 1; if (worn || !sellPrice(it) || !take(h, id)) return false; h.gold += sellPrice(it); return true; }
function equip(h, id) {
  const it = RPG.R_ITEMS[id];
  if (!h.bag[id] || !(it.kind in h.equip) || it.level > h.lvl + 3) return false;
  h.equip[it.kind] = h.equip[it.kind] === id ? '' : id;
  h.hp = Math.min(h.hp, heroStats(h).hp);
  return true;
}
const classInfo = id => RPG.R_CLASSES.find(c => c.id === id);
// the mechanic's numbers at a tier, somewhere between the first and the last
function classValues(c, tier) {
  const out = {};
  for (const k in c.lo) { const v = c.lo[k] + (c.hi[k] - c.lo[k]) * (tier - 1) / 4; out[k] = Number.isInteger(c.lo[k]) && Number.isInteger(c.hi[k]) ? Math.round(v) : Math.round(v * 100) / 100; }
  return out;
}
function learnClass(h, id) {
  const c = classInfo(id);
  if (h.classes[id]) return 'have';
  if (h.lvl < c.learn.level) return 'level';
  if (h.gold < c.learn.gold) return 'gold';
  h.gold -= c.learn.gold; h.classes[id] = 1; return '';
}
// what the next tier asks for; null at the top
function upgradeNeeds(h, id) {
  const tier = h.classes[id], step = tier && RPG.R_EVOLVE[tier - 1];
  if (!step) return null;
  // materials come from the monsters of the land that suits the tier
  const mats = RPG.R_MOBS[(RPG.R_CLASSES.findIndex(c => c.id === id) % 3) + (tier - 1) * 6];
  return { ...step, mat: mats.mat, ready: h.lvl >= step.level && h.gold >= step.gold && !!h.bag[step.core] && (h.bag[mats.mat] || 0) >= step.mats };
}
function upgradeClass(h, id) {
  const need = upgradeNeeds(h, id);
  if (!need || !need.ready) return false;
  h.gold -= need.gold; take(h, need.core); take(h, need.mat, need.mats); h.classes[id]++; return true;
}
if (typeof module !== 'undefined') module.exports = { ...RPG, RW, RH, T, makeWorld, regionAt, regionIndex, newHero, readyHeroRpg, xpNeed, gainXp, heroStats, foeStats, battleStats, winBattle, openChest, quest, questCount, acceptQuest, finishQuest, shopStock, buy, sell, sellPrice, equip, classInfo, classValues, learnClass, upgradeNeeds, upgradeClass, give, take, seeded, tierOf };
