/* Digibord voor peiling en woordwolk (hoort bij quiz-host.js) */
let lvFp = '';
let lvPrevBalk = {};
let lvPrevPos = {};
let lvCtx = null;

function lvUrl(g) { return location.host + '/' + g.soort; }
/* QR-code naar de deelnemerspagina, met de pincode al ingevuld */
function qrHtml(soort, pin) {
  try {
    const q = qrcode(0, 'M'); q.addData(location.origin + '/' + soort + '?pin=' + encodeURIComponent(pin)); q.make();
    return '<div class="kq-qr" role="img" aria-label="QR-code om mee te doen">' + q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }) + '</div>';
  } catch (e) { return ''; }
}
function lvQ(t) {
  const n = String(t || '').length;
  const fs = n <= 70 ? 76 : n <= 120 ? 62 : n <= 200 ? 50 : 42;
  return `<div class="lv-q" style="font-size:calc(${fs}px * var(--s, 1))">${esc(t)}</div>`;
}
function lvKop(titel, rechts, logo) {
  return `<div class="lv-hd"><div class="lv-tt"><span class="lv-dot"></span>${esc(titel)}</div>${logo ? '<img class="lv-logo" src="/logo-ma.jpg" alt="Mediacollege Amsterdam">' : `<div class="lv-hr">${rechts || ''}</div>`}</div>`;
}
function lvVoet(links, pil) {
  return `<div class="lv-ft"><div>${links}</div><div class="lv-acties"><button class="lv-stop" id="lvstop" type="button">Afbreken</button>${pil}</div></div>`;
}
function lvPil(tekst, actie, uit) {
  return `<button class="lv-pill" id="go" data-a="${actie}" type="button" ${uit ? 'disabled' : ''}>${esc(tekst)}</button>`;
}
function lvStage(inhoud) {
  render(`<div class="lv-wrap"><div class="lv" id="lvstage">${inhoud}</div></div>`);
  lvSchaal();
  lvPas();
  lvKoppel();
}
/* Past alles op het scherm: bij een lange vraag wordt de tekst iets kleiner */
function lvPas() {
  const b = document.querySelector('.lv-body');
  if (!b) return;
  let s = 1, n = 0;
  b.style.setProperty('--s', '1');
  while (b.scrollHeight > b.clientHeight + 1 && s > 0.5 && n < 30) { s -= 0.03; b.style.setProperty('--s', s.toFixed(2)); n++; }
}
function lvSchaal() {
  const s = document.getElementById('lvstage');
  if (!s) return;
  const k = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  s.style.transform = `translate(-50%, -50%) scale(${k})`;
}
window.addEventListener('resize', lvSchaal);

function lvKoppel() {
  const go = document.getElementById('go');
  if (go) go.onclick = () => {
    const a = go.dataset.a;
    if (a === 'beheer') { location.href = beheerUrl(); return; }
    actie(a);
  };
  const sb = document.getElementById('lvstop');
  if (sb) sb.onclick = vraagAfbreken;
  app.querySelectorAll('[data-wv]').forEach(b => b.onclick = () => lvVerberg(b.dataset.wv, true));
  app.querySelectorAll('[data-wt]').forEach(b => b.onclick = () => lvVerberg(b.dataset.wt, false));
}
async function lvVerberg(woord, verberg) {
  const r = await rpc('kq_word_hide', { p_password: pw, p_game: spelId, p_woord: woord, p_verberg: verberg });
  if (!r.error) neem(r);
}

/* Binnenkomende stand: alleen opnieuw tekenen als er iets veranderd is */
function neemLive() {
  const g = st.game;
  const fp = JSON.stringify([g.status, g.idx, st.aantal_spelers, st.aantal_antwoorden, st.verdeling, st.woorden, st.verborgen_woorden]);
  if (fp === lvFp) return;
  lvFp = fp;
  lvTeken();
}
function lvTeken() {
  const g = st.game;
  if (g.status === 'lobby') return lvLobby();
  if (g.status === 'klaar') return lvKlaar();
  if (g.soort === 'peiling') return lvPeiling(g.status === 'uitslag');
  return lvWolk(g.status === 'uitslag');
}

