// Landslagens spelare: riktiga klubbar, statistik och köp. Ingen DOM här.
// Utländska landslagsmän har id "z:Land|plats". De finns inte i någon trupp, men kan köpas som andra. S.tf.o["L:Land"] minns vilka som köpts.
// p.lh: egna spelares landskamper per säsong [{ s, typ, m, g, a, r }], p.lf: de fem senaste { o motståndare, l resultat, g, a, r, t }
const KNAT = Object.fromEntries(Object.entries(NATK).map(([k, n]) => [n, k])), LBAS = Object.fromEntries(NALL.map(x => [x[0], x[2]]));
const bas26 = { pf: G.pf, take: G.take, known: G.known, lanWhy: G.lanWhy, squad: G.squad, llMatch: G.llMatch, goal: G.goal, specMin: G.specMin, llDay: G.llDay, ask_: G.ask_ };
let llC = new Map();
Object.assign(G, {
  // Vilka klubbar landets spelare finns i. Ju bättre spelare, desto större klubb
  llKlubb(k, sk) {
    const ej = n => n !== G.club.n && !G.dom(n), eg = (NAT[k]?.[3] ? sp_(NAT[k][3]) : []).filter(ej), hem = 'en es de it fr'.includes(k) && eg.length > 5 && R() < .62, L = hem ? [eg.slice(0, sk > 88 ? 7 : 20)] : sk > 89 ? [EUP[2].slice(0, 20), EUP[2]] : sk > 83 ? [EUP[2], EUP[1]] : sk > 76 ? [EUP[1], EUP[0], eg.slice(0, 8)] : [EUP[0], eg, eg], q = L.filter(a => a.length), a = q[R() * q.length | 0].filter(ej); return a.length ? a[R() * a.length | 0] : EUP[0][R() * 30 | 0];
  },
  llSp(land, j) {
    const n = 'L:' + land, e = G.gen(n, j), k = KNAT[land] || 'se', sp = [...FSP['433'], 'MV', 'MB', 'VB', 'CM', 'CAM', 'HY', 'ST'][j], st = G.S.ll?.tm.find(t => t.n === land)?.st || LBAS[land] || 75, key = [n, j, e.g, e.r, G.S.season, G.S.club, st].join('|'); let p = llC.get(key); if (p) return p; if (llC.size > 900) llC.clear();
    p = G.seeded(hash(key.split('|').slice(0, 4).join('|')) * 7 + j, () => { const sk = clamp(Math.round((LBAS[land] || st) * ((j < 11 ? .94 : .88) + R() * .1) * (e.r ? .97 : 1)), 30, 99), age = Math.round(19 + R() * 7) + e.q, nm = namn_(k, R), kl = G.llKlubb(k, sk); return G.shape({ id: `z:${land}|${j}`, club: kl, j, land, n: nm, na: land, pos: SPG[sp], sp, ft: footFor(sp), sk, pot: Math.min(99, sk + (age < 24 ? ri(1, 8) : age < 28 ? ri(0, 3) : 0)), age, nr: j < 11 ? [1, 2, 4, 5, 3, 6, 8, 10, 7, 11, 9][j] ?? j + 1 : j + 1 }); }); llC.set(key, p); return p;
  },
  // Hela truppen: startelvan först. Vårt eget lands lag hämtar de bästa från klubbarna i vårt seriesystem
  llTrupp(land) {
    const S = G.S, L = [...Array(18).keys()].map(j => G.llSp(land, j)), mine = S.pl.filter(p => !p.inj && !p.from && G.natOf(p) === land && p.sk >= (S.ll?.tm.find(t => t.n === land)?.st || 99) * .9).sort((a, b) => b.sk - a.sk).slice(0, 6), tag = new Set();
    let D = []; if (land === G.land()) D = [...S.py[8], ...S.py[7]].filter(x => !x.me).flatMap(x => G.squad(x.n).slice(0, 6)).filter(p => p.na === land).sort((a, b) => b.sk - a.sk);
    const ut = L.map((p, j) => { const d = D.find(q => !tag.has(q.id) && q.sp === p.sp && q.sk >= p.sk * .95); if (d) { tag.add(d.id); return d; } return p; });
    for (const p of mine) { let j = ut.slice(0, 11).findIndex(x => x.sp === p.sp && !S.pl.includes(x)); if (j < 0) j = ut.slice(0, 11).findIndex(x => x.pos === p.pos && !S.pl.includes(x)); if (j >= 0) ut[j] = p; } return ut;
  },
  llXI(i) { const t = G.S.ll.tm[i], sl = FSP['433'], S = G.S; return G.llTrupp(t.n).slice(0, 11).map((p, j) => { const eg = S.pl.includes(p); return { pos: SPG[sl[j]], sp: sl[j], v: p.sk, p: eg ? { ...p, id: 'me' + p.id } : p, ...(eg ? { me: p.id } : {}) }; }); },
  pf(id) { const [, l, j] = /^z:(.*)\|(\d+)$/.exec(id) || []; return l ? G.llSp(l, +j) : bas26.pf(id); },
  known: p => String(p.id).startsWith('z:') || bas26.known(p), ask_(p) { return String(p.id).startsWith('z:') ? sig(G.value(p) * (p.sk > 90 ? 1 + (p.sk - 90) * .35 : 1) * 1.35) : bas26.ask_(p); },
  take(p) { if (!String(p.id).startsWith('z:')) return bas26.take(p); const T = G.S.tf, n = 'L:' + p.land, e = G.gen(n, p.j); (T.o[n] ||= {})[p.j] = [e.g, e.r + 1]; return { n: p.n, na: p.land, pos: p.pos, sp: p.sp, ft: p.ft, sk: p.sk, pot: p.pot, age: p.age, at: [...p.at], cm: p.cm, kg: p.kg, id: ++pid, job: 0 }; },
  lanWhy: p => String(p.id).startsWith('z:') ? 'Landslagsspelare lånas inte ut utomlands' : bas26.lanWhy(p),
  // ---- Matcherna ----
  llMatch(f) { const m = bas26.llMatch(f), L = G.S.ll; m.att = Math.round(clamp((L.tm[f.i].st - 45) * 1300, 2500, 62000) * (m.ko ? 1 : .8 + R() * .2)); if (m.ko) m.att = Math.max(m.att, 41000); m.nk = Math.round(clamp(50 + (m.me - m.op) * .6 + (R() - .5) * 10, 30, 70)); m.nd = Math.round(clamp(50 + (R() - .5) * 24, 30, 70)); return m; },
  goal(m, e) {
    bas26.goal(m, e); if (!m.spec) return; const g = m.sc[m.sc.length - 1], L = e.s ? m.ox : m.lu; if (!g || R() > .74) return; const w = L.map((x, i) => x.p && x.p.n !== g.n && !(e.s && m.oo[i]) && !x.out ? PASSV[x.p.sp] || 1 : 0), i = G.wpick(w); if (L[i]?.p && L[i].p.n !== g.n) g.an = L[i].p.n;
  },
  // Betyg för alla på planen i en landskamp
  specRt(m) {
    const h = Math.sign(m.g[0] - m.g[1]), F = (L, s) => L.map((x, i) => { const p = x.p, g = m.sc.filter(q => q.s === s && q.n === p.n).length, a = m.sc.filter(q => q.s === s && q.an === p.n).length, y = m.ev.filter(q => q.s === s && q.n === p.n), noll = !m.g[1 - s], r = 6.2 + (s ? -h : h) * .5 + g * .9 + a * .45 + (noll && 'MVB'.includes(p.pos) ? .5 : 0) + (p.sk - (s ? m.op : m.me)) * .03 + G.seeded(hash(p.n + m.att), () => R() + R() - 1) * .8 - (y.length ? .3 : 0) - (y.some(q => q.t !== 'y') ? 1.2 : 0); return { p, me: x.me, sp: x.sp || p.sp, g, a, r: +clamp(r, 3, 10).toFixed(1) }; });
    return [F(m.lu, 0), F(m.ox, 1)];
  },
  // Egna spelares statistik ur omgången
  llDay(done = {}, tyst) {
    const S = G.S, L = S.ll, typ = L.typ, ko = L.d > 5, vem = new Map(S.pl.map(p => [p, [p.lk || 0, p.lm || 0]])), o = bas26.llDay(done, tyst); if (tyst) return o;
    for (const [p, [lk, lm]] of vem) {
      if ((p.lk || 0) === lk) continue; const g = p.lm - lm, i = L.tm.findIndex(t => t.n === G.natOf(p)), x = o.res.find(q => q[0] === i || q[1] === i); if (!x) continue; const s = x[0] === i ? 0 : 1, my = x[2 + s], de = x[3 - s], m = done[x[0] + '-' + x[1]], sr = m && G.specRt(m)[s].find(q => q.me === p.id);
      const a = m ? sr?.a || 0 : Array.from({ length: Math.max(0, my - g) }, () => R() < ({ A: .16, M: .15, B: .07, MV: 0 })[p.pos]).filter(Boolean).length, r = sr?.r ?? +clamp(6.3 + Math.sign(my - de) * .5 + g * .9 + a * .45 + (!de && 'MVB'.includes(p.pos) ? .5 : 0) + (R() + R() - 1) * .8, 4, 10).toFixed(1);
      const H = p.lh ||= []; let h = H.find(q => q.s === S.season); if (!h) H.push(h = { s: S.season, typ, m: 0, g: 0, a: 0, r: 0 }); h.m++; h.g += g; h.a += a; h.r = +(h.r + r).toFixed(1); (p.lf ||= []).push({ o: L.tm[x[s ? 0 : 1]].n, l: [my, de], g, a, r, t: ko ? typ : typ + '-kval' }); if (p.lf.length > 5) p.lf.shift(); const nw = o.news.find(q => q.n === p.n); if (nw) { nw.a = a; nw.r = r; }
    } return o;
  }
});

