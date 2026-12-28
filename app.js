'use strict';

/* =========================================================
   Wallet — web app façon Apple Wallet
   Données stockées sur l'appareil (IndexedDB), rien n'est envoyé.
   ========================================================= */

// Le catalogue Basecarte : copie de secours dans catalogue.js, rechargé en direct depuis basecarte.com.
// Une entrée = [id, nom, collection, image, taille de l'image]
const SITE = 'https://basecarte.com';
let DEFAULT_IMG = CATALOGUE[0][3];
// photo:<id> = carte avec la photo du client (envoyée sur le site), absente du catalogue
const RE_PHOTO = /^photo:[0-9a-f]{32}$/;
// Cartes achetées puis retirées du site : absentes du catalogue, leur nom et leur visuel viennent de /compte/droits
const anciennes = () => { try { return JSON.parse(localStorage.getItem('anciennes')) || []; } catch { return []; } };
const catEntry = id => CATALOGUE.find(x => x[0] === id) || anciennes().find(x => x[0] === id) || (RE_PHOTO.test(id) ? [id, 'Ma photo', '', `/photo/${id.slice(6)}/carte.jpg`] : undefined);
const COLORS = ['#1c1c1e', '#3a3a3c', '#0a84ff', '#5e5ce6', '#bf5af2', '#ff375f',
  '#ff453a', '#ff9f0a', '#ffd60a', '#30d158', '#00c7be', '#64d2ff'];
const TYPES = {
  bancaire: 'Carte bancaire',
  fidelite: 'Carte de fidélité',
  pass: 'Billet ou pass',
};

const ICON = {
  lock: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V7.5a5 5 0 0 1 10 0V10h.5A1.5 1.5 0 0 1 19 11.5v8a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-8A1.5 1.5 0 0 1 6.5 10H7zm2 0h6V7.5a3 3 0 0 0-6 0V10z"/></svg>',
  plus: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.05" stroke-linecap="round"><path d="M9 1.1v15.8M1.1 9h15.8"/></svg>',
  close: '<svg viewBox="0 0 17 17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M1.5 1.5l14 14M15.5 1.5l-14 14"/></svg>',
  // Icônes du menu ••• (trait fin, style SF Symbols)
  mPerson: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"><circle cx="10" cy="10" r="8.6"/><circle cx="10" cy="8" r="3"/><path d="M4.6 16.3c1.2-2.2 3.1-3.3 5.4-3.3s4.2 1.1 5.4 3.3"/></svg>',
  mEuro: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"><circle cx="10" cy="10" r="8.6"/><path d="M13 6.6a4 4 0 1 0 0 6.8M5.6 8.9h5.6M5.6 11.1h5.6"/></svg>',
  mList: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"><path d="M7 4.5h11M7 10h11M7 15.5h11"/><circle cx="2.6" cy="4.5" r=".9" fill="currentColor" stroke="none"/><circle cx="2.6" cy="10" r=".9" fill="currentColor" stroke="none"/><circle cx="2.6" cy="15.5" r=".9" fill="currentColor" stroke="none"/></svg>',
  mRedo: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M16.8 10a6.8 6.8 0 1 1-2-4.8"/><path d="M15.6 1.6v3.9h-3.9"/></svg>',
  mFace: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 6V3.8a2.3 2.3 0 0 1 2.3-2.3H6M14 1.5h2.2a2.3 2.3 0 0 1 2.3 2.3V6M18.5 14v2.2a2.3 2.3 0 0 1-2.3 2.3H14M6 18.5H3.8a2.3 2.3 0 0 1-2.3-2.3V14"/><path d="M6.6 7.2v1.4M13.4 7.2v1.4M10 7.2v3.6a.6.6 0 0 1-.6.6h-.5M7 13.6c1.7 1.3 4.3 1.3 6 0"/></svg>',
  mPlus: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><rect x="1.6" y="1.6" width="16.8" height="16.8" rx="4.6"/><path d="M10 6v8M6 10h8"/></svg>',
  mOut: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M11.5 4.5V3a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 3v14A1.5 1.5 0 0 0 4 18.5h6a1.5 1.5 0 0 0 1.5-1.5v-1.5"/><path d="M7.5 10h11M15.3 6.8 18.5 10l-3.2 3.2"/></svg>',
  mSearch: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="8.3" cy="8.3" r="6.9" stroke-width="1.9"/><path d="M13.4 13.4l5.2 5.2" stroke-width="2.2"/></svg>',
  dots: '<svg class="ic-dots" viewBox="0 0 19 4" fill="currentColor"><circle cx="2" cy="2" r="2"/><circle cx="9.5" cy="2" r="2"/><circle cx="17" cy="2" r="2"/></svg>',
  search: '<svg class="ic-search" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="8.3" cy="8.3" r="7.1" stroke-width="2.3"/><path d="M13.7 13.7l5 5" stroke-width="3"/></svg>',
  face: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20v-8a6 6 0 0 1 6-6h8M44 6h8a6 6 0 0 1 6 6v8M58 44v8a6 6 0 0 1-6 6h-8M20 58h-8a6 6 0 0 1-6-6v-8"/><path d="M22 24v5M42 24v5M32 24v12a2 2 0 0 1-2 2h-1.5M23 44.5c5 4 13 4 18 0"/></svg>',
  plusSm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  checkSm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  hud: '<g class="g-face" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20v-8a6 6 0 0 1 6-6h8M44 6h8a6 6 0 0 1 6 6v8M58 44v8a6 6 0 0 1-6 6h-8M20 58h-8a6 6 0 0 1-6-6v-8"/><path d="M22 24v5M42 24v5M32 24v12a2 2 0 0 1-2 2h-1.5M23 44.5c5 4 13 4 18 0"/></g><g class="g-spin"><circle cx="32" cy="32" r="25" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="0.1 6.5"/></g><g class="g-ok" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="26" class="ring"/><path d="M20 33l8 8 16-17" class="ck"/></g>',
  check: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="26" class="ring"/><path d="M20 33l8 8 16-17" class="ck"/></svg>',
  // Partage (square.and.arrow.up) : 18,7 × 23,6 pt mesuré dans Cartes
  box: '<svg viewBox="0 0 22 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="M11 1.6l9.4 5v10.8l-9.4 5-9.4-5V6.6z"/><path d="M1.6 6.6l9.4 5 9.4-5M11 11.6v10.8M7.4 3.5l9.4 5M5.2 4.7l9.4 5"/></svg>',
  card123: '<svg viewBox="0 0 27 21" preserveAspectRatio="none" fill="none"><path d="M14.6 18.2H4A3 3 0 0 1 1 15.2V4A3 3 0 0 1 4 1h17a3 3 0 0 1 3 3v6.4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><path d="M1.4 4.8h22.2v2.7H1.4z" fill="currentColor"/><text x="27" y="20.4" text-anchor="end" fill="currentColor" font-family="-apple-system, system-ui, sans-serif" font-size="10.6" font-weight="700" letter-spacing="-.2">123</text></svg>',
  chev: '<svg viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l5 5-5 5"/></svg>',
  shareBig: '<svg viewBox="0 0 19 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 15.2V1.6M5 5.9 9.5 1.4 14 5.9M6.2 9.4H4A2.6 2.6 0 0 0 1.4 12v8.1A2.6 2.6 0 0 0 4 22.7h11a2.6 2.6 0 0 0 2.6-2.6V12A2.6 2.6 0 0 0 15 9.4h-2.2"/></svg>',
  mShare: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 12.6V1.8M6.6 5.1 10 1.7l3.4 3.4M7.2 7.8H5.4a2 2 0 0 0-2 2v6.4a2 2 0 0 0 2 2h9.2a2 2 0 0 0 2-2V9.8a2 2 0 0 0-2-2h-1.8"/></svg>',
  mInfo: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"><circle cx="10" cy="10" r="8.6"/><path d="M10 9v5.2"/><circle cx="10" cy="6.1" r=".95" fill="currentColor" stroke="none"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M8 11H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2"/></svg>',
};

// Android : habillage Google Wallet (classe posée dans index.html, avant le premier affichage)
const ANDROID = document.documentElement.classList.contains('android');
Object.assign(ICON, { // icônes Material d'Android
  gBack: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>',
  gMore: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
  gAdd: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>',
  gClose: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>',
  gPerson: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>',
  // sans contact : rond plein et trois ondes
  gNfc: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="currentColor"/><g transform="translate(-1 0)" fill="none" stroke="var(--g-on-nfc)" stroke-width="1.8" stroke-linecap="round"><path d="M8.6 9.6a3.6 3.6 0 0 1 0 4.8"/><path d="M11.4 7.6a6.6 6.6 0 0 1 0 8.8"/><path d="M14.2 5.6a9.6 9.6 0 0 1 0 12.8"/></g></svg>',
  // logo Wallet redessiné (cartes verte, jaune, rouge dans la poche bleue)
});

/* ---------- Petits outils ---------- */
const $ = s => document.querySelector(s);
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else if (k in el) el[k] = v;
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  return el;
}
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const euro = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
const parseNum = s => { const n = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isFinite(n) ? n : null; };
function isoDay(offset = 0) {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function relDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diff = Math.round((today - date) / 86400000);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return 'Hier';
  if (diff > 1 && diff < 7) { const s = date.toLocaleDateString('fr-FR', { weekday: 'long' }); return s[0].toUpperCase() + s.slice(1); }
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric' });
}
function longDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}
function shade(hex, amt) { // amt > 0 éclaircit, < 0 assombrit
  const n = parseInt(hex.slice(1), 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map(c => Math.round(amt > 0 ? c + (255 - c) * amt : c * (1 + amt)));
  return `rgb(${ch.join(',')})`;
}
const grad = hex => `linear-gradient(155deg, ${shade(hex, .22)} 0%, ${hex} 52%, ${shade(hex, -.3)} 100%)`;
function hue(str) { let x = 0; for (const c of str) x = (x * 31 + c.charCodeAt(0)) >>> 0; return COLORS[2 + (x % (COLORS.length - 2))]; }

/* ---------- Stockage (IndexedDB) ---------- */
const DB = {
  db: null,
  open() {
    return this.db ||= new Promise((res, rej) => {
      const r = indexedDB.open('wallet', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  },
  async get(k) {
    const db = await this.open();
    return new Promise((res, rej) => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  },
  async set(k, v) {
    const db = await this.open();
    return new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); });
  },
};

let state = { cartes: [] };
let saveTimer;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => DB.set('state', state).catch(err => alert("Impossible d'enregistrer : " + err.message)), 120);
}

const fromCat = i => { const [catalogue, nom, , image, taille] = CATALOGUE[i]; return { catalogue, nom, image, taille }; };
function seed() {
  const tx = (nom, montant, j, detail) => ({ id: uid(), nom, montant, date: isoDay(-j), detail });
  return [
    { id: uid(), type: 'bancaire', ...fromCat(0), sous: 'Débit', last4: '4821', exemple: true,
      tx: [tx('Boulangerie', 4.6, 0, 'Pain et viennoiseries'), tx('Métro', 2.15, 1, 'Transport'), tx('Supermarché', 38.9, 2, 'Courses'),
        tx('Remboursement', -12, 4, 'Virement reçu'), tx('Café', 3.2, 6, 'Restauration')] },
    { id: uid(), type: 'bancaire', ...fromCat(1), sous: 'Crédit', last4: '0937', solde: '1240.50', exemple: true,
      tx: [tx('Cinéma', 11.5, 1, 'Loisirs'), tx('Librairie', 18, 3, 'Livres')] },
    { id: uid(), type: 'bancaire', ...fromCat(2), sous: 'Débit', last4: '5512', exemple: true, tx: [] },
  ];
}

/* ---------- Code-barres Code 128 (jeu B) ---------- */
const C128 = ['212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213', '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132', '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211', '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313', '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331', '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111', '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214', '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111', '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141', '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141', '114131', '311141', '411131', '211412', '211214', '211232', '2331112'];
function barcodeSVG(text) {
  const chars = [...String(text)].filter(c => c.charCodeAt(0) >= 32 && c.charCodeAt(0) <= 126);
  const codes = [104, ...chars.map(c => c.charCodeAt(0) - 32)];
  let sum = 104; for (let i = 1; i < codes.length; i++) sum += codes[i] * i;
  codes.push(sum % 103, 106);
  let x = 10, rects = '';
  for (const code of codes) {
    const p = C128[code];
    for (let k = 0; k < p.length; k++) { const w = +p[k]; if (k % 2 === 0) rects += `<rect x="${x}" width="${w}" height="60"/>`; x += w; }
  }
  return `<svg viewBox="0 0 ${x + 10} 60" preserveAspectRatio="none" shape-rendering="crispEdges">${rects}</svg>`;
}

/* ---------- Mesures ---------- */
let CW = 358, CH = 226, PEEK = 60, ST = 0, SB = 0, DETAIL_TOP = 0, VFIX = 0;
// App installée sur l'écran d'accueil : en-tête placé exactement comme l'app Cartes (boutons au ras de la barre
// d'état). Dans Safari : 20 pt plus bas, hors du flou qu'iOS dessine sous la barre d'état.
const STANDALONE = !!(navigator.standalone || matchMedia('(display-mode: standalone)').matches);
// Lu sur l'en-tête lui-même : au lancement de l'app installée, iOS donne la hauteur de la barre d'état
// un peu tard (le CSS se met à jour, une valeur gardée en JS resterait à 0).
const hautEntete = () => parseFloat(getComputedStyle($('.top')).paddingTop) || (STANDALONE ? Math.max(ST, 15) : Math.max(ST + 32, 15));
function insets() {
  const cs = getComputedStyle($('#probe'));
  ST = parseFloat(cs.paddingTop) || 0;
  SB = parseFloat(cs.paddingBottom) || 0;
  // App installée sur iPhone (iOS 26) : iOS donne à la page 62 pt de moins que l'écran et coupe tout ce qui est fixé
  // en bas (loupe, feuilles, liste de la carte ouverte s'arrêtent avant le bas, au lieu d'y aller comme dans Cartes).
  // Une page un peu plus haute que ce qu'iOS donne lui fait rendre tout l'écran. Fait une seule fois (iOS ne réduit
  // la page qu'après le lancement, d'où la relecture à chaque mesure tant que ce n'est pas fait).
  if (STANDALONE && !ANDROID && !VFIX) {
    const manque = Math.round(screen.height - innerHeight);
    if (manque > 0 && manque <= 80) {
      VFIX = manque;
      document.documentElement.style.setProperty('--vfix', manque + 'px');
      document.documentElement.classList.add('vfix');
    }
  }
}
function measure() {
  CW = Math.min(innerWidth, 520) - 40; // 20 pt de marge, mesuré sur une capture de Cartes (iOS 26, iPhone 17 Pro : 362 pt)
  CH = Math.round(CW / 1.586);
  PEEK = Math.round(CH * .236); // même capture : 53,8 pt visibles par carte sur 228 pt de haut
  if (ANDROID) { // Google Wallet (captures d'un Pixel) : carte à 80,6 % de la largeur, voisines décalées de 11,8 % derrière
    CW = Math.round(Math.min(innerWidth * .806, 440));
    CH = Math.round(CW / 1.586);
    GSX = Math.round(Math.min(innerWidth * .118, 64));
    GOFF = Math.round(innerWidth / 2 + CW / 2 + 16);
  }
  insets();
  document.documentElement.style.setProperty('--cw', CW + 'px');
  document.documentElement.style.setProperty('--ch', CH + 'px');
}

/* ---------- Face d'une carte ---------- */
function face(c) {
  const el = h('div', { class: 'face' });
  if (c.image) { el.style.backgroundImage = `url("${c.image}")`; if (c.taille) el.style.backgroundSize = c.taille; }
  else el.style.background = grad(c.couleur || '#1c1c1e');
  if (c.image && c.prenom) el.append(h('div', { class: 'f-grav', style: { color: c.encre || '#fff' } }, c.prenom));
  if (c.image) return el;
  el.append(h('div', { class: 'f-name' }, c.nom || TYPES[c.type]));
  if (c.type === 'bancaire') {
    el.append(h('div', { class: 'f-tr' }, c.sous || ''), h('div', { class: 'f-chip' }), h('div', { class: 'f-num' }, c.last4 ? '•••• ' + c.last4 : ''));
  } else if (c.type === 'fidelite') {
    if (c.points) el.append(h('div', { class: 'f-tr' }, h('small', null, 'Points'), h('b', null, c.points)));
    if (c.code) el.append(h('div', { class: 'f-bottom' }, h('div', { class: 'f-field' }, h('small', null, 'Membre'), h('b', null, c.code))));
  } else {
    if (c.date) el.append(h('div', { class: 'f-tr' }, h('small', null, 'Date'), h('b', null, longDate(c.date))));
    el.append(h('div', { class: 'f-bottom' },
      c.lieu ? h('div', { class: 'f-field' }, h('small', null, 'Lieu'), h('b', null, c.lieu)) : null,
      c.code ? h('div', { class: 'f-field' }, h('small', null, 'Billet'), h('b', null, c.code)) : null));
  }
  return el;
}
const cardEl = c => h('div', { class: 'card' + (c.angles === 'carre' ? ' sq' : '') }, face(c));

/* ---------- Pile de cartes ---------- */
const stackEl = $('#stack');
const slots = new Map();
let mode = 'stack';
let selId = null;
const byId = id => state.cartes.find(c => c.id === id);

