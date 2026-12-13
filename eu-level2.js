(function () {
  'use strict';
  var T = THREE;
  function $(id) { return document.getElementById(id); }
  var canvas = $('doek'), wereld = $('wereld'), paneel = $('paneel'), hint = $('hint');
  var KEY = 'eu-level2-proef-v1';
  var opslag = {};
  try { opslag = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { opslag = {}; }
  function bewaar() { try { localStorage.setItem(KEY, JSON.stringify(opslag)); } catch (e) {} }

  // Teksten uit gecontroleerde feiten. Docent keurt ze goed voor de les.
  var ZALEN = [
    { id: 'commissie', naam: 'Europese Commissie', kort: 'Commissie', plaats: 'Brussel', kleur: 0x2f5f8c, wie: 'Een Eurocommissaris',
      tekst: ['Hallo! Wij zijn 27 commissarissen: één uit elk EU-land.', 'Alleen wij mogen een nieuwe EU-wet voorstellen.', 'Is een wet aangenomen? Dan letten wij erop dat de landen hem uitvoeren.', 'In 2021 stelden wij voor: één oplader, USB-C, voor telefoons.'],
      vraag: 'Wat mag alleen de Europese Commissie?', opties: ['Een nieuwe EU-wet voorstellen', 'Iemand een gevangenisstraf geven', 'De premier van een land kiezen'], goed: 0 },
    { id: 'parlement', naam: 'Europees Parlement', kort: 'Parlement', plaats: 'Straatsburg en Brussel', kleur: 0x1f4a96, wie: 'Een Europarlementariër',
      tekst: ['Welkom! Wij zijn 720 leden. Nederland heeft er 31.', 'Jij kiest ons direct, één keer in de vijf jaar.', 'Wij stemmen over wetten. Dat doen we samen met de Raad van de EU.', 'In oktober 2022 stemden wij vóór de USB-C-wet.'],
      vraag: 'Wie kiest de leden van het Europees Parlement?', opties: ['De Europese Commissie', 'De inwoners van de EU-landen', 'De koningen en presidenten'], goed: 1 },
    { id: 'raad', naam: 'Raad van de EU', kort: 'Raad van de EU', plaats: 'Brussel', kleur: 0x3d7a4a, wie: 'Een minister',
      tekst: ['Goedemorgen! Aan deze tafel zitten ministers van alle 27 landen.', 'Gaat het over landbouw? Dan komen de ministers van landbouw. Gaat het over geld? Dan de ministers van financiën.', 'Wij stemmen over wetten, samen met het Parlement. Zonder ons ja komt er geen wet.', 'Ook wij zeiden in oktober 2022 ja tegen USB-C.'],
      vraag: 'Wie zitten in de Raad van de EU?', opties: ['De rechters van de landen', 'De premiers en presidenten', 'De ministers over het onderwerp'], goed: 2 },
    { id: 'europeseraad', naam: 'Europese Raad', kort: 'Europese Raad', plaats: 'Brussel', kleur: 0x8c2f39, wie: 'Een premier',
      tekst: ['Dag! Wij zijn de regeringsleiders: premiers en presidenten. Ook de premier van Nederland zit hier.', 'Wij komen een paar keer per jaar bij elkaar.', 'Wij kiezen de grote lijnen: waar gaat de EU de komende jaren aan werken?', 'Wetten maken wij niet. Let op: wij zijn iets anders dan de Raad van de EU.'],
      vraag: 'Wat doet de Europese Raad?', opties: ['Stemmen over elke nieuwe wet', 'De grote lijnen van de EU kiezen', 'Rechtspreken bij ruzie over een wet'], goed: 1 },
    { id: 'hof', naam: 'Hof van Justitie', kort: 'Hof', plaats: 'Luxemburg', kleur: 0x5a3d7a, wie: 'Een rechter',
      tekst: ['Welkom in Luxemburg. Wij zijn de rechters van de EU.', 'Is er ruzie over wat een EU-wet betekent? Dan beslissen wij.', 'Houdt een land zich niet aan de regels? Dan kunnen wij dat land veroordelen.', 'Onze uitspraak geldt. Alle landen moeten zich eraan houden.'],
      vraag: 'Wanneer komt het Hof in actie?', opties: ['Als er een nieuwe premier nodig is', 'Als er ruzie is over een EU-wet', 'Als een wet nog geschreven moet worden'], goed: 1 }
  ];
  var MACHTEN = [{ id: 'wet', naam: 'Wetgevend', k: 'k-wet', rgb: [255, 210, 63] }, { id: 'uit', naam: 'Uitvoerend', k: 'k-uit', rgb: [159, 216, 180] }, { id: 'recht', naam: 'Rechterlijk', k: 'k-recht', rgb: [244, 169, 184] }, { id: 'geen', naam: 'Geen van de drie', k: 'k-geen', rgb: [217, 217, 227] }];
  function zaalVan(id) { return ZALEN.filter(function (z) { return z.id === id; })[0]; }
  function deel(n) { return opslag[n] = opslag[n] || {}; }

  // ---- scene: vijf zalen naast elkaar
  var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  var scene = new T.Scene();
  scene.background = new T.Color(0x1d2740);
  scene.fog = new T.Fog(0x1d2740, 12, 24);
  var cam = new T.PerspectiveCamera(60, 1, 0.1, 60);
  scene.add(new T.HemisphereLight(0xfff6e6, 0x445066, 0.95));
  var zon = new T.DirectionalLight(0xffffff, 0.45); zon.position.set(4, 8, 5); scene.add(zon);
  var MATS = {};
  function mat(c) { return MATS[c] || (MATS[c] = new T.MeshLambertMaterial({ color: c })); }
  function vorm(geo, c, x, y, z, g) { var m = new T.Mesh(geo, mat(c)); m.position.set(x, y, z); (g || scene).add(m); return m; }
  function doos(w, h, d, c, x, y, z, g) { return vorm(new T.BoxGeometry(w, h, d), c, x, y, z, g); }
  function cil(r, h, c, x, y, z, g) { return vorm(new T.CylinderGeometry(r, r, h, 28), c, x, y, z, g); }
  function bord(regels, breed, hoog, bg, fg, x, y, z, g) {
    var c = document.createElement('canvas'); c.width = 768; c.height = Math.round(768 * hoog / breed);
    var k = c.getContext('2d'); k.fillStyle = bg; k.fillRect(0, 0, c.width, c.height);
    k.fillStyle = fg; k.textAlign = 'center'; k.textBaseline = 'middle';
    regels.forEach(function (r, i) { var s = i ? 36 : 64; do { k.font = 'bold ' + s + 'px Arial'; s -= 2; } while (k.measureText(r).width > 720); k.fillText(r, 384, c.height * (i + 1) / (regels.length + 1)); });
    var m = new T.Mesh(new T.PlaneGeometry(breed, hoog), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) })); m.position.set(x, y, z); g.add(m); return m;
  }
  function pop(x, z, rot, jas, g) {
    var p = new T.Group(); p.position.set(x, 0, z); p.rotation.y = rot; g.add(p);
    doos(0.4, 0.55, 0.25, jas, 0, 0.78, 0, p); doos(0.14, 0.5, 0.14, 0x2b2b3a, -0.1, 0.25, 0, p); doos(0.14, 0.5, 0.14, 0x2b2b3a, 0.1, 0.25, 0, p);
    vorm(new T.SphereGeometry(0.15, 14, 12), 0xe8c3a0, 0, 1.2, 0, p);
    vorm(new T.SphereGeometry(0.157, 14, 12, 0, 6.3, 0, 1.2), 0x3a2a1a, 0, 1.22, 0, p);
  }
  function stoel(x, z, rot, c, g) { var s = new T.Group(); s.position.set(x, 0, z); s.rotation.y = rot; g.add(s); doos(0.34, 0.07, 0.34, c, 0, 0.42, 0, s); doos(0.34, 0.45, 0.07, c, 0, 0.66, 0.16, s); doos(0.07, 0.4, 0.07, 0x222831, 0, 0.2, 0, s); }

  var STAP = 16, bollen = [];
  var INRICHT = {
    commissie: function (g) {
      doos(4.6, 0.1, 1.2, 0x8a5a2b, 0, 0.75, -0.6, g); doos(4.2, 0.7, 0.1, 0x5b3a1c, 0, 0.36, -0.6, g);
      for (var i = 0; i < 9; i++) { stoel(-2 + i * 0.5, -1.45, Math.PI, 0x2f5f8c, g); doos(0.28, 0.02, 0.2, 0xf4f0e2, -2 + i * 0.5, 0.82, -0.7, g); }
      pop(-0.6, -1.5, 0, 0x3a4a6b, g); pop(1.4, -1.5, 0, 0x6b4a5a, g);
      for (var v = 0; v < 6; v++) { cil(0.025, 1.6, 0xb8bcc6, -3.6 + v * 0.22, 0.8, -2.6, g); doos(0.18, 0.55, 0.03, 0x1f4a96, -3.5 + v * 0.22, 1.3, -2.6, g); }
    },
    parlement: function (g) {
      [1.5, 2.2, 2.9, 3.6].forEach(function (r, rij) {
        for (var i = 0, n = 7 + rij * 3; i < n; i++) { var a = 0.15 + i * (Math.PI - 0.3) / (n - 1); stoel(Math.cos(a) * r, 1.0 - Math.sin(a) * r, Math.atan2(-Math.cos(a), Math.sin(a)), 0x1f4a96, g); }
      });
      doos(1.6, 0.55, 0.6, 0x8a5a2b, 0, 0.28, 1.0, g); pop(0, 1.45, Math.PI, 0x222a44, g); pop(-2.2, -0.9, 0.8, 0x5a6b8c, g); pop(2.1, -0.7, -0.8, 0x8c5a4a, g);
    },
    raad: function (g) {
      var t = cil(1.7, 0.1, 0x8a5a2b, 0, 0.75, -0.5, g); t.scale.z = 0.62; cil(0.35, 0.75, 0x5b3a1c, 0, 0.37, -0.5, g);
      var jassen = [0x3a4a6b, 0x6b5a4a, 0x4a6b5a, 0x6b3a4a];
      for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2, x = Math.cos(a) * 2.15, z = -0.5 + Math.sin(a) * 1.45, r = Math.atan2(x, z + 0.5); stoel(x, z, r, 0x3d7a4a, g); if (i % 3 === 0) pop(x * 0.93, z, r + Math.PI, jassen[i / 3], g); doos(0.24, 0.14, 0.03, 0xf4f0e2, Math.cos(a) * 1.45, 0.87, -0.5 + Math.sin(a) * 0.85, g); }
    },
    europeseraad: function (g) {
      cil(1.15, 0.1, 0xf4f0e2, 0, 0.75, -0.5, g); cil(0.25, 0.75, 0x8c2f39, 0, 0.37, -0.5, g); cil(2.4, 0.02, 0x8c2f39, 0, 0.02, -0.5, g);
      for (var i = 0; i < 7; i++) { var a = Math.PI * (1.05 + i * 0.15), x = Math.cos(a) * 1.6, z = -0.5 + Math.sin(a) * 1.6; pop(x, z, Math.atan2(-x, -(z + 0.5)), [0x222a44, 0x5a6b8c, 0x6b4a5a, 0x3a3a3a][i % 4], g); }
      for (var v = 0; v < 8; v++) { cil(0.025, 1.7, 0xb8bcc6, -1.9 + v * 0.55, 0.85, -2.7, g); doos(0.32, 0.22, 0.02, [0xae1c28, 0x1f4a96, 0xffd23f, 0x3d7a4a][v % 4], -1.72 + v * 0.55, 1.58, -2.7, g); }
    },
    hof: function (g) {
      doos(4.2, 0.35, 1.3, 0x5b3a1c, 0, 0.17, -1.6, g); doos(3.8, 0.75, 0.55, 0x8a5a2b, 0, 0.72, -1.15, g);
      [-1.2, 0, 1.2].forEach(function (x) { pop(x, -1.7, 0, 0x8c2f39, g); g.children[g.children.length - 1].position.y = 0.35; });
      [-3.3, 3.3].forEach(function (x) { cil(0.22, 3.2, 0xe9e4d6, x, 1.6, -2.4, g); });
      cil(0.03, 0.9, 0xc8a24a, 1.9, 0.9, 0.2, g); doos(1, 0.04, 0.04, 0xc8a24a, 1.9, 1.35, 0.2, g); cil(0.18, 0.03, 0xc8a24a, 1.45, 1.1, 0.2, g); cil(0.18, 0.03, 0xc8a24a, 2.35, 1.1, 0.2, g); cil(0.22, 0.06, 0x222831, 1.9, 0.45, 0.2, g);
      stoel(-1.4, 0.8, 0, 0x5a3d7a, g); stoel(1.0, 1.0, 0, 0x5a3d7a, g);
    }
  };
  ZALEN.forEach(function (z, i) {
    var g = new T.Group(); g.position.x = i * STAP; scene.add(g);
    doos(9, 0.2, 7, 0x9a8a70, 0, -0.1, 0, g); doos(9, 8, 0.2, 0xe3dccb, 0, 4, -3.5, g);
    doos(0.2, 8, 7, 0xd3ccbb, -4.5, 4, 0, g); doos(0.2, 8, 7, 0xd3ccbb, 4.5, 4, 0, g);
    bord([z.naam, z.plaats], 4, 0.9, '#14305f', '#fff', 0, 2.9, -3.38, g);
    INRICHT[z.id](g);
    var b = new T.Mesh(new T.SphereGeometry(0.2, 20, 16), new T.MeshBasicMaterial({ color: 0x4aa3ff }));
    b.position.set(i * STAP, 1.95, -0.6); b.userData = { zaal: z.id }; scene.add(b); bollen.push(b);
  });

  // ---- camera
  var zaal = 0, camX = 0, yaw = 0, pitch = 0.42;
  function zetZaal(n) {
    zaal = Math.max(0, Math.min(ZALEN.length - 1, n)); yaw = 0;
    $('zaalnaam').textContent = ZALEN[zaal].kort; $('zaalnr').textContent = 'Zaal ' + (zaal + 1) + ' van ' + ZALEN.length;
    $('vorige').disabled = zaal === 0; $('volgende').disabled = zaal === ZALEN.length - 1;
  }
  $('vorige').onclick = function () { sluit(); zetZaal(zaal - 1); };
  $('volgende').onclick = function () { sluit(); zetZaal(zaal + 1); };
  var vorigeX = null, startX = 0, startY = 0;
  canvas.addEventListener('pointerdown', function (e) { canvas.setPointerCapture(e.pointerId); vorigeX = startX = e.clientX; startY = e.clientY; });
  canvas.addEventListener('pointermove', function (e) { if (vorigeX === null) return; yaw = Math.max(-0.6, Math.min(0.6, yaw - (e.clientX - vorigeX) * 0.005)); vorigeX = e.clientX; });
  canvas.addEventListener('pointercancel', function () { vorigeX = null; });
  canvas.addEventListener('pointerup', function (e) {
    vorigeX = null;
    if (Math.hypot(e.clientX - startX, e.clientY - startY) > 8) return;
    var r = canvas.getBoundingClientRect(), ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    bollen.forEach(function (m) { m.scale.setScalar(2.4); m.updateMatrixWorld(); });
    var hit = ray.intersectObjects(bollen)[0];
    bollen.forEach(function (m) { m.scale.setScalar(1); });
    if (hit) openZaal(hit.object.userData.zaal);
  });

  // ---- paneel
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toon(h, breed) { paneel.innerHTML = h; paneel.className = 'paneel' + (breed ? ' breed' : ''); paneel.hidden = false; paneel.scrollTop = 0; hint.hidden = true; var s = $('sluit'); if (s) s.onclick = sluit; }
  function sluit() { paneel.hidden = true; }
  function zaalKlaar(id) { return !!(deel('goed')[id] && (deel('wolk')[id] || '').length >= 20 && (deel('feit')[id] || '').length >= 10); }
  function aantalZalen() { return ZALEN.filter(function (z) { return zaalKlaar(z.id); }).length; }
  function machtenKlaar() { return ZALEN.every(function (z) { return deel('macht')[z.id]; }); }
  function routeKlaar() { return (opslag.route || []).length >= 2 && (opslag.verschil || '').length >= 20; }
  function klaarAlles() { return aantalZalen() === 5 && machtenKlaar() && routeKlaar(); }
  function update() {
    var n = aantalZalen() + (machtenKlaar() ? 1 : 0) + (routeKlaar() ? 1 : 0);
    $('voortgang').textContent = 'Stap ' + n + ' van 7';
    bollen.forEach(function (b) { b.material.color.set(zaalKlaar(b.userData.zaal) ? 0x35c46a : 0x4aa3ff); });
  }

  function openZaal(id) {
    var z = zaalVan(id);
    var h = '<h2>' + esc(z.naam) + '</h2><p><b>' + esc(z.wie) + ' vertelt:</b></p><div class="wolk">' + z.tekst.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>';
    h += '<p><b>Vraag. ' + esc(z.vraag) + '</b></p>' + z.opties.map(function (o, i) { return '<button class="optie" data-i="' + i + '">' + esc(o) + '</button>'; }).join('');
    h += '<p id="uitslag" role="status"></p><div id="schrijf"></div><div class="rij"><button class="stil" id="sluit">Sluiten</button></div>';
    toon(h);
    function schrijf() {
      $('schrijf').innerHTML = '<label for="f-wolk">Jouw Wij-wolk. Begin met "Wij" en vertel in eigen woorden wat jullie doen.</label><textarea id="f-wolk" rows="3" maxlength="200">' + esc(deel('wolk')[id] || '') + '</textarea>' +
        '<label for="f-feit">Eén feit over deze instelling voor op je poster</label><input id="f-feit" maxlength="100" value="' + esc(deel('feit')[id] || '') + '">' +
        '<p id="melding" role="status"></p><div class="rij"><button class="hoofd" id="bewaarZaal">Bewaar</button></div>';
      $('bewaarZaal').onclick = function () {
        var w = $('f-wolk').value.trim(), f = $('f-feit').value.trim(), m = $('melding');
        if (w.length < 20 || f.length < 10) { m.className = 'fout'; m.textContent = 'Schrijf een volledige zin in de wolk en een feit.'; return; }
        deel('wolk')[id] = w; deel('feit')[id] = f; bewaar(); update(); m.className = 'goed';
        m.textContent = aantalZalen() === 5 ? 'Bewaard. Je hebt alle zalen. Tik onderaan op Poster.' : 'Bewaard. Loop naar de volgende zaal.';
      };
    }
    function goed() { $('uitslag').className = 'goed'; $('uitslag').textContent = 'Goed. Vul nu je wolk en feit in.'; schrijf(); }
    if (deel('goed')[id]) goed();
    Array.prototype.forEach.call(paneel.querySelectorAll('.optie'), function (b) {
      b.onclick = function () {
        if (+b.dataset.i === z.goed) { deel('goed')[id] = true; bewaar(); goed(); }
        else { $('uitslag').className = 'fout'; $('uitslag').textContent = 'Nog niet. Lees de uitleg nog een keer.'; }
      };
    });
  }

  // ---- poster
  function openPoster() {
    var n = aantalZalen();
    if (n < 5) { toon('<h2>De poster is nog dicht</h2><p>Bezoek eerst alle vijf zalen. Nog ' + (5 - n) + ' te gaan.</p><div class="rij"><button class="stil" id="sluit">Sluiten</button></div>'); return; }
    var h = '<h2>Jouw EU-poster</h2><p><b>1. Geef elke instelling de kleur van zijn macht.</b> Denk aan de trias politica: de drie machten die je al kent.</p>';
    ZALEN.forEach(function (z) {
      h += '<div class="instel" data-z="' + z.id + '"><b>' + esc(z.naam) + '</b><div class="wolk"><p>' + esc(deel('wolk')[z.id]) + '</p></div><p>' + esc(deel('feit')[z.id]) + '</p><div class="machten">';
      MACHTEN.forEach(function (m) { var aan = deel('macht')[z.id] === m.id; h += '<button data-m="' + m.id + '" aria-pressed="' + aan + '" class="' + (aan ? m.k : '') + '">' + m.naam + '</button>'; });
      h += '</div></div>';
    });
    h += '<p><b>2. Teken de route van de USB-C-wet.</b> Tik de instellingen aan in de goede volgorde: van idee tot aangenomen wet. Niet elke instelling hoort erbij.</p><div class="kies">';
    ZALEN.forEach(function (z) { h += '<button data-r="' + z.id + '">' + esc(z.kort) + '</button>'; });
    h += '</div><div class="route" id="route" aria-label="Jouw route"></div><button class="stil" id="wis">Route wissen</button>';
    h += '<label for="f-verschil">3. Wat is het verschil tussen de Raad van de EU en de Europese Raad?</label><textarea id="f-verschil" rows="3" maxlength="300">' + esc(opslag.verschil || '') + '</textarea>';
    h += '<p id="postermelding" role="status"></p><div class="rij"><button class="stil" id="sluit">Sluiten</button><button class="hoofd" id="bewaarPoster">Bewaar poster</button></div>';
    toon(h, true);
    function tekenRoute() {
      var r = opslag.route || [];
      $('route').innerHTML = r.length ? r.map(function (id) { return '<span>' + esc(zaalVan(id).kort) + '</span>'; }).join('<i>&rarr;</i>') : 'Nog geen route.';
      Array.prototype.forEach.call(paneel.querySelectorAll('[data-r]'), function (b) { b.disabled = r.indexOf(b.dataset.r) > -1; b.style.opacity = b.disabled ? 0.4 : 1; });
    }
    tekenRoute();
    paneel.onclick = function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      if (b.dataset.m) {
        var z = b.closest('.instel').dataset.z; deel('macht')[z] = b.dataset.m; bewaar(); update();
        Array.prototype.forEach.call(b.parentNode.children, function (x) { var m = MACHTEN.filter(function (q) { return q.id === x.dataset.m; })[0], aan = x === b; x.className = aan ? m.k : ''; x.setAttribute('aria-pressed', aan); });
      } else if (b.dataset.r) { opslag.route = (opslag.route || []).concat(b.dataset.r); bewaar(); tekenRoute(); update(); }
      else if (b.id === 'wis') { opslag.route = []; bewaar(); tekenRoute(); update(); }
    };
    $('f-verschil').oninput = function () { opslag.verschil = this.value.trim(); bewaar(); update(); };
    $('bewaarPoster').onclick = function () {
      var m = $('postermelding');
      if (!klaarAlles()) { m.className = 'fout'; m.textContent = 'Nog niet af. Kies vijf kleuren, teken de route en beantwoord vraag 3 met een volledige zin.'; return; }
      openWerk();
    };
  }

  // ---- missie, opslaan, pdf
  function openMissie() {
    toon('<h2>Missie van de hoofdredacteur</h2><p>Een lezer mailt de redactie: "Waarom heeft mijn nieuwe telefoon ineens een USB-C-poort? Wie in Europa beslist dat?" Zoek het uit. Loop door vijf zalen en praat met de mensen daar. Maak daarna een poster die je lezer snapt. Klaar? Download je werk en lever de pdf in via Teams.</p><div class="rij"><button class="hoofd" id="start">Aan de slag</button></div>');
    $('start').onclick = function () { opslag.missie = true; bewaar(); sluit(); };
  }
  function openWerk() {
    var h = '<h2>Mijn werk</h2><p><b>Tussendoor opslaan.</b> Je werk staat alleen in deze browser. Sla het op als bestand, dan kun je later op een andere laptop verder.</p>';
    h += '<div class="rij"><button class="stil" id="opslaan">Tussendoor opslaan</button><label class="stil knoplabel" for="laad">Verder gaan<input type="file" id="laad" accept=".json,application/json" hidden></label></div><p id="laadmelding" role="status"></p>';
    h += '<hr><p><b>Inleveren.</b> Vul je naam en klas in. Download de pdf en lever hem in bij de opdracht in Teams.</p>';
    h += '<label for="f-naam">Naam</label><input id="f-naam" maxlength="60" value="' + esc(opslag.naam || '') + '">';
    h += '<label for="f-klas">Klas</label><input id="f-klas" maxlength="20" value="' + esc(opslag.klas || '') + '">';
    h += '<p id="pdfmelding" role="status"></p><div class="rij"><button class="stil" id="sluit">Sluiten</button><button class="hoofd" id="pdf">Download mijn poster (pdf)</button></div>';
    toon(h);
    $('opslaan').onclick = function () {
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(opslag)], { type: 'application/json' })); a.download = 'brussel-tussenstand.json';
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    };
    $('laad').onchange = function (e) {
      var f = e.target.files[0], m = $('laadmelding'); if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try { var o = JSON.parse(r.result); if (!o || !(o.goed || o.missie)) throw 0; opslag = o; bewaar(); update(); m.className = 'goed'; m.textContent = 'Je werk is teruggezet.'; }
        catch (x) { m.className = 'fout'; m.textContent = 'Dit bestand kan ik niet lezen. Kies het bestand van Tussendoor opslaan in Brussel.'; }
      };
      r.readAsText(f);
    };
    $('pdf').onclick = function () {
      var m = $('pdfmelding');
      opslag.naam = $('f-naam').value.trim(); opslag.klas = $('f-klas').value.trim(); bewaar();
      if (!opslag.naam || !opslag.klas) { m.className = 'fout'; m.textContent = 'Vul je naam en klas in.'; return; }
      if (!klaarAlles()) { m.className = 'fout'; m.textContent = 'Je bent nog niet klaar. Maak eerst alle zalen en je poster.'; return; }
      maakPdf(); m.className = 'goed'; m.textContent = 'De pdf staat in je downloads. Lever hem in via Teams.';
    };
  }
  function maakPdf() {
    var J = window.jspdf.jsPDF, d = new J({ unit: 'mm', format: 'a4', orientation: 'landscape' });
    function machtVan(id) { return MACHTEN.filter(function (m) { return m.id === deel('macht')[id]; })[0]; }
    function regels(t, x, y, max, s, stijl) { d.setFont('helvetica', stijl || 'normal'); d.setFontSize(s); var r = d.splitTextToSize(t, max); d.text(r, x, y); return y + r.length * s * 0.42; }
    // pagina 1: poster
    d.setTextColor(20, 48, 95); regels('De EU: wie doet wat?', 12, 16, 270, 24, 'bold');
    regels('Gemaakt door ' + opslag.naam + ' (' + opslag.klas + ')', 12, 23, 270, 10);
    MACHTEN.forEach(function (m, i) { var x = 150 + i * 36; d.setFillColor(m.rgb[0], m.rgb[1], m.rgb[2]); d.rect(x, 10, 5, 5, 'F'); regels(m.naam, x + 6.5, 14, 30, 8); });
    ZALEN.forEach(function (z, i) {
      var x = 12 + i * 55, m = machtVan(z.id);
      d.setFillColor(m.rgb[0], m.rgb[1], m.rgb[2]); d.roundedRect(x, 30, 52, 112, 3, 3, 'F');
      d.setTextColor(20, 34, 63); var y = regels(z.naam, x + 3, 38, 46, 12, 'bold');
      y = regels(m.naam, x + 3, y + 1, 46, 8);
      d.setFillColor(255, 255, 255); d.roundedRect(x + 2, y + 2, 48, 52, 4, 4, 'F');
      regels(deel('wolk')[z.id], x + 5, y + 9, 42, 10);
      regels('Feit: ' + deel('feit')[z.id], x + 3, y + 62, 46, 9);
    });
    d.setTextColor(20, 48, 95); regels('De route van de USB-C-wet', 12, 156, 270, 14, 'bold');
    var r = opslag.route || [], stap = Math.min(55, 273 / r.length);
    r.forEach(function (id, i) {
      var x = 12 + i * stap, w = stap - 10;
      d.setFillColor(31, 74, 150); d.roundedRect(x, 162, w, 18, 2, 2, 'F'); d.setTextColor(255, 255, 255); regels(zaalVan(id).kort, x + 3, 170, w - 6, 10, 'bold');
      if (i < r.length - 1) { d.setDrawColor(31, 74, 150); d.setLineWidth(1); d.line(x + w + 1, 171, x + w + 8, 171); d.line(x + w + 5, 168, x + w + 8, 171); d.line(x + w + 5, 174, x + w + 8, 171); }
    });
    // pagina 2: alles als tekst voor nakijken
    d.addPage('a4', 'portrait'); d.setTextColor(0, 0, 0); var y = 18;
    function blok(kop, t) { if (y > 255) { d.addPage('a4', 'portrait'); y = 18; } y = regels(kop, 16, y + 5, 178, 11, 'bold'); y = regels(t, 16, y + 1, 178, 11); }
    y = regels('Ingeleverd werk: Brussel, EU-poster (EU, les 2)', 16, y, 178, 15, 'bold');
    y = regels('Naam: ' + opslag.naam + '    Klas: ' + opslag.klas, 16, y + 2, 178, 11);
    ZALEN.forEach(function (z) { blok(z.naam + ' | gekozen macht: ' + machtVan(z.id).naam, 'Wij-wolk: ' + deel('wolk')[z.id]); y = regels('Feit: ' + deel('feit')[z.id], 16, y + 1, 178, 11); });
    blok('Route van de USB-C-wet', r.map(function (id) { return zaalVan(id).naam; }).join(' > '));
    blok('Verschil tussen de Raad van de EU en de Europese Raad', opslag.verschil);
    d.save('EU-les2-poster-' + (opslag.klas + '-' + opslag.naam).replace(/[^A-Za-z0-9À-ÿ _-]/g, '').replace(/\s+/g, '-') + '.pdf');
  }

  $('werkknop').onclick = openWerk;
  $('posterknop').onclick = openPoster;
  function maat() { var w = wereld.clientWidth, h = wereld.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 72 : 55; cam.updateProjectionMatrix(); }
  window.addEventListener('resize', maat);
  var rustig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(t) {
    var doelX = zaal * STAP; camX = rustig ? doelX : camX + (doelX - camX) * 0.1;
    var a = cam.aspect < 1 ? 7.6 : 7;
    cam.position.set(camX + a * Math.sin(yaw) * Math.cos(pitch), 1 + a * Math.sin(pitch), -0.6 + a * Math.cos(yaw) * Math.cos(pitch));
    cam.lookAt(camX, 1.2, -0.8);
    if (!rustig) bollen.forEach(function (b) { b.position.y = 1.95 + Math.sin(t / 350) * 0.07; });
    renderer.render(scene, cam); requestAnimationFrame(loop);
  }
  zetZaal(0); maat(); update(); if (!opslag.missie) openMissie(); requestAnimationFrame(loop);
})();