// ---- Publik ----
// Klubbar som drar mycket folk oavsett form
const STORP = new Set(['AIK', 'Djurgården', 'Hammarby', 'Malmö FF', 'IFK Göteborg', 'Helsingborgs IF', 'IFK Norrköping', 'IF Elfsborg', 'Örebro SK', 'Sunderland', 'Leeds United', 'Schalke 04', 'Hamburger SV', '1. FC Köln', 'Hertha BSC', '1. FC Nürnberg', 'Real Betis', 'Málaga CF', 'Deportivo La Coruña', 'Bari', 'Palermo', 'Sampdoria', 'Genoa']);
const bas27 = { endMatch: G.endMatch };
Object.assign(G, {
  // Publiken i seriens matcher. Våra egna är de riktiga, övriga räknas ur division, klubb och omgång
  publ(h, b) { const S = G.S, L = S.lg, r = L.r; if (h.me && L.pb) return L.pb; if (b.me && L.pu) return L.pu; const t = G.tierOf(h.me ? G.club.n : h.n), stor = STORP.has(h.n) || EUP[2].includes(h.n) || EUP[1].includes(h.n), k = stor ? .85 + hash(h.n) % 15 / 100 : hash(h.n) % 80 / 100, d = derbyOf(G.club.id, h.n) ? 1.05 : 1; return Math.round(CAP[Math.min(t, CAP.length - 1)] * clamp((.32 + .5 * k + ((h.st || 50) / G.base(t) - 1)) * (.88 + hash(h.n + b.n + r) % 25 / 100) * d, .12, 1)); },
  endMatch(m) {
    const S = G.S, o = bas27.endMatch(m), hem = m.home && !m.neu && !m.fin; if (m.k === 'L') { S.lg.pb = hem ? m.att : 0; S.lg.pu = hem ? 0 : m.att; if (hem) { const p = S.lg.ps ||= [0, 0]; p[0] += m.att; p[1]++; } }
    if (hem && m.att > (S.pr?.[0] || 0)) { if (S.pr) o.prek = 1; S.pr = [m.att, m.opp.n, S.season]; } return o;
  }
});
