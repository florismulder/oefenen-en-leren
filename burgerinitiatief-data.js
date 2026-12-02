/* Burgerinitiatief Amsterdam. Data voor de oefenapp.
   Elk standpunt komt uit een programma of een nieuwsbericht. Staat er niets, dan staat er "onbekend".
   Zetels: voorlopige uitslag van 19 maart 2026 (45 zetels). [CONTROLEER: vastgestelde uitslag]
   PRO Amsterdam is de fractie van GroenLinks en PvdA samen (17 zetels).
   "gevoelig" is een spelregel: bij deze thema's luistert de partij beter. Dit is geen citaat uit een programma. */
window.BI = (function () {
  const THEMAS = [
    { id: 'veiligheid', naam: 'Veiligheid', uitleg: 'Mensen voelen zich veilig.' },
    { id: 'geld', naam: 'Geld', uitleg: 'Het is betaalbaar, voor jou en voor de stad.' },
    { id: 'leefbaarheid', naam: 'Leefbaarheid', uitleg: 'Het blijft prettig wonen in de buurt.' },
    { id: 'kansen', naam: 'Gelijke kansen', uitleg: 'Iedereen kan meedoen.' },
    { id: 'economie', naam: 'Economie', uitleg: 'Ondernemers en banen groeien mee.' },
    { id: 'duurzaam', naam: 'Duurzaam', uitleg: 'Het is goed voor het milieu.' }
  ];

  const PARTIJEN = [
    { id: 'pro', naam: 'PRO Amsterdam', sub: 'GroenLinks en PvdA', zetels: 17, kleur: '#c4122f', coalitie: true },
    { id: 'd66', naam: 'D66', sub: '', zetels: 8, kleur: '#00a651', coalitie: true },
    { id: 'vvd', naam: 'VVD', sub: '', zetels: 6, kleur: '#ff7f00', coalitie: false },
    { id: 'pvdd', naam: 'Partij voor de Dieren', sub: '', zetels: 3, kleur: '#0b6b3a', coalitie: false },
    { id: 'ja21', naam: 'JA21', sub: '', zetels: 2, kleur: '#1b2a6b', coalitie: false },
    { id: 'volt', naam: 'Volt', sub: '', zetels: 2, kleur: '#582c83', coalitie: false },
    { id: 'denk', naam: 'DENK', sub: '', zetels: 2, kleur: '#00b2c7', coalitie: false },
    { id: 'bij1', naam: 'BIJ1', sub: '', zetels: 2, kleur: '#111111', coalitie: false },
    { id: 'cda', naam: 'CDA', sub: '', zetels: 1, kleur: '#007b5f', coalitie: false },
    { id: 'fvd', naam: 'Forum voor Democratie', sub: '', zetels: 1, kleur: '#7a1f2b', coalitie: false },
    { id: 'sp', naam: 'SP', sub: '', zetels: 1, kleur: '#e30613', coalitie: false }
  ];

  const L = {
    d66: 'https://d66.nl/amsterdam/wp-content/uploads/sites/237/2025/11/251126-D66-Amsterdam-verkiezingsprogramma-GR-2026.pdf',
    vvd: 'https://www.vvd.nl/wp-content/uploads/sites/240/2026/02/Verkiezingsprogramma-2026-2030.pdf',
    pvda: 'https://www.onderwijsconsument.nl/wp-content/uploads/De-Amsterdamse-belofte-programma-PvdA-Amsterdam-2026-2030-1.pdf',
    gl: 'https://amsterdam.groenlinks.nl/sites/groenlinks/files/2026-01/VP-GLAMS-2026.pdf',
    volt: 'https://voltnederland.org/storage/amsterdam/2026/volt-amsterdam-verkiezingsprogramma-gemeenteraadsverkiezingen-2026.pdf',
    voltnh: 'https://www.nhnieuws.nl/nieuws/355522/volt-wil-meer-nachtcultuur-een-drijvende-studentencampus-en-nacht-ov',
    cda: 'https://d2vs36cx04qmpo.cloudfront.net/images/amsterdam/CDA-Verkiezingsprogramma-2025-DEF_2026-01-26-133029_vdwk.pdf',
    ja21: 'https://amsterdam.ja21.nl/fileadmin/user_upload/Verkiezingsprogramma_Amsterdam_GR26_v4__def_.pdf',
    spnh: 'https://www.nhnieuws.nl/nieuws/352614/sp-komt-al-met-programma-voor-verkiezingen-gemeenteraad-gratis-ov-en-een-woonbedrijf',
    bij1: 'https://www.iamexpat.nl/expat-info/dutch-news/amsterdams-free-public-transport-proposal-comes-hefty-price-tag',
    denk: 'https://www.nul20.nl/verkiezingsprogramma-denk-voorrang-voor-jonge-amsterdammers-op-woningmarkt',
    coalitie: 'https://www.nhnieuws.nl/nieuws/360373/wat-staat-in-coalitieakkoord-amsterdam'
  };
  const b = (titel, url) => ({ titel, url });
  const GEEN = { s: 'onbekend', t: 'Hierover staat niets in het programma dat ik vond. Je krijgt geen steun en ook geen nee.', g: [], bron: null };

  /* s = voor | deels | tegen | onbekend. g = thema's waar de partij gevoelig voor is. maar = voorwaarde als de partij ja zegt. */
  const ONDERWERPEN = [
    {
      id: 'nachtleven', naam: 'Nachtleven', icon: 'NACHT',
      kort: 'Amsterdam is er ook \'s nachts.',
      voorstel: 'De metro en bussen rijden \'s nachts door en bars en clubs mogen langer open.',
      vraag: 'Wat wil je precies veranderen aan het nachtleven in Amsterdam?',
      probleem: 'Wat gaat er nu mis? Denk aan thuiskomen, sluitingstijden en overlast.',
      voorbeeldTitel: 'Nachtnet voor Amsterdam',
      partijen: {
        pro: { s: 'deels', t: 'GroenLinks wil een nachtmetro en een veilig, inclusief nachtleven. PvdA wil bekijken of de metro langer kan doorrijden en eerder kan beginnen. Beide letten op overlast voor buurtbewoners.', g: ['kansen', 'veiligheid', 'leefbaarheid'], maar: 'Je houdt rekening met overlast voor buren.', bron: [b('GroenLinks programma 2026, p. 43 en 56', L.gl), b('PvdA programma 2026-2030, p. 97', L.pvda)] },
        d66: { s: 'voor', t: 'D66 blijft voor ruimere sluitingstijden van bars en cafés. Amsterdam krijgt volgens het programma een nachtdienstregeling, zodat mensen \'s nachts veilig thuiskomen.', g: ['economie'], bron: [b('D66 programma 2026, p. 21 en 34', L.d66)] },
        vvd: { s: 'voor', t: 'De VVD wil openingstijden verruimen en zegt: "Onze nachtcultuur koesteren we." Er moet wel rekening zijn met buren die overlast hebben.', g: ['economie'], bron: [b('VVD programma 2026-2030, p. 14 en 25', L.vvd)] },
        pvdd: { s: 'deels', t: 'De Partij voor de Dieren vraagt in haar algemene programma strengere eisen voor geluid en licht bij evenementen en let op geluidsoverlast bij horeca. Dit is het programma voor alle gemeenten, niet alleen Amsterdam.', g: ['leefbaarheid', 'duurzaam'], maar: 'Het geluid blijft binnen de grens.', bron: [b('Programma Partij voor de Dieren 2026, p. 29', 'https://assets.partijvoordedieren.nl/assets/algemeen/wtk-PVDD-programma-GR2026_B1.pdf')] },
        ja21: { s: 'deels', t: 'JA21 wil geen algemene vroegere sluitingstijden voor snackbars, maar gerichte aanpak van overlastgevers. Het ov moet bij voldoende vraag ook \'s nachts aansluiten op evenementen. Ook wil JA21 meer politie in de nacht.', g: ['veiligheid'], maar: 'Er komt meer politie in de nacht.', bron: [b('JA21 programma Amsterdam 2026, p. 4, 6 en 25', L.ja21)] },
        volt: { s: 'voor', t: 'Volt wil meer nachtcultuur, meer 24-uursvergunningen en vaker bussen en metro\'s \'s nachts. Ook wil Volt betere verlichting en meer cameratoezicht rond stations.', g: ['veiligheid', 'kansen'], bron: [b('NH Nieuws over het Volt-programma', L.voltnh), b('Volt programma 2026, p. 3 en 24', L.volt)] },
        denk: GEEN,
        bij1: GEEN,
        cda: { s: 'deels', t: 'Het CDA wil de metro in de avond vaker laten rijden en onderzoekt later doorrijden op donderdag, vrijdag en zaterdag. Het CDA wil ook een glaswerkverbod in parken en strenge handhaving bij drugs, ook tijdens festivals.', g: ['veiligheid', 'leefbaarheid'], maar: 'Er komt strenge handhaving op drugs en glas.', bron: [b('CDA programma Amsterdam, p. 18, 20 en 47', L.cda)] },
        fvd: GEEN,
        sp: { s: 'deels', t: 'De SP wil dat de metro \'s nachts blijft rijden. Over horeca en clubs staat niets in het bericht over het concept-programma.', g: ['kansen', 'geld'], bron: [b('NH Nieuws over het concept-programma van de SP', L.spnh)] }
      }
    },
    {
      id: 'ov', naam: 'Gratis ov', icon: 'OV',
      kort: 'Gratis met het ov door de stad.',
      voorstel: 'Het ov in Amsterdam is gratis voor jongeren tot 18 jaar.',
      vraag: 'Voor wie wil je het ov gratis maken, en waarom?',
      probleem: 'Wat gaat er nu mis? Denk aan wat je betaalt, wie thuisblijft en hoe je naar school komt.',
      voorbeeldTitel: 'Gratis ov tot 18 jaar',
      partijen: {
        pro: { s: 'deels', t: 'PvdA wil het gratis ov structureel maken en de leeftijd verhogen tot 18 jaar. Ook wil PvdA gratis ov voor mensen met een lage inkomen en een Stadspas. GroenLinks wil de proef met gratis ov voor jonge kinderen structureel maken.', g: ['kansen', 'geld'], maar: 'Ook mensen met een laag inkomen en een Stadspas reizen gratis.', bron: [b('PvdA programma 2026-2030, p. 97', L.pvda), b('GroenLinks programma 2026, p. 43', L.gl)] },
        d66: { s: 'deels', t: 'D66 schrijft: "Betaalbaar en toegankelijk openbaar vervoer zorgt ervoor dat iedereen mee kan doen aan het stedelijk leven." Over gratis ov voor jongeren staat niets in het programma.', g: ['kansen'], bron: [b('D66 programma 2026, p. 21', L.d66)] },
        vvd: GEEN,
        pvdd: { s: 'deels', t: 'De Partij voor de Dieren wil schoon openbaar vervoer gratis maken voor mensen die dat nodig hebben. Er is geen aparte regeling voor jongeren.', g: ['kansen', 'duurzaam'], maar: 'Het gaat om mensen die het nodig hebben.', bron: [b('Partij voor de Dieren Amsterdam, programma (korte versie), p. 16', 'https://assets.partijvoordedieren.nl/assets/site/amsterdam/Korte-versie-programma-PVDD-GR2026_amsterdam.pdf')] },
        ja21: GEEN,
        volt: { s: 'deels', t: 'Volt wil geen gratis ov voor iedereen. Wel een automatisch kortingstarief voor Amsterdammers met een laag inkomen en gratis veren over het IJ.', g: ['kansen', 'geld'], maar: 'Jongeren uit gezinnen met weinig geld krijgen eerst korting.', bron: [b('Volt programma 2026, p. 24 en 25', L.volt)] },
        denk: GEEN,
        bij1: { s: 'voor', t: 'BIJ1 vroeg samen met de SP om te onderzoeken of het ov gratis kan worden. BIJ1 wil beginnen met jongeren, ouderen en mensen met een laag inkomen. Het college raadde het voorstel af.', g: [], bron: [b('IamExpat, 3 november 2026', L.bij1)] },
        cda: { s: 'tegen', t: 'Het CDA wil het gratis ov voor kinderen juist schrappen. Dat staat in het programma onder punt 2.2.', g: ['geld'], bron: [b('CDA programma Amsterdam, p. 18', L.cda)] },
        fvd: GEEN,
        sp: { s: 'voor', t: 'De SP wil dat het ov in Amsterdam uiterlijk in 2030 gratis wordt. Het geld komt uit een hogere toeristenbelasting. Dit staat in het concept-programma.', g: [], bron: [b('NH Nieuws over het concept-programma van de SP', L.spnh)] }
      }
    },
    {
      id: 'huisvesting', naam: 'Huisvesting', icon: 'WONEN',
      kort: 'Een eigen plek voor jongeren.',
      voorstel: 'Jongeren uit Amsterdam krijgen voorrang op nieuwe jongerenwoningen.',
      vraag: 'Welke woningen voor jongeren wil je, en voor wie?',
      probleem: 'Wat gaat er nu mis? Denk aan wachtlijsten, huurprijzen en thuis blijven wonen.',
      voorbeeldTitel: 'Voorrang voor jongeren uit de stad',
      partijen: {
        pro: { s: 'voor', t: 'PvdA geeft jongeren die minstens zes jaar in Amsterdam wonen voorrang op 30 procent van de jongerenwoningen. GroenLinks wil genoeg studenten- en jongerenwoningen, met een deel voor jongeren die bij de stad horen.', g: ['kansen'], bron: [b('PvdA programma 2026-2030, p. 10 en 23', L.pvda), b('GroenLinks programma 2026, p. 16', L.gl)] },
        d66: { s: 'voor', t: 'D66 bouwt 7.500 studentenwoningen voor 2040 en wil bij nieuwbouw in Nieuw-West, Zuidoost en Noord 25 procent van de woningen voorrang geven aan buurtbewoners, met aandacht voor jongeren.', g: ['kansen', 'leefbaarheid'], bron: [b('D66 programma 2026, p. 18, 19 en 43', L.d66)] },
        vvd: { s: 'onbekend', t: 'De VVD wil 4.000 extra woningen voor studenten voor 2030. Voorrang voor jongeren uit Amsterdam staat niet in het programma.', g: [], bron: [b('VVD programma 2026-2030, p. 11', L.vvd)] },
        pvdd: GEEN,
        ja21: { s: 'deels', t: 'JA21 wil prioriteit voor starters en middeninkomens en veel minder sociale huurwoningen bouwen. Een aparte regel voor jongeren staat er niet in.', g: ['economie', 'geld'], maar: 'Het gaat om middenhuur en betaalbare koop voor starters.', bron: [b('JA21 programma Amsterdam 2026, p. 9 en 10', L.ja21)] },
        volt: { s: 'voor', t: 'Volt wil bij nieuwbouw een percentage woningen reserveren voor jongeren uit de wijk. Ook komt er een convenant voor jongerenhuisvesting en een drijvende studentencampus bij de Oostbrug.', g: ['kansen', 'duurzaam'], bron: [b('Volt programma 2026, p. 8', L.volt)] },
        denk: { s: 'voor', t: 'DENK wil voorrang voor Amsterdammers bij nieuwbouw, jongerencontracten met een vervolgwoning en een echte kans op een koopwoning voor starters.', g: ['kansen'], bron: [b('Nul20, 28 januari 2026', L.denk)] },
        bij1: GEEN,
        cda: { s: 'voor', t: 'Het CDA wil voldoende betaalbare woningen voor studenten en eenpersoonshuishoudens en geeft jongeren en starters prioriteit bij het aanbod.', g: ['kansen', 'economie'], bron: [b('CDA programma Amsterdam, p. 12', L.cda)] },
        fvd: GEEN,
        sp: { s: 'onbekend', t: 'De SP wil een gemeentelijk woonbedrijf dat sociale huur en middenhuur bouwt. Over jongeren en studenten staat niets in het bericht over het concept-programma.', g: [], bron: [b('NH Nieuws over het concept-programma van de SP', L.spnh)] }
      }
    }
  ];

  return { THEMAS, PARTIJEN, ONDERWERPEN, MEERDERHEID: 23, ZETELS: 45, COALITIE: { tekst: 'Het college bestaat uit PRO Amsterdam (GroenLinks en PvdA) en D66. Samen hebben zij 25 van de 45 zetels.', bron: b('NH Nieuws, coalitieakkoord 2026', L.coalitie) } };
})();
