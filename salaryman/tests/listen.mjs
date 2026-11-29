// The listening pass, scripted. Plays a first visit with every sound written down (?rec): the platform, the dock, an
// unheld ride 1, the whole Blibli floor and its bell, a held ride, then the last ride and the terminus. Saves the log
// for the listening page (src/dev/beats.json) and measures every family and beat offline through the game's own synth.
// `node tests/listen.mjs [url] [outdir]` (add --measure to re-measure the saved run with the current mix). Open /listen.html on the dev server to hear the same rows.
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright'); const fs = require('fs');
const args = process.argv.slice(2).filter(a => !a.startsWith('--')), MEASURE = process.argv.includes('--measure');
const URL = args[0] ?? 'http://localhost:5180/', OUT = args[1] ?? 'shots/listen';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const errs = [];
async function run(path, script) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL + path);
  const g = () => p.evaluate(() => { const G = window.__game; return { place: G.place?.id, x: G.hero.body.x, near: G.near?.id ?? null, busy: G.busy, phase: G.place?.sim?.phase, mode: document.querySelector('.shell').dataset.mode, lane: G.place?.lane }; });
  const mark = n => p.evaluate(n => window.__mark('beat:' + n), n);
  const waitFor = async (f, ms = 15000) => { const s = Date.now(); while (Date.now() - s < ms) { const v = await g(); if (f(v)) return v; await p.waitForTimeout(40); } throw new Error('timeout ' + f); };
  const holdUntil = async (key, f, ms = 8000) => { await p.keyboard.down(key); const s = Date.now(); while (Date.now() - s < ms) { if (f(await g())) break; await p.waitForTimeout(30); } await p.keyboard.up(key); };
  await p.waitForTimeout(800);
  await script({ p, g, mark, waitFor, holdUntil });
  const log = await p.evaluate(() => window.__rec.log);
  await p.close();
  return log;
}
let log;
if (MEASURE) log = JSON.parse(fs.readFileSync(new globalThis.URL('../src/dev/beats.json', import.meta.url)));
else {
// 1. From the platform to Blibli and back on the train.
const a = await run('?rec', async ({ p, g, mark, waitFor, holdUntil }) => {
  await p.keyboard.press('KeyG'); // a key with no verb: it gives the page a user gesture so sound may start
  await mark('platform');
  await holdUntil('ArrowRight', s => s.near === 'gate', 6000);
  await mark('gate'); await p.keyboard.press('Space');
  await p.waitForTimeout(800); await mark('train-arrives');
  await waitFor(s => s.near === 'door' || false, 6000).catch(() => {});
  await holdUntil('ArrowRight', s => s.near === 'door', 6000);
  await mark('dock'); await p.keyboard.press('Space');
  await waitFor(s => s.place === 'car' && s.mode === 'docked');
  await mark('ride-1-unheld');
  await waitFor(s => s.phase === 'stand', 15000);
  await mark('doors-open'); await p.waitForTimeout(600);
  await holdUntil((await g()).x < 0 ? 'ArrowRight' : 'ArrowLeft', s => s.near === 'doors', 6000);
  await p.keyboard.press('Space');
  await waitFor(s => s.place?.startsWith('stop-') && !s.busy, 6000);
  await mark('shop-floor'); await p.waitForTimeout(900);
  const seen = new Set();
  for (let k = 0; k < 20; k++) {
    await holdUntil('ArrowRight', s => (s.near && !seen.has(s.near) && s.near !== 'visit') || s.x > s.lane.x1 - 1.5, 6000);
    const s = await g(); if (!s.near || s.near === 'back' || seen.has(s.near)) break;
    seen.add(s.near); await mark('toy-' + s.near); await p.keyboard.press('Space');
    await p.waitForTimeout({ cans: 3000, fitting: 1800, till: 3400, box: 1600 }[s.near] ?? 1200);
  }
  const bell = await p.evaluate(() => window.__bell ?? null);
  if (bell != null) {
    for (let k = 0; k < 200; k++) { const { x } = await g(); if (Math.abs(x - bell) < .2) break; await p.keyboard.down(x > bell ? 'ArrowLeft' : 'ArrowRight'); await p.waitForTimeout(Math.min(200, Math.abs(x - bell) / 4.4 * 600 + 15)); await p.keyboard.up(x > bell ? 'ArrowLeft' : 'ArrowRight'); await p.waitForTimeout(100); }
    await mark('sale-bell'); await p.keyboard.down('Space'); await p.waitForTimeout(350); await p.keyboard.up('Space'); await p.waitForTimeout(4500);
  }
  await holdUntil('ArrowRight', s => s.near === 'back', 8000); await p.keyboard.press('Space');
  await waitFor(s => s.place === 'car' && !s.busy, 6000);
  await mark('ride-2-held');
  await waitFor(s => s.phase === 'chime', 6000); await p.waitForTimeout(300); await p.keyboard.press('Space');
  await waitFor(s => s.phase === 'stand', 15000);
  await mark('doors-closing'); await waitFor(s => s.phase === 'chime' || s.phase === 'accel', 12000).catch(() => {});
  await mark('end');
});
// 2. The last ride and the terminus.
const c = await run('?rec&at=car&next=3', async ({ p, g, mark, waitFor, holdUntil }) => {
  await p.keyboard.press('KeyG');
  await mark('ride-4');
  await waitFor(s => s.phase === 'stand', 20000);
  await holdUntil((await g()).x < 0 ? 'ArrowRight' : 'ArrowLeft', s => s.near === 'doors', 6000);
  await p.keyboard.press('Space');
  await waitFor(s => s.place === 'home' && !s.busy, 8000);
  await mark('terminus'); await p.waitForTimeout(2500);
  await holdUntil('ArrowRight', s => s.near === 'tap-out', 8000);
  await mark('tap-out'); await p.keyboard.press('Space');
  await p.waitForTimeout(9000); await mark('end');
});
// One log: the second run starts after the first.
const off = a.length ? a[a.length - 1].t + 2 - (c[0]?.t ?? 0) : 0;
log = [...a, ...c.map(e => ({ ...e, t: e.t + off }))];
fs.writeFileSync(new globalThis.URL('../src/dev/beats.json', import.meta.url), JSON.stringify(log));
}
// Measure on the listening page.
const p = await b.newPage();
p.on('pageerror', e => errs.push(e.message));
await p.goto(URL + 'listen.html'); await p.waitForFunction(() => window.__listen, null, { timeout: 20000 });
const r = await p.evaluate(log => window.__listen.measureAll(log), log);
fs.writeFileSync(`${OUT}/levels.json`, JSON.stringify(r, null, 1));
const pad = (s, n) => String(s).padEnd(n);
console.log(`reference: punch at ${r.refDb} dBFS (loudest 100 ms)\n`);
console.log(pad('family', 11) + pad('sound', 20) + pad('level', 8) + pad('target', 8) + pad('off', 7) + 'phone loses');
for (const f of r.fam) console.log(pad(f.fam, 11) + pad(f.name, 20) + pad(f.rms, 8) + pad(f.target, 8) + pad((Math.abs(f.off) > 3 ? '!' : '') + f.off, 7) + (f.phoneDrop > 10 ? '!' : '') + f.phoneDrop);
console.log('\nbeats');
for (const bt of r.beats) console.log(pad(bt.name, 16) + pad(bt.secs + ' s', 8) + pad(bt.rms, 7) + pad('phone -' + bt.phoneDrop, 12) + bt.parts.map(x => `${x.tag} ${x.rms}${x.phoneDrop > 10 ? '(!' + x.phoneDrop + ')' : ''}`).join(' · '));
console.log('\nevents', log.length, 'errors', errs);
await b.close();
