// Landslag: tre uppehåll per säsong med två matcher var, sedan mästerskap. Ingen DOM här.
// S.ll = { s: säsong, typ, g: grupper, tm: landslag, d: spelade omgångar (0-6), last, ko: rundor, r, ch, nw: våra spelare }
const LNAT = {
  E: [['England', 'en', 95, '#f4f4f1', '#c8202f'], ['Frankrike', 'fr', 96, '#23408e', '#f4f4f1'], ['Spanien', 'es', 96, '#c8202f', '#f2c230'], ['Tyskland', 'de', 92, '#f4f4f1', '#17191d'], ['Italien', 'it', 91, '#2a62b8', '#f4f4f1'], ['Portugal', 'sa', 93, '#b81f2d', '#1f6b3a'], ['Nederländerna', 'de', 91, '#ef7d1a', '#f4f4f1'], ['Belgien', 'fr', 89, '#c8202f', '#17191d'], ['Kroatien', 'bk', 88, '#d63a3a', '#f4f4f1'], ['Danmark', 'no', 87, '#c8202f', '#f4f4f1'], ['Norge', 'no', 87, '#ba1f33', '#1c2f5e'], ['Sverige', 'se', 86, '#f4cf2f', '#1f5aa6'], ['Schweiz', 'de', 86, '#c8202f', '#f4f4f1'], ['Österrike', 'de', 85, '#c8202f', '#f4f4f1'], ['Serbien', 'bk', 84, '#b3202f', '#1c2f5e'], ['Skottland', 'en', 83, '#1c2f5e', '#f4f4f1'], ['Wales', 'en', 81, '#c8202f', '#1f6b3a'], ['Irland', 'en', 80, '#1f8a4c', '#f4f4f1'], ['Slovenien', 'bk', 79, '#2f8f5a', '#f4f4f1'], ['Bosnien och Hercegovina', 'bk', 78, '#23408e', '#f2c230'], ['Island', 'no', 77, '#23408e', '#c8202f'], ['Montenegro', 'bk', 75, '#b81f2d', '#f2c230'], ['Nordmakedonien', 'bk', 74, '#c8202f', '#f2c230'], ['Färöarna', 'no', 68, '#f4f4f1', '#23408e']],
  W: [['Brasilien', 'sa', 95, '#f4d435', '#1f7a43'], ['Argentina', 'es', 95, '#8fc3ea', '#f4f4f1'], ['Uruguay', 'es', 89, '#7db4e2', '#17191d'], ['Colombia', 'es', 88, '#f2cf33', '#23408e'], ['Marocko', 'mo', 89, '#b81f2d', '#1f6b3a'], ['Senegal', 'af', 86, '#f4f4f1', '#1f8a4c'], ['Nigeria', 'af', 84, '#1f8a4c', '#f4f4f1'], ['Egypten', 'mo', 82, '#c8202f', '#17191d'], ['Mexiko', 'es', 84, '#1f6b3a', '#f4f4f1'], ['USA', 'en', 84, '#f4f4f1', '#1c2f5e']]
};
const LNLAG = { se: 'Sverige', en: 'England', de: 'Tyskland', es: 'Spanien', it: 'Italien' }, LBR = [5, 10, 15], LRR = [[[0, 1], [2, 3]], [[0, 2], [3, 1]], [[0, 3], [1, 2]], [[1, 0], [3, 2]], [[2, 0], [1, 3]], [[3, 0], [2, 1]]], LKO = ['Åttondelsfinal', 'Kvartsfinal', 'Semifinal', 'Final'];
const NALL = [...LNAT.E, ...LNAT.W], bas9 = { newSeason: G.newSeason, migrate: G.migrate, fresh: G.fresh, value: G.value, hofP: G.hofP, hall: G.hall };
Object.assign(G, {
  land: () => LNLAG[G.club.c], // vårt lands landslag
  natOf(p) { if (p.na) return p.na; const e = p.n.split(' ').slice(1).join(' '), ks = Object.keys(FOLK).filter(k => FOLK[k][1].some(x => x.replace(/^(de|van)-/, '$1 ') === e || e.endsWith(x))), k = ks.includes(G.club.c) ? G.club.c : ks[0] || G.club.c, a = NALL.filter(x => x[1] === k), h = hash(p.n); return p.na = k === 'se' ? 'Sverige' : LNLAG[k] && h % 10 < 6 ? LNLAG[k] : a[h % a.length][0]; },
  llNew() {
    const S = G.S, vm = S.season % 2 === 0, my = G.land(), q = x => ({ n: x[0], k: x[1], st: +(x[2] + (R() - .5) * 6).toFixed(1), a: x[3], b: x[4], w: 0, d: 0, l: 0, gf: 0, ga: 0 }), E_ = vm ? [...LNAT.E.slice(0, 14).filter(x => x[0] !== my), LNAT.E.find(x => x[0] === my)].slice(-14) : LNAT.E, tm = [...E_, ...(vm ? LNAT.W : [])].map(q).sort((a, b) => b.st - a.st), g = Array.from({ length: 6 }, () => []);
    for (let p = 0; p < 4; p++) shuf([0, 1, 2, 3, 4, 5]).forEach((k, i) => g[k].push(p * 6 + i)); S.ll = { s: S.season, typ: vm ? 'VM' : 'EM', g, tm, d: 0, nw: [] };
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
    return { spec: 1, f, ko, k: 'LL', c: 'LL', home: true, fin: 1, x: 10, n1: A.n, n2: B.n, t: ko ? `${L.typ}, ${LKO[L.r].toLowerCase()}` : `${L.typ}-kval, grupp ${'ABCDEF'[f.g]}`, opp: { n: B.n, c: B.a, f: '433', st: B.st }, ca: A.a, cb: A.b, lu, ox, oo: [], me: A.st, op: B.st, form: '433', plan: 'std', tac: 1, cheer: 0, talk: 0, g: [0, 0], min: 0, ev: [], rd: [0, 0], subs: 0, fresh: 0, used: [], gone: [], sc: [], sh: [0, 0], so: [0, 0], xg: [0, 0], sl: [], hq: [], hurts: [], mos: 0, dA: 1, dC: 1, qd: 0, att: ko ? 67000 : 48000 };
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
  llDraw() { const L = G.S.ll, tb = L.g.map((_, k) => G.llTab(k)), ix = t => L.tm.findIndex(x => x.n === t.n), o = (a, b) => G.pts(b) - G.pts(a) || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf, W = tb.map(t => t[0]).sort(o), S2 = tb.map(t => t[1]).sort(o), T3 = tb.map(t => t[2]).sort(o).slice(0, 4), s = [...W, ...S2, ...T3].map(ix); L.q = s; L.ko = [[0, 7, 3, 4, 1, 6, 2, 5].map(k => [s[k], s[15 - k]])]; L.r = 0; },
  value: p => Math.round(bas9.value(p) * (1 + .02 * Math.min(15, p.lk || 0))), hofP: p => bas9.hofP(p) + (p.cr ? Math.round((p.lk || 0) * 1.5 + (p.lt || 0) * 30) : 0),
  hall(p, w, to) { const e = bas9.hall(p, w, to); if (e && p.lk) { e.lk = p.lk; e.na = p.na; e.lt = p.lt || 0; } return e; }
});
