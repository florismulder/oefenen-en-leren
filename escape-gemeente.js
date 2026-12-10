/* Escape room Gemeentehuis op slot: scherm voor het team (laptop). */
const app = document.getElementById('app');
const E = window.ESCAPE;
const KEY = 'escape_gemeente_v1';
let tok = null;
let ps = null;            // laatste status van de server
let offset = 0;           // server minus eigen klok, in ms
let kamer = 0;            // aantal opgeloste kamers
let fouten = 0;
let hints = 0;
let kfout = 0;            // fouten in de huidige kamer
let hintOpen = false;
let ui = {};              // keuzes in de huidige kamer
let msg = '';
let msgOk = false;
let slotOpen = false;   // laatste slot (code) is geopend
let poll = null, tik = null;
let scherm = 'start';

try { const o = JSON.parse(store.get(KEY) || 'null'); if (o && o.tok) tok = o.tok; } catch (e) { /* geen opslag */ }
function bewaar() { store.set(KEY, JSON.stringify({ tok })); }

function head() { return '<header class="top"><div class="brand">Gemeentehuis op slot</div><div class="sub">Escape room · werk samen in je team</div></header>'; }
function render(h) { app.classList.remove('es-breed'); app.innerHTML = head() + h; }
function rendeSpel(h) { app.innerHTML = head() + h; app.classList.add('es-breed'); }
const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

function resterend() {
  if (!ps || !ps.start_at) return E.duur;
  const nu = Date.now() + offset;
  return E.duur - (nu - Date.parse(ps.start_at)) / 1000;
}

async function haalStatus() {
  const r = await rpc('escape_player_state', { p_token: tok });
  if (r.error === 'verwijderd') { tok = null; store.del(KEY); stop(); return start(); }
  if (r.error) return;
  ps = r;
  offset = Date.parse(r.nu) - Date.now();
  // voortgang uit de server overnemen als de pagina is herladen
  if (r.kamer >= E.kamers.length) slotOpen = true;
  if (r.kamer > kamer) { kamer = r.kamer; ui = {}; kfout = 0; hintOpen = false; }
  fouten = Math.max(fouten, r.fouten || 0);
  hints = Math.max(hints, r.hints || 0);
  if (scherm === 'open') return;
  const nieuw = bepaal();
  if (nieuw !== scherm) { scherm = nieuw; teken(); }
}

function bepaal() {
  if (!ps) return 'start';
  if (ps.status === 'lobby') return 'lobby';
  if (kamer >= E.kamers.length && slotOpen) return 'klaar';
  if (ps.status === 'klaar' || resterend() <= 0) return 'tijd';
  return kamer >= E.kamers.length ? 'slot' : 'spel';
}

function stop() { clearInterval(poll); clearInterval(tik); poll = tik = null; }
function begin() {
  stop();
  poll = setInterval(haalStatus, 1500);
  if (!window.__esLuister) {
    window.__esLuister = true;
    document.addEventListener('visibilitychange', () => { if (!document.hidden) haalStatus(); });
    window.addEventListener('focus', haalStatus);
    window.addEventListener('online', haalStatus);
  }
  tik = setInterval(() => {
    const t = document.getElementById('klok');
    if (t) { t.textContent = mmss(resterend()); t.classList.toggle('laag', resterend() <= 120); }
    if ((scherm === 'spel' || scherm === 'slot') && resterend() <= 0) { scherm = bepaal(); teken(); }
  }, 500);
}

/* ---------- Startscherm ---------- */
function start(fout) {
  scherm = 'start';
  render(`<main class="card" style="max-width:480px"><h1>Doe mee met de escape room</h1>
    <p>Jullie zitten opgesloten in het gemeentehuis. Bij elke deur los je een puzzel op en beantwoord je twee toetsvragen. Zo oefenen jullie voor de toets. Je hebt 20 minuten. Werk in je team op één laptop.</p>
    <form id="f"><label for="pin">Code van je docent</label>
    <input id="pin" inputmode="numeric" autocomplete="off" maxlength="4" style="font-size:28px;letter-spacing:6px;text-align:center">
    <label for="naam">Verzin een teamnaam</label>
    <input id="naam" maxlength="24" autocomplete="off" placeholder="Bijvoorbeeld: De Wethouders">
    <button class="btn" type="submit">Naar binnen</button></form>
    <p class="msg" id="msg" role="alert">${esc(fout || '')}</p></main>`);
  document.getElementById('f').onsubmit = async e => {
    e.preventDefault();
    const b = e.target.querySelector('button'); b.disabled = true;
    const r = await rpc('escape_join', { p_pin: document.getElementById('pin').value, p_naam: document.getElementById('naam').value });
    if (r.error) {
      b.disabled = false;
      const t = { onbekende_pin: 'Deze code bestaat niet of de escape room is al afgelopen.', naam_ongeldig: 'Kies een teamnaam van 1 tot 24 tekens.', naam_bezet: 'Deze teamnaam is al in gebruik. Kies een andere.', spel_vol: 'De escape room zit vol.' };
      document.getElementById('msg').textContent = t[r.error] || errText(r.error);
      return;
    }
    tok = r.token; kamer = 0; fouten = 0; hints = 0; kfout = 0; ui = {}; hintOpen = false;
    bewaar();
    await haalStatus();
    begin();
    teken();
  };
  document.getElementById('pin').focus();
}

/* ---------- Tekenen ---------- */
function teken() {
  if (scherm === 'start') return start();
  if (scherm === 'lobby') return lobby();
  if (scherm === 'klaar') return klaar();
  if (scherm === 'tijd') return tijd();
  if (scherm === 'slot') return slot();
  return spel();
}

