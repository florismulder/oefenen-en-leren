/* Reader De nieuwe wereldorde: open voor iedereen, zonder code. */
const app = document.getElementById('app');
const R = window.WO_READER;
const TABS = { 1: ['Les 1', 'Van 1991 tot nu'], 2: ['Les 2', 'Vier spelers en geld als macht'], 3: ['Les 3', 'Nieuws beoordelen'], 4: ['Les 4', 'De toets'], 5: ['Naslag', 'Begrippen en bronnen'] };
const PDF = '/Reader_De_nieuwe_wereldorde.pdf';
const rijk = t => esc(t).split('**').map((x, i) => i % 2 ? '<b>' + x + '</b>' : x).join('').replace('oefenenisleuk.nl.', '<a href="/wereldorde-oefenen">oefenenisleuk.nl</a>.');
const plat = t => String(t).replace(/\*\*/g, '');
let tab = 1;

function blok(b) {
  if (b.k === 'p') return `<p${b.s ? ' class="small-note"' : ''}>${rijk(b.x)}</p>`;
  if (b.k === 'h') return `<h3>${rijk(b.x)}</h3>`;
  if (b.k === 'ul' || b.k === 'ol') return `<${b.k}>${b.i.map(i => `<li>${rijk(i)}</li>`).join('')}</${b.k}>`;
  if (b.k === 't') return `<div class="wo-tab"><table>${b.h ? `<thead><tr>${b.h.map(c => `<th scope="col">${rijk(c)}</th>`).join('')}</tr></thead>` : ''}<tbody>${b.r.map(r => `<tr>${r.map((c, i) => i ? `<td>${rijk(c)}</td>` : `<th scope="row">${rijk(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  if (b.k === 'b') return `<div class="wo-balken">${b.r.map(r => `<div><span>${esc(r[0])}</span><i><u style="width:${Math.max(2, 100 * r[1] / b.m)}%"></u></i><b>${esc(r[2])}</b></div>`).join('')}</div>`;
  if (b.k === 's') return `<ul class="wo-bron">${b.r.map(r => `<li><b>${esc(r[0])}:</b> ${r[1].map(s => s[1] ? `<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>` : esc(s[0])).join(', ')}</li>`).join('')}</ul>`;
  return `<details class="rcard" id="kaart${b.n}"><summary><span class="nr">${b.n}</span><span class="tt">${esc(b.t)}</span><span class="pill neutraal">pdf, bladzijde ${b.p}</span></summary>
    <div class="rbody"><div class="secs">${b.r.map(r => `<div class="sec"><h4>${rijk(plat(r[0]))}</h4><p>${rijk(r[1])}</p></div>`).join('')}</div></div></details>`;
}
/* Tekst tussen de kaarten komt in een wit vlak, kaarten staan los */
function hoofdstuk(c) {
  let uit = '', vlak = '';
  const sluit = () => { if (vlak) uit += `<div class="intro">${vlak}</div>`; vlak = ''; };
  c.b.forEach(b => { if (b.k === 'c') { sluit(); uit += blok(b); } else vlak += blok(b); });
  sluit();
  const m = /^(Hoofdstuk \d): (.*)$/.exec(c.t);
  return `<section class="chap" id="h${R.indexOf(c)}"><h2>${m ? `<span class="cn">${m[1]} · ${esc(c.les.split('  |  ')[0])}</span>${esc(m[2])}` : esc(c.t)}</h2>${c.intro ? `<p class="chap-intro">${rijk(c.intro)}</p>` : ''}${uit}</section>`;
}

/* Zoeken: elke kaart en elk hoofdstuk */
const norm = s => plat(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const VIND = [];
R.forEach((c, i) => {
  if (c.t === 'Bronnen') return;
  const los = [c.intro || ''];
  c.b.forEach(b => {
    if (b.k === 'c') VIND.push({ id: 'kaart' + b.n, t: b.t, h: c.t, l: c.l, x: b.r.map(r => plat(r[1])) });
    else if (b.k === 't') b.r.forEach(r => los.push(r.map(plat).join(': ')));
    else if (b.i) b.i.forEach(x => los.push(plat(x)));
    else if (b.x) los.push(plat(b.x));
  });
  VIND.push({ id: 'h' + i, t: c.t, h: TABS[c.l][0], l: c.l, x: los });
});
function zoek(q) {
  const w = norm(q).split(/\s+/).filter(x => x.length > 1);
  if (!w.length) return [];
  return VIND.map(v => {
    const t = norm(v.t), x = norm(v.x.join(' '));
    if (!w.every(y => t.includes(y) || x.includes(y))) return null;
    const regel = v.x.join(' ').split(/(?<=[.?!])\s+/).find(z => w.some(y => norm(z).includes(y))) || '';
    return { v, regel, s: w.reduce((a, y) => a + (t.includes(y) ? 20 : 0) + x.split(y).length, 0) };
  }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 8);
}

function view(n, doel) {
  tab = n;
  app.innerHTML = `<header class="top"><div class="brand">Reader De nieuwe wereldorde</div><div class="sub">Oefenen en leren · Mediacollege Amsterdam</div></header><main class="reader wo">
    <div class="tools top"><a class="btn small" href="${PDF}" download>Download als pdf</a><a class="btn ghost small" href="/wereldorde-oefenen">Naar de oefenvragen</a><button class="btn ghost small" id="klap" type="button">Alles openklappen</button></div>
    <div class="wo-zoek"><label for="zk">Zoek in de reader</label><input id="zk" type="search" placeholder="Bijvoorbeeld: NAVO of invoerheffing" autocomplete="off"><div id="zr" aria-live="polite"></div></div>
    <nav class="lestabs" aria-label="Kies een les">${Object.keys(TABS).map(k => `<a class="ltab${+k === n ? ' on' : ''}" href="#les${k}"${+k === n ? ' aria-current="page"' : ''}><b>${TABS[k][0]}</b><span>${TABS[k][1]}</span></a>`).join('')}</nav>
    ${R.filter(c => c.l === n).map(hoofdstuk).join('')}
    <div class="les-nav">${n > 1 ? `<a class="btn ghost" href="#les${n - 1}">← ${TABS[n - 1][0]}</a>` : '<span></span>'}${n < 5 ? `<a class="btn" href="#les${n + 1}">${TABS[n + 1][0]} →</a>` : '<a class="btn" href="/wereldorde-oefenen">Naar de oefenvragen</a>'}</div></main>`;
  const k = document.getElementById('klap'), kaarten = [...app.querySelectorAll('details.rcard')];
  k.hidden = !kaarten.length;
  k.onclick = () => { const open = kaarten.some(x => !x.open); kaarten.forEach(x => { x.open = open; }); k.textContent = open ? 'Alles dichtklappen' : 'Alles openklappen'; };
  const zk = document.getElementById('zk'), zr = document.getElementById('zr');
  zk.oninput = () => {
    if (zk.value.trim().length < 2) { zr.innerHTML = ''; return; }
    const r = zoek(zk.value);
    zr.innerHTML = r.length ? '<ul>' + r.map(x => `<li><a href="#${x.v.id}"><small>${esc(x.v.h)}</small><b>${esc(x.v.t)}</b><span>${esc(x.regel)}</span></a></li>`).join('') + '</ul>' : '<p>Niets gevonden. Probeer een ander woord.</p>';
  };
  zr.onclick = e => { const a = e.target.closest('a'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); ga(); } };
  const el = doel && document.getElementById(doel);
  if (el) { if (el.tagName === 'DETAILS') { el.open = true; el.classList.add('wo-hier'); } el.scrollIntoView({ block: 'start' }); } else window.scrollTo(0, 0);
}
/* Adressen: #les2, #kaart6 (kaart), #h5 (hoofdstuk), #blz13 (hoofdstuk op die bladzijde van de pdf) */
function ga() {
  const m = /^#(les|kaart|h|blz)(\d+)$/.exec(location.hash) || [], n = +m[2];
  let c = null, doel = null;
  if (m[1] === 'kaart') { c = R.find(x => x.b.some(b => b.n === n)); doel = 'kaart' + n; }
  if (m[1] === 'h') { c = R[n]; doel = 'h' + n; }
  if (m[1] === 'blz') { c = R.filter(x => x.p <= n).pop(); doel = c && 'h' + R.indexOf(c); }
  if (c) return view(c.l, doel);
  view(m[1] === 'les' && TABS[n] ? n : 1);
}
window.addEventListener('hashchange', ga);
window.addEventListener('beforeprint', () => app.querySelectorAll('details.rcard').forEach(x => { x.open = true; }));
ga();
