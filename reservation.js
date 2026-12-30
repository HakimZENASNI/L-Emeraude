/* Page de réservation. Sans GSAP, ou si le visiteur a demandé moins
   d'animations, tout fonctionne pareil, sans mouvement. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const { html, date, heure, personnes, jour, MOIS } = RESA;
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const anime = !calme && !!window.gsap;
const souris = matchMedia('(hover: hover) and (pointer: fine)').matches;
const form = $('.etapes'), fini = $('.fini');

const choix = { personnes: 2, date: null, heure: null };
let calendrier = [], max = 12, auto = 6, moisVu = 0;

$('#tel').href = RESA.tel;
$$('[data-tel]').forEach((a) => { a.href = RESA.tel; a.textContent = INFOS.telephone; });
$$('[data-roule]').forEach((a) => {
  const t = a.textContent.trim();
  a.setAttribute('aria-label', t);
  a.innerHTML = `<span class="roule" aria-hidden="true">${[...t].map((c, n) => `<i style="--n:${n}">${c}</i>`).join('')}</span>`;
});

/* octogone en pixels. GSAP exige des entiers et une espace après la virgule. */
const octogone = (l, h, k, cx = innerWidth / 2, cy = innerHeight / 2) => {
  const x = cx - l / 2, y = cy - h / 2, X = cx + l / 2, Y = cy + h / 2;
  return `polygon(${[[x + k, y], [X - k, y], [X, y + k], [X, Y - k], [X - k, Y], [x + k, Y], [x, Y - k], [x, y + k]].map((p) => p.map((v) => `${Math.round(v)}px`).join(' ')).join(', ')})`;
};
const couvrir = () => octogone(innerWidth * 2.2, innerHeight * 2.2, Math.min(innerWidth, innerHeight) * .5);

/* ================= LE RÉCIT ET LA GEMME ================= */

const LETTRES = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze'];
const raconter = () => {
  const n = choix.personnes;
  const textes = {
    personnes: `pour ${LETTRES[n] || n}`,
    date: choix.date ? date(choix.date) : 'quel jour',
    heure: choix.heure ? `à ${heure(choix.heure)}` : 'à quelle heure',
  };
  for (const [cle, texte] of Object.entries(textes)) {
    const s = $(`[data-recit=${cle}]`);
    if (s.dataset.texte === texte) continue;
    s.dataset.texte = texte;
    s.classList.toggle('vide', cle !== 'personnes' && !choix[cle]);
    s.innerHTML = `<span>${html(texte)}</span>`;
    if (anime) gsap.from(s.firstChild, { yPercent: 115, rotate: 4, duration: .9, ease: 'expo.out' });
  }
  const pas = choix.heure ? (complet() ? 4 : 3) : choix.date ? 2 : 1;
  $$('.cote polygon').forEach((p) => p.classList.toggle('on', p.dataset.pas <= pas));
};
const complet = () => ['nom', 'telephone', 'email'].every((n) => form[n].value.trim() && form[n].validity.valid);

/* ================= ÉTAPES ================= */

const montrer = (id, defiler) => {
  const e = $(id);
  if (!e.hidden) return;
  e.hidden = false;
  if (anime) gsap.fromTo([$('legend', e), ...$$(':scope > :not(legend)', e)], { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .07, ease: 'expo.out', clearProps: 'transform,opacity' });
  if (defiler) requestAnimationFrame(() => amener(e));
};
const amener = (e) => {
  const b = e.getBoundingClientRect(), bas = innerHeight - 90;
  if (b.bottom <= bas && b.top > 80) return;
  scrollTo({ top: scrollY + Math.min(b.top - 96, b.bottom - bas), behavior: calme ? 'auto' : 'smooth' });
};

const servicesDu = (iso) => calendrier.find((j) => j.date === iso)?.services.filter((s) => s.creneaux.length) || [];
const possible = (iso) => servicesDu(iso).some((s) => s.libre >= choix.personnes);

const dessinerNombres = () => {
  $('.nombres').innerHTML = Array.from({ length: max }, (_, n) => `<label><input type="radio" name="personnes" value="${n + 1}" aria-label="${personnes(n + 1)}"${n + 1 === choix.personnes ? ' checked' : ''}>${n + 1}</label>`).join('');
  aiderNombres();
};
const aiderNombres = () => {
  $('#aide-personnes').innerHTML = choix.personnes > auto
    ? 'Pour une grande table, nous vérifions la salle et vous répondons par e-mail.'
    : `Plus de ${max} ? Appelez-nous au <a href="${RESA.tel}">${html(INFOS.telephone)}</a>.`;
  $('.etape .btn span').textContent = choix.personnes > auto ? 'Envoyer la demande' : 'Réserver cette table';
};

