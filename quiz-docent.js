/* Live quiz: beheer van vragensets en starten van een spel */
const app = document.getElementById('app');
const $ = s => app.querySelector(s);
const LETTERS = ['A', 'B', 'C', 'D'];
const THEMAS = { koude_oorlog: 'Koude Oorlog', woii: 'Tweede Wereldoorlog', politiek: 'Politiek', neutraal: 'Neutraal' };
const STATUS = { lobby: 'Wachtkamer', vraag: 'Bezig', uitslag: 'Bezig', klaar: 'Afgelopen' };
const KERR = {
  vragen_ongeldig: 'Controleer de vragen. Elke vraag heeft een tekst, antwoorden en één juist antwoord.',
  naam_ongeldig: 'Geef de set een naam van maximaal 60 tekens.',
  thema_ongeldig: 'Kies een thema uit de lijst.',
  set_niet_gevonden: 'Deze set bestaat niet meer.',
  geen_vragen: 'Deze set heeft nog geen vragen.',
  tijd_ongeldig: 'De tijd ligt tussen 5 en 120 seconden.',
  juist_ongeldig: 'Kies bij elke vraag het juiste antwoord.',
  opties_ongeldig: 'Elk antwoord bestaat uit 1 tot 120 tekens. Een peiling heeft 2 tot 4 antwoorden.',
  soort_ongeldig: 'Deze activiteit bestaat niet.',
  vraag_ongeldig: 'Elke vraag bestaat uit 1 tot 300 tekens.',
  vragen_aantal_ongeldig: 'Een peiling heeft 1 tot 10 vragen.'
};
function kerr(c) { return KERR[c] || errText(c); }

let pw = null;
try { pw = sessionStorage.getItem('woii_docent'); } catch (e) {}
let model = null;
let melding = '';
let pVragen = [{ vraag: '', opties: ['', '', '', ''] }];
/* Peiling klaarzetten via een link: #v=<base64url van [[vraag, [antwoorden]], ...]>. Er start niets vanzelf, de docent logt in en klikt op Start. */
function vragenUitLink() {
  const m = /^#v=([\w-]+)$/.exec(location.hash);
  if (!m) return null;
  history.replaceState(null, '', location.pathname);
  try {
    const bytes = Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const l = JSON.parse(new TextDecoder().decode(bytes));
    if (!Array.isArray(l) || !l.length) return null;
    return l.slice(0, 10).map(x => {
      const o = Array.isArray(x[1]) ? x[1] : [];
      return { vraag: String(x[0] || '').slice(0, 300), opties: [0, 1, 2, 3].map(i => String(o[i] || '').slice(0, 120)) };
    });
  } catch (e) { return null; }
}
const SOORTEN = { quiz: 'Quiz', peiling: 'Peiling', woordwolk: 'Woordwolk' };
const activiteit = SOORTEN[document.body.dataset.soort] ? document.body.dataset.soort : 'quiz';
if (activiteit === 'peiling') {
  const l = vragenUitLink();
  if (l) { pVragen = l; melding = l.length === 1 ? 'Er staat 1 vraag klaar. Kijk hem na en start de peiling.' : `Er staan ${l.length} vragen klaar. Kijk ze na en start de peiling.`; }
}
const TITEL = { quiz: 'Live quiz', woordwolk: 'Woordwolk', peiling: 'Peiling' };
const SUB = { quiz: 'Start een quiz met een vragenset', woordwolk: 'Start een woordwolk met één vraag', peiling: 'Start een peiling met één of meer vragen' };

