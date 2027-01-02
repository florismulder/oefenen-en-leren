/* E-learning: series maken door tekst te plakken */
const app = document.getElementById('app');
const $ = s => app.querySelector(s);
const NIVEAUS = { basis: 'Basis', standaard: 'Standaard', uitdaging: 'Uitdaging' };
const EERR = {
  naam_ongeldig: 'Geef de serie een naam van maximaal 60 tekens.',
  inhoud_ongeldig: 'De inhoud is niet goed. Controleer de tekst en probeer het opnieuw.',
  niet_gevonden: 'Deze serie bestaat niet meer.'
};
const eerr = c => EERR[c] || errText(c);

const PROMPT = `Maak een e-learning voor [ONDERWERP] voor MBO-studenten niveau 4. Aantal lessen: [AANTAL]. Niveaus: [KIES: basis, standaard, uitdaging of geen niveaus].

Elke les heeft:
- een casus uit de beroepspraktijk van een mediaredactiemedewerker (2 zinnen)
- 3 of 4 lesdoelen. Elk doel is één regel Doel: die past achter de woorden "Na deze les kun je".
- 2 meerkeuzevragen (de eerste is een keuze in de casus, met het gevolg als uitleg) en 1 volgordevraag
- per niveau 3 oefeningen en 1 bonusoefening van 5 tot 10 minuten

Gebruik eenvoudige taal op B1-niveau, met de echte vaktermen. Elke stap is één handeling. Geef bij elk goed én fout antwoord uitleg. Bij een fout antwoord geef je een hint en verklap je het goede antwoord niet. Maak de antwoorden ongeveer even lang.

Schrijf alles precies in dit formaat. Geen opmaak, geen nummering en geen extra tekst. Zet de items van een volgordevraag in de goede volgorde. Laat de regel Niveau weg als er geen niveaus zijn. Tip is een zoekterm. Filmpje, Tip en Link mogen weg. Verzin nooit een link.

Les: titel van de les
Casus: ...
Doel: een foto uitsnijden en rechtzetten
Doel: ...
Doel: ...
Filmpje: https://...
Vraag: ...
Goed: antwoord | uitleg
Fout: antwoord | hint
Fout: antwoord | hint
Volgorde: Zet de stappen in de goede volgorde
Item: ...
Item: ...
Item: ...
Uitleg: ...
Niveau: basis
Oefening: titel van de oefening
Stap: ...
Tip: ...
Link: https://...`;

let pw = null;
try { pw = sessionStorage.getItem('woii_docent'); } catch (e) {}
let model = null;

function draw(html) { app.innerHTML = html; window.scrollTo(0, 0); }
const header = () => `<div class="el-balk"><div class="el-balk-in"><span class="el-merk"><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><rect x="1" y="1" width="26" height="26" rx="8" fill="#FF00E7"/><path d="M6 11l8-4 8 4-8 4-8-4Z" fill="#fff"/><path d="M10 14v4c0 1.2 1.8 2.5 4 2.5s4-1.3 4-2.5v-4l-4 2-4-2Z" fill="#fff"/></svg>E-learning</span><img src="/logo-ma.jpg" alt="Mediacollege Amsterdam"></div></div><header class="el-kop"><p class="el-vak">Docent</p><h1>E-learning beheren</h1><p class="el-sub">Plak de oefeningen en deel de link</p></header>`;
function logout() {
  pw = null;
  try { sessionStorage.removeItem('woii_docent'); } catch (e) {}
  viewLogin();
}
function viewLogin(msg) {
  draw(header() + `<main class="card" style="max-width:420px"><h2>Inloggen</h2>
    <form id="f"><label for="pw">Wachtwoord</label><input id="pw" type="password" autocomplete="current-password">
    <button class="btn" type="submit">Inloggen</button></form><p class="msg" role="alert">${esc(msg || '')}</p></main>`);
  $('#f').onsubmit = async e => {
    e.preventDefault();
    const p = $('#pw').value;
    $('.btn').disabled = true;
    const r = await rpc('el_list', { p_password: p });
    if (r.error) { viewLogin(eerr(r.error)); return; }
    pw = p;
    try { sessionStorage.setItem('woii_docent', p); } catch (e2) {}
    viewHome(r.series);
  };
  $('#pw').focus();
}
async function loadHome(melding) {
  const r = await rpc('el_list', { p_password: pw });
  if (r.error) {
    if (r.error === 'verkeerd_wachtwoord') { logout(); return; }
    viewLogin(eerr(r.error)); return;
  }
  viewHome(r.series, melding);
}
function viewHome(series, melding) {
  draw(header() + `
    <div class="el-acties"><button class="btn" id="nieuw" type="button">Nieuwe serie</button><button class="btn ghost" id="uit" type="button">Uitloggen</button></div>
    ${melding ? `<p class="el-melding" role="status">${esc(melding)}</p>` : ''}
    <h2>Mijn series</h2>
    ${series.length ? series.map(s => `<div class="card el-rij"><div><b>${esc(s.naam)}</b><span>${s.lessen} ${s.lessen === 1 ? 'les' : 'lessen'}</span></div>
      <div class="el-acties"><button class="btn small" data-open="${esc(s.id)}" type="button">Openen</button><button class="btn small danger" data-del="${esc(s.id)}" data-naam="${esc(s.naam)}" type="button">Verwijderen</button></div></div>`).join('')
    : '<p>Nog geen series. Maak je eerste serie met de knop hierboven.</p>'}`);
  $('#uit').onclick = logout;
  $('#nieuw').onclick = () => { model = { id: null, slug: null, naam: '', tekst: '' }; viewEditor(); };
  app.querySelectorAll('[data-open]').forEach(b => b.onclick = () => openSerie(b.dataset.open));
  app.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    if (!confirm('Serie ' + b.dataset.naam + ' definitief verwijderen? De links werken dan niet meer.')) return;
    const r = await rpc('el_delete', { p_password: pw, p_id: b.dataset.del });
    if (r.error) { alert(eerr(r.error)); return; }
    loadHome('Verwijderd.');
  });
}
async function openSerie(id, melding) {
  const r = await rpc('el_open', { p_password: pw, p_id: id });
  if (r.error) { alert(eerr(r.error)); return; }
  const s = r.serie;
  model = { id: s.id, slug: s.slug, naam: s.naam, tekst: naarTekst(s.lessen), lessen: s.lessen };
  viewEditor(melding);
}

