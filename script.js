/* L'Émeraude : contenu puis animations.
   Sans les bibliothèques, ou si le visiteur a demandé moins d'animations,
   le site reste complet et lisible : seules les animations disparaissent. */
{
const I = window.INFOS;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const photo = (src, w, h) => /images\.unsplash/.test(src) ? `${src}?auto=format&fit=crop&q=75&w=${w}${h ? `&h=${h}` : ''}` : src;
const BASE = 'https://images.unsplash.com/photo-';
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const anime = !calme && window.gsap && window.ScrollTrigger;
const souris = matchMedia('(hover: hover) and (pointer: fine)').matches;
const petit = () => innerWidth <= 820;

/* ================= CONTENU ================= */

$('.scene').innerHTML = I.signatures.map((p, n) => `
  <article class="plat" style="z-index:${n + 1}">
    <img src="${photo(p.photo, 1900, 1200)}${p.cadrage ? `&crop=${p.cadrage}` : ''}" alt="${p.nom}" ${n ? 'loading="lazy"' : ''}>
    <div class="plat-texte"><h3>${p.nom}</h3><p>${p.texte}</p></div>
  </article>`).join('') +
  `<div class="reperage">${I.signatures.map((p, n) => `<button type="button" data-n="${n}" aria-label="Voir : ${p.nom}">${p.nom}</button>`).join('')}</div>`;

const rayons = Object.entries(I.carte);
const slug = (n) => `rayon-${n}`;
$('.rayons').innerHTML = rayons.map(([nom], n) => `<a href="#${slug(n)}">${nom}</a>`).join('');
$('.liste').innerHTML = rayons.map(([nom, plats], n) => `
  <section class="rayon" id="${slug(n)}"><h3>${nom}</h3><ul>${plats.map((p) => `
    <li class="ligne" data-photo="${photo(p.photo, 560, 720)}">
      <h4>${p.nom}</h4><p>${p.texte}</p>${p.prix ? `<p class="prix">${p.prix}</p>` : ''}
      <img src="${photo(p.photo, 200, 200)}" alt="" loading="lazy">
    </li>`).join('')}</ul></section>`).join('');

const tousPlats = rayons.flatMap(([, plats]) => plats);
$$('.rang').forEach((r, n) => {
  const moitie = tousPlats.filter((_, k) => k % 2 === n);
  const bloc = moitie.map((p) => `<span data-photo="${photo(p.photo, 560, 720)}">${p.nom}<svg><use href="#gemme"/></svg></span>`).join('');
  r.innerHTML = bloc + bloc;
});

$('.vitrine').innerHTML = I.desserts.map((p) => `
  <figure class="gateau"><div class="cadre"><div><img src="${photo(p.photo, 700, 1000)}" alt="${p.nom}" loading="lazy"></div></div><figcaption>${p.nom}</figcaption></figure>`).join('');

$$('.lucarne').forEach((l) => { l.innerHTML = `<img src="${photo(BASE + l.dataset.photo, 320, 160)}" alt="">`; });

const virgule = (v) => v.toFixed(1).replace('.', ',');
$('#chiffre').textContent = virgule(I.note.valeur);
$('#note-texte').textContent = I.note.texte;
$('.etoiles').style.setProperty('--part', `${I.note.valeur / 5 * 100}%`);
$('.cartes').innerHTML = I.avis.map((a) => `<article><p class="source">${a.source}</p><h3>${a.titre}</h3><p>${a.texte}</p></article>`).join('');

$('address').innerHTML = I.adresse.join('<br>');
$('#itineraire').href = I.itineraire;
$('#tel').href = `tel:+33${I.telephone.replace(/\s/g, '').slice(1)}`;
$('#tel').textContent = I.telephone;

/* horaires et statut, à l'heure de Lyon */
{
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false })
    .formatToParts(new Date()).map((p) => [p.type, p.value]));
  const jour = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(parts.weekday);
  const heure = `${parts.hour}:${parts.minute}`;
  const joli = (h) => h.replace(':', 'h').replace(/h00$/, 'h').replace(/^0/, '');
  $('.venir tbody').innerHTML = I.horaires.map((h, n) => `<tr class="${n === jour ? 'jour' : ''}"><th scope="row">${h.jour}</th><td>${h.services.map(([a, b]) => `${joli(a)} à ${joli(b)}`).join('<br>') || 'Fermé'}</td></tr>`).join('');
  const services = I.horaires[jour].services;
  const encours = services.find(([a, b]) => heure >= a && heure < b);
  const suivant = services.find(([a]) => heure < a);
  let texte;
  if (encours) texte = `Ouvert, jusqu’à ${joli(encours[1])}`;
  else if (suivant) texte = `Fermé, ouvre à ${joli(suivant[0])}`;
  else {
    let d = 1;
    while (d < 7 && !I.horaires[(jour + d) % 7].services.length) d++;
    const s = I.horaires[(jour + d) % 7];
    texte = `Fermé, ouvre ${d === 1 ? 'demain' : s.jour.toLowerCase()} à ${joli(s.services[0][0])}`;
  }
  $('.statut').textContent = texte;
  $('.statut').classList.toggle('ouvert', !!encours);
}