function draw(html, behoudScroll) {
  const y = window.scrollY;
  app.innerHTML = html;
  if (behoudScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
}
function header() {
  return `<header class="kq-hd"><img class="kq-logo" src="/logo-ma.jpg" alt="Mediacollege Amsterdam"><div><div class="kq-hd-t">${TITEL[activiteit]}: beheer</div><div class="kq-hd-s">${SUB[activiteit]}</div></div></header>`;
}
function logout() {
  pw = null;
  try { sessionStorage.removeItem('woii_docent'); } catch (e) {}
  viewLogin();
}

/* ---------- Inloggen ---------- */
function viewLogin(msg) {
  draw(header() + `<main class="card" style="max-width:420px">
    <h1>Inloggen</h1>
    <form id="f"><label for="pw">Wachtwoord</label>
    <input id="pw" type="password" autocomplete="current-password">
    <button class="btn" type="submit">Inloggen</button></form>
    <p class="msg" id="msg" role="alert">${esc(msg || '')}</p></main>`);
  $('#f').onsubmit = async e => {
    e.preventDefault();
    const p = $('#pw').value;
    const b = $('.btn'); b.disabled = true;
    const r = await rpc('kq_set_list', { p_password: p });
    b.disabled = false;
    if (r.error) { $('#msg').textContent = kerr(r.error); return; }
    pw = p;
    try { sessionStorage.setItem('woii_docent', pw); } catch (e2) {}
    loadHome();
  };
  $('#pw').focus();
}

/* ---------- Overzicht ---------- */
async function loadHome(m) {
  if (m !== undefined) melding = m;
  const [s, g] = await Promise.all([rpc('kq_set_list', { p_password: pw }), rpc('kq_game_list', { p_password: pw })]);
  if (s.error || g.error) {
    const e = s.error || g.error;
    if (e === 'verkeerd_wachtwoord') { logout(); return; }
    viewLogin(kerr(e)); return;
  }
  viewHome(s.sets, g.spellen);
}
function viewHome(sets, spellen) {
  spellen = spellen.filter(x => (x.soort || 'quiz') === activiteit);
  const opt = sets.map(s => `<option value="${esc(s.id)}">${esc(s.naam)} (${s.aantal} vragen, ${esc(THEMAS[s.thema] || s.thema)})</option>`).join('');
  const rijen = sets.map(s => `<tr><td><b>${esc(s.naam)}</b></td><td><span class="pill">${esc(THEMAS[s.thema] || s.thema)}</span></td><td>${s.aantal}</td>
    <td><button class="btn small" data-edit="${esc(s.id)}" type="button">Bewerken</button> <button class="btn small danger" data-del="${esc(s.id)}" data-naam="${esc(s.naam)}" type="button">Verwijderen</button></td></tr>`).join('');
  const sp = spellen.map(x => `<tr><td><b>${esc(x.set_naam)}</b></td><td>${esc(SOORTEN[x.soort] || 'Quiz')}</td><td>${esc(x.pin)}</td><td>${x.spelers}</td><td>${esc(STATUS[x.status] || x.status)}</td>
    <td><a class="btn small" href="/quiz-host?spel=${encodeURIComponent(x.id)}" target="_blank" rel="noopener">Open scherm</a> <button class="btn small danger" data-gdel="${esc(x.id)}" type="button">Verwijderen</button></td></tr>`).join('');
  draw(header() + `
    <div class="kqd-acties" style="margin-bottom:12px"><button class="btn ghost small" id="out" type="button">Uitloggen</button><a class="btn ghost small" href="/docent">Naar de docentenpagina</a></div>
    ${melding ? `<div class="kqd-ok" role="status">${esc(melding)}</div>` : ''}
    ${activiteit === 'quiz' ? (sets.length ? `<form class="card" id="sf"><label for="ss">Kies een vragenset</label><select id="ss">${opt}</select>
      <button class="btn" type="submit">Start een quiz</button>
      <p class="msg" id="smsg" role="alert"></p>
      <p class="small-note">Het scherm voor het digibord opent in een nieuw venster. Zet de speakers aan voor muziek en geluid. Spelers en bijnamen verdwijnen na 24 uur vanzelf.</p></form>` : '<p>Maak eerst een vragenset. Dan kun je een quiz starten.</p>') : ''}
    ${activiteit === 'woordwolk' ? `<form class="card" id="wf"><label for="wq">Welke vraag stel je?</label><textarea id="wq" maxlength="300" placeholder="Bijvoorbeeld: Welk woord past bij de Koude Oorlog?"></textarea>
      <button class="btn" type="submit">Start een woordwolk</button><p class="msg" id="smsg" role="alert"></p>
      <p class="small-note">Studenten sturen maximaal 3 woorden en doen anoniem mee. Op het digibord klik je een woord aan om het te verbergen. Alles verdwijnt na 24 uur vanzelf.</p></form>` : ''}
    ${activiteit === 'peiling' ? `<form class="card" id="pf"><div id="pqs"></div>
      <div class="kqd-acties"><button class="btn ghost" type="button" id="pplus">Nog een vraag toevoegen</button></div>
      <button class="btn" type="submit">Start de peiling</button><p class="msg" id="smsg" role="alert"></p>
      <p class="small-note">Je kunt tot 10 vragen toevoegen. Met spatie op het digibord ga je naar de volgende vraag. De telefoons gaan vanzelf mee. Er is geen goed antwoord. Iedereen stemt anoniem en maar één keer per vraag. Alles verdwijnt na 24 uur vanzelf.</p></form>` : ''}
    ${spellen.length ? `<h2>${TITEL[activiteit]} van de laatste 24 uur</h2><div class="table-scroll"><table class="docent"><thead><tr><th>Naam</th><th>Soort</th><th>Pincode</th><th>Spelers</th><th>Status</th><th></th></tr></thead><tbody>${sp}</tbody></table></div>` : ''}
    ${activiteit === 'quiz' ? `    <h2>Mijn vragensets</h2>
    ${sets.length ? `<div class="table-scroll"><table class="docent"><thead><tr><th>Naam</th><th>Thema</th><th>Vragen</th><th></th></tr></thead><tbody>${rijen}</tbody></table></div>` : '<p>Nog geen vragensets.</p>'}
    <div class="kqd-acties" style="margin-top:14px"><button class="btn" id="nieuw" type="button">Nieuwe set maken</button></div>` : ''}`);
  melding = '';
  $('#out').onclick = logout;
  if ($('#nieuw')) $('#nieuw').onclick = () => { model = { id: null, naam: '', thema: 'neutraal', vragen: [leegeVraag()] }; viewEditor(); window.scrollTo(0, 0); };
  app.querySelectorAll('[data-edit]').forEach(b => b.onclick = async () => {
    const r = await rpc('kq_set_get', { p_password: pw, p_id: b.dataset.edit });
    if (r.error) { alert(kerr(r.error)); return; }
    model = { id: r.set.id, naam: r.set.naam, thema: r.set.thema, vragen: r.set.vragen.map(v => ({ vraag: v.vraag, opties: v.opties.slice(), juist: v.juist, dubbel: !!v.dubbel, tijd: v.tijd || 15 })) };
    viewEditor();
    window.scrollTo(0, 0);
  });
  app.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    if (!confirm('Set ' + b.dataset.naam + ' definitief verwijderen? Dit kan niet ongedaan worden gemaakt.')) return;
    const r = await rpc('kq_set_delete', { p_password: pw, p_id: b.dataset.del });
    if (r.error) { alert(kerr(r.error)); return; }
    loadHome();
  });
  app.querySelectorAll('[data-gdel]').forEach(b => b.onclick = async () => {
    if (!confirm('Deze activiteit met alle deelnemers verwijderen?')) return;
    const r = await rpc('kq_game_delete', { p_password: pw, p_game: b.dataset.gdel });
    if (r.error) { alert(kerr(r.error)); return; }
    loadHome();
  });
    const startActiviteit = async (soort, vraag, opties) => {
    const b = $('form .btn'); b.disabled = true;
    const w = window.open('', '_blank');
    const r = await rpc('kq_activity_start', { p_password: pw, p_soort: soort, p_vraag: vraag, p_opties: opties });
    b.disabled = false;
    if (r.error) { if (w) w.close(); $('#smsg').textContent = kerr(r.error); return; }
    const url = '/quiz-host?spel=' + encodeURIComponent(r.id);
    if (w) { w.location.href = url; loadHome('De ' + soort + ' is gestart. Pincode ' + r.pin + '. Het scherm voor het digibord staat in een nieuw venster.'); }
    else { location.href = url; }
  };
  if ($('#wf')) $('#wf').onsubmit = e => {
    e.preventDefault();
    const v = $('#wq').value.trim();
    if (!v) { $('#smsg').textContent = 'Typ eerst de vraag.'; return; }
    startActiviteit('woordwolk', v, []);
  };
  if ($('#pf')) {
    const teken = () => {
      $('#pqs').innerHTML = pVragen.map((q, n) => `<fieldset class="kqd-pq" data-n="${n}">
        <div class="kqd-pq-kop"><b>Vraag ${n + 1}</b>${pVragen.length > 1 ? '<button type="button" class="btn ghost small" data-prm="' + n + '">Verwijderen</button>' : ''}</div>
        <label>Welke vraag stel je?<textarea class="pq" maxlength="300" placeholder="Bijvoorbeeld: Welke gebeurtenis maakte de Koude Oorlog het gevaarlijkst?">${esc(q.vraag)}</textarea></label>
        ${[0, 1, 2, 3].map(k => `<label>Antwoord ${LETTERS[k]}${k < 2 ? '' : ' (mag leeg blijven)'}<input class="po" data-k="${k}" maxlength="120" autocomplete="off" value="${esc(q.opties[k])}"></label>`).join('')}</fieldset>`).join('');
      $('#pplus').disabled = pVragen.length >= 10;
      app.querySelectorAll('.kqd-pq').forEach(f => {
        const q = pVragen[parseInt(f.dataset.n, 10)];
        f.querySelector('.pq').oninput = e => { q.vraag = e.target.value; };
        f.querySelectorAll('.po').forEach(inp => inp.oninput = e => { q.opties[parseInt(e.target.dataset.k, 10)] = e.target.value; });
      });
      app.querySelectorAll('[data-prm]').forEach(bt => bt.onclick = () => { pVragen.splice(parseInt(bt.dataset.prm, 10), 1); teken(); });
    };
    teken();
    $('#pplus').onclick = () => { if (pVragen.length < 10) { pVragen.push({ vraag: '', opties: ['', '', '', ''] }); teken(); const l = app.querySelectorAll('.kqd-pq'); l[l.length - 1].scrollIntoView({ block: 'center' }); } };
    $('#pf').onsubmit = async e => {
      e.preventDefault();
      const uit = [];
      for (let n = 0; n < pVragen.length; n++) {
        const q = pVragen[n], v = q.vraag.trim(), o = q.opties.map(x => x.trim());
        const pre = pVragen.length > 1 ? 'Vraag ' + (n + 1) + ': ' : '';
        if (!v) { $('#smsg').textContent = pre + 'typ eerst de vraag.'; return; }
        if (!o[0] || !o[1]) { $('#smsg').textContent = pre + 'vul minstens antwoord A en B in.'; return; }
        if (o[3] && !o[2]) { $('#smsg').textContent = pre + 'vul antwoord C in voordat je antwoord D invult.'; return; }
        uit.push({ vraag: v, opties: o.filter(Boolean) });
      }
      const b = $('#pf button[type=submit]'); b.disabled = true;
      const w = window.open('', '_blank');
      const r = await rpc('kq_peiling_start', { p_password: pw, p_vragen: uit });
      b.disabled = false;
      if (r.error) { if (w) w.close(); $('#smsg').textContent = kerr(r.error); return; }
      pVragen = [{ vraag: '', opties: ['', '', '', ''] }];
      const url = '/quiz-host?spel=' + encodeURIComponent(r.id);
      if (w) { w.location.href = url; loadHome('De peiling is gestart. Pincode ' + r.pin + '. Het scherm voor het digibord staat in een nieuw venster.'); }
      else { location.href = url; }
    };
  }
  if ($('#sf')) $('#sf').onsubmit = async e => {
    e.preventDefault();
    const b = $('#sf .btn'); b.disabled = true;
    const w = window.open('', '_blank');
    const r = await rpc('kq_game_start', { p_password: pw, p_set: $('#ss').value });
    b.disabled = false;
    if (r.error) { if (w) w.close(); $('#smsg').textContent = kerr(r.error); return; }
    const url = '/quiz-host?spel=' + encodeURIComponent(r.id);
    if (w) { w.location.href = url; loadHome('Het spel is gestart. Pincode ' + r.pin + '. Het scherm voor het digibord staat in een nieuw venster.'); }
    else { location.href = url; }
  };
}

