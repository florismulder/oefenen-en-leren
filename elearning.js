/* E-learning: ontdekken, doen en terugkijken. Antwoorden blijven op het apparaat van de student. */
const app = document.getElementById('app');
const NIVEAUS = { basis: 'Basis', standaard: 'Standaard', uitdaging: 'Uitdaging' };
const DELEN = ['Start', 'Ontdekken', 'Doen', 'Terugkijken'];
const KAN = { ja: 'Ja', bijna: 'Bijna', nee: 'Nog niet' };
const REFLECTIE = [['lukte', 'Wat lukte goed?'], ['lastig', 'Wat was lastig?'], ['anders', 'Wat doe je de volgende keer anders?']];
const q = new URLSearchParams(location.search);
const slug = q.get('s') || '';
let serie, les, l, st, sleutel;

const $ = s => app.querySelector(s);
const kop = (titel, sub) => `<div class="el-balk"><div class="el-balk-in"><span class="el-merk"><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><rect x="1" y="1" width="26" height="26" rx="8" fill="#FF00E7"/><path d="M6 11l8-4 8 4-8 4-8-4Z" fill="#fff"/><path d="M10 14v4c0 1.2 1.8 2.5 4 2.5s4-1.3 4-2.5v-4l-4 2-4-2Z" fill="#fff"/></svg>E-learning</span><img src="/logo-ma.jpg" alt="Mediacollege Amsterdam"></div></div><header class="el-kop">${sub ? `<p class="el-vak">${esc(sub)}</p>` : ''}<h1>${esc(titel)}</h1></header>`;
const veilig = u => u && /^https:\/\//i.test(u);
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
/* Vaste husseling: na herladen staat alles op dezelfde plek, en nooit in de goede volgorde */
function hussel(n, zaad) {
  const a = [...Array(n).keys()].sort((x, y) => hash(zaad + x) - hash(zaad + y) || x - y);
  if (n > 1 && a.every((v, i) => v === i)) a.push(a.shift());
  return a;
}
const bewaar = () => store.set(sleutel, JSON.stringify(st));

function fout(tekst, knop) {
  app.innerHTML = kop('E-learning') + `<main class="card"><p>${esc(tekst)}</p>${knop ? '<button class="btn" id="opnieuw" type="button">Probeer opnieuw</button>' : ''}</main>`;
  if (knop) $('#opnieuw').onclick = laad;
}
function kiesLes() {
  app.innerHTML = kop(serie.naam, 'Kies de les') + `<main><div class="el-keuze">${serie.lessen.map((x, i) => `<a href="/elearning?s=${encodeURIComponent(slug)}&l=${i + 1}"><b>${esc(x.titel)}</b><span>Les ${i + 1}</span></a>`).join('')}</div></main>`;
}

