/* Escape room Gemeentehuis op slot. Alle puzzels en teksten staan hier.
   Alle antwoorden komen uit de reader Gemeentepolitiek. */
window.ESCAPE = {
  duur: 1200,
  code: ['4', '2', '7', '1', '9', '3'],
  kamers: [
    {
      titel: 'De voordeur',
      verhaal: 'Het gemeentehuis zit op slot. Aan de deur hangt een bord met vijf overheden. Zet achter elke zin de juiste overheid.',
      type: 'koppel',
      opties: ['De Europese Unie', 'Het Rijk', 'De provincie', 'Het waterschap', 'De gemeente'],
      items: [
        ['Maakt regels voor 27 landen', 0],
        ['Maakt wetten voor heel Nederland', 1],
        ['Er zijn er 12 van in Nederland', 2],
        ['Let op dijken en waterpeil', 3],
        ['Legt het fietspad in jouw wijk aan', 4]
      ],
      hint: 'Kijk in de reader bij kaart 1 en kaart 13.'
    },
    {
      titel: 'De balie',
      verhaal: 'Achter de balie hangen vijf laden met taken. Leg elke taak in de goede lade.',
      type: 'koppel',
      opties: ['Papieren en gegevens', 'Wonen en bouwen', 'Hulp en zorg', 'Schoon', 'Vrije tijd en school'],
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
      verhaal: 'In de kluis liggen briefjes over geld. Er zijn drie bronnen. Zet bij elk briefje de goede bron.',
      type: 'koppel',
      opties: ['Het gemeentefonds', 'Eigen belasting of heffing', 'Specifieke uitkering'],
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
      verhaal: 'In de raadzaal liggen vijf stappen door elkaar. Zet ze in de goede volgorde. Gebruik de pijltjes.',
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
      verhaal: 'Op de tafel ligt een krantenbericht. Er staan vier fouten in. Klik op de vier verkeerde woorden.',
      type: 'fouten',
      tekst: [
        'De gemeenteraad wordt elke', ['zes', 'vier'], 'jaar gekozen. Partijen met samen de',
        ['helft', 'meer dan de helft'], 'van de zetels vormen de coalitie. De burgemeester is',
        ['gekozen', 'benoemd'], 'door de inwoners. Door herindelingen zijn er steeds',
        ['meer', 'minder'], 'gemeenten.'
      ],
      hint: 'Kijk in de reader bij kaart 2, 5, 7 en 11.'
    },
    {
      titel: 'Het slot van de burgemeester',
      verhaal: 'Dit is de laatste deur. Beantwoord vier vragen en de deur gaat open.',
      type: 'meerkeuze',
      vragen: [
        { v: 'Je wilt de raad iets vertellen voordat zij besluiten. Waar meld je je aan?', o: ['Bij de burgemeester', 'Bij het waterschap', 'Bij de griffier', 'Bij de provincie'], j: 2 },
        { v: 'Je bent het niet eens met een besluit over jou. Binnen hoeveel tijd maak je meestal bezwaar?', o: ['Zes weken', 'Twee dagen', 'Zes maanden', 'Twee jaar'], j: 0 },
        { v: 'Inwoners stemmen over één vraag, bijvoorbeeld over een nieuw zwembad. Hoe heet dit?', o: ['Een bezwaar', 'Een burgerinitiatief', 'Een Woo-verzoek', 'Een referendum'], j: 3 },
        { v: 'Je wilt documenten van de gemeente opvragen. Wat dien je in?', o: ['Een Woo-verzoek', 'Een bezwaar', 'Een referendum', 'Een burgerinitiatief'], j: 0 }
      ],
      hint: 'Kijk in de reader bij kaart 10, 11 en 12.'
    }
  ]
};
