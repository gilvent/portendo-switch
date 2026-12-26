import * as THREE from 'three';
import { LINE, PERSON, ROWS } from './content.ts';
import type { Game } from './game.ts';
import type { Shell } from '../shell/console.ts';
import { sfx } from './sfx.ts';
import './ticket.css';
import { back, corner, cornerHole, front, frontH, type Row } from './ticketArt.ts';
import { input, type Button } from '../core/input.ts';

// The one meta object. Printed at the gate, it is his card: the front is the line, a row of star outlines per station
// (how many, never which or how); the back is how to reach him. Everything he wins cuts a star, and its chad falls out.
// Docked, only its corner shows: the row of the place he is in. X (or a tap) brings it up and flips it.
const row = (id: string) => ROWS.find(r => r.id === id)!;
const rowOf = (place: string) => (place.startsWith('stop-') ? place.slice(5) : 'line');
export class Ticket {
  el: HTMLElement; private corner: HTMLElement; private big: HTMLElement;
  private state: 'none' | 'corner' | 'front' | 'back' = 'none';
  constructor(shell: Shell, private g: Game) {
    this.el = document.createElement('div'); this.el.className = 'ticket-layer';
    this.el.innerHTML = `<button class="ticket-corner" data-testid="ticket-corner" aria-label="Ticket"></button>
      <div class="ticket-big" data-testid="ticket"><div class="tk-card"><div class="tk-face tk-front"></div><div class="tk-face tk-back"></div></div>
      <p class="tk-hint"></p></div>`;
    shell.screen.appendChild(this.el);
    this.corner = this.el.querySelector('.ticket-corner')!; this.big = this.el.querySelector('.ticket-big')!;
    this.corner.addEventListener('click', () => this.open('front'));
    this.big.addEventListener('click', e => {
      if ((e.target as HTMLElement).closest('a')) return;
      const row = (e.target as HTMLElement).closest<HTMLElement>('.tk-row'); if (row && this.state === 'front') { this.choose(+row.dataset.li!); return; } this.state === 'front' ? this.open('back') : this.close(); });
    this.drawBack();
    g.modal = this.modal;
    g.listeners.add((e, d) => {
      if (e === 'ticket-print') this.print(d as THREE.Vector3 | undefined);
      if (e === 'punch') this.punched(d as { row: string });
      if (e === 'place') this.drawCorner();
      if (e === 'tap-out') setTimeout(() => this.bite(), 450);
      if (e === 'ticket') this.state === 'front' ? this.open('back') : this.state === 'back' ? this.close() : this.open('front');
      if (e === 'contact') this.state === 'back' ? this.close() : this.open('back');
      if (e === 'back') { if (this.state === 'front' || this.state === 'back') this.close(); else this.g.shrug(); }
    });
  }
  private rowData(id: string): Row {
    const r = row(id), got = this.g.save.holes.filter(h => h.startsWith(`${id}/`)).length;
    return { label: r.label, stars: r.stars, got };
  }
  private bitten = false;
  // Choosing a stop (pass 9): the front's station rows are the line. A coral rider stands on the row the train is
  // heading for; ↑/↓ or a tap moves it, A or a second tap rides there (an express ride past the stops between).
  // Row r of the front is LINE[r - 1]; the last row is the terminus, which has no holes.
  private pick: number | null = null; private armed = false;
  // At the terminus no train is coming: the ticket is only a ticket.
  private ended() { return this.g.place?.id === 'home'; }
  private pitch() { return matchMedia('(pointer: coarse)').matches ? 46 : 26; }
  private rows(): Row[] { return [...ROWS.map(r => this.rowData(r.id)), { label: LINE[LINE.length - 1].name, stars: 0, got: 0 }]; }
  private drawFront() {
    const rows = this.rows(), pitch = this.pitch(), H = frontH(rows.length, pitch), taken = this.el.dataset.state?.startsWith('taken');
    const pick = taken || this.pick == null ? null : this.pick + 1;
    const f = this.big.querySelector<HTMLElement>('.tk-front')!;
    f.innerHTML = front(PERSON, rows, { bite: this.bitten, pitch, pick, armed: this.armed }) +
      `<div class="tk-rowhits">${(this.ended() ? [] : LINE).map((st, i) => `<button class="tk-row" data-li="${i}" aria-label="Ride to ${st.name}" style="top:${((126 + (i + 1) * pitch - pitch / 2) / H * 100).toFixed(2)}%;height:${(pitch / H * 100).toFixed(2)}%"></button>`).join('')}</div>`;
    this.big.querySelector<HTMLElement>('.tk-card')!.style.setProperty('--ar', (380 / H).toFixed(4));
    if (this.backH !== H) { this.backH = H; this.drawBack(); }
  }
  private backH = 236;
  private choose(li: number) {
    if (li === this.pick && (this.armed || input.source !== 'touch')) { this.ride(li); return; }
    this.pick = li; this.armed = true; sfx.tick(); this.drawFront();
  }
  private step(d: number) { if (this.ended()) return; const n = LINE.length; this.pick = ((this.pick ?? 0) + d + n) % n; this.armed = false; sfx.tick(); this.drawFront(); }
  // Ride there: the reader's beep, and the ticket puts itself away. The natural next stop is no detour.
  private ride(li: number) {
    const nat = this.g.natural();
    this.g.save.dest = li === nat ? null : li;
    sfx.beep(); this.g.emit('dest', this.g.save.dest);
    this.armed = false; this.drawFront();
    setTimeout(() => { if (this.state === 'front') this.close(); }, 300);
  }
  private modal = (b: Button) => {
    if (this.state !== 'front' && this.state !== 'back') return false;
    if (b === 'UP' || b === 'DOWN') { if (this.state === 'front') this.step(b === 'UP' ? -1 : 1); return true; }
    if (b === 'A') { if (this.state === 'front' && this.pick != null) this.ride(this.pick); else this.close(); return true; }
    return false;
  };
  private drawBack() {
    this.big.querySelector('.tk-back')!.innerHTML = `${back({ bite: this.bitten, H: this.backH })}<div class="tk-contact"><header>Get in touch</header><h2>${PERSON.name}</h2><p class="tk-trade">${PERSON.trade}</p>
      <ul class="tk-links">${PERSON.links.map(l => `<li><a href="${l.href}" target="_blank" rel="noopener" data-testid="link-${l.label.toLowerCase()}"><b>${l.label}</b> ${l.text}</a></li>`).join('')}</ul></div>`;
  }
  drawCorner() {
    if (!this.g.save.ticket) { this.corner.hidden = true; return; }
    this.corner.hidden = false;
    if (this.state === 'none') { this.state = 'corner'; this.el.dataset.state = 'corner'; }
    this.corner.innerHTML = corner(this.rowData(rowOf(this.g.place?.id ?? 'line')));
  }
  private hint() {
    const src = (window as unknown as { __input?: { source: string } }).__input?.source;
    this.big.querySelector('.tk-hint')!.textContent = this.ended() ? (src === 'touch' ? 'Tap to flip' : 'X flip · B put away') : src === 'touch' ? 'Tap a stop to ride there · tap the stub to flip' : '↑↓ pick a stop · A ride there · X flip · B put away';
  }
  // The ticket feeds out of the gate's reader: on its side, coral stub first, a quarter at a time with the printer's
  // chatter (four 83 ms steps), then it lifts and turns flat to be read. The tab he pressed comes out as its stub.
  print(from?: THREE.Vector3) {
    sfx.paper(); this.drawFront(); this.hint();
    const card = this.big.querySelector<HTMLElement>('.tk-card')!;
    if (from) {
      const r = this.g.shell.screen.getBoundingClientRect(), p = from.clone().project(this.g.stage.camera);
      const L = card.offsetWidth * .14;
      card.style.setProperty('--sx', `${((p.x + 1) / 2 - .5) * r.width}px`);
      card.style.setProperty('--sy', `${((1 - p.y) / 2 - .5) * r.height}px`);
      card.style.setProperty('--L', `${L}px`);
    }
    this.state = 'front'; this.el.dataset.state = 'print';
    setTimeout(() => { if (this.el.dataset.state === 'print') { this.el.dataset.state = 'corner'; this.state = 'corner'; this.drawCorner(); } }, 1400);
  }
  open(s: 'front' | 'back') {
    if (!this.g.save.ticket || this.g.trial) return;
    if (this.state !== 'front' && this.state !== 'back') { this.pick = this.ended() ? null : this.g.save.dest ?? this.g.natural(); this.armed = false; }
    this.drawFront(); this.hint(); sfx.paper();
    this.state = s; this.el.dataset.state = s;
  }
  // The gate takes it: small, at the upper left, so the walk home is seen. Front first, then his contact side.
  take() {
    this.drawFront(); sfx.paper();
    this.state = 'front'; this.el.dataset.state = 'taken';
    setTimeout(() => { this.state = 'back'; this.el.dataset.state = 'taken-back'; sfx.fold(); }, 800);
  }
  close() { this.state = 'corner'; this.el.dataset.state = 'corner'; sfx.fold(); this.drawCorner(); }
  // The punch, on the corner (and the big ticket when it is up): the sheet dips under the jaw, the hole is cut on
  // the next frame and its chad falls away turning, the sheet springs back in two frames.
  private punched(d: { row: string }) {
    const id = rowOf(this.g.place?.id ?? 'line'), here = d.row === id;
    for (const el of [this.corner, this.big.querySelector<HTMLElement>('.tk-card')!]) { el.classList.remove('dip'); void el.offsetWidth; el.classList.add('dip'); }
    const at = here ? cornerHole(this.rowData(id)) : null;
    if (at) { const jaw = document.createElement('i'); jaw.className = 'tk-jaw'; jaw.style.left = `${at.x}px`; jaw.style.top = `${at.y}px`; this.corner.appendChild(jaw); }
    setTimeout(() => {
      this.drawCorner(); this.drawFront();
      if (!at) return;
      const chad = document.createElement('i'); chad.className = 'tk-chad star'; chad.style.left = `${at.x}px`; chad.style.top = `${at.y}px`;
      this.corner.appendChild(chad); setTimeout(() => chad.remove(), 950);
    }, 83);
  }
  // The gate keeps it: a bite out of its bottom edge.
  bite() { this.bitten = true; this.drawFront(); this.drawBack(); }
  // Another day: the gate will print a fresh pass, with the stars he already has.
  renew() { this.bitten = false; this.state = 'none'; delete this.el.dataset.state; this.el.hidden = false; this.drawFront(); this.drawBack(); this.drawCorner(); }
}
