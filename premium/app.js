// Point d'entrée : barre, apparitions, puis un composant par aperçu.
import { $, $$, auPassage, borne, calme } from './composants/base.js';
import { vitrine } from './composants/vitrine.js';
import { eleves } from './composants/eleves.js';
import { programme } from './composants/programme.js';
import { nutrition } from './composants/nutrition.js';
import { charge } from './composants/charge.js';
import { agenda } from './composants/agenda.js';
import { paiements } from './composants/paiements.js';
import { messages } from './composants/messages.js';
import { bilan } from './composants/bilan.js';
import { tarifs } from './composants/tarifs.js';

const APERCUS = { eleves, programme, nutrition, charge, agenda, paiements, messages, bilan, tarifs };
$$('[data-apercu]').forEach(e => APERCUS[e.dataset.apercu](e));
vitrine($('.vitrine')).catch(() => {}); // l'image fixe reste en place si la scène ne charge pas

// Barre et menu du téléphone
const barre = $('.barre'), menu = $('#menu'), burger = $('.burger');
const ouvre = oui => { menu.classList.toggle('ouvert', oui); burger.setAttribute('aria-expanded', oui); document.body.style.overflow = oui ? 'hidden' : ''; };
burger.addEventListener('click', () => ouvre(!menu.classList.contains('ouvert')));
menu.addEventListener('click', e => { if (e.target.closest('a')) ouvre(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('ouvert')) { ouvre(false); burger.focus(); } });
matchMedia('(min-width: 1001px)').addEventListener('change', () => ouvre(false));

// Apparitions
auPassage($$('.r'), e => e.classList.add('la'), 0.12);

// Phrase qui s'éclaire mot à mot, et téléphones à des vitesses différentes
const phrase = $('.eclaire'), mots = phrase.textContent.trim().split(/\s+/).map(m => Object.assign(document.createElement('span'), { textContent: m }));
phrase.replaceChildren(...mots.flatMap(m => [m, ' ']));
const figures = $$('.telephones figure'), rangee = $('.telephones');
let prevu = false;
function defile() {
  prevu = false;
  barre.classList.toggle('posee', scrollY > 24);
  const h = innerHeight, r = phrase.getBoundingClientRect(), k = calme ? 1 : borne((h * 0.86 - r.top) / (h * 0.42 + r.height));
  mots.forEach((m, i) => m.classList.toggle('la', k > i / mots.length));
  if (calme || innerWidth <= 1000) return;
  const t = rangee.getBoundingClientRect(), v = borne((h - t.top) / (h + t.height));
  if (t.top < h && t.bottom > 0) figures.forEach(f => { f.style.transform = `translateY(${40 + f.dataset.p * (1 - v) * 1.6}px)`; });
}
addEventListener('scroll', () => { if (!prevu) { prevu = true; requestAnimationFrame(defile); } }, { passive: true });
addEventListener('resize', defile);
defile();
