/* Digibord en bediening voor de escape room Gemeentehuis. Alleen met het docentwachtwoord. */
const app = document.getElementById('app');
const E = window.ESCAPE;
let pw = null, game = null, st = null, offset = 0, poll = null, tik = null;
let ctx = null, aan = true, vorig = null, flits = {}, toast = null;
try { pw = sessionStorage.getItem('escape_docent'); game = sessionStorage.getItem('escape_game'); } catch (e) { /* geen opslag */ }
try { aan = sessionStorage.getItem('escape_geluid') !== '0'; } catch (e) { /* geen opslag */ }


/* ---------- Geluid: alleen als een team een kamer afrondt ---------- */
function ontgrendel() {
  try {
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); }
    if (ctx && ctx.state === 'suspended') ctx.resume();
  } catch (e) { /* geen geluid */ }
}
function toon(f, t0, d, soort, vol) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + t0;
  o.type = soort || 'triangle'; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d + 0.05);
}
function speel(soort) {
  if (!aan || !ctx || ctx.state !== 'running') return;
  if (soort === 'klaar') {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => toon(f, i * 0.14, 0.4, 'triangle', 0.28));
    [523.25, 659.25, 783.99, 1046.5].forEach(f => toon(f, 0.7, 1.1, 'sine', 0.16));
    [1046.5, 1318.5, 1568].forEach((f, i) => toon(f, 1.0 + i * 0.12, 0.5, 'triangle', 0.18));
  } else {
    [523.25, 659.25, 783.99].forEach((f, i) => toon(f, i * 0.12, 0.35, 'triangle', 0.26));
    toon(1046.5, 0.38, 0.6, 'sine', 0.2);
  }
}
function geluidTekst() { return aan ? (ctx && ctx.state === 'running' ? 'Geluid: aan' : 'Geluid: klik om te starten') : 'Geluid: uit'; }
function zetGeluidKnop() {
  const b = document.getElementById('snd'); if (!b) return;
  b.onclick = () => {
    const draait = ctx && ctx.state === 'running';
    ontgrendel();
    if (aan && !draait) { setTimeout(() => { b.textContent = geluidTekst(); speel('kamer'); }, 120); return; }
    aan = !aan; try { sessionStorage.setItem('escape_geluid', aan ? '1' : '0'); } catch (e) { /* */ }
    b.textContent = geluidTekst(); if (aan) speel('kamer');
  };
}
document.addEventListener('click', ontgrendel);

/* ---------- Punten ---------- */
function punten(t) {
  let p = t.kamer * 100 - t.fouten * 5 - t.hints * 10;
  if (t.kamer >= E.kamers.length && t.klaar_s != null) p += Math.max(0, Math.round((st.duur_s - t.klaar_s) / 10));
  return Math.max(0, p);
}
/* Wie heeft sinds de vorige keer een kamer afgerond? */
function zoekNieuw() {
  const nu = {}; st.teams.forEach(t => { nu[t.naam] = t.kamer; });
  if (vorig) {
    let kl = null, kamer = null;
    st.teams.forEach(t => {
      if (vorig[t.naam] !== undefined && t.kamer > vorig[t.naam]) {
        flits[t.naam] = Date.now() + 6000;
        if (t.kamer >= E.kamers.length) kl = t; else kamer = t;
      }
    });
    if (kl) { toast = { tekst: kl.naam + ' is eruit!', tot: Date.now() + 6000 }; speel('klaar'); }
    else if (kamer) { toast = { tekst: kamer.naam + ' heeft kamer ' + kamer.kamer + ' geopend', tot: Date.now() + 5000 }; speel('kamer'); }
  }
  vorig = nu;
}

function head() { return '<header class="top"><div class="brand">Escape room Gemeentehuis</div><div class="sub">Digibord · alleen voor de docent</div></header>'; }
function render(h) { app.innerHTML = head() + '<div class="eb">' + h + '</div>'; }
const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function bewaar() { try { if (pw) sessionStorage.setItem('escape_docent', pw); if (game) sessionStorage.setItem('escape_game', game); else sessionStorage.removeItem('escape_game'); } catch (e) { /* */ } }
function rest() { if (!st || !st.start_at) return st ? st.duur_s : E.duur; return st.duur_s - (Date.now() + offset - Date.parse(st.start_at)) / 1000; }

function login(msg) {
  clearInterval(poll); clearInterval(tik);
  render(`<main class="card" style="max-width:420px;margin:0 auto"><h1>Inloggen</h1>
    <form id="f"><label for="pw">Wachtwoord</label><input id="pw" type="password" autocomplete="current-password">
    <button class="btn" type="submit">Inloggen</button></form><p class="msg" id="msg" role="alert">${esc(msg || '')}</p></main>`);
  document.getElementById('f').onsubmit = async e => {
    e.preventDefault();
    pw = document.getElementById('pw').value;
    await laad(true);
  };
  document.getElementById('pw').focus();
}

async function laad(eerste) {
  if (!game) { if (eerste) { bewaar(); } return nieuw(); }
  const r = await rpc('escape_host_state', { p_password: pw, p_game: game });
  if (r.error === 'spel_niet_gevonden') { game = null; bewaar(); return nieuw(); }
  if (r.error) {
    if (eerste || r.error === 'verkeerd_wachtwoord') { pw = null; try { sessionStorage.removeItem('escape_docent'); } catch (e) { /* */ } return login(errText(r.error)); }
    return;
  }
  bewaar();
  zet(r);
  if (!poll) poll = setInterval(() => laad(false), 2000);
  if (!tik) tik = setInterval(() => { const k = document.getElementById('klok'); if (k) k.textContent = mmss(rest()); }, 500);
}

