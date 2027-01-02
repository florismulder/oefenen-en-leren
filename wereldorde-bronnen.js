/* Bronnenspel: feit, mening of onbekend. Draait in de browser. De berichten staan in wereldorde-dossier.js. */
(function () {
  'use strict';
  var D = window.WO_DOSSIER, B = D.berichten;
  var KEUZE = ['Feit', 'Mening', 'Onbekend'], app = document.getElementById('app'), S = {}, stap = 'start';
  function start() {
    app.innerHTML = '<p class="rubriek">Opdracht les 3, deel 1 | 12 minuten | tweetallen</p><h1>Feit, mening of onbekend?</h1>' +
      '<p class="intro">Jullie lezen vier korte berichten over de wapenstilstand in Oekraïne. Bij elk bericht kiezen jullie samen: is dit een feit, een mening of onbekend?</p>' +
      '<p class="waarom"><b>Waarom doe je dit?</b> In een oorlog vertellen beide kanten hun eigen verhaal. Als je weet wat zeker is, trap je niet in een verhaal dat niet klopt. Je gebruikt deze berichten straks voor jullie voorpagina. In de toets krijg je ook zulke vragen.</p>' +
      '<h2>Dit betekenen de keuzes</h2><div class="drie"><div><b>Feit</b><span>Je kunt controleren dat het klopt.<br><br><b>Voorbeeld</b>De VS viel op 28 december 2026 een scheepswerf in Havana aan.</span></div><div><b>Mening</b><span>Iemand vindt iets. Een ander kan het er niet mee eens zijn.<br><br><b>Voorbeeld</b>De aanval op Havana was laf.</span></div><div><b>Onbekend</b><span>Iemand zegt dat het zo is, maar niemand kon het controleren.<br><br><b>Voorbeeld</b>Op de scheepswerf werden gevaarlijke wapens gebouwd, zegt Trump.</span></div></div>' +
      '<h2>Dit ga je doen</h2><ol class="stappen"><li>Lees hieronder eerst waar de berichten over gaan. Klik daarna op <b>Start</b>.</li><li>Lees bericht 1. Boven het bericht staat wie het zegt.</li><li>Overleg met elkaar. Gebruik de drie vragen die boven de berichten staan.</li><li>Klik onder het bericht op <b>Feit</b>, <b>Mening</b> of <b>Onbekend</b>.</li><li>Doe hetzelfde met bericht 2, 3 en 4.</li><li>Klik onderaan op <b>Controleer</b>. Lees bij elk bericht de uitleg, ook als je het goed had.</li><li>Klik op <b>Maak nu je voorpagina</b>. Dat is deel 2 van de opdracht.</li></ol>' +
      '<div class="uitleg"><p><b>Hier gaan de berichten over: ' + D.titel.charAt(0).toLowerCase() + D.titel.slice(1) + '</b></p><p>' + D.uitleg + ' Een wapenstilstand is een pauze in het vechten.</p></div>' +
      window.WO_LAPTOP() + '<div class="voet links"><button class="hoofd" data-start>Start</button></div>';
  }
  function teken() {
    if (stap === 'start') return start();
    var klaar = stap === 'klaar', n = Object.keys(S).length, goed = B.filter(function (b, i) { return S[i] === b.goed; }).length;
    app.innerHTML = '<h1>' + D.titel + '</h1>' + (klaar ? '<p>Lees bij elk bericht de uitleg. Snap je waarom het een feit, een mening of onbekend is?</p>' : '<div class="waarom"><b>Stel bij elk bericht deze drie vragen</b><ol class="stappen"><li>Staat er wat iemand vindt? Kies <b>Mening</b>.</li><li>Zegt maar één kant het en kon niemand het controleren? Kies <b>Onbekend</b>.</li><li>Kun je controleren dat het klopt? Kies <b>Feit</b>.</li></ol></div><p>Klik onder elk bericht op een knop. Je hebt er ' + n + ' van de ' + B.length + ' gekozen.</p>') +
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
