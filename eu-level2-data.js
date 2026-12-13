/* Level 2: verslaggever in Brussel. Alle personen zijn verzonnen. Feiten komen uit bronnen van Europese Commissie en Europees Parlement.
   Noten: k = feit | mening | fout | ander (ander onderwerp). Studenten zien k niet. */
window.EU2 = (function () {
  function n(id, k, t) { return { id: id, k: k, t: t }; }
  function v(q, a, noten, open) { return { q: q, a: a, noten: noten, open: open }; }
  var KAMERS = [
    { id: 'pers', naam: 'Persruimte', plaats: 'Brussel' },
    { id: 'commissie', naam: 'Europese Commissie', plaats: 'Brussel' },
    { id: 'parlement', naam: 'Europees Parlement', plaats: 'Brussel' },
    { id: 'raad', naam: 'Raad van de EU', plaats: 'Brussel' },
    { id: 'europeseraad', naam: 'Europese Raad', plaats: 'Brussel' },
    { id: 'cafe', naam: 'Lobbycafé', plaats: 'Om de hoek' },
    { id: 'plein', naam: 'Het plein', plaats: 'Brussel' },
    { id: 'hof', naam: 'Hof van Justitie', plaats: 'Luxemburg' }
  ];
  var MENSEN = [
    { id: 'woordvoerder', kamer: 'pers', kort: 'Woordvoerder', wie: 'Woordvoerder van de Commissie', jas: 0x3a4a6b,
      groet: ['Goedemorgen. Ik heb vijf minuten.'], vragen: [
        v('Wat levert de wet op?', ['We schatten dat mensen samen tot 250 miljoen euro per jaar besparen.', 'Dan kopen ze minder opladers die ze niet nodig hebben.'], [n('w1', 'feit', 'De Commissie schat: kopers besparen samen tot 250 miljoen euro per jaar.'), n('w2', 'fout', 'Iedereen in de EU bespaart 250 euro per jaar.')]),
        v('Hoe zit het met afval?', ['Oude en ongebruikte opladers zijn samen zo\'n 11.000 ton afval per jaar.', 'Deze wet haalt daar een deel vanaf: ongeveer 1.000 ton.'], [n('w3', 'feit', 'De wet scheelt naar schatting ongeveer 1.000 ton afval per jaar.'), n('w4', 'fout', 'Door de wet is er 11.000 ton minder afval per jaar.')]),
        v('Wat vindt u van uw nieuwe AI-regels?', ['Goede vraag! Daar kan ik uren over praten.'], [n('w5', 'ander', 'De Commissie wil graag praten over regels voor AI.')])
      ] },
    { id: 'ambtenaar', kamer: 'commissie', kort: 'Ambtenaar', wie: 'Ambtenaar bij de Commissie', jas: 0x5a6b8c,
      groet: ['Hallo. Ik werkte mee aan het voorstel.'], vragen: [
        v('Waarom kwam er een wet?', ['In 2009 spraken bedrijven vrijwillig iets af. Van 30 soorten opladers bleven er 3 over.', 'Daarna ging het niet verder. Die afspraak liep in 2014 af.'], [n('a1', 'feit', 'Een vrijwillige afspraak uit 2009 bracht 30 soorten opladers terug tot 3, maar liep in 2014 af.'), n('a2', 'fout', 'Vóór de wet deden bedrijven helemaal niets aan het aantal opladers.')]),
        v('Wie mag zo\'n wet bedenken?', ['Alleen de Commissie doet een voorstel. Dat deden wij op 23 september 2021.', 'Daarna beslissen het Parlement en de Raad van de EU samen. Ga eens langs bij Nederland in de Raad.'], [n('a3', 'feit', 'De Commissie deed het voorstel op 23 september 2021.'), n('a4', 'feit', 'Parlement en Raad van de EU beslissen samen over het voorstel.')], 'nlambtenaar'),
        v('Bent u zelf tevreden?', ['Heel tevreden. Dit is de mooiste wet waar ik ooit aan werkte.'], [n('a5', 'mening', 'Ambtenaar: "Dit is de mooiste wet waar ik ooit aan werkte."')])
      ] },
    { id: 'mepvoor', kamer: 'parlement', kort: 'Parlementariër (voor)', wie: 'Europarlementariër, voorstander', jas: 0x1f4a96,
      groet: ['Welkom! Ik stemde vóór. Vraag maar.'], vragen: [
        v('Hoe ging de stemming?', ['Op 4 oktober 2022 stemden 602 leden voor. 13 tegen en 8 stemden niet mee.'], [n('p1', 'feit', 'Het Parlement stemde op 4 oktober 2022 met 602 voor, 13 tegen en 8 onthoudingen.'), n('p2', 'fout', 'Het Parlement was verdeeld: de wet haalde het maar net.')]),
        v('Wat merkt een gewone koper?', ['Eén kabel voor telefoon, tablet en camera. Snelladen gaat bij elke goede oplader even snel.'], [n('p3', 'feit', 'Toestellen met snelladen laden met elke geschikte oplader even snel.'), n('p4', 'mening', 'Voorstander: "Eindelijk is de koper de baas."')]),
        v('Kent u iemand uit een ander land?', ['Praat met mijn collega uit Hongarije. Die zit daar achter in de zaal.'], [n('p5', 'ander', 'Een Parlementslid verwees door naar een collega uit Hongarije.')], 'hongaar')
      ] },
    { id: 'meptegen', kamer: 'parlement', kort: 'Parlementariër (kritisch)', wie: 'Europarlementariër uit Frankrijk, kritisch', jas: 0x6b3a4a, taal: 'Frans',
      groet: [['Bonjour ! J\'ai des doutes sur cette loi.', 'Goedendag! Ik heb twijfels over deze wet.']], vragen: [
        v('Wat is uw bezwaar?', [['Une loi peut freiner l\'innovation.', 'Een wet kan vernieuwing afremmen.']], [n('f1', 'mening', 'Kritisch Parlementslid uit Frankrijk: "Een wet kan vernieuwing afremmen."')]),
        v('Wat gebeurt er als er iets beters komt?', [['Plus personne ne pourra jamais inventer une meilleure prise.', 'Niemand kan ooit nog een betere stekker uitvinden.']], [n('f2', 'fout', 'Door de wet mag er nooit meer een betere stekker komen.'), n('f3', 'mening', 'Frans Parlementslid is bang dat niemand nog een betere stekker bedenkt.')]),
        v('Waar maakt u zich nog meer druk om?', [['Les trains de nuit ! Il en faut plus.', 'Nachttreinen! Daar moeten er meer van komen.']], [n('f4', 'ander', 'Frans Parlementslid wil meer nachttreinen.')])
      ] },
    { id: 'hongaar', kamer: 'parlement', kort: 'Parlementariër (Hongarije)', wie: 'Europarlementariër uit Hongarije', jas: 0x3d7a4a, taal: 'Hongaars', lock: true,
      groet: [['Jó napot! Örülök, hogy érdeklődik.', 'Goedendag! Fijn dat je interesse hebt.']], vragen: [
        v('Hoe kijkt Hongarije hiernaar?', [['Magyarországon sokan örülnek: kevesebb kábel, kevesebb kiadás.', 'In Hongarije zijn veel mensen blij: minder kabels, minder uitgaven.']], [n('h1', 'mening', 'Parlementslid uit Hongarije: "Bij ons zijn veel mensen blij: minder kabels en minder kosten."')]),
        v('Geldt de wet in elk land hetzelfde?', [['Ez egy irányelv. Minden uniós ország beépíti a saját törvényeibe.', 'Dit is een richtlijn. Elk EU-land zet de regels in zijn eigen wetten.']], [n('h2', 'feit', 'De wet is een richtlijn: elk EU-land zet de regels in eigen wetten.'), n('h3', 'fout', 'Elk EU-land mag zelf kiezen of het meedoet.')]),
        v('Wat vinden uw kiezers belangrijk?', [['A választóimat inkább az élelmiszerárak érdeklik.', 'Mijn kiezers denken vooral aan de prijs van eten.']], [n('h4', 'ander', 'In Hongarije praten kiezers vooral over de prijs van eten.')])
      ] },
    { id: 'meproaming', kamer: 'parlement', kort: 'Parlementariër (roaming)', wie: 'Europarlementariër met een eigen onderwerp', jas: 0x8a6b2f,
      groet: ['Een journalist! Schrijf je over bellen in het buitenland? Dat verdient de voorpagina.'], vragen: [
        v('Vertel over bellen in het buitenland.', ['Sinds 2017 betaal je in de EU niets extra voor bellen en internet op reis.'], [n('r1', 'ander', 'Sinds 2017 geen extra roamingkosten binnen de EU.')]),
        v('Ik schrijf over USB-C. Wat weet u?', ['Weinig. Ik zit in een andere commissie. Telefoons zijn wel mooi spul.'], [n('r2', 'mening', 'Parlementslid: "Telefoons zijn mooi spul."')])
      ] },
    { id: 'nlambtenaar', kamer: 'raad', kort: 'Ambtenaar Nederland', wie: 'Nederlandse ambtenaar bij de Raad van de EU', jas: 0x4a6b5a, lock: true,
      groet: ['Hoi. Ik help de Nederlandse minister hier.'], vragen: [
        v('Wat doet de Raad van de EU?', ['Hier stemmen ministers van alle 27 landen. Zonder hun ja komt er geen wet.', 'De Raad zei ja op 24 oktober 2022.'], [n('d1', 'feit', 'De Raad van de EU (ministers) zei op 24 oktober 2022 ja.'), n('d2', 'fout', 'In de Raad van de EU beslissen alleen de premiers.')]),
        v('Vanaf wanneer geldt het?', ['Voor telefoons sinds 28 december 2024. Voor laptops sinds 28 april 2026.'], [n('d3', 'feit', 'USB-C is verplicht voor nieuwe telefoons sinds 28 december 2024 en voor laptops sinds 28 april 2026.')]),
        v('Was iedereen het eens?', ['Over de details is lang gepraat. Dat hoort erbij.'], [n('d4', 'mening', 'Ambtenaar: "Lang praten over details hoort erbij."')])
      ] },
    { id: 'leiders', kamer: 'europeseraad', kort: 'Woordvoerder premier', wie: 'Woordvoerder van een premier', jas: 0x222a44,
      groet: ['De regeringsleiders vergaderen. Ik sta je kort te woord.'], vragen: [
        v('Hebben de leiders USB-C bedacht?', ['Nee. De Europese Raad kiest de grote lijnen. Wij maken geen wetten.'], [n('e1', 'feit', 'De Europese Raad (regeringsleiders) kiest grote lijnen en maakt geen wetten.'), n('e2', 'fout', 'De premiers hebben USB-C ingevoerd.')]),
        v('Waar praten de leiders vandaag over?', ['Over veiligheid en geld. Niet over kabels.'], [n('e3', 'ander', 'De regeringsleiders praten over veiligheid en geld.')])
      ] },
    { id: 'lobbygroot', kamer: 'cafe', kort: 'Lobbyist telefoonmaker', wie: 'Lobbyist van een grote telefoonmaker', jas: 0x2b2b2b,
      groet: ['Koffie? Ik leg je graag uit wat wij ervan vinden.'], vragen: [
        v('Waarom waren jullie tegen?', ['Regels voor één stekker remmen vernieuwing. Zo zien wij dat.'], [n('l1', 'mening', 'Lobbyist van een telefoonmaker: "Regels voor één stekker remmen vernieuwing."'), n('l2', 'fout', 'Het staat vast dat de wet alle vernieuwing stopt.')]),
        v('Wat gebeurt er met oude kabels?', ['Volgens ons worden miljoenen oude kabels in één klap afval.'], [n('l3', 'mening', 'Lobbyist verwacht dat veel oude kabels afval worden.'), n('l4', 'fout', 'Door de wet moet iedereen zijn oude kabels weggooien.')]),
        v('Wat is uw volgende plan?', ['Een nieuwe telefoon! Wil je de primeur?'], [n('l5', 'ander', 'Lobbyist biedt een primeur aan over een nieuwe telefoon.')])
      ] },
    { id: 'consument', kamer: 'cafe', kort: 'Consumentenclub', wie: 'Onderzoeker van een consumentenclub', jas: 0x6b5a4a,
      groet: ['Wij komen op voor kopers. Wat wil je weten?'], vragen: [
        v('Wat was het probleem voor kopers?', ['Mensen hebben gemiddeld drie opladers en gebruiken er twee.', 'Toch geven ze samen zo\'n 2,4 miljard euro per jaar uit aan losse opladers.'], [n('c1', 'feit', 'Kopers gaven volgens de Commissie zo\'n 2,4 miljard euro per jaar uit aan losse opladers.'), n('c2', 'feit', 'Mensen hebben gemiddeld drie telefoonopladers en gebruiken er twee.')]),
        v('Krijg je nog een oplader in de doos?', ['Je mag kiezen voor een toestel zonder. Een kleine fabrikant hier weet er meer van.'], [n('c3', 'feit', 'Kopers kunnen kiezen voor een nieuw toestel zonder oplader.'), n('c4', 'fout', 'Een oplader in de doos is nu verboden.')], 'lobbyklein'),
        v('Is de wet goed genoeg?', ['Van mij mocht hij eerder komen.'], [n('c5', 'mening', 'Consumentenclub: "De wet mocht eerder komen."')])
      ] },
    { id: 'lobbyklein', kamer: 'cafe', kort: 'Lobbyist kabelmaker', wie: 'Lobbyist van een kleine kabelfabriek', jas: 0x5a3d7a, lock: true,
      groet: ['Wij maken kabels. Voor ons verandert er veel.'], vragen: [
        v('Is de wet goed voor jullie?', ['Ja. Eén soort kabel maken is voor ons goedkoper. Zo zie ik het.'], [n('k1', 'mening', 'Kleine kabelmaker: "Eén soort kabel is voor ons goedkoper."')]),
        v('Zijn er ook zorgen?', ['Goedkope namaakkabels. Die gaan snel kapot, vind ik.'], [n('k2', 'mening', 'Kabelmaker maakt zich zorgen over goedkope namaakkabels.')]),
        v('Geldt de wet ook voor draadloos laden?', ['Nee, nog niet. De wet gaat over laden met een kabel.'], [n('k3', 'feit', 'De plicht voor USB-C geldt niet voor draadloos opladen.')])
      ] },
    { id: 'boer', kamer: 'plein', kort: 'Boerin met bord', wie: 'Boerin die actie voert', jas: 0x7a5028,
      groet: ['Journalist? Eindelijk! Kijk naar ons, niet naar kabeltjes.'], vragen: [
        v('Waar voert u actie voor?', ['Voor een eerlijke prijs en minder papierwerk.'], [n('b1', 'ander', 'Boeren op het plein willen een eerlijke prijs en minder papierwerk.')]),
        v('Wat vindt u van USB-C?', ['Prima. Mijn trekker heeft er geen.'], [n('b2', 'mening', 'Boerin: "Prima, mijn trekker heeft geen USB-C."')])
      ] },
    { id: 'vlogger', kamer: 'plein', kort: 'Vlogger', wie: 'Vlogger met veel volgers', jas: 0xb4454f,
      groet: ['Yo! Ik weet ALLES over die kabel. Film je mee?'], vragen: [
        v('Wie heeft dit besloten?', ['Een rechter! Heb ik online gelezen. Honderd procent zeker.'], [n('g1', 'fout', 'Een rechter van de EU heeft USB-C verplicht gemaakt.')]),
        v('Voor welke apparaten geldt het?', ['Voor alles met een batterij. Ook je elektrische tandenborstel en je draadloze lader.'], [n('g2', 'fout', 'USB-C is verplicht voor alle apparaten met een batterij.')])
      ] },
    { id: 'reparateur', kamer: 'plein', kort: 'Reparateur (Duitsland)', wie: 'Telefoonreparateur uit Duitsland', jas: 0x2f5f8c, taal: 'Duits',
      groet: [['Hallo! Ich repariere seit Jahren Handys.', 'Hallo! Ik repareer al jaren telefoons.']], vragen: [
        v('Wat merkt u in de winkel?', [['Bei mir liegt eine Kiste voll alter Ladegeräte.', 'Bij mij ligt een kist vol oude opladers.']], [n('m1', 'mening', 'Reparateur uit Duitsland: "Bij mij ligt een kist vol oude opladers."')]),
        v('Wordt het makkelijker?', [['Ein Stecker macht vieles einfacher.', 'Eén stekker maakt veel dingen makkelijker.']], [n('m2', 'mening', 'Duitse reparateur: "Eén stekker maakt veel makkelijker."')])
      ] },
    { id: 'milieu', kamer: 'plein', kort: 'Milieuactivist', wie: 'Activist van een milieuclub', jas: 0x2a6b4f,
      groet: ['Kabels zijn ook afval. Praat je even mee?'], vragen: [
        v('Hoe groot is het afvalprobleem?', ['Ongebruikte en weggegooide opladers: zo\'n 11.000 ton per jaar.'], [n('t1', 'feit', 'Ongebruikte en weggegooide opladers zijn samen zo\'n 11.000 ton afval per jaar.'), n('t2', 'fout', 'USB-C lost al het elektronisch afval op.')]),
        v('Is de wet genoeg?', ['Nee. Mensen moeten vooral minder nieuwe telefoons kopen.'], [n('t3', 'mening', 'Milieuactivist: "Koop vooral minder nieuwe telefoons."')]),
        v('Waar voert u nog meer actie voor?', ['Tegen mijnen voor zeldzame metalen. Dat is een verhaal!'], [n('t4', 'ander', 'Milieuclub voert actie tegen mijnen voor zeldzame metalen.')])
      ] },
    { id: 'rechter', kamer: 'hof', kort: 'Rechter', wie: 'Rechter bij het Hof van Justitie', jas: 0x8c2f39,
      groet: ['Welkom in Luxemburg. Een lange reis voor een kabel.'], vragen: [
        v('Hebt u deze wet gemaakt?', ['Nee. Rechters maken geen wetten. Parlement en Raad van de EU doen dat.'], [n('j1', 'feit', 'Het Hof maakte de wet niet: rechters maken geen wetten.')]),
        v('Wanneer komt u wel in actie?', ['Als er ruzie is over wat de wet betekent. Of als een land de regels niet volgt.'], [n('j2', 'feit', 'Het Hof beslist bij ruzie over de wet of als een land de regels niet volgt.')])
      ] }
  ];
  var ARCHIEF = [
    ['Persbericht Commissie, 23 september 2021', 'Voorstel voor één oplader. Vrijwillige afspraak uit 2009: van 30 soorten naar 3. Losse opladers: zo\'n 2,4 miljard euro per jaar. Verwachte besparing: 250 miljoen euro per jaar. Ongebruikte en weggegooide opladers: tot 11.000 ton per jaar. Zelf kiezen voor geen oplader scheelt bijna 1.000 ton.'],
    ['Persbericht Europees Parlement, 4 oktober 2022', '602 voor, 13 tegen, 8 onthoudingen. USB-C voor telefoons, tablets, camera\'s, koptelefoons en meer apparaten die je met een kabel laadt. Laptops volgen in 2026. Snelladen wordt overal gelijk. Voor draadloos laden komt later onderzoek.'],
    ['Hoe de EU een wet maakt', 'De Europese Commissie doet een voorstel. Het Europees Parlement en de Raad van de EU beslissen samen. Bij een richtlijn zet elk land de regels in eigen wetten. Het Hof van Justitie oordeelt bij ruzie. De Europese Raad maakt geen wetten.']
  ];
  var BERICHTEN = [
    { id: 't1', na: 1, van: 'Hoofdredacteur', tekst: 'Er staan boeren op het plein. Ga je daar een stuk over maken in plaats van die kabel?', opties: ['Ik blijf bij mijn verhaal. Ik tip een collega over de boeren.', 'Ik laat mijn verhaal vallen en ga naar de boeren.', 'Ik doe allebei, ook al wordt het dan haastwerk.'] },
    { id: 't2', na: 3, van: 'Hoofdredacteur', tekst: 'Stand van zaken! Waarom is USB-C ingevoerd? Antwoord in één zin.', open: true },
    { id: 't3', na: 4, van: 'Collega Sociale media', tekst: 'Een filmpje zegt dat een rechter USB-C heeft verplicht. Zullen we dat alvast posten? Het gaat hard!', opties: ['Posten. Snel zijn is belangrijk.', 'Niet posten. Ik check eerst wie de wet echt maakte.', 'Posten met "misschien" erbij.'] },
    { id: 't4', na: 6, van: 'Lezer via de redactie', tekst: '"Ik moet nu zeker al mijn oude opladers weggooien?" Wat antwoord je?', open: true },
    { id: 't5', na: 7, van: 'Hoofdredacteur', tekst: 'De telefoonmaker biedt ons een gratis persreis aan als we zijn kant groot brengen. Wat doe je?', opties: ['Aannemen. Een reis is leuk en het verhaal wordt beter.', 'Weigeren. Wij bepalen zelf wat in de krant komt.', 'Aannemen en het niet tegen de lezer zeggen.'] },
    { id: 't6', na: 8, van: 'Hoofdredacteur', tekst: 'Deadline nadert. Welk cijfer zet je groot op de infographic en wie is de bron?', open: true }
  ];
  return { KAMERS: KAMERS, MENSEN: MENSEN, ARCHIEF: ARCHIEF, BERICHTEN: BERICHTEN, MAX: 10, MIN: 6 };
})();
