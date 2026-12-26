// Bilan écrit comme une phrase, avec ses chiffres et ses petits graphiques.
import { $, auPassage, chemin, compte, el, nombre, svg } from './base.js';

export function bilan(racine) {
  const chiffre = (v, f) => { const b = el('b', {}, f(v)); b.valeur = 0; b.jouer = () => compte(b, v, f, 1300); return b; };
  const barres = l => el('span', { class: 'barres', 'aria-hidden': 'true' }, l.map((h, i) => el('i', { class: h ? 'ok' : '', style: `--i:${i};height:${.72 * (h || .3)}em` })));
  const ligne = svg('svg', { viewBox: '0 0 190 72', preserveAspectRatio: 'none', 'aria-hidden': 'true', class: 'devoile' });
  ligne.append(svg('path', { class: 'trace', d: chemin([[0, 8], [32, 14], [64, 10], [96, 34], [128, 32], [160, 56], [190, 62]]) }));
  const c = [chiffre(4, v => nombre(Math.round(v)) + ' séances'), chiffre(1.1, v => nombre(v, 1) + ' kg'), chiffre(465, v => `${Math.floor(v / 60)} h ${String(Math.round(v % 60)).padStart(2, '0')}`)];
  $('.recit', racine).append('Cette semaine, Léa a fait ses ', c[0], ' ', barres([.6, .8, 0, 1, .9, 0, 0]), ' prévues. Elle a perdu ', c[1], ' ', ligne, ' en un mois, et dort ', c[2], ' par nuit.');
  auPassage($('.recit', racine), e => { e.classList.add('la'); c.forEach(b => b.jouer()); }, .3);
}
