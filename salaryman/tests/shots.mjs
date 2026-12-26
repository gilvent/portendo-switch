// A picture of each toy mid-trial, on a wide screen and an upright phone. `node tests/shots.mjs [url] [outdir]`
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const URL = process.argv[2] ?? 'http://localhost:5180/', OUT = process.argv[3] ?? 'shots/trials'; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [size, viewport, touch] of [['wide', { width: 1280, height: 720 }, false], ['phone', { width: 390, height: 844 }, true]]) for (const at of ['blibli', 'moperty']) {
  const p = await (await b.newContext({ viewport, hasTouch: touch, isMobile: touch })).newPage(); p.on('pageerror', e => console.log('ERROR', e.message));
  await p.goto(`${URL}?at=${at}`); await p.waitForFunction(() => window.__game?.place && !window.__game.busy); await p.waitForTimeout(4600);
  const ids = await p.evaluate(() => __game.place.mechs.filter(m => m.id !== 'visit' && m.id !== 'back').map(m => m.id));
  for (const id of ids) {
    await p.evaluate(id => { const G = __game, m = G.place.mechs.find(m => m.id === id); G.hero.place(m.x, 0, 1); }, id); await p.waitForTimeout(900);
    await p.evaluate(id => { const G = __game; G.useMech(G.place.mechs.find(m => m.id === id)); }, id); await p.waitForTimeout(id === 'fitting' ? 900 : 700);
    if (id === 'fitting') { await p.keyboard.press('x'); await p.waitForTimeout(150); }
    if (id === 'lot') { await p.keyboard.down('x'); await p.waitForTimeout(1500); await p.keyboard.up('x'); await p.keyboard.down('a'); await p.waitForTimeout(700); }
    if (id === 'cans') await p.waitForFunction(() => __game.trial?.want || !__game.trial);
    if (id === 'cans') await p.waitForTimeout(400);
    if (id === 'no3') await p.waitForFunction(() => __game.trial?.want); if (id === 'no3') await p.waitForTimeout(200);
    await p.screenshot({ path: `${OUT}/${size}-${id}.png` });
    await p.evaluate(() => __game.trial?.end());
  }
  await p.close();
}
await b.close();
