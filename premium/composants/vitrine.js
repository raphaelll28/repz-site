// Premier écran : la caméra s'approche du bureau avec le défilement. Les écrans de l'app sont posés par-dessus, donc nets.
import { $, $$, borne, calme, doux, entre } from './base.js';

const DERNIERE = 36;

function charge(format, pret) {
  // Une image sur deux suffit au téléphone.
  const images = [], ordre = [...new Set((format === 'p' ? [12, 6, 2] : [12, 6, 3, 1]).flatMap(s => Array.from({ length: DERNIERE / s + 1 }, (_, i) => i * s)))];
  let c = 0;
  const suivante = () => {
    if (c >= ordre.length) return;
    const i = ordre[c++], m = new Image();
    m.onload = async () => { try { await m.decode(); } catch {} images[i] = m; pret(); suivante(); };
    m.onerror = suivante;
    m.src = `premium/scene/${format}${String(i).padStart(2, '0')}.webp`;
  };
  for (let j = 0; j < 4; j++) suivante();
  return images;
}

/** Place un rectangle l × h sur quatre coins (perspective exacte). */
function pose(e, l, h, [a, b, c, d]) {
  const x1 = b[0] - c[0], x2 = d[0] - c[0], sx = a[0] - b[0] + c[0] - d[0], y1 = b[1] - c[1], y2 = d[1] - c[1], sy = a[1] - b[1] + c[1] - d[1];
  const D = x1 * y2 - x2 * y1, g = (sx * y2 - x2 * sy) / D, k = (x1 * sy - sx * y1) / D;
  e.style.transform = `matrix3d(${[(b[0] - a[0] + g * b[0]) / l, (b[1] - a[1] + g * b[1]) / l, 0, g / l, (d[0] - a[0] + k * d[0]) / h, (d[1] - a[1] + k * d[1]) / h, 0, k / h, 0, 0, 1, 0, a[0], a[1], 0, 1].map(v => v.toFixed(9))})`;
  e.style.visibility = 'visible';
}

export async function vitrine(racine) {
  const coins = await (await fetch('premium/scene/coins.json')).json();
  const vue = $('.vitrine-vue', racine), toile = $('canvas', racine), ctx = toile.getContext('2d'), texte = $('.vitrine-texte', racine), pc = $('.plan-pc', racine), tel = $('.plan-tel', racine), reperes = $$('.repere', racine);
  const jeux = {};
  let cur = -1, sale = true, cle = '';
  const tour = () => {
    requestAnimationFrame(tour);
    const r = racine.getBoundingClientRect();
    if (r.bottom < 0 && cur >= 0) return;
    const L = vue.clientWidth, H = vue.clientHeight, but = calme ? 0 : borne(-r.top / Math.max(1, racine.offsetHeight - H));
    cur = cur < 0 ? but : cur + (but - cur) * 0.16;
    if (Math.abs(but - cur) < 0.0004) cur = but;
    const nouvelle = [cur.toFixed(4), L, H].join();
    if (nouvelle === cle && !sale) return;
    cle = nouvelle; sale = false;
    const f = L / H <= 0.8 ? 'p' : 'l', images = (jeux[f] ??= charge(f, () => { sale = true; }));
    const part = entre(cur, 0.03, 0.3);
    texte.style.opacity = 1 - part; texte.style.transform = `translateY(${-part * 60}px)`; texte.style.visibility = part === 1 ? 'hidden' : '';
    reperes.forEach((e, i) => e.classList.toggle('vu', cur > 0.62 + i * 0.1 && f === 'l'));
    let n = Math.round(entre(cur, 0, 0.66) * DERNIERE), d = 0;
    while (d <= DERNIERE && !images[n - d] && !images[n + d]) d++;
    n = images[n - d] ? n - d : n + d;
    const m = images[n];
    if (!m) return;
    const dp = Math.min(devicePixelRatio || 1, 2), s = Math.max(L / m.width, H / m.height), x0 = (L - m.width * s) / 2, y0 = (H - m.height * s) * (f === 'p' ? 0.9 : 0.75);
    const l = Math.round(L * dp), h = Math.round(H * dp);
    if (toile.width !== l || toile.height !== h) { toile.width = l; toile.height = h; }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(m, x0 * dp, y0 * dp, m.width * s * dp, m.height * s * dp);
    const q = p => p.map(([x, y]) => [x0 + x * m.width * s, y0 + y * m.height * s]);
    pose(pc, 1440, 900, q(coins[f][n].pc)); pose(tel, 400, 892, q(coins[f][n].tel));
  };
  requestAnimationFrame(tour);
}
