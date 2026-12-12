/* Bronnenspel: feit, mening of onbekend. Draait in de browser.
   De berichten hieronder gaan over een verzonnen land. Vervang ze door echte berichten met bron, datum en link. */
(function () {
  'use strict';
  var B = [
    { bron: 'Persbureau van Voorbeeldland', zin: 'Buurland sloot maandag de dam in de rivier.', goed: 0, uitleg: 'Je kunt controleren of de dam dicht is en op welke dag.' },
    { bron: 'Staatszender van Voorbeeldland', zin: 'Buurland doet dit om onze boeren kapot te maken.', goed: 1, uitleg: 'De zender vult in wat Buurland wil. Dat is een oordeel.' },
    { bron: 'Krant uit Buurland', zin: 'De dam is dicht voor onderhoud, zegt onze regering.', goed: 0, uitleg: 'Je kunt controleren dat de regering dit zegt. Of het klopt, moet je apart checken.' },
    { bron: 'Bericht op sociale media', zin: 'Volgende maand begint er zeker een oorlog.', goed: 2, uitleg: 'Niemand kan nu weten wat er volgende maand gebeurt.' },
    { bron: 'Krant uit een derde land', zin: 'De aanpak van beide regeringen is kinderachtig.', goed: 1, uitleg: 'Kinderachtig is wat de schrijver ervan vindt.' }
  ];
  var KEUZE = ['Feit', 'Mening', 'Onbekend'], app = document.getElementById('app'), S = {}, klaar = false;
  function teken() {
    var n = Object.keys(S).length, goed = B.filter(function (b, i) { return S[i] === b.goed; }).length;
    app.innerHTML = '<h1>Feit, mening of onbekend?</h1><p>Feit: je kunt het controleren. Mening: iemand vindt iets. Onbekend: niemand kan het nu weten.</p><p><b>Oefenberichten over een verzonnen land.</b></p>' +
      B.map(function (b, i) {
        return '<div class="kaartje"><p class="bron">Bericht ' + (i + 1) + ' | ' + b.bron + '</p><p class="zin">' + b.zin + '</p><div class="keuze">' + KEUZE.map(function (k, j) { return '<button data-b="' + i + '" data-k="' + j + '" aria-pressed="' + (S[i] === j) + '"' + (klaar ? ' disabled' : '') + '>' + k + '</button>'; }).join('') + '</div>' +
          (klaar ? '<p class="uitleg"><b>' + (S[i] === b.goed ? 'Goed. ' : 'Niet goed. Het is: ' + KEUZE[b.goed].toLowerCase() + '. ') + '</b>' + b.uitleg + '</p>' : '') + '</div>';
      }).join('') +
      '<div class="voet">' + (klaar ? '<b>' + goed + ' van ' + B.length + ' goed.</b><button data-opnieuw>Nog een keer</button>' : '<button class="hoofd" data-check' + (n < B.length ? ' disabled' : '') + '>Controleer</button>') + '</div>';
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t || t.disabled) return;
    if (t.hasAttribute('data-check')) klaar = true;
    else if (t.hasAttribute('data-opnieuw')) { S = {}; klaar = false; window.scrollTo(0, 0); }
    else S[t.dataset.b] = Number(t.dataset.k);
    teken();
  });
  teken();
})();
