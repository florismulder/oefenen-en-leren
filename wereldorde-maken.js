/* Voorpagina (les 3). Het naslagwerk staat in wereldorde-naslagwerk.js. Draait in de browser. Niets gaat naar een server. Inleveren als pdf. */
(function () {
  'use strict';
  var soort = document.body.getAttribute('data-soort'), app = document.getElementById('app'), SLEUTEL = 'wo2_' + soort;
  var D = window.WO_DOSSIER;
  var CFG = {
    voorpagina: { titel: 'Maak een voorpagina die klopt', velden: [
      { id: 'kop', naam: 'Kop', woorden: 8, max: 70, hulp: 'Gebruik alleen iets wat zeker is.' },
      { id: 'z1', naam: 'Zin 1: wat is zeker?', max: 160, rijen: 2, hulp: 'Gebruik een feit uit het dossier.' },
      { id: 'z2', naam: 'Zin 2: wie zegt wat?', max: 200, rijen: 3, hulp: 'Laat twee kanten zien. Begin met: Volgens ...' },
      { id: 'z3', naam: 'Zin 3: wat weten we nog niet?', max: 160, rijen: 2, hulp: 'Begin met: Het is nog niet bekend ...' }
      ] }
  }[soort];
  var FOTO = [{ id: 'bij', naam: 'Bijschrift bij de foto', max: 80 }, { id: 'site', naam: 'Website van de foto', max: 60 }, { id: 'link', naam: 'Link naar de foto', max: 300, hulp: 'Gebruik een foto met een vrije licentie. Geen herkenbare privépersonen en geen schokkend beeld.' }];
  var VELDEN = CFG.velden.concat(FOTO);
  var S = lees() || {};

  function lees() { try { return JSON.parse(localStorage.getItem(SLEUTEL)); } catch (e) { return null; } }
  function bewaar() { try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function woorden(s) { return (s || '').trim().split(/\s+/).filter(Boolean).length; }
  function max(v) { return v.max; }
  function teller(v) { if (v.keuze) return ''; return v.woorden ? woorden(S[v.id]) + ' van ' + v.woorden + ' woorden' : (S[v.id] || '').length + ' van ' + max(v) + ' tekens'; }

  function veld(v) {
    var w = S[v.id] || '', in_;
    if (v.keuze) in_ = '<select id="' + v.id + '"><option value="">Kies</option>' + v.keuze.map(function (o) { return '<option' + (o === w ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select>';
    else if (v.rijen) in_ = '<textarea id="' + v.id + '" rows="' + v.rijen + '" maxlength="' + max(v) + '">' + esc(w) + '</textarea>';
    else in_ = '<input id="' + v.id + '" maxlength="' + max(v) + '" value="' + esc(w) + '">';
    return '<div class="veld"><label for="' + v.id + '">' + v.naam + '<span id="n_' + v.id + '">' + teller(v) + '</span></label>' + in_ + (v.hulp ? '<small>' + v.hulp + '</small>' : '') + '</div>';
  }
  function bronlink(b) { return '<a href="' + esc(b.link) + '" target="_blank" rel="noopener">' + b.bron + '</a>, ' + b.datum; }
  function gekozen() { return D.berichten.filter(function (b, i) { return (S.br || []).indexOf(i) >= 0; }); }
  function weblink(id, leeg) { var w = (S[id] || '').trim(); return /^https?:\/\//i.test(w) ? '<a href="' + esc(w) + '" target="_blank" rel="noopener">' + esc(w) + '</a>' : t(id, leeg); }
  function t(id, leeg) { return S[id] ? esc(S[id]) : '<span class="leeg">' + leeg + '</span>'; }
  function foto() {
    var b = S.foto ? '<img src="' + S.foto + '" alt="' + esc(S.bij) + '">' : '<div class="geen">Hier komt je foto</div>';
    return '<figure>' + b + '<figcaption>' + t('bij', 'Bijschrift') + '<br>Bron: ' + t('site', 'website') + ', ' + weblink('link', 'link') + '</figcaption></figure>';
  }
  function blad() {
    return '<p class="rubriek">' + D.titel + '</p><h2>' + t('kop', 'Je kop') + '</h2>' + foto() + '<p>' + t('z1', 'Zin 1') + ' ' + t('z2', 'Zin 2') + ' ' + t('z3', 'Zin 3') + '</p><p><small>Bronnen: ' + (gekozen().length ? gekozen().map(bronlink).join('. ') : '<span class="leeg">je berichten</span>') + '</small></p>';
  }
  function eisen() {
    var vol = function (ids) { return ids.every(function (i) { return (S[i] || '').trim(); }); };
    return [['Kop van maximaal acht woorden', vol(['kop']) && woorden(S.kop) <= 8], ['Drie zinnen geschreven', vol(['z1', 'z2', 'z3'])], ['Minstens twee berichten aangevinkt', gekozen().length >= 2], ['Foto met bijschrift, website en link', !!S.foto && vol(['bij', 'site', 'link'])]];
  }
  function ververs() {
    VELDEN.forEach(function (v) { if (!v.keuze) $('n_' + v.id).textContent = teller(v); });
    $('blad').innerHTML = blad();
    var e = eisen();
    $('check').innerHTML = e.map(function (r) { return '<li class="' + (r[1] ? 'ok' : '') + '">' + r[0] + '</li>'; }).join('');
    $('pdf').disabled = !e.every(function (r) { return r[1]; });
    document.title = 'Voorpagina';
    bewaar();
  }
  function lijst(l) { return '<ol class="stappen">' + l.map(function (x) { return '<li><b>' + x[0] + '</b> ' + x[1] + '</li>'; }).join('') + '</ol>'; }
  function dossier(open) {
    return '<details class="dossier"' + (open ? ' open' : '') + '><summary>Het dossier: vier berichten</summary><p>' + D.uitleg + '</p><ol>' + D.berichten.map(function (b) { return '<li>' + b.zin + '<br><small>' + bronlink(b) + '. <b>' + ['Feit', 'Mening', 'Onbekend'][b.goed] + '</b></small></li>'; }).join('') + '</ol></details>';
  }
  function start() {
    app.innerHTML = '<h1>' + CFG.titel + '</h1><p class="intro">' + 'Jullie zijn de redactie van een krant. Jullie schrijven over een conflict waarin twee landen elkaar tegenspreken. De lezer moet meteen zien wat zeker is en wat niet.' + '</p>' +
      '<p><b>23 minuten. Je werkt in tweetallen.</b></p><div class="twee"><div><h2>Dit ga je doen</h2>' +
      lijst([['Lees het dossier.', 'Dat zijn de vier berichten uit het bronnenspel. Klik op een bron om het hele bericht te lezen.'], ['Kies je kop.', 'Gebruik alleen iets wat zeker is.'], ['Schrijf drie zinnen.', 'Wat is zeker, wie zegt wat en wat weten we nog niet?'], ['Zoek een foto.', 'Noem de website en de link.'], ['Lever in.', 'Bewaar je voorpagina als pdf en zet hem in Teams, in de map Voorpagina.']]) + '</div><div><h2>' + 'Let op' + '</h2><ul class="stappen">' +
      '<li>Verzin niets.</li><li>Zegt één kant iets? Schrijf er dan bij wie het zegt.</li><li>Een mening mag erin, als je zegt van wie die is.</li><li>Schrijf met respect. Misschien kent iemand in je klas dit conflict van dichtbij.</li></ul></div></div>' +
      window.WO_LAPTOP() + '<div class="voet"><button class="hoofd" id="begin">Start</button></div>';
  }
  function teken() {
    if (!S.begonnen) return start();
    app.innerHTML = '<h1>' + CFG.titel + '</h1><p class="hint">Werk in tweetallen. Schrijf geen namen op je pagina. Verzin geen feiten.</p>' + dossier(true) + '<div class="maak"><div class="invul">' + CFG.velden.map(veld).join('') +
      '<fieldset class="vink"><legend>Welke berichten heb je gebruikt? Kies er minstens twee.</legend>' + D.berichten.map(function (b, i) { return '<label><input type="checkbox" data-br="' + i + '"' + ((S.br || []).indexOf(i) >= 0 ? ' checked' : '') + '> Bericht ' + (i + 1) + ': ' + b.bron + '</label>'; }).join('') + '</fieldset>' + '<div class="veld"><label for="bestand">Foto</label><input type="file" id="bestand" accept="image/*"></div>' + FOTO.map(veld).join('') +
      '</div><div><div class="blad" id="blad"></div><ul class="check" id="check"></ul></div></div><div class="voet"><button id="uitleg">Lees de uitleg</button><button id="wis">Opnieuw beginnen</button><button class="hoofd" id="pdf">Bewaar als pdf</button></div>';
    ververs();
  }
  app.addEventListener('input', function (e) {
    var br = e.target.getAttribute('data-br');
    if (br !== null) { S.br = (S.br || []).filter(function (x) { return x !== Number(br); }); if (e.target.checked) S.br.push(Number(br)); return ververs(); }
    var id = e.target.id; if (!id || id === 'bestand') return;
    S[id] = e.target.value;
    ververs();
  });
  app.addEventListener('change', function (e) {
    if (e.target.id !== 'bestand' || !e.target.files[0]) return;
    var img = new Image(), url = URL.createObjectURL(e.target.files[0]);
    img.onload = function () {
      var f = Math.min(1, 1200 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * f); c.height = Math.round(img.height * f);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      S.foto = c.toDataURL('image/jpeg', 0.85); URL.revokeObjectURL(url); ververs();
    };
    img.onerror = function () { window.alert('Deze foto kan niet open. Kies een jpg of png.'); };
    img.src = url;
  });
  app.addEventListener('click', function (e) {
    if (e.target.id === 'begin') { S.begonnen = true; bewaar(); teken(); window.scrollTo(0, 0); }
    if (e.target.id === 'uitleg') { S.begonnen = false; bewaar(); teken(); window.scrollTo(0, 0); }
    if (e.target.id === 'pdf') window.print();
    if (e.target.id === 'wis' && window.confirm('Alles wissen en opnieuw beginnen?')) { S = {}; bewaar(); teken(); }
  });
  teken();
})();
