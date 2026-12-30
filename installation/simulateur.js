/* ------------------------------------------------------------------
   Faux Google, pour essayer les réservations sur votre ordinateur.
   Tout reste dans ce navigateur : rien n'est envoyé à personne.
   Ce fichier n'est jamais chargé quand le site est en ligne.
------------------------------------------------------------------- */
{
const CLE = 'emeraude-demo';
let etat;
try { etat = JSON.parse(localStorage.getItem(CLE)); } catch { /* mémoire illisible : on repart de zéro */ }
const neuf = !etat;
etat = etat || { feuilles: {}, mails: [], props: {} };
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* navigation privée */ } };

const feuille = (nom) => {
  const L = etat.feuilles[nom];
  const net = (v) => String(v).replace(/^'/, ''); // Google n'affiche pas l'apostrophe de tête
  const zone = (l, c) => ({
    setValues(v) { v.forEach((ligne, i) => ligne.forEach((x, j) => { (L[l - 1 + i] = L[l - 1 + i] || [])[c - 1 + j] = net(x); })); garder(); return this; },
    setValue(x) { return this.setValues([[x]]); },
    setFontWeight() { return this; },
  });
  return {
    getRange: zone,
    getDataRange: () => ({ getDisplayValues: () => L.map((l) => [...l]) }),
    appendRow(l) { L.push(l.map(net)); garder(); },
    deleteRow(n) { L.splice(n - 1, 1); garder(); },
    setFrozenRows() {},
  };
};
const classeur = {
  getId: () => 'demo',
  getSheetByName: (nom) => etat.feuilles[nom] ? feuille(nom) : null,
  insertSheet: (nom) => { etat.feuilles[nom] = []; return feuille(nom); },
};

const morceaux = (d, tz) => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((p) => [p.type, p.value]));
const formater = (d, tz, motif) => {
  const p = morceaux(d, tz);
  return motif.replace(/'([^']*)'|yyyy|MM|dd|HH|mm|ss/g, (m, litteral) => litteral ?? { yyyy: p.year, MM: p.month, dd: p.day, HH: p.hour, mm: p.minute, ss: p.second }[m]);
};

Object.assign(window, {
  SpreadsheetApp: { getActiveSpreadsheet: () => classeur, openById: () => classeur, flush() {} },
  PropertiesService: { getScriptProperties: () => ({ setProperty(k, v) { etat.props[k] = v; garder(); }, getProperty: (k) => etat.props[k] ?? null }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  MailApp: {
    getRemainingDailyQuota: () => 100,
    sendEmail(m) {
      etat.mails.unshift({ quand: Date.now(), to: m.to, subject: m.subject, htmlBody: m.htmlBody, joint: (m.attachments || []).map((a) => a.nom) });
      etat.mails.length = Math.min(etat.mails.length, 30);
      garder();
    },
  },
  Session: { getEffectiveUser: () => ({ getEmail: () => 'restaurant@exemple.fr' }) },
  ScriptApp: {
    getProjectTriggers: () => [],
    newTrigger: () => { const t = new Proxy({}, { get: () => () => t }); return t; },
  },
  ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (texte) => ({ texte, setMimeType() { return this; } }) },
  Utilities: {
    formatDate: formater,
    parseDate(texte, tz) {
      const brut = new Date(`${texte.replace(' ', 'T')}:00Z`);
      return new Date(brut - (new Date(`${formater(brut, tz, 'yyyy-MM-dd HH:mm').replace(' ', 'T')}:00Z`) - brut));
    },
    getUuid: () => ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)),
    sleep() {},
    newBlob: (contenu, type, nom) => ({ contenu, type, nom }),
  },
});

/* premier lancement : feuille installée, quelques réservations d'exemple */
window.DEMO = {
  code: 'demonstration',
  mails: () => etat.mails,
  recommencer() { localStorage.removeItem(CLE); location.reload(); },
  preparer() {
    if (!neuf) return;
    const appeler = (d) => JSON.parse(doPost({ postData: { contents: JSON.stringify(d) } }).texte);
    installer();
    const mettre = (nom, valeur) => { etat.feuilles['Réglages'].find((l) => l[0] === nom)[1] = valeur; };
    mettre('Code de gestion', this.code);
    mettre('Adresse du site', location.href.replace(/[^/]*$/, '').replace(/\/$/, ''));
    const { jours } = appeler({ action: 'calendrier' });
    const soirs = jours.filter((j) => j.services.some((s) => s.nom === 'soir' && s.creneaux.length > 3));
    [['Exemple Martin', 2, 0, '19:30', ''], ['Exemple Dubois', 4, 0, '20:00', 'Une chaise haute, si possible.'], ['Exemple Bernard', 9, 0, '20:30', 'Anniversaire'], ['Exemple Petit', 2, 1, '19:00', '']]
      .forEach(([nom, personnes, j, heure, message], n) => appeler({ action: 'reserver', nom, personnes, heure, message, date: soirs[j].date, telephone: `06 39 98 00 0${n + 1}`, email: `client${n + 1}@exemple.fr` }));
    etat.mails = [];
    garder();
  },
};
}
