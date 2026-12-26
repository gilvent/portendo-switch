// The pace of a stop: how long each toy's show runs against the walk to the next one, and whether anything goes off
// without being asked. The clock is stepped by hand. `node tests/pace.mjs [url]`
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const URL = process.argv[2] ?? 'http://localhost:5180/';
const bad = [];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
await Promise.all(['blibli', 'moperty'].map(async at => {
  const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`${URL}?at=${at}`); await p.waitForFunction(() => window.__game?.place && !window.__game.busy);
  const out = await p.evaluate(async () => {
    const G = window.__game, DT = 1 / 60, WALK = 4.4;
    window.requestAnimationFrame = () => 0;                   // the page's own loop stops; the test turns the crank
    const step = async () => { G.freeze = 0; G.update(DT); await null; await null; await null; };
    const run = async (f, max = 20) => { let t = 0; while (t < max && f()) { await step(); t += DT; } return t; };
    // Walk the whole stop with nothing pressed: what happens by itself?
    const I = window.__input; I.setStick(1, 0);
    await run(() => G.hero.body.x < G.place.lane.x1 - 1, 40); I.setStick(0, 0); await run(() => true, 4);
    const unasked = G.save.holes.slice();
    const toys = G.place.mechs.filter(m => m.id !== 'visit' && m.id !== 'back').sort((a, z) => a.x - z.x), stand = G.place.mechs.find(m => m.id === 'visit').x;
    const rows = [];
    for (let i = 0; i < toys.length; i++) {
      const m = toys[i]; G.hero.place(m.x, 0, 1); await run(() => true, .5); await run(() => m.on && !m.on());
      G.useMech(m); await step();
      // The show: until the toy can be used again, or he has his body back, whichever is later.
      const show = await run(() => (m.on && !m.on() && !(m.id === 'till' && G.save.parcels.length)) || G.hero.frozen);
      const walk = ((toys[i + 1]?.x ?? stand) - m.x) / WALK;
      rows.push({ toy: m.id, show: +show.toFixed(2), walkToNext: +walk.toFixed(2), ratio: +(walk / Math.max(.01, show)).toFixed(2) });
    }
    return { unasked, rows };
  });
  console.log(at, 'goes off unasked:', out.unasked.join(', ') || 'nothing', errs); console.table(out.rows);
  bad.push(...out.unasked, ...out.rows.filter(r => r.ratio < 1.25).map(r => r.toy), ...errs);
}));
await b.close();
// Every show must be over well before he can reach the next toy, and nothing may go off without a press.
if (bad.length) { console.log('too long or unasked:', bad.join(', ')); process.exit(1); }
