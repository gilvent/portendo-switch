// The strap's second step, measured: press A at each moment around the stop, from three places in the car, and see who
// lands at the doors; then a masher at several rates, and a stop left unvisited. The game's clock is stepped by hand,
// so it runs in seconds and gives the same numbers each time. `node tests/strap.mjs [url]`
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const URL = process.argv[2] ?? 'http://localhost:5180/';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 640, height: 360 } });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(URL + '?at=car&next=1'); await p.waitForFunction(() => window.__game?.place && !window.__game.busy);
const out = await p.evaluate(() => {
  const G = window.__game, I = window.__input, car = G.place, S = car.sim, DT = 1 / 60;
  window.requestAnimationFrame = () => 0;                     // the page's own loop stops; the test turns the crank
  car.mechs[0].use = () => {};                                // getting off would leave the car
  const press = () => { I.press('A'); I.release('A'); };
  const begin = (x, next = 1) => { car.exit(G); G.save.next = next; G.save.landings = 0; G.save.holds = 1; G.save.firstStop = true; G.save.visited = ['blibli']; G.hero.hang = null; G.freeze = 0; car.enter(G, 'stop'); G.hero.place(x, .1, 1); };
  const until = (f, each = () => {}, max = 40) => { let t = 0; while (t < max && !f()) { each(t); G.update(DT); G.freeze = 0; t += DT; } return t; };
  const settle = () => { let t = 0; until(() => (t += DT) > 1.5); };
  // One press, `at` seconds from the stop (negative: before it).
  const one = (x, at) => {
    begin(x); until(() => S.phase === 'cruise'); G.hero.place(x, .1, 1); until(() => S.phase === 'warn'); press(); const held = !!G.hero.hang;
    let since = -1; const left = () => (S.phase === 'brake' ? -S.v / (3.2 * 1.1) : S.phase === 'stand' ? S.t : -9);
    until(() => S.phase !== 'warn' && left() >= at); press(); settle();
    return { held, landed: G.save.landings, x: +G.hero.body.x.toFixed(2), near: G.near?.id ?? null };
  };
  const timing = {};
  for (const x of [-6, -2, 5]) timing[x] = [-.9, -.7, -.5, -.4, -.2, 0, .2, .28, .4].map(at => { const r = one(x, at); return `${at}s ${r.held ? '' : 'NOT HELD '}${r.landed ? 'lands' : 'drops'} x ${r.x}${r.near ? ' ' + r.near : ''}`; });
  // Mashing A through the whole ride, at different rates and phases.
  const mash = {};
  for (const hz of [2, 3, 5, 8]) { let n = 0, held = 0; for (let i = 0; i < 10; i++) { begin(-3); let k = -1; const off = i / 10 / hz; until(() => S.phase === 'stand' && S.t > .6, t => { const j = Math.floor((t + off) * hz); if (j !== k) { k = j; if (S.phase !== 'stand' || G.hero.hang) press(); } }); n += G.save.landings; held += G.save.holds > 1 ? 1 : 0; } mash[hz + '/s'] = `lands ${n}/10, holds ${held}/10`; }
  // Not holding: how many crumples a throw makes.
  let crumples = 0, reopened = 0, missed = 0; const L = e => { if (e === 'crumple') crumples++; if (e === 'held-doors') reopened++; if (e === 'missed') missed++; }; G.listeners.add(L);
  begin(0); until(() => S.phase === 'warn'); const perThrow = crumples;
  until(() => S.phase === 'stand'); const toReopen = until(() => reopened > 0), toLeave = until(() => missed > 0);
  return { timing, mash, perThrow, unvisited: { reopensAfter: +toReopen.toFixed(1), leavesAfter: +toLeave.toFixed(1) } };
});
console.log(JSON.stringify(out, null, 1), 'errors', errs);
await b.close();
