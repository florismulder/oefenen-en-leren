/* Burgerinitiatief Amsterdam. Alles blijft in deze browser. Er gaat niets naar een server. */
(function () {
  const D = window.BI;
  const app = document.getElementById('app');
  const KEY = 'burgerinitiatief_amsterdam_v1';
  const SCHERMEN = ['start', 'initiatief', 'argumenten', 'raad', 'voorstel', 'controle', 'brief', 'toets'];
  const VRAGEN = [
    { v: 'Aan wie bied je een burgerinitiatief aan?', o: ['Het college van burgemeester en wethouders', 'De gemeenteraad. De burgemeester is voorzitter.', 'De Tweede Kamer', 'De provincie Noord-Holland'], j: 1, u: 'Je biedt het initiatief aan de gemeenteraad aan. De burgemeester is voorzitter van de raad en neemt het aan.' },
    { v: 'Wie beslist uiteindelijk of het voorstel doorgaat?', o: ['De burgemeester', 'De inwoners die het initiatief hebben bedacht', 'De wethouder van het onderwerp', 'De gemeenteraad. Zij stemt over het voorstel.'], j: 3, u: 'De raad beslist. De raad is gekozen door de inwoners en stemt over voorstellen. Heb je een meerderheid, dan gaat het door.' },
    { v: 'Wie voert het voorstel uit als het is goedgekeurd?', o: ['De gemeenteraad', 'De initiatiefnemers zelf', 'Het college van burgemeester en wethouders', 'De Tweede Kamer'], j: 2, u: 'Het college voert besluiten van de raad uit, samen met de ambtenaren. De raad controleert of het college dat goed doet.' }
  ];
  const MAX_POGINGEN = 2;

  function leeg() {
    return {
      scherm: 'start', onderwerp: '', titel: '', namen: ['', '', ''], probleem: '', quiz: ['', '', ''], gecheckt: false,
      args: [{ thema: '', tekst: '' }, { thema: '', tekst: '' }, { thema: '', tekst: '' }],
      reacties: {}, open: '', kies: '',
      eis: '', geld: '',
      toets: { vraag: '', a: '', b: '', c: '', d: '', juist: '', uitleg: '' }
    };
  }
  let S = leeg();
  try {
    const o = JSON.parse(store.get(KEY) || 'null');
    if (o && typeof o === 'object') {
      S = Object.assign(leeg(), o);
      S.toets = Object.assign(leeg().toets, o.toets || {});
      if (!Array.isArray(S.args) || S.args.length !== 3) S.args = leeg().args;
      if (!Array.isArray(S.namen) || S.namen.length !== 3) S.namen = [o.naam || '', '', ''];
    }
  } catch (e) { S = leeg(); }
  if (SCHERMEN.indexOf(S.scherm) < 0) S.scherm = 'start';
  function bewaar() { try { store.set(KEY, JSON.stringify(S)); } catch (e) { /* niet erg */ } }

  const namenLijst = () => S.namen.map(n => n.trim()).filter(Boolean);
  const namenTekst = () => { const l = namenLijst(); return l.length > 1 ? l.slice(0, -1).join(', ') + ' en ' + l[l.length - 1] : l.join(''); };
  function slug(t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ''); }
  const voornamenBestand = () => namenLijst().map(n => slug(n.split(/\s+/)[0])).filter(Boolean).join('-') || 'naamloos';
  const onderwerp = () => D.ONDERWERPEN.find(o => o.id === S.onderwerp);
  const thema = id => D.THEMAS.find(t => t.id === id);
  const partij = id => D.PARTIJEN.find(p => p.id === id);

  /* Spelregel: standpunt en argument bepalen samen de reactie. */
  function niveau(sp, thId) {
    const g = sp.g || [];
    const pas = g.indexOf(thId) >= 0;
    if (sp.s === 'voor') return 'ja';
    if (sp.s === 'deels') return pas ? 'ja' : 'misschien';
    if (sp.s === 'tegen') return pas ? 'misschien' : 'nee';
    return 'weet';
  }
  function jaZetels() { return D.PARTIJEN.reduce((n, p) => n + (S.reacties[p.id] && S.reacties[p.id].niveau === 'ja' ? p.zetels : 0), 0); }
  const kostArg = sp => sp.s === 'deels' || sp.s === 'tegen';
  function gebruikt(i, behalvePid) {
    const o = onderwerp();
    return D.PARTIJEN.filter(p => p.id !== behalvePid && S.reacties[p.id] && S.reacties[p.id].arg === i && kostArg(o.partijen[p.id])).length;
  }
  const MAX_ARG = 2;
  const meerderheid = () => jaZetels() >= D.MEERDERHEID;
  const NIV = { ja: 'Ja', misschien: 'Twijfelt', nee: 'Nee', weet: 'Geen standpunt' };

  function stappen() {
    const i = SCHERMEN.indexOf(S.scherm);
    return '<div class="bi-stappen" aria-hidden="true">' + SCHERMEN.map((_, k) => '<span class="' + (k < i ? 'klaar' : k === i ? 'nu' : '') + '"></span>').join('') + '</div>';
  }
  function gaNaar(s) { S.scherm = s; bewaar(); render(); window.scrollTo(0, 0); }
  function bronnen(lijst) {
    if (!lijst || !lijst.length) return '<p class="bi-bron">Bron: geen standpunt gevonden.</p>';
    return '<p class="bi-bron">Bron: ' + lijst.map(b => '<a href="' + esc(b.url) + '" target="_blank" rel="noopener">' + esc(b.titel) + '</a>').join(' · ') + '</p>';
  }

  /* ---------- Schermen ---------- */
  function start() {
    return '<p class="bi-label">Oefening</p><h1>Maak een burgerinitiatief</h1>' +
      '<p class="bi-lead">Jij bent inwoner van Amsterdam. Je wilt dat iets verandert. Je schrijft een voorstel, zoekt steun in de gemeenteraad en geeft het aan de burgemeester.</p>' +
      '<p class="bi-uitleg">De gemeenteraad heeft 45 zetels. Je hebt 23 zetels nodig voor een meerderheid. Per partij lees je wat er in het programma staat. Dit is een oefening. De partijen reageren op basis van hun programma, ze beloven niets echts.</p>' +
      '<h2>Wie maken dit initiatief?</h2><p class="bi-uitleg">Werk met z\'n tweeën of drieën. Vul voor- en achternaam in. Jullie namen komen onder het initiatief en jullie voornamen in de naam van het bestand.</p>' +
      '<div class="bi-namen">' + ['Naam 1', 'Naam 2', 'Naam 3 (alleen bij een trio)'].map((l, i) => '<div><label for="n' + i + '">' + l + '</label><input type="text" id="n' + i + '" data-naam="' + i + '" maxlength="60" autocomplete="off" value="' + esc(S.namen[i]) + '"></div>').join('') + '</div>' +
      '<p class="bi-fout" id="fout" role="alert"></p>' +
      '<h2>Kies je onderwerp</h2><div class="bi-keuze">' +
      D.ONDERWERPEN.map(o => '<button type="button" class="bi-onderwerp" data-actie="onderwerp" data-id="' + o.id + '"><span class="bi-tag">' + o.icon + '</span><b>' + esc(o.naam) + '</b><small>' + esc(o.kort) + '</small></button>').join('') + '</div>';
  }
  function initiatief() {
    const o = onderwerp();
    return '<p class="bi-label">Stap 1 van 7 · ' + esc(o.naam) + '</p><h1>Jouw initiatief</h1>' +
      '<div class="bi-voorstel"><b>Het voorstel:</b> ' + esc(o.voorstel) + '</div>' +
      '<label for="titel">Titel van je initiatief</label><input type="text" id="titel" maxlength="80" placeholder="Bijvoorbeeld: ' + esc(o.voorbeeldTitel) + '" value="' + esc(S.titel) + '">' +
      '<label for="probleem">Wat is het probleem?</label><p class="bi-uitleg">' + esc(o.probleem) + ' Schrijf 2 of 3 zinnen.</p><textarea id="probleem" maxlength="600">' + esc(S.probleem) + '</textarea>' +
      '<p class="bi-fout" id="fout" role="alert"></p>' +
      '<div class="bi-acties"><button class="btn ghost" data-actie="terug" data-naar="start">Ander onderwerp</button><button class="btn" data-actie="naar-argumenten">Verder</button></div>';
  }
  function argumenten() {
    return '<p class="bi-label">Stap 2 van 7</p><h1>Drie argumenten</h1>' +
      '<p class="bi-lead">Waarom moet de raad dit doen? Schrijf drie argumenten. Kies bij elk argument waar het over gaat.</p>' +
      '<p class="bi-uitleg">Je kiest straks per partij welk argument je gebruikt. Niet elk argument werkt bij elke partij.</p>' +
      '<div class="bi-argrij">' + S.args.map((a, i) => '<div class="bi-arg"><b>Argument ' + (i + 1) + '</b><div class="bi-chips" role="group" aria-label="Waar gaat argument ' + (i + 1) + ' over?">' +
        D.THEMAS.map(t => '<button type="button" class="bi-chip" aria-pressed="' + (a.thema === t.id) + '" data-actie="thema" data-i="' + i + '" data-id="' + t.id + '" title="' + esc(t.uitleg) + '">' + esc(t.naam) + '</button>').join('') +
        '<small>' + (a.thema ? esc(thema(a.thema).uitleg) : 'Kies een thema.') + '</small></div>' +
        '<textarea data-arg="' + i + '" maxlength="300" placeholder="Schrijf je argument in 1 of 2 zinnen." aria-label="Argument ' + (i + 1) + '">' + esc(a.tekst) + '</textarea></div>').join('') + '</div>' +
      '<p class="bi-fout" id="fout" role="alert"></p>' +
      '<div class="bi-acties"><button class="btn ghost" data-actie="terug" data-naar="initiatief">Terug</button><button class="btn" data-actie="naar-raad">Naar de gemeenteraad</button></div>';
  }
  function stippen() {
    let h = '';
    D.PARTIJEN.forEach(p => {
      const r = S.reacties[p.id];
      const kl = r ? r.niveau : '';
      for (let k = 0; k < p.zetels; k++) h += '<i class="' + kl + '"' + (kl === 'ja' ? ' style="background:' + p.kleur + ';border-color:' + p.kleur + '"' : '') + '></i>';
    });
    return '<div class="bi-stippen" role="img" aria-label="Zetels in de raad. ' + jaZetels() + ' van ' + D.ZETELS + ' zeggen ja.">' + h + '</div>';
  }
  function paneel() {
    const p = partij(S.open);
    if (!p) return '';
    const o = onderwerp();
    const sp = o.partijen[p.id];
    const r = S.reacties[p.id];
    const over = MAX_POGINGEN - (r ? r.pogingen : 0);
    let h = '<div class="bi-paneel" id="paneel"><h2>' + esc(p.naam) + ' · ' + p.zetels + ' zetel' + (p.zetels > 1 ? 's' : '') + '</h2>';
    if (p.sub) h += '<p class="bi-uitleg">' + esc(p.sub) + '</p>';
    if (p.coalitie) h += '<p class="bi-uitleg">Deze partij zit in het college.</p>';
    h += '<h3 style="margin:12px 0 4px;font-size:15px">Wat vindt deze partij?</h3><p style="margin:0">' + esc(sp.t) + '</p>' + (sp.maar && kostArg(sp) ? '<p class="bi-uitleg" style="margin-top:6px">Let op: deze partij wil dan wel iets terug.</p>' : '') + bronnen(sp.bron);
    if (r) {
      h += '<div class="bi-reactie ' + r.niveau + '" aria-live="polite"><p><b>' + NIV[r.niveau] + '.</b> ' + esc(r.zin) + '</p>' + (r.maar ? '<p><b>Voorwaarde:</b> ' + esc(r.maar) + '</p>' : '') + '</div>';
    }
    const klaar = r && (r.niveau === 'ja' || !kostArg(sp));
    if (!klaar && over > 0) {
      if (!kostArg(sp)) {
        h += '<div class="bi-acties"><button class="btn" data-actie="vraag">Vraag om steun</button><button class="btn ghost" data-actie="sluit">Sluit</button></div>';
      } else {
        h += '<p class="bi-uitleg" style="margin-top:12px">' + (r ? 'Je mag nog ' + over + ' keer een ander argument proberen.' : 'Welk argument gebruik je bij deze partij?') + ' Je kunt elk argument bij maximaal ' + MAX_ARG + ' partijen gebruiken.</p>';
        S.args.forEach((a, i) => {
          const g = gebruikt(i, p.id), vol = g >= MAX_ARG;
          h += '<label class="bi-radio' + (vol ? ' vol' : '') + '"><input type="radio" name="kies" value="' + i + '"' + (String(S.kies) === String(i) ? ' checked' : '') + (vol ? ' disabled' : '') + '><b>' + esc(thema(a.thema).naam) + ':</b> ' + esc(a.tekst) + ' <small>(' + (vol ? 'op' : 'nog ' + (MAX_ARG - g) + 'x') + ')</small></label>';
        });
        h += '<div class="bi-acties"><button class="btn" data-actie="vraag">Vraag om steun</button><button class="btn ghost" data-actie="sluit">Sluit</button></div>';
      }
    } else {
      h += '<div class="bi-acties"><button class="btn ghost" data-actie="sluit">Sluit</button></div>';
    }
    return h + '</div>';
  }
  function raad() {
    const o = onderwerp();
    const ja = jaZetels();
    const kaarten = D.PARTIJEN.map(p => {
      const r = S.reacties[p.id];
      return '<button type="button" class="bi-partij" style="border-left-color:' + p.kleur + '" data-actie="open" data-id="' + p.id + '" aria-current="' + (S.open === p.id) + '"><b>' + esc(p.naam) + '</b><small>' + p.zetels + ' zetel' + (p.zetels > 1 ? 's' : '') + '</small>' +
        '<span class="uit ' + (r ? r.niveau : '') + '">' + (r ? NIV[r.niveau] : 'Nog niet gevraagd') + '</span></button>';
    }).join('');
    return '<p class="bi-label">Stap 3 van 7 · ' + esc(o.naam) + '</p><h1>Zoek steun in de raad</h1>' +
      '<p class="bi-uitleg">Klik op een partij en lees wat zij vindt. Kies een argument en vraag om steun. Je hebt 23 van de 45 zetels nodig. Alleen een ja telt mee. Je kunt elk argument bij maximaal 2 partijen gebruiken.</p>' +
      '<div class="bi-score"><b>' + ja + '</b> van 23 zetels nodig<div class="bi-balk" role="progressbar" aria-valuemin="0" aria-valuemax="45" aria-valuenow="' + ja + '"><i style="width:' + (ja / D.ZETELS * 100) + '%"></i><em></em></div><small>' + (ja >= D.MEERDERHEID ? 'Meerderheid! Je kunt verder.' : 'Nog ' + (D.MEERDERHEID - ja) + ' zetels te gaan.') + '</small></div>' +
      '<div class="bi-raad"><div>' + stippen() + '<div class="bi-partijen">' + kaarten + '</div></div><aside class="bi-zij">' + (S.open ? paneel() : '<div class="bi-paneel leeg"><h2>Kies een partij</h2><p class="bi-uitleg">Klik links op een partij. Hier lees je wat de partij vindt en kies je een argument.</p></div>') + '</aside></div>' +
      '<div class="bi-acties"><button class="btn ghost" data-actie="terug" data-naar="argumenten">Terug</button><button class="btn ghost" data-actie="reset">Begin opnieuw met de partijen</button><button class="btn" data-actie="naar-voorstel"' + (ja >= D.MEERDERHEID ? '' : ' disabled') + '>Voorstel afmaken</button></div>';
  }
  function afspraken() {
    const l = [];
    D.PARTIJEN.forEach(p => { const r = S.reacties[p.id]; if (r && r.niveau === 'ja' && r.maar) l.push(p.naam + ': ' + r.maar); });
    return l;
  }
  function voorstel() {
    const o = onderwerp();
    const a = afspraken();
    return '<p class="bi-label">Stap 4 van 7</p><h1>Maak je voorstel af</h1>' +
      '<p class="bi-lead">Je hebt een meerderheid. Nu schrijf je precies op wat je vraagt.</p>' +
      '<div class="bi-voorstel"><b>Het voorstel:</b> ' + esc(o.voorstel) + '</div>' +
      '<label for="eis">' + esc(o.vraag) + '</label><p class="bi-uitleg">Wees concreet. Voor wie? Vanaf wanneer? Hoe merken mensen het?</p><textarea id="eis" maxlength="600">' + esc(S.eis) + '</textarea>' +
      '<label for="geld">Hoe wordt het betaald?</label><p class="bi-uitleg">Verzin geen bedragen. Schrijf waar het geld vandaan kan komen. Bijvoorbeeld: een hogere toeristenbelasting.</p><textarea id="geld" maxlength="400">' + esc(S.geld) + '</textarea>' +
      (a.length ? '<h2>Afspraken met partijen</h2><p class="bi-uitleg">Deze partijen steunen je onder een voorwaarde. Ze komen in je brief.</p><ul>' + a.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') +
      '<p class="bi-fout" id="fout" role="alert"></p>' +
      '<div class="bi-acties"><button class="btn ghost" data-actie="terug" data-naar="raad">Terug</button><button class="btn" data-actie="naar-brief">Bekijk je brief</button></div>';
  }
  function controle() {
    const allesGoed = S.gecheckt && VRAGEN.every((q, i) => +S.quiz[i] === q.j);
    return '<p class="bi-label">Stap 5 van 7</p><h1>Eerst een controle</h1>' +
      '<p class="bi-lead">Voor je het initiatief indient, beantwoord je drie vragen. Zo zie je of je snapt hoe het werkt.</p>' +
      VRAGEN.map((q, i) => {
        const juist = S.gecheckt && +S.quiz[i] === q.j, fout_ = S.gecheckt && S.quiz[i] !== '' && +S.quiz[i] !== q.j;
        return '<div class="bi-arg"><b>' + (i + 1) + '. ' + esc(q.v) + '</b>' +
          q.o.map((t, k) => '<label class="bi-radio"><input type="radio" name="q' + i + '" data-quiz="' + i + '" value="' + k + '"' + (String(S.quiz[i]) === String(k) ? ' checked' : '') + (juist ? ' disabled' : '') + '>' + esc(t) + '</label>').join('') +
          (juist ? '<div class="bi-reactie ja"><p><b>Goed.</b> ' + esc(q.u) + '</p></div>' : '') +
          (fout_ ? '<div class="bi-reactie nee"><p><b>Nog niet goed.</b> Kies een ander antwoord en controleer opnieuw.</p></div>' : '') + '</div>';
      }).join('') +
      '<p class="bi-fout" id="fout" role="alert"></p>' +
      '<div class="bi-acties"><button class="btn ghost" data-actie="terug" data-naar="voorstel">Terug</button>' +
      (allesGoed ? '<button class="btn" data-actie="naar-brief2">Bekijk je brief</button>' : '<button class="btn" data-actie="check">Controleer</button>') + '</div>';
  }
  function datum() { return new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function steunLijst() {
    return D.PARTIJEN.filter(p => S.reacties[p.id] && S.reacties[p.id].niveau === 'ja');
  }
  function brief() {
    const o = onderwerp();
    const st = steunLijst();
    const a = afspraken();
    return '<p class="bi-label">Stap 6 van 7</p><h1>Je burgerinitiatief</h1>' +
      '<p class="bi-uitleg">Zo ziet je brief eruit. Download de pdf en lever hem in via Teams: kanaal Algemeen, Gedeeld, map Burgerinitiatief.</p>' +
      '<div class="bi-brief"><div class="bi-tag">BURGERINITIATIEF · GEMEENTE AMSTERDAM</div>' +
      '<p><small>Aan de voorzitter van de gemeenteraad van Amsterdam, de burgemeester</small></p>' +
      '<div class="titel">' + esc(S.titel) + '</div><p><small>Ingediend door ' + esc(namenTekst()) + ' op ' + datum() + '</small></p>' +
      '<h3>Het probleem</h3><p>' + esc(S.probleem) + '</p>' +
      '<h3>Wat wij vragen</h3><p><b>' + esc(o.voorstel) + '</b></p><p>' + esc(S.eis) + '</p>' +
      '<h3>Waarom</h3><ol>' + S.args.map(x => '<li><b>' + esc(thema(x.thema).naam) + ':</b> ' + esc(x.tekst) + '</li>').join('') + '</ol>' +
      '<h3>Hoe het wordt betaald</h3><p>' + esc(S.geld) + '</p>' +
      '<h3>Steun in de raad</h3><p>' + jaZetels() + ' van 45 zetels: ' + st.map(p => esc(p.naam) + ' (' + p.zetels + ')').join(', ') + '.</p>' +
      (a.length ? '<h3>Afspraken</h3><ul>' + a.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') +
      '<h3>Initiatiefnemers</h3><ul>' + namenLijst().map(n => '<li>' + esc(n) + '</li>').join('') + '</ul></div>' +
      '<div class="bi-acties"><button class="btn ghost" data-actie="terug" data-naar="controle">Terug</button><button class="btn" data-actie="pdf-brief">Download je brief (pdf)</button><button class="btn ghost" data-actie="naar-toets">Verder: toetsvraag</button></div>' +
      '<p class="bi-fout" id="fout" role="status"></p>';
  }
  function toets() {
    const t = S.toets;
    const veld = (k, naam) => '<label for="t-' + k + '">' + naam + '</label><input type="text" id="t-' + k + '" data-toets="' + k + '" maxlength="200" value="' + esc(t[k]) + '">';
    return '<p class="bi-label">Stap 7 van 7</p><h1>Bedenk een toetsvraag</h1>' +
      '<p class="bi-lead">Wat moet iedereen weten over een burgerinitiatief? Maak er een meerkeuzevraag van.</p>' +
      '<p class="bi-uitleg">Alleen de docent keurt vragen goed. Jouw vraag is een concept.</p>' +
      veld('vraag', 'Vraag') + veld('a', 'Antwoord A') + veld('b', 'Antwoord B') + veld('c', 'Antwoord C') + veld('d', 'Antwoord D') +
      '<label for="t-juist">Welk antwoord is juist?</label><select id="t-juist" data-toets="juist"><option value="">Kies</option>' + ['a', 'b', 'c', 'd'].map(k => '<option value="' + k + '"' + (t.juist === k ? ' selected' : '') + '>' + k.toUpperCase() + '</option>').join('') + '</select>' +
      '<label for="t-uitleg">Uitleg: waarom is dit juist?</label><textarea id="t-uitleg" data-toets="uitleg" maxlength="400">' + esc(t.uitleg) + '</textarea>' +
      '<p class="bi-fout" id="fout" role="alert"></p>' +
      '<div class="bi-acties"><button class="btn ghost" data-actie="terug" data-naar="brief">Terug</button><button class="btn" data-actie="pdf-toets">Download je toetsvraag (pdf)</button><button class="btn ghost" data-actie="opnieuw">Nieuw initiatief maken</button></div>';
  }

  function render() {
    const f = { start, initiatief, argumenten, raad, voorstel, controle, brief, toets }[S.scherm];
    app.innerHTML = '<div class="bi-wrap"><img class="bi-logo" src="/logo-ma-stacked.jpg" alt="Mediacollege Amsterdam" width="120">' + (S.scherm === 'start' ? '' : stappen()) + '<div class="bi-kaart">' + f() + '</div></div>';
  }
  function fout(t) { const e = document.getElementById('fout'); if (e) e.textContent = t; }

  /* ---------- PDF ---------- */
  const ROZE = [1, 0, 0.906], BLAUW = [0.08, 0.19, 0.37];
  function pdfBrief() {
    const o = onderwerp();
    const st = steunLijst();
    const a = afspraken();
    const bl = [
      { tekst: 'BURGERINITIATIEF', size: 11, vet: true, kleur: ROZE },
      { tekst: 'Gemeente Amsterdam', size: 11, kleur: BLAUW },
      { lijn: true, voor: 6 },
      { tekst: 'Aan de voorzitter van de gemeenteraad van Amsterdam, de burgemeester', size: 11, voor: 14 },
      { tekst: S.titel, size: 24, vet: true, kleur: BLAUW, voor: 20 },
      { tekst: 'Ingediend door ' + namenTekst() + ' op ' + datum(), size: 11, voor: 6 },
      { tekst: 'Het probleem', size: 13, vet: true, kleur: ROZE, voor: 18 }, { tekst: S.probleem, size: 11, voor: 4 },
      { tekst: 'Wat wij vragen', size: 13, vet: true, kleur: ROZE, voor: 16 }, { tekst: o.voorstel, size: 12, vet: true, voor: 4 }, { tekst: S.eis, size: 11, voor: 4 },
      { tekst: 'Waarom', size: 13, vet: true, kleur: ROZE, voor: 16 }
    ];
    S.args.forEach((x, i) => bl.push({ tekst: (i + 1) + '. ' + thema(x.thema).naam + ': ' + x.tekst, size: 11, voor: 4 }));
    bl.push({ tekst: 'Hoe het wordt betaald', size: 13, vet: true, kleur: ROZE, voor: 16 }, { tekst: S.geld, size: 11, voor: 4 });
    bl.push({ tekst: 'Steun in de raad', size: 13, vet: true, kleur: ROZE, voor: 16 }, { tekst: jaZetels() + ' van 45 zetels: ' + st.map(p => p.naam + ' (' + p.zetels + ')').join(', ') + '.', size: 11, voor: 4 });
    if (a.length) { bl.push({ tekst: 'Afspraken', size: 13, vet: true, kleur: ROZE, voor: 16 }); a.forEach(x => bl.push({ tekst: '- ' + x, size: 11, voor: 4 })); }
    bl.push({ tekst: 'Initiatiefnemers', size: 13, vet: true, kleur: ROZE, voor: 16 });
    namenLijst().forEach(n => bl.push({ tekst: n, size: 11, voor: 4 }));
    bl.push({ tekst: 'Bronnen', size: 11, vet: true, kleur: ROZE, voor: 28 });
    st.forEach(p => { const sp = o.partijen[p.id]; (sp.bron || []).forEach(x => bl.push({ tekst: p.naam + ': ' + x.titel + ' ' + x.url, size: 8, voor: 3 })); });
    bl.push({ tekst: 'Dit is een oefening van Mediacollege Amsterdam. De steun van de partijen is nagespeeld op basis van hun programma\'s. Het is geen echte steunbetuiging.', size: 8, voor: 14 });
    SimplePdf.downloadPdf(bl, 'burgerinitiatief-' + voornamenBestand() + '.pdf', 'Burgerinitiatief Amsterdam', window.BI_LOGO);
  }
  function pdfToets() {
    const t = S.toets;
    const bl = [
      { tekst: 'TOETSVRAAG (CONCEPT)', size: 11, vet: true, kleur: ROZE }, { tekst: 'Burgerinitiatief, gemeentepolitiek', size: 11, kleur: BLAUW }, { lijn: true, voor: 6 },
      { tekst: 'Gemaakt door ' + namenTekst(), size: 11, voor: 10 },
      { tekst: t.vraag, size: 15, vet: true, kleur: BLAUW, voor: 18 },
      { tekst: 'A. ' + t.a, size: 12, voor: 10 }, { tekst: 'B. ' + t.b, size: 12, voor: 4 }, { tekst: 'C. ' + t.c, size: 12, voor: 4 }, { tekst: 'D. ' + t.d, size: 12, voor: 4 },
      { tekst: 'Juist: ' + t.juist.toUpperCase(), size: 12, vet: true, voor: 16 }, { tekst: 'Uitleg: ' + t.uitleg, size: 11, voor: 4 }
    ];
    SimplePdf.downloadPdf(bl, 'toetsvraag-burgerinitiatief-' + voornamenBestand() + '.pdf', 'Toetsvraag Burgerinitiatief');
  }

  /* ---------- Acties ---------- */
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'titel') S.titel = t.value; else if (t.dataset && t.dataset.naam !== undefined) S.namen[+t.dataset.naam] = t.value; else if (t.id === 'probleem') S.probleem = t.value;
    else if (t.id === 'eis') S.eis = t.value; else if (t.id === 'geld') S.geld = t.value;
    else if (t.dataset && t.dataset.arg !== undefined) S.args[+t.dataset.arg].tekst = t.value;
    else if (t.dataset && t.dataset.toets) S.toets[t.dataset.toets] = t.value;
    else if (t.name === 'kies') S.kies = t.value;
    else if (t.dataset && t.dataset.quiz !== undefined) { S.quiz[+t.dataset.quiz] = t.value; S.gecheckt = false; }
    bewaar();
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-actie]');
    if (!b) return;
    const a = b.dataset.actie;
    const kort = (v, n) => (v || '').trim().length >= n;
    if (a === 'onderwerp') { if (!namenLijst().length) return fout('Vul eerst je naam in.'); const nw = b.dataset.id; if (S.onderwerp !== nw) { const namen = S.namen; S = leeg(); S.namen = namen; S.onderwerp = nw; } gaNaar('initiatief'); }
    else if (a === 'terug') gaNaar(b.dataset.naar);
    else if (a === 'naar-argumenten') {
      if (!kort(S.titel, 4)) return fout('Geef je initiatief een titel.');
      if (!kort(S.probleem, 30)) return fout('Beschrijf het probleem in minstens 2 zinnen.');
      gaNaar('argumenten');
    }
    else if (a === 'thema') { S.args[+b.dataset.i].thema = b.dataset.id; bewaar(); const y = window.scrollY; render(); window.scrollTo(0, y); }
    else if (a === 'naar-raad') {
      for (let i = 0; i < 3; i++) {
        if (!S.args[i].thema) return fout('Kies bij argument ' + (i + 1) + ' waar het over gaat.');
        if (!kort(S.args[i].tekst, 15)) return fout('Schrijf argument ' + (i + 1) + ' uit in minstens een korte zin.');
      }
      gaNaar('raad');
    }
    else if (a === 'open') { S.open = S.open === b.dataset.id ? '' : b.dataset.id; S.kies = ''; bewaar(); render();  }
    else if (a === 'sluit') { S.open = ''; bewaar(); render(); }
    else if (a === 'vraag') {
      const pid = S.open, o = onderwerp(), sp = o.partijen[pid], prev = S.reacties[pid];
      let arg = null;
      if (kostArg(sp)) {
        if (S.kies === '' || S.kies === undefined) { const p = document.getElementById('paneel'); if (p && !p.querySelector('.bi-fout')) p.insertAdjacentHTML('beforeend', '<p class="bi-fout" role="alert">Kies eerst een argument.</p>'); return; }
        if (gebruikt(+S.kies, pid) >= MAX_ARG) return;
        arg = S.args[+S.kies];
      }
      const th = arg ? arg.thema : '';
      const niv = niveau(sp, th);
      const pas = (sp.g || []).indexOf(th) >= 0;
      let zin;
      if (niv === 'weet') zin = 'Er staat hier niets over in het programma.';
      else if (sp.s === 'voor') zin = 'De partij vindt dit voorstel al goed.';
      else if (niv === 'ja') zin = 'Je argument over ' + thema(th).naam.toLowerCase() + ' past bij wat deze partij belangrijk vindt.';
      else if (sp.s === 'tegen' && pas) zin = 'Je argument over ' + thema(th).naam.toLowerCase() + ' laat de partij twijfelen.';
      else zin = 'Dit argument overtuigt de partij nog niet. Probeer een ander.';
      S.reacties[pid] = { niveau: niv, arg: arg ? +S.kies : -1, zin: zin, maar: niv === 'ja' && sp.s !== 'voor' ? (sp.maar || '') : '', pogingen: (prev ? prev.pogingen : 0) + 1 };
      S.kies = '';
      bewaar(); render();
    }
    else if (a === 'reset') { S.reacties = {}; S.open = ''; S.kies = ''; bewaar(); render(); }
    else if (a === 'naar-voorstel') { if (!meerderheid()) return; gaNaar('voorstel'); }
    else if (a === 'naar-brief') {
      if (!kort(S.eis, 30)) return fout('Schrijf concreet wat je vraagt, in minstens 2 zinnen.');
      if (!kort(S.geld, 10)) return fout('Schrijf op hoe het betaald wordt.');
      gaNaar('controle');
    }
    else if (a === 'check') { if (S.quiz.some(x => x === '')) return fout('Beantwoord alle drie de vragen.'); S.gecheckt = true; bewaar(); render(); }
    else if (a === 'naar-brief2') { if (!VRAGEN.every((q, i) => +S.quiz[i] === q.j)) return; gaNaar('brief'); }
    else if (a === 'pdf-brief') { pdfBrief(); fout('Je pdf wordt gedownload. Kijk in je downloads.'); }
    else if (a === 'naar-toets') gaNaar('toets');
    else if (a === 'pdf-toets') {
      const t = S.toets;
      if (!kort(t.vraag, 10) || !kort(t.a, 1) || !kort(t.b, 1) || !kort(t.c, 1) || !kort(t.d, 1)) return fout('Vul de vraag en alle vier de antwoorden in.');
      if (!t.juist) return fout('Kies het juiste antwoord.');
      if (!kort(t.uitleg, 10)) return fout('Schrijf een uitleg.');
      pdfToets();
    }
    else if (a === 'opnieuw') { S = leeg(); bewaar(); render(); window.scrollTo(0, 0); }
  });
  render();
})();