const listeMois = () => [...new Set(calendrier.map((j) => j.date.slice(0, 7)))];
const dessinerMois = (sens = 0) => {
  const mois = listeMois(), m = mois[moisVu], [a, n] = m.split('-').map(Number);
  $('#nom-mois').textContent = `${MOIS[n - 1]} ${a}`;
  $$('[data-mois]').forEach((b) => { b.disabled = !mois[moisVu + Number(b.dataset.mois)]; });
  const vides = (jour(`${m}-01`).getUTCDay() + 6) % 7, total = new Date(Date.UTC(a, n, 0)).getUTCDate();
  // les semaines déjà passées ne prennent pas de place
  const debut = calendrier[0].date, passees = debut.startsWith(m) ? Math.floor((vides + Number(debut.slice(8)) - 1) / 7) * 7 : 0;
  $('.jours').innerHTML = [...Array(vides).fill('<span></span>'), ...Array.from({ length: total }, (_, k) => {
    const iso = `${m}-${String(k + 1).padStart(2, '0')}`, ok = possible(iso), plein = !ok && servicesDu(iso).length > 0;
    return `<button type="button" data-jour="${iso}" aria-label="${date(iso)}${ok ? '' : plein ? ', complet' : ', fermé'}" aria-pressed="${iso === choix.date}"${ok ? '' : ' disabled'} class="${plein ? 'complet' : ''}">${k + 1}</button>`;
  })].slice(passees).join('');
  if (anime && sens) gsap.fromTo('.jours > *', { x: sens * 34, opacity: 0 }, { x: 0, opacity: 1, duration: .6, stagger: .008, ease: 'expo.out', clearProps: 'transform,opacity' });
};

const dessinerHeures = (bouger) => {
  const services = servicesDu(choix.date);
  $('.creneaux').innerHTML = services.map((s) => `<h3>${s.nom === 'midi' ? 'Midi' : 'Soir'}</h3><div class="heures">${s.libre >= choix.personnes
    ? s.creneaux.map((h) => `<button type="button" data-heure="${h}" aria-pressed="${h === choix.heure}">${heure(h)}</button>`).join('')
    : '<p>Complet</p>'}</div>`).join('');
  if (anime && bouger) gsap.from('.heures > *', { y: 24, opacity: 0, duration: .7, stagger: .025, ease: 'expo.out', clearProps: 'transform,opacity' });
};

/* le choix d'heure ne survit que s'il reste valable */
const verifier = () => {
  if (choix.date && !possible(choix.date)) choix.date = null;
  if (choix.heure && !servicesDu(choix.date).some((s) => s.libre >= choix.personnes && s.creneaux.includes(choix.heure))) choix.heure = null;
  $('#e-heure').hidden = !choix.date;
  if (!choix.heure) $('#e-nom').hidden = true;
};

form.addEventListener('change', (e) => {
  if (e.target.name !== 'personnes') return;
  choix.personnes = Number(e.target.value);
  verifier(); aiderNombres(); dessinerMois(); if (choix.date) dessinerHeures(); raconter();
});
form.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.mois) { moisVu += Number(b.dataset.mois); dessinerMois(Number(b.dataset.mois)); }
  if (b.dataset.jour) {
    choix.date = b.dataset.jour;
    verifier();
    $$('.jours button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    const nouveau = $('#e-heure').hidden || !$('.creneaux').innerHTML;
    dessinerHeures(true);
    $('#e-heure').hidden = false;
    if (nouveau || !choix.heure) requestAnimationFrame(() => amener($('#e-heure')));
    raconter();
  }
  if (b.dataset.heure) {
    choix.heure = b.dataset.heure;
    $$('.heures button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    montrer('#e-nom', true);
    raconter();
  }
});
form.addEventListener('input', (e) => {
  const em = e.target.parentNode.querySelector('em');
  if (em) em.textContent = '';
  if (e.target.name !== 'personnes') raconter();
});

/* ================= ENVOI ================= */

