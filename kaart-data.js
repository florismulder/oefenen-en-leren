/* Kaart van de Koude Oorlog. Alle teksten en coordinaten staan hier.
   x en y horen bij de kaart van 1800 bij 937 eenheden. */
window.KAART = {
  bron: 'OER Project, 1975 World Map (oerproject.com). Aangepast door Floris Mulder.',
  plaatsen: ['Berlijn', 'Cuba', 'Helsinki', 'Hanoi', 'Kaboel', 'Korea', 'Moskou', 'Parijs', 'Peking', 'Praag', 'Vietnam', 'Washington'],
  jaren: [1948, 1950, 1956, 1961, 1962, 1965, 1968, 1972, 1975, 1979, 1980, 1989],
  andereGebeurtenissen: ['De Berlijnse luchtbrug begint', 'Opstand in Hongarije', 'Nixon en Brezjnev tekenen een wapenverdrag', 'De Berlijnse Muur valt', 'Amerika en China gaan praten', 'Gorbatsjov wordt leider van de Sovjet-Unie'],
  /* Ronde 1 en 2: de acht punten. In v en w staat het juiste antwoord altijd eerst. De volgorde wordt in het spel geschud. */
  punten: [
    { id: 1, plaats: 'Korea', jaar: 1950, wat: 'Noord-Korea valt Zuid-Korea aan', x: 1490, y: 397, lab: [20, 5, 'start'],
      waarom: { v: 'Waarom werd Korea een strijdplek van de Koude Oorlog?', o: ['Het land was in tweeën gedeeld: het noorden werd communistisch en het zuiden koos het Westen', 'Zuid-Korea wilde de Sovjet-Unie aanvallen', 'Nederland en Amerika wilden de olie van Korea'] },
      gevolg: { v: 'Wat was het gevolg?', o: ['Er kwam geen vredesverdrag en het land bleef in tweeën', 'Korea werd één communistisch land', 'De Sovjet-Unie nam Zuid-Korea over'] } },
    { id: 2, plaats: 'Berlijn', jaar: 1961, wat: 'Oost-Duitsland bouwt de Muur', x: 915, y: 297, lab: [-20, -6, 'end'],
      waarom: { v: 'Waarom bouwde Oost-Duitsland de Muur?', o: ['Te veel jonge en goed opgeleide mensen vluchtten via West-Berlijn naar het Westen', 'Oost-Duitsland wilde de stad beschermen tegen een Amerikaanse aanval', 'De Sovjet-Unie wilde de hoofdstad verplaatsen'] },
      gevolg: { v: 'Wat was het gevolg?', o: ['Families raakten gescheiden en vluchten werd levensgevaarlijk', 'Het Westen viel Oost-Duitsland aan om de Muur te slopen', 'Oost- en West-Berlijn werden weer één stad'] } },
    { id: 3, plaats: 'Cuba', jaar: 1962, wat: 'Sovjetraketten op Cuba: de Cubacrisis', x: 445, y: 488, lab: [20, 5, 'start'],
      waarom: { v: 'Waarom zette de Sovjet-Unie raketten op Cuba?', o: ['Amerika had raketten in Turkije, vlak bij de Sovjet-Unie', 'Cuba vroeg de Sovjet-Unie om Amerika aan te vallen', 'De Sovjet-Unie wilde de suiker van Cuba beschermen'] },
      gevolg: { v: 'Wat was het gevolg?', o: ['Amerika beloofde Cuba niet aan te vallen en er kwam een directe lijn tussen Washington en Moskou', 'Amerika viel Cuba aan en zette Castro af', 'De Sovjet-Unie liet de raketten staan'] } },
    { id: 4, plaats: 'Vietnam', jaar: 1965, wat: 'Amerika stuurt grondtroepen naar Vietnam', x: 1379, y: 516, lab: [-20, 5, 'end'],
      waarom: { v: 'Waarom stuurde Amerika soldaten naar Vietnam?', o: ['Amerika was bang voor het domino-idee: valt één land, dan vallen er meer', 'Vietnam had Amerika aangevallen op Hawaii', 'Amerika wilde de olie van Vietnam'] },
      gevolg: { v: 'Wat was het gevolg?', o: ['Ongeveer 58.000 Amerikaanse soldaten kwamen om en in 1975 veroverde het noorden Saigon', 'Amerika won de oorlog in 1968', 'De Sovjet-Unie stuurde soldaten en versloeg Amerika'] } },
    { id: 5, plaats: 'Praag', jaar: 1968, wat: 'Tanks maken een einde aan de Praagse Lente', x: 921, y: 317, lab: [-20, 18, 'end'],
      waarom: { v: 'Waarom vielen troepen van het Warschaupact Tsjecho-Slowakije binnen?', o: ['Leider Dubcek wilde meer vrijheid en Moskou vond dat te gevaarlijk', 'Tsjecho-Slowakije wilde bij de NAVO', 'Amerikaanse troepen stonden aan de grens'] },
      gevolg: { v: 'Wat was het gevolg?', o: ['Brezjnev zei dat een communistisch land niet mag weglopen', 'Tsjecho-Slowakije verliet het Warschaupact', 'Dubcek bleef leider met steun van Amerika'] } },
    { id: 6, plaats: 'Helsinki', jaar: 1975, wat: 'Oost en West tekenen de slotakte', x: 975, y: 250, lab: [20, -4, 'start'],
      waarom: { v: 'Waarom wilde de Sovjet-Unie deze top?', o: ['Ze wilde dat het Westen de grenzen in Oost-Europa erkende', 'Ze wilde de NAVO uitbreiden naar Oost-Europa', 'Alle landen wilden samen een nieuw leger'] },
      gevolg: { v: 'Wat was het gevolg?', o: ['Activisten in Oost-Europa en de Sovjet-Unie hielden bij waar de afspraken over mensenrechten werden geschonden', 'De Muur in Berlijn ging open', 'De Sovjet-Unie stapte uit het Warschaupact'] } },
    { id: 7, plaats: 'Kaboel', jaar: 1979, wat: 'Sovjettroepen vallen Afghanistan binnen', x: 1192, y: 413, lab: [20, 5, 'start'],
      waarom: { v: 'Waarom viel de Sovjet-Unie Afghanistan binnen?', o: ['De communistische regering van Afghanistan was zwak en Moskou wilde haar redden', 'Amerika had Afghanistan aangevallen', 'Afghanistan wilde lid worden van de NAVO'] },
      gevolg: { v: 'Wat was het gevolg?', o: ['Rebellen vochten terug met wapens uit Amerika en de ontspanning was voorbij', 'De oorlog duurde maar een paar weken', 'Afghanistan werd een bondgenoot van Amerika'] } },
    { id: 8, plaats: 'Moskou', jaar: 1980, wat: 'Amerika boycot de Olympische Spelen', x: 1039, y: 277, lab: [20, 5, 'start'],
      waarom: { v: 'Waarom boycotte Amerika de Spelen in Moskou?', o: ['Het was een protest tegen de Sovjet-inval in Afghanistan', 'De sportvelden in Moskou waren te slecht', 'Er was een bom gevonden bij het stadion'] },
      gevolg: { v: 'Wat was het gevolg?', o: ['Meer dan 60 landen deden niet of maar deels mee en in 1984 boycotte de Sovjet-Unie de Spelen in Los Angeles', 'Alle landen deden mee en Amerika won de meeste medailles', 'De Spelen gingen niet door'] } }
  ],
  /* Ronde 3: Wat je nog niet hoorde. Dit komt nooit in de toets. */
  bonus: [
    { id: 9, plaats: 'Iran', jaar: 1953, x: 1100, y: 418, lab: [-20, 5, 'end'],
      feiten: ['Premier Mossadegh laat Iran de eigen olie beheren. Die olie was van een Britse firma.', 'In augustus 1953 zetten Iraanse generaals hem af. De CIA en Groot-Brittannië helpen mee.', 'De sjah krijgt daarna meer macht.'],
      v: 'Waarom wilde Groot-Brittannië van Mossadegh af?', o: ['Hij nam de olie over van een Britse firma', 'Hij wilde dat Iran uit de Verenigde Naties stapte', 'Hij sloot een bondgenootschap met de Sovjet-Unie'],
      uitleg: 'Iran nam de olie over van een Britse firma. Britten en Amerikanen zetten Mossadegh daarom af.' },
    { id: 10, plaats: 'Congo', jaar: 1960, x: 948, y: 668, lab: [20, 5, 'start'],
      feiten: ['Op 30 juni 1960 wordt Congo onafhankelijk van België. Patrice Lumumba is de eerste premier.', 'Binnen twee weken scheurt de provincie Katanga zich af.', 'De Sovjet-Unie stuurt hulp. Amerika is bang voor een communistische machtsovername.', 'Op 17 januari 1961 wordt Lumumba gedood. In 1965 pakt Mobutu de macht.'],
      v: 'Waarom bemoeiden Amerika en de Sovjet-Unie zich met Congo?', o: ['Beide wilden invloed in het nieuwe land', 'Congo had een grens met de Sovjet-Unie', 'Congo had Amerika aangevallen'],
      uitleg: 'Congo was net onafhankelijk. Allebei de grootmachten wilden dat het land aan hun kant kwam.' },
    { id: 11, plaats: 'Chili', jaar: 1973, x: 486, y: 770, lab: [20, 5, 'start'],
      feiten: ['In 1970 wordt Salvador Allende president van Chili. Hij leidt een linkse coalitie.', 'Amerika wil dat niet. De CIA geeft geld aan zijn tegenstanders.', 'Op 11 september 1973 grijpt het leger de macht. Generaal Pinochet gaat het land leiden.', 'Allende komt die dag om het leven.'],
      v: 'Wat deed Amerika vóór de staatsgreep in Chili?', o: ['De CIA gaf geld aan tegenstanders van Allende', 'Amerika stuurde soldaten naar Santiago', 'Amerika steunde Allende met wapens'],
      uitleg: 'Amerikaanse documenten die later openbaar zijn gemaakt, laten zien dat de CIA geld gaf aan zijn tegenstanders.' },
    { id: 12, plaats: 'Angola', jaar: 1975, x: 925, y: 725, lab: [20, 5, 'start'],
      feiten: ['Op 11 november 1975 wordt Angola onafhankelijk van Portugal.', 'Drie bewegingen vechten om de macht: MPLA, FNLA en UNITA.', 'De MPLA krijgt hulp van de Sovjet-Unie en Cuba.', 'Amerika steunt FNLA en UNITA. Zuid-Afrika valt in oktober 1975 het land binnen.'],
      v: 'Wie steunden de MPLA?', o: ['De Sovjet-Unie en Cuba', 'Amerika en Zuid-Afrika', 'Groot-Brittannië en Frankrijk'],
      uitleg: 'De MPLA kreeg hulp van de Sovjet-Unie en Cuba. Amerika en Zuid-Afrika stonden aan de andere kant.' }
  ]
};