/* ---------- Wachtkamer ---------- */
function lvLobby() {
  const g = st.game, n = st.aantal_spelers;
  const peil = g.soort === 'peiling';
  const naam = peil ? 'Peiling' : 'Woordwolk';
  lvStage(`${lvKop(naam, '', true)}
    <div class="lv-body lv-lobby">
      <div class="lv-pinkaart">
        <div class="lv-pint">${peil ? 'Stem' : 'Typ je woord'} op je telefoon. Ga naar ${esc(lvUrl(g))} en vul deze pincode in.</div>
        <div class="lv-pin" aria-label="Pincode ${esc(g.pin.split('').join(' '))}">${esc(pinMooi(g.pin))}</div>
        ${qrHtml(g.soort, g.pin)}
        <div class="lv-pins">${peil ? 'Je stem is anoniem. Je hoeft geen bijnaam te kiezen.' : 'Je doet anoniem mee. Je hoeft geen bijnaam te kiezen.'}</div>
      </div>
      <div class="lv-vraagkol">${peil && g.totaal > 1 ? `<div class="lv-q">Peiling met ${g.totaal} vragen</div>` : lvQ(g.vraag_tekst)}
        <div class="lv-binnen"><span class="lv-n">${n}</span><span>${n === 1 ? 'student is binnen' : 'studenten zijn binnen'}</span></div>
        <span class="msg" id="kmsg" role="alert"></span>
      </div>
    </div>
    ${lvVoet(peil ? (g.totaal > 1 ? `${g.totaal} vragen. Je kunt je stem per vraag niet meer wijzigen.` : 'Eén vraag. Je kunt je stem niet meer wijzigen.') : 'Je mag maximaal 3 woorden sturen.', lvPil(peil ? 'Spatie: open de peiling' : 'Spatie: open de woordwolk', 'start', n === 0))}`);
}

/* ---------- Einde (na afbreken of einde) ---------- */
function lvKlaar() {
  const g = st.game;
  if (g.soort === 'peiling' && st.overzicht && st.overzicht.length > 1) return lvOverzicht();
  lvStage(`${lvKop(g.soort === 'peiling' ? 'Peiling' : 'Woordwolk', '', true)}
    <div class="lv-body" style="justify-content:center"><div class="lv-q">Deze activiteit is afgelopen.</div></div>
    ${lvVoet('Je kunt een nieuwe activiteit starten op de beheerpagina.', lvPil('Spatie: terug naar het beheer', 'beheer'))}`);
}

/* ---------- Overzicht na een peiling met meerdere vragen ---------- */
function lvOverzicht() {
  const o = st.overzicht, n = o.length;
  const kaarten = o.map(x => {
    const tot = x.verdeling.reduce((a, b) => a + b, 0);
    const max = Math.max(0, ...x.verdeling);
    const lead = x.verdeling.filter(c => c === max).length === 1 && max > 0 ? x.verdeling.indexOf(max) : -1;
    const rijen = x.opties.map((t, i) => {
      const p = tot ? Math.round(100 * x.verdeling[i] / tot) : 0;
      return `<div class="lv-ov-rij${i === lead ? ' lead' : ''}"><span class="lv-ov-l">${LETTERS[i]}</span><span class="lv-ov-t">${esc(t)}</span><span class="lv-ov-spoor"><i style="width:${p}%"></i></span><span class="lv-ov-p">${p}%</span></div>`;
    }).join('');
    return `<div class="lv-ov-kaart"><div class="lv-ov-v"><b>${x.nr}.</b> ${esc(x.vraag)}</div>${rijen}</div>`;
  }).join('');
  lvStage(`${lvKop('Peiling: overzicht', `<b>${n}</b> vragen`)}
    <div class="lv-body lv-ov n${n}"><div class="lv-ov-grid">${kaarten}</div></div>
    ${lvVoet('De peiling is afgelopen.', lvPil('Spatie: terug naar het beheer', 'beheer'))}`);
}

