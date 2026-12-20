(function () {
  'use strict';
  var D = window.EU4, KEY = 'eu-level4-proef-v3';
  function $(id) { return document.getElementById(id); }
  function leeg() { return { stap: 1, vlag: [], chk: {}, kop: D.KOP, tekst: '', bron: '', ergste: '', post: '', pers: '', wie: '', n1: '', n2: '', klas: '', intro: false }; }
  var S = leeg(), open = {};
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  function bewaar() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function zin(id) { return D.ZINNEN.filter(function (z) { return z.id === id; })[0]; }
  function bron(id) { return D.BRONNEN.filter(function (b) { return b.id === id; })[0]; }
  function gedaan(id) { return !!(S.chk[id] && S.chk[id].ok !== undefined); }
  function origineel() { var r = ['', '', '', '', '']; D.ZINNEN.forEach(function (z) { r[z.al] += (r[z.al] ? ' ' : '') + z.t; }); return r.join('\n\n'); }
  function gevonden() { return D.ZINNEN.filter(function (z) { return !z.k && S.chk[z.id] && S.chk[z.id].ok; }).length; }
  function onterecht() { return D.ZINNEN.filter(function (z) { return z.k && S.chk[z.id] && S.chk[z.id].v === 'fout'; }).length; }
  function aantalGedaan() { return D.ZINNEN.filter(function (z) { return gedaan(z.id); }).length; }
  var alles = $('inhoud');

  function stappen() {
    var n = aantalGedaan(), ok2 = S.vlag.length > 0, ok3 = n >= 3 && S.vlag.every(gedaan);
    var rij = [[1, 'Lees'], [2, 'Check'], [3, 'Schrijf'], [4, 'Inleveren']], h = '';
    rij.forEach(function (r) {
      var uit = (r[0] === 2 && !ok2) || (r[0] === 3 && !ok3) || (r[0] === 4 && !(ok3 && S.klaarSchrijf));
      h += '<button data-s="' + r[0] + '"' + (S.stap === r[0] ? ' aria-current="step"' : '') + (uit ? ' disabled' : '') + '>' + r[0] + '. ' + r[1] + '</button>';
    });
    $('stappen').innerHTML = h;
    $('voortgang').textContent = 'Gecheckt ' + n;
  }
  $('stappen').onclick = function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; ga(+b.dataset.s); };
  function ga(s) { S.stap = s; bewaar(); render(); window.scrollTo(0, 0); }

  function openUitleg() {
    var o = document.getElementById('uitlegvlak'); if (o) { o.remove(); return; }
    o = document.createElement('div'); o.id = 'uitlegvlak'; o.className = 'uitlegvlak';
    o.innerHTML = '<div class="uitlegkaart" role="dialog" aria-label="Uitleg"><h2>Zo werkt het</h2><ol class="uitleg"><li><b>Lees.</b> Lees het bericht. Tik op zinnen waar je aan twijfelt. Je mag er maximaal ' + D.MAXVLAG + ' markeren.</li><li><b>Check.</b> Open de bronnen. Zegt de bron dat de zin klopt? Kies dan klopt of klopt niet. Klopt het niet, kies dan de goede versie.</li><li><b>Schrijf.</b> Schrijf het bericht opnieuw met de goede feiten. Schrijf ook je bronnen op, wie wat deed bij deze wet en welke fout het ergst was. Maak daarna een sociale post en leg uit waarom persvrijheid belangrijk is.</li><li><b>Inleveren.</b> Vul jullie namen en klas in. Download de pdf en lever hem in via Teams.</li></ol><p>Niet elke zin is fout. Een goede zin als fout aanmerken kost je punten.</p><div class="knoppen"><button class="hoofd" id="uitlegdicht">Sluiten</button></div></div>';
    document.body.appendChild(o); document.getElementById('uitlegdicht').onclick = function () { o.remove(); };
  }
  document.getElementById('uitlegknop').onclick = openUitleg;

  function render() {
    var y = window.scrollY;
    if (S.stap === 1) stap1(); else if (S.stap === 2) stap2(); else if (S.stap === 3) stap3(); else stap4();
    stappen(); window.scrollTo(0, y);
  }

  // ---- 1: lezen en markeren
  function stap1() {
    var h = '';
    if (!S.intro) {
      h += '<div class="opdracht"><h1>Je bent eindredacteur</h1><p>Dit nieuwsbericht staat klaar voor de website. Een collega schreef het snel. Het gaat over een echte Europese wet voor mediavrijheid. Er staan <b>fouten</b> in over de wet en over hoe de EU werkt.</p><p>Jij en je maatje maken het bericht weer goed. Eerst markeren, dan checken in bronnen, dan herschrijven. Daarna maken jullie een sociale post en leggen jullie uit waarom persvrijheid belangrijk is. Jullie hebben ongeveer 40 minuten.</p><div class="knoppen"><button class="hoofd" id="begin">Aan de slag</button></div></div>';
      alles.innerHTML = h; $('begin').onclick = function () { S.intro = true; bewaar(); render(); }; return;
    }
    h += '<p><b>Tik op zinnen waar je aan twijfelt.</b> Markeer er maximaal ' + D.MAXVLAG + ' en check ze in de bronnen. Niet elke zin is fout. Een goede zin als fout aanmerken kost je punten.</p>';
    h += '<article class="krant"><div class="kkop">DE NIEUWSDESK</div><div class="kdatum">Online editie, nog niet gepubliceerd</div><hr><div class="ktitel">' + esc(S.kop === undefined ? D.KOP : D.KOP) + '</div>';
    var al = ['', '', '', '', ''];
    D.ZINNEN.forEach(function (z) {
      var v = S.vlag.indexOf(z.id) > -1, g = gedaan(z.id);
      var kl = g ? ' gedaan ' + (S.chk[z.id].ok ? 'ok' : 'nee') : '';
      al[z.al] += '<button class="zin' + kl + '" data-z="' + z.id + '" aria-pressed="' + v + '"' + (g ? ' disabled' : '') + '>' + esc(z.t) + '</button> ';
    });
    h += al.map(function (a) { return '<p class="alinea">' + a + '</p>'; }).join('') + '</article>';
    var nieuw = S.vlag.filter(function (id) { return !gedaan(id); }).length;
    h += '<p class="klein">Gemarkeerd: ' + S.vlag.length + ' van ' + D.MAXVLAG + '. Groen is goed gechecht, rood klopte niet.</p>';
    h += '<div class="knoppen"><button class="hoofd" id="check"' + (S.vlag.length ? '' : ' disabled') + '>' + (nieuw ? 'Ga checken (' + nieuw + ')' : 'Naar de check') + '</button></div>';
    alles.innerHTML = h;
    alles.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'check') return ga(2);
      if (!b.dataset.z) return;
      var i = S.vlag.indexOf(b.dataset.z);
      if (i > -1) S.vlag.splice(i, 1); else if (S.vlag.length < D.MAXVLAG) S.vlag.push(b.dataset.z); else return;
      bewaar(); render();
    };
  }

  // ---- 2: checken
  function stap2() {
    var h = '<h1>Check je zinnen</h1><p>Zoek in de bronnen. Open er minstens één. Zeg dan of de zin klopt.</p>';
    var f = gevonden(), n = aantalGedaan();
    if (n) h += '<div class="cijfers"><div><b>' + f + ' van ' + D.FOUTEN + '</b>fouten gevonden</div><div><b>' + n + '</b>zinnen gecheckt</div></div>';
    S.vlag.forEach(function (id) {
      var z = zin(id), c = S.chk[id] || {}, g = gedaan(id);
      h += '<section class="kaartje' + (g ? ' klaar' : '') + '" data-id="' + id + '"><blockquote>' + esc(z.t) + '</blockquote>';
      h += '<div class="bronnen">';
      D.BRONNEN.forEach(function (b) { var o = open[id + b.id]; h += '<button data-b="' + b.id + '" aria-pressed="' + !!o + '">' + esc(b.naam) + '</button>'; });
      h += '</div>';
      D.BRONNEN.forEach(function (b) {
        if (!open[id + b.id]) return;
        h += '<div class="bronblok"><b>' + esc(b.naam) + '</b> <span class="adres">' + esc(b.adres) + '</span><ul>' + b.tekst.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';
      });
      if (g) {
        h += '<p class="' + (c.ok ? 'goed' : 'fout') + '">' + (c.ok ? 'Goed gedaan.' : (z.k ? 'Deze zin klopte juist wel.' : 'Dit was niet de goede verbetering.')) + '</p><div class="uitleg">' + esc(z.uitleg) + '</div>';
      } else if (c.b && c.b.length) {
        if (c.v === 'fout') {
          h += '<p><b>Wat is de goede zin?</b></p>';
          var volg = z.opties.map(function (o, i) { return i; }); if (z.al) volg = volg.slice(z.al % 3).concat(volg.slice(0, z.al % 3));
          volg.forEach(function (i) { h += '<button class="optie" data-f="' + i + '">' + esc(z.opties[i]) + '</button>'; });
        } else {
          h += '<div class="keuze"><button class="hoofd" data-v="klopt">Deze zin klopt</button><button class="stil" data-v="fout">Deze zin klopt niet</button></div>';
        }
      } else h += '<p class="klein">Open eerst een bron.</p>';
      h += '</section>';
    });
    var klaar = S.vlag.every(gedaan);
    h += '<div class="knoppen"><button class="stil" id="terug">Nog een zin markeren</button><button class="hoofd" id="door"' + (klaar && n >= 3 ? '' : ' disabled') + '>Naar schrijven</button></div>';
    if (klaar && n < 3) h += '<p class="klein">Check minstens 3 zinnen.</p>';
    alles.innerHTML = h;
    alles.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'terug') return ga(1);
      if (b.id === 'door') return ga(3);
      var k = b.closest('.kaartje'); if (!k) return; var id = k.dataset.id, z = zin(id), c = S.chk[id] || (S.chk[id] = { b: [] });
      if (b.dataset.b) { open[id + b.dataset.b] = !open[id + b.dataset.b]; if (open[id + b.dataset.b] && c.b.indexOf(b.dataset.b) < 0) c.b.push(b.dataset.b); }
      else if (b.dataset.v === 'klopt') { c.v = 'klopt'; c.ok = z.k; }
      else if (b.dataset.v === 'fout') { c.v = 'fout'; if (z.k) c.ok = false; }
      else if (b.dataset.f !== undefined) { c.f = +b.dataset.f; c.ok = !z.k && c.f === z.goed; }
      bewaar(); render();
    };
  }

  // ---- 3: schrijven
  function schrijfFout() {
    if (S.kop.trim().length < 10) return 'Schrijf een kop van minstens 10 tekens.';
    if (S.kop.trim() === D.KOP) return 'Schrijf een betere kop. De eerste kop zegt te veel.';
    var t = S.tekst.trim();
    if (t.length < 250) return 'Je tekst is te kort. Schrijf het hele bericht.';
    if (t === origineel().trim()) return 'Je tekst is nog hetzelfde als het eerste bericht. Verbeter de fouten.';
    var blijft = D.ZINNEN.filter(function (z) { return !z.k && S.chk[z.id] && S.chk[z.id].ok && S.tekst.indexOf(z.t) > -1; })[0];
    if (blijft) return 'Deze foute zin staat er nog in: "' + blijft.t + '"';
    if (S.bron.trim().length < 20) return 'Schrijf op welke bronnen je gebruikte.';
    if (S.wie.trim().length < 60) return 'Leg in minstens twee zinnen uit wie wat deed bij deze wet.';
    if (S.ergste.trim().length < 40) return 'Leg uit welke fout het ergst was voor de lezer.';
    if (S.post.trim().length < 80) return 'Schrijf een sociale post van minstens 80 tekens.';
    if (S.post.trim().length > 280) return 'Je sociale post is te lang. Maximaal 280 tekens, nu ' + S.post.trim().length + '.';
    if (S.pers.trim().length < 80) return 'Leg in minstens twee zinnen uit waarom persvrijheid belangrijk is.';
    return '';
  }
  function veld(id, label, rows, extra) { var v = S[id]; return '<label for="v-' + id + '">' + label + '</label>' + (rows ? '<textarea id="v-' + id + '" data-v="' + id + '" rows="' + rows + '" class="' + (extra || '') + '">' + esc(v) + '</textarea>' : '<input id="v-' + id + '" data-v="' + id + '" maxlength="90" value="' + esc(v) + '">'); }
  function stap3() {
    if (!S.tekst) S.tekst = origineel();
    var h = '<h1>Schrijf het bericht goed</h1><p>Haal de fouten eruit. Pas de tekst aan zodat alles klopt. Je mag zinnen herschrijven, schrappen of toevoegen.</p>';
    h += veld('kop', 'Kop', 0) + veld('tekst', 'Het bericht', 0 + 12, 'lang');
    h += veld('bron', 'Welke bronnen gebruikte je?', 3) + veld('wie', 'Wie deed wat bij deze wet? Noem de Commissie, het Parlement, de Raad van de EU en het Hof van Justitie.', 4) + veld('ergste', 'Welke fout was het ergst voor de lezer? Waarom?', 3);
    h += '<h2>Twee extra opdrachten</h2>' + veld('post', 'Sociale post. Schrijf een korte post voor Instagram of TikTok (maximaal 280 tekens) die jongeren uitlegt wat deze wet voor journalisten doet.', 3) + '<p class="klein" id="postteller">' + S.post.trim().length + ' van 280 tekens</p>' + veld('pers', 'Persvrijheid. Waarom is het voor een democratie belangrijk dat journalisten hun bronnen geheim mogen houden? Leg het uit in minstens twee zinnen.', 4);
    h += '<p class="foutmeld" id="melding" role="status"></p><div class="knoppen"><button class="stil" id="terug">Terug naar de check</button><button class="hoofd" id="verder">Naar inleveren</button></div>';
    alles.innerHTML = h;
    alles.oninput = function (e) { var k = e.target.dataset.v; if (!k) return; S[k] = e.target.value; bewaar(); if (k === 'post') { var pt = $('postteller'); if (pt) pt.textContent = S.post.trim().length + ' van 280 tekens'; } };
    alles.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'terug') return ga(2);
      if (b.id === 'verder') { var f = schrijfFout(); $('melding').textContent = f; if (!f) { S.klaarSchrijf = true; ga(4); } else S.klaarSchrijf = false; }
    };
  }

  // ---- 4: inleveren
  function stap4() {
    var h = '<h1>Inleveren</h1><div class="cijfers"><div><b>' + gevonden() + ' van ' + D.FOUTEN + '</b>fouten gevonden</div><div><b>' + onterecht() + '</b>goede zinnen onterecht afgekeurd</div></div>';
    h += '<p>Jullie leveren samen één pdf in. Jullie krijgen allebei hetzelfde cijfer. Download de pdf en lever hem in bij de opdracht in Teams.</p>';
    h += '<label for="n1">Naam 1</label><input id="n1" maxlength="60" value="' + esc(S.n1) + '"><label for="n2">Naam 2</label><input id="n2" maxlength="60" value="' + esc(S.n2) + '"><label for="klas">Klas</label><input id="klas" maxlength="20" value="' + esc(S.klas) + '">';
    h += '<p class="foutmeld" id="melding" role="status"></p><div class="knoppen"><button class="stil" id="terug">Terug naar schrijven</button><button class="hoofd" id="pdf">Download de pdf</button></div>';
    h += '<hr><p><b>Tussendoor opslaan.</b> Je werk staat alleen in deze browser. Sla het op als bestand om later verder te gaan.</p><div class="knoppen"><button class="stil" id="opslaan">Tussendoor opslaan</button><label class="stil knoplabel" for="laad">Verder gaan<input type="file" id="laad" accept=".json,application/json" hidden></label></div><p id="laadmelding" role="status"></p>';
    alles.innerHTML = h;
    alles.oninput = function (e) { if (['n1', 'n2', 'klas'].indexOf(e.target.id) > -1) { S[e.target.id] = e.target.value.trim(); bewaar(); } };
    alles.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'terug') return ga(3);
      if (b.id === 'pdf') { var m = $('melding'); if (!S.n1 || !S.n2 || !S.klas) { m.textContent = 'Vul beide namen en de klas in.'; return; } m.textContent = ''; pdf(); }
      if (b.id === 'opslaan') { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = 'eindredactie-tussenstand.json'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
    };
    $('laad').onchange = function (e) {
      var f = e.target.files[0], m = $('laadmelding'); if (!f) return; var r = new FileReader();
      r.onload = function () { try { var o = JSON.parse(r.result); if (!o || !o.vlag) throw 0; S = Object.assign(leeg(), o); bewaar(); render(); } catch (x) { m.className = 'fout'; m.textContent = 'Dit bestand kan ik niet lezen. Kies het bestand van Tussendoor opslaan.'; } };
      r.readAsText(f);
    };
  }
  function pdf() {
    var d = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }), y = 18;
    function regels(t, x, yy, max, s, stijl) { d.setFont('helvetica', stijl || 'normal'); d.setFontSize(s); var r = d.splitTextToSize(String(t), max); d.text(r, x, yy); return yy + r.length * s * 0.42; }
    function blok(kop, t) { if (y > 262) { d.addPage(); y = 18; } y = regels(kop, 16, y + 4, 178, 10, 'bold'); (String(t || '(leeg)')).split('\n').forEach(function (p) { if (y > 275) { d.addPage(); y = 18; } y = regels(p || ' ', 16, y + 0.5, 178, 10); }); }
    y = regels('Ingeleverd werk: De Eindredactie (EU, les 4)', 16, y, 178, 14, 'bold');
    y = regels('Namen: ' + S.n1 + ' en ' + S.n2 + '    Klas: ' + S.klas, 16, y + 2, 178, 10);
    blok('Uitkomst van de check', 'Fouten gevonden: ' + gevonden() + ' van ' + D.FOUTEN + '. Goede zinnen onterecht afgekeurd: ' + onterecht() + '.');
    D.ZINNEN.forEach(function (z) {
      var c = S.chk[z.id], tekst;
      if (!S.vlag.some(function (v) { return v === z.id; }) || !c) tekst = 'Niet gemarkeerd.';
      else tekst = 'Keuze: ' + (c.v === 'klopt' ? 'klopt' : 'klopt niet') + (c.v === 'fout' && c.f !== undefined ? '. Gekozen verbetering: ' + z.opties[c.f] : '') + '. Bronnen geopend: ' + (c.b || []).map(function (b) { return bron(b).naam; }).join(', ') + '.';
      blok('[' + z.id + '] ' + z.t, tekst);
    });
    blok('Nieuwe kop', S.kop); blok('Nieuw bericht', S.tekst); blok('Gebruikte bronnen', S.bron); blok('Wie deed wat bij deze wet', S.wie); blok('Ergste fout voor de lezer', S.ergste); blok('Sociale post', S.post); blok('Waarom persvrijheid belangrijk is', S.pers);
    d.save('EU-les4-eindredactie-' + (S.klas + '-' + S.n1 + '-' + S.n2).replace(/[^A-Za-z0-9À-ÿ _-]/g, '').replace(/\s+/g, '-') + '.pdf');
  }
  render();
})();
