/* Level 4: De Eindredactie. Het nieuwsbericht is verzonnen, de wet erin bestaat echt:
   de Europese wet voor mediavrijheid (Verordening (EU) 2024/1083).
   De bronnen zijn eigen samenvattingen van pagina's die we hebben nagelezen. */
window.EU4 = (function () {
  var KOP = 'Brussel stopt spionage op journalisten: dit verandert er';
  var BRONNEN = [
    { id: 'b1', naam: 'Europees Parlement, persbericht over de stemming', adres: 'europarl.europa.eu',
      tekst: ['Het Europees Parlement keurde de Europese wet voor mediavrijheid op 13 maart 2024 goed.', 'De stemming was 464 stemmen voor, 92 stemmen tegen en 65 onthoudingen.', 'De wet moet journalisten en onafhankelijke media beter beschermen.', 'Overheden mogen journalisten niet dwingen om hun bronnen te geven.', 'Spionagesoftware op de telefoon van een journalist mag alleen in een enkel geval. Een rechterlijke autoriteit moet vooraf toestemming geven en het moet gaan om een zware misdaad. Daarna moet de journalist het horen en naar de rechter kunnen stappen.', 'Alle nieuwsmedia, groot of klein, moeten openbaar maken wie hun eigenaar is.', 'De leiding van publieke omroepen moet op een eerlijke manier worden gekozen. Het geld voor publieke omroepen moet eerlijk en duidelijk worden verdeeld.', 'Zeer grote platforms zoals Facebook en Instagram moeten een mediabedrijf eerst waarschuwen voordat ze zijn berichten weghalen of beperken. Het mediabedrijf krijgt 24 uur om te reageren.'] },
    { id: 'b2', naam: 'EUR-Lex, de weg van de wet', adres: 'eur-lex.europa.eu',
      tekst: ['De Europese Commissie kwam op 16 september 2022 met het voorstel.', 'Het Europees Parlement nam zijn standpunt aan op 13 maart 2024.', 'De Raad van de EU keurde de wet goed op 26 maart 2024.', 'De voorzitters van het Parlement en van de Raad tekenden de wet op 11 april 2024.', 'De wet stond op 17 april 2024 in het Publicatieblad van de EU. Dat is het officiële blad voor EU-wetten.', 'De officiële naam is Verordening (EU) 2024/1083.'] },
    { id: 'b3', naam: 'Raad van Europa, Europees Audiovisueel Observatorium', adres: 'merlin.obs.coe.int',
      tekst: ['De wet trad in mei 2024 in werking.', 'De belangrijkste regels gelden sinds 8 augustus 2025.', 'Een klein deel van de wet geldt pas later, in 2027.'] },
    { id: 'b4', naam: 'EU-sites over soorten EU-wetten', adres: 'eur-lex.europa.eu en european-union.europa.eu',
      tekst: ['Een verordening is bindend en geldt in alle EU-landen.', 'Een verordening geldt direct na de inwerkingtreding. Landen hoeven hem niet om te zetten in eigen wetten.', 'Een richtlijn zegt welk doel landen moeten halen. Elk land bepaalt zelf met welke wetten.'] },
    { id: 'b5', naam: 'Europese Commissie, inbreukprocedure', adres: 'commission.europa.eu',
      tekst: ['Houdt een land zich niet aan het EU-recht, dan kan de Europese Commissie een procedure starten.', 'Eerst stuurt de Commissie het land een brief met vragen. Verandert er niets, dan volgt een officiële eis om mee te doen.', 'Helpt dat niet, dan kan de Commissie het land voor het Hof van Justitie brengen.', 'Het Hof van Justitie beslist en kan een boete opleggen.'] }
  ];
  // k = klopt; goed = nummer van het juiste antwoord (0 = eerste optie)
  var ZINNEN = [
    { id: 'z1', al: 0, t: 'In september 2022 kwam de Europese Commissie met een voorstel voor een Europese wet voor mediavrijheid.', k: true,
      uitleg: 'Dit klopt. De Commissie is de instelling die wetten voorstelt. Dat deed ze op 16 september 2022.', bron: ['b2'] },
    { id: 'z2', al: 0, t: 'De wet moet journalisten en onafhankelijke media beter beschermen.', k: true,
      uitleg: 'Dit klopt. Dat is het doel van de wet.', bron: ['b1'] },
    { id: 'z3', al: 1, t: 'In maart 2024 keurde het Europees Parlement de wet goed, met 564 stemmen voor.', k: false, goed: 1,
      opties: ['In maart 2024 keurde het Europees Parlement de wet goed, met 364 stemmen voor.', 'In maart 2024 keurde het Europees Parlement de wet goed, met 464 stemmen voor.', 'In maart 2024 keurde het Europees Parlement de wet goed, met 664 stemmen voor.'],
      uitleg: 'Het waren 464 stemmen voor, 92 tegen en 65 onthoudingen. Let bij cijfers goed op. Een klein foutje in een getal is ook een fout.', bron: ['b1'] },
    { id: 'z4', al: 1, t: 'Daarna keurden ook de ministers in de Raad van de EU de wet goed.', k: true,
      uitleg: 'Dit klopt. Het Parlement en de Raad van de EU beslissen samen over wetten. De Raad deed dat op 26 maart 2024.', bron: ['b2'] },
    { id: 'z5', al: 2, t: 'Het is een richtlijn, dus elk land moet de regels eerst omzetten in eigen wetten.', k: false, goed: 0,
      opties: ['Het is een verordening. De regels gelden direct in alle landen en niemand hoeft ze om te zetten.', 'Het is een advies. Landen mogen zelf kiezen of ze meedoen.', 'Het is een verdrag. Alleen de regeringsleiders beslissen erover.'],
      uitleg: 'Het is een verordening. Die geldt direct in alle landen. Alleen bij een richtlijn moeten landen de regels zelf omzetten.', bron: ['b2', 'b4'] },
    { id: 'z6', al: 2, t: 'De wet kwam op 17 april 2024 in het Publicatieblad van de EU, het officiële blad voor EU-wetten.', k: true,
      uitleg: 'Dit klopt. Daar staan alle nieuwe EU-wetten in.', bron: ['b2'] },
    { id: 'z7', al: 2, t: 'De belangrijkste regels gelden sinds 8 augustus 2023.', k: false, goed: 0,
      opties: ['De belangrijkste regels gelden sinds 8 augustus 2025.', 'De belangrijkste regels gelden pas vanaf 2030.', 'De belangrijkste regels gelden sinds 17 april 2024.'],
      uitleg: 'De wet trad in mei 2024 in werking. De belangrijkste regels gelden sinds 8 augustus 2025. Een wet geldt dus niet altijd meteen op de dag dat hij verschijnt.', bron: ['b3'] },
    { id: 'z8', al: 3, t: 'Overheden mogen journalisten nooit meer afluisteren met spionagesoftware.', k: false, goed: 2,
      opties: ['Spionagesoftware mag, maar alleen als de minister van Justitie dat goedvindt.', 'Spionagesoftware mag, maar alleen bij kleine misdrijven.', 'Spionagesoftware mag alleen in een enkel geval. Een rechterlijke autoriteit moet vooraf toestemming geven en het moet gaan om een zware misdaad.'],
      uitleg: 'Het verbod is niet zo streng als de zin zegt. Het mag in een enkel geval, met vooraf toestemming van een rechterlijke autoriteit en bij een zware misdaad.', bron: ['b1'] },
    { id: 'z9', al: 3, t: 'Overheden mogen journalisten niet dwingen om hun bronnen te geven.', k: true,
      uitleg: 'Dit klopt. Journalisten mogen hun bronnen geheim houden.', bron: ['b1'] },
    { id: 'z10', al: 3, t: 'Alle nieuwsmedia, groot of klein, moeten openbaar maken wie hun eigenaar is.', k: true,
      uitleg: 'Dit klopt. Zo kun je zien wie achter een nieuwssite zit.', bron: ['b1'] },
    { id: 'z11', al: 3, t: 'Publieke omroepen moeten onafhankelijk werken en hun leiding wordt op een eerlijke manier gekozen.', k: true,
      uitleg: 'Dit klopt. Zo kan een regering de publieke omroep niet makkelijk sturen.', bron: ['b1'] },
    { id: 'z12', al: 3, t: 'Grote platforms zoals Instagram moeten een mediabedrijf eerst waarschuwen voordat ze zijn berichten weghalen.', k: true,
      uitleg: 'Dit klopt. Het mediabedrijf krijgt 24 uur om te reageren.', bron: ['b1'] },
    { id: 'z13', al: 4, t: 'Houdt een land zich niet aan de wet, dan kan het Europees Parlement dat land een boete geven.', k: false, goed: 1,
      opties: ['Dan kan de Raad van de EU het land uit de EU zetten.', 'Dan kan de Commissie het land voor het Hof van Justitie brengen. Het Hof kan een boete opleggen.', 'Dan kan de Europese Raad een boete geven aan de premier van het land.'],
      uitleg: 'De Commissie start de procedure. Het Hof van Justitie beslist en kan een boete opleggen. Het Parlement doet dit niet.', bron: ['b5'] },
    { id: 'z14', al: 4, t: 'Voor jou als lezer betekent het dat journalisten in heel de EU dezelfde basisregels krijgen.', k: true,
      uitleg: 'Dit klopt. Het is één Europese verordening, dus de basisregels zijn in alle EU-landen hetzelfde.', bron: ['b1', 'b4'] }
  ];
  return { KOP: KOP, BRONNEN: BRONNEN, ZINNEN: ZINNEN, MAXVLAG: 6, FOUTEN: 5 };
})();
