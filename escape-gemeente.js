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
let poll = null, tik = null;
let scherm = 'start';

try { const o = JSON.parse(store.get(KEY) || 'null'); if (o && o.tok) tok = o.tok; } catch (e) { /* geen opslag */ }
function bewaar() { store.set(KEY, JSON.stringify({ tok })); }

function head() { return '<header class="top"><div class="brand">Gemeentehuis op slot</div><div class="sub">Escape room · werk samen in je team</div></header>'; }
function render(h) { app.innerHTML = head() + h; }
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
  if (kamer >= E.kamers.length) return 'klaar';
  if (ps.status === 'klaar' || resterend() <= 0) return 'tijd';
  return 'spel';
}

function stop() { clearInterval(poll); clearInterval(tik); poll = tik = null; }
function begin() {
  stop();
  poll = setInterval(haalStatus, 2500);
  tik = setInterval(() => {
    const t = document.getElementById('klok');
    if (t) t.textContent = mmss(resterend());
    if (scherm === 'spel' && resterend() <= 0) { scherm = bepaal(); teken(); }
  }, 500);
}

/* ---------- Startscherm ---------- */
function start(fout) {
  scherm = 'start';
  render(`<main class="card" style="max-width:480px"><h1>Doe mee met de escape room</h1>
    <p>Jullie zitten opgesloten in het gemeentehuis. Los zes puzzels op om eruit te komen. Je hebt 20 minuten. Werk in je team op één laptop.</p>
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
    blokken += `<div class="es-blok ${c}" title="${esc(E.kamers[i].titel)}">${i < kamer ? esc(E.code[i]) : i + 1}</div>`;
  }
  return `<div class="es-top"><div class="es-team">${esc(ps.naam)}</div><div class="es-blokken">${blokken}</div><div class="es-klok" id="klok">${mmss(resterend())}</div></div>`;
}

function spel() {
  const k = E.kamers[kamer];
  let binnen = '';
  if (k.type === 'koppel') binnen = tKoppel(k);
  else if (k.type === 'volgorde') binnen = tVolgorde(k);
  else if (k.type === 'fouten') binnen = tFouten(k);
  else binnen = tMeerkeuze(k);
  const hint = kfout >= 2
    ? (hintOpen ? `<div class="es-hint">${esc(k.hint)}</div>` : '<button class="btn ghost small" data-a="hint" type="button">Ik wil een tip</button>')
    : '';
  render(`<main class="es-wrap">${balk()}
    <section class="card es-kamer"><div class="es-kop"><span class="es-nr">${kamer + 1}</span><h2>${esc(k.titel)}</h2></div>
    <p class="es-verhaal">${esc(k.verhaal)}</p>${binnen}
    <div class="es-acties"><button class="btn" data-a="check" type="button">Probeer de deur te openen</button>${hint}</div>
    <p class="es-msg" role="alert">${msg}</p></section></main>`);
  msg = '';
}

function tKoppel(k) {
  const rij = k.items.map((it, i) => {
    const gekozen = ui.k && ui.k[i] !== undefined ? ui.k[i] : '';
    const cl = ui.res && ui.res[i] === true ? ' goed' : (ui.res && ui.res[i] === false ? ' fout' : '');
    const opt = '<option value="">Kies...</option>' + k.opties.map((o, j) => `<option value="${j}"${String(gekozen) === String(j) ? ' selected' : ''}>${esc(o)}</option>`).join('');
    return `<div class="es-rij${cl}"><label for="k${i}">${esc(it[0])}</label><select id="k${i}" data-k="${i}">${opt}</select></div>`;
  }).join('');
  return `<div class="es-koppel">${rij}</div>`;
}

function tVolgorde(k) {
  if (!ui.v) ui.v = k.start.slice();
  const rij = ui.v.map((idx, pos) => {
    const cl = ui.res && ui.res[pos] === true ? ' goed' : (ui.res && ui.res[pos] === false ? ' fout' : '');
    return `<div class="es-vrij${cl}"><span class="es-vn">${pos + 1}</span><span class="es-vt">${esc(k.items[idx])}</span>
      <button class="es-pijl" data-up="${pos}" type="button" aria-label="Naar boven" ${pos === 0 ? 'disabled' : ''}>▲</button>
      <button class="es-pijl" data-down="${pos}" type="button" aria-label="Naar beneden" ${pos === ui.v.length - 1 ? 'disabled' : ''}>▼</button></div>`;
  }).join('');
  return `<div class="es-volgorde">${rij}</div>`;
}

function tFouten(k) {
  if (!ui.f) ui.f = {};
  let g = 0, f = 0;
  const html = k.tekst.map(d => {
    if (typeof d === 'string') {
      return d.split(' ').filter(Boolean).map(w => {
        const id = 'g' + (g++);
        return `<button class="es-w klik${ui.f[id] ? ' aan' : ''}" data-f="${id}" type="button">${esc(w)}</button>`;
      }).join(' ');
    }
    const id = 'f' + (f++);
    return `<button class="es-w klik${ui.f[id] ? ' aan' : ''}" data-f="${id}" type="button">${esc(d[0])}</button>`;
  }).join(' ');
  const aantal = Object.keys(ui.f).filter(x => ui.f[x]).length;
  const gevonden = ui.klaarTekst ? `<ul class="es-verbeter">${k.tekst.filter(d => typeof d !== 'string').map(d => `<li><s>${esc(d[0])}</s> moet zijn: <b>${esc(d[1])}</b></li>`).join('')}</ul>` : '';
  return `<div class="es-krant">${html}</div><p class="es-tel">Aangeklikt: ${aantal} van 4</p>${gevonden}`;
}

function tMeerkeuze(k) {
  if (!ui.m) ui.m = {};
  return k.vragen.map((q, i) => {
    const opts = q.o.map((o, j) => {
      const aan = ui.m[i] === j;
      const cl = ui.res && ui.res[i] !== undefined ? (aan ? (ui.res[i] ? ' goed' : ' fout') : '') : (aan ? ' aan' : '');
      return `<button class="es-opt${cl}" data-m="${i}:${j}" type="button"><span class="let">${'ABCD'[j]}</span>${esc(o)}</button>`;
    }).join('');
    return `<div class="es-q"><p class="es-qv">${i + 1}. ${esc(q.v)}</p><div class="es-opts">${opts}</div></div>`;
  }).join('');
}

/* ---------- Controleren ---------- */
function controleer() {
  const k = E.kamers[kamer];
  let goed = false, aantal = 0, totaal = 0;
  if (k.type === 'koppel') {
    ui.k = ui.k || {};
    totaal = k.items.length;
    ui.res = k.items.map((it, i) => ui.k[i] !== undefined && ui.k[i] !== '' && Number(ui.k[i]) === it[1]);
    aantal = ui.res.filter(Boolean).length;
    if (Object.keys(ui.k).filter(i => ui.k[i] !== '').length < totaal) { msg = 'Kies bij elke zin een antwoord.'; ui.res = null; return teken(); }
    goed = aantal === totaal;
  } else if (k.type === 'volgorde') {
    totaal = k.items.length;
    ui.res = ui.v.map((idx, pos) => idx === pos);
    aantal = ui.res.filter(Boolean).length;
    goed = aantal === totaal;
  } else if (k.type === 'fouten') {
    totaal = 4;
    const aan = Object.keys(ui.f).filter(x => ui.f[x]);
    const juist = aan.filter(x => x[0] === 'f').length;
    if (aan.length !== 4) { msg = 'Klik precies vier woorden aan. Nu zijn het er ' + aan.length + '.'; return teken(); }
    aantal = juist;
    goed = juist === 4;
    if (goed) ui.klaarTekst = true;
  } else {
    totaal = k.vragen.length;
    if (Object.keys(ui.m).length < totaal) { msg = 'Beantwoord alle vier de vragen.'; return teken(); }
    ui.res = k.vragen.map((q, i) => ui.m[i] === q.j);
    aantal = ui.res.filter(Boolean).length;
    goed = aantal === totaal;
  }
  if (goed) return open();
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
  render(`<main class="es-wrap">${balk()}<section class="card es-open"><h2>De deur gaat open</h2>
    ${k.type === 'fouten' ? tFouten(k) : ''}
    <p>Je vindt een cijfer op de deurpost:</p><div class="es-cijfer">${esc(E.code[nr])}</div>
    <button class="btn" data-a="verder" type="button">${laatste ? 'Naar buiten' : 'Naar de volgende kamer'}</button></section></main>`);
  kamer = nr + 1; kfout = 0; hintOpen = false; ui = {};
  meld();
}

function meld() { rpc('escape_progress', { p_token: tok, p_kamer: kamer, p_fouten: fouten, p_hints: hints }); }

function klaar() {
  stop();
  const s = ps && ps.klaar_s != null ? mmss(ps.klaar_s) : mmss(E.duur - resterend());
  render(`<main class="card es-eind"><h1>Jullie zijn eruit!</h1>
    <p>Team <b>${esc(ps.naam)}</b> heeft alle zes deuren geopend.</p>
    <div class="es-code">${E.code.map(c => `<span>${esc(c)}</span>`).join('')}</div>
    <p>Tijd: <b>${s}</b>. Aantal foute pogingen: <b>${fouten}</b>. Gebruikte tips: <b>${hints}</b>.</p>
    <p>Kijk op het digibord hoe de andere teams het doen.</p></main>`);
}

function tijd() {
  stop();
  render(`<main class="card es-eind"><h1>De tijd is om</h1>
    <p>Team <b>${esc(ps ? ps.naam : '')}</b> heeft ${kamer} van de ${E.kamers.length} deuren geopend.</p>
    <p>Kijk op het digibord. Daarna maken jullie de toets.</p></main>`);
}

/* ---------- Klikken ---------- */
app.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const a = b.dataset.a;
  if (a === 'check') { if (scherm === 'spel') controleer(); return; }
  if (a === 'hint') { hintOpen = true; hints++; meld(); return spel(); }
  if (a === 'verder') { scherm = bepaal(); return teken(); }
  if (b.dataset.up !== undefined && scherm === 'spel') {
    const p = Number(b.dataset.up); ui.res = null;
    [ui.v[p - 1], ui.v[p]] = [ui.v[p], ui.v[p - 1]]; return spel();
  }
  if (b.dataset.down !== undefined && scherm === 'spel') {
    const p = Number(b.dataset.down); ui.res = null;
    [ui.v[p + 1], ui.v[p]] = [ui.v[p], ui.v[p + 1]]; return spel();
  }
  if (b.dataset.f !== undefined && scherm === 'spel') {
    ui.f[b.dataset.f] = !ui.f[b.dataset.f]; return spel();
  }
  if (b.dataset.m !== undefined && scherm === 'spel') {
    const [i, j] = b.dataset.m.split(':').map(Number);
    ui.m[i] = j; ui.res = null; return spel();
  }
});
app.addEventListener('change', e => {
  const s = e.target.closest('select[data-k]');
  if (!s || scherm !== 'spel') return;
  ui.k = ui.k || {}; ui.k[s.dataset.k] = s.value; ui.res = null;
  spel();
  const n = document.getElementById('k' + s.dataset.k); if (n) n.focus();
});

(async function init() {
  if (!tok) return start();
  await haalStatus();
  if (!ps) return start();
  begin();
  scherm = bepaal();
  teken();
})();
