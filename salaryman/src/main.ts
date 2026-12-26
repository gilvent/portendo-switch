import { Shell } from './shell/console.ts';
import { reducedMotion } from './core/stage.ts';
import { startLoop } from './core/loop.ts';
import { Game } from './game/game.ts';
import { platform } from './scenes/platform.ts';
import { trainCar } from './scenes/car.ts';
import { blibli } from './scenes/blibli.ts';
import { moperty } from './scenes/moperty.ts';
import { home } from './scenes/home.ts';
import { EndCard } from './game/card.ts';
const STOPS = { blibli, moperty, home };
const sceneFor = (i: number) => STOPS[LINE[i].id](i);
import { sfx } from './game/sfx.ts';
import { mark, rec } from './core/audio.ts';
import { LINE } from './game/content.ts';
import { Ticket } from './game/ticket.ts';

const shell = new Shell(document.getElementById('app')!);
const game = new Game(shell);
let turnNoted = false;
const car = trainCar();
const ticket = new Ticket(shell, game);
const card = new EndCard(shell, game);
game.listeners.add((e, d) => {
  // The dock: a falling whirr, the clack as it seats, the screen opening out on a long whoosh, the LED's ding.
  if (e === 'board') { sfx.whirr(); void shell.dock(async () => { await game.go(car, 'platform', false); sfx.clack(); game.stage.nudge(0, -.25); game.stage.shake(.6); sfx.whoosh(.8); setTimeout(() => sfx.ding(), 900); }); }
  if (e === 'getoff') void game.go(sceneFor(d as number), 'car');
  if (e === 'reboard') void game.go(car, 'stop');
  // A phone held upright: the turn-sideways note shows in the car, the first time, for 4 s.
  if (e === 'place' && d === 'car' && !turnNoted) { turnNoted = true; shell.root.classList.add('turn-note'); setTimeout(() => shell.root.classList.remove('turn-note'), 4000); }
  // The gate takes the ticket: it shows its front, turns over to his contact side, and the console comes out with his card.
  if (e === 'tap-out') ticket.take();
  // The card lands 250 ms after the clack, as the console overshoots: no dead air between the lamps going out and the card.
  if (e === 'end') setTimeout(() => { sfx.whoosh(.6, 2400, 400); void shell.undock(() => { ticket.el.hidden = true; sfx.clack(.7); setTimeout(() => card.show(), reducedMotion ? 0 : 250); }); }, 400);
  // Ride again: the same console, a new morning. What he won and what he took home stay his.
  if (e === 'again') { Object.assign(game.save, { ticket: false, next: 0, dest: null }); ticket.renew(); void game.go(platform(), null); }
});
const params = new URLSearchParams(location.search);
// ?at=car or ?at=blibli: start docked, somewhere down the line (for testing and deep links).
const at = params.get('at');
if (at) { shell.setDocked(); game.save.ticket = true; if (at === 'car') { if (params.get('next')) game.save.next = +params.get('next')!; void game.go(car, params.get('next') ? 'stop' : 'platform', false); } else { const i = LINE.findIndex(l => l.id === at); game.save.next = Math.max(0, i); void game.go(sceneFor(Math.max(0, i)), null, false); }
  if (params.get('next')) game.save.next = +params.get('next')!; }
else if (LINE.some(l => `#${l.id}` === location.hash)) {
  // A link to a stop (#moperty): ticket in hand, already riding the express, two seconds from the doors.
  shell.setDocked(); game.save.ticket = true; game.save.dest = LINE.findIndex(l => `#${l.id}` === location.hash); void game.go(car, 'link', false);
} else void game.go(platform(), null, false);
// Every stop has an address: standing in one, the URL says where (copy it to share the scene); a new address reloads.
game.listeners.add((e, d) => {
  if (e !== 'place' || params.get('at')) return;
  const id = String(d), here = id.startsWith('stop-') ? `#${id.slice(5)}` : '';
  if (location.hash !== here) history.replaceState(null, '', location.pathname + location.search + here);
});
addEventListener('hashchange', () => location.reload());
startLoop(dt => game.update(dt), dt => game.render(dt));
(window as unknown as { __game: Game }).__game = game;
// A fresh copy of the stop he stands at, for the tests that play a toy many times.
(window as unknown as { __scene: () => ReturnType<typeof sceneFor> }).__scene = () => sceneFor(LINE.findIndex(l => `stop-${l.id}` === game.place.id));
// The listening harness reads the log of a recorded run (?rec), with the game's own events as marks.
if (rec.on) { (window as unknown as { __rec: typeof rec; __mark: typeof mark }).__rec = rec; (window as unknown as { __mark: typeof mark }).__mark = mark; game.listeners.add(e => { if (e !== 'hit') mark(`ev:${e}`); }); }
