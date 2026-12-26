import * as THREE from 'three';
import { box, card, fold, label, mat, rrect } from '../game/paper.ts';
import { Settle, stepped } from '../game/mech.ts';
import { sfx } from '../game/sfx.ts';
import { buzz, noise, tone } from '../core/audio.ts';
import { reducedMotion } from '../core/stage.ts';
import { person, type Folk } from '../game/people.ts';
import { station, type Kit } from './station.ts';
import type { Game } from '../game/game.ts';

// Moperty (pass 10): the street where homes go fast. His hometown street as a pop-up page: the houses stand up as he
// comes near and every one has a board out front. Its rule: no board stays up for long. Whatever he looks at is taken
// under his nose (a SOLD strip slaps the board), until the last house, whose key leaves with him and rides the train.
// The place is the theme (homes for sale and for rent around his hometown), never the product's features.
const INDIGO = '#3f51b5', CRIMSON = '#b3263a', MINT = '#35b58a', CREAM = '#fffaf0', INK = '#23262b', BRASS = '#d9a441';
const V = (x: number, y: number, z = -1) => new THREE.Vector3(x, y, z);
export const MOPERTY = { width: 31, agent: 1.6, plate: 2.6, post: 5.0, no3: 10.8, lot: 16.4, no7: 21.8, lamp: 25, small: [7.2, 8.3, 13.6, 18.8, 24.2, 27] };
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

// A small house on the back row: a folded body, a pyramid roof, a window that can light, a board on a post. It lies
// flat and stands up when he comes within 7 m (one note each); the listing wheel folds the ones it does not show.
type Small = { g: THREE.Group; kind: Kind; b: ReturnType<typeof board>; win: THREE.MeshStandardMaterial; up: number; want: number; hop: number; x: number };
function smallHouse(k: Kit, x: number, kind: Kind, color: string, roof: string, j: number, bx = .8): Small {
  const g = new THREE.Group(); g.position.set(x, 0, -2.5); g.rotation.y = (j % 2 ? 1 : -1) * .26; k.group.add(g);
  g.add(fold(1.5, 1.3, 1.1, color, 0, 0, 0));
  const r = new THREE.Mesh(new THREE.CylinderGeometry(.01, 1.05, .75, 4, 1), mat(roof, { flatShading: true })); r.rotation.y = Math.PI / 4; r.scale.set(1.05, 1, .78); r.position.y = 1.67; r.castShadow = true; g.add(r);
  const win = new THREE.MeshStandardMaterial({ color: '#fdf3d0', emissive: '#000' });
  const w = new THREE.Mesh(new THREE.BoxGeometry(.34, .34, .03), win); w.position.set(-.35, .85, .56); g.add(w, box(.32, .6, .03, '#7a5a3a', .3, 0, .56));
  const b = board(kind); b.c.position.set(bx, .62, 1.05); g.add(b.c, box(.04, .66, .04, '#8a6b4a', bx, 0, 1.05));
  g.rotation.x = -Math.PI / 2 * .96;
  return { g, kind, b, win, up: 0, want: 0, hop: 0, x };
}

export function moperty(i: number) {
  const M = MOPERTY;
  const tag = new THREE.Group(); tag.position.set(M.lamp, 2.1, -.9);
  (window as unknown as { __bell: number }).__bell = M.lamp;
  return station(i, M.width, { floor: '#c9c2b2', wall: '#bfe3f2', sky: '#bfe3f2', trim: '#8a8577', glow: .25 }, k => {
    // The street plate: the place's name, as a shop's fascia is Blibli's.
    const plate = card(1.6, .42, (g, W, H) => { rrect(g, 0, 0, W, H, 6, '#2f7d55'); label(g, 'Jl. Moperty', W / 2, H / 2, H * .5, CREAM, 'center', 700); }, { rim: .02 });
    plate.position.set(M.plate, 2.6, -1.6); k.group.add(plate, box(.06, 2.6, .06, '#5c6168', M.plate - .75, 0, -1.65));
    const kinds: Kind[] = ['sale', 'rent', 'sale', 'rent', 'sale', 'rent'];
    const smalls = M.small.map((x, j) => smallHouse(k, x, kinds[j], ['#f4e1c1', '#d8e8d0', '#f2d0c4', '#d4dcef', '#efe3b0', '#e3d3ea'][j], ['#a0522d', '#3f7a5b', '#8f3b2b', '#35577f', '#8f6b3f', '#5a4a6a'][j], j, j === 1 ? -.75 : .8));
    const mode = { m: 0 as 0 | 1 | 2 };  // 0 all, 1 rent, 2 sale
    const agent = makeAgent(k); agentRef = agent;
    backdrop(k);
    dressing(k);
    listingPost(k, smalls, mode);
    const lot = emptyLot(k, agent);
    houseNo3(k);
    houseNo7(k, agent, mode);
    streetLamp(k, tag, smalls, lot);
    // The street: houses stand up as he comes near (and the wheel's folds and hops), birds now and then, a far tok-tok.
    let chirp = 3, tok = 6;
    // The first frame shows a street: the two nearest houses stand up as he steps off.
    k.parts.push({ enter: () => { [400, 650].forEach((ms, j) => setTimeout(() => { smalls[j].want = 1; tone({ f: 520 + smalls[j].x * 18, d: .07, type: 'sine', v: .1 }); }, ms)); }, update: (dt, g) => {
      for (const s of smalls) {
        const shown = mode.m === 0 || (mode.m === 1 ? s.kind === 'rent' : s.kind === 'sale');
        if (s.want === 0 && shown && Math.abs(g.hero.body.x - s.x) < 7 && s.up < .01 && !s.b.st.strip) { s.want = 1; tone({ f: 520 + s.x * 18, d: .07, type: 'sine', v: .1 }); }
        s.up += (s.want - s.up) * Math.min(1, dt * 9); if (Math.abs(s.want - s.up) < .02) s.up = s.want;
        const k2 = stepped(Math.min(1, s.up), 12, 220);
        s.g.rotation.x = -Math.PI / 2 * .96 * (1 - k2);
        s.hop = Math.max(0, s.hop - dt * 3); s.g.position.y = Math.sin(Math.min(1, s.hop) * Math.PI) * .25;
      }
      chirp -= dt; if (chirp < 0 && !lot.night()) { chirp = 4 + Math.random() * 5; [0, .08, .16].forEach(at => tone({ f: 3200 + Math.random() * 900, to: 3800, d: .05, type: 'sine', v: .03, at })); }
      tok -= dt; if (tok < 0) { tok = 9; [0, .18].forEach(at => noise({ d: .04, f: at ? 700 : 900, q: 3, v: .08, at })); }
    } });
  }, { x: M.lamp, y: 2.1, obj: tag });
}

