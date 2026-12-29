// The Inventory screen, laid out like a role-playing game: hero sheet, classes and stats.
// Uses the helpers and save data in index.html.
let buying = '', rtab = 'hero', picked = '';
const RARITY_NAME = { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' };
const CLASS_COL = { combo: '#8fb8ff', bow: '#9be27a', focus: '#c79bff', samurai: '#ff8fa0', gunner: '#ff9d4a', guard: '#8fd8ff', priest: '#ffe08a', ninja: '#8d86c8', harvest: '#6fe0d0', king: '#ffd24a', jelly: '#ff9be0', ember: '#ff6b4a' };
const hero = () => save.extra[save.active];
const tierName = id => classOf(id).tiers[(save.classes[id]?.tier || 1) - 1];
const itemById = id => ITEMS.find(x => x.id === id);
const potionById = id => POTIONS.find(x => x.id === id);
const invNote = msg => { $('invnote').textContent = msg; };

function drawStats() {
  const sources = statSources(), now = totalStats(sources);
  $('statlist').innerHTML = `<div class="stat head"><b>Stat</b><span>Original</span><span>Now</span></div>` + STATS.map(st => {
    const from = sources.filter(x => x.buff[st.id]);
    return `<div class="stat"><b>${st.name}</b><span>${statValue(st, st.base)}</span><span class="${now[st.id] > st.base ? 'up' : now[st.id] < st.base ? 'down' : ''}">${statValue(st, now[st.id])}</span>` +
      (from.length ? `<small>${from.map(x => `${x.icon} ${x.name} <b class="${x.buff[st.id] > 0 ? 'up' : 'down'}">${statChange(st, x.buff[st.id])}</b>`).join(' · ')}</small>` : '') + '</div>';
  }).join('') + '<p><small>Your class works during fights and is described in the Classes tab. Favorite dishes, all-Perfect rounds and dish mastery add their own bonus to the dish they belong to.</small></p>';
}

function drawPortrait() {
  const el = $('portrait'), id = hero().cls, tier = save.classes[id].tier;
  g = el.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 150, 150);
  const glow = g.createRadialGradient(75, 80, 8, 75, 80, 72);
  glow.addColorStop(0, CLASS_COL[id] + 'cc'); glow.addColorStop(1, CLASS_COL[id] + '00');
  g.fillStyle = glow; g.fillRect(0, 0, 150, 150);
  oval(75, 134, 46, 9, '#6b5138', 2);
  chef(75, 132, 1.12, { kind: 'knife', mood: 'happy' });
  g.font = '26px ' + FONT; g.textAlign = 'center'; g.fillText(classOf(id).icon, 124, 34);
  for (let i = 0; i < tier; i++) text('★', 16 + i * 15, 22, 15, '#ffd24a');
  g = screen;
}

