import * as THREE from 'three';
import { card } from './paper.ts';
import { reducedMotion } from '../core/stage.ts';

// People: one family, flat on purpose. Every passer-by is one cut sheet at paper-toy proportions, drawn to the hero's
// standard (his eyes at his size, detail in tones of each piece's own colour, a white core at the rim, no outlines), and
// smaller than him: nobody reaches his 1.5 m. One head (0.52 m) on three builds. Each person has a temperament; the
// moment picks the face (the strap's window, a held ride, a crumple), and the face is redrawn only when it changes.
export type Face = 'smile' | 'flat' | 'set' | 'cheer' | 'o' | 'shut' | 'frown';
export type Temper = 'cheerful' | 'cool' | 'keen' | 'sleepy' | 'grumpy';
export type Build = 'short' | 'average' | 'big';
export type Look = {
  shirt: string; skin?: string; hair?: string; build?: Build; temper?: Temper; face?: Face; hairdo?: 0 | 1 | 2 | 3;
  arm?: boolean;     // an arm raised from the start (holding something up)
  seated?: boolean;  // no legs: sat on a bench or a seat
  h?: number;        // an exact height (the statue, the rider); otherwise the build's
};
const BUILDS: Record<Build, { h: number; body: number; legs: number; sh: number }> = {
  short: { h: 1.15, body: .40, legs: .20, sh: .46 },
  average: { h: 1.32, body: .50, legs: .27, sh: .52 },
  big: { h: 1.42, body: .55, legs: .32, sh: .70 }
};
// What each temperament does with a moment: [face, does a gesture (wave or turn)].
const MOOD: Record<Temper, { idle: Face; cheer: [Face, boolean]; oops: [Face, boolean] }> = {
  cheerful: { idle: 'smile', cheer: ['cheer', true], oops: ['o', true] },
  cool: { idle: 'flat', cheer: ['smile', false], oops: ['flat', true] },
  keen: { idle: 'set', cheer: ['cheer', true], oops: ['o', true] },
  sleepy: { idle: 'shut', cheer: ['shut', false], oops: ['shut', false] },
  grumpy: { idle: 'frown', cheer: ['flat', false], oops: ['frown', true] }
};
const tone = (c: string, dl: number) => `#${new THREE.Color(c).offsetHSL(0, 0, dl).getHexString()}`;
const W = .8; // every sheet is this wide; the build decides what is drawn on it

export type Folk = THREE.Group & {
  sheet: THREE.Mesh; temper: Temper;
  setFace(f: Face): void; idle(): void;
  armUp(on: boolean): void;
  // A moment: the face (and gesture) for a while, then back to idle. `toward` is his x, for a turn.
  moment(kind: 'cheer' | 'oops', secs: number, toward?: number): void;
};