const niveau = () => les.niveaus.length === 1 ? les.niveaus[0] : les.niveaus.find(n => n.niveau === st.niveau);
const oefKey = (n, o) => n.niveau + '|' + o.titel;
const vKey = v => v.vraag;
const doelen = () => (les.doelen && les.doelen.length) ? les.doelen : (les.doel ? [les.doel] : []);
/* Zelfcheck per lesdoel. Heeft een les maar één doel, dan per oefening zonder bonus. */
function checkItems(n) {
  if (doelen().length > 1) return doelen().map(d => ({ key: 'doel|' + d, titel: d }));
  const o = n.oefeningen.filter(x => !/^bonus\b/i.test(x.titel));
  return (o.length ? o : n.oefeningen).map(x => ({ key: oefKey(n, x), titel: x.titel }));
}
const goedBeantwoord = v => {
  const a = st.antwoorden[vKey(v)];
  return v.soort === 'keuze' ? a !== undefined && !!(v.opties[a] || {}).goed : !!a && a.goed === true;
};
function stand() {
  const n = niveau(), oef = n ? n.oefeningen : les.niveaus[0].oefeningen;
  const vragen = les.vragen || [];
  const delen = [
    [st.deel > 0 || st.gestart ? 1 : 0, 1],
    [vragen.filter(goedBeantwoord).length, vragen.length],
    [n ? oef.filter(o => st.oef[oefKey(n, o)] === 'gezien').length : 0, oef.length],
    [(n ? checkItems(n).filter(c => st.kan[c.key]).length : 0) + REFLECTIE.filter(([k]) => (st.tekst[k] || '').trim()).length, (n ? checkItems(n).length : 1) + REFLECTIE.length]
  ];
  /* Elk deel telt even zwaar mee */
  const tel = delen.filter(d => d[1] > 0);
  return { delen, pct: Math.round(100 * tel.reduce((s, d) => s + d[0] / d[1], 0) / tel.length) };
}
function tekenStand() {
  const s = stand(), pct = s.pct;
  $('.el-voortgang i').style.width = pct + '%';
  $('.el-voortgang b').textContent = pct + '% van de les';
  app.querySelectorAll('.el-stap').forEach((b, i) => b.classList.toggle('vol', s.delen[i][1] > 0 && s.delen[i][0] === s.delen[i][1]));
}

function toonLes() {
  app.innerHTML = kop(les.titel, serie.naam) + `<main>
    <div class="el-voortgang" role="status"><nav aria-label="Onderdelen van de les">${DELEN.map((d, i) => `<button type="button" class="el-stap" data-deel="${i}" ${st.deel === i ? 'aria-current="step"' : ''}><span class="el-bol">${i + 1}</span>${d}</button>`).join('')}</nav><span><i></i></span><b></b></div>
    <div id="deel"></div>
    <div class="el-blader">${st.deel > 0 ? '<button class="btn ghost" type="button" data-naar="' + (st.deel - 1) + '">Terug</button>' : '<span></span>'}${st.deel < 3 ? '<button class="btn" type="button" data-naar="' + (st.deel + 1) + '">Verder naar ' + DELEN[st.deel + 1].toLowerCase() + '</button>' : ''}</div>
    ${serie.lessen.length > 1 ? `<a class="el-terug" href="/elearning?s=${encodeURIComponent(slug)}">Andere les</a>` : ''}</main>`;
  app.querySelectorAll('[data-deel],[data-naar]').forEach(b => b.onclick = () => ga(parseInt(b.dataset.deel || b.dataset.naar, 10)));
  [deelStart, deelOntdekken, deelDoen, deelTerugkijken][st.deel]($('#deel'));
  tekenStand();
}
function ga(deel) {
  st.deel = deel; st.gestart = true; bewaar(); toonLes(); window.scrollTo(0, 0);
}

function deelStart(el) {
  el.innerHTML = `${les.casus ? `<p class="el-casus">${esc(les.casus)}</p>` : ''}
    <div class="el-doelen">${doelen().length > 1 ? `<h2 class="el-h">Na deze les kun je</h2><ul class="el-groot">${doelen().map(d => `<li>${esc(d)}</li>`).join('')}</ul>`
      : doelen().length ? `<h2 class="el-h">Dit kun je straks</h2><p class="el-groot">${esc(doelen()[0])}</p>` : ''}
    <p>Weet je al veel? Klik bovenaan direct naar het onderdeel dat je wilt.</p></div>`;
}

