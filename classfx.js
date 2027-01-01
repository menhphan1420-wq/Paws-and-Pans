// What each class looks like: its colours, headgear, what it wears on its back, its weapon and the shot it throws
// when an ability goes off. Drawn over the chef (or the traveller, in the grown-up themes), growing with the tier.
const CLASS_LOOKS = {
  cleaver: { a: '#ff4d5e', b: '#ffe3e6', head: 'band', back: 'blades', arm: 'saber', shot: 'crescent' },
  lid: { a: '#ff9b30', b: '#cfd8ea', head: 'helm', back: 'cape', arm: 'shield', shot: 'ring' },
  skewer: { a: '#4fd873', b: '#d6ffd9', head: 'feather', back: 'quiver', arm: 'bow', shot: 'arrow' },
  ladle: { a: '#ffd84a', b: '#ffffff', head: 'halo', back: 'angel', arm: 'crozier', shot: 'orb' },
  whisk: { a: '#a86bff', b: '#7ff0ff', head: 'wizard', back: 'cape', arm: 'staff', shot: 'orb' },
  paw: { a: '#6d6bd8', b: '#c9c8ff', head: 'mask', back: 'scarf', arm: 'kunai', shot: 'star' },
  venom: { a: '#8fe02c', b: '#a24bd6', head: 'fangs', back: 'snakes', arm: 'fang', coat: '#6a2f99', shot: 'crescent' },
  samurai: { a: '#e02b45', b: '#2b2633', head: 'kabuto', back: 'banner', arm: 'katana', coat: '#8c1f33', shot: 'crescent' },
  pepper: { a: '#ff5a2a', b: '#8a5a34', head: 'brim', back: 'cape', arm: 'gun', shot: 'bullet' },
  leech: { a: '#c4123f', b: '#3a0a22', head: 'points', back: 'bat', arm: 'dagger', shot: 'orb' },
  dice: { a: '#3aa0ff', b: '#ffd24a', head: 'gem', back: 'pages', arm: 'book', shot: 'star' },
  jelly: { a: '#ff6fc0', b: '#ffd0ea', head: 'blob', back: 'bubbles', arm: 'gelblade', shot: 'orb' },
  twin: { a: '#ffb52e', b: '#5ad0ff', head: 'sun', back: 'cape', arm: 'greatsword', shot: 'crescent' },
  ember: { a: '#ff6a1f', b: '#ffd24a', head: 'flames', back: 'flamewings', arm: 'flameblade', shot: 'flame' },
  soul: { a: '#3fe0c8', b: '#17222e', head: 'hood', back: 'wisps', arm: 'scythe', shot: 'crescent' },
  spike: { a: '#2f8fd8', b: '#ffd24a', head: 'captain', back: 'chain', arm: 'anchor', shot: 'ring' },
  tempo: { a: '#ffcf2e', b: '#ff4438', head: 'band', back: 'flare', arm: 'glove', coat: '#ff4438', shot: 'star' },
  reaper: { a: '#ff2f3f', b: '#241018', head: 'horns', back: 'bat', arm: 'scythe', shot: 'crescent' },
  king: { a: '#ffc825', b: '#8a2fb0', head: 'crown', back: 'royal', arm: 'scepter', shot: 'star' },
  legend: { a: '#ffe066', b: '#6fe8ff', head: 'starcrown', back: 'seven', arm: 'starblade', coat: '#f4e7b0', shot: 'crescent' },
};
const MECH_LOOK = { combo: 'cleaver', guard: 'lid', bow: 'skewer', priest: 'ladle', focus: 'whisk', ninja: 'paw', venom: 'venom', samurai: 'samurai', gunner: 'pepper', leech: 'leech', crit: 'dice', jelly: 'jelly', dual: 'twin', ember: 'ember', harvest: 'soul', counter: 'spike', tempo: 'tempo', reaper: 'reaper', king: 'king', legend: 'legend' };

let classPose = null; // set while one particular class is being painted (portraits)
// whose class the chef is wearing right now
function shownClass() {
  if (classPose) return classPose;
  if (run?.mode === 'fight' && MECH_LOOK[run.kit?.cls]) return { id: MECH_LOOK[run.kit.cls], tier: run.rpg ? run.kit.tier : run.kit.tier * 2 - 1, kit: run.kit };
  if (rpg && !run && !$('rpg').hidden) return { id: rpg.h.cls, tier: rpg.h.classes[rpg.h.cls] || 1 };
  const e = save.extra?.[save.active], own = e && save.classes?.[e.cls];
  return own && MECH_LOOK[e.cls] ? { id: MECH_LOOK[e.cls], tier: own.tier * 2 - 1 } : null;
}

