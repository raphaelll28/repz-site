// Page vitrine d'un coach, sans installer l'app : https://repzcoach.app/coach?c=<adresse>.
// Mêmes fonctions serveur que l'app (get_coach_page, submit_coach_lead). La clé est la clé PUBLIABLE,
// prévue pour être visible : une page non publiée n'est jamais renvoyée, et les demandes ne sont pas lisibles ici.
(() => {
  const API = 'https://outmoalpawolhpmolvaf.supabase.co/rest/v1/rpc/';
  const KEY = 'sb_publishable_G9Ebe3Jo5FTOz1Z1Z6ENaQ_f1oNcz28';
  const INTERVALS = { month: 'par mois', week: 'par semaine', session: 'par séance', once: 'en une fois' };
  const EXAMPLE = {
    name: 'Camille Dupont',
    specialty: 'Perte de poids et remise en forme',
    bio: 'Coach depuis 8 ans, je vous aide à perdre du poids sans régime strict, avec des séances adaptées à votre emploi du temps.',
    price_cents: 8900,
    interval: 'month',
    page: {
      headline: 'Retrouvez la forme sans y passer vos soirées',
      place: 'both',
      city: 'Lyon',
      certifications: ['BPJEPS Activités de la forme'],
      offers: [
        { name: 'Suivi en ligne', priceCents: 8900, interval: 'month', points: ['Programme mis à jour chaque mois', 'Bilan toutes les semaines'] },
        { name: 'Suivi et séances en salle', priceCents: 19900, interval: 'month', points: ['Tout le suivi en ligne', '2 séances par mois avec moi'] },
      ],
      faq: [
        { q: 'Faut-il aller en salle ?', a: 'Non. Le programme s’adapte au matériel que vous avez, même à la maison.' },
        { q: 'Je débute, est-ce pour moi ?', a: 'Oui. On commence doucement et chaque exercice est montré en vidéo.' },
      ],
    },
  };

  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const demo = params.has('exemple');
  const slug = (params.get('c') || '').trim().toLowerCase();

  async function rpc(name, body) {
    const res = await fetch(API + name, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined,
    });
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  }

  /** Google : seules les vraies pages de coach publiées peuvent être affichées, pas l'exemple ni un lien vide. */
  function hideFromGoogle() {
    if (document.querySelector('meta[name="robots"]')) return;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.append(meta);
  }

  function show(id, text) {
    const value = typeof text === 'string' ? text.trim() : '';
    $(id).textContent = value;
    $(id).hidden = !value;
    return !!value;
  }

  function state(title, text, retry) {
    $('state-title').textContent = title;
    $('state-text').textContent = text;
    $('retry').hidden = !retry;
    $('state').hidden = false;
    $('page').hidden = true;
  }

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const txt = (v) => (typeof v === 'string' ? v.trim() : '');
  const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
  const euros = (cents) => (cents / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: cents % 100 ? 2 : 0 });

  /** Image affichée une fois chargée ; rien si elle manque ou ne s'ouvre pas. */
  function image(url, alt, done) {
    if (!/^https:\/\//.test(url || '')) return;
    const img = new Image();
    img.alt = alt;
    img.onload = () => done(img);
    img.src = url;
  }

  /** Remplit une rubrique ; elle disparaît si elle n'a rien à montrer. */
  function fill(cardId, listId, nodes) {
    $(listId).replaceChildren(...nodes);
    $(cardId).hidden = !nodes.length;
  }

  /** Ce que le coach a rempli dans « Ma page vitrine » (accroche, formules, résultats, avis, questions). */
  function renderContent(page, name) {
    show('headline', page.headline);
    $('specialty').classList.toggle('lead', !txt(page.headline));

    $('cover').replaceChildren();
    document.body.classList.remove('has-cover');
    image(page.cover, '', (img) => {
      $('cover').replaceChildren(img);
      document.body.classList.add('has-cover');
    });

    const city = txt(page.city);
    const chips = [];
    if (page.place === 'online' || page.place === 'both') chips.push('En ligne');
    if (page.place === 'inperson' || page.place === 'both') chips.push(city ? `En présentiel à ${city}` : 'En présentiel');
    fill('chips', 'chips', chips.map((c) => el('li', '', c)));

    const certs = (Array.isArray(page.certifications) ? page.certifications : []).map(txt).filter(Boolean);
    fill('certifications', 'certifications', certs.map((c) => el('li', '', c)));

    const handle = txt(page.instagram).replace(/^@/, '');
    $('instagram').hidden = !/^[A-Za-z0-9._]{1,30}$/.test(handle);
    if (!$('instagram').hidden) {
      $('instagram').href = `https://www.instagram.com/${handle}/`;
      $('instagram').textContent = 'Instagram';
      $('instagram').setAttribute('aria-label', `Instagram de ${name}`);
    }

    const offers = list(page.offers).filter((o) => txt(o.name));
    fill('offers', 'offers', offers.map((o) => {
      const card = el('article', 'offer');
      card.append(el('h3', '', txt(o.name)));
      if (o.priceCents > 0) {
        const price = el('p', 'price', euros(o.priceCents));
        price.append(' ', el('small', '', INTERVALS[o.interval] || ''));
        card.append(price);
      }
      const points = (Array.isArray(o.points) ? o.points : []).map(txt).filter(Boolean);
      if (points.length) {
        const ul = el('ul', 'checks');
        ul.append(...points.map((t) => el('li', '', t)));
        card.append(ul);
      }
      const pick = el('a', 'ghost', 'Choisir');
      pick.href = '#form-card';
      pick.setAttribute('aria-label', `Choisir la formule ${txt(o.name)}`);
      pick.addEventListener('click', () => ($('offer-select').value = txt(o.name)));
      card.append(pick);
      return card;
    }));
    $('offers').classList.toggle('single', offers.length === 1);
    $('offer-field').hidden = offers.length < 2;
    $('offer-select').replaceChildren(...['Je ne sais pas encore', ...offers.map((o) => txt(o.name))].map((label, i) => {
      const opt = el('option', '', label);
      opt.value = i ? label : '';
      return opt;
    }));

    const results = list(page.results).filter((x) => /^https:\/\//.test(x.before || '') && /^https:\/\//.test(x.after || ''));
    fill('results-card', 'results', results.map((x) => {
      const who = txt(x.name) || 'Client';
      const fig = el('figure', 'result');
      const pair = el('div', 'pair');
      for (const [url, label] of [[x.before, 'Avant'], [x.after, 'Après']]) {
        const side = el('div', 'side');
        image(url, `${who}, ${label.toLowerCase()}`, (img) => side.prepend(img));
        side.append(el('span', '', label));
        pair.append(side);
      }
      const cap = el('figcaption');
      cap.append(el('strong', '', who));
      if (txt(x.text)) cap.append(el('span', '', txt(x.text)));
      fig.append(pair, cap);
      return fig;
    }));

    const reviews = list(page.reviews).filter((x) => txt(x.text));
    fill('reviews-card', 'reviews', reviews.map((x) => {
      const q = el('blockquote');
      q.append(el('p', '', txt(x.text)));
      if (txt(x.name)) q.append(el('cite', '', txt(x.name)));
      return q;
    }));

    const faq = list(page.faq).filter((x) => txt(x.q) && txt(x.a));
    fill('faq-card', 'faq', faq.map((x) => {
      const d = el('details');
      d.append(el('summary', '', txt(x.q)), el('p', '', txt(x.a)));
      return d;
    }));
    $('included-title').hidden = !offers.length;
    return offers.length > 0;
  }

  /** Téléphone : bouton de demande toujours visible, sauf quand le formulaire est à l'écran. */
  function watchBar() {
    if (!('IntersectionObserver' in window)) return;
    const seen = new Set();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen[e.isIntersecting ? 'add' : 'delete'](e.target);
      $('bar').hidden = seen.size > 0 || !$('sent').hidden;
    });
    io.observe(document.querySelector('.actions'));
    io.observe($('form-card'));
    io.observe($('sent'));
  }

  /** Couleur de marque du coach : texte des boutons en blanc ou en noir selon ce qui se lit le mieux. */
  function applyBrand(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return;
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const root = document.documentElement.style;
    root.setProperty('--accent', hex);
    root.setProperty('--accent-ink', light > 0.3 ? '#141416' : '#ffffff');
    root.setProperty('--accent-text', 'var(--text)');
  }

  function render(p) {
    const name = (p.name || '').trim() || 'Coach';
    const first = name.split(/\s+/)[0];
    document.title = `${name} · Coaching sportif`;
    applyBrand(p.brand_color);
    $('example').hidden = !demo;
    show('name', name);
    show('brand', p.brand_name === name ? '' : p.brand_name);
    show('specialty', p.specialty);
    $('bio-card').hidden = !show('bio', p.bio);

    const initials = document.createElement('span');
    initials.textContent = name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
    initials.setAttribute('aria-hidden', 'true');
    $('avatar').replaceChildren(initials);
    image(p.photo, `Photo de ${name}`, (img) => $('avatar').replaceChildren(img));

    // Logo de la marque, entier.
    $('logo').hidden = true;
    image(p.brand_logo, `Logo ${txt(p.brand_name) || name}`, (img) => {
      $('logo').replaceChildren(img);
      $('logo').hidden = false;
    });

    const hasOffers = renderContent(p.page && typeof p.page === 'object' ? p.page : {}, name);
    $('offer-title').textContent = `Le suivi avec ${first}`;
    $('price').hidden = hasOffers || !(p.price_cents > 0 && INTERVALS[p.interval]);
    if (!$('price').hidden) {
      $('price-value').textContent = euros(p.price_cents);
      $('price-interval').textContent = INTERVALS[p.interval];
    }
    $('step-2').textContent = `${first} vous recontacte`;
    $('form-intro').textContent = `Laissez vos coordonnées : ${first} vous recontacte pour en parler.`;
    $('sent-text').dataset.first = first;
    $('state').hidden = true;
    $('page').hidden = false;
    watchBar();
  }

  async function load() {
    if (demo || !slug) hideFromGoogle();
    if (demo) return render(EXAMPLE);
    if (!slug) return state('Page introuvable', 'Le lien est incomplet. Demandez-le à nouveau à votre coach.');
    state('Chargement…', '');
    try {
      const p = await rpc('get_coach_page', { p_slug: slug });
      if (p) return render(p);
      hideFromGoogle();
      state('Page introuvable', 'Cette page n’existe pas ou n’est plus en ligne. Vérifiez le lien reçu.');
    } catch {
      state('Connexion impossible', 'Vérifiez votre connexion internet et réessayez.', true);
    }
  }

  const SEND_ERRORS = {
    not_found: 'Cette page n’est plus en ligne.',
    invalid_name: 'Indiquez votre prénom.',
    invalid_email: 'L’adresse e-mail ne semble pas valide.',
    too_many: 'Trop de demandes ont été envoyées aujourd’hui. Réessayez demain.',
  };

  function fieldError(input, text) {
    show(`e-${input.name}`, text);
    input.setAttribute('aria-invalid', String(!!text));
    return !text;
  }

  const form = $('form');
  form.addEventListener('input', (e) => {
    if (e.target.getAttribute('aria-invalid') === 'true') fieldError(e.target, '');
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const { firstName, email, phone, message, offer } = form.elements;
    const okName = fieldError(firstName, firstName.value.trim() ? '' : 'Indiquez votre prénom.');
    const okEmail = fieldError(email, /^\S+@\S+\.\S+$/.test(email.value.trim()) ? '' : 'Indiquez une adresse e-mail valide : le coach vous répondra dessus.');
    show('send-error', '');
    if (!okName || !okEmail) return (okName ? email : firstName).focus();
    if (demo) return void show('send-error', 'Ceci est un exemple : la demande n’est pas envoyée.');

    const button = $('send');
    button.disabled = true;
    button.textContent = 'Envoi…';
    try {
      const res = await rpc('submit_coach_lead', {
        p_slug: slug,
        p_first_name: firstName.value.trim(),
        p_email: email.value.trim(),
        p_phone: phone.value.trim() || null,
        p_message: [offer.value && `Formule : ${offer.value}`, message.value.trim()].filter(Boolean).join('\n') || null,
      });
      if (res === 'ok') {
        $('sent-text').textContent = `${$('sent-text').dataset.first} a reçu votre demande et vous répondra à ${email.value.trim()}.`;
        $('form-card').hidden = true;
        $('sent').hidden = false;
        $('sent').focus();
      } else show('send-error', SEND_ERRORS[res] || 'La demande n’a pas pu être envoyée.');
    } catch {
      show('send-error', 'La demande n’a pas pu être envoyée. Vérifiez votre connexion et réessayez.');
    } finally {
      button.disabled = false;
      button.textContent = 'Envoyer ma demande';
    }
  });
  $('retry').addEventListener('click', load);
  load();
})();