/* ================= PETITES INTERACTIONS ================= */

/* texte des liens qui roule lettre par lettre */
$$('[data-roule]').forEach((a) => {
  const t = a.textContent.trim();
  a.setAttribute('aria-label', t);
  a.innerHTML = `<span class="roule" aria-hidden="true">${[...t].map((c, n) => `<i style="--n:${n}">${c}</i>`).join('')}</span>`;
});

const nav = $('.nav'), menu = $('.menu'), burger = $('.burger');
$$('a', menu).forEach((a, n) => a.style.setProperty('--n', n));
let lenis = null;
const ouvrirMenu = (oui) => {
  menu.classList.toggle('ouvert', oui);
  menu.inert = !oui;
  nav.classList.toggle('ouverte', oui);
  burger.setAttribute('aria-expanded', oui);
  burger.setAttribute('aria-label', oui ? 'Fermer le menu' : 'Ouvrir le menu');
  if (lenis) oui ? lenis.stop() : lenis.start();
};
burger.addEventListener('click', () => ouvrirMenu(!menu.classList.contains('ouvert')));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('ouvert')) { ouvrirMenu(false); burger.focus(); } });

let dernierY = 0;
const majNav = () => {
  const y = scrollY;
  nav.classList.toggle('posee', y > innerHeight * .75);
  if (Math.abs(y - dernierY) > 6) {
    nav.classList.toggle('cachee', y > dernierY && y > innerHeight * .75);
    dernierY = y;
  }
};
addEventListener('scroll', majNav, { passive: true });
majNav();

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const cible = $(a.getAttribute('href'));
  if (!cible) return;
  e.preventDefault();
  ouvrirMenu(false);
  const marge = cible.classList.contains('rayon') ? (petit() ? -70 : -100) : 0;
  if (lenis) lenis.scrollTo(cible, { offset: marge, duration: 1.6 });
  else scrollTo({ top: cible.getBoundingClientRect().top + scrollY + marge });
});

/* rubrique active de la carte */
const liens = $$('.rayons a');
const veilleur = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  liens.forEach((l) => l.classList.toggle('on', l.hash === `#${e.target.id}`));
  const on = $('.rayons .on'), bande = $('.rayons');
  if (petit() && on) bande.scrollTo({ left: on.offsetLeft - 20, behavior: calme ? 'auto' : 'smooth' });
}), { rootMargin: '-30% 0px -60%' });
$$('.rayon').forEach((r) => veilleur.observe(r));
liens[0].classList.add('on');

$$('.cartes article').forEach((c) => {
  const suit = (e) => { const b = c.getBoundingClientRect(); c.style.setProperty('--x', `${e.clientX - b.left}px`); c.style.setProperty('--y', `${e.clientY - b.top}px`); };
  c.addEventListener('pointerenter', suit);
  c.addEventListener('pointerleave', suit);
});