function dressClasses() {
  const raw = draw => typeof exact === 'function' ? exact(draw) : draw;
  const at = () => performance.now() / 1000;
  const path = d => typeof d === 'string' ? new Path2D(d) : d;
  const shape = (d, fill, line = 2.5) => { const p = path(d); g.fillStyle = fill; g.fill(p); if (line) { g.lineWidth = line; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.stroke(p); } };
  const line = (d, col, w) => { g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = col; g.stroke(path(d)); };
  const dot = (x, y, r, fill, w = 0) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); } };
  const star = (x, y, r, fill, w = 1.5) => shape(`M${x} ${y - r}L${x + r * 0.3} ${y - r * 0.3}L${x + r} ${y}L${x + r * 0.3} ${y + r * 0.3}L${x} ${y + r}L${x - r * 0.3} ${y + r * 0.3}L${x - r} ${y}L${x - r * 0.3} ${y - r * 0.3}Z`, fill, w);
  const side = (fn) => { for (const d of [-1, 1]) { g.save(); g.scale(d, 1); fn(); g.restore(); } };

  // ---- on the back: centred on the shoulders ----
  const BACKS = {
    cape: (c, f, t) => { shape(`M-14-6C-26 4-34 ${22 + f} -40 ${36 + f}L-24 30L-14 38L0 30L14 38L24 30L30 34C28 20 22 2 14-6Z`, c.a); line('M-16 2C-22 12-26 22-29 30', '#00000040', 4); },
    royal: (c, f) => { shape(`M-16-7C-34 6-40 24-46 ${38 + f}L46 ${38 - f}C40 24 34 6 16-7Z`, c.b); for (let x = -40; x <= 40; x += 16) { dot(x, 36, 7, '#fff', 2); dot(x, 36, 1.6, INK); } },
    blades: (c) => side(() => { shape('M8 6L34-34L44-40L42-28L18 12Z', c.b); line('M6 8L16 16M2 16L12 4', c.a, 5); }),
    quiver: (c) => { shape('M-34-26L-18-30L-6 16L-22 20Z', '#8a5a34'); for (const x of [-34, -27, -20]) { line(`M${x + 6}-24L${x}-44`, '#8a5a34', 3); shape(`M${x - 5}-40L${x}-52L${x + 5}-42Z`, c.a, 1.5); } },
    angel: (c, f, t) => side(() => { const n = t >= 5 ? 1.25 : 1; g.scale(n, n); shape(`M10 2C24-26 46-34 ${66} ${-28 + f}C60-20 58-18 52-16C60-14 60-10 58-8C52-8 50-6 46-4C52 0 50 4 46 6C34 2 26 12 10 14Z`, c.b); line('M18 2C30-14 42-20 56-24', c.a, 2.5); }),
    bat: (c, f) => side(() => shape(`M10 0C22-28 44-36 66 ${-30 + f}Q56-18 60-4Q48-12 44 6Q36-6 28 14Q22 4 10 14Z`, c.b)),
    flamewings: (c, f) => side(() => { shape(`M8 8C20-6 22-30 44 ${-40 + f}C38-24 52-26 66-36C60-18 54-14 62-12C50-6 48 0 52 6C38 0 32 16 10 18Z`, c.a); shape(`M14 6C24-4 28-18 40-26C36-14 44-14 50-18C42-6 40-2 42 2C32 0 26 8 16 12Z`, c.b, 0); }),
    banner: (c) => { line('M-16 22L-24-52', '#6b4a2c', 4); shape('M-24-52L-50-46L-46-14L-18-22Z', c.a); dot(-34, -33, 6, '#fff', 1.5); },
    scarf: (c, f) => shape(`M-6-4C-26-2-38 ${-10 + f} -58 ${-2 - f}L-48 6L-60 ${14 - f}C-40 ${8 + f}-24 12-4 6Z`, c.a),
    snakes: (c, f) => side(() => { line(`M8 10C30 8 22-18 40-22S50-40 ${44 + f}-42`, INK, 10); line(`M8 10C30 8 22-18 40-22S50-40 ${44 + f}-42`, c.a, 6); dot(44 + f, -42, 6, c.a, 2); dot(46 + f, -43, 1.5, '#fff'); }),
    pages: (c, f) => { for (const [x, y, r] of [[-40, -18, -0.4], [40, -24, 0.35], [-34, 18, 0.25]]) { g.save(); g.translate(x, y + (x > 0 ? -f : f)); g.rotate(r); shape('M-9-7L0-4L9-7V7L0 10L-9 7Z', '#fff6dc', 2); line('M0-4V10M-6-2h3M3-2h3', c.a, 1.5); g.restore(); } },
    bubbles: (c, f) => { for (const [x, y, r] of [[-36, -14, 9], [34, -26, 12], [40, 6, 6], [-30, 14, 5]]) { dot(x, y + (x > 0 ? f : -f), r, c.a + '88', 2); dot(x - r / 3, y - r / 3 + (x > 0 ? f : -f), r / 4, '#fff'); } },
    wisps: (c, f) => { for (const [x, y, k] of [[-40, -20, 1], [40, -30, -1], [34, 14, 1]]) { shape(`M${x - 8} ${y + f * k}C${x - 10} ${y - 12} ${x + 8} ${y - 12} ${x + 8} ${y}C${x + 8} ${y + 8} ${x + 2} ${y + 6} ${x - 2} ${y + 18}C${x} ${y + 8} ${x - 8} ${y + 10} ${x - 8} ${y + f * k}Z`, c.a, 2); dot(x - 3, y - 3, 1.6, INK); dot(x + 3, y - 3, 1.6, INK); } },
    chain: (c) => { for (let i = 0; i < 8; i++) { const a = 3.5 + i * 0.34; g.beginPath(); g.ellipse(Math.cos(a) * 36, 6 + Math.sin(a) * 34, 6, 4, a + 1.57 + (i % 2) * 1.2, 0, 7); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.lineWidth = 2; g.strokeStyle = c.b; g.stroke(); } },
    flare: (c, f) => { const pts = []; for (let i = 0; i < 18; i++) { const a = i * 0.349, r = i % 2 ? 30 : 48 + (i % 4 ? f : -f); pts.push(`${Math.cos(a) * r} ${Math.sin(a) * r - 6}`); } shape(`M${pts.join('L')}Z`, c.a + 'b0', 2); },
    seven: (c, f, t) => { ['#ff4d5e', '#ff9b30', '#ffd84a', '#4fd873', '#3aa0ff', '#a86bff', '#ff6fc0'].forEach((col, i) => { const a = 3.4 + i * 0.44 + Math.sin(at()) * 0.05; dot(Math.cos(a) * 48, -6 + Math.sin(a) * 48, 7, col, 2); dot(Math.cos(a) * 48 - 2, -8 + Math.sin(a) * 48, 2, '#fff'); }); },
  };
  // ---- on the head: centred on it, as if its radius were 22 ----
  const HEADS = {
    band: c => { shape('M-23-14Q0-24 23-14L23-6Q0-15-23-6Z', c.a); shape('M-22-12L-40-20L-34-10L-42-2L-22-6Z', c.a, 2); dot(0, -14, 4, c.b, 1.5); },
    helm: c => { shape('M-24-6C-26-34 26-34 24-6L16-12Q0-18-16-12Z', c.b); shape('M-4-28C-10-46 14-50 30-38C18-38 10-34 6-27Z', c.a); line('M0-28V-14', INK, 2); },
    feather: c => { shape('M-26-2C-28-32 6-40 24-18L28-6L14-14Q-6-22-20-8Z', c.a); shape('M12-26C18-46 34-50 42-46C34-42 32-30 16-22Z', c.b, 2); line('M15-25L38-44', c.a, 1.5); },
    halo: c => { g.beginPath(); g.ellipse(0, -38, 20, 6, 0, 0, 7); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.lineWidth = 4; g.strokeStyle = c.a; g.stroke(); shape('M-20-16Q0-26 20-16L18-12Q0-20-18-12Z', c.b, 2); },
    wizard: c => { shape('M-22-16C-10-26 -4-50 22-56C12-44 14-28 22-16Z', c.a); shape('M-34-14C-18-24 18-24 34-14C18-8-18-8-34-14Z', c.a); line('M-19-19Q0-25 20-19', c.b, 4); star(2, -34, 6, '#fff0a0'); },
    mask: c => { shape('M-23 6Q0 2 23 6L18 18Q0 24-18 18Z', c.a); shape('M-24-8C-28-32-8-36 0-26C8-36 28-32 24-8Q0-22-24-8Z', c.a); line('M-16-16h32', c.b, 3); },
    fangs: c => { shape('M-25 0C-30-34 30-34 25 0L18-12L10-6L0-18L-10-6L-18-12Z', c.b); side(() => shape('M12-26L26-44L22-22Z', c.a, 2)); dot(-9, -22, 3, c.a); dot(9, -22, 3, c.a); },
    kabuto: c => { shape('M-26-6C-26-34 26-34 26-6L32 2L18-6Q0-16-18-6L-32 2Z', c.b); side(() => shape('M4-24C10-30 22-34 24-50C30-34 22-22 10-18Z', '#ffd24a', 2)); dot(0, -18, 5, c.a, 2); line('M-22-10Q0-22 22-10', c.a, 3); },
    brim: c => { shape('M-16-18C-18-40-6-40 0-34C6-40 18-40 16-18Z', c.b); shape('M-36-20C-24-8 24-8 36-20C24-18-24-18-36-20Z', c.b); line('M-16-21Q0-16 16-21', c.a, 4); star(0, -26, 5, '#ffd24a'); },
    points: c => { side(() => { shape('M14 20C30 14 36-2 34-18C24-10 20 4 12 10Z', c.b); line('M30-10C28 2 22 10 15 15', c.a, 3); }); shape('M-16-18L0-14L16-18L8-24L0-30L-8-24Z', c.b, 2); dot(0, -21, 3, c.a, 1); },
    gem: c => { line('M-22-12Q0-24 22-12', c.b, 5); shape('M0-36L9-24L0-14L-9-24Z', c.a, 2); line('M0-32L-4-25', '#fff', 2); side(() => dot(17, -17, 3, c.a, 1)); },
    blob: c => { shape('M-20-14C-26-34-8-44 2-40C18-42 28-28 20-14Q14-10 12-18Q8-8 2-16Q-6-10-8-17Q-12-8-20-14Z', c.a); dot(-7, -28, 3, INK); dot(8, -28, 3, INK); dot(-10, -34, 3, '#fff'); },
    sun: c => { for (let i = 0; i < 7; i++) { const a = 3.5 + i * 0.4; shape(`M${Math.cos(a - 0.12) * 22} ${Math.sin(a - 0.12) * 22}L${Math.cos(a) * 38} ${Math.sin(a) * 38}L${Math.cos(a + 0.12) * 22} ${Math.sin(a + 0.12) * 22}Z`, c.a, 2); } line('M-21-10Q0-26 21-10', c.a, 6); dot(0, -18, 5, c.b, 2); },
    flames: c => { const f = Math.sin(at() * 8) * 3; shape(`M-20-14C-30-30-18-36-16-46C-8-36-10-30-6-30C-8-44 4-48 ${2 + f}-58C8-44 16-42 10-30C18-32 16-40 22-44C22-34 30-26 20-14Q0-26-20-14Z`, c.a); shape('M-8-20C-10-30-2-34 2-42C4-32 12-30 8-20Z', c.b, 0); },
    hood: c => { shape('M-28 12C-36-22-14-40 0-40C14-40 36-22 28 12L20 6C24-18 10-24 0-24C-10-24-24-18-20 6Z', c.b); line('M-22-12C-16-28 16-28 22-12', c.a, 3); },
    captain: c => { shape('M-34-16C-20-22-16-42 0-40C16-42 20-22 34-16C18-10-18-10-34-16Z', '#1c2f55'); dot(0, -27, 6, c.b, 1.5); line('M0-31v8M-4-25q4 4 8 0', INK, 1.5); line('M-26-16Q0-10 26-16', c.b, 2.5); },
    horns: c => side(() => { shape('M10-16C14-34 28-34 30-52C42-34 36-16 20-9Z', c.b); line('M30-46C34-34 31-24 22-15', c.a, 3); }),
    crown: c => { shape('M-19-16L-24-40L-11-28L0-45L11-28L24-40L19-16Q0-23-19-16Z', c.a); dot(0, -24, 4, c.b, 1.5); side(() => dot(11, -22, 2.5, '#ff4d5e', 1)); },
    starcrown: c => { line('M-22-14Q0-28 22-14', c.a, 5); star(0, -34, 13, c.a, 2); side(() => star(18, -28, 7, c.b)); },
  };
  // ---- in the hand: from the grip, pointing right ----
  const blade = (d, fill, c) => { line('M-8 0H8', INK, 9); line('M-8 0H8', '#6b4a2c', 5); shape(d, fill); shape('M7-11h6v22h-6z', c.a, 2); };
  const ARMS = {
    saber: c => { blade('M13-7C32-12 52-12 62 2C48 5 30 7 13 7Z', c.b, c); line('M18-3C34-6 46-6 54-2', c.a, 3); },
    shield: c => { g.save(); g.translate(14, 0); shape('M-6-24Q16-30 30-18C32 4 22 20 10 26C-2 20-10 4-6-24Z', c.b); shape('M1-16Q13-20 22-12C23 2 17 12 10 17C3 12-1 2 1-16Z', c.a, 2); star(11, -1, 7, '#fff'); g.restore(); },
    bow: c => { g.save(); g.translate(14, 0); line('M0-32C24-22 24 22 0 32', INK, 10); line('M0-32C24-22 24 22 0 32', c.a, 6); line('M0-32L0 32', '#fff', 1.5); line('M-8 0H32', '#8a5a34', 3.5); shape('M30-6L44 0L30 6Z', c.b, 2); g.restore(); },
    crozier: c => { line('M-12 0H46', INK, 8); line('M-12 0H46', c.a, 4); g.beginPath(); g.arc(54, -6, 11, 1.6, 7.4); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.lineWidth = 4; g.strokeStyle = c.a; g.stroke(); dot(54, -6, 5, '#fff', 1.5); },
    staff: c => { line('M-14 0H44', INK, 8); line('M-14 0H44', '#6b4a2c', 4); line('M40-10C52-16 64-8 62 0M40 10C52 16 64 8 62 0', c.a, 4); dot(52, 0, 9, c.b, 2.5); dot(49, -3, 3, '#fff'); },
    kunai: c => { line('M-12 0H8', INK, 8); line('M-12 0H8', c.a, 4); g.beginPath(); g.arc(-17, 0, 5, 0, 7); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); shape('M8-4L24-11L48 0L24 11L8 4Z', '#cdd6e8'); line('M12 0H40', c.a, 2); },
    fang: c => { blade('M13-8C34-14 48-6 60 10C44 2 30 6 13 7Z', c.a, { a: c.b }); dot(40, 12, 3, c.a, 1.5); dot(50, 17, 2, c.a, 1); },
    katana: c => { line('M-14 0H8', INK, 9); line('M-14 0H8', c.b, 5); line('M-10-2l4 4m2-4l4 4', c.a, 2); shape('M8-9h5v18h-5z', '#ffd24a', 2); shape('M13-4C34-7 54-9 70-14C66-2 44 5 13 5Z', '#eef3ff'); line('M16 1C34 0 50-3 62-8', c.a, 2); },
    gun: c => { shape('M-8-5L8-7L6 18L-8 16Z', c.b); shape('M-4-12H34V5H-4Z', '#aab2c4'); shape('M32-12L54-19V12L32 5Z', '#d9a43a'); dot(54, -3.5, 5, INK); dot(12, -3.5, 8, c.a, 2); line('M0-8H28', '#fff', 2.5); line('M8 6q4 8-4 8', INK, 2.5); },
    dagger: c => { blade('M13-7L46-3L56 0L46 3L13 7Z', '#e9dfe6', c); line('M16 0H48', c.a, 3); dot(52, 8, 3, c.a, 1); },
    book: c => { g.save(); g.translate(22, -6); shape('M-18-16L0-10L18-16V14L0 20L-18 14Z', c.a); shape('M-14-12L0-7L14-12V10L0 15L-14 10Z', '#fff6dc', 2); line('M0-7V15', INK, 2); star(0, -26, 8, c.b); g.restore(); },
    gelblade: c => { blade('M13-10C30-16 38-6 50-12C66-10 66 10 50 11C38 6 30 16 13 10Z', c.a + 'dd', { a: c.b }); dot(30, -4, 4, '#fff'); dot(48, 2, 2.5, '#fff'); },
    greatsword: c => { blade('M13-14L60-12L76 0L60 12L13 14Z', '#dfe8fa', c); shape('M18-4L60-3L68 0L60 3L18 4Z', c.b, 0); dot(22, 0, 5, c.a, 2); },
    flameblade: c => { const f = Math.sin(at() * 12 ) * 3; blade(`M13-8C24-18 28-8 36-17C42-8 50-14 ${62 + f}-10C58-2 66 0 72 0C56 12 30 9 13 8Z`, c.a, { a: c.b }); shape('M16-3C30-7 44-5 58 0C44 5 30 5 16 3Z', c.b, 0); },
    scythe: c => { line('M-18 0H52', INK, 8); line('M-18 0H52', '#4a3424', 4); shape('M46-4C48-22 30-36 6-34C34-48 66-30 60 2Z', '#e4ecf4'); line('M14-34C36-40 52-28 54-8', c.a, 3); dot(52, 0, 5, c.a, 2); },
    anchor: c => { line('M-10 0H54', INK, 11); line('M-10 0H54', c.a, 6); g.beginPath(); g.arc(30, 0, 27, -1.15, 1.15); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineWidth = 7; g.strokeStyle = c.a; g.stroke(); line('M14-11V11', c.b, 5); },
    glove: c => { g.save(); g.translate(8, 0); shape('M-6-8L4-10L4 10L-6 8Z', '#fff'); shape('M4-14C22-20 34-8 30 4C28 16 12 18 4 12Z', c.b); shape('M8 2C14-4 22-2 22 6C18 12 10 12 8 8Z', c.b, 2); line('M10-9q8-3 14 2', '#fff', 3); g.restore(); },
    scepter: c => { line('M-12 0H48', INK, 8); line('M-12 0H48', c.a, 4); dot(55, 0, 11, c.b, 2.5); shape('M50-10L52-20L58-14L64-18L62-8Z', c.a, 2); dot(51, -3, 3, '#fff'); },
    starblade: c => { blade('M13-8L52-6L58 0L52 6L13 8Z', '#fffdf0', c); line('M16 0H48', c.b, 3); star(62, 0, 13, c.a, 2); },
  };
  // ---- thrown when an ability goes off ----
  const SHOTS = {
    crescent: c => { shape('M-6-34C26-22 26 22-6 34C10 12 10-12-6-34Z', c.a, 2); line('M2-24C14-12 14 12 2 24', '#fff', 3); },
    ring: c => { for (const r of [16, 28]) { g.beginPath(); g.arc(0, 0, r, -1.1, 1.1); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.lineWidth = 5; g.strokeStyle = c.a; g.stroke(); } },
    arrow: c => { for (const y of [-16, 0, 16]) { line(`M${-26 + Math.abs(y)} ${y}h30`, '#8a5a34', 3); shape(`M${4 + Math.abs(y)} ${y - 6}l14 6l-14 6z`, c.a, 2); } },
    orb: c => { dot(0, 0, 18, c.a + '66'); dot(0, 0, 11, c.a, 2.5); dot(-3, -3, 4, '#fff'); line('M-18 0h-18M-16-9h-12M-16 9h-12', c.b, 3); },
    star: c => { g.save(); g.rotate(at() * 14); star(0, 0, 18, c.a, 2); star(0, 0, 8, '#fff', 0); g.restore(); },
    bullet: c => { for (const y of [-9, 9]) { shape(`M-8 ${y - 4}H8C16 ${y - 4} 16 ${y + 4} 8 ${y + 4}H-8Z`, '#ffd24a', 2); line(`M-12 ${y}h-22`, c.a, 3); } },
    flame: c => { shape('M16 0C12-18-8-18-18-8L-34-14L-26-2L-42 4L-22 8C-10 20 14 16 16 0Z', c.a, 2); dot(4, 0, 7, c.b); },
  };

  const back = raw(function (c, tier, sway) {
    // light behind, and from tier 3 a ring of power underfoot
    dot(0, -34, 46, c.a + '1c'); dot(0, -34, 32, c.a + '26');
    if (tier >= 3) { g.beginPath(); g.ellipse(0, 0, 40 + tier * 2, 10, 0, 0, 7); g.fillStyle = c.a + '40'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = c.a; g.stroke(); }
    if (tier >= 5) for (let i = 0; i < 9; i++) { const a = 3.25 + i * 0.36; shape(`M0-38L${Math.cos(a - 0.05) * 84} ${-38 + Math.sin(a - 0.05) * 84}L${Math.cos(a + 0.05) * 84} ${-38 + Math.sin(a + 0.05) * 84}Z`, c.b + '55', 0); }
    g.save(); g.translate(0, -38); BACKS[c.back](c, sway, tier); g.restore();
  });
  const front = raw(function (c, tier, head) {
    g.save(); g.translate(head.x, head.y); g.scale(head.r / 22, head.r / 22); HEADS[c.head](c); g.restore();
    if (tier >= 4) for (let i = 0; i < tier - 1; i++) { const a = at() * 1.8 + i * 6.283 / (tier - 1); star(Math.cos(a) * 42, -36 + Math.sin(a) * 15, 5, i % 2 ? c.b : c.a); }
  });
  // the moment an ability goes off: a flash around the hero and a shot flying at the foe
  const burst = raw(function (c, age) {
    const u = age / 0.42;
    g.save(); g.globalAlpha = 1 - u;
    g.beginPath(); g.arc(0, -38, 22 + u * 48, 0, 7); g.lineWidth = 7 * (1 - u) + 1; g.strokeStyle = c.a; g.stroke();
    for (let i = 0; i < 8; i++) { const a = i * 0.785, r = 30 + u * 50; line(`M${Math.cos(a) * r} ${-38 + Math.sin(a) * r}l${Math.cos(a) * 12} ${Math.sin(a) * 12}`, i % 2 ? c.b : c.a, 3.5); }
    g.globalAlpha = 1 - u * u; g.translate(44 + u * 190, -36); SHOTS[c.shot](c);
    g.restore();
  });

  let noHat = false, arm = null;
  const plainHat = hat;
  hat = function (id) { if (!noHat) plainHat(id); };
  const plainTool = tool, weapon = raw(c => ARMS[c.arm](c));
  tool = function (kind) { if (arm && kind === 'knife') weapon(arm); else plainTool(kind); };

  const body = chef;
  chef = function (x, y, k, opts = {}) {
    const who = !opts.gear && shownClass();
    if (!who || !CLASS_LOOKS[who.id]) return body(x, y, k, opts);
    const c = CLASS_LOOKS[who.id], bob = opts.bob || 0, sway = classPose ? 0 : Math.sin(at() * 3) * 4;
    const head = THEME === 'cozy' ? { x: 0, y: -60, r: 22 } : { x: 1, y: -61, r: 14.5 };
    const layer = paintIt => { g.save(); g.translate(x, y); g.scale(k, k); g.translate(0, bob * 3); paintIt(); g.restore(); };
    layer(() => back(c, who.tier, sway));
    noHat = true; arm = c; body(x, y, k, { ...opts, tint: c.coat || c.a }); noHat = false; arm = null;
    layer(() => front(c, who.tier, head));
    const age = who.kit ? now() - who.kit.noteAt : 1;
    if (age >= 0 && age < 0.42 && !calm) layer(() => burst(c, age));
  };

  // portraits of a class, wherever the menus ask for one
  const paintPortraits = () => {
    for (const el of $('rbox').querySelectorAll('canvas[data-classpic]:not([data-painted])')) {
      const [id, tier] = el.dataset.classpic.split(':'), big = el.width > 200, was = g;
      el.dataset.painted = '1'; g = el.getContext('2d');
      g.setTransform(el.width / 200, 0, 0, el.width / 200, 0, 0);
      classPose = { id, tier: +tier }; chef(90, 176, big ? 1.5 : 1.55, { kind: 'knife', mood: 'happy' }); classPose = null;
      g = was;
    }
  };
  new MutationObserver(paintPortraits).observe($('rbox'), { childList: true, subtree: true });
  sprites.clear();
}
const classPic = (id, tier, size = 60) => `<canvas class="classpic" data-classpic="${id}:${tier}" width="${size * 2}" height="${size * 2}" style="width:${size}px;height:${size}px;display:inline-block;vertical-align:middle" role="img" aria-label="${R_CLASSES.find(c => c.id === id).tiers[tier - 1]}"></canvas>`;
