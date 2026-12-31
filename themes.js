// Looks. "Cozy" is the game as drawn. The others are for players who want something that reads as grown-up:
// their own colours and type, plain panels, and figures and shapes in place of cats and cartoon monsters.
// The choice is kept on this device; the page reloads to apply it, so nothing is checked while playing.
const THEMES = {
  cozy: { name: 'Cozy (cats and bright colours)' },
  studio: { name: 'Neon Midnight (deep blue and neon)', dark: true, font: 'system-ui, -apple-system, Roboto, sans-serif', ink: '#05060f', back: '#070a18',
    art: { sky: ['#070a1e', '#2a1b5c'], orb: '#ff4fa3', halo: '#ff4fa3', far: '#1b1f4d', near: '#0d1030', lit: ['#35e0ff', '#ff4fa3', '#ffc04d'], ground: '#0a0c22', line: '#35e0ff', coat: ['#3a4380', '#141a3d'], accent: '#35e0ff', second: '#ff4fa3', gem: '#ffc04d', stars: true } },
  office: { name: 'Daylight Gallery (bright and elegant)', font: 'system-ui, -apple-system, Roboto, sans-serif', ink: '#1f2340', back: '#eef0fb',
    art: { sky: ['#7f8cf0', '#ffc9b0'], orb: '#fff3d6', halo: '#ffe3a8', far: '#8f86cf', near: '#4d4a8c', lit: ['#fff1c4', '#ffd9c2', '#c9f3e4'], ground: '#3b3a6e', line: '#ffb59e', coat: ['#5b5fd6', '#2c2f7a'], accent: '#ff6b5e', second: '#10b58a', gem: '#f2a93b', stars: false } },
  noir: { name: 'Noir Deco (black, gold and crimson)', dark: true, font: 'Georgia, "Times New Roman", serif', ink: '#0a0807', back: '#0b0908',
    art: { sky: ['#050404', '#3a1014'], orb: '#f1dfae', halo: '#d4a94e', far: '#2a1d1b', near: '#110d0c', lit: ['#d4a94e', '#c8202f', '#f1dfae'], ground: '#0d0a09', line: '#d4a94e', coat: ['#3b3431', '#141110'], accent: '#c8202f', second: '#d4a94e', gem: '#d4a94e', stars: true, rays: true } }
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
  if (THEME === 'studio') { if (violet) { h = 232; s = 0.5; l *= 0.68; } else s = Math.min(1, s * 1.08); }
  else if (THEME === 'office') { if (violet) { h = 236; s *= 0.62; l = l * 0.78 + 0.13; } else s *= 0.95; }
  else if (s > 0.55 && (h < 18 || h > 335)) { h = 354; s = 0.72; l = Math.min(l, 0.52); }
  else if (s > 0.5 && h >= 28 && h < 65) { h = 41; s = 0.6; l = Math.min(l, 0.6); }
  else if (violet) { h = 20; s = 0.14; l *= 0.55; }
  else { s *= 0.08; l = Math.max(0, Math.min(1, (l - 0.5) * 1.15 + 0.46)); }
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
  const fade = (x0, y0, x1, y1, a, b) => { const f = g.createLinearGradient(x0, y0, x1, y1); f.addColorStop(0, a); f.addColorStop(1, b); return f; };
  // a shape filled and outlined with exactly these colours
  const shape = (pts, fill, line = 2.5, stroke_ = edge) => {
    g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fill; g.fill();
    if (line) { g.lineWidth = line; g.lineJoin = 'round'; g.strokeStyle = stroke_; g.stroke(); }
  };
  const dot = (x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); };

  // a head is a polished helmet with a glowing visor
  catHead = exact(function (x, y, s, look, mood = '') {
    const col = themeColor(look.col), eye = mood === 'hurt' ? '#ff4d5f' : art.accent;
    g.beginPath(); g.arc(x, y, s * 0.92, 0, 7); g.fillStyle = fade(x, y - s, x, y + s, col, art.coat[0]); g.fill(); g.lineWidth = 2; g.strokeStyle = edge; g.stroke();
    shape([[x - s * 0.72, y - s * 0.2], [x + s * 0.72, y - s * 0.2], [x + s * 0.55, y + s * 0.18], [x - s * 0.55, y + s * 0.18]], edge, 0);
    shape([[x - s * 0.55, y - s * 0.08], [x + s * 0.55, y - s * 0.08], [x + s * 0.46, y + s * 0.07], [x - s * 0.46, y + s * 0.07]], eye, 0);
    g.beginPath(); g.arc(x, y, s * 0.68, 3.7, 4.6); g.strokeStyle = '#ffffff88'; g.lineWidth = s * 0.12; g.lineCap = 'round'; g.stroke();
  });
  // the cook: a swordsman in a long coat, scarf trailing
  chef = exact(function (x, y, k, { bob = 0, swing = 0, mood = '', kind = 'knife', gear } = {}) {
    const look = worn('chef', gear).look, sash = themeColor(worn('apron', gear).col);
    g.save(); g.translate(x, y); g.scale(k, k); dot(0, 0, 0, edge);
    g.beginPath(); g.ellipse(0, 0, 28, 6, 0, 0, 7); g.fillStyle = '#0006'; g.fill();
    for (const d of [-1, 1]) shape([[d * 4, -22], [d * 11, -22], [d * 14, -1], [d * 7, -1]], edge, 1.5);
    g.translate(0, bob * 2);
    const wave = bob * 5 + swing * 6;
    shape([[-8, -49], [-30 - wave, -46 + wave * 0.4], [-44 - wave, -30 - wave * 0.3], [-24, -37], [-9, -41]], art.accent, 2);
    shape([[-12, -48], [12, -48], [20, -12], [6, -18], [-6, -12], [-21, -12]], fade(0, -48, 0, -12, art.coat[0], art.coat[1]), 2.5);
    shape([[-14, -31], [14, -31], [15, -26], [-15, -26]], sash, 0);
    shape([[-12, -48], [-2, -40], [-7, -30]], '#ffffff22', 0);
    catHead(0, -61, 13, look, mood);
    const hx = 20 + swing * 16, hy = -34 - swing * 6;
    if (swing > 0.15) { g.beginPath(); g.arc(8, -42, 52, -1.5, -1.5 + swing * 2.1); g.strokeStyle = art.accent + '88'; g.lineWidth = 9; g.lineCap = 'round'; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#ffffffcc'; g.stroke(); }
    g.lineCap = 'round'; g.beginPath(); g.moveTo(8, -43); g.lineTo(hx, hy); g.strokeStyle = edge; g.lineWidth = 9; g.stroke(); g.strokeStyle = art.coat[0]; g.lineWidth = 5; g.stroke();
    g.translate(hx, hy); g.rotate(-0.9 + swing * 1.35); tool(kind);
    g.restore();
  });
  // a foe is a living crystal: its shape and colour tell one kind from another
  monster = exact(function (x, y, f, k, { bob = 0, hit = false } = {}) {
    const n = [...String(f.id || f.name || f.ing)].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7), sides = 4 + n % 4;
    const R = f.boss ? 44 : 34, cy = f.boss ? -58 : -48, turn = -1.5708 + (n % 3) * 0.3, col = themeColor(f.col || '#8a8aff');
    const ring = (r, t, count = sides, tall = 1) => Array.from({ length: count }, (_, i) => [Math.cos(t + i / count * 6.2832) * r, cy + Math.sin(t + i / count * 6.2832) * r * tall]);
    g.save(); g.translate(x, y); g.scale(k, k);
    g.beginPath(); g.ellipse(0, 0, R * 0.8, 6, 0, 0, 7); g.fillStyle = '#0006'; g.fill();
    g.translate(0, -bob * 6); if (hit) g.scale(1.08, 0.92);
    const solid = col.slice(0, 7);
    dot(0, cy, R * 1.45, solid + '1f'); dot(0, cy, R * 1.18, solid + '2e');
    if (f.boss) {
      g.beginPath(); g.ellipse(0, cy + 8, R + 24, 14, -0.18, 0, 7); g.strokeStyle = art.gem + 'aa'; g.lineWidth = 2; g.stroke();
      for (const [px, py] of ring(R + 22, turn + 0.4, 6, 0.8)) shape([[px, py - 11], [px + 6, py], [px, py + 11], [px - 6, py]], art.gem, 2);
      shape([[-24, cy - R + 4], [-19, cy - R - 22], [-8, cy - R - 6], [0, cy - R - 28], [8, cy - R - 6], [19, cy - R - 22], [24, cy - R + 4]], art.gem, 2.5);
    }
    const outer = ring(R, turn, sides, 1.08);
    shape(outer, fade(-R, cy - R, R, cy + R, col, edge), 3);
    outer.forEach((p, i) => { const q = outer[(i + 1) % sides]; shape([[0, cy], p, q], i < sides / 2 ? '#ffffff' + (i % 2 ? '18' : '34') : '#000000' + (i % 2 ? '22' : '38'), 0); });
    shape(ring(R * 0.46, turn + 3.1416 / sides), fade(0, cy - R / 2, 0, cy + R / 2, '#ffffffcc', solid), 1.5);
    shape([[0, cy - R * 0.3], [R * 0.11, cy], [0, cy + R * 0.3], [-R * 0.11, cy]], hit ? '#ffffff' : edge, 0);
    dot(0, cy, R * 0.07, hit ? '#ff4d5f' : '#ffffff');
    stroke([[-R * 0.55, cy - R * 0.45], [-R * 0.22, cy - R * 0.7]], '#ffffffaa', 3);
    g.restore();
  });
  diner = exact(function (x, y, c, combo, ms, beat) {
    const by = y - beat * 2;
    shape([[x - 17, by - 52], [x + 17, by - 52], [x + 25, y - 24], [x - 25, y - 24]], fade(x, by - 52, x, y, art.coat[0], art.coat[1]));
    shape([[x - 6, by - 52], [x + 6, by - 52], [x, by - 38]], art.accent, 0);
    catHead(x, by - 68, 15, c);
    box(x - 40, y - 24, 80, 7, 3, art.gem); for (const d of [-30, 26]) box(x + d, y - 18, 5, 20, 2, art.near);
    if (combo > 3) text('♪', x - 28, by - 76, 18, art.accent);
  });
  rpgPerson = exact(function (sx, sy, S, col, ms, night) {
    const k = S / 62, c = themeColor(col);
    g.save(); g.translate(sx, sy + S * 0.25); g.scale(k, k); g.beginPath(); g.ellipse(0, 0, 20, 6, 0, 0, 7); g.fillStyle = '#0006'; g.fill();
    shape([[-11, -34], [11, -34], [17, -3], [-17, -3]], fade(0, -34, 0, -3, night ? art.coat[1] : c, art.coat[1]));
    shape([[-12, -24], [12, -24], [13, -19], [-13, -19]], art.gem, 0);
    catHead(0, -46, 13, { col }, '');
    g.restore();
  });
  // the land of the RPG gets its own light; each block is graded once, so it costs nothing while walking
  const [blend, tint] = { studio: ['multiply', '#6c76d6'], office: ['screen', '#3c3868'], noir: ['multiply', '#b8a484'] }[THEME];
  const graded = new WeakSet(), chunk = rpgChunk;
  rpgChunk = exact(function (...a) {
    const was = rawPaint; rawPaint = false; const c = chunk(...a); rawPaint = was;
    if (!graded.has(c)) {
      graded.add(c);
      const x = c.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = blend; x.fillStyle = tint; x.fillRect(0, 0, c.width, c.height); x.restore();
    }
    return c;
  });
  // the backdrop: a skyline under a great moon or sun, tinted by the land
  nightScene = exact(function (W, h, t, beat, look = worn('stage')) {
    const low = themeColor(look.sky[1]).slice(0, 7), g0 = h - 36;
    const sky = g.createLinearGradient(0, 0, 0, g0); sky.addColorStop(0, art.sky[0]); sky.addColorStop(0.62, art.sky[1]); sky.addColorStop(1, low);
    g.fillStyle = sky; g.fillRect(0, 0, W, h);
    if (art.stars) for (let i = 0; i < 46; i++) dot((i * 97.3) % W, (i * 53.7) % (h * 0.55), i % 7 ? 1 : 2, i % 5 ? '#ffffff88' : art.lit[0]);
    const ox = W * 0.5, oy = h * 0.42, r = Math.min(46, h * 0.2);
    for (const [grow, a] of [[2.3, '14'], [1.7, '22'], [1.3, '38']]) dot(ox, oy, r * (grow + beat * 0.08), art.halo + a);
    if (art.rays) for (let i = 0; i < 11; i++) { const a = 3.3 + i * 0.28; shape([[ox, oy], [ox + Math.cos(a) * W, oy + Math.sin(a) * W], [ox + Math.cos(a + 0.09) * W, oy + Math.sin(a + 0.09) * W]], art.halo + '12', 0); }
    dot(ox, oy, r, art.orb);
    // bands across the orb, the way a poster would draw it
    for (let i = 0; i < 4; i++) { g.fillStyle = art.sky[1] + 'cc'; g.fillRect(ox - r, oy + r * (0.18 + i * 0.21), r * 2, 1.5 + i); }
    for (const [fill, speed, wide, base, tall, windows] of [[art.far, 4, 58, 0.24, 0.3, false], [art.near, 11, 76, 0.12, 0.34, true]]) {
      const shift = (t * speed) % wide, first = Math.floor((t * speed) / wide);
      for (let i = 0, x = -shift; x < W + wide; i++, x += wide) {
        const seed = ((first + i) * 7919 + (windows ? 13 : 5)) % 101, bh = h * (base + tall * (seed / 101)), bw = wide - 8;
        g.fillStyle = fill; g.fillRect(x, g0 - bh, bw, bh);
        if (seed % 3 === 0) g.fillRect(x + bw * 0.42, g0 - bh - 12, 3, 12);
        if (windows) for (let row = 0; row < bh / 16 - 1; row++) for (let col = 0; col < 4; col++) if ((seed + row * 5 + col * 11) % 7 < 2) { g.fillStyle = art.lit[(seed + row + col) % 3] + 'cc'; g.fillRect(x + 8 + col * 15, g0 - bh + 9 + row * 16, 6, 7); }
      }
    }
    g.fillStyle = art.ground; g.fillRect(0, g0, W, h - g0);
    g.fillStyle = art.line; g.fillRect(0, g0, W, 2);
    g.fillStyle = art.line + '33'; g.fillRect(0, g0 + 2, W, 5);
    g.beginPath(); for (let x = -W; x <= W * 2; x += 54) { g.moveTo(W / 2 + (x - W / 2) * 0.55, g0 + 2); g.lineTo(x, h); }
    g.strokeStyle = art.line + '40'; g.lineWidth = 1.5; g.stroke();
  });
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
