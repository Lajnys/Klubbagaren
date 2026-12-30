// Klubbar, serier, byggnader och spelregler. Ingen DOM här, så att reglerna kan testas för sig.
const LADDERS = {
  se: { land: 'Sverige', cur: 'kr', t: ['Division 7', 'Division 6', 'Division 5', 'Division 4', 'Division 3', 'Division 2', 'Ettan', 'Superettan', 'Allsvenskan'] },
  en: { land: 'England', cur: '£', t: ['Nionde nivån', 'Division One', 'Premier Division', 'National League North', 'National League', 'League Two', 'League One', 'Championship', 'Premier League'] },
  de: { land: 'Tyskland', cur: '€', t: ['Kreisliga', 'Bezirksliga', 'Landesliga', 'Verbandsliga', 'Oberliga', 'Regionalliga', '3. Liga', '2. Bundesliga', 'Bundesliga'] },
  es: { land: 'Spanien', cur: '€', t: ['Tercera Regional', 'Segunda Regional', 'Primera Regional', 'Preferente', 'Tercera Federación', 'Segunda Federación', 'Primera Federación', 'Segunda División', 'La Liga'] },
  it: { land: 'Italien', cur: '€', t: ['Terza Categoria', 'Seconda Categoria', 'Prima Categoria', 'Promozione', 'Eccellenza', 'Serie D', 'Serie C', 'Serie B', 'Serie A'] }
};
const EURO = ['Conference League', 'Europa League', 'Champions League'];
// L(namn, modell, text, extra)
const L = (n, m, d, o) => ({ n, m, d, o });
const CLUBS = [
  { id: 'osk', n: 'Örebro SK', s: 'ÖSK', city: 'Örebro', reg: 'Närke', y: 1908, c: 'se', a: '#15171a', b: '#ffffff', pat: 'halv', arena: 'Eyravallen', fik: 'Kafé National', krog: 'Krogen vid Svartån',
    sites: ['Skogen i Kilsbergen', 'Kalkbrottet i Yxhult', 'Stålverket i Bergslagen'],
    lm: [L('ÖSK-statyn', 'oskstaty', 'En ÖSK-spelare i svart och vitt, på väg att lägga upp bollen.'), L('Wadköping', 'redtown', 'Trästaden vid Svartån med hantverk, kaffe och söndagsflanörer.'), L('Svampen', 'svampen', 'Vattentornet med utsikt över hela Närkeslätten.'), L('Tysslingen', 'swans', 'Vårens sångsvanar drar busslaster med besökare.'), L('Örebro slott', 'slott', 'Fyra runda torn mitt i Svartån. Perfekt för guldfester.'), L('Kumla station', 'station', 'Stationen i kalksten. Bortafansen kommer med tåg.'), L('Krämaren', 'twin', 'Höghusen mitt i stan. Klubbens färger syns på långt håll.'), L('Kvarntorpshögen', 'heap', 'Konst på hög, med trappa hela vägen upp.'), L('Gustavsvik', 'bath', 'Badet där hela familjen landar efter matchen.'), L('Conventum', 'hall', 'Kongress, galor och klubbens årsmöte.')] },
  { id: 'kff', n: 'Kalmar FF', s: 'KFF', city: 'Kalmar', reg: 'Småland', y: 1910, c: 'se', a: '#d3202e', b: '#ffffff', pat: 'hel', arena: 'Fredriksskans', fik: 'Fiket på Kvarnholmen', krog: 'Krogen vid Kalmarsund',
    sites: ['Smålandsskogen', 'Ölandsbrottet', 'Järnbruket'],
    lm: [L('Ölandskvarnen', 'mill', 'En stubbkvarn på andra sidan sundet.'), L('Gamla vattentornet', 'brick', 'Rött tegel och bostäder i toppen.'), L('Kalmar slott', 'slott', 'Vasaslottet vid vattnet.', { c: '#e6dcc6' }), L('Krusenstiernska gården', 'redtown', 'Trädgård, kafé och sommarteater.', { c: '#c9a45c' }), L('Domkyrkan', 'church', 'Barockkyrkan på Kvarnholmen.', { c: '#d9c9a5', t: 4 }), L('Ölandsbron', 'bridge', 'Bron som fyller läktarna från Öland.')] },
  { id: 'ifk', n: 'IFK Göteborg', s: 'IFK', city: 'Göteborg', reg: 'Västergötland', y: 1904, c: 'se', a: '#1d57b8', b: '#ffffff', pat: 'rand', arena: 'Gamla Ullevi', fik: 'Fiket i Haga', krog: 'Fiskkrogen vid Göta älv',
    sites: ['Skogen i Bergsjön', 'Bohusgraniten', 'Varvet'],
    lm: [L('Feskekôrka', 'fishhall', 'Fiskhallen som ser ut som en kyrka.'), L('Skansen Kronan', 'fort', 'Åttakantig skans med krona på taket.'), L('Eriksbergskranen', 'crane', 'Bockkranen från varvstiden.'), L('Lilla Bommen', 'lipstick', 'Läppstiftet vid hamnen.'), L('Pariserhjulet', 'wheel', 'Nöjesparkens hjul snurrar ovanför stan.'), L('Älvsborgsbron', 'bridge', 'Porten till hamnen och hela världen.')] },
  { id: 'mff', n: 'Malmö FF', s: 'MFF', city: 'Malmö', reg: 'Skåne', y: 1910, c: 'se', a: '#6cb6e6', b: '#ffffff', pat: 'hel', arena: 'Malmö stadion', fik: 'Fiket vid Lilla torg', krog: 'Krogen på Möllan',
    sites: ['Bokskogen', 'Limhamns kalkbrott', 'Kockumsvarvet'],
    lm: [L('Slottsmöllan', 'mill', 'Holländarkvarnen i Slottsparken.'), L('Kallbadhuset', 'pier', 'Bastu och havsbad på Ribersborg.'), L('Malmöhus slott', 'slott', 'Renässansslottet med vallgrav.', { c: '#b4553d' }), L('Moriska paviljongen', 'dome', 'Dans och kupoler i Folkets park.'), L('Turning Torso', 'torso', 'Skyskrapan som vrider sig ett kvarts varv.'), L('Öresundsbron', 'bridge', 'Här kommer de danska fansen.')] },
  { id: 'nff', n: 'Nottingham Forest', s: 'NF', city: 'Nottingham', reg: 'Nottinghamshire', y: 1865, c: 'en', a: '#cf1f2b', b: '#ffffff', pat: 'hel', arena: 'City Ground', fik: 'Tearummet i Lace Market', krog: 'Puben i sandstensklippan',
    sites: ['Sherwoodskogen', 'Sandstensbrottet', 'Stålverket'],
    lm: [L('Bågskyttens staty', 'archer', 'Skogens hjälte i brons.'), L('Trent Bridge', 'stonebridge', 'Bron över floden till arenan.'), L('Nottingham Castle', 'fort', 'Slottet på klippan.', { c: '#c9a878' }), L('Council House', 'capitol', 'Kupolen vid Old Market Square.'), L('St Mary’s', 'church', 'Kyrkan i spetskvarteren.', { c: '#b9ad96' }), L('Wollaton Hall', 'slott', 'Elisabetanskt slott med hjortpark.', { c: '#d8c48f', sq: 1 })] },
  { id: 'nuf', n: 'Newcastle United', s: 'NU', city: 'Newcastle', reg: 'Tyneside', y: 1892, c: 'en', a: '#15171a', b: '#ffffff', pat: 'rand', arena: 'St James’ Park', fik: 'Kaféet i Grainger Town', krog: 'Puben på Quayside',
    sites: ['Kielderskogen', 'Stenbrottet', 'Varvet vid Tyne'],
    lm: [L('Grey’s Monument', 'column', 'Pelaren där stan möts på matchdag.'), L('Castle Keep', 'keep', 'Borgen som gav staden dess namn.'), L('Grainger Market', 'market', 'Saluhallen med pajer till hela klacken.'), L('St Nicholas', 'church', 'Katedralen med lyktspiran.', { c: '#a99f8d' }), L('Millennium Bridge', 'tilt', 'Bron som lutar sig för båtarna.'), L('Tyne Bridge', 'archbridge', 'Den gröna bågen över floden.')] },
  { id: 'lfc', n: 'Liverpool', s: 'LFC', city: 'Liverpool', reg: 'Merseyside', y: 1892, c: 'en', a: '#c4122e', b: '#ffffff', pat: 'hel', arena: 'Anfield', fik: 'Kaféet på Bold Street', krog: 'Puben vid hamnen',
    sites: ['Delamereskogen', 'Sandstensbrottet', 'Varvet i Birkenhead'],
    lm: [L('Mersey-färjan', 'ferry', 'Färjan över floden, full av halsdukar.'), L('Mathew Street', 'pubrow', 'Musikkällare och neon varje kväll.'), L('Albert Dock', 'dock', 'Tegelmagasinen vid vattnet.'), L('Radiotornet', 'needle', 'Utsikten över både röda och blå kvarter.'), L('Metropolitan Cathedral', 'crown', 'Den runda katedralen med krona.'), L('Liver Building', 'clock', 'De dubbla klocktornen vid kajen.')] },
  { id: 'bvb', n: 'Borussia Dortmund', s: 'BVB', city: 'Dortmund', reg: 'Westfalen', y: 1909, c: 'de', a: '#fbdc1d', b: '#15171a', pat: 'halv', arena: 'Rote Erde', fik: 'Kaféet vid Westpark', krog: 'Bryggeriet i Ruhr',
    sites: ['Bittermark-skogen', 'Ruhrsandstenen', 'Stålverket Phoenix'],
    lm: [L('Rombergpark', 'park', 'Botanisk trädgård för söndagspromenaden.'), L('Reinoldikirche', 'church', 'Stadens kyrka med grön spira.', { c: '#a8987c' }), L('Zeche Zollern', 'mine', 'Gruvan som ser ut som ett slott.'), L('Hoesch-masugnen', 'furnace', 'Här göts stålet, och klubben.'), L('Florianturm', 'needle', 'TV-tornet i Westfalenpark.'), L('Dortmunder U', 'utower', 'Bryggeritornet med bokstaven på taket.')] },
  { id: 'ath', n: 'Athletic Club', s: 'AC', city: 'Bilbao', reg: 'Baskien', y: 1898, c: 'es', a: '#d8232f', b: '#ffffff', pat: 'rand', arena: 'San Mamés', fik: 'Kaféet i Casco Viejo', krog: 'Pintxosbaren',
    sites: ['Skogen i Urkiola', 'Marmorbrottet', 'Altos Hornos'],
    lm: [L('Mercado de la Ribera', 'market', 'Saluhallen vid floden.'), L('Casco Viejo', 'oldtown', 'De sju gatorna i gamla stan.'), L('Artxandas bergbana', 'funicular', 'Upp på berget för hela utsikten.'), L('Santiago-katedralen', 'church', 'Pilgrimernas kyrka.', { c: '#c7b08c' }), L('Biscayabron', 'transporter', 'Världens första färjebro av stål.'), L('Titanmuseet', 'titan', 'Böljande metall vid floden.')] },
  { id: 'gen', n: 'Genoa', s: 'GEN', city: 'Genua', reg: 'Ligurien', y: 1893, c: 'it', a: '#a8172c', b: '#14264d', pat: 'halv', arena: 'Luigi Ferraris', fik: 'Kaffebaren i gränden', krog: 'Trattoria al Porto',
    sites: ['Apenninskogen', 'Skifferbrottet', 'Varvet i Sestri'],
    lm: [L('Boccadasse', 'oldtown', 'Fiskebyn med färgglada hus.'), L('Porta Soprana', 'gate', 'Stadsporten med dubbla torn.'), L('San Lorenzo', 'church', 'Katedralen i svarta och vita ränder.', { c: '#e4e0d6', st: 1 }), L('Palazzo Ducale', 'capitol', 'Dogernas palats.', { c: '#d9a08a' }), L('Akvariet', 'bath', 'Porto Antico, hela familjens favorit.'), L('La Lanterna', 'lighthouse', 'Fyren som är stadens symbol.')] }
];
CLUBS.forEach(c => { if (c.lm.length < 10) c.lmT = [0, 1, 3, 5, 7, 8]; else c.lmT = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; });

