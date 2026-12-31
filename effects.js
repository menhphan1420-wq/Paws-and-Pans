// Gameplay effects and the tap-to-the-beat calibration. Uses the drawing helpers in index.html.
const fxOn = () => !calm && save.effects !== false && modeId !== 'lite';

// ---- hit effects ----
function spawnHit(r, x, y, color, label) {
  if (!fxOn()) return;
  const n = label === 'Perfect' ? 22 : label === 'Great' ? 15 : 9, at = performance.now();
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, v = 180 + Math.random() * 360;
    r.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, at, life: 380 + Math.random() * 420,
      c: i % 3 ? color : '#ffffff', size: 3 + Math.random() * 5, star: i % 4 === 0 });
  }
  if (r.parts.length > MODE.parts) r.parts.splice(0, r.parts.length - MODE.parts);
}
function drawParticles(r, ms) {
  r.parts = r.parts.filter(p => ms - p.at < p.life);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const p of r.parts) {
    const a = (ms - p.at) / 1000, left = 1 - (ms - p.at) / p.life;
    const x = p.x + p.vx * a, y = p.y + p.vy * a + 450 * a * a, s = p.size * (0.4 + left);
    g.globalAlpha = left;
    if (p.star) poly([[x, y - s * 1.8], [x + s * 0.45, y - s * 0.45], [x + s * 1.8, y], [x + s * 0.45, y + s * 0.45], [x, y + s * 1.8], [x - s * 0.45, y + s * 0.45], [x - s * 1.8, y], [x - s * 0.45, y - s * 0.45]], p.c, 0);
    else circle(x, y, s * 0.7, p.c);
  }
  g.restore();
}
// a pillar of light and two shockwaves where a note was hit
function drawBlast(x, line, lw, top, u, c, perfect) {
  if (!fxOn()) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  const beam = sprite('beam|' + c, 16, 128, 0, 0, 1, () => {
    const fade = g.createLinearGradient(0, 128, 0, 0); fade.addColorStop(0, c + 'cc'); fade.addColorStop(1, c + '00'); g.fillStyle = fade; g.fillRect(0, 0, 16, 128);
  });
  g.globalAlpha = 1 - u;
  const w = lw * (0.9 - 0.5 * u);
  g.drawImage(beam.c, x - w / 2, top, w, line - top);
  for (const k of [1, 0.6]) { g.beginPath(); g.ellipse(x, line, (20 + u * 90) * k, (9 + u * 30) * k, 0, 0, 7); g.strokeStyle = perfect ? '#ffffff' : c; g.lineWidth = 6 * (1 - u) + 1; g.stroke(); }
  stamp(sprite('glow|' + c, 140, 140, 70, 70, 1, () => {
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, 70);
    glow.addColorStop(0, '#ffffff'); glow.addColorStop(0.35, c); glow.addColorStop(1, c + '00');
    circle(0, 0, 70, glow);
  }), x, line);
  g.restore();
}
// speed lines sliding down the lanes; faster and brighter as the combo grows
function drawStreaks(bx, bw, top, H, t, combo) {
  if (!fxOn() || !MODE.extras) return;
  const heat = Math.min(1, combo / 60);
  g.save(); g.globalAlpha = 0.1 + 0.22 * heat;
  for (let i = 0; i < 26; i++) {
    const x = bx + (i * 137.5) % bw, len = 24 + (i % 5) * 16;
    const y = top + ((i * 89 + t * (180 + (i % 4) * 90) * (1 + heat)) % (H - top + len)) - len;
    stroke([[x, Math.max(top + 8, y)], [x, Math.max(top + 8, y + len)]], combo >= 50 ? COL[i % 4] : '#ffffff', i % 3 ? 1.5 : 3);
  }
  g.restore();
}
function glowNote(cx, y, w, c) {
  if (!fxOn()) return;
  g.save();
  const tail = g.createLinearGradient(0, y, 0, y - 80);
  tail.addColorStop(0, c + '77'); tail.addColorStop(1, c + '00');
  g.fillStyle = tail; g.fillRect(cx - w * 0.36, y - 80, w * 0.72, 80);
  for (const [grow, a] of [[8, '33'], [4, '55']]) box(cx - w / 2 - grow, y - 16 - grow, w + grow * 2, 30 + grow * 2, 18, c + a, 0);
  g.restore();
}
// glowing screen edges from 10 combo, rainbow from 50; red flash and on a miss.
// Two layers laid over the canvas: the browser only touches them when the colour changes.
let auraEl = null, auraKey = '';
function setAura(glow, turned, wide) {
  if (!auraEl) {
    auraEl = document.createElement('div'); auraEl.id = 'aura';
    auraEl.innerHTML = '<i></i><i></i>';
    document.getElementById('c').after(auraEl);
  }
  const key = glow ? [glow[0], glow[1], turned, wide].join() : '';
  if (key === auraKey) return;
  auraKey = key;
  auraEl.hidden = !glow;
  if (!glow) return;
  const [c, a] = glow, color = themeColor(c);
  [...auraEl.children].forEach((el, i) => {
    const side = turned ? (i ? 'bottom' : 'top') : i ? 'right' : 'left', inward = { left: 'right', right: 'left', top: 'bottom', bottom: 'top' }[side];
    el.style.cssText = `position:absolute;${side}:0;${turned ? `left:0;right:0;height:${wide}px` : `top:0;bottom:0;width:${wide}px`};background:linear-gradient(to ${inward},${color}${a},${color}55 25%,${color}00)`;
  });
}
function drawAura(W, H, combo, ms, beat, hurtFor) {
  let glow = null;
  if (fxOn()) {
    if (hurtFor < 260) glow = ['#ff3048', 'cc'];
    else if (combo >= 10 && MODE.extras) glow = [combo >= 50 ? COL[Math.floor(ms / 160) % 4] : COL[1], beat > 0.4 ? '99' : '55'];
  }
  const m = g.getTransform(), turned = m.a === 0;
  setAura(glow, turned, Math.round(56 * (turned ? Math.abs(m.b) : m.a) / pixels()));
}

