// Extra Story songs for every chapter, synthesized in code. Load after songs.js.
// Drum, bass and chord rows are one bar of sixteenth notes; hooks are two bars ('.' is a rest).
const BANGERS = [
  // ---- chapter 2: Mushroom Alley ----
  { chapter: 1, title: 'Spore Step', bpm: 130, root: 45, prog: [0, -4, -7, -2], quality: 'mMmM',
    kick: 'x......x..x.....', snare: '....x.......x...', hat: '..x..xx...x..x.x', bass: '...x..x....x..x.', bassType: 'reese', chords: '..x.....x..x....', lead: 'bell',
    a: '19 . . 15 . . 17 . 19 . . 22 . . 19 . 15 . . 12 . . 15 . 17 . 15 . 12 . 10 .', b: '24 . 22 . 19 . . 22 . . 24 . 27 . . . 24 . 22 . 19 . . 17 . . 15 . 17 . 19 .' },
  { chapter: 1, title: 'Toadstool Trap', bpm: 140, root: 41, prog: [0, 0, -4, -5], quality: 'mmMm',
    kick: 'x......x..x..x..', snare: '........x.......', hat: 'x.x.x.x.x.x.xxxx', bass: 'x......x..x..x..', bassType: '808', chords: 'x...............', lead: 'bell',
    a: '24 . . 19 . . 20 . 19 . . . 15 . 17 . 24 . . 19 . . 27 . 26 . 24 . 22 . 20 .', b: '12 . 24 . 19 . 24 . 12 . 24 . 20 . 19 . 12 . 24 . 19 . 27 . 26 24 . 22 . 19 . .' },
  { chapter: 1, title: 'Fungus Funk', bpm: 118, root: 48, prog: [0, 5, 3, -2], quality: 'mMMM',
    kick: 'x...x...x...x...', snare: '....x.......x..x', hat: '..x...x...x...x.', bass: 'x.xx..x.x.xx..xx', bassType: 'octave', chords: '..x...x..x....x.', lead: 'square',
    a: '12 . 15 17 . . 19 . . 17 15 . 12 . . . 19 . 22 19 . . 17 . 15 . 17 . 19 . . .', b: '24 . . 22 19 . 22 . . 24 . . 19 . 17 . 19 19 . 17 . 15 . . 12 . 15 . 17 . 19 .' },
  { chapter: 1, title: 'Capper Phonk', bpm: 128, root: 43, prog: [0, 0, 1, -2], quality: 'mmMM',
    kick: 'x..x..x.x..x..x.', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', bass: 'x..x..x.x..x..x.', bassType: '808', chords: '................', lead: 'cowbell',
    a: '24 . 24 . 27 . 24 . . 22 . 24 . . 19 . 24 . 24 . 27 . 29 . 31 . 29 . 27 . 22 .', b: '31 . . 31 . . 29 . 27 . 27 . 24 . . . 31 . . 31 . . 34 . 31 . 29 . 27 . 25 .' },
  { chapter: 1, title: 'Glowcap Drop', bpm: 122, root: 46, prog: [-4, -2, 0, 3], quality: 'MMmM',
    kick: 'x.........x.....', snare: '........x.......', hat: 'x.x.x.xxx.x.x.x.', bass: 'x.........x.....', bassType: 'sub', chords: 'xx.xx.x.xx.x.xx.', lead: 'super',
    a: '19 . . . 22 . . 19 . . 15 . 17 . . . 19 . . . 24 . . 22 . . 19 . 22 . . .', b: '31 . . 27 . . 24 . 26 . 27 . . . 24 . 26 . . 22 . . 19 . 22 . 24 . . . . .' },
  // ---- chapter 3: The Great Egg Escape ----
  { chapter: 2, title: 'Yolk Breaker', bpm: 174, root: 44, prog: [0, -4, 3, -2], quality: 'mMMM',
    kick: 'x.........x.....', snare: '....x..x.x..x...', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.....x...x...x.', bassType: 'reese', chords: 'x.......x.......', lead: 'square',
    a: '19 . . . 24 . . . 22 . 19 . . . 15 . 17 . . . 19 . . . 15 . 12 . . . . .', b: '24 . 27 . 26 . 24 . . . 19 . 22 . . . 24 . 27 . 31 . 29 . . . 27 . 26 . . .' },
  { chapter: 2, title: 'Scramble Overdrive', bpm: 155, root: 42, prog: [0, -4, -2, -5], quality: 'mMMm',
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: '..x...x...x...x.', bassType: 'saw', chords: 'x..x..x.x..x..x.', lead: 'super', hard: true,
    a: '12 . . 19 . . 24 . 22 . 19 . 15 . 17 . 12 . . 19 . . 27 . 26 . 24 . 22 . 19 .', b: '24 24 . 22 . 24 . 19 . . 22 . 24 . 27 . 29 29 . 27 . 24 . 22 . . 19 . 22 . .' },
  { chapter: 2, title: 'Shell Shock', bpm: 150, root: 40, prog: [0, 0, -4, -2], quality: 'mmMM',
    kick: 'x.....x.........', snare: '........x.......', hat: 'x.x.x.x.x.x.x.xx', bass: 'x...x...x.x.x.x.', bassType: 'wobble', chords: 'x...............', lead: 'pulse',
    a: '24 . . . . . 19 . 22 . . . . . 15 . 24 . . . . . 27 . 26 . 22 . 19 . . .', b: '31 . 31 . . 27 . . 29 . 29 . . 26 . . 27 . 27 . . 24 . . 22 . 24 . 26 . 27 .' },
  { chapter: 2, title: 'Sunny Side Sprint', bpm: 168, root: 50, prog: [0, -2, -4, -5], quality: 'mMMm',
    kick: 'x...x...x.x.x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.x.x.x.x.x.x.x.', bassType: 'octave', chords: '................', lead: 'pulse', arp: true,
    a: '12 . 15 . 19 . 24 . 22 19 . 15 . 17 . . 19 . 22 . 24 . 27 . 26 24 . 22 . 19 . .', b: '24 22 24 . 19 . 15 . 17 19 . 22 . 19 . . 27 26 27 . 24 . 19 . 22 24 . 26 . 27 . .' },
  { chapter: 2, title: 'Omelette Express', bpm: 162, root: 47, prog: [0, -4, 3, -5], quality: 'mMMm',
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..xx..xx..xx..xx', bass: 'x.xxx.xxx.xxx.xx', bassType: 'saw', chords: '..x...x...x...x.', lead: 'super', arp: true,
    a: '19 . 19 . 17 . 19 . 22 . . 19 . . 15 . 17 . 17 . 15 . 17 . 19 . . 15 . . 12 .', b: '24 . . 24 26 . 27 . 26 . 24 . 22 . . . 27 . . 27 29 . 31 . 29 . 27 . 26 . . .' },
  // ---- chapter 1: The Empty Stalls (a quiet night market by the fish stall) ----
  { chapter: 0, title: 'Lantern Stroll', bpm: 96, root: 48, prog: [0, -3, 5, -5], quality: 'MmMM',
    kick: 'x......x..x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.....x...x.....', bassType: 'sub', chords: 'x.......x.......', lead: 'epiano', soft: true, swing: 0.18, chordKind: 'epiano',
    a: '16 . . . 19 . . . 21 . 19 . 16 . . . 14 . . . 16 . . . 12 . . . . . . .', b: '19 . . 21 . . 24 . . . 21 . 19 . . . 16 . . 19 . . 16 . 14 . 12 . . . . .' },
  { chapter: 0, title: 'Fishbone Bossa', bpm: 112, root: 45, prog: [0, 5, -2, 3], quality: 'mmMM',
    kick: 'x..x....x..x....', snare: '..x..x....x..x..', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.....x.x.....x.', bassType: 'pluck', chords: 'x..x..x...x.x...', lead: 'marimba', soft: true, chordKind: 'epiano',
    a: '19 . . 22 . . 19 . . 17 . . 15 . . . 17 . . 19 . . 15 . . 12 . . . . . .', b: '24 . . 22 . . 19 . 22 . . 19 . . 17 . 15 . . 17 . . 19 . 22 . 19 . . . . .' },
  { chapter: 0, title: 'Tide Pool Lullaby', bpm: 92, root: 50, prog: [0, -5, -3, -7], quality: 'MMmM',
    kick: 'x.........x.....', snare: '........x.......', hat: '..x...x...x...x.', bass: 'x.........x.....', bassType: 'sub', chords: 'x...............', lead: 'bell', soft: true,
    a: '24 . . . 19 . . . 16 . . . 19 . . . 21 . . . . . 19 . 16 . . . . . . .', b: '28 . . . 26 . . . 24 . . . . . 19 . 21 . . . 24 . . . 19 . . . . . . .' },
  { chapter: 0, title: 'Sleepy Stall Shuffle', bpm: 104, root: 43, prog: [0, -2, -4, -2], quality: 'mMMM',
    kick: 'x.......x.x.....', snare: '....x.......x...', hat: 'x..xx..xx..xx..x', bass: 'x...x...x...x...', bassType: 'pluck', chords: '..x...x...x...x.', lead: 'flute', soft: true, swing: 0.3, chordKind: 'epiano',
    a: '12 . . 15 . . 17 . . . 19 . . . . . 17 . . 15 . . 12 . . . 10 . 12 . . .', b: '19 . . 22 . . 24 . . . 22 . 19 . . . 17 . . 19 . . 15 . . . 12 . . . . .' },
  { chapter: 0, title: 'First Catch', bpm: 116, root: 47, prog: [0, 5, -3, -5], quality: 'MMmM',
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: 'x..x..x.x..x..x.', bassType: 'pluck', chords: '..x.....x.x.....', lead: 'marimba',
    a: '12 . 16 . 19 . . . 21 . 19 . 16 . . . 14 . 16 . 19 . . . 16 . . . . . . .', b: '24 . . 21 19 . . . 16 . 19 . 21 . . . 24 . 26 . 24 . 21 . 19 . . . . . . .' },
  // ---- chapter 4: Root Rebellion (the vegetable patch marches to war) ----
  { chapter: 3, title: 'March of the Rootles', bpm: 128, root: 40, prog: [0, 0, -4, -2], quality: 'mmMM',
    kick: 'x...x...x...x...', snare: '....x..x....x.xx', hat: 'x.x.x.x.x.x.x.x.', bass: 'x...x...x...x.x.', bassType: 'saw', chords: 'x.......x..x....', lead: 'brass', chordKind: 'brass', tom: 'x.....x.x.......',
    a: '12 . . 12 19 . . . 17 . 15 . 17 . . . 12 . . 12 19 . . . 20 . 19 . 17 . 15 .', b: '24 . . 24 22 . 19 . 20 . . . 19 . . . 17 . . 17 19 . 20 . 22 . . . 24 . . .' },
  { chapter: 3, title: 'Carrot Cavalry', bpm: 150, root: 43, prog: [0, -4, 3, -2], quality: 'mMMM',
    kick: 'x...x...x...x...', snare: '..xx..xx..xx..xx', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.xxx.xxx.xxx.xx', bassType: 'pluck', chords: 'x...x...x...x...', lead: 'brass', chordKind: 'brass',
    a: '19 . 19 19 24 . . . 22 . 19 . 15 . . . 19 . 19 19 27 . . . 26 . 24 . 22 . . .', b: '31 . . 27 24 . . 27 31 . . . 29 . . . 27 . . 24 22 . . 24 27 . 26 . 24 . . .' },
  { chapter: 3, title: 'Turnip Trenches', bpm: 136, root: 38, prog: [0, 1, 0, -2], quality: 'mMmM',
    kick: 'x.....x.x.....x.', snare: '....x.......x...', hat: '..x...x...x...xx', bass: 'x..x..x.x..x..x.', bassType: '808', chords: 'x...............', lead: 'square', chordKind: 'brass', tom: '..........x.x.xx',
    a: '12 . . . 13 . . . 12 . . . 19 . 17 . 12 . . . 13 . . . 20 . 19 . 17 . 13 .', b: '24 . 25 . 24 . . . 19 . 20 . 19 . . . 24 . 25 . 27 . . . 25 . 24 . 19 . . .' },
  { chapter: 3, title: 'Pumpkin War Drums', bpm: 142, root: 41, prog: [0, 0, -2, -5], quality: 'mmMm',
    kick: 'x..x..x.x..x..x.', snare: '........x.......', hat: 'x.x.x.x.x.x.x.x.', bass: 'x..x..x.x..x..x.', bassType: 'reese', chords: 'x.......x.......', lead: 'brass', hard: true, chordKind: 'brass', tom: 'x.x...x.x.x.xxxx',
    a: '24 . . . . . 22 . 24 . . . 19 . . . 20 . . . . . 19 . 17 . . . 19 . . .', b: '31 . . . 29 . . . 27 . 26 . 27 . . . 24 . . . 27 . . . 26 . 24 . 22 . . .' },
  { chapter: 3, title: 'Harvest Siege', bpm: 146, root: 45, prog: [0, -4, -5, -2], quality: 'mMmM',
    kick: 'x...x...x...x...', snare: '....x.......x..x', hat: '..x...x...x...x.', bass: '..xx..xx..xx..xx', bassType: 'saw', chords: 'x..x..x.....x...', lead: 'super', chordKind: 'brass', arp: true,
    a: '12 . 15 . 19 . 24 . 23 . . . 19 . . . 20 . 19 . 17 . 15 . 19 . . . . . . .', b: '24 . . 23 24 . . 27 . . 26 . 24 . 23 . 24 . . 19 . . 20 . 19 . 17 . 15 . . .' },
  // ---- chapter 5: Feast Under the Moon (the lantern festival finale) ----
  { chapter: 4, title: 'Moonrise Overture', bpm: 138, root: 45, prog: [0, -4, 3, -2], quality: 'mMMM',
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: '..x...x...x...x.', bassType: 'saw', chords: 'x...............', lead: 'super', arp: true, chordKind: 'choir',
    a: '19 . . . . . 24 . . . . . 22 . . . 19 . . . . . 15 . 17 . . . 19 . . .', b: '24 . . . 26 . . . 27 . . . . . 31 . 29 . . . 27 . . . 26 . . . 22 . . .' },
  { chapter: 4, title: 'Lantern Festival', bpm: 150, root: 48, prog: [0, 5, -3, -5], quality: 'MMmM',
    kick: 'x...x...x...x...', snare: '....x..x....x...', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.x.x.x.x.x.x.x.', bassType: 'octave', chords: '..x...x...x...x.', lead: 'pulse', chordKind: 'brass', tom: 'x.......x...x...',
    a: '24 . 21 . 19 . 21 . 24 . . 26 28 . . . 26 . 24 . 21 . 19 . 21 . . . . . . .', b: '28 . 28 26 24 . . . 31 . 28 . 26 . . . 24 . 26 28 31 . 28 . 26 . 24 . . . . .' },
  { chapter: 4, title: 'Grand Cat Banquet', bpm: 160, root: 43, prog: [0, -2, -4, -5], quality: 'mMMm',
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..xx..xx..xx..xx', bass: 'x.xxx.xxx.xxx.xx', bassType: 'saw', chords: 'x..x..x.x..x..x.', lead: 'super', arp: true, chordKind: 'choir',
    a: '12 . . 19 . . 24 . 27 . . 26 . . 24 . 22 . . 19 . . 22 . 24 . . . . . . .', b: '31 . . 29 . . 27 . 29 . . 27 . . 26 . 24 . . 26 . . 27 . 31 . . . . . . .' },
  { chapter: 4, title: 'Starlight Stampede', bpm: 172, root: 46, prog: [0, -4, 3, -2], quality: 'mMMM',
    kick: 'x.........x.....', snare: '....x..x.x..x...', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.....x...x.....', bassType: 'reese', chords: 'x.......x.......', lead: 'bell', arp: true, chordKind: 'choir',
    a: '24 . 19 . 22 . . . 24 . 27 . . . . . 26 . 22 . 19 . . . 22 . . . . . . .', b: '31 . . . 27 . . . 29 . 31 . 34 . . . 31 . . . 29 . 27 . 26 . . . 24 . . .' },
  { chapter: 4, title: 'Under One Moon', bpm: 145, root: 50, prog: [-4, -2, 0, 3], quality: 'MMmM',
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: '..x...x...x...x.', bassType: 'saw', chords: 'xx.xx.x.xx.x.xx.', lead: 'super', chordKind: 'choir', tom: 'x...........x.x.',
    a: '19 . . . 22 . 24 . . . 22 . 19 . . . 17 . . . 19 . 22 . . . . . . . . .', b: '31 . . . 29 . 27 . . . 26 . 27 . . . 29 . . . 31 . 34 . 31 . . . . . . .' },
  // ---- chapter 6: The Tide Turns (the harbor at dawn) ----
  { chapter: 5, title: 'Harbor Sunrise', bpm: 108, root: 48, prog: [0, 5, -3, -5], quality: 'MMmM',
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: 'x..x..x.x..x..x.', bassType: 'pluck', chords: '..x...x...x...x.', lead: 'steel', chordKind: 'epiano',
    a: '16 . . 19 . . 21 . 19 . . 16 . . . . 14 . . 16 . . 19 . 16 . 12 . . . . .', b: '24 . . 21 . . 19 . 21 . . 24 . . . . 26 . . 24 . . 21 . 19 . 16 . 19 . . .' },
  { chapter: 5, title: 'Fishers Shanty', bpm: 120, root: 45, prog: [0, -2, 0, -5], quality: 'mMmm',
    kick: 'x...x...x...x...', snare: '....x.......x.x.', hat: 'x.x.x.x.x.x.x.x.', bass: 'x...x...x...x...', bassType: 'pluck', chords: '..x...x...x...x.', lead: 'flute', swing: 0.25, tom: 'x.......x.....x.',
    a: '12 . . 12 15 . . 17 19 . . 19 19 . 17 . 15 . . 15 17 . . 15 14 . 12 . . . . .', b: '19 . . 19 24 . . 22 19 . 17 . 19 . . . 22 . . 22 19 . . 17 15 . 17 . 12 . . .' },
  { chapter: 5, title: 'Coral Carnival', bpm: 126, root: 50, prog: [0, 5, -5, 5], quality: 'MMMM',
    kick: 'x...x...x...x...', snare: '...x..x....x..x.', hat: 'x.xxx.xxx.xxx.xx', bass: 'x..x..x.x..x..x.', bassType: 'octave', chords: 'x..x..x...x.x...', lead: 'steel', tom: '......x.x.....x.',
    a: '19 . 19 . 21 . . 19 . . 16 . 12 . . . 19 . 19 . 24 . . 21 . . 19 . 16 . . .', b: '24 . 26 . 28 . . 24 . . 21 . 19 . 21 . 24 . . 21 19 . . 16 . . 14 . 12 . . .' },
  { chapter: 5, title: 'Deep Blue Current', bpm: 170, root: 43, prog: [0, -4, -7, -2], quality: 'mMmM',
    kick: 'x.........x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.........x...x.', bassType: 'reese', chords: 'x...............', lead: 'chime', chordKind: 'choir', arp: true,
    a: '19 . . . . . . . 22 . . . 19 . . . 15 . . . . . . . 17 . . . 12 . . .', b: '24 . . . . . 22 . . . 19 . . . . . 27 . . . . . 26 . . . 22 . . . . .' },
  { chapter: 5, title: 'Captain Claw', bpm: 144, root: 41, prog: [0, 0, -4, -5], quality: 'mmMM',
    kick: 'x..x..x.x..x..x.', snare: '....x.......x..x', hat: 'x.x.x.x.x.x.x.x.', bass: 'x..x..x.x.x.x.x.', bassType: 'saw', chords: 'x.......x..x....', lead: 'brass', chordKind: 'brass', tom: 'x.....x.x.x.....',
    a: '12 . 15 . 19 . . 17 . . 19 . 20 . 19 . 17 . 15 . 12 . . 14 . . 15 . 12 . . .', b: '24 . . 22 20 . . 19 . . 17 . 19 . . . 24 . . 22 24 . . 27 . . 26 . 23 . . .' },
  // ---- chapter 7: The Frozen Pantry (a blizzard in the cold store) ----
  { chapter: 6, title: 'First Snowfall', bpm: 100, root: 52, prog: [0, -4, 3, -2], quality: 'mMMM',
    kick: 'x.......x.x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.......x.......', bassType: 'sub', chords: 'x...............', lead: 'chime', soft: true,
    a: '19 . . . 24 . . . 22 . . . 19 . . . 15 . . . 19 . . . 17 . . . . . . .', b: '24 . . . 27 . . . 26 . . . 22 . . . 24 . . . 31 . . . 29 . . . . . . .' },
  { chapter: 6, title: 'Sleigh Paw Express', bpm: 132, root: 48, prog: [0, 5, -5, 0], quality: 'MMMM',
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'xxxxxxxxxxxxxxxx', bass: 'x.x.x.x.x.x.x.x.', bassType: 'pluck', chords: '..x...x...x...x.', lead: 'bell',
    a: '16 . 16 . 16 . . . 16 . 16 . 19 . . . 21 . 21 . 19 . . . 16 . 14 . 12 . . .', b: '24 . 24 . 26 . 24 . 21 . 19 . 16 . . . 19 . 21 . 24 . . . 28 . 26 . 24 . . .' },
  { chapter: 6, title: 'Glass Icicles', bpm: 140, root: 45, prog: [0, -2, -4, -2], quality: 'mMMM',
    kick: 'x.........x.....', snare: '........x.......', hat: '..x...x...x...xx', bass: 'x.....x...x.....', bassType: 'sub', chords: 'xx.xx.x.xx.xx.x.', lead: 'chime', chordKind: 'choir',
    a: '24 . . 19 . . 15 . . . 19 . . . . . 22 . . 17 . . 14 . . . 17 . . . . .', b: '31 . . 27 . . 24 . 26 . . . 22 . . . 27 . . 24 . . 20 . 22 . . . 19 . . .' },
  { chapter: 6, title: 'Blizzard Chase', bpm: 176, root: 42, prog: [0, -4, 3, -5], quality: 'mMMm',
    kick: 'x.........x.....', snare: '....x..x.x..x..x', hat: 'xxxxxxxxxxxxxxxx', bass: 'x.....x...x...x.', bassType: 'reese', chords: 'x.......x.......', lead: 'pulse', arp: true,
    a: '24 . . 22 . . 19 . 24 . . 27 . . . . 26 . . 24 . . 22 . 19 . . 15 . . . .', b: '31 . 29 . 27 . . . 24 . 27 . 29 . . . 31 . 34 . 31 . 29 . 27 . . 24 . . . .' },
  { chapter: 6, title: 'Aurora Finale', bpm: 150, root: 47, prog: [-4, -2, 0, 3], quality: 'MMmM',
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: '..x...x...x...x.', bassType: 'saw', chords: 'x..x..x.x..x..x.', lead: 'super', arp: true, chordKind: 'choir',
    a: '19 . . . 22 . . 24 . . . . 27 . 26 . 24 . . . 22 . . 19 . . . . 22 . 24 .', b: '31 . . . 29 . . 27 . . . . 26 . 27 . 31 . . . 34 . . 31 . . . . . . . .' },
  // ---- chapter 8: Sugar Rush (Candy Town) ----
  { chapter: 7, title: 'Gumdrop Parade', bpm: 124, root: 48, prog: [0, 5, -3, -5], quality: 'MMmM',
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: 'x..x..x.x..x..x.', bassType: 'pluck', chords: '..x...x...x...x.', lead: 'marimba',
    a: '12 . 16 . 19 . 16 . 21 . 19 . 16 . . . 14 . 17 . 21 . 17 . 19 . . . . . . .', b: '24 . . 24 21 . 19 . 24 . . 26 28 . . . 26 . . 24 21 . 19 . 16 . 19 . . . . .' },
  { chapter: 7, title: 'Bubblegum Pop', bpm: 128, root: 45, prog: [-4, -2, 0, 3], quality: 'MMmM',
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', bass: '..x...x...x...x.', bassType: 'saw', chords: 'xx..xx..x.x.xx..', lead: 'square',
    a: '19 . 19 22 . . 19 . 17 . 15 . . . . . 19 . 19 22 . . 24 . 22 . 19 . . . . .', b: '27 . 26 . 24 . . 22 . . 24 . . . . . 27 . 26 . 24 . . 31 . . 29 . . . . .' },
  { chapter: 7, title: 'Music Box Macarons', bpm: 106, root: 50, prog: [0, -5, -3, -7], quality: 'MMmM',
    kick: 'x.......x.......', snare: '....x.......x...', hat: '..x...x...x...x.', bass: 'x...x...x...x...', bassType: 'sub', chords: 'x...............', lead: 'musicbox', soft: true,
    a: '24 . 28 . 31 . 28 . 26 . . . 23 . . . 21 . 24 . 28 . . . 26 . . . . . . .', b: '31 . . 28 . . 24 . 26 . . 23 . . 19 . 24 . . 21 . . 28 . 24 . . . . . . .' },
  { chapter: 7, title: 'Soda Fizz Swing', bpm: 150, root: 43, prog: [0, 5, -2, 3], quality: 'mmMM',
    kick: 'x...x...x...x...', snare: '....x.......x..x', hat: 'x..xx..xx..xx..x', bass: 'x...x...x...x...', bassType: 'pluck', chords: '..x...x...x...x.', lead: 'brass', swing: 0.35, chordKind: 'epiano',
    a: '12 . . 15 . 17 18 . 19 . . . 15 . . . 17 . . 19 . 22 . . 19 . . . . . . .', b: '24 . . 22 . 19 . . 18 . 17 . 15 . . . 19 . . 22 . 24 . . 27 . 24 . . . . .' },
  { chapter: 7, title: 'Sugar Overload', bpm: 168, root: 47, prog: [0, -4, 3, -2], quality: 'mMMM',
    kick: 'x...x...x...x...', snare: '....x..x....x.xx', hat: 'xxxxxxxxxxxxxxxx', bass: 'x.xxx.xxx.xxx.xx', bassType: 'saw', chords: 'x..x..x.x..x..x.', lead: 'pulse', arp: true,
    a: '24 . 22 24 . . 27 . 24 . 19 . . . 22 . 24 . 22 24 . . 31 . 29 . 27 . . . . .', b: '31 31 . 31 29 . 27 . 29 . . 27 26 . 22 . 31 31 . 31 34 . 31 . 29 . 27 . 24 . . .' },
  // ---- chapter 9: Volcano Grill (cooking on a live volcano) ----
  { chapter: 8, title: 'Magma March', bpm: 132, root: 38, prog: [0, 0, 1, -2], quality: 'mmMM',
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: 'x..x..x.x..x..x.', bassType: '808', chords: 'x...............', lead: 'brass', hard: true, chordKind: 'brass', tom: 'x.....x.x.....x.',
    a: '12 . . . 13 . 12 . 19 . . . 17 . . . 12 . . . 13 . 15 . 13 . . . . . . .', b: '24 . . . 25 . 24 . 20 . . . 19 . . . 17 . . . 19 . 20 . 19 . . . 13 . . .' },
  { chapter: 8, title: 'Spicy Riff', bpm: 158, root: 40, prog: [0, -2, -4, -5], quality: 'mMMm',
    kick: 'x.x...x.x.x...x.', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.x.x.x.x.x.x.x.', bassType: 'saw', chords: 'x..x..x.x...x...', lead: 'guitar', hard: true,
    a: '12 12 . 15 . 12 . 17 . 12 . 18 17 . 15 . 12 12 . 15 . 12 . 19 . 17 . 15 . 13 . .', b: '24 . . 22 . 19 . . 24 . . 27 . 26 . . 24 . . 22 . 19 . . 17 . 18 . 19 . . .' },
  { chapter: 8, title: 'Acid Ash', bpm: 138, root: 41, prog: [0, 0, -4, -2], quality: 'mmMM',
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: '.xxx.xxx.xxx.xxx', bassType: 'reese', chords: '................', lead: 'acid',
    a: '12 . 12 24 . 12 . 15 12 . 19 . 12 . 13 . 12 . 12 24 . 12 . 20 19 . 15 . 13 . 12 .', b: '24 24 . 12 . 27 . 24 . 25 . 12 . 24 . 22 24 24 . 12 . 31 . 29 . 27 . 25 . 24 . .' },
  { chapter: 8, title: 'Lava Surge', bpm: 150, root: 42, prog: [0, -4, -5, -2], quality: 'mMmM',
    kick: 'x.....x...x.....', snare: '........x.......', hat: 'x.x.x.x.x.x.xxxx', bass: 'x.x.x...x.x.x.x.', bassType: 'wobble', chords: 'x...............', lead: 'square', hard: true,
    a: '24 . . . . . 25 . 24 . . . 19 . . . 24 . . . . . 27 . 25 . . . 20 . . .', b: '31 . . 30 . . 31 . . . 27 . 24 . . . 32 . . 31 . . 27 . . . 25 . 24 . . .' },
  { chapter: 8, title: 'Eruption', bpm: 174, root: 39, prog: [0, 1, -4, -2], quality: 'mMMM',
    kick: 'x.........x.x...', snare: '....x.......x..x', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.x...x.x.x...x.', bassType: 'reese', chords: 'x.......x.......', lead: 'guitar', hard: true, tom: '..............xx',
    a: '24 . 24 . 25 . . . 27 . 25 . 24 . . . 19 . 19 . 20 . . . 24 . . . . . . .', b: '31 . 32 . 31 . . 27 . . 25 . 24 . . . 31 . 32 . 34 . . 36 . . 31 . . . . .' },
  // ---- chapter 10: The Moon Kitchen (the last feast, in space) ----
  { chapter: 9, title: 'Liftoff', bpm: 126, root: 45, prog: [0, -4, -2, -5], quality: 'mMMm',
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: 'xxxxxxxxxxxxxxxx', bassType: 'pluck', chords: 'x...............', lead: 'super', arp: true, chordKind: 'choir',
    a: '19 . . . . . 17 . 19 . . . 24 . . . 22 . . . . . 19 . 17 . . . . . . .', b: '24 . . . 26 . . . 27 . . 26 . . 24 . 31 . . . 29 . . . 26 . . . . . . .' },
  { chapter: 9, title: 'Zero Gravity', bpm: 96, root: 48, prog: [0, -3, 5, 2], quality: 'MmMm',
    kick: 'x.........x.....', snare: '........x.......', hat: '..x...x...x...x.', bass: 'x.......x.......', bassType: 'sub', chords: 'x...............', lead: 'musicbox', soft: true, chordKind: 'choir',
    a: '24 . . . . . 31 . . . 28 . . . . . 26 . . . . . 33 . . . 31 . . . . .', b: '36 . . . 35 . . . 31 . . . 28 . . . 33 . . . 31 . . . 26 . . . . . . .' },
  { chapter: 9, title: 'Comet Chaser', bpm: 164, root: 43, prog: [0, -4, 3, -2], quality: 'mMMM',
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', bass: '..xx..xx..xx..xx', bassType: 'saw', chords: 'x..x..x.....x...', lead: 'pulse', arp: true,
    a: '12 . 19 . 24 . 22 . 19 . . 15 . . 17 . 19 . 24 . 27 . 26 . 24 . . 22 . . . .', b: '31 . . 29 31 . 34 . 31 . . 29 . . 27 . 26 . . 24 26 . 27 . 31 . . . . . . .' },
  { chapter: 9, title: 'Meteor Feast', bpm: 178, root: 44, prog: [0, -2, -4, -5], quality: 'mMMm',
    kick: 'x.........x.....', snare: '....x..x.x..x...', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.....x...x...x.', bassType: 'reese', chords: 'x.......x.......', lead: 'bell', arp: true,
    a: '24 . . 19 . . 22 . 24 . . . 27 . . . 26 . . 22 . . 19 . 22 . . . . . . .', b: '31 . . 27 . . 29 . 31 . . . 34 . . . 36 . . 34 . . 31 . 29 . 27 . . . . .' },
  { chapter: 9, title: 'Home for Supper', bpm: 152, root: 50, prog: [-4, -2, 0, 3], quality: 'MMmM',
    kick: 'x...x...x...x...', snare: '....x.......x..x', hat: '..xx..xx..xx..xx', bass: '..x...x...x...x.', bassType: 'saw', chords: 'x..x..x.x..x..x.', lead: 'super', arp: true, chordKind: 'choir', tom: 'x.......x.....x.',
    a: '19 . . 22 . . 24 . 27 . . . 26 . 22 . 24 . . . 19 . 22 . 24 . . . . . . .', b: '31 . . 29 . . 27 . 26 . . 27 . . 29 . 31 . . 34 . . 36 . 31 . . . . . . .' },
];
for (const t of BANGERS) TRACKS.push(Object.assign(t, { banger: true, a: t.a.split(' '), b: t.b.split(' ') }));

