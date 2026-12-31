// RPG mode: everything that fills the world. No drawing and no rules here, only content.

// Twelve lands, in the order you travel them. `pos` is [column, row] on the world grid (row 0 = south).
// decor: what the obstacles look like. pal: floor, floor speckle, obstacle, obstacle top, night sky, houses.
const R_REGIONS = [
  { id: 'town', name: 'Whisker Market', level: 1, pos: [0, 0], decor: 'house', pal: ['#c9a06a', '#d9b47e', '#a8553f', '#e8805a'] },
  { id: 'meadow', name: 'Sprout Meadow', level: 1, pos: [1, 0], decor: 'tree', pal: ['#7fbf6a', '#94d07c', '#3f7a45', '#5aa356'] },
  { id: 'hollow', name: 'Mushroom Hollow', level: 4, pos: [2, 0], decor: 'shroom', pal: ['#6f6a8f', '#827ca3', '#7a3f62', '#c95d7c'] },
  { id: 'tide', name: 'Sardine Shore', level: 7, pos: [3, 0], decor: 'rock', pal: ['#e8d19a', '#f2e0ae', '#5c7f96', '#7fa9bd'], water: true },
  { id: 'savanna', name: 'Carrot Savanna', level: 10, pos: [3, 1], decor: 'tree', pal: ['#d9b85e', '#e8ca74', '#8a6a2c', '#c99a3a'] },
  { id: 'dojo', name: 'Sakura Dojo', level: 14, pos: [2, 1], decor: 'sakura', pal: ['#b9ad9c', '#cbc0b0', '#8a4a5c', '#f29ab8'], water: true },
  { id: 'frost', name: 'Frost Pantry', level: 18, pos: [1, 1], decor: 'ice', pal: ['#d6e8f2', '#e8f4fb', '#5d8fb8', '#a8d4ee'] },
  { id: 'candy', name: 'Candy Heights', level: 22, pos: [0, 1], decor: 'candy', pal: ['#f2b8d0', '#fbcade', '#a0508f', '#e87fc0'] },
  { id: 'woods', name: 'Sleeping Oven Woods', level: 27, pos: [0, 2], decor: 'tree', pal: ['#56566e', '#66667f', '#2b2f45', '#474d6e'] },
  { id: 'grill', name: 'Charcoal Peak', level: 32, pos: [1, 2], decor: 'rock', pal: ['#6b4a45', '#7d5850', '#33232a', '#8f3b2a'], water: 'lava' },
  { id: 'moon', name: 'Moonberry Isles', level: 38, pos: [2, 2], decor: 'crystal', pal: ['#7d8fd1', '#8fa1e0', '#3d3f8a', '#b9a4ff'], water: true },
  { id: 'larder', name: 'The Last Larder', level: 45, pos: [3, 2], decor: 'jar', pal: ['#4a3560', '#59406f', '#1f1430', '#7a4fa3'] },
];

// Monsters. shape is how it is drawn, col its colour. Three kinds live in every land outside the market.
const mob = (id, region, name, shape, col, loot) => ({ id, region, name, shape, col, loot });
const R_MOBS = [
  mob('sproutslime', 'meadow', 'Sprout Slime', 'slime', '#8fdc6a', 'Green Goo'), mob('seedfox', 'meadow', 'Seed Fox', 'beast', '#f29a4a', 'Fox Tuft'), mob('pip', 'meadow', 'Pip Pepper', 'pepper', '#ffa24a', 'Pepper Seed'),
  mob('capling', 'hollow', 'Capling', 'mush', '#c98a5a', 'Soft Cap'), mob('cavebat', 'hollow', 'Crumb Bat', 'bat', '#8a6ab8', 'Bat Wing'), mob('mossslime', 'hollow', 'Moss Slime', 'slime', '#5fb88a', 'Moss Jelly'),
  mob('flopfry', 'tide', 'Flop Fry', 'fish', '#6fc6ff', 'Shiny Scale'), mob('brineslime', 'tide', 'Brine Slime', 'slime', '#6fa8dc', 'Sea Salt'), mob('gullbat', 'tide', 'Snatch Gull', 'bat', '#e8eef5', 'Gull Feather'),
  mob('burrowfox', 'savanna', 'Burrow Fox', 'beast', '#d9863a', 'Sandy Fang'), mob('rootling', 'savanna', 'Rootling', 'pepper', '#ff8a3d', 'Crisp Root'), mob('eggroller', 'savanna', 'Egg Roller', 'egg', '#fff0c8', 'Speckled Shell'),
  mob('ronin', 'dojo', 'Bamboo Ronin', 'beast', '#8a9a5a', 'Bamboo Slat'), mob('dummy', 'dojo', 'Angry Dummy', 'pot', '#b98a5a', 'Straw Knot'), mob('petalcap', 'dojo', 'Petal Cap', 'mush', '#f29ab8', 'Sakura Petal'),
  mob('frostslime', 'frost', 'Sherbet Slime', 'slime', '#b8e8ff', 'Ice Shard'), mob('icefish', 'frost', 'Frozen Flounder', 'fish', '#9fd6ee', 'Frost Fin'), mob('snowbeast', 'frost', 'Snow Lynx', 'beast', '#e8eef8', 'Snow Fur'),
  mob('gumdrop', 'candy', 'Gumdrop Imp', 'slime', '#ff7fc0', 'Gum Core'), mob('sugarbat', 'candy', 'Sugar Bat', 'bat', '#c07bff', 'Sugar Wing'), mob('macaron', 'candy', 'Macaron Mimic', 'egg', '#ffd0e0', 'Sweet Shell'),
  mob('crumbghost', 'woods', 'Crumb Ghost', 'toast', '#a8845a', 'Ghost Crumb'), mob('nightcap', 'woods', 'Night Cap', 'mush', '#6a5aa8', 'Dream Spore'), mob('shadefox', 'woods', 'Shade Fox', 'beast', '#5a4a70', 'Shade Tail'),
  mob('embercoal', 'grill', 'Ember Coal', 'slime', '#ff6b3d', 'Live Ember'), mob('skewerimp', 'grill', 'Skewer Imp', 'pepper', '#e8413a', 'Hot Skewer'), mob('cinderbat', 'grill', 'Cinder Bat', 'bat', '#b85040', 'Ash Wing'),
  mob('moonslime', 'moon', 'Moon Jelly', 'slime', '#b9a4ff', 'Moon Gel'), mob('starfish', 'moon', 'Comet Carp', 'fish', '#8fa8ff', 'Star Scale'), mob('berrybeast', 'moon', 'Berry Stag', 'beast', '#9a6ad8', 'Moonberry'),
  mob('voidjar', 'larder', 'Hollow Jar', 'pot', '#7a5aa8', 'Void Glass'), mob('moldlord', 'larder', 'Elder Mold', 'mush', '#6fa86a', 'Ancient Mold'), mob('wraith', 'larder', 'Stale Wraith', 'toast', '#6a5578', 'Stale Essence'),
];

