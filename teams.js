// Motståndarlag. NAT: de fyra högsta nivåerna i varje land. LOCAL: orter och namnformer för de fem lägsta.
const sp_ = s => s.split('|');
const NAT = {
  se: ['Assyriska FF|Syrianska FC|AFC Eskilstuna|Motala AIF|Ljungskile SK|Torns IF|Lunds BK|IFK Luleå|Åtvidabergs FF|Qviding FIF|Tvååkers IF|IF Karlstad|Ariana FC|Hammarby TFF',
    'Trelleborgs FF|Utsiktens BK|Umeå FC|Falkenbergs FF|Jönköpings Södra|Gefle IF|Skövde AIK|Östersunds FK|IK Brage|IK Oddevold|Nordic United|Vasalunds IF|FC Rosengård',
    'IFK Värnamo|Östers IF|Helsingborgs IF|Örebro SK|Varbergs BoIS|Landskrona BoIS|GIF Sundsvall|Sandvikens IF|Örgryte IS|Degerfors IF|IF Brommapojkarna|Norrby IF',
    'Hammarby|Djurgården|AIK|Malmö FF|BK Häcken|IK Sirius|Mjällby AIF|IF Elfsborg|IFK Göteborg|IFK Norrköping|GAIS|Västerås SK|Halmstads BK|Kalmar FF'],
  en: ['Salford City|Barnet|Walsall|Crewe Alexandra|Cheltenham Town|Grimsby Town|York City|Gillingham|Accrington Stanley|Chesterfield|Tranmere Rovers|Exeter City|Swindon Town|Newport County|Shrewsbury Town|Fleetwood Town|Bristol Rovers|Oldham Athletic|Port Vale|Rochdale|Northampton Town|Rotherham United|Colchester United|Crawley Town', 'Huddersfield Town|Stockport County|Oxford United|Luton Town|Plymouth Argyle|Reading|Bradford City|Cambridge United|Sheffield Wednesday|Leicester City|Mansfield Town|Milton Keynes Dons|Wycombe Wanderers|Leyton Orient|Burton Albion|Stevenage|Notts County|AFC Wimbledon|Blackpool|Doncaster Rovers|Wigan Athletic|Peterborough United|Barnsley|Bromley', 'Birmingham City|Middlesbrough|Stoke City|Wolverhampton Wanderers|West Bromwich Albion|Swansea City|Southampton|Queens Park Rangers|West Ham|Sheffield United|Portsmouth|Norwich City|Blackburn Rovers|Cardiff City|Wrexham|Millwall|Bristol City|Bolton Wanderers|Charlton Athletic|Watford|Lincoln City|Burnley|Derby County|Preston North End', 'Arsenal|Manchester City|Liverpool|Chelsea|Manchester United|Newcastle United|Aston Villa|Tottenham|Nottingham Forest|Brighton|Everton|Crystal Palace|Fulham|Leeds United|Bournemouth|Brentford|Sunderland|Coventry City|Ipswich Town|Hull City'],
  de: ['Alemannia Aachen|Rot-Weiß Oberhausen|Wuppertaler SV|Fortuna Köln|Lok Leipzig|Kickers Offenbach|Carl Zeiss Jena|VfB Oldenburg|Chemnitzer FC|SV Meppen|Hessen Kassel|VfB Lübeck',
    'Fortuna Düsseldorf|Preußen Münster|1860 München|Hansa Rostock|MSV Duisburg|Rot-Weiss Essen|1. FC Saarbrücken|Waldhof Mannheim|Erzgebirge Aue|SSV Ulm',
    'Hertha BSC|Arminia Bielefeld|VfL Bochum|Eintracht Braunschweig|Energie Cottbus|Darmstadt 98|Dynamo Dresden|Greuther Fürth|Hannover 96|1. FC Heidenheim|1. FC Kaiserslautern|Karlsruher SC|Holstein Kiel|1. FC Magdeburg|1. FC Nürnberg|VfL Osnabrück|FC St. Pauli|VfL Wolfsburg',
    'Bayern München|Borussia Dortmund|Bayer Leverkusen|RB Leipzig|VfB Stuttgart|Eintracht Frankfurt|SC Freiburg|Borussia Mönchengladbach|Werder Bremen|Hamburger SV|1. FC Köln|Union Berlin|Mainz 05|FC Augsburg|TSG Hoffenheim|Schalke 04|SC Paderborn|SV Elversberg'],
  es: ['Barakaldo CF|Sestao River|Real Unión|UD Logroñés|Numancia|Real Avilés|Pontevedra CF|Unionistas|Zamora CF|Arenas de Getxo|CD Teruel',
    'Real Zaragoza|SD Huesca|Cultural Leonesa|Mirandés|Ponferradina|CD Lugo|Hércules CF|Real Murcia|Gimnàstic|SD Amorebieta',
    'Albacete|UD Almería|FC Andorra|Burgos CF|Cádiz CF|CD Castellón|Celta Fortuna|AD Ceuta|Córdoba CF|SD Eibar|CD Eldense|Girona|Granada CF|UD Las Palmas|CD Leganés|Mallorca|Real Oviedo|Real Sociedad B|CE Sabadell|Sporting Gijón|CD Tenerife|Real Valladolid',
    'Real Madrid|Barcelona|Atlético Madrid|Athletic Club|Villarreal|Real Betis|Real Sociedad|Sevilla|Valencia|Celta Vigo|Osasuna|Rayo Vallecano|Getafe|Espanyol|Alavés|Elche|Levante UD|Málaga CF|Deportivo La Coruña|Racing Santander'],
  it: ['Novara|Alessandria|Pro Vercelli|Livorno|Siena|Lucchese|Pro Patria|Savona|Piacenza|Torres',
    'Spezia|Bari|Pescara|Reggiana|Brescia|Salernitana|Cosenza|Perugia|Triestina|Ternana',
    'Arezzo|Ascoli|Avellino|Benevento|Carrarese|Catanzaro|Cesena|Cremonese|Empoli|Hellas Verona|Juve Stabia|Mantova|Modena|Padova|Palermo|Pisa|Sampdoria|Südtirol|Vicenza|Virtus Entella',
    'Inter|Napoli|Juventus|Milan|Atalanta|Roma|Lazio|Bologna|Fiorentina|Torino|Udinese|Genoa|Parma|Cagliari|Sassuolo|Como|Frosinone|Lecce|Monza|Venezia']
};
// Antal lag i de två högsta serierna, som på riktigt säsongen 2026/27. Övriga nivåer har tio.
const NLAG = { se: { 8: 16, 7: 16 }, en: { 8: 20, 7: 24 }, de: { 8: 18, 7: 18 }, es: { 8: 20, 7: 22 }, it: { 8: 20, 7: 20 } };
// Klubbens stad när den inte syns i namnet
const ORTU = Object.fromEntries('Plymouth Argyle:Plymouth|Sheffield Wednesday:Sheffield|Leyton Orient:London|Notts County:Nottingham|AFC Wimbledon:London|Bromley:London|Barnet:London|Queens Park Rangers:London|West Ham:London|Millwall:London|Charlton Athletic:London|Arsenal:London|Chelsea:London|Tottenham:London|Crystal Palace:London|Fulham:London|Brentford:London|Aston Villa:Birmingham|Everton:Liverpool|Preston North End:Preston|Port Vale:Stoke|Tranmere Rovers:Birkenhead|Alemannia Aachen:Aachen|Rot-Weiß Oberhausen:Oberhausen|Wuppertaler SV:Wuppertal|Fortuna Köln:Köln|Lok Leipzig:Leipzig|Kickers Offenbach:Offenbach|Carl Zeiss Jena:Jena|Chemnitzer FC:Chemnitz|Hessen Kassel:Kassel|Dynamo Dresden:Dresden|Hansa Rostock:Rostock|Arminia Bielefeld:Bielefeld|MSV Duisburg:Duisburg|Rot-Weiss Essen:Essen|Waldhof Mannheim:Mannheim|Preußen Münster:Münster|Erzgebirge Aue:Aue|Schalke 04:Gelsenkirchen|Hertha BSC:Berlin|Fortuna Düsseldorf:Düsseldorf|Karlsruher SC:Karlsruhe|FC St. Pauli:Hamburg|Greuther Fürth:Fürth|Bayern München:München|Bayer Leverkusen:Leverkusen|RB Leipzig:Leipzig|Eintracht Frankfurt:Frankfurt|Borussia Mönchengladbach:Mönchengladbach|Werder Bremen:Bremen|Hamburger SV:Hamburg|Union Berlin:Berlin|TSG Hoffenheim:Sinsheim|Eintracht Braunschweig:Braunschweig|Energie Cottbus:Cottbus|Holstein Kiel:Kiel|Sestao River:Sestao|Real Unión:Irun|Numancia:Soria|Unionistas:Salamanca|Arenas de Getxo:Getxo|Mirandés:Miranda de Ebro|Ponferradina:Ponferrada|Cultural Leonesa:León|Hércules CF:Alicante|Gimnàstic:Tarragona|Sporting Gijón:Gijón|Deportivo La Coruña:La Coruña|Racing Santander:Santander|Levante UD:Valencia|Atlético Madrid:Madrid|Real Betis:Sevilla|Real Sociedad:San Sebastián|Real Sociedad B:San Sebastián|Celta Vigo:Vigo|Celta Fortuna:Vigo|Osasuna:Pamplona|Rayo Vallecano:Madrid|Espanyol:Barcelona|Alavés:Vitoria|FC Andorra:Encamp|CD Eldense:Elda|Mallorca:Palma|Pro Vercelli:Vercelli|Lucchese:Lucca|Pro Patria:Busto Arsizio|Carrarese:Carrara|Virtus Entella:Chiavari|Reggiana:Reggio Emilia|Triestina:Trieste|Ternana:Terni|Spezia:La Spezia|Venezia:Venedig|Cremonese:Cremona|Sampdoria:Genua|Salernitana:Salerno|Inter:Milano|Napoli:Neapel|Juventus:Turin|Milan:Milano|Atalanta:Bergamo|Roma:Rom|Lazio:Rom|Fiorentina:Florens|Torino:Turin|Udinese:Udine|Torres:Sassari|Hellas Verona:Verona|Juve Stabia:Castellammare|Südtirol:Bolzano'.split('|').map(x => x.split(':')));
// Närkes egna lag i de lägsta divisionerna
const NARKE = [
  sp_('Ervalla SK|Axbergs IF|Kilsmo IK|Mullhyttans IF|Vretstorps IF|Fellingsbro GoIF|Finnerödja IF|Fjugesta IF|Lillkyrka IF|Nyckelby IF|Grönbo IF|Grythyttans IF|Järnboås IF|Zinkgruvans IF|Åmmebergs IF|Röfors IF|Svartå IF|Hjortkvarns IF|Ekeby IF|Sannaheds IF|Dalkarlsbergs IF|Nerikes Kils SK|Mosjö SK|Bobby BK|BK Ett Fyra|Öre BoIS|Wedevågs IF|Ställdalens AIK|Kopparberg BK|Bergslagens IF|IF Nerike|IK Ekhagen|Simon SK|GIH Örebro IF|SMÅ IF|Vivalla SK|Östra Almby FK|Chaldea IK|Brickebackens IF|Garphyttans IF|Glanshammars IF'),
  sp_('Hovsta IF|Latorps IF|Östansjö IF|Pålsboda GoIF|Lekebergs IF|Laxå IF|Hidingsta IK|Skyllbergs IK|Sköllersta IF|Yxhults IK|IFK Kumla|IFK Askersund|IFK Hallsberg|IFK Lindesberg|IFK Örebro|Stene IF|Mariebergs IK|Frövi IK|Nora BK|Guldsmedsh.-Stråssa BK|Lillån FK|FK Dardania Örebro|Stora Mellösa-Åsbyviken|Hampetorp-Odensbacken|FC Assyriska Örebro|Svea FF Örebro'),
  sp_('Adolfsbergs IK|Rynninge IK|Örebro Syrianska|IF Eker Örebro|BK Forward|Karlslunds IF|IK Sturehov|FK Bosna 92|Kumla BK|Hällefors AIF|Strömtorps IK|Karlskoga SK')
];
const LOCAL = {
  kff: [['# IF', '# GoIF', '# BK', '# FF', 'IFK #', '# AIK'], 'Nybro|Emmaboda|Torsås|Mönsterås|Borgholm|Färjestaden|Lindsdal|Smedby|Rockneby|Påryd|Högsby|Blomstermåla|Timmernabben|Läckeby|Algutsrum|Köpingsvik|Hagby|Trekanten|Oskarshamn|Västervik'],
  ifk: [['# IF', '# IS', '# BK', '# FF', 'IFK #', '# SK'], 'Lerum|Partille|Mölnlycke|Kungälv|Stenungsund|Ale|Hisingsbacka|Torslanda|Askim|Backa|Kållered|Lindome|Öckerö|Alingsås|Landvetter|Hönö|Kungsbacka|Bohus|Nödinge|Särö'],
  mff: [['# IF', '# BK', '# GIF', '# FF', 'IFK #', '# IK'], 'Arlöv|Burlöv|Staffanstorp|Svedala|Vellinge|Höllviken|Lomma|Bjärred|Oxie|Limhamn|Husie|Bunkeflo|Skanör|Kävlinge|Dalby|Södra Sandby|Eslöv|Höör|Ystad|Sjöbo'],
  nff: [['# Town', '# United', '# Rovers', '# Athletic', '# Colliery', 'AFC #'], 'Arnold|Hucknall|Carlton|Eastwood|Long Eaton|Ilkeston|Mansfield|Newark|Worksop|Retford|Beeston|Matlock|Belper|Alfreton|Bingham|Southwell|Kimberley|Heanor|Ripley|Grantham'],
  nuf: [['# Town', '# United', '# Rovers', '# Colliery', '# Athletic', 'AFC #'], 'Blyth|Whitley Bay|Morpeth|Ashington|Consett|Gateshead|South Shields|Hebburn|Jarrow|Durham|Bishop Auckland|Whickham|Ryton|Hexham|Alnwick|Bedlington|Seaham|Spennymoor|Shildon|Tynemouth'],
  lfc: [['# Town', '# United', '# Rovers', '# Athletic', '# Vics', 'AFC #'], 'Bootle|Crosby|Southport|Formby|Prescot|Runcorn|Widnes|Skelmersdale|Ormskirk|Burscough|Birkenhead|Wallasey|Ellesmere|Warrington|Maghull|Litherland|Kirkby|Huyton|Chorley|Leigh'],
  bvb: [['SV #', 'TSV #', 'TuS #', 'SC #', 'VfL #', 'Westfalia #'], 'Lünen|Herne|Witten|Hagen|Unna|Soest|Hamm|Schwerte|Iserlohn|Kamen|Bergkamen|Castrop|Holzwickede|Hörde|Aplerbeck|Brackel|Werne|Selm|Menden|Hattingen'],
  ath: [['CD #', 'SD #', 'UD #', 'Atlético #', '# FT', '# KE'], 'Basauri|Durango|Gernika|Santurtzi|Portugalete|Leioa|Erandio|Mungia|Bermeo|Balmaseda|Galdakao|Ermua|Zalla|Sondika|Derio|Lekeitio|Ondarroa|Zarautz|Tolosa|Beasain'],
  gen: [['AC #', 'US #', 'ASD #', 'Virtus #', '# Calcio', 'Pro #'], 'Rapallo|Chiavari|Sestri|Recco|Camogli|Lavagna|Imperia|Sanremo|Arenzano|Varazze|Finale|Albenga|Loano|Bogliasco|Voltri|Busalla|Ovada|Alassio|Vado|Sarzana']
};
// Europas lag, i ungefärlig styrkeordning för varje turnering: Conference, Europa, Champions
const EUP = [
  sp_('Fiorentina|West Ham|Villarreal|VfB Stuttgart|Strasbourg|Lens|Gent|Genk|Trabzonspor|AEK Aten|Rapid Wien|Vitória Guimarães|Utrecht|Legia Warszawa|Lech Poznań|Rosenborg|Brøndby|Nordsjælland|Hearts|Aberdeen|Slovan Bratislava|Hajduk Split|Rijeka|Partizan|LASK|Lugano|Servette|Omonia|APOEL|CFR Cluj|Jagiellonia|Viking|Brann|HJK Helsingfors|Shamrock Rovers|Víkingur Reykjavík|KÍ Klaksvík|Hammarby|Djurgården|BK Häcken|IF Elfsborg|Drita|Noah|Dinamo Tbilisi'),
  sp_('Tottenham|Manchester United|Aston Villa|Roma|Lazio|Sevilla|Real Betis|Real Sociedad|RB Leipzig|Eintracht Frankfurt|Lyon|Lille|Nice|Braga|Rangers|Anderlecht|Union Saint-Gilloise|AZ Alkmaar|Twente|Beşiktaş|PAOK|Panathinaikos|Dinamo Zagreb|Sparta Prag|Viktoria Plzeň|Ferencváros|FC Midtjylland|Basel|Sturm Graz|Ludogorets|FCSB|Dynamo Kiev|Molde|Malmö FF|Maccabi Tel Aviv|Go Ahead Eagles|Rennes|Famalicão'),
  sp_('Real Madrid|Paris Saint-Germain|Bayern München|Manchester City|Arsenal|Liverpool|Barcelona|Inter|Atlético Madrid|Chelsea|Borussia Dortmund|Bayer Leverkusen|Napoli|Juventus|Milan|Atalanta|Sporting Lissabon|Benfica|Porto|PSV Eindhoven|Ajax|Feyenoord|Marseille|Monaco|Galatasaray|Fenerbahçe|Club Brugge|Celtic|Olympiakos|Slavia Prag|Röda Stjärnan|Shakhtar Donetsk|FC Köpenhamn|Red Bull Salzburg|Bodø/Glimt|Young Boys|Qarabağ|Pafos|Kairat Almaty')
];
const TCOL = ['#1d57b8', '#0d7a4a', '#e0a800', '#7a1f3d', '#5b3a99', '#d85a1a', '#1a8c93', '#c4242e', '#f2f2ee', '#23303d', '#6cb6e6', '#8a5a2b'];

