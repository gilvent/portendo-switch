import * as THREE from 'three';
import { box, card, fold, label, mat, rrect } from '../game/paper.ts';
import { stepped } from '../game/mech.ts';
import { sfx } from '../game/sfx.ts';
import { buzz, noise, tone } from '../core/audio.ts';
import { reducedMotion } from '../core/stage.ts';
import { person, type Folk, type Look } from '../game/people.ts';
import { station, type Kit } from './station.ts';
import type { Game } from '../game/game.ts';
import type { Pad, Trial } from '../game/trial.ts';

// Moperty (pass 10): the street where homes go fast. His hometown street as a pop-up page: the houses stand up as he
// comes near and every one has a board out front. Its rule: no board stays up for long. Whatever he looks at is taken
// under his nose (a SOLD strip slaps the board), until the last house, whose key leaves with him, if he can turn it.
// Each toy is a trial of another kind (sorting, quick eyes, a steady hand, patience) and can be lost.
// The place is the theme (homes for sale and for rent around his hometown), never the product's features.
const INDIGO = '#3f51b5', CRIMSON = '#b3263a', MINT = '#35b58a', CREAM = '#fffaf0', INK = '#23262b', BRASS = '#d9a441';
const V = (x: number, y: number, z = -1) => new THREE.Vector3(x, y, z);
export const MOPERTY = { width: 52, agent: 1.6, plate: 2.6, post: 5.6, no3: 15, lot: 28, no7: 38, lamp: 45, small: [8, 10.6, 20.4, 23.2, 32.4, 34.8, 42, 48] };
type Kind = 'sale' | 'rent';
const PRICE: Record<Kind, string> = { sale: 'Rp 850jt', rent: 'Rp 3jt/bln' };

// A board out front: FOR SALE (crimson) or FOR RENT (mint), a price in rupiah; once taken, a cream strip slaps across
// it: SOLD or RENTED (with his silhouette when the house is his).
function board(kind: Kind, w = 1.15, h = .72) {
  const st = { kind, strip: '' as '' | 'SOLD' | 'RENTED', his: false };
  const c = card(w, h, (g, W, H) => {
    rrect(g, 0, 0, W, H, 6, CREAM); g.fillStyle = st.kind === 'sale' ? CRIMSON : MINT; g.fillRect(0, 0, W, H * .3);
    label(g, st.kind === 'sale' ? 'FOR SALE' : 'FOR RENT', W / 2, H * .16, H * .2, CREAM, 'center', 700);
    label(g, PRICE[st.kind], W / 2, H * .62, H * .26, INK, 'center', 700);
    if (st.strip) {
      // Taken: a yellow strip with ink letters; his own strip is indigo, with his spiky head on it.
      g.save(); g.translate(W / 2, H * .55); g.rotate(-.3); g.fillStyle = st.his ? INDIGO : '#f2c230'; g.fillRect(-W * .62, -H * .21, W * 1.24, H * .42);
      label(g, st.strip, st.his ? -W * .1 : 0, 0, H * .34, st.his ? CREAM : INK, 'center', 700);
      if (st.his) { const hx = W * .32, r = H * .1; g.fillStyle = '#f4c9a3'; g.beginPath(); g.arc(hx, H * .02, r, 0, 7); g.fill(); g.fillStyle = '#16181c'; g.beginPath(); g.moveTo(hx - r * 1.1, -H * .01); for (const [px, py] of [[-.8, -1.6], [-.35, -1.1], [0, -1.9], [.35, -1.1], [.8, -1.7], [1.1, -.1]]) g.lineTo(hx + px * r, H * .02 + py * r); g.closePath(); g.fill(); }
      g.restore();
    }
  }, { rim: .02 });
  const set = (o: Partial<typeof st>) => { Object.assign(st, o); c.redraw(); };
  return { c, st, set };
}
// The strip lands: a fwip and a mid knock (never a low thud: that is the punch's), the board shakes.
const slap = (g: Game, b: ReturnType<typeof board>, strip: 'SOLD' | 'RENTED', his = false) => {
  b.set({ strip, his }); sfx.fwip(); noise({ d: .05, f: 1100, q: 1.4, v: .3 }); g.stage.shake(.15); buzz(10);
  b.c.rotation.z = .12; setTimeout(() => (b.c.rotation.z = -.05), 83); setTimeout(() => (b.c.rotation.z = 0), 166);
};
// Keys: three or four pings high up. They mean "home".
const jingle = (n = 3) => { for (let j = 0; j < n; j++) tone({ f: 2800 + Math.random() * 1700, d: .07, type: 'sine', v: .07, at: j * .05 }); };
const knock = () => { [0, .12].forEach(at => { noise({ d: .05, f: 420, q: 1.2, v: .35, at }); noise({ d: .03, f: 1800, q: 2, v: .15, at }); }); };

// A small house on the back row: a folded body, a pyramid roof, a window that can light, a board on a post.
type Small = { g: THREE.Group; b: ReturnType<typeof board>; win: THREE.MeshStandardMaterial; hop: number; x: number };
function smallHouse(k: Kit, x: number, kind: Kind, color: string, roof: string, j: number, bx = .8): Small {
  const g = new THREE.Group(); g.position.set(x, 0, -2.5); g.rotation.y = (j % 2 ? 1 : -1) * .26; k.group.add(g);
  g.add(fold(1.5, 1.3, 1.1, color, 0, 0, 0));
  const r = new THREE.Mesh(new THREE.CylinderGeometry(.01, 1.05, .75, 4, 1), mat(roof, { flatShading: true })); r.rotation.y = Math.PI / 4; r.scale.set(1.05, 1, .78); r.position.y = 1.67; r.castShadow = true; g.add(r);
  const win = new THREE.MeshStandardMaterial({ color: '#fdf3d0', emissive: '#000' });
  const w = new THREE.Mesh(new THREE.BoxGeometry(.34, .34, .03), win); w.position.set(-.35, .85, .56); g.add(w, box(.32, .6, .03, '#7a5a3a', .3, 0, .56));
  const b = board(kind); b.c.position.set(bx, .62, 1.05); g.add(b.c, box(.04, .66, .04, '#8a6b4a', bx, 0, 1.05));
  return { g, b, win, hop: 0, x };
}

export function moperty(i: number) {
  const M = MOPERTY;
  const tag = new THREE.Group(); tag.position.set(M.lamp, 2.1, -.9);
  let cat: ReturnType<typeof streetLamp>;
  const place = station(i, M.width, { floor: '#c9c2b2', wall: '#bfe3f2', sky: '#bfe3f2', trim: '#8a8577', glow: .25 }, k => {
    // The street plate: the place's name, as a shop's fascia is Blibli's.
    const plate = card(1.6, .42, (g, W, H) => { rrect(g, 0, 0, W, H, 6, '#2f7d55'); label(g, 'Jl. Moperty', W / 2, H / 2, H * .5, CREAM, 'center', 700); }, { rim: .02 });
    plate.position.set(M.plate, 2.6, -1.6); k.group.add(plate, box(.06, 2.6, .06, '#5c6168', M.plate - .75, 0, -1.65));
    const kinds: Kind[] = ['sale', 'rent', 'sale', 'rent', 'sale', 'rent'];
    const smalls = M.small.map((x, j) => smallHouse(k, x, kinds[j % 6], ['#f4e1c1', '#d8e8d0', '#f2d0c4', '#d4dcef', '#efe3b0', '#e3d3ea'][j % 6], ['#a0522d', '#3f7a5b', '#8f3b2b', '#35577f', '#8f6b3f', '#5a4a6a'][j % 6], j, .8));
    const mode = { m: 0 as 0 | 1 | 2 };  // 0 all, 1 rent, 2 sale
    const agent = makeAgent(k);
    backdrop(k);
    dressing(k);
    listingPost(k, smalls, mode, agent);
    const lot = emptyLot(k, agent);
    houseNo3(k, agent);
    houseNo7(k, agent, mode);
    cat = streetLamp(k, tag, smalls, lot);
    // The street stands as he arrives. Its hops when the pack is sorted; birds now and then, a far tok-tok.
    let chirp = 3, tok = 6;
    k.parts.push({ update: dt => {
      for (const s of smalls) {
        s.hop = Math.max(0, s.hop - dt * 3); s.g.position.y = Math.sin(Math.min(1, s.hop) * Math.PI) * .25;
      }
      chirp -= dt; if (chirp < 0 && !lot.night()) { chirp = 4 + Math.random() * 5; [0, .08, .16].forEach(at => tone({ f: 3200 + Math.random() * 900, to: 3800, d: .05, type: 'sine', v: .03, at })); }
      tok -= dt; if (tok < 0) { tok = 9; [0, .18].forEach(at => noise({ d: .04, f: at ? 700 : 900, q: 3, v: .08, at })); }
    } });
  });
  return Object.assign(place, { cat: () => cat.mood() });  // what it is doing: read by the tests
}

