/* Mein Kochbuch – Webapp
   Alle Daten bleiben auf diesem Gerät (IndexedDB). Keine Werbung, kein Konto. */
'use strict';
{

/* ---------- Hilfen ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const zeilen = t => String(t || '').split(/\r?\n/).map(z => z.trim()).filter(Boolean);
const AKZENT = '#4F7A55';

const SVG = (inhalt, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${inhalt}</svg>`;
const I = {
  plus: SVG('<path d="M12 5v14M5 12h14"/>'),
  wuerfel: SVG('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>'),
  mehr: SVG('<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>'),
  herz: SVG('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
  herzVoll: SVG('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor"/>'),
  teilen: SVG('<path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>'),
  druck: SVG('<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>'),
  stift: SVG('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
  foto: SVG('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>'),
  schnitt: SVG('<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>'),
  muell: SVG('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>'),
  play: SVG('<path d="M6 4l14 8-14 8z" fill="currentColor"/>'),
  timer: SVG('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4"/>'),
  zurueck: SVG('<path d="M15 5l-7 7 7 7"/>'),
  weiter: SVG('<path d="M9 5l7 7-7 7"/>'),
  x: SVG('<path d="M6 6l12 12M18 6L6 18"/>'),
  korb: SVG('<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6"/>'),
  sichern: SVG('<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'),
  laden: SVG('<path d="M12 21V9M7 14l5-5 5 5"/><path d="M4 7V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2"/>'),
  einfuegen: SVG('<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>'),
  display: SVG('<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
  buch: SVG('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>'),
  besteck: SVG('<path d="M7 2v8a2 2 0 0 0 2 2v10M11 2v8M7 6h4M17 2c-2 2-2 6 0 8v12"/>'),
  lupe: SVG('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>'),
  link: SVG('<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>'),
  text: SVG('<path d="M4 6h16M4 12h16M4 18h10"/>')
};

const GRUPPEN = [
  { name: 'Mahlzeit', worte: ['Frühstück', 'Mittag', 'Abend', 'Snack'] },
  { name: 'Ernährung', worte: ['Low Carb', 'Vegetarisch', 'Vegan'] },
  { name: 'Sonstiges', worte: ['Meal Prep', 'Schnell', 'Kuchen & Gebäck'] }
];
const ALLE_WORTE = GRUPPEN.flatMap(g => g.worte);

/* ---------- Speicher (IndexedDB) ---------- */
const DB = {
  db: null,
  oeffnen() {
    return new Promise((ok, fehler) => {
      const r = indexedDB.open('mein-kochbuch', 1);
      r.onupgradeneeded = () => {
        for (const s of ['rezepte', 'plan', 'einkauf', 'bilder', 'einstellungen']) {
          if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, { keyPath: 'id' });
        }
      };
      r.onsuccess = () => { DB.db = r.result; ok(); };
      r.onerror = () => fehler(r.error);
    });
  },
  tx(store, modus, arbeit) {
    return new Promise((ok, fehler) => {
      const t = DB.db.transaction(store, modus);
      const s = t.objectStore(store);
      const ergebnis = arbeit(s);
      t.oncomplete = () => ok(ergebnis && 'result' in ergebnis ? ergebnis.result : undefined);
      t.onerror = () => fehler(t.error);
    });
  },
  alle(store) { return DB.tx(store, 'readonly', s => s.getAll()); },
  holen(store, id) { return DB.tx(store, 'readonly', s => s.get(id)); },
  speichern(store, obj) { return DB.tx(store, 'readwrite', s => s.put(obj)); },
  loeschen(store, id) { return DB.tx(store, 'readwrite', s => s.delete(id)); }
};

/* ---------- Zustand ---------- */
const S = {
  rezepte: [], plan: [], einkauf: [],
  bildUrl: new Map(),
  tab: 'kochbuch', rezeptId: null,
  suche: '', filter: new Set(), nurFav: false,
  portionen: {}, abgehakt: {},
  woche: wochenbeginn(new Date()),
  timer: [],
  einstellungen: {}
};
let F = null;          // Formular-Zustand
let K = null;          // Kochmodus-Zustand
let wachHalten = null; // Wake Lock
let ton = null;        // Audio

/* ---------- Bilder ---------- */
async function bildSpeichern(blob) {
  const id = uid();
  await DB.speichern('bilder', { id, blob });
  S.bildUrl.set(id, URL.createObjectURL(blob));
  return id;
}
async function bildLoeschen(id) {
  if (!id) return;
  await DB.loeschen('bilder', id);
  const u = S.bildUrl.get(id);
  if (u) URL.revokeObjectURL(u);
  S.bildUrl.delete(id);
}
const bild = id => (id && S.bildUrl.get(id)) || '';

function dateiZuBild(datei) {
  return new Promise((ok, fehler) => {
    const url = URL.createObjectURL(datei);
    const img = new Image();
    img.onload = () => { ok(img); };
    img.onerror = () => { URL.revokeObjectURL(url); fehler(new Error('Bild konnte nicht geladen werden')); };
    img.src = url;
  });
}
// verkleinert große Fotos, damit der Speicher nicht voll läuft
async function verkleinern(datei, max = 1800) {
  const img = await dateiZuBild(datei);
  const f = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * f);
  c.height = Math.round(img.naturalHeight * f);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(img.src);
  return new Promise(ok => c.toBlob(b => ok(b), 'image/jpeg', 0.86));
}
function blobZuBase64(blob) {
  return new Promise(ok => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(',')[1] || '');
    r.readAsDataURL(blob);
  });
}
function base64ZuBlob(b64) {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: 'image/jpeg' });
}

/* ---------- Mengen, Zeiten, Texterkennung ---------- */
const BRUCH = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };
const MENGE = /^\s*(\d+\s*\/\s*\d+|\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?|[½¼¾⅓⅔])/;

function wert(t) {
  t = String(t ?? '').trim();
  if (!t) return null;
  if (t.length === 1 && BRUCH[t] !== undefined) return BRUCH[t];
  if (t.includes('/')) {
    const [a, b] = t.split('/').map(x => parseFloat(x.trim()));
    return b ? a / b : null;
  }
  const n = parseFloat(t.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}
function zahl(x) {
  if (Math.abs(Math.round(x) - x) < 0.05) return String(Math.round(x));
  return x.toLocaleString('de-DE', { maximumFractionDigits: 1 });
}
function skaliere(z, faktor) {
  if (Math.abs(faktor - 1) < 0.001) return z;
  const m = z.match(MENGE);
  if (!m) return z;
  const teil = m[1].trim();
  let neu;
  if (/[-–]/.test(teil)) {
    const w = teil.split(/[-–]/).map(wert);
    if (w.length !== 2 || w.some(v => v === null)) return z;
    neu = `${zahl(w[0] * faktor)}–${zahl(w[1] * faktor)}`;
  } else {
    const w = wert(teil);
    if (w === null) return z;
    neu = zahl(w * faktor);
  }
  return neu + z.slice(m[0].length);
}
function zerlege(z) {
  const m = z.match(MENGE);
  if (!m || /[-–]/.test(m[1])) return { menge: null, rest: z };
  return { menge: wert(m[1]), rest: z.slice(m[0].length).trim() };
}
function zusammenfassen(liste) {
  const map = new Map();
  for (const z of liste) {
    const { menge, rest } = zerlege(z);
    const k = rest.toLowerCase();
    const v = map.get(k);
    if (v) {
      if (menge !== null && v.menge !== null) v.menge += menge;
      else if (menge === null && v.menge === null) continue;
      else map.set(k + '#' + map.size, { menge, rest });
    } else map.set(k, { menge, rest });
  }
  return [...map.values()].map(v => v.menge !== null ? `${zahl(v.menge)} ${v.rest}` : v.rest);
}
const FUELL = new Set(['nach', 'wahl', 'optional', 'etwas', 'prise', 'packung', 'päckchen', 'esslöffel', 'teelöffel', 'gramm', 'stück', 'dose', 'becher', 'schluck', 'frisch', 'frische', 'gehackt', 'klein', 'kleine', 'große', 'groß', 'mittelgroße', 'zimmerwarm', 'weich', 'topping']);
function stichworte(zutat) {
  return zerlege(zutat).rest.toLowerCase().split(/[^a-zäöüß]+/)
    .filter(w => w.length >= 4 && !FUELL.has(w))
    .map(w => w.length > 5 ? w.slice(0, -2) : w);
}
function zutatenFuer(schritt, liste) {
  const t = schritt.toLowerCase();
  return liste.filter(z => stichworte(z).some(w => t.includes(w)));
}
function minutenIn(text) {
  const m = String(text).match(/(\d+)\s*(?:[-–]|bis)?\s*(\d+)?\s*(Minuten|Minute|Min(?![a-zäöüß])|Stunden|Stunde|Std(?![a-zäöüß]))/i);
  if (!m) return null;
  let n = parseInt(m[2] || m[1], 10);
  if (/^st/i.test(m[3])) n *= 60;
  return n > 0 ? n : null;
}
function schritte(r) { return zeilen(r.zubereitung).map(s => s.replace(/^\d+[.)]\s*/, '')); }

