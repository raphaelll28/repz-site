// Page vitrine d'un coach, sans installer l'app : https://repzcoach.app/coach?c=<adresse>.
// Mêmes fonctions serveur que l'app (get_coach_page, submit_coach_lead). La clé est la clé PUBLIABLE,
// prévue pour être visible : une page non publiée n'est jamais renvoyée, et les demandes ne sont pas lisibles ici.
(() => {
  const API = 'https://outmoalpawolhpmolvaf.supabase.co/rest/v1/rpc/';
  const KEY = 'sb_publishable_G9Ebe3Jo5FTOz1Z1Z6ENaQ_f1oNcz28';
  const INTERVALS = { month: 'par mois', week: 'par semaine', session: 'par séance', once: 'en une fois' };
  // Page d'exemple : coach inventé, silhouettes à la place des photos de clients, avis qui dit ce qu'il est.
  const pose = (w, h) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="#e4ddd3"/><g fill="#b9aea0"><circle cx="150" cy="118" r="38"/><path d="M${150 - w} 400C${150 - w} 260 ${150 - h} 176 150 176S${150 + w} 260 ${150 + w} 400z"/></g></svg>`)}`;
  const EXAMPLE = {
    name: 'Camille Dupont',
    specialty: 'Coaching perte de poids et remise en forme',
    bio: 'J’ai commencé le sport à 20 ans, sans jamais avoir aimé ça à l’école. C’est pour cela que j’accompagne surtout des débutants.\n\nAvec moi, pas de régime strict ni de séances de deux heures. On part de votre emploi du temps, on avance par petites étapes et on ajuste chaque semaine.',
    price_cents: 8900,
    interval: 'month',
    page: {
      headline: 'Retrouvez la forme sans y passer vos soirées',
      cover: `${location.origin}/coach-exemple.jpg`,
      place: 'both',
      city: 'Lyon',
      skills: ['Perte de poids', 'Débutants', 'Remise en forme', 'Renforcement'],
      since: 2018,
      career: [
        { years: 'Depuis 2022', title: 'Coach indépendant', place: 'À Lyon et en ligne' },
        { years: '2018 à 2022', title: 'Coach en salle de sport', place: 'Cours collectifs et suivi individuel' },
      ],
      diplomas: [
        { name: 'BPJEPS Activités de la forme', school: 'Diplôme d’État', year: '2018' },
        { name: 'Formation en nutrition du sport', year: '2021' },
      ],
      results: [
        { before: pose(88, 74), after: pose(68, 56), name: 'Exemple de client', text: 'Vos photos de clients apparaissent ici, avec leur accord.' },
        { before: pose(80, 66), after: pose(74, 62), name: 'Exemple de client', text: 'Une phrase explique la durée et le suivi.' },
      ],
      offers: [
        { name: 'Suivi en ligne', priceCents: 8900, interval: 'month', points: ['Programme mis à jour chaque mois', 'Bilan toutes les semaines', 'Réponses à vos messages'] },
        { name: 'Suivi et séances', priceCents: 19900, interval: 'month', best: true, points: ['Tout le suivi en ligne', '2 séances par mois avec moi', 'Correction de vos mouvements'] },
        { name: 'Séance seule', priceCents: 5500, interval: 'session', points: ['1 heure en salle ou en extérieur', 'Conseils pour la suite'] },
      ],
      reviews: [{ name: 'Exemple d’avis', text: 'Ici s’affichent les vrais mots de vos clients, avec leur prénom.' }],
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

  const isPhoto = (url) => typeof url === 'string' && (demo || /^https:\/\//.test(url)) && !!url;

  /** Image affichée une fois chargée ; rien si elle manque ou ne s'ouvre pas. */
  function image(url, alt, done) {
    if (!isPhoto(url)) return;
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

    const city = txt(page.city);
    const online = page.place === 'online' || page.place === 'both';
    const onSite = page.place === 'inperson' || page.place === 'both';
    show('place', [onSite && (city ? `En présentiel à ${city}` : 'En présentiel'), online && 'En ligne'].filter(Boolean).join(' et ').replace(' et En ligne', ' et en ligne'));

    const skills = (Array.isArray(page.skills) ? page.skills : []).map(txt).filter(Boolean);
    fill('skills', 'skills', skills.map((c) => el('li', '', c)));

    const years = new Date().getFullYear() - Number(page.since);
    show('facts', page.since > 1950 && years >= 1 ? `${years} an${years > 1 ? 's' : ''} d’expérience` : '');

    const career = list(page.career).filter((x) => txt(x.title));
    fill('career-card', 'career', career.map((x) => {
      const li = el('li');
      if (txt(x.years)) li.append(el('time', '', txt(x.years)));
      li.append(el('strong', '', txt(x.title)));
      if (txt(x.place)) li.append(el('span', '', txt(x.place)));
      return li;
    }));
    // « certifications » : ancienne forme, une simple liste de noms.
    const old = (Array.isArray(page.certifications) ? page.certifications : []).map((name) => ({ name }));
    const diplomas = [...list(page.diplomas), ...old].filter((x) => txt(x.name));
    fill('diplomas-card', 'diplomas', diplomas.map((x) => {
      const li = el('li');
      li.append(el('strong', '', txt(x.name)));
      const more = [txt(x.school), txt(x.year)].filter(Boolean).join(', ');
      if (more) li.append(el('span', '', more));
      return li;
    }));
    $('path-band').hidden = !career.length && !diplomas.length;

    const photos = (Array.isArray(page.photos) ? page.photos : []).filter((u) => isPhoto(u));
    fill('photos-card', 'photos', photos.map((u) => {
      const box = el('div');
      box.hidden = true;
      image(u, `${name} en séance`, (img) => {
        box.replaceChildren(img);
        box.hidden = false;
        $('photos-card').hidden = false;
      });
      return box;
    }));
    $('photos-card').hidden = true;
    $('photos').classList.toggle('single', photos.length === 1);

    // Ce qui est compris : tout, sauf si le coach a choisi.
    const kept = Array.isArray(page.included) ? page.included : null;
    for (const li of $('included').children) li.hidden = !!kept && !kept.includes(li.dataset.id);
    $('included-card').hidden = !!kept && !kept.length;

    const handle = txt(page.instagram).replace(/^@/, '');
    $('instagram').hidden = !/^[A-Za-z0-9._]{1,30}$/.test(handle);
    if (!$('instagram').hidden) {
      $('instagram').href = `https://www.instagram.com/${handle}/`;
      $('instagram').textContent = 'Instagram';
      $('instagram').setAttribute('aria-label', `Instagram de ${name}`);
    }

    const offers = list(page.offers).filter((o) => txt(o.name));
    fill('offers', 'offers', offers.map((o) => {
      const best = o.best === true && offers.length > 1;
      const card = el('article', best ? 'offer best' : 'offer');
      const title = el('h3', '', txt(o.name));
      if (best) title.append(el('span', 'tag', 'Conseillée'));
      card.append(title);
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

    const results = list(page.results).filter((x) => isPhoto(x.before) && isPhoto(x.after));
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

    $('results').classList.toggle('single', results.length === 1);

    const reviews = list(page.reviews).filter((x) => txt(x.text));
    fill('reviews-card', 'reviews', reviews.map((x) => {
      const q = el('blockquote');
      q.append(el('p', '', txt(x.text)));
      if (txt(x.name)) q.append(el('cite', '', txt(x.name)));
      return q;
    }));

    $('reviews').classList.toggle('single', reviews.length === 1);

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
    root.setProperty('--accent-btn', light > 0.3 ? '#ffffff' : '#161412');
    root.setProperty('--accent-text', 'var(--text)');
    document.body.dataset.own = '1';
  }

  function render(p) {
    const name = (p.name || '').trim() || 'Coach';
    const first = name.split(/\s+/)[0];
    document.title = `${name} · Coaching sportif`;
    applyBrand(p.brand_color);
    $('example').hidden = !demo;
    show('name', name);
    show('brand', txt(p.brand_name) || name);
    show('specialty', p.specialty);
    $('bio-card').hidden = !show('bio', p.bio);

    const page = p.page && typeof p.page === 'object' ? p.page : {};
    // Grande image : la photo de couverture, sinon la photo de profil, sinon les initiales sur la couleur du coach.
    const initials = el('span', '', name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase());
    initials.setAttribute('aria-hidden', 'true');
    $('shot').replaceChildren(initials);
    $('shot').classList.add('empty');
    const big = (img) => {
      $('shot').replaceChildren(img);
      $('shot').classList.remove('empty');
    };
    $('face').hidden = true;
    let covered = false;
    // Style choisi par le coach ; sans aucune photo, « photo » n'a pas de sens.
    const styles = ['color', 'photo', 'dark'];
    const wanted = (demo && params.get('style')) || page.style;
    const style = styles.includes(wanted) ? wanted : 'color';
    document.body.dataset.style = style === 'photo' && !isPhoto(page.cover) && !isPhoto(p.photo) ? 'color' : style;
    image(page.cover, `${name}, coach sportif`, (img) => {
      covered = true;
      big(img);
    });
    image(p.photo, `Photo de ${name}`, (img) => {
      if (!covered) big(img.cloneNode());
      if (!isPhoto(page.cover)) return;
      $('face').replaceChildren(img);
      $('face').hidden = false;
    });

    // Logo de la marque, entier.
    $('logo').hidden = true;
    image(p.brand_logo, `Logo ${txt(p.brand_name) || name}`, (img) => {
      $('logo').replaceChildren(img);
      $('logo').hidden = false;
    });

    const hasOffers = renderContent(page, name);
    $('offer-title').textContent = hasOffers ? 'Formules et prix' : `Le suivi avec ${first}`;
    $('bio-title').textContent = `Je suis ${first}`;
    $('form-title').textContent = 'Parlons de votre objectif';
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
