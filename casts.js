// Character themes: who the chef and the eight friends are. Ids, favorite dishes and hearts stay the same.
let BASE_FRIENDS = null; // the original eight, remembered the first time a theme is applied
const CASTS = [
  { id: 'cats', name: 'Alley Cats', price: 0, species: 'cat', back: '' },
  { id: 'dogs', name: 'Puppy Park', price: 600, species: 'dog', back: '#3f6e8c', names: ['Waffle', 'Shadow', 'Peanut', 'Rex', 'Marshmallow', 'Indigo', 'Domino', 'Duke'],
    cols: [['#f4e3c1'], ['#4a4658'], ['#d99a55'], ['#b9a083'], ['#ffffff'], ['#8a86b8'], ['#f7f3ea', null, '#4a4050'], ['#c9873f']] },
  { id: 'bunnies', name: 'Bunny Meadow', price: 600, species: 'bunny', back: '#4f7d55', names: ['Clover', 'Pepper', 'Honey', 'Thistle', 'Cotton', 'Violet', 'Maple', 'Baron'],
    cols: [['#f7ead9'], ['#77718c'], ['#efb873'], ['#c4b5a5'], ['#ffffff'], ['#c9b4ea'], ['#fbf6ee', null, '#c98456'], ['#e5cf8f']] },
  { id: 'pandas', name: 'Bamboo Grove', price: 900, species: 'panda', back: '#35654d', names: ['Bao', 'Mei', 'Dango', 'Tofu', 'Yuki', 'Lan', 'Sesame', 'Master Po'],
    cols: [['#fffaf0'], ['#eceaf4'], ['#f6dcc0'], ['#e3e6ee'], ['#ffffff'], ['#e6defa'], ['#fbf6ee'], ['#f6e7b4']] },
  { id: 'foxes', name: 'Maple Foxes', price: 900, species: 'fox', back: '#8a4b32', names: ['Ember', 'Dusk', 'Saffron', 'Ash', 'Frost', 'Iris', 'Rowan', 'Elder'],
    cols: [['#f39a4a'], ['#665a78'], ['#e8782f'], ['#a7a3ae'], ['#dce9f5'], ['#9a7cc4'], ['#c9582c'], ['#d9a441']] },
  { id: 'penguins', name: 'Ice Floe', price: 1200, species: 'penguin', back: '#2b4f7e', names: ['Pip', 'Onyx', 'Sunny', 'Slate', 'Snowdrop', 'Nova', 'Puddle', 'Emperor'],
    cols: [['#4a5578'], ['#2c2a3d'], ['#6b5a4a'], ['#6f7b8e'], ['#8fb4d9'], ['#5a4a8c'], ['#3d6b80'], ['#2f3f66']] },
  { id: 'frogs', name: 'Lily Pond', price: 1200, species: 'frog', back: '#2f6b6a', names: ['Sprout', 'Bog', 'Mango', 'Moss', 'Lily', 'Plum', 'Ribbit', 'King Croak'],
    cols: [['#8fd46f'], ['#5d8a55'], ['#f0b84a'], ['#9aae5c'], ['#c6f0c2'], ['#a98ac9'], ['#63c5a0'], ['#c9c24a']] },
  { id: 'bears', name: 'Honey Woods', price: 1500, species: 'bear', back: '#6b4a2f', names: ['Teddy', 'Bruno', 'Butter', 'Cocoa', 'Polar', 'Berry', 'Nutmeg', 'Grandpa Oak'],
    cols: [['#d9b48a'], ['#6a4a3a'], ['#eec06a'], ['#9c6b45'], ['#f7f7fb'], ['#b56d8e'], ['#c4854e'], ['#8d6236']] },
];
// Renames and repaints the friends to match a theme.
function applyCast(cast) {
  BASE_FRIENDS = BASE_FRIENDS || CATS.map(c => ({ ...c }));
  CATS.forEach((c, i) => {
    const base = BASE_FRIENDS[i], [col, stripes, patch] = cast.cols ? cast.cols[i] : [base.col, base.stripes, base.patch];
    Object.assign(c, { name: cast.names ? cast.names[i] : base.name, col, stripes: stripes || undefined, patch: patch || undefined, species: cast.species });
  });
}

// mixes a #rrggbb colour toward black
const shade = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