// The town behind the street: two ridges of hills, far roofs and palms, paper clouds and a kite over them. All pale and still, and
// behind the dusk sheet, so the evening covers them. They fill the sky on a phone held upright.
function backdrop(k: Kit) {
  const W = MOPERTY.width + 16, mid = MOPERTY.width / 2;
  const ridge = (h: number, c: string, a: number, f: number, z: number) => { const m = card(W, h, (g, Wd, Ht) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, Ht); for (let j = 0; j <= 90; j++) { const t = j / 90; g.lineTo(t * Wd, Ht * (.38 - a * Math.sin(t * f) - a * .5 * Math.sin(t * f * 2.3 + 1))); } g.lineTo(Wd, Ht); g.fill(); }, { rim: 0, res: 30 }); m.position.set(mid, -.35, z); m.castShadow = false; k.group.add(m); };
  ridge(4, '#a9d3dd', .2, 17, -3.04); ridge(2.9, '#9cc9bd', .16, 26, -3.034);
  const town = card(W, 2, (g, _w, Ht) => {
    const m = Ht / 2;
    for (let j = 0; j < 45; j++) {
      const x = (j * 1.53 + (j * 7 % 5) * .12) * m, w = (.9 + (j * 3 % 4) * .12) * m, h = (.8 + (j * 5 % 4) * .14) * m;
      if (j % 4 === 2) { g.strokeStyle = '#86b5a4'; g.lineWidth = .07 * m; g.beginPath(); g.moveTo(x, Ht); g.lineTo(x + .08 * m, Ht - 1.5 * m); g.stroke(); g.fillStyle = '#86b5a4'; for (let q = 0; q < 6; q++) { g.save(); g.translate(x + .08 * m, Ht - 1.5 * m); g.rotate(-Math.PI * q / 5); g.beginPath(); g.ellipse(.22 * m, .03 * m, .25 * m, .06 * m, .25, 0, 7); g.fill(); g.restore(); } continue; }
      g.fillStyle = '#b4d6cb'; g.fillRect(x, Ht - h, w, h); g.fillStyle = ['#c3bfa9', '#8fb9ab', '#9fbcc4'][j % 3]; g.beginPath(); g.moveTo(x - .1 * m, Ht - h); g.lineTo(x + w / 2, Ht - h - .42 * m); g.lineTo(x + w + .1 * m, Ht - h); g.fill();
    }
  }, { rim: 0, res: 50 }); town.position.set(mid, -.35, -3.028); town.castShadow = false; k.group.add(town);
  const cloud = (x: number, y: number, s: number) => { const c = card(2.6 * s, 1 * s, (g, Wd, Ht) => { g.fillStyle = '#f4fafc'; g.beginPath(); g.roundRect(0, Ht * .55, Wd, Ht * .45, Ht * .22); g.fill(); for (const [cx, r] of [[.3, .3], [.52, .42], [.74, .26]]) { g.beginPath(); g.arc(Wd * cx, Ht * .58, Ht * r, 0, 7); g.fill(); } }, { rim: .03, res: 60 }); c.castShadow = false; c.position.set(x, y, -3.022); k.group.add(c); };
  [[1.5, 6.9, 1.1], [6.6, 4.9, .8], [11.5, 7.4, 1], [16.4, 5.3, .9], [21, 7, 1.2], [26, 5, .8], [30.5, 7.2, 1], [35.4, 5.2, .9], [40.5, 7, 1.1], [45.6, 4.9, .8], [51, 7.3, 1]].forEach(([x, y, s]) => cloud(x, y, s));
  const kite = new THREE.Group(); kite.position.set(13.2, 4.5, -3.015); k.group.add(kite);
  const sail = card(.6, .8, (g, Wd, Ht) => { g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(Wd / 2, 0); g.lineTo(Wd, Ht * .4); g.lineTo(Wd / 2, Ht); g.lineTo(0, Ht * .4); g.fill(); g.fillStyle = INDIGO; g.beginPath(); g.moveTo(Wd / 2, 0); g.lineTo(Wd, Ht * .4); g.lineTo(Wd / 2, Ht * .4); g.fill(); }, { rim: .02 }); sail.castShadow = false;
  const line = box(.015, 5, .003, '#eef6f8', -.9, -4.75, 0); line.rotation.z = -.36; line.castShadow = false; kite.add(sail, line);
}
// Unmarked: what makes it his hometown rather than a listings page. Low rendered walls with gate posts and potted
// plants between the houses, washing on a line, a scooter parked by the post.
function dressing(k: Kit) {
  const wall = (x0: number, x1: number, z = -1.95) => {
    k.group.add(fold(x1 - x0, .45, .22, '#d9cfbd', (x0 + x1) / 2, 0, z), box(x1 - x0 + .04, .05, .26, '#c4b9a5', (x0 + x1) / 2, .45, z));
    for (const gx of [x0, x1]) {
      k.group.add(fold(.24, .72, .24, '#c4b9a5', gx, 0, z));
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(.11, .08, .16, 6), mat('#b06a3a', { flatShading: true })); pot.position.set(gx, .8, z); pot.castShadow = true;
      const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(.16, 0), mat('#4f8a4f', { flatShading: true })); leaf.position.set(gx, 1.0, z); leaf.castShadow = true; k.group.add(pot, leaf);
    }
  };
  wall(12.4, 13.6); wall(17.9, 18.8); wall(24.6, 25.3); wall(36.3, 36.9, -2.05); wall(43.4, 44.2); wall(46.2, 46.9);
  // Washing on a line between the houses behind No. 3.
  const lx0 = 11.4, lx1 = 13.9, ly = 2.35, lz = -2.3;
  k.group.add(box(.04, ly, .04, '#8a6b4a', lx0, 0, lz), box(.04, ly, .04, '#8a6b4a', lx1, 0, lz), box(lx1 - lx0, .01, .01, '#d9cdb6', (lx0 + lx1) / 2, ly - .02, lz));
  [['#5a6aa8', .5, .42], ['#f2c230', .34, .3], ['#fffaf0', .44, .52], ['#3f7a5b', .3, .36]].forEach(([c, w, h], j) => {
    const cl = card(w as number, h as number, (g, W, H) => { g.fillStyle = c as string; g.fillRect(0, 0, W, H); g.fillStyle = '#0002'; g.fillRect(0, 0, W, H * .12); }, { rim: .008 });
    cl.position.set(lx0 + .45 + j * .6, ly - .03 - (h as number), lz); k.group.add(cl);
  });
  // A scooter parked by the wall.
  const sc = new THREE.Group(); sc.position.set(12.9, 0, -1.15); sc.rotation.y = -.4; k.group.add(sc);
  sc.add(fold(.9, .2, .28, '#7d8a96', 0, .2, 0), fold(.38, .32, .26, '#3f7a5b', -.22, .4, 0), box(.05, .55, .05, '#5c6168', .4, .3, 0), box(.32, .04, .04, '#5c6168', .4, .85, 0));
  for (const wx of [-.36, .36]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .08, 8), mat(INK, { flatShading: true })); w.rotation.x = Math.PI / 2; w.position.set(wx, .17, 0); sc.add(w); }
}