// The town behind the street: two ridges of hills, far roofs and palms, paper clouds and a kite over them. All pale, and
// behind the dusk sheet, so the evening covers them. They fill the sky on a phone held upright.
function backdrop(k: Kit) {
  const W = MOPERTY.width + 14, mid = MOPERTY.width / 2;
  const ridge = (h: number, c: string, a: number, f: number, z: number) => { const m = card(W, h, (g, Wd, Ht) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, Ht); for (let j = 0; j <= 90; j++) { const t = j / 90; g.lineTo(t * Wd, Ht * (.38 - a * Math.sin(t * f) - a * .5 * Math.sin(t * f * 2.3 + 1))); } g.lineTo(Wd, Ht); g.fill(); }, { rim: 0, res: 30 }); m.position.set(mid, -.35, z); m.castShadow = false; k.group.add(m); };
  ridge(4, '#a9d3dd', .2, 17, -3.04); ridge(2.9, '#9cc9bd', .16, 26, -3.034);
  const town = card(W, 2, (g, _w, Ht) => {
    const m = Ht / 2;
    for (let j = 0; j < 30; j++) {
      const x = (j * 1.53 + (j * 7 % 5) * .12) * m, w = (.9 + (j * 3 % 4) * .12) * m, h = (.8 + (j * 5 % 4) * .14) * m;
      if (j % 4 === 2) { g.strokeStyle = '#86b5a4'; g.lineWidth = .07 * m; g.beginPath(); g.moveTo(x, Ht); g.lineTo(x + .08 * m, Ht - 1.5 * m); g.stroke(); g.fillStyle = '#86b5a4'; for (let q = 0; q < 6; q++) { g.save(); g.translate(x + .08 * m, Ht - 1.5 * m); g.rotate(-Math.PI * q / 5); g.beginPath(); g.ellipse(.22 * m, .03 * m, .25 * m, .06 * m, .25, 0, 7); g.fill(); g.restore(); } continue; }
      g.fillStyle = '#b4d6cb'; g.fillRect(x, Ht - h, w, h); g.fillStyle = ['#c3bfa9', '#8fb9ab', '#9fbcc4'][j % 3]; g.beginPath(); g.moveTo(x - .1 * m, Ht - h); g.lineTo(x + w / 2, Ht - h - .42 * m); g.lineTo(x + w + .1 * m, Ht - h); g.fill();
    }
  }, { rim: 0, res: 50 }); town.position.set(mid, -.35, -3.028); town.castShadow = false; k.group.add(town);
  const cloud = (x: number, y: number, s: number) => { const c = card(2.6 * s, 1 * s, (g, Wd, Ht) => { g.fillStyle = '#f4fafc'; g.beginPath(); g.roundRect(0, Ht * .55, Wd, Ht * .45, Ht * .22); g.fill(); for (const [cx, r] of [[.3, .3], [.52, .42], [.74, .26]]) { g.beginPath(); g.arc(Wd * cx, Ht * .58, Ht * r, 0, 7); g.fill(); } }, { rim: .03, res: 60 }); c.castShadow = false; c.position.set(x, y, -3.022); k.group.add(c); return { c, x }; };
  const clouds = [[1.5, 6.9, 1.1], [6.6, 4.9, .8], [11.5, 7.4, 1], [16.4, 5.3, .9], [21, 7, 1.2], [26, 5, .8], [30.5, 7.2, 1]].map(([x, y, s]) => cloud(x, y, s));
  const kite = new THREE.Group(); kite.position.set(9.2, 4.5, -3.015); k.group.add(kite);
  const sail = card(.6, .8, (g, Wd, Ht) => { g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(Wd / 2, 0); g.lineTo(Wd, Ht * .4); g.lineTo(Wd / 2, Ht); g.lineTo(0, Ht * .4); g.fill(); g.fillStyle = INDIGO; g.beginPath(); g.moveTo(Wd / 2, 0); g.lineTo(Wd, Ht * .4); g.lineTo(Wd / 2, Ht * .4); g.fill(); }, { rim: .02 }); sail.castShadow = false;
  const line = box(.015, 5, .003, '#eef6f8', -.9, -4.75, 0); line.rotation.z = -.36; line.castShadow = false; kite.add(sail, line);
  k.parts.push({ update: (_dt, g) => { if (reducedMotion) return; const q = Math.floor(g.time * 12) / 12; clouds.forEach(({ c, x }, j) => (c.position.x = x + Math.sin(q * .05 + j) * .6)); kite.position.y = 4.5 + Math.sin(q * .9) * .18; kite.rotation.z = Math.sin(q * .7) * .1; } });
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
  wall(5.6, 6.6); wall(14.6, 15.3); wall(19.9, 20.4, -2.05); wall(25.8, 26.4);
  // Washing on a line between the houses behind No. 3.
  const lx0 = 12.2, lx1 = 14.9, ly = 2.35, lz = -2.3;
  k.group.add(box(.04, ly, .04, '#8a6b4a', lx0, 0, lz), box(.04, ly, .04, '#8a6b4a', lx1, 0, lz), box(lx1 - lx0, .01, .01, '#d9cdb6', (lx0 + lx1) / 2, ly - .02, lz));
  [['#5a6aa8', .5, .42], ['#f2c230', .34, .3], ['#fffaf0', .44, .52], ['#3f7a5b', .3, .36]].forEach(([c, w, h], j) => {
    const cl = card(w as number, h as number, (g, W, H) => { g.fillStyle = c as string; g.fillRect(0, 0, W, H); g.fillStyle = '#0002'; g.fillRect(0, 0, W, H * .12); }, { rim: .008 });
    cl.position.set(lx0 + .45 + j * .6, ly - .03 - (h as number), lz); k.group.add(cl);
  });
  // A scooter parked by the post.
  const sc = new THREE.Group(); sc.position.set(6.6, 0, -1.15); sc.rotation.y = -.4; k.group.add(sc);
  sc.add(fold(.9, .2, .28, '#7d8a96', 0, .2, 0), fold(.38, .32, .26, '#3f7a5b', -.22, .4, 0), box(.05, .55, .05, '#5c6168', .4, .3, 0), box(.32, .04, .04, '#5c6168', .4, .85, 0));
  for (const wx of [-.36, .36]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .08, 8), mat(INK, { flatShading: true })); w.rotation.x = Math.PI / 2; w.position.set(wx, .17, 0); sc.add(w); }
}

