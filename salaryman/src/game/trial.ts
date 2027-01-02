import type { Game } from './game.ts';
import { input, type Button } from '../core/input.ts';
import { sfx } from './sfx.ts';
import './trial.css';

// A toy that can be lost. Pressing A on it starts the trial: he takes his place, the buttons come up at the screen's
// bottom corners as the two halves of a Joy-Con, and the toy asks for presses until it is won or lost. Two buttons: X
// is the left hand and A the right (also ← →, or a tap on that half of the screen). Four: X over Y, A over B. The
// buttons say which they are and never what they do. Nothing is timed until he has begun.
export type Pad = 'X' | 'Y' | 'A' | 'B';
export const PADS: readonly Pad[] = ['X', 'Y', 'A', 'B'];

export class Trial {
  // What the toy is waiting for right now, and whether it is held down, comes round on a beat, or must be let go by surprise: read by the tests, shown to nobody.
  want: Pad | null = null; hold = false; beat = false; sudden = false;
  // Where the camera looks while it lasts, when he and the toy are not enough.
  look: number | null = null;
  private el: HTMLElement; private pads = new Map<Pad, HTMLElement>();
  private waiting: { left: number; done: (b: Pad | null) => void } | null = null;
  private fresh = new Set<Button>();
  private walk: { from: number; to: number; t: number } | null = null;
  constructor(private g: Game, readonly count: 2 | 4, stand?: number) {
    this.el = document.createElement('div'); this.el.className = 'trial'; this.el.dataset.testid = 'trial'; this.el.dataset.count = String(count);
    this.el.innerHTML = (count === 2 ? [['X'], ['A']] : [['X', 'Y'], ['A', 'B']]).map(h => `<div>${h.map(b => `<button tabindex="-1" class="tp tp-${b}" data-pad="${b}" aria-label="${b}">${b}</button>`).join('')}</div>`).join('');
    this.el.querySelectorAll<HTMLElement>('.tp').forEach(b => {
      const id = b.dataset.pad as Pad; this.pads.set(id, b);
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); input.source = 'touch'; input.press(id); });
      for (const ev of ['pointerup', 'pointercancel'] as const) b.addEventListener(ev, () => input.release(id));
    });
    g.shell.screen.appendChild(this.el);
    input.pads = count; input.target = null;
    g.hero.release(); g.hero.frozen = true; g.hero.body.vx = 0;
    if (stand != null) this.walk = { from: g.hero.body.x, to: stand, t: 0 };
  }
  // The next press, or null when `ms` runs out. A press that comes while nothing is asked for is lost.
  next(ms = Infinity, want: Pad | null = null) { this.want = want; return new Promise<Pad | null>(done => (this.waiting = { left: ms, done })); }
  press(b: Button) {
    this.fresh.add(b);
    if (!this.pads.has(b as Pad)) return;
    const w = this.waiting; if (w) { this.waiting = null; this.want = null; w.done(b as Pad); }
  }
  // Held since the trial began (the press that started it does not count).
  held(b: Pad) { return this.fresh.has(b) && input.held[b]; }
  // A button lights up by itself: the toy is showing him something.
  flash(b: Pad, on: boolean) { this.pads.get(b)!.classList.toggle('lit', on); }
  update(dt: number) {
    if (this.walk) { const w = this.walk; w.t = Math.min(1, w.t + dt / .2); this.g.hero.body.x = w.from + (w.to - w.from) * w.t; if (w.t >= 1) { this.walk = null; this.g.hero.turn(1); } }
    const w = this.waiting; if (w) { w.left -= dt * 1000; if (w.left <= 0) { this.waiting = null; this.want = null; w.done(null); } }
    for (const [b, el] of this.pads) el.classList.toggle('down', input.held[b]);
  }
  end() {
    if (this.g.trial !== this) return;
    this.g.trial = null; input.pads = 0; this.waiting = null; this.g.hero.frozen = false; this.g.settleHands(); sfx.scuff();
    for (const b of PADS) input.release(b);
    this.el.classList.add('out'); setTimeout(() => this.el.remove(), 200);
  }
}
