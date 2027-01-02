/* Klaskaart voor Kleur de wereld. Laat zien welk label de klas het vaakst koos. Zonder namen. */
(function () {
  'use strict';
  var K = window.WO_KAART, app = document.getElementById('app'), SLEUTEL = 'wo_kaart_docent';
  var SB_URL = 'https://fqdemhhcpetnrbtlgpxa.supabase.co', SB_KEY = 'sb_publishable_sSsPAfmpeMPP6m1JsurhZQ_DP8AHmDZ';
  var GEBIEDEN = { na: 'Verenigde Staten', za: 'Zuid-Amerika', eu: 'Europa', ru: 'Rusland', cn: 'China', mo: 'Midden-Oosten', af: 'Afrika' };
  var LABELS = [['Supermacht', '#FF7BEF'], ['Groeiende macht', '#FFC857'], ['Bondgenoot van de VS', '#8EC5FF'], ['In conflict', '#FF8A80'], ['Zoekt eigen koers', '#9FDFB0']];
  var IDS = Object.keys(GEBIEDEN), VERDEELD = 0.6;
  var code = '', data = null, sel = 'cn', timer = null, fout = '';
  try { code = localStorage.getItem(SLEUTEL) || ''; } catch (e) {}

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rpc(fn, args) {
    return fetch(SB_URL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) })
      .then(function (r) { return r.text().then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) {} if (!r.ok) throw new Error('server'); return j; }); });
  }
  function top(tel) {
    var tot = 0, m = 0, i;
    for (i = 0; i < tel.length; i++) { tot += tel[i]; if (tel[i] > tel[m]) m = i; }
    return { i: m, n: tel[m], tot: tot, deel: tot ? tel[m] / tot : 0 };
  }
  function kaart(jaar, naam) {
    var r = data['r' + jaar], h = '<svg viewBox="0 0 1000 ' + K.hoogte + '" role="img" aria-label="' + naam + '"><path class="rest" d="' + K.paden.rest + '"/>';
    IDS.forEach(function (id) {
      var t = top(r[id] || [0, 0, 0, 0, 0]);
      h += '<path class="gebied' + (sel === id ? ' gekozen' : '') + '" data-g="' + id + '" fill="' + (t.tot ? LABELS[t.i][1] : '#C9C2C9') + '" d="' + K.paden[id] + '"><title>' + GEBIEDEN[id] + '</title></path>';
    });
    IDS.forEach(function (id) {
      var t = top(r[id] || [0, 0, 0, 0, 0]), p = K.punt[id], div = t.tot && t.deel < VERDEELD;
      h += '<rect class="procent' + (div ? ' verdeeld' : '') + '" x="' + (p[0] - 27) + '" y="' + (p[1] - 13) + '" width="54" height="26" rx="13"/><text class="pct' + (div ? ' verdeeld' : '') + '" x="' + p[0] + '" y="' + p[1] + '">' + (t.tot ? Math.round(t.deel * 100) + '%' : '?') + '</text>';
    });
    return h + '</svg>';
  }
  function legenda() { return '<ul class="legenda" aria-label="Legenda">' + LABELS.map(function (l) { return '<li><span class="vlak" style="background:' + l[1] + '"></span>' + l[0] + '</li>'; }).join('') + '<li><span class="vlak" style="background:#1E1420"></span>Zwart percentage: de klas is verdeeld</li></ul>'; }
  function balken(jaar) {
    var tel = (data['r' + jaar][sel] || [0, 0, 0, 0, 0]), tot = top(tel).tot;
    return '<h3>' + (jaar === 'nu' ? 'Nu' : jaar) + '</h3>' + LABELS.map(function (l, i) {
      var p = tot ? Math.round(tel[i] / tot * 100) : 0;
      return '<div class="balk"><span class="vlak" style="background:' + l[1] + '"></span><span class="bnaam">' + l[0] + '</span><span class="bbaan"><i style="width:' + p + '%;background:' + l[1] + '"></i></span><b>' + tel[i] + '</b></div>';
    }).join('');
  }
  function uitleg() {
    var zinnen = data.bewijs.filter(function (b) { return b.g === sel; });
    return '<h2>' + GEBIEDEN[sel] + '</h2><div class="twee">' + '<div>' + balken(1991) + '</div><div>' + balken('nu') + '</div></div>' +
      '<h3>Bewijs van de klas</h3>' + (zinnen.length ? '<ul class="zinnen">' + zinnen.map(function (b) { return '<li>' + esc(b.zin) + '</li>'; }).join('') + '</ul>' : '<p class="leeg">Nog geen zinnen voor dit gebied.</p>');
  }
  function lijst() {
    return '<table><tr><th>Gebied</th><th>1991: meest gekozen</th><th>Nu: meest gekozen</th></tr>' + IDS.map(function (id) {
      var a = top(data.r1991[id] || [0, 0, 0, 0, 0]), b = top(data.rnu[id] || [0, 0, 0, 0, 0]);
      var cel = function (t) { return t.tot ? LABELS[t.i][0] + ' (' + Math.round(t.deel * 100) + '%)' + (t.deel < VERDEELD ? ' <b class="oneens">verdeeld</b>' : '') : '-'; };
      return '<tr data-g="' + id + '"' + (sel === id ? ' class="kies"' : '') + ' tabindex="0"><td>' + GEBIEDEN[id] + '</td><td>' + cel(a) + '</td><td>' + cel(b) + '</td></tr>';
    }).join('') + '</table>';
  }

  function teken() {
    if (!code) {
      app.innerHTML = '<h1>Klaskaart Kleur de wereld</h1><p>Start een ronde. Je krijgt een klascode. Studenten vullen de code in bij de opdracht. Jij ziet op het bord welk label de klas het vaakst koos en waar de klas het oneens is.</p><div class="voet" style="justify-content:flex-start"><button class="hoofd" data-nieuw>Nieuwe ronde starten</button></div>' +
        '<div class="veld" style="max-width:320px;margin-top:20px"><label for="oud">Of open een bestaande ronde</label><input id="oud" maxlength="8" placeholder="Klascode" autocapitalize="characters"></div><div class="voet" style="justify-content:flex-start;margin-top:0"><button data-open>Open</button></div>' +
        (fout ? '<p class="uitleg" role="status">' + esc(fout) + '</p>' : '');
      return;
    }
    var n = data ? data.n : 0;
    app.innerHTML = '<div class="kop"><div><h1>Klaskaart</h1><p>Vul op de opdracht deze klascode in:</p></div><div class="codevak" aria-label="Klascode">' + esc(code) + '</div></div>' +
      '<p class="telling"><b>' + n + '</b> ' + (n === 1 ? 'kaart' : 'kaarten') + ' binnen. De kaart ververst zichzelf.</p>' +
      (fout ? '<p class="uitleg" role="status">' + esc(fout) + '</p>' : '') +
      legenda() + (data && n ? '<div class="twee"><div><h2>1991</h2>' + kaart(1991, 'Klaskaart 1991') + '</div><div><h2>Nu</h2>' + kaart('nu', 'Klaskaart nu') + '</div></div><p class="uitleg">Het percentage is het aandeel van de klas dat het meest gekozen label koos. Onder de 60% is de klas het oneens. Die gebieden bespreek je.</p>' + lijst() + uitleg() : '<p class="leeg">Wacht op de eerste kaart.</p>') +
      '<div class="voet"><button data-stop>Andere ronde</button></div>';
  }

  function haal() {
    if (!code) return;
    rpc('wo_kaart_uitslag', { p_code: code }).then(function (j) {
      if (!j) { fout = 'Deze klascode bestaat niet meer.'; code = ''; try { localStorage.removeItem(SLEUTEL); } catch (e) {} teken(); return; }
      fout = ''; data = j; teken();
    }, function () { fout = 'Geen verbinding. Ik probeer het straks opnieuw.'; teken(); });
  }
  function klok() { clearInterval(timer); timer = setInterval(function () { if (code && !document.hidden) haal(); }, 3000); }
  function zet(c) { code = c; data = null; try { localStorage.setItem(SLEUTEL, c); } catch (e) {} teken(); haal(); klok(); }

  app.addEventListener('click', function (e) {
    var t = e.target.closest('[data-nieuw],[data-open],[data-stop],[data-g]');
    if (!t) return;
    if (t.hasAttribute('data-nieuw')) { fout = ''; rpc('wo_kaart_nieuw').then(function (c) { if (typeof c === 'string') zet(c); else { fout = 'Starten lukt niet.'; teken(); } }, function () { fout = 'Starten lukt nu niet. Probeer het zo nog eens.'; teken(); }); }
    else if (t.hasAttribute('data-open')) { var v = document.getElementById('oud').value.trim().toUpperCase(); if (v) zet(v); }
    else if (t.hasAttribute('data-stop')) { code = ''; data = null; try { localStorage.removeItem(SLEUTEL); } catch (e) {} clearInterval(timer); teken(); }
    else if (t.dataset.g) { sel = t.dataset.g; teken(); }
  });
  app.addEventListener('keydown', function (e) { var r = e.target.closest && e.target.closest('tr[data-g]'); if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); sel = r.dataset.g; teken(); } });
  teken(); if (code) { haal(); klok(); }
})();