// The agent: short, keen, an indigo shirt, keys on her belt. She bows at the start of the street, then runs the back
// lane ahead of him to the next house, keys jingling, and waits there.
function makeAgent(k: Kit) {
  const a = person({ shirt: INDIGO, build: 'short', temper: 'keen', hairdo: 1 }) as Folk; a.position.set(MOPERTY.agent, 0, -1.05); k.group.add(a);
  const keys = new THREE.Group(); keys.position.set(.18, .42, .03); a.add(keys);
  for (let j = 0; j < 3; j++) { const kk = box(.03, .1, .01, BRASS, (j - 1) * .035, -.06, 0); kk.rotation.z = (j - 1) * .3; keys.add(kk); }
  const posts = [MOPERTY.agent, 6.4, 13.2, 18.6, 24.3];
  let at = 0, run = -1, from = 0;
  const go = (n: number) => { if (n <= at || n >= posts.length) return; at = n; from = a.position.x; run = 0; jingle(4); };
  k.parts.push({ enter: g => { a.position.x = posts[0]; at = 0; run = -1; setTimeout(() => { a.rotation.x = .25; setTimeout(() => (a.rotation.x = 0), 300); void g; }, 600); }, update: (dt, g) => {
    // She keeps one house ahead of him.
    const next = posts.findIndex(p => p > g.hero.body.x + .5);
    if (next > at && g.hero.body.x > posts[at] - .3) go(Math.min(next, posts.length - 1));
    if (run >= 0) {
      run += dt / .9; const t = Math.min(1, run);
      a.position.x = reducedMotion ? posts[at] : from + (posts[at] - from) * t; a.position.y = reducedMotion ? 0 : Math.abs(Math.sin(t * Math.PI * 4)) * .12;
      a.scale.x = posts[at] >= from ? 1 : -1;
      keys.rotation.z = Math.sin(run * 30) * .5;
      if (t >= 1) { run = -1; a.position.y = 0; a.scale.x = 1; keys.rotation.z = 0; }
    }
  } });
  // When a strip slaps a board she hops toward it, then points on to the next house for 0.8 s.
  const react = () => { a.position.y = .2; a.scale.x = -1; setTimeout(() => { a.position.y = 0; a.scale.x = 1; a.armUp(true); jingle(3); }, 200); setTimeout(() => a.armUp(false), 1000); };
  return { a, keys, react, hold(on: boolean) { a.armUp(on); }, cheer() { a.moment('cheer', 1.5); jingle(4); }, hop() { a.position.y = .25; setTimeout(() => (a.position.y = 0), 160); } };
}
type Agent = ReturnType<typeof makeAgent>;

