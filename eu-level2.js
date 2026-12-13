(function () {
  'use strict';
  var T = THREE, D = window.EU2;
  function $(id) { return document.getElementById(id); }
  var canvas = $('doek'), wereld = $('wereld'), paneel = $('paneel');
  var KEY = 'eu-level2-proef-v2';
  function leeg() { return { gesprek: {}, open: {}, noten: [], post: {}, info: {}, route: [] }; }
  var S = leeg();
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  function bewaar() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function mens(id) { return D.MENSEN.filter(function (m) { return m.id === id; })[0]; }
  function noot(id) { var r = null; D.MENSEN.forEach(function (m) { m.vragen.forEach(function (v) { v.noten.forEach(function (x) { if (x.id === id) r = { t: x.t, k: x.k, wie: m.wie }; }); }); }); return r; }
  function klaarMet(id) { return !!(S.gesprek[id] && S.gesprek[id].klaar); }
  function aantal() { return D.MENSEN.filter(function (m) { return S.gesprek[m.id]; }).length; }
  function dicht(m) { return m.lock && !S.open[m.id]; }
  function wachtend() { var n = aantal(); return D.BERICHTEN.filter(function (b) { return n >= b.na && S.post[b.id] === undefined; }); }

  // ---- scene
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
  function vorm(geo, c, x, y, z, g) { var m = new T.Mesh(geo, mat(c)); m.position.set(x, y, z); g.add(m); return m; }
  function doos(w, h, d, c, x, y, z, g) { return vorm(new T.BoxGeometry(w, h, d), c, x, y, z, g); }
  function cil(r, h, c, x, y, z, g) { return vorm(new T.CylinderGeometry(r, r, h, 24), c, x, y, z, g); }
  function doekje(w, h, teken) { var c = document.createElement('canvas'); c.width = w; c.height = h; teken(c.getContext('2d')); return new T.CanvasTexture(c); }
  function pas(k, t, max, s) { do { k.font = 'bold ' + s + 'px Arial'; s -= 2; } while (k.measureText(t).width > max && s > 12); }
  function bord(k1, k2, g) {
    var t = doekje(768, 172, function (k) { k.fillStyle = '#14305f'; k.fillRect(0, 0, 768, 172); k.fillStyle = '#fff'; k.textAlign = 'center'; pas(k, k1, 720, 64); k.fillText(k1, 384, 80); pas(k, k2, 720, 36); k.fillText(k2, 384, 138); });
    var m = new T.Mesh(new T.PlaneGeometry(4, 0.9), new T.MeshBasicMaterial({ map: t })); m.position.set(0, 2.9, -3.38); g.add(m);
  }
  function stoel(x, z, rot, c, g) { var s = new T.Group(); s.position.set(x, 0, z); s.rotation.y = rot; g.add(s); doos(0.34, 0.07, 0.34, c, 0, 0.42, 0, s); doos(0.34, 0.45, 0.07, c, 0, 0.66, 0.16, s); doos(0.07, 0.4, 0.07, 0x222831, 0, 0.2, 0, s); }
  var DECOR = {
    pers: function (g) { for (var r = 0; r < 2; r++) for (var i = 0; i < 6; i++) stoel(-2.5 + i, 1 + r * 0.9, 0, 0x3a4a6b, g); doos(2.4, 1, 0.5, 0x8a5a2b, 0, 0.5, -2, g); [-0.5, 0, 0.5].forEach(function (x) { cil(0.02, 0.4, 0x222222, x, 1.2, -1.9, g); vorm(new T.SphereGeometry(0.08, 10, 8), 0x222222, x, 1.42, -1.9, g); }); doos(1.2, 2, 0.4, 0x5b3a1c, -3.5, 1, -3, g); },
    commissie: function (g) { doos(4.6, 0.1, 1, 0x8a5a2b, 0, 0.75, -1.7, g); doos(4.2, 0.7, 0.1, 0x5b3a1c, 0, 0.36, -1.7, g); for (var i = 0; i < 9; i++) stoel(-2 + i * 0.5, -2.5, Math.PI, 0x2f5f8c, g); for (var v = 0; v < 6; v++) { cil(0.025, 1.6, 0xb8bcc6, -4 + v * 0.22, 0.8, -2.8, g); doos(0.18, 0.55, 0.03, 0x1f4a96, -3.9 + v * 0.22, 1.3, -2.8, g); } },
    parlement: function (g) { [2, 2.7, 3.4].forEach(function (r, rij) { for (var i = 0, n = 9 + rij * 3; i < n; i++) { var a = 0.15 + i * (Math.PI - 0.3) / (n - 1); stoel(Math.cos(a) * r, 0.3 - Math.sin(a) * r, Math.atan2(-Math.cos(a), Math.sin(a)), 0x1f4a96, g); } }); },
    raad: function (g) { var t = cil(1.5, 0.1, 0x8a5a2b, 0, 0.75, -1.6, g); t.scale.z = 0.6; cil(0.3, 0.75, 0x5b3a1c, 0, 0.37, -1.6, g); for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; stoel(Math.cos(a) * 1.9, -1.6 + Math.sin(a) * 1.3, Math.atan2(Math.cos(a) * 1.9, Math.sin(a) * 1.3), 0x3d7a4a, g); } },
    europeseraad: function (g) { cil(1.1, 0.1, 0xf4f0e2, 0, 0.75, -1.7, g); cil(0.25, 0.75, 0x8c2f39, 0, 0.37, -1.7, g); cil(2.4, 0.02, 0x8c2f39, 0, 0.02, -1, g); for (var v = 0; v < 8; v++) { cil(0.025, 1.7, 0xb8bcc6, -1.9 + v * 0.55, 0.85, -3, g); doos(0.32, 0.22, 0.02, [0xae1c28, 0x1f4a96, 0xffd23f, 0x3d7a4a][v % 4], -1.72 + v * 0.55, 1.58, -3, g); } },
    cafe: function (g) { doos(4, 1.05, 0.6, 0x5b3a1c, 0, 0.52, -2.4, g); doos(4.2, 0.08, 0.75, 0x8a5a2b, 0, 1.08, -2.4, g); [-1.7, 1.7].forEach(function (x) { cil(0.5, 0.06, 0x2b2b3a, x, 0.75, 0.9, g); cil(0.05, 0.75, 0x2b2b3a, x, 0.37, 0.9, g); cil(0.08, 0.14, 0xffffff, x, 0.86, 0.9, g); }); for (var i = 0; i < 10; i++) cil(0.07, 0.35, [0x3d7a4a, 0x8c2f39, 0xc8a24a][i % 3], -1.8 + i * 0.4, 1.7, -3.2, g); doos(4.2, 0.08, 0.3, 0x5b3a1c, 0, 1.5, -3.25, g); },
    plein: function (g) { [-3.6, 3.6].forEach(function (x) { cil(0.15, 1.2, 0x5b3a1c, x, 0.6, -2.4, g); vorm(new T.SphereGeometry(0.75, 12, 10), 0x3d7a4a, x, 1.7, -2.4, g); }); cil(1, 0.3, 0xb8bcc6, 0, 0.15, -2.2, g); cil(0.15, 1, 0xb8bcc6, 0, 0.65, -2.2, g); for (var v = 0; v < 7; v++) { cil(0.025, 2, 0x444a55, -3 + v, 1, -3.2, g); doos(0.4, 0.28, 0.02, [0x1f4a96, 0xffd23f, 0x3d7a4a, 0xae1c28][v % 4], -2.78 + v, 1.85, -3.2, g); } },
    hof: function (g) { doos(3.8, 0.75, 0.55, 0x8a5a2b, 0, 0.37, -1.9, g); [-3.3, 3.3].forEach(function (x) { cil(0.22, 3.2, 0xe9e4d6, x, 1.6, -2.4, g); }); cil(0.03, 0.9, 0xc8a24a, 1.4, 1.2, -1.9, g); doos(1, 0.04, 0.04, 0xc8a24a, 1.4, 1.65, -1.9, g); }
  };
  var STAP = 16, poppen = [];
  D.KAMERS.forEach(function (ka, i) {
    var g = new T.Group(); g.position.x = i * STAP; scene.add(g);
    var buiten = ka.id === 'plein';
    doos(9, 0.2, 7, buiten ? 0x8f939c : 0x9a8a70, 0, -0.1, 0, g); doos(9, 8, 0.2, buiten ? 0xa9c8ea : 0xe3dccb, 0, 4, -3.5, g);
    doos(0.2, 8, 7, buiten ? 0x93b3d8 : 0xd3ccbb, -4.5, 4, 0, g); doos(0.2, 8, 7, buiten ? 0x93b3d8 : 0xd3ccbb, 4.5, 4, 0, g);
    bord(ka.naam, ka.plaats, g);
    DECOR[ka.id](g);
    var hier = D.MENSEN.filter(function (m) { return m.kamer === ka.id; });
    hier.forEach(function (m, j) {
      var breed = hier.length > 1 ? 4.2 : 0, x = hier.length > 1 ? -breed / 2 + j * breed / (hier.length - 1) : 0, z = j % 2 ? 0.55 : -0.25;
      var p = new T.Group(); p.position.set(x, 0, z); g.add(p); p.scale.setScalar(1.15);
      doos(0.4, 0.55, 0.25, m.jas, 0, 0.78, 0, p); doos(0.14, 0.5, 0.14, 0x2b2b3a, -0.1, 0.25, 0, p); doos(0.14, 0.5, 0.14, 0x2b2b3a, 0.1, 0.25, 0, p);
      doos(0.1, 0.45, 0.14, m.jas, -0.26, 0.8, 0, p); doos(0.1, 0.45, 0.14, m.jas, 0.26, 0.8, 0, p);
      vorm(new T.SphereGeometry(0.17, 16, 14), [0xe8c3a0, 0xc68c63, 0x8d5a3b][j % 3], 0, 1.24, 0, p);
      vorm(new T.SphereGeometry(0.178, 16, 14, 0, 6.3, 0, 1.2), [0x3a2a1a, 0x1c1c1c, 0xc8a24a, 0x8a8f9c][(i + j) % 4], 0, 1.26, 0, p);
      var merk = vorm(new T.SphereGeometry(0.11, 14, 12), 0x4aa3ff, 0, 1.68, 0, p);
      merk.material = new T.MeshBasicMaterial({ color: 0x4aa3ff });
      p.userData = { id: m.id, merk: merk, x: i * STAP + x, z: z };
      p.traverse(function (o) { o.userData.pid = m.id; });
      poppen.push(p);
    });
  });

  // ---- camera en tikken
  var kamer = 0, camX = 0, yaw = 0, pitch = 0.4, vorigeX = null, startX = 0, startY = 0;
  function naarKamer(i) { kamer = i; yaw = 0; sluit(); toonMensen(); }
  function toonMensen() {
    var ka = D.KAMERS[kamer]; $('kamernaam').textContent = ka.naam;
    var h = D.MENSEN.filter(function (m) { return m.kamer === ka.id; }).map(function (m) {
      return '<button data-p="' + m.id + '" class="' + (klaarMet(m.id) ? 'gehad' : '') + '">' + (dicht(m) ? '&#128274; ' : klaarMet(m.id) ? '&#10003; ' : '') + esc(m.kort) + '</button>';
    }).join('');
    if (ka.id === 'pers') h += '<button data-archief="1">Archief (feiten checken)</button>';
    $('mensen').innerHTML = h;
  }
  $('mensen').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.archief) openArchief(); else openMens(b.dataset.p); };
  canvas.addEventListener('pointerdown', function (e) { canvas.setPointerCapture(e.pointerId); vorigeX = startX = e.clientX; startY = e.clientY; });
  canvas.addEventListener('pointermove', function (e) { if (vorigeX === null) return; yaw = Math.max(-0.6, Math.min(0.6, yaw - (e.clientX - vorigeX) * 0.005)); vorigeX = e.clientX; });
  canvas.addEventListener('pointercancel', function () { vorigeX = null; });
  canvas.addEventListener('pointerup', function (e) {
    vorigeX = null; if (Math.hypot(e.clientX - startX, e.clientY - startY) > 8) return;
    var r = canvas.getBoundingClientRect(), ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    var hit = ray.intersectObjects(poppen, true)[0];
    if (hit) openMens(hit.object.userData.pid);
  });

  // ---- paneel
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toon(h, breed) { paneel.onclick = null; paneel.innerHTML = h + (h.indexOf('id="sluit"') < 0 && h.indexOf('data-geen-sluit') < 0 ? '<div class="rij"><button class="stil" id="sluit">Sluiten</button></div>' : ''); paneel.className = 'paneel' + (breed ? ' breed' : ''); paneel.hidden = false; paneel.scrollTop = 0; var s = $('sluit'); if (s) s.onclick = sluit; }
  function sluit() { paneel.hidden = true; }
  function update() {
    $('voortgang').textContent = 'Gesprekken ' + aantal() + '/' + D.MAX;
    $('aantalnoten').textContent = S.noten.length;
    var w = wachtend().length; $('aantalpost').textContent = w; $('aantalpost').hidden = !w;
    $('telefoon').classList.toggle('tril', !!w);
    poppen.forEach(function (p) { var m = mens(p.userData.id); p.userData.merk.material.color.set(klaarMet(m.id) ? 0x35c46a : dicht(m) ? 0x8a8f9c : 0x4aa3ff); });
    toonMensen();
  }

  // ---- gesprek
  function regel(a, m) {
    if (typeof a === 'string') return '<p class="zegt">' + esc(a) + '</p>';
    return '<p class="zegt" lang="' + { Frans: 'fr', Hongaars: 'hu', Duits: 'de' }[m.taal] + '">' + esc(a[0]) + '</p><details><summary>Vertaal uit het ' + m.taal + '</summary><p>' + esc(a[1]) + '</p></details>';
  }
  function openMens(id) {
    var m = mens(id), g = S.gesprek[id];
    if (dicht(m)) return toon('<h2>' + esc(m.wie) + '</h2><p>"Sorry, geen afspraak." Iemand anders kan je bij deze persoon binnen brengen.</p>');
    if (klaarMet(id)) {
      var mijn = S.noten.filter(function (x) { var r = noot(x); return r && r.wie === m.wie; });
      return toon('<h2>' + esc(m.wie) + '</h2><p>Jullie hebben al gesproken. Dit schreef je op:</p>' + (mijn.length ? mijn.map(function (x) { return '<p class="feit">' + esc(noot(x).t) + '</p>'; }).join('') : '<p>Niets.</p>'));
    }
    if (!g) {
      if (aantal() >= D.MAX) return toon('<h2>Geen tijd meer</h2><p>Je hebt ' + D.MAX + ' gesprekken gevoerd. Maak nu je infographic.</p>');
      var h = '<h2>' + esc(m.wie) + '</h2>' + m.groet.map(function (a) { return regel(a, m); }).join('') + '<p>Je agenda heeft plek voor nog ' + (D.MAX - aantal()) + ' gesprekken. Ga je met deze persoon praten?</p><div class="rij" data-geen-sluit><button class="stil" id="sluit">Doorlopen</button><button class="hoofd" id="ga">Ga het gesprek aan</button></div>';
      toon(h); $('ga').onclick = function () { S.gesprek[id] = { v: [] }; bewaar(); update(); gesprek(m); };
      return;
    }
    gesprek(m);
  }
  function gesprek(m) {
    var g = S.gesprek[m.id], h = '<h2>' + esc(m.wie) + '</h2>';
    g.v.forEach(function (i) { var v = m.vragen[i]; h += '<p class="jij">' + esc(v.q) + '</p>' + v.a.map(function (a) { return regel(a, m); }).join(''); });
    var rest = 2 - g.v.length;
    if (rest > 0) {
      h += '<p><b>' + (rest === 2 ? 'Je mag twee vragen stellen. Kies goed.' : 'Nog één vraag.') + '</b></p>';
      m.vragen.forEach(function (v, i) { if (g.v.indexOf(i) < 0) h += '<button class="optie" data-v="' + i + '">' + esc(v.q) + '</button>'; });
    } else {
      h += '<h3>Je notitieboekje</h3><p>Wat schrijf je op? Kies er maximaal twee. Niet alles is waar en niet alles hoort bij je verhaal.</p>';
      g.v.forEach(function (i) { m.vragen[i].noten.forEach(function (x) { h += '<label class="noot"><input type="checkbox" value="' + x.id + '"><span>' + esc(x.t) + '</span></label>'; }); });
      h += '<div class="rij" data-geen-sluit><button class="stil" id="sluit">Later</button><button class="hoofd" id="noteer">Schrijf op en neem afscheid</button></div>';
    }
    toon(h);
    if (rest > 0) Array.prototype.forEach.call(paneel.querySelectorAll('[data-v]'), function (b) {
      b.onclick = function () {
        var i = +b.dataset.v, v = m.vragen[i]; g.v.push(i);
        if (v.open) S.open[v.open] = true;
        bewaar(); update(); gesprek(m);
        paneel.scrollTop = paneel.scrollHeight;
        if (v.open) paneel.insertAdjacentHTML('beforeend', '<p class="goed" role="status">Nieuwe afspraak: je kunt nu praten met ' + esc(mens(v.open).wie) + ' (' + esc(D.KAMERS.filter(function (k) { return k.id === mens(v.open).kamer; })[0].naam) + ').</p>');
      };
    });
    else {
      paneel.onchange = function (e) { if (paneel.querySelectorAll('.noot input:checked').length > 2) e.target.checked = false; };
      $('noteer').onclick = function () {
        Array.prototype.forEach.call(paneel.querySelectorAll('.noot input:checked'), function (c) { if (S.noten.indexOf(c.value) < 0) S.noten.push(c.value); });
        g.klaar = true; bewaar(); update(); sluit();
        if (wachtend().length) melding('Je telefoon trilt. Bericht van de redactie.');
      };
    }
  }
  var meldTimer;
  function melding(t) { var e = $('melding'); e.textContent = t; e.hidden = false; clearTimeout(meldTimer); meldTimer = setTimeout(function () { e.hidden = true; }, 3500); }

  // ---- kaart, archief, notities, telefoon
  function openKaart() {
    var h = '<h2>Waar ga je heen?</h2><div class="kaart">';
    D.KAMERS.forEach(function (k, i) {
      var hier = D.MENSEN.filter(function (m) { return m.kamer === k.id; }), nog = hier.filter(function (m) { return !klaarMet(m.id); }).length;
      h += '<button data-k="' + i + '"' + (i === kamer ? ' aria-current="true"' : '') + '><b>' + esc(k.naam) + '</b><span>' + esc(k.plaats) + ', nog ' + nog + ' te spreken</span></button>';
    });
    toon(h + '</div>', true);
    Array.prototype.forEach.call(paneel.querySelectorAll('[data-k]'), function (b) { b.onclick = function () { naarKamer(+b.dataset.k); }; });
  }
  function openArchief() { toon('<h2>Het archief</h2><p>Officiële stukken. Twijfel je aan een notitie? Check hem hier. Dit kost geen gesprek.</p>' + D.ARCHIEF.map(function (a) { return '<p class="feit"><b>' + esc(a[0]) + '</b><br>' + esc(a[1]) + '</p>'; }).join(''), true); }
  function openNoten() {
    var h = '<h2>Notitieboekje</h2>';
    if (!S.noten.length) h += '<p>Nog leeg. Ga met mensen praten.</p>';
    S.noten.forEach(function (id) { var r = noot(id); if (r) h += '<div class="regelnoot"><p><b>' + esc(r.wie) + '</b><br>' + esc(r.t) + '</p><button class="stil" data-weg="' + id + '">Streep door</button></div>'; });
    toon(h, true);
    Array.prototype.forEach.call(paneel.querySelectorAll('[data-weg]'), function (b) { b.onclick = function () { S.noten = S.noten.filter(function (x) { return x !== b.dataset.weg; }); bewaar(); update(); openNoten(); }; });
  }
  function openTelefoon() {
    var n = aantal(), lijst = D.BERICHTEN.filter(function (b) { return n >= b.na; });
    var h = '<h2>Berichten van de redactie</h2>';
    if (!lijst.length) h += '<p>Nog geen berichten.</p>';
    lijst.slice().reverse().forEach(function (b) {
      h += '<div class="bericht"><p><b>' + esc(b.van) + '</b><br>' + esc(b.tekst) + '</p>';
      if (S.post[b.id] !== undefined) h += '<p class="jij">' + esc(S.post[b.id]) + '</p>';
      else if (b.open) h += '<textarea data-t="' + b.id + '" rows="2" maxlength="240" aria-label="Jouw antwoord"></textarea><button class="hoofd" data-stuur="' + b.id + '">Verstuur</button>';
      else b.opties.forEach(function (o, i) { h += '<button class="optie" data-b="' + b.id + '" data-o="' + i + '">' + esc(o) + '</button>'; });
      h += '</div>';
    });
    toon(h);
    paneel.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.b) S.post[b.dataset.b] = D.BERICHTEN.filter(function (x) { return x.id === b.dataset.b; })[0].opties[+b.dataset.o];
      else if (b.dataset.stuur) { var t = paneel.querySelector('[data-t="' + b.dataset.stuur + '"]').value.trim(); if (t.length < 8) return; S.post[b.dataset.stuur] = t; }
      else return;
      bewaar(); update(); openTelefoon();
    };
  }

  // ---- infographic
  var VAKKEN = [['reden1', 'Waarom? Eerste reden'], ['reden2', 'Waarom? Tweede reden'], ['cijfer', 'Het grote cijfer'], ['voor', 'Een stem vóór'], ['tegen', 'Een stem die kritisch is'], ['buitenland', 'Een stem uit een ander land']];
  var INSTEL = [['commissie', 'Commissie'], ['parlement', 'Parlement'], ['raad', 'Raad van de EU'], ['europeseraad', 'Europese Raad'], ['hof', 'Hof']];
  function iNaam(id) { return INSTEL.filter(function (x) { return x[0] === id; })[0][1]; }
  function infoFout() {
    if (D.MENSEN.filter(function (m) { return klaarMet(m.id); }).length < D.MIN) return 'Voer eerst minstens ' + D.MIN + ' gesprekken af.';
    if (wachtend().length) return 'Er wachten nog berichten op je telefoon.';
    var i = S.info;
    if ((i.kop || '').length < 10) return 'Schrijf een kop.';
    if ((i.intro || '').length < 60) return 'Leg in minstens twee zinnen uit waarom USB-C is ingevoerd.';
    if (VAKKEN.some(function (v) { return !i[v[0]] || S.noten.indexOf(i[v[0]]) < 0; })) return 'Vul elk vak met een notitie. Mis je iets? Voer nog een gesprek.';
    if (i.reden1 === i.reden2) return 'Kies twee verschillende redenen.';
    if (S.route.length < 2) return 'Teken de route van de wet.';
    if ((i.jij || '').length < 20) return 'Vertel wat de lezer ervan merkt.';
    return '';
  }
  function openInfo() {
    var i = S.info;
    var h = '<h2>Jouw infographic voor de online krant</h2><p>Gebruik alleen wat klopt. Twijfel je? Check het archief in de persruimte.</p>';
    function veld(id, label, max, rows) { return '<label for="i-' + id + '">' + label + '</label>' + (rows ? '<textarea id="i-' + id + '" data-i="' + id + '" rows="' + rows + '" maxlength="' + max + '">' + esc(i[id]) + '</textarea>' : '<input id="i-' + id + '" data-i="' + id + '" maxlength="' + max + '" value="' + esc(i[id]) + '">'); }
    h += veld('kop', 'Kop', 60) + veld('intro', 'Waarom is USB-C ingevoerd? Leg uit in je eigen woorden', 300, 4) + '<div class="vakken">';
    VAKKEN.forEach(function (v) {
      h += '<div><label for="i-' + v[0] + '">' + v[1] + '</label><select id="i-' + v[0] + '" data-i="' + v[0] + '"><option value="">Kies een notitie</option>' + S.noten.map(function (id) { var r = noot(id); return '<option value="' + id + '"' + (i[v[0]] === id ? ' selected' : '') + '>' + esc(r.t) + '</option>'; }).join('') + '</select><p class="gekozen">' + (i[v[0]] && noot(i[v[0]]) ? esc(noot(i[v[0]]).t) + ' <em>(' + esc(noot(i[v[0]]).wie) + ')</em>' : '') + '</p></div>';
    });
    h += '</div><p><b>De route van de wet.</b> Tik in de goede volgorde, van idee tot aangenomen wet. Niet elke instelling hoort erbij.</p><div class="kies">' + INSTEL.map(function (x) { return '<button data-r="' + x[0] + '"' + (S.route.indexOf(x[0]) > -1 ? ' disabled' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>';
    h += '<div class="route">' + (S.route.length ? S.route.map(function (r) { return '<span>' + iNaam(r) + '</span>'; }).join('<i>&rarr;</i>') : 'Nog geen route.') + '</div><button class="stil" data-wis="1">Route wissen</button>';
    h += veld('jij', 'Wat merkt jouw lezer ervan?', 200, 2) + '<p id="infomelding" class="fout" role="status"></p><div class="rij" data-geen-sluit><button class="stil" id="sluit">Sluiten</button><button class="hoofd" id="klaar">Naar inleveren</button></div>';
    toon(h, true);
    paneel.oninput = function (e) {
      var k = e.target.dataset.i; if (!k) return; S.info[k] = e.target.value.trim(); bewaar();
      if (e.target.tagName === 'SELECT') { var r = noot(e.target.value); e.target.nextElementSibling.innerHTML = r ? esc(r.t) + ' <em>(' + esc(r.wie) + ')</em>' : ''; }
    };
    paneel.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var y = paneel.scrollTop;
      if (b.dataset.r) S.route.push(b.dataset.r); else if (b.dataset.wis) S.route = [];
      else if (b.id === 'klaar') { var f = infoFout(); if (f) $('infomelding').textContent = f; else openWerk(); return; }
      else return;
      bewaar(); openInfo(); paneel.scrollTop = y;
    };
  }

  // ---- missie, opslaan, pdf
  function openMissie() {
    toon('<h2>Bericht van je hoofdredacteur</h2><p>"Een lezer mailt: waarom moet mijn telefoon ineens USB-C hebben? Ik wil het antwoord in een grote infographic voor onze online krant."</p><p>Je bent in Brussel. Je praat met mensen, kiest je vragen en houdt een notitieboekje bij. Je hebt tijd voor ' + D.MAX + ' gesprekken. Niet iedereen vertelt de waarheid. Niet iedereen praat over jouw onderwerp.</p><p class="teller">Alle personen in dit spel zijn verzonnen.</p><div class="rij" data-geen-sluit><button class="hoofd" id="start">Op onderzoek</button></div>');
    $('start').onclick = function () { S.missie = true; bewaar(); sluit(); };
  }
  function openWerk() {
    var h = '<h2>Mijn werk</h2><p><b>Tussendoor opslaan.</b> Je werk staat alleen in deze browser. Sla het op als bestand, dan kun je later op een andere laptop verder.</p>';
    h += '<div class="rij"><button class="stil" id="opslaan">Tussendoor opslaan</button><label class="stil knoplabel" for="laad">Verder gaan<input type="file" id="laad" accept=".json,application/json" hidden></label></div><p id="laadmelding" role="status"></p>';
    h += '<hr><p><b>Inleveren.</b> Vul je naam en klas in. Download de pdf en lever hem in bij de opdracht in Teams.</p>';
    h += '<label for="f-naam">Naam</label><input id="f-naam" maxlength="60" value="' + esc(S.naam) + '"><label for="f-klas">Klas</label><input id="f-klas" maxlength="20" value="' + esc(S.klas) + '">';
    h += '<p id="pdfmelding" role="status"></p><div class="rij" data-geen-sluit><button class="stil" id="sluit">Sluiten</button><button class="hoofd" id="pdf">Download mijn infographic (pdf)</button></div>';
    toon(h);
    $('opslaan').onclick = function () {
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = 'brussel-tussenstand.json';
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    };
    $('laad').onchange = function (e) {
      var f = e.target.files[0], m = $('laadmelding'); if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try { var o = JSON.parse(r.result); if (!o || !o.gesprek) throw 0; S = Object.assign(leeg(), o); bewaar(); update(); m.className = 'goed'; m.textContent = 'Je werk is teruggezet.'; }
        catch (x) { m.className = 'fout'; m.textContent = 'Dit bestand kan ik niet lezen. Kies het bestand van Tussendoor opslaan in Brussel.'; }
      };
      r.readAsText(f);
    };
    $('pdf').onclick = function () {
      var m = $('pdfmelding'); S.naam = $('f-naam').value.trim(); S.klas = $('f-klas').value.trim(); bewaar();
      var f = !S.naam || !S.klas ? 'Vul je naam en klas in.' : infoFout();
      if (f) { m.className = 'fout'; m.textContent = f; return; }
      maakPdf(); m.className = 'goed'; m.textContent = 'De pdf staat in je downloads. Lever hem in via Teams.';
    };
  }
  function maakPdf() {
    var d = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }), i = S.info;
    function regels(t, x, y, max, s, stijl) { d.setFont('helvetica', stijl || 'normal'); d.setFontSize(s); var r = d.splitTextToSize(String(t), max); d.text(r, x, y); return y + r.length * s * 0.42; }
    function vlak(x, y, w, h, rgb) { d.setFillColor(rgb[0], rgb[1], rgb[2]); d.roundedRect(x, y, w, h, 3, 3, 'F'); }
    function kleur(r, g, b) { d.setTextColor(r, g, b); }
    function blokje(titel, id, x, y, w, h, rgb) { var r = noot(i[id]); vlak(x, y, w, h, rgb); kleur(20, 34, 63); regels(titel, x + 4, y + 7, w - 8, 11, 'bold'); regels(r.t, x + 4, y + 14, w - 8, 10); regels('Bron: ' + r.wie, x + 4, y + h - 4, w - 8, 7, 'italic'); }
    vlak(0, -3, 210, 42, [20, 48, 95]); kleur(255, 255, 255); regels(i.kop, 12, 14, 186, 22, 'bold'); regels('Door ' + S.naam + ' (' + S.klas + '), verslaggever in Brussel', 12, 35, 186, 9);
    kleur(20, 34, 63); regels(i.intro, 12, 47, 186, 12);
    var c = noot(i.cijfer); vlak(12, 72, 186, 32, [255, 210, 63]);
    var getal = (c.t.match(/\d[\d.,]*(\s(miljoen|miljard))?/g) || []).filter(function (x) { return /miljoen|miljard/.test(x) || (x.replace(/\D/g, '').length >= 2 && !/^20\d\d$/.test(x) && !/(januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december)/.test(c.t)); })[0];
    if (getal) { regels(getal, 17, 91, 70, 26, 'bold'); regels(c.t, 92, 82, 100, 11); } else regels(c.t, 17, 84, 176, 14, 'bold');
    regels('Bron: ' + c.wie, 92, 101, 100, 7, 'italic');
    blokje('Reden 1', 'reden1', 12, 108, 91, 40, [229, 236, 250]); blokje('Reden 2', 'reden2', 107, 108, 91, 40, [229, 236, 250]);
    blokje('Voor', 'voor', 12, 152, 60, 46, [200, 234, 213]); blokje('Kritisch', 'tegen', 75, 152, 60, 46, [248, 205, 212]); blokje('Uit een ander land', 'buitenland', 138, 152, 60, 46, [229, 226, 240]);
    kleur(20, 48, 95); regels('Zo ging de wet door de EU', 12, 208, 186, 13, 'bold');
    var stap = Math.min(62, 186 / S.route.length);
    S.route.forEach(function (id, j) {
      var x = 12 + j * stap, w = stap - 8; vlak(x, 213, w, 16, [31, 74, 150]); kleur(255, 255, 255); regels(iNaam(id), x + 3, 222, w - 5, stap < 45 ? 8 : 10, 'bold');
      if (j < S.route.length - 1) { d.setDrawColor(31, 74, 150); d.setLineWidth(1); d.line(x + w + 1, 221, x + w + 7, 221); d.line(x + w + 4, 218, x + w + 7, 221); d.line(x + w + 4, 224, x + w + 7, 221); }
    });
    vlak(12, 236, 186, 30, [255, 232, 251]); kleur(20, 34, 63); regels('Wat merk jij?', 17, 244, 176, 12, 'bold'); regels(i.jij, 17, 251, 176, 11);
    d.addPage(); var y = 18; kleur(0, 0, 0);
    function blok(kop, t) { if (y > 262) { d.addPage(); y = 18; } y = regels(kop, 16, y + 4, 178, 10, 'bold'); y = regels(t || '(leeg)', 16, y + 0.5, 178, 10); }
    y = regels('Ingeleverd werk: Brussel, verslaggever (EU, les 2)', 16, y, 178, 14, 'bold');
    y = regels('Naam: ' + S.naam + '    Klas: ' + S.klas + '    Gesprekken: ' + aantal(), 16, y + 2, 178, 10);
    blok('Kop', i.kop); blok('Uitleg waarom', i.intro); blok('Wat merkt de lezer', i.jij); blok('Route', S.route.map(iNaam).join(' > '));
    VAKKEN.forEach(function (v) { blok(v[1] + ' [' + i[v[0]] + ']', noot(i[v[0]]).t + ' (bron: ' + noot(i[v[0]]).wie + ')'); });
    blok('Gesproken met', D.MENSEN.filter(function (m) { return S.gesprek[m.id]; }).map(function (m) { return m.kort; }).join(', '));
    blok('Notitieboekje', S.noten.map(function (id) { return '[' + id + '] ' + noot(id).t; }).join('\n'));
    D.BERICHTEN.forEach(function (b) { if (S.post[b.id] !== undefined) blok('Bericht ' + b.id + ': ' + b.tekst, 'Antwoord: ' + S.post[b.id]); });
    d.save('EU-les2-infographic-' + (S.klas + '-' + S.naam).replace(/[^A-Za-z0-9À-ÿ _-]/g, '').replace(/\s+/g, '-') + '.pdf');
  }

  $('kaartknop').onclick = openKaart; $('kamernaam').onclick = openKaart; $('notenknop').onclick = openNoten; $('telefoon').onclick = openTelefoon; $('infoknop').onclick = openInfo; $('werkknop').onclick = openWerk;
  function maat() { var w = wereld.clientWidth, h = wereld.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 72 : 52; cam.updateProjectionMatrix(); }
  window.addEventListener('resize', maat);
  var rustig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(t) {
    var doelX = kamer * STAP; camX = rustig || Math.abs(doelX - camX) > STAP * 1.5 ? doelX : camX + (doelX - camX) * 0.1;
    var a = cam.aspect < 1 ? 7.4 : 6.4;
    cam.position.set(camX + a * Math.sin(yaw) * Math.cos(pitch), 1 + a * Math.sin(pitch), a * Math.cos(yaw) * Math.cos(pitch));
    cam.lookAt(camX, 1.1, -0.4);
    if (!rustig) poppen.forEach(function (p, j) { p.userData.merk.position.y = 1.68 + Math.sin(t / 350 + j) * 0.06; });
    renderer.render(scene, cam); requestAnimationFrame(loop);
  }
  maat(); update(); if (!S.missie) openMissie(); requestAnimationFrame(loop);
})();
