// Landskapet runt klubben: land, landsdel och storlek på orten avgör mark, hus, träd och horisont.
const ORD_ = s => new Set(s.split('|'));
const MSTOR = ORD_('Stockholm|Göteborg|Malmö|Solna|Bromma|Södermalm|Sundbyberg|Enskede|Aspudden|Råsunda|Limhamn|London|Manchester|Liverpool|Birmingham|Leeds|Newcastle|Sheffield|Nottingham|Bristol|Berlin|Hamburg|München|Köln|Frankfurt|Stuttgart|Düsseldorf|Dortmund|Essen|Leipzig|Bremen|Dresden|Hannover|Nürnberg|Duisburg|Madrid|Barcelona|Valencia|Sevilla|Zaragoza|Málaga|Murcia|Palma|Las Palmas|Bilbao|Alicante|Córdoba|Valladolid|Rom|Milano|Neapel|Turin|Palermo|Genua|Bologna|Florens|Bari|Verona');
const MSTAD = ORD_('Uppsala|Västerås|Örebro|Linköping|Helsingborg|Jönköping|Norrköping|Lund|Umeå|Gävle|Borås|Södertälje|Eskilstuna|Halmstad|Växjö|Karlstad|Sundsvall|Östersund|Trollhättan|Luleå|Borlänge|Falun|Kalmar|Kristianstad|Karlskrona|Skövde|Skellefteå|Uddevalla|Varberg|Nyköping|Landskrona|Motala|Trelleborg|Örnsköldsvik|Karlskoga|Lidköping|Sandviken|Alingsås|Piteå|Visby|Ängelholm|Kungsbacka|Katrineholm|Enköping|Köping|Täby|Sollentuna|Järfälla|Haninge|Nacka|Botkyrka|Lidingö|Tyresö|Danderyd|Huskvarna|Karlslund|Adolfsberg|Almby|Rynninge|Marieberg|Farsta|Fittja|Norsborg|Hudiksvall|Härnösand|Vänersborg|Falkenberg|Oskarshamn|Mölndal|Upplands Väsby|Märsta|Falköping|Hässleholm|Kristinehamn|Ystad|Karlshamn|Nässjö');
const MBY = ORD_('Spiesen-Elversberg|Elversberg|Sinsheim|Heidenheim|Aue|Meppen|Encamp|Villarreal|Eibar|Elda|Miranda de Ebro|Ponferrada|Soria|Teruel|Zamora|Amorebieta|Frosinone|Empoli|Chiavari|Sassuolo|Carrara|Arezzo|Siena|Fleetwood|Accrington|Burton|Crawley');
const NORRL = ORD_('Norrbotten|Västerbotten|Ångermanland|Medelpad|Jämtland-Härjedalen|Hälsingland|Dalarna|Gästrikland'), SYDS = ORD_('Skåne|Blekinge|Halland|Gotland'), ALP = ORD_('Bergamo|Milano|Turin|Como|Monza|Udine|Verona|Vicenza|Bolzano|Brescia|Novara|Vercelli|Trieste|Busto Arsizio|Padova'), GRSP = ORD_('Bilbao|San Sebastián|Santander|La Coruña|Vigo|Oviedo|Gijón|Eibar|Vitoria|Pamplona|Getxo|Sestao|Barakaldo|Irun|Lugo|Avilés|Pontevedra|Encamp|Amorebieta');
const miljo = c => {
  const o = RID[c.id]?.o || c.city, s = MSTOR.has(o) ? 'stor' : MSTAD.has(o) ? 'stad' : c.c === 'se' || MBY.has(o) ? 'by' : 'stad';
  const z = c.c === 'se' ? (NORRL.has(c.reg) ? 'norr' : SYDS.has(c.reg) ? 'syd' : '') : c.c === 'it' ? (ALP.has(o) ? 'alp' : '') : c.c === 'es' ? (GRSP.has(o) ? 'norr' : '') : '';
  return { c: c.c, s, z, k: c.c + s + z };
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
const milP = m => ({ ...MIL.se, ...MIL[m.c], ...(MIL[m.c + m.z] || {}) });
function landGeo(m) {
  const g = new Geo(), p = milP(m), occ = [], stor = m.s === 'stor', by = m.s === 'by';
  let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647, pk = a => a[rnd() * a.length | 0];
  g.box(0, -1, 0, 260, 1, 260, p.g);
  // ---- Fält, hagar och odlingar. I storstan är marken stad i stället. ----
  const F = [[-70, 28, 50, 30], [72, 10, 46, 40], [-74, -26, 44, 38], [66, -44, 40, 30], [60, 62, 60, 26], [-60, 66, 66, 26], [0, -76, 70, 24]];
  if (stor) for (const [x, z, w, d] of [[-68, -4, 54, 62], [68, -4, 54, 62], [0, -78, 190, 44]]) g.box(x, 0, z, w, .025, d, '#a9aba8');
  F.forEach(([x, z, w, d], i) => {
    if (stor && i < 4 || stor && i > 5 || !by && i > 5) return; if (!by && i < 4) { g.box(x, 0, z, w, .025, d, i % 2 ? '#a3ad84' : '#b0b295'); return; }
    const c = p.f[i % p.f.length]; g.box(x, 0, z, w, .03, d, c); const vin = i % 3 === 1 && (m.c === 'it' || m.c === 'de' || m.c === 'es' && !m.z);
    if (vin) for (let q = 0; q < 13; q++) g.box(x - w / 2 + 1.5 + q * (w - 3) / 12, .03, z, .7, .55, d - 2, q % 2 ? '#5f8a3c' : '#6b9444'); else for (let q = 0; q < 8; q++) g.box(x - w / 2 + w / 8 * (q + .5), .03, z, .25, .02, d, m.c === 'es' && !m.z ? '#b8944e' : '#b9a84e');
    if (m.c === 'en') for (const s of [-1, 1]) { g.box(x, 0, z + s * d / 2, w, .7, .6, '#4b7d3a'); g.box(x + s * w / 2, 0, z, .6, .7, d, '#4b7d3a'); }
    if (m.c === 'se' && i % 2) for (let q = 0; q < 6; q++) g.cyl(x - w / 2 + 5 + q * (w - 10) / 5, .03, z + (q % 3 - 1) * 5, .7, .7, 1, '#f4f4ef', 8);
    if (m.c === 'es' && !m.z && i % 2 === 0) for (let q = 0; q < 5; q++) g.cyl(x - w / 2 + 6 + q * (w - 12) / 4, .03, z + (q % 2 ? 4 : -4), .8, .8, .8, '#e0b85a', 8);
  });
  // ---- Ån, vägarna och marken kring arenan ----
  g.kind = 1; for (let i = 0; i < 26; i++) { const x = -125 + i * 10, z = 38 + Math.sin(i * .5) * 3; g.beam([x - .5, .02, z], [x + 10.5, .02, 38 + Math.sin((i + 1) * .5) * 3], 11, WATER, .06); } g.kind = 0;
  const road = (x, z, w, d) => { g.box(x, .02, z, w, .04, d, '#8b8f96'); const v = d > w, n = Math.floor((v ? d : w) / 3); for (let i = 0; i < n; i++) v ? g.box(x, .06, z - d / 2 + 1.5 + i * 3, .1, .01, 1.2, WHITE) : g.box(x - w / 2 + 1.5 + i * 3, .06, z, 1.2, .01, .1, WHITE); };
  road(-24.6, 2, 2.2, 49); road(24.6, 2, 2.2, 49); road(0, -22, 51.4, 2.2); road(0, 26.4, 51.4, 2.2); road(0, -39, 80, 2.2); road(24.6, -30.5, 2.2, 15); road(-24.6, -30.5, 2.2, 15);
  g.box(0, .05, 38, 3, .5, 14, STONE); g.box(0, .02, 60, 2.2, .04, 31, '#8b8f96'); g.box(0, .02, 29.5, 2.2, .04, 5, '#8b8f96'); for (const x of [-1.5, 1.5]) g.box(x, .5, 38, .2, .5, 14, WHITE);
  g.box(0, .01, 0, 27, .04, 31, '#d2cbb9'); const torr = m.c === 'es' && !m.z; for (const x of [-18, 18]) g.box(x, .01, 0, 9.4, .035, 32, torr ? '#d0c27c' : '#b7c97e'); g.box(0, .01, 20.5, 27, .036, 8, torr ? '#d6c78c' : '#c6c9a0');
  if (!by) for (const s of [-1, 1]) { road(s * 41.4, -5, 1.8, 66); road(s * 60, 26.6, 38, 1.8); if (stor) { road(s * 57.4, -5, 1.8, 62); road(s * 68, -14.6, 52, 1.8); } }
  // ---- Horisonten ----
  const berg = (x, z, b, h, c, n = 9) => { g.cyl(x, -1, z, b, b * .16, h, c, n); if (p.sn && h > 15) g.cyl(x, h * .66 - 1, z, b * .445, b * .155, h * .345, '#f3f7f9', n); };
  for (let i = 0; i < 17; i++) berg(-120 + i * 15, -104 - (i * 7 % 5) * 4, 17 + (i * 5 % 4) * 4, (10 + (i * 11 % 6) * 2.6) * p.hh, p.h[i % p.h.length], m.c === 'es' ? 6 : 9);
  if (m.c === 'it' && !m.z) for (let i = 0; i < 12; i++) { const x = -90 + i * 16.4, y = 3 + i % 3; g.cyl(x, y, -88 - i % 4 * 2, .5, 0, 5.5, '#2f5a34', 6); }
  // ---- Hus i landets stil ----
  const tag = (x, z, q) => { if (Math.abs(z - 38) < 10.5) return false; occ.push([x, z, q]); return true; };
  const hus = (x, z, a, s = 1) => { // småhus
    if (!tag(x, z, 2.2 * s)) return; const c = pk(p.v), t = pk(p.r), w = (1.9 + rnd() * .8) * s, d = w * 1.35, h = (m.c === 'es' ? 1.6 : 1.35 + rnd() * .7) * s, P = (u, v) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)];
    g.box(x, 0, z, w, h, d, c, a);
    if (m.c === 'es' && !m.z && rnd() < .55) { g.box(x, h, z, w + .1, .16, d + .1, c, a); const [u, v] = P(w * .2, -d * .2); g.box(u, h, v, w * .5, h * .55, d * .45, c, a); } else g.gable(x, h, z, w * 1.16, w * (m.c === 'de' ? .85 : m.c === 'it' || m.c === 'es' ? .28 : m.z === 'norr' ? .6 : .5), d * 1.08, t, a, c);
    const W = m.c === 'se' ? '#f7f4ea' : m.c === 'en' ? '#f2f2ee' : p.w; for (const s2 of [-1, 1]) { const [u, v] = P(s2 * (w / 2 + .01), 0); g.box(u, h * .35, v, .05, h * .35, d * .62, W, a); }
    if (m.c === 'se') for (const u of [-1, 1]) for (const v of [-1, 1]) { const [k, l] = P(u * w / 2, v * d / 2); g.box(k, 0, l, .14, h, .14, '#f7f4ea', a); }
    if (m.c === 'en') for (const v of [-.42, .42]) { const [k, l] = P(0, v * d); g.box(k, h, l, .4, w * .62, .3, '#7a3f30', a); }
    if (m.c === 'de') for (const v of [-1, 1]) for (const u of [-.32, 0, .32]) { const [k, l] = P(u * w, v * (d / 2 + .02)); g.box(k, 0, l, .1, h, .05, '#5b4030', a); }
  };
  const lada = (x, z, a) => { if (!tag(x, z, 4)) return; const c = m.c === 'se' ? '#a3392c' : m.c === 'es' || m.c === 'it' ? '#e0c79a' : m.c === 'de' ? '#8a5f42' : '#7d6a56'; g.box(x, 0, z, 3, 2, 5.4, c, a); g.gable(x, 2, z, 3.4, 1.5, 5.8, m.c === 'se' ? '#5b5f63' : pk(p.r), a, c); if (m.c === 'de' || m.c === 'se') g.cyl(x + 3.1 * Math.cos(a), 0, z - 3.1 * Math.sin(a), .9, .9, 4.2, '#c4c9cc', 10); };
  const langa = (x, z, a, n) => { const c = pk(p.v), t = pk(p.r), L = n * 1.5; if (!tag(x, z, L / 2 + 1)) return; const C = Math.cos(a), S = Math.sin(a); g.box(x, 0, z, 2.2, 2.3, L, c, a); g.gable(x, 2.3, z, 2.5, 1.1, L + .1, t, a, c); for (const s2 of [-1, 1]) for (const y of [.45, 1.45]) g.box(x + s2 * 1.11 * C, y, z - s2 * 1.11 * S, .05, .5, L * .94, p.w, a); for (let i = 0; i <= n; i++) { const v = -L / 2 + i * 1.5; g.box(x + v * S, 2.7, z + v * C, .5, 1.3, .26, '#7a3f30', a); } }; // engelsk radlänga
  const kvarter = (x, z, w, d, n) => { // flerbostadshus, n våningar
    if (!tag(x, z, Math.max(w, d) / 2 + .8)) return; const c = pk(p.bv), h = n * .95 + .3; g.box(x, 0, z, w, h, d, c); for (let i = 0; i < n; i++) g.box(x, .45 + i * .95, z, w + .05, .42, d + .05, p.w); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.box(x + u * w * .47, 0, z + v * d * .47, w * .1, h, d * .1, c);
    for (const u of [-.18, .18]) { g.box(x + u * w, 0, z, w * .08, h, d + .1, c); g.box(x, 0, z + u * d, w + .1, h, d * .08, c); }
    if (m.c === 'es' && !m.z || n > 6) { g.box(x, h, z, w + .15, .18, d + .15, c); g.box(x + w * .15, h + .1, z, w * .3, .7, d * .3, '#b9bdc0'); } else g.gable(x, h, z, Math.min(w, d) * 1.08, Math.min(w, d) * (m.c === 'de' ? .5 : .24), Math.max(w, d) * 1.05, pk(p.r), w > d ? Math.PI / 2 : 0, c);
    if (torr || m.c === 'it') for (let i = 1; i < n; i += 2) g.box(x, .3 + i * .95, z + d / 2 + .2, w * .5, .12, .4, '#8a6a4a');
  };
  const torn = (x, z, w, h) => { if (!tag(x, z, w * .8)) return; const gl = rnd() < (m.c === 'en' || m.c === 'de' ? .6 : .35), c = gl ? pk(['#7fa3b5', '#6f93a8', '#9ab8c4']) : pk(p.bv); g.box(x, 0, z, w, h, w, c); const n = Math.floor(h / 1.5); for (let i = 0; i < n; i++) g.box(x, .7 + i * 1.5, z, w + .06, .7, w + .06, gl ? '#cfe0e6' : p.w); for (const u of [-1, 1]) for (const v of [-1, 1]) g.box(x + u * w * .46, 0, z + v * w * .46, w * .14, h, w * .14, c); g.box(x, h, z, w * .6, 1, w * .6, '#8f979d'); if (h > 19) g.cyl(x, h + 1, z, .1, .04, 3.4, '#dfe3e6', 5); };
  if (by) {
    for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1; hus(s * (42 + rnd() * 15), -34 + rnd() * 60, rnd() * 3, 1); }
    for (const [x, z, a] of [[-52, -8, .3], [54, -20, -.4], [-47, 60, .2], [50, 63, 1.2], [58, 14, .1]]) { lada(x, z, a); hus(x + 6, z + 3, a + 1.57, 1.15); if (m.c !== 'es') lada(x - 5, z + 5, a + 1.57); }
    for (let i = 0; i < 8; i++) hus(-42 + i * 12 + rnd() * 5, -57 - rnd() * 8, rnd() * 3);
  } else {
    // Gator med kvarter, lägst närmast och högre utåt så att de inte skymmer
    for (const s of [-1, 1]) for (let k = 0; k < (stor ? 6 : 5); k++) for (let j = 0; j < 10; j++) { const x = s * (45.4 + k * 5.6 + (stor && k > 1 ? 1.6 : 0)), z = -35 + j * 6.1 + (k % 2) * .4; if (stor && Math.abs(z + 14.6) < 2.6 || z > 24.5) continue; const q = rnd();
      if (stor) q < .14 && k > 2 ? torn(x, z, 3.4, 9 + rnd() * 7 + k) : q < .2 ? 0 : kvarter(x, z, 4.2, 4.6, 3 + Math.floor(k * .6 + rnd() * 2));
      else if (k > 0 && k < 3 && q < .62) kvarter(x, z, 3.8, 4.6, 2 + Math.floor(rnd() * 2.4)); else if (m.c === 'en' && q < .85) langa(x, z, 0, 3); else { hus(x - 1.2, z - 1.4, s * .05); if (q > .35) hus(x + 1.2, z + 1.8, 1.57); } }
    for (let i = 0; i < (stor ? 34 : 20); i++) { const x = stor ? -80 + i * 4.9 : -58 + i * 6.1, z = -57 - (i * 7 % 3) * 5; stor ? (i % 3 ? kvarter(x, z, 4.2, 4.4, 4 + i % 4) : torn(x, z - 6, 3.6, 11 + rnd() * 6)) : i % 3 ? hus(x, z, rnd() * .4) : kvarter(x, z, 4, 4.6, 3); }
    if (stor) for (let i = 0; i < 24; i++) torn(-74 + i * 6.4 + rnd() * 2, -76 - rnd() * 13, 3.4 + rnd() * 1.6, (m.c === 'se' ? 9 : m.c === 'it' ? 8 : 12) + rnd() * 13 * (m.c === 'it' ? .7 : 1));
    if (!stor) { g.cyl(-64, 0, -60, 1.6, 1.4, 7, STONE, 10); g.cyl(-64, 7, -60, 3, 3.2, 1.8, WHITE, 14); for (const x of [58, 63]) { g.box(x, 0, -58, 4, 2.4, 7, '#b9bdb8'); g.cyl(x + 1, 2.4, -60, .4, .35, 5, '#a5523d', 8); } occ.push([-64, -60, 3.5], [60, -58, 6]); }
    for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1; hus(s * (30 + (i >> 1) * 6.5), 68 + (i % 3) * 3, s * .3); }
  }
  return { g, occ, tr: p.tr, n: by ? 420 : stor ? 170 : 280, fog: p.fog };
}
function granGeo() { const g = new Geo(); g.cyl(0, 0, 0, .13, .1, .5, '#6b4a2c', 5); for (let i = 0; i < 3; i++) g.cyl(0, .4 + i * .62, 0, .95 - i * .24, .04, 1.05, '#ffffff', 7); return g; }
function pinjeGeo() { const g = new Geo(); g.cyl(0, 0, 0, .13, .09, 1.9, '#7a5638', 5); g.sph(0, 2.05, 0, 1.15, '#ffffff', .42, 8); return g; }