/* ================= LA GEMME EN 3D ================= */
/* même taille que le logo : une table, une couronne, une pointe */
const pointeur = { x: 0, y: 0 };
let elan = 0; // vitesse de défilement, fait tourner la gemme

const gemme = (toile, encre) => {
  const c = toile.getContext('2d');
  const N = 8, tour = (r, y, d) => Array.from({ length: N }, (_, i) => { const a = (i + d) / N * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  const S = [...tour(.56, -.52, 0), ...tour(1, -.16, .5), [0, 1, 0]];
  const F = [Array.from({ length: N }, (_, i) => i)];
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    F.push([i, j, N + i], [N + i, N + j, j], [N + i, N + j, 2 * N]);
  }
  const L = [-.45, -.7, -.55];
  let angle = .4, vx = 0, vy = 0, T = 0, visible = true;
  const taille = () => { const d = Math.min(devicePixelRatio || 1, 2); T = toile.clientWidth; toile.width = toile.height = T * d; c.setTransform(d, 0, 0, d, 0, 0); };
  const dessine = () => {
    vx += (pointeur.x - vx) * .05; vy += (pointeur.y - vy) * .05;
    const a = angle + vx * .7, b = -.32 + vy * .35;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    const R = S.map(([x, y, z]) => { const X = x * ca - z * sa, Z = x * sa + z * ca; return [X, y * cb - Z * sb, y * sb + Z * cb]; });
    const P = R.map(([x, y, z]) => { const k = 3.6 / (3.6 + z); return [T / 2 + x * k * T * .4, T * .42 + y * k * T * .4]; });
    c.clearRect(0, 0, T, T);
    const faces = F.map((f) => {
      const [p, q, r] = [R[f[0]], R[f[1]], R[f[2]]];
      const u = q.map((v, i) => v - p[i]), w = r.map((v, i) => v - p[i]);
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const m = Math.hypot(...n), g = f.map((i) => R[i]).reduce((s, v) => s.map((t, i) => t + v[i] / f.length), [0, 0, 0]);
      if (n[0] * g[0] + n[1] * (g[1] - .1) + n[2] * g[2] < 0) n = n.map((v) => -v);
      n = n.map((v) => v / m);
      return { f, z: g[2], avant: n[2] < 0, eclat: Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) };
    }).sort((p, q) => q.z - p.z);
    for (const { f, avant, eclat } of faces) {
      c.beginPath();
      f.forEach((i, n) => c[n ? 'lineTo' : 'moveTo'](...P[i]));
      c.closePath();
      if (avant) {
        const feu = eclat > .93;
        c.fillStyle = feu ? `rgba(212,150,83,${(eclat - .93) * 9})` : `rgba(${encre},${.03 + eclat * eclat * .26})`;
        c.fill();
      }
      c.strokeStyle = `rgba(${encre},${avant ? .85 : .16})`;
      c.lineWidth = 1;
      c.stroke();
    }
  };
  taille(); dessine();
  new ResizeObserver(() => { taille(); dessine(); }).observe(toile);
  if (!anime) return;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(toile);
  gsap.ticker.add((t, dt) => { if (!visible) return; angle += dt * .00022 + elan * .0009; dessine(); });
};
gemme($('.hero .gemme'), '216,203,184');
gemme($('.reserver .gemme'), '44,44,44');