// Bosses. One rules each land; others wait in hidden rooms (secret: true).
const boss = (id, region, name, shape, col, trait, rules = {}, secret = false) => ({ id, region, name, shape, col, trait, secret, ...rules });
const R_BOSSES = [
  boss('kingsprout', 'meadow', 'King Sprout', 'slime', '#4fbf4f', 'A gentle first king'),
  boss('oldcap', 'hollow', 'Grandpa Toadstool', 'mush', '#b8435a', 'Your healing is halved', { heal: 0.5 }),
  boss('tidemaw', 'tide', 'Tidemaw', 'fish', '#2f8fb0', 'Each miss heals it a little', { regen: 0.02 }),
  boss('carrotlord', 'savanna', 'The Carrot Baron', 'pepper', '#ff7a1f', 'Your misses hurt more', { hurt: 1.2 }),
  boss('sensei', 'dojo', 'Sensei Bristle', 'beast', '#8a8a8a', 'Only Perfect hits deal full damage', { soft: 0.7 }),
  boss('icequeen', 'frost', 'Glacier Matron', 'egg', '#cfefff', 'Extra tough', { tough: 1.25 }),
  boss('taffy', 'candy', 'Taffy Tyrant', 'slime', '#ff5fae', 'Below half health, misses hurt more', { rage: 1.3 }),
  boss('ovenwraith', 'woods', 'The Cold Oven', 'pot', '#4a4a60', 'Your healing is halved', { heal: 0.5 }),
  boss('grilldrake', 'grill', 'Grill Drake', 'beast', '#c83a2a', 'Your misses hurt more', { hurt: 1.25 }),
  boss('moonmother', 'moon', 'Moon Mother', 'bat', '#d8c8ff', 'Only Perfect hits deal full damage', { soft: 0.7 }),
  boss('famine', 'larder', 'The Empty Belly', 'toast', '#2a1a3a', 'Tough, and each miss heals it', { tough: 1.2, regen: 0.015 }),
  // hidden
  boss('goldcarp', 'meadow', 'Golden Carp', 'fish', '#ffd24a', 'Pays a fortune', { rich: 5 }, true),
  boss('echobat', 'hollow', 'Echo Matriarch', 'bat', '#4fd0c0', 'Below half health, misses hurt more', { rage: 1.4 }, true),
  boss('duneegg', 'savanna', 'Buried Sunegg', 'egg', '#ffe27a', 'Extra tough', { tough: 1.4 }, true),
  boss('blademaster', 'dojo', 'Silent Blademaster', 'beast', '#2f2f40', 'Your misses hurt much more', { hurt: 1.5 }, true),
  boss('sweetheart', 'candy', 'Sugar Heart', 'egg', '#ff6f9d', 'Each miss heals it', { regen: 0.03 }, true),
  boss('obsidian', 'grill', 'Obsidian Golem', 'pot', '#2a2230', 'Very tough', { tough: 1.6 }, true),
  boss('starwhale', 'moon', 'Starwhale', 'fish', '#5a5aff', 'Only Perfect hits deal full damage', { soft: 0.6 }, true),
  boss('firstchef', 'larder', 'Ghost of the First Chef', 'toast', '#e8e0ff', 'Every trick at once', { tough: 1.3, soft: 0.8, heal: 0.6, rage: 1.2 }, true),
];