function aufteilen(liste) {
  const davor = [], zut = [], zub = [];
  let bereich = 0;
  for (const z of liste) {
    const k = z.toLowerCase().trim();
    if (k.startsWith('zutaten')) { bereich = 1; continue; }
    if (k.startsWith('zubereitung') || k.startsWith('so geht') || k.startsWith('anleitung')) { bereich = 2; continue; }
    if (k.startsWith('nährwert') || k.startsWith('naehrwert')) { bereich = 3; continue; }
    if (bereich === 1) zut.push(z);
    else if (bereich === 2) zub.push(z);
    else if (bereich === 0) davor.push(z);
  }
  const titel = davor[0] || '';
  const zubereitung = (zut.length || zub.length) ? zub : davor.slice(1);
  return { titel, zutaten: zut.join('\n'), zubereitung: zubereitung.join('\n') };
}
function portionenIn(liste) {
  for (const z of liste) {
    const m = z.match(/(\d+)\s*(Personen|Portionen|Portion|Pers\.)/i);
    if (m) { const n = parseInt(m[1], 10); if (n > 0 && n < 100) return n; }
  }
  return null;
}
function naehrwerteIn(liste) {
  const L = '(?<![a-zäöüß])', R = '(?![a-zäöüß])', Z = '(\\d+(?:[.,]\\d+)?)';
  const namen = [['kohlenhydrate', 'kohlenhydrate|kh'], ['zucker', 'zucker'], ['fett', 'fett'], ['eiweiss', 'eiweiß|eiweiss|protein'], ['kalorien', 'kcal|kalorien']];
  const erg = {};
  let im = false;
  for (const zeile of liste) {
    const k = zeile.toLowerCase().trim();
    if (/nährwert|naehrwert|pro portion/.test(k)) im = true;
    else if (k.startsWith('zutaten') || k.startsWith('zubereitung')) im = false;
    if (!im && !k.includes('kcal')) continue;
    const zahlZuerst = /^\d/.test(k);
    for (const [name, w] of namen) {
      if (erg[name] !== undefined) continue;
      const vorne = new RegExp(Z + '\\s*(?:g|kcal)?\\s*' + L + '(?:' + w + ')' + R);
      const hinten = new RegExp(L + '(?:' + w + ')' + R + '[\\s:=]*(?:ca\\.?\\s*)?' + Z);
      const probe = re => { const m = k.match(re); return m ? parseFloat(m[1].replace(',', '.')) : null; };
      const v = zahlZuerst ? (probe(vorne) ?? probe(hinten)) : (probe(hinten) ?? probe(vorne));
      if (v !== null) erg[name] = v;
    }
  }
  return erg;
}
const linkIn = t => (String(t).match(/https?:\/\/[^\s<>"]+/) || [])[0] || '';

/* ---------- Datum ---------- */
function wochenbeginn(d) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const tag = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - tag);
  return x;
}
const plusTage = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const heuteIso = () => iso(new Date());
const fmt = (d, o) => d.toLocaleDateString('de-DE', o);

/* ---------- Meldungen & Modal ---------- */
let meldungTimer;
function melden(text) {
  const m = $('#meldung');
  m.textContent = text;
  m.classList.add('zeigen');
  clearTimeout(meldungTimer);
  meldungTimer = setTimeout(() => m.classList.remove('zeigen'), 2800);
}
function modal(html, art = '') {
  const m = $('#modal');
  m.innerHTML = `<div class="blatt ${art}">${html}</div>`;
  m.classList.add('offen');
}
function modalZu() {
  const m = $('#modal');
  m.classList.remove('offen');
  m.innerHTML = '';
  F = null;
}
function fragen(titel, text, knopf, aktion) {
  modal(`<div class="blattinhalt" style="text-align:center;padding:26px">
    <h2 style="margin-bottom:8px">${esc(titel)}</h2><p style="color:var(--sub);margin:0 0 20px">${esc(text)}</p>
    <div class="reihe" style="justify-content:center"><button class="k" data-a="modalZu">Abbrechen</button>
    <button class="k haupt" id="ja" style="background:var(--gefahr);border-color:var(--gefahr)">${esc(knopf)}</button></div></div>`, 'klein');
  $('#ja').onclick = async () => { modalZu(); await aktion(); };
}

/* ---------- Darstellung ---------- */
function render() {
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('aktiv', b.dataset.tab === S.tab));
  if (S.tab === 'kochbuch' && S.rezeptId) renderRezept();
  else if (S.tab === 'kochbuch') renderKochbuch();
  else if (S.tab === 'plan') renderPlan();
  else renderEinkauf();
  renderTimer();
}

function gefiltert() {
  const q = S.suche.trim().toLowerCase();
  return S.rezepte
    .filter(r => (!S.nurFav || r.favorit)
      && [...S.filter].every(f => (r.schlagworte || []).includes(f))
      && (!q || r.titel.toLowerCase().includes(q) || (r.zutaten || '').toLowerCase().includes(q)))
    .sort((a, b) => (b.erstelltAm || '').localeCompare(a.erstelltAm || ''));
}
/* ---------- Zuletzt gekocht & Würfel ---------- */
// zählt als gekocht: Kochmodus bis zum Ende, Knopf „Heute gekocht“ oder ein vergangener Tag im Wochenplan
function zuletztGekocht(r) {
  let d = r.zuletztGekocht || '';
  const h = heuteIso();
  for (const e of S.plan) if (e.rezeptId === r.id && e.datum <= h && e.datum > d) d = e.datum;
  return d || null;
}
function tageSeit(isoDatum) {
  if (!isoDatum) return null;
  return Math.max(0, Math.round((new Date(heuteIso()) - new Date(isoDatum)) / 86400000));
}
function seitText(r) {
  const n = tageSeit(zuletztGekocht(r));
  if (n === null) return 'Noch nie gekocht';
  if (n === 0) return 'Heute gekocht';
  if (n === 1) return 'Gestern gekocht';
  if (n < 14) return `Zuletzt gekocht vor ${n} Tagen`;
  if (n < 60) return `Zuletzt gekocht vor ${Math.round(n / 7)} Wochen`;
  return `Zuletzt gekocht vor ${Math.round(n / 30)} Monaten`;
}
// Lieblinge zählen doppelt, lange nicht gekochte Rezepte kommen öfter dran
function gewichtetWaehlen(liste) {
  if (!liste.length) return null;
  const g = liste.map(r => {
    const n = tageSeit(zuletztGekocht(r));
    const tage = n === null ? 45 : Math.min(n, 60);
    return (tage + 2) * (r.favorit ? 2 : 1);
  });
  let x = Math.random() * g.reduce((a, b) => a + b, 0);
  for (let i = 0; i < liste.length; i++) { x -= g[i]; if (x <= 0) return liste[i]; }
  return liste[liste.length - 1];
}
async function alsGekochtMerken(r) {
  if (r.zuletztGekocht === heuteIso()) return;
  r.gekochtVorher = r.zuletztGekocht || null;
  r.zuletztGekocht = heuteIso();
  await DB.speichern('rezepte', r);
}

/* ---------- Was habe ich da? ---------- */
const stamm = w => w.length > 4 ? w.replace(/(en|n|e|s)$/, '') : w;
function wasHabeIch() {
  modal(`<div class="blattkopf"><button class="k" data-a="modalZu">Schließen</button><h2>Was habe ich da?</h2><span style="width:90px"></span></div>
    <div class="blattinhalt"><label class="feld" for="daZutaten" style="margin-top:0">Welche Zutaten hast du? Mit Komma trennen.</label>
      <input type="search" id="daZutaten" placeholder="z. B. Hähnchen, Paprika, Reis" value="${esc(S.daZutaten || '')}" autocomplete="off">
      <div id="daListe" style="margin-top:14px"></div></div>`);
  const zeichnen = () => {
    S.daZutaten = $('#daZutaten').value;
    const eingabe = [...new Set(S.daZutaten.split(/[,;\n]+/).map(w => w.trim()).filter(w => w.length > 1))];
    const worte = eingabe.map(w => w.toLowerCase());
    const anzeigeName = w => eingabe[worte.indexOf(w)] || w;
    if (!worte.length) { $('#daListe').innerHTML = '<p style="color:var(--sub);text-align:center">Tippe 2–3 Zutaten ein, die du zu Hause hast.</p>'; return; }
    const treffer = S.rezepte.map(r => {
      const text = ((r.zutaten || '') + ' ' + r.titel).toLowerCase();
      const ja = worte.filter(w => text.includes(stamm(w)));
      return { r, ja, nein: worte.filter(w => !ja.includes(w)) };
    }).filter(t => t.ja.length)
      .sort((a, b) => b.ja.length - a.ja.length || (b.r.favorit ? 1 : 0) - (a.r.favorit ? 1 : 0) || a.r.titel.localeCompare(b.r.titel, 'de'));
    $('#daListe').innerHTML = treffer.length ? treffer.map(t => `<button class="auswahl" data-a="daOeffnen" data-id="${t.r.id}">
      ${bildHtml(t.r.titelbildId, 'mini')}<span><b>${esc(t.r.titel)}</b>${t.r.favorit ? ` <span style="color:var(--akz)">♥</span>` : ''}<br>
      <small style="color:${t.nein.length ? 'var(--sub)' : 'var(--akz)'}">${t.nein.length ? `${t.ja.length} von ${worte.length} · fehlt: ${esc(t.nein.map(anzeigeName).join(', '))}` : (worte.length > 1 ? `✓ alle ${worte.length} Zutaten` : '✓ passt')}</small></span></button>`).join('')
      : '<p style="color:var(--sub);text-align:center">Kein Rezept mit diesen Zutaten gefunden.</p>';
    document.querySelectorAll('#daListe .mini').forEach(x => { x.style.cssText = 'width:48px;height:48px;border-radius:8px;overflow:hidden;background:var(--flaeche);flex:none;display:flex;align-items:center;justify-content:center'; });
    document.querySelectorAll('#daListe .mini svg').forEach(x => { x.style.cssText = 'width:24px;height:24px;color:var(--sub)'; });
    document.querySelectorAll('#daListe .mini img').forEach(x => { x.style.cssText = 'width:100%;height:100%;object-fit:cover'; });
  };
  $('#daZutaten').oninput = zeichnen;
  zeichnen();
  setTimeout(() => $('#daZutaten')?.focus(), 50);
}

const eigeneWorte = () => [...new Set(S.rezepte.flatMap(r => r.schlagworte || []))].filter(w => !ALLE_WORTE.includes(w)).sort();

function bildHtml(id, klasse = 'bild') {
  const u = bild(id);
  return `<div class="${klasse}">${u ? `<img src="${u}" alt="">` : I.besteck}</div>`;
}