/* ---------- Set bewerken ---------- */
function leegeVraag() { return { vraag: '', opties: ['', '', '', ''], juist: null, dubbel: false, tijd: 15 }; }

/* ---------- Controle: is het juiste antwoord vaak het langste? ---------- */
function volledig(q) { return q.opties.length === 4 && q.opties.every(o => o.trim()) && q.juist !== null && q.juist !== undefined; }
function isLangste(q) {
  if (!volledig(q)) return false;
  const l = q.opties.map(o => o.trim().length), j = l[q.juist];
  return l.every((x, i) => i === q.juist || x < j);
}
function vraagNoot(q) { return isLangste(q) ? 'Let op: het juiste antwoord is het langste. Maak de foute antwoorden even lang of het juiste korter.' : ''; }
function controleHtml() {
  const v = model.vragen.filter(volledig);
  if (v.length < 3) return '';
  const langste = v.filter(isLangste).length;
  const pct = Math.round(100 * langste / v.length);
  const tel = [0, 0, 0, 0];
  v.forEach(q => tel[q.juist]++);
  const maxL = Math.max(...tel), letter = LETTERS[tel.indexOf(maxL)];
  const pctL = Math.round(100 * maxL / v.length);
  const regels = [];
  const slecht = [];
  if (pct > 40) slecht.push(`Bij ${langste} van ${v.length} vragen (${pct}%) is het juiste antwoord het langste. Studenten gokken dan het langste antwoord. Maak de foute antwoorden ongeveer even lang.`);
  else regels.push(`Het juiste antwoord is bij ${langste} van ${v.length} vragen het langste (${pct}%). Dat is goed.`);
  if (pctL > 40) slecht.push(`Bij ${maxL} van ${v.length} vragen (${pctL}%) is ${letter} juist. Wissel de letters meer af.`);
  else regels.push(`De juiste letters zijn goed verdeeld: A ${tel[0]}, B ${tel[1]}, C ${tel[2]}, D ${tel[3]}.`);
  return `<div class="card kqd-ctrl"><h3>Controle van de set</h3>${slecht.map(t => `<p class="kqd-fouten" style="margin:6px 0">${esc(t)}</p>`).join('')}${regels.map(t => `<p>${esc(t)}</p>`).join('')}</div>`;
}
function ververs() {
  const c = document.getElementById('ctrl');
  if (c) c.innerHTML = controleHtml();
  model.vragen.forEach((q, qi) => { const e = document.getElementById('ln' + qi); if (e) e.textContent = vraagNoot(q); });
}

