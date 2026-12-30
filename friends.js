// Who the eight friends are: how they talk while you cook, what they say at the table and in the Talk screen,
// and which artifact secret each one keeps. Keyed by id, so the personality stays when the character theme changes.
// In lines: {s} the animal's sound, {d} favorite dish, {n} own name.
const SOUNDS = { cat: 'Purr', dog: 'Woof', bunny: 'Boing', panda: 'Mmm', fox: 'Yip', penguin: 'Honk', frog: 'Ribbit', bear: 'Grrm' };
const PEOPLE = {
  mochi: { trait: 'The sweetheart', color: '#ff8fb8',
    about: ['I like warm kitchens, soft blankets and people who hum while they cook.', 'I save the first bite for whoever cooked. You can have it!'],
    hello: ['{s}! You came to see me!', 'Hi hi! I saved you the warm spot.', 'There you are. I was just thinking about you!'],
    fine: 'So cozy. A full tummy and good company.', hungry: 'My tummy is making little noises... could we cook?', close: 'Better now. You feel like home, you know.',
    food: '{d}! It is soft and warm, like a nap you can eat.',
    stories: ['When I was tiny, I got lost in the market. A chef gave me an egg and walked me home.', 'I tried to cook once. The pan and I are not speaking.', 'I think every meal tastes better when someone waits for you to sit down.'],
    start: ['I am so excited!', 'You can do it!'], good: ['That smells lovely!', 'You are amazing!', 'Ooh, like magic!'], miss: ['It is okay!', 'Oopsie. Keep going!'], gold: ['So shiny! ♥'], stir: ['Stir it gently...'], flip: ['Flip! Wheee!'],
    love: '{s}! My favorite! I love you!', great: 'So, so good!', ok: 'Thank you for cooking for me.', bad: 'It is a little funny... but you made it for me!',
    secretWait: 'I do know a little secret... serve me something nice and I will whisper it.', secretTell: 'Because you fed me so well, here is my secret.' },
  soot: { trait: 'The shy night owl', color: '#9b8ad8',
    about: ['...I like corners. And nights. Nobody looks at you at night.', 'I am good at finding hidden things. Mines, mostly.'],
    hello: ['...oh. It is you. Good.', '...hi.', 'I was not hiding. I was... sitting privately.'],
    fine: '...okay. Quiet. I like quiet.', hungry: '...a bit hungry. You do not have to. But... maybe?', close: 'Honestly? Glad you are here. Do not tell anyone.',
    food: '...{d}. Small pieces. I can eat them in my corner.',
    stories: ['...I used to eat only after everyone left. Then you left a plate by the door.', 'I count the lanterns when I cannot sleep. There are never the same number.', '...you are the first one I talk this much with.'],
    start: ['...I will watch.', '...no pressure.'], good: ['...wow.', '...you are good at this.', '...nice.'], miss: ['...I did not see that.', '...happens to me too.'], gold: ['...it glows.'], stir: ['...round and round.'], flip: ['...careful...'],
    love: '...you remembered. {s}.', great: '...really good.', ok: '...thanks.', bad: '...I will still eat it. For you.',
    secretWait: '...there is something I saw one night. Cook for me, properly. Then maybe.', secretTell: '...come closer. Nobody else can hear this.' },
  biscuit: { trait: 'The bottomless foodie', color: '#ffa94a',
    about: ['I have three hobbies: eating, smelling food, and thinking about eating.', 'I rate every dish out of ten. Most get eleven.'],
    hello: ['{s}! Is it snack time? It feels like snack time!', 'You smell like onions. Amazing. Hello!', 'CHEF! My favorite person with a stove!'],
    fine: 'Full! Which means I can start thinking about the next one.', hungry: 'STARVING. I have not eaten in almost twelve whole minutes.', close: 'Great! My best friend can cook. I planned this well.',
    food: '{d}! I would swim in it. I have tried.',
    stories: ['My grandmother cooked the same three things her whole life. Perfectly.', 'I once followed a smell across the whole town. It was worth it.', 'I keep a crumb from every great meal. My bed is very crunchy.'],
    start: ['Oh boy oh boy!', 'I am ready! Is it ready?'], good: ['That sizzle!!', 'My mouth is watering!', 'Chef genius!'], miss: ['Do not drop it!!', 'The food! Save the food!'], gold: ['A golden bite! MINE!'], stir: ['Stir! Stir! Stir!'], flip: ['Higher! No, lower!'],
    love: 'ELEVEN OUT OF TEN!', great: 'Ten out of ten! Seconds?', ok: 'Seven out of ten. Still ate the plate.', bad: 'Four out of ten. I finished it anyway.',
    secretWait: 'A food secret? A real one? Cook for me first. My memory works on a full stomach.', secretTell: 'Mmm. Full stomach, sharp memory. Listen!' },
  tabby: { trait: 'The street-smart rival', color: '#8fb4d9',
    about: ['I know every alley, every roof and every fish seller.', 'Bet you cannot keep a combo longer than I can stare.'],
    hello: ['Well, look who finally showed up.', 'Yo, chef. Still standing?', 'Heh. Missed me, huh?'],
    fine: 'Never better. Do not get mushy on me.', hungry: 'Could eat. I am not asking. ...Okay, I am asking.', close: 'Fine, you are alright. You are on my short list now.',
    food: '{d}. Hot, off the stick, no fuss.',
    stories: ['First rule of the alley: never trust food that runs away from you.', 'I knew those runaway ingredients were trouble when a carrot winked at me.', 'I used to eat alone on roofs. The view is good. The company here is better.'],
    start: ['Show me what you got.', 'Do not choke, chef.'], good: ['Not bad!', 'Okay, showoff.', 'Heh, nice hands.'], miss: ['Ha! Saw that.', 'My kitten cousin does it better.'], gold: ['Dibs on the gold one.'], stir: ['Put your arm into it!'], flip: ['Catch it, catch it!'],
    love: '...Alright. That was perfect. You win.', great: 'Pretty good. Do not let it go to your head.', ok: 'Edible. Barely counts.', bad: 'I have had better out of a bin.',
    secretWait: 'Information is not free, chef. A good meal is the price.', secretTell: 'Paid in full. Here is what I know.' },
  snow: { trait: 'The elegant perfectionist', color: '#bfe9ff',
    about: ['I brush twice before breakfast. Standards matter.', 'I enjoy patience, quiet breathing and things that fit together neatly.'],
    hello: ['Good day. Your apron is slightly crooked.', 'Ah, you are here. How punctual.', 'Welcome. Do wipe your paws.'],
    fine: 'Composed, thank you.', hungry: 'A lady does not say she is famished. She looks at the stove. Meaningfully.', close: 'Rather wonderful, actually. Your visits are the best part of it.',
    food: '{d}, arranged nicely. Presentation is half the flavor.',
    stories: ['I once sent back a saucer because it did not match. I was two months old.', 'My family is very proper. None of them can cook.', 'I practice calm: breathe, pause, carry on. You should try it between songs.'],
    start: ['With care, please.', 'I expect excellence.'], good: ['Exquisite technique.', 'Now that is grace.', 'Bravo.'], miss: ['Oh dear.', 'Composure, chef.'], gold: ['How radiant!'], stir: ['Even circles, please.'], flip: ['Elegantly...'],
    love: 'Flawless. I may shed one tiny tear.', great: 'Very refined indeed.', ok: 'Acceptable, with practice.', bad: 'We shall never speak of this plate.',
    secretWait: 'One shares confidences over a well-made meal, not before.', secretTell: 'You have excellent manners. I will share a confidence.' },
  luna: { trait: 'The stargazer', color: '#c9a6ff',
    about: ['I talk to the moon. She mostly listens.', 'Dreams, lanterns and little lights. That is my whole list.'],
    hello: ['The stars said you would come. Or it was the smell of dinner.', 'Hello, traveler of the kitchen.', 'Oh... I was halfway inside a dream.'],
    fine: 'Floating nicely, thank you.', hungry: 'My tummy has a hole the shape of a crescent.', close: 'Bright. Some people are like lanterns, and you are one.',
    food: '{d}. It looks like a sunset you can keep.',
    stories: ['The moon over the market is older than every recipe.', 'I once tried to catch a lantern light. It is still in my left ear.', 'If you wake very early, the stars yawn. Truly.'],
    start: ['The stars are watching.', 'Cook under a kind sky.'], good: ['Stardust!', 'Your paws are dancing.', 'A lovely constellation.'], miss: ['A cloud passed by.', 'Even comets wobble.'], gold: ['A falling star! Wish!'], stir: ['Spin like a galaxy...'], flip: ['To the moon!'],
    love: 'It tastes like a wish that came true.', great: 'Warm as a lantern.', ok: 'A quiet little meal. Nice.', bad: 'Perhaps Mercury was in the soup.',
    secretWait: 'The moon told me something. Warm me up with a meal and I will remember it.', secretTell: 'Now I remember what the moon said.' },
  patches: { trait: 'The kitchen musician', color: '#ffd24a',
    about: ['Everything has a beat. Chopping, stirring, snoring.', 'I want to start a band: you on pans, me on everything else.'],
    hello: ['La la... oh! My favorite drummer!', 'Heyyy! You are right on the beat.', 'One, two, three, {s}!'],
    fine: 'In tune and in a good mood!', hungry: 'My stomach is playing bass. Very loudly.', close: 'Fantastic. We are a duet now, no take-backs.',
    food: '{d}! It goes crunch-sizzle-yum, in four-four time.',
    stories: ['I learned rhythm from rain on the fish stall roof.', 'A song stuck on repeat is not a problem. It is a lifestyle.', 'I once shuffled my whole nap schedule. Never again.'],
    start: ['A one, a two...', 'Drop the beat, chef!'], good: ['What a groove!', 'On the beat!', 'Encore!'], miss: ['Off key!', 'Skip in the record!'], gold: ['Cymbal crash!'], stir: ['Swirl solo!'], flip: ['Big finish!'],
    love: 'A standing ovation! {s}!', great: 'That one had rhythm.', ok: 'Nice demo. Try another take.', bad: 'Ouch. Somebody retune the pot.',
    secretWait: 'I know a secret song. Feed the artist first!', secretTell: 'Full artist, open mouth. Here goes.' },
  king: { trait: 'The grumpy nobleman', color: '#e8c04a',
    about: ['I am Sir {n}, keeper of the sunniest cushion.', 'I enjoy difficult challenges, chiefly watching others attempt them.'],
    hello: ['Hmph. You may approach.', 'You again. Acceptable.', 'State your business, cook. Preferably dinner.'],
    fine: 'Tolerable. Which is high praise.', hungry: 'This is an outrage. My bowl has echoes.', close: 'Hmph. If you must know... the days are less dull with you in them.',
    food: 'A {d}. The whole thing. Nothing less befits me.',
    stories: ['In my youth I conquered every level of the pantry stairs, from lowest to highest.', 'I was not always grumpy. I was once merely disappointed.', 'Between us: I practise saying thank you. It is going poorly.'],
    start: ['Impress me.', 'Do not waste my time.'], good: ['Hmm. Adequate.', 'Hm! Continue.', '...rather good.'], miss: ['Clumsy!', 'My word.'], gold: ['Gold. As I deserve.'], stir: ['With dignity!'], flip: ['Not on the floor!'],
    love: '...Magnificent. You saw nothing.', great: 'Hmph. Well done.', ok: 'I have eaten worse. Once.', bad: 'Take it away. After I finish.',
    secretWait: 'Royal secrets are for those who serve royally.', secretTell: 'Very well. You have earned a royal secret.' },
};