// Classes: a battle mechanic and five tiers. Tier numbers grow between `lo` (tier 1) and `hi` (tier 5).
const cls = (id, icon, mech, lo, hi, text, tiers, learn) => ({ id, icon, mech, lo, hi, text, tiers, learn });
const R_CLASSES = [
  cls('cleaver', '🔪', 'combo', { step: 4, max: 4 }, { step: 7, max: 9 }, v => `Every 10 combo adds ${v.step}% damage, up to ${v.step * v.max}%.`, ['Combo Cleaver', 'Twin Cleavers', 'Ocean Cleaver', 'Dragon Cleaver', 'Starfall Cleaver'], { level: 1, gold: 0 }),
  cls('lid', '🛡️', 'guard', { step: 2, max: 30 }, { step: 3.5, max: 60 }, v => `Notes build up to ${v.max}% guard. A miss spends it.`, ['Lid Guard', 'Flame Lid', 'Iron Lid', 'Obsidian Lid', 'Wall of a Thousand Lids'], { level: 1, gold: 100 }),
  cls('skewer', '🏹', 'bow', { hits: 2 }, { hits: 6 }, v => `Every 20 notes looses a volley worth ${v.hits} hits.`, ['Skewer Bow', 'Wind Skewers', 'Storm Skewers', 'Dragon Skewers', 'Great Skewer Bow'], { level: 3, gold: 200 }),
  cls('ladle', '🍲', 'priest', { need: 22, heal: 3 }, { need: 14, heal: 6 }, v => `Every ${v.need} Perfects heals ${v.heal}%.`, ['Soup Ladle', 'Priest Ladle', 'Saint Ladle', 'Broth Oracle', 'Hands of Broth'], { level: 4, gold: 250 }),
  cls('whisk', '🥢', 'focus', { need: 9, hits: 1.2 }, { need: 6, hits: 3 }, v => `${v.need} Perfects release a burst worth ${v.hits} hits.`, ['Focus Whisk', 'Apprentice Whisk', 'Sage Whisk', 'Archmage Whisk', 'Time Whisk'], { level: 6, gold: 400 }),
  cls('paw', '🥷', 'ninja', { chance: 1.5 }, { chance: 4 }, v => `${v.chance}% chance per note to ready a dodge.`, ['Shadow Paw', 'Smoke Paw', 'Dusk Paw', 'Phantom Paw', 'Vanishing Paw'], { level: 8, gold: 500 }),
  cls('venom', '🐍', 'venom', { each: 0.04, max: 6 }, { each: 0.06, max: 12 }, v => `Perfects stack venom: each note also deals up to ${Math.round(v.each * v.max * 100)}% of a hit.`, ['Venom Fork', 'Toxic Fork', 'Viper Fork', 'Basilisk Fork', 'Plague of Forks'], { level: 9, gold: 600 }),
  cls('samurai', '🗡️', 'samurai', { cap: 6, each: 0.3 }, { cap: 14, each: 0.6 }, v => `Long notes give charges (max ${v.cap}); your next tap spends them.`, ['Sushi Samurai', 'Night Samurai', 'Ronin Itamae', 'Shogun Itamae', 'Eternal Itamae'], { level: 14, gold: 900 }),
  cls('pepper', '🌶', 'gunner', { load: 1, hit: 0.8 }, { load: 3, hit: 1.3 }, v => `Every 12 notes loads ${v.load} pepper(s); Perfects fire them.`, ['Pepper Popper', 'Twin Poppers', 'Revolver Grinder', 'Cannon Grinder', 'Grand Grinder'], { level: 10, gold: 700 }),
  cls('leech', '🧛', 'leech', { share: 0.15 }, { share: 0.45 }, v => `Each Perfect heals ${v.share}% of your health.`, ['Sip Straw', 'Thirsty Straw', 'Crimson Straw', 'Night Straw', 'Elder Straw'], { level: 12, gold: 800 }),
  cls('dice', '🎲', 'crit', { chance: 6, hit: 1 }, { chance: 14, hit: 2 }, v => `${v.chance}% chance for ${v.hit + 1}× damage.`, ['Lucky Ladle', 'Loaded Ladle', 'Jackpot Ladle', 'Fortune Ladle', 'Fate Ladle'], { level: 13, gold: 900 }),
  cls('jelly', '🍮', 'jelly', { step: 0.5, max: 12 }, { step: 1.6, max: 40 }, v => `Each note softens the foe: up to +${v.max}% damage.`, ['Jelly Chef', 'Grape Jelly Chef', 'Melon Jelly Chef', 'Royal Jelly Chef', 'King of Jellies'], { level: 16, gold: 1000 }),
  cls('twin', '🍴', 'dual', { chance: 10 }, { chance: 30 }, v => `${v.chance}% chance for a second strike.`, ['Two Forks', 'Swift Forks', 'Gale Forks', 'Tempest Forks', 'Thousand Forks'], { level: 18, gold: 1400 }),
  cls('ember', '🔥', 'ember', { add: 20 }, { add: 60 }, v => `10 Perfects set the foe alight: +${v.add}% for 12 notes.`, ['Ember Apron', 'Ember Oven', 'Blaze Oven', 'Comet Oven', 'Sun Oven'], { level: 22, gold: 1800 }),
  cls('soul', '👻', 'harvest', { chance: 8, cap: 10 }, { chance: 18, cap: 25 }, v => `Notes may drop souls (max ${v.cap}); long notes eat them.`, ['Harvest Peel', 'Void Peel', 'Reaping Peel', 'Hollow Peel', 'Devourer’s Peel'], { level: 24, gold: 2000 }),
  cls('spike', '🌵', 'counter', { hits: 2 }, { hits: 6 }, v => `After a miss, your next hit strikes back for ${v.hits} extra hits.`, ['Prickly Apron', 'Thorned Apron', 'Bramble Apron', 'Briar Apron', 'Apron of Spite'], { level: 20, gold: 1500 }),
  cls('tempo', '🎼', 'tempo', { need: 6, step: 4, max: 5 }, { need: 6, step: 9, max: 8 }, v => `Every ${v.need} Perfects in a row: +${v.step}% damage, up to ${v.step * v.max}%.`, ['Tempo Whisk', 'Allegro Whisk', 'Vivace Whisk', 'Presto Whisk', 'Maestro Whisk'], { level: 27, gold: 2500 }),
  cls('reaper', '🌙', 'reaper', { at: 8 }, { at: 18 }, v => `Foes under ${v.at}% health fall at once (bosses: half that).`, ['Crescent Blade', 'Half Moon Blade', 'Eclipse Blade', 'Blood Moon Blade', 'Last Supper'], { level: 32, gold: 3500 }),
  cls('king', '👑', 'king', { coins: 3 }, { coins: 12 }, v => `Every 25 notes earns ${v.coins} gold.`, ['Stall King', 'Market King', 'Trade Prince', 'Feast Emperor', 'Lord of the Feast'], { level: 11, gold: 1200 }),
  cls('legend', '⭐', 'legend', { add: 8, heal: 0.1 }, { add: 22, heal: 0.3 }, v => `+${v.add}% damage and Perfects heal ${v.heal}%.`, ['Apprentice Legend', 'Rising Legend', 'Kitchen Legend', 'Mythic Chef', 'Legend of Paws'], { level: 38, gold: 8000 }),
];
// what tier 2, 3, 4 and 5 ask for: your level, gold, a core of that tier and monster materials
const R_EVOLVE = [{ level: 8, gold: 300, core: 'core2', mats: 5 }, { level: 16, gold: 1200, core: 'core3', mats: 10 }, { level: 28, gold: 4000, core: 'core4', mats: 15 }, { level: 40, gold: 12000, core: 'core5', mats: 20 }];

// Relics: a second, quiet bonus next to your class. They come from quests and hidden rooms.
const relic = (id, icon, name, buff, text) => ({ id, icon, name, buff, text });
const R_RELICS = [
  relic('bloodroot', '🫚', 'Bloodroot', { atk: 0.08 }, '+8% attack'), relic('turtle', '🐢', 'Turtle Charm', { def: 12 }, '+12 guard'),
  relic('clover', '🍀', 'Four-leaf Clover', { luck: 0.2 }, '+20% drop chance'), relic('piggy', '🐷', 'Piggy Bank', { gold: 0.2 }, '+20% gold'),
  relic('heartstone', '💗', 'Heartstone', { hp: 60 }, '+60 health'), relic('spring', '⛲', 'Spring Drop', { regen: 1 }, 'Heal twice as fast while walking'),
  relic('boots', '👟', 'Swift Soles', { speed: 0.15 }, '+15% walking speed'), relic('windup', '🌀', 'Wind-up Key', { dash: 0.35 }, 'Dash recharges 35% faster'),
  relic('scholar', '📗', 'Recipe Notes', { xp: 0.2 }, '+20% experience'), relic('mirror', '🪞', 'Kind Mirror', { heal: 0.5 }, '+50% healing in battle'),
  relic('cat', '🐱', 'Lucky Cat', { luck: 0.1, gold: 0.1 }, '+10% drops and gold'), relic('crown', '👑', 'Paper Crown', { atk: 0.06, def: 8, hp: 30 }, '+6% attack, +8 guard, +30 health'),
];

