// Calories, macros et repas selon l'objectif et le jour.
import { $, auPassage, compte, el, nombre, segments } from './base.js';

const BUTS = { perdre: ['Perdre', 1900, 120], maintenir: ['Maintenir', 2200, 115], prendre: ['Prendre', 2500, 130] };
const REPAS = [['Petit-déjeuner', 'Flocons d’avoine, skyr, banane', .25], ['Déjeuner', 'Poulet, riz, courgettes', .35], ['Collation', 'Pomme, amandes', .1], ['Dîner', 'Saumon, pommes de terre, salade', .3]];

export function nutrition(racine) {
  let but = 'perdre';
  const total = $('.kcal strong', racine), jour = $('.bascule input', racine), mot = $('.bascule span', racine);
  const macros = [['Protéines', '#c94a04'], ['Glucides', '#f39a5c'], ['Lipides', '#e3d5c5']].map(([n, c]) => { const g = el('b'); return { g, boite: el('div', { style: `--c:${c}` }, g, el('span', {}, n)) }; });
  $('.macros', racine).append(...macros.map(m => m.boite));
  const parts = REPAS.map(([n, d, p]) => { const k = el('em'); return { p, k, li: el('li', {}, el('b', {}, n), el('span', {}, d), k) }; });
  $('.repas', racine).append(...parts.map(r => r.li));
  const calcule = () => {
    const kcal = BUTS[but][1] - (jour.checked ? 0 : 200), prot = BUTS[but][2], lip = Math.round(kcal * .28 / 9), glu = Math.round((kcal - prot * 4 - lip * 9) / 4);
    mot.textContent = jour.checked ? 'Jour d’entraînement' : 'Jour de repos';
    compte(total, kcal, v => nombre(Math.round(v / 10) * 10));
    [prot, glu, lip].forEach((v, i) => { compte(macros[i].g, v, x => nombre(Math.round(x)) + ' g'); macros[i].boite.style.flexGrow = v * (i === 2 ? 9 : 4); });
    parts.forEach(r => compte(r.k, kcal * r.p, v => nombre(Math.round(v / 5) * 5) + ' kcal'));
  };
  segments($('.segments', racine), Object.entries(BUTS).map(([k, v]) => [k, v[0]]), but, v => { but = v; calcule(); });
  jour.addEventListener('change', calcule);
  calcule();
  auPassage($('.kcal', racine), () => { [total, ...macros.map(m => m.g), ...parts.map(r => r.k)].forEach(e => { e.valeur = 0; }); calcule(); }, .3);
}
