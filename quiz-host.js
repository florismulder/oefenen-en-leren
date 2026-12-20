/* Live quiz: scherm voor het digibord (host) */
const app = document.getElementById('app');
const $ = s => app.querySelector(s);
const LETTERS = ['A', 'B', 'C', 'D'];
const AVATARS = Object.values(ANIMALS);
const spelId = new URLSearchParams(location.search).get('spel');
let pw = null;
try { pw = sessionStorage.getItem('woii_docent'); } catch (e) {}

let st = null;
function beheerUrl() {
  const s = st && st.game && st.game.soort;
  return s === 'woordwolk' ? '/woordwolk-docent' : s === 'peiling' ? '/peiling-docent' : '/quiz-docent';
}
let rcvAt = 0;
let poll = null;
let tick = null;
let busy = false;
let lastKey = '';
let lastSpelers = '';
let bezig = false;
let revealGepland = false;
let timeOmGespeeld = false;
let gestart = false;
let aftellen = false;
const AFTEL_SEC = 3;

const KERR = {
  spel_niet_gevonden: 'Dit spel bestaat niet meer. Start een nieuw spel op de beheerpagina.',
  geen_spelers: 'Er doet nog niemand mee.',
  te_veel_pogingen: 'Te veel pogingen. Wacht even.',
  verkeerd_wachtwoord: 'Verkeerd wachtwoord.'
};
function kerr(c) { return KERR[c] || errText(c); }

function setThema(t) {
  document.body.dataset.kq = ['koude_oorlog', 'woii', 'politiek', 'neutraal'].indexOf(t) >= 0 ? t : 'neutraal';
}
function render(html) { app.innerHTML = html; window.scrollTo(0, 0); }
function pinMooi(p) { return String(p).replace(/(\d{3})(\d{3})/, '$1 $2'); }

/* ---------- Begin: inloggen en geluid ---------- */
function viewFout(tekst) {
  render(`<div class="kqh-start-overlay"><div class="card"><h1>Live quiz</h1><p>${esc(tekst)}</p><a class="btn" href="${beheerUrl()}">Naar de beheerpagina</a></div></div>`);
}
function viewLogin(msg) {
  render(`<div class="kqh-start-overlay"><form class="card" id="f"><h1>Inloggen</h1>
    <label for="pw">Wachtwoord docent</label><input id="pw" type="password" autocomplete="current-password">
    <button class="btn" type="submit">Inloggen</button><p class="msg" id="msg" role="alert">${esc(msg || '')}</p></form></div>`);
  $('#pw').focus();
  $('#f').onsubmit = async e => {
    e.preventDefault();
    const p = $('#pw').value;
    const r = await rpc('kq_host_state', { p_password: p, p_game: spelId });
    if (r.error) { $('#msg').textContent = kerr(r.error); return; }
    pw = p;
    try { sessionStorage.setItem('woii_docent', pw); } catch (e2) {}
    if (r.game && r.game.soort !== 'quiz') { begin(false); return; }
    viewStart();
  };
}
function viewStart() {
  render(`<div class="kqh-start-overlay"><div class="card"><h1>Klaar om te beginnen</h1>
    <p>Kies of het geluid aan staat. Zet de speakers van het scherm aan.</p>
    <button class="btn" id="mt" type="button">Start met geluid</button>
    <button class="btn ghost" id="zt" type="button">Start zonder geluid</button></div></div>`);
  $('#mt').onclick = () => begin(true);
  $('#zt').onclick = () => begin(false);
}
function begin(geluid) {
  KQAudio.zet(geluid);
  gestart = true;
  refresh(true);
  poll = setInterval(() => refresh(false), 1000);
  tick = setInterval(onTick, 100);
}

