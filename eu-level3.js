(function () {
  'use strict';
  var T = THREE, D = window.EU3;
  function $(id) { return document.getElementById(id); }
  var canvas = $('doek'), wereld = $('wereld'), paneel = $('paneel');
  var KEY = 'eu-level3-proef-v2';
  function leeg() { return { ding: {}, praat: {}, dia: [], naam: '', klas: '', missie: false }; }
  var S = leeg();
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  var vol = false;
  function bewaar() { try { localStorage.setItem(KEY, JSON.stringify(S)); vol = false; } catch (e) { if (!vol) { vol = true; melding('Deze browser kan niet meer opslaan. Kies Mijn werk en dan Tussendoor opslaan.'); } } }
  var DINGEN = {};
  D.PLEKKEN.forEach(function (p, i) { p.dingen.forEach(function (d) { d.plek = i; DINGEN[d.id] = d; }); });

  // ---- scene
  var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  var scene = new T.Scene();
  scene.background = new T.Color(0x151b2b);
  scene.fog = new T.Fog(0x151b2b, 13, 26);
  var cam = new T.PerspectiveCamera(60, 1, 0.1, 60);
  scene.add(new T.HemisphereLight(0xfdf4e4, 0x4a4a5a, 0.68));
  var zon = new T.DirectionalLight(0xfff0d8, 0.62);
  zon.castShadow = true; zon.shadow.mapSize.set(1024, 1024); zon.shadow.bias = -0.0008; zon.shadow.radius = 4;
  Object.assign(zon.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 22 });
  scene.add(zon); scene.add(zon.target);
  var MATS = {};
  function mat(c) { return MATS[c] || (MATS[c] = new T.MeshLambertMaterial({ color: c })); }
  function vorm(geo, c, x, y, z, g) { var m = new T.Mesh(geo, typeof c === 'number' ? mat(c) : c); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; }
  function doos(w, h, d, c, x, y, z, g) { return vorm(new T.BoxGeometry(w, h, d), c, x, y, z, g); }
  function cil(r, h, c, x, y, z, g, r2) { return vorm(new T.CylinderGeometry(r, r2 === undefined ? r : r2, h, 20), c, x, y, z, g); }
  function bol(r, c, x, y, z, g) { return vorm(new T.SphereGeometry(r, 18, 14), c, x, y, z, g); }
  function doekje(w, h, teken) { var c = document.createElement('canvas'); c.width = w; c.height = h; teken(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
  function herhaal(t, x, y) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; }
  function vlak(w, h, tex, x, y, z, g, licht) { var m = new T.Mesh(new T.PlaneGeometry(w, h), licht ? new T.MeshLambertMaterial({ map: tex }) : new T.MeshBasicMaterial({ map: tex })); m.position.set(x, y, z); m.receiveShadow = !!licht; g.add(m); return m; }
  var toeval = 7; function rnd() { toeval = (toeval * 16807) % 2147483647; return toeval / 2147483647; }

  // ---- materialen uit code (geen downloads)
  function ruis(k, w, h, n, a) { for (var i = 0; i < n; i++) { k.fillStyle = 'rgba(' + (rnd() > 0.5 ? '255,255,255,' : '0,0,0,') + rnd() * a + ')'; k.fillRect(rnd() * w, rnd() * h, 2, 2); } }
  var VLOER = {
    parket: doekje(512, 512, function (k) { for (var y = 0; y < 512; y += 32) for (var x = -(y * 3 % 128); x < 512; x += 128) { k.fillStyle = 'hsl(30,' + (38 + rnd() * 10) + '%,' + (38 + rnd() * 12) + '%)'; k.fillRect(x, y, 127, 31); } ruis(k, 512, 512, 5000, 0.12); }),
    tapijt: function (kleur) { return doekje(256, 256, function (k) { k.fillStyle = kleur; k.fillRect(0, 0, 256, 256); ruis(k, 256, 256, 6000, 0.14); }); },
    steen: doekje(512, 512, function (k) { k.fillStyle = '#6d6a66'; k.fillRect(0, 0, 512, 512); for (var y = 0; y < 512; y += 32) for (var x = (y / 32 % 2) * -24; x < 512; x += 48) { k.fillStyle = 'hsl(30,6%,' + (48 + rnd() * 18) + '%)'; k.beginPath(); k.roundRect(x + 2, y + 2, 43, 27, 7); k.fill(); } ruis(k, 512, 512, 4000, 0.15); }),
    marmer: doekje(512, 512, function (k) { for (var y = 0; y < 4; y++) for (var x = 0; x < 4; x++) { k.fillStyle = (x + y) % 2 ? '#d9d4ca' : '#b9b2a6'; k.fillRect(x * 128, y * 128, 128, 128); } k.strokeStyle = 'rgba(90,80,70,.22)'; for (var i = 0; i < 40; i++) { var a = rnd() * 512, b = rnd() * 512; k.beginPath(); k.moveTo(a, b); k.bezierCurveTo(a + 40, b + rnd() * 40, a + 30, b + 60, a + 90, b + 70); k.stroke(); } })
  };
  function muurTex(basis, lambris) { return doekje(512, 512, function (k) { k.fillStyle = basis; k.fillRect(0, 0, 512, 512); ruis(k, 512, 512, 3500, 0.05); if (lambris) { k.fillStyle = lambris; k.fillRect(0, 400, 512, 112); k.strokeStyle = 'rgba(0,0,0,.25)'; k.lineWidth = 3; for (var x = 8; x < 512; x += 64) k.strokeRect(x, 414, 48, 82); k.fillStyle = 'rgba(255,255,255,.35)'; k.fillRect(0, 398, 512, 5); } }); }
  var stad = doekje(512, 360, function (k) {
    var g = k.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, '#7fb0e8'); g.addColorStop(1, '#e8eef6'); k.fillStyle = g; k.fillRect(0, 0, 512, 360);
    k.fillStyle = 'rgba(255,255,255,.8)'; [[90, 60], [320, 40], [440, 90]].forEach(function (p) { [0, 30, 60].forEach(function (d) { k.beginPath(); k.arc(p[0] + d, p[1] + (d === 30 ? -12 : 0), 24, 0, 7); k.fill(); }); });
    [[0, 190, 70, '#8a6f62'], [68, 150, 50, '#b59a80'], [118, 210, 60, '#9b5f50'], [178, 100, 70, '#6f8397'], [250, 180, 46, '#c3ab8b'], [296, 130, 80, '#54708c'], [378, 200, 60, '#a0705c'], [438, 165, 74, '#8b8f99']].forEach(function (h) {
      k.fillStyle = h[3]; k.fillRect(h[0], h[1], h[2], 360 - h[1]); k.fillStyle = 'rgba(255,255,255,.55)';
      for (var y = h[1] + 10; y < 350; y += 20) for (var x = h[0] + 7; x < h[0] + h[2] - 10; x += 15) k.fillRect(x, y, 8, 11);
    });
  });
  var euVlag = doekje(300, 200, function (k) { k.fillStyle = '#003399'; k.fillRect(0, 0, 300, 200); k.fillStyle = '#ffcc00'; k.font = '26px Arial'; k.textAlign = 'center'; k.textBaseline = 'middle'; for (var i = 0; i < 12; i++) k.fillText('★', 150 + Math.sin(i * Math.PI / 6) * 66, 100 - Math.cos(i * Math.PI / 6) * 66); });
  function vlag(x, z, g) { cil(0.025, 2.2, 0xc9ccd4, x, 1.1, z, g); bol(0.05, 0xc8a24a, x, 2.22, z, g); var f = vlak(0.75, 0.5, euVlag, x + 0.39, 1.9, z, g, true); f.rotation.y = -0.15; }
  function raam(x, y, b, h, g) { vlak(b, h, stad, x, y, -3.38, g); var c = 0x3a3f4a; [[0, h / 2, b + 0.12, 0.08], [0, -h / 2, b + 0.2, 0.12], [-b / 2, 0, 0.08, h], [b / 2, 0, 0.08, h], [0, 0, 0.05, h]].forEach(function (r) { doos(r[2], r[3], 0.1, c, x + r[0], y + r[1], -3.36, g); }); }
  function plant(x, z, g) { cil(0.2, 0.42, 0x8c4a35, x, 0.21, z, g, 0.14); for (var i = 0; i < 9; i++) { var b = bol(0.17, i % 2 ? 0x2f6b43 : 0x3d8a52, x + (rnd() - 0.5) * 0.35, 0.6 + rnd() * 0.6, z + (rnd() - 0.5) * 0.3, g); b.scale.set(0.8, 1.3, 0.8); } }
  function lamp(x, y, z, g) { cil(0.008, 2, 0x222222, x, y + 1.1, z, g); cil(0.09, 0.22, 0x2b2f3a, x, y, z, g, 0.3); var l = new T.Mesh(new T.CircleGeometry(0.27, 20), new T.MeshBasicMaterial({ color: 0xfff1c4 })); l.rotation.x = Math.PI / 2; l.position.set(x, y - 0.112, z); g.add(l); }
  function bord(k1, k2, g) {
    var t = doekje(768, 172, function (k) { k.fillStyle = '#14305f'; k.fillRect(0, 0, 768, 172); k.strokeStyle = '#c8a24a'; k.lineWidth = 6; k.strokeRect(8, 8, 752, 156); k.fillStyle = '#fff'; k.textAlign = 'center'; var s = 64; do { k.font = 'bold ' + s + 'px Arial'; s -= 2; } while (k.measureText(k1).width > 700); k.fillText(k1, 384, 86); k.font = 'bold 32px Arial'; k.fillStyle = '#c9d4ee'; k.fillText(k2, 384, 138); });
    vlak(3.4, 0.76, t, 0, 3.05, -3.33, g);
  }
  function stoel(x, z, rot, c, g) { var s = new T.Group(); s.position.set(x, 0, z); s.rotation.y = rot; g.add(s); doos(0.38, 0.08, 0.38, c, 0, 0.46, 0, s); doos(0.36, 0.42, 0.06, c, 0, 0.76, 0.17, s); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) { cil(0.018, 0.44, 0x2a2d35, p[0] * 0.15, 0.22, p[1] * 0.15, s); }); }
  function tafelblad(b, d, x, z, g) { var hout = new T.MeshLambertMaterial({ map: VLOER.parket }); doos(b, 0.08, d, hout, x, 0.76, z, g); doos(b - 0.3, 0.68, 0.08, 0x4a2f1a, x, 0.38, z + d / 2 - 0.12, g); for (var i = -1; i <= 1; i++) { var px = x + i * b / 3; cil(0.008, 0.22, 0x222222, px, 0.9, z, g); bol(0.035, 0x222222, px, 1.02, z, g); doos(0.26, 0.012, 0.19, 0xf6f3e8, px + 0.3, 0.807, z, g); cil(0.04, 0.12, 0xbfe0f0, px - 0.28, 0.86, z, g); } }
  // ---- mensen
  var HUID = [0xf1c7a6, 0xc88f66, 0x8d5a3b, 0xe4b08c], HAAR = [0x3a2a1a, 0x191512, 0xc9a45c, 0x8d8f96, 0x7a3b22];
  function ledemaat(r, len, c, x, y, z, g) { var p = new T.Group(); p.position.set(x, y, z); g.add(p); cil(r, len, c, 0, -len / 2, 0, p, r * 0.8); bol(r, c, 0, 0, 0, p); return p; }
  function persoon(nr, jas, g) {
    var huid = HUID[nr % 4], haar = HAAR[(nr * 3) % 5], broek = [0x23262f, 0x34404f, 0x4a4038][nr % 3], stijl = nr % 4;
    [-0.1, 0.1].forEach(function (x) { ledemaat(0.078, 0.58, broek, x, 0.64, 0, g); var s = bol(0.085, 0x14100e, x, 0.05, 0.05, g); s.scale.set(0.95, 0.6, 1.5); });
    var romp = vorm(new T.LatheGeometry([[0.001, 0], [0.19, 0], [0.17, 0.16], [0.225, 0.42], [0.2, 0.5], [0.08, 0.57], [0.001, 0.58]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 20), jas, 0, 0.58, 0, g); romp.scale.z = 0.68;
    doos(0.09, 0.2, 0.02, 0xf4f4f2, 0, 1.03, 0.142, g); if (stijl < 2) doos(0.035, 0.18, 0.012, [0x8c2f39, 0x1f4a96][stijl], 0, 1.02, 0.156, g);
    doos(0.09, 0.11, 0.015, 0xffffff, 0.09, 0.86, 0.148, g); doos(0.07, 0.025, 0.005, 0x1f4a96, 0.09, 0.89, 0.158, g);
    var armen = [-1, 1].map(function (k) { var a = ledemaat(0.062, 0.46, jas, k * 0.235, 1.06, 0, g); a.rotation.z = k * 0.11; bol(0.055, huid, 0, -0.5, 0, a); return a; });
    cil(0.055, 0.09, huid, 0, 1.19, 0, g);
    var hoofd = new T.Group(); hoofd.position.set(0, 1.36, 0); g.add(hoofd);
    bol(0.16, huid, 0, 0, 0, hoofd).scale.set(0.95, 1.1, 0.96);
    var ogen = [-0.055, 0.055].map(function (x) { var w = bol(0.026, 0xffffff, x, 0.022, 0.138, hoofd); w.scale.set(1, 0.7, 0.55); var p = bol(0.012, 0x1b120c, x, 0.022, 0.155, hoofd); doos(0.058, 0.012, 0.012, haar, x, 0.066, 0.149, hoofd); return [w, p]; });
    bol(0.022, huid, 0, -0.022, 0.155, hoofd).scale.set(0.8, 1.2, 0.9);
    var mond = doos(0.062, 0.014, 0.01, 0x8c3f3f, 0, -0.075, 0.143, hoofd);
    [-0.152, 0.152].forEach(function (x) { bol(0.028, huid, x, 0, 0, hoofd).scale.set(0.5, 1, 0.8); });
    var kap = vorm(new T.SphereGeometry(0.17, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), haar, 0, 0.022, -0.008, hoofd); kap.scale.set(0.97, 1.1, 1); kap.rotation.x = -0.22;
    var achter = bol(0.15, haar, 0, 0.02, -0.04, hoofd); achter.scale.set(1.02, 1.02, 0.95);
    if (stijl === 1) { var lang = cil(0.14, 0.26, haar, 0, -0.08, -0.07, hoofd, 0.17); lang.scale.z = 0.6; }
    if (stijl === 3) bol(0.075, haar, 0, 0.13, -0.13, hoofd);
    if (nr % 3 === 2) { [-0.055, 0.055].forEach(function (x) { var r = vorm(new T.TorusGeometry(0.038, 0.006, 8, 20), 0x222222, x, 0.022, 0.163, hoofd); r.castShadow = false; }); doos(0.04, 0.007, 0.007, 0x222222, 0, 0.028, 0.165, hoofd); }
    return { hoofd: hoofd, armen: armen, romp: romp, mond: mond, ogen: ogen };
  }

  // ---- voorwerpen
  function plaat(w, h, kleur, teken) { return doekje(w, h, function (k) { k.fillStyle = kleur; k.fillRect(0, 0, w, h); teken(k, w, h); }); }
  function tekst(k, t, x, y, maat, kleur, max) { k.fillStyle = kleur; k.textAlign = 'center'; k.textBaseline = 'middle'; do { k.font = 'bold ' + maat + 'px Arial'; maat -= 2; } while (max && k.measureText(t).width > max && maat > 10); k.fillText(t, x, y); }
  function scherm(w, h, kleur, regels, x, y, z, g) { vlak(w, h, plaat(Math.round(w * 500), Math.round(h * 500), kleur, function (k, W, H) { regels.forEach(function (r) { if (r[4]) { k.fillStyle = r[4]; k.fillRect(W * 0.08, H * r[1] - r[2] * 0.9, W * 0.84, r[2] * 1.8); } tekst(k, r[0], W / 2, H * r[1], r[2], r[3], W * 0.82); }); }), x, y, z, g); }
  var PROP = {
    telefoon: function (g) { doos(0.42, 0.76, 0.05, 0x1b1e27, 0, 0.4, 0, g); scherm(0.38, 0.7, '#ffffff', [['nieuwssite.nl', 0.1, 24, '#14305f'], ['Wij gebruiken', 0.34, 24, '#14223f'], ['cookies', 0.43, 30, '#14223f'], ['Accepteren', 0.66, 24, '#ffffff', '#1f4a96'], ['Weigeren', 0.83, 24, '#14305f', '#e5ecfa']], 0, 0.4, 0.03, g); },
    telefoon2: function (g) { doos(0.42, 0.76, 0.05, 0x8c2f39, 0, 0.4, 0, g); scherm(0.38, 0.7, '#0f6b4f', [['Italië', 0.18, 34, '#ffffff'], ['Oma belt', 0.4, 32, '#ffffff'], ['4G  ▮▮▮▮', 0.58, 24, '#d9f2e6'], ['Opnemen', 0.82, 26, '#0f6b4f', '#ffffff']], 0, 0.4, 0.03, g); },
    fles: function (g) { cil(0.17, 0.55, 0xe58fb8, 0, 0.29, 0, g); cil(0.07, 0.13, 0xffffff, 0, 0.63, 0, g); scherm(0.27, 0.3, '#ffffff', [['SHAMPOO', 0.2, 26, '#8c2f6b'], ['(\\_/)', 0.52, 34, '#14223f'], ['( •.• )', 0.74, 30, '#14223f']], 0, 0.3, 0.175, g); },
    kalender: function (g) { doos(0.66, 0.62, 0.04, 0xffffff, 0, 0.36, 0, g); scherm(0.62, 0.58, '#fffdf5', [['VAKANTIE', 0.16, 40, '#ffffff', '#b3263c'], ['nog', 0.42, 32, '#14223f'], ['3', 0.64, 100, '#14305f'], ['weken', 0.87, 32, '#14223f']], 0, 0.36, 0.025, g); },
    doos: function (g) { doos(0.55, 0.74, 0.2, 0xd9a441, 0, 0.39, 0, g); scherm(0.5, 0.68, '#f2c66d', [['MUESLI', 0.16, 52, '#6b3f12'], ['Ingrediënten:', 0.48, 24, '#14223f'], ['haver, NOTEN,', 0.62, 28, '#14223f'], ['rozijnen, MELK', 0.75, 28, '#14223f']], 0, 0.39, 0.105, g); },
    dopfles: function (g) { var m = new T.MeshLambertMaterial({ color: 0x8fd0f0, transparent: true, opacity: 0.85 }); cil(0.16, 0.5, m, 0, 0.26, 0, g); cil(0.07, 0.14, m, 0, 0.58, 0, g); cil(0.075, 0.025, 0x1f4a96, 0, 0.66, 0, g); doos(0.07, 0.02, 0.03, 0x1f4a96, 0.09, 0.66, 0, g); var d = cil(0.075, 0.07, 0x1f4a96, 0.13, 0.62, 0, g); d.rotation.z = -1.35; scherm(0.26, 0.16, '#1f4a96', [['WATER', 0.5, 36, '#ffffff']], 0, 0.27, 0.166, g); },
    blik: function (g) { cil(0.18, 0.5, 0xc43b4b, 0, 0.26, 0, g); cil(0.165, 0.03, 0xc9ccd4, 0, 0.525, 0, g); scherm(0.3, 0.3, '#ffffff', [['STATIEGELD', 0.35, 26, '#14223f'], ['€ 0,15', 0.7, 44, '#c43b4b']], 0, 0.26, 0.19, g); },
    vertrekbord: function (g) { cil(0.03, 0.4, 0x555a66, 0, 0.2, 0, g); doos(0.86, 0.6, 0.07, 0x14305f, 0, 0.68, 0, g); scherm(0.8, 0.54, '#14305f', [['ICE  BERLIJN', 0.24, 44, '#ffffff'], ['Vertrek 08:00', 0.54, 34, '#c9d4ee'], ['+75 minuten', 0.81, 48, '#14223f', '#ffd23f']], 0, 0.68, 0.04, g); },
    beker: function (g) { cil(0.2, 0.46, 0xf6f3e8, 0, 0.24, 0, g, 0.15); cil(0.21, 0.03, 0x8a5a2b, 0, 0.48, 0, g); var r = cil(0.022, 0.5, 0xd9c29a, 0.07, 0.66, 0, g); r.rotation.z = -0.25; for (var i = 0; i < 4; i++) { var s = cil(0.025, 0.03, 0xc43b4b, 0.03 + i * 0.028, 0.5 + i * 0.11, 0, g); s.rotation.z = -0.25; } scherm(0.26, 0.14, '#8a5a2b', [['KIOSK', 0.5, 34, '#ffffff']], 0, 0.22, 0.19, g); },
    pas: function (g) { doos(0.72, 0.46, 0.04, 0xffd23f, 0, 0.3, 0, g); scherm(0.68, 0.42, '#ffd23f', [['STUDENT', 0.25, 48, '#14305f'], ['reisproduct', 0.55, 36, '#14305f'], ['Nederland', 0.82, 28, '#14223f']], 0, 0.3, 0.025, g); },
    poster: function (g) { doos(0.64, 0.82, 0.03, 0xffffff, 0, 0.43, 0, g); scherm(0.6, 0.78, '#003399', [['★ ★ ★', 0.13, 40, '#ffcc00'], ['Erasmus+', 0.34, 56, '#ffffff'], ['Stage in', 0.57, 36, '#ffffff'], ['Spanje?', 0.69, 44, '#ffcc00'], ['Ook voor mbo', 0.88, 30, '#ffffff']], 0, 0.43, 0.02, g); },
    laptop: function (g) { doos(0.76, 0.03, 0.46, 0x9aa0ad, 0, 0.03, 0.12, g); doos(0.76, 0.52, 0.03, 0x9aa0ad, 0, 0.31, -0.11, g); scherm(0.72, 0.48, '#eef2fa', [['Mijn gegevens', 0.18, 34, '#14305f'], ['Cijfers: 7,4 en 6,8', 0.46, 28, '#14223f'], ['Te laat: 3 keer', 0.66, 28, '#14223f'], ['Inzien', 0.86, 26, '#ffffff', '#1f4a96']], 0, 0.31, -0.09, g); },
    brief: function (g) { var v = new T.Group(); v.position.set(0, 0.4, 0); v.rotation.x = -0.12; g.add(v); doos(0.58, 0.76, 0.015, 0xffffff, 0, 0, 0, v); scherm(0.54, 0.72, '#ffffff', [['Gemeente', 0.12, 30, '#14305f'], ['Beste student,', 0.3, 24, '#14223f'], ['Ben je jonger dan 18', 0.46, 24, '#14223f'], ['zonder diploma?', 0.57, 24, '#14223f'], ['Dan moet je', 0.68, 24, '#14223f'], ['naar school.', 0.79, 24, '#14223f']], 0, 0, 0.012, v); },
    kassa: function (g) { doos(0.7, 0.2, 0.4, 0x3a3f4a, 0, 0.11, 0, g); doos(0.34, 0.24, 0.05, 0x1b1e27, -0.12, 0.42, -0.1, g); scherm(0.3, 0.2, '#0f6b4f', [['€ 3,50', 0.5, 40, '#ffffff']], -0.12, 0.42, -0.07, g); [[0.12, 0xd9b24a], [0.24, 0xc9ccd4], [0.18, 0xb87333]].forEach(function (m, i) { var c = cil(0.085, 0.025, m[1], m[0], 0.23 + i * 0.012, 0.08 + (i % 2) * 0.09, g); c.rotation.x = 0.15; }); scherm(0.3, 0.12, '#ffd23f', [['€ euro', 0.5, 34, '#14305f']], 0.18, 0.11, 0.205, g); },
    koelkast: function (g) { doos(0.55, 0.96, 0.32, 0xe9ecf2, 0, 0.48, 0, g); doos(0.03, 0.25, 0.05, 0x8d8f96, 0.2, 0.6, 0.18, g); vlak(0.3, 0.46, plaat(150, 230, '#ffffff', function (k) { tekst(k, 'ENERGIE', 75, 20, 24, '#14223f'); ['#00a651', '#4cb848', '#bfd730', '#fff200', '#fdb913', '#f37021', '#ed1c24'].forEach(function (c, i) { k.fillStyle = c; k.fillRect(12, 40 + i * 26, 45 + i * 14, 22); tekst(k, 'ABCDEFG'[i], 26, 52 + i * 26, 18, '#14223f'); }); }), -0.07, 0.55, 0.165, g); },
    bord: function (g) { cil(0.025, 0.4, 0x555a66, 0, 0.2, 0, g); doos(0.66, 0.54, 0.04, 0xffffff, 0, 0.66, 0, g); scherm(0.62, 0.5, '#ffffff', [['18', 0.34, 110, '#b3263c'], ['Geen alcohol', 0.68, 36, '#14223f'], ['onder de 18', 0.84, 32, '#14223f']], 0, 0.66, 0.025, g); },
    pakket: function (g) { doos(0.7, 0.42, 0.5, 0xb98a55, 0, 0.22, 0, g); doos(0.1, 0.43, 0.51, 0xe3c79a, 0, 0.22, 0, g); scherm(0.32, 0.2, '#ffffff', [['RETOUR?', 0.35, 30, '#14223f'], ['schoenen 42', 0.72, 20, '#14223f']], 0.16, 0.24, 0.256, g); },
    ticket: function (g) { doos(0.82, 0.44, 0.02, 0xffffff, 0, 0.34, 0, g); scherm(0.78, 0.4, '#ffffff', [['✈ INSTAPKAART', 0.2, 36, '#ffffff', '#1f4a96'], ['AMS  →  ROM', 0.55, 46, '#14223f'], ['Vertrek 10:15', 0.84, 28, '#52617f']], 0, 0.34, 0.015, g); }
  };

  // ---- ruimtes
  var STAP = 16, dingen = [], mensen = [];
  var KLEUR = { slaapkamer: ['#d7d3ea', '#4a3f6b'], keuken: ['#e8ecdc', '#4f6b3a'], station: ['#cdd8e8', '#22365f'], school: ['#e9dfd0', '#1f4a96'], winkel: ['#e6e8ee', '#7d2f3c'], avond: ['#a96f4e', '#3a2717'] };
  D.PLEKKEN.forEach(function (pl, i) {
    var g = new T.Group(); g.position.x = i * STAP; scene.add(g);
    var vloer = { slaapkamer: VLOER.parket, keuken: VLOER.marmer, station: VLOER.steen, school: VLOER.tapijt('#46597c'), winkel: VLOER.marmer, avond: VLOER.parket }[pl.id];
    vlak(9.4, 8, herhaal(vloer.clone(), 2.5, 2), 0, 0, 0.4, g, true).rotation.x = -Math.PI / 2;
    var wand = KLEUR[pl.id], muur = muurTex(wand[0], wand[1]);
    vlak(9, 4.2, muur, 0, 2.1, -3.4, g, true); vlak(9, 4, muurTex(wand[0]), 0, 6.2, -3.4, g, true);
    [-4.5, 4.5].forEach(function (x) { var z = vlak(7, 4.2, muur, x, 2.1, 0.1, g, true); z.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; });
    bord(pl.tijd + '  ' + pl.naam, 'Kijk goed om je heen', g);
    raam(-2.9, 2, 1.4, 1.6, g); raam(2.9, 2, 1.4, 1.6, g);
    if (pl.id === 'slaapkamer') { doos(1.6, 0.4, 2.2, 0x6b4a2f, -3.3, 0.2, -1.8, g); doos(1.5, 0.2, 2.1, 0x8fa3d6, -3.3, 0.5, -1.8, g); doos(1.2, 0.16, 0.5, 0xffffff, -3.3, 0.66, -2.55, g); lamp(1.6, 3, -2, g); rommel(g); }
    if (pl.id === 'keuken') { doos(3.2, 0.9, 0.6, 0x4f6b3a, -1.2, 0.45, -3, g); doos(3.3, 0.06, 0.65, 0xeee8d8, -1.2, 0.93, -3, g); doos(0.9, 1.9, 0.7, 0xe9ecf2, 2.5, 0.95, -2.9, g); lamp(-0.6, 2.8, -1.6, g); }
    if (pl.id === 'station') { [-3.6, 3.6].forEach(function (x) { cil(0.14, 3.6, 0x555a66, x, 1.8, -2.4, g); }); doos(9, 0.02, 0.18, 0xffd23f, 0, 0.02, 1.4, g); lamp(-2, 3, -1.6, g); lamp(2, 3, -1.6, g); }
    if (pl.id === 'school') { doos(2.6, 1.2, 0.05, 0x2f4a3a, 0, 1.9, -3.34, g); stoel(-3, -0.4, -0.8, 0x1f4a96, g); stoel(3, -1.6, 0.8, 0x1f4a96, g); }
    if (pl.id === 'winkel') { [1.2, 1.9].forEach(function (y) { [-3.2, 3.2].forEach(function (x) { doos(1.6, 0.05, 0.3, 0x8d8f96, x, y, -3.2, g); for (var n = 0; n < 6; n++) cil(0.08, 0.26, [0x3d7a4a, 0x8c2f39, 0xc8a24a, 0x6aa0c0][n % 4], x - 0.65 + n * 0.26, y + 0.16, -3.18, g); }); }); }
    if (pl.id === 'avond') { doos(2.6, 0.45, 0.9, 0x2f3f63, -2.6, 0.3, -2.6, g); doos(2.6, 0.7, 0.25, 0x2f3f63, -2.6, 0.75, -3, g); plant(3.6, -2.6, g); lamp(0, 3, -1.6, g); }
    pl.dingen.forEach(function (d, j) {
      var x = [-1.55, -0.35, 0.85][j], z = [-0.9, -1.45, -0.9][j];
      doos(0.9, 0.07, 0.62, 0x8a5a2b, x, 0.74, z, g); cil(0.06, 0.72, 0x4a2f1a, x, 0.36, z, g);
      var p = new T.Group(); p.position.set(x, 0.78, z); g.add(p); PROP[d.prop](p);
      var merk = new T.Mesh(new T.OctahedronGeometry(0.085), new T.MeshBasicMaterial({ color: 0x4aa3ff })); merk.position.set(0, 1.12, 0); p.add(merk);
      p.userData = { id: d.id, merk: merk, x: i * STAP + x, z: z, plek: i };
      p.traverse(function (o) { o.userData.did = d.id; }); dingen.push(p);
    });
    var man = new T.Group(); man.position.set(2.05, 0, -0.35); man.rotation.y = -0.25; man.scale.setScalar(1.15); g.add(man);
    var lijf = persoon([4, 2, 3, 5, 6, 1][i], [0x3f6b8a, 0x8c4a6b, 0x14305f, 0x4f6b3a, 0x8c2f39, 0x6b5b95][i], man);
    man.userData = { lijf: lijf, x: i * STAP + 2.05, z: -0.35, plek: i };
    man.traverse(function (o) { o.userData.man = i; }); mensen.push(man);
  });

  // ---- de kamer van een student: nooit opgeruimd
  function rommel(g) {
    function leg(m, rx, ry, rz) { m.rotation.set(rx || 0, ry || 0, rz || 0); return m; }
    function hoop(x, y, z, kleuren) { kleuren.forEach(function (c, i) { var b = bol(0.2, c, x + (i % 2 ? 0.16 : -0.1) + i * 0.04, y + i * 0.035, z + (i % 3) * 0.09, g); b.scale.set(1.3 - i * 0.12, 0.3, 0.9); b.rotation.y = i * 1.3; }); }
    hoop(-1.7, 0.07, 0.3, [0x2f3f63, 0xc43b4b, 0xd9d4ca]); hoop(1.35, 0.07, 0.7, [0x3d7a4a, 0x1b1e27]); hoop(-3.1, 0.68, -1.3, [0xffd23f, 0x8c4a6b, 0x6aa0c0]);
    [[-3.6, -1.6, 0.3], [-2.9, -0.9, -0.5], [-3.2, -2, 0.9]].forEach(function (p) { leg(doos(0.8, 0.14, 0.55, 0x6f86c9, p[0], 0.66, p[1], g), 0.1, p[2], -0.08); });
    leg(doos(0.62, 0.06, 0.62, 0xd9b98a, -0.7, 0.04, 0.55, g), 0, 0.5); leg(doos(0.62, 0.03, 0.62, 0xc9a26b, -0.62, 0.3, 0.3, g), -1.05, 0.5);
    var pizza = cil(0.24, 0.02, 0xe2a23a, -0.7, 0.08, 0.55, g); [[0.08, 0.05], [-0.1, -0.04], [0.02, -0.13]].forEach(function (p) { cil(0.04, 0.015, 0xb3263c, pizza.position.x + p[0], 0.095, 0.55 + p[1], g); });
    [[0.2, 0.9, 0], [0.55, 0.35, 1], [-2.3, 1.1, 1], [2.55, 1, 0]].forEach(function (p, i) { var c = cil(0.07, 0.24, [0xc43b4b, 0x2f9e6b, 0xc9ccd4, 0x1f4a96][i], p[0], p[2] ? 0.07 : 0.12, p[1], g); if (p[2]) leg(c, 0, i, Math.PI / 2); });
    [[0.95, 1.25, 0.4], [-1.25, 1.5, -0.9], [-0.1, 1.7, 2]].forEach(function (p) { leg(doos(0.11, 0.05, 0.34, 0xf4f4f2, p[0], 0.03, p[1], g), 0, p[2]); leg(doos(0.11, 0.05, 0.14, 0xf4f4f2, p[0] + 0.09, 0.03, p[1] + 0.14, g), 0, p[2] + 1.4); });
    [[0.5, 1.45, 0.3], [0.78, 1.55, -0.4]].forEach(function (p) { var z = leg(doos(0.17, 0.11, 0.38, 0xffffff, p[0], 0.08, p[1], g), 0, p[2]); doos(0.19, 0.04, 0.4, 0xc43b4b, z.position.x, 0.02, z.position.z, g).rotation.y = p[2]; });
    var tas = leg(doos(0.5, 0.56, 0.3, 0x2b6f8c, 2.75, 0.27, 0.1, g), 0, -0.6, 0.25); doos(0.36, 0.24, 0.06, 0x1b4a5e, tas.position.x - 0.1, 0.2, 0.27, g).rotation.y = -0.6;
    [[-2.1, 0.9], [1.9, 1.4], [0.1, 0.35], [-1.3, -0.1]].forEach(function (p) { bol(0.07, 0xf6f3e8, p[0], 0.06, p[1], g).scale.set(1, 0.8, 1.1); });
    [['GAMEN', '#1b1e27', '#35c46a', -1.55, 2, 0.11], ['FESTIVAL', '#ff00e7', '#ffffff', 0.15, 1.95, -0.07], ['AJAX?\nPSV?', '#ffd23f', '#14223f', 1.65, 2.05, 0.14]].forEach(function (p) {
      var v = vlak(0.72, 0.98, plaat(216, 294, p[1], function (k) { p[0].split('\n').forEach(function (r, i, a) { tekst(k, r, 108, 147 + (i - (a.length - 1) / 2) * 60, 48, p[2], 190); }); }), p[3], p[4], -3.37, g); v.rotation.z = p[5];
    });
    var shirt = leg(doos(0.5, 0.6, 0.05, 0x8c2f39, 3.05, 1.15, -1.6, g), 0, -0.9, 0.35); shirt.castShadow = true;
    stoel(3.05, -1.7, -0.9, 0x1f4a96, g);
  }

  // ---- camera en tikken
  var kamer = 0, yaw = 0, vorigeX = null, startX = 0, startY = 0, kijk = null, praatTot = 0;
  function naarKamer(i) { kamer = (i + D.PLEKKEN.length) % D.PLEKKEN.length; yaw = 0; sluit(); knoppen(); toonKamer(); }
  function knoppen() {
    var pl = D.PLEKKEN[kamer]; $('kamernaam').textContent = pl.tijd + ' ' + pl.naam;
    $('mensen').innerHTML = pl.dingen.map(function (d) { var r = S.ding[d.id]; return '<button data-d="' + d.id + '" class="' + (r && r.klaar ? 'gehad' : '') + '">' + (r && r.klaar ? '&#10003; ' : '') + esc(d.naam) + '</button>'; }).join('') + '<button data-m="1" class="praatknop">&#128172; ' + esc(pl.praat.wie) + '</button>';
  }
  $('mensen').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.m) openPraat(); else openDing(b.dataset.d); };
  canvas.addEventListener('pointerdown', function (e) { canvas.setPointerCapture(e.pointerId); vorigeX = startX = e.clientX; startY = e.clientY; });
  canvas.addEventListener('pointermove', function (e) { if (vorigeX === null) return; yaw = Math.max(-0.5, Math.min(0.5, yaw - (e.clientX - vorigeX) * 0.005)); vorigeX = e.clientX; });
  canvas.addEventListener('pointercancel', function () { vorigeX = null; });
  canvas.addEventListener('pointerup', function (e) {
    vorigeX = null; if (Math.hypot(e.clientX - startX, e.clientY - startY) > 8) return;
    var r = canvas.getBoundingClientRect(), ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    var hit = ray.intersectObjects(dingen.concat(mensen), true)[0];
    if (!hit) return;
    if (hit.object.userData.did) openDing(hit.object.userData.did); else openPraat();
  });

  // ---- foto-kamers: de foto als 3D-ruimte. Muren, vloer en meubels staan op hun eigen diepte en de foto
  // wordt er vanuit het oorspronkelijke camerapunt op geprojecteerd.
  var fk = $('fotokamer'), kiekjes = {}, ruimtes = {};
  D.PLEKKEN.forEach(function (p) { p.dingen.forEach(function (d) { if (d.kiek) { kiekjes[d.id] = new Image(); kiekjes[d.id].src = d.kiek; } }); });
  function isFoto() { return !!D.PLEKKEN[kamer].foto; }
  var fcam = new T.PerspectiveCamera(50, 1, 0.05, 40);
  var nu = null, naar = null, blik = { x: 0, y: 0 }, pan = 0.5, ingezoomd = null;

  function maakRuimte(pl) {
    var c = pl.d3, sc = new T.Scene(), lader = new T.TextureLoader(), r = '/eu-l3-' + c.ruimte;
    function tex(u) { var t = lader.load(u); t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t; }
    var masken = [tex(c.masker || r + '-masker.png')], voor = tex(pl.foto), midden = tex(c.midden || r + '-midden.jpg');
    var kan = [new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1)];
    // rooster over de foto, elk punt op zijn diepte
    function laag(plaatje, masker, kanaal, diepte, deel, volgorde) {
      var nx = 200, ny = 120, pos = [], idx = [];
      for (var j = 0; j <= ny; j++) for (var i = 0; i <= nx; i++) {
        var u = c.b * (deel ? deel[0] + (deel[1] - deel[0]) * i / nx : -0.2 + 1.4 * i / nx), v = c.h * (deel ? j / ny : -0.1 + 1.25 * j / ny), z = diepte(u, v);
        pos.push((u - c.cx) / c.f * z, -(v - c.cy) / c.f * z, -z);
      }
      for (var y = 0; y < ny; y++) for (var x = 0; x < nx; x++) { var p = y * (nx + 1) + x; idx.push(p, p + nx + 1, p + 1, p + 1, p + nx + 1, p + nx + 2); }
      var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
      var mat = new T.ShaderMaterial({
        transparent: kanaal !== null, depthTest: false, depthWrite: false, side: T.DoubleSide,
        uniforms: { beeld: { value: plaatje }, masker: { value: masker }, kanaal: { value: kanaal || new T.Vector3() }, heel: { value: kanaal ? 0 : 1 },
          f: { value: c.f }, c: { value: new T.Vector2(c.cx, c.cy) }, maat: { value: new T.Vector2(c.b, c.h) } },
        vertexShader: 'varying vec3 w; void main(){ w = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform sampler2D beeld, masker; uniform vec3 kanaal; uniform float heel, f; uniform vec2 c, maat; varying vec3 w;' +
          'void main(){ vec2 p = c + f * vec2(w.x, -w.y) / -w.z; vec2 uv = vec2(p.x / maat.x, 1.0 - p.y / maat.y);' +
          'float a = heel > 0.5 ? 1.0 : dot(texture2D(masker, uv).rgb, kanaal); if (a < 0.02) discard; gl_FragColor = vec4(texture2D(beeld, uv).rgb, a); }'
      });
      var m = new T.Mesh(geo, mat); m.renderOrder = volgorde; m.frustumCulled = false; sc.add(m);
    }
    // met dieptekaart: elk punt van de foto krijgt zijn eigen afstand
    if (c.diepte) {
      var im = new Image(); im.onload = function () {
        var cv = document.createElement('canvas'), w = 258, h = 145; cv.width = w; cv.height = h; var g = cv.getContext('2d'); g.drawImage(im, 0, 0, w, h);
        var px = g.getImageData(0, 0, w, h).data;
        function z(i, j) { return Math.max(0.6, Math.min(c.achter * 1.25, c.dz[0] - (px[(Math.min(h - 1, j) * w + Math.min(w - 1, i)) * 4] - c.dz[2]) * (c.dz[0] - c.dz[1]) / (c.dz[3] - c.dz[2]))); }
        var pos = [], uvs = [], idx = [];
        for (var j = 0; j <= h; j++) for (var i = 0; i <= w; i++) { var zz = z(i, j), u = c.b * i / w, v = c.h * j / h; pos.push((u - c.cx) / c.f * zz, -(v - c.cy) / c.f * zz, -zz); }
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var p = y * (w + 1) + x; idx.push(p, p + w + 1, p + 1, p + 1, p + w + 1, p + w + 2); }
        var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
        var mat = new T.ShaderMaterial({ depthTest: false, depthWrite: false, side: T.DoubleSide,
          uniforms: { beeld: { value: voor }, f: { value: c.f }, c: { value: new T.Vector2(c.cx, c.cy) }, maat: { value: new T.Vector2(c.b, c.h) } },
          vertexShader: 'varying vec3 w; void main(){ w = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
          fragmentShader: 'uniform sampler2D beeld; uniform float f; uniform vec2 c, maat; varying vec3 w; void main(){ vec2 p = c + f * vec2(w.x, -w.y) / -w.z; gl_FragColor = vec4(texture2D(beeld, vec2(p.x / maat.x, 1.0 - p.y / maat.y)).rgb, 1.0); }' });
        var m = new T.Mesh(geo, mat); m.frustumCulled = false; sc.add(m);
      }; im.src = c.diepte;
      return sc;
    }
    // muren, vloer en plafond
    laag(tex(c.achtergrond || r + '-achter.jpg'), null, null, function (u, v) {
      var z = c.achter;
      if (v > c.cy) z = Math.min(z, c.f * c.oog / (v - c.cy));
      else if (c.dak && v < c.cy) z = Math.min(z, c.f * (c.dak - c.oog) / (c.cy - v));
      if (u < c.cx) z = Math.min(z, c.links * c.f / (c.cx - u));
      if (u > c.cx) z = Math.min(z, c.rechts * c.f / (u - c.cx));
      return z;
    }, null, 0);
    // losse meubels, van ver naar dichtbij
    c.lagen.forEach(function (l, i) {
      if (l.m && !masken[1]) masken[1] = tex(c.masker2 || r + '-masker2.png');
      laag(l.tex === 'midden' ? midden : voor, masken[l.m || 0], kan[l.k], typeof l.z === 'function' ? l.z : function () { return l.z; }, l.deel, i + 1);
    });
    return sc;
  }

  function toonKamer() {
    var pl = D.PLEKKEN[kamer];
    fk.hidden = !pl.foto; $('veeg').hidden = true; wereld.classList.toggle('metfoto', !!pl.foto);
    fk.classList.remove('dicht'); ingezoomd = null;
    if (!pl.foto) return;
    if (!ruimtes[pl.id]) ruimtes[pl.id] = maakRuimte(pl);
    fk.setAttribute('aria-label', 'Ruimte: ' + pl.naam);
    $('punten').innerHTML = pl.dingen.map(function (d) {
      var r = S.ding[d.id], klaar = r && r.klaar;
      return '<button class="punt' + (klaar ? ' gehad' : '') + '" data-d="' + d.id + '"><span>' + (klaar ? '&#10003; ' : '') + esc(d.naam) + '</span></button>';
    }).join('');
    pan = 0.5; blik.x = blik.y = 0; nu = null; doelBeeld();
    $('veeg').hidden = false;
  }
  // welk stuk van de foto is in beeld: midden (u, v), breedte, afstand van dat vlak en waar het oog staat
  function doelBeeld() {
    var pl = D.PLEKKEN[kamer], c = pl.d3, W = wereld.clientWidth, H = wereld.clientHeight, verh = W / H;
    var bw = Math.min(c.b * 0.93, c.h * 0.93 * verh), bh = bw / verh;
    function klem(x, a, b) { return a > b ? (a + b) / 2 : Math.max(a, Math.min(b, x)); }
    if (!ingezoomd) {
      var speel = c.b * 0.93 - bw, u = c.b / 2 + (pan - 0.5) * speel;
      naar = { u: u, v: bh / 2 + (c.h - bh) * 0.6, bw: bw, z: c.focus, ex: ((pan - 0.5) * Math.min(1, speel / c.b * 2) * 0.5 + blik.x) * c.achter / 4.4, ey: blik.y * c.achter / 4.4, ez: 0 };
      return;
    }
    var d = ingezoomd, wr = wereld.getBoundingClientRect(), pr = paneel.getBoundingClientRect(), onder = pr.width > W * 0.8;
    var vw = onder ? W : Math.max(120, pr.left - wr.left), vh = onder ? Math.max(120, pr.top - wr.top) : H;
    var ow = d.vlak[2] * c.b, oh = d.vlak[3] * c.h;
    var s = Math.max(1.15, Math.min(3, vh * 0.6 / (oh * W / bw), vw * 0.6 / (ow * W / bw))), zw = bw / s, zh = zw / verh;
    var ou = (d.vlak[0] + d.vlak[2] / 2) * c.b, ov = (d.vlak[1] + d.vlak[3] / 2) * c.h;
    naar = { u: klem(ou + (W / 2 - vw / 2) * zw / W, zw / 2, c.b - zw / 2), v: klem(ov + (H / 2 - vh / 2) * zw / W, zh / 2, c.h - zh / 2 + (H - vh) / H * zh),
      bw: zw, z: d.diep, ex: (ou - c.cx) / c.f * d.diep * 0.3, ey: 0, ez: -0.45 * c.achter / 4.4 };
  }
  // inzoomen op het voorwerp, in het deel dat het paneel vrij laat
  function zoom(d) {
    var was = ingezoomd; ingezoomd = d || null;
    if (!isFoto()) return;
    fk.classList.toggle('dicht', !!d);
    if (d) $('veeg').hidden = true;
    if (d || was) doelBeeld();
  }
  var punt = new T.Vector3();
  function tekenFoto(t) {
    var pl = D.PLEKKEN[kamer], c = pl.d3, W = wereld.clientWidth, H = wereld.clientHeight;
    if (!naar) return;
    if (!nu || rustig) nu = Object.assign({}, naar);
    else Object.keys(naar).forEach(function (k) { nu[k] += (naar[k] - nu[k]) * 0.08; });
    // heel zacht meebewegen, zodat je de diepte ziet
    var ps = c.achter / 4.4, ex = nu.ex + (rustig || ingezoomd ? 0 : Math.sin(t / 2600) * 0.05 * ps), ey = nu.ey + (rustig || ingezoomd ? 0 : Math.sin(t / 3700) * 0.025 * ps);
    var bh = nu.bw * H / W, x0 = (nu.u - nu.bw / 2 - c.cx) / c.f * nu.z, x1 = (nu.u + nu.bw / 2 - c.cx) / c.f * nu.z;
    var y0 = -(nu.v - bh / 2 - c.cy) / c.f * nu.z, y1 = -(nu.v + bh / 2 - c.cy) / c.f * nu.z, n = 0.05 / (nu.z + nu.ez);
    fcam.position.set(ex, ey, nu.ez); fcam.updateMatrixWorld();
    fcam.projectionMatrix.makePerspective((x0 - ex) * n, (x1 - ex) * n, (y0 - ey) * n, (y1 - ey) * n, 0.05, 40);
    fcam.projectionMatrixInverse.copy(fcam.projectionMatrix).invert();
    renderer.render(ruimtes[pl.id], fcam);
    // de tikpunten volgen de voorwerpen
    var knop = $('punten').children;
    pl.dingen.forEach(function (d, i) {
      var z = d.diep, u = (d.vlak[0] + d.vlak[2] / 2) * c.b, v = (d.vlak[1] + d.vlak[3] / 2) * c.h, b = knop[i];
      punt.set((u - c.cx) / c.f * z, -(v - c.cy) / c.f * z, -z).project(fcam);
      var kw = d.vlak[2] * c.b * W / nu.bw, kh = d.vlak[3] * c.h * W / nu.bw;
      b.style.width = kw + 'px'; b.style.height = kh + 'px';
      b.style.transform = 'translate(' + ((punt.x + 1) / 2 * W - kw / 2) + 'px,' + ((1 - punt.y) / 2 * H - kh / 2) + 'px)';
      b._cx = (punt.x + 1) / 2 * W; b._ty = (1 - punt.y) / 2 * H + kh / 2 + 18;
    });
    // labels die over elkaar vallen schuiven naar beneden
    var rij = Array.prototype.slice.call(knop).filter(function (b) { return b._cx !== undefined; }).sort(function (a, b) { return a._cx - b._cx; }), gezet = [];
    rij.forEach(function (b) {
      var s = b.firstChild, w = s.offsetWidth, h = s.offsetHeight + 3, y = b._ty, bots = true;
      while (bots) { bots = false; for (var q = 0; q < gezet.length; q++) if (Math.abs(gezet[q].x - b._cx) < (gezet[q].w + w) / 2 + 4 && Math.abs(gezet[q].y - y) < h) { y = gezet[q].y + h + 0.5; bots = true; } }
      gezet.push({ x: b._cx, w: w, y: y }); s.style.transform = y > b._ty + 0.5 ? 'translate(-50%,' + Math.round(y - b._ty) + 'px)' : '';
    });
  }
  $('punten').onclick = function (e) { var b = e.target.closest('button'); if (b) openDing(b.dataset.d); };
  // slepen: rondkijken
  var sleep = null, gesleept = false;
  fk.addEventListener('pointerdown', function (e) { if (e.button || ingezoomd) return; sleep = { x: e.clientX, y: e.clientY, pan: pan, bx: blik.x, by: blik.y }; gesleept = false; $('veeg').hidden = true; });
  window.addEventListener('pointermove', function (e) {
    if (!sleep || ingezoomd) return;
    var dx = e.clientX - sleep.x, dy = e.clientY - sleep.y;
    if (Math.hypot(dx, dy) > 8) gesleept = true;
    if (!gesleept) return;
    var c = D.PLEKKEN[kamer].d3, W = wereld.clientWidth, H = wereld.clientHeight, speel = c.b * 0.93 - Math.min(c.b * 0.93, c.h * 0.93 * W / H);
    if (speel > 60) pan = Math.max(0, Math.min(1, sleep.pan - dx * (c.h * 0.93 / H) / speel));
    else blik.x = Math.max(-0.35, Math.min(0.35, sleep.bx - dx / W * 0.9));
    blik.y = Math.max(-0.12, Math.min(0.18, sleep.by + dy / H * 0.5));
    doelBeeld();
  });
  ['pointerup', 'pointercancel'].forEach(function (s) { window.addEventListener(s, function () { if (sleep && !ingezoomd) { pan = 0.5; blik.x = blik.y = 0; doelBeeld(); } sleep = null; }); });
  fk.addEventListener('click', function (e) { if (gesleept) { e.stopPropagation(); e.preventDefault(); gesleept = false; } }, true);

  // ---- paneel
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toon(h, breed) { kijk = null; zoom(null); paneel.onclick = null; paneel.oninput = null; paneel.onchange = null; paneel.innerHTML = h + (h.indexOf('data-geen-sluit') < 0 ? '<div class="rij"><button class="stil" id="sluit">Sluiten</button></div>' : ''); paneel.className = 'paneel' + (breed ? ' breed' : ''); paneel.hidden = false; paneel.scrollTop = 0; var s = $('sluit'); if (s) s.onclick = sluit; }
  function sluit() { paneel.hidden = true; kijk = null; zoom(null); }
  var meldTimer;
  function melding(t) { var e = $('melding'); e.textContent = t; e.hidden = false; clearTimeout(meldTimer); meldTimer = setTimeout(function () { e.hidden = true; }, 3500); }
  function fotos() { return Object.keys(DINGEN).filter(function (id) { return S.ding[id] && S.ding[id].klaar && DINGEN[id].eu; }); }
  function update() {
    var n = fotos().length;
    $('voortgang').textContent = "Foto's " + (n < D.MIN ? n + '/' + D.MIN : n);
    $('aantalnoten').textContent = n;
    $('infoknop').classList.toggle('klaar', n >= D.MIN);
    dingen.forEach(function (p) { var r = S.ding[p.userData.id]; p.userData.merk.material.color.set(r && r.klaar ? 0x35c46a : 0x4aa3ff); });
    knoppen();
    if (isFoto()) Array.prototype.forEach.call($('punten').children, function (b) { var r = S.ding[b.dataset.d]; if (r && r.klaar && !b.classList.contains('gehad')) { b.classList.add('gehad'); b.firstChild.insertAdjacentHTML('afterbegin', '&#10003; '); } else if (!(r && r.klaar) && b.classList.contains('gehad')) toonKamer(); });
  }

  function openPraat() {
    var p = D.PLEKKEN[kamer].praat, gevraagd = S.praat[kamer], man = mensen[kamer];
    toon('<h2>' + esc(p.wie) + '</h2><p class="zegt">' + esc(p.zegt) + '</p>' + (gevraagd ? '<p class="jij">' + esc(p.vraag) + '</p><p class="zegt">' + esc(p.antwoord) + '</p>' : '<button class="optie" id="vraag">' + esc(p.vraag) + '</button>'));
    paneel.classList.add('praat'); kijk = { x: man.userData.x, y: 1.55, z: man.userData.z, af: 2.4 }; praatTot = performance.now() + 2600;
    if (!gevraagd) $('vraag').onclick = function () { S.praat[kamer] = 1; bewaar(); openPraat(); };
  }

  // ---- voorwerp onderzoeken
  function richt(id) { var p = dingen.filter(function (x) { return x.userData.id === id; })[0]; kijk = { x: p.userData.x, y: 1.2, z: p.userData.z, af: 1.9 }; paneel.classList.add('praat'); }
  function openDing(id) {
    var d = DINGEN[id], r = S.ding[id] || {};
    var h = '<h2>' + esc(d.naam) + '</h2>' + (d.kiek && !r.klaar ? '<img class="dichtbij" src="' + esc(d.kiek) + '" alt="' + esc(d.naam) + ' van dichtbij">' : '') + '<p>' + esc(d.zie) + '</p>';
    if (r.gok === undefined) {
      h += '<p><b>Wie regelt dit?</b></p><div class="rij" data-geen-sluit><button class="hoofd" data-gok="eu">De EU</button><button class="hoofd nl" data-gok="nl">Nederland</button></div><div class="rij" data-geen-sluit><button class="stil" id="sluit">Later</button></div>';
    } else if (!d.eu) {
      h += '<p class="' + (r.gok === 'nl' ? 'goed' : 'fout') + '">' + (r.gok === 'nl' ? 'Klopt, dit is Nederland.' : 'Nee, dit is Nederland.') + '</p><p class="feit">' + esc(d.uitleg) + '</p><p>Dit hoort niet in je carrousel.</p>';
    } else {
      h += '<p class="' + (r.gok === 'eu' ? 'goed' : 'fout') + '">' + (r.gok === 'eu' ? 'Klopt, hier zit de EU achter.' : 'Toch niet. Hier zit de EU achter.') + '</p>';
      if (!r.klaar) {
        h += '<p><b>Waar zoek je de regel op?</b></p>';
        var keuzes = [['bron', d.bron[0]], ['fout', d.fout[0]]]; if (id.length % 2) keuzes.reverse();
        keuzes.forEach(function (k) { h += '<button class="optie" data-bron="' + k[0] + '">' + esc(k[1]) + '</button>'; });
        if (r.open === 'fout') h += '<p class="feit twijfel"><b>' + esc(d.fout[0]) + ':</b><br>' + esc(d.fout[1]) + '</p><p>Vertrouw je dit? Kijk ook eens bij de andere bron.</p>';
        if (r.open === 'bron') h += '<p class="feit"><b>' + esc(d.bron[0]) + ':</b><br>' + esc(d.bron[1]) + '</p>';
        h += '<div class="rij" data-geen-sluit><button class="stil" id="sluit">Later</button>' + (r.open === 'bron' ? '<button class="hoofd" id="foto">&#128247; Maak de foto</button>' : '') + '</div>';
      } else h += '<p class="feit">' + esc(d.bron[1]) + '<br><em>Bron: ' + esc(d.bron[0]) + '</em></p><img class="polaroid" src="' + esc(r.foto) + '" alt="Jouw foto van ' + esc(d.naam) + '">';
    }
    toon(h); richt(id); if (isFoto()) zoom(d);
    paneel.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      r = S.ding[id] || (S.ding[id] = {});
      if (b.dataset.gok) { r.gok = b.dataset.gok; if (!d.eu) r.klaar = true; }
      else if (b.dataset.bron) { r.open = b.dataset.bron; if (b.dataset.bron === 'fout') r.twijfel = true; }
      else if (b.id === 'foto') { r.foto = kiekje(id); r.klaar = true; flits(); if (fotos().length === D.MIN) melding(D.MIN + " foto's. Je kunt je carrousel maken. Meer mag ook."); }
      else return;
      bewaar(); update(); openDing(id);
      if (b.dataset.bron) paneel.scrollTop = paneel.scrollHeight;
    };
  }
  var rustig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function flits() { if (rustig) return; var f = $('flits'); f.classList.remove('aan'); void f.offsetWidth; f.classList.add('aan'); }
  // foto van het voorwerp, los van het beeldscherm van de student
  function kiekje(id) {
    var img = kiekjes[id];
    if (img && img.complete && img.naturalWidth) {
      var f = document.createElement('canvas'); f.width = 800; f.height = 600; f.getContext('2d').drawImage(img, 0, 0, 800, 600);
      return f.toDataURL('image/jpeg', 0.82);
    }
    var p = dingen.filter(function (x) { return x.userData.id === id; })[0], u = p.userData;
    var c = new T.PerspectiveCamera(38, 4 / 3, 0.1, 40); c.position.set(u.x + 0.22, 1.5, u.z + 2.15); c.lookAt(u.x, 1.2, u.z);
    var oud = new T.Vector2(); renderer.getSize(oud); var pr = renderer.getPixelRatio();
    dingen.forEach(function (x) { x.userData.merk.visible = false; }); renderer.setPixelRatio(1); renderer.setSize(800, 600, false); renderer.render(scene, c);
    var url = canvas.toDataURL('image/jpeg', 0.8);
    renderer.setPixelRatio(pr); renderer.setSize(oud.x, oud.y, false); dingen.forEach(function (x) { x.userData.merk.visible = true; });
    return url;
  }

  // ---- carrousel
  function dia(id) { return S.dia.filter(function (x) { return x.id === id; })[0]; }
  function diaFout(x) {
    var n = DINGEN[x.id].naam;
    if ((x.titel || '').length < 3) return 'Geef "' + n + '" een titel.';
    if ((x.regel || '').length < 20) return 'Leg bij "' + n + '" de EU-regel uit in één zin.';
    if ((x.ik || '').length < 15) return 'Vertel bij "' + n + '" hoe jij dit in je eigen dag merkt.';
    if (!x.bron) return 'Kies bij "' + n + '" je bron.';
    return '';
  }
  function carrouselFout() {
    if (S.dia.length < D.MIN) return 'Kies ' + D.MIN + " foto's voor je carrousel.";
    for (var i = 0; i < S.dia.length; i++) { var f = diaFout(S.dia[i]); if (f) return f; }
    return '';
  }
  function bronnen() { var uit = []; fotos().forEach(function (id) { var b = DINGEN[id].bron[0]; if (uit.indexOf(b) < 0) uit.push(b); }); Object.keys(DINGEN).forEach(function (id) { var r = S.ding[id]; if (r && r.twijfel && uit.indexOf(DINGEN[id].fout[0]) < 0) uit.push(DINGEN[id].fout[0]); }); return uit.sort(); }
  function openCarrousel() {
    var n = fotos();
    if (n.length < D.MIN) return toon('<h2>Je carrousel</h2><p>Je hebt ' + n.length + ' van de ' + D.MIN + " foto's van EU-regels. Zoek verder in je dag.</p>");
    var h = '<h2>Een dag EU in mijn leven</h2><p>Kies ' + D.MIN + ' tot ' + D.MAX + ' foto\'s. Je hebt er nu ' + S.dia.length + ' gekozen. De volgorde waarin je tikt, is de volgorde van je carrousel.</p><button class="stil" data-uitleg="1">Hoe word ik beoordeeld?</button><div class="rol">';
    n.forEach(function (id) { var nr = S.dia.map(function (x) { return x.id; }).indexOf(id); h += '<button data-kies="' + id + '" aria-pressed="' + (nr > -1) + '"' + (nr < 0 && S.dia.length >= D.MAX ? ' disabled' : '') + '><img src="' + esc(S.ding[id].foto) + '" alt=""><span>' + (nr > -1 ? (nr + 1) + '. ' : '') + esc(DINGEN[id].naam) + '</span></button>'; });
    h += '</div>';
    S.dia.forEach(function (x, i) {
      var v = 'd' + i;
      h += '<fieldset data-dia="' + x.id + '"><legend>Dia ' + (i + 1) + ': ' + esc(DINGEN[x.id].naam) + '</legend><img class="polaroid" src="' + esc(x.eigen || S.ding[x.id].foto) + '" alt="">';
      h += '<label class="stil knoplabel">' + (x.eigen ? 'Andere eigen foto' : 'Liever je eigen foto') + '<input type="file" accept="image/*" data-eigen="' + x.id + '" hidden></label>';
      h += '<label for="' + v + 't">Titel</label><input id="' + v + 't" data-v="titel" maxlength="40" value="' + esc(x.titel) + '">';
      h += '<label for="' + v + 'r">De EU-regel in één zin, in je eigen woorden</label><textarea id="' + v + 'r" data-v="regel" rows="2" maxlength="140">' + esc(x.regel) + '</textarea>';
      h += '<label for="' + v + 'i">Zo merk ik dit in mijn dag</label><textarea id="' + v + 'i" data-v="ik" rows="2" maxlength="110">' + esc(x.ik) + '</textarea>';
      h += '<label for="' + v + 'b">Bron</label><select id="' + v + 'b" data-v="bron"><option value="">Waar weet je dit van?</option>' + bronnen().map(function (b) { return '<option' + (x.bron === b ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') + '</select></fieldset>';
    });
    h += '<p id="infomelding" class="fout" role="status"></p><div class="rij" data-geen-sluit><button class="stil" id="sluit">Sluiten</button><button class="hoofd" id="bekijk">Bekijk mijn carrousel</button></div>';
    toon(h, true);
    paneel.oninput = function (e) { var k = e.target.dataset.v; if (!k) return; var x = dia(e.target.closest('fieldset').dataset.dia); x[k] = e.target.value.trim(); bewaar(); };
    paneel.onchange = function (e) {
      var id = e.target.dataset.eigen; if (!id || !e.target.files[0]) return;
      var url = URL.createObjectURL(e.target.files[0]), img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas'); c.width = 800; c.height = 600;
        var s = Math.max(800 / img.width, 600 / img.height), w = img.width * s, hg = img.height * s;
        c.getContext('2d').drawImage(img, (800 - w) / 2, (600 - hg) / 2, w, hg); URL.revokeObjectURL(url);
        var y = paneel.scrollTop; dia(id).eigen = c.toDataURL('image/jpeg', 0.75); bewaar(); openCarrousel(); paneel.scrollTop = y;
      };
      img.onerror = function () { URL.revokeObjectURL(url); $('infomelding').textContent = 'Deze foto kan ik niet lezen. Kies een jpg of png.'; };
      img.src = url;
    };
    paneel.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.uitleg) return openUitleg();
      if (b.dataset.kies) {
        var id = b.dataset.kies, y = paneel.scrollTop;
        if (dia(id)) S.dia = S.dia.filter(function (x) { return x.id !== id; }); else if (S.dia.length < D.MAX) S.dia.push({ id: id });
        bewaar(); openCarrousel(); paneel.scrollTop = y;
      } else if (b.id === 'bekijk') { var f = carrouselFout(); if (f) $('infomelding').textContent = f; else openVoorbeeld(); }
    };
  }

  // ---- dia's tekenen (zelfde beeld voor voorbeeld en pdf)
  function laad(src) { return new Promise(function (ok, nee) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = nee; i.src = src; }); }
  function alinea(k, t, x, y, max, maat, rh, kleur, stijl) {
    k.fillStyle = kleur; k.textAlign = 'left'; k.textBaseline = 'alphabetic'; k.font = (stijl || '') + ' ' + maat + 'px Arial';
    var regel = ''; String(t).split(/\s+/).forEach(function (w) {
      while (k.measureText(w).width > max) { var n = w.length; while (n > 1 && k.measureText(w.slice(0, n)).width > max) n--; if (regel) { k.fillText(regel, x, y); y += rh; regel = ''; } k.fillText(w.slice(0, n), x, y); y += rh; w = w.slice(n); }
      var p = regel ? regel + ' ' + w : w; if (k.measureText(p).width > max && regel) { k.fillText(regel, x, y); y += rh; regel = w; } else regel = p;
    });
    if (regel) { k.fillText(regel, x, y); y += rh; } return y;
  }
  function tekenDia(i) {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1350; var k = c.getContext('2d');
    if (i === 0) {
      k.fillStyle = '#14305f'; k.fillRect(0, 0, 1080, 1350);
      k.fillStyle = '#ffd23f'; k.font = '64px Arial'; k.textAlign = 'center'; for (var s = 0; s < 12; s++) k.fillText('★', 540 + Math.sin(s * Math.PI / 6) * 250, 400 - Math.cos(s * Math.PI / 6) * 250);
      tekst(k, 'Een dag EU', 540, 860, 130, '#ffffff', 960); tekst(k, 'in mijn leven', 540, 1010, 130, '#ffffff', 960); tekst(k, 'door ' + S.naam, 540, 1190, 52, '#ffd23f', 900); tekst(k, 'Swipe verder', 540, 1280, 36, '#c9d4ee');
      return Promise.resolve(c);
    }
    var x = S.dia[i - 1], d = DINGEN[x.id];
    return laad(x.eigen || S.ding[x.id].foto).then(function (img) {
      k.fillStyle = '#ffffff'; k.fillRect(0, 0, 1080, 1350); k.drawImage(img, 0, 0, 1080, 810);
      k.fillStyle = '#ff00e7'; k.fillRect(0, 810, 1080, 12);
      var y = alinea(k, x.titel, 60, 900, 960, 62, 68, '#14305f', 'bold');
      y = alinea(k, x.regel, 60, y + 8, 960, 40, 50, '#14223f');
      alinea(k, 'Ik: ' + x.ik, 60, y + 16, 960, 36, 44, '#1f4a96', 'italic');
      alinea(k, 'Bron: ' + x.bron, 60, 1312, 760, 28, 34, '#52617f');
      k.fillStyle = '#52617f'; k.font = 'bold 30px Arial'; k.textAlign = 'right'; k.fillText(i + ' / ' + S.dia.length, 1020, 1312);
      k.fillStyle = '#14305f'; k.fillRect(820, 30, 230, 64); tekst(k, D.PLEKKEN[d.plek].tijd, 935, 63, 40, '#ffffff');
      return c;
    });
  }
  function alleDias() { return Promise.all(Array.from({ length: S.dia.length + 1 }, function (_, i) { return tekenDia(i); })); }
  function openVoorbeeld() {
    toon('<h2>Jouw carrousel</h2><p>Swipe of schuif opzij. Lees alles na.</p><div class="carrousel" id="carrousel"></div><label for="f-naam">Naam</label><input id="f-naam" maxlength="60" value="' + esc(S.naam) + '"><label for="f-klas">Klas</label><input id="f-klas" maxlength="20" value="' + esc(S.klas) + '"><p id="pdfmelding" role="status"></p><div class="rij" data-geen-sluit><button class="stil" id="terug">Aanpassen</button><button class="hoofd" id="pdf">Download pdf voor Teams</button></div>', true);
    function teken() { alleDias().then(function (l) { var el = $('carrousel'); if (!el) return; el.innerHTML = ''; l.forEach(function (c, i) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', i ? 'Dia ' + i + ': ' + S.dia[i - 1].titel : 'Voorkant'); el.appendChild(c); }); }); }
    teken();
    paneel.onchange = function (e) { if (e.target.id !== 'f-naam' && e.target.id !== 'f-klas') return; S.naam = $('f-naam').value.trim(); S.klas = $('f-klas').value.trim(); bewaar(); teken(); };
    $('terug').onclick = openCarrousel;
    $('pdf').onclick = function () {
      var m = $('pdfmelding'); S.naam = $('f-naam').value.trim(); S.klas = $('f-klas').value.trim(); bewaar();
      var f = !S.naam || !S.klas ? 'Vul je naam en klas in.' : carrouselFout();
      if (f) { m.className = 'fout'; m.textContent = f; return; }
      alleDias().then(maakPdf).then(function () { m.className = 'goed'; m.textContent = 'De pdf staat in je downloads. Lever hem in bij de opdracht in Teams.'; }).catch(function () { m.className = 'fout'; m.textContent = 'De pdf maken lukte niet. Probeer het nog eens.'; });
    };
  }
  function maakPdf(lijst) {
    var d = new window.jspdf.jsPDF({ unit: 'mm', format: [162, 202.5] });
    lijst.forEach(function (c, i) { if (i) d.addPage([162, 202.5]); d.addImage(c.toDataURL('image/jpeg', 0.85), 'JPEG', 0, 0, 162, 202.5); });
    d.addPage('a4'); var y = 18;
    function regels(t, s, stijl) { d.setFont('helvetica', stijl || 'normal'); d.setFontSize(s); d.splitTextToSize(String(t), 178).forEach(function (r) { if (y > 282) { d.addPage('a4'); y = 18; } d.text(r, 16, y); y += s * 0.45; }); }
    function blok(kop, t) { y += 3; regels(kop, 10, 'bold'); regels(t || '(leeg)', 10); }
    regels('Ingeleverd werk: Een dag EU in mijn leven (EU, les 3)', 14, 'bold');
    blok('Student', 'Naam: ' + S.naam + '    Klas: ' + S.klas);
    S.dia.forEach(function (x, i) { blok('Dia ' + (i + 1) + ' [' + x.id + ']: ' + DINGEN[x.id].naam + (x.eigen ? ' (eigen foto)' : ' (foto uit het spel)'), 'Titel: ' + x.titel + '\nEU-regel: ' + x.regel + '\nIn mijn dag: ' + x.ik + '\nBron: ' + x.bron); });
    var gok = Object.keys(DINGEN).filter(function (id) { return S.ding[id] && S.ding[id].gok; });
    blok('EU of Nederland, eerste keuze', gok.map(function (id) { return DINGEN[id].naam + ': ' + (S.ding[id].gok === 'eu' ? 'EU' : 'Nederland') + ((S.ding[id].gok === 'eu') === DINGEN[id].eu ? ' (goed)' : ' (fout)'); }).join('\n'));
    blok('Eerst een twijfelachtige bron geopend bij', gok.filter(function (id) { return S.ding[id].twijfel; }).map(function (id) { return DINGEN[id].naam; }).join(', ') || 'geen');
    d.save('EU-les3-carrousel-' + (S.klas + '-' + S.naam).replace(/[^A-Za-z0-9À-ÿ _-]/g, '').replace(/\s+/g, '-') + '.pdf');
  }

  // ---- kaart, missie, opslaan
  function openKaart() {
    var h = '<h2>Jouw dag</h2><div class="kaart">';
    D.PLEKKEN.forEach(function (p, i) { var nog = p.dingen.filter(function (d) { return !(S.ding[d.id] && S.ding[d.id].klaar); }).length; h += '<button data-k="' + i + '"' + (i === kamer ? ' aria-current="true"' : '') + '><b>' + p.tijd + ' ' + esc(p.naam) + '</b><span>' + (nog ? 'nog ' + nog + ' te onderzoeken' : 'alles onderzocht') + '</span></button>'; });
    toon(h + '</div>', true);
    Array.prototype.forEach.call(paneel.querySelectorAll('[data-k]'), function (b) { b.onclick = function () { naarKamer(+b.dataset.k); }; });
  }
  function openUitleg() {
    toon('<h2>Zo werkt het spel</h2><ol class="uitleg"><li><b>Loop door je dag.</b> Tik op Verder of op Mijn dag om naar een andere plek te gaan.</li><li><b>Tik op een voorwerp of persoon.</b></li><li><b>Beslis: EU of Nederland?</b> Zoek de regel op bij een goede bron.</li><li><b>Maak een foto</b> voor je carrousel. Je maakt ' + D.MIN + ' tot ' + D.MAX + ' foto\'s.</li><li><b>Pas op.</b> Niet alles komt van de EU. Niet iedereen die je spreekt, heeft gelijk.</li><li><b>Carrousel.</b> Klik op Carrousel om je foto\'s te ordenen en teksten te schrijven.</li><li><b>Inleveren.</b> Klik op Mijn werk, vul je naam en klas in en download de pdf. Lever hem in via Teams.</li></ol><h3>Zo word je beoordeeld</h3><p>Je krijgt 0, 1 of 2 punten voor elk onderdeel. Samen maximaal 10 punten.</p><ol class="uitleg"><li><b>Echt EU.</b> De regel komt echt van de EU.</li><li><b>Uitleg.</b> Je legt de regel in één zin uit, in je eigen woorden.</li><li><b>Bron.</b> Je kiest een betrouwbare bron.</li><li><b>Titel en beeld.</b> Ze passen bij de regel en bij elkaar.</li><li><b>Eigen dag.</b> Minstens vijf voorbeelden komen echt uit jouw dag.</li></ol><p>Cijfer = 1 + 0,9 x je punten. Met 10 punten krijg je een 10. Meer dan 7 dia\'s geeft geen extra punten. Kies je eerst EU of Nederland verkeerd? Of open je eerst een twijfelachtige bron? Dat kost geen punten. Je docent kijkt je pdf na.</p>');
  }
  function openMissie() {
    toon('<h2>Een dag EU in mijn leven</h2><p>Je maakt een carrousel voor sociale media: ' + D.MIN + ' tot ' + D.MAX + ' momenten uit een gewone dag waarin de EU meedoet.</p><p><b>Zo werkt het.</b> Loop door je dag. Tik op een voorwerp. Beslis: EU of Nederland? Zoek de regel op bij een goede bron. Maak een foto.</p><p>Pas op: niet alles komt van de EU. Niet iedereen die je spreekt, heeft gelijk.</p><p class="teller">Alle personen in dit spel zijn verzonnen.</p><div class="rij" data-geen-sluit><button class="hoofd" id="start">Start om 07:00</button></div>');
    $('start').onclick = function () { S.missie = true; bewaar(); sluit(); };
  }
  function fotoOk(u) { return typeof u === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u); }
  function openWerk() {
    toon('<h2>Mijn werk</h2><p>Je werk staat alleen in deze browser. Sla het op als bestand, dan kun je later op een andere laptop verder.</p><div class="rij"><button class="stil" id="opslaan">Tussendoor opslaan</button><label class="stil knoplabel" for="laad">Verder gaan<input type="file" id="laad" accept=".json,application/json" hidden></label></div><p id="laadmelding" role="status"></p>');
    $('opslaan').onclick = function () {
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = 'mijn-dag-tussenstand.json';
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    };
    $('laad').onchange = function (e) {
      var f = e.target.files[0], m = $('laadmelding'); if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var o = JSON.parse(r.result); if (!o || !o.ding || !Array.isArray(o.dia)) throw 0;
          Object.keys(o.ding).forEach(function (id) { if (!DINGEN[id] || (o.ding[id].foto && !fotoOk(o.ding[id].foto))) throw 0; });
          o.dia.forEach(function (x) { if (!DINGEN[x.id] || !o.ding[x.id] || !o.ding[x.id].foto || (x.eigen && !fotoOk(x.eigen))) throw 0; });
          S = Object.assign(leeg(), o); bewaar(); update(); m.className = 'goed'; m.textContent = 'Je werk is teruggezet.';
        } catch (x) { m.className = 'fout'; m.textContent = 'Dit bestand kan ik niet lezen. Kies het bestand van Tussendoor opslaan in deze les.'; }
      };
      r.readAsText(f);
    };
  }

  $('kaartknop').onclick = openKaart; $('kamernaam').onclick = openKaart; $('volgende').onclick = function () { naarKamer(kamer + 1); }; $('infoknop').onclick = openCarrousel; $('werkknop').onclick = openWerk; $('uitlegknop').onclick = openUitleg;
  function maat() { var w = wereld.clientWidth, h = wereld.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 72 : 52; cam.updateProjectionMatrix(); }
  window.addEventListener('resize', function () { maat(); if (isFoto()) doelBeeld(); });
  var oog = new T.Vector3(), doel = new T.Vector3(), nuOog = new T.Vector3(), nuDoel = new T.Vector3(), vorigeKamer = -1;
  function loop(t) {
    var smal = cam.aspect < 1, kx = kamer * STAP;
    if (kijk) {
      // op een telefoon staat het paneel onderin, op een laptop rechts: zet het voorwerp in het vrije deel
      var af = kijk.af * (smal ? 1.15 : 1), sx = smal ? 0 : 0.6, zak = smal ? 0.85 : 0.05;
      oog.set(kijk.x + sx, kijk.y + 0.25, kijk.z + af); doel.set(kijk.x + sx, kijk.y - zak, kijk.z);
    } else {
      var a = smal ? 6.3 : 5.2, p = 0.24;
      oog.set(kx + 0.2 + a * Math.sin(yaw) * Math.cos(p), 1.25 + a * Math.sin(p), a * Math.cos(yaw) * Math.cos(p) - 0.5);
      doel.set(kx + 0.2, 1.15, -0.9);
    }
    if (rustig || vorigeKamer !== kamer) { nuOog.copy(oog); nuDoel.copy(doel); vorigeKamer = kamer; }
    else { nuOog.lerp(oog, 0.09); nuDoel.lerp(doel, 0.09); }
    cam.position.copy(nuOog); cam.lookAt(nuDoel);
    zon.position.set(nuDoel.x + 3, 7.5, 5); zon.target.position.set(nuDoel.x, 0, -0.8);
    if (!rustig) {
      mensen.forEach(function (m, j) { var l = m.userData.lijf, s = t / 1000 + j * 1.7, praat = j === kamer && t < praatTot; l.romp.scale.y = 1 + Math.sin(s * 1.8) * 0.008; l.hoofd.rotation.y = Math.sin(s * 0.45) * 0.25; l.armen[1].rotation.x = praat ? -0.55 + Math.sin(s * 6) * 0.22 : 0; l.mond.scale.y = praat ? 1 + Math.abs(Math.sin(s * 11)) * 2.2 : 1; });
      dingen.forEach(function (p, j) { p.userData.merk.rotation.y = t / 620 + j; p.userData.merk.position.y = 1.12 + Math.sin(t / 340 + j) * 0.04; });
    }
    if (isFoto()) tekenFoto(t); else renderer.render(scene, cam); requestAnimationFrame(loop);
  }
  maat(); update(); toonKamer(); if (!S.missie) openMissie(); requestAnimationFrame(loop);
})();
