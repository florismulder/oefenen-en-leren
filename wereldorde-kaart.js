/* Kleur de wereld: 1991 en nu. Draait in de browser, zonder server en zonder namen. */
(function () {
  'use strict';
  var K = window.WO_KAART, app = document.getElementById('app'), SLEUTEL = 'wo_kaart';
  var GEBIEDEN = { na: 'Noord-Amerika', za: 'Zuid-Amerika', eu: 'Europa', ru: 'Rusland', cn: 'China', mo: 'Midden-Oosten' };
  var LABELS = [['Supermacht', '#FF7BEF'], ['Groeiende macht', '#FFC857'], ['Bondgenoot van de VS', '#8EC5FF'], ['In conflict', '#FF8A80'], ['Zoekt eigen koers', '#9FDFB0']];
  var IDS = Object.keys(GEBIEDEN);
  var S = lees() || nieuw();

  function nieuw() { return { stap: 'start', sel: 'na', r: { 1991: {}, nu: {} }, tekst: '' }; }
  function lees() { try { return JSON.parse(localStorage.getItem(SLEUTEL)); } catch (e) { return null; } }
  function bewaar() { try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) {} }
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
    app.innerHTML = '<h1>' + (jaar === '1991' ? 'Ronde 1: de wereld in 1991' : 'Ronde 2: de wereld nu') + '</h1><p>Klik op een gebied. Kies daarna een label. ' + n + ' van 6 klaar.</p>' +
      '<div class="werk"><div>' + kaart(k, S.sel, 'Wereldkaart ' + jaar) +
      '<h2>Label voor ' + GEBIEDEN[S.sel] + '</h2><div class="labels">' + LABELS.map(function (l, i) { return '<button data-l="' + i + '" aria-pressed="' + (k[S.sel] === i) + '"><span class="vlak" style="background:' + l[1] + '"></span>' + (i + 1) + '. ' + l[0] + '</button>'; }).join('') + '</div></div>' +
      '<div class="gebieden">' + IDS.map(function (id) { return '<button data-g="' + id + '" aria-pressed="' + (S.sel === id) + '"><b>' + GEBIEDEN[id] + '</b><span>' + (k[id] === undefined ? 'nog kiezen' : LABELS[k[id]][0]) + '</span></button>'; }).join('') + '</div></div>' +
      '<div class="voet">' + (jaar === 'nu' ? '<button data-naar="1991">Terug naar 1991</button>' : '') + '<button class="hoofd" data-naar="' + (jaar === '1991' ? 'nu' : 'klaar') + '"' + (n < 6 ? ' disabled' : '') + '>' + (jaar === '1991' ? 'Naar de wereld van nu' : 'Vergelijk de kaarten') + '</button></div>';
  }

  function start() {
    app.innerHTML = '<h1>Kleur de wereld</h1><p>Werk in tweetallen. Je laat zien hoe de macht in de wereld veranderde.</p><ol><li>Geef elk gebied een label voor 1991.</li><li>Doe hetzelfde voor nu.</li><li>Kies het grootste verschil en leg het uit.</li></ol><p>Een bondgenoot is een vaste partner die helpt. Een koers is de richting die een land kiest.</p><button class="hoofd" data-naar="1991">Start</button>';
  }

  function klaar() {
    var a = S.r[1991], b = S.r.nu;
    app.innerHTML = '<h1>1991 en nu</h1><div class="twee"><div><h2>1991</h2>' + kaart(a, null, 'Jouw kaart van 1991') + '</div><div><h2>Nu</h2>' + kaart(b, null, 'Jouw kaart van nu') + '</div></div>' +
      '<table><tr><th>Gebied</th><th>1991</th><th>Nu</th></tr>' + IDS.map(function (id) { return '<tr><td>' + GEBIEDEN[id] + '</td><td>' + (a[id] + 1) + '. ' + LABELS[a[id]][0] + '</td><td>' + (b[id] + 1) + '. ' + LABELS[b[id]][0] + (a[id] !== b[id] ? ' (veranderd)' : '') + '</td></tr>'; }).join('') + '</table>' +
      '<h2><label for="t">Wat is het grootste verschil? Waarom?</label></h2><textarea id="t" rows="3" maxlength="300">' + esc(S.tekst) + '</textarea>' +
      '<div class="voet"><button data-naar="nu">Aanpassen</button><button data-opnieuw>Opnieuw beginnen</button><button class="hoofd" data-print>Bewaar als pdf</button></div>';
  }

  app.addEventListener('click', function (e) {
    var t = e.target.closest('[data-g],[data-l],[data-naar],[data-print],[data-opnieuw]');
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-print')) return window.print();
    if (t.hasAttribute('data-opnieuw')) { if (!window.confirm('Alles wissen en opnieuw beginnen?')) return; S = nieuw(); }
    else if (t.dataset.g) S.sel = t.dataset.g;
    else if (t.dataset.l !== undefined) S.r[S.stap][S.sel] = Number(t.dataset.l);
    else { S.stap = t.dataset.naar; S.sel = 'na'; window.scrollTo(0, 0); }
    teken();
  });
  app.addEventListener('input', function (e) { if (e.target.id === 't') { S.tekst = e.target.value; bewaar(); } });
  teken();
})();
