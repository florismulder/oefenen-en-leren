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
  var DECOR = {
    pers: function (g) { raam(-2.8, 2.1, 1.5, 1.7, g); raam(2.8, 2.1, 1.5, 1.7, g); for (var r = 0; r < 2; r++) for (var i = 0; i < 6; i++) stoel(-2.5 + i, 1.3 + r * 0.9, 0, 0x2f3f63, g); tafelblad(2.6, 0.6, 0, -2, g); vlag(-1.9, -3, g); vlag(1.2, -3, g); },
    commissie: function (g) { raam(-2.6, 1.9, 1.7, 2, g); raam(2.6, 1.9, 1.7, 2, g); tafelblad(4.6, 1, 0, -1.8, g); for (var i = 0; i < 8; i++) stoel(-2.1 + i * 0.6, -2.55, Math.PI, 0x1f3a63, g); for (var v = 0; v < 3; v++) vlag(-1.5 + v * 1.2, -3.1, g); plant(-4, -2.8, g); plant(4, -2.8, g); },
    parlement: function (g) { [2, 2.7, 3.4].forEach(function (r, rij) { for (var i = 0, n = 9 + rij * 3; i < n; i++) { var a = 0.15 + i * (Math.PI - 0.3) / (n - 1), x = Math.cos(a) * r, z = 0.3 - Math.sin(a) * r, rot = Math.atan2(-Math.cos(a), Math.sin(a)); stoel(x, z, rot, 0x1f4a96, g); var t = doos(0.42, 0.06, 0.2, 0x8a5a2b, x - Math.cos(a) * 0.33, 0.66, z + Math.sin(a) * 0.33, g); t.rotation.y = rot; } }); for (var v = 0; v < 8; v++) vlag(-3.9 + v * 1.05, -3.15, g); },
    raad: function (g) { raam(-3, 2, 1.4, 1.8, g); raam(3, 2, 1.4, 1.8, g); var t = cil(1.6, 0.09, new T.MeshLambertMaterial({ map: VLOER.parket }), 0, 0.76, -1.7, g); t.scale.z = 0.6; cil(0.3, 0.72, 0x4a2f1a, 0, 0.36, -1.7, g); for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; stoel(Math.cos(a) * 2, -1.7 + Math.sin(a) * 1.3, Math.atan2(Math.cos(a) * 2, Math.sin(a) * 1.3), 0x2f6b43, g); doos(0.22, 0.1, 0.02, 0xf6f3e8, Math.cos(a) * 1.25, 0.86, -1.7 + Math.sin(a) * 0.72, g); } for (var v = 0; v < 5; v++) vlag(-2.2 + v * 1.05, -3.1, g); },
    europeseraad: function (g) { raam(-2.9, 2, 1.5, 1.9, g); raam(2.9, 2, 1.5, 1.9, g); cil(2.3, 0.02, new T.MeshLambertMaterial({ map: VLOER.tapijt('#8c2f39') }), 0, 0.015, -1.2, g); cil(1.1, 0.08, 0xeee8d8, 0, 0.76, -1.8, g); cil(0.2, 0.72, 0x5b4630, 0, 0.36, -1.8, g); for (var i = 0; i < 6; i++) { var a = i / 6 * Math.PI * 2 + 0.5; stoel(Math.cos(a) * 1.45, -1.8 + Math.sin(a) * 1.2, Math.atan2(Math.cos(a), Math.sin(a)), 0x5b4630, g); } for (var v = 0; v < 7; v++) { cil(0.022, 1.9, 0xc9ccd4, -1.8 + v * 0.6, 0.95, -3.15, g); doos(0.36, 0.24, 0.02, [0xae1c28, 0x1f4a96, 0xffd23f, 0x3d7a4a][v % 4], -1.6 + v * 0.6, 1.75, -3.15, g); } },
    cafe: function (g) { raam(-3, 2.1, 1.3, 1.5, g); raam(3, 2.1, 1.3, 1.5, g); doos(4, 1, 0.55, new T.MeshLambertMaterial({ map: VLOER.parket }), 0, 0.5, -2.5, g); doos(4.2, 0.07, 0.75, 0x2b1d14, 0, 1.04, -2.45, g); [1.5, 2].forEach(function (y) { doos(3.8, 0.05, 0.25, 0x3a2717, 0, y, -3.25, g); for (var i = 0; i < 16; i++) { var x = -1.75 + i * 0.233, c = [0x3d7a4a, 0x8c2f39, 0xc8a24a, 0x6aa0c0][(i + (y > 1.7)) % 4]; cil(0.055, 0.22, c, x, y + 0.14, -3.22, g); cil(0.018, 0.12, c, x, y + 0.3, -3.22, g); } }); [-1.2, 0, 1.2].forEach(function (x) { lamp(x, 2.5, -2.2, g); }); [-2.9, 2.9].forEach(function (x) { cil(0.45, 0.05, 0x2b2b3a, x, 0.75, -0.6, g); cil(0.035, 0.75, 0x2b2b3a, x, 0.37, -0.6, g); cil(0.06, 0.11, 0xffffff, x + 0.1, 0.84, -0.6, g); stoel(x, -1.2, Math.PI, 0x6b4a2f, g); }); },
    plein: function (g) { vlak(9, 4.2, stad, 0, 2.1, -3.38, g); [-3.7, 3.7].forEach(function (x) { cil(0.1, 1.3, 0x5b3a1c, x, 0.65, -2.4, g, 0.16); for (var i = 0; i < 12; i++) bol(0.36, i % 2 ? 0x2f6b43 : 0x45955a, x + (rnd() - 0.5) * 0.9, 1.5 + rnd() * 0.8, -2.4 + (rnd() - 0.5) * 0.6, g); }); cil(1.1, 0.3, 0xb8bcc6, 0, 0.15, -2.3, g); cil(1, 0.06, 0x6ab4e0, 0, 0.3, -2.3, g); cil(0.12, 0.9, 0xb8bcc6, 0, 0.6, -2.3, g); cil(0.4, 0.08, 0xb8bcc6, 0, 1.05, -2.3, g); bol(0.12, 0x6ab4e0, 0, 1.2, -2.3, g); for (var v = 0; v < 2; v++) vlag(-2.2 + v * 3.8, -3.1, g); [-2.4, 2.4].forEach(function (x) { doos(1.1, 0.07, 0.35, 0x8a5a2b, x, 0.45, -1.4, g); doos(1.1, 0.3, 0.05, 0x8a5a2b, x, 0.75, -1.58, g); }); },
    hof: function (g) { tafelblad(3.8, 0.7, 0, -2, g); for (var i = -1; i <= 1; i++) stoel(i * 1.2, -2.7, Math.PI, 0x6b1f2b, g); [-3.4, -2.2, 2.2, 3.4].forEach(function (x) { cil(0.19, 3.4, 0xece7da, x, 1.7, -3, g, 0.23); doos(0.6, 0.14, 0.5, 0xece7da, x, 3.45, -3, g); doos(0.6, 0.14, 0.5, 0xece7da, x, 0.07, -3, g); }); cil(0.03, 0.8, 0xc8a24a, 1.4, 1.2, -1.9, g); doos(0.9, 0.035, 0.035, 0xc8a24a, 1.4, 1.6, -1.9, g); [-0.42, 0.42].forEach(function (d) { cil(0.006, 0.25, 0xc8a24a, 1.4 + d, 1.47, -1.9, g); cil(0.15, 0.025, 0xc8a24a, 1.4 + d, 1.34, -1.9, g); }); }
  };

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

  var STAP = 16, poppen = [];
  D.KAMERS.forEach(function (ka, i) {
    var g = new T.Group(); g.position.x = i * STAP; scene.add(g);
    var buiten = ka.id === 'plein';
    var vloer = { pers: VLOER.tapijt('#46597c'), commissie: VLOER.parket, parlement: VLOER.tapijt('#7d2f3c'), raad: VLOER.tapijt('#5a6b58'), europeseraad: VLOER.parket, cafe: VLOER.parket, plein: VLOER.steen, hof: VLOER.marmer }[ka.id];
    vlak(9.4, 8, herhaal(vloer.clone(), 2.5, 2), 0, 0, 0.4, g, true).rotation.x = -Math.PI / 2;
    var wand = { pers: ['#dfe3ea', '#32466e'], commissie: ['#e8e1d0', '#6b4a2f'], parlement: ['#cfd6e4', '#22365f'], raad: ['#e4e6da', '#4f3b28'], europeseraad: ['#e9dfd0', '#5a2a30'], cafe: ['#a96f4e', '#3a2717'], plein: ['#a9c8ea'], hof: ['#e6e1d5', '#8d8272'] }[ka.id];
    var muur = muurTex(wand[0], wand[1]);
    vlak(9, 4.2, muur, 0, 2.1, -3.4, g, true);
    vlak(9, 4, muurTex(buiten ? '#a9c8ea' : wand[0]), 0, 6.2, -3.4, g, true);
    [-4.5, 4.5].forEach(function (x) { var z = vlak(7, 4.2, muur, x, 2.1, 0.1, g, true); z.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; var b = vlak(7, 4, muurTex(wand[0]), x, 6.2, 0.1, g, true); b.rotation.y = z.rotation.y; });
    if (!buiten) { doos(9, 0.14, 0.14, 0xf2eee4, 0, 4.2, -3.34, g); [-4.44, 4.44].forEach(function (x) { doos(0.14, 0.14, 7, 0xf2eee4, x, 4.2, 0.1, g); }); [-2.2, 2.2].forEach(function (x) { if (ka.id !== 'cafe') lamp(x, 3.5, -1.4, g); }); }
    bord(ka.naam, ka.plaats, g);
    DECOR[ka.id](g);
    var hier = D.MENSEN.filter(function (m) { return m.kamer === ka.id; });
    hier.forEach(function (m, j) {
      var breed = hier.length > 1 ? 4.2 : 0, x = hier.length > 1 ? -breed / 2 + j * breed / (hier.length - 1) : 0, z = j % 2 ? 0.55 : -0.25;
      var p = new T.Group(); p.position.set(x, 0, z); g.add(p); p.scale.setScalar(1.14 + (poppen.length % 3) * 0.035);
      var lijf = persoon(poppen.length, m.jas, p);
      var merk = new T.Mesh(new T.OctahedronGeometry(0.085), new T.MeshBasicMaterial({ color: 0x4aa3ff })); merk.position.set(0, 1.74, 0); p.add(merk);
      p.userData = { id: m.id, merk: merk, lijf: lijf, x: i * STAP + x, z: z, kijk: -x * 0.12 };
      p.rotation.y = p.userData.kijk;
      p.traverse(function (o) { o.userData.pid = m.id; });
      poppen.push(p);
    });
  });

  // ---- camera en tikken
  var gesprekMet = null, praatTot = 0, kamer = 0, yaw = 0, vorigeX = null, startX = 0, startY = 0;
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
  function toon(h, breed) { gesprekMet = null; paneel.onclick = null; paneel.innerHTML = h + (h.indexOf('id="sluit"') < 0 && h.indexOf('data-geen-sluit') < 0 ? '<div class="rij"><button class="stil" id="sluit">Sluiten</button></div>' : ''); paneel.className = 'paneel' + (breed ? ' breed' : ''); paneel.hidden = false; paneel.scrollTop = 0; var s = $('sluit'); if (s) s.onclick = sluit; }
  function sluit() { paneel.hidden = true; gesprekMet = null; }
  // camera dichtbij de persoon, die praat terwijl jij leest
  function dichtbij(id) { gesprekMet = poppen.filter(function (p) { return p.userData.id === id; })[0]; praatTot = performance.now() + 2600; paneel.classList.add('praat'); }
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
      toon(h); dichtbij(id); $('ga').onclick = function () { S.gesprek[id] = { v: [] }; bewaar(); update(); gesprek(m); dichtbij(id); };
      return;
    }
    gesprek(m); dichtbij(id);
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
        bewaar(); update(); gesprek(m); dichtbij(m.id);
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
  var oog = new T.Vector3(), doel = new T.Vector3(), nuOog = new T.Vector3(), nuDoel = new T.Vector3(), vorigeKamer = -1;
  function loop(t) {
    var smal = cam.aspect < 1, kx = kamer * STAP;
    if (gesprekMet) {
      var u = gesprekMet.userData, hoog = 1.36 * gesprekMet.scale.y;
      // op een telefoon staat het gesprek onderin, op een laptop rechts: zet de persoon in het vrije deel
      var af = smal ? 2.5 : 2.3, schuifX = smal ? 0 : 0.75, zak = smal ? 1.05 : 0.12;
      oog.set(u.x + schuifX, hoog + 0.05, u.z + af); doel.set(u.x + schuifX, hoog - zak, u.z);
    } else {
      var a = smal ? 7 : 5.9, p = 0.27;
      oog.set(kx + a * Math.sin(yaw) * Math.cos(p), 1.15 + a * Math.sin(p), a * Math.cos(yaw) * Math.cos(p));
      doel.set(kx, 1.15, -0.5);
    }
    if (rustig || vorigeKamer !== kamer) { nuOog.copy(oog); nuDoel.copy(doel); vorigeKamer = kamer; }
    else { nuOog.lerp(oog, 0.09); nuDoel.lerp(doel, 0.09); }
    cam.position.copy(nuOog); cam.lookAt(nuDoel);
    zon.position.set(nuDoel.x + 3, 7.5, 5); zon.target.position.set(nuDoel.x, 0, -0.8);
    if (!rustig) poppen.forEach(function (pop, j) {
      var u = pop.userData, l = u.lijf, s = t / 1000 + j * 1.7, met = pop === gesprekMet, praat = met && t < praatTot;
      l.romp.scale.y = 1 + Math.sin(s * 1.8) * 0.008;
      l.hoofd.rotation.y = met ? 0 : Math.sin(s * 0.45) * 0.3;
      l.hoofd.rotation.x = praat ? Math.sin(s * 5) * 0.04 : 0;
      pop.rotation.y += ((met ? 0 : u.kijk) - pop.rotation.y) * 0.1;
      l.armen[1].rotation.x = praat ? -0.55 + Math.sin(s * 6) * 0.22 : Math.sin(s * 0.9) * 0.03;
      l.mond.scale.y = praat ? 1 + Math.abs(Math.sin(s * 11)) * 2.2 : 1;
      var knip = (s % 4) < 0.12 ? 0.15 : 1; l.ogen.forEach(function (o) { o[0].scale.y = 0.7 * knip; o[1].scale.y = knip; });
      u.merk.visible = !met; u.merk.rotation.y = s * 1.6; u.merk.position.y = 1.74 + Math.sin(s * 3) * 0.04;
    });
    renderer.render(scene, cam); requestAnimationFrame(loop);
  }
  maat(); update(); if (!S.missie) openMissie(); requestAnimationFrame(loop);
})();
