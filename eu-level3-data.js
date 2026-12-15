// Level 3: Een dag EU in mijn leven. Regels gecontroleerd op 14 december 2026.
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
        achtergrond: '/eu-l3-3d-achter.jpg', midden: '/eu-l3-3d-midden.jpg', masker: '/eu-l3-3d-masker.png' },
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
      praat: { wie: 'Sam, je broer of zus', zegt: 'Weet je waarom die dop vastzit? Dat moet van Europa, echt waar.', vraag: 'Waarom dan?', antwoord: 'Tegen rommel op straat en op het strand. Anders gooit iedereen dat dopje weg.' },
      dingen: [
        { id: 'allergie', naam: 'Pak muesli', prop: 'doos', zie: 'In de lijst met ingrediënten staan NOTEN en MELK dikgedrukt.', eu: true,
          bron: ['De site van de Europese Commissie', 'Op verpakt eten moeten allergenen opvallen in de lijst met ingrediënten, bijvoorbeeld dikgedrukt. Dat geldt sinds 13 december 2014.'],
          fout: ['Een app in een groepschat', 'Fabrikanten doen dit alleen als ze zin hebben. Verplicht is het niet.'] },
        { id: 'dop', naam: 'Flesje met vaste dop', prop: 'dopfles', zie: 'Je draait je drinken open. De dop blijft aan het flesje hangen.', eu: true,
          bron: ['De site van de Europese Commissie', 'Sinds 3 juli 2024 moeten doppen van plastic wegwerpflessen vast blijven zitten. Zo komt er minder afval in de natuur.'],
          fout: ['Een grappig filmpje', 'Fabrieken maken de dop vast zodat je meer drinkt.'] },
        { id: 'statiegeld', naam: 'Leeg blikje', prop: 'blik', zie: 'Op het blikje staat: 15 cent statiegeld.', eu: false,
          uitleg: 'Statiegeld op blikjes heeft Nederland zelf ingevoerd. Niet elk EU-land doet dit.' }
      ] },
    { id: 'station', tijd: '08:15', naam: 'Station',
      praat: { wie: 'De conducteur', zegt: 'Vertraging? Geld terug is alleen iets van de vervoerder. De EU gaat daar niet over.', vraag: 'Klopt dat echt?', antwoord: 'Wij geven hier vaak al eerder geld terug. Maar u mag het controleren.' },
      dingen: [
        { id: 'trein', naam: 'Vertraagde trein', prop: 'vertrekbord', zie: 'Jouw internationale trein naar Berlijn is 75 minuten te laat.', eu: true,
          bron: ['Your Europe, de site van de EU voor burgers', 'Bij 60 tot 120 minuten vertraging krijg je minstens 25% van je ticket terug. Bij 2 uur of meer minstens 50%.'],
          fout: ['Een oud forumbericht', 'Bij de trein krijg je nooit geld terug. Alleen bij het vliegtuig.'] },
        { id: 'rietje', naam: 'Papieren rietje', prop: 'beker', zie: 'Bij de kiosk krijg je een drankje. Het rietje is van papier.', eu: true,
          bron: ['De site van de Europese Commissie', 'De EU verbiedt wegwerpdingen van plastic waar een goed alternatief voor is, zoals rietjes en bestek.'],
          fout: ['De buurman van je opa', 'De kiosk vindt papier gewoon mooier. Plastic rietjes mogen overal.'] },
        { id: 'ov', naam: 'Studentenreisproduct', prop: 'pas', zie: 'Je checkt in met je studentenreisproduct.', eu: false,
          uitleg: 'Het studentenreisproduct is een Nederlandse regeling.' }
      ] },
    { id: 'school', tijd: '12:00', naam: 'School',
      praat: { wie: 'Je docent', zegt: 'Stage in Spanje met een beurs? Daar kan Europa bij helpen.', vraag: 'Ook voor mbo?', antwoord: 'Ja, ook voor het mbo. Veel studenten denken dat het alleen voor de universiteit is.' },
      dingen: [
        { id: 'erasmus', naam: 'Poster buitenlandstage', prop: 'poster', zie: 'Op de poster staat: met Erasmus+ op stage in het buitenland.', eu: true,
          bron: ['De site van Erasmus+', 'Erasmus+ is een programma van de EU. Ook mbo-studenten kunnen er geld mee krijgen voor stage in het buitenland.'],
          fout: ['Een klasgenoot', 'Erasmus is alleen voor studenten aan de universiteit.'] },
        { id: 'privacy', naam: 'Jouw gegevens', prop: 'laptop', zie: 'De school bewaart je cijfers en je aanwezigheid. Mag je zien wat ze van je weten?', eu: true,
          bron: ['europa.eu, de site van de EU', 'Door de AVG, een EU-wet sinds 25 mei 2018, mag je vragen welke gegevens een organisatie van je heeft.'],
          fout: ['Een mail van een onbekende', 'Jouw gegevens zijn van de school. Je mag ze niet bekijken.'] },
        { id: 'leerplicht', naam: 'Brief over verzuim', prop: 'brief', zie: 'Op tafel ligt een brief: tot je 18e moet je naar school als je nog geen diploma hebt.', eu: false,
          uitleg: 'Leerplicht en kwalificatieplicht zijn Nederlandse regels.' }
      ] },
    { id: 'winkel', tijd: '16:00', naam: 'Supermarkt en winkel',
      praat: { wie: 'De caissière', zegt: 'Met deze euro betaal je ook in Spanje of Finland. Handig toch?', vraag: 'In elk EU-land?', antwoord: 'Nee, niet overal. Polen en Zweden hebben bijvoorbeeld eigen geld.' },
      dingen: [
        { id: 'euro', naam: 'Munten bij de kassa', prop: 'kassa', zie: 'Je betaalt met euromunten.', eu: true,
          bron: ['De site van de EU', 'De euro is de munt van een grote groep EU-landen. Sinds 2002 zijn er munten en biljetten.'],
          fout: ['Een quiz op sociale media', 'Elk EU-land moet al sinds 2002 de euro gebruiken.'] },
        { id: 'energie', naam: 'Koelkast met label', prop: 'koelkast', zie: 'Op de koelkast zit een sticker met letters van A tot G.', eu: true,
          bron: ['De site van de Europese Commissie', 'Het energielabel is een EU-label. Zo kun je in elk EU-land zien hoe zuinig een apparaat is.'],
          fout: ['Een verkoper die snel wil verkopen', 'Die letters verzint de winkel zelf.'] },
        { id: 'alcohol', naam: 'Bord bij de drank', prop: 'bord', zie: 'Op het bord staat: geen alcohol onder de 18.', eu: false,
          uitleg: 'De leeftijd voor alcohol bepaalt elk land zelf. In sommige EU-landen is die lager.' }
      ] },
    { id: 'avond', tijd: '20:00', naam: 'Thuis op de bank',
      praat: { wie: 'Je oma, op bezoek', zegt: 'Vroeger betaalde je je scheel als je in Frankrijk belde. Nu niet meer, hè?', vraag: 'Wie regelde dat?', antwoord: 'Volgens mij Europa. Maar kijk jij dat even na, schat.' },
      dingen: [
        { id: 'pakket', naam: 'Pakketje', prop: 'pakket', zie: 'Je online gekochte schoenen passen niet. Mag je ze terugsturen?', eu: true,
          bron: ['Your Europe, de site van de EU voor burgers', 'Bij online kopen heb je 14 dagen bedenktijd vanaf de dag dat je het krijgt. Er zijn uitzonderingen, zoals maatwerk.'],
          fout: ['De chatbot van een onbekende webshop', 'Online gekocht is gekocht. Terugsturen mag nooit.'] },
        { id: 'vlucht', naam: 'Vliegticket', prop: 'ticket', zie: 'Je zoekt je vakantievlucht. Wat als die uren te laat is?', eu: true,
          bron: ['De site van de Europese Commissie', 'Komt je vlucht 3 uur of meer te laat aan, dan kun je recht hebben op 250 tot 600 euro. Bij overmacht geldt dat niet.'],
          fout: ['Een advertentie', 'Je krijgt altijd 1000 euro bij elke vertraging.'] },
        { id: 'roaming', naam: 'Bellen op vakantie', prop: 'telefoon2', zie: 'Je belt en appt straks vanuit Italië. Kost dat extra?', eu: true,
          bron: ['Your Europe, de site van de EU voor burgers', 'In andere EU-landen bel en internet je voor je gewone tarief. Er kan wel een grens zitten aan je data.'],
          fout: ['Een vakantievlog', 'In heel Europa en de rest van de wereld is bellen nu gratis.'] }
      ] }
  ]
};