function lobby() {
  render(`<main class="card es-wacht"><h1>Welkom, ${esc(ps.naam)}</h1>
    <p>Jullie staan voor de deur van het gemeentehuis. Wacht tot de docent de escape room start.</p>
    <div class="es-puls" aria-hidden="true"></div></main>`);
}

function balk() {
  let blokken = '';
  for (let i = 0; i < E.kamers.length; i++) {
    const c = i < kamer ? 'vol' : (i === kamer ? 'nu' : '');
    blokken += `<div class="es-cs ${c}" title="Cijfer ${i + 1}"><span>${i < kamer ? esc(E.code[i]) : '?'}</span></div>`;
  }
  return `<div class="es-top"><div class="es-team">${esc(ps.naam)}</div><div class="es-code-tekst">Code</div><div class="es-blokken">${blokken}</div><div class="es-klok${resterend() <= 120 ? ' laag' : ''}" id="klok">${mmss(resterend())}</div></div>`;
}
const KLEUREN = ['#F59E0B', '#EC4899', '#10B981', '#3B82F6', '#8B5CF6', '#EF4444'];
function confetti(n) {
  let h = '';
  for (let i = 0; i < n; i++) h += `<i style="left:${Math.round(Math.random() * 100)}%;background:${KLEUREN[i % KLEUREN.length]};animation-delay:${(Math.random() * 0.8).toFixed(2)}s;animation-duration:${(1.6 + Math.random() * 1.4).toFixed(2)}s;transform:rotate(${Math.round(Math.random() * 180)}deg)"></i>`;
  return `<div class="es-confetti" aria-hidden="true">${h}</div>`;
}

