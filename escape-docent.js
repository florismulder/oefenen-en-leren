/* Digibord en bediening voor de escape room Gemeentehuis. Alleen met het docentwachtwoord. */
const app = document.getElementById('app');
const E = window.ESCAPE;
let pw = null, game = null, st = null, offset = 0, poll = null, tik = null;
try { pw = sessionStorage.getItem('escape_docent'); game = sessionStorage.getItem('escape_game'); } catch (e) { /* geen opslag */ }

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
    <button class="btn ghost" id="weg" type="button">Verwijder</button></div>`);
  document.getElementById('go').onclick = () => actie('start');
  document.getElementById('weg').onclick = () => actie('verwijder');
}

function tabel() {
  const bezig = st.status === 'bezig' && rest() > 0;
  const rijen = st.teams.map((t, i) => {
    const bl = E.kamers.map((k, j) => `<span class="eb-b${j < t.kamer ? ' vol' : ''}"></span>`).join('');
    const kl = t.kamer >= E.kamers.length;
    return `<tr class="${kl ? 'eb-klaar' : ''}"><td class="num">${i + 1}</td><td>${esc(t.naam)}</td><td><span class="eb-bl">${bl}</span></td>
      <td class="num">${kl ? (t.klaar_s != null ? mmss(t.klaar_s) : 'klaar') : '-'}</td><td class="num">${t.fouten}</td><td class="num">${t.hints}</td></tr>`;
  }).join('');
  render(`<div class="eb-klok" id="klok">${bezig ? mmss(rest()) : (st.status === 'klaar' || rest() <= 0 ? 'Tijd is om' : '')}</div>
    <table class="eb-tabel"><thead><tr><th></th><th>Team</th><th>Deuren</th><th style="text-align:center">Eindtijd</th><th style="text-align:center">Fouten</th><th style="text-align:center">Tips</th></tr></thead><tbody>${rijen}</tbody></table>
    <div class="eb-uit">${st.status === 'bezig' ? '<button class="btn ghost" id="stop" type="button">Stop de escape room</button>' : '<button class="btn" id="nw" type="button">Nieuwe escape room</button>'}</div>`);
  const s = document.getElementById('stop'); if (s) s.onclick = () => actie('stop');
  const n = document.getElementById('nw'); if (n) n.onclick = async () => { await rpc('escape_host_action', { p_password: pw, p_game: game, p_actie: 'verwijder' }); game = null; bewaar(); nieuw(); };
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
