/* Kaart van de Koude Oorlog. Drie rondes op een wereldkaart. Geen server nodig. */
(function () {
  'use strict';
  var K = window.KAART, NS = 'http://www.w3.org/2000/svg';
  var app = document.getElementById('app');
  var TOT = { 1: 8, 2: 8, 3: 4 };
  var VB = { w: [0, 0, 1800, 937], e: [880, 238, 200, 104] };
  var EU = [2, 5, 6, 8];
  var S, tick = null, vb = VB.w.slice();
  var MAPSRC = window.KAART_IMG || '/kaart-wereld.jpg', LOGOSRC = window.KAART_LOGO || '/logo-ma.jpg', EUSRC = window.KAART_EU || '/kaart-europa.jpg';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuf(a) { return a.map(function (v) { return [Math.random(), v]; }).sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return x[1]; }); }
  function $(id) { return document.getElementById(id); }
  function mk(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function beste() { try { return Number(localStorage.getItem('kaart_beste')) || 0; } catch (e) { return 0; } }
  function bewaarBeste(n) { try { if (n > beste()) localStorage.setItem('kaart_beste', String(n)); } catch (e) {} }
  function pt(id) { return K.punten.concat(K.bonus).filter(function (p) { return p.id === id; })[0]; }

  function nieuw(gestart) {
    S = { ronde: 1, sel: null, zoom: S ? S.zoom : 'w', score: 0, t0: gestart ? Date.now() : null, gestart: !!gestart, eind: false,
      res: { 1: {}, 2: {}, 3: {} }, open: {}, q: {}, ord: {}, vals: {}, naam: S ? S.naam : '',
      events: shuf(K.punten.map(function (p) { return p.wat; }).concat(K.andereGebeurtenissen)) };
  }
  function gedaan(r) { return Object.keys(S.res[r]).filter(function (k) { return S.res[r][k].klaar; }).length; }
  function klaar(r, id) { return !!(S.res[r][id] && S.res[r][id].klaar); }
  function somRonde(r) { var t = 0; for (var k in S.res[r]) t += S.res[r][k].pts || 0; return t; }
  function ordered(key, n) { if (!S.ord[key]) { var a = []; for (var i = 0; i < n; i++) a.push(i); S.ord[key] = shuf(a); } return S.ord[key]; }

  /* ---------- kaart tekenen ---------- */
  function px() { var m = $('mapbox'); return (m && m.clientWidth) || 900; }
  function ster(cx, cy, R) {
    var p = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); }
    return p.join(' ');
  }
  function pick(id) {
    if (!S.gestart || S.eind) return;
    var bonus = id > 8;
    if (S.ronde === 3 ? !bonus : bonus) return;
    S.sel = id;
    var key = S.ronde + '-' + id;
    if (!S.open[key]) S.open[key] = Date.now();
    draw(); panel();
  }
  function dotFor(layer, p, u) {
    var r = S.ronde, bonus = p.id > 8;
    var done1 = klaar(1, p.id), done2 = klaar(2, p.id), done3 = klaar(3, p.id);
    var cur = bonus ? done3 : (r === 1 ? done1 : done2);
    var cls = 'dot' + (S.sel === p.id ? ' sel' : '') + (bonus ? (done3 ? ' d3' : '') : (done1 ? ' r1' : '') + (cur ? ' d1' : ''));
    var g = mk('g', { 'class': cls, tabindex: 0, role: 'button', 'aria-label': bonus ? 'Bonuspunt ' + (p.id - 8) : 'Punt ' + p.id }, layer);
    if (bonus) {
      mk('polygon', { 'class': 'star', points: ster(p.x, p.y, 15 * u) }, g);
    } else {
      mk('circle', { 'class': 'ring', cx: p.x, cy: p.y, r: 15 * u }, g);
      if (done2) mk('circle', { 'class': 'gold', cx: p.x, cy: p.y, r: 21 * u }, g);
      var t = mk('text', { x: p.x, y: p.y + 5.5 * u, 'text-anchor': 'middle', 'font-size': 16 * u }, g); t.textContent = p.id;
    }
    g.addEventListener('click', function () { pick(p.id); });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(p.id); } });
    if ((!bonus && done1) || (bonus && done3)) {
      var l = mk('text', { 'class': 'lab', x: p.x + p.lab[0] * u, y: p.y + p.lab[1] * u, 'font-size': 15 * u, 'text-anchor': p.lab[2] }, layer); l.textContent = p.plaats;
    }
  }
  function draw() {
    var svg = $('svg'), layer = $('layer'); if (!svg) return;
    svg.setAttribute('viewBox', vb.join(' '));
    if ($('euimg')) $('euimg').style.display = vb[2] < 1000 ? '' : 'none';
    var u = vb[2] / px();
    layer.innerHTML = '';
    K.punten.forEach(function (p) { if (S.zoom === 'e' || EU.indexOf(p.id) < 0) dotFor(layer, p, u); });
    if (S.ronde === 3 || S.eind) K.bonus.forEach(function (p) { dotFor(layer, p, u); });
    if (S.zoom === 'w') {
      var rr = S.ronde === 1 ? 1 : 2;
      var alle = EU.every(function (i) { return klaar(rr, i); });
      var g = mk('g', { 'class': 'dot eu' + (alle ? ' klaar' : ''), tabindex: 0, role: 'button', 'aria-label': 'Vier punten in Europa. Klik om in te zoomen.' }, layer);
      var w = 132 * u, h = 32 * u, cx = 990, cy = 296;
      mk('rect', { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 3 * u }, g);
      var t = mk('text', { x: cx, y: cy + 5.5 * u, 'text-anchor': 'middle', 'font-size': 15 * u }, g); t.textContent = alle ? 'Europa klaar' : 'Europa, zoom in';
      g.addEventListener('click', function () { zoom('e'); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zoom('e'); } });
    }
  }
  function zoom(k) { S.zoom = k; vb = VB[k].slice(); if ($('euimg')) $('euimg').style.display = k === 'e' ? '' : 'none'; $('zw').setAttribute('aria-pressed', k === 'w'); $('ze').setAttribute('aria-pressed', k === 'e'); draw(); }

  /* ---------- tijd en score ---------- */
  function fmt(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function stats() {
    if (!$('time')) return;
    var sec = S.t0 ? Math.floor((Date.now() - S.t0) / 1000) : 0;
    if (S.eind) sec = S.sec;
    $('time').textContent = fmt(sec);
    $('ronde').textContent = S.eind ? 'klaar' : S.ronde + ' van 3';
    $('done').textContent = S.eind ? '' : gedaan(S.ronde) + ' / ' + TOT[S.ronde];
    $('done').parentNode.style.display = S.eind ? 'none' : '';
    $('score').textContent = S.score;
    $('beste').textContent = Math.max(beste(), S.eind ? S.score : 0);
  }
  function punten(r, id, fout) {
    var basis = Math.max(25, 100 - 10 * fout);
    if (r === 3) return Math.max(50, 150 - 15 * fout);
    var sec = (Date.now() - (S.open[r + '-' + id] || Date.now())) / 1000;
    var bonus = Math.round(Math.max(0, Math.min(25, 25 * (60 - sec) / 40)));
    return basis + bonus;
  }
  function gaKlaar(r, id, pts, fout) {
    S.res[r][id] = { klaar: true, pts: pts, fout: fout };
    S.score += pts;
    stats();
  }

  /* ---------- paneel ---------- */
  function opts(list, cur, ph) { return '<option value="">' + ph + '</option>' + list.map(function (v) { return '<option' + (String(v) === String(cur) ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join(''); }
  function msg(t, k) { var m = $('msg'); if (m) { m.textContent = t; m.className = 'msg ' + k; } }
  function shake() { document.querySelectorAll('select.bad, .opt.bad').forEach(function (s) { s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); }); }

  function panel() {
    var P = $('panel'); if (!P) return;
    if (!S.gestart) {
      P.innerHTML = '<h2>Klaar om te beginnen?</h2><p class="intro">Je maakt de kaart van de Koude Oorlog in drie rondes.</p><ul class="rondes"><li><span>Ronde 1</span>Zet bij elk punt de plaats, het jaartal en de gebeurtenis.</li><li><span>Ronde 2</span>Kies waarom het gebeurde en wat het gevolg was.</li><li><span>Ronde 3</span>Wat je nog niet hoorde: nieuwe feitjes.</li></ul><label class="v" for="naam">Je naam<input id="naam" type="text" maxlength="40" autocomplete="name" placeholder="Voornaam en achternaam" value="' + esc(S.naam) + '"></label><p class="tijdmelding"><b>Let op: zodra je op Start drukt, loopt de tijd.</b> Hoe sneller je een punt goed hebt, hoe meer punten je krijgt.</p><button class="go" id="startbtn" type="button">Start en zet de tijd aan</button><p class="hint" style="font-size:14px">Je naam komt in de bestandsnaam van je kaart en je score.</p>';
      var kl = function () { S.naam = $('naam').value.trim(); $('startbtn').disabled = S.naam.length < 2; };
      $('naam').oninput = kl; kl(); $('startbtn').onclick = startNu; return;
    }
    if (S.eind) { resultaat(P); return; }
    var r = S.ronde;
    if (gedaan(r) === TOT[r]) { if (r === 3) { eind(); return; } tussen(P, r); return; }
    if (!S.sel) { kies(P, r); return; }
    var p = pt(S.sel);
    if (r === 1) form1(P, p); else if (r === 2) form2(P, p); else form3(P, p);
  }
  function kies(P, r) {
    var tekst = r === 1 ? 'Klik een cijfer op de kaart. Zet de juiste plaats, het jaartal en de gebeurtenis erbij.'
      : r === 2 ? 'Klik weer een cijfer aan. Nu kies je bij elk punt waarom het gebeurde en wat het gevolg was.'
      : 'Klik een ster aan. Lees de feitjes en beantwoord de vraag. Dit hoorde je nog niet in de les en komt niet in de toets.';
    var titel = r === 1 ? 'Ronde 1: plaats, jaar en gebeurtenis' : r === 2 ? 'Ronde 2: waarom en gevolg' : 'Ronde 3: wat je nog niet hoorde';
    P.innerHTML = '<h2>' + titel + '</h2><p class="hint">' + tekst + '</p>' + (gedaan(1) === 8 ? '<button class="go licht" id="stop">Stop en bekijk je resultaat</button>' : '');
    if ($('stop')) $('stop').onclick = eind;
  }
  function form1(P, p) {
    var v = S.vals[p.id] || {}, d = klaar(1, p.id);
    P.innerHTML = '<h2>Punt ' + p.id + (d ? ' <span style="color:var(--ok)">klaar</span>' : '') + '</h2>' +
      '<label class="v">Plaats<select id="f1"' + (d ? ' disabled' : '') + '>' + opts(K.plaatsen, d ? p.plaats : v.a, 'Kies een plaats') + '</select></label>' +
      '<label class="v">Jaartal<select id="f2"' + (d ? ' disabled' : '') + '>' + opts(K.jaren, d ? p.jaar : v.b, 'Kies een jaartal') + '</select></label>' +
      '<label class="v">Gebeurtenis<select id="f3"' + (d ? ' disabled' : '') + '>' + opts(S.events, d ? p.wat : v.c, 'Kies een gebeurtenis') + '</select></label>' +
      (d ? '' : '<button class="go" id="chk">Controleer</button>') + '<p class="msg" id="msg" aria-live="polite"></p>';
    if (d) { ['f1', 'f2', 'f3'].forEach(function (i) { $(i).className = 'ok'; }); return; }
    ['f1', 'f2', 'f3'].forEach(function (i, n) { $(i).addEventListener('change', function (e) { (S.vals[p.id] = S.vals[p.id] || {})['abc'[n]] = e.target.value; e.target.className = ''; }); });
    $('chk').onclick = function () {
      var a = $('f1').value, b = $('f2').value, c = $('f3').value;
      if (!a || !b || !c) { msg('Vul alle drie de vakjes in.', 'bad'); return; }
      var ok = [a === p.plaats, Number(b) === p.jaar, c === p.wat];
      ['f1', 'f2', 'f3'].forEach(function (i, n) { $(i).className = ok[n] ? 'ok' : 'bad'; });
      var o = S.res[1][p.id] = S.res[1][p.id] || { fout: 0 };
      if (ok.every(Boolean)) {
        var pts = punten(1, p.id, o.fout); gaKlaar(1, p.id, pts, o.fout); draw();
        msg('Goed! +' + pts + ' punten', 'ok'); setTimeout(function () { S.sel = null; draw(); panel(); }, 900);
      } else {
        o.fout++; msg(ok.filter(Boolean).length + ' van 3 goed. Pas de rode vakjes aan.', 'bad'); shake();
      }
    };
  }
  function vraagHtml(key, vr, qs, vraag) {
    var ord = ordered(key, vraag.o.length), h = '<p class="vr">' + esc(vraag.v) + '</p>';
    ord.forEach(function (oi) {
      var bad = qs.bad.indexOf(oi) >= 0, good = qs.ok && qs.sel === oi, ch = qs.sel === oi && !bad;
      h += '<label class="opt' + (good ? ' ok' : '') + (bad ? ' bad' : '') + '"><input type="radio" name="' + key + '" value="' + oi + '"' + (ch || good ? ' checked' : '') + (qs.ok || bad ? ' disabled' : '') + '><span>' + esc(vraag.o[oi]) + '</span></label>';
    });
    return h;
  }
  function qstate(key) { return S.q[key] = S.q[key] || { sel: null, ok: false, bad: [] }; }
  function form2(P, p) {
    var d = klaar(2, p.id), ka = qstate('2-' + p.id + 'a'), kb = qstate('2-' + p.id + 'b');
    P.innerHTML = '<h2>Punt ' + p.id + ', ' + esc(p.plaats) + ' ' + p.jaar + (d ? ' <span style="color:var(--ok)">klaar</span>' : '') + '</h2>' +
      vraagHtml('2-' + p.id + 'a', 'a', ka, p.waarom) + vraagHtml('2-' + p.id + 'b', 'b', kb, p.gevolg) +
      (d ? '' : '<button class="go" id="chk">Controleer</button>') + '<p class="msg" id="msg" aria-live="polite"></p>';
    if (d) return;
    [['a', ka], ['b', kb]].forEach(function (x) {
      document.querySelectorAll('input[name="2-' + p.id + x[0] + '"]').forEach(function (i) { i.onchange = function () { x[1].sel = Number(i.value); }; });
    });
    $('chk').onclick = function () {
      var qs = [[ka, 'a'], [kb, 'b']];
      if (qs.some(function (x) { return !x[0].ok && x[0].sel === null; })) { msg('Beantwoord beide vragen.', 'bad'); return; }
      var o = S.res[2][p.id] = S.res[2][p.id] || { fout: 0 }, fout = false;
      qs.forEach(function (x) { if (x[0].ok) return; if (x[0].sel === 0) x[0].ok = true; else { x[0].bad.push(x[0].sel); x[0].sel = null; fout = true; } });
      if (ka.ok && kb.ok) {
        var pts = punten(2, p.id, o.fout); gaKlaar(2, p.id, pts, o.fout); draw();
        panel(); msg('Goed! +' + pts + ' punten', 'ok'); setTimeout(function () { S.sel = null; draw(); panel(); }, 1100);
      } else { o.fout++; panel(); msg('Nog niet goed. Het rode antwoord valt af. Probeer opnieuw.', 'bad'); shake(); }
    };
  }
  function form3(P, p) {
    var d = klaar(3, p.id), k = qstate('3-' + p.id);
    P.innerHTML = '<span class="tag" style="justify-self:start">Wat je nog niet hoorde</span><h2>' + esc(p.plaats) + ' ' + p.jaar + '</h2>' +
      '<ul class="feiten">' + p.feiten.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
      vraagHtml('3-' + p.id, 'a', k, p) + (d ? '' : '<button class="go" id="chk">Controleer</button>') + '<p class="msg" id="msg" aria-live="polite"></p>';
    if (d) { msg(p.uitleg, 'ok'); return; }
    document.querySelectorAll('input[name="3-' + p.id + '"]').forEach(function (i) { i.onchange = function () { k.sel = Number(i.value); }; });
    $('chk').onclick = function () {
      if (k.sel === null) { msg('Kies een antwoord.', 'bad'); return; }
      var o = S.res[3][p.id] = S.res[3][p.id] || { fout: 0 };
      if (k.sel === 0) {
        k.ok = true; var pts = punten(3, p.id, o.fout); gaKlaar(3, p.id, pts, o.fout); draw(); panel(); msg('Goed! +' + pts + ' punten. ' + p.uitleg, 'ok');
        setTimeout(function () { if (gedaan(3) === TOT[3]) eind(); }, 2200);
      } else { o.fout++; k.bad.push(k.sel); k.sel = null; panel(); msg('Nog niet goed. Probeer opnieuw.', 'bad'); shake(); }
    };
  }
  function tussen(P, r) {
    var volgende = r === 1 ? 'Start ronde 2: waarom en gevolg' : 'Start ronde 3: wat je nog niet hoorde';
    P.innerHTML = '<h2>Ronde ' + r + ' klaar</h2><p class="hint">Je hebt ' + somRonde(r) + ' punten in deze ronde. Totaal: ' + S.score + '.</p>' +
      '<button class="go" id="vol">' + volgende + '</button>' + dlHtml([r]) + '<button class="go licht" id="stop">Stop en bekijk je resultaat</button>';
    $('vol').onclick = function () { S.ronde = r + 1; S.sel = null; zoom('w'); draw(); stats(); panel(); };
    $('stop').onclick = eind;
    dlBind();
  }

  /* ---------- einde en resultaat ---------- */
  function eind() { S.eind = true; S.sec = Math.floor((Date.now() - S.t0) / 1000); S.sel = null; bewaarBeste(S.score); clearInterval(tick); draw(); stats(); panel(); }
  function resultaat(P) {
    var h = '<h2>Je resultaat</h2><p class="hint">Totaal: <b style="color:var(--cream)">' + S.score + '</b> punten in ' + fmt(S.sec) + '. Beste score op deze laptop: ' + Math.max(beste(), S.score) + '.</p>';
    [[1, 'Ronde 1: plaats, jaar en gebeurtenis'], [2, 'Ronde 2: waarom en gevolg'], [3, 'Ronde 3: wat je nog niet hoorde']].forEach(function (x) {
      var r = x[0], lijst = r === 3 ? K.bonus : K.punten;
      if (!gedaan(r)) { h += '<h2 style="font-size:16px;margin-top:6px">' + x[1] + '</h2><p class="hint">Niet gedaan.</p>'; return; }
      h += '<h2 style="font-size:16px;margin-top:6px">' + x[1] + ', ' + somRonde(r) + ' punten</h2>';
      var fouten = lijst.filter(function (p) { return S.res[r][p.id] && S.res[r][p.id].fout > 0; });
      if (!fouten.length) h += '<p class="hint">Alles in één keer goed.</p>';
      fouten.forEach(function (p) {
        var f = S.res[r][p.id].fout, uit = r === 1 ? p.plaats + ', ' + p.jaar + ': ' + p.wat : r === 2 ? p.waarom.o[0] + '. ' + p.gevolg.o[0] + '.' : p.uitleg;
        h += '<div class="rij"><b class="mis">!</b><span>' + esc(p.plaats) + ' ' + p.jaar + '</span><span>' + f + ' fout</span></div><p class="uitleg">' + esc(uit) + '</p>';
      });
    });
    h += dlHtml([1, 2, 3].filter(function (r) { return gedaan(r) === TOT[r]; })) + '<button class="go" id="again">Opnieuw spelen</button>';
    P.innerHTML = h;
    $('again').onclick = function () { nieuw(true); vb = VB.w.slice(); begin(); };
    dlBind();
  }

  /* ---------- download van de kaart ---------- */
  function dlHtml(rondes) {
    var h = '<div class="dl"><p>Gedownload als ' + esc(S.naam) + '.</p>';
    if (gedaan(1) === 8) h += '<button class="go" id="dlk" type="button">Download je kaart (plaatje)</button>';
    rondes.forEach(function (r) { h += '<button class="go" id="dls' + r + '" type="button">Download je score van ronde ' + r + ' (A4)</button>'; });
    return h + '<p>Zet je kaart in Teams in de map De wereld van de Koude Oorlog. Je naam staat in de bestandsnaam.</p><p class="msg" id="dlmsg" aria-live="polite"></p></div>';
  }
  function dlBind() {
    function knop(id, werk) {
      var b = $(id); if (!b) return;
      b.onclick = function () {
        var m = $('dlmsg'), naam = S.naam;
        m.textContent = 'Bezig met maken...'; m.className = 'msg';
        werk(naam, function (ok) { m.textContent = ok ? 'Klaar. Kijk in je downloads.' : 'Het maken lukte niet. Probeer het opnieuw.'; m.className = 'msg ' + (ok ? 'ok' : 'bad'); });
      };
    }
    knop('dlk', maakPng);
    [1, 2, 3].forEach(function (r) { knop('dls' + r, function (naam, done) { maakScore(r, naam, done); }); });
  }
  function bewaar(blob, bestand) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = bestand; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'student'; }
  function regels(x, tekst, breed) {
    var w = String(tekst).split(' '), r = [], l = '';
    w.forEach(function (t) { var n = l ? l + ' ' + t : t; if (x.measureText(n).width > breed && l) { r.push(l); l = t; } else l = n; });
    if (l) r.push(l); return r;
  }
  /* Een pdf van een jpeg-plaatje op een A4 pagina. */
  function pdfVanJpeg(jpg, w, h) {
    var enc = new TextEncoder(), delen = [], pos = 0, off = [];
    function s(t) { var u = enc.encode(t); delen.push(u); pos += u.length; }
    function u8(u) { delen.push(u); pos += u.length; }
    s('%PDF-1.4\n');
    off[1] = pos; s('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    off[2] = pos; s('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
    off[3] = pos; s('3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n');
    off[4] = pos; s('4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + w + ' /Height ' + h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpg.length + ' >>\nstream\n'); u8(jpg); s('\nendstream\nendobj\n');
    var c = 'q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
    off[5] = pos; s('5 0 obj\n<< /Length ' + c.length + ' >>\nstream\n' + c + '\nendstream\nendobj\n');
    var xr = pos; s('xref\n0 6\n0000000000 65535 f \n');
    for (var i = 1; i <= 5; i++) s(String(off[i]).padStart(10, '0') + ' 00000 n \n');
    s('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF');
    return new Blob(delen, { type: 'application/pdf' });
  }
  function maakScore(r, naam, done) {
    var logo = new Image();
    logo.onload = function () {
      try {
        var k = 2.5, W = 794, H = 1123, c = document.createElement('canvas'); c.width = W * k; c.height = H * k;
        var x = c.getContext('2d'); x.scale(k, k); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
        var lijst = r === 3 ? K.bonus : K.punten, titels = { 1: 'Ronde 1: plaats, jaar en gebeurtenis', 2: 'Ronde 2: waarom en gevolg', 3: 'Ronde 3: wat je nog niet hoorde' };
        var totaal = 0; for (var q = 1; q <= r; q++) totaal += somRonde(q);
        x.fillStyle = '#FF00E7'; x.fillRect(0, 0, W, 10); x.fillRect(0, H - 6, W, 6);
        x.drawImage(logo, 40, 34, 44 * logo.width / logo.height, 44);
        x.fillStyle = '#5B5F64'; x.font = '12px Arial'; x.textAlign = 'right'; x.fillText('Oefenen en leren', W - 40, 62);
        x.textAlign = 'left'; x.fillStyle = '#17181A'; x.font = 'bold 30px Arial'; x.fillText('Kaart van de Koude Oorlog', 40, 140);
        x.font = 'bold 18px Arial'; x.fillText(titels[r], 40, 170);
        x.fillRect(40, 182, 60, 4);
        var sec = S.eind ? S.sec : Math.floor((Date.now() - S.t0) / 1000);
        x.font = '14px Arial'; x.fillStyle = '#3A3D41'; x.fillText(naam + '   |   ' + new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }) + '   |   tijd ' + fmt(sec), 40, 212);
        x.fillStyle = '#F3F1EA'; x.fillRect(40, 232, W - 80, 92);
        x.fillStyle = '#17181A'; x.font = 'bold 44px Arial'; x.fillText(String(somRonde(r)), 62, 292);
        x.font = '13px Arial'; x.fillStyle = '#5B5F64'; x.fillText('punten in deze ronde', 62, 311);
        x.font = 'bold 44px Arial'; x.fillStyle = '#17181A'; x.fillText(String(totaal), 420, 292);
        x.font = '13px Arial'; x.fillStyle = '#5B5F64'; x.fillText(r === 1 ? 'totaal' : 'totaal tot en met ronde ' + r, 420, 311);
        var y = 360;
        x.font = 'bold 12px "Courier New"'; x.fillStyle = '#5B5F64'; x.fillText('PUNT', 40, y); x.fillText('PLAATS EN JAAR', 100, y); x.fillText('RESULTAAT', 400, y); x.textAlign = 'right'; x.fillText('PUNTEN', W - 40, y); x.textAlign = 'left';
        x.fillStyle = '#FF00E7'; x.fillRect(40, y + 8, W - 80, 2);
        lijst.forEach(function (p, i) {
          var res = S.res[r][p.id] || {}, ry = y + 38 + i * 34;
          x.fillStyle = '#17181A'; x.font = 'bold 15px Arial'; x.fillText(r === 3 ? '*' : String(p.id), 40, ry); x.fillText(p.plaats + ' ' + p.jaar, 100, ry);
          x.font = '15px Arial'; x.fillStyle = res.fout ? '#B00020' : '#1B7F43'; x.fillText(res.klaar ? (res.fout ? res.fout + ' keer fout' : 'In één keer goed') : 'Niet gedaan', 400, ry);
          x.fillStyle = '#17181A'; x.textAlign = 'right'; x.fillText(String(res.pts || 0), W - 40, ry); x.textAlign = 'left';
          x.fillStyle = '#E4DFD3'; x.fillRect(40, ry + 11, W - 80, 1);
        });
        y = y + 38 + lijst.length * 34 + 36;
        x.fillStyle = '#17181A'; x.font = 'bold 16px Arial'; x.fillText('Dit kun je nog oefenen', 40, y); y += 26;
        var fouten = lijst.filter(function (p) { return S.res[r][p.id] && S.res[r][p.id].fout > 0; });
        x.font = '14px Arial';
        if (!fouten.length) { x.fillStyle = '#3A3D41'; x.fillText('Alles in één keer goed. Mooi gedaan.', 40, y); }
        fouten.forEach(function (p) {
          var uit = r === 1 ? p.plaats + ', ' + p.jaar + ': ' + p.wat : r === 2 ? p.waarom.o[0] + '. ' + p.gevolg.o[0] + '.' : p.uitleg;
          x.font = 'bold 14px Arial'; x.fillStyle = '#17181A'; if (y < 1020) x.fillText(p.plaats + ' ' + p.jaar, 40, y); y += 20;
          x.font = '13px Arial'; x.fillStyle = '#3A3D41';
          regels(x, uit, W - 80).forEach(function (l) { if (y < 1030) x.fillText(l, 40, y); y += 18; }); y += 8;
        });
        x.font = '11px Arial'; x.fillStyle = '#5B5F64'; x.fillText('Kaart: ' + K.bron, 40, H - 30); x.textAlign = 'right'; x.fillText('oefenenenleren.vercel.app', W - 40, H - 30); x.textAlign = 'left';
        c.toBlob(function (jb) {
          if (!jb) { done(false); return; }
          jb.arrayBuffer().then(function (ab) { bewaar(pdfVanJpeg(new Uint8Array(ab), c.width, c.height), 'score-ronde-' + r + '-' + slug(naam) + '.pdf'); done(true); });
        }, 'image/jpeg', 0.92);
      } catch (e) { done(false); }
    };
    logo.onerror = function () { done(false); };
    logo.src = LOGOSRC;
  }
  function maakPng(naam, done) {
    var img = new Image();
    img.onload = function () {
      try {
        var W = 2576, MH = 1342, kop = 190, rij = 50, voet = 70 + K.punten.length * rij + 80, f = W / 1800;
        var c = document.createElement('canvas'); c.width = W; c.height = kop + MH + voet;
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        x.fillStyle = '#FF00E7'; x.fillRect(0, 0, W, 18);
        x.fillStyle = '#17181A'; x.font = 'bold 76px Arial'; x.fillText('Kaart van de Koude Oorlog', 60, 110);
        x.font = '38px Arial'; x.fillText(naam + '  |  ' + new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }), 60, 164);
        x.drawImage(img, 0, kop, W, MH);
        K.punten.forEach(function (p) {
          var cx = p.x * f, cy = kop + p.y * f;
          x.beginPath(); x.arc(cx, cy, 17, 0, 7); x.fillStyle = '#2FB463'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke();
          x.fillStyle = '#fff'; x.font = 'bold 21px Arial'; x.textAlign = 'center'; x.fillText(String(p.id), cx, cy + 7);
          x.textAlign = p.lab[2] === 'end' ? 'right' : 'left'; x.font = 'bold 34px Arial'; x.lineWidth = 8; x.strokeStyle = '#fff'; x.fillStyle = '#17181A';
          var lx = cx + p.lab[0] * f * 1.15, ly = cy + p.lab[1] * f * 1.15 + 8, tx = p.plaats + ' ' + p.jaar;
          x.strokeText(tx, lx, ly); x.fillText(tx, lx, ly);
        });
        x.textAlign = 'left'; x.fillStyle = '#17181A';
        K.punten.forEach(function (p, i) { x.font = 'bold 36px Arial'; x.fillText(p.id + '.  ' + p.plaats + ' ' + p.jaar, 60, kop + MH + 70 + i * rij); x.font = '36px Arial'; x.fillText(p.wat, 560, kop + MH + 70 + i * rij); });
        x.font = '26px Arial'; x.fillStyle = '#5B5F64'; x.fillText('Kaart: ' + K.bron, 60, c.height - 28);
        c.toBlob(function (b) {
          if (!b) { done(false); return; }
          bewaar(b, 'kaart-koude-oorlog-' + slug(naam) + '.png'); done(true);
        }, 'image/png');
      } catch (e) { done(false); }
    };
    img.onerror = function () { done(false); };
    img.src = MAPSRC;
  }

  /* ---------- opbouw van de pagina ---------- */
  function startNu() { if (!S.naam || S.naam.length < 2) return; S.gestart = true; S.t0 = Date.now(); $('mapbox').classList.remove('wacht'); stats(); panel(); clearInterval(tick); tick = setInterval(stats, 1000); }
  function begin() {
    clearInterval(tick);
    app.innerHTML =
      '<div class="bar"><div><span class="tag">Geschiedenis</span><h1>Kaart van de Koude Oorlog</h1></div>' +
      '<div class="stats"><div class="stat"><b id="time">0:00</b><span>Tijd</span></div><div class="stat"><b id="ronde">1 van 3</b><span>Ronde</span></div><div class="stat"><b id="done">0 / 8</b><span>Punten klaar</span></div><div class="stat"><b id="score">0</b><span>Score</span></div><div class="stat"><b id="beste">0</b><span>Beste</span></div></div></div>' +
      '<div class="waarschuw"><b>Gebruik een computer of laptop.</b> Op een telefoon is de kaart te klein en werkt het downloaden niet goed. Pak je laptop erbij voordat je begint.</div>' +
      '<div class="main"><div><div class="mapbox' + (S.gestart ? '' : ' wacht') + '" id="mapbox">' +
      '<svg id="svg" viewBox="0 0 1800 937" role="img" aria-label="Wereldkaart van 1975 met genummerde punten"><image href="' + MAPSRC + '" x="0" y="0" width="1800" height="937"/><image id="euimg" href="' + EUSRC + '" x="879.736" y="237.578" width="200.543" height="104.813" style="display:none"/><g id="layer"></g></svg>' +
      '<div class="tools"><button class="tbtn" id="zw" aria-pressed="true" type="button">Hele wereld</button><button class="tbtn" id="ze" aria-pressed="false" type="button">Zoom op Europa</button></div>' +
      '</div>' +
      '<div class="legenda"><span>Groen: ronde 1 klaar</span><span>Gouden ring: ronde 2 klaar</span><span>Ster: ronde 3</span></div>' +
      '<p class="credit">Kaart: ' + esc(K.bron) + '</p></div><div class="panel" id="panel"></div></div>';
    if (S.gestart) tick = setInterval(stats, 1000);
    $('zw').onclick = function () { zoom('w'); };
    $('ze').onclick = function () { zoom('e'); };
    window.onresize = draw;
    if (window.ResizeObserver) new ResizeObserver(draw).observe($('mapbox'));
    stats(); draw(); panel();
  }
  nieuw(false); begin();
})();
