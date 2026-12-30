// Gifts that are earned by entering a friend's code in Settings. Each friend keeps one, and every
// player gets different codes, made up the first time the friend tells theirs.
const GIFTS = {
  mochi: { item: { id: 'ribbon', rarity: 'rare', icon: '🎗️', name: 'Silk Ribbon', buff: { hp: 10, heal: 0.1 } } },
  soot: { art: { id: 'bead', icon: '🌑', name: 'Midnight Bead', buff: { guard: 0.03 }, text: 'Misses hurt 3% less' } },
  biscuit: { item: { id: 'cookie', rarity: 'rare', icon: '🍪', name: 'Lucky Cookie', buff: { coins: 0.05 } } },
  tabby: { art: { id: 'alleykey', icon: '🗝️', name: 'Alley Key', buff: { damage: 0.03 }, text: '+3% damage to monsters' } },
  snow: { item: { id: 'brooch', rarity: 'epic', icon: '❄️', name: 'Frost Brooch', buff: { guard: 0.06, find: 0.03 } } },
  luna: { art: { id: 'comet', icon: '☄️', name: 'Comet Shard', buff: { luck: 0.2 }, text: 'A touch more golden bites and shiny dishes' } },
  patches: { item: { id: 'drumstick', rarity: 'epic', icon: '🥁', name: 'Tiny Drumstick', buff: { damage: 0.05 } } },
  king: { art: { id: 'signet', icon: '💍', name: 'Royal Signet', buff: { hp: 8, coins: 0.02 }, text: '+8 max health, +2% dish coins' } },
};
const CODE_ARTS = [];
for (const [keeper, gift] of Object.entries(GIFTS)) {
  if (gift.item) ITEMS.push(Object.assign(gift.item, { need: 'A friend knows a code for this', has: s => (s.gifts || []).includes(keeper) }));
  else CODE_ARTS.push(Object.assign(gift.art, { keeper }));
}
const ARROWS = { U: '↑', D: '↓', L: '←', R: '→' }, CODE_LENGTH = 6, FRIEND_NEEDED = 1;
const arrows = code => [...code].map(k => ARROWS[k]).join(' ');
function codeOf(save, id) {
  while (!save.codes[id]) {
    const code = Array.from({ length: CODE_LENGTH }, () => 'UDLR'[Math.floor(Math.random() * 4)]).join('');
    if (!Object.values(save.codes).includes(code)) save.codes[id] = code;
  }
  return save.codes[id];
}
// hands over the gift whose code ends what was typed; returns { keeper, gift, fresh } or null
function claimGift(save, typed) {
  const keeper = Object.keys(save.codes).find(id => GIFTS[id] && typed.endsWith(save.codes[id]));
  if (!keeper) return null;
  const fresh = !save.gifts.includes(keeper);
  if (fresh) save.gifts.push(keeper);
  return { keeper, gift: GIFTS[keeper].item || GIFTS[keeper].art, fresh };
}
