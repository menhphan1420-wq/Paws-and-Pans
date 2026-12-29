// Dish drawings, achievements, and the eating scene. Uses the drawing helpers in index.html.
function fishShape(x, y, s, c) { poly([[x + 8 * s, y], [x + 17 * s, y - 8 * s], [x + 17 * s, y + 8 * s]], c, 2); oval(x, y, 12 * s, 7 * s, c, 2); circle(x - 6 * s, y - 2 * s, 1.6 * s, INK); }
function carrotShape(x, y, s, a) { g.save(); g.translate(x, y); g.rotate(a); poly([[-10 * s, -5 * s], [12 * s, 0], [-10 * s, 5 * s]], '#f5913e', 2); oval(-13 * s, 0, 5 * s, 3 * s, '#4fbf6d', 2); g.restore(); }
function cap(x, y, s) { box(x - 3 * s, y - 2 * s, 6 * s, 8 * s, 2, '#ffe9c9', 2); g.beginPath(); g.arc(x, y, 9 * s, Math.PI, 0); g.closePath(); paint('#d9645a', 2); circle(x - 3 * s, y - 4 * s, 2 * s, '#fff'); }
function bowl(fill, c) { oval(0, -13, 30, 9, fill, 2.5); g.beginPath(); g.moveTo(-32, -13); g.quadraticCurveTo(-26, 12, 0, 12); g.quadraticCurveTo(26, 12, 32, -13); g.quadraticCurveTo(0, -1, -32, -13); paint(c); }
const DISH_ART = {
  bites() { for (const [x, y] of [[-17, -4], [0, -12], [17, -4]]) { oval(x, y, 11, 9, '#f7b35c', 2.5); oval(x - 3, y - 3, 4, 2.5, '#ffe0a8', 0); } oval(0, 2, 7, 4, '#fff4dc', 2); },
  omelet() { g.beginPath(); g.moveTo(-30, 2); g.bezierCurveTo(-28, -30, 28, -30, 30, 2); g.closePath(); paint('#ffd84d'); g.beginPath(); g.moveTo(-18, -10); for (let i = 0; i < 6; i++) g.lineTo(-12 + i * 6, i % 2 ? -10 : -17); g.strokeStyle = '#e8414f'; g.lineWidth = 4; g.stroke(); },
  soup() { bowl('#e9c98f', '#63c5ff'); cap(-10, -16, 0.8); carrotShape(12, -13, 0.7, -0.4); },
  pie() { oval(0, -4, 31, 14, '#c98a45'); oval(0, -9, 28, 12, '#f2bd6b', 2.5); for (const d of [-14, 0, 14]) stroke([[d - 8, -17], [d + 8, -1]], '#c98a45', 3.5); fishShape(-2, -24, 0.7, '#5ab8e8'); },
  pancake() { for (let i = 0; i < 3; i++) oval(0, -1 - i * 9, 28 - i * 2, 8, '#f0a04b', 2.5); oval(0, -22, 15, 5, '#fff0c2', 2); carrotShape(3, -28, 0.8, -0.3); },
  skewer() { stroke([[-34, 3], [34, -20]], '#8d5a3b', 4); fishShape(-14, -5, 0.85, '#7fc6e8'); cap(8, -13, 0.95); oval(24, -17, 6, 8, '#5fd6a4', 2); },
  frittata() { oval(0, -6, 31, 16, '#ffca3a'); for (const [x, y] of [[-15, -8], [4, -13], [15, -3], [-3, 0]]) cap(x, y, 0.6); for (const [x, y] of [[-6, -8], [18, -10], [-18, 0]]) circle(x, y, 2.5, '#4fbf6d'); },
  stew() { bowl('#c8552f', '#5d5478'); fishShape(-8, -15, 0.75, '#9fdcff'); carrotShape(14, -14, 0.8, 0.5); circle(4, -10, 3, '#4fbf6d'); },
  feast() { oval(0, 0, 36, 10, '#ffd24a'); fishShape(-4, -12, 1.6, '#f7b35c'); oval(-24, -3, 8, 6, '#fffaf0', 2); circle(-24, -4, 3, '#ffc93c'); cap(23, -6, 0.8); carrotShape(8, 0, 0.8, 0.1); poly([[-9, -24], [-11, -38], [-4, -30], [0, -41], [4, -30], [11, -38], [9, -24]], '#ffd24a', 2); },
  sushi() { for (const [x, c] of [[-20, '#ff8a6b'], [0, '#ffd84d'], [20, '#7fc6e8']]) { box(x - 9, -9, 18, 12, 5, '#fffaf0', 2); box(x - 10, -16, 20, 9, 4, c, 2); box(x - 3, -16, 6, 19, 1, '#2f5d46', 0); } },
  curry() { oval(0, -4, 31, 13, '#d98a2b'); g.beginPath(); g.ellipse(-12, -7, 17, 10, 0, 0, 7); paint('#fffaf0', 2); carrotShape(12, -8, 0.8, 0.4); cap(20, -5, 0.6); circle(5, -2, 3, '#4fbf6d'); },
  ramen() { bowl('#f2cf7a', '#e8414f'); for (const y of [-15, -11]) stroke([[-20, y], [-12, y - 3], [-4, y], [4, y - 3]], '#fff0b0', 2); oval(12, -15, 8, 6, '#fffaf0', 2); circle(12, -15, 3, '#ffb338'); cap(-4, -19, 0.6); stroke([[8, -20], [34, -36]], '#8d5a3b', 3); stroke([[14, -18], [40, -30]], '#8d5a3b', 3); },
  taco() { g.beginPath(); g.arc(0, 2, 29, Math.PI, 0); g.closePath(); paint('#f2bd4b'); for (let i = 0; i < 6; i++) circle(-20 + i * 8, -23 + Math.abs(i - 2.5) * 3, 5, i % 2 ? '#4fbf6d' : '#e8414f', 2); fishShape(-4, -15, 0.8, '#9fdcff'); g.beginPath(); g.arc(0, 4, 24, Math.PI, 0); g.closePath(); paint('#ffd87a', 2); },
  cake() { box(-23, -23, 46, 26, 6, '#c9793a'); box(-23, -13, 46, 5, 1, '#fff4dc', 0); box(-25, -28, 50, 10, 5, '#fff4dc', 2); carrotShape(2, -33, 0.75, -0.2); },
  pudding() { g.beginPath(); g.moveTo(-24, 2); g.lineTo(-16, -26); g.quadraticCurveTo(0, -32, 16, -26); g.lineTo(24, 2); g.closePath(); paint('#ffd566'); g.beginPath(); g.moveTo(-16, -26); g.quadraticCurveTo(0, -34, 16, -26); g.lineTo(18, -19); g.quadraticCurveTo(9, -14, 5, -21); g.quadraticCurveTo(-4, -13, -10, -20); g.lineTo(-18, -19); g.closePath(); paint('#a85a2a', 2); circle(0, -34, 5, '#e8414f', 2); },
  pizza() { oval(0, -5, 34, 15, '#d99a4a'); oval(0, -7, 28, 11, '#ffd84d', 2); for (const [x, y] of [[-15, -8], [2, -12], [15, -5]]) cap(x, y, 0.6); for (const [x, y] of [[-4, -3], [10, -12], [-20, -3]]) circle(x, y, 3.5, '#e8414f', 1.5); },
  gyoza() { for (const x of [-19, 0, 19]) { g.beginPath(); g.moveTo(x - 12, 0); g.quadraticCurveTo(x, -28, x + 12, 0); g.closePath(); paint('#ffe9b8', 2); stroke([[x - 5, -11], [x, -15], [x + 5, -11]], '#d99a4a', 2); } },
  burger() { box(-24, -11, 48, 12, 6, '#e8a453', 2); box(-27, -16, 54, 7, 3, '#4fbf6d', 2); box(-24, -22, 48, 8, 4, '#8a4a2a', 2); box(-26, -25, 52, 5, 2, '#ffd84d', 2); g.beginPath(); g.moveTo(-25, -24); g.quadraticCurveTo(0, -52, 25, -24); g.closePath(); paint('#f2b35c', 2); for (const [x, y] of [[-8, -34], [4, -36], [12, -30]]) oval(x, y, 2.5, 1.5, '#fff4dc', 0); },
  icecream() { bowl('#fff', '#ff8fb8'); for (const [x, y, c] of [[-13, -20, '#ffb338'], [13, -20, '#fff0c2'], [0, -30, '#ff9fc4']]) circle(x, y, 12, c, 2); circle(0, -43, 4, '#e8414f', 2); },
  donut() { for (const [x, y, c] of [[-14, -6, '#ff8fb8'], [14, -6, '#8a4a2a'], [0, -19, '#ffe566']]) { oval(x, y, 15, 11, '#e8a453', 2); oval(x, y - 2, 13, 8, c, 0); oval(x, y - 2, 4.5, 3, '#fff4dc', 2); for (const k of [-8, 0, 8]) circle(x + k, y - 7, 1.3, '#fff'); } },
  salad() { bowl('#4fbf6d', '#fff4dc'); for (const [x, y] of [[-15, -17], [2, -21], [17, -16]]) oval(x, y, 11, 7, '#8fe07a', 2, x / 30); carrotShape(-4, -18, 0.8, 0.3); circle(11, -20, 4, '#e8414f', 2); },
  bento() { box(-33, -24, 66, 28, 6, '#b8324a', 2.5); box(-29, -21, 28, 21, 3, '#fffaf0', 2); circle(-15, -11, 4, '#e8414f'); box(2, -21, 27, 10, 3, '#ffd84d', 2); fishShape(13, -5, 0.6, '#7fc6e8'); carrotShape(24, -5, 0.45, -1.2); },
  tempura() { for (const [x, a] of [[-17, -0.5], [0, -0.1], [17, 0.35]]) { g.save(); g.translate(x, -12); g.rotate(a); oval(0, 0, 8, 17, '#f7c862', 2.5); for (const y of [-9, 0, 8]) circle(3, y, 2, '#ffe9a8'); poly([[-6, -15], [0, -26], [6, -15]], '#ff7a59', 2); g.restore(); } },
  hotpot() { box(-40, -13, 9, 6, 2, '#3b2a63', 2); box(31, -13, 9, 6, 2, '#3b2a63', 2); bowl('#d9452b', '#3b2a63'); fishShape(-13, -16, 0.7, '#9fdcff'); cap(3, -17, 0.75); carrotShape(17, -13, 0.6, -0.5); for (const x of [-12, 2, 16]) stroke([[x, -28], [x + 4, -34], [x, -40]], '#ffffffaa', 2.5); },
};
// centre of the plate at (x, y)
function drawDish(id, x, y, s = 1, shiny = false, t = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  if (shiny) circle(0, -12, 40 + Math.sin(t * 4) * 3, '#ffe27a55');
  oval(0, 5, 42, 12, '#fff'); oval(0, 4, 32, 8, '#e8edf7', 0);
  DISH_ART[id]();
  if (shiny) for (const [dx, dy, i] of [[-36, -22, 0], [34, -30, 2], [28, 4, 4]]) text('✦', dx, dy + Math.sin(t * 5 + i) * 3, 15, '#fff06a');
  g.restore();
}
// The cat eats the dish: served, bitten away, then a happy cat. Loops.
function drawFeast(w, h, meal, t) {
  const u = calm ? 0.3 : t % 6, eaten = Math.max(0, Math.min(1, (u - 1.1) / 3.2)), eating = eaten > 0 && eaten < 1, done = eaten >= 1;
  g.fillStyle = '#ffd9a8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) { g.save(); g.translate(w / 2, h * 0.55); g.rotate(i * Math.PI / 6 + (calm ? 0 : t * 0.15)); poly([[0, 0], [w, -w * 0.11], [w, w * 0.11]], '#ffe7c4', 0); g.restore(); }
  const cx = w / 2, table = h - 34, c = meal.cat, chew = eating && !calm ? Math.abs(Math.sin(t * 13)) * 4 : 0, hop = done && !calm ? Math.abs(Math.sin(t * 6)) * 7 : 0;
  oval(cx, table - 34, 34, 36, c.col); oval(cx, table - 28, 17, 21, '#ffffff66', 0);
  catHead(cx, table - 82 + chew - hop + (eating ? 6 : 0), 31, c, eating || done ? 'happy' : '');
  if (eating) oval(cx, table - 66 + chew + 4, 5, 2 + chew, '#7a2744', 2);
  box(cx - 105, table, 210, 14, 6, '#fff4dc'); box(cx - 92, table + 12, 12, 24, 3, '#d8955f'); box(cx + 80, table + 12, 12, 24, 3, '#d8955f');
  for (const d of [-1, 1]) { const lift = eating && !calm ? Math.max(0, Math.sin(t * 9 + d * 1.6)) * 16 : 0; stroke([[cx + d * 62, table - 2 - lift], [cx + d * 68, table - 34 - lift]], '#c9d3e6', 5); oval(cx + d * 62, table - 4 - lift, 11, 9, c.col); }
  const drop = calm ? 1 : Math.min(1, u / 0.5), y = table - 12 - (1 - drop) * 90;
  if (done) { oval(cx, table - 5, 50, 10, '#fff'); for (let i = 0; i < 5; i++) circle(cx - 24 + i * 12, table - 6 + (i % 2) * 3, 2, '#c98a45'); }
  else {
    g.save();
    if (eaten) { // bites are cut out of the right-hand side
      g.beginPath(); g.rect(cx - 90, y - 80, 180, 110);
      for (let i = 0; i < Math.ceil(eaten * 9); i++) { const bx = cx + 52 - Math.floor(i / 2) * 24, by = y - 6 - (i % 2) * 26; g.moveTo(bx + 21, by); g.arc(bx, by, 21, 0, Math.PI * 2, true); }
      g.clip('nonzero');
    }
    drawDish(meal.dish, cx, y, 1.35, meal.shiny, t); g.restore();
  }
  if (eating) for (let i = 0; i < 6; i++) { const k = (t * 1.8 + i / 6) % 1; circle(cx + Math.cos(i * 2.1) * (20 + k * 40), table - 30 - Math.sin(k * Math.PI) * 30, 3, '#c98a45'); }
  if (done) { for (let i = 0; i < 5; i++) { const k = (t * 0.7 + i / 5) % 1; text('♥', cx + (i - 2) * 34, table - 70 - k * 55, 14 + (i % 2) * 6, '#ff6f7d'); } speech(meal.say, cx, 46, Math.min(w - 20, 340), cx, 14); }
  else text(eating ? 'Nom nom…' : 'Served!', cx, 24, 19, '#fff4dc');
  quirk(c.id, cx, table - 82 - hop, 31, performance.now());
  if (meal.stars === 3 && !calm) for (let i = 0; i < 22; i++) circle((i * 67 + Math.sin(t * 2 + i) * 9) % w, (i * 41 + t * (35 + i % 5 * 9)) % h, 3, COL[i % 4]);
}