const FAC = [
  { id: 'kiosk', n: 'Korvkiosken', t: 0, k: 1, d: 'Korv, kaffe och små slantar varje minut.' },
  { id: 'klubb', n: 'Klubbhuset', t: 0, k: .4, c: 5, d: 'Fler rum ger plats för fler medarbetare.' },
  { id: 'plan', n: 'Träningsplanen', t: 0, k: 0, c: 4, d: 'Höjer hur bra dina spelare kan bli. Här skolas spelare också om till nya positioner.' },
  { id: 'krog', n: 'Restaurangen', t: 1, k: 1.2, d: 'Matgäster hela veckan, inte bara på matchdag.' },
  { id: 'cafe', n: 'Fiket', t: 1, k: .9, d: 'Kaffe, bulle och matchsnack från morgon till kväll.' },
  { id: 'shop', n: 'Souvenirbutiken', t: 2, k: 1.2, d: 'Halsdukar, tröjor och muggar.' },
  { id: 'akad', n: 'Akademin', t: 3, k: 0, c: 4, d: 'Billigare träning och starkare juniorer.' },
  { id: 'hotell', n: 'Arenahotellet', t: 5, k: 1.3, d: 'Bortafans och konferenser sover här.' },
  { id: 'park', o: 1, n: 'Parkeringen', t: 0, k: .6, cm: .6, d: 'Bilar på matchdag, torghandel resten av veckan.' },
  { id: 'torg', o: 1, n: 'Supportertorget', t: 1, k: 0, c: 5, sg: 5, d: 'Samlingsplats före match. Här blir folk supportrar för livet.' },
  { id: 'rehab', o: 1, n: 'Rehabcentret', t: 2, k: 0, c: 5, d: 'Färre skador, och de läker snabbare.' },
  { id: 'gym', o: 1, n: 'Gymmet', t: 3, k: 0, c: 5, d: 'Större chans att någon blir bättre efter varje match.' },
  { id: 'bost', o: 1, n: 'Spelarboendet', t: 4, k: 0, c: 5, d: 'Plats för fler spelare i truppen.' },
  { id: 'museum', o: 1, n: 'Klubbmuseet', t: 4, k: 1, cm: 2.2, sg: 6, slow: 12, d: 'Klubbens historia. Varje titel du vinner lockar fler besökare.' },
  { id: 'hall', o: 1, n: 'Fotbollshallen', t: 5, k: 0, c: 14, slow: 20, d: 'Träning året om. Billigare träning och större talanger från akademin.' },
  { id: 'scen', o: 1, n: 'Konsertscenen', t: 6, k: 2.4, cm: 2.6, slow: 15, d: 'Sommarkvällar med tusentals besökare.' },
  { id: 'hpl', o: 1, n: 'Arenahållplatsen', t: 6, k: 0, c: 14, slow: 10, d: 'Lättare att ta sig hit. Mer biljettpengar från varje match.' },
  { id: 'torn', o: 1, n: 'Klubbskrapan', t: 8, k: 6, cm: 7, sg: 4, slow: 45, d: 'Kontor, utsikt och klubbmärket i toppen. Områdets största bygge.' },
  { id: 'tv', n: 'TV-studion', t: 7, k: 1.5, d: 'Sändningsrätterna blir en guldgruva.' }
];
const SITES = [{ id: 'w', r: 'Trä', t: 0, k: 14 }, { id: 's', r: 'Sten', t: 1, k: 9 }, { id: 't', r: 'Stål', t: 3, k: 5 }];
const STAFF = {
  arb: { n: 'Arbetare', d: 'Hämtar trä, sten och stål. Fördela dem själv.', c: 200, g: 1.3, max: 40 },
  kass: { n: 'Kassör', d: 'Samlar in alla intäkter åt dig. +6 % per kassör.', c: 900, g: 2.6, max: 8 },
  tran: { n: 'Tränare', d: '+3 % lagstyrka per tränare.', c: 700, g: 2.7, max: 8 },
  vakt: { n: 'Vaktmästare', d: 'Byggen går 8 % snabbare per person.', c: 500, g: 2.5, max: 8 },
  scout: { n: 'Scout', d: 'Bättre och billigare spelare på transferlistan. Kan skickas för att spana på motståndare.', c: 1200, g: 2.7, max: 6 },
  fys: { n: 'Fysioterapeut', d: 'Skador läker 10 % snabbare per person.', c: 900, g: 2.6, max: 5 },
  klack: { n: 'Klackledare', d: 'Fler nya supportrar och mer hemmatryck.', c: 800, g: 2.6, max: 8 }
};
const CAP = [100, 300, 700, 1500, 3000, 5500, 9000, 14400, 22000, 34000, 50000, 70000];
const ARN = ['Gräsplan med rep', 'Träläktare', 'Dubbla långsidor', 'Strålkastare', 'Huvudläktare med tak', 'Fyra läktare', 'Tak på långsidorna', 'Byggda hörn', 'Tak hela vägen', 'Övre etage', 'Europaarena', 'Finalarena'];
const TBASE = [8.5, 13.5, 19.5, 27, 36, 46, 57, 67, 74, 82, 91, 99];
const TICKET = [14, 18, 26, 38, 55, 80, 115, 165, 240, 340, 480, 700];
// Styrkan i högsta ligan skiljer mellan länderna. Europas tre turneringar ligger ovanför.
const TOPL = { se: 75, en: 85, de: 83, es: 83, it: 82 }, EB = [82, 90, 97], UNEED = [10, 11, 12];
const EU_AT = [2, 4, 6, 8, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 21, 22], EU_CONF = [2, 4, 7, 9, 12, 14];
// Inhemsk cup: raka utslagsmatcher. De högre serierna kliver in efter hand.
const CUPN = { se: 'Svenska cupen', en: 'FA-cupen', de: 'DFB-Pokal', es: 'Copa del Rey', it: 'Coppa Italia' }, CUP_AT = [1, 3, 5, 9, 11, 15, 18], CUPR = ['första omgången', 'andra omgången', 'tredje omgången', 'åttondelsfinal', 'kvartsfinal', 'semifinal', 'final'];
const KON = ['Slutspelskvalet', 'Åttondelsfinal', 'Kvartsfinal', 'Semifinal', 'Final'], KOB = ['slutspelskvalet', 'åttondelsfinal', 'kvartsfinal', 'semifinal', 'final'];
// Högsta nivå för 1 till 5 stjärnor
const POT = [[22, 34], [38, 52], [56, 69], [73, 85], [89, 99]];
// Lagdel (pos) och exakt position (sp). ft: H högerfotad, V vänsterfotad, B tvåfotad.
const PN = { MV: 'Målvakt', HB: 'Högerback', MB: 'Mittback', VB: 'Vänsterback', CDM: 'Defensiv mittfältare', CM: 'Central mittfältare', CAM: 'Offensiv mittfältare', HM: 'Högermittfältare', VM: 'Vänstermittfältare', HY: 'Högerytter', VY: 'Vänsterytter', ST: 'Anfallare' };
const SPG = { MV: 'MV', HB: 'B', MB: 'B', VB: 'B', CDM: 'M', CM: 'M', CAM: 'M', HM: 'M', VM: 'M', HY: 'A', VY: 'A', ST: 'A' }, SPO = Object.keys(PN), FTN = { H: 'Högerfotad', V: 'Vänsterfotad', B: 'Tvåfotad' };
const SPW = { MV: ['MV'], B: ['MB', 'MB', 'MB', 'HB', 'HB', 'VB', 'VB'], M: ['CM', 'CM', 'CM', 'CDM', 'CDM', 'CAM', 'CAM', 'HM', 'HM', 'VM', 'VM'], A: ['ST', 'ST', 'ST', 'HY', 'HY', 'VY', 'VY'] };
const footFor = sp => { const u = R(); if (u < .07) return 'B'; return R() < ({ VB: .85, VM: .75, VY: .5, HB: .06, HM: .1, HY: .4 }[sp] ?? .22) ? 'V' : 'H'; };
// Hur bra en position passar för den som egentligen spelar någon annanstans
const FIT = {}; for (const [a, b, v] of [['HB', 'VB', .94], ['HB', 'MB', .93], ['VB', 'MB', .93], ['HB', 'HM', .94], ['VB', 'VM', .94], ['MB', 'CDM', .94], ['CDM', 'CM', .97], ['CDM', 'CAM', .92], ['CM', 'CAM', .97], ['CM', 'HM', .94], ['CM', 'VM', .94], ['CDM', 'HM', .91], ['CDM', 'VM', .91], ['CAM', 'HM', .95], ['CAM', 'VM', .95], ['HM', 'VM', .95], ['HM', 'HY', .98], ['VM', 'VY', .98], ['HM', 'VY', .94], ['VM', 'HY', .94], ['CAM', 'HY', .95], ['CAM', 'VY', .95], ['CAM', 'ST', .93], ['HY', 'VY', .95], ['HY', 'ST', .94], ['VY', 'ST', .94]]) { FIT[a + b] = v; FIT[b + a] = v; }
const SPONS = [['Närkes Rör', 'Bagarn på Hörnet', 'Lada & Son Bygg', 'Slättens El'], ['Bilfirman Fart', 'Kaffe Nord', 'Trygghus', 'Nordfrakt'], ['Aurora Mobil', 'Polar Bank', 'Meridian Air', 'Vega Energi']];

