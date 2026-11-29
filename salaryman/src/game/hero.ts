import * as THREE from 'three';
import { box, card } from './paper.ts';
import { clamp, damp, Spring } from '../core/math.ts';
import { moveBody, type Body, type Rect, type Solid } from './body.ts';
import { reducedMotion } from '../core/stage.ts';

// The player: one cut card at paper-toy proportions. He turns like a card (a quick flip through edge-on), squashes
// before a jump and on a landing, leans into his stride, and bobs a step at a time.
export const HERO = {
  speed: 4.4, depthSpeed: 2.8, accel: 30, decel: 26, airControl: .55,
  jump: 7.4, rise: 24, fall: 42, cut: .45, coyote: .09, buffer: .12,
  flip: .14, height: 1.5
};
export class Hero {
  group = new THREE.Group();
  sheet: THREE.Mesh;
  body: Body = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: .28, ground: true, floor: 0 };
  facing = 1;
  // Forces from the world (the train's acceleration), in units/s², and how well his feet grip against them (0..1).
  push = 0; grip = 1;
  frozen = false;
  // Turned edge-on (0 face-on, 1 a hairline): how he slips through a closing door.
  thin = 0;
  // Hanging from a strap: the strap says where his hands are; he follows it and nothing else moves him.
  hang: (() => { x: number; y: number }) | null = null;
  // What he has put on (a shop's fitting room): it turns with him, squashes with him, and its price tag swings.
  wear = new THREE.Group();
  swingers: THREE.Object3D[] = [];
  private swing = new Spring(0, 70, 3.2); private lastVx = 0;
  private flipT = 1; private flipFrom = 1;
  squash = new Spring(1, 320, 14);
  // The right stick: he tips (up to 0.22 rad) and stretches or slouches by hand, stepped at 12 fps like everything he
  // does. Free juice: nothing is punched, nothing is told.
  sway = { x: 0, y: 0 }; swayShown = { x: 0, y: 0 }; private swayClock = 0; private swayOn = false;
  onSway?: () => void;
  private lean = 0; private stride = 0; private coyote = 0; private buffered = 0; private holding = false;
  private shadow: THREE.Mesh;
  onStep?: () => void; onLand?: (speed: number) => void; onJump?: () => void;

  constructor() {
    this.sheet = card(1.05, HERO.height, (g, W, H) => {
      const s = W / 105;
      // legs
      g.fillStyle = '#1d1f24'; g.fillRect(36 * s, H - 30 * s, 13 * s, 26 * s); g.fillRect(56 * s, H - 30 * s, 13 * s, 26 * s);
      g.fillStyle = '#121316'; g.beginPath(); g.ellipse(41 * s, H - 5 * s, 11 * s, 6 * s, 0, 0, 7); g.ellipse(64 * s, H - 5 * s, 11 * s, 6 * s, 0, 0, 7); g.fill();
      // jacket over a light tee
      g.fillStyle = '#26292f'; g.beginPath(); g.roundRect(24 * s, H - 78 * s, 57 * s, 52 * s, 12 * s); g.fill();
      g.fillStyle = '#eef0f2'; g.beginPath(); g.moveTo(44 * s, H - 78 * s); g.lineTo(61 * s, H - 78 * s); g.lineTo(58 * s, H - 30 * s); g.lineTo(47 * s, H - 30 * s); g.fill();
      // Detail in tones of the jacket's own black, cut and glued on (no outlines): lapels, the near sleeve down to its
      // pocket, a darker hem; the tee's hem a step greyer.
      const poly = (c: string, pts: number[][]) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * s, H - y * s) : g.moveTo(x * s, H - y * s))); g.closePath(); g.fill(); };
      g.save(); g.beginPath(); g.roundRect(24 * s, H - 78 * s, 57 * s, 52 * s, 12 * s); g.clip();
      poly('#3a3e46', [[40, 78], [45, 78], [49, 55], [45, 55]]); poly('#3a3e46', [[65, 78], [60, 78], [56, 55], [60, 55]]);
      poly('#3a3e46', [[72, 72], [80, 70], [81, 42], [72, 42]]); poly('#1b1d22', [[72, 44], [80, 44], [80, 41.5], [72, 41.5]]);
      poly('#1b1d22', [[20, 33], [85, 33], [85, 20], [20, 20]]);
      g.restore();
      poly('#d5d9de', [[47.4, 34], [57.6, 34], [58, 30], [47, 30]]);
      // head
      g.fillStyle = '#f4c9a3'; g.beginPath(); g.ellipse(53 * s, H - 104 * s, 31 * s, 30 * s, 0, 0, 7); g.fill();
      // a two-step fade climbing the back of the head, and the near ear
      g.save(); g.beginPath(); g.ellipse(53 * s, H - 104 * s, 31 * s, 30 * s, 0, 0, 7); g.clip();
      poly('#565c66', [[20, 96], [30, 96], [31, 104], [20, 104]]); poly('#3a3f48', [[20, 104], [33, 104], [34, 112], [20, 112]]);
      g.restore();
      g.fillStyle = '#e0ab84'; g.beginPath(); g.ellipse(36 * s, H - 100 * s, 4.6 * s, 6.4 * s, 0, 0, 7); g.fill();
      // spiky crop
      g.fillStyle = '#16181c'; g.beginPath(); g.moveTo(20 * s, H - 104 * s);
      const tufts = [[24, 128], [32, 140], [42, 134], [50, 146], [58, 136], [68, 145], [76, 132], [86, 124]];
      for (const [x, y] of tufts) g.lineTo(x * s, H - y * s);
      g.lineTo(86 * s, H - 104 * s); g.quadraticCurveTo(60 * s, H - 118 * s, 20 * s, H - 104 * s); g.fill();
      // three paler slivers follow the grain of the tufts
      poly('#2b2f37', [[38, 114], [41, 114], [44, 130], [42, 131]]); poly('#2b2f37', [[55, 116], [58, 116], [58, 138], [56, 139]]); poly('#2b2f37', [[70, 114], [73, 114], [75, 133], [73, 134]]);
      // set brows, eyes ahead, a sure smile (turned toward his walk)
      g.fillStyle = '#16181c'; g.fillRect(54 * s, H - 110 * s, 12 * s, 3.5 * s); g.fillRect(72 * s, H - 110 * s, 10 * s, 3.5 * s);
      g.beginPath(); g.ellipse(61 * s, H - 101 * s, 3.4 * s, 4.4 * s, 0, 0, 7); g.ellipse(77 * s, H - 101 * s, 3 * s, 4.2 * s, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; for (const [ex, ey] of [[61.8, 103.2], [77.6, 103]]) { g.beginPath(); g.arc(ex * s, H - ey * s, 1.1 * s, 0, 7); g.fill(); }
      g.strokeStyle = '#7a3b2a'; g.lineWidth = 2.4 * s; g.lineCap = 'round'; g.beginPath(); g.arc(68 * s, H - 92 * s, 6 * s, .2, Math.PI - .6); g.stroke();
    }, { res: 240 });
    this.sheet.position.x = 0;
    // His own sheet geometry: six vertical columns, unshared and flat-shaded, so he can fold like a concertina.
    const geo = new THREE.PlaneGeometry(1, 1, 6, 1).translate(0, .5, 0).toNonIndexed();
    this.sheet.geometry = geo; this.base = Float32Array.from(geo.attributes.position.array as Float32Array);
    // Folded, alternate pleats catch the light: a per-pleat tone, white (no change) when he is flat.
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3));
    const sm = this.sheet.material as THREE.MeshStandardMaterial; sm.vertexColors = true; sm.needsUpdate = true;
    // Turned exactly edge-on, a card is its white core: a hairline.
    this.edge.visible = false; this.group.add(this.edge);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(.36, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .18, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = .01; this.shadow = sh;
    this.group.add(this.sheet, this.wear);
  }
  get shadowMesh() { return this.shadow; }
  place(x: number, z: number, facing = 1) { Object.assign(this.body, { x, z, y: 0, vx: 0, vz: 0, vy: 0, ground: true }); this.facing = facing; this.flipT = 1; this.flipFrom = facing; }
  // A pressed with nothing to use: a jump (buffered a moment so a slightly early press still counts).
  // A finger has no button to hold, so a tap jumps full height.
  jump(full = false) { this.buffered = HERO.buffer; this.full = full; }
  private full = false; private rise = 0;
  release() { this.holding = false; }
  hop(v = 4) { if (this.body.ground) { this.body.vy = v; this.body.ground = false; this.squash.x = 1.12; } }
  kick(vx: number, vy = 0) { this.body.vx += vx; if (vy) { this.body.vy = vy; this.body.ground = false; } }
  // Hit a wall hard: he crumples flat against it and pops back.
  // Thrown into a wall: he folds across his width into pleats against it, holds, springs open, and the creases
  // stay a moment. Poses, not tweens (a stop-motion film): [from s, width, pleat depth, zigzag].
  crumple(side = -1) { this.crumpleT = 0; this.crumpleSide = side; }
  private crumpleT = -1; private crumpleSide = -1; private base!: Float32Array; private edge = box(.05, 1.46, .05, '#fffaf0');
  private static POSES: [number, number, number, number][] = [[0, .46, .12, .12], [.6, .8, .09, .06], [.683, 1.1, .02, .02], [.767, .96, .05, 0], [.85, 1, .04, 0], [2.6, 1, .02, 0], [2.683, 1, 0, 0]];
  private fold(w: number, d: number, zig: number, side: number) {
    const pos = this.sheet.geometry.attributes.position as THREE.BufferAttribute, a = pos.array as Float32Array, B = this.base;
    for (let i = 0; i < a.length; i += 3) {
      const x = B[i], y = B[i + 1], col = Math.round((x + .5) * 6), par = col % 2 ? 1 : -1, edgeX = side * .5;
      a[i] = edgeX + (x - edgeX) * w; a[i + 2] = par * d; a[i + 1] = y + (y < .01 || y > .99 ? par * zig : 0);
    }
    const col = this.sheet.geometry.attributes.color as THREE.BufferAttribute, c = col.array as Float32Array, lift = 1 + .18 * Math.min(1, d / .12);
    for (let i = 0; i < c.length; i += 9) { const cx = (B[i] + B[i + 3] + B[i + 6]) / 3, v = Math.floor((cx + .5) * 6) % 2 ? lift : 1; for (let j = 0; j < 9; j++) c[i + j] = v; }
    col.needsUpdate = true;
    pos.needsUpdate = true; this.sheet.geometry.computeVertexNormals();
  }
  update(dt: number, move: { x: number; z: number }, holdA: boolean, bounds: Rect, solids: Solid[]) {
    const b = this.body, H = HERO;
    if (this.hang) {
      const p = this.hang(); b.vx = (p.x - b.x) / dt; b.x = p.x; b.y = p.y; b.vy = 0; b.ground = false; this.pushCarry = 0; this.stride = 0;
      this.lean = damp(this.lean, clamp(-b.vx * .06, -.5, .5), 8, dt);
      return [];
    }
    const mx = this.frozen ? 0 : move.x, mz = this.frozen ? 0 : move.z;
    const ctl = b.ground ? 1 : H.airControl;
    const ax = (want: number, v: number, max: number) => {
      const target = want * max, rate = (Math.abs(want) > .05 ? H.accel : H.decel) * ctl;
      return Math.abs(target - v) < rate * dt ? target : v + Math.sign(target - v) * rate * dt;
    };
    // The world's push acts on him whether he walks or not; his grip takes the edge off it while he stands.
    const slip = b.ground ? (1 - this.grip) : 1;
    b.vx = ax(mx, b.vx - this.pushCarry, H.speed) + this.pushCarry;
    this.pushCarry = damp(this.pushCarry + this.push * slip * dt, 0, b.ground ? 3.2 * (.4 + this.grip) : .2, dt);
    b.vz = ax(mz, b.vz, H.depthSpeed);
    if (mx > .1 && this.facing < 0) this.turn(1); else if (mx < -.1 && this.facing > 0) this.turn(-1);
    // Jump: coyote time after a ledge, a buffered press, a cut when A is let go early.
    this.coyote = b.ground ? H.coyote : Math.max(0, this.coyote - dt);
    if (this.buffered > 0) {
      this.buffered -= dt;
      if (this.coyote > 0 && !this.frozen) { b.vy = H.jump; b.ground = false; this.coyote = 0; this.buffered = 0; this.holding = !this.full; this.rise = 0; this.squash.x = .78; this.squash.kick(6); this.onJump?.(); }
    }
    this.rise += dt;
    if (this.holding && !holdA && b.vy > 0 && this.rise > .11) { b.vy *= H.cut; this.holding = false; }
    const wasGround = b.ground, vy = b.vy;
    const hits = moveBody(b, dt, bounds, solids, b.vy > 0 ? H.rise : H.fall);
    if (!wasGround && b.ground) { this.squash.x = clamp(1 + vy * .028, .7, .95); this.onLand?.(-vy); }
    // Walk cycle: a step every so far, a bob and a footstep with each.
    const sp = Math.hypot(b.vx, b.vz);
    if (b.ground && sp > .4) { const was = Math.floor(this.stride); this.stride += sp * dt * 1.55; if (Math.floor(this.stride) !== was) this.onStep?.(); } else this.stride = Math.round(this.stride);
    this.lean = damp(this.lean, clamp(-b.vx * .045 + this.pushCarry * .03, -.3, .3), 10, dt);
    return hits;
  }
  private pushCarry = 0;
  // Thrown by the train rather than walking: shoes skid on the vinyl.
  get sliding() { return this.body.ground && Math.abs(this.pushCarry) > 1.2; }
  turn(f: number) { this.flipFrom = this.facing; this.facing = f; this.flipT = reducedMotion ? 1 : 0; }
  // Draw: position, the flip, squash and stretch, lean and bob.
  render(dt: number) {
    const b = this.body;
    this.flipT = Math.min(1, this.flipT + dt / HERO.flip);
    const sx = this.flipT < 1 ? Math.cos(this.flipT * Math.PI) * -this.flipFrom : this.facing;
    // The crumple's poses; the wall side in the sheet's own x (which flips with his facing).
    if (this.crumpleT >= 0) {
      this.crumpleT += dt;
      const P = reducedMotion ? [Hero.POSES[0], Hero.POSES[4], Hero.POSES[6]] : Hero.POSES;
      let pose = P[0]; for (const q of P) if (this.crumpleT >= q[0]) pose = q;
      const sheetSide = this.crumpleSide * Math.sign(this.facing || 1);
      this.fold(pose[1], pose[2], pose[3], sheetSide);
      if (this.crumpleT > 2.7) { this.crumpleT = -1; this.fold(1, 0, 0, 1); }
    }
    const sq = this.squash.step(1, dt), air = !b.ground ? clamp(b.vy * .03, -.12, .14) : 0;
    this.swayClock += dt;
    if (this.swayClock >= 1 / 12) { this.swayClock %= 1 / 12; const k = .5; this.swayShown.x += (this.sway.x - this.swayShown.x) * k; this.swayShown.y += (this.sway.y - this.swayShown.y) * k; if (Math.abs(this.swayShown.x) < .02) this.swayShown.x = 0; if (Math.abs(this.swayShown.y) < .02) this.swayShown.y = 0; }
    const swayOn = Math.abs(this.sway.x) > .3 || Math.abs(this.sway.y) > .3; if (swayOn && !this.swayOn) this.onSway?.(); this.swayOn = swayOn;
    const stretch = this.swayShown.y < 0 ? 1 - this.swayShown.y * .06 : 1 - this.swayShown.y * .1;
    const sy = clamp((sq + air) * stretch, .65, 1.35), sxs = 1 / Math.sqrt(sy);
    const bob = b.ground ? Math.abs(Math.sin(this.stride * Math.PI)) * .06 : 0;
    this.group.position.set(b.x, b.y + bob, b.z);
    this.sheet.scale.set((1.05 + .07) * sx * sxs, (HERO.height + .07) * sy, 1);
    this.wear.scale.set(sx * sxs, sy, 1);
    // Edge-on is a real turn about his vertical axis; at the end it is the card's white core.
    this.group.rotation.y = this.thin * Math.PI / 2 * this.facing;
    this.edge.visible = this.thin > .97;
    this.swing.kick((this.lastVx - b.vx) * 1.4); this.lastVx = b.vx;
    const sw = reducedMotion ? 0 : clamp(this.swing.step(0, dt), -1.2, 1.2) * this.facing;
    for (const o of this.swingers) o.rotation.z = sw;
    const tip = -this.swayShown.x * .22;
    this.group.rotation.z = reducedMotion ? clamp(this.lean + tip * .5, -.15, .15) : this.lean + tip;
    // A card turning shows its edge: a little yaw sells it as paper.
    this.sheet.rotation.y = this.flipT < 1 ? Math.sin(this.flipT * Math.PI) * .5 : 0;
    this.shadow.position.set(b.x + .08, b.floor + .012, b.z + .02);
    const lift = clamp(1 - (b.y - b.floor) * .35, .35, 1); this.shadow.scale.set(lift * (1 - this.thin * .8), lift, lift);
  }
}