// Heads for the non-cat themes. Same size and face spot as catHead, so hats and glasses still fit.
function animalHead(x, y, s, look, mood) {
  const sp = look.species, col = look.col, dark = shade(col, 0.68);
  const P = (dx, dy) => [x + dx * s, y + dy * s], O = (dx, dy, rx, ry, c, w = 3, rot = 0) => oval(x + dx * s, y + dy * s, rx * s, ry * s, c, w, rot);
  for (const d of [-1, 1]) { // ears, drawn behind the head
    if (sp === 'bunny') { O(d * 0.45, -1.35, 0.27, 0.8, col, 3, d * 0.18); O(d * 0.46, -1.35, 0.12, 0.55, '#ff9fb0', 0, d * 0.18); }
    else if (sp === 'fox') { poly([P(d * 1.05, -0.15), P(d * 0.98, -1.55), P(d * 0.18, -0.8)], col); poly([P(d * 0.99, -1.2), P(d * 0.98, -1.55), P(d * 0.78, -1.36)], '#3b2a20', 0); }
    else if (sp === 'panda') O(d * 0.78, -0.72, 0.42, 0.4, '#3a3448');
    else if (sp === 'bear') { O(d * 0.8, -0.72, 0.38, 0.36, col); O(d * 0.8, -0.72, 0.18, 0.17, dark, 0); }
    else if (sp === 'frog') O(d * 0.55, -0.78, 0.4, 0.38, col);
  }
  O(0, 0, 1.12, 0.95, sp === 'penguin' ? dark : col);
  if (look.patch) O(-0.55, -0.4, 0.38, 0.3, look.patch, 0);
  if (look.stripes) for (const d of [-0.3, 0, 0.3]) stroke([P(d, -0.88), P(d * 0.75, -0.55)], look.stripes, s * 0.13);
  if (sp === 'dog') for (const d of [-1, 1]) O(d * 1.02, -0.12, 0.34, 0.68, look.patch || dark, 3, -d * 0.35);
  if (sp === 'penguin') for (const d of [-1, 1]) O(d * 0.38, 0.1, 0.55, 0.66, '#fff', 0);
  if (sp === 'penguin') O(0, 0.38, 0.7, 0.45, '#fff', 0);
  if (sp === 'panda') for (const d of [-1, 1]) O(d * 0.46, -0.03, 0.29, 0.35, '#3a3448', 0, d * 0.5);
  if (sp === 'fox') for (const d of [-1, 1]) O(d * 0.55, 0.42, 0.52, 0.4, '#fff6ea', 0, -d * 0.3);
  if (sp === 'dog' || sp === 'bear') O(0, 0.42, 0.55, 0.4, '#fff3e0', 0);
  for (const d of [-1, 1]) {
    const ex = x + d * s * 0.45, ey = y - s * (sp === 'frog' ? 0.62 : 0.05);
    if (sp === 'frog') circle(ex, ey, s * 0.27, '#fff', 2);
    if (mood === 'hurt') stroke([[ex - d * s * 0.15, ey - s * 0.13], [ex + d * s * 0.08, ey], [ex - d * s * 0.15, ey + s * 0.13]], INK, 2.5);
    else if (mood === 'happy') { g.beginPath(); g.arc(ex, ey + s * 0.05, s * 0.15, Math.PI, 0); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); }
    else { if (sp === 'panda') circle(ex, ey, s * 0.23, '#fff'); oval(ex, ey, s * 0.18, s * 0.23, '#2b1426', 0); circle(ex + s * 0.06, ey - s * 0.09, s * 0.085, '#fff'); circle(ex - s * 0.06, ey + s * 0.1, s * 0.042, '#fff'); }
    O(d * 0.74, 0.34, 0.17, 0.1, '#ff8fa388', 0);
  }
  if (sp === 'penguin') { poly([P(-0.24, 0.18), P(0.24, 0.18), P(0, 0.48)], '#ffa53a', 2); return; }
  if (sp === 'frog') { stroke([P(-0.6, 0.3), P(-0.3, 0.52), P(0, 0.58), P(0.3, 0.52), P(0.6, 0.3)], INK, 2.5); return; }
  O(0, 0.24, sp === 'bunny' ? 0.1 : 0.17, sp === 'bunny' ? 0.08 : 0.13, sp === 'bunny' ? '#ff6f7d' : INK, 0);
  stroke([P(-0.2, 0.48), P(-0.08, 0.55), P(0, 0.4), P(0.08, 0.55), P(0.2, 0.48)], INK, 2);
  if (sp === 'bunny') { box(x - s * 0.13, y + s * 0.54, s * 0.26, s * 0.2, 2, '#fff', 1.5); for (const d of [-1, 1]) for (const k of [0, 0.2]) stroke([P(d * 0.72, 0.22 + k), P(d * 1.3, 0.14 + k * 1.5)], INK, 1.2); }
}