/* ---------- Ophalen en acties ---------- */
async function refresh(eerste) {
  if (busy || bezig) return;
  busy = true;
  const r = await rpc('kq_host_state', { p_password: pw, p_game: spelId });
  busy = false;
  if (r.error === 'netwerk' || r.error === 'serverfout') return;
  if (r.error) {
    if (r.error === 'verkeerd_wachtwoord') { try { sessionStorage.removeItem('woii_docent'); } catch (e) {} pw = null; stopLussen(); viewLogin(kerr(r.error)); return; }
    stopLussen(); viewFout(kerr(r.error)); return;
  }
  neem(r);
}
function stopLussen() {
  if (poll) { clearInterval(poll); poll = null; }
  if (tick) { clearInterval(tick); tick = null; }
  KQAudio.stopAlles();
}
async function actie(naam) {
  if (bezig) return;
  bezig = true;
  const r = await rpc('kq_host_action', { p_password: pw, p_game: spelId, p_actie: naam });
  bezig = false;
  if (r.error) {
    if (r.error === 'geen_spelers') { const m = $('#kmsg'); if (m) m.textContent = kerr(r.error); return; }
    if (r.error === 'netwerk' || r.error === 'serverfout') return;
    stopLussen(); viewFout(kerr(r.error)); return;
  }
  neem(r);
}
async function verwijder(id) {
  const r = await rpc('kq_host_kick', { p_password: pw, p_game: spelId, p_player: id });
  if (!r.error) neem(r);
}

function neem(r) {
  const vorigeStatus = st ? st.game.status : null;
  const vorigeIdx = st ? st.game.idx : null;
  st = r;
  rcvAt = performance.now();
  setThema(st.game.thema);
  const g = st.game;
  if (g.soort && g.soort !== 'quiz') { neemLive(); return; }
  const key = g.status + '|' + g.idx;
  const spelersKey = st.spelers.map(s => s.id).join(',');
  const nieuweStap = key !== lastKey;
  if (nieuweStap) {
    lastKey = key;
    revealGepland = false;
    timeOmGespeeld = false;
    geluidBijOvergang(vorigeStatus, vorigeIdx);
    teken();
  } else if (g.status === 'lobby' && spelersKey !== lastSpelers) {
    teken();
  } else if (g.status === 'vraag') {
    updateVraag();
  }
  lastSpelers = spelersKey;
}

function geluidBijOvergang(vorige, vorigeIdx) {
  const g = st.game;
  if (g.status === 'lobby') {
    KQAudio.stopPings();
    KQAudio.speel('lobby');
  } else if (g.status === 'vraag') {
    KQAudio.stopMuziek('lobby');
    KQAudio.stopMuziek('winnaar', true);
    KQAudio.startPings(restNu, st.tijd_ms);
  } else if (g.status === 'uitslag') {
    KQAudio.stopPings();
  } else if (g.status === 'klaar') {
    KQAudio.stopPings();
    KQAudio.speel('winnaar');
  }
}

function restNu() {
  if (!st || st.game.status !== 'vraag') return 0;
  return st.resterend_ms - (performance.now() - rcvAt);
}

/* ---------- Klok: tijdbalk en automatisch tonen van het antwoord ---------- */
function onTick() {
  if (!st || st.game.status !== 'vraag' || (st.game.soort && st.game.soort !== 'quiz')) return;
  const r = restNu();
  const bar = document.getElementById('hbar');
  if (bar) {
    const p = Math.max(0, Math.min(100, (r / st.tijd_ms) * 100));
    bar.style.width = p + '%';
    bar.classList.toggle('laag', p < 25);
  }
  const sec = document.getElementById('hsec');
  if (sec) sec.textContent = Math.max(0, Math.ceil(r / 1000));
  if (r <= 0 && !timeOmGespeeld) { timeOmGespeeld = true; KQAudio.tijdOm(); }
  const allen = st.aantal_spelers > 0 && st.aantal_antwoorden >= st.aantal_spelers;
  if (!revealGepland && (r <= -800 || allen)) {
    revealGepland = true;
    setTimeout(async () => {
      if (st && st.game.status === 'vraag') await actie('toon');
      if (st && st.game.status === 'vraag') revealGepland = false;
    }, allen && r > 0 ? 700 : 0);
  }
}

