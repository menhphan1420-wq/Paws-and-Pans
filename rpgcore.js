// RPG mode: rules. The map, the numbers, rewards, quests and shops. No drawing.
const RPG = typeof require === 'function' && typeof R_REGIONS === 'undefined' ? require('./rpgdata.js') : { R_REGIONS, R_MOBS, R_BOSSES, R_CLASSES, R_EVOLVE, R_RELICS, R_ITEMS, R_NPCS, R_ACTIVES, R_PASSIVES, R_SIGS, R_SYNERGIES, R_ABILITIES, R_FRUITS, ACTIVE_MAX, PASSIVE_MAX, STACK_MAX, DROP_COUNT };
const RW = 34, RH = 26, WORLD_W = RW * 4, WORLD_H = RH * 3;
const T = { floor: 0, block: 1, water: 2, door: 3, hidden: 4, path: 5 };
const BOAT_FROM = 3; // lands this far along the way, and beyond, have a boat back

function seeded(seed) { let x = seed % 2147483647 || 1; return () => (x = (x * 48271) % 2147483647) / 2147483647; }
const regionIndex = id => RPG.R_REGIONS.findIndex(r => r.id === id);
const regionOrigin = i => [RPG.R_REGIONS[i].pos[0] * RW, (2 - RPG.R_REGIONS[i].pos[1]) * RH];
const regionAt = (x, y) => RPG.R_REGIONS.findIndex(r => r.pos[0] === Math.floor(x / RW) && 2 - r.pos[1] === Math.floor(y / RH));

// Builds the whole world. The same seed always gives the same map.
function makeWorld(seed = 7) {
  const rng = seeded(seed), tiles = new Uint8Array(WORLD_W * WORLD_H), keep = new Uint8Array(WORLD_W * WORLD_H);
  const at = (x, y) => y * WORLD_W + x, set = (x, y, t) => { tiles[at(x, y)] = t; };
  const things = [], rooms = [], roads = [];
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
  // an open road between every two lands that touch, so you can go wherever you like
  RPG.R_REGIONS.forEach((from, i) => RPG.R_REGIONS.forEach((dest, j) => {
    if (j <= i || Math.abs(from.pos[0] - dest.pos[0]) + Math.abs(from.pos[1] - dest.pos[1]) !== 1) return;
    const [ax, ay] = regionOrigin(i), [bx, by] = regionOrigin(j), road = (x, y) => { set(x, y, T.path); keep[at(x, y)] = 1; };
    let x, y;
    if (ay === by) {
      x = Math.max(ax, bx); y = ay + RH / 2;
      for (let dx = -4; dx < 4; dx++) for (let dy = -1; dy <= 1; dy++) road(x + dx, y + dy);
    } else {
      y = Math.max(ay, by); x = ax + RW / 2;
      for (let dy = -4; dy < 4; dy++) for (let dx = -1; dx <= 1; dx++) road(x + dx, y + dy);
    }
    roads.push({ a: i, b: j, x, y });
  }));
  // a boat waits by the crossroads of every distant land
  for (let i = BOAT_FROM; i < RPG.R_REGIONS.length; i++) {
    const [ox, oy] = regionOrigin(i);
    things.push({ type: 'boat', id: RPG.R_REGIONS[i].id, x: ox + RW / 2 + 2, y: oy + RH / 2 - 2 });
  }
  // a safe point in every land: a Station for your gear and a Class Chest, with no monsters close by
  RPG.R_REGIONS.forEach((reg, i) => {
    const [ox, oy] = regionOrigin(i), dx = reg.id === 'town' ? 3 : 2;
    for (const [type, x] of [['station', ox + RW / 2 - dx], ['vault', ox + RW / 2 + dx]]) { set(x, oy + RH / 2 + 2, T.floor); things.push({ type, id: reg.id, x, y: oy + RH / 2 + 2 }); }
  });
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
      if (!inRoom(x, y) && !keep[at(x, y)] && !things.some(t => Math.abs(t.x - x) + Math.abs(t.y - y) < far) && Math.hypot(x - ox - RW / 2, y - oy - RH / 2) > 6) { set(x, y, T.floor); return { x, y }; }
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
  things.push({ type: 'statue', id: 'cleaver', x: tx, y: ty - 6 });
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) set(tx + dx, ty - 6 + dy, T.floor);
  for (const c of RPG.R_CLASSES) {
    if (c.id === 'cleaver') continue;
    let i = 0; RPG.R_REGIONS.forEach((r, n) => { if (r.level <= c.learn.level) i = n; });
    things.push({ type: 'statue', id: c.id, ...spot(i, 4) });
  }
  for (const b of RPG.R_BOSSES) if (!b.secret) things.push({ type: 'boss', id: b.id, ...spot(regionIndex(b.region), 7) });
  RPG.R_REGIONS.forEach((reg, i) => {
    for (let n = 0; n < 3; n++) things.push({ type: 'chest', id: reg.id + '_c' + n, region: i, ...spot(i, 4) });
    const mobs = RPG.R_MOBS.filter(m => m.region === reg.id);
    if (mobs.length) for (let n = 0; n < 9; n++) things.push({ type: 'mob', id: mobs[n % mobs.length].id, key: reg.id + '_m' + n, ...spot(i, 4) });
  });
  // fruit trees: a few in every land
  RPG.R_REGIONS.forEach((reg, i) => {
    for (let n = 0; n < 3; n++) things.push({ type: 'tree', id: reg.id + '_t' + n, fruit: RPG.R_FRUITS[(i * 3 + n) % RPG.R_FRUITS.length].id, ...spot(i, 3) });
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
    // the ways to the roads out
    const mid = [[ox + 4, oy + RH / 2], [ox + RW - 5, oy + RH / 2], [ox + RW / 2, oy + 4], [ox + RW / 2, oy + RH - 5]];
    for (const g of roads) if (g.a === i || g.b === i) {
      const near = mid.reduce((a, b) => Math.hypot(a[0] - g.x, a[1] - g.y) < Math.hypot(b[0] - g.x, b[1] - g.y) ? a : b);
      for (let p = at(...near); p !== undefined && p !== start; p = from.get(p)) tiles[p] = T.path;
    }
  });
  return { tiles, things, rooms, roads, w: WORLD_W, h: WORLD_H, start: { x: tx + 0.5, y: ty + 0.5 } };
}