function renderKochbuch() {
  const liste = gefiltert();
  $('#kopf').innerHTML = `<div class="zeile"><div class="titel"><h1>Mein Kochbuch</h1></div>
    <div class="aktionen">
      <button class="k" data-a="zufall" ${liste.length ? '' : 'disabled'}>${I.wuerfel}Was koche ich heute?</button>
      <button class="k" data-a="wasDa" ${S.rezepte.length ? '' : 'disabled'}>${I.korb}Was habe ich da?</button>
      <button class="k rund" data-a="menue" aria-label="Sichern und Laden">${I.mehr}</button>
      <button class="k haupt" data-a="neu">${I.plus}Rezept hinzufügen</button>
    </div></div>`;
  const aktiv = S.filter.size + (S.nurFav ? 1 : 0);
  const chip = (w, an, a = 'filter') => `<button class="chip ${an ? 'an' : ''}" data-a="${a}" data-w="${esc(w)}">${an ? '✓ ' : ''}${esc(w)}</button>`;
  let html = '';
  if (S.rezepte.length) {
    html += `<div class="suche"><input type="search" id="suche" placeholder="Rezept oder Zutat suchen …" value="${esc(S.suche)}" aria-label="Suchen"></div>
    <details class="filter" ${S.filterOffen === false ? '' : 'open'} id="filterbox"><summary>Filter ${aktiv ? `<span class="marke">${aktiv} aktiv</span>` : ''}</summary>
      <div class="gruppe"><span>Merkliste</span><div class="chips">${chip('Favoriten', S.nurFav, 'fav')}</div></div>
      ${GRUPPEN.map(g => `<div class="gruppe"><span>${g.name}</span><div class="chips">${g.worte.map(w => chip(w, S.filter.has(w))).join('')}</div></div>`).join('')}
      ${eigeneWorte().length ? `<div class="gruppe"><span>Eigene</span><div class="chips">${eigeneWorte().map(w => chip(w, S.filter.has(w))).join('')}</div></div>` : ''}
      ${aktiv ? `<button class="textk" data-a="filterReset">Filter zurücksetzen</button>` : ''}
    </details>`;
  }
  if (!S.rezepte.length) {
    html += `<div class="leer">${I.buch}<h2>Noch keine Rezepte</h2><p>Tippe oben auf „Rezept hinzufügen“.<br>Hast du eine Sicherung aus der iPad-App? Über ${'…'} → „Sicherung laden“ holst du alle Rezepte herüber.</p></div>`;
  } else if (!liste.length) {
    html += `<div class="leer">${I.lupe}<h2>Nichts gefunden</h2><p>Kein Rezept passt zu Suche und Filtern.</p></div>`;
  } else {
    html += `<div class="raster">${liste.map(r => `<button class="kachel" data-a="oeffnen" data-id="${r.id}">
      ${bildHtml(r.titelbildId)}${r.favorit ? `<span class="herz">${I.herzVoll}</span>` : ''}
      <span class="name">${esc(r.titel)}</span>
      <span class="marken">${(r.schlagworte || []).slice(0, 3).map(w => `<span class="klein-marke">${esc(w)}</span>`).join('')}</span></button>`).join('')}</div>`;
  }
  $('#inhalt').innerHTML = html;
  const s = $('#suche');
  if (s) s.oninput = () => { S.suche = s.value; const pos = s.selectionStart; renderKochbuch(); const n = $('#suche'); n.focus(); n.setSelectionRange(pos, pos); };
  const fb = $('#filterbox');
  if (fb) fb.ontoggle = () => { S.filterOffen = fb.open; };
}

function rezept(id) { return S.rezepte.find(r => r.id === id); }

function renderRezept() {
  const r = rezept(S.rezeptId);
  if (!r) { S.rezeptId = null; return renderKochbuch(); }
  const basis = Math.max(1, r.portionen || 4);
  const p = S.portionen[r.id] || basis;
  const faktor = p / basis;
  const ab = S.abgehakt[r.id] || new Set();
  const zut = zeilen(r.zutaten);
  const sch = schritte(r);
  $('#kopf').innerHTML = `<div class="zeile"><div class="titel"><button class="k rund" data-a="zurueck" aria-label="Zurück zum Kochbuch">${I.zurueck}</button><h1 style="font-size:clamp(24px,3.4vw,32px)">${esc(r.titel)}</h1></div>
    <div class="aktionen">
      <button class="k rund" data-a="favorit" aria-label="Favorit">${r.favorit ? `<span style="color:var(--akz);display:flex">${I.herzVoll}</span>` : I.herz}</button>
      <button class="k" data-a="drucken">${I.druck}Drucken</button>
      <button class="k" data-a="teilen">${I.teilen}Teilen</button>
      <button class="k rund" data-a="rezeptMenue" aria-label="Weitere Aktionen">${I.mehr}</button>
    </div></div>`;
  const nw = [['kcal', r.kalorien, ''], ['Zucker', r.zucker, ' g'], ['Fett', r.fett, ' g'], ['Eiweiß', r.eiweiss, ' g']].filter(x => x[1] != null);
  $('#inhalt').innerHTML = `
    ${r.titelbildId ? `<img class="titelbild" src="${bild(r.titelbildId)}" alt="">` : ''}
    <div class="rezeptkopf"><div><div class="marken">${(r.schlagworte || []).map(w => `<span class="marke">${esc(w)}</span>`).join('')}</div>
      <div style="margin-top:8px;color:var(--sub);font-weight:600;display:flex;gap:12px;align-items:center;flex-wrap:wrap">${esc(seitText(r))}
        ${r.zuletztGekocht === heuteIso() ? `<button class="textk" data-a="gekochtZurueck">rückgängig</button>` : `<button class="textk" data-a="gekocht">Heute gekocht ✓</button>`}</div></div>
      <button class="k haupt gross" data-a="kochmodus" ${sch.length ? '' : 'disabled'}>${I.play}Kochmodus starten</button></div>
    <div class="spalten">
      <div class="stapel">
        <div class="box portionen"><h3 style="flex:1">Portionen</h3>
          <button class="k rund" data-a="portion" data-d="-1" aria-label="Weniger">−</button><strong>${p}</strong>
          <button class="k rund" data-a="portion" data-d="1" aria-label="Mehr">+</button></div>
        ${r.kohlenhydrate != null || nw.length ? `<div class="box"><h3>Nährwerte pro Portion</h3>
          ${r.kohlenhydrate != null ? `<div class="werte"><div class="wert"><span>Kohlenhydrate</span><b>${zahl(r.kohlenhydrate)} g</b></div>
          <div class="wert"><span>BE / KE</span><b>${zahl(r.kohlenhydrate / 12)} / ${zahl(r.kohlenhydrate / 10)}</b></div></div>` : ''}
          <div class="kleinwerte">${nw.map(([t, v, e]) => `<div><span>${t}</span><b>${zahl(v)}${e}</b></div>`).join('')}</div>
          <p class="hinweis">Richtwerte – aus dem Rezept übernommen oder selbst eingetragen.</p></div>` : ''}
        <div class="box"><h2 style="margin-bottom:6px">Zutaten</h2>
          ${zut.length ? zut.map((z, i) => `<button class="zutat ${ab.has(i) ? 'ab' : ''}" data-a="haken" data-i="${i}"><span class="haken"></span><span class="txt">${esc(skaliere(z, faktor))}</span></button>`).join('')
          : '<p style="color:var(--sub)">–</p>'}
          ${zut.length ? `<button class="k" style="margin-top:12px;width:100%" data-a="aufListe">${I.korb}${ab.size ? 'Angehakte auf die Einkaufsliste' : 'Alle auf die Einkaufsliste'}</button>` : ''}
        </div>
      </div>
      <div class="stapel">
        <div><h2 style="margin-bottom:14px">Zubereitung</h2>
          ${sch.length ? sch.map((s, i) => { const min = minutenIn(s); return `<div class="schritt"><span class="nr">${i + 1}</span><div><p>${esc(s)}</p>
          ${min ? `<button class="k" data-a="timerStart" data-name="${esc(r.titel)} – Schritt ${i + 1}" data-min="${min}">${I.timer}${min} Min. Timer</button>` : ''}</div></div>`; }).join('')
          : '<p style="color:var(--sub)">–</p>'}
        </div>
        ${r.notizen ? `<div class="notiz"><h3>✎ Meine Notizen</h3><p>${esc(r.notizen)}</p></div>` : ''}
        ${r.link ? `<a class="k" href="${esc(r.link)}" target="_blank" rel="noopener" style="align-self:flex-start">${I.link}Original ansehen</a>` : ''}
      </div>
    </div>`;
}

/* ---------- Timer ---------- */
function audioBereit() {
  try {
    if (!ton) ton = new (window.AudioContext || window.webkitAudioContext)();
    if (ton.state === 'suspended') ton.resume();
  } catch (e) { ton = null; }
}
function klingeln() {
  if (!ton) return;
  try {
    const t0 = ton.currentTime;
    for (let i = 0; i < 6; i++) {
      const o = ton.createOscillator(), g = ton.createGain();
      o.frequency.value = i % 2 ? 660 : 880;
      g.gain.setValueAtTime(0.0001, t0 + i * 0.35);
      g.gain.exponentialRampToValueAtTime(0.4, t0 + i * 0.35 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.35 + 0.3);
      o.connect(g).connect(ton.destination);
      o.start(t0 + i * 0.35); o.stop(t0 + i * 0.35 + 0.32);
    }
  } catch (e) { /* kein Ton möglich */ }
  if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
}
function timerStarten(name, min) {
  audioBereit();
  if (S.timer.some(t => t.name === name)) return;
  S.timer.push({ id: uid(), name, ende: Date.now() + min * 60000, fertig: false });
  renderTimer();
  if (K) renderKoch();
}
const anzeige = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function renderTimer() {
  $('#timerleiste').innerHTML = S.timer.map(t => {
    const rest = t.ende - Date.now();
    return `<span class="timer ${rest <= 0 ? 'fertig' : ''}">${rest <= 0 ? '🔔' : ''} ${esc(t.name)} <b>${rest > 0 ? anzeige(rest) : 'Fertig!'}</b>
      <button data-a="timerStopp" data-id="${t.id}" aria-label="Timer beenden">${I.x}</button></span>`;
  }).join('');
}
setInterval(() => {
  if (!S.timer.length) return;
  for (const t of S.timer) {
    if (!t.fertig && t.ende <= Date.now()) { t.fertig = true; klingeln(); melden(`⏰ ${t.name} ist fertig!`); }
  }
  renderTimer();
  const uhr = $('#kochuhr');
  if (uhr && K) {
    const t = S.timer.find(x => x.name === K.timerName);
    if (t) uhr.textContent = t.ende > Date.now() ? anzeige(t.ende - Date.now()) : 'Fertig!';
  }
}, 1000);

