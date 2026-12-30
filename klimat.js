// Kalender och väder. Vädret syns men påverkar inte styrkan. Ingen DOM här.
// Norra Europa spelar april till december, övriga augusti till maj. Samma match får alltid samma väder
const KNORD = new Set(['se', 'no', 'fi', 'is', 'ee', 'lv', 'lt', 'fo', 'by']), KVARM = new Set(['es', 'pt', 'it', 'gr', 'tr', 'cy', 'mt', 'gi', 'il', 'al', 'hr', 'sm']), MANN = ['Januari', 'Februari', 'Mars', 'April', 'Maj', 'Juni', 'Juli', 'Augusti', 'September', 'Oktober', 'November', 'December'];
const VADN = { sol: 'Sol', klart: 'Klart', moln: 'Molnigt', regn: 'Regn', dimma: 'Dimma', sno: 'Snö' };
Object.assign(G, {
  // Månad som tal: 0 är första januari, 11,5 mitten av december
  manad() { const S = G.S, q = S.lg?.fx?.length ? Math.min(1, S.lg.r / S.lg.fx.length) : 0; return KNORD.has(G.club.c) ? 3 + q * 8.3 : (7.3 + q * 9.6) % 12; },
  arstid(m = G.manad()) {
    const host = m >= 8 && m < 11 ? clamp((m - 8.2) / 1.2, 0, 1) : 0, kal = m >= 10.7 || m < 2.8 ? 1 : 0, kall = KNORD.has(G.club.c) ? 1 : KVARM.has(G.club.c) ? 0 : .5;
    return { m, n: MANN[Math.floor(m)], host: kal ? 0 : host * (kall ? 1 : .5), kal: kall ? kal : 0, kall, jul: m >= 10.85 || m < .25 ? 1 : 0, ars: m >= 2.5 && m < 5 ? 'vår' : m >= 5 && m < 8 ? 'sommar' : m >= 8 && m < 10.7 ? 'höst' : 'vinter' };
  },
  vader(n) {
    const S = G.S, A = G.arstid(), m = A.m, h = hash([S.season, S.lg?.r, n?.k, n?.opp?.n, 'vader'].join('|')) % 1000 / 1000, kv = n?.opp && G.tid(n).kv, vint = m >= 10.2 || m < 2.6;
    const sno = !A.kall ? 0 : (m >= 10.85 || m < 2.2 ? .55 : m >= 10.2 ? .35 : m >= 9.6 && A.kall === 1 ? .12 : m >= 2.2 && m < 3.4 ? .14 : 0) * A.kall, regn = (m >= 8 && m < 11 ? .3 : vint ? .16 : .17), dim = m >= 8.5 && m < 12 ? .13 : vint ? .08 : .04;
    const t = h < sno ? 'sno' : h < sno + regn ? 'regn' : h < sno + regn + dim ? 'dimma' : h < sno + regn + dim + .2 ? 'moln' : kv ? 'klart' : 'sol', g = Math.round((A.kall === 1 ? 7 : A.kall ? 11 : 16) - Math.cos((m - .7) / 12 * 6.283) * 11 + (hash(h + 'g') % 7) - 3 - (kv ? 3 : 0));
    return { t, g: t === 'sno' ? Math.min(0, g) : t === 'regn' ? Math.max(3, g) : g, txt: `${VADN[t]}, ${String(t === 'sno' ? Math.min(0, g) : t === 'regn' ? Math.max(3, g) : g).replace('-', '−')} grader` };
  }
});
