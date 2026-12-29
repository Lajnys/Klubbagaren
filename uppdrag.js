// Scouternas fasta uppdrag, och personalens plats i Hall of fame. Ingen DOM här.
// p.up: scoutens uppdrag (nyckel i UPPD), p.q: vad han letar efter { g lagdel, a högsta ålder, k del av kassan }. S.tip: { id, i scout, m matchen, r pris, u ung }
// p.mt matcher i klubben, p.vi vinster, p.cu titlar, p.sl gör sin sista säsong. S.hofp: personalen i Hall of fame, högst HOFP
const UPPD = {
  mot: { n: 'Nästa motståndare', d: 'Rapporten är klar före varje match.', s: 'mot', c: .35 },
  hit: { n: 'Hitta spelare', d: 'Letar i andra klubbar efter den ni behöver och tipsar efter matcherna.', s: 'fynd', c: .18 },
  tal: { n: 'Talanger', d: 'Letar efter spelare på högst 20 år med hög potential.', s: 'tal', c: .18 },
  kon: { n: 'Kontraspaning', d: 'Sprider rykten så att motståndarna får svårare att förbereda sig på er formation.', s: 'mot', c: .18 }
}, TIPN = 6, TIPM = 5, HOFP = 5;
const bas21 = {}; for (const k of ['endMatch', 'endSeason', 'match', 'blick', 'known', 'ask_', 'bort20', 'migrate', 'fresh', 'newSeason']) bas21[k] = G[k];
Object.assign(G, {
  upInit() { const S = G.S; for (const k of ['kr', 'w', 's', 't', 'sup']) if (!Number.isFinite(S[k])) S[k] = k === 'sup' ? 100 : 0; // lagar en trasig kassa från äldre versioner
    S.tip ||= []; S.hofp ||= []; for (const p of G.alla20()) { p.mt ||= 0; p.vi ||= 0; p.cu ||= []; } },
  migrate() { const r = bas21.migrate(); G.upInit(); return r; }, fresh(id, f) { bas21.fresh(id, f); G.S.tip = []; G.S.hofp = []; G.upInit(); return G.S; },
  scoutar: up => G.alla20().filter(p => p.k === 'scout' && (up === undefined || (p.up || '') === up)), scLedN: () => G.scoutar('').length,
  // Insatsen: nivån, och 40 % mer om styrkan passar uppdraget
  upN: up => G.scoutar(up).reduce((s, p) => s + G.upE(p), 0), upE: (p, up = p.up) => NIV[p.v] * (UPPD[up] && p.s === UPPD[up].s ? 1.4 : 1),
  upC: up => UPPD[up] ? Math.round(G.scCost() * UPPD[up].c) : 0, upCS: () => G.scoutar().reduce((s, p) => s + G.upC(p.up), 0),
  upSatt(p, up) { if (up && !UPPD[up]) return; p.up = up || ''; if (up === 'hit') p.q ||= { g: '', a: 0, k: 1 }; if (up) { const S = G.S; S.sct = (S.sct || []).slice(0, G.scLedN()); } if (up === 'mot') G.upRapp(); },
  upRapp(n = G.next()) { const S = G.S; if (n?.opp && !S.rep[n.opp.n] && G.scoutar('mot').length && !S.upSlut) { S.sct = (S.sct || []).filter(x => x.n !== n.opp.n); G.report(n.opp.n); return !!S.rep[n.opp.n]; } return false; },
  match(t) { G.upRapp(); return bas21.match(t); },
  // Kontraspaning: motståndarna vet mindre om vår formation
  blick() { const b = bas21.blick(), k = b && !G.S.upSlut ? Math.min(.75, .3 * G.upN('kon')) : 0; return k ? { ...b, p: b.p * (1 - k), kon: 1 } : b; },
  // ---- Tips om spelare ----
  tipAv: id => G.S.tip?.find(t => t.id === id), known: p => bas21.known(p) || !!G.tipAv(p.id), ask_(p) { const t = G.tipAv(p.id), v = bas21.ask_(p); return t ? sig(v * t.r) : v; },
  tips() {
    const S = G.S, P = []; S.tip = S.tip.filter(t => S.stat.m - t.m < TIPM && G.pf(t.id) && G.alla20().some(p => p.i === t.i)); const nya = [], lu = G.lineup('L'), jr = G.jr();
    for (const p of G.scoutar()) {
      if (p.up !== 'hit' && p.up !== 'tal') continue; const e = G.upE(p), ung = p.up === 'tal', q = p.q || { g: '', a: 0, k: 1 }; if (R() > .35 + .3 * e) continue;
      const C = S.py.flatMap((a, t) => t >= S.tier - 1 && t <= S.tier + 1 ? a.filter(x => !x.me) : []), max = ung || !q.k ? Infinity : S.kr * q.k; let b = null, bv = 0;
      for (const x of shuf(C).slice(0, Math.round(4 + 5 * e))) for (const z of G.squad(x.n)) {
        if (S.tip.some(t => t.id === z.id) || !G.want(z) || ung && z.age > 20 || !ung && (q.g && z.pos !== q.g || q.a && z.age > q.a)) continue; const c = bas21.ask_(z); if (c > max) continue;
        const bas = lu.filter(y => y.pos === z.pos).reduce((m, y) => Math.min(m, y.v), 99), v = ung ? (z.pot - G.base(S.tier) * 1.1) * 2 + z.sk * .2 : (z.sk - Math.max(bas, jr)) * 3 + (z.pot - z.sk) * .3 + 4 - (max < Infinity ? c / max * 2 : 0); if (v > bv) { bv = v; b = z; }
      }
      if (b) { const t = { id: b.id, i: p.i, m: S.stat.m, r: p.s === 'fynd' ? .87 : .94, u: ung ? 1 : 0 }; S.tip.unshift(t); nya.push({ n: b.n, a: b.age, sp: b.sp, c: b.club, av: p.n, u: t.u }); }
    }
    S.tip.length = Math.min(TIPN, S.tip.length); return nya;
  },
  // ---- Efter matchen ----
  endMatch(m) {
    const S = G.S, n = S.cups.length, L = G.alla20().slice(), out = bas21.endMatch(m), w = m.g[0] > m.g[1]; for (const p of L) { p.mt = (p.mt || 0) + 1; if (w) p.vi = (p.vi || 0) + 1; for (const x of S.cups.slice(n)) (p.cu ||= []).push(x); }
    const c = G.upCS(); S.upSlut = c > S.kr ? 1 : 0; if (c && !S.upSlut) { S.kr -= c; out.sres = c; out.tips = G.tips(); } if (S.upSlut) out.upSlut = 1; G.upRapp(); return out;
  },
  newSeason() { const r = bas21.newSeason(); if (G.S.tip) G.S.tip = []; return r; },
  // ---- Klubbikoner bland personalen ----
  hofS: p => Math.round((p.mt || 0) + (p.vi || 0) * .5 + (p.cu?.length || 0) * 25 + (G.S.season - p.e) * 5 + (p.v - 1) * 5),
  hallS(p, w, to = G.S.season) {
    const S = G.S, pt = G.hofS(p); if (pt < 150) return null; const e = { i: p.i, n: p.n, k: p.k, s: p.s, v: p.v, a: p.a, f: p.e, t: to, m: p.mt || 0, vi: p.vi || 0, cu: p.cu || [], w, pt }; S.hofp ||= []; S.hofp.push(e); S.hofp.sort((a, b) => b.pt - a.pt); const u = S.hofp.length > HOFP ? S.hofp.pop() : null; if (u === e) return null; if (u) e.ut = u.n; return e;
  },
  bort20(p, w = 'Sades upp', to) { const e = G.hallS(p, w, to); bas21.bort20(p); return e; },
  endSeason() {
    const S = G.S, s = S.season, n = S.cups.length, L = G.alla20().slice(), r = bas21.endSeason(); for (const p of L) for (const x of S.cups.slice(n)) (p.cu ||= []).push(x); r.ppen = []; r.psl = [];
    for (const p of G.alla20().slice()) { if (p.sl) { r.ppen.push([p.n, p.a, p.k]); const e = G.bort20(p, 'Gick i pension', s); if (e) (r.hall ||= []).push([e.n, hofN(e.pt), e.pt, e.ut]); } else if (p.a > 60 && R() < (p.a - 60) * .15) { p.sl = 1; r.psl.push([p.n, p.a, p.k]); } } return r;
  }
});