/* ---------- Kochmodus ---------- */
async function wachHaltenAn() {
  try { if ('wakeLock' in navigator) wachHalten = await navigator.wakeLock.request('screen'); } catch (e) { wachHalten = null; }
}
function renderKoch() {
  const box = $('#koch');
  if (!K) { box.innerHTML = ''; return; }
  const r = rezept(K.id);
  const sch = schritte(r);
  const s = sch[K.i] || '';
  const basis = Math.max(1, r.portionen || 4);
  const faktor = K.p / basis;
  K.timerName = `${r.titel} – Schritt ${K.i + 1}`;
  const zut = zutatenFuer(s, zeilen(r.zutaten)).map(z => zerlege(skaliere(z, faktor)));
  const min = minutenIn(s);
  const lauf = S.timer.find(t => t.name === K.timerName);
  box.innerHTML = `<div class="koch">
    <div class="kochkopf"><button class="k rund" data-a="kochZu" aria-label="Kochmodus beenden">${I.x}</button>
      <h2>${esc(r.titel)}</h2><span style="color:var(--sub);font-weight:600">Schritt ${K.i + 1} von ${sch.length} · ${K.p} Portionen</span></div>
    <div class="balken">${sch.map((_, i) => `<i class="${i <= K.i ? 'an' : ''}"></i>`).join('')}</div>
    <div class="kochmitte">
      <div><span class="marke" style="font-size:15px;padding:6px 14px">Schritt ${K.i + 1}</span>
        <p class="kochtext">${esc(s)}</p>
        ${r.notizen ? `<div class="notiz"><b>✎ Notiz:</b> ${esc(r.notizen)}</div>` : ''}</div>
      <div class="stapel">
        ${zut.length ? `<div class="box"><h3 style="color:var(--sub);margin-bottom:4px">Für diesen Schritt</h3>
          ${zut.map(z => `<div class="kochzutat"><b>${z.menge !== null ? zahl(z.menge) : ''}</b><span>${esc(z.menge !== null ? z.rest : z.rest)}</span></div>`).join('')}</div>` : ''}
        ${min ? `<div class="box" style="text-align:center">
          ${lauf ? `<div class="uhr" id="kochuhr">${lauf.ende > Date.now() ? anzeige(lauf.ende - Date.now()) : 'Fertig!'}</div>
            <div class="reihe" style="justify-content:center;margin-top:12px"><button class="k" data-a="timerPlus" data-id="${lauf.id}">+ 5 Min.</button><button class="k" data-a="timerStopp" data-id="${lauf.id}">Stopp</button></div>`
          : `<div style="color:var(--akz);display:flex;justify-content:center;margin-bottom:10px">${I.timer.replace('<svg', '<svg width="44" height="44"')}</div>
            <button class="k haupt gross" style="width:100%" data-a="timerStart" data-name="${esc(K.timerName)}" data-min="${min}">${min} Min. Timer starten</button>`}
        </div>` : ''}
      </div>
    </div>
    <div class="kochfuss"><button class="k gross" data-a="kochSchritt" data-d="-1" ${K.i === 0 ? 'disabled' : ''}>${I.zurueck}Zurück</button>
      <button class="k haupt gross" data-a="kochSchritt" data-d="1">${K.i < sch.length - 1 ? `Weiter zu Schritt ${K.i + 2}` : 'Fertig – guten Appetit!'}</button></div>
  </div>`;
}

/* ---------- Wochenplan ---------- */
const MAHLZEITEN = ['Mittag', 'Abend'];
function planEintrag(tag, m) { return S.plan.find(e => e.datum === tag && e.mahlzeit === m && rezept(e.rezeptId)); }
function renderPlan() {
  const tage = [...Array(7)].map((_, i) => plusTage(S.woche, i));
  const ende = tage[6];
  $('#kopf').innerHTML = `<div class="zeile"><div class="titel"><h1>Wochenplan</h1></div>
    <div class="aktionen">
      <button class="k rund" data-a="woche" data-d="-7" aria-label="Vorherige Woche">${I.zurueck}</button>
      <button class="k" data-a="woche" data-d="0">${fmt(S.woche, { day: 'numeric', month: 'numeric' })} – ${fmt(ende, { day: 'numeric', month: 'numeric' })}</button>
      <button class="k rund" data-a="woche" data-d="7" aria-label="Nächste Woche">${I.weiter}</button>
      <button class="k" data-a="wocheneinkauf">${I.korb}Wocheneinkauf</button>
      <button class="k" data-a="display">${I.display}Ans Küchendisplay</button>
    </div></div>`;
  $('#inhalt').innerHTML = tage.map(t => {
    const ti = iso(t);
    return `<div class="tag ${ti === heuteIso() ? 'heute' : ''}"><div class="datum"><b>${fmt(t, { weekday: 'long' })}</b><span>${fmt(t, { day: 'numeric', month: 'long' })}${ti === heuteIso() ? ' · Heute' : ''}</span></div>
      ${MAHLZEITEN.map(m => {
        const e = planEintrag(ti, m);
        if (e) {
          const r = rezept(e.rezeptId);
          return `<div class="platz"><button style="display:flex;gap:10px;align-items:center;flex:1;border:0;background:none;text-align:left;padding:0" data-a="planOeffnen" data-id="${r.id}">
            ${bildHtml(r.titelbildId, 'mini')}<span class="was"><small>${m}</small>${esc(r.titel)}</span></button>
            <button class="weg" data-a="planWeg" data-id="${e.id}" aria-label="Aus dem Plan entfernen">${I.x}</button></div>`;
        }
        return `<button class="platz leerplatz" data-a="planWaehlen" data-tag="${ti}" data-m="${m}"><span class="mini">${I.plus}</span><span class="was"><small>${m}</small>Rezept wählen</span></button>`;
      }).join('')}</div>`;
  }).join('');
}
function rezeptAuswahl(tag, m) {
  const liste = [...S.rezepte].sort((a, b) => a.titel.localeCompare(b.titel, 'de'));
  modal(`<div class="blattkopf"><button class="k" data-a="modalZu">Abbrechen</button><h2>Rezept wählen</h2>
      <button class="k" id="zufallwahl" ${liste.length ? '' : 'disabled'}>${I.wuerfel}Zufall</button></div>
    <div class="blattinhalt"><input type="search" id="wahlsuche" placeholder="Suchen …" style="margin-bottom:10px">
      <div id="wahlliste"></div></div>`);
  const zeichnen = () => {
    const q = $('#wahlsuche').value.toLowerCase();
    const l = liste.filter(r => r.titel.toLowerCase().includes(q));
    $('#wahlliste').innerHTML = l.length ? l.map(r => `<button class="auswahl" data-a="planSetzen" data-id="${r.id}" data-tag="${tag}" data-m="${m}">
      ${bildHtml(r.titelbildId, 'mini')}<span><b>${esc(r.titel)}</b><br><small style="color:var(--sub)">${esc((r.schlagworte || []).join(' · '))}</small></span></button>`).join('')
      : '<p style="color:var(--sub);text-align:center">Keine Rezepte gefunden.</p>';
    document.querySelectorAll('#wahlliste .mini').forEach(x => { x.style.cssText = 'width:48px;height:48px;border-radius:8px;overflow:hidden;background:var(--flaeche);flex:none;display:flex;align-items:center;justify-content:center'; });
    document.querySelectorAll('#wahlliste .mini img').forEach(x => { x.style.cssText = 'width:100%;height:100%;object-fit:cover'; });
  };
  $('#wahlsuche').oninput = zeichnen;
  $('#zufallwahl').onclick = () => { const r = gewichtetWaehlen(liste); if (r) planSetzen(r.id, tag, m); };
  zeichnen();
}
async function planSetzen(id, tag, m) {
  for (const e of S.plan.filter(e => e.datum === tag && e.mahlzeit === m)) { await DB.loeschen('plan', e.id); }
  S.plan = S.plan.filter(e => !(e.datum === tag && e.mahlzeit === m));
  const neu = { id: uid(), datum: tag, mahlzeit: m, rezeptId: id };
  S.plan.push(neu);
  await DB.speichern('plan', neu);
  modalZu();
  render();
}

/* ---------- Einkaufsliste ---------- */
function renderEinkauf() {
  const offen = S.einkauf.filter(a => !a.erledigt).sort((a, b) => a.erstellt - b.erstellt);
  const erl = S.einkauf.filter(a => a.erledigt);
  $('#kopf').innerHTML = `<div class="zeile"><div class="titel"><h1>Einkaufsliste</h1></div>
    <div class="aktionen"><button class="k" data-a="einkaufTeilen" ${offen.length ? '' : 'disabled'}>${I.teilen}Teilen</button>
    <button class="k" data-a="erledigteWeg" ${erl.length ? '' : 'disabled'}>${I.muell}Erledigte löschen</button></div></div>`;
  const zeile = a => `<div class="eintrag ${a.erledigt ? 'ab' : ''}"><button class="txt" data-a="einkaufHaken" data-id="${a.id}"><span class="haken"></span><span>${esc(a.text)}</span></button>
    <button class="k rund" style="border:0;background:none;color:var(--sub)" data-a="einkaufWeg" data-id="${a.id}" aria-label="Löschen">${I.x}</button></div>`;
  $('#inhalt').innerHTML = `<form class="suche" id="neuartikel"><input type="text" id="artikel" placeholder="Artikel hinzufügen …" autocomplete="off" aria-label="Neuer Artikel"><button class="k haupt" type="submit">${I.plus}Hinzufügen</button></form>
    ${!S.einkauf.length ? `<div class="leer">${I.korb}<h2>Die Einkaufsliste ist leer</h2><p>Zutaten kannst du direkt im Rezept oder im Wochenplan hinzufügen.</p></div>` : ''}
    ${offen.length ? `<div class="liste"><h3>Noch zu kaufen (${offen.length})</h3>${offen.map(zeile).join('')}</div>` : ''}
    ${erl.length ? `<div class="liste"><h3>Erledigt</h3>${erl.map(zeile).join('')}</div>` : ''}`;
  $('#neuartikel').onsubmit = async e => {
    e.preventDefault();
    const txt = $('#artikel').value.trim();
    if (!txt) return;
    await artikelDazu([txt]);
    renderEinkauf();
    $('#artikel').focus();
  };
}
async function artikelDazu(liste) {
  for (const text of liste) {
    const a = { id: uid(), text, erledigt: false, erstellt: Date.now() };
    S.einkauf.push(a);
    await DB.speichern('einkauf', a);
  }
}

