import { mix } from '../core/audio.ts';

// The mix, in decibels per tag. Set from the listening harness (listen.html, tests/listen.mjs) against the palette's
// ladder: the punch is the reference, the train and brace just under it, the toys under those, his steps and the beds
// at the bottom. A tag not listed plays as written.
// Pass 7, the first measured run (tests/listen.mjs): the ticks sat 14 dB under their place, the brace and the ending
// rang over the punch, his steps and the prompt were under the rumble.
Object.assign(mix, {
  // the train and the dock
  doors: -2, chime: -1.8, jingle: -2.1, ding: -5.4, lurch: 3, squeal: 5, whirr: 9, clack: 2.5, whoosh: 7,
  'train:rumble': -6, 'platform:wind': -3,
  // warnings must cut through: four ticks a second over the rumble
  tick: 6,
  // the gate's reader
  beep: 3.4, deny: 4.2,
  // paper: him and what he touches
  jump: -6,   crumple: 1.9, paper: 3.6, fold: 8, card: 1, fwip: 5.5, land: 8.2, scuff: 9.7, step: 9.3,
  // the toys' small answers
  pop: -1.9, bonk: -4.7, grip: 2.4, clap: 14.2, relay: 3.2, creak: 20, near: 15.9,
  // the shop's own set pieces (the stampede rang 5.6 dB over the punch)
  'scene:stop-blibli': -3,
  // the end resolves; it should not shout
  home: -5.1
} as Record<string, number>);
