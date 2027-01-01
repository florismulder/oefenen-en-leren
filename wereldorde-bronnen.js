/* Bronnenspel: feit, mening of onbekend. Draait in de browser. De berichten staan in wereldorde-dossier.js. */
(function () {
  'use strict';
  var D = window.WO_DOSSIER, B = D.berichten;
  var KEUZE = ['Feit', 'Mening', 'Onbekend'], app = document.getElementById('app'), S = {}, stap = 'start';
  function start() {
    app.innerHTML = '<h1>Feit, mening of onbekend?</h1>' +
      '<p class="intro">Landen in een conflict vertellen allebei hun eigen verhaal. Jij zoekt uit wat je echt weet. Dat heb je nodig voor je voorpagina en voor de toets.</p>' +
      '<p><b>12 minuten. Je werkt in tweetallen.</b></p>' +
      '<div class="twee"><div><h2>Dit ga je doen</h2><ol class="stappen"><li><b>Lees</b> vier echte berichten over één conflict. Kijk eerst wie het zegt.</li><li><b>Kies</b> bij elk bericht: feit, mening of onbekend.</li><li><b>Controleer</b> je antwoorden en lees de uitleg.</li><li><b>Ga door</b> naar de voorpagina. Daar gebruik je dezelfde berichten.</li></ol></div>' +
      '<div><h2>Dit betekenen de keuzes</h2><dl class="betekenis"><div><dt>Feit</dt><dd>Je kunt controleren dat het klopt.</dd></div><div><dt>Mening</dt><dd>Iemand vindt iets.</dd></div><div><dt>Onbekend</dt><dd>Niemand weet het nog, of niemand kon het controleren.</dd></div></dl></div></div>' +
      '<div class="uitleg"><p><b>Het conflict: ' + D.titel + '</b></p><p>' + D.uitleg + ' Een wapenstilstand is een pauze in het vechten.</p></div>' +
      window.WO_LAPTOP() + '<div class="voet"><button class="hoofd" data-start>Start</button></div>';
  }
  function teken() {
    if (stap === 'start') return start();
    var klaar = stap === 'klaar', n = Object.keys(S).length, goed = B.filter(function (b, i) { return S[i] === b.goed; }).length;
    app.innerHTML = '<h1>' + D.titel + '</h1><p>Kies bij elk bericht: feit, mening of onbekend. ' + n + ' van ' + B.length + ' gekozen.</p>' +
      B.map(function (b, i) {
        return '<div class="kaartje"><p class="bron">Bericht ' + (i + 1) + ' | ' + b.bron + ' | ' + b.datum + ' | <a href="' + b.link + '" target="_blank" rel="noopener">Lees het hele bericht</a></p><p class="zin">' + b.zin + '</p><div class="keuze">' + KEUZE.map(function (k, j) { return '<button data-b="' + i + '" data-k="' + j + '" aria-pressed="' + (S[i] === j) + '"' + (klaar ? ' disabled' : '') + '>' + k + '</button>'; }).join('') + '</div>' +
          (klaar ? '<p class="uitleg"><b>' + (S[i] === b.goed ? 'Goed. ' : 'Niet goed. Het is: ' + KEUZE[b.goed].toLowerCase() + '. ') + '</b>' + b.uitleg + '</p>' : '') + '</div>';
      }).join('') +
      '<div class="voet">' + (klaar ? '<b>' + goed + ' van ' + B.length + ' goed.</b><button data-opnieuw>Nog een keer</button><button class="hoofd" data-door>Maak nu je voorpagina</button>' : '<button data-uitleg>Lees de uitleg</button><button class="hoofd" data-check' + (n < B.length ? ' disabled' : '') + '>Controleer</button>') + '</div>';
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t || t.disabled) return;
    if (t.hasAttribute('data-door')) { location.href = '/wereldorde-voorpagina'; return; }
    if (t.hasAttribute('data-start')) { stap = 'spel'; window.scrollTo(0, 0); }
    else if (t.hasAttribute('data-uitleg')) { stap = 'start'; window.scrollTo(0, 0); }
    else if (t.hasAttribute('data-check')) { stap = 'klaar'; window.scrollTo(0, 0); }
    else if (t.hasAttribute('data-opnieuw')) { S = {}; stap = 'spel'; window.scrollTo(0, 0); }
    else S[t.dataset.b] = Number(t.dataset.k);
    teken();
  });
  teken();
})();
