// Kalender och väder. Vädret syns men påverkar inte styrkan. Ingen DOM här.
// Norra Europa spelar april till december, övriga augusti till maj. Vädret räknas ut för orten där matchen spelas, och samma match får alltid samma väder
const KNORD = new Set(['se', 'no', 'fi', 'is', 'ee', 'lv', 'lt', 'fo', 'by']), KVARM = new Set(['es', 'pt', 'it', 'gr', 'tr', 'cy', 'mt', 'gi', 'il', 'al', 'hr', 'sm']), MANN = ['Januari', 'Februari', 'Mars', 'April', 'Maj', 'Juni', 'Juli', 'Augusti', 'September', 'Oktober', 'November', 'December'];
// Dygnets medeltemperatur i januari och juli: länder, städer som skiljer sig och svenska landskap
const KLAND = { eu: [5, 20], se: [-1, 18], no: [-1, 16], dk: [1.5, 18], fi: [-5, 18], is: [.5, 12], fo: [4.5, 11.5], ee: [-3, 18], lv: [-3, 18.5], lt: [-3, 18.5], by: [-4.5, 19], pl: [-1, 19.5], de: [1.5, 19.5], nl: [4, 18.5], be: [4, 18.5], lu: [1.5, 18.5], fr: [5, 21], en: [5, 18], wls: [5, 16.5], sct: [4, 15.5], ie: [5.5, 16], nir: [5, 15.5], ch: [.5, 19.5], at: [0, 21], cz: [-1, 19.5], svk: [-.5, 21.5], hu: [0, 22.5], si: [0, 21.5], hr: [1.5, 22.5], ba: [0, 20.5], rs: [1.5, 23.5], me: [5.5, 26], mk: [.5, 24.5], xk: [-.5, 22], al: [7.5, 25], gr: [9, 28], bg: [0, 22.5], ro: [-1.5, 23.5], md: [-2.5, 22.5], ua: [-3.5, 21.5], tr: [5, 25], cy: [11.5, 28.5], mt: [13, 26.5], it: [5.5, 24.5], sm: [4, 23.5], es: [8, 25], pt: [10.5, 22], ad: [2.5, 20], gi: [13.5, 24], il: [13.5, 27.5], ge: [2.5, 25], am: [-2.5, 26], az: [4.5, 27], kz: [-5.5, 24.5] };
const KORT = { Istanbul: [6.5, 25], Ankara: [1, 24], Konya: [0, 24], Kayseri: [-1, 23], Sivas: [-3, 20.5], Antalya: [10.5, 29], Alanya: [12, 28], Adana: [10, 28.5], Gaziantep: [4, 28], Izmir: [9, 28.5], Trabzon: [7.5, 24], Rize: [7, 23], Samsun: [7.5, 24], Izmit: [6.5, 24.5], Madrid: [6.5, 26], Barcelona: [9.5, 24.5], Valencia: [12, 26], Sevilla: [11, 28.5], Málaga: [12.5, 26], Bilbao: [9.5, 20.5], 'San Sebastián': [8.5, 19.5], Vigo: [9, 20], Milano: [3, 25], Turin: [3, 24.5], Bologna: [3.5, 26], Rom: [8, 25.5], Neapel: [9.5, 26], Palermo: [12.5, 27], Lissabon: [11.5, 23.5], Porto: [9.5, 20], Paris: [5, 20.5], Lille: [4, 18.5], Strasbourg: [2, 20.5], Marseille: [8, 25.5], Nice: [9, 24.5], Monaco: [10, 24.5], Lyon: [4, 23], München: [0, 19.5], Bergen: [2.5, 15.5], Stavanger: [2.5, 16], Oslo: [-3.5, 18], Trondheim: [-1.5, 15], Bodø: [-1, 13.5], Tromsø: [-3, 12.5], Almaty: [-5, 25], Astana: [-14, 21] };
const KSE = { Norrbotten: [-11, 16], Västerbotten: [-7.5, 16.5], 'Jämtland-Härjedalen': [-7, 14.5], Ångermanland: [-6, 16.5], Medelpad: [-6, 16.5], Hälsingland: [-4.5, 16.5], Gästrikland: [-3.5, 17], Dalarna: [-5, 16.5], Värmland: [-3, 17], 'Örebro län': [-2, 17.5], Västmanland: [-2, 17.5], Uppland: [-2.5, 18], Stockholm: [-1, 18.5], Södermanland: [-1.5, 18], Östergötland: [-1, 18], Småland: [-1.5, 17], Gotland: [.5, 17.5], Skåne: [1.5, 18.5], Blekinge: [.5, 18], Halland: [.5, 17.5], Göteborg: [.5, 18], 'Bohuslän-Dalsland': [0, 17.5], Västergötland: [-1.5, 17] }, KLUBB_ = new Map();
const VADN = { sol: 'Sol', klart: 'Klart', moln: 'Molnigt', regn: 'Regn', dimma: 'Dimma', sno: 'Snö' };
Object.assign(G, {
  // Månad som tal: 0 är första januari, 11,5 mitten av december
  manad() { const S = G.S, q = S.lg?.fx?.length ? Math.min(1, S.lg.r / S.lg.fx.length) : 0; return KNORD.has(G.club.c) ? 3 + q * 8.3 : (7.3 + q * 9.6) % 12; },
  arstid(m = G.manad()) {
    const host = m >= 8 && m < 11 ? clamp((m - 8.2) / 1.2, 0, 1) : 0, kal = m >= 10.7 || m < 2.8 ? 1 : 0, kall = KNORD.has(G.club.c) ? 1 : KVARM.has(G.club.c) ? 0 : .5;
    return { m, n: MANN[Math.floor(m)], host: kal ? 0 : host * (kall ? 1 : .5), kal: kall ? kal : 0, kall, jul: m >= 10.85 || m < .25 ? 1 : 0, ars: m >= 2.5 && m < 5 ? 'vår' : m >= 5 && m < 8 ? 'sommar' : m >= 8 && m < 10.7 ? 'höst' : 'vinter' };
  },
  // Var matchen spelas: land och ort. hemma: staden visas, och där gäller alltid hemortens väder
  plats(n, hemma) {
    const c0 = G.club.c || 'se', eg = RID[G.club.id] || { c: c0, o: G.club.city }, o = n?.opp; if (!hemma && o && (n.fin || n.neu)) return /E|K|Q/.test(n.k) ? { c: 'eu' } : { c: c0 }; if (hemma || !o || n.home) return { c: c0, o: eg.o, r: eg.r };
    if (!KLUBB_.size) for (const k of REG) { KLUBB_.set(k.c + k.n, k); if (!KLUBB_.has(k.n)) KLUBB_.set(k.n, k); } if (!KLUBB_.has('=Frankrike')) for (const k in LANDN) KLUBB_.set('=' + LANDN[k], { c: k }); return KLUBB_.get(c0 + o.n) || KLUBB_.get(o.n) || KLUBB_.get('=' + o.n) || { c: c0 };
  },
  // Dygnets medeltemperatur på orten i månaden m
  medel(p, m = G.manad()) { const [v, s] = KORT[p.o] || p.c === 'se' && KSE[p.r] || KLAND[p.c] || KLAND.se; return (v + s) / 2 - (s - v) / 2 * Math.cos((m - .85) / 12 * 6.283); },
  vader(n, hemma) {
    const S = G.S, m = G.manad(), p = G.plats(n, hemma), nyc = [S.season, S.lg?.r, n?.k, n?.opp?.n, 'vader'].join('|'), h = hash(nyc) % 1000 / 1000, a = hash(nyc + 'a') % 1000 / 1000, b = hash(nyc + 'b') % 1000 / 1000, kv = n?.opp && G.tid(n).kv, som = .5 - .5 * Math.cos((m - .85) / 12 * 6.283), [, jul] = KORT[p.o] || KLAND[p.c] || [0, 18];
    // Eftermiddagen är varmare än dygnets medel, mest på sommaren. Dagarna skiljer sig, men sällan mer än fyra grader
    let g = G.medel(p, m) + (kv ? 1.2 * som : 1.5 + 3.5 * som) + (a + b - 1) * 4.5; const torr = jul > 23.5 ? 1 - .8 * som : 1, ned = (g < 1.5 ? .46 : m >= 8 && m < 11 ? .3 : .22) * torr, dim = (som < .35 && g < 9 ? .1 : .03) * torr;
    const t = h < ned ? g < 1.5 ? 'sno' : 'regn' : h < ned + dim ? 'dimma' : h < ned + dim + .2 * torr ? 'moln' : kv ? 'klart' : 'sol'; if (t === 'regn') g = Math.max(2, g - 1.5 * som); if (t === 'sol') g += som > .5 ? 1 : 0; g = Math.round(t === 'sno' ? Math.min(0, g) : g); if (g === 0) g = 0;
    return { t, g, c: p.c, sno: t === 'sno' ? 1 : G.medel(p, m) < -.5 && som < .3 ? .8 : 0, txt: `${VADN[t]}, ${String(g).replace('-', '−')} ${Math.abs(g) === 1 ? 'grad' : 'grader'}` };
  }
});
