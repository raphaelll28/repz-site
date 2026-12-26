// Semaine du coach : une heure libre touchée devient un rendez-vous.
import { $, el } from './base.js';

const JOURS = ['Lun. 14', 'Mar. 15', 'Mer. 16', 'Jeu. 17', 'Ven. 18', 'Sam. 19'], HEURES = [7, 8, 9, 10, 11, 12, 17, 18];
const RDV = { '0-7': ['Thomas', 'Séance'], '0-18': ['Emma', 'Bilan'], '1-9': ['Hugo', 'Séance'], '1-12': ['Arthur', 'Visio'], '2-8': ['Louise', 'Séance'], '3-10': ['Nathan', 'Séance'], '3-17': ['Hugo', 'Séance'], '4-7': ['Thomas', 'Séance', 1], '4-17': ['Arthur', 'Séance', 1], '5-10': ['Léa', 'Séance'] };
const SUIVANTS = ['Emma', 'Léa', 'Louise', 'Arthur'];

export function agenda(racine) {
  const grille = $('.grille', racine), mot = $('.agenda-haut span', racine);
  let n = 0;
  // Sur téléphone, seuls jeudi, vendredi et samedi restent affichés.
  const large = j => (j < 3 ? ' large' : '');
  grille.append(el('span'), ...JOURS.map((j, i) => el('span', { class: 'jour' + large(i) + (i === 4 ? ' auj' : '') }, j)));
  for (const h of HEURES) {
    grille.append(el('span', { class: 'h' }, `${h} h`));
    JOURS.forEach((jour, j) => {
      const r = RDV[`${j}-${h}`];
      if (r) { grille.append(el('div', { class: 'case' + large(j) }, el('span', { class: 'rdv' + (r[2] ? ' o' : '') }, r[0], el('small', {}, r[1])))); return; }
      const c = el('button', { type: 'button', class: 'case libre' + large(j), 'aria-label': `Ajouter un rendez-vous, ${jour}, ${h} h`, onclick: () => {
        const pris = c.firstChild;
        if (pris) { c.replaceChildren(); c.classList.add('libre'); mot.textContent = 'Rendez-vous retiré'; return; }
        const nom = SUIVANTS[n++ % SUIVANTS.length];
        c.append(el('span', { class: 'rdv o neuf' }, nom, el('small', {}, 'Séance'))); c.classList.remove('libre');
        mot.textContent = `${nom}, ${jour.toLowerCase()} à ${h} h : ajouté`;
      } });
      grille.append(c);
    });
  }
}
