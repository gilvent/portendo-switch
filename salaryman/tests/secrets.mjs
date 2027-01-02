// The cat under Moperty's street lamp, the clock stepped by hand: a player who walks straight past, one who stops when its
// ears go up (330 ms, give or take 70), one who reacts late (520 ms); and whether it comes back once scared. Then every toy
// is ended with the thumbs still going, to see that a leftover press opens nothing. `node tests/secrets.mjs [url]`
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const URL = process.argv[2] ?? 'http://localhost:5180/', bad = [];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [at, viewport] of [['moperty', { width: 320, height: 180 }], ['moperty', { width: 195, height: 422 }], ['blibli', { width: 320, height: 180 }]]) {
  const p = await b.newPage({ viewport }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`${URL}?at=${at}`); await p.waitForFunction(() => window.__game?.place && !window.__game.busy);
  const out = await p.evaluate(async at => {
    const G = window.__game, I = window.__input, DT = 1 / 60; window.requestAnimationFrame = () => 0;
    const step = async () => { G.freeze = 0; G.update(DT); for (let i = 0; i < 6; i++) await null; };
    const secs = async (s, f = () => {}) => { for (let t = 0; t < s; t += DT) { f(t); await step(); } };
    const fresh = async () => { I.setStick(0, 0); G.busy = false; await G.go(window.__scene(), null, false); G.save.holes = []; };
    const won = () => G.save.holes.includes('moperty/cat'), r = {};
    if (at === 'moperty') {
      const sneak = async ms => {
        G.hero.place(33, 0, 1); await secs(Math.random() * 2); let held = false, see = [];
        for (let t = 0; t < 30 && !won(); t += DT) {
          const mood = G.place.cat(); see.push(mood); const seen = see[Math.max(0, see.length - 1 - Math.round((ms + (Math.random() - .5) * .14) / DT))];
          if (mood === 'gone') return false;
          const d = 45 - G.hero.body.x; held = d > 7 || seen === 'away'; I.setStick(held ? Math.sign(d) : 0, 0); await step();
        }
        return won();
      };
      const walk = async () => { G.hero.place(33, 0, 1); await secs(Math.random() * 2); I.setStick(1, 0); await secs(4.5); return won(); };
      for (const [n, f] of [['walks past', walk], ['stops at the ears', () => sneak(.33)], ['stops late', () => sneak(.52)]]) { let w = 0; for (let k = 0; k < 30; k++) { await fresh(); w += await f(); } r[n] = Math.round(w / 30 * 100) + '%'; }
      await fresh(); while (G.place.cat() !== 'gone') { G.hero.place(41, 0, 1); I.setStick(1, 0); await secs(.3); if (won()) { await fresh(); } }
      I.setStick(0, 0); G.hero.place(36, 0, 1); await secs(4.5); r['comes back'] = G.place.cat() !== 'gone';
    }
    // Leftover presses: the trial ends, the thumbs go on for two seconds.
    const ids = G.place.mechs.filter(m => m.id !== 'visit' && m.id !== 'back').map(m => m.id), opened = [];
    for (const id of ids) for (const key of ['X', 'Y', 'A', 'B']) {
      await fresh(); const m = G.place.mechs.find(x => x.id === id); G.hero.place(m.x, 0, 1); await secs(.3); G.useMech(m); await secs(.5); G.trial.end();
      let heard = 0; const f = e => { if (['ticket', 'contact', 'back'].includes(e)) heard++; }; G.listeners.add(f);
      await secs(2, t => { if (Math.floor(t * 6) !== Math.floor((t - DT) * 6)) { I.press(key); I.release(key); } }); G.listeners.delete(f);
      if (heard || G.trial || !G.hero.body.ground) opened.push(`${id}+${key}`);
      await secs(1); I.press('X'); I.release('X'); G.trial?.end();
    }
    r.leftover = opened.join(' ') || 'nothing'; return r;
  }, at);
  console.log(at, viewport.width > viewport.height ? 'wide' : 'phone', out, errs); bad.push(...errs); if (out.leftover !== 'nothing' || out['comes back'] === false || parseInt(out['walks past']) > 20 || parseInt(out['stops at the ears'] ?? 100) < 60) bad.push(at);
  await p.close();
}
await b.close();
if (bad.length) { console.log('FAILED', bad.join(', ')); process.exit(1); }
