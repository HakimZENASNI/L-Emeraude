/* Page de gestion du restaurant : voir, accepter, refuser, ajouter, fermer un service. */
{
const $ = (s, r = document) => r.querySelector(s);
const { html, date, heure, personnes, jour, JOURS } = RESA;
const CLE = RESA.mode === 'demo' ? 'emeraude-code-essai' : 'emeraude-code';
const memoire = {
  lire() { try { return localStorage.getItem(CLE); } catch { return null; } },
  ecrire(v) { try { v ? localStorage.setItem(CLE, v) : localStorage.removeItem(CLE); } catch { /* navigation privée */ } },
};
const CONFIRMEE = 'Confirmée', ATTENTE = 'En attente', REFUSEE = 'Refusée', ANNULEE = 'Annulée';
const active = (r) => r.statut === CONFIRMEE || r.statut === ATTENTE;

let code = memoire.lire() || '', D = null, choisi = null, enCours = 0;

/* ================= ENTRÉE ================= */

const porte = $('.porte'), bureau = $('.bureau');
const demanderCode = (erreur = '') => {
  porte.hidden = false; bureau.hidden = true;
  $('.erreur', porte).textContent = erreur;
  if (RESA.mode === 'demo') { $('#porte-texte').textContent = 'En mode essai, le code est : demonstration'; }
  porte.code.focus();
};
porte.addEventListener('submit', async (e) => {
  e.preventDefault();
  code = porte.code.value.trim();
  const b = $('.btn', porte);
  b.disabled = true;
  await charger(true);
  b.disabled = false;
});
$('#sortir').onclick = () => { memoire.ecrire(''); code = ''; porte.code.value = ''; D = null; demanderCode(); };

/* ================= DONNÉES ================= */

/* chaque réponse du moteur contient la liste à jour */
const agir = async (action, donnees) => {
  enCours++;
  document.body.setAttribute('aria-busy', 'true');
  try {
    const r = await RESA.appel(action, { ...donnees, code });
    D = r;
    afficher();
    return r;
  } finally { if (!--enCours) document.body.removeAttribute('aria-busy'); }
};
const charger = async (entree) => {
  try {
    if (!entree) $('.fraicheur').textContent = 'Mise à jour…';
    await agir('gestion.liste');
    memoire.ecrire(code);
    porte.hidden = true; bureau.hidden = false;
    centrer();
  } catch (err) {
    if (err.type === 'code') { memoire.ecrire(''); demanderCode(entree ? err.message : 'Le code a changé. Entrez le nouveau.'); }
    else if (entree || !D) demanderCode(`${err.message} Vérifiez votre connexion, puis réessayez.`);
    else $('.fraicheur').textContent = 'Pas de connexion : la liste n’est peut-être plus à jour.';
  }
};

/* ================= AFFICHAGE ================= */

const sms = (r) => {
  const quand = `${date(r.date)} à ${heure(r.heure)}`;
  const t = r.statut === CONFIRMEE ? `Bonjour, votre table à L’Émeraude est réservée : ${quand}, ${personnes(r.personnes)}. À bientôt.`
    : r.statut === ATTENTE ? `Bonjour, nous avons bien reçu votre demande pour ${quand}, ${personnes(r.personnes)}. L’Émeraude`
    : r.statut === REFUSEE ? `Bonjour, nous ne pouvons pas vous recevoir ${quand}. Appelez-nous au ${INFOS.telephone} pour un autre créneau. L’Émeraude`
    : `Bonjour, votre réservation à L’Émeraude ${quand} est annulée.`;
  return `sms:${r.telephone}?&body=${encodeURIComponent(t)}`;
};
const joliTel = (t) => t.replace(/^\+33(\d)(\d\d)(\d\d)(\d\d)(\d\d)$/, '0$1 $2 $3 $4 $5');

const fiche = (r, avecDate) => {
  const gestes = [
    r.statut === ATTENTE && `<button type="button" class="btn oui" data-statut="${CONFIRMEE}">Accepter</button><button type="button" class="btn" data-statut="${REFUSEE}">Refuser</button>`,
    r.telephone && `<a class="btn" href="tel:${html(r.telephone)}">Appeler</a><a class="btn" href="${html(sms(r))}">SMS</a>`,
    r.statut === CONFIRMEE && `<button type="button" class="btn" data-statut="${ANNULEE}">Annuler</button>`,
    !active(r) && `<button type="button" class="btn" data-statut="${CONFIRMEE}">Rétablir</button>`,
  ].filter(Boolean).join('');
  const contact = [r.telephone && joliTel(r.telephone), r.email].filter(Boolean).join(', ');
  return `<li class="fiche${active(r) ? '' : ' eteinte'}" data-id="${html(r.id)}">
    <span class="h">${avecDate ? `${date(r.date)}, <br>` : ''}${heure(r.heure)}</span><span class="n">${html(r.nom)}</span><span class="p">${r.personnes} pers.</span>
    ${r.message ? `<p class="detail">« ${html(r.message)} »</p>` : ''}
    ${contact ? `<p class="detail">${html(contact)}</p>` : ''}
    ${r.statut === ATTENTE && !avecDate ? '<p class="detail">En attente de votre réponse</p>' : ''}
    ${active(r) ? '' : `<p class="detail">${r.statut}</p>`}
    <div class="gestes">${gestes}</div></li>`;
};

const afficher = () => {
  const attente = D.reservations.filter((r) => r.statut === ATTENTE);
  const boite = $('.a-confirmer');
  boite.hidden = !attente.length;
  $('h2', boite).textContent = attente.length > 1 ? `${attente.length} tables à confirmer` : 'Une table à confirmer';
  $('ul', boite).innerHTML = attente.map((r) => fiche(r, true)).join('');
  document.title = `${attente.length ? `(${attente.length}) ` : ''}Réservations, L’Émeraude`;

  // les réservations hors de la fenêtre ou un jour fermé restent visibles
  const jours = [...D.jours];
  D.reservations.forEach((r) => { if (!jours.some((j) => j.date === r.date)) jours.push({ date: r.date, services: [] }); });
  jours.sort((a, b) => a.date.localeCompare(b.date));
  if (!jours.some((j) => j.date === choisi)) choisi = D.aujourdhui;

  const bande = $('.bande'), x = bande.scrollLeft;
  bande.innerHTML = jours.map((j) => {
    const R = D.reservations.filter((r) => r.date === j.date && active(r)), n = R.reduce((s, r) => s + r.personnes, 0);
    const ferme = !R.length && j.services.every((s) => s.ferme);
    return `<button type="button" data-jour="${j.date}"${j.date === choisi ? ' aria-current="date"' : ''} class="${ferme ? 'ferme' : ''}" aria-label="${date(j.date)}, ${ferme ? 'fermé' : personnes(n)}">${j.date === D.aujourdhui ? 'auj.' : JOURS[jour(j.date).getUTCDay()].slice(0, 3)}<b>${Number(j.date.slice(8))}</b><i>${ferme ? 'fermé' : n ? `${n} pers.` : ''}</i></button>`;
  }).join('');
  bande.scrollLeft = x;

  const J = jours.find((j) => j.date === choisi), dujour = D.reservations.filter((r) => r.date === choisi);
  $('.journee > h2').textContent = `${choisi === D.aujourdhui ? 'Aujourd’hui, ' : ''}${date(choisi)}`;
  const noms = ['midi', 'soir'].filter((n) => J.services.some((s) => s.nom === n) || dujour.some((r) => r.service === n));
  $('.deux').innerHTML = noms.map((nom) => {
    const s = J.services.find((y) => y.nom === nom), R = dujour.filter((r) => r.service === nom), vives = R.filter(active), mortes = R.filter((r) => !active(r));
    const n = vives.reduce((t, r) => t + r.personnes, 0);
    return `<section class="service"><header><h3>${nom === 'midi' ? 'Midi' : 'Soir'}${s?.ferme ? ', fermé en ligne' : ''}</h3><p>${n} sur ${D.plafond} couverts</p></header>
      <div class="jauge"><i style="width:${D.plafond ? Math.min(100, n / D.plafond * 100) : 100}%"></i></div>
      ${s ? `<button type="button" class="lien" data-service="${nom}" data-ferme="${s.ferme ? '' : '1'}">${s.ferme ? 'Rouvrir les réservations en ligne' : 'Fermer les réservations en ligne'}</button>` : ''}
      ${vives.length ? `<ul class="fiches">${vives.map((r) => fiche(r)).join('')}</ul>` : '<p class="rien">Aucune table réservée.</p>'}
      ${mortes.length ? `<details class="anciennes"><summary>${mortes.length > 1 ? `${mortes.length} annulées ou refusées` : 'Une annulée ou refusée'}</summary><ul class="fiches">${mortes.map((r) => fiche(r)).join('')}</ul></details>` : ''}</section>`;
  }).join('') || '<p>Le restaurant est fermé ce jour-là.</p>';

  $('.fraicheur').textContent = `À jour à ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
};
const centrer = () => { const b = $('.bande [aria-current]'); if (b) $('.bande').scrollLeft = b.offsetLeft - $('.bande').offsetLeft - 60; };

/* ================= GESTES ================= */

let minuteur;
const dire = (contenu, longtemps) => {
  const m = $('.message');
  m.hidden = true; m.offsetWidth; // relance l'animation
  m.innerHTML = contenu; m.hidden = false;
  clearTimeout(minuteur);
  minuteur = setTimeout(() => { m.hidden = true; }, longtemps ? 12000 : 5000);
};
const demander = (titre, texte, oui) => new Promise((rep) => {
  const q = $('#question');
  $('h2', q).textContent = titre; $('p', q).textContent = texte; $('[data-oui]', q).textContent = oui;
  let choix = false;
  $('[data-oui]', q).onclick = () => { choix = true; q.close(); };
  $('[data-non]', q).onclick = () => q.close();
  q.onclose = () => rep(choix);
  q.showModal();
});

/* dit si le client a été prévenu, sinon propose le SMS */
const bilan = (id, prevenu, verbe) => {
  const r = D.reservations.find((x) => x.id === id);
  if (!r) return dire(html(verbe));
  if (prevenu) dire(`${verbe}. ${html(r.nom)} reçoit un e-mail.`);
  else if (r.telephone) dire(`${verbe}. Aucun e-mail n’est parti. <a href="${html(sms(r))}">Prévenir par SMS</a>`, true);
  else dire(`${verbe}.`);
};

const poser = async (id, statut, bouton) => {
  const r = D.reservations.find((x) => x.id === id);
  if (statut !== CONFIRMEE) {
    const refus = statut === REFUSEE;
    const oui = await demander(refus ? 'Refuser cette table ?' : 'Annuler cette table ?', `${r.nom}, ${personnes(r.personnes)}, ${date(r.date)} à ${heure(r.heure)}. ${r.email ? 'Le client recevra un e-mail.' : 'Ce client n’a pas donné d’e-mail : pensez à l’appeler.'}`, refus ? 'Refuser la table' : 'Annuler la table');
    if (!oui) return;
  }
  bouton.disabled = true;
  try {
    const { prevenu } = await agir('gestion.statut', { id, statut });
    bilan(id, prevenu, statut === CONFIRMEE ? 'Table confirmée' : statut === REFUSEE ? 'Table refusée' : 'Table annulée');
  } catch (err) { bouton.disabled = false; dire(html(err.message)); }
};

bureau.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.jour) { choisi = b.dataset.jour; afficher(); $(`.bande [data-jour="${choisi}"]`).focus({ preventScroll: true }); }
  if (b.dataset.statut) poser(b.closest('[data-id]').dataset.id, b.dataset.statut, b);
  if (b.dataset.service) {
    const ferme = !!b.dataset.ferme;
    b.disabled = true;
    try {
      await agir('gestion.fermer', { date: choisi, service: b.dataset.service, ferme });
      dire(ferme ? 'Service fermé sur le site. Les tables déjà réservées restent.' : 'Service rouvert sur le site.');
    } catch (err) { b.disabled = false; dire(html(err.message)); }
  }
});
$('#actualiser').onclick = () => charger();

const N = $('#nouvelle'), F = $('form', N);
$('#ajouter').onclick = () => { F.date.min = D.aujourdhui; F.date.value = choisi; $('.erreur', F).textContent = ''; N.showModal(); };
$('[data-fermer]', N).onclick = () => N.close();
F.addEventListener('input', (e) => { const em = e.target.parentNode.querySelector('em'); if (em) em.textContent = ''; });
F.addEventListener('submit', async (e) => {
  e.preventDefault();
  const b = $('.btn', F);
  b.disabled = true;
  $('.erreur', F).textContent = '';
  try {
    const { id, prevenu } = await agir('gestion.ajouter', Object.fromEntries(new FormData(F)));
    choisi = F.date.value;
    afficher(); centrer();
    N.close(); F.reset();
    bilan(id, prevenu, 'Table ajoutée');
  } catch (err) {
    const c = err.type && F[err.type];
    if (c) { $('em', c.parentNode).textContent = err.message; c.focus(); } else $('.erreur', F).textContent = err.message;
  } finally { b.disabled = false; }
});

/* ================= DÉPART ================= */

const lireJour = () => { const m = /^#jour=(\d{4}-\d\d-\d\d)$/.exec(location.hash); if (m) choisi = m[1]; };
lireJour();
addEventListener('hashchange', () => { lireJour(); if (D) { afficher(); centrer(); } });
setInterval(() => { if (!document.hidden && D && !bureau.hidden && !enCours && !$('dialog[open]')) charger(); }, 90000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && D && !bureau.hidden && !enCours) charger(); });

if (RESA.mode === 'absent') {
  porte.hidden = false;
  porte.innerHTML = '<h1>Réservations</h1><p>Le moteur de réservation n’est pas encore branché. Suivez installation/guide.html, puis collez l’adresse de Google dans infos.js.</p>';
} else if (code) charger(); else demanderCode();
}
