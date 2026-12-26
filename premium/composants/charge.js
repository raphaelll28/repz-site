// Courbe de charge : se dessine à l'arrivée, se lit au survol ou au doigt.
import { $, auPassage, borne, chemin, el, nombre, svg } from './base.js';

const KG = [30, 32.5, 32.5, 35, 37.5, 37.5, 40, 42.5, 45, 45, 47.5, 52.5];

export function charge(racine) {
  const boite = $('.courbe', racine), dessin = $('svg', racine), lecture = $('.lecture', racine);
  const n = KG.length - 1, marge = .056, x = i => (marge + i / n * (1 - 2 * marge)) * 1200, y = k => 360 - (k - 30) / 22.5 * 270, pts = KG.map((k, i) => [x(i), y(k)]);
  const tous = [[0, 372], ...pts, [1200, 78]], d = chemin(tous), guide = svg('line', { class: 'guide', y2: 420 });
  dessin.append(svg('path', { class: 'fond', d: d + 'V420H0Z' }), guide, svg('path', { class: 'trace', d }));
  $('.semaines', racine).append(...[1, 4, 8, 12].map(s => el('span', {}, 'Semaine ' + s)));
  const montre = i => {
    const [px, py] = pts[i];
    lecture.style.left = px / 12 + '%'; lecture.style.top = py / 420 * dessin.clientHeight + 'px';
    const demi = 95, bord = px / 1200 * boite.clientWidth;
    lecture.style.setProperty('--dx', Math.min(0, boite.clientWidth - bord - demi) + Math.max(0, demi - bord) + 'px');
    guide.setAttribute('x1', px); guide.setAttribute('x2', px); guide.setAttribute('y1', py);
    $('strong', lecture).textContent = nombre(KG[i], KG[i] % 1 ? 1 : 0) + ' kg';
    $('span', lecture).textContent = i === n ? 'Squat, nouveau record' : `Squat, semaine ${i + 1}`;
  };
  let choisi = 7;
  const suit = e => { const r = boite.getBoundingClientRect(); choisi = Math.round(borne(((e.clientX - r.left) / r.width - marge) / (1 - 2 * marge)) * n); montre(choisi); };
  boite.addEventListener('pointermove', suit); boite.addEventListener('pointerdown', suit);
  addEventListener('resize', () => montre(choisi));
  montre(choisi);
  auPassage(boite, () => boite.classList.add('la'), .3);
}
