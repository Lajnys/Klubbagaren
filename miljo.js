// Landskapet runt klubben: land, landsdel och storlek på orten avgör mark, hus, träd och horisont.
const ORD_ = s => new Set(s.split('|'));
const MSTOR = ORD_('Stockholm|Göteborg|Malmö|Solna|Bromma|Södermalm|Sundbyberg|Enskede|Aspudden|Råsunda|Limhamn|London|Manchester|Liverpool|Birmingham|Leeds|Newcastle|Sheffield|Nottingham|Bristol|Berlin|Hamburg|München|Köln|Frankfurt|Stuttgart|Düsseldorf|Dortmund|Essen|Leipzig|Bremen|Dresden|Hannover|Nürnberg|Duisburg|Madrid|Barcelona|Valencia|Sevilla|Zaragoza|Málaga|Murcia|Palma|Las Palmas|Bilbao|Alicante|Córdoba|Valladolid|Rom|Milano|Neapel|Turin|Palermo|Genua|Bologna|Florens|Bari|Verona');
const MSTAD = ORD_('Uppsala|Västerås|Örebro|Linköping|Helsingborg|Jönköping|Norrköping|Lund|Umeå|Gävle|Borås|Södertälje|Eskilstuna|Halmstad|Växjö|Karlstad|Sundsvall|Östersund|Trollhättan|Luleå|Borlänge|Falun|Kalmar|Kristianstad|Karlskrona|Skövde|Skellefteå|Uddevalla|Varberg|Nyköping|Landskrona|Motala|Trelleborg|Örnsköldsvik|Karlskoga|Lidköping|Sandviken|Alingsås|Piteå|Visby|Ängelholm|Kungsbacka|Katrineholm|Enköping|Köping|Täby|Sollentuna|Järfälla|Haninge|Nacka|Botkyrka|Lidingö|Tyresö|Danderyd|Huskvarna|Karlslund|Adolfsberg|Almby|Rynninge|Marieberg|Farsta|Fittja|Norsborg|Hudiksvall|Härnösand|Vänersborg|Falkenberg|Oskarshamn|Mölndal|Upplands Väsby|Märsta|Falköping|Hässleholm|Kristinehamn|Ystad|Karlshamn|Nässjö');
const MBY = ORD_('Spiesen-Elversberg|Elversberg|Sinsheim|Heidenheim|Aue|Meppen|Encamp|Villarreal|Eibar|Elda|Miranda de Ebro|Ponferrada|Soria|Teruel|Zamora|Amorebieta|Frosinone|Empoli|Chiavari|Sassuolo|Carrara|Arezzo|Siena|Fleetwood|Accrington|Burton|Crawley');
const NORRL = ORD_('Norrbotten|Västerbotten|Ångermanland|Medelpad|Jämtland-Härjedalen|Hälsingland|Dalarna|Gästrikland'), SYDS = ORD_('Skåne|Blekinge|Halland|Gotland'), ALP = ORD_('Bergamo|Milano|Turin|Como|Monza|Udine|Verona|Vicenza|Bolzano|Brescia|Novara|Vercelli|Trieste|Busto Arsizio|Padova'), GRSP = ORD_('Bilbao|San Sebastián|Santander|La Coruña|Vigo|Oviedo|Gijón|Eibar|Vitoria|Pamplona|Getxo|Sestao|Barakaldo|Irun|Lugo|Avilés|Pontevedra|Encamp|Amorebieta');
const miljo = c => {
  const o = RID[c.id]?.o || c.city, s = MSTOR.has(o) ? 'stor' : MSTAD.has(o) ? 'stad' : c.c === 'se' || MBY.has(o) ? 'by' : 'stad';
  const z = c.c === 'se' ? (NORRL.has(c.reg) ? 'norr' : SYDS.has(c.reg) ? 'syd' : '') : c.c === 'it' ? (ALP.has(o) ? 'alp' : '') : c.c === 'es' ? (GRSP.has(o) ? 'norr' : '') : '';
  const u = c.n === 'Gillberga/Lista IF' ? 'gl' : ''; return { c: c.c, s, z, u, k: c.c + s + z + u };
};
// g: gräs, f: fält, v: väggar, r: tak, w: fönster, h: berg, sn: snötoppar, tr: [form 0 löv 1 gran 2 pinje, färger, bredd, höjd, vikt], fog: dis
const MIL = {
  se: { g: '#86b552', f: ['#d9c45e', '#9cc25c', '#a7c765', '#d3bd5a'], v: ['#a3392c', '#a3392c', '#e8d08a', '#f2efe6', '#a3392c'], r: ['#4c4f57', '#8c4a3a', '#5a4a42'], bv: ['#e3c58b', '#d9a878', '#c97f5e', '#e9e2d2', '#cdbf9d'], w: '#4d6675', h: ['#5f8f6b', '#6d9b78'], hh: 1, tr: [[0, ['#4f8a3c', '#639c43', '#3f7a3b', '#7aaa48'], 1, 1, 6], [1, ['#2f6b3a', '#3a7743'], 1, 1, 4]], fog: [.80, .89, .93] },
  senorr: { g: '#7ba651', f: ['#93b45a', '#a3b765', '#8aa94f', '#b7b66a'], v: ['#a3392c', '#a3392c', '#8d2f25', '#d9c08a'], h: ['#6f8f96', '#7f9ea6', '#5f7f86'], hh: 1.9, sn: 1, tr: [[1, ['#23573a', '#2c6341', '#356f45'], .95, 1.25, 9], [0, ['#9bbd5a', '#86ad4c'], .7, 1.2, 2]], fog: [.79, .87, .94] },
  sesyd: { g: '#93bb50', f: ['#f0d23c', '#e2c64a', '#a5c95a', '#f0d23c', '#c9b865'], v: ['#f2efe6', '#a5523d', '#e9dcc0', '#f2efe6', '#b0563c'], r: ['#a8492f', '#8c4a3a', '#b58a4a'], bv: ['#b0563c', '#c97f5e', '#e3c58b', '#a5523d'], h: ['#8fb56a', '#9cc074'], hh: .45, tr: [[0, ['#5a963f', '#6fa548', '#86b552'], 1.05, 1, 1]] },
  en: { g: '#7fb24c', f: ['#8fbf55', '#a2c862', '#7aab49', '#b5c86a'], v: ['#a5523d', '#b0654a', '#8f4636', '#c9b48c', '#a5523d'], r: ['#4c4f57', '#5b5650', '#6b4a40'], bv: ['#a5523d', '#8f4636', '#c0785a', '#d8c9a8', '#b0654a'], w: '#e8edf0', h: ['#7ba65e', '#8ab36a', '#6c9854'], hh: .6, tr: [[0, ['#3f7a3b', '#4f8a3c', '#5a8f3f'], 1.25, .95, 1]], fog: [.81, .86, .88] },
  de: { g: '#82b04e', f: ['#cfc25c', '#a4c25a', '#8fb552', '#ded06e'], v: ['#f4efe2', '#f4efe2', '#efe0bd', '#e6d3b0'], r: ['#b5532f', '#a3482c', '#8c4a3a'], bv: ['#efe0bd', '#e2c9a0', '#d8dcd8', '#e8b98c', '#cfd8c4'], w: '#53687a', h: ['#3f6b48', '#4b7a54', '#365f40'], hh: 1.05, tr: [[1, ['#2b5f39', '#33693f'], 1.05, 1.15, 5], [0, ['#4a8339', '#5f9644'], 1.05, 1.05, 5]] },
  es: { g: '#c2b463', f: ['#dcc276', '#cfae62', '#b9a552', '#e3cd8a'], v: ['#fbf8ef', '#fbf8ef', '#f3e3c0', '#f6efe0'], r: ['#c4774a', '#b8683e', '#cf8a5a'], bv: ['#f3e3c0', '#e8c08a', '#dba06c', '#f6efe0', '#e2b27a'], w: '#7a5a44', h: ['#b08a5e', '#a37c52', '#c09a6c'], hh: 1.35, tr: [[0, ['#8a9a5e', '#7d8f55', '#97a56c'], .7, .7, 6], [2, ['#5f8a3c', '#6b9444'], 1, 1.1, 3], [1, ['#3d6b3a'], .38, 1.45, 1]], fog: [.93, .90, .82] },
  esnorr: { g: '#7fb04e', f: ['#93bb57', '#a5c562', '#87b04c'], v: ['#fbf8ef', '#e9dfc6', '#c9b48c'], bv: ['#e8d9b8', '#d8b48a', '#f3e3c0', '#c9a27a'], w: '#4f6a5a', h: ['#5f8f5e', '#6d9b68', '#7f8f86'], hh: 1.4, tr: [[0, ['#4a8339', '#5a9440'], 1.05, 1, 3], [1, ['#33693f'], 1, 1.1, 1]], fog: [.82, .88, .90] },
  it: { g: '#a5b556', f: ['#cdbb5e', '#b3b257', '#d8c46c', '#9dae50'], v: ['#e6b878', '#f3e6c8', '#efd9a8', '#d9975c'], r: ['#a8553a', '#a8532f', '#c2714a'], bv: ['#e6b878', '#f3e6c8', '#efd9a8', '#e8c9a0', '#d9975c'], w: '#4f6b52', h: ['#8a9a58', '#97a663', '#7d8f55'], hh: .85, tr: [[1, ['#2f5a34', '#35633a'], .34, 1.6, 5], [2, ['#4f7f3a', '#5a8a40'], 1.1, 1.15, 3], [0, ['#8a9a5e', '#6f9146'], .75, .75, 4]], fog: [.90, .90, .85] },
  italp: { g: '#8fb352', f: ['#b9c25a', '#9dba55', '#cfc666'], h: ['#8a939c', '#7d8890', '#98a1a8'], hh: 2.1, sn: 1, tr: [[1, ['#2f5a34'], .36, 1.6, 3], [0, ['#5a8f3f', '#6b9c48'], 1, 1, 5], [1, ['#2b5f39'], 1, 1.2, 2]], fog: [.84, .89, .92] }
};
const EGEN = {}; // egna inslag i landskapet för enskilda klubbar
const milP = m => ({ ...MIL.se, ...MIL[m.c], ...(MIL[m.c + m.z] || {}) });
// Åns mitt. Inget annat än broar får ligga närmare än fem och en halv.
const anZ = x => 38 + Math.sin((x + 125) / 20) * 3;
function landGeo(m) {
  const g = new Geo(), p = milP(m), occ = [], nej = [], fix = [], skog = [], stor = m.s === 'stor', by = m.s === 'by', torr = m.c === 'es' && !m.z;
  let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647, pk = a => a[rnd() * a.length | 0];
  const GRUS = torr ? '#e2cfa0' : m.c === 'it' ? '#dccaa0' : '#cdb890', ASF = '#8b8f96', TROT = stor ? '#c3c4bf' : '#c6c8bc', TOMT = torr ? '#cbbf78' : m.c === 'it' ? '#b3c266' : '#98c45f';
  const yta = (x, z, w, d, c, h = .03) => g.box(x, 0, z, w, h, d, c), zon = (x, z, w, d) => nej.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]);
  g.box(0, -1, 0, 1600, 1, 1600, p.g); if (stor) { yta(0, -6, 81, 67, '#bfc1b9', .012); zon(0, -6, 81, 67); }
  // ---- Vägar. Grusvägar på landet, gator med trottoar i städerna ----
  const vag = (P, w = 1.3, c = GRUS) => { for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [x, z] = P[i], l = Math.hypot(x - a, z - b), ux = (x - a) / l * w * .3, uz = (z - b) / l * w * .3; g.beam([a - ux, .03, b - uz], [x + ux, .03, z + uz], w, c, .05); const n = Math.ceil(l / 1.5); for (let k = 0; k <= n; k++) occ.push([a + (x - a) * k / n, b + (z - b) * k / n, w * .5 + .2]); } };
  const gata = (x, z, w, d) => { const v = d > w; yta(x, z, v ? w + 1.5 : w, v ? d : d + 1.5, TROT, .035); yta(x, z, w, d, ASF, .055); zon(x, z, w + 1.6, d + 1.6); };
  const road = (x, z, w, d) => { g.box(x, .02, z, w, .05, d, ASF); const v = d > w, n = Math.floor((v ? d : w) / 3); for (let i = 0; i < n; i++) v ? g.box(x, .07, z - d / 2 + 1.5 + i * 3, .1, .01, 1.2, WHITE) : g.box(x - w / 2 + 1.5 + i * 3, .07, z, 1.2, .01, .1, WHITE); };
  // ---- Ån och marken kring arenan ----
  g.kind = 1; for (let i = -67; i < 93; i++) { const x = -125 + i * 10; g.beam([x - .5, .02, anZ(x)], [x + 10.5, .02, anZ(x + 10)], 11, WATER, .06); } g.kind = 0;
  if (!by) { for (const s of [-1, 1]) { yta(s * 24.6, 2, 4, 51, TROT, .03); } for (const [z, w] of [[-22, 53], [26.4, 53], [-39, 84]]) yta(0, z, w, 4, TROT, .03); }
  road(-24.6, 2, 2.2, 49); road(24.6, 2, 2.2, 49); road(0, -22, 51.4, 2.2); road(0, 26.4, 51.4, 2.2); road(0, -39, by ? 80 : 84, 2.2); road(24.6, -30.5, 2.2, 15); road(-24.6, -30.5, 2.2, 15);
  g.box(0, .05, 38, 3, .5, 14, STONE); g.box(0, .02, 57, 2.2, .05, 25, ASF); g.box(0, .02, 29.5, 2.2, .05, 5, ASF); for (const x of [-1.5, 1.5]) g.box(x, .5, 38, .2, .5, 14, WHITE);
  g.box(0, .01, 0, 27, .04, 31, '#d2cbb9'); if (!stor) for (const x of [-18, 18]) g.box(x, .01, 0, 9.4, .035, 32, torr ? '#d0c27c' : '#b7c97e'); g.box(0, .01, 20.5, 27, .036, 8, stor ? '#cfcabb' : torr ? '#d6c78c' : '#c6c9a0');
  // ---- Horisonten ----
  const berg = (x, z, b, h, c, n = 9) => { g.cyl(x, -1, z, b, b * .16, h, c, n); if (p.sn && h > 15) g.cyl(x, h * .66 - 1, z, b * .445, b * .155, h * .345, '#f3f7f9', n); };
  // Långt bort: kullar runt horisonten och skogsdungar på fälten, syns när man zoomar ut
  for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, r = 430 + i * 37 % 5 * 16, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(z - anZ(x)) > 75) g.cyl(x, -1, z, 58 + i * 11 % 4 * 9, 12, 14 + i * 7 % 5 * 5, p.h[i % p.h.length], 9); }
  for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 150 + i * 5.2, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(z - anZ(x)) < 16 || z < -90 && Math.abs(x) < 150) continue; for (let j = 0; j < 7; j++) { const q = j * 2.4 + i, u = 1.5 + j * 1.1; g.sph(x + Math.cos(q) * u, 1.6, z + Math.sin(q) * u, 2 + j % 3 * .5, (i + j) % 2 ? '#5a963f' : '#4c8638', 1, 5); } }
  for (let i = 0; i < 17; i++) berg(-120 + i * 15, -112 - (i * 7 % 5) * 4, 17 + (i * 5 % 4) * 4, (10 + (i * 11 % 6) * 2.6) * p.hh, p.h[i % p.h.length], m.c === 'es' ? 6 : 9);
  // ---- Småhus: långsidan med dörren mot vägen, stig fram till grinden ----
  const W = m.c === 'se' || m.c === 'en' ? '#f7f4ea' : p.w;
  const hus = (x, z, a, f = 1, o = {}) => {
    const c = o.c || pk(p.v), t = o.t || pk(p.r), s = o.s || 1, w = 2.3 * s, d = 3.4 * s, h = (m.c === 'es' ? 1.7 : m.c === 'de' ? 1.75 : 1.6) * s, C = Math.cos(a), S = Math.sin(a), P = (u, v) => [x + u * C + v * S, z - u * S + v * C], B = (u, y, v, bw, bh, bd, k) => { const [X, Z] = P(u, v); g.box(X, y, Z, bw, bh, bd, k, a); };
    occ.push([x, z, 2.4 * s]); B(0, 0, 0, w, h, d, c); const platt = torr && rnd() < .5;
    if (platt) { B(0, h, 0, w + .12, .16, d + .12, c); B(-f * w * .2, h, d * .2, w * .55, h * .6, d * .45, c); } else g.gable(x, h, z, w * 1.18, w * (m.c === 'de' ? .8 : m.c === 'it' || m.c === 'es' ? .3 : .52), d * 1.07, t, a, c);
    const fr = m.c === 'se' || m.c === 'en'; for (const q of [-1, 1]) for (const v of [-.32, .32]) { B(q * w / 2, h * .38, v * d, .08, h * .34, .56 * s, W); if (fr) B(q * (w / 2 + .02), h * .43, v * d, .08, h * .24, .38 * s, '#4d6675'); }
    for (const q of [-1, 1]) { B(0, h * .38, q * d / 2, .6 * s, h * .34, .08, W); if (fr) B(0, h * .43, q * (d / 2 + .02), .42 * s, h * .24, .08, '#4d6675'); }
    B(f * w / 2, 0, 0, .1, h * .62, .5 * s, m.c === 'se' ? '#3f5f4a' : m.c === 'en' ? '#24406e' : '#6b4a32'); if (!platt) B(-f * w * .2, h + .2, -d * .22, .34, w * .5, .34, m.c === 'en' ? '#7a3f30' : '#8e5a48');
    if (m.c === 'se') for (const u of [-1, 1]) for (const v of [-1, 1]) B(u * w / 2, 0, v * d / 2, .13, h, .13, '#f7f4ea'); if (m.c === 'de') for (const v of [-1, 1]) { for (const u of [-.34, .34]) B(u * w, 0, v * (d / 2 + .02), .1, h, .05, '#5b4030'); B(0, h * .8, v * (d / 2 + .02), w, .1, .05, '#5b4030'); }
    if (o.stig) { const [X, Z] = P(f * (w / 2 + o.stig / 2), 0); g.box(X, .03, Z, o.stig, .035, .55, by ? GRUS : TROT, a); }
  };
  const tomt = (x, z, a, f, stig, o = {}) => { // hus med egen gräsmatta, häck på baksidan och ett träd
    const C = Math.cos(a), S = Math.sin(a), P = (u, v) => [x + u * C + v * S, z - u * S + v * C], u0 = -f * .2; { const [X, Z] = P(u0, 0); g.box(X, 0, Z, 5.4, .025, 5.6, TOMT, a); }
    const hk = m.c === 'es' || m.c === 'it' ? '#e6d6b4' : m.c === 'se' && by ? '#f2efe6' : '#4b7d3a', hh = m.c === 'se' && by ? .32 : .5, hb = m.c === 'se' && by ? .08 : .3; for (const v of [-1, 1]) { const [X, Z] = P(u0, v * 2.8); g.box(X, 0, Z, 5.4, hh, hb, hk, a); } { const [X, Z] = P(u0 - f * 2.7, 0); g.box(X, 0, Z, hb, hh, 5.7, hk, a); }
    hus(x, z, a, f, { ...o, stig }); const [X, Z] = P(-f * 2, rnd() < .5 ? 2 : -2); fix.push([X, Z, .55 + rnd() * .2]);
  };
  const lada = (x, z, a, f) => { const c = m.c === 'se' ? '#a3392c' : m.c === 'es' || m.c === 'it' ? '#e0c79a' : m.c === 'de' ? '#8a5f42' : '#7d6a56', C = Math.cos(a), S = Math.sin(a); occ.push([x, z, 4]); g.box(x, 0, z, 3.4, 2.1, 6.4, c, a); g.gable(x, 2.1, z, 3.8, 1.7, 6.8, m.c === 'se' ? '#5b5f63' : p.r[0], a, c); g.box(x + f * 1.72 * C, 0, z - f * 1.72 * S, .08, 1.7, 1.9, m.c === 'se' ? '#f7f4ea' : '#5b4632', a); g.box(x + f * 1.75 * C, .1, z - f * 1.75 * S, .08, 1.45, 1.6, m.c === 'se' ? '#7f2a20' : '#6e553c', a); };
  // Gård: grusplan i mitten, bostadshus och två lador runt om
  const gard = (x, z, s) => { g.box(x, .02, z, 8.4, .03, 8, GRUS); occ.push([x, z, 6.4]); hus(x, z - 6, Math.PI / 2, -1, { s: 1.25, c: m.c === 'se' ? '#e8d08a' : undefined }); lada(x + s * 6.3, z, 0, -s); lada(x, z + 6, Math.PI / 2, 1); if (m.c !== 'es' && m.c !== 'it') for (const q of [0, 2.1]) { g.cyl(x + s * 5.6, 0, z + 5.4 + q, .9, .9, 4.4, '#c4c9cc', 12); g.cyl(x + s * 5.6, 4.4, z + 5.4 + q, .95, .1, .6, '#a9afb3', 12); } fix.push([x - s * 4.6, z - 5.4, 1.1], [x + s * 5.4, z - 6, .9]); };
  // Åker eller odling, alltid på land
  const falt = (x0, x1, z0, z1, i) => { // hörnen hålls minst tre från ån
    for (let x = x0; x <= x1; x += 2) { const a = anZ(x); if (z0 < a) z1 = Math.min(z1, a - 8.8); else z0 = Math.max(z0, a + 8.8); } if (z1 - z0 < 5) return;
    const x = (x0 + x1) / 2, z = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, c = p.f[i % p.f.length]; yta(x, z, w, d, c, .03); zon(x, z, w + 1.6, d + 1.6); const vin = i % 3 === 1 && (m.c === 'it' || m.c === 'de' || torr), n = Math.floor(w / (vin ? 2.4 : 1.7));
    for (let q = 0; q < n; q++) { const X = x0 + w * (q + .5) / n; vin ? g.box(X, .03, z, .7, .6, d - 2, q % 2 ? '#5f8a3c' : '#6b9444') : q % 2 && g.box(X, .03, z, w / n, .012, d, col(c).map(v => v * .93)); }
    if (m.c === 'en') { for (const e of [z0, z1]) g.box(x, 0, e, w + .6, .7, .6, '#4b7d3a'); for (const e of [x0, x1]) g.box(e, 0, z, .6, .7, d, '#4b7d3a'); } else for (let q = 0; q < Math.floor(w / 7); q++) fix.push([x0 + 3 + q * 7 + rnd() * 2, z0 - 1.2, .7 + rnd() * .3]);
    if (!vin && i % 2 && m.c !== 'it') for (let q = 0; q < 5; q++) g.cyl(x0 + 4 + q * (w - 8) / 4, .03, z + (q % 2 ? d * .2 : -d * .2), .7, .7, 1, torr ? '#e0b85a' : '#f4f4ef', 9);
  };
  // ---- Flerbostadshus. n våningar, l = butiker i bottenvåningen ----
  const bar = (x, z, w, d, n, c, l, enkel) => {
    const h = n * .95 + .35, L = Math.max(w, d), v = d > w; g.box(x, 0, z, w, h, d, c); for (let i = l ? 1 : 0; i < n; i++) g.box(x, .42 + i * .95, z, w + .05, .45, d + .05, p.w);
    if (l) { g.box(x, .1, z, w + .06, .75, d + .06, '#3c4a55'); g.box(x, .86, z, w + .5, .12, d + .5, pk(['#c4242e', '#1f7a3f', '#1d57b8', '#e8b71c'])); }
    const k = enkel ? 2 : Math.max(2, Math.round(L / 1.5)); for (let i = 0; i <= k; i++) { const q = -L / 2 + L * i / k; v ? g.box(x, 0, z + clamp(q, -L / 2 + .2, L / 2 - .2), w + .09, h, .42, c) : g.box(x + clamp(q, -L / 2 + .2, L / 2 - .2), 0, z, .42, h, d + .09, c); }
    if (torr || n > 6) { g.box(x, h, z, w + .16, .2, d + .16, col(c).map(q => q * .92)); g.box(x, h + .1, z, w * .4, .6, d * .4, '#b9bdc0'); } else g.gable(x, h, z, Math.min(w, d) * 1.1, Math.min(w, d) * (m.c === 'de' || m.c === 'se' ? .42 : .26), L * 1.02, pk(p.r), v ? 0 : Math.PI / 2, c);
  };
  const slutet = (x, z, w, d, n, l, enkel) => { const t = 2.5, H = () => clamp(n + (rnd() * 3 | 0) - 1, 2, 12); yta(x, z, w + 1, d + 1, TROT, .05); bar(x, z - d / 2 + t / 2, w, t, H(), pk(p.bv), l, enkel); bar(x, z + d / 2 - t / 2, w, t, H(), pk(p.bv), l, enkel); const D = d - 2 * t - .1; for (const s of [-1, 1]) bar(x + s * (w / 2 - t / 2), z, t, D, H(), pk(p.bv), l, 1); yta(x, z, w - 2 * t, D, TOMT, .07); };
  const lameller = (x, z, w, d) => { yta(x, z, w + 1, d + 1, TOMT, .045); for (const s of [-1, 1]) bar(x + s * (w / 2 - 1.5), z, 2.6, d - 1, 3 + (rnd() * 2 | 0), pk(p.bv)); for (const q of [-1, 0, 1]) fix.push([x, z + q * d * .3, .75]); yta(x, z, .7, d, TROT, .055); };
  const radhus = (x, z, w, d) => { yta(x, z, w + 1, d + 1, TOMT, .045); for (const s of [-1, 1]) { const c = pk(p.v), X = x + s * (w / 2 - 1.6), n = 5, u = (d - .6) / n; g.box(X, 0, z, 2.3, 2.4, d - .6, c); g.gable(X, 2.4, z, 2.6, 1.1, d - .4, p.r[0], 0, c); for (const y of [.5, 1.5]) g.box(X, y, z, 2.36, .5, d - .9, W); for (let i = 0; i <= n; i++) { g.box(X, 0, z - d / 2 + .3 + i * u, 2.42, 2.4, .5, c); g.box(X, 2.9, z - d / 2 + .3 + clamp(i, .1, n - .1) * u, .5, 1.1, .3, '#7a3f30'); } for (let i = 0; i < n; i++) g.box(X + s * 1.18, 0, z - d / 2 + .3 + (i + .5) * u, .08, .95, .4, ['#24406e', '#a3392c', '#1f5a3a', '#3a4048', '#5b3a6b'][i]); } };
  const villor = (x, z, w, d) => { yta(x, z, w + 1, d + 1, TOMT, .02); for (const q of [-1, 1]) for (const s of [-1, 1]) tomt(x + s * (w / 2 - 1.95), z + q * d * .25, 0, s, .8); };
  const torn = (x, z, w, h) => { const gl = rnd() < (m.c === 'en' || m.c === 'de' ? .6 : .4), c = gl ? pk(['#7fa3b5', '#6f93a8', '#9ab8c4']) : pk(p.bv), n = Math.floor(h / 1.4); g.box(x, 0, z, w + 1.4, 1.5, w + 1.4, '#9aa3a8'); g.box(x, 0, z, w, h, w, c); for (let i = 1; i < n; i++) g.box(x, .5 + i * 1.4, z, w + .06, .7, w + .06, gl ? '#cfe0e6' : p.w); for (const u of [-1, 1]) for (const v of [-1, 1]) g.box(x + u * w * .46, 0, z + v * w * .46, w * .14, h, w * .14, c); g.box(x, h, z, w * .6, 1, w * .6, '#8f979d'); if (h > 19) g.cyl(x, h + 1, z, .1, .04, 3.4, '#dfe3e6', 5); };
  const hoghus = (x, z, w, d, h) => { yta(x, z, w + 1, d + 1, TROT, .05); torn(x - 2.4, z - 2.4, 3.6, h + rnd() * 5); torn(x + 2.4, z + 2.5, 3.6, h * .75 + rnd() * 4); fix.push([x + 2.8, z - 2.8, .8], [x - 2.8, z + 2.8, .8]); };
  if (by) {
    // Byn: en slingrande grusväg på var sida om arenan, med tomter längs vägen och en gård längst ut
    for (const s of [-1, 1]) {
      const vx = z => s * (48.5 + 1.3 * Math.sin(z * .13)), P = []; for (let z = -39; z <= 24; z += 4.5) P.push([vx(z), z]); vag([[s * 40, -39], [vx(-39), -39]], 1.5); vag(P, 1.5); vag([[s * 25.7, 1.5], [s * 38, 1.5], [vx(1.5), 1.5], [s * 57.6, 1.5]], 1.4);
      const lut = z => Math.atan2((vx(z + 1) - vx(z - 1)) / 2, 1); [-32.5, -25.5, -18.5, -11.5, 9, 16, 23].forEach((z, i) => { tomt(vx(z) + s * 4.4, z, lut(z), -s, 2.4); if (i % 2 === 0 || i === 3) tomt(vx(z) - s * 4.4, z, lut(z), s, 2.4); });
      gard(s * 62, 1.5, s); vag([[s * 62, 5.5], [s * 73, 5.5], [s * 73, -14]], 1);
      falt(s > 0 ? 58 : -104, s > 0 ? 104 : -58, -45, -15, s > 0 ? 0 : 1); falt(s > 0 ? 76 : -106, s > 0 ? 106 : -76, -12, 12, s > 0 ? 2 : 3); falt(s > 0 ? 58 : -104, s > 0 ? 104 : -58, 15, 34, s > 0 ? 3 : 0);
      vag([[s * 14, -40], [s * 14, -61]], 1.3); falt(s > 0 ? 38 : -88, s > 0 ? 88 : -38, 50, 68, s > 0 ? 1 : 2); falt(s > 0 ? 4 : -62, s > 0 ? 62 : -4, -90, -72, s > 0 ? 3 : 0);
      for (let i = 0; i < 4; i++) tomt(s * (7 + i * 7.6 + (i > 1 ? 2 : 0)) + (i === 1 ? s * 5 : 0), 74, Math.PI / 2, 1, 1.4); skog.push([s * 40, -50, 7], [s * 70, -58, 11], [s * 96, 44, 8], [s * 36, 40 + s * 0, 3], [s * 100, -62, 10], [s * 72, 80, 9]);
    }
    vag([[-52, -61], [52, -61]], 1.4); for (const x of [-46, -38, -30, -22, -5, 5, 22, 30, 38, 46]) tomt(x, -65.6, Math.PI / 2, -1, 1.7); vag([[-40, 69.8], [40, 69.8]], 1.4);
  } else {
    // Staden: gator i rutnät. Slutna kvarter med butiker närmast, sedan flerbostadshus och ytterst villor. I storstan kvarter hela vägen och höghus bakom.
    const N = stor ? 5 : 3, X = k => 47.1 + k * 11.4, ZS = [[-32.2, 10.4], [-18.7, 10.4], [-5.2, 10.4], [8.3, 10.4], [20.8, 8.6]];
    for (const s of [-1, 1]) {
      for (let k = 0; k <= N; k++) gata(s * (41.4 + k * 11.4), -6, 1.9, 67); for (const z of [-39, -25.4, -11.9, 1.6, 15.1, 26.7]) gata(s * (41.4 + N * 5.7), z, N * 11.4, 1.7); for (const z of [1.6, -13.5]) gata(s * 33.1, z, 15, 1.5);
      for (let k = 0; k < N; k++) ZS.forEach(([z, d], j) => { const x = s * X(k), w = 8.2; zon(x, z, w + 1.4, d + 1.4);
        if (stor) k > 2 && (j + k) % 2 ? hoghus(x, z, w, d, 10 + k * 2) : slutet(x, z, w, d, k ? 5 : 4, k < 2, k > 1); else if (k === 0) j === 2 && s > 0 ? (yta(x, z, w + 1, d + 1, '#d6cdb8', .05), g.cyl(x, .05, z, 1.3, 1.3, .5, STONE, 12), g.cyl(x, .5, z, .2, .15, 1.5, STONE, 8), [-3, 3].forEach(a => [-3.4, 0, 3.4].forEach(b => { g.box(x + a, .05, z + b, 1.5, .8, 1.1, WOOD); g.gable(x + a, 1.5, z + b, 1.6, .5, 1.9, pk(['#c4242e', '#1f7a3f', '#1d57b8', '#e8b71c'])); }))) : slutet(x, z, w, d, 3, 1); else if (k === 1) m.c === 'en' ? radhus(x, z, w, d) : lameller(x, z, w, d); else villor(x, z, w, d); });
      gata(s * 14, -48, 1.8, 18); for (let k = 0; k < (stor ? 4 : 2); k++) { const x = s * (43.6 + k * 11.4), w = 8.2; if (stor) slutet(x, 58.6, w, 10, 3, k < 1, 1); else villor(x, 58.6, w, 10.4); zon(x, 58.6, 10, 12); gata(s * (49.3 + k * 11.4), 59, 1.7, 13); } gata(s * 41, 66.6, 82, 1.8); for (const q of [-32, -25.5, -18.7, -5.2, 8.3, 20.8]) fix.push([s * 39.3, q, .75]);
      for (let k = 0; k < (stor ? 6 : 4); k++) { const x = s * (6.6 + k * 11.4); if (stor) slutet(x, 73.4, 8.2, 9.6, 3, 0, 1); else villor(x, 73.4, 8.2, 10.4); zon(x, 73.4, 10, 12); }
    }
    gata(0, -57, stor ? 170 : 122, 1.9); const M = stor ? 7 : 5; for (let k = -M; k <= M; k++) { gata(k * 11.4 + 5.7, stor ? -75 : -69.5, 1.6, stor ? 35 : 24); [-63.7, -75.4, -87.1].slice(0, stor ? 3 : 2).forEach((z, j) => { const x = k * 11.4; zon(x, z, 10, 12); if (stor) j ? hoghus(x, z, 8.2, 9.6, (m.c === 'it' ? 8 : 11) + j * 4 + rnd() * 5) : slutet(x, z, 8.2, 9.6, 5, 0, 1); else j ? villor(x, z, 8.2, 10) : Math.abs(k) < 3 ? slutet(x, z, 8.2, 9.6, 3, 0, 1) : m.c === 'en' ? radhus(x, z, 8.2, 9.6) : lameller(x, z, 8.2, 9.6); }); if (stor || k % 2) gata(k * 11.4, -69.55, 11.4, 1.5); }
    // Stadsparker i hörnen bakom arenan, och kajer längs ån i storstan
    for (const s of [-1, 1]) { const x = s * 33.4, z = -31.8; yta(x, z, 12, 9.6, TOMT, .04); yta(x, z, 12, .9, '#dccfae', .05); yta(x, z, .9, 9.6, '#dccfae', .05); g.cyl(x, .05, z, 1.5, 1.5, .06, '#dccfae', 14); g.cyl(x, .05, z, .95, .95, .45, STONE, 12); g.kind = 1; g.cyl(x, .45, z, .75, .75, .1, WATER, 12); g.kind = 0; for (const u of [-1, 1]) for (const v of [-1, 1]) { fix.push([x + u * 4.4, z + v * 3.3, .95], [x + u * 2, z + v * 3.4, .7], [x + u * 4.8, z + v * 1.3, .6]); g.box(x + u * 2.2, .05, z + v * .85, 1.1, .32, .35, WOOD); } zon(x, z, 12, 9.6); }
    const kaj = (e, c, w) => { for (let x = -100; x < 100; x += 5) { if (e > 0 && Math.abs(x + 2.5) < 44 || Math.abs(x + 2.5) < 3) continue; g.beam([x - .1, .03, anZ(x) + e * 6.2], [x + 5.1, .03, anZ(x + 5) + e * 6.2], w, c, .16); if (Math.round(x / 5) % 2 && Math.abs(x) > 4) fix.push([x + 2.5, anZ(x) + e * 7.6, .62]); } }; kaj(-1, stor ? STONE : TROT, 1.7); if (stor) kaj(1, STONE, 1.7);
    if (stor) for (const s of [-1, 1]) for (const z of [-7, -2, 6, 11, -17]) fix.push([s * 26.9, z + 1.6, .6]);
    skog.push([-84, 74, 9], [84, 74, 9], [-96, 52, 9], [96, 52, 9], [-90, -52, 8], [90, -52, 8]);
  }
  if (m.u) EGEN[m.u]({ g, occ, nej, fix, skog, vag, GRUS });
  return { g, occ, nej, fix, skog, tr: p.tr, n: by ? 420 : stor ? 230 : 330, fog: p.fog };
}
function granGeo() { const g = new Geo(); g.cyl(0, 0, 0, .13, .1, .5, '#6b4a2c', 5); for (let i = 0; i < 3; i++) g.cyl(0, .4 + i * .62, 0, .95 - i * .24, .04, 1.05, '#ffffff', 7); return g; }
function pinjeGeo() { const g = new Geo(); g.cyl(0, 0, 0, .13, .09, 1.9, '#7a5638', 5); g.sph(0, 2.05, 0, 1.15, '#ffffff', .42, 8); return g; }