function renderStack() {
  stackEl.innerHTML = '';
  slots.clear();
  for (const c of state.cartes) {
    const s = h('div', { class: 'slot nosnap' }, cardEl(c));
    s.dataset.id = c.id;
    stackEl.append(s);
    slots.set(c.id, s);
  }
  $('#empty').hidden = state.cartes.length > 0;
  $('#gHold')?.toggleAttribute('hidden', !state.cartes.length);
  layout();
  requestAnimationFrame(() => requestAnimationFrame(() => slots.forEach(s => s.classList.remove('nosnap'))));
}

function layout() {
  if (ANDROID) return gLayout();
  const list = state.cartes;
  const n = list.length;
  stackEl.style.height = n ? ((n - 1) * PEEK + CH + 10) + 'px' : '0';
  if (mode === 'stack') {
    list.forEach((c, i) => {
      const s = slots.get(c.id);
      if (!s) return;
      s.style.transform = `translate3d(0,${i * PEEK}px,0)`;
      s.style.zIndex = i + 1;
      s.style.opacity = 1;
      s.classList.remove('sel');
    });
    return;
  }
  // Mode détail : la carte choisie en haut, les autres rangées en bas de l'écran.
  insets();
  const base = stackEl.getBoundingClientRect().top;
  // Carte ouverte : pendant Face ID, au milieu (Face ID et la coche au-dessus) ; une fois validée, elle remonte en haut
  // et son historique s'affiche dessous (s'il y en a un).
  const botY = innerHeight + 40; // Cartes d'iOS 26 : les autres cartes sortent par le bas de l'écran
  const haut = hautEntete();
  const milieu = Math.round((haut + innerHeight - SB) / 2 - CH / 2 + 10);
  const topY = locked ? milieu : haut + 66; // comme dans Cartes : la carte ouverte reste à la place de la 1re carte (44 pt de boutons + 22 pt)
  DETAIL_TOP = milieu;
  let j = 0;
  list.forEach(c => {
    const s = slots.get(c.id);
    if (c.id === selId) {
      s.style.transform = `translate3d(0,${topY - base}px,0)${locked ? '' : ' scale(1.021)'}`; // +2,1 % une fois ouverte (Cartes : 369,5 pt pour 362)
      s.style.zIndex = 100;
      s.style.opacity = 1;
      s.classList.add('sel');
    } else {
      s.style.transform = `translate3d(0,${botY - base}px,0) scale(.96)`;
      s.style.zIndex = 10 + j;
      s.style.opacity = 0;
      s.classList.remove('sel');
      j++;
    }
  });
  const d = $('#detail');
  d.style.top = (topY + Math.round(CH * 1.021) + 23.5) + 'px'; // titre « Dernières transactions » 33 pt sous la carte (Cartes)
  d.style.bottom = '0px';
}

let carteRet = null;
function openCard(id) {
  selId = id;
  mode = 'detail';
  if (ANDROID) {
    cancelAnimationFrame(gAnim); gAvecTransition();
    const i = state.cartes.findIndex(c => c.id === id);
    if (i >= 0) gPos = i;
    carteRet ||= retourOuvrir(() => { carteRet = null; closeCard(); });
  }
  slots.forEach(s => { s.firstChild.style.transform = ''; });
  document.body.classList.add('detail');
  buildDetail();
  layout();
}
function closeCard() {
  if (carteRet) { const e = carteRet; carteRet = null; retourFermer(e); }
  clearHud();
  locked = false;
  document.body.classList.remove('locked');
  mode = 'stack';
  selId = null;
  document.body.classList.remove('detail');
  layout();
}
function switchCard(dir) {
  if (locked) return;
  const i = state.cartes.findIndex(c => c.id === selId);
  const next = state.cartes[i + dir];
  if (!next) return;
  selId = next.id;
  const d = $('#detail');
  d.classList.remove('swap'); void d.offsetWidth; d.classList.add('swap');
  buildDetail();
  layout();
}

/* ---------- Face ID (animation automatique) ----------
   Animation façon iPhone à l'ouverture d'une carte, sans clé d'accès ni fenêtre d'iOS (choix de l'utilisateur).
   Réglage dans ••• de l'accueil. */
const FACE = { get off() { return localStorage.getItem('faceid-off') === '1'; } };
let locked = false;
let hudTimers = [];

function tapCard(id) {
  if (ANDROID || FACE.off) return openCard(id);
  locked = true;
  document.body.classList.add('locked');
  openCard(id);
  faceAnim(() => { locked = false; document.body.classList.remove('locked'); if (selId === id) layout(); });
}
function reglerFace(actif) {
  if (actif) localStorage.removeItem('faceid-off'); else localStorage.setItem('faceid-off', '1');
  toast(actif ? 'Face ID activé' : 'Face ID désactivé');
}
// Animation « Apple Face ID » de Mau Ali (LottieFiles, Lottie Simple License), lue avec lottie-web (MIT).
let faceLottie = null;
function initFaceAnim() {
  if (!window.lottie) return;
  faceLottie = lottie.loadAnimation({ container: $('#faceLottie'), renderer: 'svg', loop: false, autoplay: false, path: 'lib/faceid.json' });
}
/* L'animation contient la Dynamic Island : une pilule noire (au repos) qui devient un carré
   de 289 unités (images 14 à 28) puis redevient pilule (images 120 à 152), à 60 images/s.
   iPhone avec Dynamic Island : on la pose exactement sur l'île, comme le vrai Face ID.
   Autres iPhone : au centre de l'écran, comme avant la Dynamic Island. */
const FACE_SPEED = 1.2;
// Lus au lancement (l'adresse est nettoyée ensuite) : ?ile force Face ID sur l'île, ?sansile l'en empêche
const ILE_FORCEE = /[?&]ile\b/.test(location.search), SANS_ILE = /[?&]sansile\b/.test(location.search);
const FACE_K = 140 / 289; // carré de 140 pt
function placeFace() {
  const el = $('#faceLottie');
  // Comme sur un vrai iPhone : Face ID sort de la Dynamic Island (elle s'étire en carré puis redevient pilule).
  // App installée sur un iPhone à Dynamic Island (barre d'état ≥ 58 pt) : la pilule noire de l'animation est posée
  // pile sur l'île, mesurée sur le simulateur iPhone 17 Pro : 125 × 36,3 pt, à 14 pt du haut (11 pt sur les 14 Pro).
  // Dans Safari, iOS floute le haut de l'écran : le carré se met alors juste sous les boutons, au-dessus de la carte.
  const island = ILE_FORCEE || (STANDALONE && ST >= 58 && !SANS_ILE);
  const K = island ? 125 / 254.4 : FACE_K; // pilule de l'animation : 254,4 × 74,2 unités → 125 × 36,5 pt
  el.style.width = 440 * K + 'px';
  el.style.height = 370 * K + 'px';
  el.style.left = (innerWidth / 2 - 219.5 * K) + 'px';
  const haut = hautEntete();
  const centreY = DETAIL_TOP > haut + 150 ? (haut + DETAIL_TOP) / 2 : haut + 75; // centre du carré de 140 pt, au-dessus de la carte
  el.style.top = (island ? Math.max(ST - 48, 11) - 40 * K : centreY - 184.5 * K) + 'px';
  return island;
}
function faceAnim(done) {
  clearHud();
  if (!faceLottie?.isLoaded) { hudTimers = [setTimeout(done, 300)]; return; }
  const hud = $('#faceHud');
  const island = placeFace();
  const [a, b] = island ? [0, 167] : [18, 124];
  const ms = f => (f - a) / 60 / FACE_SPEED * 1000;
  hud.classList.toggle('island', island);
  hud.classList.add('on');
  faceLottie.setSpeed(FACE_SPEED);
  faceLottie.playSegments([a, b], true);
  hudTimers = [
    setTimeout(done, ms(island ? 122 : 110)),
    setTimeout(() => { hud.classList.remove('on'); faceLottie.stop(); }, ms(b) + (island ? 30 : -120)),
  ];
}
function clearHud() {
  hudTimers.forEach(clearTimeout);
  hudTimers = [];
  $('#faceHud').classList.remove('on');
  faceLottie?.stop();
}
function toast(msg) {
  const t = h('div', { class: 'toast' }, msg);
  document.body.append(t);
  requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('on')));
  setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 400); }, 2600);
}

/* Écartement des cartes quand on tire la liste vers le bas */
$('#scroller').addEventListener('scroll', e => {
  if (mode !== 'stack' || ANDROID) return;
  const pull = Math.max(0, -e.target.scrollTop);
  state.cartes.forEach((c, i) => {
    const card = slots.get(c.id)?.firstChild;
    if (!card) return;
    card.style.transition = 'none';
    card.style.transform = pull ? `translate3d(0,${i * pull * .32}px,0)` : '';
  });
}, { passive: true });

/* ---------- Gestes : toucher, glisser, appui long pour réorganiser ---------- */
let g = null;
stackEl.addEventListener('pointerdown', e => {
  const slot = e.target.closest('.slot');
  if (ANDROID || !slot || g) return;
  g = { id: slot.dataset.id, slot, pid: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, moved: false };
  if (mode === 'stack') {
    g.timer = setTimeout(() => startReorder(g), 430);
  } else if (g.id === selId) {
    try { slot.setPointerCapture(e.pointerId); } catch {}
  }
});
addEventListener('pointermove', e => {
  if (!g || e.pointerId !== g.pid) return;
  g.dx = e.clientX - g.x0;
  g.dy = e.clientY - g.y0;
  const dist = Math.hypot(g.dx, g.dy);
  if (mode === 'stack') {
    if (g.dragging) moveReorder(g);
    else if (dist > 8) { clearTimeout(g.timer); g.moved = true; }
    return;
  }
  if (g.id !== selId) { if (dist > 8) g.moved = true; return; }
  if (dist > 6) g.moved = true;
  if (!g.axis && dist > 8) g.axis = Math.abs(g.dx) > Math.abs(g.dy) ? 'x' : 'y';
  const card = g.slot.firstChild;
  card.style.transition = 'none';
  let tx = 0, ty = 0;
  if (g.axis === 'x') {
    const i = state.cartes.findIndex(c => c.id === selId);
    const edge = (g.dx > 0 && i === 0) || (g.dx < 0 && i === state.cartes.length - 1);
    tx = edge ? g.dx * .25 : g.dx;
  } else if (g.axis === 'y') ty = g.dy > 0 ? g.dy * .85 : -Math.sqrt(-g.dy) * 2;
  card.style.transform = `translate3d(${tx}px,${ty}px,0) rotate(${tx * .012}deg)`;
});
function endGesture(e) {
  if (!g || e.pointerId !== g.pid) return;
  clearTimeout(g.timer);
  const G = g; g = null;
  const tap = !G.moved && e.type === 'pointerup';
  if (mode === 'stack') {
    if (G.dragging) endReorder(G);
    else if (tap) tapCard(G.id);
    return;
  }
  if (G.id !== selId) { if (tap) closeCard(); return; }
  const card = G.slot.firstChild;
  card.style.transition = '';
  card.style.transform = '';
  if (G.axis === 'x' && Math.abs(G.dx) > 60) switchCard(G.dx < 0 ? 1 : -1);
  else if (G.axis === 'y' && G.dy > 90) closeCard();
}
addEventListener('pointerup', endGesture);
// Carte ouverte : toucher n'importe où ailleurs la referme (comme le bouton « Terminé », qui n'existe plus)
// Sur iPhone, toucher une zone noire vide ne déclenche pas toujours de « click » : on repère le toucher
// lui-même (doigt posé puis levé sans glisser).
let tapHors = null;
document.addEventListener('pointerdown', e => {
  tapHors = !ANDROID && mode === 'detail' && !locked && !e.target.closest('.slot, .sheet, .backdrop, .aslayer, .gmlayer, .srch, .toast, #detail .group, #dtop .dt')
    ? { x: e.clientX, y: e.clientY, t: Date.now() } : null;
}, { passive: true });
document.addEventListener('pointerup', e => {
  const t = tapHors; tapHors = null;
  if (!t || mode !== 'detail' || locked) return;
  if (Math.hypot(e.clientX - t.x, e.clientY - t.y) > 10 || Date.now() - t.t > 600) return; // c'était un glissé
  closeCard();
}, { passive: true });
addEventListener('pointercancel', endGesture);
document.addEventListener('touchmove', e => {
  if (g && (g.dragging || (mode === 'detail' && g.id === selId))) e.preventDefault();
}, { passive: false });

function startReorder(G) {
  if (g !== G || G.moved || state.cartes.length < 2) return;
  G.dragging = true;
  G.order = state.cartes.map(c => c.id);
  G.from = G.to = G.order.indexOf(G.id);
  G.slot.classList.add('lifted');
  G.slot.style.zIndex = 999;
  G.slot.style.transform = `translate3d(0,${G.from * PEEK}px,0) scale(1.04)`;
  try { G.slot.setPointerCapture(G.pid); } catch {}
  navigator.vibrate?.(10);
}
function moveReorder(G) {
  const n = G.order.length;
  const y = clamp(G.from * PEEK + G.dy, -PEEK * .6, (n - 1) * PEEK + PEEK * .6);
  G.slot.style.transform = `translate3d(0,${y}px,0) scale(1.04)`;
  const to = clamp(Math.round(y / PEEK), 0, n - 1);
  if (to === G.to) return;
  G.to = to;
  const ids = G.order.filter(i => i !== G.id);
  ids.splice(to, 0, G.id);
  ids.forEach((id, i) => {
    if (id === G.id) return;
    const s = slots.get(id);
    s.style.transform = `translate3d(0,${i * PEEK}px,0)`;
    s.style.zIndex = i + 1;
  });
}
function endReorder(G) {
  const ids = G.order.filter(i => i !== G.id);
  ids.splice(G.to, 0, G.id);
  state.cartes = ids.map(byId);
  G.slot.classList.remove('lifted');
  save();
  layout();
}

/* ---------- Contenu sous la carte ouverte ---------- */
function buildDetail() {
  const c = byId(selId);
  const box = $('#detailInner');
  box.innerHTML = '';
  if (!c) return;
  preparerPartage(c);

  if (c.type === 'bancaire') {
    // Seulement l'historique, et seulement s'il existe (le solde se modifie depuis ••• de l'accueil)
    const list = sortTx(c.tx);
    if (list.length && ANDROID) {
      box.append(h('h3', { class: 'g-sec' }, c.histTitre || 'Transactions'));
      box.append(h('div', { class: 'g-list' }, list.map(t => gTxRow(t, () => editTx(c, t)))));
    } else if (list.length) {
      box.append(h('div', { class: 'sec-h' }, h('h3', null, c.histTitre || 'Dernières transactions')));
      box.append(h('div', { class: 'group' }, list.map(t => txRow(t, () => editTx(c, t)))));
    }
  } else {
    if (c.code) box.append(h('div', { class: 'barcode' }, h('div', { html: barcodeSVG(c.code) }), h('div', { class: 'code' }, c.code),
      h('div', { class: 'tip' }, "Monte la luminosité de l'écran pour le scanner.")));
    const fields = c.type === 'fidelite'
      ? [['Points', c.points], ['Numéro', c.code]]
      : [['Date', c.date && longDate(c.date)], ['Lieu', c.lieu], ['Billet', c.code]];
    const shown = fields.filter(f => f[1]);
    if (shown.length) box.append(h('div', { class: 'fields' }, shown.map(([k, v]) => h('div', null, h('small', null, k), h('b', null, v)))));
    if (c.notes) box.append(h('div', { class: 'group' }, h('div', { class: 'row' }, h('div', { class: 'grow t2', style: { whiteSpace: 'pre-wrap' } }, c.notes))));
  }
}

/* ---------- Feuilles (sheets) ---------- */
function sheet({ title, left = 'Annuler', right, onRight, body }) {
  const back = h('div', { class: 'backdrop' });
  const rightBtn = right ? h('button', { class: 'r', onclick: () => onRight?.() }, right) : h('span');
  const croix = left === 'Annuler' || left === 'Fermer';
  const leftBtn = croix ? h('button', { class: 'l x', 'aria-label': left, html: ANDROID ? ICON.gClose : ICON.close, onclick: () => close() }) : h('button', { class: 'l', onclick: () => close() }, left);
  const nav = h('div', { class: 'nav' }, leftBtn, h('div', { class: 'ttl' }, title || ''), rightBtn);
  const content = h('div', { class: 'sheet-body' });
  const el = h('div', { class: 'sheet' }, h('div', { class: 'grab' }), nav, content);
  document.body.append(back, el);
  back.addEventListener('click', () => close());
  const ctl = {
    el, content, rightBtn,
    set(title2, node) { if (title2 != null) nav.querySelector('.ttl').textContent = title2; content.innerHTML = ''; content.append(node); content.scrollTop = 0; },
    close,
  };
  let ret = retourOuvrir(() => { ret = null; close(); });
  function close() {
    if (ret) { const e = ret; ret = null; retourFermer(e); }
    el.classList.remove('open', 'drag'); el.style.transform = '';
    back.classList.remove('open');
    document.activeElement?.blur?.();
    setTimeout(() => { el.remove(); back.remove(); }, 450);
  }
  // glisser vers le bas pour fermer
  let d = null;
  const grabArea = [nav, el.firstChild];
  grabArea.forEach(a => a.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; d = { y0: e.clientY, id: e.pointerId }; el.classList.add('drag'); try { a.setPointerCapture(e.pointerId); } catch {} }));
  el.addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; el.style.transform = `translateY(${Math.max(0, e.clientY - d.y0)}px)`; });
  const up = e => { if (!d || e.pointerId !== d.id) return; const dy = e.clientY - d.y0; d = null; el.classList.remove('drag'); if (dy > 110) close(); else el.style.transform = ''; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);

  if (body) content.append(body);
  requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.add('open'); back.classList.add('open'); }));
  return ctl;
}

