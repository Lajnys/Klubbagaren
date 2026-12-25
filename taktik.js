// Lagdelarnas inställning, lagkemi och motståndarnas elva med kort och avstängningar. Ingen DOM här.
// S.ld = { B, M, A } med -1 defensivt, 0 balans, 1 offensivt. S.km[id][id2] = matcher tillsammans (max 20). S.ob[klubb][turnering][namn] = [gula, avstängd]
const LDN = { B: 'Backar', M: 'Mittfält', A: 'Anfall' }, LDT = ['Defensivt', 'Balans', 'Offensivt'];
const LDE = {
  B: { p: [1.05, 1.08], m: [.94, .92], oa: ['il', 'sn'], da: ['ta', 'ni'], t: ['Backarna stannar hemma. Färre lägen åt båda håll.', 'Ytterbackarna följer med upp och slår inlägg. Öppnar för kontringar.'] },
  M: { p: [1.05, 1.06], m: [.94, .93], oa: ['pa', 'st'], da: ['ta', 'ko'], t: ['Mittfältet täcker upp framför backlinjen.', 'Mittfältet fyller på i straffområdet.'] },
  A: { p: [1.05, 1.05], m: [.93, .94], oa: ['st', 'sn'], da: ['ko', 'ta'], t: ['Anfallarna jobbar hem och stör deras uppspel.', 'Anfallarna ligger högt och väntar på djupledsbollar.'] }
};
const LINKS = {}; for (const k in FORMS) { // bara närmaste grannar: ingen linje passerar en annan spelare eller korsar en annan linje
  const P = formPos(k).map(([x, y]) => [x * 168, y * 382]), D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), C = [], L = [];
  const seg = (p, a, b) => { const l = D(a, b) ** 2, t = clamp(((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l, 0, 1); return D(p, [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); };
  const o = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])), X = (a, b, c, d) => o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
  P.forEach((a, i) => P.forEach((b, j) => { if (j > i && D(a, b) < 172 && !P.some((p, n) => n !== i && n !== j && seg(p, a, b) < 34)) C.push([D(a, b), i, j]); }));
  for (const [d, i, j] of C) if (!C.some(([e, a, b]) => e < d + .5 && X(P[i], P[j], P[a], P[b]))) L.push([i, j]); // korsar två lika långa varandra försvinner båda, så att kanterna blir lika
  P.forEach((p, j) => { if (j && formPos(k)[j][1] < .3 && !L.some(([a, b]) => !a && b === j)) L.push([0, j]); }); // målvakten har band med alla backar
  LINKS[k] = L;
}
const bas7 = { str: G.str, tune: G.tune, match: G.match, goal: G.goal, put: G.put, endMatch: G.endMatch, newSeason: G.newSeason, migrate: G.migrate, fresh: G.fresh, cards: G.cards };
Object.assign(G, {
  tInit() { const S = G.S; S.ld ||= { B: 0, M: 0, A: 0 }; S.ob ||= {}; if (!S.km) { S.km = {}; S.pl.forEach((a, i) => S.pl.forEach((b, j) => { if (i < j) { const n = Math.min(20, Math.round(Math.min(a.mt || 0, b.mt || 0) * .7)); if (n) G.pair(a, b, n); } })); } },
  migrate() { const r = bas7.migrate(); G.tInit(); return r; }, fresh(id, f) { bas7.fresh(id, f); G.tInit(); return G.S; },
  // ---- Lagdelar ----
  ldFit(g, v, lu) { const E = LDE[g], L = lu.filter(x => x.pos === g && x.p && !x.out); if (!v || !L.length) return 0; const k = v > 0 ? E.oa : E.da; return L.reduce((s, x) => s + (G.a(x.p, k[0]) + G.a(x.p, k[1])) / 2 / Math.max(1, x.p.sk), 0) / L.length; },
  ldEff(ld, lu) { let a = 1, c = 1; for (const g in LDE) { const v = ld?.[g] || 0; if (!v) continue; const [x, y] = v > 0 ? LDE[g].p : LDE[g].m, k = clamp((G.ldFit(g, v, lu) - .85) * .25, -.05, .04); a *= x * (v > 0 ? 1 + k : 1); c *= y * (v < 0 ? 1 - k : 1); } return [a, c]; },
  tune(m) { bas7.tune(m); const [a, c] = G.ldEff(m.ld, m.lu); m.at *= a; m.cn *= c; },
  // ---- Lagkemi, 0-100 ----
  pair(a, b, d) { const K = G.S.km, [x, y] = a.id < b.id ? [a.id, b.id] : [b.id, a.id]; (K[x] ||= {})[y] = Math.min(20, (K[x][y] || 0) + d); },
  link(a, b) { if (!a || !b) return .12; const [x, y] = a.id < b.id ? [a.id, b.id] : [b.id, a.id], n = G.S.km?.[x]?.[y] || 0; return Math.min(1, n / 14 * .75 + ((G.jun(a) && G.vet(b)) || (G.jun(b) && G.vet(a)) ? .25 : Math.abs(a.age - b.age) < 5 ? .15 : .05) + (a.sp === b.sp || a.ft !== b.ft ? .05 : 0)); },
  kemi(lu, f = G.S.form) { const S = G.S; if (!S.km) return 50; const L = LINKS[f] || LINKS['442'], l = L.reduce((s, [i, j]) => s + G.link(lu[i]?.p, lu[j]?.p), 0) / L.length, ft = lu.reduce((s, x) => s + clamp(((x.p ? x.ft ?? 1 : .8) - .8) / .2, 0, 1), 0) / 11, c = G.role('c', lu); return Math.round(100 * clamp(.52 * l + .23 * ft + .1 * (c ? G.erf(c.p) / 99 : 0) + .15 * ((S.mor || 0) + 5) / 10, 0, 1)); },
  str(lu, fresh) { return bas7.str(lu, fresh) * (1 + (G.kemi(lu, lu.f || G.S.form) - 50) * .0012); },
  lineup_: G.lineup, lineup(c, f = G.S.form) { const o = G.lineup_(c, f); o.f = f; return o; },
  reform_: G.reform, reform(m, k) { G.reform_(m, k); m.lu.f = k; G.tune(m); },
  middC: () => sig(60 + G.payroll() * .04), middOk: () => (G.lvl('krog') || G.lvl('cafe')) && G.S.stat.m >= (G.S.midd ?? -9), // lagmiddag, var femte match
  middag() { const S = G.S, c = G.middC(); if (!G.middOk() || S.kr < c) return false; S.kr -= c; S.midd = S.stat.m + 5; S.pl.forEach((a, i) => S.pl.forEach((b, j) => { if (i < j) G.pair(a, b, 2); })); S.mor = clamp((S.mor || 0) + 1, -5, 5); return true; },
  // ---- Motståndarnas elva ----
  ban: (n, c, nm) => !!G.S.ob?.[n]?.[c]?.[nm]?.[1], bans: (n, c) => Object.entries(G.S.ob?.[n]?.[c] || {}).filter(x => x[1][1]).map(x => x[0]), risk: (n, c) => Object.entries(G.S.ob?.[n]?.[c] || {}).filter(x => x[1][0] === 2 && !x[1][1]).map(x => x[0]),
  // Ordning som i formationen: 0 är målvakten. rep: inte den ordinarie på platsen. miss: ordinarie som är avstängda
  oppXI(n, c) {
    const q = G.squad(n); if (!q.length) return null; const S0 = q.filter(p => p.j < 11), used = new Set(), out = Array(11), miss = []; let loss = 0; const B = q.filter(p => !(p.j < 11) && !G.ban(n, c, p.n));
    for (const p of S0) { const i = 10 - p.j; if (G.ban(n, c, p.n)) { miss.push(p); out[i] = null; } else out[i] = { p }; }
    for (let i = 0; i < 11; i++) if (!out[i]) { const o = S0.find(p => p.j === 10 - i), a = B.filter(p => !used.has(p)).sort((x, y) => (y.pos === o.pos) - (x.pos === o.pos) || y.sk - x.sk)[0]; if (a) { used.add(a); out[i] = { p: a, rep: 1, sp: o.sp }; loss += Math.max(0, o.sk - a.sk * (a.pos === o.pos ? 1 : .8)); } else out[i] = { p: o }; }
    for (const p of B) if (p.raw && !used.has(p)) { const i = out.findIndex(x => x.p.pos === p.pos && x.p.sk < p.sk); if (i >= 0) { out[i] = { p, rep: 1 }; used.add(p); } }
    out.miss = miss; out.loss = loss / 11; return out;
  },
  match(t) { const m = bas7.match(t); m.ld = { ...G.S.ld }; m.ox = G.oppXI(m.opp.n, m.c); m.oo = []; if (m.ox?.loss) m.op *= 1 - clamp(m.ox.loss / m.op, 0, .12); G.tune(m); return m; },
  goal(m, e) { bas7.goal(m, e); const x = e.s && m.ox?.[10 - e.i]; if (x) { const g = m.sc[m.sc.length - 1]; g.n = x.p.n; if (x.rep) g.rep = 1; } },
  // Bokför kort för en motståndare. m: vår match, annars lottas korten
  book(n, c, m) {
    const T = (G.S.ob[n] ||= {})[c] ||= {}, add = (nm, k) => { const r = T[nm] ||= [0, 0]; if (k !== 'y') r[1] = 1; else if (++r[0] >= 3) { r[0] = 0; r[1] = 1; } }; for (const k in T) { if (T[k][1]) T[k][1]--; if (!T[k][0] && !T[k][1]) delete T[k]; }
    if (m) { for (const e of m.ev) if (e.s && (e.t !== 'y' || !m.ev.some(x => x.s && x.key === e.key && x.t !== 'y'))) add(e.n, e.t); } else for (let i = 0; i < 3; i++) if (R() < .5) add(G.sname(n, ri(0, 9)), R() < .05 ? 'r' : 'y'); if (!Object.keys(T).length) delete G.S.ob[n][c];
  },
  put(A, B, x, y) { bas7.put(A, B, x, y); const S = G.S, m = G.m_; if (!S.ob) return; for (const [t, u] of [[A, B], [B, A]]) if (!t.me) { const c = S.lg.tm.includes(t) ? 'L' : S.eu?.tm?.includes(t) ? 'E' : ''; if (c) G.book(t.n, c, u.me && m ? m : null); } },
  endMatch(m) {
    const S = G.S, out = bas7.endMatch(m); if (m.k === 'K') G.book(m.opp.n, 'E', m); const u = [...new Set(m.used)].map(id => S.pl.find(p => p.id === id)).filter(Boolean); u.forEach((a, i) => u.forEach((b, j) => { if (i < j) G.pair(a, b, 1); }));
    const ids = new Set(S.pl.map(p => p.id)); for (const a in S.km) { if (!ids.has(+a)) { delete S.km[a]; continue; } for (const b in S.km[a]) if (!ids.has(+b)) delete S.km[a][b]; } return out;
  },
  newSeason() { G.S.ob = {}; bas7.newSeason(); }
});
