// Classes, potions and special items: what happens during a fight. No drawing here.
// Damage is counted in "hits": one Perfect note is 1. `add` raises a hit by a share, `bonus` adds extra hits.

// ---- the twenty class styles, shared by the story fights and the RPG ----
// Each one works like a class from an old action RPG, translated to notes: an orb touched is a note hit, and
// touching the ground (which ends a chain there) is a miss. Every tier adds an ability to the ones before.
// `p` is each tier's damage strength, solved with tools/balance.js so that no class falls behind another.
// hit() fills `o` in raw units; add and bonus are multiplied by p afterwards, healing is not.
const roll = (k, chance) => k.rng() < chance;
const buff = (k, name, notes) => { k.b[name] = Math.max(k.b[name] || 0, notes); };
const on = (k, name) => (k.b[name] > 0 ? (k.b[name]--, true) : false);
const every = (k, name, n) => (k.b[name] = (k.b[name] || 0) + 1) % n === 0;
const pick = (list, tier) => list[tier - 1];
const pc = (x, v) => Math.round(x * v.p * 100) + '%';   // a share of a hit, as text
const hx = (x, v) => Math.round(x * v.p * 10) / 10;      // extra hits, as text

const COVEN = {
  combo: { lines: [v => `Each note adds a Chain stack worth ${pc(0.01, v)} damage. A miss clears the chain.`, v => 'A second blade: the chain holds 60 stacks instead of 40.', v => `Tide Blessing: sometimes +${pc(0.5, v)} damage for 20 notes. Chain holds 60.`, v => `Stars gather (max 5) and survive misses. Every 40 notes they burst. Chain holds 80.`, v => `Every 5 notes, a spinning slash worth ${hx(0.6, v)} hits, and +${pc(0.3, v)} damage.`],
    hit(k, t, c, o) { k.stack = Math.min(pick([40, 60, 60, 80, 80], t), k.stack + 1); o.add += k.stack * 0.01;
      if (t >= 3) { if (roll(k, 0.03)) { buff(k, 'tide', 20); k.say = 'Tide Blessing!'; } if (on(k, 'tide')) o.add += 0.5; }
      if (t >= 4) { if (every(k, 'star', 10)) k.n2 = Math.min(5, k.n2 + 1); if (every(k, 'burst', 40) && k.n2) { o.bonus += k.n2 * 0.5; buff(k, 'nova', 20); k.b.stars = k.n2; k.n2 = 0; k.say = 'Starburst!'; } if (on(k, 'nova')) o.add += 0.1 * k.b.stars; }
      if (t >= 5) { o.add += 0.3; if (every(k, 'spin', 5)) o.bonus += 0.6; } },
    miss(k) { k.stack = 0; }, status: k => `chain ${k.stack}${k.n2 ? ' · ★' + k.n2 : ''}` },

  guard: { lines: [v => `Each note builds guard, up to 30%. Your guard softens the next miss and is spent. Hits grow with guard.`, v => 'Blazing rim: guard reaches 40%.', v => 'Heart orbs: a small chance to heal 2% health. Guard reaches 50%.', v => `Chaos claw: sometimes ${hx(2, v)} extra hits. Guard reaches 60%.`, v => `Double strike: +${hx(0.5, v)} hits on every note, guard to 80%, and hearts come twice as often.`],
    hit(k, t, c, o) { k.stack = Math.min(pick([30, 40, 50, 60, 80], t), k.stack + 2.5); o.add += k.stack * 0.004;
      if (t >= 3 && roll(k, t >= 5 ? 0.04 : 0.02)) o.heal += 0.02;
      if (t >= 4 && roll(k, 0.05)) { o.bonus += 2; k.say = 'Claw!'; }
      if (t >= 5) o.bonus += 0.5; },
    miss(k) { const g_ = k.stack / 100; k.stack = 0; return g_; }, status: k => `${Math.round(k.stack)}% guard` },

  bow: { lines: [v => `Every 4 notes adds an arrow (max 20). Every 10 notes they all fly, ${hx(0.1, v)} hits each.`, v => 'Two arrows at a time, up to 40.', v => 'Fleet wind: sometimes 16 notes of quickness, +25% damage.', v => `A piercing shot every 25 notes (${hx(2.25, v)} hits). While quick, half of all misses are dodged.`, v => 'Piercing shots every 15 notes, and the quiver holds 49.'],
    hit(k, t, c, o) { if (every(k, 'nock', 4)) k.stack = Math.min(pick([20, 40, 40, 40, 49], t), k.stack + (t >= 2 ? 2 : 1));
      if (every(k, 'loose', 10) && k.stack) { o.bonus += k.stack * 0.1; k.say = 'Volley!'; }
      if (t >= 3) { if (roll(k, 0.025)) { buff(k, 'quick', 16); k.say = 'Fleet wind!'; } if (on(k, 'quick')) o.add += 0.25; }
      if (t >= 4 && every(k, 'pierce', t >= 5 ? 15 : 25)) { o.bonus += 2.25; k.say = 'Pierce!'; } },
    miss(k) { if (k.b.quick > 0 && k.tier >= 4 && roll(k, 0.5)) { k.say = 'Dodged!'; return 1; } }, status: k => `${k.stack} arrows` },

  priest: { lines: [v => `Every Perfect mends you a little. Holy light adds ${pc(0.15, v)} damage.`, v => 'Deeper prayer: each Perfect mends more.', v => `Blessed blade: another +${pc(0.15, v)} damage, and misses hurt 10% less.`, v => `Hands of hope: every 20 notes, 12 notes of +${pc(0.5, v)} damage.`, v => `Heaven's hand: every 10 notes, ${hx(2, v)} extra hits.`],
    hit(k, t, c, o) { o.add += 0.15; if (c.perfect) o.heal += pick([0.0012, 0.0018, 0.0024, 0.003, 0.004], t);
      if (t >= 3) o.add += 0.15;
      if (t >= 4) { if (every(k, 'hope', 20)) { buff(k, 'bless', 12); k.say = 'Hope!'; } if (on(k, 'bless')) o.add += 0.5; }
      if (t >= 5 && every(k, 'hand', 10)) o.bonus += 2; },
    miss(k) { return k.tier >= 3 ? 0.1 : 0; }, status: () => '' },

  focus: { lines: [v => `5 Perfects mark the foe, then burst for ${hx(3, v)} hits.`, v => `The burst grows to ${hx(4.5, v)} hits.`, v => 'Bursts sometimes restore 2% health.', v => `Bursts need 4 Perfects and hit for ${hx(5, v)}. Time Fade follows: 10 notes of damage and healing.`, v => `Guardian flame: sometimes the foe catches fire for 8 notes.`],
    hit(k, t, c, o) { if (c.perfect && ++k.stack >= (t >= 4 ? 4 : 5)) { k.stack = 0; o.bonus += pick([3, 4.5, 4.5, 5, 5], t) * 0.4; k.say = 'Burst!'; if (t >= 3 && roll(k, 0.3)) o.heal += 0.02; if (t >= 4) buff(k, 'fade', 10); }
      if (on(k, 'fade')) { o.add += 0.2; o.heal += 0.001; }
      if (t >= 5) { if (roll(k, 0.04)) { buff(k, 'fire', 8); k.say = 'Time flame!'; } if (on(k, 'fire')) o.add += 0.4; } },
    status: k => `${k.stack}/${k.tier >= 4 ? 4 : 5} marks` },

  ninja: { lines: [v => `Each hit may ready a dodge for the next note (25%). Blades sometimes strike up to 4× as hard.`, v => 'Dodge readies 30% of the time; heavy strikes come more often.', v => 'Dodge readies 35% of the time.', v => 'Dodge readies 40% of the time.', v => 'Dodge readies half the time, and heavy strikes are frequent.'],
    hit(k, t, c, o) { k.ready = roll(k, pick([0.25, 0.3, 0.35, 0.4, 0.5], t));
      if (roll(k, pick([0.08, 0.11, 0.14, 0.18, 0.22], t))) { o.bonus += 1 + k.rng() * 2; } },
    miss(k) { if (k.ready) { k.ready = false; k.say = 'Dodged!'; return 1; } }, status: k => k.ready ? 'dodge ready' : '' },

  venom: { lines: [v => `Every note is poisoned: +${pc(0.1, v)} damage.`, v => `Perfects add a venom charge, +${pc(0.005, v)} each (max 30). A miss halves them.`, v => `Spider lily: poison is 30% stronger and blades cut for +${pc(0.15, v)}.`, v => 'Charges go up to 50.', v => `Full bloom: every 12 notes the venom ruptures for ${hx(3, v)} hits.`],
    hit(k, t, c, o) { o.add += t >= 3 ? 0.28 : 0.1; if (t >= 2) { if (c.perfect) k.stack = Math.min(t >= 4 ? 50 : 30, k.stack + 1); o.add += k.stack * 0.005; }
      if (t >= 5 && every(k, 'bloom', 12)) { o.bonus += 3; k.say = 'Rupture!'; } },
    miss(k) { k.stack = Math.floor(k.stack / 2); }, status: k => k.stack ? `${k.stack} venom` : '' },

  samurai: { lines: [v => `Long notes give 1–13 charges (max 15), and every 8 Perfects gives one. Your next tap spends them all, ${hx(0.12, v)} hits each.`, v => 'Void edge: 30 charges, and each is half as strong again.', v => 'No limit on charges, and every charge held adds damage.', v => 'Charges come at least 3 at a time.', v => 'Eternal edge: a third of your charges stay after each cut.'],
    hit(k, t, c, o) { if (c.tail) { const gain = (t >= 4 ? 3 : 1) + Math.floor(k.rng() * (t >= 4 ? 11 : 13)); k.stack = Math.min(pick([15, 30, 999, 999, 999], t), k.stack + gain); }
      else if (k.stack) { o.bonus += k.stack * (t >= 2 ? 0.18 : 0.12); if (t >= 3) o.add += k.stack * 0.01; k.say = `Slash ×${k.stack}!`; k.stack = t >= 5 ? Math.floor(k.stack / 3) : 0; }
      if (c.perfect && every(k, 'draw', 8)) k.stack++; },
    status: k => `${k.stack} charges` },

  gunner: { lines: [v => 'Every 5 notes loads 1–4 bullets (max 6). Perfects fire them: ice weakens the foe, shock hits extra, or a bleeding wound.', v => 'Twin guns: holds 12 bullets.', v => 'Bandit: every 10th bullet fired picks up gold.', v => 'Shotgun: holds 17, and every shot hits half as hard again.', v => 'Bullets split: holds 24 and each shot strikes twice.'],
    hit(k, t, c, o) { if (every(k, 'load', 5)) k.stack = Math.min(pick([6, 12, 12, 17, 24], t), k.stack + 1 + Math.floor(k.rng() * 4));
      if (c.perfect && k.stack) { k.stack--; const power = (t >= 4 ? 1.5 : 1) * (t >= 5 ? 1.5 : 1), r = k.rng(); o.bonus += 0.3 * power;
        if (r < 0.34) k.n2 = Math.min(12, k.n2 + 1); else if (r < 0.67) o.bonus += 0.3 * power; else buff(k, 'bleed', 6);
        if (t >= 3 && every(k, 'loot', 10)) k.coins += 2; }
      o.add += k.n2 * 0.012; if (on(k, 'bleed')) o.add += 0.15; },
    status: k => `${k.stack} bullets` },

  leech: { lines: [v => `Perfects collect blood (max 30): ${pc(0.006, v)} damage per drop, and a sip of health. A miss spills half.`, v => 'Holds 50 drops.', v => `Poisoned edge: +${pc(0.15, v)} damage.`, v => 'Holds 70 drops and sips more.', v => 'Holds 100 drops.'],
    hit(k, t, c, o) { if (c.perfect) { k.stack = Math.min(pick([30, 50, 50, 70, 100], t), k.stack + 1); o.heal += pick([0.0014, 0.0022, 0.0028, 0.0036, 0.0042], t); }
      o.add += k.stack * 0.006; if (t >= 3) o.add += 0.15; },
    miss(k) { k.stack = Math.floor(k.stack / 2); }, status: k => `${k.stack} blood` },

  crit: { lines: [v => `10% of notes cast a spell: Punch (${hx(1.5, v)} hits) or Ignite (burns for 6 notes).`, v => 'Spells may upgrade to Barrage or Venom.', v => 'And further to Shield Breaker or Chaos Strike.', v => 'A spell is now certain at least every 12 notes.', v => 'Wishes come true: 16% of notes cast a spell.'],
    hit(k, t, c, o) { const sure = t >= 4 && every(k, 'wish', 12);
      if (sure || roll(k, t >= 5 ? 0.16 : 0.1)) { const up = t >= 2 && roll(k, 0.33) ? (t >= 3 && roll(k, 0.33) ? 2 : 1) : 0;
        if (roll(k, 0.5)) { o.bonus += [1.5, 3, 4.5][up]; k.say = ['Punch!', 'Barrage!', 'Shield Breaker!'][up]; }
        else { buff(k, 'hex', [6, 12, 16][up]); k.say = ['Ignite!', 'Venom!', 'Chaos Strike!'][up]; } }
      if (on(k, 'hex')) o.add += 0.3; },
    status: () => '' },

  jelly: { lines: [v => `Every note softens the foe's guard: +${pc(0.005, v)} damage, up to ${pc(0.15, v)}, until it falls.`, v => `Deeper softening, up to ${pc(0.25, v)}.`, v => `Up to ${pc(0.35, v)}.`, v => `King's gel: you drain a little health, up to ${pc(0.45, v)}.`, v => `Underworld king: half your notes add ${hx(0.4, v)} hits, up to ${pc(0.6, v)}.`],
    hit(k, t, c, o) { k.stack = Math.min(pick([15, 25, 35, 45, 60], t), k.stack + 0.5); o.add += k.stack / 100;
      if (t >= 4) o.heal += 0.001; if (t >= 5 && roll(k, 0.5)) o.bonus += 0.4; },
    kill(k) { k.stack = 0; }, status: k => `${Math.round(k.stack)}% softened` },

  dual: { lines: [v => `Every note strikes twice (+${hx(0.3, v)} hits). Sometimes 12 notes of +${pc(0.5, v)} damage.`, v => 'Solar edge: the buff comes more often and every note burns.', v => 'Burn grows stronger.', v => 'The buff lasts 18 notes.', v => 'Every 20 notes, an eclipse worth five strikes.'],
    hit(k, t, c, o) { o.bonus += 0.3; if (roll(k, t >= 2 ? 0.05 : 0.03)) { buff(k, 'sun', t >= 4 ? 18 : 12); k.say = 'Solar!'; } if (on(k, 'sun')) o.add += 0.5;
      if (t >= 2) o.add += t >= 3 ? 0.2 : 0.1; if (t >= 5 && every(k, 'eclipse', 20)) { o.bonus += 5; k.say = 'Eclipse!'; } },
    status: k => k.b.sun > 0 ? 'solar' : '' },

  ember: { lines: [v => `10% of notes set the foe alight (33% while already burning): +${pc(0.4, v)} damage.`, v => `Every note throws a second flame (+${hx(0.2, v)} hits).`, v => 'The fire burns hotter.', v => `Every 25 notes, a falling comet worth ${hx(5, v)} hits.`, v => 'Sunfire: flames last twice as long.'],
    hit(k, t, c, o) { if (roll(k, k.b.burn > 0 ? 0.33 : 0.1)) { if (!(k.b.burn > 0)) k.say = 'Ignited!'; buff(k, 'burn', t >= 5 ? 12 : 6); }
      if (on(k, 'burn')) o.add += t >= 3 ? 0.6 : 0.4; if (t >= 2) o.bonus += 0.2; if (t >= 4 && every(k, 'comet', 25)) { o.bonus += 5; k.say = 'Comet!'; } },
    status: k => k.b.burn > 0 ? `burning ${k.b.burn}` : '' },

  harvest: { lines: [v => `Notes may free a soul (max 10). Every 8th note, or a long note, eats them: ${hx(0.4, v)} hits and a little health each.`, v => 'Void scythe: souls come more often, max 20.', v => 'Devourer: souls arrive one to three at a time, max 25.', v => 'Eaten souls heal twice as much, max 30.', v => 'Max 40, and a quarter of the souls are not used up.'],
    hit(k, t, c, o) { if (roll(k, pick([0.15, 0.22, 0.33, 0.33, 0.4], t))) k.stack = Math.min(pick([10, 20, 25, 30, 40], t), k.stack + (t >= 3 ? 1 + Math.floor(k.rng() * 3) : 1));
      if ((c.tail || every(k, 'reap', 8)) && k.stack) { o.bonus += k.stack * 0.4; o.heal += k.stack * (t >= 4 ? 0.003 : 0.0015); k.say = `Souls ×${k.stack}!`; k.stack = t >= 5 ? Math.floor(k.stack / 4) : 0; } },
    status: k => `${k.stack} souls` },

  counter: { lines: [v => `40% of notes strike critically (+${hx(0.5, v)} hits). Above 30% health, misses hurt 20% less; below it, +${pc(0.6, v)} damage instead.`, v => 'Heavier anchor: every note hits harder.', v => 'Every 20 notes, a tidal slam.', v => 'Criticals strike half the time.', v => 'Below 30% health the fury doubles.'],
    hit(k, t, c, o) { if (roll(k, t >= 4 ? 0.5 : 0.4)) o.bonus += 0.5; if (t >= 2) o.add += 0.15; if (t >= 3 && every(k, 'slam', 20)) { o.bonus += 4; k.say = 'Tidal slam!'; }
      if (k.share < 0.3) o.add += t >= 5 ? 1.2 : 0.6; },
    miss(k) { return k.share >= 0.3 ? 0.2 : 0; }, status: k => k.share < 0.3 ? 'fury' : '' },

  tempo: { lines: [v => `Punch chain: ${pc(0.01, v)} damage per stack (max 30), reset by a miss. Sometimes a free jab.`, v => `Rage: every 40 notes, 12 notes of +${pc(0.5, v)} damage.`, v => 'Jabs land twice as often, chain holds 40.', v => `Ultimate: every 8 Perfects, a finisher worth ${hx(2, v)} hits.`, v => 'Chain holds 60 and rage lasts twice as long.'],
    hit(k, t, c, o) { k.stack = Math.min(pick([30, 30, 40, 40, 60], t), k.stack + 1); o.add += k.stack * 0.01; if (roll(k, t >= 3 ? 0.2 : 0.1)) o.bonus += 1;
      if (t >= 2) { if (every(k, 'rage', 40)) { buff(k, 'mad', t >= 5 ? 24 : 12); k.say = 'Rage!'; } if (on(k, 'mad')) o.add += 0.5; }
      if (t >= 4 && c.perfect && every(k, 'ult', 8)) { o.bonus += 2; k.say = 'Finisher!'; } },
    miss(k) { k.stack = 0; }, status: k => `chain ${k.stack}` },

  reaper: { lines: [v => `Hellfire adds ${pc(0.15, v)} damage. Every 12 notes, a smash worth ${hx(2.5, v)} hits.`, v => `The smash grows to ${hx(3.8, v)} hits.`, v => `Grim harvest: the smash hits for ${hx(5, v)}, and damage climbs as the foe weakens.`, v => 'The smash comes every 10 notes.', v => 'Last rites: the smash comes every 8 notes.'],
    hit(k, t, c, o) { o.add += 0.15; if (every(k, 'smash', pick([12, 12, 12, 10, 8], t))) { o.bonus += pick([2.5, 3.8, 5, 5, 5], t); k.say = 'Smash!'; }
      if (t >= 3) o.add += (1 - c.foe) * 0.9; },
    status: () => '' },

  king: { lines: [v => `Double strike (+${hx(0.25, v)} hits), and gold every 25 notes.`, v => 'Twice the takings.', v => `Bonus hits that grow with the gold you hold, up to ${pc(0.3, v)}.`, v => 'Richer still.', v => `A royal guard joins every 10th note (${hx(2, v)} hits).`],
    hit(k, t, c, o) { o.bonus += 0.25; if (k.n % 25 === 0) k.coins += pick([3, 6, 8, 10, 12], t); if (t >= 3) o.add += Math.min(3, c.gold / 1000) * 0.1; if (t >= 5 && every(k, 'guard', 10)) o.bonus += 2; },
    status: k => `+${k.coins} gold` },

  legend: { lines: [v => 'Seven arts in turn, 16 notes each: chain, arrows, guard, guns, burst, mending and spells.', v => 'Each art is stronger.', v => 'Each art is stronger again.', v => 'A second art runs alongside the first.', v => 'All that, and every 20 notes a white orb calls all seven at once.'],
    hit(k, t, c, o) { const turn = Math.floor((k.n - 1) / 16), grow = pick([1, 1.15, 1.3, 1.3, 1.45], t);
      const art = i => { i %= 7; if (i === 0) o.add += 0.3 * grow; else if (i === 1) o.bonus += 0.3 * grow; else if (i === 2) k.stack = Math.min(40, k.stack + 3); else if (i === 3) o.bonus += 0.4 * grow; else if (i === 4) { if (k.n % 5 === 0) o.bonus += 1.5 * grow; } else if (i === 5) { o.heal += 0.002 * t; o.add += 0.15; } else if (roll(k, 0.12)) o.bonus += 3 * grow; };
      art(turn); if (t >= 4) art(turn + 3); if (t >= 5 && every(k, 'white', 20)) { o.bonus += 5; k.say = 'Seven-fold!'; } },
    miss(k) { const g_ = k.stack / 100; k.stack = 0; return g_; }, status: k => ['chain', 'arrows', 'guard', 'guns', 'burst', 'mend', 'spells'][Math.floor(Math.max(0, k.n - 1) / 16) % 7] },
};
const COVEN_POWER = {"combo":[1.45,1.72,1.08,0.84,0.61],"guard":[0.79,1.1,1.28,0.94,0.37],"bow":[1.57,1.06,1.08,1.07,1.03],"priest":[0.5,0.86,0.61,0.41,0.37],"focus":[1.43,1.28,1.61,0.95,0.96],"ninja":[0.47,0.6,0.64,0.69,0.66],"venom":[2.82,1.81,1.22,1.36,1.01],"samurai":[2.93,2.63,3.14,3.37,3.03],"gunner":[0.65,0.88,1.11,1.08,1],"leech":[0.57,0.75,0.57,0.7,0.84],"crit":[1.78,1.98,2.35,1.6,1.51],"jelly":[1.98,1.66,1.55,1.51,0.99],"dual":[0.61,0.59,0.65,0.72,0.65],"ember":[1.04,0.79,0.78,0.71,0.7],"harvest":[4.6,4.14,1.7,2.05,1.69],"counter":[1.35,1.06,0.85,0.93,1.11],"tempo":[1,0.9,0.86,0.76,0.75],"reaper":[0.77,0.8,0.47,0.52,0.55],"king":[0.29,0.5,0.4,0.52,0.44],"legend":[1.02,1.21,1.35,0.83,0.67]};
// what a tier is worth, and what it says about itself
const covenValues = (mech, tier) => ({ tier, p: COVEN_POWER[mech]?.[tier - 1] ?? 1 });
// average damage at each tier, measured by tools/balance.js: the same for every fighting style, a little less for helpers
const covenAverage = (mech, tier) => (['guard', 'priest', 'ninja', 'leech', 'king'].includes(mech) ? [1, 1.05, 1.1, 1.15, 1.2] : [1.2, 1.25, 1.35, 1.45, 1.55])[tier - 1];
const covenText = (mech, v) => COVEN[mech].lines.slice(0, v.tier).map(line => line(v)).join(' ') + ` (Typical damage ×${covenAverage(mech, v.tier)}.)`;