function actionSheet(message, actions) {
  if (ANDROID) return gDialog(message, actions);
  const layer = h('div', { class: 'aslayer' });
  const close = () => { layer.classList.remove('open'); setTimeout(() => layer.remove(), 400); };
  layer.append(h('div', { class: 'as' },
    h('div', { class: 'grp' }, message ? h('div', { class: 'msg' }, message) : null,
      actions.map(a => h('button', { class: a.cls || '', onclick: () => { close(); if (a.direct) a.run(); else setTimeout(a.run, 220); } }, a.label))),
    h('button', { class: 'cancel', onclick: close }, 'Annuler')));
  layer.addEventListener('click', e => { if (e.target === layer) close(); });
  document.body.append(layer);
  requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('open')));
}

/* Menu « verre » d'iOS 26 : il sort de la capsule ••• en se déformant (flou → net, petit rebond)
   et y rentre à la fermeture. Mesures et minutage relevés image par image sur l'app Cartes. */
function glassMenu(anchor, titre, items) {
  if (ANDROID) return gMenu(anchor, items);
  const r = anchor.getBoundingClientRect();
  const W = Math.min(249, innerWidth - 16);
  const right = Math.max(8, innerWidth - r.right - 7.3);
  const layer = h('div', { class: 'gmlayer' });
  const menu = h('div', { class: 'gmenu', role: 'menu' },
    titre ? h('div', { class: 'gm-h' }, titre) : null,
    items.map(it => h('button', { class: 'gm-i' + (it.red ? ' red' : ''), role: 'menuitem', onclick: e => { e.stopPropagation(); if (it.now) { it.run(); close(); } else close(() => it.run()); } },
      h('span', { class: 'gm-ic', html: it.icon || '' }), it.label)));
  menu.style.top = r.top + 'px';
  menu.style.right = right + 'px';
  menu.style.width = W + 'px';
  menu.style.transformOrigin = `${W - (innerWidth - right - (r.left + r.width / 2))}px ${r.height / 2}px`;
  let fini = false;
  function close(then) {
    if (fini) return; fini = true;
    layer.classList.remove('open'); layer.classList.add('closing');
    setTimeout(() => anchor.classList.remove('out'), 170); // la capsule réapparaît pendant que le menu y rentre
    setTimeout(() => { layer.remove(); then?.(); }, 320);
  }
  layer.addEventListener('click', e => { if (e.target === layer) close(); });
  layer.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  layer.append(menu);
  document.body.append(layer);
  // la capsule enfoncée se fond, puis le menu jaillit à sa place
  setTimeout(() => anchor.classList.add('out'), 60);
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => layer.classList.add('open'), 40)));
  return { close };
}

/* ••• de la carte ouverte : même bulle de verre que l'accueil, sortie de la capsule partage / ••• */
function cardGlassMenu() {
  const c = byId(selId);
  if (!c) return;
  const banc = c.type === 'bancaire';
  glassMenu(ANDROID ? $('#btnCardMenu') : $('#dtop .capsule'), null, [
    { label: 'Détails de la carte', icon: ICON.mInfo, run: cardMenu },
    { label: 'Partager', icon: ANDROID ? undefined : ICON.mShare, now: !ANDROID, run: partagerCarte },
    banc ? { label: 'Personnaliser le solde', icon: ICON.mEuro, run: () => editSolde(c) } : null,
    banc ? { label: 'Personnaliser l’historique', icon: ICON.mList, run: () => historySheet(c) } : null,
    banc ? { label: 'Générer un historique', icon: ICON.mRedo, run: () => genererPour(c) } : null,
  ].filter(Boolean));
}

/* Partager (bouton de la carte ouverte) : la feuille de partage d'iOS avec l'image de la carte
   (jamais le pass Apple Wallet lui-même). Le fichier est préparé à l'ouverture de la carte :
   iOS n'ouvre la feuille que si on l'appelle tout de suite après le toucher. */
let partage = null;
function preparerPartage(c) {
  partage = { id: c.id, titre: c.nom || 'Carte', fichier: null };
  if (!c.image || !navigator.canShare) return;
  const p = partage;
  fetch(c.image).then(r => (r.ok ? r.blob() : null)).then(b => {
    if (!b || partage !== p) return;
    const ext = (b.type.split('/')[1] || 'png').replace('jpeg', 'jpg');
    const f = new File([b], (c.nom || 'carte').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') + '.' + ext, { type: b.type });
    if (navigator.canShare({ files: [f] })) p.fichier = f;
  }).catch(() => {});
}
function partagerCarte() {
  const c = byId(selId);
  if (!c) return;
  if (!partage || partage.id !== c.id) preparerPartage(c);
  const lien = ON_SITE ? 'https://basecarte.com' : location.href.split(/[?#]/)[0];
  const data = partage.fichier ? { files: [partage.fichier], title: partage.titre } : { title: partage.titre, url: lien };
  if (navigator.share) return navigator.share(data).catch(() => {});
  navigator.clipboard?.writeText(lien).then(() => toast('Lien copié'), () => {});
}

/* Appui sur les boutons « verre » : grossit et s'éclaircit tout de suite, reste au moins 0,11 s,
   puis revient avec un petit rebond (comme iOS 26). */
function glassPress() {
  let el = null, t0 = 0;
  const off = () => {
    if (!el) return;
    const e = el; el = null;
    setTimeout(() => e.classList.remove('press'), Math.max(0, 110 - (performance.now() - t0)));
  };
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.circle, .capsule, .nav .l.x');
    if (!b || b.disabled) return;
    el = b; t0 = performance.now();
    b.classList.add('press');
  }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, off, { passive: true }));
  document.addEventListener('touchstart', () => {}, { passive: true }); // :active sur iOS
}

/* Ligne de formulaire (libellé + champ) */
function field(label, input) { return h('div', { class: 'field' }, h('label', null, label), input); }
function seg(options, value, onChange) {
  const el = h('div', { class: 'seg' });
  const draw = v => el.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  options.forEach(([v, label]) => { const b = h('button', { type: 'button', onclick: () => { draw(v); onChange(v); } }, label); b.dataset.v = v; el.append(b); });
  draw(value);
  return el;
}

/* ---------- Catalogue Basecarte en direct ---------- */
const lazyIO = 'IntersectionObserver' in window ? new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  en.target.style.backgroundImage = `url("${en.target.dataset.bg}")`;
  lazyIO.unobserve(en.target);
}), { rootMargin: '400px' }) : null;
function lazyBg(el, url, size) {
  el.dataset.bg = url;
  if (size) el.style.backgroundSize = size;
  if (lazyIO) lazyIO.observe(el); else el.style.backgroundImage = `url("${url}")`;
  return el;
}

// Lit la page basecarte.com/designs : collections, noms, et le visuel de chaque carte (dans le CSS du site).
async function fetchCatalog() {
  const html = await (await fetch(SITE + '/designs', { cache: 'no-store' })).text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const hrefs = [...doc.querySelectorAll('link[rel="stylesheet"]')].map(l => new URL(l.getAttribute('href'), SITE).href);
  const css = (await Promise.all(hrefs.map(u => fetch(u).then(r => r.ok ? r.text() : '').catch(() => '')))).join('\n');
  const rules = {};
  for (const m of css.matchAll(/\.d-([a-z0-9]+)\{([^}]*)\}/g)) {
    const u = m[2].match(/url\(["']?([^"')]+)["']?\)/);
    if (!u) continue;
    const sz = m[2].match(/\/(cover|contain|[\d.]+%(?:\s+[\d.]+%)?)/);
    rules[m[1]] = [new URL(u[1], SITE).href, sz ? sz[1] : 'cover'];
  }
  const collections = [], cartes = [];
  doc.querySelectorAll('section.dp-coll').forEach((sec, k) => {
    const items = [];
    sec.querySelectorAll('.dp-card').forEach(b => {
      const bg = b.querySelector('[class*="d-"]');
      const id = bg && [...bg.classList].find(x => x.startsWith('d-'))?.slice(2);
      const nom = b.querySelector('span')?.textContent.trim();
      if (id && nom && rules[id]) items.push([id, nom, 'c' + k, ...rules[id]]);
    });
    if (items.length) { collections.push(['c' + k, sec.querySelector('h2')?.textContent.trim() || 'Basecarte']); cartes.push(...items); }
  });
  if (cartes.length < 5) throw new Error('catalogue introuvable');
  return { cartes, collections, date: Date.now() };
}

// Applique un catalogue et met à jour les cartes déjà ajoutées (nom et visuel du site).
function applyCatalog(data) {
  if (!data?.cartes?.length) return;
  CATALOGUE = data.cartes;
  COLLECTIONS = data.collections;
  DEFAULT_IMG = CATALOGUE[0][3];
  let changed = false;
  for (const c of state.cartes) {
    const e = c.catalogue && catEntry(c.catalogue);
    if (!e) continue;
    if (!c.image?.startsWith('data:') && c.image !== e[3]) { c.image = e[3]; changed = true; }
    if (c.taille !== e[4]) { c.taille = e[4]; changed = true; }
    if (!c.nomPerso && c.nom !== e[1]) { c.nom = e[1]; changed = true; }
  }
  if (changed) { save(); renderStack(); if (mode === 'detail') buildDetail(); }
}

async function loadCatalog() {
  try { applyCatalog(await DB.get('catalogue')); } catch {}
  try {
    const data = await fetchCatalog();
    DB.set('catalogue', data).catch(() => {});
    applyCatalog(data);
  } catch {} // hors ligne : on garde la dernière version connue
}

// Anciennes versions de l'app : cartes ajoutées avec des copies d'images → on les relie au site.
const sameName = (a, b) => (a || '').replace(/®/g, '').trim() === (b || '').replace(/®/g, '').trim();
function migrate() {
  state.cartes = state.cartes.filter(c => !(c.exemple && (c.type === 'fidelite' || c.type === 'pass')));
  const oldExamples = state.cartes.filter(c => c.exemple && c.type === 'bancaire' && c.image?.startsWith('cartes/'));
  oldExamples.forEach((c, i) => { if (CATALOGUE[i]) Object.assign(c, fromCat(i)); });
  for (const c of state.cartes) {
    const m = c.image?.match(/^(?:catalogue|cartes)\/([a-z0-9]+)\.jpg$/);
    if (!m || c.exemple || !catEntry(m[1])) continue;
    c.catalogue ||= m[1];
    c.nomPerso = sameName(c.nom, catEntry(c.catalogue)[1]) ? false : true; // nom choisi par toi : on le garde
  }
}

/* ---------- Catalogue Basecarte (bouton +) ---------- */
let catRedraw = null;
function catalogSheet() {
  const sh = sheet({ title: 'Ma collection', left: '', right: 'OK', onRight: () => { catRedraw = null; sh.close(); } });
  const has = id => state.cartes.some(c => c.catalogue === id);
  const tiles = new Map();
  const refresh = () => tiles.forEach((t, id) => t.classList.toggle('on', has(id)));
  const toggle = id => {
    if (has(id)) {
      const c = state.cartes.find(x => x.catalogue === id);
      state.cartes = state.cartes.filter(x => x !== c); save(); renderStack(); refresh();
    } else {
      state.cartes.unshift(cardFromCatalog(id));
      save(); renderStack(); refresh();
    }
  };
  const tile = ([id, nom, , img, taille]) => {
    if (!OFFRE.owns(id)) {
      return h('button', { type: 'button', class: 'cat-tile locked', 'aria-label': nom + ' (verrouillée)', onclick: () => (ON_SITE && !localStorage.getItem('compte') ? loginSheet() : upgradeSheet(id)) },
        lazyBg(h('div', { class: 'cat-img' }), img, taille),
        h('div', { class: 'cat-badge', html: ICON.lock }),
        h('div', { class: 'cat-name' }, nom));
    }
    const t = h('button', { type: 'button', class: 'cat-tile', 'aria-label': nom, onclick: () => toggle(id) },
      lazyBg(h('div', { class: 'cat-img' }), img, taille),
      h('div', { class: 'cat-badge', html: `<span class="b-pl">${ICON.plusSm}</span><span class="b-ck">${ICON.checkSm}</span>` }),
      h('div', { class: 'cat-name' }, nom));
    tiles.set(id, t);
    return t;
  };
  const draw = () => {
    tiles.clear();
    const mine = [...(OFFRE.complete ? [] : CATALOGUE), ...anciennes().filter(a => !CATALOGUE.some(x => x[0] === a[0]))].filter(x => OFFRE.owns(x[0]));
    sh.set(null, h('div', null,
      photoAFaire() ? [
        h('h4', { class: 'cat-h' }, 'Ma photo'),
        h('div', { class: 'cat-upgrade' }, upOpt('Personnaliser ma photo', 'Choisis ta photo, elle devient ta carte', 'Inclus', false, () => { location.href = '/compte/photo'; })),
      ] : OFFRE.complete && ON_SITE ? [h('h4', { class: 'cat-h' }, 'Upgrade ✦'), h('div', { class: 'cat-upgrade' }, upPhoto())] : null,
      OFFRE.complete ? null : ON_SITE && !localStorage.getItem('compte') ? [
        h('h4', { class: 'cat-h' }, 'Ma collection'),
        h('div', { class: 'group', style: { marginBottom: '26px' } }, h('button', { class: 'row blue center', onclick: () => loginSheet() }, 'Se connecter pour retrouver mes cartes')),
      ] : [
        // Connecté sans la collection complète : l'Upgrade est tout en haut du catalogue
        h('h4', { class: 'cat-h' }, 'Upgrade ✦'),
        h('div', { class: 'cat-upgrade' },
          upOpt('Toute la collection', `Les ${CATALOGUE.length} cartes Basecarte, et toutes les prochaines`, PRIX.tout, true, () => unlock()),
          upOpt('Une carte au choix', 'Touche la carte de ton choix ci-dessous', PRIX.carte, false, () => {
            const cible = sh.el?.querySelector('.cat-tile.locked') || document.querySelector('.sheet .cat-tile.locked');
            cible?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            toast('Touche la carte de ton choix');
          }),
          upPhoto()),
        mine.length ? [h('h4', { class: 'cat-h' }, 'Ma collection'), h('div', { class: 'catalog' }, mine.map(tile))] : null,
      ],
      COLLECTIONS.map(([cat, titre]) => {
        const list = CATALOGUE.filter(x => x[2] === cat && (OFFRE.complete || !OFFRE.owns(x[0])));
        return list.length ? [h('h4', { class: 'cat-h' }, titre), h('div', { class: 'catalog' }, list.map(tile))] : null;
      })));
    refresh();
  };
  catRedraw = draw;
  draw();
}

/* ---------- Ajouter / modifier une carte ---------- */
function addCard() {
  const sh = sheet({ title: 'Ajouter à Wallet' });
  const choice = (type, desc, bg) => h('button', { class: 'row tap', onclick: () => cardForm(type, null, sh) },
    h('div', { class: 'ch-ic', style: { background: bg } }),
    h('div', { class: 'grow' }, h('div', { class: 't1' }, TYPES[type]), h('div', { class: 't2' }, desc)),
    h('div', { class: 'chev' }, '›'));
  sh.set(null, h('div', null,
    h('h4', null, 'Type de carte'),
    h('div', { class: 'group choices' },
      choice('bancaire', 'Design Basecarte ou ta propre photo', `url("${CATALOGUE[0][3]}") center/cover`),
      choice('fidelite', 'Avec code-barres à scanner en caisse', grad('#30d158')),
      choice('pass', 'Concert, évènement, transport', grad('#bf5af2'))),
    h('p', { class: 'note', style: { marginTop: '-14px' } }, 'Tes cartes restent uniquement sur cet appareil.')));
}