function synthBanger(tr, sr = 32000) {
  const beat = 60 / tr.bpm, step = beat / 4, TAU = 6.283185;
  const bars = PARTS.reduce((s, p) => s + p[1], 0), len = Math.ceil((bars * 4 * beat + 1) * sr);
  const drums = new Float32Array(len), music = new Float32Array(len), duck = new Float32Array(len).fill(1);
  let seed = 9, last = 0;
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 1073741823.5) - 1;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const saw = p => 2 * (p - Math.floor(p + 0.5)), pulse = (p, w) => (p - Math.floor(p)) < w ? 0.6 : -0.6;
  const add = (out, t, dur, fn) => { const a = Math.round(t * sr), b = Math.min(len, a + Math.round(dur * sr)); for (let i = a; i < b; i++) out[i] += fn((i - a) / sr); };
  const kick = (t, v = 1) => {
    add(drums, t, 0.3, x => { const s = Math.sin(TAU * (48 * x + 3.2 * (1 - Math.exp(-x * 32)))) * Math.exp(-x * (tr.hard ? 8 : 11)); return v * (tr.hard ? Math.tanh(4 * s) * 0.9 : s) + (x < 0.004 ? v * 0.4 * noise() : 0); });
    const a = Math.round(t * sr); // the music dips under the kick
    for (let i = a; i < Math.min(len, a + sr * beat * 0.8); i++) duck[i] = Math.min(duck[i], 0.2 + 0.8 * Math.min(1, (i - a) / (sr * beat * 0.7)));
  };
  const snare = (t, v) => add(drums, t, 0.22, x => v * (noise() * Math.exp(-x * 20) + 0.7 * Math.sin(TAU * 190 * x) * Math.exp(-x * 28)));
  const hat = (t, v, d = 75) => add(drums, t, 4 / d, x => { const w = noise(), y = w - last; last = w; return v * y * Math.exp(-x * d); });
  // one note of any instrument
  const play = (t, midi, dur, v, kind) => {
    const f = hz(midi); let low = 0;
    add(music, t, dur, x => {
      const env = Math.min(1, x / 0.005) * Math.min(1, (dur - x) / 0.015);
      let s, cut = 0.5, decay = 0;
      if (kind === 'bell') { s = Math.sin(TAU * f * x + 2.5 * Math.exp(-x * 9) * Math.sin(TAU * f * 3.5 * x)); cut = 1; decay = 5; }
      else if (kind === 'cowbell') { s = Math.tanh(2 * (pulse(f * x, 0.5) + pulse(f * 1.48 * x, 0.5))); cut = 0.55; decay = 9; }
      else if (kind === 'square') { s = pulse(f * x, 0.5) + 0.4 * saw(f * 1.006 * x); cut = 0.6; decay = 3; }
      else if (kind === 'pulse') { s = pulse(f * x * (1 + 0.004 * Math.sin(TAU * 6 * x)), 0.25); cut = 0.8; decay = 2; }
      else if (kind === 'super') { s = (saw(f * x) + saw(f * 1.01 * x) + saw(f * 0.99 * x)) / 2; cut = 0.6; decay = 1; }
      else if (kind === 'pad') { s = (saw(f * x) + saw(f * 1.007 * x) + saw(f * 0.993 * x)) / 2; cut = 0.3; }
      else if (kind === '808') { s = Math.tanh(2.2 * Math.sin(TAU * f * (x + 0.012 * (1 - Math.exp(-x * 30))))); cut = 0.3; decay = 1.6; }
      else if (kind === 'sub') { s = Math.sin(TAU * f * x) + 0.25 * saw(f * 2 * x); cut = 0.2; }
      else if (kind === 'wobble') { s = Math.tanh(1.8 * (saw(f * x) + pulse(f * 0.5 * x, 0.5))); cut = 0.03 + 0.3 * (0.5 - 0.5 * Math.cos(TAU * x / step / (midi % 2 ? 1 : 2))); }
      else if (kind === 'reese') { s = (saw(f * x) + saw(f * 1.017 * x)) * 0.7; cut = 0.14; }
      else { s = saw(f * x) * 0.7 + Math.sin(TAU * f * x) * 0.7; cut = 0.22; decay = 4; }
      if (kind === 'epiano') { s = Math.sin(TAU * f * x + 1.2 * Math.exp(-x * 4) * Math.sin(TAU * f * x)); cut = 1; decay = 2.2; }
      else if (kind === 'steel') { s = Math.sin(TAU * f * x) + 0.6 * Math.sin(TAU * 2 * f * x) * Math.exp(-x * 6) + 0.3 * Math.sin(TAU * 3.01 * f * x) * Math.exp(-x * 10); cut = 1; decay = 5; }
      else if (kind === 'chime') { s = Math.sin(TAU * f * x) + 0.5 * Math.exp(-x * 5) * Math.sin(TAU * f * 2.76 * x); cut = 1; decay = 3; }
      else if (kind === 'musicbox') { s = Math.sin(TAU * f * x) + 0.4 * Math.sin(TAU * 4.2 * f * x) * Math.exp(-x * 14); cut = 1; decay = 3.5; }
      else if (kind === 'guitar') { s = Math.tanh(5 * (saw(f * x) + 0.7 * saw(f * 1.498 * x))) * 0.6; cut = 0.4; decay = 2; }
      else if (kind === 'acid') { s = Math.tanh(3 * saw(f * x)); cut = 0.04 + 0.6 * Math.exp(-x * 14); decay = 2; }
      else if (kind === 'marimba') { s = Math.sin(TAU * f * x) + 0.35 * Math.exp(-x * 20) * Math.sin(TAU * f * 4 * x); cut = 1; decay = 8; }
      else if (kind === 'flute') { s = Math.sin(TAU * f * x + 0.9 * Math.sin(TAU * 5 * x) * Math.min(1, x * 3)) + 0.15 * Math.sin(TAU * 2 * f * x); cut = 0.8; }
      else if (kind === 'brass') { s = (saw(f * x) + saw(f * 1.004 * x)) * 0.65; cut = 0.08 + 0.5 * Math.min(1, x / 0.07); decay = 1.2; }
      else if (kind === 'choir') { const v = f * x + 0.012 * Math.sin(TAU * 5 * x); s = (saw(v) + saw(v * 1.012) + Math.sin(TAU * v * 2)) / 2; cut = 0.16; }
      low += cut * (s - low);
      return v * env * Math.exp(-x * decay) * low;
    });
  };
  // how long a row's note lasts: until the next one
  const span = (row, s) => { let n = 1; while (s + n < 16 && row[s + n] !== 'x') n++; return n * step * 0.92; };
  let t = 0;
  PARTS.forEach(([part, count], pi) => {
    for (let bar = 0; bar < count; bar++, t += 4 * beat) {
      const c = bar % 4, rootNote = tr.root + tr.prog[c], third = tr.quality[c] === 'm' ? 3 : 4;
      const chord = [rootNote + 12, rootNote + 12 + third, rootNote + 19];
      const drop = part === 'drop', second = pi > 4, groove = drop || part === 'verse';
      const fill = drop && bar % 8 === 7; // a snare roll closes every eight bars
      for (let s = 0; s < 16; s++) {
        const at = t + s * step + (s % 2 ? (tr.swing || 0) * step : 0), quarter = s % 4 === 0;
        if (groove && tr.tom && tr.tom[s] === 'x') add(drums, at, 0.35, x => (drop ? 0.55 : 0.4) * (Math.sin(TAU * (80 * x + 2 * (1 - Math.exp(-x * 25)))) * Math.exp(-x * 9) + 0.15 * noise() * Math.exp(-x * 40)));
        if (groove) {
          if (tr.kick[s] === 'x') kick(at, (drop ? 1 : 0.75) * (tr.soft ? 0.65 : 1));
          if (tr.snare[s] === 'x') { // quiet songs use a rim click
            if (tr.soft) add(drums, at, 0.06, x => (drop ? 0.4 : 0.3) * (Math.sin(TAU * 820 * x) + 0.5 * noise()) * Math.exp(-x * 90));
            else snare(at, drop ? 0.6 : 0.4);
          }
          if (tr.hat[s] === 'x') hat(at, (s % 4 === 2 ? 0.22 : 0.13) * (tr.soft ? 0.55 : 1), s % 4 === 2 ? 35 : 85);
          if (fill && !tr.soft && s >= 12) snare(at, 0.2 + 0.1 * (s - 12));
          if (tr.bass[s] === 'x' && !(part === 'verse' && tr.bassType === 'wobble' && !quarter)) {
            const jump = tr.bassType === 'octave' && s % 4 >= 2 ? 12 : 0;
            play(at, rootNote - 12 + jump, span(tr.bass, s), drop ? (tr.bassType === 'wobble' ? 0.6 : 0.55) : 0.4, tr.bassType === 'octave' || tr.bassType === 'saw' ? 'pluck' : tr.bassType);
          }
          if (tr.chords[s] === 'x') chord.forEach(m => play(at, m, Math.min(span(tr.chords, s), step * 3), drop ? 0.17 : 0.13, tr.chordKind || 'super'));
          if (drop && tr.arp) play(at, chord[s % 3] + (s % 6 < 3 ? 12 : 24), step * 0.8, 0.07, 'pulse');
        } else if (part === 'intro') { if (s % 4 === 2) hat(at, 0.16); if (quarter && bar >= 2) kick(at, 0.55); }
        else if (part === 'build') { const every = bar < count - 1 ? 4 : 2; if (s % (bar === count - 1 && s >= 8 ? 1 : every) === 0) snare(at, 0.18 + 0.4 * (bar * 16 + s) / (count * 16)); if (quarter && bar < count - 1) kick(at, 0.6); }
        else if (part === 'break' && s === 0) kick(at, 0.5);
      }
      if (drop && bar === 0) add(drums, t, 1.4, x => (tr.soft ? 0.1 : 0.35) * noise() * Math.exp(-x * 3)); // crash
      if (part === 'build') add(music, t, 4 * beat, x => 0.16 * noise() * Math.pow((bar + x / (4 * beat)) / count, 2)); // riser
      if (!groove) chord.forEach(m => play(t, m, 4 * beat, part === 'build' ? 0.1 : 0.17, tr.chordKind === 'choir' ? 'choir' : 'pad'));
      else if (drop) chord.forEach(m => play(t, m, 4 * beat, 0.07, 'pad'));
      const hook = second ? tr.b : tr.a, half = (bar % 2) * 16;
      for (let s = 0; s < 16; s++) {
        const v = hook[half + s], at = t + s * step;
        if (v === undefined || v === '.') continue;
        const m = tr.root + 12 + +v;
        if (drop) { play(at, m, step * 2.4, 0.3, tr.lead); play(at + 3 * step, m, step, 0.07, tr.lead); if (second) play(at, m + 12, step * 1.2, 0.07, 'pulse'); }
        else if (part === 'break' || (part === 'verse' && bar % 4 >= 2)) play(at, m - 12, step * 2, 0.17, tr.lead);
      }
      if (part === 'intro' || part === 'build') for (let s = 0; s < 16; s += 2) play(t + s * step, chord[(s / 2) % 3] + 12, step * 1.5, 0.09 + (part === 'build' ? s / 200 : 0), 'square');
    }
  });
  const out = new Float32Array(len);
  let peak = 0;
  for (let i = 0; i < len; i++) { out[i] = Math.tanh(0.95 * (drums[i] * 0.8 + music[i] * duck[i] * 0.75)); peak = Math.max(peak, Math.abs(out[i])); }
  for (let i = 0; i < len; i++) out[i] *= 0.92 / peak;
  return out;
}
if (typeof module !== 'undefined') module.exports = { BANGERS, synthBanger };