/* ---------- Tekenen ---------- */
function kop() {
  const g = st.game;
  const nr = g.status === 'lobby' ? 'Wachtkamer' : g.status === 'klaar' ? 'Einduitslag' : 'Vraag ' + (g.idx + 1) + ' van ' + g.totaal;
  return `<div class="kqh-top"><img class="kq-logo" src="/logo-ma-wit.png" alt="Mediacollege Amsterdam"><span class="kqh-set">${esc(g.set_naam)}</span><span>${esc(nr)}</span><span class="kqh-pin" title="Pincode">${esc(pinMooi(g.pin))}</span><button class="btn ghost small" id="snd" type="button" aria-pressed="${KQAudio.isAan()}">${KQAudio.isAan() ? 'Geluid aan' : 'Geluid uit'}</button>${g.status === 'klaar' ? '' : '<button class="btn danger small kqh-stop" id="stop" type="button">Spel afbreken</button>'}</div>`;
}
function koppel() {
  const s = document.getElementById('snd');
  if (s) s.onclick = () => {
    KQAudio.zet(!KQAudio.isAan());
    if (KQAudio.isAan() && st) { if (st.game.status === 'lobby') KQAudio.speel('lobby'); if (st.game.status === 'klaar') KQAudio.speel('winnaar'); if (st.game.status === 'vraag') KQAudio.startPings(restNu, st.tijd_ms); }
    s.textContent = KQAudio.isAan() ? 'Geluid aan' : 'Geluid uit';
    s.setAttribute('aria-pressed', KQAudio.isAan());
  };
  app.querySelectorAll('[data-kick]').forEach(b => b.onclick = () => verwijder(b.dataset.kick));
  const gb = document.getElementById('go');
  if (gb) gb.onclick = () => { if (gb.dataset.a === 'stand') { standIdx = st.game.idx; teken(); window.scrollTo(0, 0); } else if (gb.dataset.a === 'volgende' && st.game.idx + 1 < st.game.totaal) startAftellen(); else actie(gb.dataset.a); };
  const tb = document.getElementById('toon');
  if (tb) tb.onclick = () => actie('toon');
  const sb = document.getElementById('stop');
  if (sb) sb.onclick = vraagAfbreken;
  const eb = document.getElementById('einde');
  if (eb) eb.onclick = () => { if (confirm('Het spel nu stoppen en de einduitslag tonen?')) actie('einde'); };
}
/* Aftellen voor de volgende vraag: 3, 2, 1 en dan verschijnt de vraag */
function startAftellen() {
  if (aftellen || bezig) return;
  aftellen = true;
  const g = st.game;
  const o = document.createElement('div');
  o.className = 'kqh-aftel'; o.id = 'aftel';
  o.setAttribute('role', 'status'); o.setAttribute('aria-live', 'assertive');
  o.innerHTML = `<div class="kqh-aftel-in"><p class="kqh-aftel-k">Volgende vraag over</p><div class="kqh-aftel-n" id="aftn">${AFTEL_SEC}</div><p class="kqh-aftel-v">Vraag ${g.idx + 2} van ${g.totaal}</p></div>`;
  document.body.appendChild(o);
  KQAudio.ping(0.2);
  let n = AFTEL_SEC;
  const t = setInterval(async () => {
    n--;
    if (n > 0) {
      const e = document.getElementById('aftn');
      if (e) { e.textContent = n; e.classList.remove('puls'); void e.offsetWidth; e.classList.add('puls'); }
      KQAudio.ping(0.2 + 0.2 * (AFTEL_SEC - n));
      return;
    }
    clearInterval(t);
    try { await actie('volgende'); } finally { o.remove(); aftellen = false; }
  }, 1000);
}
function vraagAfbreken() {
  if (document.getElementById('afbr')) return;
  const m = document.createElement('div');
  m.className = 'kqh-modal'; m.id = 'afbr';
  m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'afbt');
  m.innerHTML = `<div class="card"><h2 id="afbt">Het spel afbreken?</h2><p>Het spel stopt voor iedereen. De scores zijn daarna niet meer te zien.</p>
    <div class="kqh-acties"><button class="btn danger" id="afbja" type="button">Ja, afbreken</button><button class="btn" id="afbnee" type="button">Nee, verder spelen</button></div><p class="msg" id="afbmsg" role="alert"></p></div>`;
  document.body.appendChild(m);
  document.getElementById('afbnee').onclick = () => m.remove();
  document.getElementById('afbnee').focus();
  document.getElementById('afbja').onclick = async () => {
    const b = document.getElementById('afbja');
    b.disabled = true;
    const r = await rpc('kq_game_delete', { p_password: pw, p_game: spelId });
    if (r.error && r.error !== 'spel_niet_gevonden') { b.disabled = false; document.getElementById('afbmsg').textContent = kerr(r.error); return; }
    stopLussen();
    m.remove();
    render(`<div class="kqh-start-overlay"><div class="card"><h1>Spel afgebroken</h1><p>Je kunt een nieuw spel starten op de beheerpagina.</p><a class="btn" href="${beheerUrl()}">Naar de beheerpagina</a></div></div>`);
  };
}
let standIdx = -1;
function teken() {
  const g = st.game;
  if (g.soort && g.soort !== 'quiz') return lvTeken();
  if (g.status === 'lobby') return tekenLobby();
  if (g.status === 'vraag') return tekenVraag();
  if (g.status === 'uitslag') return standIdx === g.idx ? tekenStand() : tekenUitslag();
  tekenKlaar();
}

