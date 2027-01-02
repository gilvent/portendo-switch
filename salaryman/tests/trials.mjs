// Every toy that can be lost, played many times by four kinds of player, the clock stepped by hand: one who knows the
// rule and has a person's hands (330 ms, give or take 70), a slow one (520 ms), one who only mashes, and one who never
// presses again. Reports how often each wins and what a loss leaves. `node tests/trials.mjs [url] [runs]`
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const URL = process.argv[2] ?? 'http://localhost:5180/', RUNS = +(process.argv[3] ?? 12);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const bad = [];
for (const at of ['blibli', 'moperty']) {
  const p = await b.newPage({ viewport: { width: 320, height: 180 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`${URL}?at=${at}`); await p.waitForFunction(() => window.__game?.place && !window.__game.busy);
  const rows = await p.evaluate(async RUNS => {
    const G = window.__game, I = window.__input, DT = 1 / 60;
    window.requestAnimationFrame = () => 0;
    const step = async () => { G.freeze = 0; G.update(DT); for (let i = 0; i < 6; i++) await null; };
    const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
    const ids = G.place.mechs.filter(m => m.id !== 'visit' && m.id !== 'back').map(m => m.id);
    const players = {
      person: () => human(.33, .07), slow: () => human(.52, .08),
      masher: () => { let t = 0, on = null; return () => { t += DT; if (on) { I.release(on); on = null; } if (t > .14) { t = 0; const P = G.trial.count === 2 ? ['X', 'A'] : ['X', 'Y', 'A', 'B']; on = P[Math.floor(Math.random() * P.length)]; I.press(on); } }; },
      idle: () => () => {}
    };
    // Sees what is wanted a reaction late; a hold is let go, and a beat is met, a hand's
    // error away from the mark, not a whole reaction.
    function human(ms, sd) {
      let key = null, due = 0, down = null, up = 0, seen = null;
      return () => {
        const T = G.trial, w = T.want;
        if (T.hold) { if (down && w !== down) { if (up <= 0) up = T.sudden ? ms + gauss() * sd : Math.max(DT, .06 + gauss() * sd); up -= DT; if (up <= DT) { I.release(down); down = null; up = 0; } } else if (!down && w) { due = key === w ? due - DT : ms; key = w; if (due <= 0 || !T.sudden) { down = w; key = null; I.press(w); } } return; }
        if (down) { I.release(down); down = null; }
        if (w !== seen) { seen = w; if (w) { key = w; due = T.beat ? .115 + gauss() * sd * 1.5 : ms + gauss() * sd; } }
        if (key) { due -= DT; if (due <= 0) { down = key; key = null; seen = null; I.press(down); } }
      };
    }
    const out = [];
    // A fresh stop each run, the way coming back on the train makes one.
    const fresh = async () => { G.busy = false; const n = window.__scene(); await G.go(n, null, false); };
    for (const id of ids) {
      const r = { toy: id };
      for (const [who, make] of Object.entries(players)) {
        let won = 0, secs = 0, again = null, n = who === 'idle' ? 1 : RUNS;
        for (let k = 0; k < n; k++) {
          await fresh(); G.save.holes = [];
          const m = G.place.mechs.find(x => x.id === id); G.hero.place(m.x, 0, 1); for (let i = 0; i < 20; i++) await step();
          G.useMech(m); const play = make(); let t = 0;
          while (G.trial && t < 25) { play(); await step(); t += DT; }
          for (const b of ['X', 'Y', 'A', 'B']) I.release(b);
          if (G.trial) { r[who] = 'waits'; G.trial.end(); break; }
          for (let i = 0; i < 180; i++) await step();
          const w = G.save.holes.some(h => h.endsWith('/' + id)); won += w; secs += t;
          if (!w) again = m.on(); else if (m.on()) r.bug = 'can be won twice';
        }
        r[who] ??= `${Math.round(won / n * 100)}%`; if (who === 'person') r.secs = +(secs / n).toFixed(1);
        if (again !== null) r.retry = again ? 'yes' : 'no';
      }
      out.push(r);
    }
    return out;
  }, RUNS);
  console.log(at, errs); console.table(rows);
  bad.push(...errs, ...rows.filter(r => r.bug || r.person === '0%' || r.masher === '100%').map(r => r.toy));
  await p.close();
}
await b.close();
if (bad.length) { console.log('FAILED', bad.join(', ')); process.exit(1); }
