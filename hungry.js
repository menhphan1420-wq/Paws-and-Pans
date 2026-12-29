// Hungry cats: every so often one demands a dish and tips extra coins when fed.
const HUNGER_TIME = 5 * 60 * 1000, HUNGER_MAX = 4, HUNGER_RUSH = 5 * 60 * 1000;
// How full a cat is: 1 just fed, 0 hungry.
function fullness(s, id, now = Date.now()) {
  return s.hungry[id] ? 0 : Math.max(0, Math.min(1, 1 - (now - s.fedAt[id]) / HUNGER_TIME));
}
// Empty bars turn into demands (also for time spent with the game closed).
function updateHunger(s, cats, dishes, now = Date.now()) {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  let changed = false;
  cats.forEach((c, i) => { // first visit: two are hungry, the rest at different points
    if (s.fedAt[c.id] === undefined) { s.fedAt[c.id] = now - HUNGER_TIME * (i < 2 || s.hungry[c.id] ? 1 : 0.1 + 0.7 * Math.random()); changed = true; }
  });
  const waiting = cats.filter(c => !s.hungry[c.id] && fullness(s, c.id, now) <= 0).sort((a, b) => s.fedAt[a.id] - s.fedAt[b.id]);
  for (const c of waiting) {
    if (Object.keys(s.hungry).length >= HUNGER_MAX) break;
    // ask for something the pantry can make when possible, otherwise something small
    const can = dishes.filter(d => Object.entries(d.need).every(([k, n]) => s.inv[k] >= n));
    s.hungry[c.id] = { dish: pick(can.length ? can : dishes.filter(d => dishSize(d) <= 3)).id, since: now };
    changed = true;
  }
  return changed;
}
// Coins for feeding: more for bigger dishes, more stars, and for not keeping the cat waiting.
function hungerTip(dish, stars, since, now = Date.now()) {
  return dishSize(dish) * 15 * (1 + stars) * (now - since < HUNGER_RUSH ? 1.25 : 1);
}