/* QR-code naar de quiz, met de pincode al ingevuld */
function kqQr(g) {
  const qr = qrcode(0, 'M');
  qr.addData('https://oefenenisleuk.nl/quiz?pin=' + g.pin);
  qr.make();
  return `<div class="kqh-qr" role="img" aria-label="QR-code naar de quiz">${qr.createSvgTag({ scalable: true, margin: 2 })}</div>`;
}
function tekenLobby() {
  const g = st.game;
  const n = st.spelers.length;
  const url = 'oefenenisleuk.nl/quiz';
  render(`<div class="kqh">${kop()}<div class="kqh-main"><div class="kqh-lobby">
    <div class="kqh-join"><h1>Doe mee met de quiz</h1>${kqQr(g)}<div>Scan de QR-code. Of ga op je telefoon naar</div><div class="kqh-url">${esc(url)}</div><div>en vul deze pincode in</div><div class="kqh-bigpin" aria-label="Pincode ${esc(g.pin.split('').join(' '))}">${esc(pinMooi(g.pin))}</div></div>
    <div class="kqh-wie"><h2>${n ? n + (n === 1 ? ' speler doet mee' : ' spelers doen mee') : 'Wachten op spelers'}</h2>
      <div class="kqh-chips">${n ? st.spelers.map(s => `<span class="kqh-chip"><span aria-hidden="true">${AVATARS[s.avatar] || '🐾'}</span>${esc(s.bijnaam)}<button type="button" data-kick="${esc(s.id)}" aria-label="Verwijder ${esc(s.bijnaam)}" title="Verwijder">✕</button></span>`).join('') : '<span class="kqh-leeg">Zodra iemand meedoet, verschijnt de bijnaam hier.</span>'}</div>
      <div class="kqh-acties"><button class="btn kqh-start" id="go" data-a="start" type="button" ${n ? '' : 'disabled'}>Start de quiz</button><span class="msg" id="kmsg" role="alert"></span></div></div>
    </div></div></div>`);
  koppel();
}

