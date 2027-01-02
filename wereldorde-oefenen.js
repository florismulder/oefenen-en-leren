/* Oefenvragen De nieuwe wereldorde: 120 meerkeuzevragen en 20 open vragen. Open voor iedereen, zonder code. Voortgang staat alleen in deze browser. */
const app = document.getElementById('app');
const ALLE = window.OEFENVRAGEN, OPEN = window.OPENVRAGEN;
const KEY = 'wereldorde_oefenen_goed';
const RONDE = 10;
const LET = ['A', 'B', 'C', 'D'];
const HFD = { 1: 'Van 1991 tot nu', 2: 'Vier spelers en economisch imperialisme', 3: 'Bron, feit en mening', 4: 'Extra: de instituties van de EU' };
let goed = {};
try { goed = JSON.parse(store.get(KEY) || '{}') || {}; } catch (e) { goed = {}; }
function bewaar() { store.set(KEY, JSON.stringify(goed)); }
function mix(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const sleutel = q => 'v' + q.id;
/* Link naar de kaart in de reader. Zonder kaart: het hoofdstuk op die bladzijde. */
const KAART = {"De Golfoorlog": 1, "Rusland in crisis": 2, "De NAVO groeit naar het oosten": 3, "11 september": 4, "China wordt groot": 5, "De financiële crisis": 6, "De Krim en MH17": 7, "De handelsoorlog": 8, "Oorlog in Oekraïne": 9, "De VS breekt met een traditie": 10, "De Verenigde Staten": 11, "Rusland": 12, "China": 13, "Europa": 14, "VS: grondstoffen uit Oekraïne": 15, "VS: Venezuela en Cuba": 16, "Rusland: gas als drukmiddel": 17, "China: haven in Sri Lanka": 18, "China: Honduras": 19, "Europa: vissen bij West-Afrika": 20};
const plek = q => q.p ? `<a href="/wereldorde-reader#${KAART[q.k] ? 'kaart' + KAART[q.k] : 'blz' + q.p}" target="_blank" rel="noopener">reader, bladzijde ${q.p}</a>` : 'lessen over de EU';
const OKEY = 'wereldorde_oefenen_open';
let open = {};
try { open = JSON.parse(store.get(OKEY) || '{}') || {}; } catch (e) { open = {}; }
function bewaarOpen() { store.set(OKEY, JSON.stringify(open)); }
let ronde = null;

function head() {
  return '<header class="top"><div class="brand">Oefenvragen De nieuwe wereldorde</div><div class="sub">Oefenen en leren · Mediacollege Amsterdam</div></header>';
}
function render(h) { app.innerHTML = head() + '<main class="card">' + h + '</main>'; window.scrollTo(0, 0); }
function telGoed(h) { return ALLE.filter(q => (!h || q.h === h) && goed[sleutel(q)]).length; }
function totaal(h) { return ALLE.filter(q => !h || q.h === h).length; }

function start() {
  ronde = null;
  const knop = (h, titel) => {
    const g = telGoed(h), t = totaal(h);
    return `<button class="og-keuze" data-h="${h}"><b>${esc(titel)}</b>${g} van ${t} goed beantwoord<div class="og-bar"><span style="width:${Math.round(100 * g / t)}%"></span></div></button>`;
  };
  render(`<p>Kies wat je wilt oefenen. Je krijgt steeds ${RONDE} vragen. Na elk antwoord zie je de uitleg. Je hoeft niet in te loggen. Je voortgang blijft in deze browser.</p>
  <p><b>De toets:</b> 27 van deze meerkeuzevragen en 3 van deze open vragen staan op de toets. Je weet niet welke. Leer dus uit de reader en oefen daarna alles.</p>
  <button class="og-toets" id="toets"><b>${toets && !toets.klaar ? 'Ga verder met je oefentoets' : 'Maak de oefentoets'}</b><span>27 meerkeuzevragen en 3 open vragen in 30 minuten. Net als de echte toets.</span></button>
  <h3>Of oefen per onderwerp</h3>
  <div class="og-keuzes">${knop(0, 'Alle 120 vragen door elkaar')}${knop(1, HFD[1])}${knop(2, HFD[2])}${knop(3, HFD[3])}${knop(4, HFD[4])}<button class="og-keuze" id="open"><b>20 open vragen</b>${Object.keys(open).filter(k => open[k].punten !== undefined).length} van ${OPEN.length} zelf nagekeken</button></div>
  <p class="og-meta"><a href="/wereldorde-reader">Naar de reader</a> · <a href="/geschiedenis">Terug naar Geschiedenis</a> · <button class="og-knop licht" id="reset">Voortgang wissen</button></p>`);
  app.querySelectorAll('.og-keuze[data-h]').forEach(b => b.addEventListener('click', () => nieuweRonde(+b.dataset.h)));
  app.querySelector('#toets').addEventListener('click', () => { history.pushState({ s: 'ronde' }, ''); if (toets && !toets.klaar) toetsVraag(); else if (toets && toets.v.some(v => v.o !== undefined && v.punten === undefined)) nakijken(); else toetsUitleg(); });
  app.querySelector('#open').addEventListener('click', () => { history.pushState({ s: 'ronde' }, ''); openLijst(); });
  app.querySelector('#reset').addEventListener('click', () => { if (!confirm('Alle voortgang en je antwoorden wissen?')) return; goed = {}; open = {}; toets = null; bewaar(); bewaarOpen(); bewaarToets(); start(); });
}

function nieuweRonde(h) {
  const pool = ALLE.filter(q => !h || q.h === h);
  const nieuw = mix(pool.filter(q => !goed[sleutel(q)]));
  const oud = mix(pool.filter(q => goed[sleutel(q)]));
  const vragen = nieuw.concat(oud).slice(0, RONDE);
  ronde = { h, i: 0, score: 0, vragen: mix(vragen).map(q => {
    const opts = mix(q.o.map((t, n) => ({ t, juist: n === 0 })));
    return { q, opts, gekozen: null };
  }) };
  const st = history.state && history.state.s;
  if (st === 'start') history.pushState({ s: 'ronde' }, ''); else history.replaceState({ s: 'ronde' }, '');
  toon();
}

function toon() {
  const r = ronde, v = r.vragen[r.i], q = v.q;
  const klaar = v.gekozen !== null;
  const opts = v.opts.map((o, n) => {
    let cls = 'opt';
    if (klaar) cls += o.juist ? ' goed' : (n === v.gekozen ? ' fout' : '');
    return `<li><button type="button" class="${cls}" data-n="${n}" ${klaar ? 'aria-disabled="true"' : ''}><span class="let">${LET[n]}</span><span>${esc(o.t)}</span></button></li>`;
  }).join('');
  let fb = '';
  if (klaar) {
    const ok = v.opts[v.gekozen].juist;
    fb = `<p class="fb ${ok ? 'ok' : 'nok'}"><b>${ok ? 'Goed.' : 'Niet goed.'}</b> ${esc(q.u)} <span class="og-meta">(${(plek(q))})</span></p>`;
  }
  const laatste = r.i === r.vragen.length - 1;
  render(`<p class="og-meta">Vraag ${r.i + 1} van ${r.vragen.length} · ${esc(q.k)}</p>
  <div class="og-bar"><span style="width:${Math.round(100 * r.i / r.vragen.length)}%"></span></div>
  <p class="og-vraag">${esc(q.v)}</p><ul class="opts">${opts}</ul>${fb}
  <div class="og-acties">${klaar ? `<button class="og-knop" id="volgende">${laatste ? 'Bekijk je score' : 'Volgende vraag'}</button>` : ''}<button class="og-knop licht" id="stop">Stoppen</button></div>`);
  app.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
    if (v.gekozen !== null) return;
    v.gekozen = +b.dataset.n;
    if (v.opts[v.gekozen].juist) { r.score++; goed[sleutel(q)] = 1; bewaar(); }
    toon();
  }));
  const vb = app.querySelector('#volgende');
  if (vb) vb.addEventListener('click', () => { if (laatste) einde(); else { r.i++; toon(); } });
  app.querySelector('#stop').addEventListener('click', terug);
}