// The agent: short, keen, an indigo shirt, keys on her belt. She bows at the start of the street. Each time he
// finishes with a place she goes on to the next one and waits there, however long he takes.
function makeAgent(k: Kit) {
  const a = person({ shirt: INDIGO, build: 'short', temper: 'keen', hairdo: 1 }) as Folk; a.position.set(MOPERTY.agent, 0, -1.05); k.group.add(a);
  const keys = new THREE.Group(); keys.position.set(.18, .42, .03); a.add(keys);
  for (let j = 0; j < 3; j++) { const kk = box(.03, .1, .01, BRASS, (j - 1) * .035, -.06, 0); kk.rotation.z = (j - 1) * .3; keys.add(kk); }
  const posts = [MOPERTY.agent, 17.6, 30.3, 40.6];
  let at = 0, run = -1, from = 0;
  const go = (n: number) => { if (n <= at || n >= posts.length) return; at = n; from = a.position.x; run = 0; jingle(4); };
  k.parts.push({ enter: () => { a.position.x = posts[0]; at = 0; run = -1; setTimeout(() => { a.rotation.x = .25; setTimeout(() => (a.rotation.x = 0), 300); }, 600); }, update: (dt, g) => {
    // If he walks on past her, she catches up to the next place ahead of him.
    if (run < 0 && g.hero.body.x > a.position.x + 5) go(posts.findIndex(p => p > g.hero.body.x + 2));
    if (run >= 0) {
      run += dt / 2.2; const t = Math.min(1, run);
      a.position.x = reducedMotion ? posts[at] : from + (posts[at] - from) * t; a.position.y = reducedMotion ? 0 : Math.abs(Math.sin(t * Math.PI * 4)) * .12;
      a.scale.x = posts[at] >= from ? 1 : -1;
      keys.rotation.z = Math.sin(run * 30) * .5;
      if (t >= 1) { run = -1; a.position.y = 0; a.scale.x = 1; keys.rotation.z = 0; }
    }
  } });
  // When a strip slaps a board she hops toward it, then points on to the next house for 0.8 s.
  const react = () => { a.position.y = .2; a.scale.x = -1; setTimeout(() => { a.position.y = 0; a.scale.x = 1; a.armUp(true); jingle(3); }, 200); setTimeout(() => a.armUp(false), 1000); };
  return { a, keys, react, next: () => go(at + 1), hold(on: boolean) { a.armUp(on); }, cheer() { a.moment('cheer', 1.5); jingle(4); }, hop() { a.position.y = .25; setTimeout(() => (a.position.y = 0), 160); } };
}
type Agent = ReturnType<typeof makeAgent>;