/* ---------- Het gemeentehuis (doorsnede met pion) ---------- */
/* Zes kamers in een slinger: onder links, onder rechts, midden rechts, midden links, boven links, boven rechts. */
const KW = 224, KH = 130, LX = 28, RX = 308, HX = 280;
const VLOER = [418, 280, 142];            // bovenkant van de kamers per verdieping (onder, midden, boven)
const POS = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 2], [1, 2]];   // [kolom, verdieping] per kamer
const kx = i => POS[i][0] ? RX : LX;
const ky = i => VLOER[POS[i][1]];
const pionXY = i => [kx(i) + KW / 2, ky(i) + 112];
const MEUBEL = {
  deur: '<rect x="20" y="32" width="36" height="32" rx="3" fill="#cfe6ff" stroke="#8a6a3b" stroke-width="3"/><rect x="168" y="32" width="36" height="32" rx="3" fill="#cfe6ff" stroke="#8a6a3b" stroke-width="3"/><rect x="72" y="36" width="80" height="76" rx="3" fill="#1e293b" stroke="#0f172a" stroke-width="3"/><rect x="78" y="42" width="31" height="70" fill="#9ec5f5" opacity=".8"/><rect x="115" y="42" width="31" height="70" fill="#9ec5f5" opacity=".8"/><path d="M84 100l16-34M121 100l16-34" stroke="#fff" stroke-width="3" opacity=".45" stroke-linecap="round"/><path d="M112 36v76" stroke="#0f172a" stroke-width="3"/><rect x="82" y="108" width="60" height="4" rx="2" fill="#475569"/>',
  balie: '<rect x="62" y="8" width="100" height="28" rx="3" fill="#cfe6ff" stroke="#8a6a3b" stroke-width="3"/><rect x="24" y="48" width="176" height="10" rx="3" fill="#8a6a3b"/><rect x="30" y="58" width="164" height="54" rx="3" fill="#b88a4f" stroke="#8a6a3b" stroke-width="3"/><rect x="42" y="68" width="44" height="34" rx="3" fill="#d6a86a" stroke="#8a6a3b" stroke-width="2"/><rect x="90" y="68" width="44" height="34" rx="3" fill="#d6a86a" stroke="#8a6a3b" stroke-width="2"/><rect x="138" y="68" width="44" height="34" rx="3" fill="#d6a86a" stroke="#8a6a3b" stroke-width="2"/><rect x="56" y="82" width="16" height="4" rx="2" fill="#f4d27a"/><rect x="104" y="82" width="16" height="4" rx="2" fill="#f4d27a"/><rect x="152" y="82" width="16" height="4" rx="2" fill="#f4d27a"/><path d="M100 48a12 12 0 0124 0z" fill="#f4d27a" stroke="#b8860b" stroke-width="2"/>',
  kluis: '<rect x="16" y="46" width="58" height="66" rx="5" fill="#64748b" stroke="#334155" stroke-width="3"/><circle cx="45" cy="80" r="15" fill="#cbd5e1" stroke="#334155" stroke-width="3"/><path d="M45 80v-9M45 80l7 4" stroke="#334155" stroke-width="3" stroke-linecap="round"/><rect x="83" y="22" width="58" height="90" rx="5" fill="#475569" stroke="#334155" stroke-width="3"/><circle cx="112" cy="68" r="15" fill="#cbd5e1" stroke="#334155" stroke-width="3"/><path d="M112 68v-9M112 68l7 4" stroke="#334155" stroke-width="3" stroke-linecap="round"/><rect x="150" y="54" width="58" height="58" rx="5" fill="#64748b" stroke="#334155" stroke-width="3"/><circle cx="179" cy="83" r="13" fill="#cbd5e1" stroke="#334155" stroke-width="3"/><path d="M179 83v-8M179 83l6 3" stroke="#334155" stroke-width="3" stroke-linecap="round"/><ellipse cx="112" cy="109" rx="14" ry="3" fill="#f4d27a"/>',
  zaal: '<rect x="8" y="8" width="12" height="104" fill="#e7dfd0" stroke="#8a6a3b" stroke-width="2"/><rect x="204" y="8" width="12" height="104" fill="#e7dfd0" stroke="#8a6a3b" stroke-width="2"/><path d="M80 112V66h64v46z" fill="#b88a4f" stroke="#8a6a3b" stroke-width="3"/><rect x="74" y="60" width="76" height="9" rx="3" fill="#8a6a3b"/><path d="M112 60V30" stroke="#6b7280" stroke-width="3"/><path d="M112 30h26l-6 8 6 8h-26z" fill="#ef4444"/><rect x="30" y="86" width="16" height="26" rx="3" fill="#7c3aed" opacity=".75"/><rect x="52" y="86" width="16" height="26" rx="3" fill="#7c3aed" opacity=".75"/><rect x="156" y="86" width="16" height="26" rx="3" fill="#7c3aed" opacity=".75"/><rect x="178" y="86" width="16" height="26" rx="3" fill="#7c3aed" opacity=".75"/>',
  krant: '<rect x="150" y="24" width="3" height="88" fill="#6b7280"/><path d="M140 24h24l-4 14h-16z" fill="#fde68a" stroke="#b8860b" stroke-width="2"/><rect x="24" y="74" width="120" height="9" rx="3" fill="#8a6a3b"/><rect x="34" y="83" width="7" height="29" fill="#8a6a3b"/><rect x="126" y="83" width="7" height="29" fill="#8a6a3b"/><rect x="40" y="58" width="48" height="16" rx="2" fill="#fffdf5" stroke="#9ca3af" stroke-width="2" transform="rotate(-6 64 66)"/><rect x="72" y="56" width="48" height="18" rx="2" fill="#fffdf5" stroke="#9ca3af" stroke-width="2"/><path d="M78 62h36M78 67h20" stroke="#9ca3af" stroke-width="2"/><rect x="178" y="70" width="26" height="42" rx="3" fill="#fecdd3" stroke="#9f1239" stroke-width="2"/>',
  slot: '<rect x="76" y="6" width="72" height="34" rx="3" fill="#fff7d6" stroke="#8a6a3b" stroke-width="3"/><path d="M88 30l16-14 12 10 14-12" stroke="#b8860b" stroke-width="3" fill="none"/><rect x="36" y="74" width="152" height="38" rx="3" fill="#b88a4f" stroke="#8a6a3b" stroke-width="3"/><rect x="92" y="44" width="40" height="30" rx="5" fill="#f4c542" stroke="#b8860b" stroke-width="3"/><path d="M100 44v-8a12 12 0 0124 0v8" fill="none" stroke="#d4a72c" stroke-width="6" stroke-linecap="round"/><circle cx="112" cy="58" r="4" fill="#92400e"/><path d="M112 60v8" stroke="#92400e" stroke-width="3" stroke-linecap="round"/>'
};
const SLOTJE = '<rect x="-9" y="-4" width="18" height="14" rx="3" fill="#94a3b8"/><path d="M-5 -4v-5a5 5 0 0110 0v5" fill="none" stroke="#94a3b8" stroke-width="3"/>';
const PIONKL = ['#FF00E7', '#2563eb', '#16a34a', '#f59e0b', '#7c3aed', '#dc2626'];
function pionKleur() { let h = 0; const n = (ps && ps.naam) || ''; for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0; return PIONKL[h % PIONKL.length]; }
function pionSvg(i) {
  const [x, y] = pionXY(i);
  const ini = esc(((ps && ps.naam) || '?').trim().charAt(0).toUpperCase());
  return `<g id="pion" style="transform:translate(${x}px,${y}px)"><ellipse cx="0" cy="1" rx="14" ry="4" fill="rgba(0,0,0,.25)"/><g class="pion-lijf"><rect x="-11" y="-30" width="22" height="26" rx="9" fill="${pionKleur()}" stroke="#fff" stroke-width="3"/><circle cx="0" cy="-40" r="10" fill="#fcd9b6" stroke="#fff" stroke-width="3"/><text x="0" y="-12" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" font-family="Arial">${ini}</text></g></g>`;
}
function kamerSvg(i, opgelost, pionIdx) {
  const k = E.kamers[i], x = kx(i), y = ky(i);
  const dicht = i > opgelost, nu = i === opgelost, klaar = i < opgelost;
  const linkser = POS[i][0] === 0;
  const dx = linkser ? x + KW - 16 : x;           // deur aan de kant van de gang
  const ddx = linkser ? dx + 16 : dx;
  const wand = dicht ? '#243044' : `color-mix(in srgb, ${k.kleur} 16%, #fffaf0)`;
  const meub = dicht ? '' : `<g transform="translate(${x},${y})">${MEUBEL[k.icoon] || ''}</g>`;
  const slot = dicht ? `<g transform="translate(${x + KW / 2},${y + 58}) scale(2.4)">${SLOTJE}</g>` : '';
  const kop = `<g transform="translate(${x + 8},${y + 8})"><rect width="${Math.min(KW - 16, 14 + k.titel.length * 6.6)}" height="20" rx="10" fill="${dicht ? '#334155' : k.kleur}"/><text x="10" y="14" font-size="11.5" font-weight="700" fill="#fff" font-family="Arial">${esc(k.titel)}</text></g>`;
  const cijfer = klaar ? `<g transform="translate(${ddx + (linkser ? -2 : 2) - 0},${y + 56})"><circle r="13" fill="#fbbf24" stroke="#b45309" stroke-width="3"/><text y="6" text-anchor="middle" font-size="17" font-weight="900" fill="#78350f" font-family="Arial">${esc(E.code[i])}</text></g>` : '';
  const deur = `<rect x="${dx}" y="${y + 66}" width="16" height="46" rx="2" fill="${klaar ? '#0b1220' : '#1e293b'}" stroke="#0f172a" stroke-width="3"/>${klaar ? '' : `<rect x="${dx + 3}" y="${y + 70}" width="10" height="38" fill="#9ec5f5" opacity=".7"/>`}<circle cx="${dx + 8}" cy="${y + 62}" r="3" fill="${klaar ? '#16a34a' : '#e11d48'}"/>`;
  return `<g class="kk${nu ? ' nu' : ''}${klaar ? ' klaar' : ''}${dicht ? ' dicht' : ''}">
    <rect x="${x}" y="${y}" width="${KW}" height="${KH}" rx="6" fill="${wand}" stroke="${nu ? k.kleur : '#8a6a3b'}" stroke-width="${nu ? 5 : 3}"/>
    ${meub}${slot}<rect x="${x}" y="${y + 112}" width="${KW}" height="${KH - 112}" fill="${dicht ? '#1a2333' : '#9a7448'}"/>${deur}${cijfer}${kop}</g>`;
}
function huisSvg(opgelost, pionIdx) {
  const kamers = E.kamers.map((k, i) => kamerSvg(i, opgelost, pionIdx)).join('');
  /* trap in de gang: van vloer naar vloer */
  const trap = [0, 1].map(v => {
    const yo = VLOER[v] + 112, yb = VLOER[v + 1] + 112;
    return `<path d="M${HX - 24} ${yo} L${HX + 24} ${yb}" stroke="#8a6a3b" stroke-width="12" stroke-linecap="butt"/><path d="M${HX - 24} ${yo} L${HX + 24} ${yb}" stroke="#d6a86a" stroke-width="8" stroke-dasharray="4 7"/>`;
  }).join('');
  return `<svg class="es-huisSvg" viewBox="0 0 560 600" role="img" aria-label="Het gemeentehuis met zes kamers. Jullie team staat in kamer ${Math.min(pionIdx + 1, 6)}.">
    <defs><linearGradient id="hemel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3ff"/><stop offset="1" stop-color="#eaf6ff"/></linearGradient></defs>
    <rect width="560" height="600" rx="18" fill="url(#hemel)"/>
    <circle cx="500" cy="52" r="26" fill="#fde68a"/>
    <g class="wolk"><ellipse cx="90" cy="60" rx="38" ry="12" fill="#fff" opacity=".9"/><ellipse cx="116" cy="52" rx="24" ry="11" fill="#fff" opacity=".9"/></g>
    <rect x="12" y="130" width="536" height="426" rx="10" fill="#d9c9a8" stroke="#8a6a3b" stroke-width="4"/>
    <rect x="252" y="138" width="56" height="418" fill="#efe6d2"/>
    ${trap}
    <path d="M6 134L280 40l274 94z" fill="#9f3a2a" stroke="#6f241a" stroke-width="4" stroke-linejoin="round"/>
    <rect x="214" y="76" width="132" height="26" rx="6" fill="#fff7e6" stroke="#6f241a" stroke-width="3"/><text x="280" y="94" text-anchor="middle" font-size="13" font-weight="800" fill="#6f241a" font-family="Arial">GEMEENTEHUIS</text>
    <path d="M280 40V8" stroke="#6b7280" stroke-width="4"/><path class="vlag" d="M280 8h38l-8 10 8 10h-38z" fill="#FF00E7"/>
    ${kamers}
    <rect x="0" y="556" width="560" height="44" fill="#86c26a"/><rect x="0" y="556" width="560" height="8" fill="#6aa850"/>
    <rect x="${LX + 60}" y="548" width="100" height="10" fill="#c9bda4"/>
    ${pionSvg(pionIdx)}
  </svg>`;
}
function huis(opgelost, pionIdx) { return `<aside class="es-huis">${huisSvg(opgelost, pionIdx)}</aside>`; }
let pionVan = null;
/* Laat de pion lopen: via de gang en de trap naar de volgende kamer */
function looppion(naar) {
  const g = document.getElementById('pion');
  const van = pionVan;
  pionVan = naar;
  if (!g || van === null || van === naar) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [x0, y0] = pionXY(van), [x1, y1] = pionXY(naar);
  const pad = y0 === y1 ? [[x0, y0], [x1, y1]] : (y1 < y0 ? [[x0, y0], [HX - 24, y0], [HX + 24, y1], [x1, y1]] : [[x0, y0], [HX + 24, y0], [HX - 24, y1], [x1, y1]]);
  const fin = `translate(${x1}px,${y1}px)`;
  if (reduce || !g.animate) { g.style.transform = fin; return; }
  const a = g.animate(pad.map(p => ({ transform: `translate(${p[0]}px,${p[1]}px)` })), { duration: 1800, easing: 'ease-in-out', fill: 'forwards' });
  a.onfinish = () => { g.style.transform = fin; a.cancel(); };
}