function deelOntdekken(el) {
  const vragen = les.vragen || [];
  el.innerHTML = `${veilig(les.filmpje) ? `<p><a class="btn ghost" href="${esc(les.filmpje)}" target="_blank" rel="noopener">Bekijk het filmpje</a></p>` : ''}
    ${vragen.length ? '' : '<p>Bij deze les zijn geen vragen. Ga verder naar doen.</p>'}
    <div class="el-raster el-vragen">${vragen.map((v, i) => `<section class="el-oef" data-v="${i}"></section>`).join('')}</div>`;
  el.querySelectorAll('[data-v]').forEach(sec => tekenVraag(sec, vragen[+sec.dataset.v], +sec.dataset.v));
}
function tekenVraag(sec, v, i) {
  const titel = `<h2><span class="el-nr">${i + 1}</span>${esc(v.vraag)}</h2>`;
  const herteken = () => { bewaar(); tekenVraag(sec, v, i); tekenStand(); };
  if (v.soort === 'keuze') {
    const a = st.antwoorden[vKey(v)], gekozen = v.opties[a];
    sec.innerHTML = titel + `<div class="el-opties">${hussel(v.opties.length, v.vraag).map((j, pos) => `<button type="button" data-o="${j}" class="${a === j ? (v.opties[j].goed ? 'goed' : 'mis') : ''}" aria-pressed="${a === j}"><span class="el-let" aria-hidden="true">${'ABCDEF'[pos]}</span><span>${esc(v.opties[j].tekst)}</span></button>`).join('')}</div>
      <div role="status">${gekozen ? `<p class="el-fb ${gekozen.goed ? 'goed' : 'mis'}"><b>${gekozen.goed ? 'Goed.' : 'Nog niet. Probeer een ander antwoord.'}</b> ${esc(gekozen.uitleg)}</p>` : ''}</div>`;
    sec.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { st.antwoorden[vKey(v)] = +b.dataset.o; herteken(); });
    return;
  }
  const a = st.antwoorden[vKey(v)] || { rij: [], goed: null };
  const vol = a.rij.length === v.items.length;
  const begin = a.rij.findIndex((x, k) => x !== k);
  sec.innerHTML = titel + `<p>Tik de stappen aan in de goede volgorde.</p>
    <ol class="el-rijtje">${a.rij.map(j => `<li>${esc(v.items[j])}</li>`).join('')}</ol>
    <div class="el-opties">${hussel(v.items.length, v.vraag).filter(j => !a.rij.includes(j)).map(j => `<button type="button" data-o="${j}"><span class="el-let rond" aria-hidden="true"></span><span>${esc(v.items[j])}</span></button>`).join('')}</div>
    <div role="status">${a.goed === true ? `<p class="el-fb goed"><b>Goed.</b> ${esc(v.uitleg)}</p>`
      : a.goed === false ? `<p class="el-fb mis"><b>Nog niet.</b> ${begin === 0 ? 'Kijk nog eens naar de eerste stap.' : 'De eerste ' + (begin === 1 ? 'stap staat' : begin + ' stappen staan') + ' goed.'} Wis en probeer opnieuw.</p>` : ''}</div>
    <div class="el-acties">${vol && a.goed === null ? '<button class="btn" type="button" data-check>Controleer</button>' : ''}${a.rij.length ? '<button class="el-link" type="button" data-wis>Wis de volgorde</button>' : ''}</div>`;
  sec.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { a.rij.push(+b.dataset.o); a.goed = null; st.antwoorden[vKey(v)] = a; herteken(); });
  const c = sec.querySelector('[data-check]'), w = sec.querySelector('[data-wis]');
  if (c) c.onclick = () => { a.goed = a.rij.every((x, k) => x === k || v.items[x] === v.items[k]); herteken(); };
  if (w) w.onclick = () => { delete st.antwoorden[vKey(v)]; herteken(); };
}

function niveauKnoppen() {
  if (les.niveaus.length < 2) return '';
  return `<p class="el-groot">Kies het niveau dat je docent noemt</p><div class="el-niveaus">${les.niveaus.map(n => `<button type="button" data-n="${n.niveau}" aria-pressed="${st.niveau === n.niveau}">${NIVEAUS[n.niveau]}</button>`).join('')}</div>`;
}
const koppelNiveau = el => el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { st.niveau = b.dataset.n; bewaar(); toonLes(); });