/* ---------- Peiling ---------- */
function lvPeiling(uit) {
  const g = st.game, q = st.vraag;
  const meer = g.totaal > 1;
  const laatste = g.idx + 1 >= g.totaal;
  const opts = q ? q.opties : [];
  const v = st.verdeling || opts.map(() => 0);
  const totaal = v.reduce((a, b) => a + b, 0);
  const max = Math.max(0, ...v);
  const pct = v.map(c => totaal ? Math.round(100 * c / totaal) : 0);
  const leiders = v.map((c, i) => (totaal && c === max ? i : -1)).filter(i => i >= 0);
  const rijen = opts.map((o, i) => {
    const lead = uit && leiders.length === 1 && leiders[0] === i;
    const isLeader = totaal > 0 && c0(v[i], max);
    const vorig = lvPrevBalk[i] !== undefined ? lvPrevBalk[i] : 0;
    const kl = uit ? (lead ? ' lead' : ' stil') : (isLeader ? ' lead' : '');
    return `<div class="lv-rij${kl}"><div class="lv-rk"><span class="lv-l">${LETTERS[i]}</span><span class="lv-lab">${esc(o)}</span><span class="lv-pct">${pct[i]}%</span></div>
      <div class="lv-spoor"><div class="lv-balk" data-w="${pct[i]}" style="width:${vorig}%"></div></div></div>`;
  }).join('');
  let slot = '';
  if (uit && leiders.length === 1) slot = `<div class="lv-slot">${pct[leiders[0]]}% van de klas koos “${esc(opts[leiders[0]])}”. Waarom, denk je?</div>`;
  const titel = (uit ? 'Peiling: uitslag' : 'Peiling') + (meer ? `, vraag ${g.idx + 1} van ${g.totaal}` : '');
  let pil;
  if (!uit) pil = lvPil(meer ? 'Spatie: sluit de vraag' : 'Spatie: sluit de peiling', 'toon');
  else if (!meer) pil = lvPil('Spatie: terug naar het beheer', 'beheer');
  else pil = lvPil(laatste ? 'Spatie: toon het overzicht' : 'Spatie: volgende vraag', 'volgende');
  const voet = uit ? (meer ? 'Deze vraag is gesloten.' : 'De peiling is gesloten.') : `Stem op je telefoon: ${esc(lvUrl(g))} met pincode ${esc(pinMooi(g.pin))}`;
  lvStage(`${lvKop(titel, uit ? `<b>${totaal}</b> ${totaal === 1 ? 'stem' : 'stemmen'}` : `<b>${st.aantal_antwoorden}</b> van ${st.aantal_spelers} hebben gestemd`)}
    <div class="lv-body lv-peil${uit ? ' uit' : ''}">${lvQ(q ? q.tekst : g.vraag_tekst)}<div class="lv-rijen">${rijen}</div>${slot}</div>
    ${lvVoet(voet, pil)}`);
  lvPrevBalk = {};
  const balken = Array.from(app.querySelectorAll('.lv-balk'));
  requestAnimationFrame(() => requestAnimationFrame(() => balken.forEach((b, i) => { b.style.width = b.dataset.w + '%'; lvPrevBalk[i] = parseFloat(b.dataset.w); })));
  balken.forEach((b, i) => { lvPrevBalk[i] = parseFloat(b.dataset.w); });
}
function c0(c, max) { return c === max && max > 0; }