/* ---------- Formular ---------- */
function formular(r) {
  F = r ? { id: r.id, tags: new Set(r.schlagworte || []), fotoId: r.fotoId || null, titelbildId: r.titelbildId || null, fotoBlob: null, titelBlob: null }
        : { id: null, tags: new Set(), fotoId: null, titelbildId: null, fotoBlob: null, titelBlob: null };
  const v = r || {};
  const tagChips = () => {
    const eigene = [...new Set([...eigeneWorte(), ...F.tags])].filter(w => !ALLE_WORTE.includes(w)).sort();
    return GRUPPEN.map(g => `<div class="gruppe"><span>${g.name}</span><div class="chips">${g.worte.map(w => `<button type="button" class="chip ${F.tags.has(w) ? 'an' : ''}" data-a="formTag" data-w="${esc(w)}">${F.tags.has(w) ? '✓ ' : ''}${esc(w)}</button>`).join('')}</div></div>`).join('')
      + (eigene.length ? `<div class="gruppe"><span>Eigene</span><div class="chips">${eigene.map(w => `<button type="button" class="chip ${F.tags.has(w) ? 'an' : ''}" data-a="formTag" data-w="${esc(w)}">${F.tags.has(w) ? '✓ ' : ''}${esc(w)}</button>`).join('')}</div></div>` : '');
  };
  F.tagChips = tagChips;
  const n = x => x != null ? zahl(x).replace('.', '') : '';
  modal(`<div class="blattkopf"><button class="k" data-a="modalZu">Abbrechen</button><h2>${r ? 'Rezept bearbeiten' : 'Neues Rezept'}</h2><button class="k haupt" data-a="formSpeichern">Speichern</button></div>
  <div class="blattinhalt">
    <div class="abschnitt"><h3>1 · Rezept-Quelle</h3>
      <div class="reihe"><label class="k datei">${I.foto}Rezeptfoto wählen<input type="file" accept="image/*" id="fotoDatei"></label>
        <button type="button" class="k" data-a="formEinfuegen">${I.einfuegen}Text aus Zwischenablage</button></div>
      <div id="fotoVorschau">${F.fotoId ? `<img class="vorschau" src="${bild(F.fotoId)}" alt="Rezeptfoto">` : ''}</div>
      <div id="ocrZeile" class="reihe" style="margin-top:10px">${F.fotoId ? `<button type="button" class="k" data-a="ocr">${I.text}Text automatisch erkennen</button>` : ''}</div>
      <label class="feld" for="rohtext">Rezepttext (eingefügt oder erkannt)</label>
      <textarea id="rohtext" placeholder="Hier den Rezepttext einfügen – z. B. die Beschreibung eines Reels oder Text aus einem Foto."></textarea>
      <div class="reihe" style="margin-top:10px"><button type="button" class="k haupt" data-a="formUebernehmen">In die Felder übernehmen</button></div>
      <p class="klein"><b>Neu:</b> Nach dem Rezeptfoto liest die App den Text von selbst und füllt die Felder aus – bitte danach kurz prüfen.<br><b>Noch genauer:</b> In der Fotos-App Text im Bild lang drücken → „Alles auswählen“ → „Kopieren“, dann hier „Text aus Zwischenablage“. Bei Reels einfach die Beschreibung kopieren.</p>
    </div>
    <div class="abschnitt"><h3>2 · Bild vom Gericht</h3>
      <div class="reihe"><button type="button" class="k" data-a="formSchneiden" ${F.fotoId ? '' : 'disabled'} id="schneidenKnopf">${I.schnitt}Aus dem Rezeptfoto ausschneiden</button>
        <label class="k datei">${I.foto}Eigenes Foto<input type="file" accept="image/*" id="titelDatei"></label></div>
      <div id="titelVorschau">${F.titelbildId ? `<img class="vorschau" src="${bild(F.titelbildId)}" alt="Bild vom Gericht">` : ''}</div>
    </div>
    <div class="abschnitt"><h3>3 · Rezept</h3>
      <label class="feld" for="fTitel">Titel</label><input type="text" id="fTitel" value="${esc(v.titel)}" placeholder="z. B. Omas Apfelkuchen">
      <label class="feld">Schlagworte (mehrere möglich)</label><div id="formTags">${tagChips()}</div>
      <div class="reihe" style="margin-top:6px"><input type="text" id="neuTag" placeholder="Eigenes Schlagwort" style="flex:1"><button type="button" class="k" data-a="formTagNeu">Hinzufügen</button></div>
      <label class="feld" for="fPort">Das Rezept ist für … Portionen</label><input type="number" id="fPort" min="1" max="99" value="${v.portionen || 4}" style="max-width:140px">
      <label class="feld" for="fZut">Zutaten (eine pro Zeile)</label><textarea id="fZut">${esc(v.zutaten)}</textarea>
      <label class="feld" for="fZub">Zubereitung (ein Schritt pro Zeile)</label><textarea id="fZub" style="min-height:180px">${esc(v.zubereitung)}</textarea>
    </div>
    <div class="abschnitt"><h3>4 · Nährwerte pro Portion (optional)</h3>
      <div class="naehr">
        ${[['fKh', 'Kohlenhydrate (g)', v.kohlenhydrate], ['fKcal', 'Kalorien (kcal)', v.kalorien], ['fZu', 'Zucker (g)', v.zucker], ['fFett', 'Fett (g)', v.fett], ['fEi', 'Eiweiß (g)', v.eiweiss]]
          .map(([id, l, w]) => `<div><label class="feld" for="${id}">${l}</label><input type="text" inputmode="decimal" id="${id}" value="${n(w)}"></div>`).join('')}
      </div><p class="klein">Stehen die Nährwerte im Rezepttext, werden sie automatisch übernommen. BE und KE rechnet die App selbst aus.</p>
    </div>
    <div class="abschnitt"><h3>5 · Notizen & Link</h3>
      <label class="feld" for="fNotiz">Meine Notizen</label><textarea id="fNotiz" style="min-height:90px">${esc(v.notizen)}</textarea>
      <label class="feld" for="fLink">Link zum Original (z. B. Reel)</label><input type="url" id="fLink" value="${esc(v.link)}" placeholder="https://…">
    </div>
  </div>`, 'voll');

  $('#fotoDatei').onchange = fotoGewaehlt;
  $('#titelDatei').onchange = async e => {
    const d = e.target.files[0];
    if (!d) return;
    F.titelBlob = await verkleinern(d);
    $('#titelVorschau').innerHTML = `<img class="vorschau" src="${URL.createObjectURL(F.titelBlob)}" alt="Bild vom Gericht">`;
  };
}
async function fotoGewaehlt(e) {
  const d = e.target.files[0];
  if (!d) return;
  F.fotoBlob = await verkleinern(d, 2400);
  $('#fotoVorschau').innerHTML = `<img class="vorschau" src="${URL.createObjectURL(F.fotoBlob)}" alt="Rezeptfoto">`;
  const sk = $('#schneidenKnopf'); if (sk) sk.disabled = false;
  ocrStarten(true);   // Texterkennung startet von selbst
}
function formTextUebernehmen(text) {
  const liste = zeilen(text);
  if (!liste.length) return melden('Kein Text gefunden.');
  const t = aufteilen(liste);
  if (t.titel) $('#fTitel').value = t.titel;
  if (t.zutaten) $('#fZut').value = t.zutaten;
  if (t.zubereitung) $('#fZub').value = t.zubereitung;
  const p = portionenIn(liste);
  if (p) $('#fPort').value = p;
  const nw = naehrwerteIn(liste);
  const setze = (id, w) => { if (w != null) $('#' + id).value = zahl(w); };
  setze('fKh', nw.kohlenhydrate); setze('fKcal', nw.kalorien); setze('fZu', nw.zucker); setze('fFett', nw.fett); setze('fEi', nw.eiweiss);
  const l = linkIn(text);
  if (l && !$('#fLink').value) $('#fLink').value = l;
  melden('Text übernommen – bitte kurz prüfen.');
}
async function formSpeichern() {
  const titel = $('#fTitel').value.trim() || 'Neues Rezept';
  const alt = F.id ? rezept(F.id) : null;
  const r = alt || { id: uid(), erstelltAm: new Date().toISOString(), favorit: false };
  if (F.fotoBlob) { if (r.fotoId) await bildLoeschen(r.fotoId); r.fotoId = await bildSpeichern(F.fotoBlob); }
  if (F.titelBlob) { if (r.titelbildId) await bildLoeschen(r.titelbildId); r.titelbildId = await bildSpeichern(F.titelBlob); }
  const num = id => { const w = wert($('#' + id).value); return w === null ? null : w; };
  Object.assign(r, {
    titel,
    schlagworte: [...ALLE_WORTE.filter(w => F.tags.has(w)), ...[...F.tags].filter(w => !ALLE_WORTE.includes(w)).sort()],
    portionen: Math.max(1, parseInt($('#fPort').value, 10) || 4),
    zutaten: $('#fZut').value.trim(),
    zubereitung: $('#fZub').value.trim(),
    kohlenhydrate: num('fKh'), kalorien: num('fKcal'), zucker: num('fZu'), fett: num('fFett'), eiweiss: num('fEi'),
    notizen: $('#fNotiz').value.trim(),
    link: $('#fLink').value.trim()
  });
  await DB.speichern('rezepte', r);
  if (!alt) S.rezepte.push(r);
  delete S.portionen[r.id];
  modalZu();
  S.tab = 'kochbuch';
  S.rezeptId = r.id;
  render();
  melden('Gespeichert.');
}

