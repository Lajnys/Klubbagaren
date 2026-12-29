// Kontrakt, löner, lån in, pensionering och hall of fame. Ingen DOM här.
// p.lon lön per säsong, p.kt sista säsongen på kontraktet, p.slut säsongen han lägger av, p.from klubben han är lånad från, p.cr karriären hos oss
const KMUL = { 1: 1.15, 2: 1.05, 3: 1, 5: .95 }, MAXAGE = p => p.sp === 'MV' ? 42 : 40;
const HOFM = 10, HOFL = [[700, 'Ikon'], [350, 'Legend'], [150, 'Profil']], hofN = x => HOFL.find(a => x >= a[0])?.[1] || '';
const bas5 = { people: G.people, buy: G.buy, bid: G.bid, sellTo: G.sellTo, endMatch: G.endMatch, endSeason: G.endSeason, loan: G.loan, value: G.value, fresh: G.fresh, grow: G.grow };
Object.assign(G, {
  // ---- Kontrakt och löner ----
  lonF: (p, len = 3) => sig(Math.max(5, 95 * 1.15 ** p.sk * .14 * KMUL[len])), lens: p => p.age > 33 ? [1] : p.age > 30 ? [1, 2] : [1, 2, 3, 5],
  sign(p, len) { const S = G.S; p.lon = G.lonF(p, len); p.kt = S.season + len - 1; return p; }, // nytt kontrakt, den här säsongen räknas
  ext(p, len) { p.lon = G.lonF(p, len); p.kt = G.S.season + len; }, // förlängning, räknas från nästa säsong
  ut: () => G.S.pl.filter(p => !p.from && !p.slut && p.kt <= G.S.season), extAll(a = G.ut()) { for (const p of a) G.ext(p, Math.min(2, Math.max(...G.lens(p)))); return a.length; },
  payroll: () => G.S.pl.reduce((s, p) => s + (p.loan ? 0 : p.lon || 0), 0), part: () => clamp(1 - G.S.lg.r / G.S.lg.fx.length, 0, 1),
  // Att bryta kostar halva lönen för den tid som är kvar
  brytC: p => sig(Math.max(0, (p.lon || 0) * (Math.max(0, p.kt - G.S.season) + G.part()) * .5)),
  bryt(p) { const S = G.S, c = G.brytC(p); if (S.pl.length <= 8 || p.loan || p.from || S.kr < c) return false; S.kr -= c; S.pl = S.pl.filter(x => x !== p); S.tf.bd = S.tf.bd.filter(b => b.id !== p.id); G.hall(p, 'Kontraktet bröts'); return true; },
  kont(p) { const S = G.S; if (p.from) return; if (!p.kt) { p.kt = S.season + Math.min(Math.max(...G.lens(p)), pick([2, 2, 3, 3, 5])) - 1; p.lon = G.lonF(p); } p.cr ||= { f: S.season, r: (p.st?.r || 0), rm: (p.st?.m || 0), l: 0, k: 0, cu: [], b: [0, 0], hi: p.sk }; p.mt ||= 0; p.tg ||= 0; },
  people() { bas5.people(); G.S.hof ||= []; if (!G.S.rk) { G.S.rk = G.S.hof.map(e => ({ n: e.n, m: e.m, g: e.g, f: e.f, t: e.t })); G.rkTrim(); } G.S.hof.length = Math.min(HOFM, G.S.hof.length); for (const p of G.S.pl) G.kont(p); },
  buy(p, len = 3) { const r = bas5.buy(p); if (r) { G.sign(p, Math.min(len, Math.max(...G.lens(p)))); G.kont(p); G.idol(p); } return r; },
  bid(p, k) { const q = bas5.bid(p, k); if (q) { G.sign(q, Math.min(3, Math.max(...G.lens(q)))); G.kont(q); G.idol(q); } return q; },
  sellTo(p, n, kr) { if (p.from) return 0; const r = bas5.sellTo(p, n, kr); if (r) G.hall(p, 'Såld till ' + n); return r; },
  loan(p) { return !p.from && !p.slut && bas5.loan(p); }, fri: p => !p.loan && !p.from && !p.slut, value: p => Math.round(bas5.value(p) * (p.slut ? .3 : 1)),
  fresh(id, f) { bas5.fresh(id, f); G.people(); return G.S; },
  // ---- Låna in från andra klubbar, säsongen ut ----
  lanC: p => sig(G.value(p) * .16 * Math.max(.25, G.part())),
  lanWhy(p) { const S = G.S; return !G.want(p) ? 'Vill spela på högre nivå' : G.squad(p.club).findIndex(q => q.id === p.id) < 3 ? 'En av deras tre bästa lånas inte ut' : S.pl.filter(q => q.from).length >= 3 ? 'Ni har redan tre inlånade' : S.pl.length >= G.plCap() ? 'Truppen är full' : ''; },
  lana(p) { const S = G.S, T = S.tf, c = G.lanC(p), n = p.club; if (G.lanWhy(p) || S.kr < c) return null; const a = G.ref(n).st, g = p.raw ? null : G.gen(n, p.j), q = G.take(p); S.kr -= c; T.kop += c; G.pay(n, c); q.from = n; q.hem = { j: p.j, g: g?.g, r: g?.r, raw: !!p.raw, d: +(a - G.ref(n).st).toFixed(1) }; q.lon = G.lonF(q); q.bt = S.stat.m; S.pl.push(q); G.nums(); G.nyhet(q, n, G.club.n, 0); return q; },
  hemlan(p) { const S = G.S, T = S.tf, h = p.hem, n = p.from; S.pl = S.pl.filter(x => x !== p); const o = T.o[n]?.[h.j]; if (h.raw) { if (G.dom(n)) (T.i[n] ||= []).push({ id: p.id, n: p.n, sp: p.sp, ft: p.ft, sk: p.sk, pot: p.pot, age: p.age, at: p.at, cm: p.cm, kg: p.kg }); } else if (o && o[0] === h.g) { if (h.r) o[1] = h.r; else { delete T.o[n][h.j]; if (!Object.keys(T.o[n]).length) delete T.o[n]; } } if (h.d) G.shift(n, h.d); },
  // ---- Skorna på hyllan: två chanser per säsong att flagga, vid start och halvvägs ----
  flagga() { const out = []; for (const p of G.S.pl) { if (p.slut || p.from) continue; const a = p.age - (p.sp === 'MV' ? 2 : 0), c = a >= 40 ? 1 : { 33: .04, 34: .1, 35: .2, 36: .3, 37: .42, 38: .55, 39: .75 }[a] || 0; if (R() < c) { p.slut = G.S.season; p.ls = 0; G.S.tf.bd = G.S.tf.bd.filter(b => b.id !== p.id); out.push([p.n, p.age]); } } return out; },
  // ---- Hall of fame ----
  hofP(p) { const c = p.cr; return c ? Math.round((p.mt || 0) + (p.tg || 0) * 2.5 + c.l * 4 + c.cu.length * 20 + (G.S.season - c.f) * 4 + c.k * .3) : 0; },
  hall(p, w, to = G.S.season) { const S = G.S, pt = G.hofP(p); if (!p.from && p.mt) { S.rk.push({ n: p.n, m: p.mt, g: p.tg || 0, f: p.cr?.f || to, t: to }); G.rkTrim(); } if (p.from || pt < 150) return null; const c = p.cr, e = { id: p.id, n: p.n, sp: p.sp, ft: p.ft, nr: p.nr, a: p.age, f: c.f, t: to, m: p.mt, g: p.tg, r: c.rm ? +(c.r / c.rm).toFixed(1) : 0, l: c.l, k: c.k, cu: c.cu, b: c.b, hi: Math.max(c.hi, p.sk), at: c.at || [...p.at], w, pt }; S.hof.push(e); S.hof.sort((a, b) => b.pt - a.pt); const u = S.hof.length > HOFM ? S.hof.pop() : null; if (u === e) return null; if (u) e.ut = u.n; for (const q of S.pl) G.idol(q); return e; },
  // Rekorden sparas för sig, så att den som inte får plats på väggen ändå räknas
  rkTrim() { const S = G.S, k = new Set(['m', 'g'].flatMap(x => [...S.rk].sort((a, b) => b[x] - a[x]).slice(0, 10))); S.rk = S.rk.filter(x => k.has(x)); },
  // Unga ser upp till en legend i samma lagdel, annars till den största
  idol(p) { const H = G.S.hof; if (p.age > 21 || p.fb || p.from || !H?.length) return; p.fb = (H.find(e => SPG[e.sp] === p.pos) || H[0]).n; },
  rek(k) { return [...G.S.rk.map(e => ({ n: e.n, v: e[k], y: `säsong ${e.f === e.t ? e.f : `${e.f}–${e.t}`}` })), ...G.S.pl.filter(p => !p.from).map(p => ({ n: p.n, v: (k === 'm' ? p.mt : p.tg) || 0, y: 'spelar fortfarande', me: 1, id: p.id, nr: p.nr }))].filter(x => x.v).sort((a, b) => b.v - a.v).slice(0, 10); },
  title(n, a) { for (const x of G.S.cups.slice(n)) for (const p of a) p.cr?.cu.push(x); },
  grow(a) { const f = a.filter(p => p.fb); return f.length && R() < .3 ? pick(f) : bas5.grow(a); },
  endMatch(m) {
    const S = G.S, n = S.cups.length, kap = G.role('c', m.lu)?.p, out = bas5.endMatch(m); for (const x of m.rt) { const p = S.pl.find(q => q.id === x.id); if (!p?.cr) continue; const c = p.cr; c.r += x.r; c.rm++; if (x === m.rt[0]) c.l++; if (kap === p) c.k++; if (p.sk >= c.hi) { c.hi = p.sk; c.at = [...p.at]; } }
    if (S.cups.length > n) G.title(n, S.pl.filter(p => (p.st?.m || 0) > 2 && !p.from));
    if (m.k === 'L') { const w = Math.round(G.payroll() / S.lg.fx.length); out.lon = Math.min(w, Math.max(0, Math.floor(S.kr))); S.kr -= out.lon; if (out.lon < w) { S.mor = clamp((S.mor || 0) - 1, -5, 5); out.skuld = 1; } if (S.lg.r === S.lg.fx.length / 2) { out.slut = G.flagga(); out.kut = G.ut().length; } } return out;
  },
  endSeason() {
    const S = G.S, s = S.season, n = S.cups.length, pay = G.payroll(), was = S.pl.map(p => ({ p, st: p.st || { m: 0, g: 0 }, age: p.age })); for (const { p, st } of was) if (p.cr && st.g > p.cr.b[0]) p.cr.b = [st.g, s];
    const r = bas5.endSeason(); G.title(n, was.filter(x => x.st.m > 4 && !x.p.from).map(x => x.p)); r.hall = []; r.hem = []; r.fria = []; r.pay = pay; const go = (p, w) => { if (p.loan) G.recall(p); S.pl = S.pl.filter(x => x !== p); const a = p.age; p.age = was.find(x => x.p === p)?.age || a; const e = G.hall(p, w, s); if (e) r.hall.push([e.n, hofN(e.pt), e.pt, e.ut]); };
    for (const { p, age } of was) { if (!S.pl.includes(p)) continue; if (p.from) { r.hem.push([p.n, p.from]); G.hemlan(p); } else if (p.slut) { r.quit.push([p.n, age, p.mt || 0]); S.sup += Math.round(S.sup * .01); go(p, 'Lade skorna på hyllan'); } else if (p.kt <= s) { r.fria.push(p.n); go(p, 'Kontraktet gick ut'); } }
    if (r.youth && S.pl.includes(r.youth)) { G.sign(r.youth, 3); G.kont(r.youth); } for (const p of S.pl) { G.kont(p); G.idol(p); if (p.fb && p.age < 22 && p.sk < G.top(p) && R() < .5) { G.up(p); r.grew.push([p.n, 1]); } }
    r.slut = G.flagga(); G.nums(); return r;
  }
});