// ---- the hero ----
function newHero() {
  return { x: 0, y: 0, lvl: 1, xp: 0, gold: 60, hp: 999, points: 0, skills: { hp: 0, atk: 0, def: 0, luck: 0 }, bag: { juice: 2, weapon0: 1, armor0: 1 },
    equip: { weapon: 'weapon0', armor: 'armor0', charm: '', medal: '', food: 'juice', relic: '' }, classes: { cleaver: 1 }, cls: 'cleaver', relics: [], chests: {}, secrets: {}, bosses: {}, kills: {}, quests: {}, rack: ['cleaver'], slots: RACK_BASE, act: ['strike', 'soup', 'lid'], pas: ['might', 'vigor', 'hide'], found: {}, stock: { strike: 5, soup: 5, lid: 5 }, fruit: {}, boon: {}, seen: { town: 1 }, clock: 0, keys: {}, tip: false };
}
// fills anything an older or damaged save lacks
function readyHeroRpg(h) {
  const base = newHero(), out = { ...base, ...(h || {}) };
  for (const k of ['skills', 'equip']) out[k] = { ...base[k], ...(out[k] || {}) };
  // the stacks of actives: saves from before stacks get the starting ones and what bosses taught
  if (!h?.stock) {
    out.stock = { ...base.stock };
    for (const s of RPG.R_ACTIVES) if (s.from && out.bosses?.[s.from]) out.stock[s.id] = 5;
  }
  out.stock = Object.fromEntries(Object.entries(out.stock).map(([k, n]) => [k, Math.min(RPG.STACK_MAX, Math.max(0, Math.floor(n) || 0))]));
  // three slots of each kind; a slot holds an item you know, or nothing
  for (const [k, list] of [['act', RPG.R_ACTIVES], ['pas', RPG.R_PASSIVES]]) {
    const worn = Array.isArray(out[k]) ? out[k] : base[k];
    out[k] = [0, 1, 2].map(i => { const s = list.find(x => x.id === worn[i]); return s && (s.kind && k === 'act' || skillOwned(out, s)) && worn.indexOf(s.id) === i ? s.id : ''; });
  }
  // the Class Chest: the classes you keep. Tiers stay learned even for ones not in it.
  for (const c of RPG.R_CLASSES) if (out.cls === c.id && !out.classes[c.id]) out.classes = { ...out.classes, [c.id]: 1 };
  if (!classInfo(out.cls)) { out.cls = 'cleaver'; out.classes = { ...out.classes, cleaver: out.classes.cleaver || 1 }; }
  out.slots = Math.min(RPG.R_CLASSES.length, Math.max(RACK_BASE, Math.floor(h?.slots) || 0));
  const kept = [...new Set(Array.isArray(h?.rack) ? h.rack : [out.cls, ...Object.keys(out.classes)])].filter(id => classInfo(id) && out.classes[id] && id !== out.cls);
  const order = Array.isArray(h?.rack) && h.rack.includes(out.cls) ? h.rack.filter(id => id === out.cls || kept.includes(id)) : [out.cls, ...kept];
  out.rack = [out.cls, ...order.filter(id => id !== out.cls)].slice(0, out.slots).sort((a, b) => order.indexOf(a) - order.indexOf(b));
  for (const k of ['found', 'fruit', 'boon']) out[k] = { ...(out[k] || {}) };
  for (const k in out.equip) if (out.equip[k] && !(k === 'relic' ? RPG.R_RELICS.some(r => r.id === out.equip[k]) : RPG.R_ITEMS[out.equip[k]])) out.equip[k] = '';
  return out;
}
const xpNeed = lvl => Math.round(30 + 20 * Math.pow(lvl, 1.6));
function gainXp(h, amount) {
  h.xp += amount; let ups = 0;
  while (h.xp >= xpNeed(h.lvl) && h.lvl < 999) { h.xp -= xpNeed(h.lvl); h.lvl++; h.points += 2; ups++; }
  if (ups) h.hp = heroStats(h).hp;
  return ups;
}
function heroStats(h) {
  const buffs = [h.equip.weapon, h.equip.armor, h.equip.charm].map(id => RPG.R_ITEMS[id]?.buff).filter(Boolean);
  const r = RPG.R_RELICS.find(x => x.id === h.equip.relic); if (r) buffs.push(r.buff);
  for (const id of h.pas || []) { const p = RPG.R_PASSIVES.find(x => x.id === id); if (p) buffs.push(p.buff); }
  const sum = k => buffs.reduce((a, b) => a + (b[k] || 0), 0);
  return {
    atk: Math.round((10 + 3 * (h.lvl - 1)) * (1 + sum('atk') + h.skills.atk * 0.03)),
    hp: Math.round((100 + 12 * (h.lvl - 1) + sum('hp') + h.skills.hp * 14) * (1 + sum('hpx'))),
    def: Math.max(0, Math.round(sum('def') + h.skills.def * 3)),
    luck: sum('luck') + h.skills.luck * 0.02, gold: sum('gold'), heal: 1 + sum('heal'), regen: 1 + sum('regen'), speed: 1 + sum('speed'), dash: Math.max(0.4, 1 - sum('dash')), xp: 1 + sum('xp'),
  };
}