// 1. The listing post (wheel): ALL → RENT → SALE. The post's board turns over like a card, and a ripple runs down the
// street: every board flips, the houses that are not shown fold flat, the shown ones hop. A walk-past turns it once.
function listingPost(k: Kit, smalls: Small[], mode: { m: 0 | 1 | 2 }) {
  const x = MOPERTY.post, mx = x - .85, z = -1.25, MODES = ['ALL HOMES', 'FOR RENT', 'FOR SALE'];
  k.group.add(box(.1, 2.7, .1, '#6b5a44', x, 0, z));
  const sign = card(1.25, .45, (g, W, H) => { rrect(g, 0, 0, W, H, 6, mode.m === 2 ? CRIMSON : mode.m === 1 ? MINT : INDIGO); label(g, MODES[mode.m], W / 2, H / 2, H * .42, CREAM, 'center', 700); }, { rim: .02 });
  const sp = new THREE.Group(); sp.position.set(x, 2.45, z + .07); sign.position.x = -.62; sp.add(sign); k.group.add(sp);
  const wheel = new THREE.Group(); wheel.position.set(x, 1.12, z + .08); k.group.add(wheel);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .05, 8), mat('#d7dbe0', { flatShading: true })); disc.rotation.x = Math.PI / 2; wheel.add(disc);
  [INDIGO, MINT, CRIMSON].forEach((c, n) => { const d = new THREE.Mesh(new THREE.CircleGeometry(.06, 10), mat(c)); d.position.set(Math.sin(n * 2.094) * .16, Math.cos(n * 2.094) * .16, .03); wheel.add(d); });
  const t = k.tab('turn', .3); t.position.set(.26, .06, .04); wheel.add(t);
  let used = false, busy = false, told = false;
  const turn = async (g: Game, auto = false) => {
    used = true; busy = true; t.kick(); mode.m = ((mode.m + 1) % 3) as 0 | 1 | 2;
    [0, .07, .14].forEach(at => tone({ f: 2400, d: .025, type: 'square', v: .06, at }));
    const w0 = wheel.rotation.z, ry = sp.rotation.y; let swapped = false;
    await g.anims.play(220, kk => { const q = stepped(kk, 12, 220); wheel.rotation.z = w0 - q * 2.094; sp.rotation.y = ry + Math.round(q * 2) / 2 * Math.PI; if (q >= .5 && !swapped) { swapped = true; sign.redraw(); } });
    sp.rotation.y = 0; sign.redraw(); sfx.pop();
    // The first time by hand, the camera stands back so the ripple is seen down the street.
    if (!auto && !told) k.view = { x: g.hero.body.x + g.stage.halfWidth(22) - 1.5, dist: 22, until: g.time + 2.2 };
    const show = (s: Small) => mode.m === 0 || (mode.m === 1 ? s.kind === 'rent' : s.kind === 'sale');
    for (const s of smalls) {
      void g.anims.wait(Math.max(0, s.x - x) / 10 * 1000).then(() => {
        s.b.c.rotation.y = Math.PI / 2; setTimeout(() => (s.b.c.rotation.y = 0), 83);
        tone({ f: 600 + s.x * 22, d: .06, type: 'sine', v: .1 });
        if (s.b.st.strip) return;
        if (show(s)) { s.want = 1; s.hop = reducedMotion ? 0 : 1; } else s.want = 0;
      });
    }
    if (!told) { told = true; k.tell(g, 'listing', 'Sale or rent. My salary says rent.', V(x, 2.8)); }
    busy = false;
  };
  k.mechs.push({ id: 'listing', x: mx, reach: 1.7, at: V(x, 3.05), label: () => `Show: ${['for rent', 'for sale', 'all homes'][mode.m]}`, on: () => !busy, use: g => turn(g) });
  const settle = new Settle();
  k.parts.push({ tabs: [{ tab: t, x }], update: (dt, g) => {
    if (!used && !g.busy && g.hero.body.x >= mx + 1.75) void turn(g, true);
    sp.rotation.z = settle.step(dt) * .1;
  } });
}