// 1. The listing post: a pack of six house cards hangs on it, and a box stands on either side: FOR RENT on the left, FOR
// SALE on the right. X drops the top card in the left box, A in the right, and it stays there, its corner sticking out.
// The first three cards say which they are, in the boxes' colours, and wait for him. The last three show only a price (by
// the month or year, or for good) and slip off their pin while he thinks. In the wrong box, or on the ground, the whole
// pack comes back. All six in, and a ripple runs down the street: every board flips and every house hops.
type Listing = { kind: Kind; price: string; plain: boolean };
function listingCard(l: Listing) {
  const c = card(.86, .74, (g, W, H) => {
    rrect(g, 0, 0, W, H, 8, CREAM); g.fillStyle = '#cfe3ea'; g.fillRect(W * .06, H * .08, W * .88, H * .5);
    g.fillStyle = '#f2d6c4'; g.fillRect(W * .36, H * .33, W * .28, H * .25); g.fillStyle = '#8f3b2b'; g.beginPath(); g.moveTo(W * .3, H * .34); g.lineTo(W * .5, H * .14); g.lineTo(W * .7, H * .34); g.fill(); g.fillStyle = '#6b4f3a'; g.fillRect(W * .46, H * .42, W * .08, H * .16);
    if (!l.plain) { g.fillStyle = l.kind === 'rent' ? MINT : CRIMSON; g.fillRect(0, H * .6, W, H * .4); label(g, l.kind === 'rent' ? 'FOR RENT' : 'FOR SALE', W / 2, H * .81, H * .23, CREAM, 'center', 700); }
    else { const [n, per] = l.price.split(' / '); label(g, n, W / 2, H * (per ? .71 : .79), H * .2, INK, 'center', 700); if (per) label(g, `a ${per}`, W / 2, H * .9, H * .15, INK, 'center', 600); }
  }, { rim: .02, res: 220 });
  const g = new THREE.Group(); c.position.y = -.74; g.add(c); return g;   // hung from its top edge
}
function listingPost(k: Kit, smalls: Small[], mode: { m: 0 | 1 | 2 }, agent: Agent) {
  const x = MOPERTY.post, z = -1.25, PIN = new THREE.Vector3(x, 2.2, z + .16), BOX = { rent: x - .98, sale: x + .98 }, TOP = .86;
  const PRICES = { rent: ['Rp 3jt / month', 'Rp 25jt / year', 'Rp 2jt / month'], sale: ['Rp 850jt', 'Rp 1,2M', 'Rp 640jt'] };
  k.group.add(box(.1, 2.75, .1, '#6b5a44', x, 0, z), box(1.0, .1, .12, '#6b5a44', x, 2.24, z), box(.06, .06, .1, BRASS, x, 2.17, z + .14));
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(.01, .78, .34, 4, 1), mat(INDIGO, { flatShading: true })); roof.rotation.y = Math.PI / 4; roof.scale.z = .5; roof.position.set(x, 2.85, z); roof.castShadow = true; k.group.add(roof);
  for (const kind of ['rent', 'sale'] as const) {
    // An open box: back, sides and a front lower than the back, so what is in it shows.
    const bx = BOX[kind], c = kind === 'rent' ? MINT : CRIMSON; const dark = new THREE.Color(c).multiplyScalar(.6);
    k.group.add(box(.96, TOP, .04, dark, bx, 0, z - .16), box(.04, TOP - .05, .36, c, bx - .46, 0, z), box(.04, TOP - .05, .36, c, bx + .46, 0, z));
    const front = card(.96, TOP - .16, (g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); label(g, 'FOR', W / 2, H * .3, H * .22, CREAM, 'center', 700); label(g, kind === 'rent' ? 'RENT' : 'SALE', W / 2, H * .62, H * .38, CREAM, 'center', 700); }, { rim: .01 }); front.position.set(bx, 0, z + .2); k.group.add(front);
  }
  const t = k.tab('down', .3); t.position.set(x, 1.34, z + .3); k.group.add(t);
  let state: 'idle' | 'on' | 'won' = 'idle', lost = false, pack: { l: Listing; m: THREE.Group }[] = [], slip = -1, slipMs = 1, top: THREE.Group | null = null;
  const rest = (m: THREE.Group, depth: number) => { m.position.set(PIN.x + depth * .035, PIN.y - depth * .03, PIN.z - depth * .025); m.rotation.set(0, 0, (depth % 2 ? -1 : 1) * depth * .02); m.scale.setScalar(1); };
  const deal = () => {
    pack.forEach(c => k.group.remove(c.m));
    pack = Array.from({ length: 6 }, (_, j) => { const kind: Kind = Math.random() < .5 ? 'rent' : 'sale'; return { kind, price: PRICES[kind][Math.floor(Math.random() * 3)], plain: j > 2 }; }).map(l => ({ l, m: listingCard(l) }));
    // Never three of a kind in a row to start with: both boxes are used early, so both are understood.
    if (pack[0].l.kind === pack[1].l.kind) { k.group.remove(pack[1].m); const l = { ...pack[1].l, kind: (pack[0].l.kind === 'rent' ? 'sale' : 'rent') as Kind }; pack[1] = { l, m: listingCard(l) }; }
    pack.forEach((c, j) => { rest(c.m, j); k.group.add(c.m); });
  };
  deal();
  // Into a box: an arc over its front, and it stops with its top edge sticking out.
  const drop = (g: Game, m: THREE.Group, kind: Kind, n: number) => {
    const a = m.position.clone(), to = new THREE.Vector3(BOX[kind] + (n % 3 - 1) * .05, TOP + .16 + n * .035, z + .1 - n * .035), r = (n % 2 ? 1 : -1) * .07; sfx.fwip();
    return g.anims.play(260, kk => { m.position.lerpVectors(a, to, kk); m.position.y += Math.sin(kk * Math.PI) * .45; m.rotation.z = r * kk; m.scale.setScalar(1 - .08 * kk); });
  };
  const sort = async (g: Game) => {
    state = 'on'; t.kick(); const T = g.begin(2, x - 2), inBox = { rent: 0, sale: 0 };
    T.look = x - .3;      // both boxes in sight, on a phone too
    let ok = true, last: Kind = 'sale';
    await g.anims.wait(250);
    for (let j = 0; j < 6 && ok; j++) {
      const { l, m } = pack[j]; last = l.kind; top = m;
      pack.slice(j).forEach((c, d) => rest(c.m, d)); if (j) noise({ d: .04, f: 2200, q: 1.2, v: .15 });
      if (l.plain) { slip = 0; slipMs = [2600, 2200, 1900][j - 3]; }
      const b = await T.next(l.plain ? slipMs : Infinity, last === 'rent' ? 'X' : 'A'); slip = -1;
      const put: Kind | null = b === 'X' ? 'rent' : b === 'A' ? 'sale' : null; ok = put === last;
      if (put) { await drop(g, m, put, inBox[put]++); noise({ d: .05, f: 420, q: 1.2, v: .3 }); }
      if (ok) { tone({ f: 520 + j * 90, d: .07, type: 'triangle', v: .18 }); continue; }
      // The wrong box throws it back out; a slipped card is already on its way down. Either way it ends on the ground.
      const a = m.position.clone(), to = new THREE.Vector3(x + .2, .5, z + .55); if (put) { sfx.bonk(.5); buzz(16); }
      await g.anims.play(put ? 420 : 240, kk => { m.position.lerpVectors(a, to, kk); if (put) m.position.y += Math.sin(kk * Math.PI) * 1.1; m.rotation.z = kk * (put ? 6.28 : .3); m.rotation.x = -1.2 * kk; }); sfx.scuff();
    }
    T.end(); agent.next();
    if (!ok) {
      k.lose(g, lost ? 'Filed under wrong, again.' : 'My landlord filed that one.'); lost = true; await g.anims.wait(700);
      // Every card comes back out to the pin, and it is another pack.
      const from = pack.map(c => c.m.position.clone()); sfx.paper();
      await g.anims.play(300, kk => pack.forEach((c, j) => { c.m.position.lerpVectors(from[j], PIN, kk); c.m.rotation.set(0, 0, 0); c.m.scale.setScalar(1); }));
      deal(); state = 'idle'; return;
    }
    state = 'won'; mode.m = last === 'rent' ? 1 : 2; k.win(g, 'listing', 'Sale or rent. My salary says rent.');
    // The camera stands back so the ripple is seen down the street.
    k.view = { x: g.hero.body.x + g.stage.halfWidth(22) - 1.5, dist: 22, until: g.time + 1.6 };
    for (const s of smalls) void g.anims.wait(Math.max(0, s.x - x) / 34 * 1000).then(() => {
      s.b.c.rotation.y = Math.PI / 2; setTimeout(() => (s.b.c.rotation.y = 0), 83);
      tone({ f: 600 + s.x * 22, d: .06, type: 'sine', v: .1 }); s.hop = reducedMotion ? 0 : 1;
    });
  };
  k.mechs.push({ id: 'listing', x: x - 2, reach: 1.6, at: V(x, 3.3), label: 'Sort the cards', on: () => state === 'idle', use: g => void sort(g) });
  k.parts.push({ tabs: [{ tab: t, x, alive: () => state === 'idle' }], update: dt => {
    // Slipping: it tilts on its pin and slides, a little at first, then all at once.
    if (slip < 0) return; slip += dt * 1000; const q = Math.min(1, slip / slipMs), m = top;
    if (m) { m.position.y = PIN.y - q * q * .62; m.rotation.z = q * q * .5; }
  } });
}

// 2. No. 3 (flap): he knocks, and the new family plays hide and seek with him: four windows, two over two, like the four
// buttons. A shutter flips open on a face; the button in that place finds them. Seven faces, quicker each time. Miss one
// and the shutters slam, a SOLD strip slaps the board, and nobody answers again: one try a visit.
function houseNo3(k: Kit, agent: Agent) {
  const x = MOPERTY.no3, z = -1.9, W = 2.6, H = 2.3;
  const g0 = new THREE.Group(); g0.position.set(x, 0, z); g0.rotation.y = -.18; k.group.add(g0);
  g0.add(fold(W, H, 1.4, '#f2d6c4', 0, 0, 0));
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(.01, 1.75, 1, 4, 1), mat('#8f3b2b', { flatShading: true })); roof.rotation.y = Math.PI / 4; roof.scale.set(1.06, 1, .6); roof.position.y = H + .5; roof.castShadow = true; g0.add(roof);
  const fz = .71;
  // Door (a flap on its left hinge) and four windows, each with a shutter flap and a face behind it.
  const doorPiv = new THREE.Group(); doorPiv.position.set(-.25, 0, fz + .01); g0.add(doorPiv); doorPiv.add(box(.5, 1.05, .04, '#6b4f3a', .25, 0, 0), box(.04, .04, .05, BRASS, .42, .55, .02));
  const wins = ([['X', -.85, 1.6], ['Y', -.85, .55], ['A', .75, 1.6], ['B', .75, .55]] as [Pad, number, number][]).map(([pad, wx, wy]) => {
    g0.add(box(.5, .46, .02, '#2b3038', wx, wy, fz));
    const face = new THREE.Group(); face.position.set(wx, wy + .02, fz + .02); face.visible = false; g0.add(face);
    const sh = new THREE.Group(); sh.position.set(wx - .25, wy, fz + .03); sh.add(box(.5, .46, .03, '#5a7a9a', .25, 0, 0)); g0.add(sh);
    return { pad, sh, face, open: 0 };
  });
  const b = board('sale'); b.c.position.set(x + 1.65, .6, z + 1); k.group.add(b.c, box(.04, .64, .04, '#8a6b4a', x + 1.65, 0, z + 1));
  const family: Look[] = [{ shirt: '#4a5a6a', build: 'big', temper: 'cool' }, { shirt: '#7b4b8f', temper: 'cheerful', hairdo: 1 }, { shirt: '#6d8b3a', build: 'short', temper: 'sleepy', hairdo: 2 }, { shirt: '#35577f', temper: 'grumpy' }];
  const heads = family.map(l => { const p = person(l); p.scale.setScalar(.42); p.position.set(-.05, -.28, .01); return p; });
  const t = k.tab('left', .3); t.position.set(.05, 1.8, fz + .06); g0.add(t);
  let state: 'idle' | 'on' | 'won' | 'lost' = 'idle';
  const swing = async (g: Game, o: THREE.Object3D, to: number, ms = 170) => { const a = o.rotation.y; await g.anims.play(ms, kk => { o.rotation.y = a + (to - a) * stepped(kk, 12, ms); }); };
  k.mechs.push({ id: 'no3', x: x - 1.7, reach: 1.8, at: V(x, 2.95), label: 'Knock', on: () => state === 'idle', use: async (g: Game) => {
    state = 'on'; t.kick(); const T = g.begin(4, x - 2.2);
    knock(); await swing(g, doorPiv, -1.2, 170); await swing(g, doorPiv, 0, 120);
    let at = -1, ok = true;
    const DO = [523, 587, 659, 698, 784, 880, 988];
    for (let j = 0; j < 7 && ok; j++) {
      await g.anims.wait(220 + Math.random() * 320);
      at = (at + 1 + Math.floor(Math.random() * 3)) % 4; const w = wins[at], who = heads[j % 4];
      w.face.add(who); who.setFace('smile'); w.face.visible = true; w.open = 1; noise({ d: .04, f: 1300, q: 2, v: .25 });
      ok = await T.next(1150 - j * 90, w.pad) === w.pad;
      if (ok) { who.setFace('o'); tone({ f: DO[j], d: .1, type: 'triangle', v: .2 }); sfx.pop(); }
      await g.anims.wait(ok ? 130 : 60); w.open = 0;
    }
    T.end();
    if (ok) {
      state = 'won'; wins.forEach((w, j) => { w.face.add(heads[j]); heads[j].setFace('cheer'); w.face.visible = true; w.open = 1; });
      slap(g, b, 'SOLD'); g.hero.hop(4); k.win(g, 'no3', 'Found you all. It’s your house now.');
    } else {
      state = 'lost'; for (let j = 0; j < 4; j++) noise({ d: .05, f: 500 + j * 60, q: 1.3, v: .35, at: j * .06 });
      slap(g, b, 'SOLD'); k.lose(g, 'Sold, to people I never saw.');
    }
    agent.react(); agent.next();
  } });
  k.parts.push({ tabs: [{ tab: t, x, alive: () => state === 'idle' }], update: dt => { for (const w of wins) { w.sh.rotation.y += (-1.9 * w.open - w.sh.rotation.y) * Math.min(1, dt * 22); if (!w.open && w.sh.rotation.y > -.1) w.face.visible = false; } } });
}