const PROMPT_CLAUDE = `Maak [AANTAL] meerkeuzevragen over [ONDERWERP] voor MBO-studenten van 16 en 17 jaar. Gebruik eenvoudige taal en korte antwoorden. Geef per vraag precies vier antwoorden. Eén antwoord is juist. Wissel af welke letter juist is. Maak alle vier de antwoorden ongeveer even lang. Het juiste antwoord is niet steeds het langste. Foute antwoorden klinken logisch.

Schrijf elke vraag precies zo op, met een lege regel tussen de vragen. Gebruik geen opmaak, geen nummering en geen extra tekst:

Vraag: ...
A: ...
B: ...
C: ...
D: ...
Juist: B

Is een vraag extra moeilijk? Zet dan op een extra regel: Dubbel: ja
Heeft een vraag meer leestijd nodig? Zet dan op een extra regel: Tijd: 25`;

function viewEditor(importMsg) {
  const m = model;
  const kaarten = m.vragen.map((q, qi) => `<div class="kqd-vraag" data-qi="${qi}">
    <div class="kop"><span>Vraag ${qi + 1}</span><span><button class="btn small ghost" data-act="up" type="button" ${qi === 0 ? 'disabled' : ''} aria-label="Vraag omhoog">↑</button> <button class="btn small ghost" data-act="down" type="button" ${qi === m.vragen.length - 1 ? 'disabled' : ''} aria-label="Vraag omlaag">↓</button> <button class="btn small danger" data-act="del" type="button">Verwijderen</button></span></div>
    <label for="q${qi}">Vraag</label>
    <textarea id="q${qi}" data-f="vraag" maxlength="300">${esc(q.vraag)}</textarea>
    <p class="small-note" style="margin:8px 0 0">Kies met het bolletje welk antwoord juist is.</p>
    ${q.opties.map((o, i) => `<div class="kqd-opt"><label class="let"><input type="radio" name="j${qi}" data-f="juist" value="${i}" ${q.juist === i ? 'checked' : ''}> ${LETTERS[i]}</label><input data-f="optie" data-o="${i}" maxlength="120" value="${esc(o)}" aria-label="Antwoord ${LETTERS[i]}"></div>`).join('')}
    <p class="kqd-let" id="ln${qi}" role="status">${esc(vraagNoot(q))}</p>
    <div class="kqd-instel">
      <label><input type="checkbox" data-f="dubbel" ${q.dubbel ? 'checked' : ''}> Dubbele punten</label>
      <label>Tijd <input type="number" data-f="tijd" min="5" max="120" value="${q.tijd}"> seconden</label>
    </div></div>`).join('');
  draw(header() + `
    <div class="kqd-acties" style="margin-bottom:12px"><button class="btn ghost small" id="terug" type="button">← Terug zonder opslaan</button></div>
    <h2>${m.id ? 'Set bewerken' : 'Nieuwe set'}</h2>
    <div class="card"><div class="row">
      <div><label for="nm">Naam van de set</label><input id="nm" maxlength="60" value="${esc(m.naam)}" placeholder="bijvoorbeeld Koude Oorlog les 2"></div>
      <div><label for="th">Thema</label><select id="th">${Object.keys(THEMAS).map(k => `<option value="${k}" ${m.thema === k ? 'selected' : ''}>${esc(THEMAS[k])}</option>`).join('')}</select></div>
    </div></div>
    <h2>Vragen plakken uit een chat met Claude</h2>
    <div class="card kqd-import">
      <p>Laat Claude de vragen maken in dit formaat. Kopieer de opdracht, vul het aantal en het onderwerp in en plak het antwoord van Claude hieronder.</p>
      <div class="kqd-acties"><button class="btn ghost small" id="kopie" type="button">Kopieer opdracht voor Claude</button><span id="kopmsg" class="small-note" role="status"></span></div>
      <label for="imp">Geplakte vragen</label>
      <textarea id="imp" spellcheck="false" placeholder="Vraag: ...&#10;A: ...&#10;B: ...&#10;C: ...&#10;D: ...&#10;Juist: B"></textarea>
      <div class="kqd-acties" style="margin-top:10px"><button class="btn small" id="impgo" type="button">Controleer en voeg toe</button></div>
      <div id="impres" aria-live="polite">${importMsg || ''}</div>
    </div>
    <div id="ctrl" aria-live="polite">${controleHtml()}</div>
    <h2>Vragen (${m.vragen.length})</h2>
    ${kaarten}
    <div class="kqd-acties"><button class="btn ghost" id="plus" type="button">Vraag toevoegen</button></div>
    <div class="kqd-acties" style="margin-top:18px"><button class="btn" id="opslaan" type="button">Opslaan</button><span class="msg" id="msg" role="alert"></span></div>`, true);

  $('#terug').onclick = () => { if (confirm('Terug naar het overzicht? Niet opgeslagen wijzigingen gaan verloren.')) loadHome(); };
  $('#nm').oninput = e => { m.naam = e.target.value; };
  $('#th').onchange = e => { m.thema = e.target.value; };
  $('#plus').onclick = () => { m.vragen.push(leegeVraag()); viewEditor(); window.scrollTo(0, document.body.scrollHeight); };
  $('#kopie').onclick = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(PROMPT_CLAUDE); ok = true; } catch (e) {}
    $('#kopmsg').textContent = ok ? 'Gekopieerd. Plak de opdracht in een chat met Claude.' : 'Kopiëren lukte niet. Selecteer de tekst zelf in het vak hieronder.';
    if (!ok) { const t = $('#imp'); t.value = PROMPT_CLAUDE; t.select(); }
  };
  $('#impgo').onclick = () => {
    const res = parseVragen($('#imp').value);
    if (!res.vragen.length && !res.fouten.length) { viewEditor('<div class="kqd-fouten">Er zijn geen vragen gevonden. Elke vraag begint met Vraag: en heeft antwoorden A en B (en C en D) en een regel Juist:.</div>'); return; }
    const leeg = m.vragen.length === 1 && !m.vragen[0].vraag.trim() && m.vragen[0].opties.every(o => !o.trim());
    if (leeg && res.vragen.length) m.vragen = [];
    res.vragen.forEach(v => m.vragen.push(v));
    let html = '';
    if (res.vragen.length) html += `<div class="kqd-ok">${res.vragen.length} ${res.vragen.length === 1 ? 'vraag' : 'vragen'} toegevoegd. Controleer ze hieronder.</div>`;
    if (res.fouten.length) html += `<div class="kqd-fouten">Deze vragen zijn niet toegevoegd:<ul>${res.fouten.map(f => `<li>${esc(f)}</li>`).join('')}</ul>Verbeter de tekst en plak alleen die vragen opnieuw.</div>`;
    viewEditor(html);
  };
  app.querySelectorAll('.kqd-vraag').forEach(card => {
    const qi = parseInt(card.dataset.qi, 10);
    card.addEventListener('input', e => {
      const f = e.target.dataset.f, q = m.vragen[qi];
      if (f === 'vraag') q.vraag = e.target.value;
      else if (f === 'optie') q.opties[parseInt(e.target.dataset.o, 10)] = e.target.value;
      else if (f === 'tijd') q.tijd = parseInt(e.target.value, 10) || 15;
      ververs();
    });
    card.addEventListener('change', e => {
      const f = e.target.dataset.f, q = m.vragen[qi];
      if (f === 'juist') q.juist = parseInt(e.target.value, 10);
      else if (f === 'dubbel') q.dubbel = e.target.checked;
      ververs();
    });
    card.querySelectorAll('[data-act]').forEach(b => b.onclick = () => {
      const a = b.dataset.act;
      if (a === 'del') {
        if (!confirm('Vraag ' + (qi + 1) + ' verwijderen?')) return;
        m.vragen.splice(qi, 1);
        if (!m.vragen.length) m.vragen.push(leegeVraag());
      } else if (a === 'up' && qi > 0) { [m.vragen[qi - 1], m.vragen[qi]] = [m.vragen[qi], m.vragen[qi - 1]]; }
      else if (a === 'down' && qi < m.vragen.length - 1) { [m.vragen[qi + 1], m.vragen[qi]] = [m.vragen[qi], m.vragen[qi + 1]]; }
      viewEditor();
    });
  });
  $('#opslaan').onclick = opslaan;
}