const EVENTS = [
  { q: 'Korven tog slut i halvlek och kön ringlar runt hela arenan.', o: [['Bjud på kaffe', { sup: .05, kr: -.5 }, 'Folk skrattar åt det. Några nya medlemmar skriver in sig.'], ['Höj priset på det som är kvar', { kr: 1.5, sup: -.02 }, 'Kassan ler. Det gör inte kön.']] },
  { q: 'Klacken vill måla hela långsidan i klubbens färger inför nästa match.', o: [['Köp färgen åt dem', { kr: -1, sup: .08 }, 'Tifot syns i hela stan.'], ['Säg nej', { sup: -.02 }, 'De surar en vecka.']] },
  { q: 'Lokaltidningen vill göra ett reportage om dig som ägare.', o: [['Ställ upp', { sup: .06 }, 'Bilden blev faktiskt riktigt bra.'], ['Ta betalt för intervjun', { kr: 2, sup: -.03 }, 'Rubriken blev inte så smickrande.']] },
  { q: 'En storm har fällt träd bakom träningsplanen.', o: [['Ta hand om virket', { w: 6 }, 'Det blir plank till läktaren.'], ['Låt grannarna hämta ved', { sup: .05 }, 'Hela kvarteret håller på er nu.']] },
  { q: 'En firma river ett gammalt industrihus och erbjuder materialet.', o: [['Köp stenen', { kr: -1, s: 7 }, 'Tre lastbilar tippar av vid arenan.'], ['Tacka nej', {}, 'Du sparar pengarna.']] },
  { q: 'Laget vill åka på träningsläger.', o: [['Betala resan', { kr: -2, sk: 1 }, 'Alla i truppen blev lite bättre.'], ['Träna hemma', {}, 'Regn. Men de sprang ändå.']] },
  { q: 'Skolan frågar om klubben kan hålla i en idrottsdag.', o: [['Självklart', { kr: -.5, sup: .1 }, 'Alla barn ville ha halsduk.'], ['Inte just nu', {}, 'De frågar igen nästa år.']] },
  { q: 'En känd artist vill hyra arenan för en konsert.', o: [['Hyr ut', { kr: 4 }, 'Gräset ser trött ut, men kassan mår bra.'], ['Skydda gräset', { sup: .03 }, 'Vaktmästaren tackar dig.']] }
];

