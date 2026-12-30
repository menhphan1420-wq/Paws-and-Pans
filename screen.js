// Screen size and drawing quality. UI scales everything up on big screens; QUALITY drops the canvas
// resolution by itself on a device that cannot keep up, so the game stays smooth.
let UI = 1, BATTLE = 1, safePad = null;

// ---- speed modes ----
// Picked from the device when the game opens, and stepped down if frames turn out slow while playing.
// budget: most canvas pixels drawn per frame. quality: most canvas pixels per screen pixel.
// scenery: how much less often the background is repainted. parts: most hit sparks. extras: glows and streaks.
const MODES = {
  high: { name: 'High quality', budget: 2.1e6, quality: 2, scenery: 1, parts: 260, extras: true },
  balanced: { name: 'Balanced', budget: 1.3e6, quality: 1.5, scenery: 3, parts: 80, extras: false },
  lite: { name: 'Fastest', budget: 8e5, quality: 1, scenery: 8, parts: 0, extras: false }
};
const ORDER = ['high', 'balanced', 'lite'];
const keptText = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const keepText = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
const perfPick = () => MODES[keptText('paws-perf')] ? keptText('paws-perf') : 'auto';
let MODE = MODES.high, modeId = 'high', BUDGET = MODE.budget, lowBattery = false, slowed = 0;
function deviceMode() {
  const mem = navigator.deviceMemory, cores = navigator.hardwareConcurrency || 8;
  return mem <= 2 || cores <= 2 ? 'lite' : mem <= 4 || cores < 4 ? 'balanced' : 'high';
}
// what earlier play on this device showed to be needed, remembered for a day
function seenMode() {
  try { const s = JSON.parse(keptText('paws-perf-seen')); return Date.now() - s.at < 864e5 ? Math.max(0, ORDER.indexOf(s.m)) : 0; } catch (e) { return 0; }
}
function setMode() {
  const pick = perfPick();
  modeId = pick !== 'auto' ? pick : ORDER[Math.min(2, Math.max(ORDER.indexOf(deviceMode()), seenMode(), slowed) + (lowBattery ? 1 : 0))];
  MODE = MODES[modeId]; BUDGET = MODE.budget;
  document.documentElement.classList.toggle('lite', modeId === 'lite');
}
setMode();
navigator.getBattery?.().then(b => {
  const look = () => { const low = !b.charging && b.level <= 0.2; if (low !== lowBattery) { lowBattery = low; setMode(); } };
  b.onlevelchange = b.onchargingchange = look; look();
}).catch(() => { });

const sizePick = () => { try { return localStorage.getItem('paws-size') || 'auto'; } catch (e) { return 'auto'; } };
function fitScreen() {
  const W = innerWidth, H = innerHeight, phone = isPhone(), pick = sizePick();
  const auto = (bw, bh) => Math.max(1, Math.min(3, W / bw, H / bh));
  if (phone) { UI = H > W ? Math.max(1, Math.min(1.25, W / 345)) : 1; BATTLE = 1; }
  else if (pick === 'auto') { UI = auto(1085, 530); BATTLE = auto(700, 540); }
  else { UI = +pick; BATTLE = Math.max(1, Math.min(+pick * 1.1, W / 640, H / 480)); }
  const root = document.documentElement.style;
  root.setProperty('--ui', UI.toFixed(3));
  root.setProperty('--vh', (H / UI / 100).toFixed(3) + 'px');
  // the wide layout: player in the corner, broader panels with their lists in columns
  document.body.classList.toggle('desk', !phone && W / UI >= 1080 && H / UI >= 480);
  // on the wide home screen the menu buttons sit in the right-hand column, so nothing has to scroll
  const tiles = document.querySelector('#home .tiles'), col = document.querySelector(document.body.classList.contains('desk') ? '#home .side' : '#home .stage');
  if (tiles && tiles.parentNode !== col) col.appendChild(tiles);
  safePad = null;
}
// canvas pixels per CSS pixel. A full screen is never drawn with more than BUDGET pixels, which matters
// far more for smoothness than anything else: a 4K or zoomed laptop screen is 4 times the work of 1080p.
const pixels = () => Math.max(0.6, Math.min(devicePixelRatio || 1, MODE.quality, Math.sqrt(BUDGET / (innerWidth * innerHeight || 1))));
const menuPixels = () => Math.min((devicePixelRatio || 1) * UI, MODE.quality * 1.25);
// called every animated frame: if frames stay slow, move to a lighter mode, then draw at a lower resolution
const pace = { last: 0, sum: 0, n: 0, bad: 0 };
function watchPace(ms) {
  const gap = ms - pace.last; pace.last = ms;
  if (gap <= 0 || gap > 400 || document.hidden) return; // a pause or a loading hitch, not the drawing
  pace.sum += gap; pace.n++;
  if (pace.n < 8 || (pace.n < 60 && pace.sum < 1500)) return; // a second or two of frames
  // two slow seconds in a row, so that a single hiccup changes nothing
  pace.bad = pace.sum / pace.n > 20 ? pace.bad + 1 : 0;
  pace.sum = pace.n = 0;
  if (pace.bad < 2) return;
  pace.bad = 0;
  if (perfPick() === 'auto' && modeId !== 'lite') {
    slowed = ORDER.indexOf(modeId) + 1; setMode();
    keepText('paws-perf-seen', JSON.stringify({ m: modeId, at: Date.now() }));
  } else BUDGET = Math.max(6e5, BUDGET * 0.65);
}