function cardForm(type, existing, sh) {
  const c = existing ? structuredClone(existing) : {
    id: uid(), type, nom: '', sous: 'Débit', tx: [],
    ...(type === 'bancaire' ? fromCat(0) : { image: null }), nom: '',
    couleur: type === 'fidelite' ? '#30d158' : type === 'pass' ? '#bf5af2' : '#0a84ff',
  };
  let look = c.image ? (c.image.startsWith('data:') ? 'photo' : 'design') : 'couleur';

  const prev = h('div', { class: 'preview' });
  const drawPrev = () => { prev.innerHTML = ''; prev.append(cardEl(c)); };

  const inp = (key, placeholder, extra = {}) => h('input', {
    value: c[key] ?? '', placeholder, autocomplete: 'off', enterKeyHint: 'done',
    oninput: e => { c[key] = e.target.value; drawPrev(); }, ...extra,
  });

  // Apparence
  const lookBox = h('div');
  const drawLook = () => {
    lookBox.innerHTML = '';
    if (look === 'design') {
      lookBox.append(h('div', { class: 'designs' }, CATALOGUE.map(([id, label, , src, taille]) => {
        return lazyBg(h('button', { type: 'button', 'aria-label': label, class: c.catalogue === id ? 'on' : '',
          onclick: e => { c.image = src; c.taille = taille; c.catalogue = id; lookBox.querySelectorAll('.designs button').forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); drawPrev(); } }), src, taille);
      })));
    } else if (look === 'photo') {
      lookBox.append(h('div', { class: 'group' }, h('button', { type: 'button', class: 'row blue center', onclick: () => pickPhoto(url => { c.image = url; drawPrev(); }) },
        c.image?.startsWith('data:') ? 'Changer la photo' : 'Choisir une photo')),
      h('p', { class: 'note' }, 'La photo est recadrée au format carte. Tes photos restent sur cet appareil.'));
    } else {
      lookBox.append(h('div', { class: 'group' }, h('div', { class: 'swatches' }, COLORS.map(col => h('button', {
        type: 'button', class: c.couleur === col ? 'on' : '', style: { background: grad(col) }, 'aria-label': col,
        onclick: e => { c.couleur = col; lookBox.querySelectorAll('.swatches button').forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); drawPrev(); },
      })))));
    }
  };
  const setLook = v => {
    look = v;
    if (v !== 'design') { c.catalogue = null; c.taille = null; }
    if (v === 'couleur') c.image = null;
    if (v === 'design' && (!c.image || c.image.startsWith('data:'))) Object.assign(c, fromCat(0), { nom: c.nom });
    if (v === 'photo') { if (!c.image?.startsWith('data:')) { c.image = null; pickPhoto(url => { c.image = url; drawPrev(); drawLook(); }); } }
    drawLook(); drawPrev();
  };

  // Champs selon le type
  let infos;
  if (c.type === 'bancaire') {
    infos = h('div', { class: 'group' },
      field('Nom', inp('nom', 'Ma carte')),
      h('div', { class: 'field' }, h('label', null, 'Type'), seg([['Débit', 'Débit'], ['Crédit', 'Crédit']], c.sous || 'Débit', v => { c.sous = v; drawPrev(); })),
      field('4 derniers chiffres', inp('last4', '1234', { inputMode: 'numeric', oninput: e => {
        const d = e.target.value.replace(/\D/g, '');
        e.target.value = e.inputType === 'insertFromPaste' ? d.slice(-4) : d.slice(0, 4);
        c.last4 = e.target.value; drawPrev();
      } })),
      field('Solde (facultatif)', inp('solde', '0,00 €', { inputMode: 'decimal' })));
  } else if (c.type === 'fidelite') {
    infos = h('div', { class: 'group' },
      field('Enseigne', inp('nom', 'Nom du magasin')),
      field('Numéro de carte', inp('code', 'Pour le code-barres', { autocapitalize: 'characters' })),
      field('Points', inp('points', 'Facultatif', { inputMode: 'numeric' })));
  } else {
    infos = h('div', { class: 'group' },
      field('Évènement', inp('nom', 'Nom')),
      field('Date', inp('date', '', { type: 'date', onchange: e => { c.date = e.target.value; drawPrev(); } })),
      field('Lieu', inp('lieu', 'Ville, salle…')),
      field('Code du billet', inp('code', 'Pour le code-barres', { autocapitalize: 'characters' })));
  }

  const body = h('div', null,
    prev,
    h('h4', null, 'Apparence'),
    seg([['design', 'Design'], ['photo', 'Photo'], ['couleur', 'Couleur']], look, setLook),
    lookBox,
    h('h4', null, 'Informations'),
    infos,
    c.type !== 'bancaire' ? h('div', null, h('h4', null, 'Notes'), h('div', { class: 'group' }, h('div', { class: 'field' },
      h('input', { value: c.notes || '', placeholder: 'Facultatif', style: { textAlign: 'left' }, oninput: e => { c.notes = e.target.value; } })))) : null);

  const done = () => {
    const ce = c.catalogue && catEntry(c.catalogue);
    if (!c.nom?.trim()) c.nom = ce ? ce[1] : c.type === 'bancaire' ? 'Ma carte' : TYPES[c.type];
    c.nom = c.nom.trim();
    c.nomPerso = !!ce && !sameName(c.nom, ce[1]);
    if (look === 'photo' && !c.image) { alert('Choisis une photo, ou prends un design ou une couleur.'); return; }
    if (existing) {
      const i = state.cartes.findIndex(x => x.id === c.id);
      delete c.exemple;
      state.cartes[i] = c;
    } else {
      state.cartes.unshift(c);
    }
    save();
    sh.close();
    const wasOpen = mode === 'detail';
    renderStack();
    if (existing && wasOpen) { buildDetail(); layout(); }
    else if (!existing) { closeCard(); $('#scroller').scrollTo({ top: 0, behavior: 'smooth' }); }
  };

  if (!sh) sh = sheet({ title: '', body: h('div') });
  sh.set(existing ? 'Modifier la carte' : TYPES[c.type], body);
  // bouton OK
  const nav = sh.el.querySelector('.nav');
  const ok = h('button', { class: 'r', onclick: done }, existing ? 'OK' : 'Ajouter');
  nav.lastChild.replaceWith(ok);
  drawLook(); drawPrev();
}

/* Photo → recadrée au format carte, compressée en JPEG */
function pickPhoto(cb) {
  const input = $('#filePhoto');
  input.value = '';
  input.onchange = () => {
    const file = input.files[0];
    if (!file) return;
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const W = 1012, H = 638;
      const cv = h('canvas', { width: W, height: H });
      const ctx = cv.getContext('2d');
      const r = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const w = img.naturalWidth * r, hh = img.naturalHeight * r;
      ctx.drawImage(img, (W - w) / 2, (H - hh) / 2, w, hh);
      URL.revokeObjectURL(url);
      cb(cv.toDataURL('image/jpeg', .86));
    };
    img.onerror = () => alert("Cette image n'a pas pu être ouverte.");
    img.src = url;
  };
  input.click();
}

function editSolde(c) {
  const input = h('input', { value: parseNum(c.solde) != null ? parseNum(c.solde).toFixed(2).replace('.', ',') : '', placeholder: '0,00 €', inputMode: 'decimal' });
  const titre = h('input', { value: c.soldeTitre || '', placeholder: 'Solde' });
  let cache = !!c.soldeCache;
  const sh = sheet({
    title: 'Solde', right: 'OK',
    body: h('div', null,
      h('div', { class: 'group' }, field('Montant', input), field('Titre affiché', titre)),
      h('p', { class: 'note' }, 'Par exemple « Solde », « Disponible » ou « Solde de la carte ».'),
      h('h4', null, 'Affichage'),
      seg([['0', 'Afficher le solde'], ['1', 'Masquer le solde']], cache ? '1' : '0', v => { cache = v === '1'; })),
    onRight: () => {
      const v = input.value.trim();
      c.solde = v === '' ? '' : String(parseNum(v) ?? c.solde ?? '');
      c.soldeTitre = titre.value.trim();
      c.soldeCache = cache;
      save(); sh.close(); buildDetail();
    },
  });
}

/* Historique : liste modifiable */
const sortTx = tx => [...(tx || [])].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.heure || '').localeCompare(a.heure || ''));
/* ---------- Génération d'un historique de luxe ---------- */
// [nom, lieux possibles, montant min, montant max, moment, niveau minimum]
// moment : b = boutique (10h-19h), r = restaurant (midi ou soir), n = nuit (0h-4h), j = n'importe quand
const LUXE = [
  ['Hermès', ['Paris, Faubourg Saint-Honoré', 'Paris, Rue de Sèvres', 'Monaco'], 850, 24000, 'b', 1],
  ['Louis Vuitton', ['Paris, Champs-Élysées', 'Paris, Place Vendôme', 'Cannes, La Croisette'], 950, 18500, 'b', 1],
  ['Chanel', ['Paris, Rue Cambon', 'Paris, Avenue Montaigne', 'Saint-Tropez'], 1200, 16000, 'b', 1],
  ['Dior', ['Paris, 30 Montaigne', 'Courchevel 1850', 'Monaco'], 1100, 14500, 'b', 1],
  ['Saint Laurent', ['Paris, Avenue Montaigne', 'Paris, Rue du Faubourg Saint-Honoré'], 750, 9800, 'b', 1],
  ['Balenciaga', ['Paris, Avenue George V'], 690, 7900, 'b', 1],
  ['Prada', ['Paris, Avenue Montaigne', 'Milan, Galleria Vittorio Emanuele'], 680, 8600, 'b', 1],
  ['Gucci', ['Paris, Avenue Montaigne', 'Cannes'], 590, 7200, 'b', 1],
  ['Loro Piana', ['Paris, Avenue Montaigne', 'Courchevel 1850', 'Saint-Tropez'], 1400, 12500, 'b', 1],
  ['Brunello Cucinelli', ['Paris, Rue Saint-Honoré', 'Milan'], 1300, 9900, 'b', 1],
  ['Berluti', ['Paris, Rue Marbeuf'], 1450, 8200, 'b', 1],
  ['Bottega Veneta', ['Paris, Avenue Montaigne'], 1100, 7400, 'b', 1],
  ['Moncler', ['Paris, Rue du Faubourg Saint-Honoré', 'Courchevel 1850'], 1250, 4900, 'b', 1],
  ['Rolex', ['Paris, Place Vendôme', 'Genève, Rue du Rhône', 'Monaco'], 9500, 62000, 'b', 1],
  ['Cartier', ['Paris, Rue de la Paix', 'Paris, Champs-Élysées', 'Cannes'], 3800, 48000, 'b', 1],
  ['Van Cleef & Arpels', ['Paris, Place Vendôme'], 3600, 52000, 'b', 1],
  ['Boucheron', ['Paris, Place Vendôme'], 2900, 38000, 'b', 2],
  ['Bulgari', ['Paris, Place Vendôme', 'Rome, Via dei Condotti'], 3200, 42000, 'b', 1],
  ['Patek Philippe', ['Genève, Rue du Rhône', 'Paris, Place Vendôme'], 38000, 185000, 'b', 2],
  ['Audemars Piguet', ['Paris, Rue de la Paix', 'Genève'], 34000, 160000, 'b', 2],
  ['Richard Mille', ['Paris, Place Vendôme', 'Monaco'], 145000, 480000, 'b', 3],
  ['Vacheron Constantin', ['Genève, Quai de l’Île'], 29000, 140000, 'b', 2],
  ['Plaza Athénée', ['Paris, Avenue Montaigne'], 420, 3800, 'r', 1],
  ['Le Cinq', ['Four Seasons George V, Paris'], 680, 4600, 'r', 1],
  ['Epicure', ['Le Bristol, Paris'], 590, 3900, 'r', 1],
  ['Le Meurice', ['Paris, Rue de Rivoli'], 520, 3400, 'r', 1],
  ['Guy Savoy', ['Monnaie de Paris'], 640, 4200, 'r', 1],
  ['Pavillon Ledoyen', ['Paris, Champs-Élysées'], 560, 3600, 'r', 1],
  ['L’Ambroisie', ['Paris, Place des Vosges'], 690, 4100, 'r', 1],
  ['Girafe', ['Paris, Trocadéro'], 280, 1900, 'r', 1],
  ['Loulou', ['Paris, Musée des Arts Décoratifs'], 240, 1600, 'r', 1],
  ['Nobu', ['Paris', 'Londres', 'Marbella'], 380, 2800, 'r', 1],
  ['Cipriani', ['Monte-Carlo', 'New York'], 360, 2600, 'r', 1],
  ['Le Louis XV', ['Hôtel de Paris, Monte-Carlo'], 720, 5200, 'r', 1],
  ['Club 55', ['Ramatuelle, Pampelonne'], 650, 6800, 'r', 1],
  ['La Petite Maison', ['Nice', 'Dubaï'], 340, 2400, 'r', 1],
  ['Zuma', ['Dubaï, DIFC', 'Londres, Knightsbridge'], 420, 3100, 'r', 1],
  ['Nammos', ['Mykonos, Psarou'], 1200, 14000, 'r', 2],
  ['Raspoutine', ['Paris 8e'], 1800, 16000, 'n', 1],
  ['Jimmy’z', ['Monte-Carlo'], 2400, 28000, 'n', 2],
  ['Les Caves du Roy', ['Saint-Tropez'], 3500, 42000, 'n', 2],
  ['Ritz Paris', ['Place Vendôme'], 2400, 26000, 'j', 1],
  ['Four Seasons George V', ['Paris'], 2200, 24000, 'j', 1],
  ['Cheval Blanc', ['Courchevel 1850', 'Saint-Tropez', 'Paris'], 4800, 58000, 'j', 2],
  ['Hôtel du Cap-Eden-Roc', ['Antibes'], 3900, 46000, 'j', 2],
  ['Burj Al Arab', ['Dubaï'], 3600, 38000, 'j', 2],
  ['Aman', ['Tokyo', 'Venise', 'Courchevel'], 3200, 34000, 'j', 2],
  ['Hôtel de Paris', ['Monte-Carlo'], 2600, 29000, 'j', 1],
  ['Air France La Première', ['Paris CDG → New York JFK', 'Paris CDG → Tokyo HND', 'Paris CDG → Los Angeles'], 9800, 24000, 'j', 1],
  ['Emirates First Class', ['Paris CDG → Dubaï', 'Dubaï → Maldives'], 7200, 19500, 'j', 1],
  ['Qatar Airways Qsuite', ['Paris CDG → Doha → Bali'], 6400, 14800, 'j', 1],
  ['Singapore Airlines Suites', ['Paris CDG → Singapour'], 11800, 26000, 'j', 2],
  ['VistaJet', ['Jet privé · Le Bourget → Nice', 'Jet privé · Genève → Ibiza', 'Jet privé · Le Bourget → Olbia'], 18000, 95000, 'j', 2],
  ['NetJets', ['Jet privé · Le Bourget → Courchevel', 'Jet privé · Londres → Mykonos'], 22000, 120000, 'j', 3],
  ['Ferrari', ['Monaco · Acompte commande', 'Paris · Entretien', 'Maranello · Personnalisation'], 6500, 85000, 'b', 2],
  ['Lamborghini', ['Paris · Acompte', 'Monaco · Entretien'], 5800, 72000, 'b', 2],
  ['Rolls-Royce Motor Cars', ['Paris · Acompte Cullinan'], 25000, 140000, 'b', 3],
  ['Bentley', ['Paris · Entretien', 'Monaco'], 3900, 18000, 'b', 2],
  ['Porsche Centre', ['Paris Ouest · Entretien', 'Monaco'], 1800, 9500, 'b', 1],
  ['Sixt', ['Location Lamborghini Urus · Nice', 'Location Rolls-Royce Ghost · Paris'], 2200, 7800, 'j', 1],
  ['La Casa del Habano', ['Paris', 'Genève', 'Cannes'], 180, 2600, 'b', 1],
  ['Davidoff of Geneva', ['Genève, Rue de Rive', 'Paris'], 240, 3100, 'b', 1],
  ['Caves Taillevent', ['Paris 8e'], 650, 18000, 'b', 1],
  ['Dom Pérignon', ['Moët & Chandon, Épernay'], 900, 9800, 'b', 1],
  ['La Grande Épicerie', ['Paris, Rue de Sèvres'], 140, 780, 'b', 1],
  ['Guerlain', ['Paris, Champs-Élysées'], 260, 2900, 'b', 1],
  ['Dior Spa', ['Plaza Athénée, Paris'], 420, 2400, 'b', 1],
  ['Christie’s', ['Paris, Avenue Matignon'], 45000, 420000, 'b', 3],
  ['Sotheby’s', ['Paris, Faubourg Saint-Honoré', 'Monaco'], 38000, 380000, 'b', 3],
  ['Yacht Charter', ['Monaco · Riva 76', 'Saint-Tropez · 40 m', 'Ibiza · Sunseeker 95'], 14000, 160000, 'j', 3],
];
const LUXE_SOLDE = { 1: [85000, 420000], 2: [480000, 3200000], 3: [6500000, 48000000] };
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
function prixLuxe(min, max, niveau, moment) {
  const f = niveau === 1 ? 0.75 : niveau === 3 ? 1.6 : 1;
  const v = Math.exp(rnd(Math.log(min), Math.log(max))) * f; // plus souvent vers le bas de la fourchette, comme dans la vraie vie
  const cts = x => Math.round(x * 100) / 100;
  if (moment === 'r' || moment === 'n') return cts(v);                   // addition : centimes au hasard (service, vins…)
  const r = Math.random();
  if (r < 0.3) return v >= 10000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10; // prix « catalogue » rond
  if (r < 0.5) return Math.round(v) - 0.01;                               // 1 289,99
  return cts(v);                                                          // 1 287,43 (taxes, change, retouches)
}
// Ville d'un lieu (pour que chaque journée se passe dans UNE seule ville). Monaco avant Paris (« Hôtel de Paris, Monte-Carlo »).
const VILLES = [['Monaco', /Monaco|Monte-Carlo/], ['Saint-Tropez', /Saint-Tropez|Ramatuelle|Pampelonne/], ['Cannes', /Cannes|Croisette/],
  ['Nice', /Nice|Antibes/], ['Courchevel', /Courchevel/], ['Genève', /Genève/], ['Milan', /Milan/], ['Londres', /Londres|Knightsbridge/],
  ['Dubaï', /Dubaï/], ['New York', /New York/], ['Mykonos', /Mykonos/], ['Ibiza', /Ibiza/], ['Marbella', /Marbella/], ['Tokyo', /Tokyo/],
  ['Venise', /Venise/], ['Épernay', /Épernay/], ['Maranello', /Maranello/], ['Olbia', /Olbia/], ['Maldives', /Maldives/],
  ['Singapour', /Singapour/], ['Bali', /Bali/], ['Los Angeles', /Los Angeles/], ['Paris', /Paris|Vendôme|Trocadéro|Bourget|Champs|Paris 8e/]];
