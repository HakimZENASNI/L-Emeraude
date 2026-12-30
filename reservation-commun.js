/* Partagé par reservation.html et gestion.html : parle au moteur de
   réservation (Google), ou à sa copie d'essai. L'essai ne marche que sur
   votre ordinateur et sur GitHub Pages : sur le vrai site du restaurant, un
   client ne doit jamais croire qu'il a réservé alors que rien n'est branché. */
{
const config = window.INFOS.reservation;
const github = /\.github\.io$/.test(location.hostname);
const local = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const mode = config.moteur ? 'reel' : local || github ? 'demo' : 'absent';

const charger = (src) => new Promise((oui, non) => { const s = document.createElement('script'); s.src = src; s.onload = oui; s.onerror = non; document.head.append(s); });
/* en ligne, un serveur peut refuser d'exécuter un .txt : on le lit, puis on l'exécute */
const chargerTexte = async (src) => {
  if (location.protocol === 'file:') return charger(src);
  const r = await fetch(src);
  if (!r.ok) throw new Error(`${src} est introuvable`);
  const s = document.createElement('script');
  s.textContent = await r.text();
  document.head.append(s);
};
let pret = null;
const demo = () => pret = pret || charger('installation/simulateur.js').then(() => chargerTexte('installation/moteur-google.txt')).then(() => DEMO.preparer());

const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const jour = (iso) => new Date(`${iso}T12:00:00Z`);

window.RESA = {
  mode,
  JOURS, MOIS, jour,
  heure: (h) => h.replace(':', 'h').replace(/^0/, '').replace(/h00$/, 'h'),
  date(iso) { const d = jour(iso), n = d.getUTCDate(); return `${JOURS[d.getUTCDay()]} ${n === 1 ? '1er' : n} ${MOIS[d.getUTCMonth()]}`; },
  personnes: (n) => `${n} personne${n > 1 ? 's' : ''}`,
  html: (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
  tel: `tel:+33${window.INFOS.telephone.replace(/\s/g, '').slice(1)}`,

  /* renvoie la réponse du moteur, ou lève une erreur dont le message est montrable */
  async appel(action, donnees = {}) {
    const corps = JSON.stringify({ ...donnees, action });
    let reponse;
    if (mode === 'demo') {
      await demo();
      await new Promise((r) => setTimeout(r, 350)); // le vrai moteur répond en une à trois secondes
      reponse = JSON.parse(doPost({ postData: { contents: corps } }).texte);
    } else {
      const arret = new AbortController(), minuteur = setTimeout(() => arret.abort(), 40000);
      try {
        // text/plain : Google n'accepte pas la requête de contrôle que déclenche application/json
        const r = await fetch(config.moteur, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: corps, signal: arret.signal, credentials: 'omit' });
        reponse = await r.json();
      } catch {
        throw Object.assign(new Error('La connexion a échoué.'), { type: 'reseau' });
      } finally { clearTimeout(minuteur); }
    }
    if (!reponse.ok) throw Object.assign(new Error(reponse.erreur), { type: reponse.type });
    return reponse;
  },
};

/* bandeau d'essai, avec les e-mails que le vrai système aurait envoyés */
if (mode === 'demo') {
  const b = document.createElement('aside');
  b.className = 'essai';
  b.innerHTML = '<p>Démonstration : aucune table n’est vraiment réservée.</p><button type="button" data-mails>Voir les e-mails</button><button type="button" data-zero>Recommencer</button>';
  document.body.append(b);
  const d = document.createElement('dialog');
  d.className = 'boite courrier';
  document.body.append(d);
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-fermer]')) d.close(); });
  b.querySelector('[data-zero]').onclick = () => DEMO.recommencer();
  b.querySelector('[data-mails]').onclick = async () => {
    await demo();
    const mails = DEMO.mails();
    d.innerHTML = `<header><h2>E-mails d’essai</h2><button type="button" class="lien" data-fermer>Fermer</button></header>${mails.length ? '' : '<p>Aucun e-mail pour l’instant. Faites une réservation, puis revenez ici.</p>'}`;
    mails.forEach((m) => {
      const a = document.createElement('details');
      a.innerHTML = `<summary><b>${RESA.html(m.subject)}</b><span>Pour ${RESA.html(m.to)}${m.joint.length ? `, avec ${RESA.html(m.joint.join(', '))}` : ''}</span></summary>`;
      const f = document.createElement('iframe');
      f.setAttribute('sandbox', 'allow-same-origin'); // aucun script : seulement l'affichage, et les liens ci-dessous
      f.title = m.subject;
      f.srcdoc = `<style>body{margin:0}</style>${m.htmlBody}`;
      f.onload = () => {
        const page = f.contentDocument;
        f.style.height = `${page.documentElement.scrollHeight + 2}px`;
        page.addEventListener('click', (e) => {
          const l = e.target.closest('a');
          if (!l) return;
          e.preventDefault();
          d.close();
          location.href = l.getAttribute('href');
        });
      };
      a.addEventListener('toggle', () => { if (a.open && f.contentDocument) f.style.height = `${f.contentDocument.documentElement.scrollHeight + 2}px`; });
      a.append(f);
      d.append(a);
    });
    d.querySelector('details')?.setAttribute('open', '');
    d.showModal();
  };
}
}
