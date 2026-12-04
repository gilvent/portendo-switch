import { LINE, PERSON } from './game/content.ts';
import './onepage.css';

// The one-page version: everything the line tells, for a visitor in a hurry. Built from the same content as the game.
const WORK: Record<string, { stack: string[]; facts: string[] }> = {
  blibli: { stack: [], facts: [
    'Mostly the Product Detail Page, where many product teams’ features meet.',
    'I worked on its redesign for mobile and on product reviews: filters, photo uploads and a photo gallery.'
  ] },
  moperty: { stack: ['Vue', 'Laravel', 'Sass', 'PostgreSQL', 'Nginx', 'Google Cloud'], facts: [
    'A progressive web app to browse homes for sale or rent around my hometown.',
    'To build and run a whole product, I designed the UI, coded the front end and the back end, and implemented SEO.'
  ] },
  radjastone: { stack: ['React', 'GSAP', 'Sass', 'Strapi CMS', 'Nginx', 'Google Cloud'], facts: [
    'Company website for an Indonesian firm doing architecture, interior and exterior design in natural stone.',
    'From UI/UX design to build, with GSAP animation and a Strapi CMS so the owner can update the content himself.'
  ] }
};
document.getElementById('page')!.innerHTML = `
  <header><h1>${PERSON.name}</h1><p>${PERSON.trade}</p>
  <ul class="links">${PERSON.links.map(l => `<li><a href="${l.href}" target="_blank" rel="noopener">${l.label}: ${l.text}</a></li>`).join('')}</ul>
  <p class="play"><a href="./">← Play the commute instead</a></p></header>
  ${LINE.filter(s => WORK[s.id]).map(s => `<section style="--c:${s.color}"><h2>${s.name}</h2><p class="role">${s.role}</p>
    ${WORK[s.id].facts.map(f => `<p>${f}</p>`).join('')}
    ${WORK[s.id].stack.length ? `<p class="stack">${WORK[s.id].stack.map(t => `<span>${t}</span>`).join('')}</p>` : ''}
    <p>${s.url ? `<a href="${s.url}" target="_blank" rel="noopener">Visit ${s.name} ↗</a> · ` : ''}<a href="./#${s.id}">Ride to this stop ▸</a></p></section>`).join('')}`;