// 2. No. 3 (flap): he steps in to look round; four shutters flap open in turn with his head in each; at the upstairs
// window a SOLD strip slaps the board and a family hops in with their boxes; he is bundled out and their faces take
// the windows. After that, A knocks: a different neighbour each time.
let agentRef: Agent | null = null;
function houseNo3(k: Kit) {
  const x = MOPERTY.no3, z = -1.9, W = 2.6, H = 2.3;
  const g0 = new THREE.Group(); g0.position.set(x, 0, z); g0.rotation.y = -.18; k.group.add(g0);
  g0.add(fold(W, H, 1.4, '#f2d6c4', 0, 0, 0));
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(.01, 1.75, 1, 4, 1), mat('#8f3b2b', { flatShading: true })); roof.rotation.y = Math.PI / 4; roof.scale.set(1.06, 1, .6); roof.position.y = H + .5; roof.castShadow = true; g0.add(roof);
  const fz = .71;
  // Door (a flap on its left hinge) and four windows, each with a shutter flap and a face behind it.
  const doorPiv = new THREE.Group(); doorPiv.position.set(-.25, 0, fz + .01); g0.add(doorPiv); doorPiv.add(box(.5, 1.05, .04, '#6b4f3a', .25, 0, 0), box(.04, .04, .05, BRASS, .42, .55, .02));
  const wins = [[-.85, .55], [.75, .55], [-.85, 1.6], [.75, 1.6]].map(([wx, wy]) => {
    g0.add(box(.5, .46, .02, '#2b3038', wx, wy, fz));
    const face = new THREE.Group(); face.position.set(wx, wy + .02, fz + .02); face.visible = false; g0.add(face);
    const sh = new THREE.Group(); sh.position.set(wx - .25, wy, fz + .03); sh.add(box(.5, .46, .03, '#5a7a9a', .25, 0, 0)); g0.add(sh);
    return { sh, face };
  });
  const b = board('sale'); b.c.position.set(x + 1.65, .6, z + 1); k.group.add(b.c, box(.04, .64, .04, '#8a6b4a', x + 1.65, 0, z + 1));
  // His head in a window: a stand-in card (his spiky crop and set brows).
  const headCard = () => card(.46, .46, (g, Wp) => { const s = Wp / 36; g.fillStyle = '#f4c9a3'; g.beginPath(); g.arc(18 * s, 21 * s, 12 * s, 0, 7); g.fill(); g.fillStyle = '#16181c'; g.beginPath(); g.moveTo(5 * s, 18 * s); for (const [px, py] of [[8, 5], [13, 10], [18, 2], [23, 10], [28, 4], [31, 18]]) g.lineTo(px * s, py * s); g.closePath(); g.fill(); g.fillRect(20 * s, 17 * s, 5 * s, 1.6 * s); g.beginPath(); g.arc(22 * s, 21 * s, 1.4 * s, 0, 7); g.fill(); }, { rim: .01 });
  const family = [{ shirt: '#4a5a6a', build: 'big' as const, temper: 'cool' as const }, { shirt: '#7b4b8f', temper: 'cheerful' as const, hairdo: 1 as const }, { shirt: '#6d8b3a', build: 'short' as const, temper: 'sleepy' as const, hairdo: 2 as const }];
  const folks = family.map(l => { const p = person(l); p.visible = false; k.group.add(p); return p; });
  const boxes = folks.map((_, j) => { const bx = box(.3, .24, .24, '#c9a36b', 0, 0, 0); bx.visible = false; k.group.add(bx); return { bx, j }; });
  const neighbours = [{ shirt: '#35577f', temper: 'grumpy' as const }, { shirt: '#4a5a6a', build: 'big' as const, temper: 'cool' as const }, { shirt: '#7b4b8f', temper: 'cheerful' as const, hairdo: 1 as const }].map(l => { const p = person(l); p.scale.setScalar(.5); p.visible = false; g0.add(p); p.position.set(.0, .25, fz + .05); return p; });
  const t = k.tab('left', .3); t.position.set(.05, 1.8, fz + .06); g0.add(t);
  let state: 'open' | 'sold' | 'busy' = 'open', knocks = 0;
  const swing = async (g: Game, o: THREE.Object3D, to: number, ms = 170) => { const a = o.rotation.y; await g.anims.play(ms, kk => { o.rotation.y = a + (to - a) * stepped(kk, 12, ms); }); };
  k.mechs.push({ id: 'no3', x: x - .4, reach: 1.5, push: 2.8, at: V(x, 2.95), label: () => (state === 'open' ? 'Look inside' : 'Knock'), on: () => state !== 'busy', use: async (g: Game) => {
    if (state === 'sold') {
      // A knock: a different neighbour in the doorway each time.
      state = 'busy'; knock(); await swing(g, doorPiv, -1.2, 120);
      const n = neighbours[knocks++ % neighbours.length]; n.visible = true; n.position.x = .0; n.idle();
      await g.anims.wait(900); n.visible = false; await swing(g, doorPiv, 0, 120); state = 'sold'; return;
    }
    state = 'busy'; t.kick(); const h = g.hero;
    knock(); await swing(g, doorPiv, -1.6, 170);
    g.punch(k.id, 'no3');
    h.frozen = true; h.group.visible = false; h.shadowMesh.visible = false;
    const head = headCard(); head.position.set(-.23, -.2, .01);
    for (let j = 0; j < 4; j++) {
      const w = wins[j]; w.face.add(head); w.face.visible = true;
      await swing(g, w.sh, -1.7, 170); knock(); tone({ f: 523 * Math.pow(1.122, j * 2), d: .1, type: 'sine', v: .14 });
      await g.anims.wait(reducedMotion ? 170 : 230);
      if (j < 3) w.face.visible = false;
    }
    // Upstairs: someone else got it.
    slap(g, b, 'SOLD'); g.stage.shake(.15); agentRef?.react();
    folks.forEach((p, j) => { p.visible = true; p.position.set(x + 4.5 + j * .9, 0, -.95); p.setFace('smile'); boxes[j].bx.visible = true; });
    await g.anims.play(reducedMotion ? 600 : 700, kk => {
      folks.forEach((p, j) => { const tx = x + .1 + j * .3; p.position.x = x + 4.5 + j * .9 + (tx - (x + 4.5 + j * .9)) * kk; p.position.y = reducedMotion ? 0 : Math.abs(Math.sin(kk * Math.PI * 4 + j)) * .15; p.scale.x = -1; boxes[j].bx.position.set(p.position.x + .05, p.position.y + .55, -.85); });
    });
    folks.forEach((p, j) => { p.visible = false; boxes[j].bx.visible = false; });
    // He is bundled out with a hop; their faces take the windows.
    wins[3].face.visible = false; wins[3].face.remove(head);
    h.group.visible = true; h.shadowMesh.visible = true; h.frozen = false; h.body.x = x - .6; h.hop(4); h.kick(-2.5); sfx.bonk(.3);
    folks.forEach((p, j) => { const w = wins[j + 1]; const mini = person(family[j]); mini.scale.setScalar(.42); mini.position.set(-.18, -.28, .01); mini.setFace(family[j].temper === 'sleepy' ? 'shut' : 'smile'); w.face.add(mini); w.face.visible = true; void p; });
    await swing(g, doorPiv, 0, 170); await swing(g, wins[0].sh, 0, 170);
    setTimeout(() => g.say('Sold? I’m still upstairs.'), 300);
    state = 'sold';
  } });
  k.parts.push({ tabs: [{ tab: t, x, alive: () => state === 'open' }] });
}