// ---- monsters and battles ----
const foeInfo = id => RPG.R_BOSSES.find(b => b.id === id) || RPG.R_MOBS.find(m => m.id === id);
const isBossId = id => RPG.R_BOSSES.some(b => b.id === id);
// health and bite by land, first to last
const TIER_HP = [1.5, 1.6, 1.8, 2.4, 3, 3.8, 5, 6, 7.5, 9, 11, 14];
const TIER_DMG = [1, 1, 1.05, 1.2, 1.3, 1.45, 1.6, 1.75, 1.95, 2.15, 2.4, 2.7];
// the further the land, the more tricks its monsters know; bosses know one more
function foeAbilities(id) {
  const f = foeInfo(id), i = regionIndex(f.region), boss = isBossId(id);
  const n = Math.max(0, Math.floor(i / 3)) + (boss && i > 0 ? 1 : 0) + (f.secret ? 1 : 0);
  const rng = seeded([...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 11)), all = Object.keys(RPG.R_ABILITIES), out = [];
  for (let k = 0; k < 5; k++) rng();
  while (out.length < Math.min(n, 5)) out.push(all.splice(Math.floor(rng() * all.length), 1)[0]);
  return out;
}
function foeStats(id) {
  const f = foeInfo(id), i = regionIndex(f.region), boss = isBossId(id), level = RPG.R_REGIONS[i].level + (boss ? (f.secret ? 5 : 2) : 0);
  // health is counted in "hits": one Perfect from a hero of the monster's level with no gear
  const hits = Math.round((boss ? (f.secret ? 85 : 90) : 22 + i) * (f.tough || 1) * TIER_HP[i]);
  return { ...f, boss, level, hits, hp: hits * (10 + 3 * (level - 1)), dmg: Math.round((6 + 1.9 * level) * (boss ? 1.2 : 1) * TIER_DMG[i]), abilities: foeAbilities(id) };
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
// how likely a dropped skill is of each grade, by land
function gradeOdds(i, boss, luck = 0) {
  const three = Math.min(0.5, (0.01 + 0.008 * i) * (boss ? 3 : 1) * (1 + luck)), two = Math.min(1 - three, (0.08 + 0.025 * i) * (boss ? 2 : 1) * (1 + luck));
  return [1 - two - three, two, three];
}
// one skill dropped: actives add to their stack, a passive is a new one. Gold if there is nothing to gain.
function dropSkill(h, i, boss, luck, rng) {
  const odds = gradeOdds(i, boss, luck), r = rng(), grade = r < odds[2] ? 3 : r < odds[2] + odds[1] ? 2 : 1;
  const actives = RPG.R_ACTIVES.filter(s => s.grade === grade && (h.stock[s.id] || 0) < RPG.STACK_MAX);
  const passives = RPG.R_PASSIVES.filter(s => s.grade === grade && !skillOwned(h, s));
  const pool = passives.length && (rng() < 0.35 || !actives.length) ? passives : actives;
  if (!pool.length) { const gold = 120 * grade * grade; h.gold += gold; return { gold }; }
  const s = pool[Math.floor(rng() * pool.length)];
  if (isActive(s)) return { skill: s, n: addStock(h, s.id, RPG.DROP_COUNT[grade]) };
  h.found[s.id] = 1; return { skill: s, n: 1 };
}
// rewards for winning. event: '', 'blood', 'blue', 'harvest'. extra: more luck from fruit
function winBattle(h, id, event = '', rng = Math.random, extra = 0) {
  const f = foeStats(id), s = heroStats(h), i = regionIndex(f.region), drops = [], skills = [];
  const first = f.boss && !h.bosses[id], luck = s.luck + extra;
  const taught = first ? [...RPG.R_ACTIVES, ...RPG.R_PASSIVES].filter(x => x.from === id && !skillOwned(h, x)) : [];
  const gain = (skill, n) => { const had = skills.find(g => g.skill === skill); if (had) had.n += n; else skills.push({ skill, n }); };
  if (f.boss) h.bosses[id] = (h.bosses[id] || 0) + 1; else h.kills[id] = (h.kills[id] || 0) + 1;
  for (const x of taught) gain(x, isActive(x) ? addStock(h, x.id, 5) : 1);
  const xp = Math.round((8 + 4 * f.level) * (f.boss ? 7 : 1) * s.xp);
  let gold = Math.round((5 + 2 * f.level) * (f.boss ? 9 : 1) * (1 + s.gold) * (f.rich || 1) * (event === 'harvest' ? 1.5 : 1) * (1 + i * 0.15));
  const chance = p => rng() < p * (1 + luck);
  const drop = (item, n = 1) => { give(h, item, n); const had = drops.find(d => d[0] === item); if (had) had[1] += n; else drops.push([item, n]); };
  const gear = up => ['weapon', 'armor', 'charm'][Math.floor(rng() * 3)] + Math.min(6, gearStep(f.level) + up);
  if (f.boss) {
    if (first || chance(0.3)) drop(f.keep);
    for (let n = 0; n <= Math.floor(i / 4); n++) if (first || chance(0.45)) drop('core' + tierOf(i));
    drop(rng() < 0.5 ? 'bigjuice' : 'juice', 2 + Math.floor(i / 4));
    drop(gear(0));
    if (chance(0.08 + i * 0.02)) drop(gear(1));
  } else {
    if (chance(0.85)) drop(f.mat, 1 + Math.floor(rng() * (2 + i / 3)));
    for (let n = 0; n <= Math.floor(i / 5); n++) if (chance(0.15)) drop(['donut', 'pudding', 'cola'][Math.floor(rng() * 3)]);
    if (chance(0.05 + i * 0.01)) drop(gear(0));
    if (chance(0.005 + i * 0.004)) drop(gear(1));
    if (chance(0.012 + i * 0.006)) drop('core' + tierOf(i));
  }
  // actives and passives: sure from bosses, likely from monsters, more of them further out
  const rolls = f.boss ? 2 + Math.floor(i / 3) : 1 + Math.floor(i / 4);
  for (let n = 0; n < rolls; n++) if (f.boss || chance(0.25 + i * 0.025)) {
    const got = dropSkill(h, i, f.boss, luck, rng);
    if (got.skill) gain(got.skill, got.n); else gold += got.gold, h.gold -= got.gold;
  }
  if (event === 'blood') { if (rng() < 0.2 && !f.boss) drop(f.mat); if (rng() < 0.3) drop('bloodtear'); }
  h.gold += gold;
  const ups = gainXp(h, xp);
  return { xp, gold, drops, skills, ups, first };
}

// ---- fruit trees ----
const FRUIT_GROWS = 90; // seconds of walking about
const fruitRipe = (h, tree) => !(h.fruit[tree.id] > h.clock);
// eats from a ripe tree; returns the fruit and what it gave, or null
function pickFruit(h, tree) {
  if (!fruitRipe(h, tree)) return null;
  h.fruit[tree.id] = h.clock + FRUIT_GROWS;
  const fruit = RPG.R_FRUITS.find(f => f.id === tree.fruit), s = heroStats(h), level = RPG.R_REGIONS[regionIndex(tree.id.split('_')[0])].level;
  let note = fruit.text;
  if (fruit.id === 'apple') h.hp = Math.min(s.hp, h.hp + s.hp * 0.6);
  else if (fruit.id === 'cherry') { const g = 30 + level * 12; h.gold += g; note = `+${g} gold`; }
  else if (fruit.id === 'melon') { const x = 25 + level * 14; const ups = gainXp(h, x); note = `+${x} XP${ups ? ' · level up!' : ''}`; }
  else if (fruit.id === 'banana') h.boon.speed = h.clock + 40;
  else h.boon[fruit.id] = 1;
  return { fruit, note };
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
function shopStock(kind) {
  const all = Object.values(RPG.R_ITEMS);
  if (kind === 'shop') return all.filter(x => ['weapon', 'armor', 'charm', 'medal'].includes(x.kind) && x.price && !x.sold);
  if (kind === 'potion') return all.filter(x => x.kind === 'food' && x.price && !x.sold);
  if (kind === 'forge') return all.filter(x => x.kind === 'core');
  if (kind === 'black') return all.filter(x => x.sold === 'black');
  return [];
}
const sellPrice = it => it.sell || Math.floor((it.price || 0) * 0.35);
function buy(h, id) { const it = RPG.R_ITEMS[id]; if (!it.price || h.gold < it.price) return false; h.gold -= it.price; give(h, id); return true; }
function sell(h, id) { const it = RPG.R_ITEMS[id], worn = Object.values(h.equip).includes(id) && h.bag[id] === 1; if (worn || !sellPrice(it) || !take(h, id)) return false; h.gold += sellPrice(it); return true; }
function equip(h, id) {
  const it = RPG.R_ITEMS[id];
  if (!h.bag[id] || !(it.kind in h.equip)) return false;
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
// The Class Chest holds the classes you keep: one in use, the others waiting.
const RACK_BASE = 3, SLOT_PRICE = 500;
const slotCost = h => Math.round(SLOT_PRICE * 1.1 ** (h.slots - RACK_BASE));
// taking a class at its statue: free. With no room it needs `swap`, and takes the place of the one in use.
function learnClass(h, id, swap = false) {
  if (!classInfo(id)) return false;
  if (!h.rack.includes(id)) {
    if (h.rack.length < h.slots) h.rack.push(id);
    else if (swap) h.rack[Math.max(0, h.rack.indexOf(h.cls))] = id;
    else return false;
  }
  h.classes[id] = h.classes[id] || 1; h.cls = id; return true;
}
function useClass(h, id) { if (!h.rack.includes(id)) return false; h.cls = id; return true; }
function dropClass(h, id) { if (id === h.cls || !h.rack.includes(id)) return false; h.rack.splice(h.rack.indexOf(id), 1); return true; }
function buySlot(h) {
  const cost = slotCost(h);
  if (h.slots >= RPG.R_CLASSES.length || h.gold < cost) return false;
  h.gold -= cost; h.slots++; return true;
}
// what the next tier asks for; null at the top
function upgradeNeeds(h, id) {
  const tier = h.classes[id], step = tier && RPG.R_EVOLVE[tier - 1];
  if (!step) return null;
  // materials come from the monsters of the land that suits the tier
  const mats = RPG.R_MOBS[(RPG.R_CLASSES.findIndex(c => c.id === id) % 3) + (tier - 1) * 6];
  return { ...step, mat: mats.mat, ready: h.gold >= step.gold && !!h.bag[step.core] && (h.bag[mats.mat] || 0) >= step.mats };
}
function upgradeClass(h, id) {
  const need = upgradeNeeds(h, id);
  if (!need || !need.ready) return false;
  h.gold -= need.gold; take(h, need.core); take(h, need.mat, need.mats); h.classes[id]++; return true;
}

// ---- skills ----
const isActive = s => s.last !== undefined;
// an active is owned while you have some in stock; a passive once found, taught, or given at the start
const skillOwned = (h, s) => isActive(s) ? (h.stock?.[s.id] || 0) > 0 : !!(s.starter || (s.from && h.bosses?.[s.from]) || h.found?.[s.id]);
const skillBy = id => RPG.R_ACTIVES.find(x => x.id === id) || RPG.R_PASSIVES.find(x => x.id === id);
const addStock = (h, id, n) => { const had = h.stock[id] || 0; h.stock[id] = Math.min(RPG.STACK_MAX, had + n); return h.stock[id] - had; };
// puts a skill in a slot, or takes it out. With no free slot it replaces the last one.
function wearSkill(h, id) {
  const s = skillBy(id);
  if (!s) return false;
  const slots = isActive(s) ? h.act : h.pas, at = slots.indexOf(id);
  if (at >= 0) slots[at] = '';
  else { if (!skillOwned(h, s)) return false; const free = slots.indexOf(''); slots[free >= 0 ? free : 2] = id; }
  h.hp = Math.min(h.hp, heroStats(h).hp);
  return true;
}
// the three best of each: highest grade first
function wearBest(h) {
  const best = list => { const ids = list.filter(s => skillOwned(h, s)).sort((a, b) => b.grade - a.grade).slice(0, 3).map(s => s.id); return [0, 1, 2].map(i => ids[i] || ''); };
  h.act = best(RPG.R_ACTIVES); h.pas = best(RPG.R_PASSIVES);
  h.hp = Math.min(h.hp, heroStats(h).hp);
}
// the brewer sells grade I of the starting actives and of the ones a beaten boss taught
const ACTIVE_PRICE = 45;
const forSale = h => RPG.R_ACTIVES.filter(s => s.grade === 1 && (s.starter || (s.from && h.bosses[s.from])));
function buyActive(h, id) {
  if (!forSale(h).some(s => s.id === id) || h.gold < ACTIVE_PRICE || (h.stock[id] || 0) >= RPG.STACK_MAX) return false;
  h.gold -= ACTIVE_PRICE; addStock(h, id, 1); return true;
}
const loaded = h => h.act.reduce((n, id) => n + (h.stock?.[id] || 0), 0);

// ---- synergies and tricks ----
const synergyOn = (h, y) => (!y.needs.cls || h.cls === y.needs.cls) && (y.needs.pas || []).every(k => h.pas.some(id => skillBy(id)?.kind === k)) && loaded(h) >= (y.needs.loaded || 0);
const synergies = h => RPG.R_SYNERGIES.filter(y => synergyOn(h, y));
// everything that reacts to notes in a battle: the class trick, the passives' tricks and the synergies
function makePower(h, rng = Math.random) {
  const rules = [RPG.R_SIGS[h.cls]?.rule, ...h.pas.flatMap(id => skillBy(id)?.perk || []), ...synergies(h).flatMap(y => y.rules)].filter(Boolean);
  const boon = h.boon || {};
  if (boon.chili) rules.push({ name: 'Fire Chili', add: 0.6 });
  if (boon.star) rules.push({ name: 'Starfruit', bonus: 1 });
  return { rules: rules.map(r => ({ ...r, count: 0 })), rng, shield: boon.coconut ? 8 : 0, revive: Math.max(boon.peach ? 0.5 : 0, ...rules.map(r => r.revive || 0)), gold: h.gold };
}
// does this rule apply to this hit? c: { perfect, combo, hp: share of health, foe: share of the foe's }
const ruleFits = (r, c) => (!r.perfect || c.perfect) && (!r.combo || c.combo >= r.combo) && (!r.low || c.hp <= r.low) && (!r.high || c.hp >= r.high) && (!r.under || c.foe <= r.under);
// a note was hit. c also has maxHp and running (lasting actives on)
function powerHit(p, c) {
  const out = { add: 0, bonus: 0, heal: 0, extend: 0, bite: 0, execute: false, say: '' };
  for (const r of p.rules) {
    if (r.block || r.back || r.revive || r.dodge || !ruleFits(r, c)) continue;
    if (r.comboEvery && (!c.combo || c.combo % r.comboEvery)) continue;
    if (r.comboEvery) out.say = r.name + '!';
    if (r.every) { if (++r.count % r.every) continue; if (r.bonus >= 3) out.say = r.name + '!'; }
    if (r.chance) { if (p.rng() >= r.chance) continue; if (r.bonus >= 4) out.say = r.name + '!'; }
    out.add += (r.add || 0) + (r.perCombo || 0) * Math.floor(c.combo / 10) + (r.perHp || 0) * Math.floor((c.maxHp || 0) / 100) + (r.perActive || 0) * (c.running || 0) + (r.perGold ? r.perGold * Math.min(20, Math.floor(p.gold / 1000)) : 0);
    out.bonus += r.bonus || 0; out.heal += r.heal || 0; out.extend += r.extend || 0; out.bite += r.bite || 0;
    if (r.shield) p.shield += r.shield;
    if (r.execute) out.execute = true;
  }
  return out;
}
// a note was missed: how much is blocked (0..1) and how many hits strike back
function powerMiss(p) {
  if (p.shield > 0) { p.shield--; return { block: 1, back: 0 }; }
  let through = 1, back = 0, dodge = 0;
  for (const r of p.rules) { if (r.block) through *= 1 - r.block; back += r.back || 0; dodge += r.dodge || 0; }
  if (dodge && p.rng() < Math.min(0.5, dodge)) through = 0;
  return { block: 1 - through, back };
}

// ---- the actives in a battle ----
// the three slots. Using one takes it out of the hero's stock.
const battleSkills = h => h.act.map(id => { const s = RPG.R_ACTIVES.find(x => x.id === id); return s ? { ...s, left: 0, count: 0, stock: h.stock } : null; });
// sets one off: its time is added to what is left; returns what it costs at once, or null if there is none
function useSkill(slots, i) {
  const s = slots[i];
  if (!s || !(s.stock[s.id] > 0)) return null;
  s.stock[s.id]--; s.left += s.last;
  return { name: s.name, cost: s.fx.cost || 0 };
}
// one note judged: what the running actives do, and every one moves on
function skillNote(slots, miss) {
  const out = { add: 0, heal: 0, regen: 0, burn: 0, block: 0, back: 0, dodge: 0, frail: 0, rage: 0, echo: 0, coin: 0, aim: false, running: 0 };
  for (const s of slots) {
    if (!s || !s.left) continue;
    const f = s.fx;
    s.left--; out.running++; out.regen += f.regen || 0; out.burn += f.burn || 0;
    if (miss) { out.block = Math.max(out.block, f.block || 0); out.dodge = Math.max(out.dodge, f.dodge || 0); out.frail += f.frail || 0; out.back += f.back || 0; }
    else {
      out.add += f.add || 0; out.heal += f.drain || 0; out.echo += f.echo || 0; out.rage += f.rage || 0; out.coin += f.coin || 0; if (f.aim) out.aim = true;
      if (f.every && ++s.count % f.every === 0) out.echo += f.hits;
    }
  }
  return out;
}

// ---- monsters' tricks in a battle ----
const makeFoe = abilities => ({ has: new Set(abilities), notes: 0, ward: 0, bleed: 0 });
// one note judged against a monster with tricks
function foeNote(f, miss, combo, perfect) {
  const out = { mult: 1, hurt: 1, mend: 0, bleed: 0, sap: false };
  f.notes++;
  if (f.has.has('plated') && combo < 10) out.mult *= 0.5;
  if (f.has.has('mending') && f.notes % 12 === 0) out.mend = 0.012;
  if (f.has.has('fury')) out.hurt = 1 + 0.1 * Math.floor(f.notes / 25);
  if (f.has.has('ward')) {
    if (f.notes % 40 === 0) f.ward = 8;
    if (f.ward) { f.ward--; if (!perfect) out.mult = 0; }
  }
  if (f.bleed) { f.bleed--; out.bleed = 0.004; }
  if (miss) { if (f.has.has('bleed')) f.bleed = 10; if (f.has.has('sapper')) out.sap = true; }
  return out;
}
function sapSkills(slots) { for (const s of slots) if (s) s.left = Math.max(0, s.left - 4); }
if (typeof module !== 'undefined') module.exports = { ...RPG, RACK_BASE, SLOT_PRICE, slotCost, useClass, dropClass, buySlot, BOAT_FROM, skillOwned, skillBy, wearSkill, wearBest, battleSkills, useSkill, addStock, forSale, buyActive, loaded, ACTIVE_PRICE, skillNote, synergies, makePower, powerHit, powerMiss, makeFoe, foeNote, sapSkills, foeAbilities, gradeOdds, dropSkill, pickFruit, fruitRipe, FRUIT_GROWS, RW, RH, T, makeWorld, regionAt, regionIndex, newHero, readyHeroRpg, xpNeed, gainXp, heroStats, foeStats, battleStats, winBattle, openChest, quest, questCount, acceptQuest, finishQuest, shopStock, buy, sell, sellPrice, equip, classInfo, classValues, learnClass, upgradeNeeds, upgradeClass, give, take, seeded, tierOf };
