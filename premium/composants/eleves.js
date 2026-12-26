// Liste des élèves et fiche ouverte. Élèves inventés.
import { $, $$, chemin, el, nombre, segments, svg } from './base.js';

const ELEVES = [
  { nom: 'Léa Martin', but: 'Perdre du poids', c: '#fbdccb', jours: '1111111', poids: [69.4, 69.6, 69.2, 69, 68.9, 68.6, 68.7, 68.3], seances: '4 sur 4', sommeil: '7 h 45', etat: 'À l’instant', conseil: 'Sa séance de samedi est prête.', geste: 'Écrire un message' },
  { nom: 'Arthur Lefèvre', but: 'Prise de masse', c: '#f8e7bd', jours: '1111011', poids: [77.2, 77.5, 77.6, 78, 78.1, 78.4, 78.6, 78.9], seances: '3 sur 4', sommeil: '7 h 10', etat: 'Il y a 1 h', conseil: 'Il progresse de 1,7 kg en deux mois.', geste: 'Le féliciter' },
  { nom: 'Emma Muller', but: 'Perdre du poids', c: '#dbe9d9', jours: '1001000', poids: [71, 70.8, 70.9, 71.1, 71, 71.3, 71.2, 71.4], seances: '1 sur 3', sommeil: '6 h 05', etat: 'Il y a 4 jours', alerte: 'relance', conseil: 'Aucune fiche depuis quatre jours.', geste: 'La relancer' },
  { nom: 'Hugo Petit', but: 'Débuter le sport', c: '#dde4f3', jours: '1110111', poids: [84.1, 83.7, 83.8, 83.2, 83, 82.8, 82.5, 82.2], seances: '3 sur 3', sommeil: '7 h 30', etat: 'Il y a 2 h', conseil: 'Toutes ses séances sont faites.', geste: 'Préparer la suite' },
  { nom: 'Nathan Fournier', but: 'Prise de masse', c: '#eadff0', jours: '1101101', poids: [68, 68.2, 68.1, 68.5, 68.9, 69, 69.1, 69.4], seances: '3 sur 4', sommeil: '6 h 50', etat: 'Impayé', alerte: 'impaye', conseil: '89 € en retard de 25 jours.', geste: 'Envoyer un rappel' },
  { nom: 'Louise Faure', but: 'Remise en forme', c: '#fadfe2', jours: '0100010', poids: [62.3, 62.1, 62.2, 62.2, 62, 62.1, 62.3, 62.2], seances: '1 sur 3', sommeil: '6 h 20', etat: 'Il y a 5 jours', alerte: 'relance', conseil: 'Deux séances manquées cette semaine.', geste: 'La relancer' },
];
const initiales = n => n.split(' ').map(m => m[0]).join('');

export function eleves(racine) {
  const liste = $('.liste ul', racine), fiche = $('.fiche', racine);
  let ouvert = ELEVES[0];

  const montre = e => {
    ouvert = e;
    $$('button', liste).forEach(b => b.setAttribute('aria-pressed', b.dataset.nom === e.nom));
    const min = Math.min(...e.poids), max = Math.max(...e.poids), pts = e.poids.map((v, i) => [i * 400 / 7, 150 - (v - min) / (max - min) * 130]);
    const g = svg('svg', { viewBox: '0 0 400 170', preserveAspectRatio: 'none', 'aria-hidden': 'true', class: 'devoile la' });
    g.append(svg('path', { d: chemin(pts), class: 'trace' }));
    const geste = el('button', { type: 'button', onclick: () => { geste.textContent = 'C’est fait'; geste.disabled = true; } }, e.geste);
    fiche.replaceChildren(
      el('h3', {}, e.nom), el('small', {}, e.but), g,
      el('dl', {}, [['Poids', nombre(e.poids.at(-1), 1) + ' kg'], ['Séances', e.seances], ['Sommeil', e.sommeil]].map(([t, v]) => el('div', {}, el('dt', {}, t), el('dd', {}, v)))),
      el('div', { class: 'conseil' }, el('span', {}, e.conseil), geste));
  };
  const remplit = filtre => {
    const vus = ELEVES.filter(e => filtre === 'tous' || e.alerte === filtre);
    liste.replaceChildren(...vus.map(e => el('li', {}, el('button', { type: 'button', 'data-nom': e.nom, onclick: () => montre(e) },
      el('span', { class: 'av', style: `--c:${e.c}` }, initiales(e.nom)), el('span', {}, el('b', {}, e.nom), el('small', {}, e.but)),
      el('span', { class: 'jours', title: 'Fiches des 7 derniers jours' }, [...e.jours].map(j => el('i', { class: j === '1' ? 'ok' : '' }))),
      el('span', { class: 'etat' + (e.alerte ? ' alerte' : '') }, e.etat)))));
    montre(vus.includes(ouvert) ? ouvert : vus[0]);
  };
  segments($('.segments', racine), [['tous', 'Tous'], ['relance', 'À relancer'], ['impaye', 'Impayés']], 'tous', remplit);
  remplit('tous');
}
