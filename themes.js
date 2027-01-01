// Looks. "Cozy" is the game as drawn. The others are for players who want something grown-up: an inked,
// cel-shaded fantasy in three jewel colours, with travellers in place of cats and creatures in place of cartoons.
// The choice is kept on this device; the page reloads to apply it, so nothing is checked while playing.
const ADVENTURE_FACE = '"PNP Serif", "Palatino Linotype", Palatino, Georgia, serif';
const THEMES = {
  cozy: { name: 'Cozy (cats and bright colours)' },
  studio: { name: 'Azure Depths (ink and blue flame)', dark: true, font: ADVENTURE_FACE, ink: '#05040c', back: '#071040',
    art: { cloak: '#3b6fd6', leather: '#26356a', accent: '#9ff4ff', steel: '#d4ebff', sky: ['#050b2e', '#123a9c', '#3f8fe8'], swirl: '#4fb4ff', mote: '#bff6ff', spire: '#0a1650', land: ['multiply', '#7f9ef5'] } },
  office: { name: 'Amber Ruins (ink and gold)', dark: true, font: ADVENTURE_FACE, ink: '#100803', back: '#2a1503',
    art: { cloak: '#d0871c', leather: '#6e3c14', accent: '#fff0a8', steel: '#ffeac4', sky: ['#2c1403', '#96520c', '#f0b234'], swirl: '#ffc23c', mote: '#fff2b0', spire: '#431f04', land: ['multiply', '#ffd58a'] } },
  noir: { name: 'Crimson Thorn (ink and scarlet)', dark: true, font: ADVENTURE_FACE, ink: '#0c0307', back: '#26040d',
    art: { cloak: '#c4283c', leather: '#5e1c2c', accent: '#ffc2cc', steel: '#f6d8dc', sky: ['#1e030b', '#7e1129', '#d44c66'], swirl: '#ff6076', mote: '#ffe0e4', spire: '#33050f', land: ['multiply', '#e2929e'] } }
};
let THEME = 'cozy';
try { const t = localStorage.getItem('paws-theme'); if (THEMES[t]) THEME = t; } catch (e) { }

// one colour of the cozy art, as this theme paints it
const themed = new Map();
function themeColor(c) {
  if (THEME === 'cozy' || typeof c !== 'string') return c;
  let out = themed.get(c);
  if (out !== undefined) return out;
  out = c;
  let m = /^#([0-9a-f]{3,8})$/i.exec(c), rgb = null, a = 1;
  if (m) {
    let h = m[1];
    if (h.length < 6) h = [...h].map(x => x + x).join('');
    rgb = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
    if (h.length === 8) a = parseInt(h.slice(6), 16) / 255;
  } else if ((m = /^rgba?\(([^)]+)\)$/i.exec(c))) { const v = m[1].split(',').map(Number); rgb = v.slice(0, 3); a = v[3] ?? 1; }
  if (rgb) out = themeShade(rgb, a);
  if (themed.size > 2000) themed.clear();
  themed.set(c, out);
  return out;
}
function themeShade([r, g_, b], a) {
  r /= 255; g_ /= 255; b /= 255;
  const max = Math.max(r, g_, b), min = Math.min(r, g_, b), d = max - min;
  let l = (max + min) / 2, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = !d ? 0 : max === r ? ((g_ - b) / d + 6) % 6 : max === g_ ? (b - r) / d + 2 : (r - g_) / d + 4;
  h *= 60;
  const ink = Math.round(r * 255) === 42 && Math.round(g_ * 255) === 28 && Math.round(b * 255) === 63;
  if (ink) return THEMES[THEME].ink + (a < 1 ? themeHex(a) : '');
  const violet = h > 230 && h < 345 && l < 0.6;
  // the cozy purples become the theme's own jewel colour; everything else stays rich
  if (violet) {
    if (THEME === 'studio') { h = 222; s = 0.66; l *= 0.82; }
    else if (THEME === 'office') { h = 30; s = 0.62; l *= 0.72; }
    else { h = 347; s = 0.6; l *= 0.7; }
  } else s = Math.min(1, s * 1.06);
  const f = n => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return '#' + themeHex(f(0)) + themeHex(f(8)) + themeHex(f(4)) + (a < 1 ? themeHex(a) : '');
}
const themeHex = v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0');

