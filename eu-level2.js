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

  // ---- foto-kamers: elke ruimte is een foto met een dieptekaart. De foto wordt een 3D-vlak, zodat je met slepen rondkijkt.
  var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  var fk = $('fotokamer'), fcam = new T.PerspectiveCamera(50, 1, 0.05, 40), ruimtes = {};
  var rustig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function F(achter, valFar, valNear, mensen) { return { b: 2576, h: 1449, f: 2022, cx: 1288, cy: 700, oog: 1.5, achter: achter, focus: achter * 0.55, dz: [achter, 4, valFar, valNear], mensen: mensen, diep: {}, start: 0.5 }; }
  // vlak = [x, y, breedte, hoogte] als deel van de foto
  var FOTO = {
    pers: F(7, 31, 236, { woordvoerder: [0.43, 0.3, 0.14, 0.36], archief: [0.0, 0.3, 0.25, 0.26] }),
    commissie: F(6, 29, 245, { ambtenaar: [0.42, 0.3, 0.14, 0.36] }),
    parlement: Object.assign(F(9, 28, 243, { hongaar: [0.1, 0.38, 0.12, 0.24], mepvoor: [0.21, 0.38, 0.12, 0.4], meptegen: [0.67, 0.38, 0.12, 0.37], meproaming: [0.76, 0.38, 0.12, 0.27] }), { start: 0.27 }),
    raad: F(8, 36, 240, { nlambtenaar: [0.43, 0.28, 0.14, 0.36] }),
    europeseraad: F(10, 32, 246, { leiders: [0.43, 0.28, 0.14, 0.36] }),
    cafe: F(7, 16, 244, { lobbygroot: [0.22, 0.3, 0.14, 0.5], consument: [0.43, 0.3, 0.14, 0.5], lobbyklein: [0.64, 0.3, 0.14, 0.5] }),
    plein: Object.assign(F(14, 6, 249, { boer: [0.15, 0.3, 0.14, 0.5], vlogger: [0.33, 0.3, 0.14, 0.5], reparateur: [0.53, 0.3, 0.14, 0.5], milieu: [0.73, 0.3, 0.14, 0.5] }), { start: 0.4 }),
    hof: F(10, 42, 248, { rechter: [0.43, 0.31, 0.14, 0.34] })
  };
  function maakRuimte(id) {
    var c = FOTO[id], sc = new T.Scene(), t = new T.TextureLoader().load('/eu-l2-' + id + '.jpg');
    t.generateMipmaps = false; t.minFilter = T.LinearFilter;
    var im = new Image(); im.onload = function () {
      var cv = document.createElement('canvas'), w = 258, h = 145; cv.width = w; cv.height = h; var g = cv.getContext('2d'); g.drawImage(im, 0, 0, w, h);
      var px = g.getImageData(0, 0, w, h).data;
      function zv(v) { return Math.max(0.6, Math.min(c.achter * 1.25, c.dz[0] - (v - c.dz[2]) * (c.dz[0] - c.dz[1]) / (c.dz[3] - c.dz[2]))); }
      function z(i, j) { return zv(px[(Math.min(h - 1, j) * w + Math.min(w - 1, i)) * 4]); }
      var pos = [], idx = [];
      for (var j = 0; j <= h; j++) for (var i = 0; i <= w; i++) { var zz = z(i, j), u = c.b * i / w, v = c.h * j / h; pos.push((u - c.cx) / c.f * zz, -(v - c.cy) / c.f * zz, -zz); }
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var p = y * (w + 1) + x; idx.push(p, p + w + 1, p + 1, p + 1, p + w + 1, p + w + 2); }
      var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
      var mat = new T.ShaderMaterial({ depthTest: false, depthWrite: false, side: T.DoubleSide,
        uniforms: { beeld: { value: t }, f: { value: c.f }, c: { value: new T.Vector2(c.cx, c.cy) }, maat: { value: new T.Vector2(c.b, c.h) } },
        vertexShader: 'varying vec3 w; void main(){ w = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform sampler2D beeld; uniform float f; uniform vec2 c, maat; varying vec3 w; void main(){ vec2 p = c + f * vec2(w.x, -w.y) / -w.z; gl_FragColor = vec4(texture2D(beeld, vec2(p.x / maat.x, 1.0 - p.y / maat.y)).rgb, 1.0); }' });
      var m = new T.Mesh(geo, mat); m.frustumCulled = false; sc.add(m);
      // afstand van elke persoon: uit de dieptekaart, ter hoogte van de borst
      Object.keys(c.mensen).forEach(function (k) {
        var v = c.mensen[k], i = Math.round((v[0] + v[2] / 2) * (w - 1)), j = Math.round((v[1] + v[3] * 0.35) * (h - 1));
        c.diep[k] = Math.max(1.2, z(i, j));
      });
      c.klaar = true;
    }; im.src = '/eu-l2-' + id + '-diepte.png';
    return sc;
  }

  var kamer = 0, nu = null, naar = null, blik = { x: 0, y: 0 }, pan = 0.5, ingezoomd = null;
  function thuis() { var c = huidig(), W = wereld.clientWidth, H = wereld.clientHeight, speel = c.b * 0.93 - Math.min(c.b * 0.93, c.h * 0.93 * W / H); return speel > 60 ? Math.max(0, Math.min(1, 0.5 + (c.start * c.b - c.b / 2) / speel)) : 0.5; }
  function huidig() { return FOTO[D.KAMERS[kamer].id]; }
  function dingen() { var c = huidig(), id = D.KAMERS[kamer].id; return Object.keys(c.mensen).map(function (k) { return { id: k, vlak: c.mensen[k], diep: c.diep[k] || c.focus }; }); }
  function naarKamer(i) {
    kamer = i; sluit(); var id = D.KAMERS[kamer].id; if (!ruimtes[id]) ruimtes[id] = maakRuimte(id);
    pan = thuis(); blik.x = blik.y = 0; nu = null; toonMensen(); doelBeeld(); $('veeg').hidden = false;
  }
  $('vorige').onclick = function () { naarKamer((kamer + D.KAMERS.length - 1) % D.KAMERS.length); };
  $('volgende').onclick = function () { naarKamer((kamer + 1) % D.KAMERS.length); };
  function toonMensen() {
    var ka = D.KAMERS[kamer]; $('kamernaam').textContent = ka.naam;
    $('punten').innerHTML = dingen().map(function (d) {
      if (d.id === 'archief') return '<button class="punt" data-archief="1"><span>Archief</span></button>';
      var m = mens(d.id), kl = klaarMet(d.id), sl = dicht(m);
      return '<button class="punt' + (kl ? ' gehad' : '') + (sl ? ' slot' : '') + '" data-p="' + d.id + '"><span>' + (sl ? '&#128274; ' : kl ? '&#10003; ' : '') + esc(m.kort) + '</span></button>';
    }).join('');
  }
  $('punten').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.archief) openArchief(); else openMens(b.dataset.p); };

  // welk stuk van de foto is in beeld, en waar het oog staat
  function doelBeeld() {
    var c = huidig(), W = wereld.clientWidth, H = wereld.clientHeight, verh = W / H;
    var bw = Math.min(c.b * 0.93, c.h * 0.93 * verh), bh = bw / verh;
    function klem(x, a, b) { return a > b ? (a + b) / 2 : Math.max(a, Math.min(b, x)); }
    if (!ingezoomd) {
      var speel = c.b * 0.93 - bw, u = c.b / 2 + (pan - 0.5) * speel;
      naar = { u: u, v: bh / 2 + (c.h - bh) * 0.6, bw: bw, z: c.focus, ex: ((pan - 0.5) * Math.min(1, speel / c.b * 2) * 0.5 + blik.x) * 0.45, ey: blik.y * 0.45, ez: 0 };
      return;
    }
    var d = ingezoomd, wr = wereld.getBoundingClientRect(), pr = paneel.getBoundingClientRect(), onder = pr.width > W * 0.8;
    var vw = onder ? W : Math.max(120, pr.left - wr.left), vh = onder ? Math.max(120, pr.top - wr.top) : H;
    var ow = d.vlak[2] * c.b, oh = d.vlak[3] * c.h;
    var s = Math.max(1.15, Math.min(2.6, vh * 0.7 / (oh * W / bw), vw * 0.6 / (ow * W / bw))), zw = bw / s, zh = zw / verh;
    var ou = (d.vlak[0] + d.vlak[2] / 2) * c.b, ov = (d.vlak[1] + d.vlak[3] * 0.4) * c.h;
    naar = { u: klem(ou + (W / 2 - vw / 2) * zw / W, zw / 2, c.b - zw / 2), v: klem(ov + (H / 2 - vh / 2) * zw / W, zh / 2, c.h - zh / 2 + (H - vh) / H * zh),
      bw: zw, z: d.diep, ex: 0, ey: 0, ez: 0 };
  }
  function zoom(d) {
    var was = ingezoomd; ingezoomd = d || null;
    fk.classList.toggle('dicht', !!d);
    if (d) $('veeg').hidden = true;
    if (d || was) doelBeeld();
  }
  var punt = new T.Vector3();
  function tekenFoto(t) {
    var c = huidig(), id = D.KAMERS[kamer].id, W = wereld.clientWidth, H = wereld.clientHeight;
    if (!naar) return;
    if (!nu || rustig) nu = Object.assign({}, naar);
    else Object.keys(naar).forEach(function (k) { nu[k] += (naar[k] - nu[k]) * 0.08; });
    var ex = nu.ex, ey = nu.ey;
    var bh = nu.bw * H / W, x0 = (nu.u - nu.bw / 2 - c.cx) / c.f * nu.z, x1 = (nu.u + nu.bw / 2 - c.cx) / c.f * nu.z;
    var y0 = -(nu.v - bh / 2 - c.cy) / c.f * nu.z, y1 = -(nu.v + bh / 2 - c.cy) / c.f * nu.z, n = 0.05 / (nu.z + nu.ez);
    fcam.position.set(ex, ey, nu.ez); fcam.updateMatrixWorld();
    fcam.projectionMatrix.makePerspective((x0 - ex) * n, (x1 - ex) * n, (y0 - ey) * n, (y1 - ey) * n, 0.05, 40);
    fcam.projectionMatrixInverse.copy(fcam.projectionMatrix).invert();
    renderer.render(ruimtes[id], fcam);
    var knop = $('punten').children, lijst = dingen();
    lijst.forEach(function (d, i) {
      var b = knop[i]; if (!b) return;
      b.style.visibility = c.klaar ? '' : 'hidden';
      var z = d.diep, u = (d.vlak[0] + d.vlak[2] / 2) * c.b, v = (d.vlak[1] + d.vlak[3]) * c.h;
      punt.set((u - c.cx) / c.f * z, -(v - c.cy) / c.f * z, -z).project(fcam);
      var kw = d.vlak[2] * c.b * W / nu.bw, kh = d.vlak[3] * c.h * W / nu.bw;
      b.style.width = kw + 'px'; b.style.height = kh + 'px';
      b.style.transform = 'translate(' + ((punt.x + 1) / 2 * W - kw / 2) + 'px,' + ((1 - punt.y) / 2 * H - kh) + 'px)';
      b._cx = (punt.x + 1) / 2 * W; b._ty = (1 - punt.y) / 2 * H + 18;
    });
    var rij = Array.prototype.slice.call(knop).filter(function (b) { return b._cx !== undefined; }).sort(function (a, b) { return a._cx - b._cx; }), gezet = [];
    rij.forEach(function (b) {
      var s = b.firstChild, w = s.offsetWidth, h = s.offsetHeight + 3, y = b._ty, bots = true;
      while (bots) { bots = false; for (var q = 0; q < gezet.length; q++) if (Math.abs(gezet[q].x - b._cx) < (gezet[q].w + w) / 2 + 4 && Math.abs(gezet[q].y - y) < h) { y = gezet[q].y + h + 0.5; bots = true; } }
      gezet.push({ x: b._cx, w: w, y: y }); s.style.transform = y > b._ty + 0.5 ? 'translate(-50%,' + Math.round(y - b._ty) + 'px)' : '';
    });
  }
  // slepen: rondkijken, loslaten brengt de kamer terug naar het midden
  var sleep = null, gesleept = false;
  fk.addEventListener('pointerdown', function (e) { if (e.button || ingezoomd) return; sleep = { x: e.clientX, y: e.clientY, pan: pan, bx: blik.x, by: blik.y }; gesleept = false; $('veeg').hidden = true; });
  window.addEventListener('pointermove', function (e) {
    if (!sleep || ingezoomd) return;
    var dx = e.clientX - sleep.x, dy = e.clientY - sleep.y;
    if (Math.hypot(dx, dy) > 8) gesleept = true;
    if (!gesleept) return;
    var c = huidig(), W = wereld.clientWidth, H = wereld.clientHeight, speel = c.b * 0.93 - Math.min(c.b * 0.93, c.h * 0.93 * W / H);
    if (speel > 60) pan = Math.max(0, Math.min(1, sleep.pan - dx * (c.h * 0.93 / H) / speel));
    else blik.x = Math.max(-0.35, Math.min(0.35, sleep.bx - dx / W * 0.9));
    blik.y = Math.max(-0.12, Math.min(0.18, sleep.by + dy / H * 0.5));
    doelBeeld();
  });
  ['pointerup', 'pointercancel'].forEach(function (s) { window.addEventListener(s, function () { if (sleep && !ingezoomd) { pan = thuis(); blik.x = blik.y = 0; doelBeeld(); } sleep = null; }); });
  fk.addEventListener('click', function (e) { if (gesleept) { e.stopPropagation(); e.preventDefault(); gesleept = false; } }, true);

  // ---- paneel
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toon(h, breed) { zoom(null); paneel.onclick = null; paneel.innerHTML = h + (h.indexOf('id="sluit"') < 0 && h.indexOf('data-geen-sluit') < 0 ? '<div class="rij"><button class="stil" id="sluit">Sluiten</button></div>' : ''); paneel.className = 'paneel' + (breed ? ' breed' : ''); paneel.hidden = false; paneel.scrollTop = 0; var s = $('sluit'); if (s) s.onclick = sluit; }
  function sluit() { paneel.hidden = true; zoom(null); }
  // camera dichtbij de persoon, die praat terwijl jij leest
  function dichtbij(id) { var d = dingen().filter(function (x) { return x.id === id; })[0]; paneel.classList.add('praat'); if (d) zoom(d); }
  function update() {
    $('voortgang').textContent = 'Gesprekken ' + aantal() + '/' + D.MAX;
    $('aantalnoten').textContent = S.noten.length;
    var w = wachtend().length; $('aantalpost').textContent = w; $('aantalpost').hidden = !w;
    $('telefoon').classList.toggle('tril', !!w);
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
    var h = '<h2>Jouw infographic voor de online krant</h2><p>Gebruik alleen wat klopt. Twijfel je? Check het archief in de persruimte.</p><button class="stil" data-uitleg="1">Hoe word ik beoordeeld?</button>';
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
      if (b.dataset.uitleg) { openUitleg(); return; } if (b.dataset.r) S.route.push(b.dataset.r); else if (b.dataset.wis) S.route = [];
      else if (b.id === 'klaar') { var f = infoFout(); if (f) $('infomelding').textContent = f; else openWerk(); return; }
      else return;
      bewaar(); openInfo(); paneel.scrollTop = y;
    };
  }

  // ---- missie, opslaan, pdf
  function openUitleg() {
    toon('<h2>Zo werkt het spel</h2><ol class="uitleg"><li><b>Loop door Brussel.</b> Gebruik de pijlen links en rechts, of sleep om rond te kijken.</li><li><b>Tik op een persoon.</b> Je hebt tijd voor ' + D.MAX + ' gesprekken. Kies zelf met wie.</li><li><b>Kies je vragen.</b> Daarna schrijf je maximaal twee dingen op in je notitieboekje.</li><li><b>Pas op.</b> Niet iedereen vertelt de waarheid. Twijfel je? Check het archief in de persruimte. Dat kost geen gesprek.</li><li><b>Kijk op je telefoon.</b> Daar komen berichten binnen. Antwoord erop.</li><li><b>Na minstens ' + D.MIN + ' gesprekken</b> maak je de infographic. Kies je notities, teken de route van de wet en schrijf wat de lezer ervan merkt.</li><li><b>Inleveren.</b> Klik op Mijn werk. Vul je naam en klas in, download de pdf en lever hem in via Teams.</li></ol><p class="teller">Tussendoor stoppen? Klik op Mijn werk en sla je werk op.</p><h3>Zo word je beoordeeld</h3><p>Je krijgt 5 onderdelen. Elk onderdeel is 0, 1 of 2 punten. Samen is dat maximaal 10 punten.</p><ol class="uitleg"><li><b>Feiten.</b> Alles op je infographic klopt. Je gebruikt geen foute notitie en schrijft zelf geen fouten.</li><li><b>Uitleg.</b> Je legt in je eigen woorden uit waarom de wet er kwam. Minstens twee goede redenen.</li><li><b>Keuzes.</b> Je redenen en je grote cijfer zijn feiten. De stem vóór en de kritische stem gaan echt over deze wet.</li><li><b>Route.</b> Je zet de instellingen in de goede volgorde. Alleen de instellingen die erbij horen.</li><li><b>Journalistiek.</b> Je blijft bij je verhaal, plaatst niets zonder check en antwoordt eerlijk op berichten.</li></ol><p>Cijfer = 1 + 0,9 x je punten. Met 10 punten krijg je een 10. Je docent kijkt je pdf na.</p>');
  }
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

  $('kaartknop').onclick = openKaart; $('kamernaam').onclick = openKaart; $('notenknop').onclick = openNoten; $('telefoon').onclick = openTelefoon; $('infoknop').onclick = openInfo; $('werkknop').onclick = openWerk; $('uitlegknop').onclick = openUitleg;
  function maat() { var w = wereld.clientWidth, h = wereld.clientHeight; renderer.setSize(w, h, false); doelBeeld(); }
  window.addEventListener('resize', maat);
  function loop(t) { tekenFoto(t); requestAnimationFrame(loop); }
  naarKamer(0); maat(); update(); if (!S.missie) openMissie(); requestAnimationFrame(loop);
})();
