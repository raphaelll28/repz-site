// Séance écrite par le coach, reprise aussitôt sur le téléphone de l'élève.
import { $, el } from './base.js';

const TOUS = [
  { id: 'squat-goblet', nom: 'Squat goblet', muscle: 'Quadriceps', series: 4, reps: 12 },
  { id: 'fentes-alternees', nom: 'Fentes alternées', muscle: 'Quadriceps', series: 3, reps: 10 },
  { id: 'pont-fessier', nom: 'Pont fessier', muscle: 'Fessiers', series: 3, reps: 15 },
  { id: 'leg-curl-allonge', nom: 'Leg curl allongé', muscle: 'Ischio-jambiers', series: 3, reps: 12 },
  { id: 'gainage-ventral', nom: 'Gainage ventral', muscle: 'Abdominaux', series: 3, reps: 40, unite: 's' },
].map(e => ({ unite: 'rép.', ...e }));
const image = e => el('img', { src: `premium/img/ex-${e.id}.webp`, alt: '', width: 58, height: 58, loading: 'lazy' });

export function programme(racine) {
  let seance = TOUS.slice(0, 3), change = null;
  const editeur = $('.editeur ul', racine), tel = $('.ecran ul', racine), ajouts = $('.ajouts', racine);
  const regle = (e, cle, pas, max, texte, nom) => el('span', { class: 'pasapas' },
    el('button', { type: 'button', 'aria-label': `Moins de ${nom}, ${e.nom}`, 'data-k': `${e.id}-${cle}-`, onclick: () => bouge(e, cle, -pas, max) }, '−'), el('span', {}, texte),
    el('button', { type: 'button', 'aria-label': `Plus de ${nom}, ${e.nom}`, 'data-k': `${e.id}-${cle}+`, onclick: () => bouge(e, cle, pas, max) }, '+'));
  const bouge = (e, cle, pas, max) => { e[cle] = Math.min(max, Math.max(pas > 0 ? 1 : -pas, e[cle] + pas)); change = e.id; dessine(); };

  function dessine() {
    const focus = document.activeElement?.dataset?.k;
    editeur.replaceChildren(...seance.map(e => el('li', {}, image(e), el('span', {}, el('b', {}, e.nom), el('small', { class: 'note', style: 'display:block' }, e.muscle)),
      el('span', { class: 'rang' }, regle(e, 'series', 1, 8, `${e.series} sér.`, 'séries'), regle(e, 'reps', e.unite === 's' ? 5 : 1, 90, `${e.reps} ${e.unite}`, e.unite === 's' ? 'secondes' : 'répétitions')),
      el('button', { type: 'button', class: 'oter', 'aria-label': `Retirer ${e.nom}`, disabled: seance.length === 1 ? '' : false, onclick: () => { seance = seance.filter(x => x !== e); change = null; dessine(); } }, '×'))));
    tel.replaceChildren(...seance.map(e => el('li', { class: change === e.id ? 'neuf' : '' }, image(e), el('div', {}, el('b', {}, e.nom), el('span', {}, `${e.series} séries × ${e.reps}${e.unite === 's' ? ' s' : ''}`)))));
    const reste = TOUS.filter(e => !seance.includes(e)), series = seance.reduce((n, e) => n + e.series, 0), minutes = Math.round(series * 2.3);
    ajouts.replaceChildren(el('span', {}, reste.length ? 'Ajouter' : 'Tous les exercices sont dans la séance.'), ...reste.map(e => el('button', { type: 'button', onclick: () => { seance = [...seance, e]; change = e.id; dessine(); } }, e.nom)));
    $('.editeur-haut span', racine).textContent = `${series} séries, environ ${minutes} min`;
    $('.duree', racine).textContent = `${seance.length} exercice${seance.length > 1 ? 's' : ''}, ${minutes} min`;
    if (focus) racine.querySelector(`[data-k="${focus}"]`)?.focus();
  }
  dessine();
}