// ---- pre-drawn pictures ----
// Shapes, gradients and outlined text are slow to build and quick to copy. sprite() paints something once
// (with the usual drawing helpers, the origin at ax, ay) and stamp() copies it each frame after that.
const sprites = new Map();
// turned: built a quarter turn round, for a phone held upright, so that copying never has to rotate
function sprite(key, w, h, ax, ay, ratio, paintIt) {
  const turned = g.getTransform().a === 0;
  const id = key + '|' + ratio.toFixed(3) + (turned ? '|r' : '');
  let s = sprites.get(id);
  if (s) return s;
  const c = document.createElement('canvas'), pw = Math.max(1, Math.ceil(w * ratio)), ph = Math.max(1, Math.ceil(h * ratio));
  c.width = turned ? ph : pw; c.height = turned ? pw : ph;
  const was = g; g = c.getContext('2d');
  if (turned) g.setTransform(0, ratio, -ratio, 0, c.width - ay * ratio, ax * ratio);
  else g.setTransform(ratio, 0, 0, ratio, ax * ratio, ay * ratio);
  paintIt(); g = was;
  s = { c, ax, ay, ratio, turned, w: pw / ratio, h: ph / ratio };
  sprites.set(id, s);
  if (sprites.size > 400) sprites.delete(sprites.keys().next().value);
  return s;
}
// copied pixel for pixel when the scale matches, which is much the fastest way
function stamp(s, x, y) {
  const m = g.getTransform(), near = (a, b) => Math.abs(a - b) < 0.002;
  const flat = !s.turned && near(m.a, s.ratio) && near(m.d, s.ratio) && near(m.b, 0) && near(m.c, 0);
  const side = s.turned && near(m.a, 0) && near(m.b, s.ratio) && near(m.c, -s.ratio);
  if (!flat && !side) return void g.drawImage(s.c, x - s.ax, y - s.ay, s.w, s.h);
  const px = Math.round(m.a * x + m.c * y + m.e), py = Math.round(m.b * x + m.d * y + m.f);
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (flat) g.drawImage(s.c, px - Math.round(s.ax * s.ratio), py - Math.round(s.ay * s.ratio));
  else g.drawImage(s.c, px - Math.round(s.c.width - s.ay * s.ratio), py - Math.round(s.ax * s.ratio));
  g.setTransform(m);
}
// outlined text that does not change from frame to frame
function label(str, x, y, size, col = '#fff', al = 'center') {
  const t = g.getTransform(), ratio = Math.min(3, Math.hypot(t.a, t.b) || 1);
  g.font = `700 ${size}px ${FONT}`;
  const w = g.measureText(str).width + size, ax = al === 'left' ? size / 2 : al === 'right' ? w - size / 2 : w / 2;
  stamp(sprite(`t|${str}|${size}|${col}|${al}`, w, size * 1.8, ax, size * 1.25, ratio, () => text(str, 0, 0, size, col, al)), x, y);
}
document.fonts?.ready.then(() => sprites.clear());
document.fonts?.addEventListener('loadingdone', () => sprites.clear()); // the web font may arrive late
// scenery that moves slowly: repainted a few times a second, copied on the frames between.
// It is painted exactly as it lands on the screen (turned, if the screen is), so the copy is a plain one.
const layers = new Map();
function layer(name, key, w, h, ms, every, paintIt) {
  let l = layers.get(name);
  const m = g.getTransform(), turned = m.a === 0, k = turned ? m.b : m.a;
  const x = turned ? Math.floor(m.e - h * k) : Math.floor(m.e), y = Math.floor(m.f);
  const pw = Math.ceil((turned ? h : w) * k), ph = Math.ceil((turned ? w : h) * k);
  const full = [key, pw, ph, m.a, m.b, m.e, m.f].join();
  if (!l) layers.set(name, l = { c: document.createElement('canvas'), at: 0, key: '' });
  if (l.key !== full || ms - l.at >= every * MODE.scenery) {
    if (l.key !== full) { l.c.width = pw; l.c.height = ph; l.key = full; }
    const was = g; g = l.c.getContext('2d', { alpha: false }); g.setTransform(m.a, m.b, m.c, m.d, m.e - x, m.f - y);
    paintIt(); g = was; l.at = ms;
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(l.c, x, y); g.setTransform(m);
}

// ---- the clock the notes are drawn by ----
// The audio clock ticks unevenly on many computers, which makes notes stutter. Notes move by the screen's
// own even frame times instead, and are eased back toward the music so they never drift from it.
const noteClock = { run: null, t: 0, at: 0 };
function steady(t, frame) {
  const want = noteClock.t + (frame - noteClock.at) / 1000, off = t - want;
  noteClock.t = noteClock.run !== run || run.paused || Math.abs(off) > 0.05 ? t : want + off * 0.03;
  noteClock.run = run; noteClock.at = frame;
  return noteClock.t;
}

// ---- "Let's go!" while a song gets ready ----
let goTimer = 0;
function letsGo(hideAfter) {
  const el = document.getElementById('go');
  clearTimeout(goTimer);
  el.classList.toggle('rot', isPhone() && innerHeight > innerWidth);
  el.hidden = false;
  if (hideAfter) goTimer = setTimeout(hideGo, hideAfter);
}
const hideGo = () => { clearTimeout(goTimer); document.getElementById('go').hidden = true; };
// lets the browser show it before any heavy work starts
const painted = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
