// Paiements en attente : « Reçu » les ajoute au total.
import { $, auPassage, compte, el, euros } from './base.js';

const ATTENTE = [['Nathan Fournier', 8900, 'En retard de 25 jours'], ['Thomas Bernard', 8900, 'En retard de 8 jours'], ['Adam Boyer', 8900, 'Attendu le 20 décembre'], ['Lucas Leroy', 8900, 'Attendu le 22 décembre']];

export function paiements(racine) {
  let total = 80100;
  const t = $('strong', racine);
  $('ul', racine).append(...ATTENTE.map(([nom, prix, quand]) => {
    const b = el('button', { type: 'button', 'aria-pressed': 'false', 'aria-label': `Noter le paiement de ${nom} comme reçu`, onclick: () => {
      const oui = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', oui); b.textContent = oui ? 'Reçu' : euros(prix); total += oui ? prix : -prix; compte(t, total, euros);
    } }, euros(prix));
    return el('li', {}, el('span', {}, nom, el('small', {}, quand)), b);
  }));
  t.textContent = euros(total);
  auPassage(t, () => compte(t, total, euros, 1100), .5);
}