// ---- calibration: clicks at a steady tempo, the player taps along ----
const CAL = { bpm: 100, lead: 4, count: 16 };
let cal = { on: false, taps: new Map(), ripples: [], result: null };
function calClick(when, strong, out) {
  const o = ac.createOscillator(), v = ac.createGain();
  o.frequency.value = strong ? 1320 : 880;
  v.gain.setValueAtTime(0.5, when); v.gain.exponentialRampToValueAtTime(0.001, when + 0.07);
  o.connect(v); v.connect(out); o.start(when); o.stop(when + 0.08);
}
async function calStart() {
  calStop(); await ctx().resume();
  if ($('calib').hidden) return;
  const out = ac.createGain(); out.connect(ac.destination);
  cal = { on: true, out, start: ac.currentTime + 0.8, taps: new Map(), ripples: [], result: null };
  const p = 60 / CAL.bpm;
  for (let i = 0; i < CAL.lead + CAL.count; i++) calClick(cal.start + i * p, i % 4 === 0, out);
  $('calstart').textContent = 'Restart'; $('calapply').hidden = true; $('calstat').textContent = 'Listen…';
  document.activeElement.blur();
}
function calStop() { if (cal.out) cal.out.disconnect(); cal.on = false; cal.out = null; }
function calTap(at) {
  if (!cal.on) return;
  const p = 60 / CAL.bpm, t = heardAt(at) - cal.start, k = Math.round(t / p);
  if (k < CAL.lead || k >= CAL.lead + CAL.count || cal.taps.has(k)) return;
  const d = Math.round((t - k * p) * 1000);
  cal.taps.set(k, d); cal.ripples.push({ at: performance.now(), d });
  $('calstat').textContent = `${cal.taps.size}/${CAL.count} · ${Math.abs(d)} ms ${d < 0 ? 'before' : 'after'} the click`;
}
// middle of the taps, ignoring stray ones
function calMeasure(list) {
  if (list.length < 8) return null;
  const s = [...list].sort((a, b) => a - b), mid = s[Math.floor(s.length / 2)];
  const good = s.filter(d => Math.abs(d - mid) <= 100);
  if (good.length < 8) return null;
  const mean = good.reduce((a, b) => a + b, 0) / good.length;
  const spread = Math.sqrt(good.reduce((a, b) => a + (b - mean) ** 2, 0) / good.length);
  return { offset: Math.max(-300, Math.min(300, Math.round(mean / 5) * 5)), spread: Math.round(spread) };
}
function calFinish() {
  calStop();
  const m = cal.result = calMeasure([...cal.taps.values()]);
  $('calstart').textContent = 'Try again'; $('calapply').hidden = !m;
  $('calstat').innerHTML = !m ? 'Not enough steady taps to tell. Try again and tap once on every click.'
    : `<b>Your offset: ${m.offset} ms</b> (now ${offset} ms)<br>${m.spread > 45 ? 'Your taps varied a lot, so another try may be more accurate.' : 'Nice and steady!'}`;
}
function drawCalib(ms) {
  if ($('calib').hidden) return;
  const el = $('calpad'), dpr = menuPixels(), w = el.clientWidth, h = el.clientHeight; if (!w) return;
  if (el.width !== Math.round(w * dpr)) { el.width = Math.round(w * dpr); el.height = Math.round(h * dpr); }
  g = el.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const p = 60 / CAL.bpm, t = cal.on ? heardAt(ms) - cal.start : -1;
  const k = Math.floor(t / p), phase = t / p - k, beat = cal.on && t >= 0 ? Math.max(0, 1 - phase * 3) : 0;
  const bg = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7);
  bg.addColorStop(0, '#5a3f96'); bg.addColorStop(1, '#1d1438'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2 - 12, R = Math.min(48, h * 0.26);
  for (let i = 0; i < 3; i++) { const u = ((calm ? 0 : ms / 2400) + i / 3) % 1; g.beginPath(); g.arc(cx, cy, R + u * w * 0.4, 0, 7); g.strokeStyle = `rgba(255,255,255,${0.14 * (1 - u)})`; g.lineWidth = 2; g.stroke(); }
  if (cal.on && !calm) { g.beginPath(); g.arc(cx, cy, R + (1 - phase) * 62, 0, 7); g.strokeStyle = COL[((k + 1) % 4 + 4) % 4]; g.lineWidth = 5; g.stroke(); } // closes on the next click
  for (const rp of cal.ripples) { const u = (ms - rp.at) / 500; if (u >= 1) continue; g.beginPath(); g.arc(cx, cy, R + u * 70, 0, 7); g.globalAlpha = 1 - u; g.strokeStyle = Math.abs(rp.d) < 60 ? '#7dffb0' : '#ffd24a'; g.lineWidth = 8 * (1 - u) + 1; g.stroke(); g.globalAlpha = 1; }
  circle(cx, cy, R + beat * 8, beat > 0.3 ? '#ffc94a' : '#ff6f7d', 4);
  paw(cx, cy, R * 0.5);
  text(!cal.on ? (cal.result ? 'Done!' : 'Press Start') : k < CAL.lead ? String(CAL.lead - Math.max(0, k)) : 'Tap!', cx, 24, 20);
  // where each tap landed: early on the left, late on the right
  const bw = w - 40, by = h - 24;
  box(20, by - 3, bw, 6, 3, '#ffffff33', 0); box(cx - 1.5, by - 12, 3, 24, 1, '#ffffff', 0);
  for (const d of cal.taps.values()) circle(cx + Math.max(-1, Math.min(1, d / 300)) * bw / 2, by, 5, '#7dffb0aa', 1.5);
  text('early', 34, by - 10, 11); text('late', w - 32, by - 10, 11);
  g = screen;
  if (cal.on && t > (CAL.lead + CAL.count - 1) * p + 0.45) calFinish();
}