const personOf = id => PEOPLE[id];
const soundOf = c => SOUNDS[c.species || 'cat'];
const fill = (line, c) => line.replaceAll('{s}', soundOf(c)).replaceAll('{d}', DISHES.find(d => d.id === c.likes).name.toLowerCase())
  .replaceAll('{n}', c.name.replace(/^Sir /, '')).replace(/^./, m => m.toUpperCase());
const any = list => list[Math.floor(Math.random() * list.length)];
const secretsOf = id => ARTIFACTS.filter(a => a.keeper === id);

// ---- while cooking: a speech bubble next to the diner ----
function cookSay(r, kind) {
  const now = performance.now(), strong = kind === 'miss' || kind === 'gold' || kind === 'stir' || kind === 'flip';
  if (r.say && now - r.say.at < (strong ? 800 : 2200)) return;
  r.say = { text: fill(any(personOf(r.cat.id)[kind]), r.cat), at: now };
}
function wrapText(s, width) {
  const lines = [''];
  for (const word of s.split(' ')) {
    const next = lines.at(-1) ? lines.at(-1) + ' ' + word : word;
    if (g.measureText(next).width > width && lines.at(-1)) lines.push(word); else lines[lines.length - 1] = next;
  }
  return lines;
}
// centred on x, bottom edge at y, with a tail pointing toward tailX
function speech(s, x, y, width, tailX, size = 14) {
  g.font = `700 ${size}px ${FONT}`;
  const lines = wrapText(s, width - 18), w = Math.min(width, Math.max(...lines.map(l => g.measureText(l).width)) + 22), h = lines.length * (size + 3) + 12;
  const tx = Math.max(x - w / 2 + 14, Math.min(x + w / 2 - 14, tailX));
  box(x - w / 2, y - h, w, h, 12, '#fff', 2.5);
  poly([[tx - 7, y - 1.5], [tx + 8, y + 10], [tx + 7, y - 1.5]], '#fff', 2.5); box(tx - 8, y - 5, 16, 4, 0, '#fff', 0);
  lines.forEach((l, i) => text(l, x, y - h + 7 + (i + 1) * (size + 3) - 4, size, INK, 'center', false));
}
// little signs of personality drawn around a head at (x, y) with head size s
function quirk(id, x, y, s, ms) {
  const u = calm ? 0.3 : (ms / 1400) % 1, sway = calm ? 0 : Math.sin(ms / 300);
  if (id === 'mochi') text('♥', x - s * 1.5, y - s * 0.4 - u * s, s * 0.7, '#ff8fb8');
  else if (id === 'soot') text('…', x - s * 1.5, y - s * 0.6, s * 0.95, '#c9b8ff');
  else if (id === 'biscuit') oval(x + s * 0.3, y + s * (0.7 + u * 0.45), s * 0.09, s * (0.1 + u * 0.08), '#9fdcff', 1.2);
  else if (id === 'tabby') { for (const d of [0, 1]) stroke([[x + s * (1.05 + d * 0.25), y - s * (0.9 - d * 0.1)], [x + s * (1.3 + d * 0.25), y - s * (1.25 - d * 0.1)]], '#ff6f7d', s * 0.1); }
  else if (id === 'snow') for (const [dx, dy, k] of [[-1.35, -0.7, 0], [1.35, -0.2, 2], [0.9, -1.35, 4]]) text('✦', x + dx * s, y + dy * s, s * (0.32 + 0.14 * Math.sin(ms / 250 + k)), '#dff6ff');
  else if (id === 'luna') for (const k of [0, 2.1, 4.2]) { const a = (calm ? 0 : ms / 900) + k; text('★', x + Math.cos(a) * s * 1.5, y - s * 0.3 + Math.sin(a) * s * 0.6, s * 0.36, '#ffe27a'); }
  else if (id === 'patches') { text('♪', x - s * 1.4, y - s * 0.6 + sway * 3, s * 0.7, '#ffd24a'); text('♫', x + s * 1.4, y - s * 0.9 - sway * 3, s * 0.6, '#8fe9ff'); }
  else if (id === 'king') poly([[x - s * 0.45, y - s * 0.9], [x - s * 0.52, y - s * 1.55], [x - s * 0.2, y - s * 1.2], [x, y - s * 1.65], [x + s * 0.2, y - s * 1.2], [x + s * 0.52, y - s * 1.55], [x + s * 0.45, y - s * 0.9]], '#ffd24a', 2);
}
const tastes = (c, stars, love) => fill(personOf(c.id)[love && stars > 1 ? 'love' : stars === 3 ? 'great' : stars === 2 ? 'ok' : 'bad'], c);

