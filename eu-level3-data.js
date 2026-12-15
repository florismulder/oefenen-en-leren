// Level 3: Een dag EU in mijn leven. Regels gecontroleerd op 14 december 2026.
function D3(id) { return window.EU3.PLEKKEN.filter(function (p) { return p.id === id; })[0].d3; }
window.EU3 = {
  MIN: 7,
  MAX: 10,
  // eu: true = de EU regelt dit, false = Nederland regelt dit
  // bron: [betrouwbare bron, wat daar staat], fout: [twijfelachtige bron, wat daar staat]
  PLEKKEN: [
    { id: 'slaapkamer', tijd: '07:00', naam: 'Slaapkamer',
      // 3D-kamer uit een foto. vlak = [links, boven, breedte, hoogte] als deel van de foto, diep = afstand in meters
      foto: '/eu-l3-slaapkamer.jpg',
      // camera van de foto (brandpunt, midden, horizon), hoogte, kamermaten en de losse meubels
      d3: { b: 2576, h: 1449, f: 2022, cx: 1290, cy: 520, oog: 1.19, achter: 4.4, links: 1.45, rechts: 2.07, focus: 3.85,
        ruimte: 'slaapkamer', achtergrond: '/eu-l3-3d-achter.jpg', midden: '/eu-l3-3d-midden.jpg', masker: '/eu-l3-3d-masker.png',
        lagen: [
          { tex: 'midden', m: 0, k: 0, deel: [0.25, 0.69], z: function (u, v) { var c = D3('slaapkamer'); return v > c.cy ? Math.max(3.43, Math.min(3.85, 890 / (v - c.cy))) : 3.85; } },
          { tex: 'voor', m: 0, k: 2, deel: [0.63, 1], z: function (u, v) { var c = D3('slaapkamer'); return v > c.cy ? Math.max(2.3, Math.min(4.35, c.f * 0.62 / (v - c.cy))) : 4.35; } },
          { tex: 'voor', m: 0, k: 1, deel: [0.56, 0.72], z: 3.17 },
          { tex: 'voor', m: 0, k: 1, deel: [0.34, 0.56], z: 3.12 }] },
      praat: { wie: 'Noor, je huisgenoot', zegt: 'Die cookiemelding weer. Dat is gewoon iets van de website zelf.', vraag: 'Weet je dat zeker?', antwoord: 'Eh, nee. Ik denk het. Zoek het zelf maar op.' },
      dingen: [
        { id: 'cookie', naam: 'Cookiemelding', prop: 'telefoon', diep: 3.85, vlak: [0.421, 0.430, 0.027, 0.090], kiek: '/eu-l3-k-cookie.jpg', zie: 'Je opent een site. Eerst moet je kiezen: cookies accepteren of weigeren.', eu: true,
          bron: ['europa.eu, de site van de EU', 'Een website mag niet zomaar volgcookies op je telefoon zetten. Eerst moet jij ja zeggen.'],
          fout: ['Een reactie onder een video', 'Elke site verzint die melding zelf. Je moet altijd op accepteren drukken.'] },
        { id: 'shampoo', naam: 'Shampoo', prop: 'fles', diep: 3.85, vlak: [0.575, 0.404, 0.025, 0.104], kiek: '/eu-l3-k-shampoo.jpg', zie: 'Op het flesje staat een konijntje. Is dit op dieren getest?', eu: true,
          bron: ['De site van de Europese Commissie', 'Sinds 11 maart 2013 mag je in de EU geen make-up of shampoo verkopen die daarvoor op dieren is getest.'],
          fout: ['Een reclame van een merk', 'Alleen ons merk test niet op dieren. Andere merken mogen dat gewoon.'] },
        { id: 'vakantie', naam: 'Vakantiekalender', prop: 'kalender', diep: 4.4, vlak: [0.441, 0.182, 0.120, 0.175], zie: 'Aan de muur hangt de kalender. Nog een paar weken tot de schoolvakantie.', eu: false,
          uitleg: 'Schoolvakanties regelt Nederland zelf. Elk EU-land doet dat anders.' }
      ] },
    { id: 'keuken', tijd: '07:30', naam: 'Keuken',
      foto: '/eu-l3-keuken.jpg',
      d3: { b: 2576, h: 1449, f: 2022, cx: 1288, cy: 560, oog: 1.42, achter: 4.55, links: 2.26, rechts: 1.71, dak: 2.6, focus: 3.9, ruimte: 'keuken', diepte: '/eu-l3-keuken-diepte.png', dz: [4.55, 3.3, 45, 209],
        lagen: [{ tex: 'midden', m: 0, k: 0, z: 4.1, deel: [0.09, 0.71] },
          { tex: 'midden', m: 0, k: 1, z: 4.0, deel: [0.67, 0.85] },
          { tex: 'voor', m: 0, k: 2, z: 3.4, deel: [0.57, 0.78] },
          { tex: 'voor', m: 1, k: 0, z: 3.3, deel: [0.85, 1] }] },
      praat: { wie: 'Sam, je broer of zus', zegt: 'Weet je waarom die dop vastzit? Dat moet van Europa, echt waar.', vraag: 'Waarom dan?', antwoord: 'Tegen rommel op straat en op het strand. Anders gooit iedereen dat dopje weg.' },
      dingen: [
        { id: 'allergie', naam: 'Pak muesli', prop: 'doos', diep: 4.1, vlak: [0.455, 0.383, 0.047, 0.1346], kiek: '/eu-l3-k-allergie.jpg', zie: 'In de lijst met ingrediënten staan NOTEN en MELK dikgedrukt.', eu: true,
          bron: ['De site van de Europese Commissie', 'Op verpakt eten moeten allergenen opvallen in de lijst met ingrediënten, bijvoorbeeld dikgedrukt. Dat geldt sinds 13 december 2014.'],
          fout: ['Een app in een groepschat', 'Fabrikanten doen dit alleen als ze zin hebben. Verplicht is het niet.'] },
        { id: 'dop', naam: 'Flesje met vaste dop', prop: 'dopfles', diep: 4.0, vlak: [0.5058, 0.4106, 0.0252, 0.1084], kiek: '/eu-l3-k-dop.jpg', zie: 'Je draait je drinken open. De dop blijft aan het flesje hangen.', eu: true,
          bron: ['De site van de Europese Commissie', 'Sinds 3 juli 2024 moeten doppen van plastic wegwerpflessen vast blijven zitten. Zo komt er minder afval in de natuur.'],
          fout: ['Een grappig filmpje', 'Fabrieken maken de dop vast zodat je meer drinkt.'] },
        { id: 'statiegeld', naam: 'Leeg blikje', prop: 'blik', diep: 4.0, vlak: [0.5307, 0.4589, 0.0237, 0.06], kiek: '/eu-l3-k-statiegeld.jpg', zie: 'Op het blikje staat: 15 cent statiegeld.', eu: false,
          uitleg: 'Statiegeld op blikjes heeft Nederland zelf ingevoerd. Niet elk EU-land doet dit.' }
      ] },
    { id: 'station', tijd: '08:15', naam: 'Station',
      foto: '/eu-l3-station.jpg',
      d3: { b: 2576, h: 1449, f: 2022, cx: 1295, cy: 733, oog: 1.5, achter: 15.5, links: 4.14, rechts: 4.14, dak: 7.0, focus: 11.0, ruimte: 'station', diepte: '/eu-l3-station-diepte.png', dz: [15.5, 4.35, 102, 249],
        lagen: [{ tex: 'midden', m: 0, k: 0, z: 14.5, deel: [0.37, 0.62] },
          { tex: 'midden', m: 0, k: 1, z: 9.0, deel: [0.575, 0.625] },
          { tex: 'voor', m: 0, k: 2, z: 5.1, deel: [0.03, 0.2] }] },
      praat: { wie: 'De conducteur', zegt: 'Vertraging? Geld terug is alleen iets van de vervoerder. De EU gaat daar niet over.', vraag: 'Klopt dat echt?', antwoord: 'Wij geven hier vaak al eerder geld terug. Maar u mag het controleren.' },
      dingen: [
        { id: 'trein', naam: 'Vertraagde trein', prop: 'vertrekbord', diep: 15.0, vlak: [0.3575, 0.109, 0.2861, 0.2298], kiek: '/eu-l3-k-trein.jpg', zie: 'Jouw internationale trein naar Berlijn is 75 minuten te laat.', eu: true,
          bron: ['Your Europe, de site van de EU voor burgers', 'Bij 60 tot 120 minuten vertraging krijg je minstens 25% van je ticket terug. Bij 2 uur of meer minstens 50%.'],
          fout: ['Een oud forumbericht', 'Bij de trein krijg je nooit geld terug. Alleen bij het vliegtuig.'] },
        { id: 'rietje', naam: 'Papieren rietje', prop: 'beker', diep: 14.0, vlak: [0.4639, 0.4934, 0.0214, 0.0518], kiek: '/eu-l3-k-rietje.jpg', zie: 'Bij de kiosk krijg je een drankje. Het rietje is van papier.', eu: true,
          bron: ['De site van de Europese Commissie', 'De EU verbiedt wegwerpdingen van plastic waar een goed alternatief voor is, zoals rietjes en bestek.'],
          fout: ['De buurman van je opa', 'De kiosk vindt papier gewoon mooier. Plastic rietjes mogen overal.'] },
        { id: 'ov', naam: 'Studentenreisproduct', prop: 'pas', diep: 9.0, vlak: [0.5823, 0.5038, 0.0408, 0.0897], kiek: '/eu-l3-k-ov.jpg', zie: 'Je checkt in met je studentenreisproduct.', eu: false,
          uitleg: 'Het studentenreisproduct is een Nederlandse regeling.' }
      ] },
    { id: 'school', tijd: '12:00', naam: 'School',
      foto: '/eu-l3-school.jpg',
      d3: { b: 2576, h: 1449, f: 2022, cx: 1288, cy: 430, oog: 1.89, achter: 7.7, links: 2.62, rechts: 2.8, dak: 2.7, focus: 5.0, ruimte: 'school', diepte: '/eu-l3-school-diepte.png', dz: [7.7, 3.82, 51, 217],
        lagen: [{ tex: 'midden', m: 0, k: 0, z: 4.6, deel: [0.37, 0.63] },
          { tex: 'voor', m: 0, k: 1, z: 4.4, deel: [0.2, 0.69] },
          { tex: 'voor', m: 0, k: 2, z: 3.4, deel: [0, 1] }] },
      praat: { wie: 'Je docent', zegt: 'Stage in Spanje met een beurs? Daar kan Europa bij helpen.', vraag: 'Ook voor mbo?', antwoord: 'Ja, ook voor het mbo. Veel studenten denken dat het alleen voor de universiteit is.' },
      dingen: [
        { id: 'erasmus', naam: 'Poster buitenlandstage', prop: 'poster', diep: 7.6, vlak: [0.4076, 0.2864, 0.0641, 0.158], kiek: '/eu-l3-k-erasmus.jpg', zie: 'Op de poster staat: met Erasmus+ op stage in het buitenland.', eu: true,
          bron: ['De site van Erasmus+', 'Erasmus+ is een programma van de EU. Ook mbo-studenten kunnen er geld mee krijgen voor stage in het buitenland.'],
          fout: ['Een klasgenoot', 'Erasmus is alleen voor studenten aan de universiteit.'] },
        { id: 'privacy', naam: 'Jouw gegevens', prop: 'laptop', diep: 4.6, vlak: [0.4701, 0.5114, 0.0613, 0.0773], kiek: '/eu-l3-k-privacy.jpg', zie: 'De school bewaart je cijfers en je aanwezigheid. Mag je zien wat ze van je weten?', eu: true,
          bron: ['europa.eu, de site van de EU', 'Door de AVG, een EU-wet sinds 25 mei 2018, mag je vragen welke gegevens een organisatie van je heeft.'],
          fout: ['Een mail van een onbekende', 'Jouw gegevens zijn van de school. Je mag ze niet bekijken.'] },
        { id: 'leerplicht', naam: 'Brief over verzuim', prop: 'brief', diep: 4.6, vlak: [0.396, 0.559, 0.0679, 0.0518], kiek: '/eu-l3-k-leerplicht.jpg', zie: 'Op tafel ligt een brief: tot je 18e moet je naar school als je nog geen diploma hebt.', eu: false,
          uitleg: 'Leerplicht en kwalificatieplicht zijn Nederlandse regels.' }
      ] },
    { id: 'winkel', tijd: '16:00', naam: 'Supermarkt en winkel',
      foto: '/eu-l3-winkel.jpg',
      d3: { b: 2576, h: 1449, f: 2022, cx: 1279, cy: 680, oog: 1.4, achter: 9.3, links: 3.0, rechts: 3.0, dak: 3.0, focus: 7.0, ruimte: 'winkel', diepte: '/eu-l3-winkel-diepte.png', dz: [9.3, 3.77, 94, 245],
        lagen: [{ tex: 'midden', m: 0, k: 0, z: 8.0, deel: [0.4, 0.63] },
          { tex: 'midden', m: 0, k: 1, z: 9.0, deel: [0.27, 0.43] },
          { tex: 'midden', m: 0, k: 2, z: 8.9, deel: [0.62, 0.75] },
          { tex: 'voor', m: 1, k: 0, z: 4.5, deel: [0, 1] }] },
      praat: { wie: 'De caissière', zegt: 'Met deze euro betaal je ook in Spanje of Finland. Handig toch?', vraag: 'In elk EU-land?', antwoord: 'Nee, niet overal. Polen en Zweden hebben bijvoorbeeld eigen geld.' },
      dingen: [
        { id: 'euro', naam: 'Munten bij de kassa', prop: 'kassa', diep: 8.0, vlak: [0.5008, 0.4348, 0.0543, 0.069], kiek: '/eu-l3-k-euro.jpg', zie: 'Je betaalt met euromunten.', eu: true,
          bron: ['De site van de EU', 'De euro is de munt van een grote groep EU-landen. Sinds 2002 zijn er munten en biljetten.'],
          fout: ['Een quiz op sociale media', 'Elk EU-land moet al sinds 2002 de euro gebruiken.'] },
        { id: 'energie', naam: 'Koelkast met label', prop: 'koelkast', diep: 9.0, vlak: [0.3533, 0.4037, 0.0419, 0.0966], kiek: '/eu-l3-k-energie.jpg', zie: 'Op de koelkast zit een sticker met letters van A tot G.', eu: true,
          bron: ['De site van de Europese Commissie', 'Het energielabel is een EU-label. Zo kun je in elk EU-land zien hoe zuinig een apparaat is.'],
          fout: ['Een verkoper die snel wil verkopen', 'Die letters verzint de winkel zelf.'] },
        { id: 'alcohol', naam: 'Bord bij de drank', prop: 'bord', diep: 9.0, vlak: [0.6219, 0.2553, 0.1033, 0.078], kiek: '/eu-l3-k-alcohol.jpg', zie: 'Op het bord staat: geen alcohol onder de 18.', eu: false,
          uitleg: 'De leeftijd voor alcohol bepaalt elk land zelf. In sommige EU-landen is die lager.' }
      ] },
    { id: 'avond', tijd: '20:00', naam: 'Thuis op de bank',
      foto: '/eu-l3-woonkamer.jpg',
      d3: { b: 2576, h: 1449, f: 2022, cx: 1327, cy: 745, oog: 0.85, achter: 6.6, links: 2.2, rechts: 2.34, dak: 2.5, focus: 4.5, ruimte: 'woonkamer', diepte: '/eu-l3-woonkamer-diepte.png', dz: [6.6, 3.5, 51, 179],
        lagen: [{ tex: 'midden', m: 0, k: 0, z: 5.3, deel: [0.33, 0.67] },
          { tex: 'midden', m: 0, k: 2, z: 4.6, deel: [0.69, 0.84] },
          { tex: 'voor', m: 1, k: 0, z: 3.5, deel: [0.36, 0.64] }] },
      praat: { wie: 'Je oma, op bezoek', zegt: 'Vroeger betaalde je je scheel als je in Frankrijk belde. Nu niet meer, hè?', vraag: 'Wie regelde dat?', antwoord: 'Volgens mij Europa. Maar kijk jij dat even na, schat.' },
      dingen: [
        { id: 'pakket', naam: 'Pakketje', prop: 'pakket', diep: 3.5, vlak: [0.4045, 0.6197, 0.0811, 0.069], kiek: '/eu-l3-k-pakket.jpg', zie: 'Je online gekochte schoenen passen niet. Mag je ze terugsturen?', eu: true,
          bron: ['Your Europe, de site van de EU voor burgers', 'Bij online kopen heb je 14 dagen bedenktijd vanaf de dag dat je het krijgt. Er zijn uitzonderingen, zoals maatwerk.'],
          fout: ['De chatbot van een onbekende webshop', 'Online gekocht is gekocht. Terugsturen mag nooit.'] },
        { id: 'vlucht', naam: 'Vliegticket', prop: 'ticket', diep: 3.5, vlak: [0.4581, 0.6749, 0.0683, 0.0317], kiek: '/eu-l3-k-vlucht.jpg', zie: 'Je zoekt je vakantievlucht. Wat als die uren te laat is?', eu: true,
          bron: ['De site van de Europese Commissie', 'Komt je vlucht 3 uur of meer te laat aan, dan kun je recht hebben op 250 tot 600 euro. Bij overmacht geldt dat niet.'],
          fout: ['Een advertentie', 'Je krijgt altijd 1000 euro bij elke vertraging.'] },
        { id: 'roaming', naam: 'Bellen op vakantie', prop: 'telefoon2', diep: 3.5, vlak: [0.4938, 0.6108, 0.0248, 0.069], kiek: '/eu-l3-k-roaming.jpg', zie: 'Je belt en appt straks vanuit Italië. Kost dat extra?', eu: true,
          bron: ['Your Europe, de site van de EU voor burgers', 'In andere EU-landen bel en internet je voor je gewone tarief. Er kan wel een grens zitten aan je data.'],
          fout: ['Een vakantievlog', 'In heel Europa en de rest van de wereld is bellen nu gratis.'] }
      ] }
  ]
};