const VIDE = { nom: 'Indiquez votre nom.', telephone: 'Indiquez un numéro où vous joindre.', email: 'Indiquez votre adresse e-mail.' };
const signaler = (nom, texte) => { const c = form[nom]; $('em', c.parentNode).textContent = texte; c.focus(); };

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const b = $('.etape .btn'), erreur = $('.etape .erreur');
  if (b.getAttribute('aria-busy') === 'true') return;
  erreur.textContent = '';
  if (!choix.date || !choix.heure) return amener($(choix.date ? '#e-heure' : '#e-date'));
  const manque = Object.keys(VIDE).filter((n) => !form[n].value.trim());
  manque.reverse().forEach((n) => signaler(n, VIDE[n]));
  if (manque.length) return;
  if (!form.email.validity.valid) return signaler('email', 'Cette adresse e-mail semble incomplète.');

  const fiche = { ...choix, nom: form.nom.value, telephone: form.telephone.value, email: form.email.value, message: form.message.value, site: form.site.value };
  b.setAttribute('aria-busy', 'true');
  try {
    const r = await RESA.appel('reserver', fiche);
    terminer({ ...fiche, ...r });
  } catch (err) {
    if (VIDE[err.type]) signaler(err.type, err.message);
    else if (err.type === 'reseau') erreur.textContent = `${err.message} Regardez si vous avez reçu un e-mail de confirmation. Sinon, réessayez ou appelez le ${INFOS.telephone}.`;
    else erreur.textContent = err.message;
    if (err.type === 'places') {
      try {
        await chercher();
        const avant = choix.heure;
        verifier(); dessinerMois(); if (choix.date) dessinerHeures(); raconter();
        if (avant && !choix.heure) { // l'étape du nom vient de se cacher : le message suit le client
          erreur.textContent = '';
          $$('.passager').forEach((x) => x.remove());
          const p = document.createElement('p'), ici = $(choix.date ? '#e-heure' : '#e-date');
          p.className = 'erreur passager'; p.setAttribute('role', 'alert'); p.textContent = err.message;
          ici.append(p); setTimeout(() => p.remove(), 12000); amener(ici);
        }
      } catch { /* le message d'erreur est déjà affiché */ }
    }
  } finally { b.removeAttribute('aria-busy'); }
});

/* ================= ÉCRAN FINAL ================= */