function deelDoen(el) {
  const n = niveau();
  /* Op de telefoon staat alleen de eerste oefening open die nog niet klaar is */
  const open = n ? n.oefeningen.findIndex(o => st.oef[oefKey(n, o)] !== 'gezien') : -1;
  el.innerHTML = niveauKnoppen() + (!n ? '' : '<div class="el-raster">' + n.oefeningen.map((o, i) => `<section class="el-oef${i > open && open >= 0 ? ' dicht' : ''}" data-i="${i}">
    <h2><span class="el-nr">${i + 1}</span>${esc(o.titel)}</h2>
    <button class="el-link el-open" type="button">Bekijk deze oefening</button>
    <div class="el-inhoud"><ol>${o.stappen.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      ${o.tip ? `<p class="el-tip"><b>Vast? Zoek zelf:</b> ${esc(o.tip)}</p>` : ''}
      ${veilig(o.link) ? `<p><a class="btn ghost" href="${esc(o.link)}" target="_blank" rel="noopener">Bekijk de uitleg</a></p>` : ''}</div>
    <div class="el-actie"></div></section>`).join('') + '</div>');
  koppelNiveau(el);
  if (!n) return;
  el.querySelectorAll('.el-open').forEach(b => b.onclick = () => b.closest('.el-oef').classList.remove('dicht'));
  const teken = sec => {
    const k = oefKey(n, n.oefeningen[+sec.dataset.i]), s = st.oef[k] || '';
    sec.dataset.stand = s;
    const a = sec.querySelector('.el-actie');
    a.innerHTML = s === 'roep' ? '<p class="el-roep" role="status">Roep je docent</p><button class="btn" data-s="gezien" type="button">Mijn docent heeft gekeken</button><button class="el-link" data-s="" type="button">Toch nog niet klaar</button>'
      : s === 'gezien' ? '<p class="el-ok">Klaar en gecontroleerd</p><button class="el-link" data-s="" type="button">Nog eens doen</button>'
      : '<button class="btn block" data-s="roep" type="button">Ik ben klaar</button>';
    a.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
      if (b.dataset.s) st.oef[k] = b.dataset.s; else delete st.oef[k];
      bewaar(); tekenStand();
      if (b.dataset.s !== 'gezien') { teken(sec); return; }
      deelDoen(el);
      const volgende = el.querySelector('.el-oef[data-i="' + (+sec.dataset.i + 1) + '"]');
      if (volgende && volgende.scrollIntoView) volgende.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  };
  el.querySelectorAll('.el-oef').forEach(teken);
}

