// Legenderna efter tiden hos oss: nya klubbar, avslut och jobb på kontoret. Ingen DOM här.
// e.kl (i S.hof): { c klubb nu, a ålder, sk styrka, x säsongen han la av, k: [{ s säsong, c klubb, t serie, p plats, m, g, r, ti titlar }], o: vill ha jobb, j: säsongen han fick jobb, n: 1 = nej tack }
const bas25 = { hall: G.hall, endSeason: G.endSeason, migrate: G.migrate, endMatch: G.endMatch, pf: G.pf, take: G.take, bid: G.bid, want: G.want, known: G.known, lanWhy: G.lanWhy }, MALD = { ST: .3, HY: .17, VY: .17, CAM: .14, HM: .1, VM: .1, CM: .08, CDM: .04, HB: .03, VB: .03, MB: .04, MV: 0 };
const AVS = a => a >= 40 ? 1 : { 33: .05, 34: .12, 35: .25, 36: .35, 37: .45, 38: .6, 39: .8 }[a] || 0, JOBR = ['tran', 'scout', 'klack'], UTL = 'en klubb utomlands';
Object.assign(G, {
  arvT(e) { for (const [n, a] of Object.entries(G.S.tf?.i || {})) { const p = a.find(p => p.id === e.id || p.n === e.n); if (p) return [n, p]; } return null; }, // han finns i en annan klubbs trupp
  // En legend som fortfarande spelar någon annanstans. Han försvinner aldrig ur sin klubbs trupp
  arvE: p => (G.S.hof || []).find(e => e.kl && !e.kl.x && (e.n === p.n || e.id === p.id) && !G.S.pl.some(q => q.n === e.n)),
  arvAkt: p => !!G.arvE(p),
  arvP(e) { const l = e.kl, p = { id: e.id, n: e.n, na: l.na || e.na, sp: e.sp, ft: e.ft, sk: l.sk, pot: Math.max(l.sk, l.a < 24 ? e.hi : 0), age: l.a, at: [...e.at], cm: l.cm, kg: l.kg, ...(l.po ? { po: l.po } : {}) }; return G.seeded(e.id % 1e6 + 1, () => { p.pos = SPG[p.sp]; G.shape(p); G.fitTo(p, l.sk); return p; }); },
  // Håller ihop ikonsidan och klubbarnas trupper: följer med när han säljs vidare, och sätter tillbaka den som fallit bort
  arvFix() {
    const S = G.S, T = S.tf; if (!T) return; for (const e of S.hof || []) {
      const l = e.kl; if (!l) continue; let h = G.arvT(e); const ut = () => { T.i[h[0]] = T.i[h[0]].filter(p => p !== h[1]); if (!T.i[h[0]].length) delete T.i[h[0]]; };
      if (l.x || S.pl.some(p => p.n === e.n)) { if (h) ut(); continue; } if (h && !G.dom(h[0])) { ut(); h = null; }
      if (h) { l.c = h[0]; h[1].age = l.a; l.sk = h[1].sk; } else if (G.dom(l.c)) { const p = G.arvP(e); delete p.pos; (T.i[l.c] ||= []).push(p); }
    }
  },
  arvId(e) { const h = G.arvT(e); return h ? `y:${h[0]}|${h[1].id}` : `l:${e.id}`; },
  pf(id) { const k = /^l:(\d+)$/.exec(id)?.[1]; if (!k) return bas25.pf(id); const e = (G.S.hof || []).find(e => e.id === +k && e.kl && !e.kl.x); return e && !G.S.pl.some(p => p.n === e.n) ? { ...G.arvP(e), id: String(id), club: e.kl.c, utl: 1 } : null; },
  take(p) { return p.utl ? { n: p.n, na: p.na, pos: p.pos, sp: p.sp, ft: p.ft, sk: p.sk, pot: p.pot, age: p.age, at: [...p.at], cm: p.cm, kg: p.kg, id: ++pid, job: 0 } : bas25.take(p); },
  want: p => p.club && G.arvE(p) ? true : bas25.want(p), known: p => !!G.arvE(p) || bas25.known(p), lanWhy: p => p.utl ? 'Går bara att köpa' : bas25.lanWhy(p),
  bid(p, k) { const e = G.arvE(p), q = bas25.bid(p, k); if (q && e) G.arvAter(e, q); return q; },
  // Hemma igen: matcher, mål, titlar och historik följer med
  arvAter(e, q) {
    const S = G.S, l = e.kl; for (const x of S.skm || []) if (x.id === q.id) x.id = e.id; q.id = e.id; q.mt = e.m; q.tg = e.g; q.cr = { f: e.f, r: e.r * e.m, rm: e.m, l: e.l, k: e.k, cu: [...e.cu], b: [...e.b], hi: Math.max(e.hi, q.sk), at: e.at }; if (e.lk) { q.lk = e.lk; q.lt = e.lt; q.na ||= e.na; } if (e.sh) q.sh = e.sh; if (l.po) q.po = l.po;
    if (l.iko || e.pt > LEGP && q.age < 30) q.iko = 2; if (l.mod || G.modIn && G.modIn(q) <= MODA && q.mt >= MODM && S.season - e.f + 1 >= MODS) q.mod = 1;
    if (e.nr && !S.pl.some(p => p !== q && p.nr === e.nr)) q.nr = e.nr; const i = S.rk ? S.rk.findIndex(r => r.n === e.n && r.f === e.f) : -1; if (i >= 0) S.rk.splice(i, 1); q.ater = 1;
  },
  endMatch(m) { const o = bas25.endMatch(m); G.arvFix(); return o; },
  arvHem: e => G.S.pl.some(p => p.n === e.n && !p.from),
  arvKl: sk => { try { return G.buyers({ sk }, 0) || UTL; } catch { return UTL; } },
  hall(p, w, to) {
    const g0 = p.ater ? G.S.hof.find(x => x.id === p.id) : null; if (g0) G.S.hof = G.S.hof.filter(x => x !== g0);
    const r = bas25.hall(p, w, to), e = G.S.hof.find(x => x.id === p.id && x.t === (to ?? G.S.season)); if (!e || e.kl) return r; const s = /^Såld till (.+)$/.exec(w)?.[1], l = e.kl = { a: p.age, sk: p.sk, k: g0?.kl?.k || [], f: +G.part().toFixed(2), na: p.na, cm: p.cm, kg: p.kg, ...(p.po?.length ? { po: p.po } : {}), ...(p.iko ? { iko: 1 } : {}), ...(p.mod ? { mod: 1 } : {}) };
    if (/skorna/.test(w) || p.slut) { l.x = e.t; G.arvJ(e); } else if (s) l.c = s; else { l.c = G.arvKl(p.sk); if (G.dom(l.c)) G.put_(p, l.c); } return r;
  },
  // En säsong i nya klubben. T: { gf lagets mål, M matcher, st lagets styrka, t serie, p plats, ti titlar }
  arvS(e, s, T) {
    const l = e.kl, q = clamp(l.sk / Math.max(5, T.st || l.sk), .6, 1.5), m = Math.max(1, Math.round(T.M * clamp(.55 + .4 * R() + (q - 1) * .3 - Math.max(0, l.a - 33) * .06, .1, 1)));
    let g = 0; const u = MALD[e.sp] * q * q * m / T.M; for (let i = 0; i < T.gf; i++) if (R() < Math.min(.6, u)) g++; const o = { s, c: l.c, m, g, r: +clamp(6.3 + (q - 1) * 1.4 + g / m * .8 + (T.p && T.p < 4 ? .2 : 0) + (R() - .5) * .5, 5, 9).toFixed(1) }; if (T.t !== undefined) { o.t = T.t; o.p = T.p; } if (T.ti?.length) o.ti = T.ti; l.k.push(o); if (l.k.length > 14) l.k.shift(); return o;
  },
  arvA(e, s) { const l = e.kl; l.a++; if (l.a > 31) l.sk = Math.max(3, l.sk - ri(0, 2)); if (R() < AVS(l.a - (e.sp === 'MV' ? 2 : 0))) { l.x = s; G.arvJ(e); return 1; } return 0; },
  // Vill han tillbaka som ledare? Större legender oftare. Frågan kan komma upp till tre säsonger efter avslutet
  arvJ(e, c) { const l = e.kl; if (!l.o && !l.j && !l.n && R() < (c ?? (e.pt >= 700 ? .8 : e.pt >= 350 ? .65 : .5))) l.o = 1; },
  arvL: () => G.S.hof.filter(e => e.kl?.o && !e.kl.j && !e.kl.n),
  arvV: e => clamp(2 + (e.pt >= 350 ? 1 : 0) + (e.pt >= 700 ? 1 : 0) + ((e.at?.[AI.sp] || 0) >= 80 ? 1 : 0), 2, 5), arvSt: (e, k) => k === 'tran' ? SPG[e.sp] : k === 'scout' ? 'tal' : 'tryck',
  arvW: k => G.staffN() >= G.staffCap() ? 'Klubbhuset är fullt. Bygg ut det eller avskeda någon' : (G.S.staff[k] || 0) >= STAFF[k].max ? 'Ni har redan så många ni får ha' : '',
  arvJobb(e, k) { const S = G.S, l = e.kl; if (!l?.o || l.j || l.n || G.arvW(k)) return null; G.alla20(); const p = G.ny20(k, G.arvV(e), G.arvSt(e, k), e.n); p.a = Math.min(60, l.a + Math.max(0, S.season - (l.x || S.season))); p.h = .8; p.leg = 1; S.staff[k]++; S.ps.push(p); G.staffNames(); l.j = S.season; l.jk = k; return p; },
  endSeason() {
    const S = G.S, s = S.season, A = S.hof.filter(e => e.kl && !e.kl.x), P = []; if (!S.fin) G.finals();
    for (const e of A) {
      const l = e.kl; if (G.arvHem(e)) continue; const h = G.arvT(e); if (h) { l.c = h[0]; l.sk = h[1].sk; } const t = S.py.findIndex(a => a.some(x => x.n === l.c && !x.me)); let T = { M: 34, gf: ri(45, 75), st: l.sk };
      if (t >= 0) { const a = S.py[t], i = a.findIndex(x => x.n === l.c), z = G.league(t)?.tm?.find(x => x.n === l.c), p = S.fin[t].indexOf(i) + 1, M = (a.length - 1) * 2, ti = []; if (p === 1) ti.push(t); if (S.dc?.ch === l.c) ti.push(20); T = { M, gf: z?.gf || Math.round(M * 1.4), st: a[i].st, t, p, ti }; } if (l.f !== undefined) { if (e.t === s) { T.M = Math.max(1, Math.round(T.M * l.f)); T.gf = Math.round(T.gf * l.f); } delete l.f; if (T.M < 3) continue; } P.push([e, G.arvS(e, s, T)]);
    }
    const r = bas25.endSeason(); r.leg = []; for (const [e, o] of P) { const x = G.arvA(e, s); r.leg.push({ n: e.n, ...o, x, a: e.kl.a }); } for (const e of S.hof) if (e.kl?.x && s > e.kl.x && s - e.kl.x < 4) G.arvJ(e);
    G.arvFix(); r.jobb = G.arvL().map(e => e.n); return r;
  },
  // Legender från äldre sparningar får sin fortsättning efterhand uträknad
  migrate() {
    const r = bas25.migrate(), S = G.S; for (const e of S.hof || []) if (!e.kl) {
      const c = /^Såld till (.+)$/.exec(e.w || '')?.[1], l = e.kl = { a: e.a, sk: e.hi, k: [] }; if (/skorna/.test(e.w || '')) { l.x = e.t; G.arvJ(e, 1); continue; } l.c = c || G.arvKl(e.hi);
      for (let s = e.t + 1; s < S.season && !l.x; s++) { G.arvS(e, s, { M: 28, gf: ri(40, 65), st: l.sk }); G.arvA(e, s); } if (l.x) G.arvJ(e, 1);
    } G.arvFix(); return r;
  }
});