// Uppställningar: rader från backlinje till anfall, [backar, mittfältare, anfallare], egna lägen, motståndarens lägen
const FORMS = {
  '442': { n: '4-4-2', r: [4, 4, 2], s: [4, 4, 2], a: 1, d: 1, t: 'Balans i alla lagdelar.' },
  '433': { n: '4-3-3', r: [4, 3, 3], s: [4, 3, 3], a: 1.1, d: 1.08, t: 'Tre anfallare ger fler lägen, men tunnare mittfält.' },
  '4231': { n: '4-2-3-1', r: [4, 2, 3, 1], s: [4, 5, 1], a: .97, d: .96, t: 'Starkt mittfält bakom en ensam anfallare.' },
  '352': { n: '3-5-2', r: [3, 5, 2], s: [3, 5, 2], a: 1.06, d: 1.08, t: 'Äger mittplan, men lämnar ytor bakåt.' },
  '343': { n: '3-4-3', r: [3, 4, 3], s: [3, 4, 3], a: 1.18, d: 1.2, t: 'Full fart framåt. Det blir mål åt båda håll.' },
  '532': { n: '5-3-2', r: [5, 3, 2], s: [5, 3, 2], a: .92, d: .87, t: 'Tätt bakåt och farliga kontringar.' },
  '451': { n: '4-5-1', r: [4, 5, 1], s: [4, 5, 1], a: .92, d: .91, t: 'Håller ihop laget. Bra på bortaplan.' },
  '541': { n: '5-4-1', r: [5, 4, 1], s: [5, 4, 1], a: .8, d: .76, t: 'Parkera bussen när motståndet är för bra.' }
};
// Exakta positioner, bakifrån och från vänster till höger
const FSP = Object.fromEntries(Object.entries({
  '442': 'VB MB MB HB VM CM CM HM ST ST', '433': 'VB MB MB HB CM CDM CM VY ST HY', '4231': 'VB MB MB HB CDM CDM VY CAM HY ST', '352': 'MB MB MB VM CM CDM CM HM ST ST',
  '343': 'MB MB MB VM CM CM HM VY ST HY', '532': 'VB MB MB MB HB CM CDM CM ST ST', '451': 'VB MB MB HB VM CM CDM CM HM ST', '541': 'VB MB MB MB HB VM CM CM HM ST'
}).map(([k, v]) => [k, ['MV', ...v.split(' ')]]));
const formPos = k => { const r = FORMS[k].r, o = [[0, .03]]; r.forEach((c, j) => { const w = [0, 0, .56, 1.1, 1.52, 1.64][c]; for (let i = 0; i < c; i++) o.push([c > 1 ? -w / 2 + i * w / (c - 1) : 0, .2 + j * .54 / (r.length - 1) + (c > 3 && (!i || i === c - 1) ? .04 : 0)]); }); return o; };

