/* Level 4: De Eindredactie. Het nieuwsbericht is verzonnen, de regel erin bestaat echt (Richtlijn (EU) 2019/904).
   De bronnen zijn eigen samenvattingen van pagina's die we hebben nagelezen. */
window.EU4 = (function () {
  var KOP = 'Brussel verbiedt plastic rietjes en zet doppen vast';
  var BRONNEN = [
    { id: 'b1', naam: 'Europees Parlement, wetgevingsobservatorium', adres: 'oeil.europarl.europa.eu',
      tekst: ['De wet heet Richtlijn (EU) 2019/904, over plastic wegwerpproducten.', 'Het Europees Parlement stemde op 27 maart 2019 over de afspraak met de ministers: 560 stemmen voor, 35 tegen en 28 onthoudingen.', 'De richtlijn gold vanaf 2 juli 2019. Landen moesten de regels voor 3 juli 2021 in hun eigen wetten zetten.', 'Eisen aan producten, zoals de eis dat doppen vast blijven zitten, gelden vanaf 3 juli 2024.', 'Verboden vanaf 2021: wegwerpbestek, borden, rietjes, wattenstaafjes, roerstaafjes en ballonstokjes van plastic.'] },
    { id: 'b2', naam: 'Rijksoverheid, Ondernemersplein', adres: 'business.gov.nl',
      tekst: ['Doppen en deksels moeten vastzitten aan plastic drankflessen en drankverpakkingen.', 'De regel komt uit Richtlijn (EU) 2019/904.', 'Er zijn uitzonderingen voor flessen voor medisch gebruik en verpakkingen van meer dan 3 liter.'] },
    { id: 'b3', naam: 'Juridisch nieuwsbericht (Jones Day, juni 2018)', adres: 'jonesday.com',
      tekst: ['De Europese Commissie publiceerde het voorstel op 28 mei 2018.', 'Het voorstel moet door twee instellingen worden aangenomen: het Europees Parlement en de Raad van de EU. Samen zijn zij de wetgever.', 'Het voorstel verbiedt plastic borden, rietjes, roerstaafjes, wattenstaafjes, bestek en ballonstokjes, als er alternatieven zijn.'] },
    { id: 'b4', naam: 'Europese Commissie, inbreukprocedure', adres: 'commission.europa.eu',
      tekst: ['Een richtlijn moeten landen zelf omzetten in nationale regels.', 'Doet een land dat niet of niet goed, dan kan de Europese Commissie een procedure starten.', 'De Commissie kan de zaak voorleggen aan het Hof van Justitie.', 'Het Hof van Justitie beslist en kan een land een boete opleggen.'] }
  ];
  // k = klopt; goed = nummer van het juiste antwoord (0 = eerste optie)
  var ZINNEN = [
    { id: 'z1', al: 0, t: 'In mei 2018 kwam de Europese Commissie met een voorstel tegen plastic afval in zee.', k: true,
      uitleg: 'Dit klopt. De Commissie is de instelling die wetten voorstelt. Dat deed ze op 28 mei 2018.', bron: ['b3'] },
    { id: 'z9', al: 0, t: 'Het voorstel verbood plastic borden, rietjes, roerstaafjes, wattenstaafjes, bestek en ballonstokjes, als er alternatieven zijn.', k: true,
      uitleg: 'Dit klopt. Het verbod gold voor producten waar al een alternatief voor bestaat.', bron: ['b3'] },
    { id: 'z2', al: 1, t: 'In maart 2019 stemde de Europese Raad voor het voorstel, met 560 stemmen voor.', k: false, goed: 1,
      opties: ['De Raad van de EU stemde voor, met 560 stemmen voor.', 'Het Europees Parlement stemde voor, met 560 stemmen voor.', 'Het Hof van Justitie stemde voor, met 560 stemmen voor.'],
      uitleg: 'Het Europees Parlement stemde. Dat zijn de gekozen Europarlementariërs. De Europese Raad is de top van de regeringsleiders en maakt geen wetten.', bron: ['b1'] },
    { id: 'z3', al: 1, t: 'Daarna keurden ook de ministers in de Raad van de EU het voorstel goed.', k: true,
      uitleg: 'Dit klopt. Het Parlement en de Raad van de EU beslissen samen over wetten. Beide moeten ja zeggen.', bron: ['b3', 'b1'] },
    { id: 'z10', al: 2, t: 'De regels golden vanaf 2 juli 2019.', k: true,
      uitleg: 'Dit klopt. Vanaf 2 juli 2019 gold de wet. Daarna kregen de landen tijd om hem in te voeren.', bron: ['b1'] },
    { id: 'z4', al: 2, t: 'Het is een verordening, dus de tekst geldt in alle landen meteen hetzelfde.', k: false, goed: 0,
      opties: ['Het is een richtlijn. Elk land moet de regels zelf omzetten in eigen wetten of regels.', 'Het is een advies. Landen mogen zelf kiezen of ze meedoen.', 'Het is een verdrag tussen de landen. Alleen de premiers beslissen erover.'],
      uitleg: 'Het is een richtlijn. Een richtlijn zegt wat het doel is. Elk land zet het zelf om in eigen regels. Bij een verordening geldt de tekst direct in alle landen.', bron: ['b1', 'b4'] },
    { id: 'z5', al: 3, t: 'Sinds juli 2021 zijn onder andere plastic rietjes, wattenstaafjes en wegwerpbestek verboden.', k: true,
      uitleg: 'Dit klopt. De landen moesten de regels voor 3 juli 2021 omzetten. Sinds die tijd zijn deze producten van plastic verboden.', bron: ['b1'] },
    { id: 'z12', al: 3, t: 'Ook plastic borden, roerstaafjes en ballonstokjes zijn sindsdien verboden.', k: true,
      uitleg: 'Dit klopt. Deze producten staan in dezelfde lijst met verboden wegwerpproducten.', bron: ['b1', 'b3'] },
    { id: 'z6', al: 3, t: 'Sinds 2030 moeten doppen aan plastic drinkflessen vast blijven zitten.', k: false, goed: 2,
      opties: ['Sinds 2019 moeten doppen aan plastic drinkflessen vast blijven zitten.', 'Pas vanaf 2035 moeten doppen aan plastic drinkflessen vast blijven zitten.', 'Sinds juli 2024 moeten doppen aan plastic drinkflessen vast blijven zitten.'],
      uitleg: 'De eis voor vaste doppen geldt sinds 3 juli 2024. Niet pas in 2030.', bron: ['b1', 'b2'] },
    { id: 'z14', al: 3, t: 'Er zijn uitzonderingen, bijvoorbeeld voor flessen voor medisch gebruik en voor verpakkingen van meer dan 3 liter.', k: true,
      uitleg: 'Dit klopt. Voor deze verpakkingen hoeven de doppen niet vast te zitten.', bron: ['b2'] },
    { id: 'z7', al: 4, t: 'Houdt een land zich niet aan de regels, dan kan het Europees Parlement dat land een boete geven.', k: false, goed: 1,
      opties: ['Dan kan de premier van dat land een boete krijgen van de Raad van de EU.', 'Dan kan de Commissie het land voor het Hof van Justitie brengen. Het Hof kan een boete opleggen.', 'Dan kan het Europees Parlement het land uit de EU zetten.'],
      uitleg: 'De Commissie start de procedure. Het Hof van Justitie beslist en kan een boete opleggen. Het Parlement doet dit niet.', bron: ['b4'] },
    { id: 'z8', al: 4, t: 'In Nederland hoefde niemand er nog iets mee te doen, want Brussel had alles al geregeld.', k: false, goed: 0,
      opties: ['Nederland moest de richtlijn zelf omzetten in Nederlandse regels.', 'Nederland moest eerst een volksstemming houden.', 'Alleen de gemeenten moesten er iets mee doen.'],
      uitleg: 'Bij een richtlijn moet elk land zelf aan de slag. Nederland moest de regels in eigen regels zetten.', bron: ['b1', 'b4'] },
    { id: 'z16', al: 4, t: 'Voor de lezer betekent het dat er geen plastic rietje meer in je drankje zit en dat de dop aan je fles blijft hangen.', k: true,
      uitleg: 'Dit klopt. Het is een gevolg van het rietjesverbod en van de eis voor vaste doppen.', bron: ['b1', 'b2'] }
  ];
  return { KOP: KOP, BRONNEN: BRONNEN, ZINNEN: ZINNEN, MAXVLAG: 6, FOUTEN: 5 };
})();