// Skills are items: 3 Active slots (keys 1 2 3) and 3 Passive slots. Each comes in three grades.
// Actives are used up: a slot holds a stack of up to 20 of one item. Passives are kept for good.
// Every active lasts a number of notes and has no cooldown: pressing again adds its time on top.
const ACTIVE_MAX = 3, PASSIVE_MAX = 3, STACK_MAX = 20;
const DROP_COUNT = [0, 3, 2, 1]; // how many of an active one drop gives, by grade
const GRADE = ['', 'I', 'II', 'III'], GRADE_RARITY = ['', 'common', 'epic', 'legendary'];
const pct = v => Math.round(v * 100), per = v => +(v * 100).toFixed(2);
// id, icon, name, notes it lasts (per grade), effect per grade, words, boss that teaches grade I
const ACTIVE_KINDS = [
  ['strike', '💥', 'Chef’s Strike', [16, 20, 28], g => ({ every: 4, hits: [2, 4, 8][g] }), f => `Every 4th hit strikes for ${f.hits} extra hits`],
  ['soup', '🍜', 'Quick Soup', [10, 12, 14], g => ({ regen: [0.03, 0.0375, 0.05][g] }), f => `Each note heals ${per(f.regen)}% of your health`],
  ['lid', '🛡️', 'Pot Lid', [12, 16, 24], g => ({ block: [0.7, 0.85, 1][g] }), f => `Misses hurt ${pct(f.block)}% less`],
  ['keen', '👁️', 'Sharp Eye', [16, 20, 28], g => ({ add: [0.6, 1, 1.8][g] }), f => `+${pct(f.add)}% damage`, 'kingsprout'],
  ['feast', '🍱', 'Big Feast', [16, 20, 24], g => ({ regen: [0.04, 0.04, 0.042][g] }), f => `Each note heals ${per(f.regen)}% of your health`, 'oldcap'],
  ['drain', '🌊', 'Broth Tide', [16, 20, 28], g => ({ drain: [0.01, 0.018, 0.03][g] }), f => `Each hit heals ${per(f.drain)}%`, 'tidemaw'],
  ['volley', '🥕', 'Carrot Volley', [18, 24, 30], g => ({ every: 6, hits: [5, 12, 27][g] }), f => `Every 6th hit fires ${f.hits} extra hits`, 'carrotlord'],
  ['double', '✌️', 'Double Serve', [12, 16, 24], g => ({ add: [1, 1.6, 3][g] }), f => `+${pct(f.add)}% damage`, 'sensei'],
  ['mirror', '🪞', 'Ice Mirror', [14, 18, 26], g => ({ block: 0.5, back: [2, 5, 12][g] }), f => `Misses hurt half and strike back for ${f.back} hits`, 'icequeen'],
  ['true', '🎯', 'True Aim', [16, 24, 36], g => ({ aim: 1, add: [0.1, 0.35, 0.8][g] }), f => `Every hit counts as Perfect, +${pct(f.add)}% damage`, 'taffy'],
  ['echo', '🔔', 'Echo Pan', [16, 20, 28], g => ({ echo: [0.4, 0.9, 2][g] }), f => `Each hit echoes for ${f.echo} extra hits`, 'ovenwraith'],
  ['party', '🍕', 'Festival Slice', [10, 12, 16], g => ({ add: [0.8, 1.25, 2][g], regen: [0.01, 0.015, 0.02][g] }), f => `+${pct(f.add)}% damage and each note heals ${per(f.regen)}%`, 'starwhale'],
  ['reckless', '🧪', 'Reckless Tonic', [12, 16, 22], g => ({ add: [1.5, 2.5, 4.5][g], frail: 0.5 }), f => `+${pct(f.add)}% damage, but misses hurt ${pct(f.frail)}% more,`, 'firstchef'],
  ['shadow', '👟', 'Shadow Step', [14, 18, 26], g => ({ dodge: [0.35, 0.5, 0.7][g] }), f => `${pct(f.dodge)}% chance to dodge a miss’s damage`, 'echobat'],
  ['rage', '🔥', 'Last Stand', [16, 20, 28], g => ({ rage: [1.5, 2.5, 4][g] }), f => `The more health you lack, the harder you hit (up to +${pct(f.rage)}%)`, 'blademaster'],
  ['gamble', '🥫', 'Tin Pot Gamble', [12, 14, 16], g => ({ cost: 0.2, regen: [0.035, 0.045, 0.06][g] }), f => `Costs ${pct(f.cost)}% of your health, then each note heals ${per(f.regen)}%`, 'sweetheart'],
  ['burn', '🌶️', 'Chili Oil', [16, 20, 28], g => ({ burn: [0.4, 1, 2.2][g] }), f => `The foe burns for ${f.burn} hits on every note, hit or miss,`, 'obsidian'],
  ['flash', '⚡', 'Flash Pepper', [2, 3, 5], g => ({ add: [8, 10, 14][g] }), f => `+${pct(f.add)}% damage, very briefly,`, 'duneegg'],
  ['coin', '🍯', 'Golden Glaze', [16, 20, 28], g => ({ coin: [1, 3, 8][g] }), f => `Each hit earns ${f.coin} coin${f.coin > 1 ? 's' : ''}`, 'goldcarp'],
];
const R_ACTIVES = ACTIVE_KINDS.flatMap(([kind, icon, name, last, fx, text, from]) => [1, 2, 3].map(g => {
  const e = fx(g - 1), len = last[g - 1];
  return { id: g > 1 ? kind + g : kind, kind, grade: g, rarity: GRADE_RARITY[g], icon, name: `${name} ${GRADE[g]}`, last: len, fx: e,
    text: `${text(e)} for ${len} notes`, from: g === 1 ? from || '' : '', starter: g === 1 && ['strike', 'soup', 'lid'].includes(kind) };
}));
// id, icon, name, the stats of grade I (grades II and III are 1.8 and 3 times that), boss that teaches grade I, its special trick
const PASSIVE_KINDS = [
  ['might', '💪', 'Strong Arms', { atk: 0.1 }, '', g => ({ every: 10, bonus: 2 * g }), g => `every 10th hit: ${2 * g} extra hits`],
  ['vigor', '❤️', 'Hearty Meals', { hpx: 0.15 }, '', g => ({ perHp: 0.01 * g }), g => `+${g}% damage per 100 max health`],
  ['hide', '🧱', 'Thick Apron', { def: 15 }, '', g => ({ every: 30, shield: g }), g => `every 30 hits: a shield against ${g} miss${g > 1 ? 'es' : ''}`],
  ['fortune', '🍀', 'Lucky Whiskers', { luck: 0.2 }, 'taffy', g => ({ chance: 0.07 * g, bonus: 2 }), g => `${7 * g}% chance for 2 extra hits`],
  ['greed', '🪙', 'Coin Sense', { gold: 0.25 }, 'ovenwraith', g => ({ perGold: 0.03 * g }), g => `+${3 * g}% damage per 1000 gold held`],
  ['mend', '🌿', 'Green Thumb', { heal: 0.4, regen: 1 }, 'grilldrake', g => ({ high: 0.9, add: 0.15 * g }), g => `+${15 * g}% damage while nearly unhurt`],
  ['study', '📘', 'Quick Study', { xp: 0.25 }, 'moonmother', g => ({ perCombo: 0.01 * g }), g => `+${g}% damage per 10 combo, no limit`],
  ['swift', '💨', 'Light Feet', { speed: 0.12, dash: 0.2 }, 'famine', g => ({ every: 8, extend: g }), g => `running actives last longer (+${g} note${g > 1 ? 's' : ''} every 8 hits)`],
  ['seasoned', '🐾', 'Seasoned Paws', { atk: 0.06, hpx: 0.06, def: 6 }, '', g => ({ add: 0.08 * g }), g => `+${8 * g}% damage`],
  ['spoon', '🥄', 'Tasting Spoon', { heal: 0.15 }, '', g => ({ heal: 0.0025 * g }), g => `every hit heals ${per(0.0025 * g)}%`],
  ['stone', '🪨', 'Stone Bowl', { hpx: 0.1 }, '', g => [{ block: 0.07 * g }, { low: 0.25, add: 0.5 * g }], g => `misses hurt ${7 * g}% less; +${50 * g}% damage under a quarter health`],
  ['finisher', '🍴', 'Finisher’s Fork', { atk: 0.05 }, '', g => ({ under: 0.5, bite: 0.002 * g }), g => `under half health, each hit takes ${per(0.002 * g)}% of what the foe has left`],
  ['boil', '♨️', 'Slow Boil', { def: 6 }, '', g => ({ every: 12, bite: 0.012 * g }), g => `every 12th hit takes ${per(0.012 * g)}% of what the foe has left`],
  ['moon', '🌙', 'Patient Moon', { luck: 0.08 }, '', g => ({ comboEvery: 20, bonus: 8 * g }), g => `every 20 combo without a miss: a moon falls for ${8 * g} extra hits`],
  ['dodge', '🪶', 'Lucky Dodge', { speed: 0.06 }, '', g => ({ dodge: 0.06 * g }), g => `${6 * g}% chance to dodge a miss’s damage`],
  ['edge', '🔪', 'Sharp Edge', { atk: 0.2, def: -8 }, '', g => ({ chance: 0.06 * g, bonus: 3 }), g => `${6 * g}% chance for 3 extra hits`],
];
const STARTER_PASSIVES = ['might', 'vigor', 'hide'];
const STAT_WORDS = { atk: v => `+${pct(v)}% attack`, hpx: v => `+${pct(v)}% health`, def: v => `${v > 0 ? '+' : ''}${Math.round(v)} guard`, luck: v => `+${pct(v)}% drops`, gold: v => `+${pct(v)}% gold`, heal: v => `+${pct(v)}% healing`, regen: () => 'faster healing while walking', speed: v => `+${pct(v)}% walking speed`, dash: v => `dash ${pct(Math.min(0.6, v))}% sooner`, xp: v => `+${pct(v)}% experience` };
const R_PASSIVES = PASSIVE_KINDS.flatMap(([kind, icon, name, stats, from, perk, words]) => [1, 2, 3].map(g => {
  const m = [1, 1.8, 3][g - 1], buff = Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, k === 'dash' ? Math.min(0.3, v * m) : Math.round(v * m * 100) / 100]));
  return { id: g > 1 ? kind + g : kind, kind, grade: g, rarity: GRADE_RARITY[g], icon, name: `${name} ${GRADE[g]}`, buff, perk: [perk(g)].flat().map(r => ({ name, ...r })),
    text: Object.entries(buff).map(([k, v]) => STAT_WORDS[k](v)).join(', ') + `; ${words(g)}`, from: g === 1 ? from : '', starter: g === 1 && STARTER_PASSIVES.includes(kind) };
}));

