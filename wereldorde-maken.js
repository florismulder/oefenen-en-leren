/* Naslagwerk (les 2, adres /wereldorde-reisgids) en voorpagina (les 3). Draait in de browser. Niets gaat naar een server. Inleveren als pdf. */
(function () {
  'use strict';
  var soort = document.body.getAttribute('data-soort'), app = document.getElementById('app'), SLEUTEL = 'wo2_' + soort;
  var D = window.WO_DOSSIER;
  var BRONHULP = 'Plak de link, of schrijf: reader, bladzijde 10.';
  var CFG = {
    reisgids: { titel: 'Maak een pagina voor het naslagwerk', velden: [
      { id: 'speler', naam: 'Over welk land gaat je pagina?', keuze: ['Verenigde Staten', 'Rusland', 'China', 'Europese Unie'] },
      { id: 'kop', naam: 'Kop', max: 60, hulp: 'Maak nieuwsgierig. Bijvoorbeeld een vraag.' },
      { id: 'f1', naam: 'Feit 1', max: 160, rijen: 2, hulp: 'Wie heeft het voor het zeggen?' }, { id: 'b1', naam: 'Bron van feit 1', max: 300, hulp: BRONHULP },
      { id: 'f2', naam: 'Feit 2', max: 160, rijen: 2, hulp: 'Waar verdient het land aan, of waar is het sterk in?' }, { id: 'b2', naam: 'Bron van feit 2', max: 300 },
      { id: 'f3', naam: 'Feit 3', max: 160, rijen: 2, hulp: 'Wat verraste jullie?' }, { id: 'b3', naam: 'Bron van feit 3', max: 300 },
      { id: 'tekst', naam: 'Wat wil dit land nu?', max: 500, rijen: 6, hulp: 'Schrijf in je eigen woorden. Noem wat het land wil en wat het daarvoor doet.' }] },
    voorpagina: { titel: 'Maak een voorpagina die klopt', velden: [
      { id: 'kop', naam: 'Kop', woorden: 8, max: 70, hulp: 'Gebruik alleen iets wat zeker is.' },
      { id: 'z1', naam: 'Zin 1: wat is zeker?', max: 160, rijen: 2, hulp: 'Gebruik een feit uit het dossier.' },
      { id: 'z2', naam: 'Zin 2: wie zegt wat?', max: 200, rijen: 3, hulp: 'Laat twee kanten zien. Begin met: Volgens ...' },
      { id: 'z3', naam: 'Zin 3: wat weten we nog niet?', max: 160, rijen: 2, hulp: 'Begin met: Het is nog niet bekend ...' },
      { id: 'bron', naam: 'Welke berichten heb je gebruikt?', max: 120, hulp: 'Bijvoorbeeld: bericht 1, AP. Noem er minstens twee.' }] }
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
  function plek(b) { b = (b || '').trim().toLowerCase(); var m = b.match(/^(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+(?:\.[a-z0-9-]+)+)/); return m ? m[1] : b.split(/[,\s]/)[0]; }
  function teller(v) { if (v.keuze) return ''; return v.woorden ? woorden(S[v.id]) + ' van ' + v.woorden + ' woorden' : (S[v.id] || '').length + ' van ' + max(v) + ' tekens'; }

  function veld(v) {
    var w = S[v.id] || '', in_;
    if (v.keuze) in_ = '<select id="' + v.id + '"><option value="">Kies</option>' + v.keuze.map(function (o) { return '<option' + (o === w ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select>';
    else if (v.rijen) in_ = '<textarea id="' + v.id + '" rows="' + v.rijen + '" maxlength="' + max(v) + '">' + esc(w) + '</textarea>';
    else in_ = '<input id="' + v.id + '" maxlength="' + max(v) + '" value="' + esc(w) + '">';
    return '<div class="veld"><label for="' + v.id + '">' + v.naam + '<span id="n_' + v.id + '">' + teller(v) + '</span></label>' + in_ + (v.hulp ? '<small>' + v.hulp + '</small>' : '') + '</div>';
  }
  function t(id, leeg) { return S[id] ? esc(S[id]) : '<span class="leeg">' + leeg + '</span>'; }
  function foto() {
    var b = S.foto ? '<img src="' + S.foto + '" alt="' + esc(S.bij) + '">' : '<div class="geen">Hier komt je foto</div>';
    return '<figure>' + b + '<figcaption>' + t('bij', 'Bijschrift') + '<br>Bron: ' + t('site', 'website') + ', ' + t('link', 'link') + '</figcaption></figure>';
  }
  function blad() {
    if (soort === 'reisgids') return '<p class="rubriek">Naslagwerk | ' + t('speler', 'Land') + '</p><h2>' + t('kop', 'Je kop') + '</h2>' + (S.foto ? foto() : '') +
      [1, 2, 3].map(function (i) { return '<div class="kader"><b>Feit ' + i + '</b><br>' + t('f' + i, 'Je feit') + '<br><small>Bron: ' + t('b' + i, 'je bron') + '</small></div>'; }).join('') + '<h3>Wat wil dit land nu?</h3><p>' + t('tekst', 'Je tekst') + '</p>';
    return '<p class="rubriek">' + D.titel + '</p><h2>' + t('kop', 'Je kop') + '</h2>' + foto() + '<p>' + t('z1', 'Zin 1') + ' ' + t('z2', 'Zin 2') + ' ' + t('z3', 'Zin 3') + '</p><p><small>Bronnen: ' + t('bron', 'je berichten') + '</small></p>';
  }
  function eisen() {
    var vol = function (ids) { return ids.every(function (i) { return (S[i] || '').trim(); }); };
    if (soort === 'reisgids') {
      var p = ['b1', 'b2', 'b3'].map(function (i) { return plek(S[i]); }).filter(Boolean);
      var l = [['Land gekozen en kop geschreven', vol(['speler', 'kop'])], ['Drie feiten met elk een bron', vol(['f1', 'f2', 'f3', 'b1', 'b2', 'b3'])], ['Minstens twee verschillende bronnen', p.some(function (x) { return x !== p[0]; })], ['Tekst: wat wil dit land nu?', vol(['tekst'])]];
      return S.foto ? l.concat([['Extra foto: bijschrift, website en link', vol(['bij', 'site', 'link'])]]) : l;
    }
    return [['Kop van maximaal acht woorden', vol(['kop']) && woorden(S.kop) <= 8], ['Drie zinnen geschreven', vol(['z1', 'z2', 'z3'])], ['Gebruikte berichten genoemd', vol(['bron'])], ['Foto met bijschrift, website en link', !!S.foto && vol(['bij', 'site', 'link'])]];
  }
  function ververs() {
    VELDEN.forEach(function (v) { if (!v.keuze) $('n_' + v.id).textContent = teller(v); });
    $('blad').innerHTML = blad();
    var e = eisen();
    $('check').innerHTML = e.map(function (r) { return '<li class="' + (r[1] ? 'ok' : '') + '">' + r[0] + '</li>'; }).join('');
    $('pdf').disabled = !e.every(function (r) { return r[1]; });
    document.title = soort === 'reisgids' ? 'Naslagwerk ' + (S.speler || '') : 'Voorpagina';
    bewaar();
  }
  function lijst(l) { return '<ol class="stappen">' + l.map(function (x) { return '<li><b>' + x[0] + '</b> ' + x[1] + '</li>'; }).join('') + '</ol>'; }
  function dossier(open) {
    return '<details class="dossier"' + (open ? ' open' : '') + '><summary>Het dossier: vijf berichten</summary><p>' + D.uitleg + '</p><ol>' + D.berichten.map(function (b) { return '<li>' + b.zin + '<br><small>' + b.bron + ', ' + b.datum + '. <b>' + ['Feit', 'Mening', 'Onbekend'][b.goed] + '</b></small></li>'; }).join('') + '</ol></details>';
  }
  function start() {
    var R = soort === 'reisgids';
    app.innerHTML = '<h1>' + CFG.titel + '</h1><p class="intro">' + (R ? 'Een naslagwerk is een boek of site waarin je dingen opzoekt. Jullie maken één pagina over een land dat veel macht heeft. Iemand die niets weet, snapt het land na het lezen.' : 'Jullie zijn de redactie van een krant. Jullie schrijven over een conflict waarin twee landen elkaar tegenspreken. De lezer moet meteen zien wat zeker is en wat niet.') + '</p>' +
      '<p><b>23 minuten. Je werkt in tweetallen.</b></p><div class="twee"><div><h2>Dit ga je doen</h2>' +
      lijst(R ? [['Kies een land.', 'De VS, Rusland, China of de Europese Unie. Andere tweetallen mogen hetzelfde land kiezen.'], ['Zoek drie feiten.', 'Gebruik de reader en minstens één andere bron.'], ['Schrijf bij elk feit de bron.', 'Zo kan iedereen het controleren.'], ['Schrijf een korte tekst.', 'Wat wil dit land nu en wat doet het daarvoor?'], ['Lever in.', 'Bewaar je pagina als pdf en zet hem in Teams, in de map Naslagwerk.']]
        : [['Lees het dossier.', 'Dat zijn de vijf berichten uit het bronnenspel.'], ['Kies je kop.', 'Gebruik alleen iets wat zeker is.'], ['Schrijf drie zinnen.', 'Wat is zeker, wie zegt wat en wat weten we nog niet?'], ['Zoek een foto.', 'Noem de website en de link.'], ['Lever in.', 'Bewaar je voorpagina als pdf en zet hem in Teams, in de map Voorpagina.']]) + '</div><div><h2>' + (R ? 'Wat is een goede bron?' : 'Let op') + '</h2><ul class="stappen">' +
      (R ? '<li>Je ziet wie het schreef en wanneer.</li><li>Bijvoorbeeld de reader, nos.nl of europa.eu.</li><li>Google is geen bron. Noem de site waar je het las.</li><li>Een antwoord van een chatbot is geen bron. Zoek op waar het vandaan komt.</li></ul><div class="uitleg"><p><b>Voorbeeld van een feit met bron</b></p><p>Japan heeft geen president, maar een keizer en een premier.<br>Bron: de site van de Japanse regering.</p></div><p><b>Snel klaar?</b> Zoek dan een foto bij je pagina. Dat is extra.</p>'
        : '<li>Verzin niets.</li><li>Zegt één kant iets? Schrijf er dan bij wie het zegt.</li><li>Een mening mag erin, als je zegt van wie die is.</li><li>Schrijf met respect. Misschien kent iemand in je klas dit conflict van dichtbij.</li></ul>') + '</div></div>' +
      '<div class="voet"><button class="hoofd" id="begin">Start</button></div>';
  }
  function teken() {
    if (!S.begonnen) return start();
    app.innerHTML = '<h1>' + CFG.titel + '</h1><p class="hint">Werk in tweetallen. Schrijf geen namen op je pagina. Verzin geen feiten.</p>' + (D && soort === 'voorpagina' ? dossier(true) : '') + '<div class="maak"><div class="invul">' + CFG.velden.map(veld).join('') +
      (soort === 'reisgids' ? '<h2>Extra: een foto</h2><p>Alleen als je tijd over hebt.</p>' : '') + '<div class="veld"><label for="bestand">Foto</label><input type="file" id="bestand" accept="image/*"></div>' + FOTO.map(veld).join('') +
      '</div><div><div class="blad" id="blad"></div><ul class="check" id="check"></ul></div></div><div class="voet"><button id="uitleg">Lees de uitleg</button><button id="wis">Opnieuw beginnen</button><button class="hoofd" id="pdf">Bewaar als pdf</button></div>';
    ververs();
  }
  app.addEventListener('input', function (e) {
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