// ---- artifact secrets: only the keeper can tell you, after a good meal ----
// save.hints[id]: true once the riddle is told, 2 once the keeper has spelled it out
const hintNames = { dish: id => DISHES.find(d => d.id === id).name, cat: id => CATS.find(c => c.id === id).name, game: id => GAMES[id].name };
const stepsHtml = a => `<ol class="steps">${clearSteps(a, hintNames).map(t => `<li>${t}</li>`).join('')}</ol>`;
function learnSecret(c, stars) {
  if (stars < 2) return '';
  const left = secretsOf(c.id).filter(a => !save.arts.includes(a.id));
  // cooking again first explains a riddle already told, then moves on to the next secret
  const vague = left.find(a => save.hints[a.id] && save.hints[a.id] !== 2), a = vague || left.find(a => !save.hints[a.id]); // one per meal
  if (!a) return '';
  save.hints[a.id] = vague ? 2 : true;
  return `<div class="secret"><b>💬 ${c.name}:</b> ${vague ? 'Still puzzled? Listen, step by step.' : fill(personOf(c.id).secretTell, c)}<br><i>“${a.hint}”</i>${vague ? stepsHtml(a) : '<br><small>Cook for me again and I will spell it out.</small>'}<br><small>Added to Artifacts.</small></div>`;
}