/* ---------- Plakformaat ---------- */
function parseSerie(tekst) {
  const lessen = [], fouten = [];
  let les = null, niv = null, oef = null, vraag = null, laatste = null;
  const KEY = /^\s*(les|casus|doel|filmpje|vraag|goed|fout|volgorde|item|uitleg|niveau|oefening|stap|tip|link)(?:\s*\d+)?\s*:\s*(.*)$/i;
  String(tekst || '').replace(/\r/g, '').split('\n').forEach((regel, nr) => {
    const fout = t => { fouten.push('Regel ' + (nr + 1) + ': ' + t); };
    if (!regel.trim()) { laatste = null; return; }
    const k = regel.match(KEY);
    if (!k) {
      const t = regel.trim();
      if (laatste === 'stap') oef.stappen[oef.stappen.length - 1] += ' ' + t;
      else if (laatste === 'casus') les.casus += ' ' + t;
      else fout('deze regel begint niet met een bekend woord, zoals Les:, Vraag: of Stap:');
      return;
    }
    const sleutel = k[1].toLowerCase(), w = k[2].trim();
    laatste = null;
    if (!w) { if (!['filmpje', 'tip', 'link'].includes(sleutel)) fout('achter ' + k[1] + ': staat niets'); return; }
    if (sleutel === 'les') { les = { titel: w, casus: '', doel: '', doelen: [], filmpje: '', vragen: [], niveaus: [] }; lessen.push(les); niv = oef = vraag = null; return; }
    if (!les) return fout('begin eerst met Les:');
    const https = /^https:\/\/\S+$/i.test(w);
    if (sleutel === 'casus') { les.casus = w; laatste = sleutel; }
    else if (sleutel === 'doel') { les.doelen.push(w); if (!les.doel) les.doel = w; }
    else if (sleutel === 'filmpje') { if (https) les.filmpje = w; else fout('een filmpje begint met https://'); }
    else if (sleutel === 'vraag') { vraag = { soort: 'keuze', vraag: w, opties: [] }; les.vragen.push(vraag); }
    else if (sleutel === 'volgorde') { vraag = { soort: 'volgorde', vraag: w, items: [], uitleg: '' }; les.vragen.push(vraag); }
    else if (sleutel === 'goed' || sleutel === 'fout') {
      if (!vraag || vraag.soort !== 'keuze') return fout('zet eerst Vraag: boven ' + k[1] + ':');
      const d = w.split('|'), t = d.shift().trim(), u = d.join('|').trim();
      if (!t || !u) return fout('schrijf het zo: ' + k[1] + ': antwoord | uitleg');
      vraag.opties.push({ tekst: t, uitleg: u, goed: sleutel === 'goed' });
    } else if (sleutel === 'item' || sleutel === 'uitleg') {
      if (!vraag || vraag.soort !== 'volgorde') return fout('zet eerst Volgorde: boven ' + k[1] + ':');
      if (sleutel === 'item') vraag.items.push(w); else vraag.uitleg = w;
    } else if (sleutel === 'niveau') {
      const n = w.toLowerCase();
      if (!NIVEAUS[n]) return fout('kies basis, standaard of uitdaging');
      if (les.niveaus.some(x => x.niveau === n)) return fout('niveau ' + n + ' staat twee keer in deze les');
      if (les.niveaus.some(x => !x.niveau)) return fout('zet Niveau: boven de eerste oefening van de les');
      niv = { niveau: n, oefeningen: [] }; les.niveaus.push(niv); oef = vraag = null;
    } else if (sleutel === 'oefening') {
      if (!niv) { niv = { niveau: '', oefeningen: [] }; les.niveaus.push(niv); }
      oef = { titel: w, stappen: [], tip: '', link: '' }; niv.oefeningen.push(oef); vraag = null;
    } else {
      if (!oef) return fout('zet eerst Oefening: boven deze regel');
      if (sleutel === 'stap') { oef.stappen.push(w); laatste = sleutel; }
      else if (sleutel === 'tip') oef.tip = w;
      else if (https) oef.link = w;
      else fout('een link begint met https://');
    }
  });
  lessen.forEach(l => {
    const fout = t => fouten.push(l.titel + ': ' + t);
    if (!l.casus) fout('de regel Casus: ontbreekt');
    if (!l.doel) fout('de regel Doel: ontbreekt');
    l.vragen.forEach(v => {
      if (v.soort === 'keuze' && (v.opties.length < 2 || v.opties.filter(o => o.goed).length !== 1)) fout('de vraag "' + v.vraag + '" heeft precies 1 Goed: en minstens 1 Fout: nodig');
      if (v.soort === 'volgorde' && (v.items.length < 3 || !v.uitleg)) fout('de volgordevraag "' + v.vraag + '" heeft minstens 3 keer Item: en 1 keer Uitleg: nodig');
    });
    if (new Set(l.vragen.map(v => v.vraag)).size !== l.vragen.length) fout('twee vragen hebben dezelfde tekst');
    if (!l.niveaus.length) fout('deze les heeft nog geen oefeningen');
    l.niveaus.forEach(n => {
      if (!n.oefeningen.length) fout('niveau ' + n.niveau + ' heeft nog geen oefeningen');
      if (new Set(n.oefeningen.map(o => o.titel)).size !== n.oefeningen.length) fout('twee oefeningen hebben dezelfde titel');
      n.oefeningen.forEach(o => { if (!o.stappen.length) fout('oefening ' + o.titel + ' heeft nog geen stappen'); });
    });
  });
  if (!lessen.length && !fouten.length) fouten.push('Plak eerst je tekst. Begin met Les:');
  return { lessen, fouten };
}
function naarTekst(lessen) {
  const r = (k, w) => w ? k + ': ' + w + '\n' : '';
  return lessen.map(l => r('Les', l.titel) + r('Casus', l.casus) + ((l.doelen && l.doelen.length) ? l.doelen : [l.doel]).map(d => r('Doel', d)).join('') + r('Filmpje', l.filmpje) +
    (l.vragen || []).map(v => '\n' + (v.soort === 'keuze'
      ? r('Vraag', v.vraag) + v.opties.map(o => r(o.goed ? 'Goed' : 'Fout', o.tekst + ' | ' + o.uitleg)).join('')
      : r('Volgorde', v.vraag) + v.items.map(i => r('Item', i)).join('') + r('Uitleg', v.uitleg))).join('') +
    l.niveaus.map(n => '\n' + r('Niveau', n.niveau) + n.oefeningen.map(o => r('Oefening', o.titel) + o.stappen.map(x => r('Stap', x)).join('') + r('Tip', o.tip) + r('Link', o.link)).join('\n')).join('')).join('\n');
}