// 3. The empty lot (pop-up): as he walks up, a house springs up out of the ground, a truck pulls in, boxes arc in, the
// sofa will not go through the door until it turns on end, and a SOLD strip slaps the board. He is never stopped.
// After that, A folds it flat and the next house springs (three in turn).
function emptyLot(k: Kit, agent: Agent) {
  const x = MOPERTY.lot, z = -2, COLS = [['#d8e8d0', '#3f7a5b'], ['#d4dcef', '#35577f'], ['#efe3b0', '#8f6b3f']];
  k.group.add(box(2.6, .05, 1.8, '#a3b18a', x, 0, z));
  const hs = new THREE.Group(); hs.position.set(x, 0, z - .6); k.group.add(hs);
  const leaf = new THREE.Group(); leaf.position.z = .6; hs.add(leaf);  // hinged at its front foot
  let n = 0;
  const bodyM = mat(COLS[0][0]), roofM = mat(COLS[0][1], { flatShading: true });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.4, 1.2), bodyM); body.position.set(0, .7, -.6); body.castShadow = true; leaf.add(body);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(.01, 1.15, .8, 4, 1), roofM); roof.rotation.y = Math.PI / 4; roof.scale.set(1.05, 1, .78); roof.position.set(0, 1.8, -.6); roof.castShadow = true; leaf.add(roof);
  const door = box(.42, .7, .03, '#6b4f3a', 0, 0, .01); leaf.add(door);
  leaf.rotation.x = -Math.PI / 2 * .97;
  const b = board('sale'); b.c.position.set(x + 1.2, .6, z + .95); k.group.add(b.c, box(.04, .64, .04, '#8a6b4a', x + 1.2, 0, z + .95)); b.c.visible = false;
  // The truck, the movers, the boxes and the sofa.
  const truck = new THREE.Group(); truck.position.set(MOPERTY.width + 6, 0, -.95); k.group.add(truck);
  truck.add(fold(2.2, 1.5, 1, '#e9edf1', -.3, .25, 0), fold(.9, 1.05, 1, INDIGO, 1.2, .25, 0), box(.5, .4, .02, '#2b3038', 1.3, .85, .51));
  for (const wx of [-1, .2, 1.2]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .2, 10), mat(INK, { flatShading: true })); w.rotation.x = Math.PI / 2; w.position.set(wx, .24, .45); truck.add(w); }
  const cargo = [0, 1, 2].map(() => { const c = box(.34, .28, .28, '#c9a36b'); c.visible = false; k.group.add(c); return c; });
  const sofa = new THREE.Group(); sofa.add(box(.9, .3, .4, '#7b4b8f', 0, 0, 0), box(.9, .3, .1, '#6a3d7d', 0, .3, -.15)); sofa.visible = false; k.group.add(sofa);
  const movers = [0, 1].map(j => { const p = person({ shirt: '#8a6b4a', build: j ? 'big' : 'average', temper: j ? 'cool' : 'keen' }); p.visible = false; k.group.add(p); return p; });
  const t = k.tab('down', .3); t.position.set(x - 1.2, 1.1, z + .9); k.group.add(t);
  let state: 'flat' | 'up' | 'busy' = 'flat', told = false, night = false, truckGone = true;
  const horn2 = () => { tone({ f: 220, d: .12, type: 'triangle', v: .22 }); tone({ f: 175, d: .16, type: 'triangle', v: .22, at: .14 }); tone({ f: 440, d: .1, type: 'sine', v: .06 }); };
  const arc = async (g: Game, o: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3, ms: number, h = .9) => { o.visible = true; await g.anims.play(ms, kk => { o.position.lerpVectors(from, to, kk); o.position.y += Math.sin(kk * Math.PI) * h; }); o.visible = false; };
  const spring = async (g: Game) => {
    state = 'busy';
    // The house springs up (120 ms, then an overshoot), a burst, a shake; he hops.
    noise({ d: .06, f: 900, q: 1, v: .3 });
    await g.anims.play(120, kk => { leaf.rotation.x = -Math.PI / 2 * .97 * (1 - stepped(kk, 12, 120)) + (kk >= 1 ? .12 : 0); });
    setTimeout(() => (leaf.rotation.x = -.05), 83); setTimeout(() => (leaf.rotation.x = 0), 166);
    tone({ f: 260, to: 900, d: .25, type: 'sine', v: .3 }); g.fx.burst(x, 1.2, z, [CREAM, COLS[n][0], '#d9cdb6'], 16, .9); g.stage.shake(.3); buzz(16);
    b.c.visible = true; b.set({ strip: '', kind: n % 2 ? 'rent' : 'sale' });
    if (Math.abs(g.hero.body.x - x) < 2.4) g.hero.hop(3);
    agent.hop();
    // Taken before he can blink: the strip slaps 0.5 s after it stands, then his line; the truck is the aftermath.
    await g.anims.wait(500);
    slap(g, b, n % 2 ? 'RENTED' : 'SOLD'); agent.react(); g.pushUntil = g.time + 1;
    if (!told) { told = true; k.tell(g, 'lot', 'Blink and it’s sold. I blinked.', V(x, 3.2)); }
    // The truck pulls in; three boxes, then the sofa, which bonks the frame twice and goes in on end.
    await g.anims.wait(300);
    truckGone = false; horn2(); truck.visible = true;
    const tx = x + 2.6;
    await g.anims.play(reducedMotion ? 10 : 500, kk => { truck.position.x = tx + (1 - kk) * 12; });
    truck.position.x = tx;
    movers.forEach((m, j) => { m.visible = true; m.position.set(tx - 1.2 - j * .6, 0, -.7); });
    const doorW = new THREE.Vector3(x, .5, z + .6);
    for (const c of cargo) { await arc(g, c, new THREE.Vector3(tx - .6, 1, -.9), doorW, reducedMotion ? 120 : 280); noise({ d: .04, f: 600, q: 1.5, v: .2 }); }
    sofa.visible = true; sofa.rotation.set(0, 0, 0);
    for (let j = 0; j < 2; j++) { await g.anims.play(180, kk => { sofa.position.set(x + .55 - kk * .5, .55, z + .75); }); sfx.bonk(.3); sofa.position.x = x + .55; }
    sofa.rotation.z = Math.PI / 2; await g.anims.play(220, kk => { sofa.position.set(x + .05, .55, z + .75 - kk * .3); }); sofa.visible = false;
    movers.forEach(m => (m.visible = false));
    await g.anims.wait(300);
    // The truck leaves right; on its way it clips the lamp's moon tag (a quiet note).
    void g.anims.play(reducedMotion ? 10 : 1300, kk => { truck.position.x = tx + kk * 22; }).then(() => { truckGone = true; truck.visible = false; });
    state = 'up';
  };
  k.mechs.push({ id: 'lot', x: x - .3, reach: 1.4, at: V(x, 2.8), label: 'Fold it flat', on: () => state === 'up' && truckGone, use: async (g: Game) => {
    state = 'busy'; t.kick(); sfx.fold();
    await g.anims.play(150, kk => { leaf.rotation.x = -Math.PI / 2 * .97 * stepped(kk, 12, 150); });
    for (let r = 0; r < 4; r++) noise({ d: .04, f: 700 + r * 90, q: 2, v: .25, at: r * .07 });
    b.c.visible = false; n = (n + 1) % 3; bodyM.color.set(COLS[n][0]); roofM.color.set(COLS[n][1]);
    await g.anims.wait(300);
    await spring(g);
  } });
  k.parts.push({ tabs: [{ tab: t, x, alive: () => state === 'up' && truckGone }], update: (_dt, g) => {
    // It springs while he is still 3 m away, so he stops in front of it rather than in its doorway.
    if (state === 'flat' && g.hero.body.x > x - 3) void spring(g);
  } });
  return { night: () => night, setNight: (v: boolean) => { night = v; }, truckX: () => truck.position.x };
}

