/* Voorpagina (les 3, deel 2): stappenplan voor een voorpagina in krantenvorm. Draait in de browser. Niets gaat naar een server. Inleveren als pdf. */
(function () {
  'use strict';
  var app = document.getElementById('app'), SLEUTEL = 'wo2_voorpagina', D = window.WO_DOSSIER;
  var STAPPEN = ['Berichten', 'Kop', 'Zeker', 'Wie zegt wat', 'Onbekend', 'Foto', 'Inleveren'];
  var MIN = [4, 3, 3, 4, 3, 4, 2];
  var LABEL = ['Feit', 'Mening', 'Onbekend'];
  var S = lees() || {}, stap = -1;
  /* Het voorbeeld gaat overal over Cuba, net als op de dia's */
  var VB = {
    naam: 'De Klassenkrant', rubriek: 'De aanval op Cuba', kop: 'VS valt scheepswerf in Havana aan',
    z1: 'Op 28 december 2026 viel de VS een scheepswerf aan in Havana, de hoofdstad van Cuba.',
    z2: 'Volgens president Trump werden daar gevaarlijke wapens gebouwd, maar volgens de president van Cuba is dat gelogen.',
    z3: 'Het is nog niet bekend of er echt wapens op de scheepswerf lagen.'
  };

  function lees() { try { return JSON.parse(localStorage.getItem(SLEUTEL)); } catch (e) { return null; } }
  function bewaar() { try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function v(id) { return (S[id] || '').trim(); }
  function woorden(s) { return s.split(/\s+/).filter(Boolean).length; }
  function gekozen() { return D.berichten.filter(function (b, i) { return (S.br || []).indexOf(i) >= 0; }); }
  function bronlink(b) { return '<a href="' + esc(b.link) + '" target="_blank" rel="noopener">' + b.bron + '</a>, ' + b.datum; }
  function t(id, leeg) { return v(id) ? esc(v(id)) : '<span class="leeg">' + leeg + '</span>'; }

  function kopKlaar() { return v('kop').length > 7 && woorden(v('kop')) <= 8; }
  function fotoKlaar() { return !!(S.foto && v('bij') && v('site') && v('link')); }
  function ok(i) { return [!!S.gelezen, !!v('naam') && kopKlaar(), v('z1').length >= 20, v('z2').length >= 20, v('z3').length >= 20, fotoKlaar(), eisen().every(function (r) { return r[1]; })][i]; }
  function eisen() {
    return [['Naam van jullie krant', !!v('naam')], ['Kop van hooguit acht woorden', kopKlaar()], ['Zin 1: wat is zeker?', ok2('z1')], ['Zin 2: wie zegt wat?', ok2('z2')], ['Zin 3: wat is nog niet bekend?', ok2('z3')], ['Foto met bijschrift, website en link', fotoKlaar()], ['Minstens twee berichten aangekruist', gekozen().length >= 2]];
  }
  function ok2(id) { return v(id).length >= 20; }
  function mist() {
    var l = [];
    if (stap === 1) { if (!v('naam')) l.push('typ de naam van jullie krant'); if (!v('kop')) l.push('typ een kop'); else if (!kopKlaar()) l.push(woorden(v('kop')) > 8 ? 'maak de kop korter' : 'maak de kop af'); }
    if (stap >= 2 && stap <= 4 && !ok2('z' + (stap - 1))) l.push('typ zin ' + (stap - 1));
    if (stap === 5) { if (!S.foto) l.push('kies een foto'); if (!v('bij')) l.push('typ het bijschrift'); if (!v('site')) l.push('vul de website in'); if (!v('link')) l.push('plak de link'); }
    return l;
  }
  function tip(id) {
    var x = v(id), onzeker = /5[.\s]?726|4[.\s]?007/.test(x), mening = /\b(laf|laffe|dom|domme|slecht|slechte|gemeen|gemene|geweldig|geweldige|verschrikkelijk|verschrikkelijke|zelfverzekerd|effectief)\b/i.test(x);
    if (id === 'kop' || id === 'z1') return onzeker ? 'Dit getal is niet zeker. Maar één kant noemt het. Gebruik het bij zin 2.' : mening ? 'Dit klinkt als een mening. Schrijf hier alleen op wat zeker is.' : '';
    if (id === 'z2') return x.length > 30 && !/\b(volgens|zegt|zeggen|noemt|noemen|vindt|vinden|meldt|melden)\b/i.test(x) ? 'De lezer weet nog niet wie dit zegt. Gebruik het woord volgens.' : '';
    if (id === 'z3') return x.length > 30 && !/\b(onbekend|bekend|onduidelijk|duidelijk|weet|weten|zeker)\b/i.test(x) ? 'Laat zien dat dit nog niet zeker is. Begin met: Het is nog niet bekend ...' : '';
    return '';
  }

  function ol(l) { return '<ol class="stappen">' + l.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>'; }
  function waarom(x) { return '<p class="waarom"><b>Waarom doe je dit?</b> ' + x + '</p>'; }
  function vb(kop, x) { return '<div class="goedfout"><h3>' + kop + '</h3>' + x + '</div>'; }
  function teller(id, max) { return id === 'kop' ? woorden(v('kop')) + ' van 8 woorden' : (S[id] || '').length + ' van ' + max + ' tekens'; }
  function veld(id, naam, max, rijen, hulp) {
    var a = ' id="' + id + '" data-v maxlength="' + max + '"';
    return '<div class="veld"><label for="' + id + '">' + naam + '<span id="n_' + id + '">' + teller(id, max) + '</span></label>' + (rijen ? '<textarea rows="' + rijen + '"' + a + '>' + esc(S[id]) + '</textarea>' : '<input' + a + ' value="' + esc(S[id]) + '">') + (hulp ? '<small>' + hulp + '</small>' : '') + '</div><p class="tip" id="t_' + id + '"></p>';
  }
  function berichten(kop, welke) {
    return '<div class="berichten"><h3>' + kop + '</h3>' + D.berichten.map(function (b, i) { return welke && welke.indexOf(b.goed) < 0 ? '' : '<div><p><b>Bericht ' + (i + 1) + '</b> <span class="lab lab' + b.goed + '">' + LABEL[b.goed] + '</span></p><p>' + b.zin + '</p><p><small>' + bronlink(b) + '</small></p></div>'; }).join('') + '</div>';
  }

  function datum() { var d = new Date().toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); return d.charAt(0).toUpperCase() + d.slice(1); }
  function krant(k) {
    return '<div class="krant' + (k.maat || '') + '"><div class="kop-balk"><p class="krantnaam">' + k.naam + '</p><p class="datumregel"><span>' + k.datum + '</span><span>' + k.rubriek + '</span><span>Mediacollege Amsterdam</span></p></div>' +
      '<h2>' + k.kop + '</h2><div class="boven"><div class="zeker"><h3>Dit is zeker</h3><p>' + k.z1 + '</p></div><figure>' + k.foto + '<figcaption>' + k.bij + '</figcaption></figure></div>' +
      '<div class="onder"><div><h3>Wie zegt wat?</h3><p>' + k.z2 + '</p></div><div><h3>Nog niet bekend</h3><p>' + k.z3 + '</p></div></div><p class="bronregel"><b>Bronnen.</b> ' + k.bronnen + '</p></div>';
  }
  function mijn() {
    var w = v('link');
    /* lange teksten krijgen kleinere letters, zodat de pdf op één bladzijde past */
    var maat = (v('naam').length > 18 ? ' langenaam' : '') + (v('kop').length > 42 ? ' langekop' : '') + (v('z1').length > 100 || v('z2').length > 140 || v('z3').length > 120 ? ' langetekst' : '');
    return krant({ maat: maat, naam: t('naam', 'Naam van jullie krant'), datum: datum(), rubriek: D.titel, kop: t('kop', 'Jullie kop'), z1: t('z1', 'Zin 1'), z2: t('z2', 'Zin 2'), z3: t('z3', 'Zin 3'),
      foto: S.foto ? '<img src="' + S.foto + '" alt="' + esc(S.bij) + '">' : '<div class="geen">Hier komt jullie foto</div>',
      bij: t('bij', 'Bijschrift') + ' Foto: ' + (/^https?:\/\//i.test(w) ? '<a href="' + esc(w) + '" target="_blank" rel="noopener">' + t('site', 'website') + '</a>' : t('site', 'website')),
      bronnen: gekozen().length ? gekozen().map(bronlink).join('. ') + '.' : '<span class="leeg">Kruis je berichten aan.</span>' });
  }
  function voorbeeld() {
    return '<details class="voorbeeld"><summary>Bekijk een voorbeeld: een voorpagina over Cuba</summary>' + krant({ naam: VB.naam, datum: '29 december 2026', rubriek: VB.rubriek, kop: VB.kop, z1: VB.z1, z2: VB.z2, z3: VB.z3, foto: '<div class="geen">Hier staat een foto van de haven van Havana</div>', bij: 'De haven van Havana. Foto: naam van de website', bronnen: 'Hier staan de berichten die je hebt gebruikt.' }) + '</details>';
  }

  function opening() {
    app.innerHTML = '<p class="rubriek">Opdracht les 3, deel 2 | 23 minuten | tweetallen</p><h1>Maak een voorpagina die klopt</h1>' +
      '<p class="intro">Jullie zijn vandaag de redactie van een krant. Jullie maken samen de voorpagina over de wapenstilstand in Oekraïne. Je gebruikt de vier berichten die je net hebt gesorteerd.</p>' +
      waarom('In een oorlog vertellen beide kanten hun eigen verhaal. Een goede krant laat zien wat zeker is en wat niet. Dat leer je hier. In de toets krijg je ook vragen over zulke berichten.') +
      '<h2>Dit staat straks op jullie voorpagina</h2><div class="drie"><div><b>1. Een kop</b><span>Hooguit acht woorden. Er staat alleen iets in wat zeker is.</span></div><div><b>2. Drie zinnen</b><span>Zin 1: wat is zeker? Zin 2: wie zegt wat? Zin 3: wat is nog niet bekend?</span></div><div><b>3. Een foto</b><span>Met een bijschrift en de plek waar je de foto hebt gevonden.</span></div></div>' + voorbeeld() +
      '<h2>Zo werkt het</h2>' + ol(['Klik op <b>Start met stap 1</b>.', 'Doe de zeven stappen. Links lees je wat je moet doen. Rechts vul je het in.', 'De site zet alles vanzelf in de vorm van een krant.', 'Aan het eind bewaar je de voorpagina als pdf en zet je hem in Teams.']) +
      '<div class="uitleg"><p><b>Let op elkaar.</b> Misschien kent iemand in de klas deze oorlog van dichtbij. Schrijf dus met respect.</p></div>' + window.WO_LAPTOP() +
      '<div class="voet links"><button class="hoofd" data-stap="0">' + (S.gelezen ? 'Ga verder' : 'Start met stap 1') + '</button></div>';
  }

  var KOPIE = 'Klik bovenin op het adres van de site. Kopieer het met <b>Ctrl en C</b>. Op een Mac is dat <b>Cmd en C</b>.';
  var DOE = [
    function () {
      return ['Lees de vier berichten', waarom('Je kunt pas schrijven als je weet wat er is gebeurd. Je gebruikt straks alleen wat in deze berichten staat.') +
        ol(['Lees eerst wat er is gebeurd: ' + D.uitleg + ' Een wapenstilstand is een pauze in het vechten.', 'Lees de vier berichten hiernaast. Eén van jullie leest ze voor.', 'Kijk naar het label achter elk bericht: feit, mening of onbekend. Die ken je uit het bronnenspel.', 'Klik bij één bericht op de naam van de bron. Het hele bericht opent in een nieuw tabblad.', 'Het bericht is in het Engels. Klik met je rechtermuisknop op de tekst en kies <b>Vertalen naar het Nederlands</b>.', 'Vertel elkaar in één zin wat er is gebeurd. Lukt dat? Klik dan op <b>Volgende stap</b>.']), berichten('De vier berichten')];
    },
    function () {
      return ['Bedenk een naam en een kop', waarom('De kop is het eerste wat iemand leest. Veel mensen lezen alleen de kop. Daarom moet die meteen kloppen.') +
        ol(['Bedenk samen een naam voor jullie krant. Typ hem in het vak <b>Naam van jullie krant</b>. Gebruik niet je eigen naam.', 'Lees hiernaast het bericht met het label <b>Feit</b>. Dat is zeker, dus daar gaat je kop over.', 'Bedenk een kop van hooguit acht woorden. Zeg wie iets doet en wat er gebeurt.', 'Typ de kop in het vak <b>Kop</b>.', 'Controleer samen: staat er een mening in of iets wat niet zeker is? Haal dat dan weg.']) +
        vb('Voorbeeld over Cuba', '<p><b>Goed:</b> ' + VB.kop + '. Dit is zeker, want beide landen zeggen het.</p><p><b>Niet goed:</b> Laffe aanval op gevaarlijke wapens. Laf is een mening. En niemand weet of er wapens waren.</p>'),
        veld('naam', 'Naam van jullie krant', 30, 0, 'Bijvoorbeeld: De Ochtendpost.') + veld('kop', 'Kop', 70, 0, 'Typ hier je kop, hooguit acht woorden.') + berichten('Gebruik dit bericht', [0])];
    },
    function () {
      return ['Zin 1: wat is zeker?', waarom('De lezer wil eerst weten wat er echt is gebeurd. Daarom begin je met een feit.') +
        ol(['Lees het bericht hiernaast nog een keer. Het heeft het label <b>Feit</b>.', 'Zoek in het bericht het antwoord op drie vragen: wie, wat en wanneer?', 'Typ in het vak <b>Zin 1</b> één zin met die drie antwoorden. Gebruik je eigen woorden.', 'Lees je zin voor. Zegt hij iets anders dan je kop? Pas dan een van de twee aan.']) +
        vb('Voorbeeld over Cuba', '<p>' + VB.z1 + '</p><p><b>Wie:</b> de VS. <b>Wat:</b> een aanval op een scheepswerf. <b>Wanneer:</b> 28 december 2026.</p>'),
        veld('z1', 'Zin 1: wat is zeker?', 160, 3, 'Typ hier één zin met wie, wat en wanneer.') + berichten('Gebruik dit bericht', [0])];
    },
    function () {
      return ['Zin 2: wie zegt wat?', waarom('Rusland en Oekraïne geven elkaar de schuld. Laat je maar één kant zien? Dan krijgt de lezer een verkeerd beeld.') +
        ol(['Lees de drie berichten hiernaast. Ze komen van verschillende kanten.', 'Kies één bericht van de kant van Oekraïne en één bericht van de kant van Rusland.', 'Typ in het vak <b>Zin 2</b> wat beide kanten zeggen. Zet er steeds bij wie het zegt.', 'Gebruik deze vorm: <b>Volgens</b> ... , <b>maar volgens</b> ...', 'Controleer samen: weet de lezer bij elk deel van de zin wie het zegt?']) +
        vb('Voorbeeld over Cuba', '<p><b>Goed:</b> ' + VB.z2 + '</p><p><b>Niet goed:</b> Cuba bouwde gevaarlijke wapens. Je leest niet wie dit zegt. Het lijkt nu een feit.</p>'),
        veld('z2', 'Zin 2: wie zegt wat?', 200, 4, 'Typ hier één zin met beide kanten erin.') + berichten('Kies uit deze berichten', [1, 2])];
    },
    function () {
      return ['Zin 3: wat is nog niet bekend?', waarom('Een eerlijke krant zegt ook wat ze niet weet. Dan vertrouwt de lezer je eerder.') +
        ol(['Lees de berichten hiernaast. Ze hebben het label <b>Onbekend</b>.', 'Vraag elkaar: wat kon niemand controleren?', 'Typ dat in het vak <b>Zin 3</b>. Begin je zin met: Het is nog niet bekend ...', 'Lees je drie zinnen achter elkaar voor. Snapt iemand die niets van deze oorlog weet het ook?']) +
        vb('Voorbeeld over Cuba', '<p>' + VB.z3 + '</p>'),
        veld('z3', 'Zin 3: wat is nog niet bekend?', 160, 3, 'Begin met: Het is nog niet bekend ...') + berichten('Gebruik deze berichten', [2])];
    },
    function () {
      return ['Zoek een foto', waarom('Een foto vertelt ook iets. Een foto van een andere oorlog of een ander land maakt je voorpagina onwaar. Daarom zet je erbij wat er op de foto staat en waar hij vandaan komt.') +
        ol(['Klik op een van de twee knoppen hieronder. Op deze sites staan foto’s die je gratis mag gebruiken.<div class="zoek"><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&amp;type=image&amp;search=Kyiv+city">Zoek op Wikimedia Commons</a><a target="_blank" rel="noopener" href="https://unsplash.com/s/photos/kyiv">Zoek op Unsplash</a></div>', 'Je ziet foto’s van Kyiv, de hoofdstad van Oekraïne. Zoek je iets anders? Typ dan een ander Engels woord, zoals Ukraine flag.', 'Kies een rustige foto: een stad, een gebouw of een vlag. Kies geen gewonden en geen gewone mensen die je kunt herkennen.', 'Klik op de foto en daarna op <b>Download</b>.', KOPIE + ' Plak het in het vak <b>Link naar de foto</b>.', 'Klik hiernaast op het vak bij <b>Foto</b> en kies de foto die je net hebt gedownload.', 'Typ in het <b>bijschrift</b> wat je op de foto ziet en waar dat is.']) +
        vb('Voorbeeld van een bijschrift', '<p><b>Goed:</b> De haven van Havana, de hoofdstad van Cuba.</p><p><b>Te vaag:</b> Haven.</p>'),
        '<div class="veld"><label for="bestand">Foto</label><input type="file" id="bestand" accept="image/*"><small>Kies de foto die je hebt gedownload.</small></div>' + (S.foto ? '<p><img class="klein" src="' + S.foto + '" alt="Jullie foto"></p><p><button data-fotoweg>Haal de foto weg</button></p>' : '') +
        veld('bij', 'Bijschrift', 80, 0, 'Wat zie je op de foto en waar is dat?') + veld('site', 'Website van de foto', 60, 0, 'Bijvoorbeeld: Wikimedia Commons.') + veld('link', 'Link naar de foto', 300, 0, 'Plak hier het adres van de pagina met de foto.')];
    },
    function () {
      return ['Controleer de voorpagina en lever hem in', waarom('In de volgende les bekijken we een paar voorpagina’s met de klas. Haal de fouten er dus eerst uit.') +
        ol(['Kruis hiernaast aan welke berichten je hebt gebruikt. Kies er minstens twee.', 'Lees jullie voorpagina. Die staat onder dit blok.', 'Zie je een fout? Klik bovenaan op de stap waar de fout staat. Verbeter hem en kom terug naar stap 7.', 'Kijk naar het lijstje hieronder. Staat overal een vinkje? Dan is de voorpagina compleet.', 'Klik onderaan op <b>Bewaar als pdf</b>. Er opent een printvenster.', 'Kies in dat venster bij Bestemming voor <b>Opslaan als pdf</b>. Klik daarna op <b>Opslaan</b>.', 'Ga naar Teams. Open de map <b>Nieuwe wereldorde - P2 - blok 2</b> en daarin de map <b>Voorpagina</b>. Zet jullie pdf erin. Eén pdf per tweetal is genoeg.']) + '<ul class="check" id="check"></ul>',
        '<fieldset class="vink"><legend>Welke berichten heb je gebruikt?</legend>' + D.berichten.map(function (b, i) { return '<label><input type="checkbox" data-br="' + i + '"' + ((S.br || []).indexOf(i) >= 0 ? ' checked' : '') + '> Bericht ' + (i + 1) + ': ' + b.bron + '</label>'; }).join('') + '</fieldset><p>Schrijf geen namen op de voorpagina. Zo kan de klas straks eerlijk kijken.</p>'];
    }
  ];

  function teken() {
    document.title = 'Voorpagina' + (v('naam') ? ' ' + v('naam') : '');
    if (stap < 0) return opening();
    var d = DOE[stap](), laatste = stap === 6;
    app.innerHTML = '<h1>Maak een voorpagina die klopt</h1><ol class="balkje">' + STAPPEN.map(function (n, i) { return '<li><button data-stap="' + i + '"' + (i === stap ? ' aria-current="step"' : '') + '>' + (i + 1) + '. ' + n + '</button></li>'; }).join('') + '</ol>' +
      '<div class="stap"><div class="doe"><p class="rubriek">Stap ' + (stap + 1) + ' van 7 | ongeveer ' + MIN[stap] + ' minuten</p><h2>' + d[0] + '</h2>' + d[1] + '</div><div>' + d[2] + '</div></div>' + (laatste ? '<div id="blad"></div>' : '<p class="nog" id="nog" aria-live="polite"></p>') +
      '<div class="voet">' + (stap ? '<button data-stap="' + (stap - 1) + '">Vorige stap</button>' : '<button data-stap="-1">Terug naar het begin</button>') + (laatste ? '<button data-wis>Opnieuw beginnen</button><button class="hoofd" id="pdf">Bewaar als pdf</button>' : '<button class="hoofd" data-stap="' + (stap + 1) + '">Volgende stap</button>') + '</div>';
    ververs();
  }
  function ververs() {
    bewaar(); document.title = 'Voorpagina' + (v('naam') ? ' ' + v('naam') : '');
    app.querySelectorAll('[data-v]').forEach(function (e) { $('n_' + e.id).textContent = teller(e.id, e.maxLength); $('t_' + e.id).textContent = tip(e.id); });
    app.querySelectorAll('.balkje button').forEach(function (b, i) { b.className = ok(i) ? 'ok' : ''; });
    if ($('nog')) { var m = mist(); $('nog').className = 'nog' + (m.length ? '' : ' klaar'); $('nog').textContent = stap === 0 ? 'Alles gelezen? Klik op Volgende stap.' : m.length ? 'Dit moet je nog doen in deze stap: ' + (m.length > 1 ? m.slice(0, -1).join(', ') + ' en ' + m[m.length - 1] : m[0]) + '.' : 'Deze stap is klaar. Klik op Volgende stap.'; }
    if ($('check')) { var e = eisen(); $('check').innerHTML = e.map(function (r) { return '<li class="' + (r[1] ? 'ok' : '') + '">' + r[0] + '</li>'; }).join(''); $('pdf').disabled = !e.every(function (r) { return r[1]; }); $('blad').innerHTML = mijn(); }
  }

  app.addEventListener('input', function (e) {
    var br = e.target.getAttribute('data-br');
    if (br !== null) { S.br = (S.br || []).filter(function (x) { return x !== Number(br); }); if (e.target.checked) S.br.push(Number(br)); return ververs(); }
    if (e.target.hasAttribute('data-v')) { S[e.target.id] = e.target.value; ververs(); }
  });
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
    if (b.hasAttribute('data-wis')) { if (!window.confirm('Alles wissen en opnieuw beginnen?')) return; S = {}; stap = -1; }
    else if (b.hasAttribute('data-fotoweg')) delete S.foto;
    else if (b.dataset.stap !== undefined) { if (stap === 0 && Number(b.dataset.stap) > 0) S.gelezen = true; stap = Number(b.dataset.stap); window.scrollTo(0, 0); }
    else return;
    bewaar(); teken();
  });
  teken();
})();