// 3. The empty lot (pop-up): a house lies under the ground on two jacks. Holding X raises its left side, holding A its
// right, which is quicker; let go and that side is set. Both level with the ground and it stands: SOLD, the truck, the
// sofa. Sunk, floating or crooked, it goes back down, and he may try the next house.
function emptyLot(k: Kit, agent: Agent) {
  const x = MOPERTY.lot, z = -2, COLS = [['#d8e8d0', '#3f7a5b'], ['#d4dcef', '#35577f'], ['#efe3b0', '#8f6b3f']];
  k.group.add(box(2.6, .05, 1.8, '#a3b18a', x, 0, z));
  const hs = new THREE.Group(); hs.position.set(x, 0, z - .6); k.group.add(hs);
  const DEEP = -2.35, jack = { X: DEEP, A: DEEP };  // each side's foot, in metres over the ground
  let n = 0;
  const bodyM = mat(COLS[0][0]), roofM = mat(COLS[0][1], { flatShading: true });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.4, 1.2), bodyM); body.position.set(0, .7, -.6); body.castShadow = true; hs.add(body);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(.01, 1.15, .8, 4, 1), roofM); roof.rotation.y = Math.PI / 4; roof.scale.set(1.05, 1, .78); roof.position.set(0, 1.8, -.6); roof.castShadow = true; hs.add(roof);
  const door = box(.42, .7, .03, '#6b4f3a', 0, 0, .01); hs.add(door);
  const b = board('sale'); b.c.position.set(x + 1.2, .6, z + .95); k.group.add(b.c, box(.04, .64, .04, '#8a6b4a', x + 1.2, 0, z + .95)); b.c.visible = false;
  // The truck, the movers, the boxes and the sofa.
  const truck = new THREE.Group(); truck.position.set(MOPERTY.width + 6, 0, -.95); k.group.add(truck);
  truck.add(fold(2.2, 1.5, 1, '#e9edf1', -.3, .25, 0), fold(.9, 1.05, 1, INDIGO, 1.2, .25, 0), box(.5, .4, .02, '#2b3038', 1.3, .85, .51));
  for (const wx of [-1, .2, 1.2]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .2, 10), mat(INK, { flatShading: true })); w.rotation.x = Math.PI / 2; w.position.set(wx, .24, .45); truck.add(w); }
  const cargo = [0, 1, 2].map(() => { const c = box(.34, .28, .28, '#c9a36b'); c.visible = false; k.group.add(c); return c; });
  const sofa = new THREE.Group(); sofa.add(box(.9, .3, .4, '#7b4b8f', 0, 0, 0), box(.9, .3, .1, '#6a3d7d', 0, .3, -.15)); sofa.visible = false; k.group.add(sofa);
  const movers = [0, 1].map(j => { const p = person({ shirt: '#8a6b4a', build: j ? 'big' : 'average', temper: j ? 'cool' : 'keen' }); p.visible = false; k.group.add(p); return p; });
  const t = k.tab('down', .3); t.position.set(x - 1.2, 1.1, z + .9); k.group.add(t);
  let state: 'idle' | 'on' | 'won' = 'idle', night = false, raising: Trial | null = null; const set = { X: false, A: false };
  const horn2 = () => { tone({ f: 220, d: .12, type: 'triangle', v: .22 }); tone({ f: 175, d: .16, type: 'triangle', v: .22, at: .14 }); tone({ f: 440, d: .1, type: 'sine', v: .06 }); };
  const arc = async (g: Game, o: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3, ms: number, h = .9) => { o.visible = true; await g.anims.play(ms, kk => { o.position.lerpVectors(from, to, kk); o.position.y += Math.sin(kk * Math.PI) * h; }); o.visible = false; };
  const stands = async (g: Game) => {
    g.fx.burst(x, 1.2, z, [CREAM, COLS[n][0], '#d9cdb6'], 16, .9); g.stage.shake(.3); buzz(16); sfx.land(.8);
    b.c.visible = true; b.set({ strip: '', kind: n % 2 ? 'rent' : 'sale' }); agent.hop();
    // Taken before he can blink: the strip slaps 0.3 s after it stands; the truck is the aftermath.
    await g.anims.wait(320);
    slap(g, b, n % 2 ? 'RENTED' : 'SOLD'); agent.react(); g.pushUntil = g.time + 1;
    // The truck pulls in; three boxes, then the sofa, which bonks the frame and goes in on end.
    horn2(); truck.visible = true;
    const tx = x + 2.6;
    await g.anims.play(reducedMotion ? 10 : 240, kk => { truck.position.x = tx + (1 - kk) * 12; });
    truck.position.x = tx;
    movers.forEach((m, j) => { m.visible = true; m.position.set(tx - 1.2 - j * .6, 0, -.7); });
    const doorW = new THREE.Vector3(x, .5, z + .6);
    await Promise.all(cargo.map((c, j) => g.anims.wait(j * 60).then(() => arc(g, c, new THREE.Vector3(tx - .6, 1, -.9), doorW, reducedMotion ? 120 : 220)).then(() => noise({ d: .04, f: 600, q: 1.5, v: .2 }))));
    sofa.visible = true; sofa.rotation.set(0, 0, 0);
    await g.anims.play(120, kk => { sofa.position.set(x + .55 - kk * .5, .55, z + .75); }); sfx.bonk(.3);
    sofa.rotation.z = Math.PI / 2; await g.anims.play(150, kk => { sofa.position.set(x + .05, .55, z + .75 - kk * .3); }); sofa.visible = false;
    movers.forEach(m => (m.visible = false));
    // The truck leaves right; on its way it clips the lamp's moon tag (a quiet note).
    void g.anims.play(reducedMotion ? 10 : 560, kk => { truck.position.x = tx + kk * 22; }).then(() => { truck.visible = false; });
  };
  k.mechs.push({ id: 'lot', x: x - 1.7, reach: 1.8, at: V(x, 2.8), label: 'Raise the house', on: () => state === 'idle', use: async (g: Game) => {
    state = 'on'; t.kick(); jack.X = jack.A = DEEP; set.X = set.A = false; raising = g.begin(2, x - 2.3); raising.hold = true;
    while (!set.X || !set.A) await g.anims.wait(16);
    raising.end(); raising = null;
    if (Math.abs(jack.X) < .2 && Math.abs(jack.A) < .2) {
      state = 'won'; jack.X = jack.A = 0; k.win(g, 'lot', 'Blink and it’s sold. I blinked.'); await stands(g); agent.next(); return;
    }
    const a = { ...jack }; await g.anims.wait(250); k.lose(g, 'Handy, I am not.'); sfx.fold(); sfx.bonk(.6); g.stage.shake(.3);
    await g.anims.play(420, kk => { const e = kk * kk; jack.X = a.X + (DEEP - a.X) * e; jack.A = a.A + (DEEP - a.A) * e; }); g.fx.puff(x, 0, z, 6, .8);
    n = (n + 1) % 3; bodyM.color.set(COLS[n][0]); roofM.color.set(COLS[n][1]); state = 'idle';
  } });
  let creak = 0;
  k.parts.push({ tabs: [{ tab: t, x, alive: () => state === 'idle' }], update: dt => {
    if (raising) {
      for (const [p, v] of [['X', 1.15], ['A', 1.55]] as const) {
        if (set[p]) continue;
        const up = raising.held(p) && jack[p] < .8;
        if (up) { jack[p] = Math.min(.8, jack[p] + v * dt); creak -= dt; if (creak < 0) { creak = .09; tone({ f: 260 + (jack[p] - DEEP) * 130, d: .04, type: 'square', v: .05 }); } }
        else if (jack[p] > DEEP) { set[p] = true; sfx.clack(.4); }
      }
      raising.want = !set.X && jack.X < -.02 ? 'X' : set.X && !set.A && jack.A < -.02 ? 'A' : null;
    }
    hs.position.y = (jack.X + jack.A) / 2; hs.rotation.z = Math.atan2(jack.A - jack.X, 1.7); hs.visible = hs.position.y > DEEP + .01;
  } });
  return { night: () => night, setNight: (v: boolean) => { night = v; }, truckX: () => truck.position.x };
}