// the themes' own art is painted with exactly the colours it names
let rawPaint = false;
const exact = draw => function (...a) { const was = rawPaint; rawPaint = true; try { return draw.apply(this, a); } finally { rawPaint = was; } };

if (THEME !== 'cozy') {
  document.documentElement.dataset.theme = THEME;
  if (THEMES[THEME].dark) document.documentElement.dataset.dark = '';
  // every canvas paints through the theme
  const proto = CanvasRenderingContext2D.prototype;
  for (const key of ['fillStyle', 'strokeStyle']) {
    const own = Object.getOwnPropertyDescriptor(proto, key);
    Object.defineProperty(proto, key, { ...own, set(v) { own.set.call(this, rawPaint ? v : themeColor(v)); } });
  }
  const font = Object.getOwnPropertyDescriptor(proto, 'font'), face = THEMES[THEME].font;
  Object.defineProperty(proto, 'font', { ...font, set(v) { font.set.call(this, v.replace(/(px\s+).*/, '$1' + face)); } });
  const stop = CanvasGradient.prototype.addColorStop;
  CanvasGradient.prototype.addColorStop = function (at, c) { stop.call(this, at, rawPaint ? c : themeColor(c)); };
}

// ---- once everything else has loaded: figures instead of cartoons, plain words instead of stickers ----
function dressTheme() {
  const settings = document.querySelector('#settings .scroll');
  settings.insertAdjacentHTML('afterbegin', `<h2>Theme</h2><label class="field">The look of the whole game<select id="theme">${Object.entries(THEMES).map(([k, t]) => `<option value="${k}">${t.name}</option>`).join('')}</select></label>`);
  const pick = document.getElementById('theme');
  pick.value = THEME;
  pick.onchange = () => { try { localStorage.setItem('paws-theme', pick.value); } catch (e) { } persist(); location.reload(); };
  if (THEME === 'cozy') return;

  document.title = 'PNP Rhythm';
  const title = document.querySelector('#menu h1');
  if (title) title.innerHTML = 'PNP <span>Rhythm</span>';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', THEMES[THEME].back);
  // nothing on the home screen may keep the cozy backdrop chosen in the shop
  const menu = document.getElementById('menu'); menu.style.backgroundColor = menu.style.backgroundImage = '';

  const art = THEMES[THEME].art, edge = THEMES[THEME].ink;
  document.fonts?.load('700 20px "PNP Serif"').then(() => sprites.clear()).catch(() => { });
  // flat colours and a heavy ink line, like a picture in an old storybook
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => themeHex((parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t) / 255)).join('');
  const dim = (c, t = 0.35) => mix(c, '#140d08', t), lit = (c, t = 0.3) => mix(c, '#fff3d0', t);
  // ink drawing: a heavy black line, one hard shadow to the lower right and a white rim of light to the upper left
  const ink = (d, fill, line = 2.5) => {
    const p = typeof d === 'string' ? new Path2D(d) : d;
    if (fill) { g.fillStyle = fill; g.fill(p); }
    if (fill && line >= 2.2) {
      g.save(); g.clip(p);
      const shadow = new Path2D(); shadow.rect(-400, -400, 800, 800); shadow.addPath(p, new DOMMatrix().translate(-6, -5));
      g.fillStyle = '#0a001c5c'; g.fill(shadow, 'evenodd');
      g.translate(3.2, 2.8); g.lineWidth = 2.2; g.strokeStyle = '#ffffffc4'; g.stroke(p);
      g.restore();
    }
    if (line) { g.lineWidth = line * 1.3; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = edge; g.stroke(p); }
  };
  const line = (d, col, w) => { g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = col; g.stroke(new Path2D(d)); };
  const dot = (x, y, r, fill, w = 0) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = edge; g.stroke(); } };
  const glow = (x, y, r, col) => { dot(x, y, r * 2.6, col + '2e'); dot(x, y, r * 1.6, col + '55'); dot(x, y, r, col); dot(x - r * 0.3, y - r * 0.3, r * 0.4, '#ffffff'); };
  const floor = (w) => { g.beginPath(); g.ellipse(0, 0, w, w * 0.2, 0, 0, 7); g.fillStyle = '#0005'; g.fill(); };

  // a traveller's face under a hood
  catHead = exact(function (x, y, s, look, mood = '') {
    const hood = themeColor(look.col).slice(0, 7), n = parseInt(hood.slice(1), 16), skin = ['#e9bd92', '#c99268', '#9a6a48', '#f0cda6'][n % 4];
    g.save(); g.translate(x, y); g.scale(s / 13, s / 13);
    ink('M-14 9C-18-9-8-18 2-17C13-16 18-5 14 10L8 13L-9 13Z', hood);
    ink('M-9 3C-9-8-3-10 2-10C9-10 10-3 9 4C8 10 3 13-1 13C-5 13-9 9-9 3Z', skin, 1.8);
    ink('M-9-2C-6-11 6-12 10-3C4-5 1-8-2-5C-4-3-7-3-9-2Z', dim(hood, 0.55), 0);
    if (mood === 'hurt') line('M-6 0l4 3M-2 0l-4 3M3 0l4 3M7 0l-4 3', edge, 1.6);
    else { dot(-3.5, 1.5, 1.5, edge); dot(4, 1.5, 1.5, edge); }
    line('M-2 8h5', edge, 1.3);
    line('M-11-2C-10-11-3-14 3-13', lit(hood, 0.35), 2);
    g.restore();
  });
  // the hero: a sword-bearing adventurer in cloak, jerkin and boots
  chef = exact(function (x, y, k, { bob = 0, swing = 0, mood = '', kind = 'knife', gear, tint } = {}) {
    const cloak = tint || art.cloak;
    const look = worn('chef', gear).look, sash = themeColor(worn('apron', gear).col).slice(0, 7), wave = bob * 4 + swing * 7;
    g.save(); g.translate(x, y); g.scale(k, k); floor(28);
    ink('M-12-22L-4-22L-4-4L-2 0L-15 0L-13-5Z', dim(art.leather), 2);
    ink('M3-22L11-22L13-5L18 0L4 0Z', dim(art.leather), 2);
    g.translate(0, bob * 2);
    ink(`M-9-50C-24-44 ${-30 - wave}-30 ${-38 - wave} ${-10 - wave * 0.5}L${-28 - wave * 0.6}-14L-24-6L-16-13L-6-10L4-40Z`, cloak);
    line(`M-13-42C-22-34 ${-26 - wave * 0.6}-24 ${-29 - wave * 0.8}-16`, dim(cloak), 2.5);
    ink('M-12-49C-4-53 6-53 12-49L15-21L8-18L2-22L-6-18L-15-21Z', art.leather);
    ink('M-13-32H13L14-26H-14Z', sash, 2);
    ink('M-3-33h7v8h-7z', art.accent, 1.8);
    line('M-9-47L10-33', dim(art.leather, 0.55), 3.5);
    dot(-10, -47, 7, art.steel, 2.2); dot(-10, -47, 2, dim(art.steel));
    catHead(1, -61, 13, look, mood);
    const hx = 20 + swing * 16, hy = -34 - swing * 6;
    if (swing > 0.15) { g.beginPath(); g.arc(8, -42, 52, -1.5, -1.5 + swing * 2.1); g.strokeStyle = '#f6ead0aa'; g.lineWidth = 5; g.lineCap = 'round'; g.stroke(); }
    line(`M8-43L${hx} ${hy}`, edge, 10); line(`M8-43L${hx} ${hy}`, art.leather, 6);
    g.translate(hx, hy); g.rotate(-0.9 + swing * 1.35); tool(kind); dot(0, 0, 5.5, dim(art.leather), 2);
    g.restore();
  });

  // ---- the bestiary. Each stands on (0, 0) and faces the hero on the left ----
  const BEASTS = {
    slime(c, t, eye) {
      ink('M-42-4C-48-28-34-30-30-48C-24-72 4-80 18-64C26-54 40-52 40-34C40-22 50-12 40-3C26 3 16-2 4 2C-12 4-30 2-42-4Z', c, 3);
      ink('M20-58C36-48 36-30 40-20C44-10 42-5 36-3C24 0 16-4 6 0C24-14 30-34 20-58Z', dim(c, 0.28), 0);
      ink('M-24-52C-16-66-2-70 8-64C-4-62-14-56-18-46Z', lit(c, 0.45), 0);
      ink('M-30-42L-14-36L-28-32ZM10-42L-6-36L8-32Z', eye, 2.2);
      ink('M-32-22C-20-14 0-14 12-22C8-6-24-4-32-22Z', edge, 0);
      ink('M-26-19l4 7 4-5 4 6 5-6 4 5 5-6', '#efe3c4', 1.2);
      line('M22-22l12-8M24-30c-4 0-4 8 2 8', '#efe3c4', 3);
    },
    beast(c, t, eye) {
      ink(`M26-40C44-46 50-${58 + t * 4} 46-${72 + t * 4}C60-58 58-36 34-26Z`, c, 3);
      for (const x of [-6, 24]) ink(`M${x}-28L${x + 10}-28L${x + 6}-12L${x + 10}-1H${x - 4}L${x - 2}-14Z`, dim(c, 0.4), 2.5);
      ink('M-18-52C-4-64 24-60 34-42C40-28 30-20 18-22C4-24-6-18-18-24C-28-30-28-44-18-52Z', c, 3);
      for (const x of [-18, 14]) ink(`M${x}-30L${x + 10}-28L${x + 5}-10L${x + 7}-1H${x - 8}L${x - 4}-14Z`, c, 2.5);
      ink('M-6-58L2-70L4-58L14-68L14-55L26-62L22-48C8-58-2-52-6-44Z', dim(c, 0.35), 2);
      ink('M-12-62L-8-84L-22-72L-32-84L-34-66C-44-62-54-54-58-48L-56-42L-40-42L-38-38L-52-34C-46-26-28-26-18-34C-8-40-6-52-12-62Z', c, 3);
      ink('M-38-58l12 2-9 5z', eye, 1.8);
      ink('M-52-42l3 8 4-7 4 7 3-8', '#efe3c4', 1.2);
      dot(-57, -48, 3.5, edge);
    },
    mush(c, t, eye) {
      for (const d of [-1, 1]) ink(`M${d * 14}-34C${d * 30}-32 ${d * 34}-${22 + t * 5} ${d * 36}-${14 + t * 5}l${d * 6} 6l${-d * 8}-1l${d * 1} 7l${-d * 6}-6C${d * 24}-22 ${d * 18}-22 ${d * 10}-24Z`, '#cdb891', 2.5);
      ink('M-18-46C-14-30-22-10-28 0L-10-3L-2 1L8-3L26 0C18-12 16-30 18-46Z', '#d9c59c', 3);
      ink('M6-44C8-28 8-14 16-2L26 0C18-12 16-30 18-46Z', '#a98f66', 0);
      ink('M-48-46C-46-72-24-88 2-88C28-88 46-70 48-46C30-54 16-40 0-46C-16-40-30-54-48-46Z', c, 3);
      for (const [x, y, r] of [[-22, -68, 7], [6, -76, 5], [26, -62, 6], [-4, -58, 3]]) dot(x, y, r, lit(c, 0.65), 1.5);
      ink('M-16-36l10 4-9 4zM12-36l-10 4 9 4z', edge, 0); dot(-10, -32, 1.8, eye); dot(8, -32, 1.8, eye);
      line('M-9-18q7-6 14 0', edge, 3);
    },
    bat(c, t, eye) {
      const up = t * 16;
      for (const d of [-1, 1]) {
        ink(`M${d * 8}-56C${d * 24}-${84 + up} ${d * 46}-${88 + up} ${d * 68}-${74 + up}C${d * 60}-${64 + up * 0.6} ${d * 62}-52 ${d * 58}-${40 - up * 0.4}Q${d * 50}-52 ${d * 42}-${38 - up * 0.3}Q${d * 34}-50 ${d * 26}-36Q${d * 20}-46 ${d * 8}-38Z`, dim(c, 0.3), 3);
        line(`M${d * 8}-54L${d * 44}-${74 + up}L${d * 58}-${42 - up * 0.4}M${d * 44}-${74 + up}L${d * 42}-${40 - up * 0.3}`, edge, 1.6);
      }
      ink('M-15-52L-20-82L-6-68C-2-70 2-70 6-68L20-82L15-52C20-34 10-22 0-22C-10-22-20-34-15-52Z', c, 3);
      ink('M-10-55l9 4-8 4zM10-55l-9 4 8 4z', eye, 1.8);
      ink('M-9-38Q0-30 9-38L5-31L2-36L-2-36L-5-31Z', '#efe3c4', 1.8);
      line('M-6-22v7M6-22v7', edge, 3);
    },
    fish(c, t, eye) {
      ink(`M14-4C44-10 46-40 30-50C50-48 62-30 52-${14 + t * 4}L64-${22 + t * 4}L58 0L30 2Z`, dim(c, 0.3), 3);
      ink('M-14 0C-4-20 10-24 8-40C6-54-14-50-22-60L2-84C28-76 34-52 28-36C22-18 24-8 30 0Z', c, 3);
      ink('M2-84L14-96L14-80L28-88L24-70L38-70L30-56L40-48L28-40C34-56 24-76 2-84Z', art.accent, 2);
      ink('M8-74C-4-90-26-86-36-72L-56-66L-52-58L-34-58L-44-46L-24-46C-6-44 10-56 8-74Z', c, 3);
      ink('M-30-70l12 1-8 6z', eye, 1.8);
      ink('M-52-58l4 6 4-6 4 6 4-6M-40-46l4-6 4 5 4-5', '#efe3c4', 1.2);
      for (const [x, y] of [[14, -50], [18, -36], [12, -22], [20, -14]]) line(`M${x}-${-y}q6 5 12 0`, lit(c, 0.35), 2);
      for (const x of [-26, 6, 38]) line(`M${x - 14} 2q7-7 14 0t14 0`, '#cfe4e8', 2.5);
    },
    pot(c, t, eye) {
      for (const d of [-1, 1]) {
        ink(`M${d * 12}-24L${d * 28}-24L${d * 32} 0L${d * 10} 0Z`, dim(c, 0.25), 3);
        ink(`M${d * 28}-66L${d * 48}-60L${d * 54}-${36 + t * 4}L${d * 40}-${32 + t * 4}L${d * 30}-48Z`, c, 3);
        ink(`M${d * 38}-${36 + t * 4}l${d * 20}-4l${d * 4} 20l${-d * 20} 6z`, dim(c, 0.15), 3);
      }
      ink('M-30-70L-12-78L20-76L32-62L26-26L2-18L-26-26L-34-52Z', c, 3);
      ink('M20-76L32-62L26-26L2-18L16-34L18-58Z', dim(c, 0.3), 0);
      ink('M-30-70L-12-78L2-66L-20-58Z', lit(c, 0.2), 0);
      ink('M-17-90L13-92L19-74L-19-72Z', c, 3);
      ink('M-12-84h9v5h-9zM4-84h9v5h-9z', eye, 1.5);
      line('M0-60l9 12-9 12-9-12zM0-54v12', art.accent, 3);
      line('M-28-44l12 6-4 10M22-64l-6 10', edge, 1.6);
    },
    toast(c, t, eye) {
      const f = t * 5;
      for (const d of [-1, 1]) ink(`M${d * 18}-56C${d * 40}-54 ${d * 48}-${40 + f} ${d * 52}-${30 + f}l${d * 2} 10l${-d * 6}-6l${-d * 1} 9l${-d * 5}-9C${d * 34}-36 ${d * 26}-40 ${d * 16}-40Z`, dim(c, 0.2), 2.5);
      ink(`M-30-44C-30-80-12-96 0-98C14-96 30-80 30-44L${40 + f} -6L24-16L18 0L8-14L-2-2L-10-16L-22-4L-24-18L${-40 + f}-8Z`, c, 3);
      ink('M10-92C24-80 30-64 30-44L40-6L24-16C22-46 24-72 10-92Z', dim(c, 0.3), 0);
      ink('M-18-62C-18-80-8-84 0-84C10-84 18-78 18-62C18-48 8-42 0-42C-10-42-18-48-18-62Z', edge, 0);
      ink('M-15-72L-2-64L-9-60ZM17-72L4-64L11-60Z', eye, 1.6);
      line('M-16-30l8 6M8-28l10-4', lit(c, 0.3), 2);
    },
    pepper(c, t, eye) {
      line(`M22-34L${44 + t * 3}-78`, edge, 9); line(`M22-34L${44 + t * 3}-78`, art.leather, 5);
      ink(`M${38 + t * 3}-72L${52 + t * 3}-94L${54 + t * 3}-72Z`, art.steel, 2.2);
      for (const d of [-1, 1]) ink(`M${d * 8}-22L${d * 16}-10L${d * 22} 0L${d * 6} 0L${d * 2}-18Z`, dim(c, 0.35), 2.5);
      ink('M-16-46C-6-52 8-52 16-46L20-20L8-24L0-16L-8-24L-20-20Z', art.leather, 3);
      ink('M14-42L28-34L24-28L10-32Z', c, 2.5);
      ink('M-14-44L-30-26L-22-22L-8-34Z', c, 2.5);
      ink('M-18-62L-46-74L-22-52C-20-40-10-36 0-36C10-36 20-40 22-52L46-74L18-62C14-80-14-80-18-62Z', c, 3);
      ink('M-14-62l12 4-10 4zM14-62l-12 4 10 4z', eye, 1.8);
      ink('M-12-47Q0-38 12-47L8-40L4-44L0-40L-4-44L-8-40Z', '#efe3c4', 1.8);
    },
    egg(c, t, eye) {
      for (const d of [-1, 1]) ink(`M${d * 14}-46C${d * 30}-${82 + t * 8} ${d * 50}-${80 + t * 8} ${d * 62}-${68 + t * 8}L${d * 50}-58L${d * 56}-40L${d * 40}-44L${d * 38}-28L${d * 20}-32Z`, dim(c, 0.3), 3);
      ink(`M20-12C40-4 56-10 60-${24 + t * 3}L66-10C56 4 34 6 16 0Z`, c, 3);
      for (const d of [-1, 1]) ink(`M${d * 10}-16L${d * 24}-14L${d * 28} 0L${d * 8} 0Z`, dim(c, 0.2), 2.5);
      ink('M-20-46C-12-58 12-58 20-46C30-28 22-8 0-8C-22-8-30-28-20-46Z', c, 3);
      ink('M-10-44C-4-48 6-48 10-44L12-14C4-9-4-9-12-14Z', lit(c, 0.45), 2);
      for (const y of [-36, -28, -20]) line(`M-10 ${y}h20`, dim(c, 0.3), 1.6);
      for (const d of [-1, 1]) ink(`M${d * 8}-78C${d * 16}-96 ${d * 30}-96 ${d * 34}-88C${d * 24}-88 ${d * 20}-80 ${d * 18}-72Z`, '#e7d9b4', 2.5);
      ink('M-20-70C-16-84 16-84 20-70L16-52L8-44H-8L-16-52Z', c, 3);
      ink('M-14-68l11 4-9 4zM14-68l-11 4 9 4z', eye, 1.8);
      dot(-4, -51, 1.8, edge); dot(4, -51, 1.8, edge);
      ink('M-9-45l3 6 3-6M3-45l3 6 3-6', '#efe3c4', 1.2);
    }
  };
  const HEAD = { slime: -76, beast: -82, mush: -88, bat: -80, fish: -92, pot: -92, toast: -98, pepper: -80, egg: -88 };
  monster = exact(function (x, y, f, k, { bob = 0, hit = false } = {}) {
    const kind = BEASTS[f.ing || f.shape] ? (f.ing || f.shape) : 'slime', col = themeColor(f.col || '#8a8a6a').slice(0, 7);
    g.save(); g.translate(x, y); g.scale(k, k); floor(f.boss ? 50 : 38);
    if (f.boss) g.scale(0.96, 0.96);
    g.scale(1 + (hit ? 0.1 : 0), 1 - (hit ? 0.1 : 0) + bob * 0.04); g.translate(0, -bob * (kind === 'bat' || kind === 'toast' ? 7 : 2));
    BEASTS[kind](hit ? lit(col, 0.6) : col, bob, hit ? '#ffffff' : f.boss ? '#fff06a' : art.accent);
    // a boss wears the old iron crown
    if (f.boss) { const t = HEAD[kind] + 6; ink(`M-18 ${t}L-22 ${t - 18}L-10 ${t - 9}L0 ${t - 21}L10 ${t - 9}L22 ${t - 18}L18 ${t}Z`, '#d6a53d', 2.5); dot(0, t - 6, 3.2, '#a8301f', 1.5); }
    g.restore();
  });
  // friends wait at a tavern table
  diner = exact(function (x, y, c, combo, ms, beat) {
    const by = y - beat * 2, coat = themeColor(c.col).slice(0, 7);
    ink(`M${x - 18} ${y - 22}C${x - 18} ${by - 50} ${x - 8} ${by - 56} ${x} ${by - 56}C${x + 8} ${by - 56} ${x + 18} ${by - 50} ${x + 18} ${y - 22}Z`, dim(coat, 0.2));
    catHead(x, by - 66, 15, c);
    ink(`M${x - 40} ${y - 26}h80v9h-80z`, art.leather); for (const d of [-32, 26]) ink(`M${x + d} ${y - 17}h6v19h-6z`, dim(art.leather), 2);
    ink(`M${x + 18} ${y - 40}h12v14h-12z`, art.steel, 2); line(`M${x + 30} ${y - 37}q7 3 0 8`, edge, 2.5);
    if (combo > 3) text('♪', x - 28, by - 76, 18, art.accent);
  });
  rpgPerson = exact(function (sx, sy, S, col, ms, night) {
    const k = S / 62, c = themeColor(col).slice(0, 7);
    g.save(); g.translate(sx, sy + S * 0.25); g.scale(k, k); floor(20);
    ink('M-11-36C-4-40 4-40 11-36L18-4L8-7L0-2L-8-7L-18-4Z', night ? dim(c) : c);
    ink('M-13-23h26v6h-26z', art.leather, 1.8);
    catHead(0, -47, 13, { col: c }, '');
    g.restore();
  });

  // ---- the land of the RPG gets its own light; each block is graded once, so it costs nothing while walking
  const [blend, tint] = art.land;
  const graded = new WeakSet(), chunk = rpgChunk;
  rpgChunk = exact(function (...a) {
    const was = rawPaint; rawPaint = false; const c = chunk(...a); rawPaint = was;
    if (!graded.has(c)) {
      graded.add(c);
      const x = c.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = blend; x.fillStyle = tint; x.fillRect(0, 0, c.width, c.height); x.restore();
    }
    return c;
  });

  // ---- the backdrop: a jewel-coloured hollow, lit from deep inside, with thorns, curling flame and drifting motes
  const drift = (t, speed, wide, W, draw) => {
    const shift = (t * speed) % wide, first = Math.floor(t * speed / wide);
    for (let i = -1, x = -shift - wide; x < W + wide; i++, x += wide) draw(x, ((first + i) * 7919 + 13) % 101 / 101);
  };
  const thorn = new Path2D('M-14 0C-12-30-2-44-10-70C-12-84-2-96 10-100C2-90 2-82 8-72C20-52 8-34 16 0Z');
  const curl = new Path2D('M-16 0C-30-22-4-30-12-50C-16-62-6-72 4-70C14-68 14-56 6-55C10-60 6-65 1-63C-6-58 4-46 12-36C24-22 20-8 14 0Z');
  const put = (p, x, y, sx, sy, fill, line) => {
    g.save(); g.translate(x, y); g.scale(sx, sy); g.fillStyle = fill; g.fill(p);
    if (line) { g.lineWidth = line / Math.abs(sy); g.lineJoin = 'round'; g.strokeStyle = edge; g.stroke(p); }
    g.restore();
  };
  const scene = (W, h, t, g0) => {
    const sky = g.createLinearGradient(0, 0, W * 0.25, h); art.sky.forEach((c, i) => sky.addColorStop(i / 2, c)); g.fillStyle = sky; g.fillRect(0, 0, W, h);
    for (const [at, wide] of [[0.18, 46], [0.34, 16], [0.7, 70]]) { g.beginPath(); g.moveTo(W * at, 0); g.lineTo(W * at + wide, 0); g.lineTo(W * at + wide - h * 0.7, h); g.lineTo(W * at - h * 0.7, h); g.fillStyle = '#ffffff12'; g.fill(); }
    dot(W * 0.62, h * 0.5, h * 0.42, art.mote + '18'); dot(W * 0.62, h * 0.5, h * 0.24, art.mote + '26');
    drift(t, 3, 84, W, (x, n) => put(thorn, x, g0 + 4, (n > 0.5 ? -1 : 1) * (0.8 + n * 0.5), h * (0.0042 + n * 0.0036), art.spire + 'b0', 0));
    drift(t, 9, 150, W, (x, n) => put(curl, x + 40, g0 + 3, (n > 0.5 ? -1 : 1) * h / 210, h / 210 * (0.8 + n * 0.5), art.swirl + 'd8', 2.6));
    for (let i = 0; i < 24; i++) {
      const x = (i * 97.3 + Math.sin(t * 0.7 + i) * 14 + W) % W, y = g0 - ((i * 37.9 + t * (6 + i % 5 * 3)) % g0), r = i % 7 === 0 ? 5 : i % 3 + 1;
      dot(x, y, r * 2.2, art.mote + '22'); dot(x, y, r * 0.8, art.mote + 'dd');
    }
    g.fillStyle = edge; g.fillRect(0, g0, W, h - g0);
    drift(t, 24, 52, W, (x, n) => { g.beginPath(); g.moveTo(x, g0 + 2); g.lineTo(x + 14, g0 - 8 - n * 9); g.lineTo(x + 22, g0 - 1); g.lineTo(x + 34, g0 - 5 - n * 5); g.lineTo(x + 52, g0 + 2); g.fillStyle = edge; g.fill(); });
    g.fillStyle = art.swirl; g.fillRect(0, g0 + 5, W, 2);
    drift(t, 24, 64, W, (x, n) => dot(x + 24, g0 + 18 + n * 14, 1.5 + n * 2, art.swirl + '88'));
  };
  nightScene = exact(function (W, h, t) { scene(W, h, t, h - 36); });
  quirk = function () { };
  paw = function (x, y, s) { circle(x, y, s * 0.8, '#ffffffcc'); };

  // stickers off the labels: a button that is only a picture keeps it
  const sticker = /(?:\p{Extended_Pictographic}|\uFE0F|\u200D)+\s*/gu;
  const clean = root => {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let t = walk.nextNode(); t; t = walk.nextNode()) {
      if (t.data.includes('Paws and Pans')) t.data = t.data.replaceAll('Paws and Pans', 'PNP Rhythm');
      const host = t.parentElement?.closest('button,h1,h2,h3,label');
      if (!host || host.closest('#skills,#codepad,#board,#pad')) continue;
      const plain = t.data.replace(sticker, '');
      if (plain !== t.data && /[\p{L}\p{N}]/u.test(host.textContent.replace(sticker, ''))) t.data = plain;
    }
  };
  const roots = ['menu', 'player', 'rbox', 'ract'].map(id => document.getElementById(id)).filter(Boolean);
  const watch = new MutationObserver(() => { watch.disconnect(); roots.forEach(clean); listen(); });
  const listen = () => roots.forEach(r => watch.observe(r, { childList: true, subtree: true, characterData: true }));
  roots.forEach(clean); listen();
  // anything painted before this is painted again
  sprites.clear(); useCast();
}