/* ---------- Woordwolk: eigen plaatsing, geen externe bibliotheek ---------- */
const WB = 1760, WH = 680, WPAD = 10;
function lvMeet(t, fs) {
  if (!lvCtx) lvCtx = document.createElement('canvas').getContext('2d');
  lvCtx.font = '700 ' + fs + 'px Arial, Helvetica, sans-serif';
  return Math.ceil(lvCtx.measureText(t).width);
}
function lvPlaats(woorden) {
  const lijst = woorden.slice().sort((a, b) => b.aantal - a.aantal || a.woord.localeCompare(b.woord, 'nl'));
  const maxC = lijst.length ? lijst[0].aantal : 1;
  const n = lijst.length;
  const top = n <= 3 ? 200 : n <= 8 ? 180 : 156;
  const factoren = [1, 0.92, 0.85, 0.78, 0.72, 0.65, 0.58, 0.5, 0.42, 0.35, 0.3];
  for (const f of factoren) {
    const items = lijst.map(w => {
      const ratio = maxC > 1 ? Math.sqrt((w.aantal - 1) / (maxC - 1)) : 0;
      const basis = maxC > 1 ? 44 + (top - 44) * ratio : top * 0.55;
      const fs = Math.max(20, Math.round(basis * f));
      return { woord: w.woord, aantal: w.aantal, ratio, fs, w: lvMeet(w.woord, fs), h: Math.ceil(fs * 0.86) };
    });
    const geplaatst = [];
    let ok = true;
    for (const it of items) {
      let klaar = false;
      for (let a = 0; a < 4000 && !klaar; a++) {
        const th = a * 0.12, r = a * 2.2;
        const x = Math.round(WB / 2 + r * Math.cos(th) * 1.9 - it.w / 2);
        const y = Math.round(WH / 2 + r * Math.sin(th) * 0.9 * 0.55 - it.h / 2);
        if (x < 0 || y < 0 || x + it.w > WB || y + it.h > WH) continue;
        if (geplaatst.every(q => q.x + q.w + WPAD <= x || x + it.w + WPAD <= q.x || q.y + q.h + WPAD <= y || y + it.h + WPAD <= q.y)) {
          geplaatst.push({ ...it, x, y }); klaar = true;
        }
      }
      if (!klaar) { ok = false; break; }
    }
    if (ok) return geplaatst;
    if (f === factoren[factoren.length - 1]) return geplaatst;
  }
  return [];
}
function lvWolk(uit) {
  const g = st.game;
  const woorden = st.woorden || [];
  const plaats = lvPlaats(woorden);
  const maxC = woorden.length ? Math.max(...woorden.map(w => w.aantal)) : 0;
  const metMax = woorden.filter(w => w.aantal === maxC).length;
  const totaal = woorden.reduce((a, w) => a + w.aantal, 0);
  const html = plaats.map(p => {
    const kopwoord = maxC >= 2 && metMax === 1 && p.aantal === maxC;
    const kleur = kopwoord ? '#B3009F' : p.ratio >= 0.6 ? '#1A1A1A' : p.ratio >= 0.45 ? '#3A3A3A' : '#4A4A4A';
    const bold = kopwoord || p.ratio >= 0.45 || p.fs > 100;
    const oud = lvPrevPos[p.woord];
    const van = oud || { x: p.x, y: p.y, fs: p.fs, nieuw: true };
    return `<button type="button" class="lv-w" data-wv="${esc(p.woord)}" title="Klik om dit woord te verbergen" data-x="${p.x}" data-y="${p.y}" data-fs="${p.fs}" data-h="${p.h}" data-k="${kleur}" data-b="${bold ? 700 : 400}"
      style="left:${van.x}px;top:${van.y}px;height:${Math.ceil(van.fs * 0.86)}px;line-height:${Math.ceil(van.fs * 0.86)}px;font-size:${van.fs}px;color:${kleur};font-weight:${bold ? 700 : 400};opacity:${van.nieuw ? 0 : 1}">${esc(p.woord)}</button>`;
  }).join('');
  const verborgen = (st.verborgen_woorden || []);
  const hint = verborgen.length
    ? `Verborgen: ${verborgen.map(w => `<button type="button" class="lv-vb" data-wt="${esc(w)}" title="Klik om weer te tonen">${esc(w)}</button>`).join('')}`
    : 'Klik op een woord om het te verbergen.';
  lvStage(`${lvKop(uit ? 'Woordwolk: uitslag' : 'Woordwolk', uit ? `<b>${totaal}</b> ${totaal === 1 ? 'woord' : 'woorden'}` : `<b>${st.aantal_antwoorden}</b> van ${st.aantal_spelers} hebben woorden gestuurd`)}
    <div class="lv-body lv-wolkbody">${lvQ(g.vraag_tekst)}
      <div class="lv-wolkvak"><div class="lv-wolk" id="lvwolk">${html}${plaats.length ? '' : '<div class="lv-leeg">Zodra iemand een woord stuurt, verschijnt het hier.</div>'}</div></div>
      <div class="lv-hint">${hint}</div></div>
    ${lvVoet(uit ? 'De woordwolk is gesloten.' : `Typ je woord op je telefoon: ${esc(lvUrl(g))} met pincode ${esc(pinMooi(g.pin))}`, lvPil(uit ? 'Spatie: terug naar het beheer' : 'Spatie: sluit de wolk', uit ? 'beheer' : 'toon'))}`);
  lvPrevPos = {};
  const els = Array.from(app.querySelectorAll('.lv-w'));
  els.forEach(e => { lvPrevPos[e.textContent] = { x: +e.dataset.x, y: +e.dataset.y, fs: +e.dataset.fs }; });
  requestAnimationFrame(() => requestAnimationFrame(() => els.forEach(e => {
    const h = +e.dataset.h;
    e.style.left = e.dataset.x + 'px'; e.style.top = e.dataset.y + 'px';
    e.style.fontSize = e.dataset.fs + 'px'; e.style.height = h + 'px'; e.style.lineHeight = h + 'px';
    e.style.opacity = 1;
  })));
}
