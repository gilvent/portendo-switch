// One set of verbs, whatever the hands are on: keyboard, a gamepad, the on-screen console, or a finger on the scene.
// Rules read `move`, `a`, `b`; `sway` is the right stick (free juice: he tips and stretches by hand); the console reads `held` to press its own buttons down so a player sees their hands.
export type Button = 'A' | 'B' | 'X' | 'Y' | 'UP' | 'DOWN';
export type Source = 'keys' | 'pad' | 'touch';
const MOVE: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1]
};
const BTN: Record<string, Button> = { Space: 'A', Enter: 'A', KeyZ: 'A', KeyJ: 'A', Escape: 'B', KeyK: 'B', Backspace: 'B', KeyX: 'X', KeyL: 'X', KeyC: 'Y', KeyY: 'Y', ArrowUp: 'UP', KeyW: 'UP', ArrowDown: 'DOWN', KeyS: 'DOWN' };
// The right stick on keys: Q and E tip him, R and F stretch and slouch.
const SWAY: Record<string, [number, number]> = { KeyQ: [-1, 0], KeyE: [1, 0], KeyR: [0, -1], KeyF: [0, 1] };

export class Input {
  move = { x: 0, z: 0 };
  held = { A: false, B: false, X: false, Y: false, UP: false, DOWN: false };
  sway = { x: 0, y: 0 };
  // A phone starts as touch, so the board's first words name a tap, not an arrow key.
  source: Source = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys';
  // A finger on the scene: walk toward this point on the floor until reached or overridden.
  target: { x: number; z: number } | null = null;
  private keys = new Set<string>();
  private edges: Button[] = [];
  private stick = { x: 0, z: 0 };
  private stick2 = { x: 0, y: 0 };
  private padPrev = { A: false, B: false, X: false, Y: false, UP: false, DOWN: false };
  private listeners: ((b: Button) => void)[] = [];
  enabled = true;
  // While a toy is a trial (2 or 4 buttons up), the letters on the buttons are the letters on the keys, the arrows are
  // the two hands of a two-button one, and nothing walks him.
  pads: 0 | 2 | 4 = 0;
  private downs = new Map<string, Button>();
  private padKey(e: KeyboardEvent): Button | undefined {
    const l = e.key.toUpperCase();
    if (l === 'X' || l === 'Y' || l === 'A' || l === 'B') return l;
    if (this.pads === 2 && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) return e.code === 'ArrowLeft' ? 'X' : 'A';
    return MOVE[e.code] ? undefined : BTN[e.code];
  }

  constructor() {
    addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement)?.closest?.('input,textarea')) return;
      // On a focused link or button (the card at the end), Enter and Space do what they do on the web.
      if ((e.code === 'Enter' || e.code === 'Space') && (e.target as HTMLElement)?.closest?.('a,button')) return;
      if (this.pads) {
        const b = this.padKey(e); if (!b) return;
        e.preventDefault(); this.source = 'keys'; if (!e.repeat) { this.downs.set(e.code, b); this.press(b); } return;
      }
      const b = BTN[e.code];
      if (MOVE[e.code] || b || SWAY[e.code]) e.preventDefault();
      if (SWAY[e.code]) { this.keys.add(e.code); return; }
      this.source = 'keys';
      if (b && !e.repeat) this.press(b);
      if (b && b !== 'UP' && b !== 'DOWN') return;
      if (MOVE[e.code]) { this.keys.add(e.code); this.target = null; }
    });
    addEventListener('keyup', e => { const b = this.downs.get(e.code) ?? BTN[e.code]; this.downs.delete(e.code); if (b) this.release(b); this.keys.delete(e.code); });
    addEventListener('blur', () => { this.keys.clear(); this.held = { A: false, B: false, X: false, Y: false, UP: false, DOWN: false }; this.stick = { x: 0, z: 0 }; this.stick2 = { x: 0, y: 0 }; });
  }
  onPress(f: (b: Button) => void) { this.listeners.push(f); }
  press(b: Button) { if (this.held[b]) return; this.held[b] = true; this.edges.push(b); this.listeners.forEach(f => f(b)); }
  release(b: Button) { this.held[b] = false; }
  setStick2(x: number, y: number) { this.stick2 = { x, y }; if (x || y) this.source = 'touch'; }
  setStick(x: number, z: number) { this.stick = { x, z }; if (x || z) { this.target = null; this.source = 'touch'; } }
  // Read once per step. Returns the buttons pressed since the last read.
  poll(): Button[] {
    let x = 0, z = 0;
    let sx = this.stick2.x, sy = this.stick2.y;
    for (const k of this.keys) { if (SWAY[k]) { sx += SWAY[k][0]; sy += SWAY[k][1]; continue; } x += MOVE[k][0]; z += MOVE[k][1]; }
    x += this.stick.x; z += this.stick.z;
    for (const p of navigator.getGamepads?.() ?? []) {
      if (!p) continue;
      const ax = Math.abs(p.axes[0]) > .25 ? p.axes[0] : 0, az = Math.abs(p.axes[1]) > .25 ? p.axes[1] : 0;
      const dx = (p.buttons[15]?.pressed ? 1 : 0) - (p.buttons[14]?.pressed ? 1 : 0), dz = (p.buttons[13]?.pressed ? 1 : 0) - (p.buttons[12]?.pressed ? 1 : 0);
      if (ax || az || dx || dz) { this.source = 'pad'; this.target = null; }
      x += ax + dx; z += az + dz;
      const rx = Math.abs(p.axes[2] ?? 0) > .25 ? p.axes[2] : 0, ry = Math.abs(p.axes[3] ?? 0) > .25 ? p.axes[3] : 0;
      sx += rx; sy += ry;
      const now = { A: !!p.buttons[0]?.pressed, B: !!p.buttons[1]?.pressed, X: !!p.buttons[2]?.pressed, Y: !!p.buttons[3]?.pressed, UP: !!p.buttons[12]?.pressed || p.axes[1] < -.6, DOWN: !!p.buttons[13]?.pressed || p.axes[1] > .6 };
      for (const k of ['A', 'B', 'X', 'Y', 'UP', 'DOWN'] as const) {
        if (now[k] && !this.padPrev[k]) { this.source = 'pad'; this.press(k); } else if (!now[k] && this.padPrev[k]) this.release(k);
      }
      this.padPrev = now;
    }
    this.sway = { x: Math.max(-1, Math.min(1, sx)), y: Math.max(-1, Math.min(1, sy)) };
    const len = Math.hypot(x, z);
    this.move = len > 1 ? { x: x / len, z: z / len } : { x, z };
    const out = this.enabled ? this.edges : [];
    this.edges = [];
    if (!this.enabled) { this.move = { x: 0, z: 0 }; this.sway = { x: 0, y: 0 }; }
    return out;
  }
}
export const input = new Input();
(window as unknown as { __input: Input }).__input = input;
