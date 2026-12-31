// Classes, potions and special items: what happens during a fight. No drawing here.
// Damage is counted in "hits": one Perfect note is 1. `add` raises a hit by a share, `bonus` adds extra hits.

// Each class has three tiers. v[] holds the numbers for each tier; text() describes them.
const CLASSES = [
  { id: 'combo', icon: '🔪', name: 'Cleaver', price: 0, ing: ['fish', 'pepper'], tiers: ['Combo Cleaver', 'Twin Cleavers', 'Starfall Cleavers'],
    v: [{ step: 4, max: 4 }, { step: 4, max: 6 }, { step: 5, max: 6 }], text: v => `Every 10 combo adds ${v.step}% damage, up to ${v.step * v.max}%. A miss resets it.` },
  { id: 'bow', icon: '🏹', name: 'Skewer Bow', price: 300, ing: ['mush', 'fish'], tiers: ['Skewer Bow', 'Wind Skewers', 'Great Skewer Bow'],
    v: [{ hits: 2 }, { hits: 3 }, { hits: 4 }], text: v => `Each note strings a skewer. At 20 they fly for ${v.hits} extra hits.` },
  { id: 'focus', icon: '🥢', name: 'Whisk Mage', price: 300, ing: ['egg', 'mush'], tiers: ['Focus Whisk', 'Apprentice Whisk', 'Time Whisk'],
    v: [{ need: 9, hits: 1 }, { need: 8, hits: 1.4 }, { need: 7, hits: 1.8 }], text: v => `${v.need} Perfects charge a burst worth ${v.hits} extra hit${v.hits === 1 ? '' : 's'}.` },
  { id: 'samurai', icon: '🗡️', name: 'Sushi Samurai', price: 400, ing: ['fish', 'egg'], tiers: ['Sushi Samurai', 'Night Samurai', 'Eternal Itamae'],
    v: [{ cap: 6, each: 0.3 }, { cap: 9, each: 0.4 }, { cap: 12, each: 0.5 }], text: v => `Finished long notes give 1–3 charges (max ${v.cap}). Your next tap spends them, ${v.each} extra hits each.` },
  { id: 'gunner', icon: '🌶', name: 'Pepper Gunner', price: 400, ing: ['pepper', 'mush'], tiers: ['Pepper Popper', 'Twin Poppers', 'Grand Grinder'],
    v: [{ load: 1, hit: 0.8 }, { load: 2, hit: 0.7 }, { load: 2, hit: 1 }], text: v => `Every 12 notes loads ${v.load} pepper${v.load > 1 ? 's' : ''}. A Perfect fires one for ${v.hit} extra hits, sometimes double.` },
  { id: 'guard', icon: '🛡️', name: 'Pot Lid Guard', price: 350, ing: ['mush', 'egg'], tiers: ['Lid Guard', 'Flame Lid', 'Wall of Lids'],
    v: [{ step: 2, max: 30 }, { step: 2.5, max: 40 }, { step: 3, max: 50 }], text: v => `Each note builds ${v.step}% guard, up to ${v.max}%. A miss spends it all to soften the blow. Deals 5% less damage.` },
  { id: 'priest', icon: '🍲', name: 'Soup Priest', price: 350, ing: ['egg', 'pepper'], tiers: ['Soup Ladle', 'Priest Ladle', 'Hands of Broth'],
    v: [{ need: 24, heal: 3 }, { need: 22, heal: 3.5 }, { need: 20, heal: 4 }], text: v => `Every ${v.need} Perfects restores ${v.heal}% of your health.` },
  { id: 'ninja', icon: '🥷', name: 'Shadow Paw', price: 450, ing: ['mush', 'pepper'], tiers: ['Shadow Paw', 'Smoke Paw', 'Vanishing Paw'],
    v: [{ chance: 1.5 }, { chance: 2.2 }, { chance: 3 }], text: v => `Each note has a ${v.chance}% chance to ready a dodge. A readied dodge cancels one miss’s damage.` },
  { id: 'harvest', icon: '👻', name: 'Soul Baker', price: 500, ing: ['pepper', 'egg'], tiers: ['Harvest Peel', 'Void Peel', 'Devourer’s Peel'],
    v: [{ chance: 8, cap: 10 }, { chance: 10, cap: 15 }, { chance: 13, cap: 20 }], text: v => `Notes may drop a soul (max ${v.cap}). Finishing a long note eats them for damage and a little health.` },
  { id: 'king', icon: '👑', name: 'Market King', price: 600, ing: ['fish', 'mush'], tiers: ['Stall King', 'Market King', 'Lord of the Feast'],
    v: [{ coins: 2 }, { coins: 3 }, { coins: 4 }], text: v => `Every 25 notes earns ${v.coins} coins.` },
  { id: 'jelly', icon: '🍮', name: 'Jelly Chef', price: 450, ing: ['egg', 'fish'], tiers: ['Jelly Chef', 'Grape Jelly Chef', 'King of Jellies'],
    v: [{ step: 0.5, max: 12 }, { step: 0.8, max: 20 }, { step: 1.2, max: 28 }], text: v => `Each note softens the monster: +${v.step}% damage, up to ${v.max}%, until it falls.` },
  { id: 'ember', icon: '🔥', name: 'Ember Baker', price: 500, ing: ['pepper', 'fish'], tiers: ['Ember Apron', 'Ember Oven', 'Sun Oven'],
    v: [{ add: 20 }, { add: 30 }, { add: 42 }], text: v => `10 Perfects set the monster alight: the next 12 notes deal ${v.add}% more damage.` },
];
// what it takes to reach tier 2 and tier 3: monsters beaten with the class, coins, and ingredients
const EVOLVE = [{ kills: 30, coins: 600, ing: 10 }, { kills: 120, coins: 1500, ing: 30 }];

