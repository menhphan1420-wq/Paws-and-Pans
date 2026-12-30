// Artifacts: permanent buffs, found by doing a secret chain of actions.
// A chain only watches its own kinds of action, so unrelated taps in between do not break it.
const ARTIFACTS = [
  { id: 'whisker', keeper: 'luna', icon: '🌙', name: 'Moonlit Whisker', buff: { coins: 0.05 }, text: '+5% dish coins',
    hint: 'Greet the moon three times, then let the chef know.', chain: ['hero:moon', 'hero:moon', 'hero:moon', 'hero:chef'] },
  { id: 'fork', keeper: 'tabby', icon: '🔱', name: "Tamer's Fork", buff: { damage: 0.05 }, text: '+5% damage to monsters',
    hint: 'Call the runaway food in the market picture by name, from the far end back.', chain: ['hero:pepper', 'hero:mush', 'hero:egg', 'hero:fish'] },
  { id: 'ladle', keeper: 'biscuit', icon: '🥄', name: "Grandma's Ladle", buff: { heart: 0.5 }, text: '50% chance of +1 heart per dish',
    hint: 'Her menu never changed: something warm, something stacked, something fluffy.', chain: ['cook:soup', 'cook:pancake', 'cook:omelet'] },
  { id: 'baton', keeper: 'patches', icon: '🎼', name: "Conductor's Baton", buff: { heal: 0.5 }, text: 'Slightly stronger combo healing',
    hint: 'Knock on the title three times, then mix the music, then make it stay.', chain: ['ui:title', 'ui:title', 'ui:title', 'ui:shuffle', 'ui:repeat'] },
  { id: 'bell', keeper: 'snow', icon: '🔔', name: 'Nine-Lives Bell', buff: { hp: 15 }, text: '+15 max health',
    hint: 'Even the best chefs stop to breathe. Three breaths, one after another.', chain: ['play:pause', 'play:resume', 'play:pause', 'play:resume', 'play:pause', 'play:resume'] },
  { id: 'clover', keeper: 'king', icon: '🍀', name: 'Seven-Leaf Clover', buff: { luck: 0.5, find: 0.05 }, text: 'A few more golden bites and shiny dishes, +5% bonus ingredients',
    hint: 'Climb every step of difficulty in order, then jump back to the bottom.', chain: ['level:easy', 'level:normal', 'level:hard', 'level:extreme', 'level:hell', 'level:xtra', 'level:easy'] },
  { id: 'lid', keeper: 'soot', icon: '🛡️', name: 'Guardian Pot Lid', buff: { guard: 0.07 }, text: 'Misses hurt 7% less',
    hint: 'A good day: win a minigame, cook a meal, win a fight. In that order.', chain: ['deed:game', 'deed:cook', 'deed:fight'] },
  { id: 'paw', keeper: 'mochi', icon: '🐾', name: 'Golden Paw', buff: { find: 0.07 }, text: '+7% bonus ingredient chance',
    hint: 'Serve your first, second and third friends, in the order they sit in the Kitchen.', chain: ['for:mochi', 'for:soot', 'for:biscuit'] },
  { id: 'scarf', keeper: 'mochi', icon: '🧣', name: 'Cozy Scarf', buff: { hp: 8 }, text: '+8 max health',
    hint: 'Be a good friend: ask how someone is, then what they love to eat, then about themselves.', chain: ['ask:how', 'ask:food', 'ask:you'] },
  { id: 'candle', keeper: 'soot', icon: '🕯️', name: 'Night Candle', buff: { guard: 0.03 }, text: 'Misses hurt 3% less',
    hint: 'On the market picture: a mushroom, the moon, then a mushroom again.', chain: ['hero:mush', 'hero:moon', 'hero:mush'] },
  { id: 'cookbook', keeper: 'biscuit', icon: '📖', name: 'Crumb-Stained Cookbook', buff: { coins: 0.02 }, text: '+2% dish coins',
    hint: 'Read the Cookbook, go back to your friends, then read the Cookbook again.', chain: ['tab:book', 'tab:menu', 'tab:book'] },
  { id: 'hat', keeper: 'tabby', icon: '🎩', name: 'Alley Top Hat', buff: { damage: 0.03 }, text: '+3% damage to monsters',
    hint: 'Window-shop from the top down: hats, then face, then neck, then aprons.', chain: ['stab:hat', 'stab:face', 'stab:neck', 'stab:apron'] },
  { id: 'gem', keeper: 'snow', icon: '💎', name: 'Polished Gem', buff: { find: 0.03 }, text: '+3% bonus ingredient chance',
    hint: 'Talk with the grumpy one, then the elegant one, then the grumpy one again.', chain: ['talk:king', 'talk:snow', 'talk:king'] },
  { id: 'star', keeper: 'luna', icon: '⭐', name: 'Pocket Star', buff: { luck: 0.25 }, text: 'A touch more golden bites and shiny dishes',
    hint: 'Put out all the lanterns twice, with no other minigame win in between.', chain: ['won:lights', 'won:lights'] },
  { id: 'record', keeper: 'patches', icon: '💿', name: 'Lucky Record', buff: { heal: 0.25 }, text: 'A touch more combo healing',
    hint: 'On the music player: skip ahead twice, go back once, then skip ahead again.', chain: ['skip:next', 'skip:next', 'skip:prev', 'skip:next'] },
  { id: 'crown', keeper: 'king', icon: '👑', name: 'Pastime Crown', buff: { hp: 5, coins: 0.02 }, text: '+5 max health, +2% dish coins',
    hint: 'Win the new pastimes in a row: the secret recipe, four in a row, the picture puzzle, then the snack trail.', chain: ['won:recipe', 'won:four', 'won:picture', 'won:snake'] },
  { id: 'spoon', keeper: 'mochi', icon: '🥢', name: 'Twin Chopsticks', buff: { hp: 3 }, text: '+3 max health',
    hint: 'Check your Goals, peek at the Cookbook, then check your Goals again.', chain: ['tab:goals', 'tab:book', 'tab:goals'] },
  { id: 'shell', keeper: 'soot', icon: '🐚', name: 'Quiet Shell', buff: { guard: 0.01 }, text: 'Misses hurt 1% less',
    hint: 'Empty your paws: take off three items, one right after another.', chain: ['equip:off', 'equip:off', 'equip:off'] },
  { id: 'jam', keeper: 'biscuit', icon: '🍯', name: 'Secret Jam', buff: { coins: 0.01 }, text: '+1% dish coins',
    hint: 'Peek inside your bag three times. There might be a snack.', chain: ['inv:open', 'inv:open', 'inv:open'] },
  { id: 'string', keeper: 'tabby', icon: '🧶', name: 'Red String', buff: { damage: 0.01 }, text: '+1% damage to monsters',
    hint: 'Flip through your loadouts: second, third, then back to the first.', chain: ['load:2', 'load:3', 'load:1'] },
  { id: 'feather', keeper: 'snow', icon: '🪶', name: 'White Feather', buff: { find: 0.01 }, text: '+1% bonus ingredient chance',
    hint: 'From the very top of the stairs to the very bottom, and straight back up.', chain: ['level:xtra', 'level:easy', 'level:xtra'] },
  { id: 'lantern', keeper: 'luna', icon: '🏮', name: 'Tiny Lantern', buff: { luck: 0.1 }, text: 'A tiny bit more golden bites and shiny dishes',
    hint: 'On the market picture: the moon, a fish, then the moon again.', chain: ['hero:moon', 'hero:fish', 'hero:moon'] },
  { id: 'pick', keeper: 'patches', icon: '🎸', name: 'Old Guitar Pick', buff: { heal: 0.1 }, text: 'A tiny bit more combo healing',
    hint: 'On the music player, take turns: repeat, shuffle, repeat, shuffle.', chain: ['ui:repeat', 'ui:shuffle', 'ui:repeat', 'ui:shuffle'] },
  { id: 'seal', keeper: 'king', icon: '📜', name: 'Royal Seal', buff: { hp: 3 }, text: '+3 max health',
    hint: 'Master the latest pastimes in a row: paint, lanterns, spice jars, then the royal board.', chain: ['won:flood', 'won:pipes', 'won:jars', 'won:reversi'] },
];
const chainLog = {};
// Records one action and returns the artifacts it just completed.
function chainStep(event, owned) {
  const found = [];
  for (const a of ARTIFACTS) {
    const kind = event.split(':')[0];
    if (owned.includes(a.id) || !a.chain.some(e => e.split(':')[0] === kind)) continue;
    const log = chainLog[a.id] || (chainLog[a.id] = []);
    log.push(event);
    if (log.length > a.chain.length) log.shift();
    if (log.length === a.chain.length && log.every((e, i) => e === a.chain[i])) { found.push(a); delete chainLog[a.id]; }
  }
  return found;
}
// ---- the clear version of a riddle: the chain written out as plain steps ----
const HERO_NAMES = { moon: 'the moon', chef: 'your chef', pepper: 'the carrot', mush: 'the mushroom', egg: 'the egg', fish: 'the fish' };
const STEP_WORDS = {
  'ui:title': 'Tap the “Paws & Pans” title', 'ui:shuffle': 'Press 🔀 on the music player', 'ui:repeat': 'Press 🔁 on the music player',
  'skip:next': 'Press ⏭ on the music player', 'skip:prev': 'Press ⏮ on the music player',
  'play:pause': 'Pause during a fight or a meal', 'play:resume': 'Resume',
  'deed:game': 'Win any minigame', 'deed:cook': 'Finish cooking a dish', 'deed:fight': 'Win a fight',
  'ask:how': 'Talk to a friend: “How are you?”', 'ask:food': 'Ask: “What do you love to eat?”', 'ask:you': 'Ask: “Tell me about yourself”',
  'tab:book': 'Kitchen: open the Cookbook tab', 'tab:menu': 'Kitchen: open the Friends tab', 'tab:goals': 'Kitchen: open the Goals tab',
  'stab:hat': 'Shop: open the Hats tab', 'stab:face': 'Shop: open the Face tab', 'stab:neck': 'Shop: open the Neck tab', 'stab:apron': 'Shop: open the Aprons tab',
  'equip:off': 'Inventory: take off something you are wearing', 'inv:open': 'Open the Inventory',
  'load:1': 'Inventory: pick loadout 1', 'load:2': 'Inventory: pick loadout 2', 'load:3': 'Inventory: pick loadout 3',
};
function stepText(event, names) {
  if (STEP_WORDS[event]) return STEP_WORDS[event];
  const [kind, id] = event.split(':');
  if (kind === 'hero') return `Home screen picture: tap ${HERO_NAMES[id]}`;
  if (kind === 'level') return `Home screen: choose ${id[0].toUpperCase() + id.slice(1)}`;
  if (kind === 'cook') return `Cook ${names.dish(id)}`;
  if (kind === 'for') return `Serve any dish to ${names.cat(id)}`;
  if (kind === 'talk') return `Press 💬 Talk under ${names.cat(id)}`;
  if (kind === 'won') return `Win ${names.game(id)}`;
  return event;
}
// numbered steps, with back-to-back repeats folded together
function clearSteps(a, names) {
  const c = a.chain, out = [];
  for (let size = 2; size <= c.length / 2; size++) // the same few actions over and over
    if (c.length % size === 0 && new Set(c.slice(0, size)).size > 1 && c.every((e, i) => e === c[i % size]))
      return [...c.slice(0, size).map(e => stepText(e, names)), `Do those ${size} steps ${c.length / size} times in all`];
  for (let i = 0, n; i < c.length; i += n) {
    for (n = 1; c[i + n] === c[i]; n++);
    out.push(stepText(c[i], names) + (n > 1 ? ` ×${n}` : ''));
  }
  return out;
}
if (typeof module !== 'undefined') module.exports = { ARTIFACTS, chainStep, clearSteps };