const ouvrirFini = ({ titre, quand, texte, actions, eteinte }) => {
  $('h2', fini).textContent = titre;
  $('.fini-quand').textContent = quand;
  $('.fini-texte').textContent = texte;
  $('.actions', fini).innerHTML = actions;
  $('.erreur', fini).textContent = '';
  $('.pierre', fini).classList.toggle('eteinte', !!eteinte);
  const deja = !fini.hidden;
  fini.hidden = false;
  $('main').inert = $('.nav').inert = true;
  document.body.style.overflow = 'hidden';
  if (anime) {
    if (!deja) gsap.fromTo(fini, { clipPath: octogone(2, 2, 0) }, { clipPath: couvrir(), duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath' });
    const d = deja ? 0 : .7;
    gsap.from($$('.pierre polygon', fini), { opacity: 0, scale: .3, rotate: () => gsap.utils.random(-50, 50), x: () => gsap.utils.random(-90, 90), y: () => gsap.utils.random(-90, 90), transformOrigin: '50% 50%', duration: 1.5, stagger: .06, delay: d, ease: 'expo.out', clearProps: 'all' });
    gsap.from([$('h2', fini), '.fini-quand', '.fini-texte', $('.actions', fini)], { y: 60, opacity: 0, duration: 1.1, stagger: .09, delay: d + .15, ease: 'expo.out', clearProps: 'transform,opacity' });
  }
  fini.focus({ preventScroll: true });
};

const resume = (r) => `${r.nom}, ${personnes(r.personnes)}, ${date(r.date)} à ${heure(r.heure)}.`;
const RETOUR = '<a class="btn" href="index.html">Retour au restaurant</a>';

const terminer = (r) => {
  const ok = r.statut === 'Confirmée';
  ouvrirFini({
    titre: ok ? 'C’est réservé' : 'Demande reçue',
    quand: resume(r),
    texte: ok
      ? (r.prevenu ? `La confirmation part vers ${r.email}. Elle contient un lien pour annuler.` : `Notez bien le jour et l’heure : l’e-mail de confirmation n’a pas pu partir. Pour annuler, appelez le ${INFOS.telephone}.`)
      : (r.prevenu ? `Votre table n’est pas encore confirmée. Nous vous répondons à ${r.email}.` : `Votre table n’est pas encore confirmée. Nous vous rappelons.`),
    actions: `${RETOUR}<button class="btn" type="button" data-encore>Faire une autre réservation</button>`,
  });
};

const lireLien = async () => {
  const m = /^#annuler=([\w-]+)\.([\w-]+)$/.exec(location.hash);
  if (!m) return false;
  const [, id, jeton] = m;
  try {
    const { reservation: r } = await RESA.appel('voir', { id, jeton });
    const active = r.statut === 'Confirmée' || r.statut === 'En attente';
    ouvrirFini({
      titre: active ? 'Annuler cette table ?' : r.statut === 'Annulée' ? 'Déjà annulée' : 'Demande refusée',
      quand: resume(r), texte: active ? 'Vous pourrez toujours en réserver une autre.' : 'Il n’y a plus rien à faire.',
      actions: active ? `<button class="btn" type="button" data-annuler>Annuler ma réservation</button><a class="btn" href="index.html">Garder ma table</a>` : RETOUR, eteinte: !active,
    });
    const b = $('[data-annuler]', fini);
    if (b) b.onclick = async () => {
      b.setAttribute('aria-busy', 'true');
      try {
        await RESA.appel('annuler', { id, jeton });
        ouvrirFini({ titre: 'C’est annulé', quand: resume(r), texte: 'Merci de nous avoir prévenus. À une prochaine fois.', actions: `${RETOUR}<button class="btn" type="button" data-encore>Réserver un autre jour</button>`, eteinte: true });
      } catch (err) { $('.erreur', fini).textContent = err.message; b.removeAttribute('aria-busy'); }
    };
  } catch (err) {
    ouvrirFini({ titre: 'Lien introuvable', quand: err.message, texte: `Téléphone : ${INFOS.telephone}`, actions: RETOUR, eteinte: true });
  }
  return true;
};
fini.addEventListener('click', (e) => { if (e.target.closest('[data-encore]')) { history.replaceState(null, '', location.pathname); location.reload(); } });
addEventListener('hashchange', lireLien);

/* ================= DÉPART ================= */

const chercher = async () => {
  const r = await RESA.appel('calendrier');
  calendrier = r.jours; max = r.max; auto = r.auto;
};
const enPanne = (texte) => {
  form.hidden = true;
  $('.panne').hidden = false;
  $('.panne p').textContent = texte;
  $('#secours').href = INFOS.reservation.secours;
  $('#secours').hidden = !INFOS.reservation.secours;
};

const demarrer = async () => {
  raconter();
  if (RESA.mode === 'absent') return enPanne('Un appel suffit, nous notons votre table tout de suite.');
  if (await lireLien()) return;
  try {
    await chercher();
    const premier = calendrier.find((j) => possible(j.date));
    moisVu = Math.max(0, listeMois().indexOf(premier?.date.slice(0, 7)));
    dessinerNombres(); dessinerMois();
    $('.attente').remove();
    montrer('#e-personnes'); montrer('#e-date');
  } catch (err) {
    console.error(err);
    enPanne('Les réservations en ligne ne répondent pas pour le moment. Appelez-nous, nous notons votre table tout de suite.');
  }
};

if (anime) {
  document.documentElement.classList.add('js');
  const g = () => { const b = $('.cote .pierre').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
  gsap.timeline({ onComplete: () => $('.voile').remove() })
    .fromTo('.voile', { clipPath: couvrir() }, { clipPath: () => octogone(130, 130, 38, ...g()), duration: 1.15, ease: 'expo.inOut', delay: .1 })
    .to('.voile', { clipPath: () => octogone(2, 2, 0, ...g()), duration: .4, ease: 'power2.in' })
    .from('.cote polygon', { opacity: 0, scale: .4, transformOrigin: '50% 50%', duration: .9, stagger: .05, ease: 'expo.out', clearProps: 'all' }, '<.15');
  gsap.from('.recit > span:first-child', { y: 60, opacity: 0, duration: 1.1, delay: .9, ease: 'expo.out', clearProps: 'all' });

  if (souris) {
    const cur = $('.curseur'), o = { duration: .18, ease: 'power3' }, l = { duration: 1, ease: 'power3' };
    const cx = gsap.quickTo(cur, 'x', o), cy = gsap.quickTo(cur, 'y', o);
    gsap.set('.cote .pierre', { transformPerspective: 600 });
    const rx = gsap.quickTo('.cote .pierre', 'rotationX', l), ry = gsap.quickTo('.cote .pierre', 'rotationY', l);
    addEventListener('pointermove', (e) => {
      cur.style.opacity = 1; cx(e.clientX); cy(e.clientY);
      ry((e.clientX / innerWidth - .5) * 50); rx((.5 - e.clientY / innerHeight) * 40);
      cur.classList.toggle('gros', !!e.target.closest?.('a, .btn, .fleche'));
    }, { passive: true });
  }
}
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
demarrer();
}