// Every class has a signature trick on top of its mechanic.
const sig = (name, text, rule) => ({ name, text, rule: { name, ...rule } });
const R_SIGS = {
  cleaver: sig('Flurry', 'From 30 combo, each hit adds half a hit', { combo: 30, bonus: 0.5 }),
  lid: sig('Raised Lid', 'Every 20 hits: a shield against one miss', { every: 20, shield: 1 }),
  skewer: sig('Pinning Shot', 'Every 15 hits: 3 extra hits', { every: 15, bonus: 3 }),
  ladle: sig('Warm Broth', '+40% damage while nearly unhurt', { high: 0.9, add: 0.4 }),
  whisk: sig('Arcane Stir', '+15% damage per active running', { perActive: 0.15 }),
  paw: sig('Backstab', '10% chance for 2 extra hits', { chance: 0.1, bonus: 2 }),
  venom: sig('Festering', '+3% damage per 10 combo, no limit', { perCombo: 0.03 }),
  samurai: sig('Final Cut', '+80% damage to foes under 35%', { under: 0.35, add: 0.8 }),
  pepper: sig('Big Bang', '8% chance for 4 extra hits', { chance: 0.08, bonus: 4 }),
  leech: sig('Desperate Sip', 'Under half health: +30% damage and hits heal', { low: 0.5, add: 0.3, heal: 0.008 }),
  dice: sig('Jackpot', '5% chance for 8 extra hits', { chance: 0.05, bonus: 8 }),
  jelly: sig('Wobble Bomb', 'Every 25 hits: 5 extra hits', { every: 25, bonus: 5 }),
  twin: sig('Third Fork', 'From 20 combo, 25% chance for 1.5 extra hits', { combo: 20, chance: 0.25, bonus: 1.5 }),
  ember: sig('Inferno', 'Every 30 Perfects: 8 extra hits', { perfect: 1, every: 30, bonus: 8 }),
  soul: sig('Soul Battery', 'Every 10 hits: running actives last 2 notes longer', { every: 10, extend: 2 }),
  spike: sig('Barbs', 'Misses strike back for 4 hits', { back: 4 }),
  tempo: sig('Crescendo', 'Perfects from 25 combo: +50% damage', { perfect: 1, combo: 25, add: 0.5 }),
  reaper: sig('Dusk', '+100% damage to foes under 25%', { under: 0.25, add: 1 }),
  king: sig('Treasury', '+5% damage per 1000 gold held', { perGold: 0.05 }),
  legend: sig('Living Legend', 'Every 10 hits: 2 extra hits', { every: 10, bonus: 2 }),
};
// Synergies: wear the right things together and get much more than their sum.
// needs: cls (class in use), pas (passive kinds worn, any grade), loaded (items in the active slots)
const syn = (id, icon, name, needs, text, ...rules) => ({ id, icon, name, needs, text, rules: rules.map(r => ({ name, ...r })) });
const R_SYNERGIES = [
  syn('endless', '♾️', 'Endless Combo', { cls: 'cleaver', pas: ['study'] }, '+5% damage per 10 combo, no limit', { perCombo: 0.05 }),
  syn('fortress', '🏰', 'Fortress', { cls: 'lid', pas: ['hide'] }, 'Misses hurt 40% less, and a shield every 15 hits', { block: 0.4 }, { every: 15, shield: 1 }),
  syn('lucky', '🌠', 'Lucky Shot', { cls: 'skewer', pas: ['fortune'] }, '20% chance for 5 extra hits', { chance: 0.2, bonus: 5 }),
  syn('holy', '😇', 'Holy Broth', { cls: 'ladle', pas: ['mend'] }, 'Perfects heal, +60% damage while nearly unhurt', { perfect: 1, heal: 0.004 }, { high: 0.9, add: 0.6 }),
  syn('clock', '⏱️', 'Overclock', { cls: 'whisk', pas: ['swift'] }, 'Actives last far longer, +10% damage per running active', { every: 6, extend: 2 }, { perActive: 0.1 }),
  syn('ghost', '👤', 'Ghost Step', { cls: 'paw', pas: ['fortune'] }, 'Misses hurt 30% less, 15% chance for 3 extra hits', { block: 0.3 }, { chance: 0.15, bonus: 3 }),
  syn('plague', '☣️', 'Plague', { cls: 'venom', pas: ['study'] }, '+6% damage per 10 combo, no limit', { perCombo: 0.06 }),
  syn('onecut', '⚡', 'One Cut', { cls: 'samurai', pas: ['might'] }, '+100% damage to foes under half health', { under: 0.5, add: 1 }),
  syn('artillery', '💣', 'Artillery', { cls: 'pepper', pas: ['might'] }, 'Every 12 hits: 8 extra hits', { every: 12, bonus: 8 }),
  syn('feast', '🧛', 'Blood Feast', { cls: 'leech', pas: ['vigor'] }, 'Hits heal, +3% damage per 100 max health', { heal: 0.004 }, { perHp: 0.03 }),
  syn('roller', '🎰', 'High Roller', { cls: 'dice', pas: ['greed'] }, '10% chance for 10 extra hits', { chance: 0.1, bonus: 10 }),
  syn('giant', '🍮', 'Giant Jelly', { cls: 'jelly', pas: ['vigor'] }, '+4% damage per 100 max health', { perHp: 0.04 }),
  syn('blur', '🌪️', 'Blur', { cls: 'twin', pas: ['swift'] }, '35% chance for 1.5 extra hits', { chance: 0.35, bonus: 1.5 }),
  syn('nova', '🌟', 'Supernova', { cls: 'ember', pas: ['might'] }, 'Every 20 hits: 10 extra hits', { every: 20, bonus: 10 }),
  syn('engine', '🔋', 'Soul Engine', { cls: 'soul', pas: ['swift'] }, 'Running actives last 2 notes longer every 6 hits', { every: 6, extend: 2 }),
  syn('porcupine', '🦔', 'Porcupine', { cls: 'spike', pas: ['hide'] }, 'Misses strike back for 10 hits and hurt less', { back: 10, block: 0.25 }),
  syn('symphony', '🎻', 'Symphony', { cls: 'tempo', pas: ['study'] }, 'Perfects: +5% damage per 10 combo, no limit', { perfect: 1, perCombo: 0.05 }),
  syn('door', '💀', 'Death’s Door', { cls: 'reaper', pas: ['might'] }, 'Foes under 15% fall at once', { under: 0.15, execute: 1 }),
  syn('empire', '🏦', 'Golden Empire', { cls: 'king', pas: ['greed'] }, '+20% damage per 1000 gold held (up to +400%)', { perGold: 0.2 }),
  syn('saga', '📜', 'Saga', { cls: 'legend', pas: ['might'] }, '+75% damage', { add: 0.75 }),
  syn('arsenal', '🧰', 'Arsenal', { loaded: 30 }, '30 items loaded in your active slots: +25% damage', { add: 0.25 }),
  syn('full', '🏛️', 'Full Arsenal', { loaded: 60 }, 'All three stacks full (60 items): another +75% damage', { add: 0.75 }),
  syn('iron', '🫀', 'Iron Body', { pas: ['vigor', 'hide', 'mend'] }, 'Once per battle, get back up with half health', { revive: 0.5 }),
  syn('glass', '🍷', 'Glass Cannon', { pas: ['might', 'fortune', 'study'] }, '+60% damage', { add: 0.6 }),
];