// The story classes: three tiers each, which are the first, third and fifth form of their style.
const CLASSES = [
  { id: 'combo', icon: '🔪', name: 'Cleaver', price: 0, ing: ['fish', 'pepper'], tiers: ['Combo Cleaver', 'Twin Cleavers', 'Starfall Cleavers'] },
  { id: 'bow', icon: '🏹', name: 'Skewer Bow', price: 300, ing: ['mush', 'fish'], tiers: ['Skewer Bow', 'Wind Skewers', 'Great Skewer Bow'] },
  { id: 'focus', icon: '🥢', name: 'Whisk Mage', price: 300, ing: ['egg', 'mush'], tiers: ['Focus Whisk', 'Apprentice Whisk', 'Time Whisk'] },
  { id: 'samurai', icon: '🗡️', name: 'Sushi Samurai', price: 400, ing: ['fish', 'egg'], tiers: ['Sushi Samurai', 'Night Samurai', 'Eternal Itamae'] },
  { id: 'gunner', icon: '🌶', name: 'Pepper Gunner', price: 400, ing: ['pepper', 'mush'], tiers: ['Pepper Popper', 'Twin Poppers', 'Grand Grinder'] },
  { id: 'guard', icon: '🛡️', name: 'Pot Lid Guard', price: 350, ing: ['mush', 'egg'], tiers: ['Lid Guard', 'Flame Lid', 'Wall of Lids'] },
  { id: 'priest', icon: '🍲', name: 'Soup Priest', price: 350, ing: ['egg', 'pepper'], tiers: ['Soup Ladle', 'Priest Ladle', 'Hands of Broth'] },
  { id: 'ninja', icon: '🥷', name: 'Shadow Paw', price: 450, ing: ['mush', 'pepper'], tiers: ['Shadow Paw', 'Smoke Paw', 'Vanishing Paw'] },
  { id: 'harvest', icon: '👻', name: 'Soul Baker', price: 500, ing: ['pepper', 'egg'], tiers: ['Harvest Peel', 'Void Peel', 'Devourer’s Peel'] },
  { id: 'king', icon: '👑', name: 'Market King', price: 600, ing: ['fish', 'mush'], tiers: ['Stall King', 'Market King', 'Lord of the Feast'] },
  { id: 'jelly', icon: '🍮', name: 'Jelly Chef', price: 450, ing: ['egg', 'fish'], tiers: ['Jelly Chef', 'Grape Jelly Chef', 'King of Jellies'] },
  { id: 'ember', icon: '🔥', name: 'Ember Baker', price: 500, ing: ['pepper', 'fish'], tiers: ['Ember Apron', 'Ember Oven', 'Sun Oven'] },
];
for (const c of CLASSES) { c.v = [1, 3, 5].map(t => covenValues(c.id, t)); c.text = v => covenText(c.id, v); }
// what it takes to reach tier 2 and tier 3: monsters beaten with the class, coins, and ingredients
const EVOLVE = [{ kills: 30, coins: 600, ing: 10 }, { kills: 120, coins: 1500, ing: 30 }];

