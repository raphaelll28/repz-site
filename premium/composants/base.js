// Outils partagés par tous les aperçus.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const entre = (v, a, b) => borne((v - a) / (b - a));
export const doux = t => t * t * (3 - 2 * t);
export const nombre = (n, d = 0) => n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const euros = c => nombre(c / 100, 2) + '\u00a0€';

/** Crée un élément : el('li', {class: 'x', onclick: f}, 'texte', enfant…) */
export function el(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') e.style.cssText = v;
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  e.append(...enfants.flat().filter(x => x != null));
  return e;
}

/** Appelle f(élément) une seule fois, quand il entre dans l'écran. */
export function auPassage(cible, f, seuil = 0.25) {
  const o = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { o.unobserve(x.target); f(x.target); } }), { threshold: seuil });
  [cible].flat().forEach(c => o.observe(c));
}

/** Fait défiler un nombre jusqu'à sa nouvelle valeur. La valeur est écrite d'avance dans la page : la hauteur ne bouge pas. */
export function compte(e, vers, ecrire = nombre, duree = 700) {
  const de = e.valeur ?? 0, t0 = performance.now(), jeton = (e.jeton = {});
  e.valeur = vers;
  if (calme || de === vers) { e.textContent = ecrire(vers); return; }
  const pas = t => {
    if (e.jeton !== jeton) return;
    const k = borne((t - t0) / duree);
    e.textContent = ecrire(de + (vers - de) * (1 - (1 - k) ** 3));
    if (k < 1) requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}

/** Boutons à choix unique. */
export function segments(boite, choix, actif, change) {
  const maj = v => $$('button', boite).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v)));
  boite.replaceChildren(...choix.map(([v, t]) => el('button', { type: 'button', 'data-v': v, onclick: () => { maj(v); change(v); } }, t)));
  maj(actif);
}

/** Chemin SVG d'une courbe qui passe par les points, sans dépasser. */
export function chemin(p) {
  return p.map(([x, y], i) => { if (!i) return `M${x},${y}`; const a = p[i - 1], z = p[i - 2] ?? a, s = p[i + 1] ?? [x, y], t = .16;
    return `C${a[0] + (x - z[0]) * t},${a[1] + (y - z[1]) * t} ${x - (s[0] - a[0]) * t},${y - (s[1] - a[1]) * t} ${x},${y}`; }).join('');
}
export function svg(nom, attrs) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', nom);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
}