const GOALS = [
  { id: 'served', name: 'Dishes served', steps: [5, 25, 100], pay: [100, 300, 1000], of: s => s.served },
  { id: 'stars', name: '3-star dishes', steps: [3, 15, 50], pay: [120, 350, 900], of: s => s.stats.stars3 || 0 },
  { id: 'monsters', name: 'Monsters beaten', steps: [10, 100, 500], pay: [80, 300, 1000], of: s => s.stats.monsters || 0 },
  { id: 'orders', name: 'Orders completed', steps: [3, 15, 50], pay: [120, 400, 1100], of: s => s.stats.orders || 0 },
  { id: 'fed', name: 'Hungry friends fed', steps: [3, 15, 50, 150], pay: [100, 300, 900, 2000], of: s => s.stats.fed || 0 },
  { id: 'book', name: 'Different dishes cooked', steps: [3, 6, 9, 16, 24], pay: [100, 250, 600, 1200, 2000], of: s => Object.keys(s.cooked).length },
  { id: 'shiny', name: 'Shiny dishes found', steps: [1, 4, 9, 16, 24], pay: [150, 500, 1500, 2500, 4000], of: s => Object.keys(s.shiny).length },
];
// Pays every newly reached step once and returns messages about them.
function claimGoals(s) {
  const out = [];
  for (const goal of GOALS) goal.steps.forEach((n, i) => {
    const key = goal.id + i;
    if (!s.claimed[key] && goal.of(s) >= n) { s.claimed[key] = 1; s.coins += goal.pay[i]; out.push(`🏆 ${goal.name}: ${n} (+🪙 ${goal.pay[i]})`); }
  });
  return out;
}
