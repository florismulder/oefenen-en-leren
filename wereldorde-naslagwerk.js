/* Naslagwerk (les 2, adres /wereldorde-reisgids): stappenplan voor één pagina over een land. Draait in de browser. Niets gaat naar een server. Inleveren als pdf. */
(function () {
  'use strict';
  var app = document.getElementById('app'), SLEUTEL = 'wo2_naslagwerk';
  /* kaart = nummer van de kaart in de online reader, geld en wil = waar het nieuws en de reader over gaan */
  var LAND = {
    vs: { n: 'Verenigde Staten', hoe: 'de VS', blz: 10, kaart: 11, kort: 'President, Congres en rechters', z2: 'Verenigde Staten economie', z3: 'Trump Verenigde Staten', geld: 'heffingen op spullen uit andere landen, grote techbedrijven of export' },
    ru: { n: 'Rusland', hoe: 'Rusland', blz: 11, kaart: 12, kort: 'Olie, gas en een groot leger', z2: 'Rusland economie olie gas', z3: 'Rusland Poetin', geld: 'olie, gas of de handel met China en India' },
    cn: { n: 'China', hoe: 'China', blz: 11, kaart: 13, kort: 'Eén partij, veel techniek', z2: 'China economie chips', z3: 'China Xi Jinping', geld: 'computerchips, elektrische auto’s of export' },
    eu: { n: 'Europese Unie', hoe: 'de EU', blz: 12, kaart: 14, kort: '27 landen die samenwerken', z2: 'Europese Unie economie handel', z3: 'Europese Unie Europese Commissie', geld: 'handel met andere landen, heffingen of Russisch gas' }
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
  function ok(i) { return i === 0 ? !!land() : i <= 3 ? feitKlaar(i) : i === 4 ? zinnen() >= 4 : i === 5 ? !!v('kop') : eisen().every(function (r) { return r[1]; }); }
  function zinnen() { return v('tekst').split(/[.!?]+(?:\s|$)/).filter(function (z) { return z.trim().length > 5; }).length; }
  function eisen() {
    var l = [['Land gekozen', ok(0)], ['Drie feiten met elk een bron', ok(1) && ok(2) && ok(3)], ['Minstens twee verschillende bronnen', twee()], ['Tekst van vier zinnen over wat het land wil', ok(4)], ['Kop geschreven', ok(5)], ['Namen ingevuld', !!v('naam1')]];
    return S.foto ? l.concat([['Foto met bijschrift, website en link', !!(v('bij') && v('site') && v('link'))]]) : l;
  }

  function ol(l) { return '<ol class="stappen">' + l.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>'; }
  function zoek(q) {
    return '<div class="zoek">' + [['NOS', 'nos.nl'], ['NU.nl', 'nu.nl']].map(function (s) { return '<a target="_blank" rel="noopener" href="https://www.google.com/search?q=' + encodeURIComponent('site:' + s[1] + ' ' + q) + '">Zoek bij ' + s[0] + '</a>'; }).join('') + '</div>';
  }
  function lees_reader(l) { return '<div class="zoek"><a target="_blank" rel="noopener" href="/wereldorde-reader#kaart' + l.kaart + '">Open de reader bij ' + (l.kaart === 14 ? 'Europa' : l.hoe) + '</a></div>'; }
  function waarom(x) { return '<p class="waarom"><b>Waarom doe je dit?</b> ' + x + '</p>'; }
  function vb(kop, x) { return '<div class="goedfout"><h3>' + kop + '</h3>' + x + '</div>'; }
  var KOPIE = 'Blijf nog even bij het bericht. Klik bovenin op het adres van de site. Kopieer het met <b>Ctrl en C</b>. Op een Mac is dat <b>Cmd en C</b>.';
  function veld(id, naam, max, rijen, hulp, voorbeeld) {
    var a = ' id="' + id + '" data-v maxlength="' + max + '" placeholder="' + esc(voorbeeld) + '"';
    return '<div class="veld"><label for="' + id + '">' + naam + '<span id="n_' + id + '">' + (S[id] || '').length + ' van ' + max + ' tekens</span></label>' +
      (rijen ? '<textarea rows="' + rijen + '"' + a + '>' + esc(S[id]) + '</textarea>' : '<input' + a + ' value="' + esc(S[id]) + '">') + (hulp ? '<small>' + hulp + '</small>' : '') + '</div>';
  }
  function feitveld(i, bronvb) {
    return veld('f' + i, 'Feit ' + i, 160, 3, 'Typ hier één zin, in je eigen woorden.', '') + '<p class="tip" id="tf' + i + '"></p>' + veld('b' + i, 'Bron van feit ' + i, 300, 0, bronvb, '') + '<p class="tip" id="tb' + i + '"></p>';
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
      '<p class="intro">Een naslagwerk is een boek of site waarin je dingen opzoekt, zoals Wikipedia. Met de hele klas maken we een naslagwerk over de machtigste spelers van de wereld. Jullie maken samen één pagina over één land.</p>' +
      waarom('Je hoort elke dag nieuws over de VS, Rusland, China en de EU. Dat nieuws snap je beter als je weet wat zo’n land wil. Je oefent ook iets wat je als mediamaker vaak doet: een feit zoeken en laten zien waar het vandaan komt.') +
      '<h2>Dit staat straks op jullie pagina</h2><div class="drie"><div><b>1. Drie feiten</b><span>Eén over wie de macht heeft, één over de economie en één uit het nieuws. Bij elk feit staat de bron: de plek waar je het hebt gelezen.</span></div><div><b>2. Een tekst van vier zinnen</b><span>Daarin leg je uit wat het land wil en wat het daarvoor doet.</span></div><div><b>3. Een kop</b><span>Een zin van hooguit tien woorden die nieuwsgierig maakt.</span></div></div>' +
      '<details class="voorbeeld"><summary>Bekijk een voorbeeld: een pagina over Japan</summary><div class="blad"><p class="rubriek">Naslagwerk | Japan</p><h2>Japan heeft een keizer, maar die is niet de baas</h2>' +
      [[VB[1], 'reader, bladzijde ...'], [VB[2], 'link naar het nieuwsbericht'], [VB[3], 'link naar het nieuwsbericht']].map(function (x, i) { return '<div class="kader"><b>Feit ' + (i + 1) + '</b><br>' + x[0] + '<br><small>Bron: ' + x[1] + '</small></div>'; }).join('') + '<h3>Wat wil Japan nu?</h3><p>' + VB.tekst.join(' ') + '</p></div></details>' +
      '<h2>Zo werkt het</h2>' + ol(['Vul hieronder jullie namen in.', 'Klik op <b>Start met stap 1</b>.', 'Doe de zeven stappen. Links lees je wat je moet doen. Rechts vul je het in.', 'Aan het eind bewaar je de pagina als pdf en zet je hem in Teams.']) + window.WO_LAPTOP() + naamveld() +
      '<div class="voet links"><button class="hoofd" data-stap="0"' + (v('naam1') ? '' : ' disabled') + '>' + (land() ? 'Ga verder' : 'Start met stap 1') + '</button></div>';
  }

  /* Het voorbeeld gaat overal over Japan, want dat land kun je niet kiezen */
  var VB = {
    1: 'Japan heeft een keizer, maar de premier leidt de regering.',
    2: 'Het Japanse bedrijf Toyota verkocht in 2024 ongeveer 10,8 miljoen auto’s.',
    3: 'Op 21 oktober 2025 koos het parlement in Tokio Sanae Takaichi als eerste vrouwelijke premier van Japan.',
    tekst: ['Japan wil veilig zijn.', 'Dat is belangrijk voor het land, omdat China en Noord-Korea dichtbij liggen.', 'Daarom werkt Japan nauw samen met de VS.', 'Dat zie je bijvoorbeeld aan de Amerikaanse militaire bases in Japan.']
  };
  var DOE = [
    function () {
      return ['Kies een land', waarom('Deze vier hebben veel invloed in de wereld. Jullie pagina gaat over één van de vier.') +
        ol(['Bekijk samen de vier knoppen hiernaast.', 'Vraag elkaar: van welk land weten we nog weinig? Of: welk land is nu veel in het nieuws?', 'Klik op het land dat jullie kiezen. De knop krijgt dan een andere kleur.', 'Klik onderaan op <b>Volgende stap</b>.']) +
        '<p>Een ander tweetal mag hetzelfde land kiezen. De Europese Unie is geen land, maar een groep van 27 landen. Je mag haar wel kiezen.</p>',
        '<div class="landen">' + Object.keys(LAND).map(function (k) { return '<button data-land="' + k + '" aria-pressed="' + (S.land === k) + '"><b>' + LAND[k].n + '</b><span>' + LAND[k].kort + '</span></button>'; }).join('') + '</div>'];
    },
    function (l) {
      return ['Feit 1: wie heeft de macht in ' + l.hoe + '?', waarom('Als je weet wie er beslist, snap je beter wie de plannen van ' + l.hoe + ' maakt.') +
        ol(['Klik op de knop hieronder. De reader opent in een nieuw tabblad.' + lees_reader(l), 'Lees twee stukjes: <b>Op papier</b> en <b>In de praktijk</b>. Op papier is hoe het officieel werkt. In de praktijk is hoe het echt gaat.', 'Zoek in die stukjes één feit over wie de macht heeft. Een feit is iets wat je kunt controleren.', 'Kom terug naar deze pagina. Typ het feit in het vak <b>Feit 1</b>. Schrijf de zin niet over, maar gebruik je eigen woorden.', 'Typ in het vak <b>Bron van feit 1</b>: reader, bladzijde ' + l.blz + '.']) +
        vb('Voorbeeld over Japan', '<p><b>Goed:</b> ' + VB[1] + ' Dit is een feit, want je kunt het opzoeken.</p><p><b>Niet goed:</b> Japan is een mooi en sterk land. Dit is een mening, want niet iedereen vindt dat.</p>'), feitveld(1, 'Typ hier: reader, bladzijde ' + l.blz)];
    },
    function (l) {
      return ['Feit 2: de economie van ' + l.hoe, waarom('Een land met veel geld heeft vaak ook veel macht. Daarom zoek je een feit over hoe ' + l.hoe + ' geld verdient of uitgeeft.') +
        ol(['Klik op een van de twee knoppen hieronder. Google opent in een nieuw tabblad. Je ziet dan alleen berichten van die nieuwssite.' + zoek(l.z2), 'Kies een bericht over de economie van ' + l.hoe + '. Denk aan ' + l.geld + '.', 'Kijk naar de datum boven het bericht. Is het ouder dan twee jaar? Kies dan een ander bericht.', 'Lees het bericht en zoek er één feit in. Dat kan een getal zijn (hoeveel?), een datum (wanneer?) of een gebeurtenis (wat gebeurde er?).', KOPIE, 'Kom terug naar deze pagina. Plak de link in het vak <b>Bron van feit 2</b>. Dat doe je met <b>Ctrl en V</b> of <b>Cmd en V</b>.', 'Typ het feit in het vak <b>Feit 2</b>. Noem in je zin over wie of wat het gaat.']) +
        vb('Voorbeeld over Japan', '<p><b>Goed:</b> ' + VB[2] + ' Je leest wie, wat, hoeveel en wanneer.</p><p><b>Te vaag:</b> Japan verkoopt veel auto’s. Hoeveel is veel? En wanneer was dat?</p>') +
        vb('Lukt het zoeken niet?', '<p>Lees in de reader bij ' + (l.kaart === 14 ? 'Europa' : l.hoe) + ' het stukje <b>Economie</b>. Typ een woord uit dat stukje erbij in Google en zoek opnieuw.</p>'), feitveld(2, 'Plak hier de link van het nieuwsbericht.')];
    },
    function (l) {
      return ['Feit 3: nieuws over ' + l.hoe, waarom('Een naslagwerk moet kloppen met vandaag. Daarom zoek je iets wat pas is gebeurd.') +
        ol(['Klik op een van de twee knoppen hieronder. Je ziet weer alleen berichten van die nieuwssite.' + zoek(l.z3), 'Kies een bericht over ' + l.hoe + ' dat niet ouder is dan drie maanden. De datum staat boven het bericht.', 'Lees de kop en de eerste drie zinnen. Snap je het niet? Kies dan een ander bericht.', 'Zoek in het bericht het antwoord op drie vragen: wat is er gebeurd, waar was dat en wanneer?', 'Kopieer de link van het bericht, net als bij feit 2. Plak hem in het vak <b>Bron van feit 3</b>.', 'Typ in het vak <b>Feit 3</b> één zin met de drie antwoorden erin.', 'Controleer het samen. Eén van jullie leest de zin voor. De ander zoekt het terug in het bericht. Klopt het precies?']) +
        vb('Voorbeeld over Japan', '<p>' + VB[3] + '</p><p><b>Wat:</b> een nieuwe premier. <b>Waar:</b> in Tokio. <b>Wanneer:</b> 21 oktober 2025.</p><p>Dit voorbeeld is ouder. Jullie feit moet van de laatste drie maanden zijn.</p>') +
        vb('Zegt iemand iets in het bericht?', '<p>Dan weet je nog niet of het waar is. Zet daarom de naam erbij. Begin je zin met: volgens president ... of volgens het leger van ...</p>'), feitveld(3, 'Plak hier de link van het nieuwsbericht.')];
    },
    function (l) {
      return ['Schrijf op wat ' + l.hoe + ' wil', waarom('Drie losse feiten zijn nog geen verhaal. In deze tekst leg je uit wat ' + l.hoe + ' wil en wat het daarvoor doet.') +
        ol(['Klik op de knop hieronder. Lees de stukjes <b>Politiek</b>, <b>Economie</b> en <b>Macht</b>.' + lees_reader(l), 'Kies samen één ding dat ' + l.hoe + ' wil. Kies wat jullie het belangrijkst vinden.', 'Typ hiernaast vier zinnen. Begin elke zin met de woorden uit het blok hieronder.', 'Lees de tekst hardop voor. Snapt iemand die niets van ' + l.hoe + ' weet het ook? Maak moeilijke zinnen korter.']) +
        vb('Zo begin je elke zin', '<p>1. ' + l.hoe.charAt(0).toUpperCase() + l.hoe.slice(1) + ' wil ...</p><p>2. Dat is belangrijk voor ' + l.hoe + ', omdat ...</p><p>3. Daarom ...</p><p>4. Dat zie je bijvoorbeeld aan ... (hier mag je een van je drie feiten gebruiken)</p>') +
        vb('Voorbeeld over Japan', '<p>' + VB.tekst.join(' ') + '</p>'), veld('tekst', 'Wat wil ' + l.hoe + '?', 500, 9, 'Typ hier vier zinnen, in je eigen woorden.', '')];
    },
    function (l) {
      return ['Bedenk een kop voor jullie pagina', waarom('De kop is het eerste wat iemand leest. Een goede kop zorgt dat iemand verder wil lezen.') +
        ol(['Lees jullie drie feiten en de tekst nog een keer. Klik daarvoor bovenaan op een stap.', 'Kies samen wat het belangrijkst of het verrassendst is.', 'Typ daar een kop over van hooguit tien woorden. Zet de naam van ' + (l.kaart === 14 ? 'de Europese Unie' : 'het land') + ' erin. Een vraag mag ook.', 'Controleer: staat wat in de kop staat ook echt op jullie pagina?']) +
        vb('Voorbeeld over Japan', '<p><b>Goed:</b> Japan heeft een keizer, maar die is niet de baas</p><p><b>Te saai:</b> Informatie over Japan</p>'), veld('kop', 'Jullie kop', 70, 0, 'Typ hier je kop, hooguit tien woorden.', '')];
    },
    function () {
      return ['Controleer de pagina en lever hem in', waarom('Andere mensen gaan jullie pagina lezen. Haal de fouten er dus eerst uit.') +
        ol(['Lees jullie pagina. Die staat onder dit blok.', 'Zie je een fout? Klik bovenaan op de stap waar de fout staat. Verbeter hem en kom terug naar stap 7.', 'Kijk naar het lijstje hieronder. Staat overal een vinkje? Dan is de pagina compleet.', 'Klik onderaan op <b>Bewaar als pdf</b>. Er opent een printvenster.', 'Kies in dat venster bij Bestemming voor <b>Opslaan als pdf</b>. Klik daarna op <b>Opslaan</b>.', 'Ga naar Teams. Open de map <b>Nieuwe wereldorde - P2 - blok 2</b> en daarin de map <b>Naslagwerk</b>. Zet jullie pdf erin. Eén pdf per tweetal is genoeg.']) + '<ul class="check" id="check"></ul>',
        naamveld() + '<h3>Snel klaar? Voeg een foto toe</h3><p>Dit is extra en hoeft niet.</p>' + ol(['Zoek een foto die je gratis mag gebruiken, bijvoorbeeld op Wikimedia Commons of Unsplash.', 'Kies geen foto met gewone mensen die je kunt herkennen en geen foto die iemand kan laten schrikken.', 'Download de foto en kies hem hieronder.', 'Vul daarna in wat er op de foto staat, van welke site hij komt en wat de link is.']) + '<div class="veld"><label for="bestand">Foto</label><input type="file" id="bestand" accept="image/*"></div>' +
        (S.foto ? veld('bij', 'Wat staat er op de foto?', 80, 0, '', '') + veld('site', 'Van welke site komt de foto?', 60, 0, '', '') + veld('link', 'Link naar de foto', 300, 0, '', '') + '<button data-fotoweg>Haal de foto weg</button>' : '')];
    }
  ];

  function mist() {
    var l = [];
    if (stap === 0 && !land()) l.push('kies een land');
    if (stap >= 1 && stap <= 3) { if (v('f' + stap).length < 15) l.push('typ feit ' + stap); if (v('b' + stap).length < 4 || geenBron(v('b' + stap))) l.push('vul de bron van feit ' + stap + ' in'); }
    if (stap === 4 && !ok(4)) l.push(zinnen() ? 'typ nog ' + (4 - zinnen()) + (zinnen() === 3 ? ' zin' : ' zinnen') : 'typ vier zinnen');
    if (stap === 5 && !ok(5)) l.push('typ een kop');
    return l;
  }
  function teken() {
    titel();
    if (stap < 0) return opening();
    if (!land()) stap = 0;
    var d = DOE[stap](land()), laatste = stap === 6;
    app.innerHTML = '<h1>Naslagwerk' + (land() ? ': ' + land().n : '') + '</h1><ol class="balkje">' + STAPPEN.map(function (n, i) { return '<li><button data-stap="' + i + '"' + (i === stap ? ' aria-current="step"' : '') + (i && !land() ? ' disabled' : '') + ' class="' + (ok(i) ? 'ok' : '') + '">' + (i + 1) + '. ' + n + '</button></li>'; }).join('') + '</ol>' +
      '<div class="stap"><div class="doe"><p class="rubriek">Stap ' + (stap + 1) + ' van 7 | ongeveer ' + MIN[stap] + (MIN[stap] === 1 ? ' minuut' : ' minuten') + '</p><h2>' + d[0] + '</h2>' + d[1] + '</div><div>' + d[2] + '</div></div>' +
      (laatste ? '<div class="blad" id="blad"></div>' : '') +
      (laatste ? '' : '<p class="nog" id="nog" aria-live="polite"></p>') + '<div class="voet">' + (stap ? '<button data-stap="' + (stap - 1) + '">Vorige stap</button>' : '<button data-stap="-1">Terug naar het begin</button>') + (laatste ? '<button data-wis>Opnieuw beginnen</button><button class="hoofd" id="pdf">Bewaar als pdf</button>' : '<button class="hoofd" id="verder" data-stap="' + (stap + 1) + '">Volgende stap</button>') + '</div>';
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
      $('tf' + stap).textContent = /\b(mooi|mooie|lelijk|lelijke|slecht|slechte|beste|stom|geweldig|geweldige|ik vind|wij vinden|misschien)\b/i.test(f) ? 'Let op: dit klinkt als een mening. Schrijf iets op wat je kunt controleren, zoals een getal, een datum of een gebeurtenis.' : '';
      $('tb' + stap).textContent = geenBron(b) ? 'Google en een chatbot zijn geen bron. Open het nieuwsbericht zelf en plak de link van dat bericht.' : stap === 3 && ok(3) && bronnen().length === 3 && !twee() ? 'Je gebruikt drie keer dezelfde bron. Zoek bij één feit een andere bron.' : '';
    }
    if ($('verder')) $('verder').disabled = !land();
    if ($('nog')) { var m = mist(); $('nog').className = 'nog' + (m.length ? '' : ' klaar'); $('nog').textContent = m.length ? 'Dit moet je nog doen in deze stap: ' + m.join(' en ') + '.' : 'Deze stap is klaar. Klik op Volgende stap.'; }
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