// What monsters of the further lands can do.
const R_ABILITIES = {
  plated: { icon: '🪨', name: 'Plated', text: 'Hits do half until your combo reaches 10' },
  mending: { icon: '💚', name: 'Mending', text: 'Heals itself as the fight goes on' },
  fury: { icon: '😡', name: 'Fury', text: 'Misses hurt more the longer it lasts' },
  ward: { icon: '🔰', name: 'Ward', text: 'Now and then only Perfects get through' },
  bleed: { icon: '🩸', name: 'Bleed', text: 'A miss keeps hurting for 10 notes' },
  sapper: { icon: '🕳️', name: 'Sapper', text: 'A miss cuts 4 notes off your running actives' },
  quick: { icon: '⏩', name: 'Quick', text: 'Notes fall faster' },
  mist: { icon: '🌫️', name: 'Mist', text: 'Notes appear late' },
};
// Fruit on the trees around the world. Touch a ripe tree to eat one; it grows back.
const R_FRUITS = [
  { id: 'apple', icon: '🍎', name: 'Crisp Apple', text: 'Heals 60% of your health' },
  { id: 'banana', icon: '🍌', name: 'Zoom Banana', text: 'Walk 50% faster for 40 seconds' },
  { id: 'chili', icon: '🌶️', name: 'Fire Chili', text: '+60% damage in your next battle' },
  { id: 'coconut', icon: '🥥', name: 'Shell Coconut', text: 'Blocks 8 misses in your next battle' },
  { id: 'peach', icon: '🍑', name: 'Spirit Peach', text: 'Get back up once in your next battle' },
  { id: 'grape', icon: '🍇', name: 'Lucky Grapes', text: 'Much better drops from your next battle' },
  { id: 'cherry', icon: '🍒', name: 'Golden Cherry', text: 'A purse of gold' },
  { id: 'melon', icon: '🍈', name: 'Wise Melon', text: 'A big bite of experience' },
  { id: 'star', icon: '⭐', name: 'Starfruit', text: 'Echoes: every hit strikes once more in your next battle' },
];