/* ---------- Bewerken ---------- */
function linksHtml() {
  if (!model.slug || !model.lessen) return '';
  const basis = location.origin + '/elearning?s=' + encodeURIComponent(model.slug);
  const rij = (naam, u) => `<li><span>${esc(naam)}</span><span class="el-acties"><a class="btn small ghost" href="${esc(u)}" target="_blank" rel="noopener">Bekijk</a><button class="btn small" data-kopie="${esc(u)}" type="button">Kopieer link</button></span></li>`;
  return `<h2>Links voor studenten</h2><div class="card"><ul class="el-links">${model.lessen.map((l, i) => {
    const u = basis + '&l=' + (i + 1);
    return l.niveaus.length > 1 ? l.niveaus.map(n => rij(l.titel + ', ' + NIVEAUS[n.niveau], u + '&n=' + n.niveau)).join('') : rij(l.titel, u);
  }).join('')}${model.lessen.length > 1 ? rij('Hele serie', basis) : ''}</ul><p class="small-note" role="status" id="lmsg"></p></div>`;
}
function viewEditor(melding) {
  draw(header() + `
    <div class="el-acties"><button class="btn ghost small" id="terug" type="button">Terug naar mijn series</button></div>
    ${melding ? `<p class="el-melding" role="status">${esc(melding)}</p>` : ''}
    <div class="card"><label for="nm">Naam van de serie</label><input id="nm" maxlength="60" value="${esc(model.naam)}" placeholder="bijvoorbeeld Opfriscursus techniek MR3">
      <label for="tx">Inhoud van de lessen</label>
      <p class="small-note">Laat Claude ze maken. Kopieer de opdracht, vul de blokhaken in en plak het antwoord hieronder.</p>
      <button class="btn ghost small" id="prompt" type="button">Kopieer opdracht voor Claude</button> <span class="small-note" id="pmsg" role="status"></span>
      <textarea id="tx" class="el-tekst" spellcheck="false" placeholder="Les: Photoshop&#10;Casus: Een klant wil vandaag nog een foto voor Instagram.&#10;Doel: Na deze les kun je een foto uitsnijden.&#10;Oefening: Foto uitsnijden&#10;Stap: Open de foto.">${esc(model.tekst)}</textarea>
      <div id="res" aria-live="polite"></div>
      <div class="el-acties"><button class="btn ghost" id="check" type="button">Controleer</button><button class="btn" id="save" type="button">Opslaan</button></div>
    </div>
    ${linksHtml()}`);
  $('#terug').onclick = () => {
    const veranderd = model.tekst.trim() !== (model.lessen ? naarTekst(model.lessen).trim() : '');
    if (!veranderd || confirm('Terug zonder opslaan? Je wijzigingen gaan verloren.')) loadHome();
  };
  $('#nm').oninput = e => { model.naam = e.target.value; };
  $('#tx').oninput = e => { model.tekst = e.target.value; };
  const kopieer = async (tekst, el, ok) => {
    try { await navigator.clipboard.writeText(tekst); el.textContent = ok; }
    catch (e) { window.prompt('Kopiëren lukt niet automatisch. Kopieer zelf:', tekst); }
  };
  $('#prompt').onclick = () => kopieer(PROMPT, $('#pmsg'), 'Gekopieerd.');
  app.querySelectorAll('[data-kopie]').forEach(b => b.onclick = () => kopieer(b.dataset.kopie, $('#lmsg'), 'Link gekopieerd.'));
  const controle = () => {
    const res = parseSerie(model.tekst);
    $('#res').innerHTML = res.fouten.length
      ? `<div class="el-fout"><b>Verbeter dit eerst:</b><ul>${res.fouten.slice(0, 12).map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>`
      : `<div class="el-melding"><b>Alles klopt.</b><ul>${res.lessen.map(l => `<li>${esc(l.titel)}: ${l.vragen.length} ${l.vragen.length === 1 ? 'vraag' : 'vragen'}, ${esc(l.niveaus.map(n => (n.niveau ? NIVEAUS[n.niveau] + ' ' : '') + n.oefeningen.length + (n.oefeningen.length === 1 ? ' oefening' : ' oefeningen')).join(', '))}</li>`).join('')}</ul></div>`;
    return res;
  };
  $('#check').onclick = controle;
  $('#save').onclick = async () => {
    const res = controle();
    if (res.fouten.length) return;
    if (!model.naam.trim()) { $('#res').innerHTML = '<div class="el-fout">Geef de serie een naam.</div>'; $('#nm').focus(); return; }
    $('#save').disabled = true;
    const r = await rpc('el_save', { p_password: pw, p_id: model.id, p_naam: model.naam, p_lessen: res.lessen });
    if (r.error) { $('#save').disabled = false; $('#res').innerHTML = `<div class="el-fout">${esc(eerr(r.error))}</div>`; return; }
    openSerie(r.id, 'Opgeslagen. De links staan hieronder.');
  };
}

if (pw) loadHome(); else viewLogin();
