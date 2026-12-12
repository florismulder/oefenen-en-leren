/* Reisgids en voorpagina. Draait in de browser. Niets gaat naar een server. Inleveren als pdf. */
(function () {
  'use strict';
  var soort = document.body.getAttribute('data-soort'), app = document.getElementById('app'), SLEUTEL = 'wo_' + soort;
  var SPELERS = ['Verenigde Staten', 'Rusland', 'China', 'Europa'];
  var TYPES = { 'Wie heeft het voor het zeggen?': 'Hoe werkt het op papier en hoe gaat het in het echt?', 'Wat wil het land?': 'Wat wil het politiek, wat wil het met geld en welke macht heeft het?', 'Nieuws uit dit land': 'Hoe vrij is de pers en welke bron gebruik je?', 'De leider': 'Wie is de leider en wat mag die persoon?' };
  var CFG = {
    reisgids: { titel: 'Maak je pagina voor de reisgids', velden: [
      { id: 'speler', naam: 'Speler', keuze: SPELERS }, { id: 'type', naam: 'Paginatype', keuze: Object.keys(TYPES) },
      { id: 'kop', naam: 'Kop', max: 40 }, { id: 'intro', naam: 'Intro', max: 150, rijen: 3 }, { id: 'tekst', naam: 'Hoofdtekst', max: 600, rijen: 8 }, { id: 'kader', naam: 'Kader: wist je dat', max: 200, rijen: 3 }] },
    voorpagina: { titel: 'Maak de voorpagina van jouw land', velden: [
      { id: 'land', naam: 'Van welk land zijn jullie de redactie?', max: 30 }, { id: 'kop', naam: 'Kop', woorden: 8, max: 70 },
      { id: 'z1', naam: 'Zin 1: wat gebeurde er?', max: 160, rijen: 2, hulp: 'Begin met: Gisteren, Deze week of Op (datum).' },
      { id: 'z2', naam: 'Zin 2: wie zegt dat?', max: 160, rijen: 2, hulp: 'Begin met: Volgens ...' },
      { id: 'z3', naam: 'Zin 3: wat vindt jouw land?', max: 160, rijen: 2, hulp: 'Begin met: Voor ons land betekent dit ...' }] }
  }[soort];
  var FOTO = [{ id: 'bij', naam: 'Bijschrift bij de foto', max: 80 }, { id: 'site', naam: 'Website van de foto', max: 60 }, { id: 'link', naam: 'Link naar de foto', max: 300, hulp: 'Gebruik een foto met een vrije licentie. Geen herkenbare privépersonen.' }];
  var VELDEN = CFG.velden.concat(FOTO);
  var S = lees() || {};

  function lees() { try { return JSON.parse(localStorage.getItem(SLEUTEL)); } catch (e) { return null; } }
  function bewaar() { try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function woorden(s) { return (s || '').trim().split(/\s+/).filter(Boolean).length; }
  function max(v) { return v.id === 'tekst' && S.type === 'De leider' ? 400 : v.max; }
  function teller(v) { if (v.keuze) return ''; return v.woorden ? woorden(S[v.id]) + ' van ' + v.woorden + ' woorden' : (S[v.id] || '').length + ' van ' + max(v) + ' tekens'; }

  function veld(v) {
    var w = S[v.id] || '', in_;
    if (v.keuze) in_ = '<select id="' + v.id + '"><option value="">Kies</option>' + v.keuze.map(function (o) { return '<option' + (o === w ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select>';
    else if (v.rijen) in_ = '<textarea id="' + v.id + '" rows="' + v.rijen + '" maxlength="' + max(v) + '">' + esc(w) + '</textarea>';
    else in_ = '<input id="' + v.id + '" maxlength="' + max(v) + '" value="' + esc(w) + '">';
    return '<div class="veld"><label for="' + v.id + '">' + v.naam + '<span id="n_' + v.id + '">' + teller(v) + '</span></label>' + in_ + (v.hulp ? '<small>' + v.hulp + '</small>' : '') + (v.id === 'type' ? '<small id="vraag">' + (TYPES[w] || '') + '</small>' : '') + '</div>';
  }
  function t(id, leeg) { return S[id] ? esc(S[id]) : '<span class="leeg">' + leeg + '</span>'; }
  function foto() {
    var b = S.foto ? '<img src="' + S.foto + '" alt="' + esc(S.bij) + '">' : '<div class="geen">Hier komt je foto</div>';
    return '<figure>' + b + '<figcaption>' + t('bij', 'Bijschrift') + '<br>Bron: ' + t('site', 'website') + ', ' + t('link', 'link') + '</figcaption></figure>';
  }
  function blad() {
    if (soort === 'reisgids') return '<p class="rubriek">' + t('speler', 'Speler') + ' | ' + t('type', 'Paginatype') + '</p><h2>' + t('kop', 'Je kop') + '</h2><p class="intro">' + t('intro', 'Je intro') + '</p>' + foto() + '<p>' + t('tekst', 'Je hoofdtekst') + '</p><div class="kader"><b>Wist je dat</b><br>' + t('kader', 'Je kader') + '</div>';
    return '<p class="rubriek">De krant van ' + t('land', 'jouw land') + '</p><h2>' + t('kop', 'Je kop') + '</h2>' + foto() + '<p>' + t('z1', 'Zin 1') + ' ' + t('z2', 'Zin 2') + ' ' + t('z3', 'Zin 3') + '</p>';
  }
  function eisen() {
    var vol = function (ids) { return ids.every(function (i) { return (S[i] || '').trim(); }); };
    var l = soort === 'reisgids' ? [['Speler en paginatype gekozen', vol(['speler', 'type'])], ['Kop, intro, hoofdtekst en kader gevuld', vol(['kop', 'intro', 'tekst', 'kader']) && (S.tekst || '').length <= max({ id: 'tekst', max: 600 })]]
      : [['Land ingevuld', vol(['land'])], ['Kop van maximaal acht woorden', vol(['kop']) && woorden(S.kop) <= 8], ['Drie zinnen geschreven', vol(['z1', 'z2', 'z3'])]];
    return l.concat([['Foto met bijschrift, website en link', !!S.foto && vol(['bij', 'site', 'link'])]]);
  }
  function ververs() {
    VELDEN.forEach(function (v) { if (!v.keuze) $('n_' + v.id).textContent = teller(v); });
    $('blad').innerHTML = blad();
    var e = eisen();
    $('check').innerHTML = e.map(function (r) { return '<li class="' + (r[1] ? 'ok' : '') + '">' + r[0] + '</li>'; }).join('');
    $('pdf').disabled = !e.every(function (r) { return r[1]; });
    document.title = soort === 'reisgids' ? 'Reisgids ' + (S.speler || '') + ' ' + (S.type || '').replace('?', '') : 'Voorpagina ' + (S.land || '');
    bewaar();
  }
  function teken() {
    app.innerHTML = '<h1>' + CFG.titel + '</h1><p class="hint">Werk in tweetallen. Schrijf geen namen op je pagina. Verzin geen feiten.</p><div class="maak"><div class="invul">' + CFG.velden.map(veld).join('') +
      '<div class="veld"><label for="bestand">Foto</label><input type="file" id="bestand" accept="image/*"></div>' + FOTO.map(veld).join('') +
      '</div><div><div class="blad" id="blad"></div><ul class="check" id="check"></ul></div></div><div class="voet"><button id="wis">Opnieuw beginnen</button><button class="hoofd" id="pdf">Bewaar als pdf</button></div>';
    ververs();
  }
  app.addEventListener('input', function (e) {
    var id = e.target.id; if (!id || id === 'bestand') return;
    S[id] = e.target.value;
    if (id === 'type') { $('vraag').textContent = TYPES[S.type] || ''; $('tekst').maxLength = max({ id: 'tekst', max: 600 }); }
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
    if (e.target.id === 'pdf') window.print();
    if (e.target.id === 'wis' && window.confirm('Alles wissen en opnieuw beginnen?')) { S = {}; bewaar(); teken(); }
  });
  teken();
})();
