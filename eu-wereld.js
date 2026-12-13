(function () {
  'use strict';
  var T = THREE;
  var canvas = document.getElementById('doek');
  var wereld = document.getElementById('wereld');
  var paneel = document.getElementById('paneel');
  var hint = document.getElementById('hint');
  var voortgang = document.getElementById('voortgang');
  var KEY = 'eu-wereld-proef-v2';
  var opslag = {};
  try { opslag = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { opslag = {}; }
  function bewaar() { try { localStorage.setItem(KEY, JSON.stringify(opslag)); } catch (e) {} }

  // Bronteksten zijn geschreven uit gecontroleerde feiten (Schuman 9 mei 1950, EGKS 1951, Rome 25 maart 1957).
  // Docent keurt de teksten nog goed: zie invullijst in de chat, niet in beeld voor studenten.
  var BRONNEN = {
    schuman: {
      titel: 'De brief van Schuman', soort: 'Brief',
      tekst: 'Op 9 mei 1950 doet de Franse minister Robert Schuman een voorstel. Frankrijk en Duitsland leggen hun kolen en staal samen. Kolen en staal heb je nodig voor wapens. Delen betekent dat geen van beide landen in het geheim wapens kan maken. Andere landen mogen meedoen.',
      vraag: 'Waarom wil Schuman kolen en staal samenleggen?',
      open: 'Leg in je eigen woorden uit waarom samen kolen en staal delen een oorlog moeilijker maakt.',
      opties: ['Om een nieuwe oorlog tussen Frankrijk en Duitsland te voorkomen', 'Om kolen en staal goedkoper naar Amerika te verkopen', 'Om meer soldaten te kunnen betalen'],
      goed: 0
    },
    kaart: {
      titel: 'De kaart met zes landen', soort: 'Kaart',
      tekst: 'In 1951 tekenen zes landen het verdrag van de Europese Gemeenschap voor Kolen en Staal (EGKS): België, Duitsland, Frankrijk, Italië, Luxemburg en Nederland. Het verdrag gaat in 1952 van start.',
      vraag: 'Welke zes landen tekenen in 1951?',
      open: 'Frankrijk en Duitsland vochten in de oorlog tegen elkaar. Waarom is het slim dat juist zij allebei meedoen?',
      opties: ['België, Duitsland, Frankrijk, Italië, Luxemburg en Nederland', 'Engeland, Frankrijk, Duitsland, Spanje, Polen en Nederland', 'Nederland, België, Denemarken, Zweden, Italië en Ierland'],
      goed: 0
    },
    knipsel: {
      titel: 'Het krantenknipsel uit Rome', soort: 'Krantenknipsel',
      tekst: 'Op 25 maart 1957 tekenen dezelfde zes landen in Rome twee verdragen. Zo ontstaan de Europese Economische Gemeenschap (EEG) en Euratom. De EEG regelt vrije handel tussen de landen. Euratom regelt samenwerking op atoomenergie. De verdragen gaan op 1 januari 1958 in.',
      vraag: 'Wat wil de EEG vooral regelen?',
      open: 'Wat betekent vrije handel voor een gewone winkel of fabriek in 1957? Geef een voorbeeld.',
      opties: ['Vrije handel tussen de zes landen', 'Een gezamenlijk leger', 'Eén gezamenlijke munt voor alle landen'],
      goed: 0
    }
  };
  var TAKEN = {
    telex: {
      titel: 'De telex', velden: [
        { id: 'kop', label: 'Schrijf de kop voor de voorpagina', max: 70, soort: 'input' }],
      tekst: 'Er komt een bericht binnen. De zes landen tekenen in Rome. Schrijf een korte kop. Gebruik feiten uit je bronnen. Gebruik actieve werkwoorden.',
      feit: 'Tip: noem wat er gebeurt en wie het doet.'
    },
    schrijfmachine: {
      titel: 'De schrijfmachine', velden: [
        { id: 'intro', label: 'Schrijf de intro van het artikel', max: 320, soort: 'textarea' }],
      tekst: 'Schrijf twee of drie zinnen. Beantwoord wie, wat, waar en wanneer. Vertel ook waarom de landen willen samenwerken. Gebruik minstens drie feiten uit de bronnen. Lezers in 1957 kennen de oorlog nog.',
      feit: 'Kijk in de drukpers of je krant de feiten noemt.'
    },
    prikbord: {
      titel: 'Het prikbord', velden: [
        { id: 'foto', label: 'Welke foto past bij je artikel? Beschrijf hem', max: 140, soort: 'input' },
        { id: 'bijschrift', label: 'Schrijf het bijschrift', max: 120, soort: 'input' }],
      tekst: 'Een goede voorpagina heeft een foto. Beschrijf de foto die je zou kiezen. Schrijf er daarna een bijschrift bij.',
      invul: '[INVULLEN: beeld, zoekomschrijving: zwart-witfoto uit 1957 van de ondertekening van het Verdrag van Rome]'
    }
  };
  var FEITEN = [
    { naam: 'De datum of het jaar', re: /25 maart|1957/i },
    { naam: 'Het aantal landen (zes)', re: /\bzes\b|\b6\b/i },
    { naam: 'De reden (vrede, oorlog of samenwerking)', re: /oorlog|vrede|samenwerk/i },
    { naam: 'EEG of Europese Economische Gemeenschap', re: /\bEEG\b|Europese Economische Gemeenschap/i },
    { naam: 'Rome', re: /Rome/i }
  ];

  // ---- scene
  var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  var scene = new T.Scene();
  scene.background = new T.Color(0x2a2f3a);
  scene.fog = new T.Fog(0x2a2f3a, 12, 26);
  var cam = new T.PerspectiveCamera(60, 1, 0.1, 60);
  scene.add(new T.HemisphereLight(0xfff2d6, 0x445066, 0.9));
  var zon = new T.DirectionalLight(0xffe9b8, 0.6); zon.position.set(4, 6, 3); scene.add(zon);

  function mat(c) { return new T.MeshLambertMaterial({ color: c }); }
  function doos(w, h, d, c, x, y, z, groep) {
    var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); (groep || scene).add(m); return m;
  }
  function tekstTextuur(regels, w, h, bg, fg, grootte) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = fg; g.font = 'bold ' + grootte + 'px Georgia,serif'; g.textAlign = 'center';
    regels.forEach(function (r, i) { g.fillText(r, w / 2, grootte * 1.3 + i * grootte * 1.25); });
    var t = new T.CanvasTexture(c); return t;
  }

  // vloer en muren
  doos(10, 0.2, 8, 0x7a5a3a, 0, -0.1, 0);
  doos(10, 6, 0.2, 0xd9cfae, 0, 3, -4);
  doos(0.2, 6, 8, 0xcfc4a2, -5, 3, 0);
  doos(0.2, 6, 8, 0xcfc4a2, 5, 3, 0);
  // raam
  var raam = new T.Mesh(new T.PlaneGeometry(2.4, 1.6), new T.MeshBasicMaterial({ color: 0x9cc7f0 }));
  raam.position.set(2.6, 1.9, -3.88); scene.add(raam);
  doos(2.6, 0.08, 0.1, 0x5b4630, 2.6, 2.74, -3.86); doos(2.6, 0.08, 0.1, 0x5b4630, 2.6, 1.06, -3.86);
  // krantenkop aan de muur
  var kop = new T.Mesh(new T.PlaneGeometry(3.2, 0.8), new T.MeshBasicMaterial({ map: tekstTextuur(['DE KRANT', 'Dinsdag 26 maart 1957'], 512, 128, '#f2ecd6', '#222', 34) }));
  kop.position.set(-0.6, 2.7, -3.88); scene.add(kop);

  // bureau met telex, schrijfmachine
  function bureau(x, z, rot) {
    var g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rot || 0; scene.add(g);
    doos(2.2, 0.1, 1.1, 0x8a5a2b, 0, 0.8, 0, g);
    [[-1, -0.45], [1, -0.45], [-1, 0.45], [1, 0.45]].forEach(function (p) { doos(0.1, 0.8, 0.1, 0x5b3a1c, p[0], 0.4, p[1], g); });
    doos(0.7, 0.5, 0.7, 0x5b3a1c, 0.7, 0.2, 0, g);
    return g;
  }
  var b1 = bureau(-1.8, -1.2, 0);
  var b2 = bureau(1.6, -1.6, 0);
  var b3 = bureau(-0.2, 1.2, Math.PI);
  // stoelen
  [[-1.8, -0.2], [1.6, -0.6], [-0.2, 2.2]].forEach(function (p) { doos(0.55, 0.08, 0.55, 0x2f3c4f, p[0], 0.5, p[1]); doos(0.55, 0.6, 0.08, 0x2f3c4f, p[0], 0.8, p[1] + (p[1] > 2 ? 0.28 : -0.28)); });

  // telex (op b1)
  var telex = new T.Group(); telex.position.set(-1.8, 0.85, -1.2); scene.add(telex);
  doos(0.8, 0.45, 0.6, 0x3d4658, 0, 0.22, 0, telex);
  doos(0.5, 0.04, 0.35, 0xf4f0e2, 0, 0.62, 0.05, telex);
  doos(0.5, 0.18, 0.04, 0xf4f0e2, 0, 0.55, -0.15, telex);
  // schrijfmachine (op b2)
  var sm = new T.Group(); sm.position.set(1.6, 0.85, -1.6); scene.add(sm);
  doos(0.6, 0.2, 0.45, 0x1f2a38, 0, 0.1, 0, sm);
  doos(0.5, 0.06, 0.18, 0x39485e, 0, 0.23, 0.12, sm);
  doos(0.5, 0.3, 0.04, 0xf4f0e2, 0, 0.35, -0.16, sm);
  // prikbord (op b3 kant: aan linkermuur)
  var pb = new T.Group(); pb.position.set(-3.7, 1.9, -3.82); pb.rotation.y = 0; scene.add(pb);
  doos(2.2, 1.4, 0.08, 0x8a5a2b, 0, 0, 0, pb);
  var kork = new T.Mesh(new T.PlaneGeometry(2.0, 1.2), new T.MeshLambertMaterial({ color: 0xb98a58 })); kork.position.z = 0.05; pb.add(kork);
  [[-0.6, 0.2, 0.55, 0.4, 0xf4f0e2], [0.1, -0.2, 0.5, 0.35, 0xe9e1c4], [0.55, 0.25, 0.5, 0.45, 0xf4f0e2]].forEach(function (p) {
    var v = new T.Mesh(new T.PlaneGeometry(p[2], p[3]), new T.MeshLambertMaterial({ color: p[4] })); v.position.set(p[0], p[1], 0.07); pb.add(v);
  });
  // lamp
  

  // ---- extra detail
  function cil(r, h, c, x, y, z, g, rz) { var m = new T.Mesh(new T.CylinderGeometry(r, r, h, 20), mat(c)); m.position.set(x, y, z); if (rz) m.rotation.z = rz; (g || scene).add(m); return m; }
  // vloerkleed
  doos(4.2, 0.02, 3, 0x8c2f39, -0.3, 0.01, 0.2); doos(3.8, 0.025, 2.6, 0xb4454f, -0.3, 0.012, 0.2);
  // plint
  doos(10, 0.15, 0.06, 0x6b5436, 0, 0.08, -3.87); doos(0.06, 0.15, 8, 0x6b5436, -4.87, 0.08, 0); doos(0.06, 0.15, 8, 0x6b5436, 4.87, 0.08, 0);
  // klok
  var kl = document.createElement('canvas'); kl.width = kl.height = 128; var kg = kl.getContext('2d');
  kg.fillStyle = '#f7f3e3'; kg.beginPath(); kg.arc(64, 64, 60, 0, 7); kg.fill(); kg.strokeStyle = '#222'; kg.lineWidth = 6; kg.stroke();
  kg.lineWidth = 4; kg.beginPath(); kg.moveTo(64, 64); kg.lineTo(64, 26); kg.moveTo(64, 64); kg.lineTo(92, 74); kg.stroke();
  var klok = new T.Mesh(new T.CircleGeometry(0.34, 32), new T.MeshBasicMaterial({ map: new T.CanvasTexture(kl) })); klok.position.set(-3.1, 3.0, -3.87); scene.add(klok);
  // boekenkast aan rechtermuur
  var kast = new T.Group(); kast.position.set(4.82, 0, -0.6); kast.rotation.y = -Math.PI / 2; scene.add(kast);
  doos(2.6, 2.6, 0.4, 0x5b3a1c, 0, 1.3, 0, kast);
  [0.35, 1.05, 1.75, 2.45].forEach(function (y) { doos(2.5, 0.05, 0.42, 0x7a5028, 0, y, 0.02, kast); });
  var kleuren = [0x8c2f39, 0x2f5f8c, 0x3d7a4a, 0xc8a24a, 0x5a3d7a, 0xb4454f];
  [0.4, 1.1, 1.8].forEach(function (y, r) { for (var i = 0; i < 12; i++) { var h = 0.4 + ((i * 7 + r * 3) % 4) * 0.07; doos(0.12, h, 0.3, kleuren[(i + r) % 6], -1.1 + i * 0.19, y + h / 2 - 0.02, 0.06, kast); } });
  // telefoon op b2
  doos(0.28, 0.1, 0.22, 0x1c1c1c, 2.35, 0.9, -1.5); doos(0.3, 0.05, 0.08, 0x1c1c1c, 2.35, 0.99, -1.5);
  // boeken en papier op b3
  doos(0.5, 0.12, 0.35, 0x2f5f8c, 0.5, 0.91, 1.2); doos(0.45, 0.05, 0.3, 0x8c2f39, 0.5, 0.99, 1.2); doos(0.4, 0.02, 0.5, 0xf4f0e2, -0.9, 0.86, 1.1);
  // bureaulampen
  [[-2.5, -1.2], [2.3, -1.9]].forEach(function (p) { cil(0.1, 0.03, 0x222222, p[0], 0.87, p[1]); cil(0.015, 0.4, 0x222222, p[0], 1.05, p[1]); doos(0.22, 0.08, 0.15, 0x2a6b4f, p[0], 1.27, p[1]); });
  // staande lamp
  cil(0.15, 0.04, 0x222222, 4.2, 0.02, 2.4); cil(0.02, 1.9, 0x222222, 4.2, 0.96, 2.4); cil(0.28, 0.35, 0xfff1c9, 4.2, 2.0, 2.4);
  // planten
  [[-4.4, -3.4], [4.3, -3.3]].forEach(function (p) { cil(0.22, 0.4, 0xb4454f, p[0], 0.2, p[1]); var bl = new T.Mesh(new T.SphereGeometry(0.4, 12, 10), mat(0x3d7a4a)); bl.position.set(p[0], 0.75, p[1]); scene.add(bl); });
  // poppen: collega's
  function pop(x, z, rot, jas) {
    var g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g);
    doos(0.4, 0.55, 0.25, jas, 0, 0.78, 0, g); doos(0.14, 0.5, 0.14, 0x2b2b3a, -0.1, 0.25, 0.2, g); doos(0.14, 0.5, 0.14, 0x2b2b3a, 0.1, 0.25, 0.2, g);
    var hd = new T.Mesh(new T.SphereGeometry(0.15, 14, 12), mat(0xe8c3a0)); hd.position.set(0, 1.2, 0); g.add(hd);
    var ha = new T.Mesh(new T.SphereGeometry(0.155, 14, 12, 0, 6.3, 0, 1.2), mat(0x3a2a1a)); ha.position.set(0, 1.22, 0); g.add(ha);
  }
  pop(-1.8, -0.35, Math.PI, 0x5a6b8c); pop(1.6, -0.75, Math.PI, 0x6b5a4a); pop(-0.2, 2.1, 0, 0x4a6b5a);
  // brief / kaart / knipsel als voorwerpen
  doos(0.45, 0.02, 0.32, 0xf4f0e2, -0.2, 0.9, 1.25);                       // brief op b3
  var kaartW = new T.Mesh(new T.PlaneGeometry(1.6, 1.1), new T.MeshLambertMaterial({ map: tekstTextuur(['ZES LANDEN', '1951'], 256, 176, '#d8ccaa', '#5b3a1c', 34) }));
  kaartW.position.set(-4.86, 1.9, -1.2); kaartW.rotation.y = Math.PI / 2; scene.add(kaartW);
  var knip = new T.Mesh(new T.PlaneGeometry(0.7, 0.9), new T.MeshLambertMaterial({ map: tekstTextuur(['ROME', '25 maart', '1957'], 128, 160, '#efe8cf', '#222', 26) }));
  knip.position.set(4.58, 1.9, 1.0); knip.rotation.y = -Math.PI / 2; scene.add(knip);
  // drukpers rechtsachter
  var dp = new T.Group(); dp.position.set(3.7, 0, -2.7); dp.rotation.y = -0.25; dp.scale.setScalar(0.85); scene.add(dp);
  doos(1.6, 0.7, 0.9, 0x2a2f3a, 0, 0.35, 0, dp); doos(1.4, 0.5, 0.7, 0x4a5568, 0, 0.95, 0, dp);
  cil(0.16, 1.3, 0xb8bcc6, 0, 1.3, 0, dp, Math.PI / 2); doos(0.9, 0.04, 0.6, 0xf4f0e2, 0.9, 0.55, 0, dp);

  // hotspots
  var spots = {};
  function spot(naam, x, y, z) {
    var m = new T.Mesh(new T.SphereGeometry(0.17, 20, 16), new T.MeshBasicMaterial({ color: 0xffd23f }));
    m.position.set(x, y, z); m.userData.taak = naam; scene.add(m); spots[naam] = m; return m;
  }
  spot('telex', -1.8, 1.8, -1.2);
  spot('schrijfmachine', 1.6, 1.7, -1.6);
  spot('prikbord', -3.7, 2.85, -3.5);
  spot('schuman', -0.2, 1.4, 1.25);
  spot('kaart', -4.5, 2.7, -1.2);
  spot('knipsel', 4.3, 2.8, 1.0);
  spot('drukpers', 3.7, 2.0, -2.7);

  // ---- camera: eigen draaien
  var yaw = 0.3, pitch = 0.3, afstand = 7.2, doel = new T.Vector3(-0.3, 1.2, -0.8);
  function zetCam() {
    cam.position.set(doel.x + afstand * Math.sin(yaw) * Math.cos(pitch), doel.y + afstand * Math.sin(pitch), doel.z + afstand * Math.cos(yaw) * Math.cos(pitch));
    cam.lookAt(doel);
  }
  var punten = {}, startAfstand = 0, sleept = false, bewogen = 0, startXY = null;
  canvas.addEventListener('pointerdown', function (e) {
    canvas.setPointerCapture(e.pointerId); punten[e.pointerId] = { x: e.clientX, y: e.clientY };
    startXY = { x: e.clientX, y: e.clientY }; bewogen = 0; sleept = true;
    var ids = Object.keys(punten); if (ids.length === 2) startAfstand = dist(punten[ids[0]], punten[ids[1]]);
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!punten[e.pointerId]) return;
    var ids = Object.keys(punten), p = punten[e.pointerId];
    if (ids.length === 2) {
      punten[e.pointerId] = { x: e.clientX, y: e.clientY };
      var d = dist(punten[ids[0]], punten[ids[1]]);
      if (startAfstand) { afstand = Math.max(3, Math.min(8.5, afstand * startAfstand / d)); }
      startAfstand = d; bewogen += 10; return;
    }
    var dx = e.clientX - p.x, dy = e.clientY - p.y;
    yaw = Math.max(-0.7, Math.min(0.7, yaw - dx * 0.006)); pitch = Math.max(-0.05, Math.min(0.6, pitch + dy * 0.004));
    bewogen += Math.abs(dx) + Math.abs(dy); punten[e.pointerId] = { x: e.clientX, y: e.clientY };
  });
  function eind(e) {
    var was = punten[e.pointerId]; delete punten[e.pointerId];
    if (was && bewogen < 8 && Object.keys(punten).length === 0) tik(e);
  }
  canvas.addEventListener('pointerup', eind);
  canvas.addEventListener('pointercancel', function (e) { delete punten[e.pointerId]; });
  canvas.addEventListener('wheel', function (e) { e.preventDefault(); afstand = Math.max(3, Math.min(8.5, afstand + e.deltaY * 0.005)); }, { passive: false });
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  var ray = new T.Raycaster(), vec = new T.Vector2();
  function tik(e) {
    var r = canvas.getBoundingClientRect();
    vec.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(vec, cam);
    var lijst = Object.keys(spots).map(function (k) { return spots[k]; });
    // ruime tikzone voor vingers: vergroot bol bij raycast
    lijst.forEach(function (m) { m.scale.setScalar(2.2); m.updateMatrixWorld(); });
    var hit = ray.intersectObjects(lijst)[0];
    lijst.forEach(function (m) { m.scale.setScalar(1); });
    if (hit) open(hit.object.userData.taak);
  }

  // ---- paneel
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bronKlaar(k) { return (opslag.bron || {})[k] && ((opslag.open || {})[k] || '').length >= 20; }
  function bronnenKlaar() { return Object.keys(BRONNEN).every(bronKlaar); }
  function sluit() { paneel.hidden = true; }
  function knoppen() { return '<div class="rij"><button class="stil" id="sluit">Sluiten</button></div>'; }

  function openBron(naam) {
    var br = BRONNEN[naam];
    var h = '<h2>' + esc(br.titel) + '</h2><p class="feit"><b>' + esc(br.soort) + '</b><br>' + esc(br.tekst) + '</p>';
    h += '<p><b>Vraag 1. ' + esc(br.vraag) + '</b></p><div id="opties">';
    br.opties.forEach(function (o, i) { h += '<button class="optie" data-i="' + i + '">' + esc(o) + '</button>'; });
    h += '</div><p id="uitslag" role="status"></p><div id="openblok"></div>' + knoppen();
    paneel.innerHTML = h; paneel.hidden = false; hint.hidden = true;
    document.getElementById('sluit').onclick = sluit;
    function toonOpen() {
      var ob = document.getElementById('openblok');
      ob.innerHTML = '<label for="f-open"><b>Vraag 2. ' + esc(br.open) + '</b></label><textarea id="f-open" rows="4" maxlength="400">' + esc((opslag.open || {})[naam] || '') + '</textarea><div class="teller" id="t-open"></div><div class="rij"><button class="hoofd" id="bewaarOpen">Bewaar antwoord</button></div>';
      var el = document.getElementById('f-open'), tl = document.getElementById('t-open');
      function up() { tl.textContent = el.value.length < 20 ? 'Schrijf minstens één volledige zin.' : el.value.length + ' van 400 tekens'; } up(); el.addEventListener('input', up);
      document.getElementById('bewaarOpen').onclick = function () {
        if (el.value.trim().length < 20) { tl.textContent = 'Schrijf minstens één volledige zin.'; return; }
        opslag.open = opslag.open || {}; opslag.open[naam] = el.value.trim(); bewaar(); update();
        var u = document.getElementById('uitslag'); u.className = 'goed';
        u.textContent = 'Bewaard.' + (bronnenKlaar() ? ' Alle bronnen zijn klaar. De opdrachten staan nu open.' : ' Zoek de volgende blauwe bol.');
      };
    }
    if ((opslag.bron || {})[naam]) { document.getElementById('uitslag').className = 'goed'; document.getElementById('uitslag').textContent = 'Vraag 1 is goed.'; toonOpen(); }
    Array.prototype.forEach.call(document.querySelectorAll('.optie'), function (bt) {
      bt.onclick = function () {
        var u = document.getElementById('uitslag');
        if (+bt.dataset.i === br.goed) {
          opslag.bron = opslag.bron || {}; opslag.bron[naam] = true; bewaar(); update();
          u.className = 'goed'; u.textContent = 'Goed. Beantwoord nu vraag 2.'; toonOpen();
        } else { u.className = 'fout'; u.textContent = 'Nog niet. Lees de bron nog een keer.'; }
      };
    });
  }

  // ---- missie, opslaan, pdf
  var MISSIE = 'Het is maart 1957. Jij werkt als jonge verslaggever op de redactie. In Rome tekenen zes landen een belangrijk verdrag. De hoofdredacteur wil morgen een voorpagina. Zoek eerst de drie bronnen in de kamer (blauwe bollen). Maak daarna de kop, de intro en de foto (gele bollen). In de drukpers (oranje) zie je je krant. Klaar? Download je werk en lever de pdf in via Teams.';
  function openMissie() {
    paneel.innerHTML = '<h2>Missie van de hoofdredacteur</h2><p>' + esc(MISSIE) + '</p><div class="rij"><button class="hoofd" id="sluit">Aan de slag</button></div>';
    paneel.hidden = false; hint.hidden = true;
    document.getElementById('sluit').onclick = function () { opslag.missie = true; bewaar(); sluit(); };
  }
  function downloadBestand(naam, inhoud, type) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([inhoud], { type: type })); a.download = naam;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function openWerk() {
    var h = '<h2>Mijn werk</h2>';
    h += '<p><b>Tussendoor opslaan.</b> Je werk staat alleen in deze browser. Sla het op als bestand, dan kun je later op een andere laptop verder.</p>';
    h += '<div class="rij"><button class="stil" id="opslaan">Tussendoor opslaan</button><label class="stil knoplabel" for="laad">Verder gaan<input type="file" id="laad" accept=".json,application/json" hidden></label></div><p id="laadmelding" role="status"></p>';
    h += '<hr><p><b>Inleveren.</b> Vul je naam en klas in. Download de pdf en lever hem in bij de opdracht in Teams.</p>';
    h += '<label for="f-naam">Naam</label><input id="f-naam" maxlength="60" value="' + esc(opslag.naam || '') + '">';
    h += '<label for="f-klas">Klas</label><input id="f-klas" maxlength="20" value="' + esc(opslag.klas || '') + '">';
    h += '<p id="pdfmelding" role="status"></p><div class="rij"><button class="stil" id="sluit">Sluiten</button><button class="hoofd" id="pdf">Download mijn werk (pdf)</button></div>';
    paneel.innerHTML = h; paneel.hidden = false; hint.hidden = true;
    document.getElementById('sluit').onclick = sluit;
    document.getElementById('opslaan').onclick = function () { downloadBestand('redactie-1957-tussenstand.json', JSON.stringify(opslag), 'application/json'); };
    document.getElementById('laad').onchange = function (e) {
      var f = e.target.files[0], m = document.getElementById('laadmelding'); if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try { var o = JSON.parse(r.result); if (typeof o !== 'object' || !o) throw 0; opslag = o; bewaar(); update(); m.className = 'goed'; m.textContent = 'Je werk is teruggezet.'; }
        catch (x) { m.className = 'fout'; m.textContent = 'Dit bestand kan ik niet lezen. Kies het bestand van Tussendoor opslaan.'; }
      };
      r.readAsText(f);
    };
    document.getElementById('pdf').onclick = function () {
      var m = document.getElementById('pdfmelding');
      opslag.naam = document.getElementById('f-naam').value.trim(); opslag.klas = document.getElementById('f-klas').value.trim(); bewaar();
      if (!opslag.naam || !opslag.klas) { m.className = 'fout'; m.textContent = 'Vul je naam en klas in.'; return; }
      if (!klaarAlles()) { m.className = 'fout'; m.textContent = 'Je bent nog niet klaar. Maak eerst alle bronnen en alle drie de opdrachten.'; return; }
      maakPdf(); m.className = 'goed'; m.textContent = 'De pdf staat in je downloads. Lever hem in via Teams.';
    };
  }
  function maakPdf() {
    var J = window.jspdf.jsPDF, d = new J({ unit: 'mm', format: 'a4' }), k = kranttekst(), W = 210, M = 18, y;
    function tekst(t, x, yy, max, grootte, stijl, font) { d.setFont(font || 'times', stijl || 'normal'); d.setFontSize(grootte); var r = d.splitTextToSize(t, max); d.text(r, x, yy); return yy + r.length * grootte * 0.42; }
    // pagina 1: voorpagina
    d.setFillColor(242, 236, 214); d.rect(0, 0, W, 297, 'F');
    d.setFont('times', 'bold'); d.setFontSize(40); d.text('DE KRANT', W / 2, 30, { align: 'center' });
    d.setFont('times', 'normal'); d.setFontSize(11); d.text('Dinsdag 26 maart 1957', W / 2, 38, { align: 'center' });
    d.setLineWidth(0.8); d.line(M, 42, W - M, 42);
    y = tekst(k.kop, M, 58, W - 2 * M, 32, 'bold');
    y += 4; d.setDrawColor(138, 127, 92); d.setFillColor(216, 210, 188); d.rect(M, y, W - 2 * M, 110, 'FD');
    tekst('Foto: ' + k.foto, M + 8, y + 52, W - 2 * M - 16, 13, 'italic');
    y = tekst(k.bijschrift, M, y + 117, W - 2 * M, 11, 'italic');
    tekst(k.intro, M, y + 8, W - 2 * M, 16, 'normal');
    // pagina 2: alles als tekst voor nakijken
    d.addPage(); y = 20;
    y = tekst('Ingeleverd werk: Redactiekamer 1957 (EU, les 1)', M, y, W - 2 * M, 15, 'bold', 'helvetica');
    y = tekst('Naam: ' + opslag.naam + '    Klas: ' + opslag.klas, M, y + 2, W - 2 * M, 11, 'normal', 'helvetica');
    function blok(kop, inhoud) {
      if (y > 260) { d.addPage(); y = 20; }
      y = tekst(kop, M, y + 6, W - 2 * M, 11, 'bold', 'helvetica');
      y = tekst(inhoud || '(leeg)', M, y + 1, W - 2 * M, 11, 'normal', 'helvetica');
    }
    blok('Kop', k.kop); blok('Intro', k.intro); blok('Foto (beschrijving)', k.foto); blok('Bijschrift', k.bijschrift);
    Object.keys(BRONNEN).forEach(function (b) { blok('Bron ' + BRONNEN[b].titel + ': ' + BRONNEN[b].open, (opslag.open || {})[b]); });
    var bestand = 'EU-les1-voorpagina-' + (opslag.klas + '-' + opslag.naam).replace(/[^A-Za-z0-9À-ÿ _-]/g, '').replace(/\s+/g, '-') + '.pdf';
    d.save(bestand);
  }

  function openTaak(naam) {
    if (!bronnenKlaar()) {
      var n = Object.keys(BRONNEN).filter(function (k) { return !bronKlaar(k); }).length;
      paneel.innerHTML = '<h2>Nog niet open</h2><p>Lees eerst alle bronnen in de kamer en beantwoord beide vragen. Dit zijn de blauwe bollen. Nog ' + n + ' te gaan.</p>' + knoppen();
      paneel.hidden = false; hint.hidden = true; document.getElementById('sluit').onclick = sluit; return;
    }
    var t = TAKEN[naam], w = (opslag.taak || {})[naam] || {};
    var h = '<h2>' + esc(t.titel) + '</h2><p>' + esc(t.tekst) + '</p>';
    if (t.feit) h += '<p class="feit">' + esc(t.feit) + '</p>';
    if (t.invul) h += '<p class="invul">' + esc(t.invul) + '</p>';
    t.velden.forEach(function (v) {
      var val = esc(w[v.id] || '');
      h += '<label for="f-' + v.id + '">' + esc(v.label) + '</label>';
      h += v.soort === 'textarea'
        ? '<textarea id="f-' + v.id + '" rows="5" maxlength="' + v.max + '">' + val + '</textarea>'
        : '<input id="f-' + v.id + '" maxlength="' + v.max + '" value="' + val + '">';
      h += '<div class="teller" id="t-' + v.id + '"></div>';
    });
    h += '<div class="rij"><button class="stil" id="sluit">Sluiten</button><button class="hoofd" id="bewaar">Bewaar</button></div>';
    paneel.innerHTML = h; paneel.hidden = false; hint.hidden = true;
    t.velden.forEach(function (v) {
      var el = document.getElementById('f-' + v.id), tl = document.getElementById('t-' + v.id);
      function up() { tl.textContent = el.value.length + ' van ' + v.max + ' tekens'; } up(); el.addEventListener('input', up);
    });
    document.getElementById('sluit').onclick = sluit;
    document.getElementById('bewaar').onclick = function () {
      var o = {}, vol = true;
      t.velden.forEach(function (v) { var x = document.getElementById('f-' + v.id).value.trim(); o[v.id] = x; if (!x) vol = false; });
      if (!vol) { document.getElementById('t-' + t.velden[0].id).textContent = 'Vul alle velden in.'; return; }
      opslag.taak = opslag.taak || {}; opslag.taak[naam] = o; bewaar(); update(); openDrukpers(true);
    };
  }

  function kranttekst() {
    var tk = opslag.taak || {};
    return { kop: (tk.telex || {}).kop || '', intro: (tk.schrijfmachine || {}).intro || '', foto: (tk.prikbord || {}).foto || '', bijschrift: (tk.prikbord || {}).bijschrift || '' };
  }
  function openDrukpers(naBewaren) {
    var k = kranttekst(), alles = k.kop + ' ' + k.intro + ' ' + k.bijschrift;
    var h = '<h2>De drukpers</h2>' + (naBewaren ? '<p>Opgeslagen. Zo ziet je krant er nu uit.</p>' : '<p>Zo ziet je voorpagina er nu uit.</p>');
    h += '<div class="krant"><div class="kkop">DE KRANT</div><div class="kdatum">Dinsdag 26 maart 1957</div><hr>';
    h += '<div class="ktitel">' + (k.kop ? esc(k.kop) : '<span class="leeg">Je kop komt hier</span>') + '</div>';
    h += '<div class="kfoto">' + (k.foto ? '<span>Foto: ' + esc(k.foto) + '</span><em class="invul">[INVULLEN: beeld, zoekomschrijving: ' + esc(k.foto) + ']</em>' : '<span class="leeg">Je foto komt hier</span>') + '</div>';
    h += '<div class="kbij">' + (k.bijschrift ? esc(k.bijschrift) : '<span class="leeg">Je bijschrift komt hier</span>') + '</div>';
    h += '<div class="kintro">' + (k.intro ? esc(k.intro) : '<span class="leeg">Je intro komt hier</span>') + '</div></div>';
    h += '<p><b>Feitencheck</b></p><ul class="check">';
    FEITEN.forEach(function (f) { var ok = f.re.test(alles); h += '<li class="' + (ok ? 'ja' : 'nee') + '">' + (ok ? '&#10003; ' : '&#9675; ') + esc(f.naam) + '</li>'; });
    h += '</ul>' + knoppen();
    paneel.innerHTML = h; paneel.hidden = false; hint.hidden = true;
    document.getElementById('sluit').onclick = function () { sluit(); if (klaarAlles()) toonUitkomst(); };
  }

  function open(naam) {
    if (BRONNEN[naam]) return openBron(naam);
    if (naam === 'drukpers') return openDrukpers(false);
    openTaak(naam);
  }
  function klaarAlles() { var tk = opslag.taak || {}; return bronnenKlaar() && tk.telex && tk.schrijfmachine && tk.prikbord; }
  function update() {
    var b = Object.keys(BRONNEN).filter(bronKlaar).length;
    var t = Object.keys(TAKEN).filter(function (k) { return (opslag.taak || {})[k]; }).length;
    voortgang.textContent = 'Stap ' + (b + t) + ' van 6';
    Object.keys(spots).forEach(function (k) {
      var c = 0xffd23f;
      if (BRONNEN[k]) c = bronKlaar(k) ? 0x35c46a : 0x4aa3ff;
      else if (TAKEN[k]) c = (opslag.taak || {})[k] ? 0x35c46a : (bronnenKlaar() ? 0xffd23f : 0x8a8f9c);
      else if (k === 'drukpers') c = 0xff8a3d;
      spots[k].material.color.set(c);
    });
  }
  function toonUitkomst() { openWerk(); }
  document.getElementById('werkknop').onclick = openWerk;

  function maat() {
    var w = wereld.clientWidth, h = wereld.clientHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 75 : 60; cam.updateProjectionMatrix();
  }
  window.addEventListener('resize', maat);
  var t0 = 0;
  function loop(t) {
    t0 = t / 1000; zetCam();
    Object.keys(spots).forEach(function (k) { spots[k].position.y += Math.sin(t0 * 3 + k.length) * 0.0015; });
    renderer.render(scene, cam); requestAnimationFrame(loop);
  }
  maat(); update(); if (!opslag.missie) openMissie(); requestAnimationFrame(loop);
})();