// 4. No. 7 (slot): the agent throws him the key; the lock has five pins, each wanting a turn to the left (X) or to the right
// (A). A right turn lights a pin; a wrong one drops them all and bends the key. Nothing hurries him: it is patience and
// memory. The sixth wrong turn breaks the key, and somebody else has the house: one try a visit. Won, the door opens, the
// lights come on, and the key goes home on his belt.
function houseNo7(k: Kit, agent: Agent, mode: { m: 0 | 1 | 2 }) {
  const x = MOPERTY.no7, z = -1.9;
  const g0 = new THREE.Group(); g0.position.set(x, 0, z); g0.rotation.y = .2; k.group.add(g0);
  g0.add(fold(1.6, 1.4, 1.2, '#e8e2f4', 0, 0, 0));
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(.01, 1.1, .75, 4, 1), mat(INDIGO, { flatShading: true })); roof.rotation.y = Math.PI / 4; roof.scale.set(1.05, 1, .75); roof.position.y = 1.77; roof.castShadow = true; g0.add(roof);
  g0.add(card(.4, .3, (g, W, H) => { rrect(g, 0, 0, W, H, 4, INDIGO); label(g, '7', W / 2, H / 2, H * .7, CREAM, 'center', 700); }, { rim: .01 }).translateX(.55).translateY(1.12).translateZ(.62));
  const doorPiv = new THREE.Group(); doorPiv.position.set(-.21, 0, .61); g0.add(doorPiv); doorPiv.add(box(.42, .78, .04, '#6b4f3a', .21, 0, 0));
  const lock = box(.05, .05, .03, BRASS, .15, .4, .62); g0.add(lock);
  const winM = new THREE.MeshStandardMaterial({ color: '#fdf3d0', emissive: '#000' }); const win = new THREE.Mesh(new THREE.BoxGeometry(.34, .34, .03), winM); win.position.set(-.45, .85, .61); g0.add(win);
  const porchM = new THREE.MeshStandardMaterial({ color: '#fff4c2', emissive: '#000' }); const porch = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), porchM); porch.position.set(.3, 1.05, .7); g0.add(porch);
  const b = board(mode.m === 1 ? 'rent' : 'sale', 1.2, .75); b.c.position.set(x + 1.15, .6, z + 1.1); k.group.add(b.c, box(.04, .64, .04, '#8a6b4a', x + 1.15, 0, z + 1.1));
  // The key: oversized in her hand, then on his belt (and on the train's seat after).
  const bigKey = keyModel(1.2); bigKey.visible = false; k.group.add(bigKey);
  const t = k.tab('right', .3); t.position.set(x - .95, 1.25, z + .75); k.group.add(t);
  const pins = [0, 1, 2, 3, 4].map(j => { const m = new THREE.MeshStandardMaterial({ color: '#8a7a55', emissive: '#000' }); const p = new THREE.Mesh(new THREE.SphereGeometry(.065, 10, 8), m); p.position.set(-.58 + j * .19, 1.24, .63); g0.add(p); return { m, lit(on: boolean) { m.color.set(on ? '#7df0c0' : '#8a7a55'); m.emissive.set(on ? '#1fbf80' : '#000'); } }; });
  let state: 'idle' | 'on' | 'won' | 'lost' = 'idle', belt: THREE.Group | null = null;
  k.mechs.push({ id: 'no7', x: x - 1, reach: 1.6, at: V(x, 2.6), label: 'Take the key', on: () => state === 'idle', use: async (g: Game) => {
    state = 'on'; t.kick(); const T = g.begin(2, x - 1.35);
    b.set({ kind: mode.m === 1 ? 'rent' : 'sale' });
    agent.hold(true); jingle(4);
    const from = agent.a.position.clone().add(new THREE.Vector3(.1, 1.3, .1)), to = new THREE.Vector3(x + .2, .5, z + .9);
    bigKey.visible = true;
    await g.anims.play(reducedMotion ? 120 : 380, kk => { bigKey.position.lerpVectors(from, to, kk); bigKey.position.y += Math.sin(kk * Math.PI) * .9; bigKey.rotation.z = kk * Math.PI * 2; });
    // It slides into the lock in three frames, one tick, and turns.
    for (let f = 0; f < 3; f++) { bigKey.position.x -= .06; await g.anims.wait(83); }
    noise({ d: .03, f: 2600, q: 3, v: .3 }); bigKey.rotation.z = 0; agent.hold(false);
    const way: Pad[] = pins.map(() => (Math.random() < .5 ? 'X' : 'A')); if (way.every(w => w === way[0])) way[2] = way[0] === 'X' ? 'A' : 'X';
    let at = 0, bent = 0;
    while (at < way.length && bent < 6) {
      const c = await T.next(Infinity, way[at]), d = c === 'X' ? 1 : -1, r0 = bigKey.rotation.z, right = c === way[at];
      if (right) { pins[at].lit(true); tone({ f: 660 + at * 110, d: .09, type: 'triangle', v: .22 }); noise({ d: .03, f: 2600, q: 3, v: .25 }); at++; }
      else { at = 0; bent++; pins.forEach(p => p.lit(false)); tone({ f: 170, d: .12, type: 'square', v: .14 }); noise({ d: .08, f: 500, q: 2, v: .3 }); buzz(14); }
      await g.anims.play(right ? 130 : 200, kk => { bigKey.rotation.z = r0 + Math.sin(kk * Math.PI) * d * (right ? .9 : .35); }); bigKey.rotation.z = bent * .13; bigKey.scale.y = 1 - bent * .06;
    }
    T.end(); agent.next();
    if (bent >= 6) {
      state = 'lost'; sfx.bonk(.4); noise({ d: .04, f: 3200, q: 5, v: .4 }); k.lose(g, 'Wrong house. Bent key. Long walk.'); const y0 = bigKey.position.y;
      await g.anims.play(380, kk => { bigKey.position.y = y0 + Math.sin(kk * Math.PI) * .3 - kk * (y0 - .04); bigKey.rotation.z = .65 + kk * 5; }); slap(g, b, mode.m === 1 ? 'RENTED' : 'SOLD'); return;
    }
    state = 'won'; k.win(g, 'no7', 'Got this one first. I run the listings.');
    noise({ d: .35, f: 500, to: 300, q: 6, v: .1 });
    await g.anims.play(320, kk => { doorPiv.rotation.y = -1.3 * stepped(kk, 12, 320); });
    porchM.emissive.set('#ffcf6b'); setTimeout(() => winM.emissive.set('#ffcf6b'), 80); tone({ f: 988, d: .3, type: 'sine', v: .1 });
    setTimeout(() => { slap(g, b, mode.m === 1 ? 'RENTED' : 'SOLD', true); g.pushUntil = g.time + 1.2; }, 600);
    // The key springs onto his belt, where it swings and jingles.
    bigKey.visible = false;
    if (!belt) { belt = keyModel(.5); belt.position.set(.32, .5, .06); g.hero.wear.add(belt); g.hero.swingers.push(belt); jingle(3); }
    g.save.parcels = [...new Set([...g.save.parcels, 'moperty' as const])];
    agent.cheer();
  } });
  k.parts.push({ tabs: [{ tab: t, x, alive: () => state === 'idle' }], exit: g => { if (belt) { g.hero.wear.remove(belt); g.hero.swingers = g.hero.swingers.filter(o => o !== belt); belt = null; } } });
}
// A key: a brass bow and blade with a house-shaped indigo tag numbered 7.
export function keyModel(len: number) {
  const g = new THREE.Group(), s = len / .42;
  const bow = new THREE.Mesh(new THREE.TorusGeometry(.05 * s, .018 * s, 5, 10), mat(BRASS, { flatShading: true })); bow.position.y = .2 * s; g.add(bow);
  g.add(box(.025 * s, .2 * s, .015 * s, BRASS, 0, 0, 0), box(.05 * s, .025 * s, .015 * s, BRASS, .03 * s, .02 * s, 0), box(.04 * s, .025 * s, .015 * s, BRASS, .025 * s, .07 * s, 0));
  const tg = card(.12 * s, .14 * s, (c, W, H) => { c.fillStyle = INDIGO; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W, H * .35); c.lineTo(W, H); c.lineTo(0, H); c.lineTo(0, H * .35); c.closePath(); c.fill(); label(c, '7', W / 2, H * .66, H * .45, CREAM, 'center', 700); }, { rim: .006 });
  tg.position.set(-.1 * s, .1 * s, .01); g.add(tg);
  return g;
}