// Items -------------------------------------------------------------
const R_ITEMS = {};
const item = o => (R_ITEMS[o.id] = o);
const RARITY = ['common', 'common', 'rare', 'rare', 'epic', 'epic', 'legendary'];
// gear sold in shops and found in chests: seven steps of each kind
const GEAR_LEVEL = [1, 6, 12, 18, 25, 33, 43];
const GEAR = {
  weapon: ['Wooden Spoon', 'Iron Ladle', 'Steel Santoku', 'Frost Cleaver', 'Candyforged Knife', 'Emberglass Blade', 'Starmetal Cleaver'],
  armor: ['Cotton Apron', 'Padded Apron', 'Leather Apron', 'Scale Apron', 'Quilted Frostcoat', 'Cinder Plate', 'Moonweave Coat'],
  charm: ['Bell Collar', 'Copper Tag', 'Silver Tag', 'Coral Charm', 'Crystal Charm', 'Comet Charm', 'Galaxy Charm'],
};
const ICON = { weapon: ['🥄', '🥄', '🔪', '🔪', '🗡️', '🗡️', '⚔️'], armor: ['👕', '🥼', '🦺', '🧥', '🧥', '🦺', '🥋'], charm: ['🔔', '🏷️', '🏷️', '🪸', '💠', '☄️', '🌌'] };
GEAR.weapon.forEach((name, i) => item({ id: 'weapon' + i, kind: 'weapon', name, icon: ICON.weapon[i], rarity: RARITY[i], level: GEAR_LEVEL[i], price: [40, 220, 600, 1400, 3000, 7000, 16000][i], buff: { atk: [0.06, 0.14, 0.24, 0.36, 0.5, 0.66, 0.85][i] } }));
GEAR.armor.forEach((name, i) => item({ id: 'armor' + i, kind: 'armor', name, icon: ICON.armor[i], rarity: RARITY[i], level: GEAR_LEVEL[i], price: [40, 200, 550, 1300, 2800, 6500, 15000][i], buff: { def: [4, 10, 18, 28, 42, 60, 84][i], hp: [10, 30, 60, 100, 160, 240, 360][i] } }));
GEAR.charm.forEach((name, i) => item({ id: 'charm' + i, kind: 'charm', name, icon: ICON.charm[i], rarity: RARITY[i], level: GEAR_LEVEL[i], price: [60, 250, 700, 1500, 3200, 7500, 17000][i], buff: { luck: 0.05 + i * 0.04, gold: 0.04 + i * 0.03 } }));
// treasures only chests hold
[['weapon', 'splitfork', 'Splitting Fork', '🔱', 2, { atk: 0.2, luck: 0.1 }], ['weapon', 'glasspin', 'Glass Rolling Pin', '🧻', 4, { atk: 0.6, def: -15 }], ['weapon', 'fishbone', 'Fishbone Saber', '🦴', 3, { atk: 0.4, gold: 0.1 }], ['weapon', 'whistle', 'Kettle Pike', '🫖', 5, { atk: 0.62, hp: 80 }],
  ['armor', 'potlid', 'Dented Pot Lid', '🍳', 1, { def: 16 }], ['armor', 'mitts', 'Oven Mitts', '🧤', 3, { def: 36, hp: 40 }], ['armor', 'shellmail', 'Eggshell Mail', '🥚', 4, { def: 30, hp: 200 }], ['armor', 'ghostcloak', 'Ghost Cloak', '🧣', 5, { def: 55, hp: 150, luck: 0.15 }],
  ['charm', 'acorn', 'Old Acorn', '🌰', 0, { hp: 40 }], ['charm', 'compass', 'Crumb Compass', '🧭', 2, { luck: 0.25 }], ['charm', 'coinbag', 'Fat Coin Pouch', '👛', 3, { gold: 0.35 }], ['charm', 'metronome', 'Tiny Metronome', '🕰️', 4, { atk: 0.15, heal: 0.3 }],
].forEach(([kind, id, name, icon, i, buff]) => item({ id, kind, name, icon, buff, rarity: RARITY[i + 1], level: GEAR_LEVEL[i], price: 0, sell: 150 * (i + 1) ** 2, chest: true }));
// medallions change how a battle goes
const medal = (id, icon, name, fx, rarity, price, text, extra = {}) => item({ id, kind: 'medal', icon, name, fx, rarity, level: 1, price, text, buff: {}, ...extra });
medal('m_plating', '🥉', 'Copper Medallion', 'plating', 'common', 500, 'The first 3 misses of a battle hurt half');
medal('m_locket', '📿', 'Rhythm Medallion', 'locket', 'rare', 1500, 'Every 40 notes without a miss: 3 extra hits');
medal('m_first', '🌅', 'Opener Medallion', 'first', 'rare', 1800, 'The first 15 hits of a battle deal double');
medal('m_thorns', '🌵', 'Thorn Medallion', 'thorns', 'rare', 2000, 'After a miss, the next hit deals 2 extra hits');
medal('m_sip', '🩸', 'Sip Medallion', 'sip', 'epic', 4000, 'Perfects heal a little');
medal('m_execute', '⚔️', 'Finishing Medallion', 'execute', 'epic', 6000, 'Foes under 10% health fall at once', { sold: 'black' });
medal('m_revive', '🪶', 'Second Helping Medallion', 'revive', 'legendary', 12000, 'Once per battle, stand back up', { sold: 'black' });
medal('m_frenzy', '💢', 'Frenzy Medallion', 'frenzy', 'legendary', 14000, '+25% damage while under half health', { sold: 'black' });
// food and drink: used in battle (E) or from the bag
const food = (id, icon, name, price, p, extra = {}) => item({ id, kind: 'food', icon, name, price, rarity: extra.rarity || 'common', level: 1, potion: p, buff: {}, text: [p.heal && `Heals ${p.heal}%`, p.power && `+${p.power}% damage for 10s`, p.endure && `misses hurt ${p.endure}% less for 10s`].filter(Boolean).join(', '), ...extra });
food('juice', '🧃', 'Health Juice', 30, { heal: 25 }); food('bigjuice', '🍹', 'Big Health Juice', 120, { heal: 55 }, { rarity: 'rare' });
food('tonic', '🧪', 'Power Tonic', 60, { power: 30 }); food('tea', '🫖', 'Endurance Tea', 60, { endure: 50 });
food('apple', '🍏', 'Golden Apple', 300, { heal: 40, power: 15 }, { rarity: 'epic' }); food('rootpie', '🥧', 'Root Pie', 90, { heal: 35, endure: 20 });
food('sushi', '🍣', 'Master Sushi', 700, { heal: 100 }, { rarity: 'epic', sold: 'black' }); food('dragonchili', '🌋', 'Dragon Chili', 900, { power: 80 }, { rarity: 'legendary', sold: 'black' });
food('donut', '🍩', 'Green Donut', 0, { heal: 15 }, { sell: 8 }); food('pudding', '🍮', 'Fox Pudding', 0, { power: 15 }, { sell: 12 }); food('cola', '🥤', 'Bat Cola', 0, { endure: 30 }, { sell: 14 });
// cores raise a class to its next tier
[2, 3, 4, 5].forEach((t, i) => item({ id: 'core' + t, kind: 'core', name: `Tier ${t} Core`, icon: ['🔷', '🟣', '🔶', '🌟'][i], rarity: ['common', 'rare', 'epic', 'legendary'][i], level: 1, price: [250, 900, 3000, 9000][i], buff: {}, text: `Raises a class to tier ${t}` }));
// every monster has its own material, every boss its own keepsake
R_MOBS.forEach(m => { m.mat = 'mat_' + m.id; const i = R_REGIONS.findIndex(r => r.id === m.region); item({ id: m.mat, kind: 'material', name: m.loot, icon: '🧩', rarity: i < 4 ? 'common' : i < 8 ? 'rare' : 'epic', level: 1, price: 0, sell: 3 + i * 3, buff: {}, text: `Dropped by ${m.name}. Used to evolve classes.` }); });
const KEEP = [
  ['Sprout Crown', '🌱', 'charm', { hp: 30, luck: 0.1 }], ['Toadstool Hat', '🍄', 'armor', { def: 14, hp: 60 }], ['Tidemaw Tooth', '🦷', 'weapon', { atk: 0.3 }], ['Baron’s Carrot Lance', '🥕', 'weapon', { atk: 0.42 }],
  ['Sensei’s Headband', '🎗️', 'charm', { atk: 0.18, def: 10 }], ['Glacier Robe', '🧊', 'armor', { def: 46, hp: 170 }], ['Taffy Whip', '🍬', 'weapon', { atk: 0.6, heal: 0.2 }], ['Oven Door Shield', '🚪', 'armor', { def: 70, hp: 260 }],
  ['Drake Fang Cleaver', '🐉', 'weapon', { atk: 0.82 }], ['Moon Mantle', '🌙', 'armor', { def: 90, hp: 380, luck: 0.15 }], ['The Golden Spoon', '🏆', 'weapon', { atk: 1.1, gold: 0.3 }],
  ['Carp Coin', '🪙', 'charm', { gold: 0.5 }], ['Echo Earring', '🦻', 'charm', { luck: 0.3, heal: 0.2 }], ['Sunegg Amulet', '☀️', 'charm', { hp: 120, atk: 0.1 }], ['Silent Edge', '🗡️', 'weapon', { atk: 0.55, luck: 0.15 }],
  ['Heart of Sugar', '💝', 'charm', { hp: 180, heal: 0.4 }], ['Obsidian Plate', '🪨', 'armor', { def: 100, hp: 220 }], ['Whale Song Shell', '🐚', 'charm', { atk: 0.3, def: 25 }], ['First Chef’s Knife', '✨', 'weapon', { atk: 1.3, def: 30, luck: 0.2 }],
];
R_BOSSES.forEach((b, i) => { const [name, icon, kind, buff] = KEEP[i]; b.keep = 'keep_' + b.id; item({ id: b.keep, kind, name, icon, buff, rarity: i > 8 ? 'legendary' : 'epic', level: R_REGIONS.find(r => r.id === b.region).level, price: 0, sell: 400 + i * 150, text: `Kept from ${b.name}` }); });
// things that only the sky brings
item({ id: 'bluestar', kind: 'material', name: 'Blue Star', icon: '💫', rarity: 'legendary', level: 1, price: 0, sell: 900, buff: {}, text: 'Falls on Blue Moon nights. Shopkeepers pay well.' });
item({ id: 'bloodtear', kind: 'material', name: 'Blood Tear', icon: '🔻', rarity: 'epic', level: 1, price: 0, sell: 300, buff: {}, text: 'Dropped on Blood Moon nights.' });

