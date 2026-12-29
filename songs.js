// Original songs for Story mode, synthesized in code.
const TRACKS = [
  { title: 'Night Market Pounce', bpm: 124, root: 45, prog: [0, -4, 3, -2], quality: ['m', 'M', 'M', 'M'], style: 'house',
    hook: [12, , 15, , 19, , 15, 17, , 15, , 12, , 10, 12, , 12, , 15, , 19, , 22, , 24, , 22, 19, , 17, 15, ] },
  { title: 'Mushroom Bounce', bpm: 112, root: 48, prog: [0, 5, -4, -2], quality: ['m', 'm', 'M', 'M'], style: 'bounce',
    hook: [19, , , 19, 17, , 15, , 12, , , 15, , , 17, , 19, , , 19, 22, , 19, , 17, 15, , 12, , , , ] },
  { title: 'Eggshell Rush', bpm: 160, root: 43, prog: [0, -4, -2, -5], quality: ['m', 'M', 'M', 'm'], style: 'break',
    hook: [24, , 22, , 19, , , 22, 24, , 27, , 24, , 22, , 19, , 17, , 19, , , 15, 17, , 19, , 12, , , , ] },
  { title: 'Carrot Turbo', bpm: 140, root: 41, prog: [0, 3, -2, 5], quality: ['m', 'M', 'M', 'm'], style: 'rave',
    hook: [12, 12, , 24, , 12, 22, , 19, , 12, 12, , 24, , 27, 12, 12, , 24, , 22, 19, , 17, , 19, , 15, 17, , , ] },
  { title: 'Moonlight Feast', bpm: 150, root: 47, prog: [0, -4, -9, -2], quality: ['m', 'M', 'M', 'M'], style: 'finale',
    hook: [19, , 24, , 26, 27, , 26, , 24, , 19, , 22, 24, , 27, , 26, , 24, , 22, , 24, , 19, , 15, 17, 19, ] },
];
// [name, bars]
const PARTS = [['intro', 4], ['verse', 8], ['build', 4], ['drop', 12], ['break', 4], ['build', 2], ['drop', 12], ['outro', 2]];

