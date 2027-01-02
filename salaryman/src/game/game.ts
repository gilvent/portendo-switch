import * as THREE from 'three';
import { Stage } from '../core/stage.ts';
import { input, type Button } from '../core/input.ts';
import type { Shell } from '../shell/console.ts';
import { Hero } from './hero.ts';
import { Fx } from './fx.ts';
import { Pins } from './ui.ts';
import { Wipe } from './wipe.ts';
import { sfx } from './sfx.ts';
import type { Mech, Place } from './place.ts';
import { LINE, type StationId } from './content.ts';
import { Anims } from './mech.ts';
import { Trial } from './trial.ts';

// The run of one visit: where he is, what he has punched, how far the train has got.
export type Save = {
  ticket: boolean;
  holes: string[];          // the stars won, `${row}/${id}`, in the order punched
  rides: number;            // rides started
  next: number;             // index in LINE of the station the train is heading for
  visited: StationId[];
  holds: number;            // successful strap holds
  parcels: StationId[];     // what a courier has taken to the train for him (Blibli's paid bag)
  landings: number;         // straps let go at the right moment: he landed at the doors
  lamp: string | null;      // the colour of the lamp he last picked at Blibli (it lights his window at the end)
  dest: number | null;      // a stop picked on the ticket: the train runs express there, past the others
};
export class Game {
  stage: Stage; hero = new Hero(); fx: Fx; pins: Pins; wipe: Wipe;
  place!: Place;
  save: Save = { ticket: false, holes: [], rides: 0, next: 0, visited: [], holds: 0, parcels: [], landings: 0, lamp: null, dest: null };
  near: Mech | null = null;
  busy = false;               // a transition is playing: input waits
  time = 0;
  anims = new Anims();
  // A toy he is in the middle of (it has the buttons until it is won or lost).
  trial: Trial | null = null;
  // A toy can end while his thumbs are still going. Until they have rested for 0.6 s (2.5 s at most), a leftover press
  // does nothing: it must not open the ticket, start the toy again or make him jump.
  private rest = { until: 0, max: 0 };
  settleHands() { this.rest = { until: this.time + .6, max: this.time + 2.5 }; }
  private leftover() { if (this.time >= this.rest.until) return false; this.rest.until = Math.min(this.rest.max, this.time + .6); return true; }
  begin(count: 2 | 4, stand?: number) { this.trial?.end(); this.near = null; this.trial = new Trial(this, count, stand); return this.trial; }
  private pendingUse: Mech | null = null;
  private ray = new THREE.Raycaster();
  listeners = new Set<(e: string, d?: unknown) => void>();