const POTIONS = [
  { id: 'health', icon: '🧃', name: 'Health Juice', price: 60, heal: 25, text: 'Restores 25% health.' },
  { id: 'power', icon: '🧪', name: 'Power Tonic', price: 80, power: 30, text: '+30% damage for 10 seconds.' },
  { id: 'endure', icon: '🫖', name: 'Endurance Tea', price: 80, endure: 50, text: 'Misses hurt 50% less for 10 seconds.' },
  { id: 'apple', icon: '🍏', name: 'Golden Apple', price: 180, heal: 40, power: 15, text: 'Restores 40% health and +15% damage for 10 seconds.' },
];
const POTION_TIME = 10, POTION_MAX = 9;

// class and potion go with each loadout; fills in what an older save does not have yet
function readyHero(s) {
  s.classes = s.classes || {}; s.potions = s.potions || {};
  s.classes.combo = s.classes.combo || { tier: 1, kills: 0 };
  s.extra = Array.isArray(s.extra) ? s.extra : [];
  for (let i = 0; i < s.loadouts.length; i++) {
    const e = s.extra[i] || (s.extra[i] = { cls: 'combo', potion: '' });
    if (!s.classes[e.cls]) e.cls = 'combo';
  }
}

const classOf = id => CLASSES.find(c => c.id === id);
// buys tier 1 or reports why not: '', 'coins'
function buyClass(s, id) {
  const c = classOf(id);
  if (s.classes[id]) return '';
  if (s.coins < c.price) return 'coins';
  s.coins -= c.price; s.classes[id] = { tier: 1, kills: 0 }; return '';
}
// what is still missing for the next tier; null at the top
function evolveNeeds(s, id) {
  const own = s.classes[id], step = own && EVOLVE[own.tier - 1];
  if (!step) return null;
  const c = classOf(id);
  return { ...step, ready: own.kills >= step.kills && s.coins >= step.coins && c.ing.every(k => s.inv[k] >= step.ing) };
}
function evolve(s, id) {
  const need = evolveNeeds(s, id);
  if (!need || !need.ready) return false;
  s.coins -= need.coins; for (const k of classOf(id).ing) s.inv[k] -= need.ing;
  s.classes[id].tier++; return true;
}

