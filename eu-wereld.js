(function () {
  'use strict';
  var T = THREE;
  var canvas = document.getElementById('doek');
  var wereld = document.getElementById('wereld');
  var paneel = document.getElementById('paneel');
  var hint = document.getElementById('hint');
  var voortgang = document.getElementById('voortgang');
  var KEY = 'eu-wereld-proef-v1';
  var opslag = {};
  try { opslag = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { opslag = {}; }
  function bewaar() { try { localStorage.setItem(KEY, JSON.stringify(opslag)); } catch (e) {} }

  var TAKEN = {
    telex: {
      titel: 'De telex', velden: [
        { id: 'kop', label: 'Schrijf de kop voor de voorpagina', max: 70, soort: 'input' }],
      tekst: 'Er komt een bericht binnen. Zes landen tekenen op 25 maart 1957 in Rome het Verdrag van Rome. Het verdrag richt de Europese Economische Gemeenschap (EEG) op. Dat is een samenwerking over handel. Schrijf een korte kop. Gebruik actieve werkwoorden.',
      feit: 'Zes landen: België, Duitsland, Frankrijk, Italië, Luxemburg en Nederland.'
    },
    schrijfmachine: {
      titel: 'De schrijfmachine', velden: [
        { id: 'intro', label: 'Schrijf de intro van het artikel', max: 280, soort: 'textarea' }],
      tekst: 'Schrijf twee of drie zinnen. Beantwoord wie, wat, waar en wanneer. Vertel ook waarom de landen willen samenwerken. Lezers in 1957 kennen de oorlog nog. Denk daaraan.',
      feit: 'De Tweede Wereldoorlog was pas twaalf jaar voorbij. Samenwerken moest nieuwe oorlogen voorkomen.'
    },
    prikbord: {
      titel: 'Het prikbord', velden: [
        { id: 'foto', label: 'Welke foto past bij je artikel? Beschrijf hem', max: 140, soort: 'input' },
        { id: 'bijschrift', label: 'Schrijf het bijschrift', max: 120, soort: 'input' }],
      tekst: 'Een goede voorpagina heeft een foto. Beschrijf de foto die je zou kiezen. Schrijf er daarna een bijschrift bij.',
      invul: '[INVULLEN: beeld, zoekomschrijving: zwart-witfoto uit 1957 van de ondertekening van het Verdrag van Rome]'
    }
  };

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
  doos(10, 3.4, 0.2, 0xd9cfae, 0, 1.7, -4);
  doos(0.2, 3.4, 8, 0xcfc4a2, -5, 1.7, 0);
  doos(0.2, 3.4, 8, 0xcfc4a2, 5, 1.7, 0);
  // raam
  var raam = new T.Mesh(new T.PlaneGeometry(2.4, 1.6), new T.MeshBasicMaterial({ color: 0x9cc7f0 }));
  raam.position.set(2.6, 1.9, -3.88); scene.add(raam);
  doos(2.6, 0.08, 0.1, 0x5b4630, 2.6, 2.74, -3.86); doos(2.6, 0.08, 0.1, 0x5b4630, 2.6, 1.06, -3.86);
  // krantenkop aan de muur
  var kop = new T.Mesh(new T.PlaneGeometry(3.2, 0.8), new T.MeshBasicMaterial({ map: tekstTextuur(['DE HAAGSE COURANT', 'Maandag 25 maart 1957'], 512, 128, '#f2ecd6', '#222', 34) }));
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
  

  // hotspots
  var spots = {};
  function spot(naam, x, y, z) {
    var m = new T.Mesh(new T.SphereGeometry(0.17, 20, 16), new T.MeshBasicMaterial({ color: 0xffd23f }));
    m.position.set(x, y, z); m.userData.taak = naam; scene.add(m); spots[naam] = m; return m;
  }
  spot('telex', -1.8, 1.8, -1.2);
  spot('schrijfmachine', 1.6, 1.7, -1.6);
  spot('prikbord', -3.7, 2.85, -3.5);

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
  function open(naam) {
    var t = TAKEN[naam], w = opslag[naam] || {};
    var h = '<h2>' + esc(t.titel) + '</h2><p>' + esc(t.tekst) + '</p>';
    if (t.feit) h += '<p class="feit">' + esc(t.feit) + '</p>';
    if (t.invul) h += '<p class="invul">' + esc(t.invul) + '</p>';
    t.velden.forEach(function (v) {
      var val = esc(w[v.id] || '');
      h += '<label for="f-' + v.id + '">' + esc(v.label) + '</label>';
      h += v.soort === 'textarea'
        ? '<textarea id="f-' + v.id + '" rows="4" maxlength="' + v.max + '">' + val + '</textarea>'
        : '<input id="f-' + v.id + '" maxlength="' + v.max + '" value="' + val + '">';
      h += '<div class="teller" id="t-' + v.id + '"></div>';
    });
    h += '<div class="rij"><button class="stil" id="sluit">Sluiten</button><button class="hoofd" id="bewaar">Bewaar</button></div>';
    paneel.innerHTML = h; paneel.hidden = false; hint.hidden = true;
    t.velden.forEach(function (v) {
      var el = document.getElementById('f-' + v.id), tl = document.getElementById('t-' + v.id);
      function up() { tl.textContent = el.value.length + ' van ' + v.max + ' tekens'; } up(); el.addEventListener('input', up);
    });
    document.getElementById('sluit').onclick = function () { paneel.hidden = true; };
    document.getElementById('bewaar').onclick = function () {
      var o = {}; var vol = true;
      t.velden.forEach(function (v) { var x = document.getElementById('f-' + v.id).value.trim(); o[v.id] = x; if (!x) vol = false; });
      if (!vol) { alert('Vul alle velden in.'); return; }
      opslag[naam] = o; bewaar(); paneel.hidden = true; update();
    };
  }
  function update() {
    var klaar = Object.keys(TAKEN).filter(function (k) { return opslag[k]; });
    voortgang.textContent = klaar.length + ' van 3 klaar';
    Object.keys(spots).forEach(function (k) { spots[k].material.color.set(opslag[k] ? 0x35c46a : 0xffd23f); });
    if (klaar.length === 3) toonUitkomst();
  }
  function toonUitkomst() {
    paneel.hidden = false; hint.hidden = true;
    var uit = { opdracht: 'voorpagina-1957', kop: opslag.telex.kop, intro: opslag.schrijfmachine.intro, foto: opslag.prikbord.foto, bijschrift: opslag.prikbord.bijschrift };
    paneel.innerHTML = '<h2>Je voorpagina is klaar</h2><p>Dit krijgt de AI om na te kijken. Elk veld heeft een eigen plek.</p><pre>' + esc(JSON.stringify(uit, null, 2)) + '</pre><div class="rij"><button class="stil" id="sluit">Sluiten</button><button class="stil" id="wis">Opnieuw beginnen</button></div>';
    document.getElementById('sluit').onclick = function () { paneel.hidden = true; };
    document.getElementById('wis').onclick = function () { opslag = {}; bewaar(); paneel.hidden = true; update(); };
  }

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
  maat(); update(); requestAnimationFrame(loop);
})();