const villeDe = lieu => (VILLES.find(([, r]) => r.test(lieu)) || [''])[0];
const minutes = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(Math.floor(m) % 60).padStart(2, '0');
function heureLuxe(moment) { // utilisée aussi pour les remboursements
  const h = { b: [630, 1152], r: [1212, 1434], n: [1380, 1438] }[moment] || [600, 1080];
  return minutes(rnd(h[0], h[1]));
}
// Fenêtre horaire réaliste (en minutes) selon le type d'achat
function creneau(e, lieu, veilleMemeVille) {
  if (/→/.test(lieu)) return [420, 690];                                   // vol / jet : départ le matin
  if (e[4] === 'r') return Math.random() < 0.35 ? [744, 888] : [1212, 1434]; // déjeuner ou dîner
  if (e[4] === 'n') return veilleMemeVille ? [18, 252] : [1380, 1438];      // club : la nuit (ou 23 h le jour d'arrivée)
  if (e[4] === 'j' && /Hôtel|Ritz|Four Seasons|Cheval Blanc|Eden-Roc|Burj|Aman/.test(e[0] + lieu)) return [600, 720]; // hôtel : réglé au départ
  if (e[4] === 'j') return [570, 1080];
  return [630, 1152];                                                       // boutiques
}
// Historique cohérent : un vrai séjour (une ville par jour, vols/jets entre les villes, achats espacés)
function genererLuxe(niveau, nombre) {
  const pool = LUXE.filter(x => x[5] <= niveau);
  const lieux = [], trajets = [];
  for (const e of pool) for (const l of e[1]) {
    if (l.includes('→')) {
      const etapes = l.replace(/^.*·\s*/, '').split('→').map(x => x.trim());
      trajets.push({ e, l, de: villeDe(etapes[0]), a: villeDe(etapes[etapes.length - 1]), etapes, prefixe: l.includes('·') ? l.split('·')[0].trim() + ' · ' : '' });
    } else if (villeDe(l)) lieux.push({ e, l, ville: villeDe(l) });
  }
  const parVille = {};
  for (const x of lieux) (parVille[x.ville] = parVille[x.ville] || []).push(x);
  const villes = Object.keys(parVille).filter(v => v !== 'Paris' && new Set(parVille[v].map(x => x.e[0])).size >= 2);
  // 1) L'itinéraire, du plus ancien jour à aujourd'hui
  const D = Math.max(12, Math.round(nombre * 1.5));
  const jours = []; // index 0 = aujourd'hui
  let ville = 'Paris', i = D - 1, arrivee = null;
  while (i >= 0) {
    const duree = ville === 'Paris' ? Math.round(rnd(3, 7)) : Math.round(rnd(2, 5));
    for (let k = 0; k < duree && i >= 0; k++, i--) jours[i] = { ville, arrivee: k === 0 ? arrivee : null, dernier: false, tx: [] };
    if (i >= 0 && jours[i + 1]) jours[i + 1].dernier = true; // séjour terminé (celui en cours aujourd'hui ne l'est pas)
    // D'une ville à l'autre : retour à Paris le plus souvent ; entre deux villes hors Paris, seulement s'il existe un vol/jet direct
    const direct = v => trajets.some(t => (t.de === ville && t.a === v) || (t.a === ville && t.de === v));
    const autres = villes.filter(v => v !== ville && (ville === 'Paris' || direct(v)));
    const suivante = ville !== 'Paris' && (Math.random() < 0.55 || !autres.length) ? 'Paris' : pick(autres.length ? autres : villes.filter(v => v !== ville));
    arrivee = { de: ville, a: suivante };
    ville = suivante;
  }
  const libre = (j, m) => j.tx.every(t => Math.abs(t.m - m) >= 95);
  const ajoute = (j, idx, e, lieu, m) => j.tx.push({ id: uid(), nom: e[0], detail: lieu, montant: prixLuxe(e[2], e[3], niveau, e[4]), date: isoDay(-idx), heure: minutes(m), m });
  // 2) Les trajets : un vol ou un jet le jour du départ quand la ligne existe (dans un sens ou dans l'autre)
  let total = 0;
  jours.forEach((j, idx) => {
    if (!j.arrivee || total >= nombre * 0.3) return;
    const t = trajets.filter(t => (t.de === j.arrivee.de && t.a === j.arrivee.a) || (t.a === j.arrivee.de && t.de === j.arrivee.a));
    if (!t.length) return;
    const r = pick(t);
    const lieu = r.de === j.arrivee.de ? r.l : r.prefixe + [...r.etapes].reverse().join(' → ');
    ajoute(j, idx, r.e, lieu, rnd(420, 690)); j.depart = j.tx[0].m; total++;
  });
  // Jour d'arrivée sans vol payé avec la carte (vol régulier) : les achats commencent l'après-midi
  jours.forEach(j => { if (j.arrivee && j.depart === undefined) j.depart = rnd(600, 720); });
  // 3) L'hôtel, réglé le dernier jour d'un séjour hors de Paris
  jours.forEach((j, idx) => {
    if (!j.dernier || j.arrivee || j.ville === 'Paris' || total >= nombre * 0.55) return;
    const h = parVille[j.ville].filter(x => /Hôtel|Ritz|Four Seasons|Cheval Blanc|Eden-Roc|Burj|Aman/.test(x.e[0] + x.l));
    if (!h.length) return;
    const m = rnd(600, 720); if (!libre(j, m)) return;
    const x = pick(h); ajoute(j, idx, x.e, x.l, m); total++;
  });
  // 4) Le reste : boutiques, restaurants, sorties… dans la ville du jour, 3 achats max par jour, bien espacés
  let essais = 0, dernierNom = '';
  while (total < nombre && essais++ < nombre * 60) {
    const idx = total === 0 || (essais < 3 && !jours[0].tx.length) ? 0 : Math.floor(Math.pow(Math.random(), 1.15) * D);
    const j = jours[idx];
    if (j.tx.length >= 3) continue;
    const x = pick(parVille[j.ville]);
    if (x.e[0] === dernierNom || [j, jours[idx - 1], jours[idx + 1]].some(d => d && d.tx.some(t => t.nom === x.e[0]))) continue; // pas la même enseigne 2 jours de suite
    if (/Hôtel|Ritz|Four Seasons|Cheval Blanc|Eden-Roc|Burj|Aman/.test(x.e[0] + x.l)) continue; // les hôtels sont déjà gérés
    const veille = jours[idx + 1];
    const [h1, h2] = creneau(x.e, x.l, veille && veille.ville === j.ville && !j.arrivee);
    let m = rnd(h1, h2);
    if (j.depart !== undefined && m < j.depart + 200) continue;            // après l'atterrissage
    if (x.e[4] === 'r' && j.tx.some(t => t.r && Math.abs(t.m - m) < 300)) continue; // un seul repas par service
    if (!libre(j, m)) continue;
    ajoute(j, idx, x.e, x.l, m); j.tx[j.tx.length - 1].r = x.e[4] === 'r';
    dernierNom = x.e[0]; total++;
  }
  // Virements reçus de temps en temps (pas des remboursements) : « Basecarte · Virement · Paris », 1 500 à 12 000 €
  const nbVir = Math.max(1, Math.round(D / rnd(9, 16)));
  const virJours = [];
  for (let k = 0; k < nbVir * 3 && virJours.length < nbVir; k++) {
    const idx = Math.floor(rnd(0, D)), j = jours[idx];
    if (virJours.some(d => Math.abs(d - idx) < 5)) continue; // pas deux virements à moins de 5 jours
    const m = rnd(500, 690); // le matin, à l'heure des virements bancaires
    if (!j.tx.every(t => Math.abs(t.m - m) >= 60)) continue;
    virJours.push(idx);
    j.tx.push({ id: uid(), nom: 'Basecarte', detail: 'Virement · Paris', montant: -(Math.round(rnd(1500, 12000) * 100) / 100), date: isoDay(-idx), heure: minutes(m), m });
  }
  const tx = jours.flatMap(j => j.tx).map(({ m, r, ...t }) => t);
  const auj = tx.filter(t => t.date === isoDay(0));
  if (auj.length && Math.random() < 0.5) auj.sort((a, b) => b.heure.localeCompare(a.heure))[0].attente = true;
  if (nombre >= 12 && Math.random() < 0.7) { // un remboursement de temps en temps (fait à distance, quelques jours après)
    const b = pick(tx.filter(t => t.montant > 500 && t.date < isoDay(-2)));
    if (b) {
      const apres = Math.max(0, Math.round((new Date(isoDay(0)) - new Date(b.date)) / 864e5) - Math.round(rnd(2, 6)));
      tx.push({ id: uid(), nom: b.nom, detail: 'Remboursement', montant: -b.montant, date: isoDay(-apres), heure: heureLuxe('b') });
    }
  }
  return tx;
}
// « Générer un historique » : on choisit la carte, ça génère tout de suite (100 à 200 transactions cohérentes)
function genererPour(c, after) {
  c.tx = genererLuxe(2, Math.round(rnd(100, 200)));
  save(); buildDetail(); renderStack(); after?.();
  toast(`Historique généré : ${c.tx.length} transactions`);
}

function txRow(t, onclick) {
  const quand = relDate(t.date) + (t.heure ? ', ' + t.heure : '');
  return h('button', { class: 'row tx', onclick },
    h('div', { class: 'grow' }, h('div', { class: 't1' }, t.nom || 'Transaction'),
      t.detail ? h('div', { class: 't2' }, t.detail) : null,
      h('div', { class: 't2' }, t.attente ? 'En attente · ' + quand : quand)),
    h('div', { class: 'amt' + (t.montant < 0 ? ' plus' : '') }, (t.montant < 0 ? '+' : '') + euro.format(Math.abs(t.montant || 0))),
    ANDROID ? h('div', { class: 'chev' }, '›') : h('div', { class: 'chev', html: ICON.chev }));
}
function historySheet(c) {
  const sh = sheet({ title: 'Historique', left: 'Fermer' });
  const titre = h('input', { value: c.histTitre || '', placeholder: 'Dernières transactions',
    oninput: e => { c.histTitre = e.target.value.trim(); save(); buildDetail(); } });
  const draw = () => {
    const list = sortTx(c.tx);
    sh.set(null, h('div', null,
      h('div', { class: 'group' }, field('Titre', titre)),
      h('div', { class: 'group' }, h('button', { class: 'row blue', onclick: () => editTx(c, null, draw) }, '+ Ajouter une transaction'),
        h('button', { class: 'row blue', onclick: () => genererPour(c, draw) }, 'Générer un historique')),
      list.length ? h('div', { class: 'group' }, list.map(t => txRow(t, () => editTx(c, t, draw)))) : h('p', { class: 'note', style: { margin: '0 16px 24px' } }, 'Ton historique est vide.'),
      list.length ? h('div', { class: 'group' }, h('button', { class: 'row red center', onclick: () => actionSheet('Effacer tout l’historique de cette carte ?', [{
        label: 'Effacer l’historique', cls: 'red', run: () => { c.tx = []; save(); buildDetail(); draw(); },
      }]) }, 'Effacer l’historique')) : null));
  };
  draw();
}

/* ---------- Transactions ---------- */
function editTx(card, existing, after) {
  const t = existing ? { ...existing } : { id: uid(), nom: '', montant: null, date: isoDay(0), detail: '' };
  const heure = h('input', { type: 'time', value: t.heure || '' });
  let attente = !!t.attente;
  let sens = (t.montant ?? 0) < 0 ? 'in' : 'out';
  const montant = h('input', { value: t.montant != null ? Math.abs(t.montant).toFixed(2).replace('.', ',') : '', placeholder: '0,00 €', inputMode: 'decimal' });
  const nom = h('input', { value: t.nom, placeholder: 'Commerçant' });
  const detail = h('input', { value: t.detail || '', placeholder: 'Facultatif' });
  const date = h('input', { type: 'date', value: t.date || isoDay(0) });
  const body = h('div', null,
    seg([['out', 'Dépense'], ['in', 'Remboursement']], sens, v => { sens = v; }),
    h('div', { class: 'group' }, field('Nom', nom), field('Montant', montant), field('Description', detail), field('Date', date), field('Heure', heure)),
    h('div', { class: 'group' }, h('div', { class: 'field' }, h('label', null, 'Statut'),
      seg([['0', 'Terminée'], ['1', 'En attente']], attente ? '1' : '0', v => { attente = v === '1'; }))),
    existing ? h('div', { class: 'group' }, h('button', { class: 'row red center', onclick: () => actionSheet('Supprimer cette transaction ?', [{
      label: 'Supprimer', cls: 'red', run: () => { card.tx = card.tx.filter(x => x.id !== t.id); save(); sh.close(); buildDetail(); after?.(); },
    }]) }, 'Supprimer la transaction')) : null);
  const sh = sheet({
    title: existing ? 'Transaction' : 'Nouvelle transaction', right: existing ? 'OK' : 'Ajouter', body,
    onRight: () => {
      const m = parseNum(montant.value);
      if (m == null) { montant.focus(); return; }
      Object.assign(t, { nom: nom.value.trim() || 'Transaction', montant: sens === 'in' ? -Math.abs(m) : Math.abs(m), detail: detail.value.trim(),
        date: date.value || isoDay(0), heure: heure.value, attente });
      delete t.icone; delete t.couleur;
      card.tx ||= [];
      const i = card.tx.findIndex(x => x.id === t.id);
      if (i >= 0) card.tx[i] = t; else card.tx.push(t);
      save(); sh.close(); buildDetail(); after?.();
    },
  });
  if (!existing) setTimeout(() => nom.focus(), 450);
}

/* ---------- Menu « ••• » d'une carte ---------- */
// Bouton « Commandes » (la boîte) de Cartes : la liste des commandes suivies, vide ici
function commandesSheet() {
  const sh = sheet({ title: 'Commandes', left: 'Fermer' });
  sh.set(null, h('div', { class: 'empty' },
    h('div', { class: 'cmd-ic', html: ICON.box }),
    h('h2', null, 'Aucune commande'),
    h('p', null, 'Les commandes que tu suis apparaîtront ici.')));
}
function cardMenu() {
  const c = byId(selId);
  if (!c) return;
  const info = (k, v) => v ? h('div', { class: 'row' }, h('div', { class: 'grow' }, k), h('div', { class: 'val' }, v)) : null;
  const sh = sheet({ title: 'Détails de la carte', left: 'Fermer' });
  sh.set(null, h('div', null,
    h('div', { class: 'preview' }, cardEl(c)),
    h('div', { class: 'group' },
      info('Nom', c.nom), info('Type', c.type === 'bancaire' ? `${TYPES.bancaire} · ${c.sous || ''}` : TYPES[c.type]),
      info('Numéro', c.last4 && '•••• ' + c.last4), info('Code', c.code), info('Lieu', c.lieu), info('Date', c.date && longDate(c.date))),
    h('div', { class: 'group' },
      c.type === 'bancaire' ? h('button', { class: 'row blue', onclick: () => { sh.close(); setTimeout(() => editSolde(c), 300); } }, 'Modifier le solde') : null,
      c.type === 'bancaire' ? h('button', { class: 'row blue', onclick: () => { sh.close(); setTimeout(() => historySheet(c), 300); } }, 'Modifier l’historique') : null,
      h('button', { class: 'row blue', onclick: () => { moveFirst(c.id); sh.close(); } }, 'Placer en premier')),
    h('div', { class: 'group' },
      h('button', { class: 'row red', onclick: () => { sh.close(); deleteCard(c.id); } }, 'Retirer de Wallet'))));
}
function moveFirst(id) {
  const c = byId(id);
  state.cartes = [c, ...state.cartes.filter(x => x.id !== id)];
  save();
  layout();
}
function deleteCard(id) {
  closeCard();
  const s = slots.get(id);
  if (s) { s.style.opacity = 0; s.style.transform += ' scale(.9)'; }
  setTimeout(() => { state.cartes = state.cartes.filter(c => c.id !== id); save(); renderStack(); }, 350);
}

/* ---------- Offre du client (DÉMO, sans paiement) ----------
   complete : toute la collection · cartes : seulement les cartes listées.
   Liens de test : ?offre=complete  ou  ?offre=carte&carte=<id du site>
   Plus tard, l'offre viendra des achats Basecarte (Stripe) au lieu de l'adresse. */
