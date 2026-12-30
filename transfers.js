// Transfermarknaden. Alla klubbar har en trupp som räknas fram ur namn, säsong och styrka, så bara ändringarna sparas i S.tf:
// s0 startsäsong, o borttagna platser, i spelare som flyttat in, k ändrad kassa, ls till salu, bd bud på våra, no avslutade förhandlingar, nw nyheter
const TF0 = s => ({ s0: s, o: {}, i: {}, k: {}, ls: [], bd: [], no: {}, nw: [], kop: 0, sald: 0 });
const sig = n => { const p = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 1); return Math.round(n / p) * p; };
const BENCH = ['MV', 'MB', 'CM', 'HY', 'ST'], SNR = { MV: 1, HB: 2, VB: 3, MB: 4, CDM: 6, CM: 8, CAM: 10, HM: 7, VM: 11, HY: 7, VY: 11, ST: 9 };
let sqC = new Map(), lsC = null;
const bas3 = { migrate: G.migrate, endMatch: G.endMatch, endSeason: G.endSeason, sell: G.sell, scorers: G.scorers, newSeason: G.newSeason, fresh: G.fresh };
Object.assign(G, {
  // Samma frö ger alltid samma spelare
  seeded(seed, f) { const o = RN; let h = seed % 2147483646 + 1; RN = () => (h = h * 16807 % 2147483647) / 2147483647; RN(); RN(); try { return f(); } finally { RN = o; } },
  refs(n) { const S = G.S, o = [], add = a => { for (const x of a) if (x.n === n && !x.me) o.push(x); }; for (const a of S.py) add(a); add(S.lg.tm); if (S.eu?.tm) add(S.eu.tm); if (S.eu?.opp) add([S.eu.opp]); if (S.kv?.tm) add(S.kv.tm); return o; }, ref(n) { for (const a of G.S.py) for (const x of a) if (x.n === n && !x.me) return x; return G.refs(n)[0]; }, dom: n => G.S.py.some(a => a.some(x => x.n === n)), tierOf: n => { const t = G.S.py.findIndex(a => a.some(x => x.n === n)); return t < 0 ? 8 : t; },
  gen(n, j) { const T = G.S.tf, h = hash(n + '|' + j), L = 5 + h % 6, o = (h >> 4) % L, s = G.S.season, g = Math.floor((s + o) / L), x = T.o[n]?.[j], r = x && x[0] === g ? x[1] : 0; return { g, r, q: (s + o) % L, d: g - Math.floor((T.s0 + o) / L) }; },
  sname(n, j) { const e = G.gen(n, j); return seedName(G.dom(n) || RBY[G.club.c + n] ? G.club.c : '', n, j + 20 * e.d + 300 * e.r); },
  slot(n, j) {
    const x = G.ref(n); if (!x) return null; const e = G.gen(n, j), sp = j < 11 ? FSP[x.f || '442'][10 - j] : BENCH[j - 11], nm = G.sname(n, j), na = NATK[nmLand];
    return G.seeded(hash(n + j + '|' + e.g + '|' + e.r) * 7 + j, () => { const age = Math.round(17 + R() * 11) + e.q, f = (j < 11 ? .87 + R() * .32 : .72 + R() * .2) * (e.r ? .96 : 1) * (age < 20 ? .9 : 1), sk = clamp(Math.round(x.st * f), 3, 99), k0 = POT.findIndex(z => z[1] > sk), k = Math.min(4, (k0 < 0 ? 4 : k0) + (R() < (age < 21 ? .5 : age < 26 ? .22 : 0) ? 1 : 0)), z = Math.max(sk, ri(...POT[k])), pot = age > 30 ? Math.min(z, sk + 2) : z; return G.shape({ id: `x:${n}|${j}`, club: n, j, n: nm, na, pos: SPG[sp], sp, ft: footFor(sp), sk, pot, age, nr: j < 11 && FSP[x.f || '442'].indexOf(sp) === 10 - j ? SNR[sp] : 12 + j }); });
  },
  un: (n, p) => G.seeded(p.sd || 1, () => G.shape({ ...p, at: p.at ? [...p.at] : undefined, pos: SPG[p.sp], ft: p.ft || footFor(p.sp), id: `y:${n}|${p.id}`, club: n, raw: p.id })),
  squad(n) { const x = G.ref(n); if (!x) return []; const T = G.S.tf, k = [n, G.S.club, G.S.season, x.st, x.f, JSON.stringify(T.o[n] || 0), (T.i[n] || []).map(p => p.id + '.' + p.sk)].join('|'); let a = sqC.get(k); if (!a) { if (sqC.size > 150) sqC.clear(); a = [...Array(16).keys()].map(j => G.slot(n, j)); a.push(...(T.i[n] || []).map(p => G.un(n, p))); a.sort((p, q) => q.sk - p.sk); sqC.set(k, a); } return a; },
  top3: n => G.squad(n).slice(0, 3),
  pf(id) { const [, n, k] = /^[xy]:(.*)\|(\d+)$/.exec(id) || []; return n ? G.squad(n).find(p => p.id === id) : null; },
  weakest(n) { const a = G.squad(n), g = { MV: 1, B: 4, M: 4, A: 2 }, v = k => { const q = a.filter(p => p.pos === k).slice(0, g[k]); return q.length ? q.reduce((s, p) => s + p.sk, 0) / q.length : 99; }; return Object.keys(g).map(k => [k, v(k)]).sort((a, b) => a[1] - b[1])[0]; },
  known: p => !!G.S.rep[p.club] || G.listed(p.id), listed: id => G.S.tf.ls.some(l => `x:${l[0]}|${l[1]}` === id),
  // ---- Pengar ----
  kassa(n) { const x = G.ref(n); if (!x) return 0; return Math.max(0, Math.round(95 * 1.15 ** (x.st * 1.1) * (2 + hash(n) % 40 / 10)) + (G.S.tf.k[n] || 0)); }, pay(n, v) { if (G.dom(n)) G.S.tf.k[n] = Math.round((G.S.tf.k[n] || 0) + v); },
  ask_(p) { const i = G.squad(p.club).findIndex(q => q.id === p.id); return sig(G.value(p) * (p.sk > 90 ? 1 + (p.sk - 90) * .35 : 1) * (G.listed(p.id) ? 1 : i < 3 ? 1.55 : i < 11 ? 1.25 : 1) * (derbyOf(G.club.id, p.club) ? 1.2 : 1)); },
  want: p => p.sk <= G.base(Math.min(8, G.S.tier)) * 1.25 + 2 || G.rk() > 8, // spelaren måste vilja komma
  shift(n, d) { for (const x of G.refs(n)) x.st = +Math.max(3, x.st + d).toFixed(1); },
  // Flyttar ut en spelare och ger tillbaka honom som vanlig spelare
  take(p) { const T = G.S.tf, n = p.club, st = G.ref(n)?.st || p.sk; if (p.raw) { T.i[n] = T.i[n].filter(q => q.id !== p.raw); if (!T.i[n].length) delete T.i[n]; } else { const e = G.gen(n, p.j); (T.o[n] ||= {})[p.j] = [e.g, e.r + 1]; T.ls = T.ls.filter(l => l[0] !== n || l[1] !== p.j); } if (p.raw || p.j < 11) G.shift(n, -Math.max(0, p.sk - st * .9) / 11 * .7); return { n: p.n, na: p.na, pos: p.pos, sp: p.sp, ft: p.ft, sk: p.sk, pot: p.pot, age: p.age, at: [...p.at], cm: p.cm, kg: p.kg, id: ++pid, job: 0 }; },
  put_(p, n, small) { const T = G.S.tf, x = G.ref(n); if (!x || !G.dom(n)) return; const a = T.i[n] ||= []; a.push(small ? { id: p.id, n: p.n, na: p.na, sp: p.sp, ft: p.ft, sk: p.sk, pot: p.pot, age: p.age, sd: p.id % 1e6 + 1 } : { id: p.id, n: p.n, na: p.na, sp: p.sp, ft: p.ft, sk: p.sk, pot: p.pot, age: p.age, at: p.at, cm: p.cm, kg: p.kg, ...(p.po?.length ? { po: p.po } : {}) }); if (a.length > 4) { a.sort((p, q) => q.sk - p.sk); for (let i = a.length - 1; i >= 0; i--) if (!G.arvAkt?.(a[i])) { a.splice(i, 1); break; } } G.shift(n, Math.max(0, p.sk - x.st * .92) / 11 * .7); const all = Object.entries(T.i); if (all.reduce((s, [, b]) => s + b.length, 0) > 80) { const [m, b] = all.find(([m, b]) => m !== n && b.some(q => !G.arvAkt?.(q))) || []; if (b) { b.splice(b.findIndex(q => !G.arvAkt?.(q)), 1); if (!b.length) delete T.i[m]; } } },
  nyhet(p, a, b, kr) { const T = G.S.tf; T.nw.unshift([p.n, p.sp, p.age, a, b, kr]); T.nw.length = Math.min(14, T.nw.length); },
  // ---- Köpa. k: hur stor del av priset vi bjuder ----
  buyWhy(p) { const S = G.S; return !G.want(p) ? `${p.n} vill spela på högre nivå än ${G.tierName(G.club, S.tier)}` : (S.tf.no[p.id] ?? -1) >= S.stat.m ? 'Klubben vill inte prata mer förrän efter nästa match' : S.pl.length >= G.plCap() ? 'Truppen är full. Sälj någon först.' : ''; },
  bid(p, k) { const S = G.S, c = sig(G.ask_(p) * k); if (G.buyWhy(p) || S.kr < c) return null; if (R() > (k >= 1 ? 1 : k > .85 ? .55 : .22)) { S.tf.no[p.id] = S.stat.m; return 0; } const from = p.club, q = G.take(p); S.kr -= c; S.tf.kop += c; G.pay(from, c); q.bt = S.stat.m; S.pl.push(q); G.nums(); G.nyhet(q, from, G.club.n, c); return q; },
  // ---- Sälja ----
  buyers(p, v) { const a = G.S.py.flat().filter(x => !x.me && x.st > p.sk * .72 && x.st < p.sk * 1.25 && G.kassa(x.n) >= v); return a.length ? pick(a).n : p.sk > 60 ? pick(EUP[p.sk > 85 ? 2 : 1].filter(n => !G.dom(n) && n !== G.club.n)) : null; },
  sellTo(p, n, kr) { const S = G.S; if (S.pl.length <= 8 || p.loan || p.from) return 0; S.pl = S.pl.filter(x => x !== p); S.kr += kr; S.tf.sald += kr; S.tf.bd = S.tf.bd.filter(b => b.id !== p.id); G.pay(n, -kr); G.put_(p, n); G.nyhet(p, G.club.n, n, kr); return kr; },
  sell(p) { const v = Math.round(G.value(p) * .55), n = G.buyers(p, v) || G.buyers(p, 0) || 'en klubb utomlands'; return G.sellTo(p, n, v); },
  bids() { const S = G.S, T = S.tf, out = []; T.bd = T.bd.filter(b => b.e > S.stat.m && S.pl.some(p => p.id === b.id && G.fri(p))); if (S.pl.length <= 8) return out;
    const one = (p, k) => { const v = sig(G.value(p) * k), n = G.buyers(p, v); if (!n || T.bd.length > 7 || T.bd.some(b => b.id === p.id && b.c === n)) return; const b = { id: p.id, c: n, kr: v, e: S.stat.m + 3 }; T.bd.push(b); out.push(b); };
    for (const p of S.pl) if (p.ls && G.fri(p) && R() < .6) one(p, .78 + R() * .32); if (R() < .1) { const B = G.base(S.tier), a = S.pl.filter(p => !p.ls && G.fri(p) && p.sk > B && S.stat.m - (p.bt ?? -9) > 6); if (a.length) one(pick(a), 1 + R() * .35); } return out; },
  more(b) { if (b.x) return null; if (R() < .45) { b.kr = sig(b.kr * 1.15); b.x = 1; return true; } G.S.tf.bd = G.S.tf.bd.filter(x => x !== b); return false; },
  // ---- De andra klubbarna ----
  lists(all) { const S = G.S, T = S.tf, B = G.base(S.tier), C = S.py.flatMap((a, t) => Math.abs(t - S.tier) < 3 ? a.filter(x => !x.me) : []); T.ls = all ? [] : T.ls.filter(() => R() < .72); const G4 = { MV: 1, B: 3, M: 4, A: 3 }, cnt = () => { const c = { MV: 0, B: 0, M: 0, A: 0 }; for (const l of T.ls) { const x = G.ref(l[0]); if (x) c[SPG[l[1] < 11 ? FSP[x.f || '442'][10 - l[1]] : BENCH[l[1] - 11]]]++; } return c; }; for (let i = 0; i < 260; i++) { const c = cnt(), need = Object.keys(G4).filter(k => c[k] < G4[k]); if (!need.length) break; const x = pick(C), j = ri(0, 15); if (!need.includes(SPG[j < 11 ? FSP[x.f || '442'][10 - j] : BENCH[j - 11]]) || T.ls.some(l => l[0] === x.n)) continue; const p = G.slot(x.n, j); if (G.want(p) && p.sk > B * .72) T.ls.push([x.n, j]); } },
  deal_() { const S = G.S; for (let i = 0; i < 14; i++) { const t = ri(0, 8), a = pick(S.py[t].filter(x => !x.me)), b = pick(S.py[Math.max(0, t - ri(0, 1))].filter(x => !x.me)); if (!a || !b || a === b) continue; const p = pick(G.squad(b.n).filter(p => p.raw || p.j < 11)); if (!p || p.sk < a.st * .95 || p.sk > a.st * 1.35) continue; const v = sig(G.value(p) * (1 + R() * .3)); if (G.kassa(a.n) < v) continue; const q = G.take(p); G.put_(q, a.n, 1); G.pay(b.n, v); G.pay(a.n, -v); G.nyhet(q, b.n, a.n, v); return; } },
  tfInit() { if (!G.S.tf) { G.S.tf = TF0(G.S.season); G.lists(1); } },
  migrate() { const r = bas3.migrate(); G.tfInit(); return r; }, fresh(id, f) { bas3.fresh(id, f); G.S.tf = TF0(G.S.season); G.lists(1); return G.S; },
  endMatch(m) { const out = bas3.endMatch(m); if (m.k === 'L' && R() < .85) G.deal_(); G.lists(); out.bids = G.bids(); const T = G.S.tf; for (const k in T.no) if (T.no[k] < G.S.stat.m) delete T.no[k]; return out; },
  endSeason() {
    const r = bas3.endSeason(), S = G.S, T = S.tf; r.tf = [T.kop, T.sald]; T.kop = T.sald = 0; T.bd = []; T.no = {};
    for (const n in T.k) { T.k[n] = Math.round(T.k[n] * .5); if (!T.k[n]) delete T.k[n]; } for (const n in T.o) { for (const j in T.o[n]) if (T.o[n][j][0] !== G.gen(n, j).g) delete T.o[n][j]; if (!Object.keys(T.o[n]).length) delete T.o[n]; }
    for (const n in T.i) { T.i[n] = T.i[n].filter(p => { p.age++; const d = p.age < 24 ? Math.min(ri(0, 3), p.pot - p.sk) : p.age > 31 ? -ri(0, 2) : 0; if (d) { p.sk = Math.max(1, p.sk + d); if (p.at) { p.at = [...p.at]; G.fitTo(p, p.sk); } } return p.age < 35 || !!G.arvAkt?.(p); }); if (!T.i[n].length) delete T.i[n]; } G.lists(1); return r;
  }
});
if (typeof module !== 'undefined') Object.assign(module.exports, { TF0 });
