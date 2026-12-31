// Gifts that are earned by entering a friend's code in Settings. A friend tells theirs once you are
// friends. Curious enough to be reading this? Then they are yours to find: U up, D down, L left, R right.
const GIFTS = {
  mochi: { code: 'UURRDD', item: { id: 'ribbon', rarity: 'rare', icon: '🎗️', name: 'Silk Ribbon', buff: { hp: 10, heal: 0.1 } } },
  soot: { code: 'LDLDRU', art: { id: 'bead', icon: '🌑', name: 'Midnight Bead', buff: { guard: 0.03 }, text: 'Misses hurt 3% less' } },
  biscuit: { code: 'DDUURL', item: { id: 'cookie', rarity: 'rare', icon: '🍪', name: 'Lucky Cookie', buff: { coins: 0.05 } } },
  tabby: { code: 'LRRLUD', art: { id: 'alleykey', icon: '🗝️', name: 'Alley Key', buff: { damage: 0.03 }, text: '+3% damage to monsters' } },
  snow: { code: 'ULURUL', item: { id: 'brooch', rarity: 'epic', icon: '❄️', name: 'Frost Brooch', buff: { guard: 0.06, find: 0.03 } } },
  luna: { code: 'ULDRUL', art: { id: 'comet', icon: '☄️', name: 'Comet Shard', buff: { luck: 0.2 }, text: 'A touch more golden bites and shiny dishes' } },
  patches: { code: 'LLRRUD', item: { id: 'drumstick', rarity: 'epic', icon: '🥁', name: 'Tiny Drumstick', buff: { damage: 0.05 } } },
  king: { code: 'DRURDL', art: { id: 'signet', icon: '💍', name: 'Royal Signet', buff: { hp: 8, coins: 0.02 }, text: '+8 max health, +2% dish coins' } },
};
const CODE_ARTS = [];
for (const [keeper, gift] of Object.entries(GIFTS)) {
  if (gift.item) ITEMS.push(Object.assign(gift.item, { need: 'A friend knows a code for this', has: s => (s.gifts || []).includes(keeper) }));
  else CODE_ARTS.push(Object.assign(gift.art, { keeper }));
}
const ARROWS = { U: '↑', D: '↓', L: '←', R: '→' }, FRIEND_NEEDED = 1;
const arrows = code => [...code].map(k => ARROWS[k]).join(' ');
// hands over the gift whose code ends what was typed; returns { keeper, gift, fresh } or null
function claimGift(save, typed) {
  const keeper = Object.keys(GIFTS).find(id => typed.endsWith(GIFTS[id].code));
  if (!keeper) return null;
  const fresh = !save.gifts.includes(keeper);
  if (fresh) save.gifts.push(keeper);
  return { keeper, gift: GIFTS[keeper].item || GIFTS[keeper].art, fresh };
}