const PRIX = { carte: '4,99 €', photo: '4,99 €', tout: '9,99 €' };
// Sur basecarte.com/wallet (balise <base href="/wallet/"> ajoutée à la mise en ligne) : vrais achats Stripe.
// Ailleurs (GitHub Pages, tests) : démo sans paiement.
const ON_SITE = !!document.querySelector('base[href="/wallet/"]');
const SANS_OFFRE = ON_SITE ? { type: 'cartes', cartes: [] } : { type: 'complete' };
const OFFRE = {
  get() { try { return JSON.parse(localStorage.getItem('offre')) || SANS_OFFRE; } catch { return SANS_OFFRE; } },
  set(o) { localStorage.setItem('offre', JSON.stringify(o)); catRedraw?.(); },
  get complete() { return this.get().type === 'complete'; },
  owns(id) { const o = this.get(); return o.type === 'complete' || (o.cartes || []).includes(id); },
};
function cardFromCatalog(id) {
  const e = catEntry(id);
  return e && personnaliser({ id: uid(), type: 'bancaire', nom: e[1], sous: 'Débit', image: e[3], taille: e[4], catalogue: id, tx: [] });
}
// Prénom gravé et angles choisis sur le site (à l'achat ou dans « Mes cartes »), relus à chaque vérification des achats
const lirePersos = () => { try { return JSON.parse(localStorage.getItem('persos')) || {}; } catch { return {}; } };
function personnaliser(c, persos = lirePersos()) {
  const p = persos[c.catalogue];
  if (p && p.t > (c.persoT || 0)) Object.assign(c, { prenom: p.nom || '', angles: p.angles, encre: p.encre, persoT: p.t });
  return c;
}
// Lien de test : applique l'offre puis nettoie l'adresse
function offreFromUrl() {
  const q = new URLSearchParams(location.search);
  const o = q.get('offre');
  if (!o) return;
  if (o === 'complete') {
    localStorage.setItem('offre', JSON.stringify({ type: 'complete' }));
    state.cartes = seed();
  } else if (o === 'carte') {
    const id = catEntry(q.get('carte')) ? q.get('carte') : 'lvamexnoir';
    localStorage.setItem('offre', JSON.stringify({ type: 'cartes', cartes: [id] }));
    state.cartes = [cardFromCatalog(id)];
  }
  save();
  history.replaceState(null, '', location.pathname);
}
function unlock(id) {
  if (ON_SITE) {
    if (!localStorage.getItem('compte')) return loginSheet();
    location.href = '/compte/upgrade?depuis=wallet&to=' + (id ? 'carte&design=' + encodeURIComponent(id) : 'pack');
    return;
  }
  const o = OFFRE.get();
  if (id) {
    if (!state.cartes.some(c => c.catalogue === id)) { state.cartes.unshift(cardFromCatalog(id)); save(); renderStack(); }
    OFFRE.set({ type: 'cartes', cartes: [...new Set([...(o.cartes || []), id])] });
    toast('Carte débloquée');
  } else {
    OFFRE.set({ type: 'complete' });
    toast('Toute la collection est débloquée');
  }
}
// Photo du client : payée sur Stripe, envoyée sur le site (/compte/photo), puis la carte revient dans le Wallet
const photoAFaire = () => ON_SITE && !!localStorage.getItem('compte') && !!OFFRE.get().photoPrete; // déjà payée, pas encore choisie
const upPhoto = avant => ON_SITE && !photoAFaire() ? upOpt('Photo personnalisée', 'Ta propre photo sur ta carte', PRIX.photo, false, () => {
  avant?.();
  if (!localStorage.getItem('compte')) return loginSheet();
  location.href = '/compte/upgrade?depuis=wallet&to=photo';
}) : null;
const upOpt = (titre, sous, prix, gold, run) => h('button', { class: 'up-opt' + (gold ? ' gold' : ''), onclick: run },
  h('div', { class: 'grow' }, h('div', { class: 'up-t' }, titre), h('div', { class: 'up-s' }, sous)),
  h('div', { class: 'up-p' }, prix));
function upgradeSheet(id) {
  const e = id && catEntry(id);
  const sh = sheet({ title: 'Upgrade', left: 'Fermer' });
  const option = upOpt;
  sh.set(null, h('div', null,
    e ? h('div', { class: 'preview' }, cardEl({ type: 'bancaire', nom: e[1], image: e[3], taille: e[4] })) : h('div', { class: 'up-hero' }, h('div', { class: 'up-star' }, '✦'), h('h2', null, 'Débloque plus de cartes')),
    option('Toute la collection', `Les ${CATALOGUE.length} cartes Basecarte, et toutes les prochaines`, PRIX.tout, true, () => { sh.close(); unlock(); }),
    e ? option('Seulement cette carte', e[1], PRIX.carte, false, () => { sh.close(); unlock(id); })
      : option('Une carte au choix', 'Touche une carte grisée dans le catalogue', PRIX.carte, false, () => { sh.close(); setTimeout(catalogSheet, 320); }),
    upPhoto(() => sh.close()),
    h('p', { class: 'note', style: { textAlign: 'center', marginTop: '18px' } }, ON_SITE
      ? 'Paiement sécurisé par Stripe. Tes cartes se débloquent dès le paiement validé.'
      : 'Démo : aucun paiement n’est demandé.')));
}

/* ---------- Recherche (loupe) ---------- */
/* Recherche plein écran d'iOS 26 : « Suggestions » en haut, champ et rond ✕ en bas (au-dessus du clavier). */
function searchSheet() {
  if (ANDROID) return voirPlus();
  const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const input = h('input', { type: 'search', placeholder: 'Rechercher dans Wallet', autocomplete: 'off', enterKeyHint: 'search', 'aria-label': 'Rechercher' });
  const res = h('div', { class: 'srch-res' });
  const layer = h('div', { class: 'srch' }, res,
    h('div', { class: 'srch-bar' },
      h('div', { class: 'srch-field' }, h('span', { class: 'ic', html: ICON.mSearch }), input),
      h('button', { class: 'circle', 'aria-label': 'Fermer la recherche', html: ICON.close, onclick: () => close() })));
  const vv = window.visualViewport;
  const kb = () => { const bas = vv ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0; layer.style.setProperty('--kb', (bas > 60 ? bas + 10 : 28) + 'px'); };
  vv?.addEventListener('resize', kb); vv?.addEventListener('scroll', kb);
  function close(then) {
    vv?.removeEventListener('resize', kb); vv?.removeEventListener('scroll', kb);
    input.blur();
    layer.classList.remove('open');
    setTimeout(() => { layer.remove(); then?.(); }, 260);
  }
  const open = c => close(() => tapCard(c.id));
  const draw = () => {
    const q = norm(input.value.trim());
    res.innerHTML = '';
    const cartes = state.cartes.filter(c => !q || norm(c.nom).includes(q));
    const tx = !q ? [] : state.cartes.flatMap(c => (c.tx || []).filter(t => norm(t.nom).includes(q) || norm(t.detail).includes(q)).map(t => [c, t]));
    if (!q) {
      res.append(h('h2', null, 'Suggestions'));
      cartes.forEach(c => res.append(h('button', { class: 'srch-row', onclick: () => open(c) }, h('span', { class: 'ic', html: ICON.mSearch }), h('span', { class: 't' }, c.nom))));
      return;
    }
    if (cartes.length) {
      res.append(h('h2', null, 'Cartes'));
      cartes.forEach(c => res.append(h('button', { class: 'srch-row', onclick: () => open(c) }, h('div', { class: 'pick-card' }, face(c)), h('span', { class: 't' }, c.nom))));
    }
    if (tx.length) {
      res.append(h('h2', { style: { marginTop: cartes.length ? '22px' : '0' } }, 'Transactions'));
      tx.slice(0, 40).forEach(([c, t]) => res.append(h('button', { class: 'srch-row', onclick: () => open(c) },
        h('span', { class: 't' }, t.nom, h('div', { class: 's' }, c.nom)),
        h('span', { class: 's' }, (t.montant < 0 ? '+' : '') + euro.format(Math.abs(t.montant || 0))))));
    }
    if (!cartes.length && !tx.length) res.append(h('p', { class: 'srch-none' }, 'Aucun résultat'));
  };
  input.addEventListener('input', draw);
  draw(); kb();
  document.body.append(layer);
  requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('open')));
  setTimeout(() => input.focus(), 60);
}

/* ---------- Site Basecarte : compte et achats (Stripe) ---------- */
// Cartes retirées (achat remboursé ou contesté, session perdue) : mises de côté avec leur solde et
// leur historique, et rendues telles quelles si l'accès revient. Jamais affichées entre-temps.
const MISE_DE_COTE = 'cartes-retirees';
const lireCote = () => { try { return JSON.parse(localStorage.getItem(MISE_DE_COTE)) || {}; } catch { return {}; } };
const ecrireCote = mc => { try { localStorage.setItem(MISE_DE_COTE, JSON.stringify(mc)); } catch {} };
function retirerNonPayees(email) {
  const garder = [], retirees = [];
  for (const c of state.cartes) (c.catalogue && !OFFRE.owns(c.catalogue) ? retirees : garder).push(c);
  if (!retirees.length) return 0;
  let mc = lireCote();
  if (mc.email !== email) mc = { email, cartes: [] };
  mc.cartes = [...retirees, ...(mc.cartes || []).filter(x => !retirees.some(r => r.catalogue === x.catalogue))].slice(0, 60);
  ecrireCote(mc);
  state.cartes = garder; save(); renderStack();
  return retirees.length;
}
function carteRendue(id, email) {
  const mc = lireCote();
  const c = mc.email === email && (mc.cartes || []).find(x => x.catalogue === id);
  if (!c) return cardFromCatalog(id);
  mc.cartes = mc.cartes.filter(x => x !== c); ecrireCote(mc);
  return c;
}
// Même identifiant d'appareil que le site (bc_device) : un téléphone = une seule place, où qu'on se connecte
const deviceId = () => {
  const d = localStorage.getItem('bc_device') || localStorage.getItem('appareil') || document.cookie.match(/(?:^|; )bc_device=([\w-]+)/)?.[1] || uid() + uid();
  localStorage.setItem('bc_device', d);
  if (ON_SITE) document.cookie = `bc_device=${d}; Path=/; Max-Age=31536000; Secure; SameSite=Lax`; // lu par /compte/manifest
  return d;
};
let lastSync = 0;
async function syncDroits({ apresPaiement = false, essai = 0 } = {}) {
  if (!ON_SITE) return;
  lastSync = Date.now();
  let d;
  try {
    const r = await fetch('/compte/droits', { cache: 'no-store', credentials: 'same-origin' });
    if (!r.ok || !(r.headers.get('content-type') || '').includes('application/json')) return; // réseau bizarre (Wi-Fi d'hôtel…) : on ne touche à rien
    d = await r.json();
  } catch { return; } // hors ligne : on garde le dernier état
  // Seule une vraie réponse du site compte : sinon, rien n'est retiré ni déconnecté
  if (!d || typeof d !== 'object' || d.erreur || typeof d.connecte !== 'boolean') return;
  if (d.connecte === true && (typeof d.email !== 'string' || !Array.isArray(d.cartes))) return;
  if (!d.connecte) {
    const ancien = localStorage.getItem('compte');
    if (ancien) { localStorage.removeItem('compte'); OFFRE.set(SANS_OFFRE); retirerNonPayees(ancien); }
    drawEmpty();
    return;
  }
  const avant = OFFRE.get();
  const photos = (Array.isArray(d.photos) ? d.photos : []).map(p => 'photo:' + p);
  const offre = { type: d.toutes ? 'complete' : 'cartes', cartes: [...d.cartes, ...photos], photoPrete: d.photoPrete === true };
  const persos = d.persos && typeof d.persos === 'object' ? d.persos : {};
  const premier = localStorage.getItem('compte') !== d.email;
  localStorage.setItem('compte', d.email);
  OFFRE.set(offre);
  localStorage.setItem('persos', JSON.stringify(persos));
  localStorage.setItem('anciennes', JSON.stringify(Array.isArray(d.anciennes) ? d.anciennes : []));
  // Cartes ajoutées depuis « Mes cartes » : l'app installée sur iPhone n'a pas le même stockage que Safari, elle les reçoit ici
  const vus = premier ? 0 : +localStorage.getItem('ajouts-vus') || 0;
  const ajouts = (Array.isArray(d.ajouts) ? d.ajouts : []).filter(id => persos[id]?.t > vus && OFFRE.owns(id) && catEntry(id));
  localStorage.setItem('ajouts-vus', Math.max(vus, ...ajouts.map(id => persos[id].t)));
  if (premier) {
    // Première ouverture pour ce client : son Wallet contient la carte qu'il a achetée (et personnalisée)
    // (Pack complet : la carte choisie à l'achat, ses photos, et celles déjà ajoutées depuis le site)
    let ids = d.toutes ? [d.derniere || (photos.length ? '' : d.cartes[0]), ...photos] : offre.cartes;
    ids = [...new Set([...ids, ...ajouts])].filter(id => id && catEntry(id));
    if (d.toutes && !ids.length) ids = [CATALOGUE[0][0]];
    state.cartes = ids.map(id => personnaliser(carteRendue(id, d.email), persos));
    save(); renderStack(); drawEmpty();
    return;
  }
  // Vérification à chaque ouverture : une carte qui n'est plus payée (remboursement, litige) disparaît
  const retirees = retirerNonPayees(d.email);
  if (retirees) toast(retirees > 1 ? 'Des cartes ne font plus partie de tes achats' : 'Une carte ne fait plus partie de tes achats');
  // Après un paiement : les cartes débloquées s'ajoutent au Wallet
  const nouvelles = offre.type === 'cartes' ? offre.cartes.filter(id => !(avant.cartes || []).includes(id)) : [];
  let change = false;
  for (const id of new Set([...nouvelles, ...ajouts])) {
    if (catEntry(id) && !state.cartes.some(c => c.catalogue === id)) { state.cartes.unshift(carteRendue(id, d.email)); change = true; }
  }
  for (const c of state.cartes) { const t = c.persoT; if (personnaliser(c, persos).persoT !== t) change = true; }
  if (change) { save(); renderStack(); }
  drawEmpty();
  if (!apresPaiement) return;
  if (offre.type === 'complete' && avant.type !== 'complete') toast('Toute la collection est débloquée');
  else if (nouvelles.length) toast(nouvelles.length > 1 ? 'Cartes débloquées' : 'Carte débloquée');
  else if (essai < 3) setTimeout(() => syncDroits({ apresPaiement, essai: essai + 1 }), 2500); // Stripe peut mettre quelques secondes
}
// Paramètres de retour : ?achat=1 (juste après le paiement), ?maj=1 (après un upgrade), ?carte=<id>, ?connexion=1
async function siteParams() {
  const q = new URLSearchParams(location.search);
  const cle = location.hash.match(/^#cle=(.+)/)?.[1];
  if (cle || [...q.keys()].length) history.replaceState(null, '', location.pathname);
  const achat = q.has('achat'), id = q.get('carte');
  // Icône de l'écran d'accueil (iPhone) : elle porte la clé du client, l'app se connecte seule à la première ouverture.
  // Une seule fois : après une déconnexion voulue, l'icône ne reconnecte pas.
  if (cle && STANDALONE && !localStorage.getItem('compte') && localStorage.getItem('cle-vue') !== cle.slice(-20)) {
    // La clé ne sert qu'une fois : « essai » permet à cette app (et à elle seule) de réessayer si le réseau coupe
    const essai = localStorage.getItem('cle-essai') || uid() + uid();
    localStorage.setItem('cle-essai', essai);
    const r = await fetch('/compte/cle', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cle, essai }), credentials: 'same-origin' })
      .then(x => x.json()).catch(() => null);
    if (r?.ok) { localStorage.setItem('bc_device', r.device); localStorage.setItem('cle-vue', cle.slice(-20)); } // même téléphone que Safari : une seule place
  }
  const placer = () => {
    if (!id || !catEntry(id) || !OFFRE.owns(id)) return false;
    const i = state.cartes.findIndex(c => c.catalogue === id);
    if (i < 0) state.cartes.unshift(cardFromCatalog(id));
    else if (achat && i > 0) state.cartes.unshift(...state.cartes.splice(i, 1)); // la carte qu'il vient d'acheter, en premier
    else return true;
    save(); renderStack();
    return true;
  };
  deviceId();
  await syncDroits({ apresPaiement: q.has('maj') });
  let ok = placer();
  if ((achat || q.has('connexion')) && !localStorage.getItem('compte')) return loginSheet();
  if (q.has('installer') && !STANDALONE) return installSheet();
  if (!achat) return;
  if (STANDALONE) toast('Paiement validé');
  else installSheet({ achat: true, carte: id });
  // Stripe peut mettre quelques secondes à lister un paiement tout neuf
  for (let n = 0; n < 4 && !ok && catEntry(id); n++) {
    await new Promise(r => setTimeout(r, 2000));
    await syncDroits();
    ok = placer();
  }
}
function drawEmpty() {
  const out = ON_SITE && !localStorage.getItem('compte');
  $('#empty h2').textContent = out ? 'Bienvenue' : 'Aucune carte';
  $('#empty p').textContent = out ? 'Ton Wallet s’ouvre avec le QR code affiché après ton paiement sur basecarte.com.' : 'Ajoute ta première carte avec le bouton +.';
  $('#btnAddEmpty').textContent = out ? 'Se connecter' : 'Ajouter une carte';
}
/* Anciens clients : connexion par le mot de passe donné avec les achats d'avant le lien unique */
function loginMdpSheet() {
  const sh = sheet({ title: 'Mot de passe', left: 'Annuler' });
  const ERR = {
    'mdp-invalide': 'Mot de passe incorrect.',
    'achat-annule': 'L’achat lié à ce mot de passe a été remboursé ou annulé.',
    'trop-essais': 'Trop d’essais. Réessaie dans 15 minutes.',
    'trop-appareils': 'Ce compte est déjà connecté sur 2 appareils, le maximum. Écris-nous à contact@basecarte.com si tu as changé de téléphone.',
    reseau: 'Pas de connexion internet.',
    technique: 'Petit souci technique, réessaie dans un instant.',
  };
  const mdp = h('input', { placeholder: 'XXXX-XXXX-XXXX', autocomplete: 'off', autocapitalize: 'characters', autocorrect: 'off', spellcheck: false, enterKeyHint: 'go',
    style: { fontFamily: 'ui-monospace, Menlo, monospace', letterSpacing: '.04em' },
    oninput: e => { e.target.value = e.target.value.toUpperCase(); } });
  const msg = h('p', { class: 'note' }, 'Le mot de passe de 12 caractères donné avec les premiers achats sur basecarte.com.');
  const btn = h('button', { class: 'row blue center' }, 'Se connecter');
  const envoyer = async () => {
    if (btn.disabled) return;
    const v = mdp.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (v.length !== 12) { msg.textContent = 'Le mot de passe fait 12 caractères, comme ABCD-EFGH-JKLM.'; return; }
    btn.disabled = true;
    const r = await fetch('/compte/mdp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mdp: v, device: deviceId() }), credentials: 'same-origin' })
      .then(x => x.json()).catch(() => ({ ok: false, error: 'reseau' }));
    if (r.ok) { sh.close(); await syncDroits(); toast('Connecté'); proposerInstall(); return; }
    msg.textContent = ERR[r.error] || ERR.technique;
    btn.disabled = false;
  };
  btn.addEventListener('click', envoyer);
  mdp.addEventListener('keydown', e => { if (e.key === 'Enter') envoyer(); });
  // « Coller » : iOS affiche sa petite bulle « Coller », puis on se connecte tout seul
  const coller = navigator.clipboard?.readText ? h('button', { class: 'row center', onclick: async () => {
    try { const t = await navigator.clipboard.readText(); if (t) { mdp.value = t.trim().toUpperCase(); envoyer(); } } catch {}
  } }, 'Coller mon mot de passe') : null;
  sh.set(null, h('div', null,
    h('div', { class: 'group' }, field('Mot de passe', mdp)), msg,
    h('div', { class: 'group', style: { marginTop: '14px' } }, btn, coller)));
  setTimeout(() => mdp.focus(), 350);
}
/* Connexion de secours par e-mail + code : nouveau téléphone, compte administrateur */
function loginSheet() {
  const sh = sheet({ title: 'Connexion', left: 'Annuler' });
  const ERR = {
    'email-invalide': 'Cette adresse e-mail ne semble pas valide.',
    'email-off': 'La connexion par code arrive bientôt. En attendant : ouvre basecarte.com/wallet dans Safari, sur le téléphone de ton achat, puis ajoute-la à l’écran d’accueil.',
    'code-invalide': 'Code incorrect. Vérifie l’e-mail reçu.',
    'trop-essais': 'Trop d’essais. Réessaie dans 15 minutes.',
    'aucun-achat': 'Aucun achat n’est lié à cette adresse. Choisis ta carte sur basecarte.com.',
    'trop-appareils': 'Ce compte est déjà connecté sur trop d’appareils.',
    reseau: 'Pas de connexion internet.',
    technique: 'Petit souci technique, réessaie dans un instant.',
  };
  const post = (url, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' })
    .then(r => r.json()).catch(() => ({ ok: false, error: 'reseau' }));
  const email = h('input', { type: 'email', placeholder: 'adresse@email.com', autocomplete: 'email', inputMode: 'email', autocapitalize: 'off', spellcheck: false });
  const code = h('input', { placeholder: '6 chiffres', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 6 });
  const codeBox = h('div', { class: 'group', hidden: true }, field('Code', code));
  const msg = h('p', { class: 'note' }, 'L’adresse e-mail utilisée pour ton achat sur basecarte.com. Tu reçois un code à 6 chiffres.');
  const btn = h('button', { class: 'row blue center' }, 'Recevoir le code');
  let etape = 'email';
  const fini = async () => { sh.close(); await syncDroits(); toast('Connecté'); proposerInstall(); };
  btn.addEventListener('click', async () => {
    if (btn.disabled) return;
    btn.disabled = true;
    if (etape === 'email') {
      const r = await post('/compte/code', { email: email.value.trim() });
      if (r.ok && r.admin) return fini();
      if (r.error === 'aucun-achat') { pasClient(); return; }
      if (!r.ok) { msg.textContent = ERR[r.error] || ERR.technique; btn.disabled = false; return; }
      etape = 'code';
      codeBox.hidden = false; email.disabled = true;
      btn.textContent = 'Se connecter';
      msg.textContent = 'Un code à 6 chiffres vient de t’être envoyé par e-mail.';
      setTimeout(() => code.focus(), 50);
    } else {
      const r = await post('/compte/verifier', { email: email.value.trim(), code: code.value.replace(/\D/g, ''), device: deviceId() });
      if (r.ok) return fini();
      msg.textContent = ERR[r.error] || ERR.technique;
    }
    btn.disabled = false;
  });
  // Adresse sans achat : pas de code, on propose d'acheter sur le site officiel
  const pasClient = () => {
    const autre = h('button', { class: 'row center' }, 'Essayer une autre adresse');
    autre.addEventListener('click', () => { sh.close(); setTimeout(loginSheet, 380); });
    sh.set(null, h('div', { class: 'no-buy' },
      h('h3', null, 'Aucun achat trouvé'),
      h('p', { class: 'note' }, 'L’adresse ', h('b', null, email.value.trim()), ' n’est liée à aucun achat Basecarte. Choisis ta carte sur basecarte.com pour la retrouver ici.'),
      h('div', { class: 'group' }, h('a', { class: 'row blue center', href: '/creer' }, 'Choisir ma carte sur basecarte.com')),
      h('div', { class: 'group' }, autre)));
  };
  sh.set(null, h('div', null, h('div', { class: 'group' }, field('E-mail', email)), codeBox, msg, h('div', { class: 'group', style: { marginTop: '14px' } }, btn),
    h('div', { class: 'group' }, h('button', { class: 'row center', onclick: () => { sh.close(); setTimeout(loginMdpSheet, 380); } }, 'J’ai un ancien mot de passe'))));
  setTimeout(() => email.focus(), 350);
}
async function logout() {
  try { await fetch('/compte/deconnexion', { redirect: 'manual', credentials: 'same-origin', cache: 'no-store' }); } catch {}
  localStorage.removeItem('compte');
  localStorage.removeItem(MISE_DE_COTE);
  OFFRE.set(SANS_OFFRE);
  state.cartes = []; save(); renderStack(); drawEmpty();
  toast('Déconnecté');
}

/* ---------- Mise à jour automatique ----------
   À chaque ouverture et à chaque retour au premier plan, l'app regarde si une nouvelle
   version est en ligne. Si oui, elle se recharge toute seule (après la fermeture d'une
   feuille en cours d'édition, pour ne rien perdre). */
function autoUpdate() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const hadController = !!navigator.serviceWorker.controller;
  let pending = false;
  const busy = () => document.querySelector('.sheet, .aslayer, .gmlayer, .srch, .gpage, .gm3layer, .gdlg') || locked;
  const reloadWhenFree = () => {
    if (!busy()) return location.reload();
    pending = true;
  };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) reloadWhenFree(); });
  // une feuille vient de se fermer : on applique la mise à jour en attente
  new MutationObserver(() => { if (pending && !busy()) location.reload(); }).observe(document.body, { childList: true });
  const [swUrl, swOpts] = ON_SITE ? ['/wallet-sw.js', { scope: '/wallet', updateViaCache: 'none' }] : ['sw.js', { updateViaCache: 'none' }];
  navigator.serviceWorker.register(swUrl, swOpts).then(reg => {
    const check = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
    window.addEventListener('focus', check);
    setInterval(check, 5 * 60 * 1000);
  }).catch(() => {});
}