function nieuw() {
  clearInterval(poll); clearInterval(tik); poll = tik = null;
  render(`<main class="card" style="max-width:560px;margin:0 auto;text-align:center"><h1>Escape room starten</h1>
    <p>Je krijgt een code van 4 cijfers voor op het bord. Studenten gaan naar <b>oefenenisleuk.nl/gemeente/escape</b>, vullen de code in en kiezen een teamnaam.</p>
    <button class="btn" id="maak" type="button">Maak een escape room</button><p class="msg" id="msg" role="alert"></p></main>`);
  document.getElementById('maak').onclick = async () => {
    const r = await rpc('escape_start', { p_password: pw });
    if (r.error) { if (r.error === 'verkeerd_wachtwoord') { pw = null; return login(errText(r.error)); } document.getElementById('msg').textContent = errText(r.error); return; }
    game = r.id; bewaar(); await laad(false);
  };
}

function zet(r) {
  st = r;
  offset = Date.parse(r.nu) - Date.now();
  if (st.status === 'bezig' || st.status === 'klaar') zoekNieuw(); else vorig = null;
  teken();
}

function teken() {
  if (st.status === 'lobby') return lobby();
  return tabel();
}

function lobby() {
  const chips = st.teams.map(t => `<span class="eb-chip">${esc(t.naam)}</span>`).join('') || '<p style="font-size:22px;color:var(--muted)">Nog geen teams.</p>';
  render(`<h2 style="text-align:center;font-size:32px;margin:0">Ga naar oefenenisleuk.nl/gemeente/escape</h2>
    <p class="eb-url">en vul deze code in:</p><div class="eb-pin">${esc(st.pin)}</div>
    <div class="eb-teams">${chips}</div>
    <div class="eb-uit"><button class="btn" id="go" type="button" ${st.teams.length ? '' : 'disabled'}>Start (${Math.round(st.duur_s / 60)} minuten)</button>
    <button class="btn ghost" id="snd" type="button">${geluidTekst()}</button>
    <button class="btn ghost" id="weg" type="button">Verwijder</button></div>`);
  zetGeluidKnop();
  document.getElementById('go').onclick = () => { ontgrendel(); actie('start'); };
  document.getElementById('weg').onclick = () => actie('verwijder');
}

function tabel() {
  const bezig = st.status === 'bezig' && rest() > 0;
  const lijst = st.teams.map(t => ({ t, p: punten(t) })).sort((x, y) => y.p - x.p || y.t.kamer - x.t.kamer || x.t.naam.localeCompare(y.t.naam));
  const rijen = lijst.map(({ t, p }, i) => {
    const bl = E.kamers.map((k, j) => `<span class="eb-b${j < t.kamer ? ' vol' : ''}"></span>`).join('');
    const kl = t.kamer >= E.kamers.length;
    const nw = flits[t.naam] && flits[t.naam] > Date.now();
    return `<tr class="${kl ? 'eb-klaar' : ''}${nw ? ' eb-nieuw' : ''}"><td class="num eb-r${i < 3 ? i + 1 : ''}">${i + 1}</td><td>${esc(t.naam)}</td><td><span class="eb-bl">${bl}</span></td>
      <td class="num eb-pt">${p}</td><td class="num">${kl ? (t.klaar_s != null ? mmss(t.klaar_s) : 'klaar') : '-'}</td><td class="num">${t.fouten}</td><td class="num">${t.hints}</td></tr>`;
  }).join('');
  const tst = toast && toast.tot > Date.now() ? `<div class="eb-toast" role="status">${esc(toast.tekst)}</div>` : '';
  render(`${tst}<div class="eb-klok" id="klok">${bezig ? mmss(rest()) : (st.status === 'klaar' || rest() <= 0 ? 'Tijd is om' : '')}</div>
    <table class="eb-tabel"><thead><tr><th></th><th>Team</th><th>Deuren</th><th style="text-align:center">Punten</th><th style="text-align:center">Eindtijd</th><th style="text-align:center">Fouten</th><th style="text-align:center">Tips</th></tr></thead><tbody>${rijen}</tbody></table>
    <p class="eb-uitleg">Punten: 100 per kamer. 5 punten eraf per fout en 10 per tip. Wie eruit is, krijgt bonuspunten voor de tijd die over is.</p>
    <div class="eb-uit">${st.status === 'bezig' ? '<button class="btn ghost" id="stop" type="button">Stop de escape room</button>' : '<button class="btn" id="nw" type="button">Nieuwe escape room</button>'}<button class="btn ghost" id="snd" type="button">${geluidTekst()}</button></div>`);
  zetGeluidKnop();
  const s = document.getElementById('stop'); if (s) s.onclick = () => actie('stop');
  const n = document.getElementById('nw'); if (n) n.onclick = async () => { await rpc('escape_host_action', { p_password: pw, p_game: game, p_actie: 'verwijder' }); game = null; vorig = null; bewaar(); nieuw(); };
}

async function actie(a) {
  const r = await rpc('escape_host_action', { p_password: pw, p_game: game, p_actie: a });
  if (r.error) return;
  if (a === 'verwijder') { game = null; bewaar(); return nieuw(); }
  zet(r);
}

(async function init() {
  if (!pw) return login();
  await laad(true);
})();
