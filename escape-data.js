/* Escape room Gemeentehuis op slot. Alle puzzels en teksten staan hier.
   Alle antwoorden komen uit de reader Gemeentepolitiek.
   Per kamer: eerst een puzzel, daarna toetsvragen uit de oefenvragen (kaart, type: h herkenning, o oorzaak-gevolg, b bron, l lijn).
   Typen: a = lijst met goede antwoorden. Het spel let niet op hoofdletters, "de", "het" en streepjes. */
window.ESCAPE = {
  duur: 1200,
  code: ['4', '2', '7', '1', '9', '3'],
  kamers: [
    {
      titel: 'De voordeur',
      vragen: [[1,'h'],[13,'o']],
      kleur: '#1F4A96',
      icoon: 'deur',
      verhaal: 'Op de deur hangt een bord met vijf zinnen. In elke zin ontbreekt een woord of getal. Typ wat er moet staan.',
      type: 'invul',
      items: [
        { z: 'Nederland heeft ___ provincies.', a: ['12', 'twaalf'] },
        { z: 'De Europese Unie maakt regels voor ___ landen.', a: ['27', 'zevenentwintig'] },
        { z: 'Het ___ let op dijken en het waterpeil.', a: ['waterschap'] },
        { z: 'De ___ legt het fietspad in jouw wijk aan.', a: ['gemeente'] },
        { z: 'Wetten voor heel Nederland maakt het ___.', a: ['rijk'] }
      ],
      hint: 'Kijk in de reader bij kaart 1 en kaart 13.'
    },
    {
      titel: 'De balie',
      vragen: [[3,'o'],[9,'h']],
      kleur: '#0F766E',
      icoon: 'balie',
      verhaal: 'Achter de balie staan vijf laden. Elke lade heeft een naam. Leg elke taak in de goede lade. Klik eerst op een kaartje en dan op een lade. Of sleep het kaartje.',
      type: 'sorteer',
      vorm: 'lade',
      vakken: ['Papieren en gegevens', 'Wonen en bouwen', 'Hulp en zorg', 'Schoon', 'Vrije tijd en school'],
      max: 1,
      items: [
        ['Een rijbewijs uitgeven', 0],
        ['Woningbouw en fietspaden', 1],
        ['Bijstand en schuldhulp', 2],
        ['Het afval ophalen', 3],
        ['Sportvelden en bibliotheken', 4]
      ],
      hint: 'Kijk in de reader bij kaart 3. Daar staan vijf groepen taken.'
    },
    {
      titel: 'De geldkamer',
      vragen: [[4,'h'],[4,'o']],
      kleur: '#B45309',
      icoon: 'kluis',
      verhaal: 'In de geldkamer staan drie kluizen. Op de tafel liggen zes briefjes. Leg elk briefje in de kluis met de goede bron van het geld.',
      type: 'sorteer',
      vorm: 'kluis',
      vakken: ['Het gemeentefonds', 'Eigen belasting of heffing', 'Specifieke uitkering'],
      max: 0,
      items: [
        ['Geld van het Rijk voor elke gemeente', 0],
        ['De OZB voor wie een huis bezit', 1],
        ['Geld van de provincie voor één bepaald doel', 2],
        ['De afvalstoffenheffing', 1],
        ['Geld van het Rijk voor één bepaald doel', 2],
        ['De rioolheffing', 1]
      ],
      hint: 'Kijk in de reader bij kaart 4. Het geld komt uit drie bronnen.'
    },
    {
      titel: 'De raadzaal',
      vragen: [[8,'l'],[6,'o']],
      kleur: '#6D28D9',
      icoon: 'zaal',
      verhaal: 'In de raadzaal liggen vijf stappen door elkaar. Zet ze in de goede volgorde. Sleep een stap omhoog of omlaag. Of gebruik de pijltjes.',
      type: 'volgorde',
      items: [
        'Het college maakt een voorstel',
        'Een commissie geeft advies',
        'De raad stemt in een openbare vergadering',
        'Het college voert het besluit uit',
        'De raad controleert achteraf'
      ],
      start: [2, 4, 0, 3, 1],
      hint: 'Kijk in de reader bij kaart 8. Daar staan de stappen van voorstel tot besluit.'
    },
    {
      titel: 'De coalitiekamer',
      vragen: [[6,'h'],[7,'l']],
      kleur: '#BE123C',
      icoon: 'krant',
      verhaal: 'Op de tafel ligt een krantenbericht. Er staan vijf fouten in. Klik op de vijf verkeerde plekken. Typ daarna bij elke plek wat er moet staan.',
      type: 'fouten',
      tekst: [
        'De gemeenteraad wordt elke', ['zes', ['vier', '4']], 'jaar gekozen. Partijen met samen',
        ['de helft', ['meer dan de helft', 'meer dan helft', 'een meerderheid', 'meerderheid', 'meer dan de helft van de zetels']], 'van de zetels vormen de coalitie. De burgemeester is',
        ['gekozen', ['benoemd']], 'door de', ['inwoners.', ['de regering', 'regering', 'de regering.', 'regering.']], 'Door herindelingen zijn er steeds',
        ['meer', ['minder']], 'gemeenten.'
      ],
      hint: 'Kijk in de reader bij kaart 2, 5, 7, 9 en 11.'
    },
    {
      titel: 'Het slot van de burgemeester',
      vragen: [[10,'o'],[12,'h']],
      kleur: '#14305F',
      icoon: 'slot',
      verhaal: 'Dit is de laatste deur. Er zijn geen antwoorden om uit te kiezen. Typ zelf het antwoord op de vier vragen.',
      type: 'invul',
      items: [
        { z: 'Je wilt de raad iets vertellen voordat zij besluiten. Bij wie meld je je aan?', a: ['griffier'] },
        { z: 'Je bent het niet eens met een besluit over jou. Binnen hoeveel weken maak je meestal bezwaar?', a: ['6', 'zes'] },
        { z: 'Inwoners stemmen over één vraag, bijvoorbeeld over een nieuw zwembad. Hoe heet dit?', a: ['referendum'] },
        { z: 'Je wilt documenten van de gemeente opvragen. Wat dien je in? Typ de afkorting.', a: ['woo', 'woo verzoek', 'wooverzoek'] }
      ],
      hint: 'Kijk in de reader bij kaart 10, 11 en 12.'
    }
  ]
};