function synthSong(n, sr = 32000) {
  if (TRACKS[n].banger) return synthBanger(TRACKS[n], sr);
  const tr = TRACKS[n], beat = 60 / tr.bpm, step = beat / 4;
  const bars = PARTS.reduce((a, p) => a + p[1], 0), len = Math.ceil((bars * 4 * beat + 1) * sr);
  const drums = new Float32Array(len), music = new Float32Array(len), duck = new Float32Array(len).fill(1);
  let seed = 9;
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 1073741823.5) - 1;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const add = (out, t, dur, fn) => { const a = Math.round(t * sr), b = Math.min(len, a + Math.round(dur * sr)); for (let i = a; i < b; i++) out[i] += fn((i - a) / sr); };
  const kick = (t, v = 1) => {
    add(drums, t, 0.28, x => v * Math.sin(6.2832 * (48 * x + 3.2 * (1 - Math.exp(-x * 32)))) * Math.exp(-x * 11) + (x < 0.004 ? v * 0.4 * noise() : 0));
    const a = Math.round(t * sr); // everything else dips under the kick
    for (let i = a; i < Math.min(len, a + sr * beat * 0.8); i++) duck[i] = Math.min(duck[i], 0.25 + 0.75 * Math.min(1, (i - a) / (sr * beat * 0.7)));
  };
  const snare = (t, v = 0.6) => add(drums, t, 0.2, x => v * (noise() * Math.exp(-x * 22) + 0.6 * Math.sin(6.2832 * 190 * x) * Math.exp(-x * 30)));
  let last = 0;
  const hat = (t, v = 0.18, d = 70) => add(drums, t, 4 / d, x => { const w = noise(), y = w - last; last = w; return v * y * Math.exp(-x * d); });
  const saw = p => 2 * (p - Math.floor(p + 0.5));
  const synth = (t, midi, dur, v, wave, decay = 0, cut = 0.5) => {
    const f = hz(midi); let low = 0;
    add(music, t, dur, x => {
      const env = Math.min(1, x / 0.006) * Math.min(1, (dur - x) / 0.02) * Math.exp(-x * decay);
      const s = wave === 'sq' ? (((f * x) % 1) < 0.5 ? 0.7 : -0.7) * 0.6 + 0.4 * saw(f * 1.006 * x)
        : wave === 'super' ? (saw(f * x) + saw(f * 1.008 * x) + saw(f * 0.992 * x)) / 2
        : saw(f * x) * 0.6 + Math.sin(6.2832 * f * x) * 0.8;
      low += cut * (s - low); return v * env * low;
    });
  };
  let t = 0;
  PARTS.forEach(([part, count], pi) => {
    for (let bar = 0; bar < count; bar++, t += 4 * beat) {
      const c = bar % 4, rootNote = tr.root + tr.prog[c], third = tr.quality[c] === 'm' ? 3 : 4;
      const chord = [rootNote + 12, rootNote + 12 + third, rootNote + 19];
      const drop = part === 'drop', second = pi > 4;
      // drums
      for (let s = 0; s < 16; s++) {
        const at = t + s * step, quarter = s % 4 === 0;
        if (drop || part === 'verse') {
          if (tr.style === 'break' ? (s === 0 || s === 10 || (drop && s === 6 && bar % 2)) : quarter) kick(at, drop ? 1 : 0.75);
          if (s === 4 || s === 12) snare(at, drop ? 0.55 : 0.4);
          if (drop ? s % 2 === 0 : s % 4 === 2) hat(at, s % 4 === 2 ? 0.24 : 0.12, s % 4 === 2 ? 30 : 80);
          if (drop && (tr.style === 'rave' || tr.style === 'finale') && s % 2) hat(at, 0.09, 110);
          if (tr.style === 'bounce' && drop && s === 7) kick(at, 0.6);
        } else if (part === 'intro') { if (s % 4 === 2) hat(at, 0.16); if (quarter && bar >= 2) kick(at, 0.55); }
        else if (part === 'build') { const every = bar < count - 1 ? 4 : 2; if (s % (bar === count - 1 && s >= 8 ? 1 : every) === 0) snare(at, 0.18 + 0.4 * (bar * 16 + s) / (count * 16)); if (quarter && bar < count - 1) kick(at, 0.6); }
        else if (part === 'break' && s === 0) kick(at, 0.5);
      }
      if (drop && bar === 0) add(drums, t, 1.4, x => 0.35 * noise() * Math.exp(-x * 3)); // crash
      if (part === 'build') add(music, t, 4 * beat, x => 0.16 * noise() * Math.pow((bar + x / (4 * beat)) / count, 2)); // riser
      // bass
      if (drop || part === 'verse') {
        if (tr.style === 'house' || tr.style === 'finale') for (let b = 0; b < 4; b++) synth(t + b * beat + 2 * step, rootNote - 12 + (b === 3 ? 12 : 0), step * 1.8, 0.55, 'bass', 3, 0.22);
        else if (tr.style === 'bounce') [0, 3, 6, 8, 11, 14].forEach((s, i) => synth(t + s * step, rootNote - 12 + (i % 3 === 2 ? 12 : 0), step * 1.6, 0.55, 'bass', 4, 0.2));
        else if (tr.style === 'break') [[0, 6], [6, 4], [10, 6]].forEach(([s, d]) => synth(t + s * step, rootNote - 12, step * d * 0.95, 0.6, 'bass', 1, 0.12));
        else for (let s = 2; s < 16; s++) if (s % 4) synth(t + s * step, rootNote - 12, step * 0.85, 0.5, 'bass', 5, 0.3);
      }
      // chords
      if (part === 'intro' || part === 'break' || part === 'outro') chord.forEach(m => synth(t, m, 4 * beat, 0.16, 'super', 0.2, 0.25));
      else if (part === 'verse') chord.forEach(m => { synth(t + 2 * step, m, step * 2, 0.15, 'super', 5, 0.3); synth(t + 10 * step, m, step * 2, 0.15, 'super', 5, 0.3); });
      else chord.forEach(m => synth(t, m, 4 * beat, drop ? 0.17 : 0.1, 'super', 0, drop ? 0.6 : 0.3));
      // lead: the hook repeats every two bars, moved with the chords
      const half = (bar % 2) * 16;
      for (let s = 0; s < 16; s++) {
        const note = tr.hook[half + s];
        if (note === undefined) continue;
        const m = tr.root + 12 + note + (c >= 2 && drop ? tr.prog[c] % 3 : 0), at = t + s * step;
        if (drop) { synth(at, m, step * 1.7, 0.3, 'sq', 3, 0.65); synth(at + 3 * step, m, step, 0.08, 'sq', 6, 0.5); if (second) synth(at, m + 12, step * 1.2, 0.1, 'sq', 6, 0.8); }
        else if (part === 'break' || (part === 'verse' && bar % 4 >= 2)) synth(at, m - 12, step * 2, 0.17, 'sq', 4, 0.3);
      }
      if (part === 'intro' || part === 'build') for (let s = 0; s < 16; s += 2) synth(t + s * step, chord[(s / 2) % 3] + 12, step * 1.5, 0.09 + (part === 'build' ? s / 200 : 0), 'sq', 8, 0.4);
    }
  });
  const out = new Float32Array(len);
  let peak = 0;
  for (let i = 0; i < len; i++) { out[i] = Math.tanh(0.95 * (drums[i] * 0.8 + music[i] * duck[i] * 0.75)); peak = Math.max(peak, Math.abs(out[i])); }
  for (let i = 0; i < len; i++) out[i] *= 0.92 / peak;
  return out;
}
function songWav(n) {
  const sr = 32000, x = synthSong(n, sr), v = new DataView(new ArrayBuffer(44 + x.length * 2));
  const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, x.length * 2, true);
  for (let i = 0; i < x.length; i++) v.setInt16(44 + i * 2, x[i] * 32767, true);
  return new Blob([v], { type: 'audio/wav' });
}
if (typeof module !== 'undefined') module.exports = { TRACKS, synthSong };