/* Tekstgrootte op het digibord: korte tekst groot, lange tekst kleiner maar nog steeds goed leesbaar */
function vraagKlasse(t) { const n = String(t).length; return n <= 70 ? 'v1' : n <= 140 ? 'v2' : 'v3'; }
function optieKlasse(opts) { const n = Math.max(...opts.map(o => String(o).length)); return n <= 30 ? 'o1' : n <= 70 ? 'o2' : 'o3'; }
/* Zoek de grootste tekstgrootte waarbij alles op het scherm past */
function pasTekstAan() {
  const kqh = document.querySelector('.kqh'), main = document.querySelector('.kqh-main'), vr = document.querySelector('.kqh-vraag');
  if (!kqh || !main || !vr) return;
  const uit = vr.classList.contains('uit');
  const vw = window.innerWidth;
  let qf = Math.min(vw * 0.05, 78) * (uit ? 0.85 : 1);
  let of = Math.min(vw * 0.034, 54);
  const zet = () => { kqh.style.setProperty('--qf', qf.toFixed(1) + 'px'); kqh.style.setProperty('--of', of.toFixed(1) + 'px'); };
  zet();
  let n = 0;
  while (main.scrollHeight > main.clientHeight + 1 && n < 80 && (qf > 18 || of > 15)) {
    qf = Math.max(18, qf * 0.96); of = Math.max(15, of * 0.96); zet(); n++;
  }
}
window.addEventListener('resize', () => { if (st && (st.game.status === 'vraag' || st.game.status === 'uitslag')) pasTekstAan(); });

function optiesHtml(opts, mode) {
  const v = st.verdeling || [];
  const max = Math.max(1, ...v);
  const juist = st.vraag.juist;
  return `<div class="kqh-opts ${optieKlasse(opts)} ${opts.length === 2 ? 'two' : ''}">${opts.map((o, i) => {
    const cls = mode === 'uitslag' ? (i === juist ? ' juist' : ' dim') : '';
    return `<div class="kqh-opt${cls}" style="--c:var(--a${i})"><span class="kq-l">${LETTERS[i]}</span><span class="kq-t">${esc(o)}</span>${mode === 'uitslag' ? `<span class="kqh-n">${i === juist ? '✓ ' : ''}${v[i] || 0}</span><span class="kqh-tel" style="width:${Math.round(((v[i] || 0) / max) * 100)}%"></span>` : ''}</div>`;
  }).join('')}</div>`;
}

function tekenVraag() {
  const q = st.vraag;
  render(`<div class="kqh">${kop()}<div class="kqh-main">
    ${q.dubbel ? '<div><span class="kq-badge" style="font-size:clamp(13px,1.3vw,20px)">Dubbele punten</span></div>' : ''}
    <div class="kqh-vraag ${vraagKlasse(q.tekst)}">${esc(q.tekst)}</div>
    <div class="kqh-tijdrij"><div class="kq-bar" aria-hidden="true"><i id="hbar"></i></div><div class="kqh-sec" id="hsec">${Math.max(0, Math.ceil(restNu() / 1000))}</div><div class="kqh-teller" id="hteller"></div></div>
    ${optiesHtml(q.opties, 'vraag')}
    <div class="kqh-acties"><button class="btn ghost" id="toon" type="button">Toon het antwoord</button></div>
  </div></div>`);
  koppel();
  updateVraag();
  pasTekstAan();
  onTick();
}
function updateVraag() {
  const t = document.getElementById('hteller');
  if (t) t.innerHTML = `<b>${st.aantal_antwoorden}</b> van ${st.aantal_spelers} hebben geantwoord`;
}

function tekenUitslag() {
  const g = st.game, q = st.vraag;
  const goed = st.spelers.filter(s => s.juist).length;
  render(`<div class="kqh">${kop()}<div class="kqh-main">
    <div class="kqh-vraag uit ${vraagKlasse(q.tekst)}">${esc(q.tekst)}</div>
    <div class="kqh-uitslag">${optiesHtml(q.opties, 'uitslag')}
    <div class="kqh-feitrij"><p class="kqh-teller"><b>${goed}</b> van ${st.spelers.length} hadden het goed${q.dubbel ? ' (dubbele punten)' : ''}</p><div class="kqh-acties"><button class="btn" id="go" data-a="stand" type="button">Toon de tussenstand</button></div></div></div>
  </div></div>`);
  koppel();
  pasTekstAan();
}