/* ================= ANIMATIONS ================= */
if (anime) {
  const racine = document.documentElement;
  racine.classList.add('js');
  gsap.registerPlugin(ScrollTrigger);
  history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  if (window.Lenis) {
    lenis = new Lenis({ lerp: .1 });
    lenis.on('scroll', ({ velocity }) => { elan = velocity; ScrollTrigger.update(); });
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* découpe un titre en lettres masquées, lisible par les lecteurs d'écran */
  const lettres = (el) => {
    const t = el.textContent.trim();
    if (/^H\d$/.test(el.tagName)) el.setAttribute('aria-label', t);
    el.innerHTML = t.split(/(?<=[ -])/).map((m) => `<span aria-hidden="true" style="display:inline-block;white-space:nowrap">${[...m.trim()].map((c) => `<span class="mask"><span>${c}</span></span>`).join('')}</span>${m.endsWith(' ') ? ' ' : ''}`).join('');
    return $$('.mask > span', el);
  };

  /* taille émeraude : octogone centré, en pixels */
  const taille = (l, h, coupe) => {
    const W = innerWidth, H = $('.hero').offsetHeight, x = (W - l) / 2, y = (H - h) / 2, X = x + l, Y = y + h, k = coupe;
    return `polygon(${[[x + k, y], [X - k, y], [X, y + k], [X, Y - k], [X - k, Y], [x + k, Y], [x, Y - k], [x, y + k]].map((p) => p.map((v) => `${Math.round(v)}px`).join(' ')).join(', ')})`; // GSAP exige des entiers et une espace après la virgule
  };
  const plein = () => taille(innerWidth, $('.hero').offsetHeight, 0);
  const point = () => taille(2, 2, 0);

  /* ---- ouverture ---- */
  const h1 = lettres($('.hero h1'));
  if (lenis) lenis.stop();
  gsap.set(h1, { yPercent: 120 });
  gsap.set('.hero .meta span', { opacity: 0, y: 20 });
  gsap.set('.nav', { opacity: 0 });
  gsap.set('.hero-ouvre', { clipPath: point() });
  gsap.set('.hero .gemme', { scale: .4, opacity: 0 });
  gsap.timeline({ onComplete: () => { $('.intro').remove(); gsap.set('.hero-ouvre', { clearProps: 'clipPath' }); } })
    .to('.intro path', { strokeDashoffset: 0, duration: 1, stagger: .1, ease: 'power2.inOut' })
    .to('.intro svg', { scale: 1.5, opacity: 0, duration: .7, ease: 'power2.in' }, '>-.1')
    .fromTo('.hero-ouvre', { clipPath: () => taille(180, 210, 45) }, { clipPath: plein, duration: 1.5, ease: 'expo.inOut', immediateRender: false }, '<.15')
    .to('.hero .gemme', { scale: 1, opacity: 1, duration: 1.8, ease: 'expo.out' }, '<.5')
    .to(h1, { yPercent: 0, duration: 1.3, stagger: .045, ease: 'expo.out' }, '<.25')
    .to('.hero .meta span', { opacity: 1, y: 0, duration: 1, stagger: .1, ease: 'power3.out' }, '<.4')
    .to('.nav', { opacity: 1, duration: .8, clearProps: 'opacity' }, '<')
    .add(() => { if (lenis && !menu.classList.contains('ouvert')) lenis.start(); }, '<');

  /* ---- la salle se referme en émeraude, « Fait maison » s'écarte ---- */
  const fin = () => petit()
    ? taille(innerWidth * .74, Math.min(innerHeight * .56, innerWidth * 1.08), innerWidth * .15)
    : taille(Math.min(innerWidth * .36, innerHeight * .54), innerHeight * .66, innerHeight * .12);
  const cote = (s) => petit() ? { yPercent: s * -140 } : { xPercent: s * -140 };
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=140%', pin: true, scrub: .6, invalidateOnRefresh: true }, defaults: { ease: 'none' } })
    .fromTo('.hero-clip', { clipPath: plein }, { clipPath: fin, duration: 1, ease: 'power1.inOut' }, 0)
    .fromTo('.hero-photo', { scale: 1.18 }, { scale: 1, duration: 1.2 }, 0)
    .to('.hero h1', { yPercent: 160, duration: .5 }, 0)
    .fromTo('.hero .gemme', { yPercent: 0 }, { yPercent: 12, duration: 1 }, 0)
    .fromTo('.hero .meta', { autoAlpha: 1 }, { autoAlpha: 0, duration: .2 }, 0)
    .fromTo('.duo span:first-child', { ...cote(-1), opacity: 0 }, { xPercent: 0, yPercent: 0, opacity: 1, duration: .6, ease: 'power2.out' }, .5)
    .fromTo('.duo span:last-child', { ...cote(1), opacity: 0 }, { xPercent: 0, yPercent: 0, opacity: 1, duration: .6, ease: 'power2.out' }, .5)
    .to({}, { duration: .15 });

  /* ---- la phrase s'éclaire mot à mot ---- */
  {
    const p = $('.phrase');
    [...p.childNodes].forEach((n) => {
      if (n.nodeType !== 3) return;
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((m) => {
        if (!m.trim()) return f.append(m);
        const s = document.createElement('span'); s.className = 'mot-a-mot'; s.textContent = m; f.append(s);
      });
      n.replaceWith(f);
    });
    gsap.fromTo('.mot-a-mot', { opacity: .14 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 78%', end: 'bottom 48%', scrub: .5 } });
    $$('.lucarne').forEach((l) => gsap.fromTo(l, { scaleX: 0 }, { scaleX: 1, ease: 'power2.out', scrollTrigger: { trigger: l, start: 'top 82%', end: 'top 52%', scrub: .5 } }));
    $$('.lucarne img').forEach((i) => gsap.fromTo(i, { scale: 1.9 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: i.parentNode, start: 'top 90%', end: 'top 20%', scrub: true } }));
  }
  gsap.from('.reperes li', { y: 50, opacity: 0, duration: 1.1, stagger: .09, ease: 'expo.out', scrollTrigger: { trigger: '.reperes', start: 'top 88%' } });

  /* ---- défilé : accélère et change de sens avec le défilement ---- */
  $$('.rang').forEach((r, n) => {
    let x = 0, sens = n ? 1 : -1, vitesse = 1, moitie = r.scrollWidth / 2, visible = false, arret = false;
    new ResizeObserver(() => { moitie = r.scrollWidth / 2; }).observe(r);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(r);
    if (souris) { r.addEventListener('pointerenter', () => { arret = true; }); r.addEventListener('pointerleave', () => { arret = false; }); }
    gsap.ticker.add((t, dt) => {
      if (!visible) return;
      vitesse += ((arret ? .12 : 1) - vitesse) * .08;
      x += sens * dt * .06 * vitesse + (n ? 1 : -1) * elan * .55;
      x = ((x % moitie) - moitie) % moitie;
      r.style.transform = `translate3d(${x}px,0,0)`;
    });
  });

  /* ---- signatures : chaque plat s'ouvre dans l'émeraude du précédent ---- */
  {
    const plats = $$('.plat'), boutons = $$('.reperage button'), titres = plats.map((p) => lettres($('h3', p)));
    const allumer = (n) => boutons.forEach((b, k) => b.classList.toggle('on', k === n));
    allumer(0);
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.scene', start: 'top top', end: () => `+=${plats.length * 95}%`, pin: true, scrub: .5, invalidateOnRefresh: true,
        onUpdate: (s) => allumer(Math.min(plats.length - 1, Math.floor(s.progress * tl.duration() + .45))),
      },
    });
    plats.forEach((p, n) => {
      const img = $('img', p), txt = $('p', p);
      if (n) {
        tl.fromTo(p, { clipPath: point }, { clipPath: () => taille(innerWidth * .4, innerHeight * .5, Math.min(innerWidth, innerHeight) * .12), duration: .3, ease: 'power2.out' }, n - .5)
          .to(p, { clipPath: plein, duration: .35, ease: 'power2.in' }, n - .2)
          .fromTo(img, { scale: 1.5 }, { scale: 1.08, duration: .65 }, n - .5)
          .fromTo(titres[n], { yPercent: 125 }, { yPercent: 0, duration: .3, stagger: .008, ease: 'power3.out' }, n + .05)
          .fromTo(txt, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .22 }, n + .2);
      } else {
        gsap.from(titres[0], { yPercent: 125, duration: 1.2, stagger: .03, ease: 'expo.out', scrollTrigger: { trigger: '.scene', start: 'top 35%' } });
        gsap.from(txt, { opacity: 0, y: 30, duration: 1, delay: .3, scrollTrigger: { trigger: '.scene', start: 'top 35%' } });
        gsap.fromTo(img, { yPercent: -14, scale: 1.3 }, { yPercent: 0, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.scene', start: 'top bottom', end: 'top top', scrub: true } });
      }
      if (n < plats.length - 1) tl.to($('.plat-texte', p), { y: -90, opacity: 0, duration: .3 }, n + .5);
    });
    tl.to({}, { duration: .4 });
    boutons.forEach((b, n) => b.addEventListener('click', () => {
      const s = tl.scrollTrigger, y = s.start + (s.end - s.start) * Math.min(1, (n + .45) / tl.duration());
      lenis ? lenis.scrollTo(n ? y : s.start, { duration: 1.4 }) : scrollTo(0, y);
    }));
    /* la photo suit légèrement la souris */
    if (souris) {
      const couches = plats.map((p) => [gsap.quickTo($('img', p), 'x', { duration: 1, ease: 'power3' }), gsap.quickTo($('img', p), 'y', { duration: 1, ease: 'power3' })]);
      $('.scene').addEventListener('pointermove', (e) => couches.forEach(([x, y]) => { x((.5 - e.clientX / innerWidth) * 36); y((.5 - e.clientY / innerHeight) * 24); }));
    }
  }

  /* ---- titres et listes ---- */
  $$('.titre').forEach((t) => gsap.from(lettres(t), { yPercent: 125, rotate: 6, duration: 1.3, stagger: .03, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 85%' } }));
  ScrollTrigger.batch('.ligne', { start: 'top 94%', once: true, onEnter: (l) => gsap.fromTo(l.map((e) => $('h4', e)), { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .06, ease: 'expo.out', clearProps: 'transform,opacity' }) });

  gsap.fromTo('.croise span:first-child', { xPercent: 34 }, { xPercent: -6, ease: 'none', scrollTrigger: { trigger: '.croise', start: 'top bottom', end: 'bottom top', scrub: .5 } });
  gsap.fromTo('.croise span:last-child', { xPercent: -34 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: '.croise', start: 'top bottom', end: 'bottom top', scrub: .5 } });
  $$('.gateau').forEach((g, n) => {
    gsap.fromTo(g, { y: 60 + (n % 4) * 45 }, { y: -(20 + (n % 4) * 26), ease: 'none', scrollTrigger: { trigger: '.vitrine', start: 'top bottom', end: 'bottom top', scrub: .6 } });
    gsap.fromTo($('img', g), { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.vitrine', start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---- note qui compte, étoiles qui se remplissent ---- */
  {
    const v = { n: 0 };
    gsap.to(v, { n: I.note.valeur, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: '.score', start: 'top 80%' }, onUpdate: () => { $('#chiffre').textContent = virgule(v.n); $('.etoiles').style.setProperty('--part', `${v.n / 5 * 100}%`); } });
    gsap.from('.cartes article > *', { y: 40, opacity: 0, duration: 1, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: '.cartes', start: 'top 85%' } });
  }

  /* ---- le quai s'ouvre en émeraude ---- */
  const oct = (m, k) => `polygon(${m + k}% ${m}%, ${100 - m - k}% ${m}%, ${100 - m}% ${m + k}%, ${100 - m}% ${100 - m - k}%, ${100 - m - k}% ${100 - m}%, ${m + k}% ${100 - m}%, ${m}% ${100 - m - k}%, ${m}% ${m + k}%)`;
  gsap.fromTo('.quai', { clipPath: oct(22, 12) }, { clipPath: oct(0, 0), ease: 'none', scrollTrigger: { trigger: '.quai', start: 'top 85%', end: 'top top', scrub: .4 } });
  gsap.fromTo('.quai img', { yPercent: -16 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.quai', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.venir tr', { opacity: 0, x: 60, duration: .9, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: '.venir table', start: 'top 85%' } });

  /* ---- grand mot du pied de page : monte, puis fuit la souris ---- */
  {
    const mot = $('.mot');
    mot.innerHTML = [...mot.textContent].map((c) => `<span><span>${c}</span></span>`).join('');
    const ext = $$(':scope > span', mot);
    gsap.from(ext, { yPercent: 110, stagger: .06, ease: 'power2.out', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: .6 } });
    if (souris) {
      const m = ext.map((s) => gsap.quickTo(s.firstChild, 'y', { duration: .6, ease: 'power3' }));
      mot.addEventListener('pointermove', (e) => ext.forEach((s, n) => { const b = s.getBoundingClientRect(), d = Math.abs(e.clientX - b.left - b.width / 2) / (innerWidth * .16); m[n](d < 1 ? -(1 - d) * b.height * .22 : 0); }));
      mot.addEventListener('pointerleave', () => m.forEach((f) => f(0)));
    }
  }

  /* ---- signature : écrite de gauche à droite, puis soulignée ---- */
  gsap.timeline({ scrollTrigger: { trigger: '.signature', start: 'top bottom' }, delay: .25 })
    .from('.signature span', { opacity: 0, duration: .6 })
    .fromTo('.signature b', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power2.inOut', clearProps: 'clipPath' }, '<.2')
    .fromTo('.signature path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .9, ease: 'power2.out', clearProps: 'strokeDashoffset' }, '>-.25');

  /* ---- souris : curseur, photo qui suit, boutons aimantés ---- */
  if (souris) {
    const cur = $('.curseur'), sui = $('.suiveur');
    const cx = gsap.quickTo(cur, 'x', { duration: .18, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: .18, ease: 'power3' });
    const sx = gsap.quickTo(sui, 'x', { duration: .7, ease: 'power3' }), sy = gsap.quickTo(sui, 'y', { duration: .7, ease: 'power3' }), sr = gsap.quickTo(sui, 'rotation', { duration: .6, ease: 'power3' });
    let avant = 0, imgs = $$('img', sui), actif = 0, courante = null, mx = -1, my = -1;
    const survol = (cible) => {
      cur.classList.toggle('gros', !!cible?.closest?.('a, button, .gateau'));
      const el = cible?.closest?.('[data-photo]');
      const src = el && !el.classList.contains('lucarne') ? el.dataset.photo : null;
      if (src === courante) return;
      courante = src;
      sui.classList.toggle('vu', !!src);
      if (src) { actif = 1 - actif; imgs[actif].src = src; imgs.forEach((i, n) => i.classList.toggle('on', n === actif)); }
    };
    addEventListener('pointermove', (e) => {
      if (mx < 0) cur.style.opacity = 1;
      mx = e.clientX; my = e.clientY;
      cx(mx); cy(my);
      const decale = petit() ? 0 : mx > innerWidth * .6 ? -190 : 190;
      sx(mx + decale); sy(gsap.utils.clamp(200, innerHeight - 200, my));
      sr(gsap.utils.clamp(-14, 14, (mx - avant) * .8)); avant = mx;
      pointeur.x = mx / innerWidth * 2 - 1; pointeur.y = my / innerHeight * 2 - 1;
      survol(e.target);
    }, { passive: true });
    addEventListener('scroll', () => { if (mx >= 0) survol(document.elementFromPoint(mx, my)); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => survol(null));

    $$('[data-aimant]').forEach((b) => {
      const x = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .3); y((e.clientY - r.top - r.height / 2) * .4); });
      b.addEventListener('pointerleave', () => { x(0); y(0); });
    });
  }

  /* ---- vers la réservation : une émeraude sombre recouvre la page ---- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href="reservation.html"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault();
    const v = document.createElement('div');
    v.className = 'voile-depart';
    document.body.append(v);
    const grand = innerWidth * 2.2, haut = innerHeight * 2.2;
    gsap.fromTo(v, { clipPath: point() }, { clipPath: taille(grand, haut, Math.min(innerWidth, innerHeight) * .5), duration: .8, ease: 'power3.in', onComplete: () => { location.href = a.href; } });
  });
  addEventListener('pageshow', (e) => { if (e.persisted) $$('.voile-depart').forEach((v) => v.remove()); });

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
}
}
