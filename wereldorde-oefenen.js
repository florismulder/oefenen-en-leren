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
const plek = q => q.p ? 'reader, bladzijde ' + q.p : 'lessen over de EU';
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
  <div class="og-keuzes">${knop(0, 'Alle 120 vragen door elkaar')}${knop(1, HFD[1])}${knop(2, HFD[2])}${knop(3, HFD[3])}${knop(4, HFD[4])}<button class="og-keuze" id="open"><b>20 open vragen</b>${Object.keys(open).filter(k => open[k].punten !== undefined).length} van ${OPEN.length} zelf nagekeken</button></div>
  <p class="og-meta">De reader staat in Classwork · <a href="/geschiedenis">Terug naar Geschiedenis</a> · <button class="og-knop licht" id="reset">Voortgang wissen</button></p>`);
  app.querySelectorAll('.og-keuze[data-h]').forEach(b => b.addEventListener('click', () => nieuweRonde(+b.dataset.h)));
  app.querySelector('#open').addEventListener('click', () => { history.pushState({ s: 'ronde' }, ''); openLijst(); });
  app.querySelector('#reset').addEventListener('click', () => { if (!confirm('Alle voortgang en je antwoorden wissen?')) return; goed = {}; open = {}; bewaar(); bewaarOpen(); start(); });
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
    fb = `<p class="fb ${ok ? 'ok' : 'nok'}"><b>${ok ? 'Goed.' : 'Niet goed.'}</b> ${esc(q.u)} <span class="og-meta">(${esc(plek(q))})</span></p>`;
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
  const lijst = fout.length ? '<h3>Dit ging nog niet goed</h3><ul>' + fout.map(v => `<li><b>${esc(v.q.v)}</b><br>${esc(v.opts.find(o => o.juist).t)}. ${esc(v.q.u)} <span class="og-meta">(${esc(plek(v.q))})</span></li>`).join('') + '</ul><p>Lees deze stukken nog eens.</p>' : '<p>Alles goed. Pak nog een ronde of kies een ander onderwerp.</p>';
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
  ${klaar ? `<div class="og-model"><p><b>Goed antwoord, 4 punten.</b> ${esc(q.goed)}</p><p><b>Half antwoord, 2 punten.</b> ${esc(q.half)}</p><p class="og-meta">Lees het na: ${esc(plek(q))}</p></div><p><b>Hoeveel punten geef jij jezelf?</b></p><div class="og-acties">${[0, 1, 2, 3, 4].map(n => `<button class="og-knop${a.punten === n ? '' : ' licht'}" data-p="${n}" aria-pressed="${a.punten === n}">${n}</button>`).join('')}</div>` : ''}
  <div class="og-acties">${klaar ? '' : `<button class="og-knop" id="model"${(a.tekst || '').trim().length < 20 ? ' disabled' : ''}>Kijk je antwoord na</button>`}${klaar && volgende ? '<button class="og-knop" id="vlg">Volgende open vraag</button>' : ''}<button class="og-knop licht" id="lijst">Alle open vragen</button></div>${klaar ? '' : '<p class="og-meta">Schrijf eerst minstens 20 tekens. Dan kun je nakijken.</p>'}`);
  const veld = app.querySelector('#antw'), m = app.querySelector('#model');
  veld.addEventListener('input', () => { a.tekst = veld.value; bewaarOpen(); if (m) m.disabled = veld.value.trim().length < 20; });
  if (m) m.addEventListener('click', () => { a.gezien = true; bewaarOpen(); openVraag(id); });
  app.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { a.punten = +b.dataset.p; bewaarOpen(); openVraag(id); }));
  const v = app.querySelector('#vlg'); if (v) v.addEventListener('click', () => openVraag(volgende.id));
  app.querySelector('#lijst').addEventListener('click', openLijst);
}
/* Terug-knop van telefoon of browser gaat naar het scherm ervoor, niet uit de app */
function terug() { if (history.state && history.state.s === 'ronde') history.back(); else start(); }
window.addEventListener('popstate', () => start());
history.replaceState({ s: 'start' }, '');
start();