const POTIONS = [
  { id: 'health', icon: '🧃', name: 'Health Juice', price: 60, heal: 25, text: 'Restores 25% health.' },
  { id: 'power', icon: '🧪', name: 'Power Tonic', price: 80, power: 30, text: '+30% damage for 10 seconds.' },
  { id: 'endure', icon: '🫖', name: 'Endurance Tea', price: 80, endure: 50, text: 'Misses hurt 50% less for 10 seconds.' },
  { id: 'apple', icon: '🍏', name: 'Golden Apple', price: 180, heal: 40, power: 15, text: 'Restores 40% health and +15% damage for 10 seconds.' },
];
const POTION_TIME = 10, POTION_MAX = 9;

// class and potion go with each loadout; fills in what an older save does not have yet
function readyHero(s) {
  s.classes = s.classes || {}; s.potions = s.potions || {};
  s.classes.combo = s.classes.combo || { tier: 1, kills: 0 };
  s.extra = Array.isArray(s.extra) ? s.extra : [];
  for (let i = 0; i < s.loadouts.length; i++) {
    const e = s.extra[i] || (s.extra[i] = { cls: 'combo', potion: '' });
    if (!s.classes[e.cls]) e.cls = 'combo';
  }
}

const classOf = id => CLASSES.find(c => c.id === id);
// buys tier 1 or reports why not: '', 'coins'
function buyClass(s, id) {
  const c = classOf(id);
  if (s.classes[id]) return '';
  if (s.coins < c.price) return 'coins';
  s.coins -= c.price; s.classes[id] = { tier: 1, kills: 0 }; return '';
}
// what is still missing for the next tier; null at the top
function evolveNeeds(s, id) {
  const own = s.classes[id], step = own && EVOLVE[own.tier - 1];
  if (!step) return null;
  const c = classOf(id);
  return { ...step, ready: own.kills >= step.kills && s.coins >= step.coins && c.ing.every(k => s.inv[k] >= step.ing) };
}
function evolve(s, id) {
  const need = evolveNeeds(s, id);
  if (!need || !need.ready) return false;
  s.coins -= need.coins; for (const k of classOf(id).ing) s.inv[k] -= need.ing;
  s.classes[id].tier++; return true;
}