// ★ The cat under the street lamp. It sits with its back to him and looks round now and then, its ears up a moment
// before. If it sees him move, it is gone over the wall; it comes back once he has gone away. Come up to it only while
// it looks elsewhere, stand still while it looks, and it lets him: it jumps for the moon tag on the lamp's cord, and
// dusk slides across behind the roofs in six steps, the windows light right to left, and a food cart rolls in.
const CAT = '#d98b3a', CATD = '#b56c24';
function makeCat() {
  const g = new THREE.Group(), head = new THREE.Group(), tail = new THREE.Group();
  const body = card(.5, .46, (c, W, H) => { c.fillStyle = CAT; c.beginPath(); c.moveTo(W * .12, H); c.bezierCurveTo(W * .05, H * .45, W * .4, H * .5, W * .55, 0); c.lineTo(W * .9, H * .05); c.bezierCurveTo(W * .98, H * .5, W * .9, H * .7, W * .92, H); c.fill(); c.strokeStyle = CATD; c.lineWidth = W * .05; for (const y of [.5, .66, .82]) { c.beginPath(); c.moveTo(W * .2, H * y); c.lineTo(W * .42, H * (y - .05)); c.stroke(); } }, { rim: .02, res: 220 });
  const face = (on: boolean) => card(.4, .36, (c, W, H) => {
    c.fillStyle = CAT; c.beginPath(); c.moveTo(W * .08, H * .55); c.lineTo(W * .12, 0); c.lineTo(W * .38, H * .24); c.lineTo(W * .62, H * .24); c.lineTo(W * .88, 0); c.lineTo(W * .92, H * .55); c.bezierCurveTo(W * .9, H * 1.05, W * .1, H * 1.05, W * .08, H * .55); c.fill();
    if (on) { for (const ex of [.32, .68]) { c.fillStyle = '#f7f2a0'; c.beginPath(); c.arc(W * ex, H * .55, W * .095, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(W * ex, H * .55, W * .035, W * .08, 0, 0, 7); c.fill(); } c.fillStyle = '#7b3f2a'; c.fillRect(W * .47, H * .72, W * .06, H * .05); }
    else { c.strokeStyle = CATD; c.lineWidth = W * .05; for (const q of [.4, .5, .6]) { c.beginPath(); c.moveTo(W * q, H * .3); c.lineTo(W * q, H * .5); c.stroke(); } }
  }, { rim: .02, res: 220 });
  const back = face(false), front = face(true); front.visible = false; head.add(back, front); head.position.set(.13, .4, .03);
  const tl = card(.42, .12, (c, W, H) => { c.strokeStyle = CATD; c.lineWidth = H * .7; c.lineCap = 'round'; c.beginPath(); c.moveTo(H * .5, H * .5); c.lineTo(W - H * .5, H * .5); c.stroke(); }, { rim: .015 }); tl.position.x = -.2; tail.add(tl); tail.position.set(-.18, 0, .05);
  g.add(body, head, tail);
  return Object.assign(g, { head, tail, look(on: boolean) { front.visible = on; back.visible = !on; } });
}
function streetLamp(k: Kit, tag: THREE.Group, smalls: Small[], lot: ReturnType<typeof emptyLot>) {
  const x = MOPERTY.lamp, D0 = MOPERTY.width / 2;  // the sheet's place when it is drawn across
  k.group.add(box(.09, 3.1, .09, '#3d444e', x, 0, -1.25), box(.6, .08, .3, '#3d444e', x + .2, 3.05, -1.25));
  const glass = new THREE.MeshStandardMaterial({ color: '#fff4c2', emissive: '#000' }); const bulb = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), glass); bulb.position.set(x + .35, 2.9, -1.25); k.group.add(bulb);
  // The cord and its moon tag, out of his reach but not out of the cat's.
  tag.add(box(.012, .85, .012, '#d9cdb6', 0, 0, 0));
  const moon = card(.22, .22, (c, W, H) => { c.fillStyle = '#f4ecd2'; c.beginPath(); c.arc(W / 2, H / 2, W * .45, 0, 7); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(W * .68, H * .4, W * .38, 0, 7); c.fill(); }, { rim: .01 });
  moon.position.set(0, -.18, .01); tag.add(moon); k.group.add(tag);
  // The dusk sheet, behind the roofs, and the food cart.
  const dusk = card(66, 14, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1c2a4a'); gr.addColorStop(1, '#6a5a8a'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#fff6d8'; for (let j = 0; j < 60; j++) c.fillRect(Math.random() * W, Math.random() * H * .75, 1, 1); }, { rim: 0, res: 12 });
  dusk.position.set(D0 - 66, -.3, -3.0); dusk.castShadow = false; dusk.receiveShadow = false; k.group.add(dusk);
  const cart = new THREE.Group(); cart.position.set(MOPERTY.width + 5, 0, -.9); cart.visible = false; k.group.add(cart);
  cart.add(fold(1.1, .7, .6, '#c9a36b', 0, .25, 0), box(1.2, .06, .7, '#8f3b2b', 0, 1.5, 0), box(.05, 1.25, .05, '#8a6b4a', -.5, .25, .25), box(.05, 1.25, .05, '#8a6b4a', .5, .25, .25));
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), new THREE.MeshStandardMaterial({ color: '#ffb469', emissive: '#ff9a3c', emissiveIntensity: .9 })); lantern.position.set(.5, 1.3, .3); cart.add(lantern);
  for (const wx of [-.35, .35]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .08, 8), mat(INK, { flatShading: true })); w.rotation.x = Math.PI / 2; w.position.set(wx, .2, .32); cart.add(w); }
  const vendor = person({ shirt: '#a07a3a', build: 'big', temper: 'cheerful' }); vendor.position.set(-.9, 0, .1); cart.add(vendor);
  let sway = 0, swayV = 0, clipped = false;
  const nightfall = async (g: Game) => {
    lot.setNight(true);
    const narrow = g.stage.halfWidth(16.5) < 6;
    k.view = { x: narrow ? x - .5 : x - 2.5, dist: narrow ? 22 : 21, until: g.time + 3.4 };
    tone({ f: 523, d: .5, type: 'sine', v: .16 }); tone({ f: 392, d: .6, type: 'sine', v: .12, at: .15 });
    const sky0 = new THREE.Color('#bfe3f2'), sky1 = new THREE.Color('#1c2a4a');
    for (let s = 1; s <= 6; s++) {
      const k6 = s / 6;
      dusk.position.x = D0 - 66 * (1 - k6);
      (g.stage.scene.background as THREE.Color).copy(sky0.clone().lerp(sky1, k6)); g.stage.hemi.intensity = 1.15 - k6 * .7; g.stage.sun.intensity = 2.3 - k6 * 1.9;
      await g.anims.wait(83);
    }
    glass.emissive.set('#ffd27a');
    // Windows, right to left, 80 ms apart.
    const lit = [...smalls].sort((a, b) => b.x - a.x);
    for (const s of lit) { s.win.emissive.set('#ffcf6b'); tone({ f: 900 + s.x * 20, d: .05, type: 'sine', v: .06 }); await g.anims.wait(80); }
    cart.visible = true; [0, .18].forEach(at => noise({ d: .04, f: at ? 700 : 900, q: 3, v: .12, at }));
    await g.anims.play(reducedMotion ? 10 : 1400, kk => { cart.position.x = MOPERTY.width + 5 - kk * 9; });
  };
  // The cat.
  const cat = makeCat(), SEAT = new THREE.Vector3(x - .1, 0, -.45); cat.position.copy(SEAT); k.group.add(cat);
  const mew = (f = 760) => { tone({ f, to: f * 1.35, d: .12, type: 'triangle', v: .14 }); tone({ f: f * 1.35, to: f * .8, d: .2, type: 'triangle', v: .12, at: .11 }); };
  // away: back turned. prick: the ears. look: it sees him. gone: over the wall. friend: won.
  let mood: 'away' | 'prick' | 'look' | 'gone' | 'friend' = 'away', left = 1.6, calm = 0, heard = false, seen = false;
  const set = (m: typeof mood, secs: number) => { mood = m; left = secs; cat.look(m === 'look' || m === 'friend'); };
  const bolt = async (g: Game) => {
    set('gone', 0); cat.look(true); mew(980); noise({ d: .12, f: 3200, to: 1500, q: 1, v: .25 }); g.fx.puff(cat.position.x, 0, cat.position.z, 5, .6);
    await g.anims.play(560, kk => { cat.position.set(SEAT.x + kk * 3.4, Math.sin(Math.min(1, kk * 1.15) * Math.PI) * 1.7, SEAT.z - kk * 2.2); cat.rotation.z = -kk * .6; });
    cat.visible = false; cat.rotation.z = 0; calm = 0; heard = seen = false;
  };
  const befriend = async (g: Game) => {
    set('friend', 0); mew(); g.hero.turn(x > g.hero.body.x ? 1 : -1); await g.anims.wait(420);
    // Up for the moon tag, a tug, and down again beside him.
    await g.anims.play(260, kk => { cat.position.set(SEAT.x + .1 * kk, 1.45 * Math.sin(kk * Math.PI / 2), SEAT.z); });
    swayV += 8; noise({ d: .03, f: 2600, q: 4, v: .3 }); void nightfall(g); k.win(g, 'cat', 'I always check a street after dark.');
    await g.anims.play(260, kk => { cat.position.y = 1.45 * (1 - kk * kk); }); cat.position.y = 0;
    for (let j = 0; j < 8; j++) noise({ d: .06, f: 220, q: 3, v: .14, at: .3 + j * .1 });
  };
  k.parts.push({ update: (dt, g) => {
    const h = g.hero.body, far = Math.abs(h.x - cat.position.x);
    const tx = lot.truckX(); if (!clipped && Math.abs(tx - x) < .8) { clipped = true; swayV += 4; tone({ f: 1046, d: .3, type: 'sine', v: .05 }); }
    if (tx > MOPERTY.width + 4) clipped = false;
    swayV += (-sway * 40 - swayV * 3) * dt; sway += swayV * dt; tag.rotation.z = reducedMotion ? 0 : sway * .3;
    cat.head.position.y = mood === 'prick' ? .47 : .4; cat.tail.rotation.z = mood === 'prick' ? .5 : 0;
    if (mood === 'gone') {
      // It comes back when he has been well away for a while, and was there all along when he next looks.
      calm = cat.visible || Math.abs(h.x - x) < 7 ? 0 : calm + dt; if (calm > 3) { cat.position.copy(SEAT); cat.visible = true; set('away', 1.6); } return;
    }
    if (mood === 'friend') return;
    // It hears him once he is near enough to see it himself, and it always takes one look at him before it lets him close.
    const hw = g.stage.halfWidth(16.5 - 3 * g.stage.tall), near = Math.min(6.5, hw + Math.min(2.2, hw * .4) - .6);
    if (far < .75 && mood !== 'look') { if (seen) void befriend(g); else void bolt(g); return; }
    if (!heard && far < near) { heard = true; if (mood === 'away') left = 0; }
    if (far > 9) { heard = seen = false; set('away', .35 + Math.random() * .4); return; }
    left -= dt;
    if (left <= 0) { if (mood === 'away') { set('prick', .72); noise({ d: .03, f: 3400, q: 3, v: .07 }); } else if (mood === 'prick') set('look', .9 + Math.random() * .7); else { seen ||= heard; set('away', .5 + Math.random() * .6); } }
    if (mood === 'look' && far < near && (Math.abs(h.vx) > .5 || !h.ground)) void bolt(g);
  } });
  return { mood: () => mood };
}
