/* Gedeeld door de opdrachten van De nieuwe wereldorde: melding over laptop en browser. */
window.WO_LAPTOP = function () {
  var ua = navigator.userAgent, mobiel = /Android|iPhone|iPad|Mobile/i.test(ua) || Math.min(screen.width, window.innerWidth) < 700, goed = /Chrome\/|Edg\//.test(ua) && !/OPR\//.test(ua);
  return '<div class="laptop' + (mobiel || !goed ? ' fout' : '') + '" role="note"><b>Maak deze opdracht op een laptop, in Chrome of Edge.</b><span>' +
    (mobiel ? 'Je zit nu op een telefoon of tablet. Pak je laptop en open deze pagina opnieuw.' : !goed ? 'Je gebruikt nu een andere browser. Open deze pagina opnieuw in Chrome of Edge.' : 'Op je telefoon kun je hem niet goed maken en niet goed bewaren als pdf.') + '</span></div>';
};
