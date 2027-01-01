/* Naslagwerk (les 2, adres /wereldorde-reisgids): stappenplan voor één pagina over een land. Draait in de browser. Niets gaat naar een server. Inleveren als pdf. */
(function () {
  'use strict';
  var app = document.getElementById('app'), SLEUTEL = 'wo2_naslagwerk';
  var LAND = {
    vs: { n: 'Verenigde Staten', hoe: 'de VS', blz: 10, kort: 'President, Congres en rechters', z2: 'Verenigde Staten economie', z3: 'Trump Verenigde Staten' },
    ru: { n: 'Rusland', hoe: 'Rusland', blz: 11, kort: 'Olie, gas en een groot leger', z2: 'Rusland economie olie gas', z3: 'Rusland Poetin' },
    cn: { n: 'China', hoe: 'China', blz: 11, kort: 'Eén partij, veel techniek', z2: 'China economie chips', z3: 'China Xi Jinping' },
    eu: { n: 'Europese Unie', hoe: 'de EU', blz: 12, kort: '27 landen die samenwerken', z2: 'Europese Unie economie handel', z3: 'Europese Unie Europese Commissie' }
  };
  var STAPPEN = ['Land', 'Feit 1', 'Feit 2', 'Feit 3', 'Tekst', 'Kop', 'Inleveren'];
  var MIN = [1, 5, 5, 4, 4, 1, 3];
  var S = lees() || {};
  var stap = -1;

  function lees() { try { return JSON.parse(localStorage.getItem(SLEUTEL)); } catch (e) { return null; } }
  function bewaar() { try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function v(id) { return (S[id] || '').trim(); }
  function land() { return LAND[S.land]; }
  function plek(b) { b = b.toLowerCase(); var m = b.match(/^(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+(?:\.[a-z0-9-]+)+)/); return m ? m[1] : b.split(/[,\s]/)[0]; }
  function geenBron(b) { return /^(https?:\/\/)?(www\.)?(google\.|bing\.)|\b(google|chatgpt|gemini|copilot|claude|chatbot)\b/i.test(b); }
  function namen() { return [v('naam1'), v('naam2')].filter(Boolean).join(' en '); }
  function bronnen() { return ['b1', 'b2', 'b3'].map(v).filter(Boolean); }
  function twee() { var p = bronnen().map(plek); return p.some(function (x) { return x !== p[0]; }); }
  function feitKlaar(i) { return v('f' + i).length >= 15 && v('b' + i).length >= 4 && !geenBron(v('b' + i)); }
  function ok(i) { return i === 0 ? !!land() : i <= 3 ? feitKlaar(i) : i === 4 ? v('tekst').length >= 60 : i === 5 ? !!v('kop') : eisen().every(function (r) { return r[1]; }); }
  function eisen() {
    var l = [['Land gekozen', ok(0)], ['Drie feiten met elk een bron', ok(1) && ok(2) && ok(3)], ['Minstens twee verschillende bronnen', twee()], ['Tekst: wat wil dit land nu?', ok(4)], ['Kop geschreven', ok(5)], ['Namen ingevuld', !!v('naam1')]];
    return S.foto ? l.concat([['Foto met bijschrift, website en link', !!(v('bij') && v('site') && v('link'))]]) : l;
  }

  function ol(l) { return '<ol class="stappen">' + l.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>'; }
  function zoek(q) {
    return '<div class="zoek">' + [['NOS', 'nos.nl'], ['NU.nl', 'nu.nl']].map(function (s) { return '<a target="_blank" rel="noopener" href="https://www.google.com/search?q=' + encodeURIComponent('site:' + s[1] + ' ' + q) + '">Zoek bij ' + s[0] + '</a>'; }).join('') + '</div>';
  }
  function veld(id, naam, max, rijen, hulp, voorbeeld) {
    var a = ' id="' + id + '" data-v maxlength="' + max + '" placeholder="' + esc(voorbeeld) + '"';
    return '<div class="veld"><label for="' + id + '">' + naam + '<span id="n_' + id + '">' + (S[id] || '').length + ' van ' + max + ' tekens</span></label>' +
      (rijen ? '<textarea rows="' + rijen + '"' + a + '>' + esc(S[id]) + '</textarea>' : '<input' + a + ' value="' + esc(S[id]) + '">') + (hulp ? '<small>' + hulp + '</small>' : '') + '</div>';
  }
  function feitveld(i, bronvb) {
    return veld('f' + i, 'Feit ' + i, 160, 3, 'Eén zin, in je eigen woorden.', '') + '<p class="tip" id="tf' + i + '"></p>' + veld('b' + i, 'Bron van feit ' + i, 300, 0, bronvb, '') + '<p class="tip" id="tb' + i + '"></p>';
  }

  function link(w, leeg) { w = (w || '').trim(); return /^https?:\/\//i.test(w) ? '<a href="' + esc(w) + '" target="_blank" rel="noopener">' + esc(w) + '</a>' : w ? esc(w) : '<span class="leeg">' + leeg + '</span>'; }
  function t(id, leeg) { return v(id) ? esc(v(id)) : '<span class="leeg">' + leeg + '</span>'; }
  function blad() {
    return '<p class="rubriek">Naslagwerk | ' + (land() ? land().n : 'Land') + '</p><h2>' + t('kop', 'Je kop') + '</h2>' +
      (S.foto ? '<figure><img src="' + S.foto + '" alt="' + esc(S.bij) + '"><figcaption>' + t('bij', 'Bijschrift') + '<br>Bron: ' + t('site', 'website') + ', ' + link(S.link, 'link') + '</figcaption></figure>' : '') +
      [1, 2, 3].map(function (i) { return '<div class="kader"><b>Feit ' + i + '</b><br>' + t('f' + i, 'Je feit') + '<br><small>Bron: ' + link(S['b' + i], 'je bron') + '</small></div>'; }).join('') + '<h3>Wat wil ' + (land() ? land().hoe : 'dit land') + ' nu?</h3><p>' + t('tekst', 'Je tekst') + '</p><p><small>Gemaakt door: ' + (namen() ? esc(namen()) : '<span class="leeg">jullie namen</span>') + '</small></p>';
  }

  function naamveld() { return '<h2>Wie maken deze pagina?</h2><div class="twee">' + veld('naam1', 'Naam 1', 60, 0, 'Voornaam en achternaam.', '') + veld('naam2', 'Naam 2', 60, 0, 'Werk je alleen? Laat dit leeg.', '') + '</div><p class="hint">Jullie namen komen alleen op de pdf. Ze blijven op deze laptop.</p>'; }

  function opening() {
    app.innerHTML = '<p class="rubriek">Opdracht les 2 | 23 minuten | tweetallen</p><h1>Maak een pagina voor het naslagwerk</h1>' +
      '<p class="intro">Een naslagwerk is een boek of site waarin je dingen opzoekt. Jullie maken één pagina over een land met veel macht. Iemand die niets weet, snapt het land na het lezen.</p>' +
      '<h2>Dit heb je aan het eind</h2><div class="drie"><div><b>Drie feiten</b><span>Elk feit heeft een bron. Zo kan iedereen het controleren.</span></div><div><b>Eén korte tekst</b><span>Wat wil dit land nu en wat doet het daarvoor?</span></div><div><b>Eén pdf</b><span>Die zet je in Teams, in de map Naslagwerk.</span></div></div>' +
      '<h2>Zo werkt het</h2><p>Je doet zeven kleine stappen. Bij elke stap lees je wat je moet doen. Pak ook de reader erbij. Die staat in Classwork.</p>' + window.WO_LAPTOP() + naamveld() +
      '<div class="voet links"><button class="hoofd" data-stap="0"' + (v('naam1') ? '' : ' disabled') + '>' + (land() ? 'Ga verder' : 'Start met stap 1') + '</button></div>';
  }

  var DOE = [
    function () {
      return ['Kies een land', '<p>Overleg met elkaar. Over welk land willen jullie meer weten? Andere tweetallen mogen hetzelfde land kiezen.</p>',
        '<div class="landen">' + Object.keys(LAND).map(function (k) { return '<button data-land="' + k + '" aria-pressed="' + (S.land === k) + '"><b>' + LAND[k].n + '</b><span>' + LAND[k].kort + '</span></button>'; }).join('') + '</div>'];
    },
    function (l) {
      return ['Feit 1: wie is de baas?', ol(['Open de reader op <b>bladzijde ' + l.blz + '</b>.', 'Zoek ' + l.hoe + '. Lees <b>Op papier</b> en <b>In de praktijk</b>.', 'Kies één ding dat je kunt controleren. Bijvoorbeeld wie er beslist.', 'Doe de reader dicht. Schrijf het op in je eigen woorden.', 'Schrijf bij de bron: reader, bladzijde ' + l.blz + '.']) +
        '<div class="goedfout"><h3>Wat is een feit?</h3><p><b>Geen feit:</b> Japan is een mooi en sterk land. Dat is een mening.</p><p><b>Wel een feit:</b> Japan heeft een keizer en een premier. Dat kun je opzoeken.</p></div>', feitveld(1, 'Schrijf: reader, bladzijde ' + l.blz)];
    },
    function (l) {
      return ['Feit 2: waar is het land sterk in?', ol(['Klik op een knop. Je zoekt dan alleen op die nieuwssite.', 'Kies een bericht over geld, handel of techniek.', 'Kijk <b>wie</b> het schreef en <b>wanneer</b>. Is het ouder dan twee jaar? Zoek dan verder.', 'Zoek in het bericht een getal, een datum of een gebeurtenis.', 'Schrijf het op in je eigen woorden.', 'Kopieer de link van het bericht en plak hem bij de bron.']) + zoek(l.z2) +
        '<p>Niets gevonden? Kijk in de reader op bladzijde ' + l.blz + ' bij <b>Economie</b>. Zoek daarna met een woord dat je daar leest.</p>', feitveld(2, 'Plak de link van het bericht.')];
    },
    function (l) {
      return ['Feit 3: wat is er nieuw?', ol(['Zoek een bericht van de laatste maanden over ' + l.hoe + '.', 'Lees de kop en de eerste drie zinnen. Snap je het? Gebruik dit bericht dan.', 'Vraag jezelf: wat is er gebeurd, waar en wanneer?', 'Schrijf dat op in één zin. Zegt iemand iets? Schrijf dan: volgens ...', 'Plak de link bij de bron.']) + zoek(l.z3) +
        '<div class="goedfout"><h3>Controleer samen</h3><p>Eén van jullie leest het feit voor. De ander zoekt het terug in de bron. Klopt het precies?</p></div>', feitveld(3, 'Plak de link van het bericht.')];
    },
    function (l) {
      return ['Schrijf: wat wil ' + l.hoe + ' nu?', ol(['Lees in de reader op bladzijde ' + l.blz + ' de regels <b>Politiek</b>, <b>Economie</b> en <b>Macht</b>.', 'Kies wat jullie het belangrijkst vinden.', 'Schrijf drie tot vijf zinnen. Gebruik de zinnen hieronder als begin.', 'Lees je tekst hardop voor. Snapt iemand die niets weet het ook?']) +
        '<div class="goedfout"><h3>Zo kun je beginnen</h3><p>1. ' + l.hoe.charAt(0).toUpperCase() + l.hoe.slice(1) + ' wil ...</p><p>2. Dat is belangrijk voor het land, omdat ...</p><p>3. Daarom doet het land ...</p><p>4. Dat zie je bijvoorbeeld aan ...</p></div>', veld('tekst', 'Jullie tekst', 500, 9, 'Gebruik je eigen woorden. Je mag een van je feiten gebruiken.', '')];
    },
    function () {
      return ['Bedenk een kop', ol(['Lees je drie feiten en je tekst nog een keer.', 'Wat is het belangrijkste of het verrassendste?', 'Schrijf een kop van hooguit tien woorden. Een vraag mag ook.']) +
        '<div class="goedfout"><h3>Voorbeeld</h3><p><b>Saai:</b> Informatie over Japan</p><p><b>Beter:</b> Japan heeft een keizer, maar die is niet de baas</p></div>', veld('kop', 'Jullie kop', 70, 0, '', '')];
    },
    function () {
      return ['Controleer en lever in', ol(['Lees je pagina hieronder rustig door. Haal fouten eruit. Klik bovenaan op een stap om iets te veranderen.', 'Staan alle vinkjes aan? Klik op <b>Bewaar als pdf</b>.', 'Kies bij Bestemming voor <b>Opslaan als pdf</b>.', 'Zet de pdf in Teams: map Nieuwe wereldorde - P2 - blok 2, dan Naslagwerk.']) + '<ul class="check" id="check"></ul>',
        naamveld() + '<h3>Snel klaar? Voeg een foto toe</h3><p>Dit is extra. Gebruik een foto met een vrije licentie. Geen herkenbare privépersonen en geen schokkend beeld.</p><div class="veld"><label for="bestand">Foto</label><input type="file" id="bestand" accept="image/*"></div>' +
        (S.foto ? veld('bij', 'Bijschrift bij de foto', 80, 0, '', '') + veld('site', 'Website van de foto', 60, 0, '', '') + veld('link', 'Link naar de foto', 300, 0, '', '') + '<button data-fotoweg>Haal de foto weg</button>' : '')];
    }
  ];

  function teken() {
    titel();
    if (stap < 0) return opening();
    if (!land()) stap = 0;
    var d = DOE[stap](land()), laatste = stap === 6;
    app.innerHTML = '<h1>Naslagwerk' + (land() ? ': ' + land().n : '') + '</h1><ol class="balkje">' + STAPPEN.map(function (n, i) { return '<li><button data-stap="' + i + '"' + (i === stap ? ' aria-current="step"' : '') + (i && !land() ? ' disabled' : '') + ' class="' + (ok(i) ? 'ok' : '') + '">' + (i + 1) + '. ' + n + '</button></li>'; }).join('') + '</ol>' +
      '<div class="stap"><div class="doe"><p class="rubriek">Stap ' + (stap + 1) + ' van 7 | ongeveer ' + MIN[stap] + (MIN[stap] === 1 ? ' minuut' : ' minuten') + '</p><h2>' + d[0] + '</h2>' + d[1] + '</div><div>' + d[2] + '</div></div>' +
      (laatste ? '<div class="blad" id="blad"></div>' : '') +
      '<div class="voet">' + (stap ? '<button data-stap="' + (stap - 1) + '">Vorige stap</button>' : '<button data-stap="-1">Terug naar het begin</button>') + (laatste ? '<button data-wis>Opnieuw beginnen</button><button class="hoofd" id="pdf">Bewaar als pdf</button>' : '<button class="hoofd" id="verder" data-stap="' + (stap + 1) + '">Volgende stap</button>') + '</div>';
    ververs();
  }
  function titel() { document.title = 'Naslagwerk' + (land() ? ' ' + land().n : '') + (namen() ? ' ' + namen() : ''); }
  function ververs() {
    bewaar(); titel();
    if (stap < 0) app.querySelector('.hoofd').disabled = !v('naam1');
    app.querySelectorAll('[data-v]').forEach(function (e) { $('n_' + e.id).textContent = e.value.length + ' van ' + e.maxLength + ' tekens'; });
    app.querySelectorAll('.balkje button').forEach(function (b, i) { b.className = ok(i) ? 'ok' : ''; });
    if (stap >= 1 && stap <= 3) {
      var f = v('f' + stap), b = v('b' + stap);
      $('tf' + stap).textContent = /\b(mooi|mooie|lelijk|lelijke|slecht|slechte|beste|stom|geweldig|geweldige|ik vind|wij vinden|misschien)\b/i.test(f) ? 'Let op: dit klinkt als een mening. Kun je het controleren?' : '';
      $('tb' + stap).textContent = geenBron(b) ? 'Dit is geen bron. Noem de site waar je het hebt gelezen.' : stap === 3 && ok(3) && bronnen().length === 3 && !twee() ? 'Je gebruikt drie keer dezelfde bron. Zoek bij één feit een andere bron.' : '';
    }
    if ($('verder')) $('verder').disabled = !land();
    if ($('check')) { var e = eisen(); $('check').innerHTML = e.map(function (r) { return '<li class="' + (r[1] ? 'ok' : '') + '">' + r[0] + '</li>'; }).join(''); $('pdf').disabled = !e.every(function (r) { return r[1]; }); $('blad').innerHTML = blad(); }
  }

  app.addEventListener('input', function (e) { if (!e.target.hasAttribute('data-v')) return; S[e.target.id] = e.target.value; ververs(); });
  app.addEventListener('change', function (e) {
    if (e.target.id !== 'bestand' || !e.target.files[0]) return;
    var img = new Image(), url = URL.createObjectURL(e.target.files[0]);
    img.onload = function () {
      var f = Math.min(1, 1200 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * f); c.height = Math.round(img.height * f);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      S.foto = c.toDataURL('image/jpeg', 0.85); URL.revokeObjectURL(url); teken();
    };
    img.onerror = function () { window.alert('Deze foto kan niet open. Kies een jpg of png.'); };
    img.src = url;
  });
  app.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.id === 'pdf') return window.print();
    if (b.hasAttribute('data-wis')) { if (!window.confirm('Alles wissen en opnieuw beginnen?')) return; S = { naam1: S.naam1, naam2: S.naam2 }; stap = -1; bewaar(); }
    else if (b.hasAttribute('data-fotoweg')) { delete S.foto; }
    else if (b.dataset.land) { S.land = b.dataset.land; }
    else if (b.dataset.stap !== undefined) { stap = Number(b.dataset.stap); window.scrollTo(0, 0); }
    teken();
  });
  teken();
})();