const slot = (attrs, icon, label, cls = '') => `<button class="slot ${cls}" ${attrs}><span>${icon}</span><small>${label}</small></button>`;
function drawHeroTab() {
  const cost = loadoutCost(save.loadouts.length), e = hero(), now = totalStats(statSources());
  $('loadouts').innerHTML = save.loadouts.map((set, i) => `<button data-load="${i}" class="${i === save.active ? 'on' : ''}" aria-pressed="${i === save.active}" aria-label="Loadout ${i + 1}">${i + 1}<small>${classOf(save.extra[i].cls).icon}${set.map(id => itemById(id)?.icon || '').join('')}</small></button>`).join('') +
    `<button data-newload>${buying === 'load' ? 'Buy?' : '＋'}<small>🪙 ${cost}</small></button>`;
  const pot = potionById(e.potion);
  $('leftslots').innerHTML = slot('data-rtab="classes" aria-label="Change class"', classOf(e.cls).icon, 'Class', 'legendary') +
    slot(pot ? `data-pick="p:${pot.id}"` : 'disabled', pot ? pot.icon : '🧴', pot ? `×${save.potions[pot.id] || 0}` : 'Potion', pot ? 'rare' : '');
  const gear = equipped(save);
  $('slots').innerHTML = Array.from({ length: ITEM_SLOTS }, (_, i) => gear[i]
    ? slot(`data-pick="i:${gear[i].id}"`, gear[i].icon, gear[i].name, gear[i].rarity)
    : slot('disabled', '＋', 'Gear')).join('');
  $('ptitle').innerHTML = `${tierName(e.cls)}<small>Chef ${passive().name} · Tier ${save.classes[e.cls].tier}</small>`;
  const vital = (id, label) => { const st = STATS.find(x => x.id === id); return `<div>${label}<b>${statValue(st, now[id])}</b></div>`; };
  $('vitals').innerHTML = vital('hp', '❤ Health') + vital('damage', '⚔ Attack') + vital('guard', '🛡 Block') + vital('coins', '🪙 Coins');
  $('bag3').innerHTML = ITEMS.map(it => {
    const have = hasItem(save, it), on = save.loadouts[save.active].includes(it.id);
    return `<button class="slot ${it.rarity}${have ? '' : ' locked'}${picked === 'i:' + it.id ? ' sel' : ''}" data-pick="i:${it.id}" aria-label="${it.name}${on ? ', equipped' : have ? '' : ', not owned'}"><span>${it.icon}</span>${on ? '<i class="eq">E</i>' : ''}${have ? '' : `<i>${it.price ? '🪙' : '🔒'}</i>`}</button>`;
  }).join('');
  $('potionbag').innerHTML = POTIONS.map(p => `<button class="slot common${save.potions[p.id] ? '' : ' locked'}${picked === 'p:' + p.id ? ' sel' : ''}" data-pick="p:${p.id}" aria-label="${p.name}, ${save.potions[p.id] || 0} owned"><span>${p.icon}</span>${e.potion === p.id ? '<i class="eq">E</i>' : ''}<i>${save.potions[p.id] || 0}</i></button>`).join('');
  drawDetail();
  drawPortrait();
}
// the card for whatever is picked in the bag
function drawDetail() {
  const [kind, id] = picked.split(':'), card = $('detail');
  const it = kind === 'i' ? itemById(id) : kind === 'p' ? potionById(id) : null;
  card.hidden = !it;
  if (!it) return;
  const ask = (key, label) => buying === key ? 'Tap again' : label;
  let head, body, acts;
  if (kind === 'i') {
    const have = hasItem(save, it), on = save.loadouts[save.active].includes(id);
    head = RARITY_NAME[it.rarity] + ' gear';
    body = itemText(it) + (!have && it.need ? `<br>🔒 ${it.need}` : '');
    acts = have ? `<button data-gear="${id}">${on ? 'Take off' : 'Equip'}</button>` : it.price ? `<button data-gear="${id}">${ask(id, 'Buy 🪙 ' + it.price)}</button>` : '';
  } else {
    const have = save.potions[id] || 0, on = hero().potion === id;
    head = `Potion · ${have} in bag`;
    body = `${it.text}<br><small>One use per fight. Tap the bottle or press E.</small>`;
    acts = `<button data-brew="${id}" ${have >= POTION_MAX ? 'disabled' : ''}>${ask('brew:' + id, 'Buy 🪙 ' + it.price)}</button>` +
      (have || on ? `<button data-belt="${id}">${on ? 'Unbelt' : 'Equip'}</button>` : '');
  }
  card.className = it.rarity || 'common';
  card.innerHTML = `<span class="big_">${it.icon}</span><div class="txt"><em>${head}</em><b>${it.name}</b><br>${body}</div><div class="acts">${acts}</div><button class="close" data-close aria-label="Close">✕</button>`;
}

function drawClasses() {
  const e = hero();
  $('classlist').innerHTML = CLASSES.map(c => {
    const own = save.classes[c.id], tier = own?.tier || 1, on = e.cls === c.id, need = evolveNeeds(save, c.id);
    let grow = '', acts = '';
    if (!own) acts = `<button data-unlock="${c.id}">${buying === 'class:' + c.id ? 'Tap again' : c.price ? '🪙 ' + c.price : 'Free'}</button>`;
    else {
      acts = `<button data-class="${c.id}" class="${on ? 'on' : ''}" ${on ? 'disabled' : ''}>${on ? 'In use' : 'Use'}</button>`;
      if (need) {
        grow = `<small>Next: <b>${c.tiers[tier]}</b></small><div class="meter"><i style="width:${Math.min(100, 100 * own.kills / need.kills)}%"></i></div>` +
          `<small>👾 ${Math.min(own.kills, need.kills)}/${need.kills} · 🪙 ${need.coins} · ${c.ing.map(k => `${ING[k][1]} ${save.inv[k]}/${need.ing}`).join(' ')}</small>`;
        acts += `<button data-evolve="${c.id}" ${need.ready ? '' : 'disabled'}>${buying === 'evolve:' + c.id ? 'Tap again' : '⬆ Evolve'}</button>`;
      } else grow = `<small>Fully evolved · 👾 ${own.kills} beaten</small>`;
    }
    return `<div class="ccard${on ? ' worn' : ''}"><span>${c.icon}</span><div class="txt"><b>${c.tiers[tier - 1]}</b> <span class="pips">${'★'.repeat(tier)}${'☆'.repeat(3 - tier)}</span><small>${c.text(c.v[tier - 1])}</small>${grow}</div><div class="acts">${acts}</div></div>`;
  }).join('');
}

