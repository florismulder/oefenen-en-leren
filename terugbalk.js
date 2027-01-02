(function () {
  var p = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '').replace(/\/$/, '');
  var VAKKEN = {
    '/reader': 'geschiedenis', '/toetsvraag': 'geschiedenis', '/tijdlijn': 'geschiedenis', '/koude-oorlog/tijdlijn': 'geschiedenis', '/oefenen-koude-oorlog': 'geschiedenis', '/koude-oorlog/oefenen': 'geschiedenis', '/koude-oorlog/toetsvraag': 'geschiedenis', '/koude-oorlog/reader': 'geschiedenis', '/kaart': 'geschiedenis', '/koude-oorlog/kaart': 'geschiedenis',
    '/wereldorde-reader': 'geschiedenis', '/wereldorde-oefenen': 'geschiedenis', '/wereldorde-kaart': 'geschiedenis', '/wereldorde-reisgids': 'geschiedenis', '/wereldorde-bronnenspel': 'geschiedenis', '/wereldorde-voorpagina': 'geschiedenis',
    '/reader-gemeente': 'politiek', '/gemeente/reader': 'politiek',
    '/oefenen-gemeente': 'politiek', '/gemeente/oefenen': 'politiek',
    '/speurtocht-gemeente': 'politiek', '/gemeente/speurtocht': 'politiek', '/speurtocht-docent': 'politiek', '/gemeente/resultaten': 'politiek',
    '/flash': 'politiek',
    '/simulator-gemeente': 'politiek', '/gemeente/simulator': 'politiek',
    '/burgerinitiatief': 'politiek', '/gemeente/burgerinitiatief': 'politiek',
    '/escape-gemeente': 'politiek', '/gemeente/escape': 'politiek',
    '/fotografie/webshop': 'fotografie'
  };
  var DOCENT = { '/wereldorde-kaart-docent': 1, '/docent-klassen': 1, '/quiz-docent': 1, '/woordwolk-docent': 1, '/peiling-docent': 1, '/escape-docent': 1, '/elearning-docent': 1, '/gemeente/escape-bord': 1 };
  var docent = !!DOCENT[p];
  var vak = docent ? null : VAKKEN[p];
  /* E-learningseries van Techniek MR3 (zelfde codes als in app.js) */
  var TECHNIEK = { '648bf75fde': 1, '5dc29bac7c': 1, '0d17b1acfa': 1 };
  if (p === '/elearning' && TECHNIEK[new URLSearchParams(location.search).get('s')]) vak = 'techniek';
  var NAAM = { politiek: 'Politiek', geschiedenis: 'Geschiedenis', fotografie: 'Fotografie', techniek: 'Techniek MR3' };
  var href = docent ? '/docent' : (vak ? '/' + vak : '/');
  var tekst = docent ? 'Terug naar docentenpagina' : (vak ? 'Terug naar ' + NAAM[vak] : 'Terug naar start');
  var bar = document.createElement('nav');
  bar.setAttribute('aria-label', 'Terug');
  bar.className = 'terugbalk';
  bar.style.cssText = 'position:sticky;top:0;z-index:50;background:' + (docent ? '#fff;border-bottom:3px solid #FF00E7' : (vak === 'politiek' ? '#14305F' : '#FF00E7')) + ';padding:10px 16px;font:700 14px \'Courier New\',Courier,monospace;letter-spacing:1.5px;text-transform:uppercase;';
  var a = document.createElement('a');
  a.href = href;
  a.textContent = '← ' + tekst;
  a.style.cssText = 'color:' + (docent ? '#1a1a1a' : '#fff') + ';text-decoration:none;display:inline-block;padding:4px 0;';
  bar.appendChild(a);
  document.body.insertBefore(bar, document.body.firstChild);
  var st = document.createElement('style');
  st.textContent = '@media print{.terugbalk{display:none!important}}';
  document.head.appendChild(st);
})();
