// Items: gear you choose. Unlike artifacts, only the three in the active loadout count.
// `price` is bought with coins; `need` is earned by playing.
const ITEMS = [
  { id: 'cleaver', rarity: 'rare', icon: '🔪', name: 'Heavy Cleaver', price: 400, buff: { damage: 0.1, hp: -10 } },
  { id: 'mitts', rarity: 'common', icon: '🧤', name: 'Oven Mitts', price: 350, buff: { guard: 0.1, damage: -0.04 } },
  { id: 'charm', rarity: 'rare', icon: '🧿', name: 'Merchant Charm', price: 450, buff: { coins: 0.08, hp: -8 } },
  { id: 'net', rarity: 'common', icon: '🥅', name: 'Foraging Net', price: 350, buff: { find: 0.08, guard: -0.05 } },
  { id: 'thermos', rarity: 'common', icon: '🍵', name: 'Warm Thermos', price: 300, buff: { heal: 0.5, coins: -0.03 } },
  { id: 'vest', rarity: 'rare', icon: '🦺', name: 'Padded Vest', price: 400, buff: { hp: 20, coins: -0.04 } },
  { id: 'dice', rarity: 'epic', icon: '🎲', name: 'Loaded Dice', price: 600, buff: { luck: 0.5, damage: -0.03 } },
  { id: 'pin', rarity: 'epic', icon: '🎀', name: 'Friendship Pin', price: 500, buff: { heart: 0.25, coins: -0.04 } },
  { id: 'medal', rarity: 'common', icon: '🏅', name: 'Market Medal', buff: { hp: 8 }, need: 'Clear story chapter 1', has: s => s.story >= 1 },
  { id: 'compass', rarity: 'rare', icon: '🧭', name: 'Harbor Compass', buff: { find: 0.04 }, need: 'Clear story chapter 6', has: s => s.story >= 6 },
  { id: 'thimble', rarity: 'rare', icon: '🪡', name: "Chef's Thimble", buff: { damage: 0.04 }, need: 'Serve 25 dishes', has: s => s.served >= 25 },
  { id: 'trophy', rarity: 'epic', icon: '🏆', name: "Gamer's Trophy", buff: { coins: 0.04 }, need: 'Win 10 minigames', has: s => (s.stats.wins || 0) >= 10 },
  { id: 'plating', rarity: 'rare', icon: '🍳', name: 'Copper Plating', price: 550, buff: {}, effect: 'plating', text: 'The first 3 misses of a fight hurt half as much' },
  { id: 'glass', rarity: 'rare', icon: '🔮', name: 'Glass Skewer', price: 500, buff: { damage: 0.14, guard: -0.12 } },
  { id: 'locket', rarity: 'epic', icon: '📿', name: 'Rhythm Locket', price: 700, buff: {}, effect: 'locket', text: 'Every 40 notes without a miss deals 3 extra hits' },
  { id: 'execute', rarity: 'epic', icon: '⚔️', name: 'Finishing Fork', price: 800, buff: { hp: -8 }, effect: 'execute', text: 'Monsters under 10% health are beaten at once' },
  { id: 'revive', rarity: 'legendary', icon: '🪶', name: 'Second Helping', price: 1200, buff: { coins: -0.04 }, effect: 'revive', text: 'Once per fight, a knockout leaves you standing with 20% health' },
];
const ITEM_SLOTS = 3, FREE_LOADOUTS = 3, LOADOUT_PRICE = 500;
// the 4th loadout costs 500, and each one after that 1.25 times the one before
const loadoutCost = count => Math.round(LOADOUT_PRICE * Math.pow(1.25, count - FREE_LOADOUTS));
const hasItem = (s, item) => item.price ? s.items.includes(item.id) : !!item.has(s);
// fills in what an older save does not have yet
function readyLoadouts(s) {
  s.items = s.items || [];
  s.loadouts = Array.isArray(s.loadouts) ? s.loadouts : [];
  while (s.loadouts.length < FREE_LOADOUTS) s.loadouts.push([]);
  if (!s.loadouts[s.active]) s.active = 0;
}
const equipped = s => s.loadouts[s.active].map(id => ITEMS.find(i => i.id === id)).filter(i => i && hasItem(s, i));
// puts an item on or takes it off; returns 'on', 'off' or 'full'
function toggleItem(s, id) {
  const set = s.loadouts[s.active], at = set.indexOf(id);
  if (at >= 0) { set.splice(at, 1); return 'off'; }
  if (set.length >= ITEM_SLOTS) return 'full';
  set.push(id); return 'on';
}
function buyLoadout(s) {
  const cost = loadoutCost(s.loadouts.length);
  if (s.coins < cost) return false;
  s.coins -= cost; s.loadouts.push([]); s.active = s.loadouts.length - 1; return true;
}

// ---- stats: one list of everything that changes them, used by the game and the Inventory screen ----
const STATS = [
  { id: 'hp', name: 'Max health', base: 100, show: v => String(Math.round(v)), diff: v => String(v) },
  { id: 'damage', name: 'Damage to monsters', base: 0, percent: 1 },
  { id: 'guard', name: 'Miss damage blocked', base: 0, percent: 1 },
  { id: 'find', name: 'Bonus ingredient chance', base: 0, percent: 1 },
  { id: 'coins', name: 'Dish coins', base: 0, percent: 1 },
  { id: 'heal', name: 'Combo healing', base: 1, times: 1 },
  { id: 'heart', name: 'Extra heart chance', base: 0, percent: 1 },
  { id: 'luck', name: 'Golden and shiny luck', base: 1, times: 1 },
];
const tidy = v => Math.round(v * 100) / 100;
const statValue = (st, v) => st.id === 'hp' ? String(Math.round(v)) : st.times ? '×' + tidy(v) : Math.round(v * 100) + '%';
const statChange = (st, v) => (v > 0 ? '+' : '−') + (st.id === 'hp' ? Math.abs(tidy(v)) : st.times ? Math.abs(tidy(v)) + '×' : Math.round(Math.abs(v) * 100) + '%');
const buffText = buff => Object.entries(buff).map(([k, v]) => { const st = STATS.find(x => x.id === k); return `${statChange(st, v)} ${st.name.toLowerCase()}`; }).join(', ');
const itemText = it => [it.text, buffText(it.buff)].filter(Boolean).join('. ');
// adds every source up. Item drawbacks can push damage, coins and blocking below zero; chances stop at zero.
const STAT_FLOOR = { hp: 10, damage: -0.5, guard: -0.5, coins: -0.5 };
function totalStats(sources) {
  const out = {};
  for (const st of STATS) out[st.id] = Math.max(STAT_FLOOR[st.id] || 0, tidy(sources.reduce((a, x) => a + (x.buff[st.id] || 0), st.base)));
  return out;
}
if (typeof module !== 'undefined') module.exports = { ITEMS, STATS, loadoutCost, readyLoadouts, toggleItem, buyLoadout, totalStats, hasItem, equipped, itemText };
