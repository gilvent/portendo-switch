import { bedAt, master, tone, noise, useContext, withTag } from '../core/audio.ts';
import { sfx } from '../game/sfx.ts';

// The listening harness (dev only, not in the build). Plays each sound family and each beat of a recorded run through
// the game's own synth and master chain, and measures them offline: headless browsers have no speakers, so the levels
// are checked by numbers here and by ear on a laptop and a phone.
type Ev = { t: number; kind: string; tag: string; p?: Record<string, unknown>; id?: number; f?: number; q?: number; level?: number; pitch?: number };
const SR = 44100;

// The palette's ladder, in dB under the punch (the loudest short sound, and the signature).
type Item = { name: string; fam: string; play: () => void; target: number; len?: number };
const I = (fam: string, name: string, target: number, play: () => void, len = 1.2): Item => ({ fam, name, target, play, len });
export const FAMILIES: Item[] = [
  I('signature', 'punch', 0, () => sfx.punch()),
  I('signature', 'punch ★', 0, () => sfx.punch(true)),
  I('dock', 'whirr', -10, () => sfx.whirr()),
  I('dock', 'clack', -3, () => sfx.clack()),
  I('dock', 'whoosh', -7, () => sfx.whoosh(.8)),
  I('dock', 'ding', -7, () => sfx.ding()),
  I('train', 'lurch', -4, () => sfx.lurch(), 1.6),
  I('train', 'squeal', -6, () => sfx.squeal(), 1.4),
  I('train', 'doors', -5, () => sfx.doors()),
  I('brace', 'chime', -4, () => sfx.chime(), 1.4),
  I('brace', 'jingle (Blibli)', -5, () => sfx.jingle([659, 784, 988]), 1.4),
  I('ticks', 'tick', -11, () => sfx.tick()),
  I('ticks', 'tick (last second)', -8, () => sfx.tick(true)),
  I('reader', 'beep', -7, () => sfx.beep()),
  I('reader', 'deny', -6, () => sfx.deny()),
  I('paper', 'crumple', -4, () => sfx.crumple()),
  I('paper', 'paper', -8, () => sfx.paper()),
  I('paper', 'fold', -8, () => sfx.fold()),
  I('paper', 'card', -8, () => sfx.card()),
  I('paper', 'fwip', -10, () => sfx.fwip()),
  I('paper', 'land', -11, () => sfx.land(.5)),
  I('paper', 'jump', -13, () => sfx.jump()),
  I('paper', 'scuff', -16, () => sfx.scuff()),
  I('paper', 'step', -19, () => sfx.step()),
  I('toys', 'pop', -8, () => sfx.pop()),
  I('toys', 'bonk', -8, () => sfx.bonk(.5)),
  I('toys', 'grip', -9, () => sfx.grip()),
  I('toys', 'clap', -11, () => sfx.clap()),
  I('toys', 'relay', -11, () => sfx.relay()),
  I('toys', 'creak', -17, () => sfx.creak()),
  I('prompts', 'near', -17, () => sfx.near()),
  I('ending', 'home', -3, () => sfx.home(), 2.8)
];