  constructor(public shell: Shell) {
    this.stage = new Stage(shell.screen);
    this.fx = new Fx(this.stage.scene);
    this.pins = new Pins(shell.overlay, this.stage.camera);
    this.wipe = new Wipe(shell.screen);
    this.stage.scene.add(this.hero.group, this.hero.shadowMesh);
    this.hero.onStep = () => { if (this.hero.sliding) { sfx.scuff(); this.fx.puff(this.hero.body.x, 0, this.hero.body.z, 2, .3); return; } sfx.step(); if (Math.random() < .5) this.fx.puff(this.hero.body.x, 0, this.hero.body.z, 1, .2); };
    this.hero.onSway = () => sfx.creak();
    this.hero.onJump = () => { sfx.jump(); this.fx.puff(this.hero.body.x, this.hero.body.y, this.hero.body.z, 3, .4); };
    this.hero.onLand = v => { const p = Math.min(1, v / 12); sfx.land(p); this.fx.puff(this.hero.body.x, this.hero.body.y, this.hero.body.z, 3 + Math.round(p * 4), .6); if (p > .5) this.stage.shake(.25); };
    input.onPress(b => this.press(b));
    shell.screen.addEventListener('pointerdown', e => this.tap(e));
  }
  emit(e: string, d?: unknown) { this.listeners.forEach(f => f(e, d)); }
  // Change space behind a page turn (or no turn, the first time).
  async go(next: Place, from: string | null, turn = true) {
    this.busy = true;
    if (turn && this.place) { sfx.fold(); await this.wipe.close(); }
    const old = this.place;
    if (old) { old.exit?.(this); this.stage.scene.remove(old.group); }
    this.trial?.end(); this.anims.clear(); this.pins.clear(); this.near = null; this.pendingUse = null; input.target = null; this.lineEnds = 0; this.nextLine = null;
    this.hero.hang = null; this.hero.frozen = false; this.hero.thin = 0; this.hero.group.visible = true; this.hero.push = 0; this.hero.grip = 1;
    this.place = next;
    this.stage.resetLight();
    this.stage.scene.add(next.group);
    next.enter(this, from);
    next.camera(this); this.stage.snap();
    if (turn) { sfx.paper(); await this.wipe.open(); }
    this.busy = false;
    this.emit('place', next.id);
    // A stop is built afresh each visit, and coming back is the way to try again, so the old one's paper is let go.
    if (old && old !== next) old.group.traverse(o => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      m.geometry.dispose(); for (const x of [m.material].flat() as THREE.MeshStandardMaterial[]) { x.map?.dispose(); x.dispose(); }
    });
  }
  // A star punched in the ticket, once: something he won, never something he only touched.
  // The star is recorded at once, but heard and seen a beat later, after the toy's own snap: snap, ka-chunk, line.
  punch(row: string, id: string, delay = 160) {
    const key = `${row}/${id}`;
    if (this.save.holes.includes(key)) return false;
    this.save.holes.push(key);
    setTimeout(() => { sfx.punch(true); this.stage.nudge(0, -.14); this.freeze = .05; this.emit('punch', { row, id }); }, delay);
    return true;
  }
  // A held frame: the rules stop for a moment while the picture goes on (a stop-motion hit).
  freeze = 0;
  // A first-person caption stub by the thing that told it.
  // It stays up long enough to read: 1.2 s plus a little per word.
  caption(text: string, at: THREE.Vector3, ms = 1200 + 350 * text.split(' ').length) { this.lineEnds = performance.now() + ms; this.nextLine = null; this.pins.show('caption', `<span>${text}</span>`, at, 'say', ms); }
  // His own line: it rides above his head, so walking on does not leave it behind.
  // One line at a time: a new one waits for the last to be read, and only the newest waits.
  private lineEnds = 0; private nextLine: { text: string; ms: number } | null = null;
  say(text: string, ms = 1200 + 350 * text.split(' ').length) {
    if (performance.now() < this.lineEnds) { this.nextLine = { text, ms }; return; }
    this.lineEnds = performance.now() + ms;
    const head = () => new THREE.Vector3(this.hero.body.x, this.hero.body.y + 1.95, this.hero.body.z);
    this.pins.show('caption', `<span>${text}</span>`, head(), 'say', ms, head);
  }
  // The stop the train will run to if nothing is picked on the ticket (a LINE index): the car's next stop (the one it
  // stands at, at a stop), the one after a scene, the first from the platform.
  natural(): number {
    const p = this.place as Place & { sim?: { at: number } };
    if (p?.sim) return p.sim.at;
    const i = LINE.findIndex(l => `stop-${l.id}` === p?.id);
    return i >= 0 ? (i + 1) % LINE.length : 0;
  }
  // Something open over the game (the ticket's front) takes the buttons first.
  modal: ((b: Button) => boolean) | null = null;
  private press(b: Button) {
    if (this.modal?.(b)) return;
    if (this.busy || !this.place) return;
    if (this.trial) { this.trial.press(b); return; }
    if (this.leftover()) return;
    // The left hand is the ticket: X brings it up and flips it, Y goes straight to his contact side. Before the gate
    // has printed one, the gate answers (its reader's tab wiggles): that is where tickets come from.
    if (b === 'X' || b === 'Y') { if (!this.save.ticket) { sfx.near(); this.emit('no-ticket'); return; } this.emit(b === 'X' ? 'ticket' : 'contact'); return; }
    if (b === 'B') { this.emit('back'); return; }
    if (b === 'UP') { if (this.near?.up) this.useMech(this.near); return; }
    if (b === 'A') {
      if (this.place && (this.place as Place & { onA?: (g: Game) => boolean }).onA?.(this)) return;
      if (this.near) this.useMech(this.near); else this.hero.jump();
    }
  }
  // Working a mechanism leans the camera in (§2.8): the toy and his line in one glance.
  pushUntil = 0;
  useMech(m: Mech) {
    this.hero.release(); this.pushUntil = this.time + .6;
    m.use(this);
  }
  // A finger on the scene walks him there; on a mechanism, he works it when he arrives.
  private tap(e: PointerEvent) {
    if (this.busy || !this.place) return;
    if ((e.target as HTMLElement).closest('button,a,.ticket-big,.endcard')) return;
    const r = this.shell.screen.getBoundingClientRect();
    const sx = e.clientX - r.left, sy = e.clientY - r.top;
    input.source = 'touch';
    // In a two-button trial each half of the screen is that hand's button.
    if (this.trial) {
      if (this.trial.count !== 2) return;
      const b = sx < r.width / 2 ? 'X' : 'A', id = e.pointerId; input.press(b);
      const up = (u: PointerEvent) => { if (u.pointerId !== id) return; input.release(b); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
      addEventListener('pointerup', up); addEventListener('pointercancel', up); return;
    }
    if (this.leftover()) return;
    // A place may claim the tap first (the car: a tap in the hold window grabs a strap, wherever the finger lands).
    if ((this.place as Place & { onTap?: (g: Game) => boolean }).onTap?.(this)) return;
    // Mechanisms first: a tap near one's prompt point.
    let best: Mech | null = null, bd = 70;
    for (const m of this.place.mechs) {
      if (m.on && !m.on()) continue;
      const p = m.at.clone().project(this.stage.camera), px = (p.x + 1) / 2 * r.width, py = (1 - p.y) / 2 * r.height;
      const d = Math.hypot(px - sx, (py - sy) * .6);
      if (d < bd) { bd = d; best = m; }
    }
    this.ray.setFromCamera(new THREE.Vector2(sx / r.width * 2 - 1, -(sy / r.height) * 2 + 1), this.stage.camera);
    const hit = new THREE.Vector3(), onLane = this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -this.place.lane.z), hit);
    // Then the thing itself: a tap anywhere on a toy, from its foot to its prompt, uses it. The floor stays a walk.
    if (!best && onLane && hit.y > .12) {
      let nd = 1;
      for (const m of this.place.mechs) {
        if (m.on && !m.on()) continue;
        const d = Math.abs(m.at.x - hit.x);
        if (d < nd && hit.y < m.at.y + .3) { nd = d; best = m; }
      }
    }
    if (best) {
      if (this.near === best) { this.useMech(best); return; }
      input.target = { x: best.x, z: 0 }; this.pendingUse = best; return;
    }
    if (onLane) {
      // A tap above his head is a jump; anywhere else on the scene, a walk.
      if (Math.abs(hit.x - this.hero.body.x) < .6 && hit.y > 1.6) { this.hero.jump(true); return; }
      input.target = { x: hit.x, z: 0 }; this.pendingUse = null;
    }
  }
  // B with nothing to put away: a shrug (a squash and a paper tick), not a hop.
  shrug() { if (this.busy) return; this.hero.squash.x = .9; this.hero.squash.kick(-2); sfx.scuff(); }
  update(dt: number) {
    if (this.freeze > 0) { this.freeze -= dt; return; }
    this.time += dt;
    input.poll();
    const p = this.place; if (!p) return;
    let move = { x: input.move.x, z: 0 };
    if (input.target && !this.busy) {
      const dx = input.target.x - this.hero.body.x;
      if (Math.abs(dx) < .12) { input.target = null; if (this.pendingUse && this.near === this.pendingUse) this.useMech(this.pendingUse); this.pendingUse = null; }
      else move = { x: Math.sign(dx) * Math.min(1, Math.abs(dx) * 1.5 + .25), z: 0 };
    }
    if (this.busy) move = { x: 0, z: 0 };
    if (!this.busy) this.hero.body.z = p.lane.z;
    this.hero.sway = this.busy || this.hero.hang ? { x: 0, y: 0 } : input.sway;
    const hits = this.hero.update(dt, move, input.held.A, { x0: p.lane.x0, x1: p.lane.x1, z0: p.lane.z, z1: p.lane.z }, p.solids);
    for (const h of hits) this.emit('hit', h);
    if (this.pendingUse && this.near === this.pendingUse && !input.target) { this.useMech(this.pendingUse); this.pendingUse = null; }
    if (this.nextLine && performance.now() >= this.lineEnds) { const l = this.nextLine; this.nextLine = null; this.say(l.text, l.ms); }
    this.trial?.update(dt);
    this.anims.update(dt);
    p.update(dt, this);
    // What is in reach: the nearest enabled mechanism.
    let near: Mech | null = null, nd = Infinity;
    if (!this.busy && !this.trial && !this.hero.hang) for (const m of p.mechs) {
      if (m.on && !m.on()) continue;
      const d = Math.abs(m.x - this.hero.body.x);
      if (d < (m.reach ?? 1.3) && d < nd) { nd = d; near = m; }
    }
    if (near !== this.near) { this.near = near; if (near) sfx.near(); }
    if (near) this.pins.show('prompt', `<div class="prompt">${input.source === 'touch' ? '<b class="tap"></b>' : '<b>A</b>'}${typeof near.label === 'string' ? near.label : near.label()}</div>`, near.at, near.hurry?.() ? 'pin hurry' : 'pin');
    else this.pins.hide('prompt');
    p.camera(this);
  }
  render(dt: number) {
    this.hero.render(dt);
    this.stage.update(dt);
    this.fx.update(dt, this.stage.camera);
    this.pins.update();
    this.shell.sync();
    this.stage.render();
  }
}