function einde() {
  const r = ronde;
  const fout = r.vragen.filter(v => !v.opts[v.gekozen].juist);
  const lijst = fout.length ? '<h3>Dit ging nog niet goed</h3><ul>' + fout.map(v => `<li><b>${esc(v.q.v)}</b><br>${esc(v.opts.find(o => o.juist).t)}. ${esc(v.q.u)} <span class="og-meta">(${(plek(v.q))})</span></li>`).join('') + '</ul><p>Lees deze stukken nog eens.</p>' : '<p>Alles goed. Pak nog een ronde of kies een ander onderwerp.</p>';
  render(`<p class="og-meta">Klaar</p><p class="og-score">${r.score} van ${r.vragen.length} goed</p>${lijst}
  <div class="og-acties"><button class="og-knop" id="weer">Nog een ronde</button><button class="og-knop licht" id="menu">Terug naar het begin</button></div>`);
  app.querySelector('#weer').addEventListener('click', () => nieuweRonde(r.h));
  app.querySelector('#menu').addEventListener('click', terug);
}
/* Open vragen: zelf schrijven, daarna zelf nakijken met het antwoordmodel */
function openLijst() {
  render(`<p class="og-meta">Open vragen</p><h3>20 open vragen</h3><p>Je beoordeelt steeds een kort bericht. Schrijf eerst zelf je antwoord. Kijk het daarna na met het antwoordmodel. Op de toets krijg je per open vraag maximaal 4 punten.</p>
  <p class="og-meta">De berichten zijn gemaakt om te oefenen. Land A en land B bestaan niet echt.</p>
  <div class="og-keuzes">${OPEN.map(q => { const a = open[q.id] || {}; return `<button class="og-keuze" data-o="${q.id}"><b>${q.id}. ${esc(q.k)}</b>${a.punten !== undefined ? 'Nagekeken: ' + a.punten + ' van 4 punten' : a.tekst ? 'Begonnen' : 'Nog niet gemaakt'}</button>`; }).join('')}</div>
  <div class="og-acties"><button class="og-knop licht" id="menu">Terug naar het begin</button></div>`);
  app.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => openVraag(+b.dataset.o)));
  app.querySelector('#menu').addEventListener('click', terug);
}
function openVraag(id) {
  const q = OPEN.find(x => x.id === id), a = open[id] || (open[id] = {}), klaar = !!a.gezien, volgende = OPEN.find(x => x.id === id + 1);
  render(`<p class="og-meta">Open vraag ${id} van ${OPEN.length} · ${esc(q.k)}</p>
  <blockquote class="og-bericht">${esc(q.b)}</blockquote><p class="og-vraag">${esc(q.v)}</p>
  <label class="og-label" for="antw">Jouw antwoord</label><textarea id="antw" class="og-tekst" rows="6" maxlength="900">${esc(a.tekst || '')}</textarea>
  ${klaar ? `<div class="og-model"><p><b>Goed antwoord, 4 punten.</b> ${esc(q.goed)}</p><p><b>Half antwoord, 2 punten.</b> ${esc(q.half)}</p><p class="og-meta">Lees het na: ${(plek(q))}</p></div><p><b>Hoeveel punten geef jij jezelf?</b></p><div class="og-acties">${[0, 1, 2, 3, 4].map(n => `<button class="og-knop${a.punten === n ? '' : ' licht'}" data-p="${n}" aria-pressed="${a.punten === n}">${n}</button>`).join('')}</div>` : ''}
  <div class="og-acties">${klaar ? '' : `<button class="og-knop" id="model"${(a.tekst || '').trim().length < 20 ? ' disabled' : ''}>Kijk je antwoord na</button>`}${klaar && volgende ? '<button class="og-knop" id="vlg">Volgende open vraag</button>' : ''}<button class="og-knop licht" id="lijst">Alle open vragen</button></div>${klaar ? '' : '<p class="og-meta">Schrijf eerst minstens 20 tekens. Dan kun je nakijken.</p>'}`);
  const veld = app.querySelector('#antw'), m = app.querySelector('#model');
  veld.addEventListener('input', () => { a.tekst = veld.value; bewaarOpen(); if (m) m.disabled = veld.value.trim().length < 20; });
  if (m) m.addEventListener('click', () => { a.gezien = true; bewaarOpen(); openVraag(id); });
  app.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { a.punten = +b.dataset.p; bewaarOpen(); openVraag(id); }));
  const v = app.querySelector('#vlg'); if (v) v.addEventListener('click', () => openVraag(volgende.id));
  app.querySelector('#lijst').addEventListener('click', openLijst);
}
/* Oefentoets: zelfde opbouw als de echte toets. De EU-vragen doen niet mee, want die staan niet in de reader. */
const TKEY = 'wereldorde_oefentoets', TIJD = 30 * 60, MIX = { 1: 12, 2: 9, 3: 6 };
let toets = null, klok = null;
try { toets = JSON.parse(store.get(TKEY) || 'null'); } catch (e) { toets = null; }
function bewaarToets() { store.set(TKEY, JSON.stringify(toets)); }
function stopKlok() { clearInterval(klok); klok = null; }
function over() { return Math.max(0, TIJD - Math.floor((Date.now() - toets.start) / 1000)); }
function tijdTekst(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function cijfer(p) { return (p <= 27 ? 1 + 4.5 * p / 27 : 5.5 + 4.5 * (p - 27) / 12).toFixed(1).replace('.', ','); }
const mcVraag = id => ALLE.find(q => q.id === id), openVr = id => OPEN.find(q => q.id === id);
const gemaakt = v => v.o !== undefined ? v.tekst.trim().length > 0 : v.keus !== null;

function toetsUitleg() {
  render(`<h3>Oefentoets</h3><p>Deze toets is net zo opgebouwd als de echte toets.</p>
  <ul><li>27 meerkeuzevragen van 1 punt. Gebruik daar ongeveer 20 minuten voor.</li><li>3 open vragen van 4 punten. Gebruik daar ongeveer 10 minuten voor.</li><li>Met 27 van de 39 punten heb je een 5,5.</li></ul>
  <p>Leg je reader en je telefoon weg. Je ziet de uitleg pas aan het eind. De tijd loopt door, ook als je de pagina sluit. Je krijgt elke keer andere vragen.</p>
  <div class="og-acties"><button class="og-knop" id="begin">Start de oefentoets</button><button class="og-knop licht" id="menu">Terug</button></div>`);
  app.querySelector('#begin').addEventListener('click', () => {
    const mc = mix([1, 2, 3].reduce((l, h) => l.concat(mix(ALLE.filter(q => q.h === h)).slice(0, MIX[h])), []));
    toets = { start: Date.now(), i: 0, klaar: false, v: mc.map(q => ({ m: q.id, volg: mix([0, 1, 2, 3]), keus: null })).concat(mix(OPEN).slice(0, 3).map(q => ({ o: q.id, tekst: '' }))) };
    bewaarToets(); toetsVraag();
  });
  app.querySelector('#menu').addEventListener('click', terug);
}
function startKlok() {
  stopKlok();
  const tik = () => {
    const s = over(), e = app.querySelector('#klok'); if (e) { e.textContent = tijdTekst(s); e.classList.toggle('bijna', s <= 300); }
    if (s <= 0) { stopKlok(); toets.tijdOp = true; inleveren(); }
  };
  klok = setInterval(tik, 1000); tik();
}
function toetsVraag() {
  if (over() <= 0) { toets.tijdOp = true; return inleveren(); }
  const v = toets.v[toets.i], n = toets.i, laatste = n === toets.v.length - 1;
  let inhoud;
  if (v.m) {
    const q = mcVraag(v.m);
    inhoud = `<p class="og-vraag">${esc(q.v)}</p><ul class="opts">${v.volg.map((k, x) => `<li><button type="button" class="opt${v.keus === k ? ' gekozen' : ''}" data-k="${k}" aria-pressed="${v.keus === k}"><span class="let">${LET[x]}</span><span>${esc(q.o[k])}</span></button></li>`).join('')}</ul>`;
  } else {
    const q = openVr(v.o);
    inhoud = `<blockquote class="og-bericht">${esc(q.b)}</blockquote><p class="og-vraag">${esc(q.v)}</p><label class="og-label" for="antw">Jouw antwoord</label><textarea id="antw" class="og-tekst" rows="6" maxlength="900">${esc(v.tekst)}</textarea>`;
  }
  render(`<div class="og-kop"><p class="og-meta">Vraag ${n + 1} van ${toets.v.length} · ${v.m ? '1 punt' : 'open vraag, 4 punten'}</p><p class="og-klok">Nog <b id="klok"></b></p></div>
  <div class="og-nav">${toets.v.map((x, k) => `<button data-i="${k}" class="${gemaakt(x) ? 'af' : ''}"${k === n ? ' aria-current="true"' : ''} aria-label="Vraag ${k + 1}${gemaakt(x) ? ', gemaakt' : ''}">${k + 1}</button>`).join('')}</div>
  ${inhoud}<div class="og-acties">${n ? '<button class="og-knop licht" id="vorige">Vorige</button>' : ''}${laatste ? '' : '<button class="og-knop" id="verder">Volgende</button>'}<button class="og-knop${laatste ? '' : ' licht'}" id="klaar">Lever in</button></div>`);
  const ga = k => { toets.i = k; bewaarToets(); toetsVraag(); };
  app.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { v.keus = +b.dataset.k; bewaarToets(); toetsVraag(); }));
  app.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => ga(+b.dataset.i)));
  const a = app.querySelector('#antw'); if (a) a.addEventListener('input', () => { v.tekst = a.value; bewaarToets(); app.querySelector(`[data-i="${n}"]`).classList.toggle('af', gemaakt(v)); });
  const vo = app.querySelector('#vorige'); if (vo) vo.addEventListener('click', () => ga(n - 1));
  const ve = app.querySelector('#verder'); if (ve) ve.addEventListener('click', () => ga(n + 1));
  app.querySelector('#klaar').addEventListener('click', () => {
    const leeg = toets.v.filter(x => !gemaakt(x)).length;
    if (confirm(leeg ? 'Je hebt ' + leeg + (leeg === 1 ? ' vraag' : ' vragen') + ' nog niet gemaakt. Toch inleveren?' : 'Weet je zeker dat je wilt inleveren?')) inleveren();
  });
  startKlok();
}
function inleveren() {
  stopKlok(); toets.klaar = true;
  toets.v.forEach(v => { if (v.o !== undefined && !v.tekst.trim()) v.punten = 0; if (v.m && v.keus === 0) goed[sleutel(mcVraag(v.m))] = 1; });
  bewaar(); bewaarToets(); nakijken();
}
/* Eerst de open vragen zelf nakijken, daarna de uitslag */
function nakijken() {
  const o = toets.v.filter(v => v.o !== undefined), wacht = o.filter(v => v.punten === undefined).length;
  if (!wacht) return uitslag();
  render(`<h3>${toets.tijdOp ? 'De tijd is om' : 'Ingeleverd'}</h3><p>Kijk eerst zelf je open vragen na. Wees eerlijk. Daarna zie je je uitslag.</p>${o.map(v => {
    const q = openVr(v.o);
    return `<div class="og-model"><p class="og-meta">${esc(q.k)}</p><blockquote class="og-bericht">${esc(q.b)}</blockquote><p><b>${esc(q.v)}</b></p><p><b>Jouw antwoord:</b> ${v.tekst.trim() ? esc(v.tekst) : 'Niet ingevuld, dus 0 punten.'}</p><p><b>Goed antwoord, 4 punten.</b> ${esc(q.goed)}</p><p><b>Half antwoord, 2 punten.</b> ${esc(q.half)}</p>${v.tekst.trim() ? `<div class="og-acties" role="group" aria-label="Punten">${[0, 1, 2, 3, 4].map(n => `<button class="og-knop${v.punten === n ? '' : ' licht'}" data-q="${v.o}" data-p="${n}" aria-pressed="${v.punten === n}">${n}</button>`).join('')}</div>` : ''}</div>`;
  }).join('')}<div class="og-acties"><button class="og-knop" id="uitslag" disabled>Bekijk je uitslag</button></div>`);
  const gekozen = {}, knop = app.querySelector('#uitslag');
  app.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => {
    gekozen[b.dataset.q] = +b.dataset.p;
    app.querySelectorAll(`[data-q="${b.dataset.q}"]`).forEach(x => { x.classList.toggle('licht', x !== b); x.setAttribute('aria-pressed', x === b); });
    knop.disabled = Object.keys(gekozen).length < wacht;
  }));
  knop.addEventListener('click', () => { o.forEach(v => { if (gekozen[v.o] !== undefined) v.punten = gekozen[v.o]; }); bewaarToets(); uitslag(); });
}
function uitslag() {
  const mc = toets.v.filter(v => v.m), pm = mc.filter(v => v.keus === 0).length, po = toets.v.filter(v => v.o !== undefined).reduce((s, v) => s + v.punten, 0), p = pm + po;
  const fout = mc.filter(v => v.keus !== 0);
  render(`<p class="og-meta">Uitslag van je oefentoets</p><p class="og-score">${p} van 39 punten</p><p>Dat zou een <b>${cijfer(p)}</b> zijn. Meerkeuze: ${pm} van 27. Open vragen: ${po} van 12, zelf nagekeken.</p>
  <p>${p >= 27 ? 'Je zit op een voldoende. Kijk nog naar de vragen die niet goed gingen.' : 'Je hebt nog ' + (27 - p) + (27 - p === 1 ? ' punt' : ' punten') + ' nodig voor een 5,5. Lees de stukken hieronder na en probeer het opnieuw.'}</p>
  ${fout.length ? '<h3>Dit ging nog niet goed</h3><ul>' + fout.map(v => { const q = mcVraag(v.m); return `<li class="og-fout"><b>${esc(q.v)}</b><br>Jij koos: ${v.keus === null ? 'niets' : esc(q.o[v.keus])}<br>Goed is: ${esc(q.o[0])}<br>${esc(q.u)} <span class="og-meta">(${(plek(q))})</span></li>`; }).join('') + '</ul>' : '<p>Alle meerkeuzevragen zijn goed.</p>'}
  <div class="og-acties"><button class="og-knop" id="weer">Nieuwe oefentoets</button><button class="og-knop licht" id="menu">Terug naar het begin</button></div>`);
  app.querySelector('#weer').addEventListener('click', toetsUitleg);
  app.querySelector('#menu').addEventListener('click', terug);
}
/* Terug-knop van telefoon of browser gaat naar het scherm ervoor, niet uit de app */
function terug() { if (history.state && history.state.s === 'ronde') history.back(); else { stopKlok(); start(); } }
window.addEventListener('popstate', () => { stopKlok(); start(); });
history.replaceState({ s: 'start' }, '');
start();