/* ---------- Texterkennung (Tesseract, wird nur bei Bedarf geladen) ---------- */
function skriptLaden(src) {
  return new Promise((ok, fehler) => {
    if (document.querySelector(`script[src="${src}"]`)) return ok();
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = fehler;
    document.head.appendChild(s);
  });
}
async function ocrStarten(auto = false) {
  const blob = F.fotoBlob || (F.fotoId ? (await DB.holen('bilder', F.fotoId))?.blob : null);
  if (!blob) return;
  const formular = F;
  const zeile = $('#ocrZeile');
  if (!zeile) return;
  const nochmal = `<button type="button" class="k" data-a="ocr">${I.text}Text erneut erkennen</button>`;
  zeile.innerHTML = '<span style="color:var(--sub)">Texterkennung wird geladen …</span>';
  try {
    await skriptLaden('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');
    const erg = await window.Tesseract.recognize(blob, 'deu', {
      logger: m => { if (m.status === 'recognizing text') zeile.innerHTML = `<span style="color:var(--sub)">Text wird erkannt … ${Math.round(m.progress * 100)} %</span>`; }
    });
    if (F !== formular || !$('#rohtext')) return;        // Formular inzwischen geschlossen
    const text = erg.data.text.trim();
    $('#rohtext').value = text;
    const felderLeer = !$('#fZut').value.trim() && !$('#fZub').value.trim();
    if (auto && felderLeer && text) {
      formTextUebernehmen(text);
      zeile.innerHTML = '<span style="color:var(--sub)">Fertig – die Felder unten sind ausgefüllt. Bitte kurz prüfen.</span>' + nochmal;
    } else {
      zeile.innerHTML = '<span style="color:var(--sub)">Fertig – Text prüfen und „In die Felder übernehmen“ tippen.</span>' + nochmal;
    }
  } catch (e) {
    if (F !== formular || !$('#ocrZeile')) return;
    zeile.innerHTML = '<span style="color:var(--gefahr)">Das hat nicht geklappt (Internet nötig). Tipp: Text in der Fotos-App kopieren und einfügen.</span>' + nochmal;
  }
}

/* ---------- Ausschneiden ---------- */
async function ausschneiden(quelleBlob, fertig) {
  const url = URL.createObjectURL(quelleBlob);
  modal(`<div class="blattkopf"><button class="k" data-a="modalZu">Abbrechen</button><h2>Gericht ausschneiden</h2><button class="k haupt" id="schnittOk" disabled>Übernehmen</button></div>
    <div class="blattinhalt"><p style="text-align:center;color:var(--sub);margin-top:0">Zieh mit dem Finger einen Rahmen um das Gericht.</p>
    <div class="schnitt" id="schnitt"><img src="${url}" alt="Rezeptfoto" draggable="false"><div class="rahmen" id="rahmen" hidden></div></div></div>`, 'voll');
  const feld = $('#schnitt'), rahmen = $('#rahmen'), ok = $('#schnittOk');
  let start = null, sel = null;
  const punkt = e => { const b = feld.getBoundingClientRect(); return { x: Math.min(Math.max(e.clientX - b.left, 0), b.width), y: Math.min(Math.max(e.clientY - b.top, 0), b.height), b }; };
  feld.onpointerdown = e => { feld.setPointerCapture(e.pointerId); start = punkt(e); };
  feld.onpointermove = e => {
    if (!start) return;
    const p = punkt(e);
    sel = { x: Math.min(start.x, p.x), y: Math.min(start.y, p.y), w: Math.abs(p.x - start.x), h: Math.abs(p.y - start.y), bw: p.b.width, bh: p.b.height };
    Object.assign(rahmen.style, { left: sel.x + 'px', top: sel.y + 'px', width: sel.w + 'px', height: sel.h + 'px' });
    rahmen.hidden = sel.w < 4 || sel.h < 4;
    ok.disabled = sel.w < 20 || sel.h < 20;
  };
  feld.onpointerup = () => { start = null; };
  ok.onclick = async () => {
    const img = $('#schnitt img');
    const fx = img.naturalWidth / sel.bw, fy = img.naturalHeight / sel.bh;
    const c = document.createElement('canvas');
    c.width = Math.round(sel.w * fx); c.height = Math.round(sel.h * fy);
    c.getContext('2d').drawImage(img, sel.x * fx, sel.y * fy, c.width, c.height, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.88));
    URL.revokeObjectURL(url);
    await fertig(blob);
  };
}

/* ---------- Sicherung (kompatibel mit der iPad-App) ---------- */
async function sichern() {
  melden('Sicherung wird erstellt …');
  const liste = [];
  for (const r of S.rezepte) {
    const foto = r.fotoId ? (await DB.holen('bilder', r.fotoId))?.blob : null;
    const titel = r.titelbildId ? (await DB.holen('bilder', r.titelbildId))?.blob : null;
    liste.push({
      titel: r.titel, schlagworte: r.schlagworte || [], zutaten: r.zutaten || '', zubereitung: r.zubereitung || '',
      fotoDaten: foto ? await blobZuBase64(foto) : null, titelbildDaten: titel ? await blobZuBase64(titel) : null,
      erstelltAm: (r.erstelltAm || new Date().toISOString()).replace(/\.\d{3}Z$/, 'Z'),
      portionen: r.portionen || 4, notizen: r.notizen || '', link: r.link || '', favorit: !!r.favorit, zuletztGekocht: r.zuletztGekocht || null,
      kohlenhydrate: r.kohlenhydrate ?? null, kalorien: r.kalorien ?? null, zucker: r.zucker ?? null, fett: r.fett ?? null, eiweiss: r.eiweiss ?? null
    });
  }
  const name = `Kochbuch-Sicherung-${heuteIso()}.json`;
  const datei = new File([JSON.stringify(liste)], name, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [datei] })) {
      await navigator.share({ files: [datei], title: name });
      return;
    }
  } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(datei);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
}
async function sicherungLaden(datei) {
  let liste;
  try { liste = JSON.parse(await datei.text()); } catch (e) { return melden('Das ist keine gültige Kochbuch-Sicherung.'); }
  if (!Array.isArray(liste)) return melden('Das ist keine gültige Kochbuch-Sicherung.');
  let n = 0;
  for (const s of liste) {
    const doppelt = S.rezepte.some(r => r.titel === s.titel && Math.abs(new Date(r.erstelltAm) - new Date(s.erstelltAm)) < 2000);
    if (doppelt || !s.titel) continue;
    const r = {
      id: uid(), titel: s.titel, schlagworte: s.schlagworte || [], zutaten: s.zutaten || '', zubereitung: s.zubereitung || '',
      erstelltAm: s.erstelltAm || new Date().toISOString(), portionen: s.portionen || 4, notizen: s.notizen || '', link: s.link || '',
      favorit: !!s.favorit, zuletztGekocht: s.zuletztGekocht || null, kohlenhydrate: s.kohlenhydrate ?? null, kalorien: s.kalorien ?? null, zucker: s.zucker ?? null, fett: s.fett ?? null, eiweiss: s.eiweiss ?? null,
      fotoId: null, titelbildId: null
    };
    try {
      if (s.fotoDaten) r.fotoId = await bildSpeichern(base64ZuBlob(s.fotoDaten));
      if (s.titelbildDaten) r.titelbildId = await bildSpeichern(base64ZuBlob(s.titelbildDaten));
    } catch (e) { /* Bild defekt – Rezept trotzdem übernehmen */ }
    await DB.speichern('rezepte', r);
    S.rezepte.push(r);
    n++;
  }
  render();
  melden(n ? `${n} Rezepte wiederhergestellt.` : 'Alle Rezepte aus der Sicherung sind schon da.');
}