const shuf = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.floor(R() * i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const poi = l => { let k = 0, p = Math.exp(-l), s = p, u = R(); while (u > s && k < 9) { k++; p *= l / k; s += p; } return k; };
const sim = (a, b, h = 1) => { const q = (a / b) ** 1.7; return [poi((h ? 1.55 : 1.42) * q), poi((h ? 1.3 : 1.42) / q)]; }, beats = (a, b) => R() < a ** 7 / (a ** 7 + b ** 7);
let RN = Math.random; const R = () => RN(), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let pid = Date.now() % 1e7;

const G = {
  S: null, now: () => Date.now(),
  get club() { return clubOf(G.S.club); },
  tierName: (c, t) => t < 9 ? LADDERS[c.c].t[t] : EURO[t - 9],
  stars: p => p.pot > 98 ? 5 : POT.findIndex(x => p.pot <= x[1]) + 1,
  // luck höjer chansen till fler stjärnor
  player(sk, pos, luck = 0) {
    const S = G.S, N = new Set([...(S.pl || []), ...(S.mk || [])].map(p => p.n)), sp = SPG[pos] && pos !== 'MV' ? pos : pick(SPW[pos]); pos = SPG[sp]; sk = clamp(Math.round(sk), 3, 99); let k = POT.findIndex(x => x[1] > sk); if (k < 0) k = 4;
    while (k < 4 && R() < .3 + luck) k++; return { id: ++pid, n: nameFor(G.club.c, .06 + .05 * (S.tier || 0), N), na: NATK[nmLand], pos, sp, ft: footFor(sp), sk, pot: Math.max(sk, ri(...POT[k])), job: 0 };
  },
  // from: nivån man börjar på. Högre upp följer lag, arena, hus och kassa med.
  fresh(id, from = 0) {
    const S = G.S = { v: 4, stn: {}, sack: 0, fol: [], sct: [], rep: {}, oth: null, form: '442', dc: null, py: null, eu: null, euN: null, kv: null, fin: null, club: id, kr: 900, w: 60, s: 0, t: 0, sup: 60, tier: 0, top: 0, season: 1, arena: 1, b: { w: { l: 1, p: 0 } }, con: [], staff: { arb: 0, kass: 0, tran: 0, vakt: 0, scout: 0, fys: 0, klack: 0 }, xi: null, role: {}, plan: 'std', tr: 'n', mor: 0, farm: null, boots: [], nx: null, mg: { L: {}, C: {}, E: {} }, as: { w: 0, s: 0, t: 0 }, pl: [], mk: [], q: 0, won: 0, stat: { m: 0, w: 0, d: 0, l: 0, gd: 0, tr: 0, gf: 0 }, cups: [], sp: null, seen: 0, ts: G.now() };
    S.from = S.tier = S.top = from; const B = G.base(from), sk = () => from ? B * (.9 + R() * .22) : ri(6, 10), h = 1 + from / 2 | 0;
    if (from) { S.arena = from + 1; S.kr = Math.round(2500 * 2.6 ** from); S.sup = Math.round(CAP[from] * .75); S.w = 60 * 1.7 ** from | 0; S.s = 40 * 1.7 ** from | 0; S.t = from > 2 ? 20 * 1.7 ** from | 0 : 0; for (const [k, l] of [['w', h], ['kiosk', h], ['klubb', Math.min(6, h + 1)], ['plan', clamp(Math.ceil((B * 1.25 - 14) / 9), 1, 10)], ...(from > 0 ? [['krog', h]] : []), ...(from > 1 ? [['s', h]] : []), ...(from > 3 ? [['t', h - 1]] : [])]) S.b[k] = { l, p: 0 }; S.staff.arb = 2 + from; S.as.w = 2 + from; S.staff.kass = 1; S.staff.tran = from > 4 ? 2 : 1; G.staffNames(); }
    for (const p of FSP['442']) S.pl.push(G.player(sk(), p));
    S.pl.push(G.player(from ? B * .9 : 8, 'CDM')); if (from) for (const p of ['MV', 'MB', 'CAM', 'HY']) S.pl.push(G.player(B * .85, p)); G.nums(); G.pyramid(); G.newSeason(); G.market(); return S;
  },
  // Sparningar från första versionen: Europa var då tre extra divisioner ovanför ligan
  migrate() {
    const S = G.S; if (S.v >= 4) return false; if (S.v === 3) { G.migrate4(); return false; } const old = S.v < 2; S.mg ||= { L: {}, C: {}, E: {} }; if (old) G.migrate2(); S.v = 3; G.staffNames(); G.axberg(); S.fol ||= []; S.sct ||= []; S.rep ||= {}; if (!S.oth) G.initOth(); G.simOth(); G.migrate4(); return old;
  },
  migrate2() {
    const S = G.S, c = S.tier - 9; S.v = 2; S.form = '442'; Object.assign(S.stat, { d: 0, l: 0, gd: 0, late: S.stat.m > 0 }); S.tier = Math.min(8, S.tier); S.kv = S.fin = S.eu = null; S.euN = c >= 0 ? { c, q: 0 } : null;
    for (const p of [...S.pl, ...S.mk]) { const q = G.player(p.sk, p.pos, .1); p.pot = q.pot; }
    G.pyramid(); G.newSeason();
  },
  // Axbergs IF hör hemma i division 6. Byter plats eller ersätter ett lag där, även mitt i en säsong.
  axberg() {
    const S = G.S, A = 'Axbergs IF'; if (G.club.id !== 'osk' || !S.py || S.py[1].some(x => x.n === A)) return; const b = pick(S.py[1].filter(x => !x.me && !derbyOf('osk', x.n))), a = S.py.flat().find(x => x.n === A), B = b.n;
    const nm = n => n === A ? B : n === B ? A : n; if (a) a.n = B; b.n = A; if (S.lg) S.lg.tm.forEach(x => x.n = nm(x.n));
    if (S.dc && !a) { S.dc.ties = S.dc.ties.map(t => t.map(nm)); if (S.dc.ch) S.dc.ch = nm(S.dc.ch); }
  },
  staffNames() { const S = G.S; S.stn ||= {}; for (const k in STAFF) if (k !== 'arb') { const a = S.stn[k] ||= []; while (a.length < S.staff[k]) a.push(nameFor(G.club.c, .08, new Set(a))); a.length = S.staff[k]; } },
  // ---- Byggnader ----
  def(id) {
    if (id === 'arena') return { id, n: G.club.arena, t: 0, max: 12, arena: 1 };
    const f = FAC.find(x => x.id === id); if (f) return { ...f, n: id === 'krog' ? G.club.krog : id === 'cafe' ? G.club.fik : f.n, max: f.slow ? 5 : 10 };
    const si = SITES.findIndex(x => x.id === id); if (si >= 0) return { ...SITES[si], n: G.club.sites[si], max: 10, site: 1, d: SITES[si].r + ' till allt du bygger.' };
    const i = +id.slice(1), l = G.club.lm[i]; return { ...l, id, t: G.club.lmT[i], max: 5, lm: 1, k: .8 };
  },
  ids() { return ['arena', ...FAC.map(f => f.id), ...SITES.map(s => s.id), ...G.club.lm.map((_, i) => 'l' + i)]; },
  lvl: id => id === 'arena' ? G.S.arena : G.S.b[id]?.l || 0,
  open: id => G.S.top >= G.def(id).t,
  cost(id, l = G.lvl(id) + 1) {
    const d = G.def(id), r = Math.round;
    if (d.arena) return { kr: r(700 * 2.95 ** (l - 2)), w: r(50 * 1.66 ** (l - 2)), s: l > 2 ? r(30 * 1.78 ** (l - 3)) : 0, t: l > 4 ? r(20 * 1.9 ** (l - 5)) : 0 };
    if (d.site) return { kr: r(350 * 2.5 ** (l - 1) * 2.4 ** d.t), w: r(25 * 1.6 ** (l - 1)), s: 0, t: 0 };
    const base = 62 * 2.6 ** d.t, g = d.lm ? 2.3 : d.c ? 2.5 : 1.75;
    return { kr: r(base * (d.lm ? 9 : d.c ? d.c : 4.5) * (d.cm || 1) * (d.slow ? 2.1 : g) ** (l - 1)), w: r(16 * 1.5 ** d.t * 1.32 ** (l - 1)), s: d.t + l > 2 ? r(9 * 1.7 ** d.t * 1.4 ** (l - 1)) : 0, t: d.t + l > 6 ? r(5 * 1.6 ** d.t * 1.35 ** (l - 1)) : 0 };
  },
  can(c) { const S = G.S; return S.kr >= c.kr && S.w >= c.w && S.s >= c.s && S.t >= c.t; },
  // Byggtid i sekunder. Storbyggen (slow, och arenan från nivå 8) tar minuter till timmar och har en egen byggplats.
  dur(id, l) { const d = G.def(id), s = d.slow ? Math.min(10800, d.slow * 60 * 1.45 ** (l - 1)) : d.arena ? (l < 6 ? 8 * 1.6 ** (l - 2) : [3, 5, 8, 13, 20, 30, 45][l - 6] * 60) : Math.min(600, 5 * 1.32 ** (d.t + l - 1)); return s; },
  big: (id, l) => !!G.def(id).slow || id === 'arena' && l >= 8,
  slots: () => 2 + (G.lvl('klubb') >= 4 ? 1 : 0),
  slotFree(id) { const b = G.big(id, G.lvl(id) + 1), n = G.S.con.filter(x => G.big(x.id, G.lvl(x.id) + 1) === b).length; return n < (b ? G.lvl('klubb') >= 7 ? 2 : 1 : G.slots()); },
  build(id) {
    const S = G.S, l = G.lvl(id) + 1, c = G.cost(id);
    if (!G.open(id) || l > G.def(id).max || S.con.find(x => x.id === id) || !G.slotFree(id) || !G.can(c)) return false;
    S.kr -= c.kr; S.w -= c.w; S.s -= c.s; S.t -= c.t; S.con.push({ id, a: G.now(), e: G.now() + G.dur(id, l) * 1e3 }); return true;
  },
  supGain(id, l) { const d = G.def(id); return Math.round((d.lm ? 45 : d.arena ? 0 : 12 * (d.sg || 1)) * 1.92 ** d.t * (1 + .5 * (l - 1)) * (1 + .06 * G.sta('klack'))); },
  finish(c) { const S = G.S, l = G.lvl(c.id) + 1; if (c.id === 'arena') S.arena = l; else S.b[c.id] = { l, p: S.b[c.id]?.p || 0 }; S.sup += G.supGain(c.id, l); S.con = S.con.filter(x => x !== c); return { id: c.id, l }; },
  inc(id, l = G.lvl(id)) { const d = G.def(id); return !d.k || d.site || !l ? 0 : 62 * 2.6 ** d.t * d.k * l * (1 + .14 * (l - 1)) * (1 + .06 * G.sta('kass')) * (id === 'museum' ? 1 + .05 * G.S.cups.length + .03 * ((G.S.hof?.length || 0) + (G.S.hofp?.length || 0)) : 1); },
  incAll() { return G.ids().reduce((s, i) => s + G.inc(i), 0); },
  rate(r) { const S = G.S, d = SITES.find(x => x.id === r), l = G.lvl(r); if (!l) return 0; let n = S.as[r]; for (const p of S.pl) if (p.job === r) n += .6 + p.sk / 14; return d.k * n * (1 + .6 * (l - 1)); },
  // Tiden går, även när spelet är stängt
  tick() {
    const S = G.S, now = G.now(), dt = clamp((now - S.ts) / 6e4, 0, 480), done = []; S.ts = now;
    for (const q of [...(S.sct || [])]) if (now >= q.e) { S.sct = S.sct.filter(x => x !== q); G.report(q.n); G.news = 'Scoutrapport klar: ' + q.n; }
    for (const c of [...S.con]) if (now >= c.e) done.push(G.finish(c));
    for (const r of ['w', 's', 't']) S[r] += G.rate(r) * dt;
    for (const id in S.b) { const i = G.inc(id); if (!i) continue; if (S.staff.kass) S.kr += i * Math.min(dt, 480); else S.b[id].p = Math.min(i * 240, S.b[id].p + i * dt); }
    return done;
  },
  collect(id) { const b = G.S.b[id], v = b ? Math.floor(b.p) : 0; if (v > 0) { b.p -= v; G.S.kr += v; } return v; },
  // Hur mycket plats det finns för nya supportrar på den här nivån
  room: () => clamp(1 - G.S.sup / (CAP[Math.min(11, G.rk() + 1)] * 1.6), 0, 1),
  rk: () => G.S.eu && G.S.eu.tm ? Math.min(9 + G.S.eu.c, G.S.tier + 3) : G.S.tier,
  // ---- Personal och spelare ----
  staffCap: () => 3 + 4 * G.lvl('klubb'),
  staffN: () => Object.values(G.S.staff).reduce((a, b) => a + b, 0),
  staffCost: k => Math.round(STAFF[k].c * STAFF[k].g ** G.S.staff[k]),
  hire(k) { const S = G.S, c = G.staffCost(k); if (S.kr < c || G.staffN() >= G.staffCap() || S.staff[k] >= STAFF[k].max) return false; S.kr -= c; S.staff[k]++; if (k === 'arb') S.as.w++; else G.staffNames(); return true; },
  // Avgångsvederlag: halva anställningskostnaden, och dyrare för varje uppsägning samma säsong
  sackCost: k => Math.round(STAFF[k].c * STAFF[k].g ** (G.S.staff[k] - 1) * .5 * (1 + .25 * (G.S.sack || 0))),
  fire(k) {
    const S = G.S, c = G.sackCost(k); if (!S.staff[k] || S.kr < c) return ''; S.kr -= c; S.sack = (S.sack || 0) + 1;
    if (k === 'arb') { if (!G.idle()) { const r = ['w', 's', 't'].sort((a, b) => S.as[b] - S.as[a])[0]; S.as[r]--; } S.staff.arb--; return 'En arbetare'; }
    S.staff[k]--; return S.stn[k].pop() || STAFF[k].n;
  },
  idle: () => G.S.staff.arb - G.S.as.w - G.S.as.s - G.S.as.t,
  // Så långt går det att träna: nivån på motståndet sätter ett tak, och Träningsplanen ett annat
  lim: () => { const k = G.rk(); return Math.min(99, Math.round((k > 8 ? TBASE[Math.min(k, 11)] : G.base(k)) * 1.12 + 2)); },
  skCap: () => Math.min(99, G.lim(), 14 + 9 * G.lvl('plan')),
  capW: () => G.lim() <= 14 + 9 * G.lvl('plan') ? 'Gå upp i serierna för att utveckla spelarna mer' : 'Bygg ut Träningsplanen för att nå högre',
  trainCost: p => Math.round(38 * 1.152 ** p.sk * (1 - .05 * G.lvl('akad')) * (1 - .05 * G.lvl('hall'))),
  train(p) { const c = G.trainCost(p); if (G.S.kr < c || p.sk >= Math.min(p.pot, G.skCap())) return false; G.S.kr -= c; G.up(p); G.S.stat.tr++; return true; },
  value: p => Math.round(95 * 1.15 ** p.sk * (1 + .012 * (p.pot - p.sk))),
  market() { const S = G.S, b = Math.max(TBASE[G.rk9 ? G.rk9() : G.rk()], S.tier > 7 ? TOPL[G.club.c] : 0) * (1.02 + .035 * G.sta('scout')); S.mk = ['MV', 'B', 'B', 'M', 'M', 'M', 'A', 'A'].map(o => { const p = G.player(Math.min(b * (.84 + R() * .42), S.tier > 7 ? G.rk() > 10 ? 94 : 90 : Math.min(85, G.base(S.tier) * 1.25 + 2)), o, .03 * G.sta('scout')); p.c = Math.round(G.value(p) * (.85 + R() * .4) * (1 - .04 * Math.min(8, G.sta('scout')))); return p; }); },
  plCap: () => 22 + G.lvl('bost'),
  buy(p) { const S = G.S; if (!S.mk.includes(p) || !(S.kr >= p.c) || S.pl.length >= G.plCap()) return false; S.kr -= p.c; S.mk = S.mk.filter(x => x !== p); delete p.c; S.pl.push(p); G.nums(); return true; },
  sell(p) { const S = G.S; if (S.pl.length <= 8 || p.loan) return 0; const v = Math.round(G.value(p) * .55); S.kr += v; S.pl = S.pl.filter(x => x !== p); return v; },
  // ---- Seriesystemet ----
  maxN: t => NLAG[G.club.c][t] || 10, size: t => G.S?.py?.[t]?.length || G.maxN(t),
  // Europaspel, cup och landslagsuppehåll sprids över hela säsongen när serien är lång
  vid: r => { const n = G.S.lg.fx.length; return n > 22 ? Math.round(r * n / 22) : r; },
  // Sparningar från tiden med färre lag: fyll på de två högsta serierna. nu = mitt i säsongen, då bara serier vi inte spelar i själva
  fyll(nu) {
    const S = G.S, c = G.club, inn = new Set(S.py.flat().map(x => x.n)), nk = k => c.c === 'se' ? G.natT(k) : k.t, nya = {};
    for (const t of [8, 7]) { if (nu && t === S.tier || S.py[t].length >= G.maxN(t)) continue; const P = REG.filter(k => k.c === c.c && !k.own && !k.gone && k.n !== c.n && !inn.has(k.n)).map(k => [Math.abs(nk(k) - t) + (nk(k) > t ? .5 : 0) + R() * .3, k]).sort((a, b) => a[0] - b[0]);
      while (S.py[t].length < G.maxN(t) && P.length) { const k = P.shift()[1]; inn.add(k.n); S.py[t].push(G.mk1(k.n, G.base(t) * (.88 + R() * .2))); if (c.c === 'se') { S.nt ||= {}; if (k.t === t) delete S.nt[k.n]; else S.nt[k.n] = t; } nya[t] = 1; } }
    return nya;
  },
  fyllNu() {
    const S = G.S; if (S.fin || S.kv || !S.py || !S.lg || [8, 7].every(t => S.py[t].length >= G.maxN(t))) return;
    if (!S.lg.r && !(S.eu?.d) && [8, 7].includes(S.tier)) { const sp = S.sp; S.euN = S.eu ? { c: S.eu.c, q: S.eu.s === 'q' ? 1 : 0 } : null; G.newSeason(); S.sp = sp; return; }
    const nya = G.fyll(1); for (const t in nya) S.oth[t] = { r: 0, last: null, tm: S.py[t].map(x => ({ n: x.n, w: 0, d: 0, l: 0, gf: 0, ga: 0, fm: '' })) }; G.simOth();
  },
  base: t => t === 8 ? TOPL[G.club.c] : TBASE[t],
  mk1(n, st) { let h = 7; for (const x of n) h = (h * 31 + x.charCodeAt(0)) % 9973; return { n, st: +st.toFixed(1), c: TCOL[h % TCOL.length], f: Object.keys(FORMS)[h % 7] }; },
  // Nio nivåer med egna lag. Alla lag lever vidare och flyttas upp och ner mellan säsongerna.
  pyramid() {
    const S = G.S, c = G.club, used = new Set([c.n]), py = [], P = realPool(RID[c.id]); let loc = [];
    // Sverige: riktiga lag på varje nivå. Övriga länder: orter i trakten på de fem lägsta nivåerna.
    if (!P) { const own = LOCAL[c.id] ? [c.id] : traktN(c.c); for (let k = 0; k < (LAND_[c.c] ? 6 : 3); k++) for (const o of shuf(own)) { const [f, p] = LOCAL[o]; for (const x of shuf(sp_(p)).slice(0, own.length > 1 ? 9 : 99)) loc.push(f[(k * 2 + ri(0, 1)) % f.length].replace('#', x)); } }
    for (let t = 0; t < 9; t++) {
      const n = G.maxN(t) - (t === S.tier ? 1 : 0), src = P ? [...P[t]] : t < 5 ? loc : shuf(sp_(NAT[c.c][t - 5]).filter(Boolean)), out = [], take = a => { while (out.length < n && a.length) { const x = a.shift(); if (!used.has(x)) { used.add(x); out.push(x); } } };
      take(src); if (P) for (const u of [t - 1, t + 1, t + 2, t + 3]) if (P[u] && out.length < n) take(P[u].slice(G.maxN(u)));
      if (!P && out.length < n) take(loc); // små länder har inte så många riktiga klubbar
      const hi = t === 8 ? 1.16 : 1.1, lo = t === 8 ? .84 : .86; py[t] = out.map((x, i) => G.mk1(x, G.base(t) * (hi - (hi - lo) * i / (n - 1) + (R() - .5) * .04))); if (t === S.tier) py[t].push({ me: 1, n: c.n });
    }
    S.py = py; G.axberg();
  },
  newSeason() {
    { const S = G.S, t = S.tier, k = S.py.findIndex(a => a.some(x => x.me)); if (k >= 0 && k !== t) { const i = S.py[k].findIndex(x => x.me), j = S.py[t].length - 1, a = S.py[k][i]; S.py[k][i] = S.py[t][j]; S.py[t][j] = a; } } // skydd: vi ska alltid ligga i den serie vi spelar i
    G.fyll(); const S = G.S, c = G.club, t = S.tier, zero = x => ({ ...x, w: 0, d: 0, l: 0, gf: 0, ga: 0 }), n = G.size(t);
    S.lg = { r: 0, last: null, tm: [{ me: 1, n: c.n }, ...S.py[t].filter(x => !x.me)].map(zero) };
    // Varannan hemma och varannan borta, högst två likadana i rad (pairs), med lottade platser i schemat
    for (let k = 0; k < 40; k++) { const a = shuf([...Array(n).keys()]); S.lg.fx = Array.from({ length: (n - 1) * 2 }, (_, r) => G.pairs(n, r).map(q => q.map(x => a[x]))); let rad = 0, max = 0, sist = null; for (const f of S.lg.fx) { const h = f.find(q => q.includes(0))[0] === 0; rad = h === sist ? rad + 1 : 1; sist = h; max = Math.max(max, rad); } if (max < 3) break; } S.sp = null; S.kv = S.fin = S.kx = null; S.rep = {}; S.sct = []; G.initOth();
    S.eu = S.euN ? G.newEu(S.euN.c, S.euN.q) : null; S.euN = null;
    S.dc = { r: 0, s: 'in', ties: [] }; G.cupDraw([]); for (let i = 0; i < 4 && !S.dc.ties.some(x => x.includes(c.n)); i++) G.cupDraw(G.cupWin()); if (!S.dc.ties.some(x => x.includes(c.n))) S.dc.s = 'x';
    const k = G.rk(), base = 330 * 2.75 ** k, nm = shuf(SPONS[Math.min(2, Math.floor(t / 4))]);
    S.so = [{ n: nm[0], k: 'm', v: Math.round(base), d: 'per match, vad som än händer' }, { n: nm[1], k: 'w', v: Math.round(base * 2.1), d: 'för varje vinst' }, { n: nm[2], k: 'u', v: Math.round(base * n * 3), d: 'om ni kommer topp två i serien' }];
  },
  pts: t => t.w * 3 + t.d,
  rank: a => a.map((t, i) => ({ ...t, i })).sort((a, b) => G.pts(b) - G.pts(a) || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf),
  table: () => G.rank(G.S.lg.tm),
  // Vad en placering ger: up, kv (kval), dn, eller Europaplats 0-2
  zone(pos, t = G.S.tier) { const n = G.size(t); if (t < 8) { if (pos < 3) return 'up'; if (pos === 3) return 'kv'; } else { const e = G.quali(pos); if (e) return 'eu' + e.c; } return t && pos > n - 2 ? 'dn' : t && pos === n - 2 ? 'kv' : ''; },
  // Sverige: ettan kvalar till Champions League, tvåan och trean till Conference League. Övriga länder: 1-4, 5 och 6.
  // Europaplatser efter hur högt landet står. A: fyra raka till Champions League. F: tre raka och en i kval. B: ettan rakt in. C: allt går via kval
  qk: () => LAND_[G.club.c]?.q || (G.club.c === 'se' ? 'C' : 'A'),
  quali: pos => G.qk() === 'C' ? (pos === 1 ? { c: 2, q: 1 } : pos < 4 ? { c: 0, q: 1 } : null) : G.qk() === 'B' ? [null, { c: 2, q: 0 }, { c: 2, q: 1 }, { c: 1, q: 1 }, { c: 0, q: 1 }][pos] || null : G.qk() === 'F' && pos === 4 ? { c: 2, q: 1 } : pos < 5 ? { c: 2, q: 0 } : pos === 5 ? { c: 1, q: 0 } : pos === 6 ? { c: 0, q: 1 } : null,
  need: () => G.S.tier < 8 ? G.S.tier + 2 : 9,
  next() {
    const S = G.S, e = S.eu, L = S.lg.fx[S.lg.r];
    if (e && e.s === 'q') return { k: 'Q', x: 8, home: !!e.leg, opp: e.opp, agg: e.leg ? e.agg : null, last: !!e.leg, t: `Kval till ${EURO[e.c]}, ${e.leg ? 'retur' : 'första mötet'}` };
    if (e && e.s === 'lp') { const n = e.c ? 8 : 6, at = G.vid(e.c ? EU_AT[e.d] : EU_CONF[e.d]); if (at <= S.lg.r || !L) { const o = e.op[e.d]; return { k: 'E', x: 9 + e.c, home: o.h, neu: o.h && S.arena < UNEED[e.c], i: o.i, opp: e.tm[o.i], t: `${EURO[e.c]}, omgång ${e.d + 1} av ${n}` }; } }
    if (e && e.s === 'ko' && (G.vid(EU_AT[8 + e.r * 2 + e.leg]) <= S.lg.r || !L)) { const tie = G.tie(), fin = e.r === 4, first = tie[0] === 0, i = first ? tie[1] : tie[0], h = !fin && (e.leg === 1) === first; return { k: 'K', x: 9 + e.c, home: fin || h, neu: fin || h && S.arena < UNEED[e.c], fin, i, opp: e.tm[i], agg: e.leg ? e.agg : null, last: fin || e.leg === 1, t: `${EURO[e.c]}, ${KOB[e.r]}${fin ? '' : e.leg ? ', retur' : ', första mötet'}` }; }
    const d = S.dc; if (d && d.s === 'in' && (G.vid(CUP_AT[d.r]) <= S.lg.r || !L)) { const tie = d.ties.find(x => x.includes(G.club.n)), h = tie[0] === G.club.n, o = G.team(tie[h ? 1 : 0]), fin = d.r === 6; return { k: 'C', x: clamp(o.t, S.tier, S.tier + 2), ax: o.t, home: h || fin, neu: fin, fin, opp: o, ot: o.t, t: `${CUPN[G.club.c]}, ${CUPR[d.r]}` }; }
    if (L) { const m = L.find(p => p.includes(0)), home = m[0] === 0, i = home ? m[1] : m[0]; return { k: 'L', x: S.tier, home, i, opp: S.lg.tm[i], t: `${G.serie(S.tier)}, omgång ${S.lg.r + 1} av ${S.lg.fx.length}` }; }
    if (!S.fin) G.finals(); if (S.kv?.g && !S.kv.res) return G.kvNext(); if (S.kv && !S.kv.res) { const k = S.kv, r = !!k.leg; return { k: 'P', x: S.tier, home: r ? k.home : !k.home, opp: k.opp, agg: r ? k.agg : null, last: r, t: `Kval om en plats i ${G.tierName(G.club, k.hi)}, ${r ? 'retur' : 'första mötet'}` }; } // laget från lägre serien börjar hemma
    return null;
  },
  // Slutställning på alla nivåer, och vem vi eventuellt kvalar mot
  finals() {
    const S = G.S, t = S.tier, me = S.py[t].findIndex(x => x.me), oth = S.py[t].map((_, i) => i).filter(i => i !== me); G.simOth(1);
    S.fin = S.py.map((a, k) => k === t ? G.table().map(x => x.me ? me : oth[x.i - 1]) : G.rank(S.oth[k].tm).map(x => x.i));
    if (G.se()) return G.finalsSe(); const pos = S.fin[t].indexOf(me) + 1, n = G.size(t); S.kv = null;
    if (t < 8 && pos === 3 && S.arena >= G.need()) S.kv = { hi: t + 1, home: false, opp: S.py[t + 1][S.fin[t + 1][G.size(t + 1) - 3]] };
    else if (t > 0 && pos === n - 2) S.kv = { hi: t, home: true, opp: S.py[t - 1][S.fin[t - 1][2]] };
  },
  crowd(n) { const S = G.S; return n.fin ? 70000 : n.home ? Math.min(CAP[S.arena - 1], Math.round(S.sup * .92)) * (n.neu ? .5 : 1) | 0 : Math.round(CAP[n.ax ?? n.x] * (.5 + R() * .4)); },
  // ---- Alla andra serier spelas omgång för omgång i takt med vår egen ----
  initOth() { const S = G.S; S.oth = {}; S.py.forEach((a, t) => { if (t !== S.tier) S.oth[t] = { r: 0, last: null, tm: a.map(x => ({ n: x.n, w: 0, d: 0, l: 0, gf: 0, ga: 0, fm: '' })) }; }); },
  pairs(n, r) { const h = n - 1, q = r % h, o = Array.from({ length: n / 2 }, (_, i) => { const a = i ? (q + i) % h : q, b = i ? (q + h - i) % h : h; return (i ? i % 2 : q % 2) ? [b, a] : [a, b]; }); return r < h ? o : o.map(p => [p[1], p[0]]); },
  simOth(all) {
    const S = G.S, R0 = S.lg.fx.length; for (const t in S.oth) { const o = S.oth[t], n = o.tm.length, N = (n - 1) * 2, to = all ? N : Math.floor(S.lg.r / R0 * N + .001);
      while (o.r < to) { o.last = G.pairs(n, o.r).map(([a, b]) => { const g = sim(S.py[t][a].st, S.py[t][b].st); G.put(o.tm[a], o.tm[b], ...g); return [a, b, ...g]; }); o.r++; } }
  },
  // Serietabell och senaste omgång för valfri nivå
  league(t) { const S = G.S; return t === S.tier ? { tm: S.lg.tm, r: S.lg.r, last: S.lg.last } : S.oth[t]; },
  // Allt som är känt om ett lag, i ligan eller i Europa
  info(n) {
    const S = G.S, t = S.py.findIndex(a => a.some(x => x.n === n)); if (t >= 0) { const L = G.league(t), tb = G.rank(L.tm), p = tb.findIndex(x => x.n === n), i = L.tm.findIndex(x => x.n === n), x = S.py[t].find(x => x.n === n); return { ...tb[p], ...x, t, pos: p + 1, serie: G.tierName(G.club, t), last: L.last?.find(q => q[0] === i || q[1] === i), tm: L.tm }; }
    const e = S.eu; if (e?.tm) { const tb = G.rank(e.tm), p = tb.findIndex(x => x.n === n); if (p >= 0) return { ...tb[p], pos: p + 1, serie: EURO[e.c] }; } if (e?.opp?.n === n) return { ...e.opp, serie: EURO[e.c] }; return null;
  },
  // ---- Scoutuppdrag: ger exakt styrka, formation, nyckelspelare, svaghet och råd ----
  scCost: () => Math.round(90 * 2.5 ** G.S.tier), scTime: () => Math.max(20, 50 - 6 * G.S.staff.scout), scouting: n => G.S.sct.find(x => x.n === n),
  sendScout(n) { const S = G.S, c = G.scCost(); if (!S.staff.scout) return 'Anställ en scout på kontoret först'; if (S.rep[n] || G.scouting(n)) return ''; if (S.sct.length >= G.scLedN()) return G.scLedN() ? 'Alla lediga scouter är redan ute' : 'Alla scouter har fasta uppdrag'; if (S.kr < c) return 'Pengarna räcker inte till resan'; S.kr -= c; S.sct.push({ n, e: G.now() + G.scTime() * 1e3 }); return 'ok'; },
  report(n) {
    const x = G.info(n); if (!x) return; const O = FORMS[x.f] || FORMS['442'], w = O.s[0] < 4 ? 'Trebackslinjen lämnar ytor på kanterna.' : O.s[1] < 4 ? 'De har tunt med folk på mittfältet.' : O.s[2] < 2 ? 'Anfallaren är ofta ensam på topp.' : 'Backlinjen är långsam när spelet vänder.';
    G.S.rep[n] = { w };
  },
  // Utan rapport syns bara ett ungefär
  guess(o) { let h = 0; for (const c of o.n) h = (h * 7 + c.charCodeAt(0)) % 97; const m = o.st * G.svM() * (.93 + h / 97 * .14); return [Math.max(1, Math.round(m * .88)), Math.round(m * 1.12)]; },
  endMatch(m) {
    const S = G.S, lg = S.lg, e = S.eu, res = m.g[0] > m.g[1] ? 2 : m.g[0] === m.g[1] ? 1 : 0, out = { res, msg: '' };
    const bans = G.discipline(m), gate = Math.round((m.db ? 1.2 : 1) * (1 + .05 * G.lvl('hpl')) * (m.home && !m.fin ? m.att : Math.min(m.att, CAP[m.mx])) * TICKET[m.mx] * (m.fin ? .4 : m.home ? 1 : .25)), prize = Math.round([.4, .8, 2][res] * 260 * 2.7 ** m.mx * (m.k === 'D' ? .3 : 1));
    const pens = (a, b) => { if (a !== b) return a > b; const w = R() < clamp(.5 + (m.me - m.op) / 200, .3, .7), q = pick([[5, 4], [4, 3], [4, 2], [3, 1], [6, 5]]); m.pen = w ? q : [q[1], q[0]]; return w; };
    if (m.k === 'L') { lg.last = []; for (const [a, b] of lg.fx[lg.r]) { let g; if (a && b) g = sim(lg.tm[a].st, lg.tm[b].st); else g = a ? [m.g[1], m.g[0]] : m.g; G.put(lg.tm[a], lg.tm[b], g[0], g[1]); lg.last.push([a, b, g[0], g[1]]); } lg.r++; G.simOth(); }
    else if (m.k === 'P' && S.kv.g) out.msg = G.kvPlay(m);
    else if ((m.k === 'P' || m.k === 'Q') && !m.last) { const q = m.k === 'P' ? S.kv : e; q.agg = [...m.g]; q.leg = 1; out.msg = 'Allt avgörs i returen.'; }
    else if (m.k === 'P') { const g = [S.kv.agg[0] + m.g[0], S.kv.agg[1] + m.g[1]], w = pens(...g); S.kv.res = w ? 'w' : 'l'; out.msg = `Sammanlagt ${g[0]}–${g[1]}. ` + (w ? `Kvalet är vunnet! Ni spelar i ${G.tierName(G.club, S.kv.hi)} nästa säsong.` : `Kvalet är förlorat. Det blir ${G.tierName(G.club, S.kv.hi - 1)} nästa säsong.`); }
    else if (m.k === 'Q') { const g = [e.agg[0] + m.g[0], e.agg[1] + m.g[1]], w = pens(...g), c = w ? e.c : e.c === 2 ? 1 : e.c === 1 ? 0 : -1; S.eu = c < 0 ? { s: 'x', c: e.c, end: 'Ute i kvalet' } : G.newEu(c, 0); out.msg = `Sammanlagt ${g[0]}–${g[1]}. ` + (w ? `Ni är klara för ${EURO[c]}!` : c < 0 ? 'Europaäventyret tog slut i kvalet.' : `Ni missade ${EURO[e.c]}, men får spela i ${EURO[c]}.`); }
    else if (m.k === 'C') { const w = pens(...m.g), d = S.dc; if (w) { out.adv = Math.round(450 * 2.7 ** m.mx * (1 + d.r * .4)); S.kr += out.adv; } out.msg = G.cupStep(w); if (d.s === 'w') out.cupwin = 1; }
    else if (m.gs) out.msg = G.dmGrp(m);
    else if (m.k === 'D') { const w = pens(...m.g), d = S.dm; if (w) { out.adv = G.dmPr(d.r); S.kr += out.adv; } out.msg = G.dmStep(w); if (d.s === 'w') out.cupwin = 2; }
    else if (m.k === 'E') {
      G.put(e.tm[0], e.tm[m.i], ...m.g); e.last = [m.home ? [0, m.i, ...m.g] : [m.i, 0, m.g[1], m.g[0]]]; const r = shuf(e.tm.map((_, i) => i).filter(i => i && i !== m.i)); while (r.length) { const a = r.pop(), b = r.pop(), g = sim(e.tm[a].st, e.tm[b].st); e.last.push([a, b, ...g]); G.put(e.tm[a], e.tm[b], ...g); } e.d++;
      const p = G.rank(e.tm).findIndex(t => t.me) + 1; out.msg = `Ni ligger på plats ${p} av 36.`; if (e.d >= (e.c ? 8 : 6)) out.msg = G.lpEnd(p);
    } else {
      const g = e.leg ? [e.agg[0] + m.g[0], e.agg[1] + m.g[1]] : m.g;
      if (!m.last) { e.agg = [...m.g]; e.leg = 1; out.msg = 'Allt avgörs i returen.'; }
      else { const w = pens(...g); if (!m.fin) out.msg = `Sammanlagt ${g[0]}–${g[1]}. `; out.msg += G.koStep(w); if (e.s === 'w') out.euwin = 1; if (w) { out.adv = Math.round(900 * 2.7 ** m.mx * (e.r + 1)); S.kr += out.adv; } }
    }
    let sp = 0; if (S.sp && m.k !== 'D' && (S.sp.k === 'm' || (S.sp.k === 'w' && res === 2))) sp = S.sp.v;
    const ds = Math.round((res === 2 ? .025 * S.sup + 5 * 1.7 ** m.mx : res === 1 ? .008 * S.sup : -.008 * S.sup) * (res ? (1 + .06 * G.sta('klack')) * G.room() : 1) * (m.db ? 2 : 1) * (m.k === 'D' ? .4 : 1));
    if (m.db && res === 2) S.stat.dw = (S.stat.dw || 0) + 1; if (res === 2 && m.g[0] - m.g[1] > (S.stat.big?.[0] || 0) - (S.stat.big?.[1] || 0)) S.stat.big = [...m.g, m.opp.n];
    S.kr += gate + prize + sp; S.sup = Math.max(40, S.sup + ds); S.stat.m++; S.stat[['l', 'd', 'w'][res]]++; S.stat.gd += m.g[0] - m.g[1]; S.stat.gf += m.g[0]; G.market();
    return { ...out, bans, gate, prize, sp, ds };
  },
  // ---- Inhemska cupen ----
  team(n) { const S = G.S; for (let t = 0; t < 9; t++) { const x = S.py[t].find(x => x.n === n); if (x) return { ...x, t }; } },
  cupDraw(win) { // lottar nästa runda. Laget från lägre serie får hemmaplan.
    const S = G.S, d = S.dc, P = S.py, nm = a => a.map(x => x.n), me = G.club.n; let q = win;
    // Från tredje omgången är det alltid 32 lag, med hela högsta serien. Före den spelar så många som behövs för att fylla platserna.
    const w = 32 - G.size(8), fyll = (n, ...T) => { const o = [...(win || [])], have = new Set(o); for (const t of T) for (const x of [...nm(P[t]).filter(x => x === me), ...shuf(nm(P[t]).filter(x => x !== me))]) if (o.length < n && !have.has(x) && !(d.ute || []).includes(x)) { have.add(x); o.push(x); } return o; };
    if (d.r === 0) { const n = 2 * Math.max(8, 2 * w - G.size(7)), a = shuf(nm(P.slice(0, 7).flat()).filter(n => n !== me)); q = S.tier < 7 ? [me, ...a.slice(0, n - 1)] : a.slice(0, n); } else if (d.r === 1) q = fyll(2 * w, 7, 6, 5); else if (d.r === 2) q = fyll(32, 8, 7, 6);
    q = shuf(q); if (q.length % 2) q.splice(q.findIndex(n => n !== me), 1); d.ties = []; while (q.length) { const a = q.pop(), b = q.pop(); d.ties.push(G.team(b).t < G.team(a).t ? [b, a] : [a, b]); }
  },
  cupWin(win) { // avgör rundan. win: hur vår match gick
    const d = G.S.dc, me = G.club.n, W = d.ties.map(t => { const m = t.indexOf(me); if (m >= 0 && win !== undefined) return t[win ? m : 1 - m]; const s = t.map(n => G.team(n).st || 0); return R() < s[0] ** 3 / (s[0] ** 3 + s[1] ** 3) ? t[0] : t[1]; }); // samma utjämning som i våra egna cupmatcher
    G.cupLog(d, W, n => G.team(n).st || G.power('C')); d.ute = d.r < 2 ? [...(d.ute || []), ...d.ties.flat().filter(n => !W.includes(n))] : undefined; if (W.length === 1) { d.ch = W[0]; return W; } d.r++; return W;
  },
  cupStep(w) {
    const S = G.S, d = S.dc, C = CUPN[G.club.c], r = d.r; let W = G.cupWin(w);
    if (!w) { d.s = 'x'; d.out = r; if (!d.ch) G.cupDraw(W); return r === 6 ? `Ni föll i finalen av ${C}.` : `Ni är ute ur ${C}.`; }
    if (d.ch) { d.s = 'w'; S.cups.push([S.season, 20]); return `${G.club.n} har vunnit ${C}! Det ger en Europaplats nästa säsong.`; }
    G.cupDraw(W); const t = d.ties.find(x => x.includes(G.club.n)), o = t.find(n => n !== G.club.n); return `Ni är vidare i ${C}! Nästa motstånd: ${o} (${G.tierName(G.club, G.team(o).t)}).`;
  },
  // ---- Europa: 36 lag i en tabell, sedan utslagning ----
  newEu(c, q) {
    const S = G.S, dom = new Set(S.py.flat().map(x => x.n)), pool = EUP[c].filter(n => !dom.has(n) && n !== G.club.n); S.eue = 1; if (S.tier > 7) S.top = Math.max(S.top, 9);
    if (q) return { s: 'q', c, opp: G.mk1(pick(pool.slice(14)), Math.max(EB[c] * .82, 62) * (.95 + R() * .1)) };
    const nat = (S.euD || []).filter(x => x.c === c).map(x => S.py.flat().find(t => t.n === x.n)).filter(t => t && !t.me); let names = pool; for (let k = c - 1; names.length + nat.length < 35 && k >= 0; k--) names = [...names, ...EUP[k].filter(n => !dom.has(n) && !names.includes(n))];
    names = names.slice(0, 35 - nat.length); if (G.ekSort) names = G.ekSort(names); const tm = [{ me: 1, n: G.club.n }, ...nat.map(t => G.mk1(t.n, t.st)), ...names.map((n, i) => G.mk1(n, Math.min(116, EB[c] * (1.13 - .33 * i / 34 + (R() - .5) * .06))))].map(x => ({ ...x, w: 0, d: 0, l: 0, gf: 0, ga: 0 }));
    // Seedningsgrupper: två motståndare ur var och en av fyra, eller en ur var och en av sex
    const o = tm.map((t, i) => [i, t.me ? G.power() : t.st]).sort((a, b) => b[1] - a[1]).map(x => x[0]), np = c ? 4 : 6, sz = 36 / np, op = [];
    for (let p = 0; p < np; p++) { const g = shuf(o.slice(p * sz, p * sz + sz).filter(i => i)); if (c) op.push({ i: g[0], h: true }, { i: g[1], h: false }); else op.push({ i: g[0], h: p % 2 === 0 }); }
    return { s: 'lp', c, tm, op: shuf(op), d: 0 };
  },
  lpEnd(p) {
    const e = G.S.eu, sd = G.rank(e.tm).map(t => t.i); e.rk = sd; e.pos = p; const ord = [1, 8, 4, 5, 2, 7, 3, 6];
    e.ties = ord.map(s => [sd[16 - s], sd[16 + s - 1]]); e.r = 0; e.leg = 0; e.agg = null;
    if (p > 24) { e.s = 'x'; e.end = `Plats ${p} i ligafasen`; G.koOut(); return `Plats ${p} av 36 räcker inte till slutspel. ${e.ch} vann till slut ${EURO[e.c]}.`; }
    e.s = 'ko'; if (p < 9) { G.koRound(); return `Plats ${p} av 36! Direkt till åttondelsfinal mot ${G.koOpp()}.`; } return `Plats ${p} av 36. Ni möter ${G.koOpp()} i slutspelskvalet.`;
  },
  tie: () => G.S.eu.ties.find(t => t.includes(0)), koOpp: () => { const t = G.tie(); return G.S.eu.tm[t[0] || t[1]].n; },
  // Spelar klart rundan. win: hur vår egen match gick
  koRound(win) {
    const e = G.S.eu, ord = [1, 8, 4, 5, 2, 7, 3, 6], st = i => e.tm[i].st || 0, W = e.ties.map(t => t.includes(0) && win !== undefined ? (win === (t[0] === 0) ? t[0] : t[1]) : beats(st(t[0]), st(t[1])) ? t[0] : t[1]);
    const by = (a, b) => e.rk.indexOf(a) < e.rk.indexOf(b) ? [a, b] : [b, a]; if (W.length === 1) { e.ch = e.tm[W[0]].n; return; }
    e.ties = e.r === 0 ? W.map((w, j) => [e.rk[ord[j] - 1], w]) : W.filter((_, j) => j % 2 === 0).map((w, j) => by(w, W[j * 2 + 1])); e.r++; e.leg = 0; e.agg = null;
  },
  koOut() { const e = G.S.eu; while (!e.ch) G.koRound(); },
  koStep(w) {
    const S = G.S, e = S.eu, r = e.r; G.koRound(w);
    if (!w) { e.s = 'x'; e.end = 'Ute i ' + KOB[r]; G.koOut(); return r === 4 ? `Ni föll i finalen av ${EURO[e.c]}.` : `Ni är utslagna. ${e.ch} vann till slut ${EURO[e.c]}.`; }
    if (r === 4) { e.s = 'w'; e.end = 'Mästare'; S.cups.push([S.season, 9 + e.c]); if (e.c === 2) S.won++; return `${G.club.n} har vunnit ${EURO[e.c]}!`; } return `Ni är vidare! Nästa motstånd i ${KOB[e.r]}: ${G.koOpp()}.`;
  },
  // ---- Säsongsslut: upp- och nedflyttning på alla nivåer ----
  endSeason() {
    const S = G.S, t = S.tier, n = G.size(t); if (!S.fin) G.finals(); const F = S.fin, me = S.py[t].findIndex(x => x.me), pos = F[t].indexOf(me) + 1, bar = t < 8 && S.arena < G.need(), kv = S.kv;
    const prize = Math.round(2400 * 2.75 ** t * (3 - 2.6 * (pos - 1) / (n - 1))); let sp = 0; if (S.sp?.k === 'u' && pos <= 2) sp = S.sp.v; S.kr += prize + sp;
    const r = { pos, n, prize, sp, from: t, gold: pos === 1, need: bar && pos < (G.se() && (t === 3 || t === 6) ? 3 : 4), eu: S.eu?.end ? EURO[S.eu.c] + ': ' + S.eu.end.toLowerCase() : '', kv: kv?.res, mv: [] }; if (r.gold) S.cups.push([S.season, t]);
    const ord = S.py.map((a, k) => F[k].map(i => a[i])), mv = []; r.sm = ord[8][0].n;
    if (G.se()) G.flyttSe(ord, bar, r); else for (let b = 0; b < 8; b++) {
      const lo = ord[b].filter(x => !(x.me && bar)), hi = ord[b + 1], N = hi.length, up = lo.slice(0, 2), dn = [hi[N - 1], hi[N - 2]], x = lo[2], y = hi[N - 3];
      const w = kv && b === kv.hi - 1 ? (x.me ? kv.res === 'w' : kv.res === 'l') : !x.me && !y.me && R() < .4; if (w) { up.push(x); dn.push(y); } mv.push([b, up, dn]);
    }
    for (const [b, up, dn] of mv) { S.py[b] = S.py[b].filter(x => !up.includes(x)).concat(dn); S.py[b + 1] = S.py[b + 1].filter(x => !dn.includes(x)).concat(up); if (b === t) r.mv.push(['Upp från ' + G.tierName(G.club, t), up.map(x => x.n)]); if (b === t - 1) r.mv.push(['Ner från ' + G.tierName(G.club, t), dn.map(x => x.n)]); }
    { // Europaplatser: ligan först, sedan cupvinnaren. Har cupvinnaren redan Champions League går platsen till nästa lag i ligan.
      const se = 'BC'.includes(G.qk()), D = ord[8].map((x, i) => ({ n: x.n, ...G.quali(i + 1) })).filter(x => x.c !== undefined), cw = S.dc.ch, has = D.find(x => x.n === cw), el = { c: 1, q: se ? 1 : 0 };
      if (!has) D.push({ n: cw, ...el }); else if (has.c < 2) Object.assign(has, el); else { const nx = D.find(x => x.c < 1) || D.find(x => x.c < 2); if (nx) Object.assign(nx, el); }
      S.euD = D.filter(x => x.n !== G.club.n); const mine = D.find(x => x.n === G.club.n); S.euN = mine ? { c: mine.c, q: mine.q } : null; r.cw = cw;
    }
    if (S.eu?.s === 'w') { const c = S.eu.c ? 2 : 1; if (!S.euN || S.euN.c <= c) S.euN = { c, q: 0 }; }
    r.next = S.euN; S.tier = S.py.findIndex(a => a.some(x => x.me)); r.up = S.tier > t; r.down = S.tier < t;
    if (G.utv) r.kl = G.utv(ord); else S.py.forEach((a, k) => { const B = G.base(k); for (const x of a) if (!x.me) x.st = +clamp(x.st * .8 + B * (.86 + R() * .27) * .2 + (R() - .5) * B * .05, B * .8, B * (k === 8 ? 1.22 : 1.2)).toFixed(1); });
    S.top = Math.max(S.top, S.tier); S.season++; S.sack = 0; const ak = G.lvl('akad'); if (ak && S.pl.length < G.plCap()) { const p = G.player(G.base(S.tier) * (.6 + .02 * ak), pick(['MV', 'B', 'M', 'A', 'M', 'B']), .12 + .045 * ak + .08 * G.lvl('hall')); S.pl.push(p); r.youth = p; }
    G.newSeason(); G.market(); return r;
  },
  // Statistik för en eller flera sparade klubbar
  record(list) {
    const o = { m: 0, w: 0, d: 0, l: 0, gd: 0, cups: 0, fast: 0, late: false }; for (const S of list) { const t = S.stat; o.m += t.m; o.w += t.w; o.d += t.d || 0; o.l += t.l || 0; o.gd += t.gd || 0; o.cups += S.cups.length; o.late ||= !!t.late || t.m > 0 && t.gd === undefined; if (!S.from) for (const [s, k] of S.cups) if (k === 11 && (!o.fast || s < o.fast)) o.fast = s; } return o;
  },
  event(fx) { const S = G.S, u = Math.max(300, G.incAll() * 3 + 260 * 2.7 ** G.rk()); if (fx.kr) S.kr = Math.max(0, S.kr + fx.kr * u); if (fx.sup) S.sup = Math.round(S.sup * (1 + fx.sup * (fx.sup > 0 ? G.room() : 1))) + (fx.sup > 0 ? 3 : 0); for (const r of ['w', 's']) if (fx[r]) S[r] += fx[r] * 12 * 1.7 ** S.tier; if (fx.sk) S.pl.forEach(p => G.up(p, fx.sk)); }
};

// Mål som leder in spelaren, ett i taget
const QUESTS = [
  ['Bygg Korvkiosken', () => G.lvl('kiosk') > 0, 'kiosk'], ['Bygg Klubbhuset', () => G.lvl('klubb') > 0, 'klubb'], ['Anställ en arbetare', () => G.S.staff.arb > 0, '#personal'],
  ['Spela din första match', () => G.S.stat.m > 0, '#match'], ['Res det första landmärket', () => G.lvl('l0') > 0, 'l0'], ['Bygg ut arenan till 300 platser', () => G.S.arena > 1, 'arena'],
  ['Träna spelare tre gånger', () => G.S.stat.tr >= 3, '#lag'], ['Anställ en kassör', () => G.S.staff.kass > 0, '#personal'], ['Vinn fem matcher', () => G.S.stat.w >= 5, '#match'],
  ['Gå upp en division', () => G.S.top > 0, '#match'], ['Öppna restaurangen', () => G.lvl('krog') > 0, 'krog'], ['Öppna fiket', () => G.lvl('cafe') > 0, 'cafe'], ['Skaffa en tränare', () => G.S.staff.tran > 0, '#personal'],
  ['Ta er till nivå 3', () => G.S.top > 1, '#match'], ['Nå 1 500 supportrar', () => G.S.sup >= 1500, '#bygg'], ['Ge arenan tak', () => G.S.arena >= 5, 'arena'],
  ['Bygg fem landmärken', () => G.club.lm.filter((_, i) => G.lvl('l' + i)).length >= 5, '#bygg'], ['Nå 10 000 supportrar', () => G.S.sup >= 1e4, '#bygg'], ['Nå högsta ligan', () => G.S.top >= 8, '#match'],
  ['Nå en Europaplats', () => !!G.S.eue || G.S.top >= 9, '#match'], ['Bygg finalarenan', () => G.S.arena >= 12, 'arena'], ['Vinn Champions League', () => G.S.won > 0, '#match']
];
if (typeof module !== 'undefined') module.exports = { nameFor, TOPL, G, CLUBS, QUESTS, SITES, STAFF, FAC, TBASE };