// ---- the Talk screen ----
let talk = null;
function openTalk(id) {
  run = null; const c = CATS.find(c => c.id === id);
  talk = { cat: c, story: 0, at: performance.now(), line: '' }; cat = c;
  act('talk:' + id);
  panel('talk');
  $('tname').textContent = c.name;
  say(fill(any(personOf(id).hello), c));
}
function say(line) {
  const c = talk.cat;
  talk.line = line; talk.at = performance.now();
  $('tline').innerHTML = `<span>${line}</span>`;
  $('tline').parentNode.scrollTop = 0; // the buttons are below, so bring the answer back into view
  $('ttrait').textContent = `${personOf(c.id).trait} · friendship ${level_(c.id)} · ♥ ${save.hearts[c.id] % 5}/5`;
}
function reply(what) {
  const c = talk.cat, p = personOf(c.id), lv = level_(c.id);
  act('ask:' + what);
  if (what === 'code') {
    if (lv < FRIEND_NEEDED) return say(`A code? Maybe, when we are better friends. Cook for me a few more times. (friendship ${lv}/${FRIEND_NEEDED})`);
    if (save.gifts.includes(c.id)) return say(fill('You already used my code. I hope you like the present! {s}!', c));
    const code = codeOf(save, c.id); persist();
    say(`Only for you: <b style="white-space:nowrap">${arrows(code)}</b><br>Put it in Settings → Secret code.`);
  } else if (what === 'how') {
    const h = save.hungry[c.id];
    say(h ? fill(p.hungry, c) + ` I keep thinking about ${DISHES.find(d => d.id === h.dish).name.toLowerCase()}.` : fill(lv >= 2 ? p.close : p.fine, c));
  } else if (what === 'food') {
    const last = save.lastMeal[c.id];
    say(fill(p.food, c) + (last ? ` Your last one, the ${DISHES.find(d => d.id === last.dish).name.toLowerCase()}? ${tastes(c, last.stars, last.dish === c.likes)}` : ''));
  } else if (what === 'you') {
    // the deeper stories open up as the friendship grows
    const open = [...p.about, ...p.stories.slice(0, Math.min(p.stories.length, 1 + lv))];
    say(fill(open[talk.story++ % open.length], c) + (talk.story === open.length && open.length < p.about.length + p.stories.length ? ' (Cook for me more and I will tell you more.)' : ''));
  } else if (what === 'secret') {
    const left = secretsOf(c.id).filter(a => !save.arts.includes(a.id)), told = left.filter(a => save.hints[a.id]);
    if (!left.length) say(fill('You found everything I knew about! My secrets did their job.', c));
    else if (told.length) say(`${fill(p.secretTell, c)} ${told.map(a => `“${a.hint}”${save.hints[a.id] === 2 ? stepsHtml(a) : ''}`).join(' And also: ')}${told.some(a => save.hints[a.id] !== 2) ? ' Cook for me again and I will spell it out.' : told.length < left.length ? ' I know one more. Cook for me again.' : ''}`);
    else say(fill(p.secretWait, c));
  }
}
function drawTalk() {
  if (!talk || $('talk').hidden || $('menu').style.display === 'none') return;
  const el = $('tface'), dpr = menuPixels(), w = el.clientWidth, h = el.clientHeight; if (!w) return;
  if (el.width !== Math.round(w * dpr)) { el.width = Math.round(w * dpr); el.height = Math.round(h * dpr); }
  g = el.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const c = talk.cat, ms = performance.now(), speaking = ms - talk.at < Math.min(2200, talk.line.replace(/<[^>]*>/g, '').length * 45);
  const bob = calm ? 0 : Math.sin(ms / 420) * 2, s = Math.min(38, h * 0.25), x = w / 2, y = h - 22 - s * 1.35 + bob;
  kitchenScene(w, h, ms / 1000);
  oval(x, h - 22, s * 1.05, s * 0.95, c.col); oval(x, h - 16, s * 0.55, s * 0.6, '#ffffff66', 0);
  catHead(x, y, s, c, !speaking || Math.floor(ms / 180) % 2 ? 'happy' : '');
  if (speaking) oval(x, y + s * 0.62, s * 0.11, s * (0.05 + 0.07 * Math.abs(Math.sin(ms / 90))), '#7a2744', 2);
  quirk(c.id, x, y, s, ms);
  g = screen;
}
document.getElementById('talk').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.say) reply(b.dataset.say);
  if (b.dataset.tdo === 'cook') { cat = talk.cat; tab = 'menu'; kitchen(); $('cookscroll').scrollTop = 0; }
  if (b.dataset.tdo === 'back') kitchen();
});