function tekenStand() {
  const g = st.game;
  const laatste = g.idx + 1 >= g.totaal;
  const top = st.spelers.slice(0, 9);
  render(`<div class="kqh">${kop()}<div class="kqh-main">
    <h1 style="text-align:center;font-size:clamp(24px,3.2vw,52px);margin:0">Tussenstand na vraag ${g.idx + 1}</h1>
    ${top.length ? `<div class="kqh-stand">${top.map(s => `<div class="kqh-rij"><span>${s.plek}</span><span><span aria-hidden="true">${AVATARS[s.avatar] || '🐾'}</span> ${esc(s.bijnaam)}${s.juist ? `<span class="plus">+${s.punten}</span>` : ''}</span><span class="sc">${s.score}</span></div>`).join('')}</div>` : '<p style="text-align:center">Er doen geen spelers mee.</p>'}
    <div class="kqh-acties" style="justify-content:center"><button class="btn" id="go" data-a="volgende" type="button">${laatste ? 'Toon de einduitslag' : 'Volgende vraag'}</button></div>
  </div></div>`);
  koppel();
}

function tekenKlaar() {
  const s = st.spelers;
  const pod = [1, 2, 3].map(p => s[p - 1] ? `<div class="kqh-pod p${p}" id="pod${p}"><div class="av" aria-hidden="true">${AVATARS[s[p - 1].avatar] || '🐾'}</div><div class="nm">${esc(s[p - 1].bijnaam)}</div><div class="pt">${s[p - 1].score} punten</div><div class="blok">${p}</div></div>` : `<div class="kqh-pod p${p}"></div>`);
  const rest = s.slice(3, 9);
  render(`<div class="kqh">${kop()}<div class="kqh-main">
    <h1 style="text-align:center;font-size:clamp(24px,3.2vw,52px);margin:0">${s.length ? 'De winnaar is...' : 'Het spel is afgelopen'}</h1>
    <div class="kqh-podium">${pod[1]}${pod[0]}${pod[2]}</div>
    ${rest.length ? `<div class="kqh-rest" id="rest">${rest.map(x => `<div class="kqh-rij"><span>${x.plek}</span><span><span aria-hidden="true">${AVATARS[x.avatar] || '🐾'}</span> ${esc(x.bijnaam)}</span><span class="sc">${x.score}</span></div>`).join('')}</div>` : ''}
    <div class="kqh-acties" style="justify-content:center"><a class="btn ghost" href="${beheerUrl()}">Naar de beheerpagina</a></div>
  </div></div>`);
  koppel();
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toon = (id, ms) => setTimeout(() => { const e = document.getElementById(id); if (e) e.classList.add('zicht'); }, reduce ? 0 : ms);
  toon('pod3', 1200); toon('pod2', 3200); toon('pod1', 5600); toon('rest', 7000);
  setTimeout(() => { const h = app.querySelector('h1'); if (h && s[0]) h.textContent = 'De winnaar is ' + s[0].bijnaam + '!'; }, reduce ? 0 : 5600);
}

/* ---------- Toetsen ---------- */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { const a = document.getElementById('afbr'); if (a) { a.remove(); return; } }
  if (!gestart || !st) return;
  if (aftellen) return;
  if (e.key === 'm' || e.key === 'M') { const s = document.getElementById('snd'); if (s) s.click(); return; }
  if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
    const g = document.getElementById('go');
    if (g && !g.disabled && document.activeElement && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); g.click(); }
  }
});

/* ---------- Start ---------- */
if (!spelId) {
  viewFout('Er is geen spel gekozen. Start een spel op de beheerpagina.');
} else if (!pw) {
  viewLogin();
} else {
  rpc('kq_host_state', { p_password: pw, p_game: spelId }).then(r => {
    if (r.error === 'verkeerd_wachtwoord') { try { sessionStorage.removeItem('woii_docent'); } catch (e) {} pw = null; viewLogin(); return; }
    if (r.error === 'netwerk' || r.error === 'serverfout') { viewFout(errText(r.error)); return; }
    if (r.error) { viewFout(kerr(r.error)); return; }
    if (r.game && r.game.soort !== 'quiz') { begin(false); return; }
    viewStart();
  });
}
