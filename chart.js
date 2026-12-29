// A song's saved edits: a fixed BPM (re-fits the grid) and a timing shift.
function applyInfo(a, info) {
  const out = Object.assign({}, a, { shift: (info.shift || 0) / 1000 });
  if (info.bpm) {
    const step = a.fps * 60 / info.bpm, n = a.env.length;
    let phase = 0, best = -1;
    for (let ph = 0; ph < step; ph++) {
      let s = 0, c = 0;
      for (let f = ph; f < n; f += step) { const i = Math.round(f); s += Math.max(a.env[i] || 0, a.env[i - 1] || 0, a.env[i + 1] || 0); c++; }
      if (s / c > best) { best = s / c; phase = ph; }
    }
    if (info.exact) phase = 0; // songs written in code start on the beat
    out.beats = []; for (let f = phase; f < n; f += step) out.beats.push(f);
    out.bpm = info.bpm;
  }
  return out;
}

// Settings for the three attack-based levels. gap: closest two notes (s); hit: weakest attack used;
// grid: weakest quarter-beat used; chord: share of notes that get a second key.
const DENSE = {
  extreme: { gap: 0.17, hit: 1.1, grid: 0.8, chord: 0.05, hold: 1, rest: 0.3, every: [9, 16] },
  hell: { gap: 0.11, hit: 0.7, grid: 0.35, chord: 0.12, hold: 0.75, rest: 0.2, every: [12, 20] },
  xtra: { gap: 0.09, hit: 0.35, grid: 0.08, chord: 0.24, hold: 0.6, rest: 0.1, every: [14, 24] },
};

// Extreme and up: the song's real attacks (to a fraction of a frame) plus a quarter-beat grid.
function denseTimes(a, o) {
  const { env, loud, fps, beats } = a, hits = [];
  for (let i = 4; i < env.length - 4; i++) {
    if (env[i] < o.hit || env.slice(i - 4, i).some(v => v >= env[i]) || env.slice(i + 1, i + 5).some(v => v > env[i])) continue;
    const l = env[i - 1], r = env[i + 1], d = l - 2 * env[i] + r;
    hits.push({ t: (i + (d ? 0.5 * (l - r) / d : 0)) / fps + 0.01, s: env[i] });
  }
  const cand = hits.map(h => ({ t: h.t, pri: h.s }));
  beats.forEach((b, i) => {
    const n = beats[i + 1]; if (!n) return;
    [0, 0.25, 0.5, 0.75].forEach(k => {
      const t = (b + (n - b) * k) / fps + 0.01, near = hits.find(h => Math.abs(h.t - t) < 0.045);
      if (near) return; // the real attack is already a candidate
      const s = env[Math.round(b + (n - b) * k)] || 0;
      if (k === 0 || k === 0.5 || s > o.grid) cand.push({ t, pri: k === 0 ? 0.6 : k === 0.5 ? 0.5 : 0.1 });
    });
  });
  const sorted = [...loud].sort((x, y) => x - y), quiet = sorted[Math.floor(sorted.length * 0.95)] * 0.08;
  const out = [];
  cand.sort((x, y) => y.pri - x.pri).forEach(c => {
    if (c.t > 1 && loud[Math.round(c.t * fps)] > quiet && !out.some(t => Math.abs(t - c.t) < o.gap)) out.push(c.t);
  });
  return out.sort((x, y) => x - y);
}

// Turns detected beats into tap and long-press notes on lanes.
function makeNotes(analysis, level, lanes) {
  const p = 60 / analysis.bpm, shift = analysis.shift || 0;
  // at 170+ BPM the usual Extreme spacing would block half-beats, so it narrows with the tempo
  const dense = level === 'extreme' ? { ...DENSE.extreme, gap: Math.min(DENSE.extreme.gap, p * 0.48) } : DENSE[level];
  const times = dense ? denseTimes(analysis, dense) : makeChart(analysis, level);
  const power = t => { let v = 0, f = Math.round(t * analysis.fps); for (let i = f - 5; i <= f + 5; i++) v = Math.max(v, analysis.env[i] || 0); return v; };
  const notes = [];
  const strong = times.map(power).sort((x, y) => x - y)[Math.floor(times.length * (1 - (dense ? dense.chord : 0)))];
  let seed = 7, since = 0, busy = 0, prev = -1, same = 0;
  const rand = n => (seed = (seed * 48271) % 2147483647) % n;
  times.forEach((t, i) => {
    if (t < busy) return;
    since++;
    let len = 0;
    const soft = i + 1 < times.length && power(times[i + 1]) < power(t) * 0.85;
    if ((since > (dense ? dense.every[0] : 6) && soft) || since > (dense ? dense.every[1] : 12)) { len = p * (dense ? dense.hold : level === 'hard' ? 1 : 1.5); since = 0; busy = t + len + p * (dense ? dense.rest : 0.45); }
    let lane = rand(lanes);
    same = lane === prev ? same + 1 : 0;
    if (same > 1) { lane = (lane + 1) % lanes; same = 0; }
    prev = lane;
    const last = notes[notes.length - 1];
    if (dense && last && t + shift - last.t < 0.2 && lane === last.lane) { lane = (lane + 1) % lanes; prev = lane; }
    notes.push({ t: t + shift, len, lane });
    if (dense && !len && power(t) >= strong) notes.push({ t: t + shift, len: 0, lane: (lane + 1 + rand(lanes - 1)) % lanes });
  });
  return notes;
}