function drawInventory() {
  $('invcoins').textContent = '🪙 ' + save.coins;
  for (const t of ['hero', 'classes', 'stats']) $('r' + t).hidden = t !== rtab;
  for (const b of $('rtabs').children) b.classList.toggle('on', b.dataset.rtab === rtab);
  if (rtab === 'hero') drawHeroTab(); else if (rtab === 'classes') drawClasses(); else drawStats();
}
function openInventory() { run = null; buying = ''; picked = ''; rtab = 'hero'; panel('inventory'); invNote(''); drawInventory(); act('inv:open'); }
$('openinv').onclick = openInventory;

// spends coins only on the second tap; returns true when the purchase should happen now
function confirmed(key, price, what) {
  if (save.coins < price) { buying = ''; invNote(`You need ${price - save.coins} more coins for ${what}.`); return false; }
  if (buying !== key) { buying = key; return false; }
  buying = ''; return true;
}
$('inventory').addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.go) return;
  invNote('');
  if (d.rtab) { rtab = d.rtab; buying = ''; picked = ''; $('inventory').scrollTop = 0; $('inventory').querySelector('.scroll').scrollTop = 0; }
  else if (d.close !== undefined) { picked = ''; buying = ''; }
  else if (d.pick) { picked = picked === d.pick ? '' : d.pick; buying = ''; }
  else if (d.load !== undefined) { buying = ''; if (+d.load !== save.active) { save.active = +d.load; act('load:' + (save.active + 1)); } }
  else if (d.newload !== undefined) {
    if (confirmed('load', loadoutCost(save.loadouts.length), 'a new loadout slot')) { buyLoadout(save); readyHero(save); invNote(`Loadout ${save.loadouts.length} is yours!`); }
  } else if (d.gear) {
    const it = itemById(d.gear);
    if (!hasItem(save, it)) {
      if (confirmed(it.id, it.price, it.name)) { save.coins -= it.price; save.items.push(it.id); invNote(`You bought ${it.name}! Tap Equip to use it.`); }
    } else {
      buying = '';
      const did = toggleItem(save, it.id);
      if (did === 'full') invNote(`A loadout holds ${ITEM_SLOTS} items. Take one off first.`); else act('equip:' + did);
    }
  } else if (d.brew) {
    const p = potionById(d.brew);
    if ((save.potions[p.id] || 0) < POTION_MAX && confirmed('brew:' + p.id, p.price, p.name)) {
      save.coins -= p.price; save.potions[p.id] = (save.potions[p.id] || 0) + 1;
      if (!hero().potion) hero().potion = p.id;
      invNote(`You bought ${p.name}.`);
    }
  } else if (d.belt) { buying = ''; hero().potion = hero().potion === d.belt ? '' : d.belt; }
  else if (d.unlock) {
    const c = classOf(d.unlock);
    if (confirmed('class:' + c.id, c.price, c.tiers[0]) && !buyClass(save, c.id)) { hero().cls = c.id; invNote(`You are now a ${c.tiers[0]}!`); }
  } else if (d.class) { buying = ''; hero().cls = d.class; }
  else if (d.evolve) {
    if (buying !== 'evolve:' + d.evolve) buying = 'evolve:' + d.evolve;
    else { buying = ''; if (evolve(save, d.evolve)) invNote(`Evolved into ${tierName(d.evolve)}!`); }
  }
  persist(); drawInventory();
});
