// Tröjsponsorer med lokal förankring. Alla företag är påhittade.
// Division 7-4: från orten. Division 3-Ettan: mest från distriktet. Superettan och uppåt: distriktets stora bolag, ett lokalt och ett rikstäckande.
const gen_ = o => /[sxz]$/i.test(o) ? o : o + 's';
const SPO_L = [o => `${gen_(o)} Bageri`, o => `Rörfirman i ${o}`, o => `${gen_(o)} El`, o => `Bilverkstan i ${o}`, o => `Lanthandeln i ${o}`, o => `${gen_(o)} Bygg`, o => `Åkeriet i ${o}`, o => `${gen_(o)} Måleri`, o => `Blomsterboden i ${o}`, o => `${gen_(o)} Pizzeria`, o => `Frisören i ${o}`, o => `${gen_(o)} Maskin & Gräv`];
const SPO_LB = [o => `${gen_(o)} Fastigheter`, o => `${gen_(o)} Sparkassa`, o => `Stadshotellet i ${o}`, o => `${gen_(o)} Industrihus`];
// distriktets mindre / distriktets stora
const SPO_D = {
  'Blekinge': 'Skärgårdsrökeriet|Eklövets Trädgård|Blekinge Granit|Lerbergs Båtvarv/Blekingebanken|Kustkraft Sydost|Örlogsstadens Marin', 'Bohuslän-Dalsland': 'Bohusräkan|Granitkustens Sten|Dalslands Kanotcenter|Klippans Båtvarv/Bohusbanken|Västkustens Hav|Dalslands Energi & Skog',
  'Dalarna': 'Falurödans Färg|Siljans Knäcke|Dalahästens Snickeri|Kurbits Kök/Dalabanken|Koppartrakten Energi|Masarnas Buss', 'Gotland': 'Raukarnas Rökeri|Gutelamm|Kalkstenshuset|Ringmurens Cafékedja/Gotlandsbanken|Östersjövind|Gute Färjelinje',
  'Gästrikland': 'Hamnens Kafferosteri|Bruksortens Smide|Gästrike Trävaror|Bocken Bygg/Gästrikebanken|Järnrikets Stål|Dalälven Kraft', 'Göteborg': 'Räkmackan & Co|Älvstrandens Plåt|Spårvägskiosken|Hisings Måleri/Göta Älv-banken|Västhamnen Logistik|Kustens Mobil',
  'Halland': 'Hallandskustens Glass|Laxåns Fiskrökeri|Ätrans Trädgård|Sandstrandens Camping/Hallandsbanken|Kattegatt Vind|Laxkusten Livs', 'Hälsingland': 'Hälsingegårdens Timmer|Linblommans Väveri|Dellens Fisk|Bandybyns Sport/Hälsingebanken|Ljusnan Energi|Hälsinge Skog',
  'Jämtland-Härjedalen': 'Fjällgetens Mejeri|Storsjöodjurets Glass|Härjedalens Skidor|Fjällvägens Buss/Jämtebanken|Storsjö Kraft|Fjällräddningens Kläder', 'Medelpad': 'Medelpads Sågverk|Drakstadens Plåt|Indalsälvens Fiske|Norra Bergets Kök/Medelpadsbanken|Ljungan Energi|Drakstaden Massa',
  'Norrbotten': 'Kalixrommens Fisk|Midnattssolens El|Tornedalens Bröd|Norrbottens Snöskoter/Norrbottensbanken|Malmfältens Kraft|Polcirkelns Mobil', 'Skåne': 'Spettekakans Bageri|Österlens Äppelmust|Slättens Lantmaskiner|Skånska Korsvirket Bygg/Skånebanken|Öresund Energi|Rapsfältets Olja',
  'Småland': 'Glasrikets Hytta|Snickarnas Möbler|Ostkakans Konditori|Småländska Gärdsgården/Smålandsbanken|Glasriket Energi|Gnosjöandans Verktyg', 'Stockholm': 'Skärgårdsbåtarnas Varv|Söders Kaffebar|Förortens Bygg|Roslagens Rör/Mälarbanken|Skärgårdslinjen|Huvudstadens Mobil',
  'Södermanland': 'Sörmlandsleden Sport|Båvens Fisk|Slottens Trädgårdar|Hjälmarens Såg/Sörmlandsbanken|Smedstadens Stål|Sörmlands Kraft', 'Uppland': 'Vallonsmederna|Upplandsslättens Kvarn|Fyrisåns Cykel|Roslagens Färg/Upplandsbanken|Fyris Energi|Runstenens Försäkring',
  'Värmland': 'Klarälvens Timmer|Frykdalens Bröd|Värmskogs Rör|Finnskogens Vilt/Värmlandsbanken|Klarälven Kraft|Vänerns Papper', 'Västerbotten': 'Västerbottens Tunnbröd|Björkarnas El|Guldstadens Smide|Kustlandets Åkeri/Västerbottensbanken|Umeälven Kraft|Guldriket Gruvor',
  'Västergötland': 'Kinnekulles Sten|Knallarnas Tyg|Trandansens Kök|Falbygdens Osthandel/Västgötabanken|Göta Kanal-kraft|Knallebygden Textil', 'Västmanland': 'Mälarhamnens Båt|Sala Silversmide|Bergslagens Hytta|Gurkstadens Kryddor/Västmanlandsbanken|Svartån Elektro|Mälardalens Robot',
  'Ångermanland': 'Höga Kustens Bryggeri|Surströmmingsboden|Ådalens Trä|Skulebergets Sport/Ångermanlandsbanken|Höga Kusten-kraft|Nolaskogs Papper', 'Örebro län': 'Närkes Rör|Hjälmarens Fisk|Kilsbergens Vatten|Slättens El/Närkebanken|Skostadens Skor|Svampen Energi',
  'Östergötland': 'Göta Kanal-caféet|Östgötaslättens Kvarn|Flygstadens Verkstad|Kolmårdens Marmor/Östgötabanken|Strömmens Kraft|Vätterns Glass'
};
// Några klubbar har platser runt knuten som sponsorer
const SPO_K = {
  'Axbergs IF': 'Dylta Färg & Puts|Kvinnersta Trädgård|Axbergs Lantbruk|Ölmbrotorps Bygg|Lillåns Bilservice|Järleåns Såg', 'Gillberga/Lista IF': 'Listaslättens Maskin|Biby Timmer|Hyndevads Fiske|Gillbergas Gårdsbutik|Hedlandets Kalk & Sten|Rekarnes El',
  'Örebro SK': 'Svartåns Bageri|Kilsbergens Vatten|Slottsstadens Bygg|Eyravallens Korv|Närkes Rör|Södertulls Sport'
};
const SPO_R = ['Aurora Mobil', 'Meridian Air', 'Vega Energi', 'Trygghus', 'Nordfrakt'], SPO_U = {
  en: [[o => `${o} Bakery`, o => `${o} Plumbing & Sons`, o => `The ${o} Arms`, o => `${o} Taxis`], ['Three Rivers Ale', 'Pennine Motors', 'Harbour Fish & Chips', 'Oakfield Homes'], ['Albion Mobile', 'Crown & Anchor Bank', 'Britannic Air', 'Channel Energy']],
  de: [[o => `Bäckerei ${o}`, o => `Autohaus ${o}`, o => `Metzgerei ${o}`, o => `Elektro ${o}`], ['Schwarzwald Uhren', 'Brauhaus Adler', 'Nordsee Fisch', 'Rheintal Logistik'], ['Adler Mobil', 'Rheinbank', 'Blitz Energie', 'Alpen Automobile']],
  es: [[o => `Panadería ${o}`, o => `Talleres ${o}`, o => `Bodega ${o}`, o => `Ferretería ${o}`], ['Aceites del Sur', 'Cerámica Azul', 'Bodegas del Río', 'Frutas del Sol'], ['Banco del Sol', 'Aire Ibérico', 'Costa Energía', 'Luna Móvil']],
  xx: [[o => `Bageriet i ${o}`, o => `Rörfirman i ${o}`, o => `Bilverkstan i ${o}`, o => `${gen_(o)} El`], ['Tre Broar Bryggeri', 'Bergslagret Bygg', 'Fjordens Fisk', 'Gamla Hamnens Åkeri', 'Solgårdens Livs'], ['Kontinent Mobil', 'Europabanken', 'Polstjärnan Air', 'Vindros Energi', 'Merkur Försäkring']],
  it: [[o => `Panificio ${o}`, o => `Officina ${o}`, o => `Caffè ${o}`, o => `Edilizia ${o}`], ['Pastificio Aurora', 'Marmi del Nord', 'Oleificio Collina', 'Vespaio Moto'], ['Banca del Po', 'Aria Italica', 'Vulcano Energia', 'Stella Mobile']]
};
const bas14 = { newSeason: G.newSeason, migrate: G.migrate };
Object.assign(G, {
  // Tre olika namn för klubben på den här nivån
  spNamn() {
    const c = G.club, t = G.S.tier, k = RID[c.id] || {}, o = (c.city || k.o || '').split(',')[0].trim(), ok = /^[A-ZÅÄÖ][a-zåäöéü]/.test(o) && o.length < 17 && !/ (UF|IF|FF)$|Allmänna/.test(o);
    let L, D, B, Rk; if (c.c === 'se') { const [d, b] = (SPO_D[k.r] || SPO_D['Örebro län']).split('/').map(x => x.split('|')); L = SPO_K[c.n] ? SPO_K[c.n].split('|') : ok ? SPO_L.map(f => f(o)) : d; D = d; B = b; Rk = SPO_R; }
    else { const U = SPO_U[c.c] || SPO_U.xx; L = U[0].map(f => f(o || c.s)); D = U[1]; B = U[2]; Rk = U[2]; }
    if (t > 6 && c.c === 'se' && !SPO_K[c.n] && ok) L = SPO_LB.map(f => f(o)); const v = t < 4 ? [L, L, L, D] : t < 7 ? [L, D, D, B] : [B, B, L, Rk], ut = []; for (const a of v) { const x = shuf(a).find(n => !ut.includes(n)); if (x && ut.length < 3) ut.push(x); } return shuf(ut);
  },
  newSeason() { const r = bas14.newSeason(), n = G.spNamn(); G.S.so.forEach((o, i) => { if (n[i]) o.n = n[i]; }); G.S.spl = 1; return r; },
  // Pågående sparningar får lokala namn på avtalen de redan har
  migrate() { const r = bas14.migrate(), S = G.S; if (!S.spl) { const n = G.spNamn(), g = SPONS.flat(); (S.so || []).forEach((o, i) => { if (g.includes(o.n) && n[i]) { if (S.sp && S.sp.n === o.n) S.sp.n = n[i]; o.n = n[i]; } }); if (S.sp && g.includes(S.sp.n)) S.sp.n = n[0]; S.spl = 1; } return r; }
});
