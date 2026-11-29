// Every sound is synthesised: no samples to load, and each can be pitched by how hard the thing was hit. Nothing plays
// until the player has pressed something; one switch mutes it all. Phones also buzz for the heavy answers.
type Tone = { f: number; to?: number; d: number; type?: OscillatorType; v?: number; at?: number };
type Noise = { d: number; f: number; to?: number; q?: number; v?: number; at?: number; type?: BiquadFilterType };
let ctx: AudioContext | null = null, out: GainNode | null = null, noiseBuf: AudioBuffer | null = null;
let muted = (() => { try { return localStorage.getItem('ps-mute') === '1'; } catch { return false; } })();

// The listening harness (dev only). With ?rec in the URL every sound the game asks for is written down with its time
// and a tag (the sfx entry that asked, or the place for a scene's own sounds), so a run can be replayed and measured
// offline. Headless browsers have no speakers; this is how the levels get heard.
type Ev = { t: number; kind: 'tone' | 'noise'; tag: string; p: Tone | Noise } | { t: number; kind: 'bed'; tag: string; id: number; f: number; q: number; level: number; pitch: number } | { t: number; kind: 'mark'; tag: string };
export const rec: { on: boolean; log: Ev[] } = { on: typeof location !== 'undefined' && /[?&]rec\b/.test(location.search), log: [] };
let curTag = '';
// The mix: a level trim per tag (an sfx entry, a bed, or a place's own sounds), in decibels. Levels are balanced here,
// never by moving a sound's timing. Filled by src/game/mix.ts.
export const mix: Record<string, number> = {};
const trim = (tag: string) => 10 ** ((mix[tag] ?? 0) / 20);
const where = () => (globalThis as unknown as { __game?: { place?: { id: string } } }).__game?.place?.id ?? '';
const tagNow = () => curTag || `scene:${where()}`;
const clock = () => performance.now() / 1000;
export function withTag<A extends unknown[], R>(name: string, f: (...a: A) => R) { return (...a: A): R => { const prev = curTag; curTag = name; try { return f(...a); } finally { curTag = prev; } }; }
export const mark = (name: string) => { if (rec.on) rec.log.push({ t: clock(), kind: 'mark', tag: name }); };
// Offline rendering: point the synth at another context (an OfflineAudioContext) and back.
let forced = false;
export function useContext(c: BaseAudioContext | null, dest?: AudioNode) {
  if (!c) { forced = false; ctx = null; out = null; noiseBuf = null; return; }
  forced = true; ctx = c as AudioContext; out = dest as GainNode;
  noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
// The master chain, shared by the live context and offline renders, so both are heard the same way.
export const MASTER = .22;
export function master(c: BaseAudioContext) { const g = c.createGain(); g.gain.value = MASTER; const comp = c.createDynamicsCompressor(); g.connect(comp).connect(c.destination); return g; }
// A bed, offline: the same filter and loudness moves, but scheduled at times rather than set each frame.
export function bedAt(f: number, q: number, tag: string) {
  const c = ctx!, src = c.createBufferSource(), flt = c.createBiquadFilter(), g = c.createGain();
  src.buffer = noiseBuf; src.loop = true; flt.type = 'lowpass'; flt.Q.value = q; flt.frequency.value = f; g.gain.value = 0;
  src.connect(flt).connect(g).connect(out!); src.start();
  return { set(t: number, level: number, pitch: number) { g.gain.setTargetAtTime(Math.max(0, level) * trim(tag), t, .08); flt.frequency.setTargetAtTime(f * pitch, t, .08); } };
}

function ready() {
  if (forced) return ctx;
  if (muted || typeof AudioContext === 'undefined') return null;
  if (!navigator.userActivation?.hasBeenActive) return null;
  if (!ctx) {
    ctx = new AudioContext(); out = master(ctx);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}
export function tone({ f, to, d, type = 'triangle', v = .5, at = 0 }: Tone) {
  if (rec.on && !forced) rec.log.push({ t: clock(), kind: 'tone', tag: tagNow(), p: { f, to, d, type, v, at } });
  const c = ready(); if (!c || !out) return;
  v *= trim(tagNow());
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(g).connect(out); o.start(t); o.stop(t + d + .03);
}
export function noise({ d, f, to, q = 1, v = .5, at = 0, type = 'bandpass' }: Noise) {
  if (rec.on && !forced) rec.log.push({ t: clock(), kind: 'noise', tag: tagNow(), p: { d, f, to, q, v, at, type } });
  const c = ready(); if (!c || !out || !noiseBuf) return;
  v *= trim(tagNow());
  const n = c.createBufferSource(), flt = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + at;
  n.buffer = noiseBuf; n.loop = true; flt.type = type; flt.Q.value = q; flt.frequency.setValueAtTime(f, t); if (to) flt.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.02, d / 3)); g.gain.exponentialRampToValueAtTime(.001, t + d);
  n.connect(flt).connect(g).connect(out); n.start(t, Math.random()); n.stop(t + d + .03);
}
// A held sound whose loudness and pitch the game sets every frame (the train's rumble).
let beds = 0;
export function bed(f: number, q = .8, name?: string) {
  const id = beds++, tag = name ?? tagNow(); let last = { level: -1, pitch: -1, t: 0 };
  let src: AudioBufferSourceNode | null = null, flt: BiquadFilterNode | null = null, g: GainNode | null = null;
  return {
    set(level: number, pitch = 1) {
      if (rec.on && !forced) { const t = clock(); if (Math.abs(level - last.level) > .004 || Math.abs(pitch - last.pitch) > .02 || t - last.t > .5) { last = { level, pitch, t }; rec.log.push({ t, kind: 'bed', tag, id, f, q, level, pitch }); } }
      const c = ready(); if (!c || !out || !noiseBuf) return;
      if (!src) { src = c.createBufferSource(); src.buffer = noiseBuf; src.loop = true; flt = c.createBiquadFilter(); flt.type = 'lowpass'; flt.Q.value = q; g = c.createGain(); g.gain.value = 0; src.connect(flt).connect(g).connect(out); src.start(); }
      g!.gain.setTargetAtTime(Math.max(0, level) * trim(tag), c.currentTime, .08); flt!.frequency.setTargetAtTime(f * pitch, c.currentTime, .08);
    }
  };
}
// Haptics are the second channel when the sound is off, so mute does not silence them. Rate-limited: a buzz within
// 60 ms of the last is dropped unless it is longer. (iOS Safari has none; never the only channel.)
let lastBuzz = 0, lastLen = 0;
export const buzz = (ms: number | number[]) => {
  const now = performance.now(), len = Array.isArray(ms) ? ms.reduce((a, b) => a + b, 0) : ms;
  if (now - lastBuzz < 60 && len <= lastLen) return;
  lastBuzz = now; lastLen = len;
  try { navigator.vibrate?.(ms); } catch { /* not a phone */ }
};
export const isMuted = () => muted;
export function setMuted(m: boolean) { muted = m; try { localStorage.setItem('ps-mute', m ? '1' : '0'); } catch { /* private window */ } if (out && !forced) out.gain.value = m ? 0 : MASTER; }