/* ---------- Küchendisplay (über GitHub) ---------- */
async function einstellungSetzen(daten) {
  S.einstellungen = { ...S.einstellungen, ...daten };
  await DB.speichern('einstellungen', { id: 'haupt', ...S.einstellungen });
}
function displayDialog() {
  const e = S.einstellungen;
  modal(`<div class="blattkopf"><button class="k" data-a="modalZu">Schließen</button><h2>Küchendisplay</h2><button class="k haupt" id="dSenden">Jetzt senden</button></div>
  <div class="blattinhalt">
    <div class="abschnitt"><h3>Was passiert hier?</h3><p style="margin:0">Der Essensplan der nächsten 7 Tage wird als kleine Datei <b>kuechendisplay.json</b> in dein GitHub-Projekt gelegt. Das Küchendisplay holt sie sich von dort ab. Deine Rezepte selbst bleiben auf diesem iPad.</p></div>
    <div class="abschnitt"><h3>Einstellungen (einmalig)</h3>
      <label class="feld" for="dBenutzer">GitHub-Benutzername</label><input type="text" id="dBenutzer" value="${esc(e.ghBenutzer)}" autocapitalize="off" autocorrect="off">
      <label class="feld" for="dProjekt">Projekt (Repository)</label><input type="text" id="dProjekt" value="${esc(e.ghProjekt || 'kochbuch')}" autocapitalize="off" autocorrect="off">
      <label class="feld" for="dToken">Zugangsschlüssel (Token)</label><input type="text" id="dToken" value="${esc(e.ghToken)}" autocapitalize="off" autocorrect="off" placeholder="github_pat_…">
      <p class="klein">Den Token erstellt Claude mit dir zusammen. Er bleibt nur auf diesem Gerät gespeichert.</p></div>
    ${e.ghBenutzer ? `<div class="abschnitt"><h3>Adresse für das Display</h3><p style="margin:0;word-break:break-all"><code>https://raw.githubusercontent.com/${esc(e.ghBenutzer)}/${esc(e.ghProjekt || 'kochbuch')}/main/kuechendisplay.json</code></p></div>` : ''}
    <p id="dStatus" style="color:var(--sub)"></p>
  </div>`);
  $('#dSenden').onclick = async () => {
    await einstellungSetzen({ ghBenutzer: $('#dBenutzer').value.trim(), ghProjekt: $('#dProjekt').value.trim() || 'kochbuch', ghToken: $('#dToken').value.trim() });
    $('#dStatus').textContent = 'Wird gesendet …';
    try { await planSenden(); $('#dStatus').textContent = '✓ Gesendet! Das Display zeigt den neuen Plan beim nächsten Aufwachen.'; }
    catch (err) { $('#dStatus').textContent = 'Senden fehlgeschlagen: ' + err.message; }
  };
}
async function planSenden() {
  const e = S.einstellungen;
  if (!e.ghBenutzer || !e.ghToken) throw new Error('Benutzername und Token fehlen.');
  const tage = [...Array(7)].map((_, i) => {
    const d = plusTage(new Date(), i), t = iso(d);
    const name = m => { const x = planEintrag(t, m); return x ? rezept(x.rezeptId).titel : ''; };
    return { datum: t, wochentag: fmt(d, { weekday: 'short' }), mittag: name('Mittag'), abend: name('Abend') };
  });
  const inhalt = JSON.stringify({ aktualisiert: new Date().toISOString(), tage }, null, 1);
  const b64 = btoa(String.fromCharCode(...new TextEncoder().encode(inhalt)));
  const url = `https://api.github.com/repos/${encodeURIComponent(e.ghBenutzer)}/${encodeURIComponent(e.ghProjekt || 'kochbuch')}/contents/kuechendisplay.json`;
  const kopf = { Authorization: `Bearer ${e.ghToken}`, Accept: 'application/vnd.github+json' };
  let sha;
  const vorher = await fetch(url, { headers: kopf });
  if (vorher.ok) sha = (await vorher.json()).sha;
  const antw = await fetch(url, { method: 'PUT', headers: { ...kopf, 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Essensplan aktualisiert', content: b64, ...(sha ? { sha } : {}) }) });
  if (!antw.ok) throw new Error(antw.status === 401 ? 'Token ungültig.' : antw.status === 404 ? 'Projekt nicht gefunden oder Token ohne Schreibrecht.' : `Fehler ${antw.status}`);
}

/* ---------- Drucken & Teilen ---------- */
function rezeptAlsText(r, p) {
  const f = p / Math.max(1, r.portionen || 4);
  return `${r.titel}\n(${p} Portionen)\n\nZutaten:\n${zeilen(r.zutaten).map(z => '• ' + skaliere(z, f)).join('\n')}\n\nZubereitung:\n${schritte(r).map((s, i) => `${i + 1}. ${s}`).join('\n')}${r.notizen ? `\n\nNotizen: ${r.notizen}` : ''}`;
}
function drucken(r) {
  const p = S.portionen[r.id] || r.portionen || 4;
  const f = p / Math.max(1, r.portionen || 4);
  const nw = r.kohlenhydrate != null ? `Pro Portion: ${zahl(r.kohlenhydrate)} g Kohlenhydrate (${zahl(r.kohlenhydrate / 12)} BE / ${zahl(r.kohlenhydrate / 10)} KE)${r.kalorien != null ? ` · ${zahl(r.kalorien)} kcal` : ''}` : '';
  $('#druck').innerHTML = `<h1>${esc(r.titel)}</h1><div class="unter">${p} Portionen${(r.schlagworte || []).length ? ' · ' + esc(r.schlagworte.join(' · ')) : ''}${nw ? '<br>' + esc(nw) : ''}</div>
    ${r.titelbildId ? `<img src="${bild(r.titelbildId)}" alt="">` : ''}
    <div class="zwei"><div><h2>Zutaten</h2><ul>${zeilen(r.zutaten).map(z => `<li>${esc(skaliere(z, f))}</li>`).join('')}</ul></div>
    <div><h2>Zubereitung</h2><ol>${schritte(r).map(s => `<li>${esc(s)}</li>`).join('')}</ol></div></div>
    ${r.notizen ? `<p><i>Notizen: ${esc(r.notizen)}</i></p>` : ''}<p style="font-size:8pt;color:#777">Aus „Mein Kochbuch“</p>`;
  setTimeout(() => {
    try { window.print(); } catch (e) { melden('Drucken ist hier nicht möglich – nutze „Teilen“.'); }
  }, 150);
}

/* ---------- Aktionen ---------- */
const A = {
  tab(t) { S.tab = t.dataset.tab; S.rezeptId = null; render(); scrollTo(0, 0); },
  modalZu() { modalZu(); },
  neu() { formular(null); },
  oeffnen(t) { S.rezeptId = t.dataset.id; render(); scrollTo(0, 0); },
  zurueck() { S.rezeptId = null; render(); },
  filter(t) { const w = t.dataset.w; S.filter.has(w) ? S.filter.delete(w) : S.filter.add(w); renderKochbuch(); },
  fav() { S.nurFav = !S.nurFav; renderKochbuch(); },
  filterReset() { S.filter.clear(); S.nurFav = false; renderKochbuch(); },
  zufall() {
    const liste = gefiltert();
    if (!liste.length) return;
    const zeigen = r => {
      modal(`<div class="blattinhalt" style="text-align:center;padding:26px"><p style="color:var(--sub);font-size:18px;margin:0 0 14px">Wie wär's heute mit …</p>
        <div style="max-width:340px;margin:0 auto 18px">${bildHtml(r.titelbildId)}<h2 style="margin-top:12px">${esc(r.titel)}</h2><p style="color:var(--sub);margin:4px 0 0">${r.favorit ? '♥ Liebling · ' : ''}${esc(seitText(r))}</p></div>
        <div class="reihe" style="justify-content:center"><button class="k" id="nochmal" ${liste.length < 2 ? 'disabled' : ''}>${I.wuerfel}Nochmal würfeln</button>
        <button class="k haupt" id="hin">Rezept öffnen</button><button class="k" data-a="modalZu">Schließen</button></div></div>`, 'klein');
      $('#nochmal').onclick = () => { const andere = liste.filter(x => x.id !== r.id); zeigen(gewichtetWaehlen(andere)); };
      $('#hin').onclick = () => { modalZu(); S.rezeptId = r.id; render(); scrollTo(0, 0); };
    };
    zeigen(gewichtetWaehlen(liste));
  },
  menue() {
    modal(`<div class="blattkopf"><button class="k" data-a="modalZu">Schließen</button><h2>Sichern & Laden</h2><span style="width:90px"></span></div>
      <div class="blattinhalt">
        <div class="abschnitt"><h3>Alle Rezepte sichern</h3><p style="margin:0 0 12px">Speichert alle Rezepte mit Fotos in einer Datei – z. B. in „Dateien“ oder per AirDrop an deinen Mann.</p>
          <button class="k haupt" data-a="sichern">${I.sichern}Sicherung erstellen</button></div>
        <div class="abschnitt"><h3>Sicherung laden</h3><p style="margin:0 0 12px">Funktioniert auch mit der Sicherung aus der iPad-App (Swift Playgrounds). Doppelte Rezepte werden übersprungen.</p>
          <label class="k datei">${I.laden}Datei wählen<input type="file" accept=".json,application/json" id="ladeDatei"></label></div>
        <p class="klein" style="color:var(--sub);font-size:13px">Deine Rezepte liegen nur auf diesem Gerät. Mach ab und zu eine Sicherung.</p>
      </div>`, 'klein');
    $('#ladeDatei').onchange = async e => { const d = e.target.files[0]; if (d) { modalZu(); await sicherungLaden(d); } };
  },
  async sichern() { modalZu(); await sichern(); },
  wasDa() { wasHabeIch(); },
  daOeffnen(t) { modalZu(); S.tab = 'kochbuch'; S.rezeptId = t.dataset.id; render(); scrollTo(0, 0); },
  async gekocht() { await alsGekochtMerken(rezept(S.rezeptId)); renderRezept(); melden('Gemerkt: heute gekocht.'); },
  async gekochtZurueck() { const r = rezept(S.rezeptId); r.zuletztGekocht = r.gekochtVorher || null; r.gekochtVorher = null; await DB.speichern('rezepte', r); renderRezept(); },
  async favorit() { const r = rezept(S.rezeptId); r.favorit = !r.favorit; await DB.speichern('rezepte', r); renderRezept(); },
  portion(t) {
    const r = rezept(S.rezeptId);
    const p = (S.portionen[r.id] || r.portionen || 4) + Number(t.dataset.d);
    S.portionen[r.id] = Math.max(1, p);
    renderRezept();
  },
  haken(t) {
    const id = S.rezeptId, i = Number(t.dataset.i);
    const set = S.abgehakt[id] || (S.abgehakt[id] = new Set());
    set.has(i) ? set.delete(i) : set.add(i);
    renderRezept();
  },
  async aufListe() {
    const r = rezept(S.rezeptId);
    const p = S.portionen[r.id] || r.portionen || 4;
    const f = p / Math.max(1, r.portionen || 4);
    const ab = S.abgehakt[r.id] || new Set();
    const liste = zeilen(r.zutaten).filter((_, i) => !ab.size || ab.has(i)).map(z => skaliere(z, f));
    await artikelDazu(liste);
    S.abgehakt[r.id] = new Set();
    renderRezept();
    melden(`${liste.length} Zutaten stehen auf der Einkaufsliste.`);
  },
  timerStart(t) { timerStarten(t.dataset.name, Number(t.dataset.min)); },
  timerStopp(t) { S.timer = S.timer.filter(x => x.id !== t.dataset.id); renderTimer(); if (K) renderKoch(); },
  timerPlus(t) { const x = S.timer.find(y => y.id === t.dataset.id); if (x) { x.ende = Math.max(x.ende, Date.now()) + 300000; x.fertig = false; } if (K) renderKoch(); renderTimer(); },
  kochmodus() {
    const r = rezept(S.rezeptId);
    audioBereit();
    K = { id: r.id, i: 0, p: S.portionen[r.id] || r.portionen || 4 };
    renderKoch();
    wachHaltenAn();
  },
  kochSchritt(t) {
    const r = rezept(K.id);
    const n = K.i + Number(t.dataset.d);
    if (n >= schritte(r).length) { alsGekochtMerken(r); A.kochZu(); if (S.rezeptId === r.id) renderRezept(); return; }
    K.i = Math.max(0, n);
    renderKoch();
  },
  kochZu() { K = null; renderKoch(); try { wachHalten && wachHalten.release(); } catch (e) { /* egal */ } wachHalten = null; },
  drucken() { drucken(rezept(S.rezeptId)); },
  async teilen() {
    const r = rezept(S.rezeptId);
    const text = rezeptAlsText(r, S.portionen[r.id] || r.portionen || 4);
    try {
      if (navigator.share) { await navigator.share({ title: r.titel, text }); return; }
    } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); melden('Rezept kopiert – jetzt z. B. in WhatsApp einfügen.'); } catch (e) { melden('Teilen ist hier nicht möglich.'); }
  },
  rezeptMenue() {
    const r = rezept(S.rezeptId);
    modal(`<div class="blattkopf"><button class="k" data-a="modalZu">Schließen</button><h2>${esc(r.titel)}</h2><span style="width:90px"></span></div>
      <div class="blattinhalt stapel" style="gap:10px">
        <button class="k" data-a="bearbeiten">${I.stift}Bearbeiten</button>
        ${r.fotoId ? `<button class="k" data-a="detailSchneiden">${I.schnitt}Bild vom Gericht aus dem Rezeptfoto ausschneiden</button>` : ''}
        <label class="k datei">${I.foto}Bild vom Gericht aus der Mediathek<input type="file" accept="image/*" id="detailBild"></label>
        ${r.fotoId ? `<button class="k" data-a="original">${I.foto}Originalfoto ansehen</button>` : ''}
        <button class="k gefahr" data-a="loeschen">${I.muell}Rezept löschen</button>
      </div>`, 'klein');
    $('#detailBild').onchange = async e => {
      const d = e.target.files[0];
      if (!d) return;
      const blob = await verkleinern(d);
      if (r.titelbildId) await bildLoeschen(r.titelbildId);
      r.titelbildId = await bildSpeichern(blob);
      await DB.speichern('rezepte', r);
      modalZu(); renderRezept();
    };
  },
  bearbeiten() { const r = rezept(S.rezeptId); modalZu(); formular(r); },
  async detailSchneiden() {
    const r = rezept(S.rezeptId);
    const quelle = (await DB.holen('bilder', r.fotoId))?.blob;
    if (!quelle) return;
    ausschneiden(quelle, async blob => {
      if (r.titelbildId) await bildLoeschen(r.titelbildId);
      r.titelbildId = await bildSpeichern(blob);
      await DB.speichern('rezepte', r);
      modalZu(); renderRezept();
    });
  },
  original() {
    const r = rezept(S.rezeptId);
    modal(`<div class="blattkopf"><button class="k" data-a="modalZu">Fertig</button><h2>Originalfoto</h2><span style="width:70px"></span></div>
      <div class="blattinhalt"><img src="${bild(r.fotoId)}" alt="Originalfoto" style="margin:0 auto"></div>`, 'voll');
  },
  loeschen() {
    const r = rezept(S.rezeptId);
    fragen('Rezept löschen?', `„${r.titel}“ wird mit allen Fotos endgültig aus deinem Kochbuch entfernt.`, 'Löschen', async () => {
      await bildLoeschen(r.fotoId); await bildLoeschen(r.titelbildId);
      await DB.loeschen('rezepte', r.id);
      for (const e of S.plan.filter(e => e.rezeptId === r.id)) await DB.loeschen('plan', e.id);
      S.plan = S.plan.filter(e => e.rezeptId !== r.id);
      S.rezepte = S.rezepte.filter(x => x.id !== r.id);
      S.rezeptId = null;
      render();
      melden('Rezept gelöscht.');
    });
  },
  // Formular
  formTag(t) { const w = t.dataset.w; F.tags.has(w) ? F.tags.delete(w) : F.tags.add(w); $('#formTags').innerHTML = F.tagChips(); },
  formTagNeu() { const w = $('#neuTag').value.trim(); if (!w) return; F.tags.add(w); $('#neuTag').value = ''; $('#formTags').innerHTML = F.tagChips(); },
  async formEinfuegen() {
    try {
      const text = await navigator.clipboard.readText();
      if (!text) return melden('Die Zwischenablage ist leer.');
      $('#rohtext').value = text;
      formTextUebernehmen(text);
    } catch (e) {
      $('#rohtext').focus();
      melden('Bitte ins Textfeld tippen und „Einfügen“ wählen.');
    }
  },
  formUebernehmen() { formTextUebernehmen($('#rohtext').value); },
  ocr() { ocrStarten(false); },
  async formSchneiden() {
    const quelle = F.fotoBlob || (F.fotoId ? (await DB.holen('bilder', F.fotoId))?.blob : null);
    if (!quelle) return;
    // Formular-Inhalt merken, weil das Ausschneiden das Fenster kurz übernimmt
    const merk = { html: $('#modal').innerHTML, werte: {} };
    document.querySelectorAll('#modal input:not([type=file]), #modal textarea').forEach(x => { if (x.id) merk.werte[x.id] = x.value; });
    const zustand = F;
    ausschneiden(quelle, async blob => {
      F = zustand;
      F.titelBlob = blob;
      $('#modal').innerHTML = merk.html;
      for (const [id, w] of Object.entries(merk.werte)) { const el = document.getElementById(id); if (el) el.value = w; }
      $('#titelVorschau').innerHTML = `<img class="vorschau" src="${URL.createObjectURL(blob)}" alt="Bild vom Gericht">`;
      $('#formTags').innerHTML = F.tagChips();
      // Datei-Felder neu verbinden
      $('#fotoDatei').onchange = fotoGewaehlt;
      $('#titelDatei').onchange = async e => {
        const d = e.target.files[0]; if (!d) return;
        F.titelBlob = await verkleinern(d);
        $('#titelVorschau').innerHTML = `<img class="vorschau" src="${URL.createObjectURL(F.titelBlob)}" alt="Bild vom Gericht">`;
      };
    });
  },
  formSpeichern() { formSpeichern(); },
  // Plan
  woche(t) { const d = Number(t.dataset.d); S.woche = d === 0 ? wochenbeginn(new Date()) : plusTage(S.woche, d); renderPlan(); },
  planWaehlen(t) { rezeptAuswahl(t.dataset.tag, t.dataset.m); },
  planSetzen(t) { planSetzen(t.dataset.id, t.dataset.tag, t.dataset.m); },
  async planWeg(t) { await DB.loeschen('plan', t.dataset.id); S.plan = S.plan.filter(e => e.id !== t.dataset.id); renderPlan(); },
  planOeffnen(t) { S.tab = 'kochbuch'; S.rezeptId = t.dataset.id; render(); scrollTo(0, 0); },
  async wocheneinkauf() {
    const tage = [...Array(7)].map((_, i) => iso(plusTage(S.woche, i)));
    const rz = tage.flatMap(t => MAHLZEITEN.map(m => planEintrag(t, m))).filter(Boolean).map(e => rezept(e.rezeptId));
    const liste = zusammenfassen(rz.flatMap(r => zeilen(r.zutaten)));
    if (!liste.length) return melden('In dieser Woche ist noch nichts geplant.');
    await artikelDazu(liste);
    melden(`${liste.length} Zutaten aus ${rz.length} Gerichten stehen auf der Einkaufsliste.`);
  },
  display() { displayDialog(); },
  // Einkauf
  async einkaufHaken(t) { const a = S.einkauf.find(x => x.id === t.dataset.id); a.erledigt = !a.erledigt; await DB.speichern('einkauf', a); renderEinkauf(); },
  async einkaufWeg(t) { await DB.loeschen('einkauf', t.dataset.id); S.einkauf = S.einkauf.filter(x => x.id !== t.dataset.id); renderEinkauf(); },
  async erledigteWeg() { for (const a of S.einkauf.filter(x => x.erledigt)) await DB.loeschen('einkauf', a.id); S.einkauf = S.einkauf.filter(x => !x.erledigt); renderEinkauf(); },
  async einkaufTeilen() {
    const text = 'Einkaufsliste:\n' + S.einkauf.filter(a => !a.erledigt).map(a => '• ' + a.text).join('\n');
    try { if (navigator.share) { await navigator.share({ title: 'Einkaufsliste', text }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); melden('Liste kopiert.'); } catch (e) { melden('Teilen ist hier nicht möglich.'); }
  }
};

document.addEventListener('click', e => {
  const t = e.target.closest('[data-a]');
  if (!t || t.disabled) return;
  const f = A[t.dataset.a];
  if (f) { e.preventDefault(); f(t, e); }
});
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') modalZu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (K) A.kochZu(); else modalZu(); } });
document.addEventListener('visibilitychange', () => { if (K && document.visibilityState === 'visible') wachHaltenAn(); });

/* ---------- Start ---------- */
(async () => {
  try {
    await DB.oeffnen();
    const [rz, pl, ek, bi, ei] = await Promise.all(['rezepte', 'plan', 'einkauf', 'bilder', 'einstellungen'].map(s => DB.alle(s)));
    S.rezepte = rz; S.plan = pl; S.einkauf = ek;
    for (const b of bi) S.bildUrl.set(b.id, URL.createObjectURL(b.blob));
    S.einstellungen = (ei.find(x => x.id === 'haupt')) || {};
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  } catch (e) {
    $('#inhalt').innerHTML = `<div class="leer"><h2>Speicher nicht verfügbar</h2><p>Dieser Browser erlaubt hier keine Speicherung. Öffne die Webapp in Safari oder über das Symbol auf dem Home-Bildschirm.</p></div>`;
    return;
  }
  render();
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();

}
