import * as THREE from 'three';
import { input } from '../core/input.ts';
import { CROWD, person, type Look } from '../game/people.ts';
import { keyModel } from './moperty.ts';
import { box, card, label, rrect } from '../game/paper.ts';
import { clamp, Spring } from '../core/math.ts';
import { bed, buzz, noise } from '../core/audio.ts';
import { sfx } from '../game/sfx.ts';
import { HELLO, LINE } from '../game/content.ts';
import { reducedMotion } from '../core/stage.ts';
import { Settle } from '../game/mech.ts';
import { CREST } from './crest.ts';
import type { StationId } from '../game/content.ts';
import { slipThrough } from '../game/squeeze.ts';
import type { Mech, Place } from '../game/place.ts';
import type { Game } from '../game/game.ts';

// The hub: the inside of a moving car. One force, the train's acceleration, moves everything loose at once. The ride
// runs by itself (chime, pull-away, cruise, chime, brake, doors); holding a strap through the pull-away or the brake is
// the one skill, and missing it throws him down the car, which is the joke and the lesson.
export const RIDE = {
  closing: .7, chime: .8, accel: 1.2, cruise: 4, brake: 1.5, dwell: 4, warn: 2,
  a: 3.2,            // m/s² while pulling away and braking
  throw: 4.6,        // how hard the train's push acts on him
  grip: .12,         // how well his shoes hold on the vinyl
  reach: 1.45,        // A this close to a strap grabs it
  strapL: .55, railY: 2.7, joint: 4.2,
  letGo: .45, grace: .3   // letting go lands him at the doors from .45 s before the train stops to .3 s after
};
type Phase = 'closing' | 'chime' | 'accel' | 'cruise' | 'warn' | 'brake' | 'stand' | 'leave';
const W = 15.6, H = 3.3, D = 3.2;

