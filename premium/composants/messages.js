// Conversation qui se joue à l'arrivée, puis répond au visiteur.
import { $, auPassage, calme, el } from './base.js';

const REPONSES = [
  ['Oui, vendredi à 17 h ?', 'Parfait, à vendredi !'],
  ['Je t’envoie une séance maison', 'Merci, je la fais ce soir.'],
  ['Comment va ton genou ?', 'Bien mieux depuis lundi.'],
];
const attend = ms => new Promise(r => setTimeout(r, calme ? 0 : ms));

export function messages(racine) {
  const fil = $('.fil', racine), choix = $('.reponses', racine);
  const dit = (texte, moi, note) => { fil.append(el('div', { class: 'bulle' + (moi ? ' moi' : '') }, texte, note ? el('small', {}, note) : null)); while (fil.children.length > 7) fil.firstChild.remove(); };
  const ecrit = async texte => { const b = el('div', { class: 'bulle ecrit' }, el('i'), el('i'), el('i')); await attend(450); fil.append(b); await attend(1000); b.remove(); dit(texte); };
  const vocal = () => fil.append(el('div', { class: 'bulle vocal' }, Array.from({ length: 26 }, (_, i) => el('i', { style: `--h:${Math.round(7 + 20 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .45)))}` })), el('span', {}, '0:24')));
  const boutons = REPONSES.map(([q, r]) => el('button', { type: 'button', disabled: '', onclick: async e => {
    e.currentTarget.dataset.dit = 1; boutons.forEach(b => { b.disabled = true; }); dit(q, true); await ecrit(r); boutons.forEach(b => { b.disabled = !!b.dataset.dit; });
  } }, q));
  choix.append(...boutons);
  auPassage(fil, async () => {
    dit('Bravo pour ta séance, Léa. Quatre sur quatre cette semaine !', true, 'Envoyé automatiquement après la séance');
    await attend(800); vocal(); await ecrit('Merci ! Je peux décaler la séance de jeudi ?');
    boutons.forEach(b => { b.disabled = false; });
  }, .35);
}