// People. role: shop, forge, potion, healer, elder, quest, black
const R_NPCS = [
  { id: 'elder', region: 'town', role: 'elder', name: 'Elder Miso', col: '#d9d0c0', line: 'The pantry spirits have run wild. Go wherever you like, but far lands bite. Change your gear at a Station and your class at a Class Chest; every land has both. Monsters wait where they are: walk up and choose Fight when you want to, then keep the beat. Walls with a hairline crack hide things.' },
  { id: 'shop', region: 'town', role: 'shop', name: 'Grocer Bean', col: '#f2a65a', line: 'Everything a young chef needs.' },
  { id: 'forge', region: 'town', role: 'forge', name: 'Smith Anko', col: '#8a8f9c', line: 'Bring me cores and materials and I will raise your class.' },
  { id: 'potion', region: 'town', role: 'potion', name: 'Brewer Yuzu', col: '#f2d85a', line: 'Sip before you regret it.' },
  { id: 'healer', region: 'town', role: 'healer', name: 'Nurse Mochi', col: '#ffffff', line: 'All patched up!' },
  { id: 'black', region: 'town', role: 'black', name: 'The Night Peddler', col: '#3a2f55', line: 'You did not see me.' },
  ...[['meadow', 'Farmer Pip', '#c98a5a'], ['meadow', 'Little Nori', '#4a4a4a'], ['hollow', 'Forager Sen', '#8fbf8f'], ['hollow', 'Old Shiitake', '#b98a6a'], ['tide', 'Fisher Kai', '#6fa8dc'], ['tide', 'Diver Umi', '#4fd0c0'], ['savanna', 'Ranger Tama', '#d9b85e'], ['savanna', 'Nomad Sora', '#c97a4a'],
    ['dojo', 'Master Kuro', '#2f2f3a'], ['dojo', 'Student Hana', '#f29ab8'], ['frost', 'Hermit Yuki', '#e8eef8'], ['frost', 'Scout Rin', '#9fd6ee'], ['candy', 'Confectioner Ume', '#ff9bc8'], ['candy', 'Lost Kitten', '#ffd0a0'], ['woods', 'Night Watch Tora', '#d98a3a'], ['woods', 'Widow Shio', '#a8a0b8'],
    ['grill', 'Charcoal Gen', '#6b4a45'], ['grill', 'Fire Dancer Aka', '#e8604a'], ['moon', 'Astronomer Tsuki', '#b9a4ff'], ['moon', 'Sailor Hoshi', '#7d8fd1'], ['larder', 'The Last Cook', '#8a6ab8'], ['larder', 'Archivist Kome', '#c8c0a8'],
  ].map(([region, name, col], i) => ({ id: 'q' + i, region, role: 'quest', name, col, quest: i })),
];
if (typeof module !== 'undefined') module.exports = { R_REGIONS, R_MOBS, R_BOSSES, R_CLASSES, R_EVOLVE, R_RELICS, R_ITEMS, R_NPCS, R_ACTIVES, R_PASSIVES, R_SIGS, R_SYNERGIES, R_ABILITIES, R_FRUITS, ACTIVE_MAX, PASSIVE_MAX, STACK_MAX, DROP_COUNT };