// ---- one fight's worth of class, item and potion state ----
// `custom` = {mech, v, icon, title} is used by the RPG, which has its own classes; `food` its own consumables
function makeKit({ cls = '', tier = 1, effects = [], potion = '', custom = null, food = null }, rng = Math.random) {
  const c = custom ? { ...custom } : classOf(cls);
  if (custom) cls = custom.mech;
  return { cls: c ? cls : '', tier, v: c ? (custom ? custom.v : c.v[tier - 1]) : null, title: custom ? `${custom.icon} ${custom.title}` : '', reflect: 0, hits: 0, fx: new Set(effects), potion: food || POTIONS.find(p => p.id === potion) || null, rng,
    drunk: false, powerUntil: -1e9, endureUntil: -1e9, revived: false, plates: 3, n: 0, n2: 0, stack: 0, ready: false, burn: 0, streak: 0, coins: 0, note: '', noteAt: -1e9 };
}
const kitSay = (k, text, t) => { k.note = text; k.noteAt = t; };
// a note was hit. tail = the end of a long note. foe = share of the monster's health left (0..1).
function kitHit(k, { label, tail = false, combo = 0, foe = 1, t = 0 }) {
  const out = { add: 0, bonus: 0, heal: 0, execute: false }, v = k.v, perfect = label === 'Perfect';
  k.n++;
  if (k.potion && t < k.powerUntil) out.add += k.potion.power / 100;
  switch (k.cls) {
    case 'combo': out.add += Math.min(v.max, Math.floor(combo / 10)) * v.step / 100; break;
    case 'bow': if (++k.stack >= 20) { k.stack = 0; out.bonus += v.hits; kitSay(k, 'Volley!', t); } break;
    case 'focus': if (perfect && ++k.stack >= v.need) { k.stack = 0; out.bonus += v.hits; kitSay(k, 'Burst!', t); } break;
    case 'samurai':
      if (tail) k.stack = Math.min(v.cap, k.stack + 1 + Math.floor(k.rng() * 3));
      else if (k.stack) { out.bonus += k.stack * v.each; kitSay(k, `Slash ×${k.stack}!`, t); k.stack = 0; }
      break;
    case 'gunner':
      if (k.n % 12 === 0) k.stack = Math.min(6, k.stack + v.load);
      if (perfect && k.stack) { k.stack--; const hot = k.rng() < 0.25; out.bonus += v.hit * (hot ? 2 : 1); if (hot) kitSay(k, 'Hot shot!', t); }
      break;
    case 'guard': k.stack = Math.min(v.max, k.stack + v.step); out.add -= 0.05; break;
    case 'priest': if (perfect && ++k.stack >= v.need) { k.stack = 0; out.heal += v.heal / 100; kitSay(k, 'Soup time!', t); } break;
    case 'ninja': if (!k.ready && k.rng() < v.chance / 100) { k.ready = true; kitSay(k, 'Dodge ready', t); } break;
    case 'harvest':
      if (tail && k.stack) { out.bonus += k.stack * 0.7; out.heal += k.stack * 0.004; kitSay(k, `Souls ×${k.stack}!`, t); k.stack = 0; }
      else if (!tail && k.rng() < v.chance / 100) k.stack = Math.min(v.cap, k.stack + 1);
      break;
    case 'king': if (k.n % 25 === 0) k.coins += v.coins; break;
    case 'jelly': k.stack = Math.min(v.max, k.stack + v.step); out.add += k.stack / 100; break;
    case 'venom': if (perfect) k.stack = Math.min(v.max, k.stack + 1); out.bonus += k.stack * v.each; break;
    case 'leech': if (perfect) out.heal += v.share / 100; break;
    case 'crit': if (k.rng() < v.chance / 100) { out.bonus += v.hit; kitSay(k, 'Critical!', t); } break;
    case 'dual': if (k.rng() < v.chance / 100) out.bonus += 1; break;
    case 'counter': if (k.ready) { k.ready = false; out.bonus += v.hits; kitSay(k, 'Payback!', t); } break;
    case 'tempo': if (perfect) { if (++k.n2 % v.need === 0) k.stack = Math.min(v.max, k.stack + 1); } else k.n2 = 0; out.add += k.stack * v.step / 100; break;
    case 'reaper': if (foe <= v.at / 100) out.execute = true; break;
    case 'legend': out.add += v.add / 100; if (perfect) out.heal += v.heal / 100; break;
    case 'ember':
      if (k.burn) { k.burn--; out.add += v.add / 100; }
      else if (perfect && ++k.stack >= 10) { k.stack = 0; k.burn = 12; kitSay(k, 'Ignited!', t); }
      break;
  }
  if (k.fx.has('locket') && ++k.streak >= 40) { k.streak = 0; out.bonus += 3; kitSay(k, 'Locket!', t); }
  if (k.fx.has('execute') && foe <= 0.1) out.execute = true;
  if (k.fx.has('first') && ++k.hits <= 15) out.bonus += 1;
  if (k.fx.has('sip') && perfect) out.heal += 0.002;
  if (k.reflect) { out.bonus += k.reflect; k.reflect = 0; }
  if (k.fx.has('frenzy') && k.low) out.add += 0.25;
  return out;
}
// a note was missed. Returns the share of the damage that is blocked.
function kitMiss(k, t = 0) {
  let through = 1;
  if (k.cls === 'guard') { through *= 1 - k.stack / 100; k.stack = 0; }
  if (k.cls === 'combo') k.stack = 0;
  if (k.cls === 'counter') k.ready = true;
  if (k.cls === 'tempo') { k.stack = 0; k.n2 = 0; }
  if (k.fx.has('thorns')) k.reflect = 2;
  if (k.cls === 'ninja' && k.ready) { k.ready = false; kitSay(k, 'Dodged!', t); return 1; }
  if (k.fx.has('plating') && k.plates > 0) { k.plates--; through *= 0.5; }
  if (k.potion && t < k.endureUntil) through *= 1 - k.potion.endure / 100;
  return 1 - through;
}
function kitKill(k) { if (k.cls === 'jelly') k.stack = 0; }
// share of health to stand up with, once, when knocked out
function kitRevive(k, t = 0) { if (!k.fx.has('revive') || k.revived) return 0; k.revived = true; kitSay(k, 'Second helping!', t); return 0.2; }
// drinks the potion in the belt; returns the share of health restored, or -1 if there is nothing to drink
function kitDrink(k, t) {
  const p = k.potion;
  if (!p || k.drunk) return -1;
  k.drunk = true;
  if (p.power) k.powerUntil = t + POTION_TIME;
  if (p.endure) k.endureUntil = t + POTION_TIME;
  kitSay(k, p.name + '!', t);
  return (p.heal || 0) / 100;
}
// the little line under the health bar
function kitStatus(k) {
  const c = classOf(k.cls);
  if (!c && !k.title) return '';
  const s = { combo: '', bow: `${k.stack}/20`, focus: `${k.stack}/${k.v?.need}`, samurai: `${k.stack} charges`, gunner: `${k.stack} peppers`,
    guard: `${Math.round(k.stack)}% guard`, priest: `${k.stack}/${k.v?.need}`, ninja: k.ready ? 'dodge ready' : '', harvest: `${k.stack} souls`,
    king: `+${k.coins} coins`, jelly: `+${Math.round(k.stack)}%`,
    venom: `${k.stack} venom`, counter: k.ready ? 'payback ready' : '', tempo: `+${k.stack * (k.v?.step || 0)}%`, ember: k.burn ? `burning ${k.burn}` : `${k.stack}/10` }[k.cls];
  return `${k.title || `${c.icon} ${c.tiers[k.tier - 1]}`}${s ? ' · ' + s : ''}`;
}
// ---- monsters: there is no limit in a song, only how much damage you can deal ----
const MOB = { hp: 20, growth: 0.1, bounty: 3, step: 2 };
const BOSS = { size: 0.65, hurt: 1.25, bounty: 60, loot: 3 };
// health of the next monster, after `beaten` of them in this song
const mobHp = beaten => Math.round(MOB.hp * (1 + MOB.growth * beaten));
// coins for the nth monster of a song (from 1): every 5 in a row are worth more
const mobBounty = n => MOB.bounty + MOB.step * Math.floor((n - 1) / 5);
// `weight` is the number of hits the song offers; long notes count twice
const bossHp = weight => Math.max(60, Math.round(weight * BOSS.size));
// ---- encore: while the boss still stands, random parts of the song play again ----
const ENCORE = { length: 20, lead: 1.5 };
// picks a busy enough stretch of the chart: where the audio starts, how long it plays and its notes, unplayed
function encorePart(chart, duration, rng = Math.random, last = -1) {
  const inside = s => chart.filter(n => n.t >= s && n.t + n.len <= s + ENCORE.length);
  // a stretch counts if it has at least 60% of the song's usual number of notes
  const least = Math.max(1, Math.min(chart.length, Math.floor(0.6 * chart.length * ENCORE.length / duration)));
  let starts = chart.map(n => n.t).filter(s => inside(s).length >= least);
  if (!starts.length) starts = [chart[0].t];
  // not the same part twice in a row, when the song is long enough to choose
  const fresh = starts.filter(s => Math.abs(s - last) >= ENCORE.length / 2), pool = fresh.length ? fresh : starts;
  const start = pool[Math.floor(rng() * pool.length)], from = Math.max(0, start - ENCORE.lead);
  return { start, from, dur: Math.min(duration - from, start + ENCORE.length + 0.5 - from), notes: inside(start).map(n => ({ ...n, state: 0 })) };
}
// ---- RPG battle songs: long, and longer every time the foe outlasts one. A boss gets half as long again. ----
const LONG = { mob: { first: 80, grow: 1.2 }, boss: { first: 120, grow: 1.4 } };
// round 0 is the first song. The music starts from its beginning and loops when a round outlasts it.
function longPart(chart, duration, round = 0, boss = false) {
  const kind = boss ? LONG.boss : LONG.mob, length = kind.first * kind.grow ** round, from = Math.max(0, chart[0].t - ENCORE.lead), end = from + length - 0.5, notes = [];
  for (let at = 0; at < end; at += duration) for (const n of chart) if (at + n.t >= from && at + n.t + n.len <= end) notes.push({ ...n, t: at + n.t, state: 0 });
  return { start: from, from, dur: length, loop: true, round, notes };
}
// ---- what one miss costs ----
const MISS_ALL = 2;
// Ordinary health takes a fixed amount per miss. Health so high that missing the whole song would cost
// less than 200% of it takes a share of max health instead, so that missing everything always does.
// `notes` in the chart, `units` = judgements in it (long notes count twice).
const missDamage = (max, notes, units) => Math.max(Math.max(2.5, Math.min(7, 900 / notes)), MISS_ALL * max / units);
// ---- the final bosses: one is picked at random for each boss song ----
// ing and col give its body; hp, hurt and healing are multipliers; every boss also gets BOSS.hurt
const BOSSES = [
  { id: 'tide', name: 'Tide King', ing: 'fish', col: '#3fa9c9', trait: 'Each miss heals it a little', regen: 0.02 },
  { id: 'duchess', name: 'Duchess Shell', ing: 'egg', col: '#ffd6e8', trait: 'Only Perfect hits deal full damage', soft: 0.7 },
  { id: 'spore', name: 'Spore Lord', ing: 'mush', col: '#8a5cc2', trait: 'Your healing is halved', heal: 0.5 },
  { id: 'chili', name: 'Chili Warlord', ing: 'pepper', col: '#d93a3a', trait: 'Your misses hurt even more', hurt: 1.2 },
  { id: 'golem', name: 'Iron Pot Golem', ing: 'pot', col: '#8d93a6', trait: 'Extra tough: 20% more health', hp: 1.2 },
  { id: 'toast', name: 'Toast Phantom', ing: 'toast', col: '#6b4430', trait: 'Below half health, misses hurt more', rage: 1.3 },
];
// any boss but the one met last time
function pickBoss(rng = Math.random, last = '') {
  const pool = BOSSES.filter(b => b.id !== last);
  return pool[Math.floor(rng() * pool.length)];
}
// how much harder a miss hits while this boss stands. `left` = share of its health remaining.
const bossHurt = (b, left) => BOSS.hurt * (b.hurt || 1) * (left < 0.5 ? b.rage || 1 : 1);
if (typeof module !== 'undefined') module.exports = { BOSSES, pickBoss, bossHurt, missDamage, ENCORE, encorePart, LONG, longPart, MOB, BOSS, mobHp, mobBounty, bossHp, CLASSES, EVOLVE, POTIONS, makeKit, kitHit, kitMiss, kitKill, kitRevive, kitDrink, readyHero, buyClass, evolve, evolveNeeds };