const ICONEN = {
  deur: '<rect x="18" y="8" width="28" height="48" rx="3"/><path d="M18 56h28M40 33h.01" /><circle cx="39" cy="33" r="1.8" fill="#fff"/>',
  balie: '<rect x="8" y="30" width="48" height="22" rx="3"/><path d="M8 40h48M24 30v-6a8 8 0 0116 0v6M32 20v-4"/>',
  kluis: '<rect x="10" y="12" width="44" height="40" rx="4"/><circle cx="32" cy="32" r="10"/><path d="M32 26v6l4 3M16 52v4M48 52v4"/>',
  zaal: '<path d="M8 26L32 12l24 14M12 26v24M24 26v24M40 26v24M52 26v24M8 52h48"/>',
  krant: '<rect x="12" y="10" width="40" height="44" rx="3"/><path d="M20 20h24M20 28h10M34 28h10M20 36h10M34 36h10M20 44h24"/>',
  slot: '<rect x="14" y="28" width="36" height="26" rx="4"/><path d="M22 28v-8a10 10 0 0120 0v8M32 38v6"/>'
};
function scene(k, i) {
  const st = k.vragen && k.vragen.length ? `<div class="es-stappen"><span class="es-stap${ui.stage === 'vragen' ? '' : ' nu'}">1 Puzzel</span><span class="es-stap${ui.stage === 'vragen' ? ' nu' : ''}">2 Toetsvragen</span></div>` : '';
  const ic = ICONEN[k.icoon] || '';
  return `<div class="es-scene" style="--kc:${k.kleur}"><svg viewBox="0 0 64 64" class="es-ic" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${ic}</svg>
    <div class="es-st"><span class="es-sn">Kamer ${i + 1} van ${E.kamers.length}</span><h2>${esc(k.titel)}</h2>${st}</div></div>`;
}
function norm(s) {
  return String(s || '').toLowerCase().replace(/[-_]/g, ' ').replace(/[.!?,;:"']+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(de|het|een)\s+/, '');
}
const klopt = (typed, lijst) => { const n = norm(typed); return n !== '' && lijst.some(a => norm(a) === n); };
function schud(n) { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function spel() {
  const k = E.kamers[kamer];
  let binnen = '';
  const vs = ui.stage === 'vragen';
  const nieuw = !ui.getoond; ui.getoond = true;
  if (vs) binnen = tToets();
  else if (k.type === 'invul') binnen = tInvul(k);
  else if (k.type === 'sorteer') binnen = tSorteer(k);
  else if (k.type === 'volgorde') binnen = tVolgorde(k);
  else binnen = tFouten(k);
  const hint = kfout >= 2
    ? (hintOpen ? `<div class="es-hint">${esc(vs ? 'Kijk in de reader bij kaart ' + [...new Set(ui.q.map(q => q.k))].join(', ') + '.' : k.hint)}</div>` : '<button class="btn ghost small" data-a="hint" type="button">Ik wil een tip</button>')
    : '';
  const sec = `<section class="card es-kamer kamer-${k.icoon}${nieuw ? ' nieuw' : ''}${ui.vers ? ' vers' : ''}" style="--kc:${k.kleur}">${scene(k, kamer)}
    <p class="es-verhaal">${esc(vs ? 'Het slot heeft vragen zoals in de toets. Beantwoord alle vragen goed. Bij een fout zie je de uitleg.' : k.verhaal)}</p>${binnen}
    <div class="es-acties"><button class="btn" data-a="check" type="button">Probeer de deur te openen</button>${hint}</div>
    <p class="es-msg${msgOk ? ' ok' : ''}" role="alert">${msg}</p></section>`;
  const oud = app.querySelector('.es-game > .es-kamer');
  if (oud && app.dataset.kamerNu === String(kamer)) {
    /* Zelfde kamer: ververs alleen de kaart. Het huis, de klok en de scrollpositie blijven staan. */
    const y = window.scrollY, ae = document.activeElement;
    const sleutel = ae && ae.classList && ae.classList.contains('es-in') ? (ae.dataset.i !== undefined ? '[data-i="' + ae.dataset.i + '"]' : '[data-x="' + ae.dataset.x + '"]') : null;
    const pos = sleutel ? ae.selectionStart : 0;
    oud.outerHTML = sec;
    if (sleutel) { const n = app.querySelector('.es-kamer ' + sleutel); if (n) { n.focus({ preventScroll: true }); try { n.setSelectionRange(pos, pos); } catch (x) { /* geen */ } } }
    window.scrollTo(0, y);
  } else {
    rendeSpel(`<main class="es-wrap">${balk()}<div class="es-game">${huis(kamer, pionVan === null ? kamer : pionVan)}${sec}</div></main>`);
    app.dataset.kamerNu = String(kamer);
    looppion(kamer);
  }
  msg = ''; msgOk = false; ui.vers = false;
}

/* Kamer 1 en 6: zelf typen */
function tInvul(k) {
  ui.t = ui.t || {};
  const rij = k.items.map((it, i) => {
    const cl = ui.res && ui.res[i] === true ? ' goed' : (ui.res && ui.res[i] === false ? ' fout' : '');
    const v = esc(ui.t[i] || '');
    const inp = `<input class="es-in" data-i="${i}" value="${v}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Antwoord ${i + 1}">`;
    if (it.z.includes('___')) {
      const [a, b] = it.z.split('___');
      return `<div class="es-zin${cl}"><span class="es-nm">${i + 1}</span><p>${esc(a)}${inp}${esc(b)}</p></div>`;
    }
    return `<div class="es-zin vraag${cl}"><span class="es-nm">${i + 1}</span><div><p>${esc(it.z)}</p>${inp}</div></div>`;
  }).join('');
  return `<div class="es-invul">${rij}</div>`;
}

/* Kamer 2 en 3: kaartjes in vakken leggen */
function tSorteer(k) {
  if (!ui.pl) { ui.pl = {}; ui.mix = schud(k.items.length); ui.sel = null; }
  const kaart = i => {
    const cl = ui.res && ui.res[i] === true ? ' goed' : (ui.res && ui.res[i] === false ? ' fout' : '');
    return `<div class="es-kaart${ui.sel === i ? ' sel' : ''}${cl}" draggable="true" data-c="${i}">${esc(k.items[i][0])}</div>`;
  };
  const pool = ui.mix.filter(i => ui.pl[i] === undefined).map(kaart).join('');
  const vakken = k.vakken.map((v, j) => {
    const erin = ui.mix.filter(i => ui.pl[i] === j).map(kaart).join('');
    return `<div class="es-vak" data-s="${j}"><div class="es-vt2">${esc(v)}</div><div class="es-vin">${erin || '<span class="es-leeg">Leg hier een kaartje</span>'}</div></div>`;
  }).join('');
  return `<div class="es-sorteer"><div class="es-pool" data-s="pool">${pool || '<span class="es-leeg">Alle kaartjes liggen in een vak</span>'}</div><div class="es-vakken v${k.vakken.length}" data-vorm="${k.vorm || ''}">${vakken}</div></div>`;
}

/* Kamer 4: stappen in volgorde zetten */
function tVolgorde(k) {
  if (!ui.v) ui.v = k.start.slice();
  const rij = ui.v.map((idx, pos) => {
    const cl = ui.res && ui.res[pos] === true ? ' goed' : (ui.res && ui.res[pos] === false ? ' fout' : '');
    return `<div class="es-vrij${cl}" draggable="true" data-p="${pos}"><span class="es-grip" aria-hidden="true">⠿</span><span class="es-vn">${pos + 1}</span><span class="es-vt">${esc(k.items[idx])}</span>
      <button class="es-pijl" data-up="${pos}" type="button" aria-label="Naar boven" ${pos === 0 ? 'disabled' : ''}>▲</button>
      <button class="es-pijl" data-down="${pos}" type="button" aria-label="Naar beneden" ${pos === ui.v.length - 1 ? 'disabled' : ''}>▼</button></div>`;
  }).join('');
  return `<div class="es-volgorde">${rij}</div>`;
}

/* Kamer 5: fouten vinden en verbeteren */
function tFouten(k) {
  if (!ui.f) ui.f = {};
  if (!ui.fx) ui.fx = {};
  let g = 0, f = 0;
  const woorden = {};
  const html = k.tekst.map(d => {
    if (typeof d === 'string') {
      return d.split(' ').filter(Boolean).map(w => {
        const id = 'g' + (g++); woorden[id] = w;
        return `<button class="es-w klik${ui.f[id] ? ' aan' : ''}" data-f="${id}" type="button">${esc(w)}</button>`;
      }).join(' ');
    }
    const id = 'f' + (f++); woorden[id] = d[0];
    return `<button class="es-w klik${ui.f[id] ? ' aan' : ''}" data-f="${id}" type="button">${esc(d[0])}</button>`;
  }).join(' ');
  const aan = Object.keys(woorden).filter(x => ui.f[x]);
  const verbeter = aan.length ? `<div class="es-verb"><p class="es-vh">Wat moet er staan? Typ de verbetering.</p>${aan.map(id => {
    const cl = ui.res && ui.res[id] === true ? ' goed' : (ui.res && ui.res[id] === false ? ' fout' : '');
    return `<label class="es-vrg${cl}"><s>${esc(woorden[id])}</s><span aria-hidden="true">→</span><input class="es-in" data-x="${id}" value="${esc(ui.fx[id] || '')}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Verbetering van ${esc(woorden[id])}"></label>`;
  }).join('')}</div>` : '';
  const gevonden = ui.klaarTekst ? `<ul class="es-verbeter">${k.tekst.filter(d => typeof d !== 'string').map(d => `<li><s>${esc(d[0])}</s> moet zijn: <b>${esc(d[1][0])}</b></li>`).join('')}</ul>` : '';
  return `<div class="es-mast">De Gemeentekrant</div><div class="es-krant">${html}</div><p class="es-tel">Aangeklikt: ${aan.length} van ${f}</p>${verbeter}${gevonden}`;
}

/* Toetsvragen uit de oefenvragen */
function kiesVragen(k) {
  /* Geen vragen over wat een kaart, tabel of de reader zegt. Studenten hoeven dat niet te weten. */
  const bank = (window.OEFENVRAGEN || []).filter(q => !/\bkaart\b|\breader\b|\btabel\b/i.test(q.v));
  const gebruikt = new Set();
  const uit = [];
  (k.vragen || []).forEach(([kaart, t]) => {
    let c = bank.filter(q => q.k === kaart && q.t[0] === t && !gebruikt.has(q));
    if (!c.length) c = bank.filter(q => q.k === kaart && !gebruikt.has(q));
    if (!c.length) return;
    const q = c[Math.floor(Math.random() * c.length)];
    gebruikt.add(q); uit.push(q);
  });
  return uit.map(q => ({ v: q.v, u: q.u, k: q.k, o: schud(q.o.length).map(i => ({ t: q.o[i], goed: i === 0 })) }));
}
function tToets() {
  return ui.q.map((q, i) => {
    const res = ui.qres ? ui.qres[i] : null;
    const opts = q.o.map((o, j) => {
      const aan = ui.qa[i] === j;
      const cl = res === null || res === undefined ? (aan ? ' aan' : '') : (aan ? (res ? ' goed' : ' fout') : '');
      return `<button class="es-opt${cl}" data-m="${i}:${j}" type="button"><span class="let">${'ABCD'[j]}</span>${esc(o.t)}</button>`;
    }).join('');
    const uitleg = res === false ? `<p class="es-uitleg">${esc(q.u)}</p>` : '';
    return `<div class="es-q"><p class="es-qv">${i + 1}. ${esc(q.v)}</p><div class="es-opts">${opts}</div>${uitleg}</div>`;
  }).join('');
}

/* ---------- Controleren ---------- */
function controleer() {
  const k = E.kamers[kamer];
  ui.vers = true;
  let goed = false, aantal = 0, totaal = 0;
  if (ui.stage === 'vragen') {
    totaal = ui.q.length;
    if (Object.keys(ui.qa).length < totaal) { msg = 'Beantwoord alle vragen.'; return teken(); }
    ui.qres = ui.q.map((q, i) => q.o[ui.qa[i]].goed);
    aantal = ui.qres.filter(Boolean).length;
    if (aantal === totaal) return open();
    kfout++; fouten++;
    msg = `Nog niet. ${aantal} van ${totaal} goed. Lees de uitleg en probeer het nog een keer.`;
    meld();
    return teken();
  }
  if (k.type === 'invul') {
    ui.t = ui.t || {};
    totaal = k.items.length;
    if (k.items.some((it, i) => !String(ui.t[i] || '').trim())) { msg = 'Vul bij elke regel een antwoord in.'; ui.res = null; return teken(); }
    ui.res = k.items.map((it, i) => klopt(ui.t[i], it.a));
    aantal = ui.res.filter(Boolean).length;
    goed = aantal === totaal;
  } else if (k.type === 'sorteer') {
    totaal = k.items.length;
    if (Object.keys(ui.pl).length < totaal) { msg = 'Leg eerst alle kaartjes in een vak.'; ui.res = null; return teken(); }
    ui.res = k.items.map((it, i) => ui.pl[i] === it[1]);
    aantal = ui.res.filter(Boolean).length;
    goed = aantal === totaal;
  } else if (k.type === 'volgorde') {
    totaal = k.items.length;
    ui.res = ui.v.map((idx, pos) => idx === pos);
    aantal = ui.res.filter(Boolean).length;
    goed = aantal === totaal;
  } else {
    totaal = k.tekst.filter(d => typeof d !== 'string').length;
    const aan = Object.keys(ui.f).filter(x => ui.f[x]);
    if (aan.length !== totaal) { msg = 'Klik precies ' + totaal + ' plekken aan. Nu zijn het er ' + aan.length + '.'; return teken(); }
    const goedeWoorden = aan.filter(x => x[0] === 'f');
    if (goedeWoorden.length < totaal) { aantal = goedeWoorden.length; ui.res = null; }
    else {
      if (aan.some(x => !String(ui.fx[x] || '').trim())) { msg = 'Typ bij elk woord de verbetering.'; return teken(); }
      const fouten = k.tekst.filter(d => typeof d !== 'string');
      ui.res = {};
      aan.forEach(id => { ui.res[id] = klopt(ui.fx[id], fouten[Number(id.slice(1))][1]); });
      aantal = Object.values(ui.res).filter(Boolean).length;
    }
    goed = aantal === totaal;
    if (goed) ui.klaarTekst = true;
  }
  if (goed) {
    if (k.vragen && k.vragen.length) {
      ui.stage = 'vragen'; ui.q = kiesVragen(k); ui.qa = {}; ui.qres = null; kfout = 0; hintOpen = false;
      msgOk = true;
      msg = 'De puzzel is opgelost. Nu nog ' + ui.q.length + ' toetsvragen om de deur te openen.';
      return teken();
    }
    return open();
  }
  kfout++; fouten++;
  msg = `Nog niet. ${aantal} van ${totaal} goed. Probeer het nog een keer.`;
  meld();
  teken();
}

async function open() {
  scherm = 'open';
  const k = E.kamers[kamer];
  const nr = kamer;
  const laatste = nr === E.kamers.length - 1;
  if (pionVan === null) pionVan = nr;
  rendeSpel(`<main class="es-wrap">${balk()}<div class="es-game">${huis(nr + 1, nr)}<section class="card es-open">${confetti(24)}
    <div class="es-deurplaat" style="--kc:${k.kleur}"><div class="es-post">${esc(E.code[nr])}</div><div class="es-paneel l"></div><div class="es-paneel r"></div><i class="es-led"></i></div><h2>De deur gaat open</h2>
    ${k.type === 'fouten' ? tFouten(k) : ''}
    <p>Je vindt een cijfer op de deurpost. Onthoud het goed.</p>
    <button class="btn" data-a="verder" type="button">${laatste ? 'Naar de uitgang' : 'Naar de volgende kamer'}</button></section></div></main>`);
  kamer = nr + 1; kfout = 0; hintOpen = false; ui = {};
  if (!laatste) meld();   // na de laatste deur wacht nog het slot van de uitgang
}

/* Laatste stap: de zes cijfers invullen op de uitgang */
function slot() {
  scherm = 'slot';
  rendeSpel(`<main class="es-wrap">${balk()}<div class="es-game">${huis(E.kamers.length, E.kamers.length - 1)}
    <section class="card es-kamer es-slot" style="--kc:#14305F"><div class="es-scene"><div class="es-st"><div class="es-sn">Laatste stap</div><h2>De uitgang</h2></div></div>
    <p class="es-verhaal">Alle deuren zijn open. Alleen de uitgang zit nog op slot. Typ de zes cijfers in de goede volgorde.</p>
    <input class="es-in es-uit" id="uitcode" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="000000" aria-label="Code van zes cijfers">
    <div class="es-acties"><button class="btn" data-a="uit" type="button">Open de uitgang</button></div>
    <p class="es-msg" role="alert">${msg}</p></section></div></main>`);
  msg = '';
  const i = document.getElementById('uitcode'); if (i) i.focus({ preventScroll: true });
}
function probeerUit() {
  const i = document.getElementById('uitcode');
  const v = i ? i.value.replace(/\D/g, '') : '';
  if (v.length !== E.code.length) { msg = 'Typ alle ' + E.code.length + ' cijfers.'; return slot(); }
  if (v !== E.code.join('')) { fouten++; msg = 'Nog niet. Kijk goed naar de cijfers bovenin en probeer het nog een keer.'; meld(); return slot(); }
  slotOpen = true; meld(); scherm = 'klaar'; klaarScherm();
}

function meld() { rpc('escape_progress', { p_token: tok, p_kamer: kamer, p_fouten: fouten, p_hints: hints }); }

function klaarScherm() { klaar(); }
function klaar() {
  stop();
  const s = ps && ps.klaar_s != null ? mmss(ps.klaar_s) : mmss(E.duur - resterend());
  render(`<main class="card es-eind">${confetti(40)}<div class="es-trofee" aria-hidden="true">★</div><h1>Jullie zijn eruit!</h1>
    <p>Team <b>${esc(ps.naam)}</b> heeft alle zes deuren geopend.</p>
    <div class="es-code">${E.code.map(c => `<span>${esc(c)}</span>`).join('')}</div>
    <p>Tijd: <b>${s}</b>. Aantal foute pogingen: <b>${fouten}</b>. Gebruikte tips: <b>${hints}</b>.</p>
    <p>Kijk op het digibord hoe de andere teams het doen.</p></main>`);
}

function tijd() {
  stop();
  render(`<main class="card es-eind"><div class="es-trofee tijd" aria-hidden="true">⏰</div><h1>De tijd is om</h1>
    <p>Team <b>${esc(ps ? ps.naam : '')}</b> heeft ${kamer} van de ${E.kamers.length} deuren geopend.</p>
    <p>Kijk op het digibord. Daarna maken jullie de toets.</p></main>`);
}

/* ---------- Klikken, slepen en typen ---------- */
function leg(c, s) {
  const k = E.kamers[kamer];
  ui.res = null;
  if (s === 'pool') { delete ui.pl[c]; ui.sel = null; return spel(); }
  if (k.max) {
    const er = Object.keys(ui.pl).filter(x => ui.pl[x] === s && Number(x) !== c);
    if (er.length >= k.max) er.forEach(x => delete ui.pl[x]);
  }
  ui.pl[c] = s; ui.sel = null; spel();
}
function verplaats(van, naar) {
  if (van === naar || van == null || naar == null) return;
  ui.res = null;
  const [x] = ui.v.splice(van, 1); ui.v.splice(naar, 0, x); spel();
}
let sleep = null;
app.addEventListener('click', async e => {
  const kaart = e.target.closest('.es-kaart');
  if (kaart && scherm === 'spel') {
    const c = Number(kaart.dataset.c);
    if (ui.pl[c] !== undefined) { ui.res = null; delete ui.pl[c]; ui.sel = null; return spel(); }
    ui.sel = ui.sel === c ? null : c; return spel();
  }
  const vak = e.target.closest('[data-s]');
  if (vak && scherm === 'spel' && ui.sel !== null && ui.sel !== undefined) return leg(ui.sel, vak.dataset.s === 'pool' ? 'pool' : Number(vak.dataset.s));
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const a = b.dataset.a;
  if (a === 'check') { if (scherm !== 'spel') return; await haalStatus(); if (scherm === 'spel') controleer(); return; }
  if (a === 'hint') { hintOpen = true; hints++; meld(); return spel(); }
  if (a === 'verder') { scherm = bepaal(); return teken(); }
  if (a === 'uit') { if (scherm === 'slot') probeerUit(); return; }
  if (b.dataset.up !== undefined && scherm === 'spel') { return verplaats(Number(b.dataset.up), Number(b.dataset.up) - 1); }
  if (b.dataset.down !== undefined && scherm === 'spel') { return verplaats(Number(b.dataset.down), Number(b.dataset.down) + 1); }
  if (b.dataset.m !== undefined && scherm === 'spel' && ui.stage === 'vragen') {
    const [i, j] = b.dataset.m.split(':').map(Number);
    ui.qa[i] = j; if (ui.qres) ui.qres[i] = null; return spel();
  }
  if (b.dataset.f !== undefined && scherm === 'spel') {
    ui.f[b.dataset.f] = !ui.f[b.dataset.f]; ui.res = null; return spel();
  }
});
app.addEventListener('input', e => {
  const t = e.target;
  if (scherm !== 'spel' || !t.classList || !t.classList.contains('es-in')) return;
  if (t.dataset.i !== undefined) { ui.t = ui.t || {}; ui.t[t.dataset.i] = t.value; }
  if (t.dataset.x !== undefined) { ui.fx = ui.fx || {}; ui.fx[t.dataset.x] = t.value; }
});
app.addEventListener('keydown', e => {
  if (e.key === 'Enter' && scherm === 'slot') { e.preventDefault(); probeerUit(); return; }
  if (e.key === 'Enter' && scherm === 'spel' && e.target.classList && e.target.classList.contains('es-in')) { e.preventDefault(); controleer(); }
});
app.addEventListener('dragstart', e => {
  const kaart = e.target.closest && e.target.closest('.es-kaart');
  const rij = e.target.closest && e.target.closest('.es-vrij');
  if (kaart) sleep = { soort: 'kaart', id: Number(kaart.dataset.c) };
  else if (rij) sleep = { soort: 'rij', id: Number(rij.dataset.p) };
  else return;
  e.dataTransfer.effectAllowed = 'move';
  try { e.dataTransfer.setData('text/plain', 'x'); } catch (x) { /* oud */ }
});
app.addEventListener('dragover', e => {
  if (!sleep) return;
  if ((sleep.soort === 'kaart' && e.target.closest('[data-s]')) || (sleep.soort === 'rij' && e.target.closest('.es-vrij'))) e.preventDefault();
});
app.addEventListener('drop', e => {
  if (!sleep || scherm !== 'spel') return;
  const s = sleep; sleep = null;
  if (s.soort === 'kaart') {
    const v = e.target.closest('[data-s]'); if (!v) return;
    e.preventDefault(); leg(s.id, v.dataset.s === 'pool' ? 'pool' : Number(v.dataset.s));
  } else {
    const r = e.target.closest('.es-vrij'); if (!r) return;
    e.preventDefault(); verplaats(s.id, Number(r.dataset.p));
  }
});
app.addEventListener('dragend', () => { sleep = null; });

(async function init() {
  if (!tok) return start();
  await haalStatus();
  if (!ps) return start();
  begin();
  scherm = bepaal();
  teken();
})();
