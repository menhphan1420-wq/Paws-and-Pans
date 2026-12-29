// Kitchen progression and cooking charts (no drawing here).
const UPGRADES = [
  { id: 'knife', name: 'Sharper knife', icon: '🔪', base: 60, text: '+4% damage to monsters' },
  { id: 'apron', name: 'Thick apron', icon: '🛡️', base: 50, text: '+8 max health' },
  { id: 'basket', name: 'Big basket', icon: '🧺', base: 90, text: '+5% chance of a bonus ingredient' },
  { id: 'pan', name: 'Golden pan', icon: '🍳', base: 80, text: '+7% coins from dishes' },
];
const UP_MAX = 10;
const upCost = (u, lv) => Math.round(u.base * Math.pow(lv + 1, 1.5) / 5) * 5;
const MASTERY = [3, 9, 18, 30, 45]; // total stars needed for each mastery level
const masteryOf = xp => MASTERY.filter(n => xp >= n).length;
const dishSize = d => Object.values(d.need).reduce((a, b) => a + b, 0);

function newOrder(cats, dishes, taken) {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const cat = pick(cats.filter(c => !taken.some(o => o.cat === c.id)));
  const dish = pick(dishes.filter(d => !taken.some(o => o.dish === d.id)));
  const stars = pick([1, 2, 2, 3]);
  return { cat: cat.id, dish: dish.id, stars, bonus: dishSize(dish) * stars * 5 };
}

// What one served dish pays. Returns coins and the order it filled (or -1).
function payout({ dish, stars, love, allPerfect, golden, mastery, pan, orders, catId }) {
  const order = orders.findIndex(o => o.cat === catId && o.dish === dish.id && stars >= o.stars);
  let coins = dishSize(dish) * 6 * stars * (1 + 0.1 * mastery);
  if (love) coins *= 1.25;
  if (allPerfect) coins *= 1.25;
  coins = (coins + golden * 5 + (order >= 0 ? orders[order].bonus : 0)) * (1 + 0.07 * pan);
  return { coins: Math.round(coins), order };
}

// Index of the loudest, busiest run of `want` beats (the chorus or drop of most songs).
function hottest(info, times, want) {
  const { env, loud, fps } = info, p = 60 / info.bpm;
  const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  const avgLoud = mean(Array.from(loud)) || 1, avgEnv = mean(Array.from(env)) || 1;
  const heat = times.map(t => { const a = Math.max(0, Math.round(t * fps)), b = Math.round((t + p) * fps);
    return mean(Array.from(loud.slice(a, b))) / avgLoud + 0.35 * mean(Array.from(env.slice(a, b))) / avgEnv; });
  let sum = 0, best = -1, start = 0;
  heat.forEach((h, i) => { sum += h; if (i >= want) sum -= heat[i - want]; if (i >= want - 1 && sum > best) { best = sum; start = i - want + 1; } });
  return start;
}

// Chop (taps), stir (holds), flip (alternating), over the song's most intense part.
function cookNotes(info, luck = 1) {
  const raw = makeChart(info, 'normal'), times = raw.map(t => t + (info.shift || 0)), p = 60 / info.bpm;
  const want = Math.min(Math.round(23 / p), times.length); // about 25 s of music at any tempo
  const start = hottest(info, raw, want);
  const beats = times.slice(start, start + want), third = Math.floor(want / 3), notes = [];
  const add = (t, lane, len, stage) => notes.push({ t, lane, len, stage, gold: !len && Math.random() < 0.08 * luck });
  let busy = 0;
  beats.forEach((t, i) => {
    const stage = Math.min(2, Math.floor(i / Math.max(1, third))), local = i - stage * third;
    const next = beats[i + 1], half = next && next - t < p * 1.5 ? (t + next) / 2 : 0;
    if ((stage && local === 0) || t < busy) return; // a breath between stages
    if (stage === 0) { add(t, 0, 0, 0); if (half && Math.random() < 0.25) add(half, 0, 0, 0); }
    else if (stage === 1) {
      if (Math.random() < 0.7 && i + 2 < beats.length) { const len = p * (Math.random() < 0.5 ? 1 : 1.5); add(t, 1, len, 1); busy = t + len + p * 0.4; }
      else add(t, 0, 0, 1);
    } else { add(t, local % 2, 0, 2); if (half && Math.random() < 0.35) add(half, (local + 1) % 2, 0, 2); }
  });
  return notes;
}