function deelTerugkijken(el) {
  const n = niveau();
  if (!n) { el.innerHTML = niveauKnoppen(); koppelNiveau(el); return; }
  const items = checkItems(n);
  el.innerHTML = `<div class="el-twee"><div><h2 class="el-h">Kun je dit nu zelf?</h2>
    ${items.map((c, i) => `<fieldset class="el-kan"><legend>${esc(c.titel)}</legend>${Object.keys(KAN).map(k => `<label><input type="radio" name="kan${i}" value="${k}" data-kan="${i}" ${st.kan[c.key] === k ? 'checked' : ''}> ${KAN[k]}</label>`).join('')}</fieldset>`).join('')}
    <div id="advies" role="status"></div></div>
    <div>${REFLECTIE.map(([k, v]) => `<label class="el-veld">${v}<textarea data-t="${k}" maxlength="800">${esc(st.tekst[k] || '')}</textarea></label>`).join('')}
    <label class="el-veld">Je naam (komt alleen in je pdf)<input id="naam" maxlength="60" value="${esc(st.naam || '')}" autocomplete="name"></label></div></div>
    <p class="el-fb mis" id="mis" role="alert" hidden></p>
    <button class="btn block" id="pdf" type="button">Download als pdf</button>
    <p id="klaarpdf" role="status"></p>`;
  const advies = () => {
    const nog = items.filter(c => ['bijna', 'nee'].includes(st.kan[c.key]));
    $('#advies').innerHTML = nog.length ? `<p class="el-tip"><b>Oefen dit nog een keer:</b> ${esc(nog.map(c => c.titel).join(', '))}</p>` : '';
  };
  el.querySelectorAll('[data-kan]').forEach(r => r.onchange = () => { st.kan[items[+r.dataset.kan].key] = r.value; bewaar(); advies(); tekenStand(); });
  el.querySelectorAll('[data-t]').forEach(t => t.oninput = () => { st.tekst[t.dataset.t] = t.value; bewaar(); tekenStand(); });
  $('#naam').oninput = e => { st.naam = e.target.value; bewaar(); };
  $('#pdf').onclick = () => {
    const mis = [];
    if (!(st.naam || '').trim()) mis.push('je naam');
    if (items.some(c => !st.kan[c.key])) mis.push('de zelfcheck');
    if (REFLECTIE.some(([k]) => !(st.tekst[k] || '').trim())) mis.push('de drie vragen');
    $('#mis').hidden = !mis.length;
    if (mis.length) { $('#mis').textContent = 'Vul nog in: ' + mis.join(', ') + '.'; return; }
    const kopje = t => ({ tekst: t, size: 13, vet: true, voor: 16 });
    const blokken = [{ tekst: 'Terugkijken: ' + les.titel, size: 20, vet: true },
      { tekst: serie.naam + (n.niveau ? ', niveau ' + NIVEAUS[n.niveau] : ''), voor: 4 },
      { tekst: 'Naam: ' + st.naam.trim() + '\nDatum: ' + new Date().toLocaleDateString('nl-NL') }, { lijn: true, voor: 10 },
      kopje('Zelfcheck'),
      ...items.map(c => ({ tekst: c.titel + ': ' + KAN[st.kan[c.key]], voor: 2 })),
      kopje('Oefeningen'),
      ...n.oefeningen.map(o => ({ tekst: o.titel + ': ' + (st.oef[oefKey(n, o)] === 'gezien' ? 'klaar, door docent gezien' : 'niet afgerond'), voor: 2 })),
      ...REFLECTIE.flatMap(([k, v]) => [kopje(v), { tekst: st.tekst[k].trim() }])];
    const naam = ('terugkijken ' + les.titel + ' ' + st.naam).replace(/[^A-Za-z0-9]+/g, '-') + '.pdf';
    const url = SimplePdf.downloadPdf(blokken, naam, 'Oefenen en leren');
    $('#klaarpdf').innerHTML = `<span class="el-ok">Pdf gemaakt.</span> Zet hem in Teams. <a href="${url}" download="${esc(naam)}">Niets gezien? Klik hier.</a>`;
  };
  advies();
}

function toon() {
  l = serie.lessen.length === 1 ? 0 : parseInt(q.get('l'), 10) - 1;
  les = serie.lessen[l];
  if (!les) { kiesLes(); return; }
  sleutel = ['el2', slug, l].join('|');
  st = {};
  try { st = JSON.parse(store.get(sleutel)) || {}; } catch (e) {}
  st = Object.assign({ deel: 0, niveau: '', antwoorden: {}, oef: {}, kan: {}, tekst: {} }, st);
  if (les.niveaus.some(n => n.niveau === q.get('n')) && !st.niveau) st.niveau = q.get('n');
  toonLes();
}

async function laad() {
  if (!slug) { fout('Gebruik de link van je docent.'); return; }
  app.innerHTML = kop('E-learning') + '<p>Laden...</p>';
  const r = await rpc('el_get', { p_slug: slug });
  if (r.error) {
    if (r.error === 'niet_gevonden') fout('Deze e-learning bestaat niet meer. Vraag je docent om de nieuwe link.');
    else fout(errText(r.error), true);
    return;
  }
  serie = r.serie;
  document.title = serie.naam + ' - E-learning';
  toon();
}
laad();