// 4. No. 7 (slot): small, an indigo roof, nobody queuing. The agent holds up an oversized key; it arcs to him and
// slides into the lock, one tick, the door creaks open, the porch lamp and the window come on warm, and the strip on
// the board is his. The key springs onto his belt; a courier of sorts: it rides the train on the seat.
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
  const bigKey = keyModel(1.6); bigKey.visible = false; k.group.add(bigKey);
  const t = k.tab('right', .3); t.position.set(x - .95, 1.25, z + .75); k.group.add(t);
  let state: 'shut' | 'busy' | 'open' | 'locked' = 'shut', belt: THREE.Group | null = null;
  k.mechs.push({ id: 'no7', x: x - .5, reach: 1.5, push: 1.8, at: V(x, 2.6), label: () => (state === 'shut' ? 'Take the key' : state === 'open' ? 'Lock it' : 'Unlock it'), on: () => state !== 'busy', use: async (g: Game) => {
    if (state === 'open' || state === 'locked') {
      const to = state === 'open' ? 0 : -1.3; state = 'busy'; noise({ d: .03, f: 2600, q: 3, v: .25 }); jingle(2); const a = doorPiv.rotation.y;
      await g.anims.play(150, kk => { doorPiv.rotation.y = a + (to - a) * stepped(kk, 12, 150); });
      state = to === 0 ? 'locked' : 'open'; return;
    }
    state = 'busy'; t.kick();
    b.set({ kind: mode.m === 1 ? 'rent' : 'sale' });
    agent.hold(true); jingle(4);
    const from = agent.a.position.clone().add(new THREE.Vector3(.1, 1.3, .1)), to = new THREE.Vector3(x + .2, .5, z + .9);
    bigKey.visible = true;
    await g.anims.play(reducedMotion ? 120 : 380, kk => { bigKey.position.lerpVectors(from, to, kk); bigKey.position.y += Math.sin(kk * Math.PI) * .9; bigKey.rotation.z = kk * Math.PI * 2; });
    // It slides into the lock in three frames, one tick, and turns.
    for (let f = 0; f < 3; f++) { bigKey.position.x -= .06; await g.anims.wait(83); }
    noise({ d: .03, f: 2600, q: 3, v: .3 }); bigKey.rotation.z = Math.PI / 2; await g.anims.wait(120);
    // The punch lands on the turn of the key (the tick comes first, then the ka-chunk).
    k.tell(g, 'no7', 'Got this one first. I run the listings.', V(x, 2.9));
    noise({ d: .35, f: 500, to: 300, q: 6, v: .1 });
    await g.anims.play(320, kk => { doorPiv.rotation.y = -1.3 * stepped(kk, 12, 320); });
    porchM.emissive.set('#ffcf6b'); setTimeout(() => winM.emissive.set('#ffcf6b'), 80); tone({ f: 988, d: .3, type: 'sine', v: .1 });
    setTimeout(() => { slap(g, b, mode.m === 1 ? 'RENTED' : 'SOLD', true); g.pushUntil = g.time + 1.2; }, 600);
    // The key springs onto his belt, where it swings and jingles.
    bigKey.visible = false;
    if (!belt) { belt = keyModel(.5); belt.position.set(.32, .5, .06); g.hero.wear.add(belt); g.hero.swingers.push(belt); jingle(3); }
    g.save.parcels = [...new Set([...g.save.parcels, 'moperty' as const])];
    agent.hold(false); agent.cheer();
    state = 'open';
  } });
  k.parts.push({ tabs: [{ tab: t, x, alive: () => state === 'shut' }], exit: g => { if (belt) { g.hero.wear.remove(belt); g.hero.swingers = g.hero.swingers.filter(o => o !== belt); belt = null; } } });
  return { porchM, winM };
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

