// Formules : le nombre d'élèves désigne la bonne.
import { $, $$, el, euros, segments } from './base.js';

const FORMULES = [
  { nom: 'Starter', max: 10, mois: 1999, an: 19990, pour: 'Pour vos premiers élèves.', points: ['Jusqu’à 10 élèves', '5 modèles de programme', '4 semaines d’historique', 'Programmes, repas et fiche du jour'] },
  { nom: 'Pro', max: 30, mois: 2999, an: 29990, pour: 'Pour un coaching qui grandit.', points: ['Jusqu’à 30 élèves', 'Modèles et historique illimités', 'Messages automatiques', 'Bilans en PDF'] },
  { nom: 'Business', max: 100, mois: 4999, an: 49990, pour: 'Pour les coachs très suivis et les structures.', points: ['Jusqu’à 100 élèves', 'Tout ce que contient Pro', 'Statistiques financières', 'Votre marque dans l’app des élèves'] },
];
const DETAIL = [['Élèves', '10', '30', '100'], ['Modèles de programme', '5', 'Illimités', 'Illimités'], ['Historique', '4 semaines', 'Complet', 'Complet'], ['Programmes, repas, fiche du jour', 'Oui', 'Oui', 'Oui'], ['Messagerie, agenda, Apple Santé', 'Oui', 'Oui', 'Oui'], ['Messages automatiques', 'Non', 'Oui', 'Oui'], ['Bilans en PDF', 'Non', 'Oui', 'Oui'], ['Alertes et résumé du matin', 'Non', 'Non', 'Oui'], ['Statistiques financières', 'Non', 'Non', 'Oui'], ['Votre marque dans l’app des élèves', 'Non', 'Non', 'Oui']];

export function tarifs(racine) {
  const curseur = $('#nombre', racine), sortie = $('output', racine);
  let rythme = 'mois';
  $('.formules', racine).append(...FORMULES.map(f => el('article', { class: 'formule' }, el('h3', {}, f.nom), el('p', { class: 'pour' }, f.pour), el('p', { class: 'prix' }), el('p', { class: 'par' }), el('ul', {}, f.points.map(p => el('li', {}, p))), el('a', { class: 'btn', href: '/app/?inscription' }, 'Commencer gratuitement'))));
  $('.tableau', racine).append(el('table', {}, el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, el('span', { class: 'cache' }, 'Contenu')), FORMULES.map(f => el('th', { scope: 'col' }, f.nom)))), el('tbody', {}, DETAIL.map(([t, ...v]) => el('tr', {}, el('th', { scope: 'row' }, t), v.map(x => el('td', {}, x)))))));
  const maj = () => {
    const n = +curseur.value, i = FORMULES.findIndex(f => n <= f.max);
    curseur.style.setProperty('--q', (n - 1) / 99 * 100 + '%');
    sortie.textContent = `${n} élève${n > 1 ? 's' : ''}`;
    curseur.setAttribute('aria-valuetext', `${n} élèves, formule ${FORMULES[i].nom}`);
    $$('.formule', racine).forEach((e, j) => {
      e.classList.toggle('ici', i === j); $('.prix', e).textContent = euros(FORMULES[j][rythme]);
      $('.par', e).textContent = rythme === 'mois' ? 'par mois' : 'par an, deux mois offerts';
    });
  };
  segments($('.segments', racine), [['mois', 'Par mois'], ['an', 'Par an']], rythme, v => { rythme = v; maj(); });
  curseur.addEventListener('input', maj);
  maj();
}