// Derbyn: hela lagnamn eller orter som ingår i namnet. DNAMN ger de kända mötena sitt namn.
const DERBY = {
  osk: 'Degerfors IF|Axbergs IF|Brickebackens IF|BK Ett Fyra|Hovsta IF|IFK Örebro|Adolfsbergs IK|Rynninge IK|Örebro Syrianska|IF Eker Örebro|BK Forward|Karlslunds IF',
  kff: 'Östers IF|IFK Värnamo|Jönköpings Södra|Åtvidabergs FF|Nybro|Lindsdal|Smedby|Oskarshamn', ifk: 'GAIS|Örgryte IS|BK Häcken|Qviding FIF|Utsiktens BK|Backa|Torslanda|Askim',
  mff: 'Helsingborgs IF|Landskrona BoIS|Trelleborgs FF|Lunds BK|FC Rosengård|Limhamn|Husie|Oxie', nff: 'Derby County|Leicester City|Notts County|Arnold|Carlton|Beeston',
  nuf: 'Sunderland|Middlesbrough|Gateshead|South Shields|Whitley Bay', lfc: 'Everton|Manchester United|Tranmere Rovers|Bootle|Birkenhead|Kirkby',
  bvb: 'Schalke 04|VfL Bochum|MSV Duisburg|Rot-Weiss Essen|Lünen|Hörde|Aplerbeck|Brackel', ath: 'Real Sociedad|SD Eibar|Barakaldo CF|Sestao River|SD Amorebieta|Basauri|Leioa|Portugalete',
  gen: 'Sampdoria|Spezia|Virtus Entella|Savona|Sestri|Voltri|Rapallo'
};
const DNAMN = { osk: { 'Degerfors IF': 'Länsderby' }, kff: { 'Östers IF': 'Smålandsderby', 'IFK Värnamo': 'Smålandsderby' }, ifk: { GAIS: 'Göteborgsderby', 'Örgryte IS': 'Göteborgsderby', 'BK Häcken': 'Göteborgsderby' }, mff: { 'Helsingborgs IF': 'Skånederby', 'Landskrona BoIS': 'Skånederby', 'Trelleborgs FF': 'Skånederby' }, nff: { 'Derby County': 'East Midlands-derby', 'Leicester City': 'East Midlands-derby', 'Notts County': 'Nottinghamderby' }, nuf: { Sunderland: 'Tyne–Wear-derby' }, lfc: { Everton: 'Merseysidederby' }, bvb: { 'Schalke 04': 'Revierderby' }, ath: { 'Real Sociedad': 'Baskiskt derby' }, gen: { Sampdoria: 'Genuaderby' } };
const NAT_ALL = new Set(Object.values(NAT).flat().flatMap(sp_));