// ★ The street lamp's cord: a cream moon tag hangs from it. Jump and tug it: dusk slides across behind the roofs in six
// steps, the windows light right to left, a food cart rolls in with its lantern, and his porch light comes on last.
// It stays dusk; a second tug brings the day back.
function streetLamp(k: Kit, tag: THREE.Group, smalls: Small[], lot: ReturnType<typeof emptyLot>) {
  const x = MOPERTY.lamp;
  k.group.add(box(.09, 3.1, .09, '#3d444e', x, 0, -1.25), box(.6, .08, .3, '#3d444e', x + .2, 3.05, -1.25));
  const glass = new THREE.MeshStandardMaterial({ color: '#fff4c2', emissive: '#000' }); const bulb = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), glass); bulb.position.set(x + .35, 2.9, -1.25); k.group.add(bulb);
  // The cord and its moon tag.
  tag.add(box(.012, .85, .012, '#d9cdb6', 0, 0, 0));
  const moon = card(.22, .22, (c, W, H) => { c.fillStyle = '#f4ecd2'; c.beginPath(); c.arc(W / 2, H / 2, W * .45, 0, 7); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(W * .68, H * .4, W * .38, 0, 7); c.fill(); }, { rim: .01 });
  moon.position.set(0, -.18, .01); tag.add(moon); k.group.add(tag);
  // The dusk sheet, behind the roofs, and the food cart.
  const dusk = card(44, 14, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1c2a4a'); gr.addColorStop(1, '#6a5a8a'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#fff6d8'; for (let j = 0; j < 60; j++) c.fillRect(Math.random() * W, Math.random() * H * .75, 1, 1); }, { rim: 0, res: 12 });
  dusk.position.set(15.5 - 44, -.3, -3.0); dusk.castShadow = false; dusk.receiveShadow = false; k.group.add(dusk);
  const cart = new THREE.Group(); cart.position.set(MOPERTY.width + 5, 0, -.9); cart.visible = false; k.group.add(cart);
  cart.add(fold(1.1, .7, .6, '#c9a36b', 0, .25, 0), box(1.2, .06, .7, '#8f3b2b', 0, 1.5, 0), box(.05, 1.25, .05, '#8a6b4a', -.5, .25, .25), box(.05, 1.25, .05, '#8a6b4a', .5, .25, .25));
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), new THREE.MeshStandardMaterial({ color: '#ffb469', emissive: '#ff9a3c', emissiveIntensity: .9 })); lantern.position.set(.5, 1.3, .3); cart.add(lantern);
  for (const wx of [-.35, .35]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .08, 8), mat(INK, { flatShading: true })); w.rotation.x = Math.PI / 2; w.position.set(wx, .2, .32); cart.add(w); }
  const vendor = person({ shirt: '#a07a3a', build: 'big', temper: 'cheerful' }); vendor.position.set(-.9, 0, .1); cart.add(vendor);
  let night = false, busy = false, told = false, sway = 0, swayV = 0, clipped = false;
  const steps = async (g: Game, on: boolean) => {
    busy = true; lot.setNight(on);
    const narrow = g.stage.halfWidth(16.5) < 6;
    k.view = { x: narrow ? 24.5 : 22.5, dist: narrow ? 22 : 21, until: g.time + 3.4 };
    tone({ f: on ? 523 : 784, d: .5, type: 'sine', v: .16 }); tone({ f: on ? 392 : 1046, d: .6, type: 'sine', v: .12, at: .15 });
    const sky0 = new THREE.Color('#bfe3f2'), sky1 = new THREE.Color('#1c2a4a');
    for (let s = 1; s <= 6; s++) {
      const k6 = on ? s / 6 : 1 - s / 6;
      dusk.position.x = 15.5 - 44 * (1 - k6);
      (g.stage.scene.background as THREE.Color).copy(sky0.clone().lerp(sky1, k6)); g.stage.hemi.intensity = 1.15 - k6 * .7; g.stage.sun.intensity = 2.3 - k6 * 1.9;
      await g.anims.wait(83);
    }
    glass.emissive.set(on ? '#ffd27a' : '#000');
    // Windows, right to left, 80 ms apart.
    const lit = [...smalls].sort((a, b) => b.x - a.x);
    for (const s of lit) { s.win.emissive.set(on ? '#ffcf6b' : '#000'); if (on) tone({ f: 900 + s.x * 20, d: .05, type: 'sine', v: .06 }); await g.anims.wait(80); }
    if (on) {
      cart.visible = true; [0, .18].forEach(at => noise({ d: .04, f: at ? 700 : 900, q: 3, v: .12, at }));
      await g.anims.play(reducedMotion ? 10 : 1400, kk => { cart.position.x = MOPERTY.width + 5 - kk * 9; });
    } else cart.visible = false;
    busy = false;
  };
  k.parts.push({ update: (dt, g) => {
    const h = g.hero.body;
    // The tag sways when he jumps near it, and when the departing truck clips it.
    if (!h.ground && Math.abs(h.x - x) < 3 && Math.random() < dt * 4) swayV += (Math.random() - .5) * 2;
    const tx = lot.truckX(); if (!clipped && Math.abs(tx - x) < .8) { clipped = true; swayV += 4; tone({ f: 1046, d: .3, type: 'sine', v: .05 }); }
    if (tx > MOPERTY.width + 4) clipped = false;
    swayV += (-sway * 40 - swayV * 3) * dt; sway += swayV * dt; tag.rotation.z = reducedMotion ? 0 : sway * .3;
    if (!busy && h.vy > 0 && Math.abs(h.x - x) < .65 && h.y + 1.45 > 2.05) {
      swayV += 6; night = !night; void steps(g, night);
      if (!told) { told = true; k.tell(g, 'lamp', 'I always check a street after dark.', V(x - 1, 3.4), true); }
    }
  } });
}
