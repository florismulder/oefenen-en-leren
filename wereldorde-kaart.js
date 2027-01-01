/* Kleur de wereld: 1991 en nu. Werkt in de browser, zonder namen. Met een klascode gaat de kaart anoniem naar het bord van de docent. */
(function () {
  'use strict';
  var K = window.WO_KAART, app = document.getElementById('app'), SLEUTEL = 'wo_kaart', APPARAAT = 'wo_kaart_apparaat';
  var SB_URL = 'https://fqdemhhcpetnrbtlgpxa.supabase.co', SB_KEY = 'sb_publishable_sSsPAfmpeMPP6m1JsurhZQ_DP8AHmDZ';
  var GEBIEDEN = { na: 'Noord-Amerika', za: 'Zuid-Amerika', eu: 'Europa', ru: 'Rusland', cn: 'China', mo: 'Midden-Oosten', af: 'Afrika' };
  var LABELS = [['Supermacht', '#FF7BEF'], ['Groeiende macht', '#FFC857'], ['Bondgenoot van de VS', '#8EC5FF'], ['In conflict', '#FF8A80'], ['Zoekt eigen koers', '#9FDFB0']];
  var UITLEG = ['Heeft overal in de wereld veel invloed.', 'Wordt snel sterker en krijgt meer invloed.', 'Werkt nauw samen met de VS.', 'Heeft oorlog of grote ruzie.', 'Maakt eigen keuzes en volgt geen ander land.'];
  var DIA = { na: 'Kijk op dia 6, 7, 10, 14 en 16 van de presentatie.', eu: 'Kijk op dia 9 en 16 van de presentatie.', ru: 'Kijk op dia 6, 8, 13 en 15 van de presentatie.', cn: 'Kijk op dia 11 en 14 van de presentatie.', mo: 'Kijk op dia 7 van de presentatie.', za: 'Dit gebied staat niet in de presentatie. Kies liever een ander gebied.', af: 'Dit gebied staat niet in de presentatie. Kies liever een ander gebied.' };
  var IDS = Object.keys(GEBIEDEN), N = IDS.length;
  var S = lees() || nieuw();

  function nieuw(code) { return { stap: 'start', sel: 'na', r: { 1991: {}, nu: {} }, bewijs: [{ g: '', zin: '' }, { g: '', zin: '' }], code: code || '', gestuurd: false, melding: '' }; }
  function lees() { try { var x = JSON.parse(localStorage.getItem(SLEUTEL)); if (x && x.bewijs) return x; } catch (e) {} return null; }
  function bewaar() { try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) {} }
  function apparaat() {
    var id = null;
    try { id = localStorage.getItem(APPARAAT); } catch (e) {}
    if (!id) {
      id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
      try { localStorage.setItem(APPARAAT, id); } catch (e) {}
    }
    return id;
  }
  function rpc(fn, args) {
    return fetch(SB_URL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args) })
      .then(function (r) { return r.text().then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) {} if (!r.ok) throw new Error('server'); return j; }); });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function kaart(keuzes, sel, naam) {
    var h = '<svg viewBox="0 0 1000 ' + K.hoogte + '" role="img" aria-label="' + naam + '"><path class="rest" d="' + K.paden.rest + '"/>';
    IDS.forEach(function (id) {
      var i = keuzes[id];
      h += '<path class="gebied' + (sel === id ? ' gekozen' : '') + '" data-g="' + id + '" fill="' + (i === undefined ? '#C9C2C9' : LABELS[i][1]) + '" d="' + K.paden[id] + '"><title>' + GEBIEDEN[id] + '</title></path>';
    });
    IDS.forEach(function (id) {
      var i = keuzes[id], p = K.punt[id];
      h += '<circle class="rondje" cx="' + p[0] + '" cy="' + p[1] + '" r="13"/><text class="nr" x="' + p[0] + '" y="' + p[1] + '">' + (i === undefined ? '?' : i + 1) + '</text>';
    });
    return h + '</svg>';
  }

  function teken() {
    bewaar();
    if (S.stap === 'start') return start();
    if (S.stap === 'klaar') return klaar();
    var jaar = S.stap, k = S.r[jaar], n = Object.keys(k).length;
    app.innerHTML = '<h1>' + (jaar === '1991' ? 'Ronde 1: de wereld in 1991' : 'Ronde 2: de wereld nu') + '</h1><p>Klik op een gebied. Kies daarna een label. ' + n + ' van ' + N + ' klaar.</p>' +
      '<div class="werk"><div>' + kaart(k, S.sel, 'Wereldkaart ' + jaar) +
      '<h2>Label voor ' + GEBIEDEN[S.sel] + '</h2><div class="labels">' + LABELS.map(function (l, i) { return '<button data-l="' + i + '" aria-pressed="' + (k[S.sel] === i) + '"><span class="vlak" style="background:' + l[1] + '"></span><span><b>' + (i + 1) + '. ' + l[0] + '</b><small>' + UITLEG[i] + '</small></span></button>'; }).join('') + '</div></div>' +
      '<div class="gebieden">' + IDS.map(function (id) { return '<button data-g="' + id + '" aria-pressed="' + (S.sel === id) + '"><b>' + GEBIEDEN[id] + '</b><span>' + (k[id] === undefined ? 'nog kiezen' : LABELS[k[id]][0]) + '</span></button>'; }).join('') + '</div></div>' +
      '<div class="voet"><button data-naar="start">Lees de uitleg</button>' + (jaar === 'nu' ? '<button data-naar="1991">Terug naar 1991</button>' : '') + '<button class="hoofd" data-naar="' + (jaar === '1991' ? 'nu' : 'klaar') + '"' + (n < N ? ' disabled' : '') + '>' + (jaar === '1991' ? 'Naar de wereld van nu' : 'Vergelijk de kaarten') + '</button></div>';
  }

  function start() {
    app.innerHTML = '<h1>Kleur de wereld</h1>' +
      '<p class="intro">In 1991 was de macht in de wereld anders verdeeld dan nu. Jij laat op twee kaarten zien wat er veranderde. Daarna bewijs je het met een gebeurtenis uit de presentatie van les 1.</p>' +
      '<p><b>15 minuten. Je werkt alleen.</b></p>' +
      '<div class="twee"><div><h2>Dit ga je doen</h2><ol class="stappen">' +
      '<li><b>De wereld in 1991.</b> Geef alle ' + N + ' gebieden een label.</li>' +
      '<li><b>De wereld nu.</b> Doe hetzelfde nog een keer.</li>' +
      '<li><b>Vergelijk.</b> Je ziet de twee kaarten naast elkaar.</li>' +
      '<li><b>Bewijs.</b> Kies twee gebieden. Zoek in de presentatie, dia 6 tot en met 16, een gebeurtenis die bij je label past. Schrijf één zin. De presentatie staat in Classwork.</li>' +
      '<li><b>Lever in.</b> Bewaar je kaart als pdf en zet hem in Teams, in de map Wereldkaart.</li></ol></div>' +
      '<div><h2>Dit betekenen de labels</h2><dl class="betekenis">' + LABELS.map(function (l, i) { return '<div><dt><span class="vlak" style="background:' + l[1] + '"></span>' + (i + 1) + '. ' + l[0] + '</dt><dd>' + UITLEG[i] + '</dd></div>'; }).join('') + '</dl></div></div>' +
      '<div class="uitleg"><p><b>Voorbeeld: Japan in 1991</b></p><p>Label: Bondgenoot van de VS.<br>Bewijs: Japan is een bondgenoot van de VS, want de landen hebben sinds 1951 een verdrag over veiligheid.</p></div>' +
      '<p><b>Twijfel je over een label?</b> Een gebied bestaat uit veel landen. Kies wat het beste past. Er is niet altijd één goed antwoord, maar je moet je keuze kunnen uitleggen.</p>' +
      '<div class="veld"><label for="code">Klascode van je docent</label><input id="code" maxlength="8" autocomplete="off" autocapitalize="characters" value="' + esc(S.code) + '" placeholder="Bijvoorbeeld KRTZP"><small>Met de code komt je kaart op het bord van de klas. Zonder naam. Geen code? Dan werk je gewoon door.</small></div>' +
      '<button class="hoofd" data-naar="1991">Start</button>';
  }

  function gekozen(id) { return S.bewijs[0].g === id || S.bewijs[1].g === id; }
  function verschil(id) { return S.r[1991][id] !== S.r.nu[id]; }
  function bewijsRij(i) {
    var b = S.bewijs[i];
    return '<div class="veld"><label for="g' + i + '">Gebied ' + (i + 1) + '</label><select id="g' + i + '" data-b="' + i + '"><option value="">Kies een gebied</option>' +
      IDS.map(function (id) { return '<option value="' + id + '"' + (b.g === id ? ' selected' : '') + (gekozen(id) && b.g !== id ? ' disabled' : '') + '>' + GEBIEDEN[id] + (verschil(id) ? ' (veranderd)' : '') + '</option>'; }).join('') + '</select>' +
      (b.g ? '<small>' + DIA[b.g] + '</small>' : '') +
      '<label for="z' + i + '">Jouw bewijs in één zin <span>' + b.zin.length + ' van 160 tekens</span></label><textarea id="z' + i + '" data-z="' + i + '" rows="2" maxlength="160" placeholder="Mijn label past, want in (jaar) gebeurde (wat).">' + esc(b.zin) + '</textarea></div>';
  }
  function bewijsKlaar() { return S.bewijs.every(function (b) { return b.g && b.zin.trim().length >= 10; }); }

  function klaar() {
    var a = S.r[1991], b = S.r.nu;
    app.innerHTML = '<h1>1991 en nu</h1><div class="twee"><div><h2>1991</h2>' + kaart(a, null, 'Jouw kaart van 1991') + '</div><div><h2>Nu</h2>' + kaart(b, null, 'Jouw kaart van nu') + '</div></div>' +
      '<table><tr><th>Gebied</th><th>1991</th><th>Nu</th></tr>' + IDS.map(function (id) { return '<tr><td>' + GEBIEDEN[id] + '</td><td>' + (a[id] + 1) + '. ' + LABELS[a[id]][0] + '</td><td>' + (b[id] + 1) + '. ' + LABELS[b[id]][0] + (a[id] !== b[id] ? ' (veranderd)' : '') + '</td></tr>'; }).join('') + '</table>' +
      '<h2>Twee gebieden, jouw bewijs</h2><p>Pak de presentatie van les 1 erbij. Kies twee gebieden. Zoek bij elk een gebeurtenis die bij je label past. Het mag over 1991 gaan of over nu.</p><p><b>Schrijf het zo op:</b> je label, dan het woord want, dan het jaar en wat er gebeurde.</p><div class="twee">' + bewijsRij(0) + bewijsRij(1) + '</div>' +
      '<p id="melding" role="status" class="uitleg"' + (S.melding ? '' : ' hidden') + '>' + esc(S.melding) + '</p>' +
      '<div class="voet"><button data-naar="start">Lees de uitleg</button><button data-naar="nu">Aanpassen</button><button data-opnieuw>Opnieuw beginnen</button>' +
      (S.code ? '<button data-stuur' + (bewijsKlaar() ? '' : ' disabled') + '>' + (S.gestuurd ? 'Stuur opnieuw naar de klas' : 'Stuur naar de klas') + '</button>' : '') +
      '<button class="hoofd" data-print>Bewaar als pdf</button></div>';
  }

  function stuur() {
    var code = S.code, melding = function (t) { S.melding = t; bewaar(); var m = document.getElementById('melding'); if (m) { m.textContent = t; m.hidden = !t; } };
    melding('Bezig met versturen...');
    rpc('wo_kaart_stuur', { p_code: code, p_device: apparaat(), p_1991: S.r[1991], p_nu: S.r.nu, p_bewijs: S.bewijs.map(function (b) { return { g: b.g, zin: b.zin.trim() }; }) })
      .then(function (ok) {
        if (ok === true) { S.gestuurd = true; melding('Gelukt. Je kaart staat bij de klas. Je kunt hem nog aanpassen en opnieuw sturen.'); var k = app.querySelector('[data-stuur]'); if (k) k.textContent = 'Stuur opnieuw naar de klas'; }
        else melding('Deze klascode klopt niet meer. Vraag je docent om de code en begin bij Start.');
      }, function () { melding('Versturen lukt nu niet. Kijk of je internet hebt en probeer het nog een keer. Je werk is bewaard.'); });
  }

  app.addEventListener('click', function (e) {
    var t = e.target.closest('[data-g],[data-l],[data-naar],[data-print],[data-opnieuw],[data-stuur]');
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-print')) return window.print();
    if (t.hasAttribute('data-stuur')) return stuur();
    if (t.hasAttribute('data-opnieuw')) { if (!window.confirm('Alles wissen en opnieuw beginnen?')) return; S = nieuw(S.code); }
    else if (t.dataset.g) S.sel = t.dataset.g;
    else if (t.dataset.l !== undefined) S.r[S.stap][S.sel] = Number(t.dataset.l);
    else { if (S.stap === 'start') { var c = document.getElementById('code'); S.code = c ? c.value.trim().toUpperCase() : S.code; } S.stap = t.dataset.naar; S.sel = 'na'; window.scrollTo(0, 0); }
    teken();
  });
  app.addEventListener('input', function (e) {
    var z = e.target.getAttribute('data-z');
    if (z !== null) { S.bewijs[Number(z)].zin = e.target.value; bewaar(); var k = app.querySelector('[data-stuur]'); if (k) k.disabled = !bewijsKlaar(); var l = e.target.previousElementSibling.querySelector('span'); if (l) l.textContent = e.target.value.length + ' van 160 tekens'; }
    if (e.target.id === 'code') { S.code = e.target.value.trim().toUpperCase(); bewaar(); }
  });
  app.addEventListener('change', function (e) {
    var b = e.target.getAttribute('data-b');
    if (b !== null) { S.bewijs[Number(b)].g = e.target.value; teken(); }
  });
  teken();
})();
