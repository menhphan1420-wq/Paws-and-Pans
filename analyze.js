// Beat detection: spectral flux -> tempo -> beat tracking -> one-button chart.
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j |= b;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = i, m = i + len / 2; k < i + len / 2; k++, m++) {
        const vr = re[m] * cr - im[m] * ci, vi = re[m] * ci + im[m] * cr;
        re[m] = re[k] - vr; im[m] = im[k] - vi; re[k] += vr; im[k] += vi;
        [cr, ci] = [cr * wr - ci * wi, cr * wi + ci * wr];
      }
    }
  }
}

function analyzeSong(mono, sr) {
  const N = 2048, hop = Math.round(sr / 100), fps = sr / hop;
  const frames = Math.floor(mono.length / hop);
  const flux = new Float32Array(frames), loud = new Float32Array(frames);
  const win = new Float32Array(N).map((_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
  let prev = new Float32Array(N / 2);
  for (let f = 0; f < frames; f++) {
    const re = new Float32Array(N), im = new Float32Array(N);
    let e = 0;
    for (let i = 0; i < N; i++) { const s = mono[f * hop - N / 2 + i] || 0; re[i] = s * win[i]; e += s * s; }
    fft(re, im);
    const mag = new Float32Array(N / 2);
    let sum = 0;
    for (let k = 1; k < N / 2; k++) {
      mag[k] = Math.log1p(10 * Math.hypot(re[k], im[k]));
      const d = mag[k] - prev[k];
      if (d > 0) sum += d * (k * sr / N < 200 ? 3 : 1); // favor kick drum
    }
    prev = mag; flux[f] = f ? sum : 0; loud[f] = Math.sqrt(e / N);
  }
  // onset envelope: remove local average, normalize
  const env = new Float32Array(frames), R = Math.round(fps * 0.2);
  for (let f = 0; f < frames; f++) {
    let s = 0, c = 0;
    for (let i = Math.max(0, f - R); i < Math.min(frames, f + R + 1); i++) { s += flux[i]; c++; }
    env[f] = Math.max(0, flux[f] - s / c);
  }
  const rms = Math.sqrt(env.reduce((a, v) => a + v * v, 0) / frames) || 1;
  for (let f = 0; f < frames; f++) env[f] /= rms;

  // tempo by autocorrelation, with a gentle preference for ~130 BPM
  const lo = Math.floor(fps * 60 / 200), hi = Math.ceil(fps * 60 / 70);
  const ac = [];
  for (let L = lo; L <= hi * 4 + 4; L++) {
    let s = 0; for (let i = L; i < frames; i++) s += env[i] * env[i - L];
    ac[L] = s / Math.max(1, frames - L);
  }
  let period = lo, best = -1;
  for (let L = lo; L <= hi; L++) {
    const w = Math.exp(-0.5 * Math.pow(Math.log2(60 * fps / L / 130) / 0.9, 2));
    const v = (ac[L] + 0.5 * ac[2 * L] + 0.25 * ac[4 * L]) * w;
    if (v > best) { best = v; period = L; }
  }
  // dynamic-programming beat tracking (follows small tempo drift)
  const score = new Float32Array(frames), back = new Int32Array(frames).fill(-1);
  for (let t = 0; t < frames; t++) {
    let b = 0, bi = -1;
    for (let p = Math.max(0, t - Math.round(period * 2)); p <= t - Math.round(period / 2); p++) {
      const v = score[p] - 100 * Math.pow(Math.log((t - p) / period), 2);
      if (v > b) { b = v; bi = p; }
    }
    score[t] = env[t] + b; back[t] = bi;
  }
  let end = Math.max(0, frames - period * 2);
  for (let t = end; t < frames; t++) if (score[t] > score[end]) end = t;
  const beats = [];
  for (let t = end; t >= 0; t = back[t]) beats.unshift(t);
  // steady tempo (most produced music): snap the beats to an even grid
  const n = beats.length;
  if (n > 8) {
    const mx = (n - 1) / 2, my = beats.reduce((a, b) => a + b, 0) / n;
    let num = 0, den = 0;
    beats.forEach((b, i) => { num += (i - mx) * (b - my); den += (i - mx) * (i - mx); });
    const slope = num / den, fit = i => my + slope * (i - mx);
    const off = Math.sqrt(beats.reduce((a, b, i) => a + (b - fit(i)) ** 2, 0) / n);
    if (off < fps * 0.03) beats.forEach((_, i) => beats[i] = Math.max(0, fit(i)));
  }
  const gaps = beats.slice(1).map((b, i) => b - beats[i]).sort((a, b) => a - b);
  const bpm = gaps.length ? 60 * fps / (gaps.reduce((a, b) => a + b, 0) / gaps.length) : 0;
  return { env, loud, fps, beats, bpm };
}

function makeChart(a, level) {
  const { env, loud, fps, beats } = a;
  const peak = f => { let v = 0; for (let i = Math.round(f) - 5; i <= Math.round(f) + 5; i++) v = Math.max(v, env[i] || 0); return v; };
  const sorted = [...loud].sort((x, y) => x - y), quiet = sorted[Math.floor(sorted.length * 0.95)] * 0.08;
  const strengths = beats.map(peak).sort((x, y) => x - y);
  const q = p => strengths[Math.floor(strengths.length * p)] || 0;
  // Hard adds the loud half-beats; songs with quiet off-beats still get the strongest 45%
  const mids = beats.slice(1).map((n, i) => (beats[i] + n) / 2), power = mids.map(peak);
  const floor = [...power].sort((x, y) => y - x)[Math.floor(mids.length * 0.45)] || 0;
  const extra = new Set([...mids.keys()].filter(i => power[i] > q(0.5) || power[i] >= floor)
    .sort((x, y) => power[y] - power[x]).slice(0, Math.max(Math.round(mids.length * 0.45), power.filter(v => v > q(0.5)).length)));
  const cand = [];
  beats.forEach((b, i) => {
    if (level === 'easy') { if (i % 2 === 0) cand.push(b); return; }
    cand.push(b);
    if (level === 'hard' && extra.has(i)) cand.push(mids[i]);
  });
  return cand.filter(f => loud[Math.round(f)] > quiet && f / fps > 1).map(f => f / fps + 0.01);
}
if (typeof module !== 'undefined') module.exports = { analyzeSong, makeChart };