// A biquad high-pass in JS (RBJ), run twice for 24 dB an octave: roughly what a phone speaker leaves.
function highpass(x: Float32Array, fc: number) {
  const w = 2 * Math.PI * fc / SR, al = Math.sin(w) / (2 * Math.SQRT1_2), cw = Math.cos(w);
  const b0 = (1 + cw) / 2, b1 = -(1 + cw), b2 = (1 + cw) / 2, a0 = 1 + al, a1 = -2 * cw, a2 = 1 - al;
  let y = x;
  for (let pass = 0; pass < 2; pass++) {
    const o = new Float32Array(y.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < y.length; i++) { const v = (b0 * y[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = y[i]; y2 = y1; y1 = v; o[i] = v; }
    y = o;
  }
  return y;
}
const db = (v: number) => (v > 1e-7 ? 20 * Math.log10(v) : -140);
// The loudest 100 ms window (RMS), and the peak.
function meter(x: Float32Array) {
  const W = Math.round(SR * .1), H = Math.round(W / 4); let best = 0, peak = 0;
  for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]));
  for (let s = 0; s + W <= x.length; s += H) { let e = 0; for (let i = s; i < s + W; i++) e += x[i] * x[i]; best = Math.max(best, e / W); }
  return { rms: db(Math.sqrt(best)), peak: db(peak) };
}
// Sounds start half a second in: the master compressor starts from rest and would duck anything at time zero.
const LEAD = .5;
async function render(len: number, schedule: () => void) {
  const c = new OfflineAudioContext(1, Math.ceil(SR * (len + LEAD)), SR), dest = master(c);
  void c.suspend(LEAD).then(() => { useContext(c, dest); try { schedule(); } finally { useContext(null); } void c.resume(); });
  return (await c.startRendering()).getChannelData(0).slice(Math.round(SR * LEAD));
}
export async function measureItem(it: Item) {
  const x = await render(it.len ?? 1.2, it.play);
  return { x, full: meter(x), phone: meter(highpass(x, 400)) };
}

// A recorded run: replay a window of its log, optionally only some tags.
export async function renderWindow(log: Ev[], t0: number, t1: number, only?: (tag: string) => boolean) {
  const len = t1 - t0 + 1.5;
  return render(len, () => {
    const beds = new Map<number, ReturnType<typeof bedAt>>();
    for (const e of log) {
      if (e.t > t1) break;
      if (only && !only(e.tag)) continue;
      const at = Math.max(0, e.t - t0);
      if (e.kind === 'bed') {
        if (!beds.has(e.id!)) beds.set(e.id!, bedAt(e.f!, e.q!, e.tag));
        beds.get(e.id!)!.set(at + LEAD, e.level!, e.pitch!);
      } else if (e.t >= t0 && (e.kind === 'tone' || e.kind === 'noise')) {
        const p = { ...e.p, at: at + ((e.p!.at as number) ?? 0) };
        withTag(e.tag, () => (e.kind === 'tone' ? tone(p as Parameters<typeof tone>[0]) : noise(p as Parameters<typeof noise>[0])))();
      }
    }
    // A bed with no event after t1 would ring to the end of the buffer: let it fall away after the window.
    for (const b of beds.values()) b.set(t1 - t0 + LEAD, 0, 1);
  });
}
export function beatsOf(log: Ev[]) {
  const marks = log.filter(e => e.kind === 'mark' && e.tag.startsWith('beat:'));
  const end = log.length ? log[log.length - 1].t : 0;
  return marks.map((m, i) => ({ name: m.tag.slice(5), t0: m.t, t1: Math.min((marks[i + 1]?.t ?? end) , m.t + 30) }));
}
export async function measureBeat(log: Ev[], b: { name: string; t0: number; t1: number }) {
  const x = await renderWindow(log, b.t0, b.t1);
  const tags = [...new Set(log.filter(e => e.t >= b.t0 && e.t <= b.t1 && e.kind !== 'mark').map(e => e.tag))];
  const parts: { tag: string; rms: number; phone: number }[] = [];
  for (const tag of tags) { const y = await renderWindow(log, b.t0, b.t1, t => t === tag); parts.push({ tag, rms: meter(y).rms, phone: meter(highpass(y, 400)).rms }); }
  parts.sort((a, b2) => b2.rms - a.rms);
  return { x, full: meter(x), phone: meter(highpass(x, 400)), parts };
}

// Everything at once, for the scripted check (tests/listen.mjs).
export async function measureAll(log: Ev[] = []) {
  const ref = (await measureItem(FAMILIES[0])).full.rms;
  const fam = [];
  for (const it of FAMILIES) { const m = await measureItem(it); fam.push({ fam: it.fam, name: it.name, rms: +(m.full.rms - ref).toFixed(1), peak: +m.full.peak.toFixed(1), phoneDrop: +(m.full.rms - m.phone.rms).toFixed(1), target: it.target, off: +(m.full.rms - ref - it.target).toFixed(1) }); }
  const beats = [];
  for (const b of beatsOf(log)) { const m = await measureBeat(log, b); beats.push({ name: b.name, secs: +(b.t1 - b.t0).toFixed(1), rms: +(m.full.rms - ref).toFixed(1), peak: +m.full.peak.toFixed(1), phoneDrop: +(m.full.rms - m.phone.rms).toFixed(1), parts: m.parts.slice(0, 8).map(p => ({ tag: p.tag, rms: +(p.rms - ref).toFixed(1), phoneDrop: +(p.rms - p.phone).toFixed(1) })) }); }
  return { refDb: +ref.toFixed(1), fam, beats };
}
(window as unknown as { __listen: unknown }).__listen = { measureAll, FAMILIES };