export function person(l: Look): Folk {
  const b = BUILDS[l.build ?? 'average'];
  const legs = l.seated ? 0 : b.legs, total = l.h ?? (l.seated ? b.h - b.legs : b.h);
  const k = total / (legs + b.body + .52 - .04);          // an exact height scales the whole figure
  const temper = l.temper ?? (l.face === 'shut' ? 'sleepy' : l.face === 'o' ? 'keen' : l.face === 'flat' ? 'cool' : 'cheerful');
  let face: Face = l.face ?? MOOD[temper].idle;
  const skin = l.skin ?? '#f0c8a0', hair = l.hair ?? '#2a2a2a', hairdo = l.hairdo ?? 0;
  const sheet = card(W * k, total, (g, Wp, Hp) => {
    const s = Wp / W, X = (m: number) => (W / 2 + m) * s, Y = (m: number) => Hp - m * s;
    const ell = (c: string, x: number, y: number, rx: number, ry: number) => { g.fillStyle = c; g.beginPath(); g.ellipse(X(x), Y(y), rx * s, ry * s, 0, 0, 7); g.fill(); };
    const rect = (c: string, x: number, y: number, w: number, h: number, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(X(x), Y(y + h), w * s, h * s, r * s); g.fill(); };
    // legs and rounded shoes
    if (legs) { for (const lx of [-.1, .02]) { rect('#2b2f36', lx, .04, .08, legs - .02); ell('#1d2026', lx + .04, .04, .07, .04); } }
    // body: shirt, a paler collar, a darker hem (cut pieces of the shirt's own colour)
    const by = legs, sh = b.sh;
    g.save(); g.beginPath(); g.roundRect(X(-sh / 2), Y(by + b.body), sh * s, b.body * s, .1 * s); g.clip();
    rect(l.shirt, -sh / 2, by, sh, b.body); rect(tone(l.shirt, .08), -sh / 2, by + b.body - .07, sh, .07); rect(tone(l.shirt, -.1), -sh / 2, by, sh, .06);
    rect(tone(l.shirt, -.06), sh / 2 - .07, by, .07, b.body);   // the side away from the light
    g.restore();
    // head: one size for all; ears in a deeper skin tone
    const hy = by + b.body + .26 - .04;
    ell(tone(skin, -.06), -.26, hy - .01, .04, .06); ell(tone(skin, -.06), .26, hy - .01, .04, .06);
    ell(skin, 0, hy, .27, .26);
    // hair: one cut silhouette in four cuts, a paler sliver on the grain
    g.fillStyle = hair; g.beginPath(); g.ellipse(X(0), Y(hy + .07), .28 * s, .2 * s, 0, Math.PI, 0); g.fill();
    if (hairdo === 1) { rect(hair, -.28, hy - .1, .07, .2, .03); rect(hair, .21, hy - .1, .07, .2, .03); }
    if (hairdo === 2) for (const tx of [-.14, 0, .14]) ell(hair, tx, hy + .25, .07, .06);
    if (hairdo === 3) ell(hair, 0, hy + .3, .09, .08);
    rect(tone(hair, .12), -.06, hy + .16, .1, .025, .012);
    // the face
    const ex = .085, ey = hy + .01, ink = '#23262b';
    g.lineCap = 'round';
    const stroke = (c: string, w: number, pts: number[][]) => { g.strokeStyle = c; g.lineWidth = w * s; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); };
    if (face === 'shut') { for (const sx of [-1, 1]) stroke(ink, .014, [[sx * ex - .03, ey - .005], [sx * ex, ey - .015], [sx * ex + .03, ey - .005]]); }
    else for (const sx of [-1, 1]) {
      const big = face === 'o' || face === 'cheer' ? 1.15 : 1;
      ell('#fff', sx * ex, ey, .034 * big, .04 * big); ell('#5a3a22', sx * ex, ey - .004, .022, .026); ell(ink, sx * ex, ey - .004, .011, .013); ell('#fff', sx * ex + .006, ey + .01, .007, .007);
      stroke(ink, .012, [[sx * ex - .036, ey + .028], [sx * ex + .036, ey + .028]]);
    }
    // brows: bold strokes in the hair colour, set by the face
    const bw = .022, byy = ey + .075;
    const brow = { smile: [.0, .0], flat: [0, 0], set: [-.012, .012], cheer: [.02, .02], o: [.03, .03], shut: [-.005, -.005], frown: [-.025, .02] }[face];
    for (const sx of [-1, 1]) stroke(hair, bw, [[sx * (ex + .04), byy + brow[1]], [sx * (ex - .03), byy + brow[0]]]);
    // the mouth: one small stroke (a tick at each corner for a smile)
    const my = hy - .1, lip = '#7a3b2a';
    if (face === 'smile') { g.strokeStyle = lip; g.lineWidth = .014 * s; g.beginPath(); g.arc(X(0), Y(my + .03), .045 * s, .35, Math.PI - .35); g.stroke(); }
    else if (face === 'cheer') { g.fillStyle = '#5a2418'; g.beginPath(); g.arc(X(0), Y(my + .02), .05 * s, 0, Math.PI); g.fill(); }
    else if (face === 'o') { g.strokeStyle = lip; g.lineWidth = .014 * s; g.beginPath(); g.ellipse(X(0), Y(my), .022 * s, .028 * s, 0, 0, 7); g.stroke(); }
    else if (face === 'frown') { g.strokeStyle = lip; g.lineWidth = .014 * s; g.beginPath(); g.arc(X(0), Y(my - .05), .045 * s, Math.PI + .5, -.5); g.stroke(); }
    else stroke(lip, .014, [[-.03, my], [.03, my]]);
  }, { res: 200 });
  const grp = new THREE.Group() as Folk;
  grp.add(sheet);
  // An arm that can go up: a sleeve card pivoting at the near shoulder, with a hand.
  const shoulder = new THREE.Group(); shoulder.position.set(b.sh / 2 * k - .05, (legs + b.body - .06) * k, .012); grp.add(shoulder);
  const arm = card(.11 * k, .5 * k, (g, Wp, Hp) => { g.fillStyle = tone(l.shirt, .04); g.beginPath(); g.roundRect(0, Wp * .6, Wp, Hp - Wp * .6, Wp * .4); g.fill(); g.fillStyle = skin; g.beginPath(); g.arc(Wp / 2, Wp * .5, Wp * .48, 0, 7); g.fill(); }, { rim: .015 });
  arm.position.y = .25 * k - .05; shoulder.add(arm); shoulder.visible = !!l.arm;
  let gen = 0;
  const step = (frames: (() => void)[], ms = 83) => { const my = ++gen; frames.forEach((f, i) => setTimeout(() => { if (gen === my) f(); }, i * ms)); };
  const yawTo = (y: number) => { if (reducedMotion) { grp.rotation.y = y; return; } const a = grp.rotation.y; step([() => (grp.rotation.y = a + (y - a) / 2), () => (grp.rotation.y = y)]); };
  Object.assign(grp, {
    sheet, temper,
    setFace(f: Face) { if (f === face) return; face = f; (sheet as unknown as { redraw(): void }).redraw(); },
    idle() { grp.setFace(MOOD[temper].idle); },
    armUp(on: boolean) { shoulder.visible = on || !!l.arm; },
    moment(kind: 'cheer' | 'oops', secs: number, toward?: number) {
      const [f, gesture] = MOOD[temper][kind];
      grp.setFace(f);
      if (gesture && kind === 'cheer') { shoulder.visible = true; if (!reducedMotion) step([0, 1, 0, 1, 0, 1].map(j => () => (shoulder.rotation.z = j ? .35 : -.15)), 160); }
      if (gesture && kind === 'oops' && toward != null) { const p = new THREE.Vector3(); grp.getWorldPosition(p); yawTo(Math.sign(toward - p.x) * .35 * Math.sign(grp.scale.x || 1)); }
      setTimeout(() => { grp.idle(); shoulder.rotation.z = 0; shoulder.visible = !!l.arm; if (grp.rotation.y) yawTo(0); }, secs * 1000);
    }
  });
  return grp;
}
// The cast, in one family: builds and temperaments vary along with the clothes. No warm reds or oranges above 50%
// saturation (coral means only "A works this").
export const CROWD: Look[] = [
  { shirt: '#7b4b8f', build: 'average', temper: 'cheerful', hairdo: 1 },
  { shirt: '#3f7a5b', skin: '#c68e63', build: 'big', temper: 'cool' },
  { shirt: '#2a8c8c', hair: '#5a3a22', build: 'short', temper: 'keen', hairdo: 2 },
  { shirt: '#35577f', skin: '#8d5b3c', build: 'average', temper: 'grumpy' },
  { shirt: '#8f6b3f', build: 'short', temper: 'cheerful', hairdo: 3 },
  { shirt: '#5a6aa8', skin: '#e9bf98', hair: '#3b2a1a', build: 'average', temper: 'keen', hairdo: 1 },
  { shirt: '#2e86ab', build: 'big', temper: 'cool', hairdo: 2 },
  { shirt: '#6d8b3a', skin: '#c68e63', build: 'average', temper: 'sleepy' }
];
