import { PERSON, ROWS } from './content.ts';
import type { Game } from './game.ts';
import type { Shell } from '../shell/console.ts';
import './card.css';
import { sfx } from './sfx.ts';
import { strip } from './ticketArt.ts';

// The ending: his business card on the handheld's screen. Name, trade, how to reach him, and the day's ticket as a
// strip of cut stars. Every star won gilds its edge.
export class EndCard {
  el: HTMLElement;
  constructor(shell: Shell, private g: Game) {
    this.el = document.createElement('div'); this.el.className = 'endcard'; this.el.dataset.testid = 'end-card';
    shell.screen.appendChild(this.el);
  }
  show() {
    sfx.card();
    const holes = this.g.save.holes, total = ROWS.reduce((n, r) => n + r.stars, 0);
    const all = holes.length >= total;
    // The day's ticket comes back as a stub of the same stock, tucked under the card, its holes really cut.
    const rows = ROWS.map(r => { return { label: r.label, stars: r.stars, got: holes.filter(h => h.startsWith(`${r.id}/`)).length }; });
    this.el.innerHTML = `<div class="ec-wrap"><div class="ec-card${all ? ' gold' : ''}">
      <h2>${PERSON.name}</h2><p class="ec-trade">${PERSON.trade}</p>
      <ul>${PERSON.links.map(l => `<li><a href="${l.href}" target="_blank" rel="noopener"><b>${l.label}</b>${l.text}</a></li>`).join('')}</ul>
      <p class="ec-note">${all ? 'Every star on the line. Thanks for riding all of it.' : `${holes.length} of ${total} stars. Thanks for riding.`}</p>
      <button class="ec-again" data-testid="ride-again">Ride again</button></div><div class="ec-stub">${strip(rows, all)}</div></div>`;
    this.el.querySelector('.ec-again')!.addEventListener('click', () => { this.el.classList.remove('in'); this.el.replaceChildren(); this.g.emit('again'); });
    requestAnimationFrame(() => { this.el.classList.add('in'); this.el.querySelector<HTMLElement>('a')?.focus({ preventScroll: true }); });
  }
}