async function opslaan() {
  const m = model;
  const msg = $('#msg');
  if (!m.naam.trim()) { msg.textContent = 'Geef de set een naam.'; $('#nm').focus(); return; }
  for (let i = 0; i < m.vragen.length; i++) {
    const q = m.vragen[i];
    if (!q.vraag.trim()) { msg.textContent = 'Vraag ' + (i + 1) + ' heeft nog geen tekst.'; return; }
    if (q.opties.some(o => !o.trim())) { msg.textContent = 'Bij vraag ' + (i + 1) + ' mist een antwoord.'; return; }
    if (q.juist === null || q.juist === undefined) { msg.textContent = 'Kies bij vraag ' + (i + 1) + ' het juiste antwoord.'; return; }
    if (!(q.tijd >= 5 && q.tijd <= 120)) { msg.textContent = 'Bij vraag ' + (i + 1) + ' ligt de tijd tussen 5 en 120 seconden.'; return; }
  }
  const b = $('#opslaan'); b.disabled = true;
  const r = await rpc('kq_set_save', { p_password: pw, p_id: m.id, p_naam: m.naam, p_thema: m.thema, p_vragen: m.vragen });
  b.disabled = false;
  if (r.error) { msg.textContent = kerr(r.error); return; }
  loadHome('Opgeslagen: ' + m.naam.trim() + ' met ' + r.aantal + (r.aantal === 1 ? ' vraag.' : ' vragen.'));
}