export function trainCar(): Place & { sim: { phase: Phase; t: number; v: number; a: number; at: number } } {
  const R = RIDE, group = new THREE.Group();
  // Shell: floor, back wall with windows and the doors in the middle, end walls, a strip of ceiling.
  group.add(box(W + .6, .3, D, '#9aa3ad', 0, -.3, -.2));
  group.add(box(W + .6, .04, .2, '#3d444e', 0, -.04, D / 2 - .2));
  const backZ = -1.75;
  group.add(box(W, 1.05, .14, '#e9edf1', 0, 0, backZ), box(W, .95, .14, '#e9edf1', 0, 2.35, backZ));
  for (const x of [-7.3, -4.4, -1.45, 1.45, 4.4, 7.3]) group.add(box(x === -1.45 || x === 1.45 ? .5 : .4, 1.3, .14, '#e9edf1', x, 1.05, backZ));
  group.add(box(.3, H, D, '#dfe4ea', -W / 2 - .15, 0, -.2), box(.3, H, D, '#dfe4ea', W / 2 + .15, 0, -.2));
  group.add(box(W, .12, .35, '#f4f6f8', 0, H, backZ + .18));
  // Relief on the back wall (it encloses the car): window frames that stand 0.10 proud with a sill, no glass.
  for (const x of [-5.85, -2.95, 2.95, 5.85]) {
    const fz = backZ + .12, c = '#f6f8fa';
    group.add(box(2.62, .08, .1, c, x, 2.31, fz), box(2.62, .08, .1, c, x, 1.01, fz), box(.08, 1.42, .1, c, x - 1.27, .97, fz), box(.08, 1.42, .1, c, x + 1.27, .97, fz), box(2.62, .05, .2, '#d9dee4', x, .98, fz + .06));
  }
  // Seats under the windows: a dark kickboard, four cushions and four backs leaned 8°, an end panel and a pole each end.
  for (const x of [-5.85, -2.95, 2.95, 5.85]) {
    group.add(box(2.5, .36, .5, '#24587f', x, 0, backZ + .36));
    for (let j = 0; j < 4; j++) {
      const cx = x - .93 + j * .62;
      group.add(box(.58, .12, .56, '#3a7fb3', cx, .36, backZ + .4));
      const back = box(.58, .5, .1, '#3a7fb3', cx, .48, backZ + .14); back.rotation.x = -.14; group.add(back);
    }
    for (const sd of [-1, 1]) group.add(box(.06, .75, .5, '#b7bec7', x + sd * 1.28, 0, backZ + .38));
  }
  // The doors.
  const doorL = box(.86, 2.25, .06, '#cfd5dc', -.45, 0, backZ + .1), doorR = box(.86, 2.25, .06, '#cfd5dc', .45, 0, backZ + .1);
  group.add(doorL, doorR, box(1.9, .1, .2, '#3d444e', 0, 2.25, backZ + .1));
  // The doorway stands proud too: a portal frame, a dark window and a rubber edge on each leaf (they ride with it).
  group.add(box(.1, 2.35, .12, '#d9dee4', -.95, 0, backZ + .14), box(.1, 2.35, .12, '#d9dee4', .95, 0, backZ + .14));
  for (const [d, sd] of [[doorL, 1], [doorR, -1]] as const) d.add(box(.5, .72, .02, '#2b3038', -sd * .02, .02, .035), box(.03, 2.25, .07, '#23262b', sd * .43, -1.125, 0));
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.08, 12, 8), new THREE.MeshStandardMaterial({ color: '#f6b73c', emissive: '#000' }));
  lamp.position.set(.85, 2.45, backZ + .15); lamp.visible = false; group.add(lamp);
  // The bar over the doors: the eye's twin of every warning. Amber, three pulses: brace (the chime, the arrival).
  // Coral, four a second: the doors are closing.
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.9, .08, .05), new THREE.MeshStandardMaterial({ color: '#3d444e', emissive: '#000' }));
  bar.position.set(0, 2.4, backZ + .16); group.add(bar);
  const barSet = (c: string | null) => { const m = bar.material as THREE.MeshStandardMaterial; m.emissive.set(c ?? '#000'); m.color.set(c ?? '#3d444e'); };
  // Over the doors: the next-stop sign.
  let signText = { top: 'Next stop', name: LINE[0].name, color: LINE[0].color };
  const sign = card(1.9, .5, (g, Wd, Ht) => {
    rrect(g, 0, 0, Wd, Ht, 10, '#1d2026'); label(g, signText.top, Wd / 2, Ht * .27, Ht * .22, '#9aa3ad', 'center', 600);
    label(g, signText.name, Wd / 2, Ht * .68, Ht * .4, signText.color === '#35b58a' ? '#7fe0b4' : '#ffd27a', 'center', 700);
  }, { rim: .02 });
  sign.position.set(0, 2.76, backZ + .12); group.add(sign);
  // The strip map over the doors (pass 7; it replaces the cut express slider): where the train is on the line, at a
  // glance, with no input and no choice. A cream pill runs between the dots; the next stop is lit in amber.
  // It scales to any number of stops: dots spread evenly, only the origin and the next stop are named, and stops an
  // express runs past are hollow.
  let map = { from: -1, to: 0, k: 0, skip: [] as number[] }, mapKey = '';
  const short = (i: number) => LINE[i].name.replace('.com', '');
  const strip = card(1.9, .31, (g, Wd, Ht) => {
    rrect(g, 0, 0, Wd, Ht, 8, '#1d2026');
    const N = LINE.length, y = Ht * .36, xAt = (i: number) => (i < 0 ? .04 : .1 + .84 * i / Math.max(1, N - 1)) * Wd;
    g.fillStyle = '#35b58a'; g.fillRect(Wd * .04, y - Ht * .05, Wd * .9, Ht * .1);
    for (let i = 0; i < N; i++) {
      const next = i === map.to, skip = map.skip.includes(i), r = Ht * (next ? .14 : .1);
      g.beginPath(); g.arc(xAt(i), y, r, 0, 7);
      if (skip) { g.fillStyle = '#1d2026'; g.fill(); g.strokeStyle = '#fffaf0'; g.lineWidth = Ht * .04; g.stroke(); } else { g.fillStyle = next ? '#ffd27a' : '#fffaf0'; g.fill(); }
      if (next || i === map.from) label(g, short(i), xAt(i), Ht * .76, Ht * .3, next ? '#ffd27a' : '#9aa3ad', 'center', 600);
    }
    const px = xAt(map.from) + (xAt(map.to) - xAt(map.from)) * map.k;
    g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(px - Ht * .3, y - Ht * .15, Ht * .6, Ht * .3, Ht * .15); g.fill();
  }, { rim: .015 });
  strip.position.set(0, 2.44, backZ + .13); group.add(strip);
  const setMap = (from: number, to: number, k: number) => { const key = `${from}/${to}/${Math.round(k * 16)}/${pass.join()}`; if (key !== mapKey) { mapKey = key; map = { from, to, k: Math.round(k * 16) / 16, skip: [...pass] }; strip.redraw(); } };
  // The express (pass 9): a stop picked on the ticket. The train runs past the stops between, each one crossing the
  // windows as a lit wall with its name, and the sign says so ("Passing", the sound-off twin of the whoosh).
  let pass: number[] = [], passIdx = 0, passT = -1, cruiseT = RIDE.cruise, departIn = -1;
  let rideFrom = -1;
  const setSign = (top: string, i: number) => { const s = LINE[i]; if (signText.top !== top || signText.name !== s.name) { signText = { top, name: s.name, color: s.color }; sign.redraw(); } };
  // The ad panel over the left seats: on the first ride it says hello, a line at a time.
  let ad = 0;
  // After the first ride it advertises the stop just left.
  let adLine = '';
  const adCard = card(2.6, .5, (g, Wd, Ht) => { rrect(g, 0, 0, Wd, Ht, 10, '#f6b73c'); label(g, adLine || HELLO[ad], Wd / 2, Ht / 2, Ht * .42, '#23262b', 'center', 700, Wd * .9); }, { rim: .03 });
  // The ad cove leans out 12° over the seats, on a ledge: the cards catch the light and cast on the wall.
  adCard.position.set(-4.4, 2.76, backZ + .16); adCard.rotation.x = .21; group.add(adCard);
  group.add(box(W - .4, .04, .22, '#d9dee4', 0, 2.72, backZ + .14));
  // Two poster frames, empty at first: each project he visits puts its poster up.
  let visited: string[] = [];
  const POSTER: Record<string, { line: string }> = { blibli: { line: 'All in one bag' }, moperty: { line: 'Homes near you' } };
  // Each poster's mark is a cut shape, not a font's glyph: a bag, a house.
  const mark = (g: CanvasRenderingContext2D, id: string, cx: number, cy: number, r: number) => {
    g.fillStyle = '#fffaf0'; g.strokeStyle = '#fffaf0'; g.lineWidth = r * .16; g.beginPath();
    if (id === 'blibli') { g.roundRect(cx - r * .62, cy - r * .35, r * 1.24, r * 1.1, r * .14); g.fill(); g.beginPath(); g.arc(cx, cy - r * .35, r * .36, Math.PI, 0); g.stroke(); }
    else { g.moveTo(cx - r * .7, cy - r * .05); g.lineTo(cx, cy - r * .75); g.lineTo(cx + r * .7, cy - r * .05); g.lineTo(cx + r * .52, cy - r * .05); g.lineTo(cx + r * .52, cy + r * .75); g.lineTo(cx - r * .52, cy + r * .75); g.lineTo(cx - r * .52, cy - r * .05); g.closePath(); g.fill(); }
  };
  const posters = [3.2, 5.6].map((x, j) => { const c = card(1.7, .55, (g, Wd, Ht) => {
    const id = visited[j], st = LINE.find(l => l.id === id);
    if (!st) { rrect(g, 0, 0, Wd, Ht, 8, '#d4d9df'); g.setLineDash([6, 5]); g.strokeStyle = '#b3bac2'; g.lineWidth = 3; g.strokeRect(8, 8, Wd - 16, Ht - 16); return; }
    rrect(g, 0, 0, Wd, Ht, 8, st.color); mark(g, id, Ht * .45, Ht / 2, Ht * .3); label(g, st.name, Ht * .9, Ht * .38, Ht * .3, '#fffaf0', 'left', 700); label(g, POSTER[id].line, Ht * .9, Ht * .7, Ht * .2, '#fffaf0cc', 'left', 500);
  }, { rim: .02 }); c.position.set(x, 2.78, backZ + .16); c.rotation.x = .21; group.add(c); return c; });
  // The clock over the far seats: the day goes on, ride by ride. (Underground has no daylight; the clock is the day.)
  const TIMES = ['8:52', '12:10', '18:47', '21:05', '22:30'];
  let clockText = TIMES[0];
  const clock = card(.62, .62, (g, Wd, Ht) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(Wd / 2, Ht / 2, Wd / 2, 0, 7); g.fill(); g.strokeStyle = '#3d444e'; g.lineWidth = 6; g.stroke(); label(g, clockText, Wd / 2, Ht / 2, Ht * .26, '#23262b', 'center', 700); }, { rim: .02 });
  clock.position.set(-6.75, 2.74, backZ + .12); clock.scale.multiplyScalar(.85); group.add(clock);
  // Souvenirs from each stop ride on the free end of a seat, and slide with the train like everything loose.
  const souvenirs = [
    // The bag he paid for at Blibli: the courier beat him to the train. Big enough to see from the door, with its handles,
    // the shop's print and the receipt standing out of it.
    { id: 'blibli', x0: 1.85, x1: 2.95, m: (() => {
      const b = new THREE.Group(); b.add(box(.5, .6, .2, '#0092da', 0, .11, 0), box(.04, .2, .04, '#06639a', -.12, .5, 0), box(.04, .2, .04, '#06639a', .12, .5, 0), box(.14, .34, .01, '#fffaf0', .1, .48, -.04));
      const print = card(.4, .14, (c, W, H) => label(c, 'blibli', W / 2, H / 2, H * .8, '#fffaf0', 'center', 700), { rim: 0 }); print.position.set(0, .2, .105); b.add(print);
      return b as unknown as THREE.Mesh; })() },
    // No. 7's key, with its house-shaped tag: it was on his belt when he left Moperty.
    { id: 'moperty', x0: 5.5, x1: 5.95, m: (() => { const kg = new THREE.Group(); const key = keyModel(.7); key.rotation.z = .25; key.position.set(0, .05, -.18); kg.add(key); return kg as unknown as THREE.Mesh; })() }
  ].map(sv => { sv.m.position.set((sv.x0 + sv.x1) / 2, .48, backZ + .4); sv.m.visible = false; group.add(sv.m); return { ...sv, x: (sv.x0 + sv.x1) / 2, v: 0, hop: -1 }; });
  // Outside: the tunnel's lamps rush past; at a stop, the station wall stands in the windows with its name.
  const outside = new THREE.Group(); outside.position.z = -2.9; group.add(outside);
  const tunnel = box(60, 3.6, .1, '#101318', 0, -.1, -.6); tunnel.castShadow = false; outside.add(tunnel);
  const lamps: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.7, .12, .05), new THREE.MeshBasicMaterial({ color: '#ffe3a0' })); l.position.set(-30 + i * 5, 1.7, -.5); outside.add(l); lamps.push(l); }
  const station = new THREE.Group(); outside.add(station);
  // The station lights itself (it is outside the car's shadow), and columns cross the windows as it slides in; at rest
  // each hides behind a pillar so the windows are clean.
  const selfLit = (m: THREE.Mesh, c: string, k: number) => { m.receiveShadow = false; m.castShadow = false; const mt = m.material as THREE.MeshStandardMaterial; mt.emissive.set(c); mt.emissiveIntensity = k; };
  const stWall = box(40, 3.6, .1, '#dfe2e6', 0, -.1, -.4); selfLit(stWall, '#dfe2e6', .35); station.add(stWall);
  const stBand = box(40, .4, .12, '#0092da', 0, .9, -.38); selfLit(stBand, '#0092da', .3); station.add(stBand);
  for (const px of [-16.8, -13.7, -10.7, -7.6, -4.58, -1.51, 1.51, 4.58, 7.6, 10.7, 13.7, 16.8]) { const c = box(.26, 2.9, .3, '#f4efe4', px, -.1, .15); selfLit(c, '#f4efe4', .3); station.add(c); }
  // Over the roofline, the place itself: two cut sheets hinged at their feet that stand up as the train stops.
  let crestId: StationId = 'blibli', crestHidden = true;
  const crestBack = card(7.6, 2.3, (g, Wd, Ht) => CREST[crestId].back(g, Wd, Ht, Wd / 7.6), { res: 110, rim: .05 });
  const crestFront = card(10.2, 1.9, (g, Wd, Ht) => CREST[crestId].front(g, Wd, Ht, Wd / 10.2), { res: 110, rim: .05 });
  crestBack.position.set(0, 2.97, -1.5); crestFront.position.set(0, 2.97, -1); station.add(crestBack, crestFront);
  const crests = [{ c: crestFront, settle: new Settle(), lead: 0, shown: false }, { c: crestBack, settle: new Settle(), lead: .167, shown: false }];
  const POSE = [-90, -62, -34, -10, 8, -3, 0].map(d => d * Math.PI / 180);
  // A stop the express runs past: one 14 m lit wall with its colour band and a cream name plate, reused for each.
  const passWall = new THREE.Group(); passWall.visible = false; outside.add(passWall);
  const pwWall = box(14, 3.6, .1, '#dfe2e6', 0, -.1, -.4); selfLit(pwWall, '#dfe2e6', .35);
  const pwBand = box(14, .4, .12, '#0092da', 0, .9, -.38); selfLit(pwBand, '#0092da', .3);
  let passName = '';
  const plate = card(3.2, .6, (g, Wd, Ht) => { rrect(g, 0, 0, Wd, Ht, 10, '#fffaf0'); label(g, passName, Wd / 2, Ht / 2, Ht * .5, '#23262b', 'center', 700, Wd * .9); }, { rim: .02 });
  plate.position.set(0, 1.3, -.3); plate.castShadow = false; plate.receiveShadow = false;
  { const pm = plate.material as THREE.MeshStandardMaterial; pm.emissiveMap = pm.map; pm.emissive.set('#fff'); pm.emissiveIntensity = .45; }
  passWall.add(pwWall, pwBand, plate);
  const showPass = (i: number) => {
    const st = LINE[i]; passName = st.name; plate.redraw();
    for (const m of [pwBand.material, ] as THREE.MeshStandardMaterial[]) { m.color.set(st.color); m.emissive.set(st.color); }
  };
  // Nothing outside shows past the car's end walls.
  const clip = [new THREE.Plane(new THREE.Vector3(1, 0, 0), W / 2), new THREE.Plane(new THREE.Vector3(-1, 0, 0), W / 2)];
  const clipAll = () => outside.traverse(o => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) m.clippingPlanes = clip; });
  clipAll();
  const setStation = (i: number) => {
    const st = LINE[i]; (stBand.material as THREE.MeshStandardMaterial).color.set(st.color); (stBand.material as THREE.MeshStandardMaterial).emissive.set(st.color);
    crestId = st.id; crestBack.redraw(); crestFront.redraw();
    for (const c of [crestBack, crestFront]) { const mt = c.material as THREE.MeshStandardMaterial; mt.emissiveMap = CREST[crestId].night ? mt.map : null; mt.emissive.set(CREST[crestId].night ? '#fff' : '#000'); mt.emissiveIntensity = .5; mt.needsUpdate = true; }
  };
  // Straps over the aisle, clear of the doors.
  const straps: { x: number; th: number; w: number; mesh: THREE.Group; ring: THREE.Mesh }[] = [];
  for (let x = -6.6; x <= 6.61; x += 1.1) {
    if (Math.abs(x) < .9) continue;
    const m = new THREE.Group(); m.position.set(x, R.railY, .1);
    const band = box(.05, R.strapL - .12, .03, '#e9edf1', 0, -(R.strapL - .12), 0); const ring = new THREE.Mesh(new THREE.TorusGeometry(.09, .022, 6, 14), new THREE.MeshStandardMaterial({ color: '#f4efe4' }));
    ring.position.y = -R.strapL + .04; ring.castShadow = true; m.add(band, ring); group.add(m); straps.push({ x, th: 0, w: 0, mesh: m, ring });
  }
  group.add(box(13.8, .05, .05, '#b7bec7', 0, R.railY, .1));
  // Passengers: seated ones jolt; two standees grab their straps just before the pull, so a watcher learns from them.
  const SEATED: Look[] = [
    { shirt: '#7b4b8f', temper: 'cheerful', hairdo: 1 }, { shirt: '#3f7a5b', skin: '#c68e63', temper: 'sleepy', build: 'big' },
    { shirt: '#2a8c8c', skin: '#f3d2b3', temper: 'grumpy', hairdo: 3 }, { shirt: '#35577f', skin: '#8d5b3c', temper: 'cool', hairdo: 2 },
    { shirt: '#8f6b3f', skin: '#e9bf98', temper: 'keen', build: 'short' }
  ];
  const folk = [-6.6, -5.2, -2.3, 3.6, 6.4].map((x, i) => {
    const c = person({ ...SEATED[i], seated: true });
    c.position.set(x, .25, backZ + .55); group.add(c); return { c, x, jolt: new Spring(0, 120, 7), delay: Math.abs(x) * .03 };
  });
  // The standees teach the strap: a keen short one who hops up and dangles from his ring, a cool big one who reaches.
  const standees = ([[-3.85, { shirt: '#5a6aa8', build: 'short', temper: 'keen', hairdo: 2 }], [4.95, { shirt: '#4a5a6a', build: 'big', temper: 'cool' }]] as [number, Look][]).map(([x, look]) => {
    const c = person(look); c.position.set(x, 0, -.3); group.add(c);
    // How far he must rise for his raised hand to meet the ring.
    const b = look.build === 'short' ? { sh: .54, arm: .5 } : { sh: .81, arm: .5 };
    const lift = Math.max(0, R.railY - R.strapL - b.sh - b.arm);
    return { c, x, hold: 0, cheer: 0, lift };
  });
  const rush = [-6.1, -4.6, -2.6, 2.4, 3.9, 6.2].map((x, i) => {
    const c = person({ ...CROWD[(i + 3) % CROWD.length] }); c.position.set(x, 0, .02); c.visible = false; group.add(c);
    return { c, x, jolt: new Spring(0, 120, 7), push: 0, cool: 0 };
  });
  const everyone = () => [...folk.map(f => f.c), ...standees.map(s => s.c), ...rush.filter(r => r.c.visible).map(r => r.c)];
  // The sim.
  const sim = { phase: 'stand' as Phase, t: 0, v: 0, a: 0, at: 0, dist: 0, stopAt: 0, express: false, passed: [] as string[] };
  const rumble = bed(420, .7, 'train:rumble');
  let hold: typeof straps[number] | null = null, held = false, lastJoint = 0, doorOpen = 1, clapped = false, rideNo = 0;
  const holdWindow = () => sim.phase === 'closing' || sim.phase === 'chime' || sim.phase === 'accel' || sim.phase === 'warn' || sim.phase === 'brake' || (sim.phase === 'cruise' && sim.t > cruiseT - .6);
  const door: Mech = {
    id: 'doors', x: 0, reach: 2.6, at: new THREE.Vector3(0, 2.0, -1), up: true,
    label: () => `Get off: ${LINE[sim.at].name}`, hurry: () => hurry, on: () => sim.phase === 'stand' && doorOpen > .9, use: g => void getOff(g)
  };
  const go = (p: Phase) => { sim.phase = p; sim.t = 0; };
  // Turn this ride into an express to the picked stop, if one is picked and it is not the next stop anyway. While the
  // train is already moving, the stops between are added to the run (a re-route before the arrival chime).
  const applyDest = (g: Game) => {
    const d = g.save.dest;
    if (d == null || d === sim.at) { g.save.dest = null; if (!sim.express) { pass = []; cruiseT = R.cruise; } return; }
    for (let i = sim.at; i !== d; i = (i + 1) % LINE.length) pass.push(i);
    sim.at = d; sim.express = true;
    if (sim.phase === 'cruise' || sim.phase === 'warn') setStation(d);
    cruiseT = Math.max(cruiseT, R.cruise, 1.9 + .9 * Math.min(pass.length, 4));
    if (sim.phase === 'cruise') cruiseT = Math.max(cruiseT, sim.t + (pass.length - passIdx) * 1.0 + .8);
    setSign('Express to', d);
  };
  const resetRide = () => { sim.passed = []; pass = []; passIdx = 0; passT = -1; cruiseT = R.cruise; sim.express = false; departIn = -1; passWall.visible = false; };
  // A stop picked on the ticket while he is aboard: re-route now if the train has not yet chimed for its stop; at a
  // stop, the doors tick for half a second and close; braking, it leaves 1.2 s after the doors open.
  const onDest = (g: Game) => {
    if (g.save.dest == null) return;
    const ph = sim.phase;
    if (ph === 'closing' || ph === 'chime' || ph === 'accel' || ph === 'cruise') applyDest(g);
    else if (ph === 'stand') departIn = .5;
    else departIn = 1.2 + 9;  // warn or brake: counted from the stop (see 'stand')
  };
  let destListener: ((e: string) => void) | null = null;
  const depart = (g: Game) => {
    rideFrom = sim.at; sim.at = (sim.at + 1) % LINE.length; g.save.next = sim.at; resetRide(); setSign('Next stop', sim.at);
    go('closing'); doorOpen = 1; hurry = false; tickN = -1; applyDest(g);
  };
  const self = {
    id: 'car', group, lane: { x0: -W / 2 + .1, x1: W / 2 - .1, z: .1 }, solids: [], mechs: [door], sim,
    enter(g: Game, from: string | null) {
      g.hero.place(0, .1, 1); g.hero.grip = R.grip;
      g.stage.scene.background = new THREE.Color('#0b0d10');
      rideNo = ++g.save.rides; ad = 0;
      const last = [...g.save.visited].reverse().find(v => v !== 'home'), ls = LINE.find(l => l.id === last);
      adLine = rideNo > 1 && ls && POSTER[ls.id] ? `${ls.name} · ${POSTER[ls.id].line}` : ''; adCard.redraw();
      visited = g.save.visited.filter(v => v !== 'home'); posters.forEach(p => p.redraw());
      clockText = TIMES[Math.min(TIMES.length - 1, rideNo - 1)]; clock.redraw();
      // Blibli's bag rides only if he paid (the courier brought it); the first time, it hops on the seat as the doors shut.
      souvenirs.forEach(sv => { const was = sv.m.visible; sv.m.visible = g.save.parcels.includes(sv.id as never); if (sv.m.visible && !was) sv.hop = 0; });
      // Boarding (from the platform or a station): the doors shut behind him and the train pulls away at once.
      sim.at = from === 'platform' ? 0 : g.save.next; setSign('Next stop', sim.at);
      rideFrom = from === 'platform' ? -1 : (sim.at + LINE.length - 1) % LINE.length; if (rideFrom === LINE.length - 1) rideFrom = -1;
      // Outside stands the stop he is leaving (none, from the morning platform); the next one is dressed on the way.
      crestHidden = from === 'platform'; setStation(from === 'platform' ? sim.at : (sim.at + LINE.length - 1) % LINE.length);
      sim.v = 0; sim.a = 0; doorOpen = 1; go('closing'); if (from === 'platform') sim.t = -.9; else if (g.save.holds === 0) sim.t = -.6; held = false; hold = null; flight = null; tried = false; bounce = -1; clapped = false; crumpled = false;
      station.position.x = 0; lamps.forEach(l => (l.visible = false));
      resetRide(); applyDest(g);
      destListener = e => { if (e === 'dest') onDest(g); }; g.listeners.add(destListener);
      // Arriving by link (#moperty): no platform, no dock; he is already riding, two seconds from the stop, and the
      // last stop the express runs past is crossing the windows.
      if (from === 'link') {
        rideFrom = -1; crestHidden = false; setStation(sim.at); doorOpen = 0;
        go('cruise'); sim.t = Math.max(0, cruiseT - 2); sim.v = R.a * R.accel; sim.dist = 30; passIdx = Math.max(0, pass.length - 1);
      }
    },
    camera(g: Game) { const room = Math.max(1.5, W / 2 + .5 - g.stage.halfWidth(22.5)); g.stage.want = { x: clamp(g.hero.body.x * (room > 1.5 ? 1 : reducedMotion ? 0 : .3), -room, room), y: 1.75, z: 0, dist: 22.5, pitch: .13, yaw: 0 }; },
    onA(g: Game) {
      // In the hold window, A reaches for the nearest strap. Hanging on as the train stops, A lets go (one try a stop).
      if (hold) { letGo(g); return true; }
      if (flight) return true;
      if (!holdWindow() || g.near) return false;
      let best = null, bd = R.reach;
      for (const s of straps) { const d = Math.abs(s.x - g.hero.body.x); if (d < bd) { bd = d; best = s; } }
      if (!best) return false;
      hold = best; held = true; sfx.grip();
      const s = best; g.hero.hang = () => ({ x: s.mesh.position.x + Math.sin(s.th) * R.strapL, y: R.railY - Math.cos(s.th) * R.strapL - 1.42 });
      s.w += -g.hero.body.vx * .5;
      return true;
    },
    onTap(g: Game) { return self.onA(g); },
    exit(g: Game) { rumble.set(0); if (destListener) g.listeners.delete(destListener); destListener = null; },
    update(dt: number, g: Game) {
      const t0 = sim.t; sim.t += dt;
      const ph = sim.phase;
      // Phases.
      if (ph === 'closing') {
        if (t0 <= 0 && sim.t > 0) { sfx.doors(); [0, .23, .46].forEach(at => setTimeout(() => sfx.tick(true), at * 1000)); }
        if (sim.t > 0) doorOpen = Math.max(0, doorOpen - dt / R.closing);
        if (sim.t > R.closing) { go('chime'); sfx.chime(); buzz(15); g.emit('ride', rideNo); } }
      else if (ph === 'chime') { if (sim.t > R.chime) { go('accel'); g.stage.nudge(-.22, 0); sfx.lurch(); } }
      else if (ph === 'accel') { sim.a = R.a; if (sim.t > R.accel) { go('cruise'); sim.a = 0; endHold(g); crestHidden = false; setStation(sim.at); } }
      else if (ph === 'cruise') { sim.a = Math.sin(sim.t * 2.3) * .25; if (sim.t > cruiseT) { go('warn'); setSign('Arriving', sim.at); sfx.jingle(LINE[sim.at].jingle); g.emit('arriving', sim.at); } }
      else if (ph === 'warn') { sim.a = 0; if (sim.t > R.chime) { go('brake'); sfx.squeal(); g.stage.nudge(.12, 0); sim.stopAt = sim.dist + sim.v * sim.v / (2 * R.a * 1.1); } }
      else if (ph === 'brake') {
        sim.a = -R.a * 1.1;
        if (sim.v + sim.a * dt <= 0) { sim.v = 0; sim.a = 0; go('stand'); g.stage.shake(.4); crests.forEach(c => c.settle.kick(1)); g.stage.nudge(.26, 0); buzz(30); sfx.doors(); noise({ d: .3, f: 300, q: .7, v: .4 }); folk.forEach(f => f.jolt.kick(-4)); setSign('This stop', sim.at); if (sim.express) { g.save.dest = null; sim.express = false; pass = []; } if (departIn > 9) departIn -= 9; g.emit('stand', sim.at); }
      } else if (ph === 'stand') {
        // Still hanging a moment after the stop: he drops where he is, as safely as ever.
        if (hold && sim.t > R.grace) endHold(g);
        // The doors think better of it: they start to shut on a stop he has not seen, and open again, once.
        if (bounce >= 0) { bounce += dt; doorOpen = Math.max(.15, 1 - bounce * 2); if (bounce > .55) { bounce = -1; sfx.doors(); } }
        else doorOpen = Math.min(1, doorOpen + dt * 2.2);
        // The doors wait at the first stop ever, and at the terminus; anywhere else they close after the dwell.
        if (departIn >= 0 && departIn <= 9) { departIn -= dt; if (departIn < .5) { hurry = true; const k = Math.floor((.5 - departIn) * 8); if (k !== tickN) { tickN = k; sfx.tick(true); } } if (departIn <= 0) depart(g); }
        const waits = (!g.save.firstStop || LINE[sim.at].id === 'home') && departIn < 0;
        if (!waits && !leaving && departIn < 0) {
          const left = R.dwell + R.warn - sim.t;
          // The last 2 s: the doors' ticks, four a second (the chime means only 'brace').
          hurry = left < R.warn;
          if (hurry) { const k = Math.floor((R.warn - left) * 4); if (k !== tickN) { tickN = k; sfx.tick(true); } }
          const st = LINE[sim.at].id;
          if (left <= 0 && !g.save.visited.includes(st) && !reopened.has(st)) { reopened.add(st); hurry = false; tickN = -1; sim.t = 0; bounce = 0; sfx.doors(); g.say('They held the doors. For me?'); g.emit('held-doors', sim.at); }
          else if (left <= 0) { hurry = false; tickN = -1; if (!missedOnce) { missedOnce = true; setTimeout(() => g.say('…that was my stop.'), 600); } rideFrom = sim.at; sim.at = (sim.at + 1) % LINE.length; g.save.next = sim.at; resetRide(); setSign('Next stop', sim.at); go('closing'); doorOpen = 1; applyDest(g); g.emit('missed'); }
        }
      }
      if (sim.phase === 'cruise' || sim.phase === 'chime') tried = false;
      if (flight) { flight.t += dt; if (flight.t >= flight.T) land(g); }
      // The pop-up: the back sheet stands first, the front reaches upright on the stop; on the pull-away they fold.
      const tau = sim.v / (R.a * 1.1), phz = sim.phase;
      for (const cr of crests) {
        let k = 0;
        if (crestHidden) k = 0;
        // Reduced motion: no unfolding, but it is there 0.3 s before the stop, so it still announces the place.
        else if (phz === 'brake') k = reducedMotion ? (tau < .3 ? 1 : 0) : 1 - (tau - cr.lead) / .5;
        else if (phz === 'stand' || phz === 'closing' || phz === 'chime') k = 1;
        else if (phz === 'accel') k = reducedMotion ? 0 : 1 - (sim.t - cr.lead) / .42;
        k = clamp(k, 0, 1);
        const idx = Math.floor(k * 6);
        cr.c.visible = idx > 0; cr.c.rotation.x = POSE[idx] + cr.settle.step(dt) * .07;
        if (idx > 0 && !cr.shown && phz === 'brake') { cr.shown = true; sfx.paper(); }
        if (idx === 0) cr.shown = false;
      }
      // Speed and distance; the tunnel lamps rush past, and the station slides in to stand at the windows.
      sim.v = Math.max(0, sim.v + sim.a * dt);
      sim.dist += sim.v * dt;
      const vis = sim.v * 4.5;
      lamps.forEach((l, i) => { l.visible = sim.phase !== 'stand' && sim.phase !== 'closing'; l.position.x = ((-30 + i * 5 - sim.dist * (reducedMotion ? 1.2 : sim.express ? 8 : 4.5)) % 60 + 90) % 60 - 30; });
      // Express: each stop it runs past crosses the windows in 1.0 s (under reduced motion its plate stands 0.3 s).
      if (sim.express && sim.phase === 'cruise') {
        if (passT < 0 && passIdx < pass.length && sim.t >= 1 + .9 * passIdx) { passT = 0; showPass(pass[passIdx]); sim.passed.push(LINE[pass[passIdx]].id); setSign('Passing', pass[passIdx]); sfx.whoosh(.5, 600, 2600); buzz(6); }
        if (passT >= 0) {
          passT += dt; const dur = reducedMotion ? .3 : 1;
          passWall.visible = true; passWall.position.x = reducedMotion ? 0 : 22 - 44 * (passT / dur);
          if (passT > .6 && signText.top === 'Passing') setSign('Express to', sim.at);
          if (passT >= dur) { passT = -1; passIdx++; passWall.visible = false; if (signText.top === 'Passing') setSign('Express to', sim.at); }
        }
      } else if (passWall.visible) passWall.visible = false;
      if (sim.phase === 'brake' || sim.phase === 'stand') station.position.x = (sim.stopAt - sim.dist) * 4.5 * (sim.phase === 'stand' ? 0 : 1);
      else if (sim.phase === 'closing' || sim.phase === 'chime') station.position.x = 0;
      else station.position.x = -sim.dist * 4.5 - 1;
      station.visible = Math.abs(station.position.x) < 60;
      tunnel.visible = !station.visible || Math.abs(station.position.x) > 1;
      void vis;
      // Rumble as loud as it is fast; two knocks at each rail joint.
      rumble.set(Math.min(.5, .035 + sim.v * .07), .7 + sim.v * .12);
      if (sim.dist - lastJoint > R.joint && sim.v > 1) { lastJoint = sim.dist; noise({ d: .05, f: 160, q: 1, v: .35 }); noise({ d: .05, f: 150, q: 1, v: .3, at: .11 }); noise({ d: .02, f: 1400, q: 3, v: .16 }); noise({ d: .02, f: 1400, q: 3, v: .13, at: .11 }); folk.forEach(f => f.jolt.kick(.6)); }
      // The bar: amber pulses with the brace notes, coral at four a second while the doors close.
      const ptn = (ph === 'chime' || ph === 'warn') && sim.t < .6 && sim.t % .2 < .13 ? '#f6b73c' : hurry && Math.floor(sim.t * 8) % 2 ? '#e8552d' : null;
      barSet(reducedMotion && hurry ? '#e8552d' : ptn);
      const dOpen = pinch ?? doorOpen; doorL.position.x = -.45 - dOpen * .82; doorR.position.x = .45 + dOpen * .82;
      // The push: -a acts on everything loose. He slides unless he is holding on.
      g.hero.push = -sim.a * R.throw; g.hero.grip = R.grip;
      for (const s of straps) {
        const alpha = -(9.8 / R.strapL) * Math.sin(s.th) - (sim.a / R.strapL) * Math.cos(s.th) - 1.4 * s.w;
        s.w += alpha * dt; s.th += s.w * dt;
        // Reduced motion: no swing, a held lean against the force (it still says which way the train pulls).
        if (reducedMotion) { s.th += (Math.atan(-sim.a / 9.8) - s.th) * Math.min(1, dt * 6); s.w = 0; }
        s.mesh.rotation.z = s.th;
      }
      // Hanging: the strap creaks each time its swing turns.
      if (hold) { const sg = Math.sign(hold.w); if (sg && sg !== creakSign) { creakSign = sg; if (Math.abs(hold.th) > .06) sfx.creak(); } }
      // Souvenirs slide along their seat and knock at its ends.
      for (const sv of souvenirs) {
        if (!sv.m.visible) continue;
        sv.v += -sim.a * .9 * dt; sv.v *= Math.exp(-dt * (Math.abs(sim.a) > .5 ? .6 : 3)); sv.x += sv.v * dt;
        if (sv.x < sv.x0 || sv.x > sv.x1) { sv.x = Math.max(sv.x0, Math.min(sv.x1, sv.x)); if (Math.abs(sv.v) > .4) { noise({ d: .04, f: 700 + souvenirs.indexOf(sv) * 200, q: 2, v: Math.min(.3, Math.abs(sv.v) * .2) }); } sv.v *= -.35; }
        sv.m.position.x = sv.x; sv.m.rotation.z = reducedMotion ? 0 : -sv.v * .15;
        if (sv.hop >= 0) { sv.hop += dt; const k = (sv.hop - .3) / .35; sv.m.position.y = .48 + (k > 0 && k < 1 && !reducedMotion ? Math.sin(k * Math.PI) * .25 : 0); if (k >= 1) { sv.hop = -1; sfx.land(.3); } }
      }
      // His head knocks a strap when he jumps under it.
      if (!hold && g.time > quietStraps && g.hero.body.vy > 2 && g.hero.body.y > .5) for (const s of straps) if (Math.abs(s.x - g.hero.body.x) < .4 && Math.abs(s.w) < 2) { s.w += 4 * (Math.random() < .5 ? 1 : -1); sfx.bonk(.2); }
      // Passengers jolt with the train; standees grab straps half a second before the pull.
      // The strip map: the pill runs from the stop he left to the next one through the ride.
      { const ph2 = sim.phase; const k = ph2 === 'accel' ? .15 * sim.t / R.accel : ph2 === 'cruise' ? .15 + .6 * Math.min(1, sim.t / cruiseT) : ph2 === 'warn' ? .75 + .1 * Math.min(1, sim.t / R.chime) : ph2 === 'brake' ? .85 + .15 * Math.min(1, sim.t / 1.4) : 0;
        if (ph2 === 'stand') setMap(sim.at, sim.at, 0); else setMap(rideFrom, sim.at, k); }
      // Rush hour, the last ride home: six more standees ripple with the pull and cushion a throw; at the terminus they
      // part toward the lit door.
      const rushOn = LINE[sim.at].id === 'home';
      for (const r of rush) {
        if (r.c.visible !== rushOn) r.c.visible = rushOn;
        if (!rushOn) continue;
        r.jolt.kick(-sim.a * dt * 2); r.c.rotation.z = reducedMotion ? clamp(-sim.a * .03, -.1, .1) : r.jolt.step(0, dt) * .14;
        r.cool = Math.max(0, r.cool - dt);
        const hb = g.hero.body, dx = hb.x - r.x - r.push;
        if (!g.hero.hang && r.cool <= 0 && Math.abs(dx) < .45 && Math.abs(hb.vx) > 1 && Math.sign(hb.vx) !== Math.sign(dx)) {
          r.cool = .35; hb.vx *= .3; r.push += Math.sign(hb.vx) * .25; r.jolt.kick(Math.sign(hb.vx) * 4); sfx.bonk(.15); r.c.moment('oops', .9, hb.x);
        }
        const part = sim.phase === 'stand' ? Math.sign(r.x) * .7 : 0;
        r.push += (part - r.push) * Math.min(1, dt * (sim.phase === 'stand' ? 3 : 1.5));
        r.c.position.x = r.x + r.push;
      }
      for (const f of folk) { f.jolt.kick(-sim.a * dt * 2.5); f.c.rotation.z = reducedMotion ? clamp(-sim.a * .03, -.1, .1) : f.jolt.step(0, dt) * .12; }
      const win = holdWindow();
      if (win && !wasWin) { for (const s of straps) s.w += (Math.random() - .5) * 1.2; }
      wasWin = win;
      for (const s of straps) (s.ring.material as THREE.MeshStandardMaterial).color.set((s === hold ? canLetGo() : win) ? '#e8552d' : '#f4efe4');
      // Until he has held on once, from the second ride, the nearest strap says so.
      if (win && !hold && rideNo >= 2 && (g.save.holds === 0 || (!heldBrake && (sim.phase === 'warn' || sim.phase === 'brake'))) && !g.near) {
        const st = straps.reduce((a, b) => (Math.abs(b.x - g.hero.body.x) < Math.abs(a.x - g.hero.body.x) ? b : a));
        g.pins.show('holdhint', `<div class="prompt">${input.source === 'touch' ? '<b class="tap"></b>Tap: hold on' : '<b>A</b>Hold on'}</div>`, new THREE.Vector3(st.x, R.railY - R.strapL + .2, .1), 'pin');
      } else g.pins.hide('holdhint');
      // Until he has landed one, the strap he hangs from says when to let go.
      if (hold && canLetGo(.1) && g.save.landings === 0) g.pins.show('letgo', `<div class="prompt">${input.source === 'touch' ? '<b class="tap"></b>Tap: let go' : '<b>A</b>Let go'}</div>`, new THREE.Vector3(hold.x, R.railY - R.strapL + .2, .1), 'pin');
      else g.pins.hide('letgo');
      for (const s of standees) {
        const want = holdWindow() ? 1 : 0;
        s.hold += (want - s.hold) * Math.min(1, dt * 10);
        const st = straps.reduce((a, b) => (Math.abs(b.x - s.x) < Math.abs(a.x - s.x) ? b : a));
        s.c.position.x = s.x + Math.sin(st.th) * R.strapL * s.hold; s.c.position.y = s.hold * s.lift + s.cheer; s.cheer = Math.max(0, s.cheer - dt * 1.2);
        const up = s.hold > .5; if (up !== s.c.userData.up) { s.c.userData.up = up; s.c.armUp(up); s.c.setFace(up ? 'set' : (s.c.temper === 'keen' ? 'set' : 'flat')); }
      }
      // Thrown into the end wall: he crumples flat and pops back.
      if (!hold && !flight && g.time > crumpleUntil && Math.abs(g.hero.body.vx) > 2.4 && (g.hero.body.x < self.lane.x0 + .35 || g.hero.body.x > self.lane.x1 - .35)) { const side = Math.sign(g.hero.body.x); crumpleUntil = g.time + 1.5; g.hero.crumple(side); g.hero.body.x = side * (W / 2 - .56); g.hero.body.vx = 0; sfx.crumple(); g.freeze = .083; g.stage.shake(.55); g.fx.burst(g.hero.body.x, 1, .1, ['#fffaf0', '#d9dde2'], 12, .5); setTimeout(() => sfx.pop(), 600);
        const near = folk.reduce((a, b) => (Math.abs(b.x - g.hero.body.x) < Math.abs(a.x - g.hero.body.x) ? b : a)); g.pins.show('oops', '<span>!</span>', new THREE.Vector3(near.x, 1.75, backZ + .55), 'tag', 600); folk.forEach(f => f.jolt.kick(Math.sign(g.hero.body.x - f.x) * 3)); everyone().forEach(c => c.moment('oops', 1.6, g.hero.body.x)); g.emit('crumple');
        if (!crumpled && g.save.holds === 0) { crumpled = true; g.say('Note to self: grab a strap.'); } }
      // The first ride's ad panel says hello by itself.
      if (rideNo === 1 && !adLine) { const n = Math.min(HELLO.length - 1, Math.floor((sim.phase === 'closing' || sim.phase === 'chime' ? 0 : (sim.phase === 'accel' ? .5 : sim.phase === 'cruise' ? 1 + sim.t / 2 : 3)))); if (n !== ad) { ad = n; adCard.redraw(); sfx.paper(); } }
      if (sim.phase !== 'stand') leaving = false;
    }
  };
  let heldBrake = false, leaving = false, wasWin = false, crumpled = false, hurry = false, tickN = -1, missedOnce = false, crumpleUntil = 0, tried = false, bounce = -1, quietStraps = 0, creakSign = 0, pinch: number | null = null;
  const reopened = new Set<string>();
  let flight: { t: number; T: number; x: number; y: number } | null = null;
  // The moment to let go: as the train comes to rest, a little either side. `early` widens it (the hint's head start).
  function canLetGo(early = 0) {
    if (tried) return false;
    return sim.phase === 'brake' ? sim.v / (R.a * 1.1) <= R.letGo + early : sim.phase === 'stand' && sim.t <= R.grace;
  }
  // On time, the last of the swing carries him down the car to the doors, which open for him. Too soon, he keeps his grip:
  // nothing is lost, but that stop's try is spent, so hammering A never lands it.
  function letGo(g: Game) {
    if (!hold || tried || (sim.phase !== 'brake' && sim.phase !== 'stand')) return;
    if (!canLetGo()) { tried = true; hold.w += 2 * Math.sign(hold.w || 1); sfx.creak(); g.pins.show('oops', '<span>Too soon</span>', new THREE.Vector3(hold.x, R.railY + .1, .1), 'tag', 700); g.emit('early'); return; }
    const b = g.hero.body, f = { t: 0, T: reducedMotion ? .2 : .35 + Math.abs(b.x) * .035, x: b.x, y: b.y };
    hold = null; held = false; flight = f; quietStraps = g.time + 1; heldBrake = true;
    g.hero.turn(f.x > 0 ? -1 : 1); sfx.jump(); sfx.whoosh(.35, 500, 1800); buzz(8);
    g.hero.hang = () => { const k = Math.min(1, f.t / f.T); return { x: f.x * (1 - k), y: f.y * (1 - k * k) + (reducedMotion ? 0 : Math.sin(k * Math.PI) * .3) }; };
  }
  function land(g: Game) {
    flight = null; const b = g.hero.body; g.hero.hang = null; Object.assign(b, { x: 0, y: 0, vx: 0, vy: 0, ground: true });
    g.hero.squash.x = .72; sfx.land(.7); g.stage.nudge(0, -.12); g.fx.puff(0, 0, .1, 7, .7);
    if (sim.phase === 'stand') doorOpen = 1;
    g.save.holds++; const first = g.save.landings++ === 0;
    g.punch('line', 'hold', false, 120);
    if (g.punch('line', 'land', true, 420)) g.caption('And that is my stop.', new THREE.Vector3(-2.6, 2.45, .1));  // beside the doors' own prompt
    clapped = true; standees.forEach(s => (s.cheer = .4)); everyone().forEach(c => c.moment('cheer', first ? 2 : 1.5)); setTimeout(() => sfx.clap(), 200); if (!first) setTimeout(() => sfx.clap(), 560);
    g.emit('land');
  }
  function endHold(g: Game) {
    if (hold && held) {
      g.save.holds++; if (sim.phase === 'stand') heldBrake = true;
      g.hero.hang = null; g.hero.kick(0, 4.5); hold = null; sfx.jump(); buzz(8); quietStraps = g.time + .6;
      if (g.punch('line', 'hold', false, 120)) { g.say('Held on. Like a local.'); }
      if (!clapped) { clapped = true; standees.forEach(s => (s.cheer = .4)); everyone().forEach(c => c.moment('cheer', 1.5)); setTimeout(() => sfx.clap(), 500); }
    }
    held = false;
  }
  async function getOff(g: Game) {
    leaving = true; g.busy = true;
    await slipThrough(g, { x: 0, z1: -1.7, last: hurry, pinch: v => (pinch = v), seam: { x: 0, y: 1, z: -1.6 } });
    pinch = null;
    g.save.firstStop = true;
    g.emit('getoff', sim.at);
  }
  return self as Place & { sim: typeof sim };
}