/* ---------- Menu « ••• » de l'accueil ---------- */
function homeMenu() {
  const compte = localStorage.getItem('compte');
  glassMenu(ANDROID ? $('#btnAv') : $('.capsule'), null, [
    ON_SITE && !compte ? { label: 'Se connecter', icon: ICON.mPerson, run: loginSheet } : null,
    { label: 'Personnaliser le solde', icon: ICON.mEuro, run: () => pickCard('Solde', editSolde) },
    { label: 'Personnaliser l’historique', icon: ICON.mList, run: () => pickCard('Historique', historySheet) },
    { label: 'Générer un historique', icon: ICON.mRedo, run: () => pickCard('Générer un historique', c => genererPour(c)) },
    !STANDALONE && NAV.tel ? { label: 'Écran d’accueil', icon: ICON.mPlus, run: () => installSheet() } : null,
    ANDROID ? null : FACE.off
      ? { label: 'Activer Face ID', icon: ICON.mFace, now: true, run: () => reglerFace(true) }
      : { label: 'Désactiver Face ID', icon: ICON.mFace, red: true, now: true, run: () => reglerFace(false) },
    ON_SITE && compte ? { label: 'Se déconnecter', icon: ICON.mOut, red: true, run: logout } : null,
  ].filter(Boolean));
}

// Choisir une carte (depuis l'accueil) avant de modifier son solde ou son historique
function pickCard(titre, cb, toutes = false) {
  const cards = state.cartes.filter(c => toutes || c.type === 'bancaire');
  if (!cards.length) return toast('Ajoute d’abord une carte avec le bouton +');
  if (cards.length === 1) return cb(cards[0]);
  const sh = sheet({ title: titre.length > 14 ? 'Historique' : titre, left: 'Annuler' }); // titre court : ne touche pas « Annuler »
  sh.set(null, h('div', null,
    h('h4', null, 'Choisis la carte'),
    h('div', { class: 'group' }, cards.map(c => {
      const solde = parseNum(c.solde);
      return h('button', { class: 'row tap', onclick: () => { sh.close(); setTimeout(() => cb(c), 320); } },
        h('div', { class: 'pick-card' }, face(c)),
        h('div', { class: 'grow' }, h('div', { class: 't1' }, c.nom),
          h('div', { class: 't2' }, titre === 'Solde' ? (solde != null ? euro.format(solde) : 'Pas encore de solde') : `${(c.tx || []).length} transaction(s)`)),
        h('div', { class: 'chev' }, '›'));
    }))));
}

/* ---------- Ajouter l'app à l'écran d'accueil ---------- */
// Le geste dépend du navigateur : on montre exactement celui du client
const NAV = (() => {
  const ua = navigator.userAgent;
  const android = /Android/.test(ua);
  const ios = !android && (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  // Navigateur intégré à une autre app (Instagram, TikTok, Snapchat…) : l'écran d'accueil y est impossible
  const integre = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Bytedance|Snapchat|Twitter|Pinterest|LinkedInApp/i.test(ua)
    || (android && /; wv\)/.test(ua)) || (ios && !/Safari\//.test(ua));
  const autre = /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|DuckDuckGo/.test(ua); // sur iPhone, mais pas Safari
  return { tel: ios || android, ios, android, integre, autre, version: +(ua.match(/Version\/(\d+)/) || [])[1] || 0,
    chrome: android && /Chrome\//.test(ua) && !/SamsungBrowser|OPR\/|EdgA|Firefox/.test(ua) };
})();
let invite = null; // Android : Chrome propose l'installation en un tap
let majInstall = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; majInstall?.(); });
addEventListener('appinstalled', () => { invite = null; $('#hint').hidden = true; majInstall?.(true); });

const ic = svg => `<span class="in-ic">${svg}</span>`;
// Instagram, TikTok, Chrome sur iPhone… : le Wallet s'installe depuis Safari (Chrome sur Android), avec le lien unique de l'achat
const AILLEURS = NAV.integre || (NAV.ios && NAV.autre);
function etapesInstall() {
  const accueil = '<b>Sur l’écran d’accueil</b>';
  if (AILLEURS) return NAV.ios
    ? ['Touche <b>Copier mon lien</b>, juste en dessous.', 'Ouvre <b>Safari</b>, colle le lien dans la barre d’adresse et valide.', 'Ton Wallet s’ouvre avec ta carte : on te guide pour la suite.']
    : ['Touche <b>Ouvrir dans Chrome</b>, juste en dessous.', 'Ton Wallet s’ouvre avec ta carte : on te guide pour la suite.'];
  if (NAV.ios && NAV.version >= 26) return [`Touche ${ic(ICON.dots)} en bas à droite, puis <b>Partager</b> ${ic(ICON.share)}.`, `Touche <b>En voir plus</b>, puis ${accueil}.`, 'Touche <b>Ajouter</b>.'];
  if (NAV.ios) return [`Touche <b>Partager</b> ${ic(ICON.share)} dans la barre de Safari.`, `Fais défiler et choisis ${accueil}.`, 'Touche <b>Ajouter</b>.'];
  return [`Touche le menu ${NAV.chrome ? '<b>⋮</b> de Chrome, en haut à droite' : 'de ton navigateur'}.`, 'Choisis <b>Ajouter à l’écran d’accueil</b>.', 'Touche <b>Installer</b>.'];
}
function installSheet({ achat = false, carte = '' } = {}) {
  const sh = sheet({ title: achat ? 'Paiement validé' : 'Écran d’accueil', left: 'Fermer' });
  const vue = carte && catEntry(carte) ? cardFromCatalog(carte) : state.cartes[0];
  const toutes = ON_SITE && OFFRE.complete;
  const lienBox = h('div');
  const zone = h('div');
  const dessiner = installe => {
    zone.innerHTML = '';
    if (installe) {
      zone.append(h('div', { class: 'in-tx' }, h('h2', null, 'C’est installé'), h('p', null, 'Ouvre Wallet depuis ton écran d’accueil.')));
      return;
    }
    if (invite) { // un seul tap
      zone.append(h('button', { class: 'in-btn', onclick: async () => { const e = invite; invite = null; await e.prompt(); await e.userChoice; dessiner(); } }, 'Installer mon Wallet'));
      return;
    }
    zone.append(h('div', { class: 'group' }, etapesInstall().map((t, i) => h('div', { class: 'row in-step' }, h('span', { class: 'in-n' }, String(i + 1)), h('div', { class: 'grow', html: t })))));
  };
  majInstall = dessiner;
  dessiner();
  sh.set(null, h('div', { class: 'in' },
    vue && !ANDROID ? h('div', { class: 'preview' }, cardEl(vue)) : null, // Android : la carte reste visible au-dessus de la feuille
    h('div', { class: 'in-tx' },
      h('h2', null, achat ? (toutes ? 'Ta collection est débloquée' : 'Ta carte est dans ton Wallet') : 'Garde ton Wallet sous la main'),
      h('p', null, AILLEURS ? `Ouvre-le dans ${NAV.ios ? 'Safari' : 'Chrome'} pour le mettre sur ton écran d’accueil.` : achat && toutes ? `Tes ${CATALOGUE.length} cartes sont dans le bouton + de ton Wallet. Ajoute-le à ton écran d’accueil : il s’ouvre comme une app.` : 'Ajoute-le à ton écran d’accueil : il s’ouvre comme une app.')),
    achat && photoAFaire() ? h('a', { class: 'in-btn', href: '/compte/photo' }, 'Personnaliser ma photo') : null,
    zone, lienBox));
  if (AILLEURS && ON_SITE && localStorage.getItem('compte')) montrerLien(lienBox);
}
// Lien unique de l'achat : il ouvre le Wallet déjà connecté dans Safari ou Chrome, une seule fois
async function montrerLien(box) {
  const d = await fetch('/compte/passage', { method: 'POST', cache: 'no-store', credentials: 'same-origin' }).then(r => r.json()).catch(() => null);
  if (!d?.lien) {
    box.append(h('p', { class: 'note' }, d?.utilise ? 'Ton lien a déjà servi : ton Wallet est dans l’autre navigateur.' : 'Le lien n’a pas pu être créé. Ferme cette fenêtre et réessaie.'));
    return;
  }
  if (NAV.android) {
    box.append(h('a', { class: 'in-btn', href: `intent://${d.lien.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end` }, 'Ouvrir dans Chrome'));
  } else {
    const btn = h('button', { class: 'in-btn', onclick: async () => {
      try { await navigator.clipboard.writeText(d.lien); } catch {
        const z = h('textarea', { style: { position: 'fixed', opacity: 0 } }); z.value = d.lien; document.body.append(z); z.select(); document.execCommand('copy'); z.remove();
      }
      btn.textContent = 'Copié'; setTimeout(() => { btn.textContent = 'Copier mon lien'; }, 2500);
    } }, 'Copier mon lien');
    box.append(btn);
  }
  box.append(h('p', { class: 'note' }, 'Ce lien marche une seule fois, pendant 30 minutes. Garde-le pour toi.'));
}
// Après une connexion dans le navigateur : l'étape suivante est l'écran d'accueil (une seule fois)
function proposerInstall() {
  if (STANDALONE || !NAV.tel || localStorage.getItem('hint-vu')) return;
  if (NAV.ios && ON_SITE) return location.replace('/wallet?installer=1'); // recharge : le manifeste doit être à son nom (voir index.html)
  setTimeout(() => installSheet(), 500);
}
function installHint() {
  if (STANDALONE || !NAV.tel || localStorage.getItem('hint-vu')) return;
  $('.hint-txt').innerHTML = '<b>Ajoute Wallet à ton écran d’accueil</b><br>Touche ici, on te montre comment.';
  $('.hint-txt').onclick = () => installSheet();
  $('#hint').hidden = false;
  $('#hintX').onclick = () => { $('#hint').hidden = true; localStorage.setItem('hint-vu', '1'); };
}