/* ---------- Plakken: tekst omzetten naar vragen ---------- */
function parseVragen(tekst) {
  const KEY = /^\s*(vraag(?:\s*\d+)?|[a-d]|juist|goed|antwoord|dubbel|tijd)\s*[:.)]\s*(.*)$/i;
  const blokken = [];
  let cur = null, last = null;
  String(tekst || '').replace(/\r/g, '').split('\n').forEach(regel => {
    if (!regel.trim()) { last = null; return; }
    const k = regel.match(KEY);
    if (k) {
      const sleutel = k[1].toLowerCase().replace(/\s*\d+$/, ''), w = k[2].trim();
      if (sleutel === 'vraag') { cur = { vraag: w, opts: {}, juist: null, juistTekst: '', dubbel: false, tijd: 15 }; blokken.push(cur); last = 'vraag'; return; }
      if (!cur) return;
      if (/^[a-d]$/.test(sleutel)) { cur.opts[sleutel] = w; last = sleutel; return; }
      if (sleutel === 'juist' || sleutel === 'goed' || sleutel === 'antwoord') {
        const l = w.match(/^([a-d])\s*(?:[).:\-]|$)/i);
        if (l) cur.juist = 'abcd'.indexOf(l[1].toLowerCase()); else cur.juistTekst = w;
        last = null; return;
      }
      if (sleutel === 'dubbel') { cur.dubbel = /^(ja|j|yes|y|true|waar|1|x|dubbel)\b/i.test(w); last = null; return; }
      if (sleutel === 'tijd') { cur.tijd = parseInt(w, 10); last = null; return; }
    }
    if (cur && last) {
      const t = regel.trim();
      if (last === 'vraag') cur.vraag += ' ' + t; else cur.opts[last] += ' ' + t;
    }
  });
  const vragen = [], fouten = [];
  blokken.forEach((b, i) => {
    const fout = t => fouten.push('Vraag ' + (i + 1) + ': ' + t);
    if (!b.vraag.trim()) return fout('de vraagtekst ontbreekt');
    if (b.vraag.length > 300) return fout('de vraag is langer dan 300 tekens');
    const letters = ['a', 'b', 'c', 'd'].filter(l => (b.opts[l] || '').trim());
    const sleutel = letters.join('');
    if (sleutel !== 'abcd' && sleutel !== 'ab') return fout('gebruik de antwoorden A en B, of A tot en met D');
    const opties = letters.map(l => b.opts[l].trim());
    if (opties.some(o => o.length > 120)) return fout('een antwoord is langer dan 120 tekens');
    let juist = b.juist;
    if (juist === null && b.juistTekst) juist = opties.findIndex(o => o.toLowerCase() === b.juistTekst.toLowerCase());
    if (juist === null || juist < 0 || juist >= opties.length) return fout('geef het juiste antwoord op, bijvoorbeeld Juist: B');
    const tijd = Number.isFinite(b.tijd) ? b.tijd : 15;
    if (tijd < 5 || tijd > 120) return fout('de tijd ligt tussen 5 en 120 seconden');
    vragen.push({ vraag: b.vraag.trim(), opties, juist, dubbel: b.dubbel, tijd });
  });
  return { vragen, fouten };
}

if (pw) loadHome(); else viewLogin();