// The page.
let live: AudioContext | null = null, playing: AudioBufferSourceNode[] = [];
const phoneOn = () => (document.getElementById('phone') as HTMLInputElement | null)?.checked;
function play(x: Float32Array, when = 0) {
  live ??= new AudioContext();
  const y = phoneOn() ? highpass(x, 400) : x;
  const buf = live.createBuffer(1, y.length, SR); buf.copyToChannel(y as Float32Array<ArrayBuffer>, 0);
  const s = live.createBufferSource(); s.buffer = buf; s.connect(live.destination); s.start(live.currentTime + when); playing.push(s);
  return y.length / SR;
}
const fmt = (v: number) => (v > 0 ? '+' : '') + v.toFixed(1);
async function page() {
  const famT = document.getElementById('fam'), beatT = document.getElementById('beat');
  if (!famT || !beatT) return;
  let log: Ev[] = [];
  try { const r = await fetch('./src/dev/beats.json'); if (r.ok) log = await r.json(); } catch { /* no run recorded yet */ }
  const r = await measureAll(log);
  const items = new Map<string, Float32Array>();
  famT.innerHTML = `<tr><th>Family</th><th>Sound</th><th class="n">Level vs punch</th><th class="n">Target</th><th class="n">Off by</th><th class="n">Phone loses</th><th></th></tr>` +
    r.fam.map((f, i) => `<tr><td>${f.fam}</td><td>${f.name}</td><td class="n">${fmt(f.rms)} dB</td><td class="n">${fmt(f.target)}</td><td class="n ${Math.abs(f.off) > 3 ? 'warn' : ''}">${fmt(f.off)}</td><td class="n ${f.phoneDrop > 10 ? 'warn' : ''}">${f.phoneDrop.toFixed(1)} dB</td><td><button data-f="${i}">Play</button></td></tr>`).join('');
  for (const it of FAMILIES) items.set(it.name, (await measureItem(it)).x);
  famT.addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-f]'); if (b) play(items.get(FAMILIES[+b.dataset.f!].name)!); });
  const beats = beatsOf(log), bx: Float32Array[] = [];
  for (const b of beats) bx.push(await renderWindow(log, b.t0, b.t1));
  beatT.innerHTML = beats.length ? `<tr><th>Beat</th><th class="n">Length</th><th class="n">Level vs punch</th><th class="n">Phone loses</th><th>Loudest parts (dB vs punch)</th><th></th></tr>` +
    r.beats.map((b, i) => `<tr><td>${b.name}</td><td class="n">${b.secs} s</td><td class="n">${fmt(b.rms)} dB</td><td class="n">${b.phoneDrop.toFixed(1)} dB</td><td>${b.parts.map(p => `${p.tag} ${fmt(p.rms)}`).join(' · ')}</td><td><button data-b="${i}">Play</button></td></tr>`).join('')
    : '<tr><td>No run recorded yet. Run <code>node tests/listen.mjs</code>.</td></tr>';
  beatT.addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-b]'); if (b) play(bx[+b.dataset.b!]); });
  document.getElementById('all-fam')!.onclick = () => { let t = 0; for (const it of FAMILIES) t += Math.min(1.6, play(items.get(it.name)!, t)) + .2; };
  document.getElementById('all-beat')!.onclick = () => { let t = 0; for (const x of bx) t += play(x, t) + .6; };
  document.getElementById('stop')!.onclick = () => { playing.forEach(s => { try { s.stop(); } catch { /* done */ } }); playing = []; };
}
void page();