/* =========================================================
   Android : copie de Google Wallet (refonte de 2026, déployée à tous en mai 2026)
   Relevé sur des captures d'un Pixel et sur les images de Google : logo en haut à gauche, avatar à droite,
   carte de paiement au centre avec ses voisines qui dépassent derrière, « Approcher du lecteur » dessous,
   bouton double « Voir plus | + » en bas, page « Voir plus » avec recherche, transactions et cartes.
   ========================================================= */

/* Le bouton (ou geste) Retour d'Android ferme ce qui est ouvert au lieu de quitter l'app */
const RETOUR = { pile: [], ignorer: 0 };
function retourOuvrir(fermer) {
  if (!ANDROID) return null;
  const e = { fermer };
  RETOUR.pile.push(e);
  history.pushState({ wallet: RETOUR.pile.length }, '');
  return e;
}
function retourFermer(e) { // fermé depuis l'app : on retire son étape de l'historique
  const i = RETOUR.pile.indexOf(e);
  if (i < 0) return;
  RETOUR.pile.splice(i, 1);
  RETOUR.ignorer++;
  history.back();
}
function retourPop() {
  if (RETOUR.ignorer) { RETOUR.ignorer--; return; }
  RETOUR.pile.pop()?.fermer();
}

/* Carrousel : la carte suit le doigt, sort de l'écran puis revient se ranger derrière ; la suivante grandit à sa place */
let gPos = 0, gAnim = 0, GSX = 48, GOFF = 400;
const gSansTransition = () => slots.forEach(s => { s.style.transition = 'none'; });
const gAvecTransition = () => slots.forEach(s => { s.style.transition = ''; });
function gPlace(pos, dir = 0) {
  state.cartes.forEach((c, i) => {
    const s = slots.get(c.id);
    if (!s) return;
    const k = i - pos, a = Math.abs(k), sg = k < 0 ? -1 : 1;
    let x, sc = 1 - .15 * Math.min(a, 1);
    if (a <= 1 && dir && sg === -dir) x = sg * (a <= .5 ? a * 2 * GOFF : GOFF - (a - .5) * 2 * (GOFF - GSX)); // celle qui s'en va
    else if (a <= 1) x = k * GSX;
    else { x = sg * GSX; sc = .85 - .1 * Math.min(a - 1, 1); } // les autres, cachées derrière les voisines
    s.style.transform = `translate3d(${x.toFixed(1)}px,0,0) scale(${sc.toFixed(4)})`;
    s.style.zIndex = 100 - Math.round(a * 10);
    s.style.opacity = a >= 2 ? 0 : 1;
    s.classList.remove('sel');
  });
}
function gAller(i, g0 = Math.round(gPos)) {
  cancelAnimationFrame(gAnim);
  const de = gPos, d = Math.abs(i - de);
  const dir = Math.abs(i - g0) > 1 ? 0 : Math.sign(i - g0) || Math.sign(de - g0);
  const dur = d < .005 ? 0 : 330 + 170 * Math.min(d, 1), t0 = performance.now();
  gSansTransition();
  const pas = now => {
    const t = dur ? Math.min(1, (now - t0) / dur) : 1;
    gPos = de + (i - de) * (1 - Math.pow(1 - t, 3));
    gPlace(gPos, dir);
    if (t < 1) gAnim = requestAnimationFrame(pas);
    else { gPos = i; gPlace(i, 0); requestAnimationFrame(gAvecTransition); }
  };
  gAnim = requestAnimationFrame(pas);
}
function gLayout() {
  const n = state.cartes.length;
  stackEl.style.height = n ? (CH + 4) + 'px' : '0';
  gPos = clamp(Math.round(gPos), 0, Math.max(0, n - 1));
  if (mode === 'stack') return gPlace(gPos, 0);
  // Carte ouverte : en haut, un peu plus grande (16 dp de marge), sous la barre retour / ⋮ ; les autres s'effacent
  insets();
  const base = stackEl.getBoundingClientRect().top;
  const haut = ST + 72;
  const k = Math.min(innerWidth - 32, 520) / CW;
  state.cartes.forEach(c => {
    const s = slots.get(c.id);
    if (!s) return;
    if (c.id !== selId) { s.style.opacity = 0; s.classList.remove('sel'); return; }
    s.style.transform = `translate3d(0,${(haut - base - CH * (1 - k) / 2).toFixed(1)}px,0) scale(${k.toFixed(4)})`;
    s.style.zIndex = 100;
    s.style.opacity = 1;
    s.classList.add('sel');
  });
  const d = $('#detail');
  d.style.top = Math.round(haut + CH * k + 24) + 'px';
  d.style.bottom = '0px';
}
let gG = null;
stackEl.addEventListener('pointerdown', e => {
  if (!ANDROID || mode !== 'stack' || gG) return;
  const slot = e.target.closest('.slot');
  if (!slot) return;
  cancelAnimationFrame(gAnim);
  const now = performance.now();
  gG = { pid: e.pointerId, x0: e.clientX, y0: e.clientY, p0: gPos, g0: Math.round(gPos), id: slot.dataset.id, axis: null, moved: false, vx: 0, lx: e.clientX, lt: now };
});
addEventListener('pointermove', e => {
  const G = gG;
  if (!G || e.pointerId !== G.pid) return;
  const dx = e.clientX - G.x0, dy = e.clientY - G.y0;
  if (!G.axis && Math.hypot(dx, dy) > 8) { G.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; G.moved = true; }
  if (G.axis !== 'x') return;
  const now = performance.now();
  G.vx = G.vx * .6 + (e.clientX - G.lx) / Math.max(1, now - G.lt) * .4;
  G.lx = e.clientX; G.lt = now;
  const n = state.cartes.length;
  let p = G.p0 - dx / (2 * GOFF);
  if (p < 0) p *= .3; else if (p > n - 1) p = n - 1 + (p - n + 1) * .3; // résistance aux deux bouts
  gPos = p;
  gSansTransition();
  gPlace(gPos, Math.sign(gPos - G.g0));
});
function gFin(e) {
  const G = gG;
  if (!G || e.pointerId !== G.pid) return;
  gG = null;
  if (!G.moved) {
    if (e.type !== 'pointerup') return gAller(G.g0);
    const i = state.cartes.findIndex(c => c.id === G.id);
    if (i === Math.round(gPos)) { gPos = i; tapCard(G.id); } else gAller(i);
    return;
  }
  if (G.axis !== 'x') return;
  const d = gPos - G.g0;
  let cible = G.g0;
  if (d > .1 || G.vx < -.3) cible = G.g0 + 1;
  else if (d < -.1 || G.vx > .3) cible = G.g0 - 1;
  gAller(clamp(cible, 0, state.cartes.length - 1), G.g0);
}
addEventListener('pointerup', gFin);
addEventListener('pointercancel', gFin);

/* Ligne de transaction (carte ouverte et page « Voir plus ») */
function gTxRow(t, onclick, carte) {
  const quand = relDate(t.date) + (t.heure ? ', ' + t.heure : '');
  return h('button', { class: 'g-row', onclick },
    h('div', { class: 'grow' }, h('div', { class: 'g-t1' }, t.nom || 'Transaction'),
      h('div', { class: 'g-t2' }, t.attente ? 'En attente · ' + quand : quand),
      carte ? h('div', { class: 'g-t2' }, (carte.last4 ? '••' + carte.last4 + ' · ' : '') + (carte.nom || 'Carte'))
        : t.detail ? h('div', { class: 'g-t2' }, t.detail) : null),
    h('div', { class: 'g-amt' + (t.montant < 0 ? ' plus' : '') }, (t.montant < 0 ? '+' : '') + euro.format(Math.abs(t.montant || 0))));
}

/* Menu Material (avatar et ⋮) : s'ouvre par-dessus le bouton, depuis son coin */
function gMenu(anchor, items) {
  const r = anchor.getBoundingClientRect();
  const layer = h('div', { class: 'gm3layer' });
  let ret = null, fini = false;
  const close = then => {
    if (fini) return; fini = true;
    if (ret) { const e = ret; ret = null; retourFermer(e); }
    layer.classList.remove('open');
    setTimeout(() => { layer.remove(); then?.(); }, 160);
  };
  const menu = h('div', { class: 'gm3', role: 'menu' }, items.map(it => h('button', { class: 'gm3-i' + (it.red ? ' red' : ''), role: 'menuitem',
    onclick: e => { e.stopPropagation(); close(() => it.run()); } }, it.label)));
  menu.style.top = Math.max(8, r.top) + 'px';
  menu.style.right = Math.max(8, innerWidth - r.right) + 'px';
  layer.addEventListener('click', e => { if (e.target === layer) close(); });
  layer.append(menu);
  document.body.append(layer);
  ret = retourOuvrir(() => { ret = null; close(); });
  requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('open')));
  return { close };
}

/* Boîte de dialogue Material (remplace la feuille d'actions d'iOS) */
function gDialog(message, actions) {
  const layer = h('div', { class: 'gdlg' });
  let ret = null, fini = false;
  const close = then => {
    if (fini) return; fini = true;
    if (ret) { const e = ret; ret = null; retourFermer(e); }
    layer.classList.remove('open');
    setTimeout(() => { layer.remove(); then?.(); }, 200);
  };
  layer.append(h('div', { class: 'gdlg-box', role: 'dialog' },
    h('div', { class: 'gdlg-t' }, message || 'Confirmer ?'),
    h('div', { class: 'gdlg-b' }, h('button', { onclick: () => close() }, 'Annuler'),
      actions.map(a => h('button', { class: a.cls || '', onclick: () => { if (a.direct) { close(); a.run(); } else close(a.run); } }, a.label)))));
  layer.addEventListener('click', e => { if (e.target === layer) close(); });
  document.body.append(layer);
  ret = retourOuvrir(() => { ret = null; close(); });
  requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('open')));
}

/* Page « Voir plus » : recherche, toutes les transactions, toutes les cartes */
function voirPlus() {
  const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const input = h('input', { type: 'search', placeholder: 'Rechercher dans Wallet', autocomplete: 'off', enterKeyHint: 'search', 'aria-label': 'Rechercher dans Wallet' });
  const res = h('div', { class: 'gp-res' });
  const efface = h('button', { class: 'gp-x', 'aria-label': 'Effacer la recherche', html: ICON.gClose, hidden: true,
    onclick: () => { input.value = ''; input.dispatchEvent(new Event('input')); input.focus(); } });
  let ret = null, tout = false, fini = false;
  const page = h('div', { class: 'gpage' },
    h('div', { class: 'gp-bar' }, h('button', { 'aria-label': 'Retour', html: ICON.gBack, onclick: () => close() }), input, efface),
    res);
  function close(then) {
    if (fini) return; fini = true;
    if (ret) { const e = ret; ret = null; retourFermer(e); }
    input.blur();
    page.classList.remove('open');
    setTimeout(() => { page.remove(); then?.(); }, 220);
  }
  const ouvrir = c => close(() => {
    const i = state.cartes.indexOf(c);
    if (i < 0) return;
    gPos = i; layout();
    tapCard(c.id);
  });
  const draw = () => {
    const q = norm(input.value.trim());
    res.innerHTML = '';
    const tx = state.cartes.flatMap(c => (c.tx || []).map(t => [c, t]))
      .filter(([c, t]) => !q || norm(t.nom).includes(q) || norm(t.detail).includes(q) || norm(c.nom).includes(q))
      .sort((a, b) => (b[1].date || '').localeCompare(a[1].date || '') || (b[1].heure || '').localeCompare(a[1].heure || ''));
    const cartes = state.cartes.filter(c => !q || norm(c.nom).includes(q));
    if (tx.length) {
      const n = tout ? 300 : q ? 20 : 3;
      res.append(h('h3', { class: 'g-sec' }, 'Transactions'), h('div', { class: 'g-list' },
        tx.slice(0, n).map(([c, t]) => gTxRow(t, () => ouvrir(c), c)),
        tx.length > n && !tout ? h('button', { class: 'g-row g-more', onclick: () => { tout = true; draw(); } }, 'Voir plus de transactions') : null));
    }
    if (cartes.length) {
      res.append(h('h3', { class: 'g-sec' }, 'Cartes'), h('div', { class: 'g-list' }, cartes.map(c => h('button', { class: 'g-row', onclick: () => ouvrir(c) },
        h('div', { class: 'pick-card' }, face(c)),
        h('div', { class: 'grow' }, h('div', { class: 'g-t1' }, c.nom || TYPES[c.type]),
          h('div', { class: 'g-t2' }, c.type === 'bancaire' ? [c.sous, c.last4 && '•••• ' + c.last4].filter(Boolean).join(' · ') || TYPES.bancaire : TYPES[c.type]))))));
    }
    if (!tx.length && !cartes.length) res.append(h('p', { class: 'g-vide' }, q ? 'Aucun résultat' : 'Ton Wallet est vide.'));
  };
  input.addEventListener('input', () => { tout = false; efface.hidden = !input.value; draw(); });
  draw();
  document.body.append(page);
  ret = retourOuvrir(() => { ret = null; close(); });
  requestAnimationFrame(() => requestAnimationFrame(() => page.classList.add('open')));
}

/* ---------- Démarrage ---------- */
async function start() {
  document.body.classList.toggle('app', STANDALONE);
  glassPress();
  $('#btnAdd').innerHTML = ICON.plus;
  $('#btnMenu').innerHTML = ICON.dots;
  $('#btnSearch').innerHTML = ICON.search;
  $('#btnSearch').onclick = searchSheet;
  $('#btnOrders').innerHTML = ICON.box;
  $('#btnOrders').onclick = commandesSheet;
  $('#btnCardMenu').innerHTML = ICON.dots;
  $('#btnDone').innerHTML = ICON.close;
  // Carte ouverte (iPhone) : le bouton « 123 » de Cartes (infos de la carte) ; Partager passe dans le •••
  if (ANDROID) {
    $('#btnShare').innerHTML = ICON.shareBig;
    $('#btnShare').onclick = partagerCarte;
  } else {
    $('#btnShare').innerHTML = ICON.card123;
    $('#btnShare').setAttribute('aria-label', 'Détails de la carte');
    $('#btnShare').onclick = () => cardMenu();
  }
  $('#btnAdd').onclick = catalogSheet;
  $('#btnAddEmpty').onclick = catalogSheet;
  $('#btnMenu').onclick = homeMenu;
  $('#btnDone').onclick = closeCard;
  $('#btnCardMenu').onclick = cardGlassMenu;
  if (ANDROID) {
    // En-tête de Google Wallet : logo à gauche, avatar à droite ; sous la carte « Approcher du lecteur » ;
    // en bas le bouton double « Voir plus | + »
    const top = $('.top');
    top.prepend(h('img', { class: 'g-logo', src: 'icons/android-logo.png?v=1', alt: 'Wallet', draggable: false }));
    top.append(h('button', { class: 'g-av', id: 'btnAv', 'aria-label': 'Compte et réglages', onclick: homeMenu }, h('span', { html: ICON.gPerson })));
    stackEl.after(h('div', { class: 'g-hold', id: 'gHold', hidden: true }, h('span', { class: 'g-nfc', html: ICON.gNfc }), 'Approcher du lecteur'));
    document.body.append(h('div', { class: 'g-fade' }), h('div', { class: 'g-fab', id: 'gFab' },
      h('button', { class: 'g-fab-l', onclick: voirPlus }, 'Voir plus'),
      h('button', { class: 'g-fab-r', 'aria-label': 'Ajouter à Wallet', html: ICON.gAdd, onclick: catalogSheet })));
    $('#btnDone').innerHTML = ICON.gBack;
    $('#btnDone').setAttribute('aria-label', 'Retour');
    $('#btnCardMenu').innerHTML = ICON.gMore;
    addEventListener('popstate', retourPop);
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', e => {
      document.querySelector('meta[name=theme-color]').content = e.matches ? '#121316' : '#eeeff3';
      document.querySelector('meta[name=color-scheme]').content = e.matches ? 'dark' : 'light';
    });
  } else initFaceAnim();
  localStorage.removeItem('faceid-cred'); localStorage.removeItem('faceid-cle'); // anciennes versions (clé d'accès)
  // Quand l'app passe en arrière-plan, la carte ouverte se referme (Face ID rejoué au retour).
  document.addEventListener('visibilitychange', () => { if (!ANDROID && document.hidden && !FACE.off && mode === 'detail') closeCard(); });

  measure();
  try {
    const saved = await DB.get('state');
    state = saved && Array.isArray(saved.cartes) ? saved : { cartes: ON_SITE ? [] : seed() };
    migrate();
    save();
  } catch {
    state = { cartes: seed() };
  }
  applyCatalog({ cartes: CATALOGUE, collections: COLLECTIONS });
  if (!ON_SITE) offreFromUrl();
  renderStack();
  drawEmpty();
  if (ON_SITE) {
    $('#btnAddEmpty').onclick = () => (localStorage.getItem('compte') ? catalogSheet() : loginSheet());
    siteParams();
    // Retour dans l'app : on relit les achats (au plus toutes les 30 s)
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - lastSync > 30000) syncDroits(); });
    setInterval(() => { if (!document.hidden) syncDroits(); }, 3600000); // app laissée ouverte : revérifie toutes les heures
  }
  loadCatalog();
  installHint();
  navigator.storage?.persist?.();
  autoUpdate();
}
let rz;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { measure(); layout(); }, 60); });
// iOS réduit la page de l'app installée juste après le lancement, sans toujours prévenir : on remesure un peu après.
for (const t of [400, 1200, 3000]) setTimeout(() => { if (!ANDROID && STANDALONE) { measure(); layout(); } }, t);
start();
