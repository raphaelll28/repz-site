// Page vitrine d'un coach, sans installer l'app : https://repzcoach.app/coach?c=<adresse>.
// Mêmes fonctions serveur que l'app (get_coach_page, submit_coach_lead). La clé est la clé PUBLIABLE,
// prévue pour être visible : une page non publiée n'est jamais renvoyée, et les demandes ne sont pas lisibles ici.
(() => {
  const API = 'https://outmoalpawolhpmolvaf.supabase.co/rest/v1/rpc/';
  const KEY = 'sb_publishable_G9Ebe3Jo5FTOz1Z1Z6ENaQ_f1oNcz28';
  const INTERVALS = { month: 'par mois', week: 'par semaine', session: 'par séance' };
  const EXAMPLE = {
    name: 'Camille Dupont',
    specialty: 'Perte de poids et remise en forme',
    bio: 'Coach depuis 8 ans, je vous aide à perdre du poids sans régime strict, avec des séances adaptées à votre emploi du temps.',
    price_cents: 8900,
    interval: 'month',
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
    if (/^https:\/\//.test(p.photo || '')) {
      const img = new Image();
      img.alt = `Photo de ${name}`;
      img.onload = () => $('avatar').replaceChildren(img);
      img.src = p.photo;
    }

    $('offer-title').textContent = `Le suivi avec ${first}`;
    $('price').hidden = !(p.price_cents > 0 && INTERVALS[p.interval]);
    if (!$('price').hidden) {
      $('price-value').textContent = (p.price_cents / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
      $('price-interval').textContent = INTERVALS[p.interval];
    }
    $('form-intro').textContent = `Laissez vos coordonnées : ${first} vous recontacte pour en parler.`;
    $('sent-text').dataset.first = first;
    $('state').hidden = true;
    $('page').hidden = false;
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
    const { firstName, email, phone, message } = form.elements;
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
        p_message: message.value.trim() || null,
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
