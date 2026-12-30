// Landslag: tre uppehåll per säsong med två matcher var, sedan mästerskap. Ingen DOM här.
// S.ll = { s: säsong, typ, g: grupper, tm: landslag, d: spelade omgångar (0-6), last, ko: rundor, r, ch, nw: våra spelare }
const LNR = r => r.split('|').map(x => { const [n, k, v, a, b] = x.split(' '); return [n.replace(/_/g, ' '), k, +v, '#' + a, '#' + b]; });
const LNAT = {
  E: LNR('England en 95 f4f4f1 c8202f|Frankrike fr 96 23408e f4f4f1|Spanien es 96 c8202f f2c230|Tyskland de 92 f4f4f1 17191d|Italien it 91 2a62b8 f4f4f1|Portugal pt 93 b81f2d 1f6b3a|Nederländerna nl 91 ef7d1a f4f4f1|Belgien be 89 c8202f 17191d|Kroatien hr 88 d63a3a f4f4f1|Danmark dk 87 c8202f f4f4f1|Norge no 88 ba1f33 1c2f5e|Sverige se 86 f4cf2f 1f5aa6|Schweiz ch 86 c8202f f4f4f1|Österrike at 86 c8202f f4f4f1|Turkiet tr 87 c8202f f4f4f1|Serbien rs 84 b3202f 1c2f5e|Ukraina ua 84 f2cf33 2a62b8|Polen pl 83 f4f4f1 c8202f|Tjeckien cz 83 c8202f 1c2f5e|Skottland sct 83 1c2f5e f4f4f1|Grekland gr 83 f4f4f1 2a62b8|Wales wls 81 c8202f 1f6b3a|Ungern hu 82 b3202f 1f6b3a|Rumänien ro 80 f2cf33 c8202f|Irland ie 80 1f8a4c f4f4f1|Slovakien svk 80 2a62b8 f4f4f1|Georgien ge 79 f4f4f1 c8202f|Slovenien si 79 2f8f5a f4f4f1|Albanien al 78 c8202f 17191d|Bosnien_och_Hercegovina ba 78 23408e f2c230|Finland fi 77 f4f4f1 23408e|Island is 77 23408e c8202f|Nordirland nir 77 1f8a4c f4f4f1|Israel il 77 2a62b8 f4f4f1|Kosovo xk 76 23408e f2c230|Montenegro me 75 b81f2d f2c230|Nordmakedonien mk 75 c8202f f2c230|Bulgarien bg 73 f4f4f1 1f8a4c|Luxemburg lu 73 c8202f 6cb6e6|Belarus by 71 c8202f 1f8a4c|Armenien am 71 c8202f e08a1f|Kazakstan kz 71 6cb6e6 f2c230|Azerbajdzjan az 70 1c2f5e c8202f|Estland ee 70 2a62b8 17191d|Cypern cy 70 2a62b8 f4f4f1|Lettland lv 69 7a1f2d f4f4f1|Litauen lt 69 f2cf33 1f6b3a|Färöarna fo 69 f4f4f1 23408e|Moldavien md 67 23408e f2c230|Malta mt 66 c8202f f4f4f1|Andorra ad 62 23408e f2c230|Gibraltar gi 60 c8202f f4f4f1|Liechtenstein li 59 23408e c8202f|San_Marino sm 55 6cb6e6 f4f4f1'),
  W: [], V: { 'Sydamerika': LNR('Brasilien br 95 f4d435 1f7a43|Argentina ar 95 8fc3ea f4f4f1|Uruguay uy 89 7db4e2 17191d|Colombia co 89 f2cf33 23408e|Ecuador ec 87 f2cf33 23408e'), 'Afrika': LNR('Marocko ma 90 b81f2d 1f6b3a|Senegal sn 87 f4f4f1 1f8a4c|Nigeria ng 85 1f8a4c f4f4f1|Egypten eg 83 c8202f 17191d|Ghana gh 81 f4f4f1 17191d|Elfenbenskusten ci 85 ef7d1a f4f4f1|Kamerun cm 82 1f8a4c c8202f'), 'Nord- och Mellanamerika': LNR('Mexiko mx 84 1f6b3a f4f4f1|USA us 84 f4f4f1 1c2f5e|Kanada ca 82 c8202f f4f4f1|Costa_Rica cr 77 c8202f 23408e'), 'Asien och Oceanien': LNR('Japan jp 86 23408e f4f4f1|Sydkorea kr 83 c8202f 17191d|Iran ir 81 f4f4f1 1f8a4c|Australien au 80 f2cf33 1f6b3a|Irak iq 74 1f8a4c f4f4f1') }
};
for (const v in LNAT.V) for (const x of LNAT.V[v]) { x[5] = v; LNAT.W.push(x); }
const LNLAG = NATK, LGR = 'ABCDEFGHIJKL', LBR = [5, 10, 15], LRR = [[[0, 1], [2, 3]], [[0, 2], [3, 1]], [[0, 3], [1, 2]], [[1, 0], [3, 2]], [[2, 0], [1, 3]], [[3, 0], [2, 1]]], LKO = ['Åttondelsfinal', 'Kvartsfinal', 'Semifinal', 'Final'];
const NALL = [...LNAT.E, ...LNAT.W], bas9 = { newSeason: G.newSeason, migrate: G.migrate, fresh: G.fresh, value: G.value, hofP: G.hofP, hall: G.hall };
Object.assign(G, {
  land: () => LNLAG[G.club.c], // vårt lands landslag
  // Nya spelare har sitt land från början. Äldre sparningar: efternamnet avgör, förnamnet skiljer om flera länder passar
  natOf(p) {
    if (p.na) return p.na; const [f, ...r] = p.n.split(' '), e = r.join(' '), har = k => FOLK[k][1].some(x => rent(x) === e || x === e) || VAN[k]?.includes(e), L = Object.keys(FOLK).filter(har), eg = G.club.c;
    let k = L.includes(eg) ? eg : L.find(k => FOLK[k][0].includes(f)) || L[0] || (e.endsWith('sson') || FOLK.se[1].some(x => e.endsWith(x)) ? 'se' : eg); const h = hash(p.n), G_ = { af: ['Senegal', 'Nigeria', 'Ghana'], mo: ['Marocko', 'Egypten', 'Irak'], bk: ['Kroatien', 'Serbien', 'Bosnien och Hercegovina', 'Kosovo'], sa: ['Brasilien', 'Argentina'] }[k]; return p.na = G_ ? eg === 'se' && h % 10 < 5 ? 'Sverige' : G_[h % G_.length] : NATK[k] || NATK[eg];
  },
  // Åtta grupper i Europa. I VM-år spelar de andra världsdelarna egna kval bredvid: fyra grupper, en per världsdel
  llNew() {
    const S = G.S, vm = S.season % 2 === 0, my = G.land(), q = x => ({ n: x[0], k: x[1], st: +(x[2] + (R() - .5) * 6).toFixed(1), a: x[3], b: x[4], w: 0, d: 0, l: 0, gf: 0, ga: 0 }), e = LNAT.E, i0 = e.findIndex(x => x[0] === my);
    const topp = e.slice(0, 24), rest = shuf(e.slice(24)).slice(0, 8), E_ = [...topp, ...rest]; if (i0 >= 0 && !E_.includes(e[i0])) E_[E_.length - 1] = e[i0];
    const tm = E_.map(q).sort((a, b) => b.st - a.st), g = Array.from({ length: 8 }, () => []), v = Array(8).fill('Europa'); for (let p = 0; p < 4; p++) shuf([0, 1, 2, 3, 4, 5, 6, 7]).forEach((k, i) => g[k].push(p * 8 + i));
    if (vm) for (const d in LNAT.V) { const L = [...LNAT.V[d]].map(x => [x[2] + R() * 8, x]).sort((a, b) => b[0] - a[0]).slice(0, 4).map(x => q(x[1])).sort((a, b) => b.st - a.st); g.push(L.map((_, i) => tm.length + i)); v.push(d); tm.push(...L); }
    S.ll = { s: S.season, typ: vm ? 'VM' : 'EM', v, g, tm, d: 0, nw: [] };
  },
  llInit() { const S = G.S; if (S.ll?.s === S.season) return; G.llNew(); const n = S.fin ? 6 : LBR.filter(r => S.lg.r > G.vid(r)).length * 2; for (let i = 0; i < n; i++) G.llDay({}, 1); },
  migrate() { const r = bas9.migrate(); G.fyllNu(); G.llInit(); return r; }, fresh(id, f) { bas9.fresh(id, f); G.llInit(); return G.S; }, newSeason() { bas9.newSeason(); if (G.S.ll) G.llNew(); },
  // Hur många gruppomgångar som ska vara spelade just nu
  llDue: () => { const S = G.S, L = S.ll; return !!L && L.d < 6 && L.d < (S.lg.r >= S.lg.fx.length ? 3 : LBR.filter(r => S.lg.r >= G.vid(r)).length) * 2; },
  llFix() { const L = G.S.ll; if (L.d < 6) return L.g.flatMap((g, k) => LRR[L.d].map(([a, b]) => ({ i: g[a], j: g[b], g: k }))); const H = L.ko?.[L.r]; return H ? H.map(x => ({ i: x[0], j: x[1] })) : []; },
  llTab: k => { const L = G.S.ll; return G.rank(L.g[k].map(i => L.tm[i])); },
  // Uttagna spelare från vår trupp
  llCall(skip) { const S = G.S, L = S.ll, o = []; for (const p of S.pl) { if (p.inj || p.act === 'rehab') continue; const i = L.tm.findIndex(t => t.n === G.natOf(p)); if (i < 0 || p.sk < L.tm[i].st * .9 || skip && !skip.has(i)) continue; if (o.filter(x => x[1] === i).length < 6) o.push([p, i]); } return o; },
  llXI(i) {
    const L = G.S.ll, t = L.tm[i], mine = G.llCall().filter(x => x[1] === i).map(x => x[0]).sort((a, b) => b.sk - a.sk), sl = FSP['433'], era = Math.floor(G.S.season / 5);
    const o = sl.map((sp, j) => G.seeded(hash(t.n + era + '|' + j) * 7 + j, () => { const sk = clamp(Math.round(t.st * (.93 + R() * .12)), 40, 99); return { pos: SPG[sp], sp, v: sk, p: G.shape({ id: 'n' + i + '-' + j, n: seedName(t.k, t.n, j + era * 20), pos: SPG[sp], sp, ft: footFor(sp), sk, pot: 99, age: ri(21, 33) }) }; }));
    for (const p of mine) { let j = o.findIndex(x => x.sp === p.sp && !x.me); if (j < 0) j = o.findIndex(x => x.pos === p.pos && !x.me); if (j >= 0) o[j] = { ...o[j], p: { ...p, id: 'me' + p.id }, v: p.sk, me: p.id }; } return o;
  },
  // En match som datorn spelar men som går att titta på
  llMatch(f) {
    const L = G.S.ll, A = L.tm[f.i], B = L.tm[f.j], ko = L.d > 5, lu = G.llXI(f.i), ox = G.llXI(f.j).map(x => ({ p: x.p, me: x.me }));
    return { spec: 1, f, ko, k: 'LL', c: 'LL', home: true, fin: 1, x: 10, n1: A.n, n2: B.n, t: ko ? `${L.typ}, ${LKO[L.r].toLowerCase()}` : `${L.typ}-kval${L.v && L.v[f.g] !== 'Europa' ? ' i ' + L.v[f.g] : ''}, grupp ${LGR[f.g]}`, opp: { n: B.n, c: B.a, f: '433', st: B.st }, ca: A.a, cb: A.b, lu, ox, oo: [], me: A.st, op: B.st, form: '433', plan: 'std', tac: 1, cheer: 0, talk: 0, g: [0, 0], min: 0, ev: [], rd: [0, 0], subs: 0, fresh: 0, used: [], gone: [], sc: [], sh: [0, 0], so: [0, 0], xg: [0, 0], sl: [], hq: [], hurts: [], mos: 0, dA: 1, dC: 1, qd: 0, att: ko ? 67000 : 48000 };
  },
  specMin(m) { G.cards(m); const q = (m.me * .87 ** m.rd[0] * (m.ko ? 1 : 1.03) / (m.op * .87 ** m.rd[1])) ** 3.5; let e = null; if (R() < .062 * q) e = { s: 0 }; else if (R() < .062 / q) e = { s: 1 }; if (!e) return null; e.x = .27 * (.25 + 1.5 * R()); e.g = R() < e.x; e.i = e.s ? G.wpick([36, 25, 17, 13, 9].map((w, j) => m.oo[10 - j] ? 0 : w)) : G.shooter(m); G.shotx(m, e); m.sh[e.s]++; if (e.g || R() < .4) { m.so[e.s]++; m.sl[m.sl.length - 1].o = 1; } return e; },
  llSim(A, B, ko) { const q = (A.st / B.st) ** 3.5; return [poi((ko ? 1.35 : 1.5) * q), poi((ko ? 1.35 : 1.25) / q)]; },
  // Spelar klart omgången. done['i-j'] = matcher vi redan har tittat på. tyst: inga händelser för våra spelare
  llDay(done = {}, tyst) {
    const S = G.S, L = S.ll, ko = L.d > 5, F = G.llFix(), my = tyst ? [] : G.llCall(), news = [], put = (t, f, g) => { t.gf += f; t.ga += g; t[f > g ? 'w' : f < g ? 'l' : 'd']++; };
    const res = F.map(f => { const A = L.tm[f.i], B = L.tm[f.j], m = done[f.i + '-' + f.j], g = m ? m.g : G.llSim(A, B, ko); let p = m?.pen || null; if (!ko) { put(A, ...g); put(B, g[1], g[0]); } else if (g[0] === g[1] && !p) p = R() < .5 ? pick([[5, 4], [4, 2], [4, 3]]) : pick([[4, 5], [2, 4], [3, 4]]);
      for (const [q, i] of my) { const s = i === f.i ? 0 : i === f.j ? 1 : -1; if (s < 0) continue; const w = m && m.sc.filter(x => x.s === s && x.n === q.n).length, n = m ? w : Array.from({ length: g[s] }, () => R() < { A: .22, M: .1, B: .04, MV: 0 }[q.pos]).filter(Boolean).length; q.lk = (q.lk || 0) + 1; q.lm = (q.lm || 0) + n; const o = { n: q.n, l: L.tm[i].n, g: n }; if (R() < .03) { q.inj = ri(1, 3); q.act = 0; o.inj = q.inj; } else if (R() < .1 && q.sk < G.top(q)) { G.up(q); o.up = 1; } news.push(o); }
      return [f.i, f.j, ...g, p]; });
    L.last = res; L.nw = news; if (!ko) { L.d++; if (L.d === 6) G.llDraw(); return { res, news, ko }; }
    const H = L.ko[L.r]; res.forEach((x, k) => { H[k] = [x[0], x[1], x[2], x[3], x[4], x[2] > x[3] || x[4] && x[4][0] > x[4][1] ? x[0] : x[1]]; }); const W = H.map(x => x[5]); if (W.length === 1) { L.ch = L.tm[W[0]].n; (S.llh ||= []).push([S.season, L.typ, L.ch]); for (const [q, i] of my) if (i === W[0]) { q.lt = (q.lt || 0) + 1; } } else { L.r++; L.ko[L.r] = W.filter((_, k) => k % 2 === 0).map((w, k) => [w, W[k * 2 + 1]]); } return { res, news, ko };
  },
  // EM: de två bästa i varje grupp. VM: Europas gruppettor och de två bästa från varje annan världsdel
  llDraw() {
    const L = G.S.ll; if (!L.v) return G.llDraw0(); const ix = t => L.tm.findIndex(x => x.n === t.n), tb = L.g.map((_, k) => G.llTab(k)), vm = L.typ === 'VM', A = tb.slice(0, 8).map(t => t[0]), B = vm ? tb.slice(8).flatMap(t => t.slice(0, 2)) : tb.map(t => t[1]);
    const sa = shuf(A.map((t, k) => [t, k])), sb = shuf(B.map((t, k) => [t, k])); if (!vm) for (let i = 0; i < 8; i++) if (sa[i][1] === sb[i][1]) { const j = (i + 1) % 8; [sb[i], sb[j]] = [sb[j], sb[i]]; } L.q = [...A, ...B].map(ix); L.ko = [sa.map((x, i) => [ix(x[0]), ix(sb[i][0])])]; L.r = 0;
  },
  llDraw0() { const L = G.S.ll, tb = L.g.map((_, k) => G.llTab(k)), ix = t => L.tm.findIndex(x => x.n === t.n), o = (a, b) => G.pts(b) - G.pts(a) || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf, W = tb.map(t => t[0]).sort(o), S2 = tb.map(t => t[1]).sort(o), T3 = tb.map(t => t[2]).sort(o).slice(0, 4), s = [...W, ...S2, ...T3].map(ix); L.q = s; L.ko = [[0, 7, 3, 4, 1, 6, 2, 5].map(k => [s[k], s[15 - k]])]; L.r = 0; },
  value: p => Math.round(bas9.value(p) * (1 + .02 * Math.min(15, p.lk || 0))), hofP: p => bas9.hofP(p) + (p.cr ? Math.round((p.lk || 0) * 1.5 + (p.lt || 0) * 30) : 0),
  hall(p, w, to) { const e = bas9.hall(p, w, to); if (e && p.lk) { e.lk = p.lk; e.na = p.na; e.lt = p.lt || 0; } return e; }
});