// ---- one fight's worth of class, item and potion state ----
// `custom` = {mech, v, icon, title} is used by the RPG, which has its own classes; `food` its own consumables
function makeKit({ cls = '', tier = 1, effects = [], potion = '', custom = null, food = null }, rng = Math.random) {
  const c = custom ? { ...custom } : classOf(cls);
  if (custom) cls = custom.mech;
  return { cls: c ? cls : '', tier, v: c ? (custom ? custom.v : c.v[tier - 1]) : null, title: custom ? `${custom.icon} ${custom.title}` : '', reflect: 0, hits: 0, fx: new Set(effects), potion: food || POTIONS.find(p => p.id === potion) || null, rng,
    drunk: false, powerUntil: -1e9, endureUntil: -1e9, revived: false, plates: 3, n: 0, n2: 0, stack: 0, ready: false, coins: 0, b: {}, say: '', share: 1, streak: 0, note: '', noteAt: -1e9 };
}
const kitSay = (k, text, t) => { k.note = text; k.noteAt = t; };
// a note was hit. tail = the end of a long note. foe = share of the monster's health left (0..1).
function kitHit(k, { label, tail = false, combo = 0, foe = 1, t = 0, gold = 0 }) {
  const out = { add: 0, bonus: 0, heal: 0, execute: false }, style = COVEN[k.cls], perfect = label === 'Perfect';
  k.n++;
  if (style) {
    style.hit(k, k.v.tier, { perfect, tail, combo, foe, gold }, out);
    out.add *= k.v.p; out.bonus *= k.v.p;
    if (k.say) { kitSay(k, k.say, t); k.say = ''; }
  }
  if (k.potion && t < k.powerUntil) out.add += k.potion.power / 100;
  if (k.fx.has('locket') && ++k.streak >= 40) { k.streak = 0; out.bonus += 3; kitSay(k, 'Locket!', t); }
  if (k.fx.has('execute') && foe <= 0.1) out.execute = true;
  if (k.fx.has('first') && ++k.hits <= 15) out.bonus += 1;
  if (k.fx.has('sip') && perfect) out.heal += 0.002;
  if (k.reflect) { out.bonus += k.reflect; k.reflect = 0; }
  if (k.fx.has('frenzy') && k.low) out.add += 0.25;
  return out;
}
// a note was missed. Returns the share of the damage that is blocked.
function kitMiss(k, t = 0) {
  let through = 1 - (COVEN[k.cls]?.miss?.(k) || 0);
  if (k.say) { kitSay(k, k.say, t); k.say = ''; }
  if (k.fx.has('thorns')) k.reflect = 2;
  if (k.fx.has('plating') && k.plates > 0) { k.plates--; through *= 0.5; }
  if (k.potion && t < k.endureUntil) through *= 1 - k.potion.endure / 100;
  return 1 - through;
}
function kitKill(k) { COVEN[k.cls]?.kill?.(k); }
// share of health to stand up with, once, when knocked out
function kitRevive(k, t = 0) { if (!k.fx.has('revive') || k.revived) return 0; k.revived = true; kitSay(k, 'Second helping!', t); return 0.2; }
// drinks the potion in the belt; returns the share of health restored, or -1 if there is nothing to drink
function kitDrink(k, t) {
  const p = k.potion;
  if (!p || k.drunk) return -1;
  k.drunk = true;
  if (p.power) k.powerUntil = t + POTION_TIME;
  if (p.endure) k.endureUntil = t + POTION_TIME;
  kitSay(k, p.name + '!', t);
  return (p.heal || 0) / 100;
}
// the little line under the health bar
function kitStatus(k) {
  const c = classOf(k.cls);
  if (!c && !k.title) return '';
  const s = COVEN[k.cls]?.status(k);
  return `${k.title || `${c.icon} ${c.tiers[k.tier - 1]}`}${s ? ' · ' + s : ''}`;
}
// ---- monsters: there is no limit in a song, only how much damage you can deal ----
const MOB = { hp: 20, growth: 0.1, bounty: 3, step: 2 };
const BOSS = { size: 0.65, hurt: 1.25, bounty: 60, loot: 3 };
// health of the next monster, after `beaten` of them in this song
const mobHp = beaten => Math.round(MOB.hp * (1 + MOB.growth * beaten));
// coins for the nth monster of a song (from 1): every 5 in a row are worth more
const mobBounty = n => MOB.bounty + MOB.step * Math.floor((n - 1) / 5);
// `weight` is the number of hits the song offers; long notes count twice
const bossHp = weight => Math.max(60, Math.round(weight * BOSS.size));
// ---- encore: while the boss still stands, random parts of the song play again ----
const ENCORE = { length: 20, lead: 1.5 };
// picks a busy enough stretch of the chart: where the audio starts, how long it plays and its notes, unplayed
function encorePart(chart, duration, rng = Math.random, last = -1) {
  const inside = s => chart.filter(n => n.t >= s && n.t + n.len <= s + ENCORE.length);
  // a stretch counts if it has at least 60% of the song's usual number of notes
  const least = Math.max(1, Math.min(chart.length, Math.floor(0.6 * chart.length * ENCORE.length / duration)));
  let starts = chart.map(n => n.t).filter(s => inside(s).length >= least);
  if (!starts.length) starts = [chart[0].t];
  // not the same part twice in a row, when the song is long enough to choose
  const fresh = starts.filter(s => Math.abs(s - last) >= ENCORE.length / 2), pool = fresh.length ? fresh : starts;
  const start = pool[Math.floor(rng() * pool.length)], from = Math.max(0, start - ENCORE.lead);
  return { start, from, dur: Math.min(duration - from, start + ENCORE.length + 0.5 - from), notes: inside(start).map(n => ({ ...n, state: 0 })) };
}
// ---- RPG battle songs: long, and longer every time the foe outlasts one. A boss gets half as long again. ----
const LONG = { mob: { first: 80, grow: 1.2 }, boss: { first: 120, grow: 1.4 } };
// round 0 is the first song. The music starts from its beginning and loops when a round outlasts it.
function longPart(chart, duration, round = 0, boss = false) {
  const kind = boss ? LONG.boss : LONG.mob, length = kind.first * kind.grow ** round, from = Math.max(0, chart[0].t - ENCORE.lead), end = from + length - 0.5, notes = [];
  for (let at = 0; at < end; at += duration) for (const n of chart) if (at + n.t >= from && at + n.t + n.len <= end) notes.push({ ...n, t: at + n.t, state: 0 });
  return { start: from, from, dur: length, loop: true, round, notes };
}
// ---- what one miss costs ----
const MISS_ALL = 2;
// Ordinary health takes a fixed amount per miss. Health so high that missing the whole song would cost
// less than 200% of it takes a share of max health instead, so that missing everything always does.
// `notes` in the chart, `units` = judgements in it (long notes count twice).
const missDamage = (max, notes, units) => Math.max(Math.max(2.5, Math.min(7, 900 / notes)), MISS_ALL * max / units);
// ---- the final bosses: one is picked at random for each boss song ----
// ing and col give its body; hp, hurt and healing are multipliers; every boss also gets BOSS.hurt
const BOSSES = [
  { id: 'tide', name: 'Tide King', ing: 'fish', col: '#3fa9c9', trait: 'Each miss heals it a little', regen: 0.02 },
  { id: 'duchess', name: 'Duchess Shell', ing: 'egg', col: '#ffd6e8', trait: 'Only Perfect hits deal full damage', soft: 0.7 },
  { id: 'spore', name: 'Spore Lord', ing: 'mush', col: '#8a5cc2', trait: 'Your healing is halved', heal: 0.5 },
  { id: 'chili', name: 'Chili Warlord', ing: 'pepper', col: '#d93a3a', trait: 'Your misses hurt even more', hurt: 1.2 },
  { id: 'golem', name: 'Iron Pot Golem', ing: 'pot', col: '#8d93a6', trait: 'Extra tough: 20% more health', hp: 1.2 },
  { id: 'toast', name: 'Toast Phantom', ing: 'toast', col: '#6b4430', trait: 'Below half health, misses hurt more', rage: 1.3 },
];
// any boss but the one met last time
function pickBoss(rng = Math.random, last = '') {
  const pool = BOSSES.filter(b => b.id !== last);
  return pool[Math.floor(rng() * pool.length)];
}
// how much harder a miss hits while this boss stands. `left` = share of its health remaining.
const bossHurt = (b, left) => BOSS.hurt * (b.hurt || 1) * (left < 0.5 ? b.rage || 1 : 1);
if (typeof module !== 'undefined') module.exports = { COVEN, COVEN_POWER, covenValues, covenText, BOSSES, pickBoss, bossHurt, missDamage, ENCORE, encorePart, LONG, longPart, MOB, BOSS, mobHp, mobBounty, bossHp, CLASSES, EVOLVE, POTIONS, makeKit, kitHit, kitMiss, kitKill, kitRevive, kitDrink, readyHero, buyClass, evolve, evolveNeeds };
