// Svenska seriesystemet: distrikt under Division 3, regionala förbundsserier ovanför.
// S.nt sparar bara de klubbar som bytt nivå jämfört med 2026. S.kx: vad kvalet till Division 3 gav och hur många som åker ur i distriktet.
const DPOS = { 'Skåne': [.8, 0], 'Blekinge': [1.9, .5], 'Halland': [0, 1.2], 'Småland': [1.6, 1.6], 'Gotland': [4, 1.9], 'Göteborg': [-.9, 2], 'Bohuslän-Dalsland': [-1.2, 2.7], 'Västergötland': [.3, 2.4], 'Östergötland': [2, 2.8], 'Örebro län': [1.6, 3.8], 'Värmland': [.2, 4], 'Södermanland': [2.9, 3.5], 'Stockholm': [3.8, 3.8], 'Uppland': [3.5, 4.4], 'Västmanland': [2.5, 4.1], 'Dalarna': [1.6, 5.2], 'Gästrikland': [3.1, 5.2], 'Hälsingland': [2.9, 6], 'Medelpad': [3.1, 7], 'Jämtland-Härjedalen': [1.4, 7.7], 'Ångermanland': [3.6, 7.7], 'Västerbotten': [4.8, 8.9], 'Norrbotten': [5.8, 10.6] };
const NORR = new Set(['Norrbotten', 'Västerbotten', 'Ångermanland', 'Medelpad', 'Jämtland-Härjedalen', 'Hälsingland', 'Gästrikland', 'Dalarna', 'Uppland', 'Västmanland', 'Stockholm', 'Södermanland', 'Örebro län', 'Värmland']);
const ddist = (a, b) => { const p = DPOS[a], q = DPOS[b]; return p && q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : 0; };
const bas4 = { info: G.info, endMatch: G.endMatch };
Object.assign(G, {
  se: () => G.club.c === 'se', reg: () => RID[G.S.club].r, regOf: x => x.me ? G.reg() : RBY['se' + x.n]?.r, mine: x => { const r = G.regOf(x); return !r || r === G.reg(); },
  natT: k => G.S.nt?.[k.n] ?? k.t,
  serie(t, r = G.reg()) { const n = G.tierName(G.club, t); return !G.se() || t > 6 ? n : t < 4 ? `${n} i ${r}` : t === 6 ? `Ettan ${NORR.has(r) ? 'Norra' : 'Södra'}` : n; },
  // Var en klubb hör hemma när den inte syns i våra serier
  hemma(n) { const k = G.se() && RBY['se' + n]; return k ? G.serie(G.natT(k), k.r) : ''; },
  hidden(t, f = () => true) { const v = new Set(G.S.py.flat().map(x => x.n)); return REG.filter(k => k.c === 'se' && !k.own && k.n !== G.club.n && !v.has(k.n) && G.natT(k) === t && f(k)); },
  // Hur många som åker ur i Division 4: två nya kommer alltid underifrån, plus de från det egna distriktet som ramlar ur Division 3, minus de som går upp
  ordNow: () => G.S.py.map((a, t) => { const me = a.findIndex(x => x.me), o = a.map((_, i) => i).filter(i => i !== me); return G.S.fin ? G.S.fin[t].map(i => a[i]) : t === G.S.tier ? G.table().map(x => a[x.me ? me : o[x.i - 1]]) : G.rank(G.S.oth[t].tm).map(x => a[x.i]); }),
  domino(keep, up2, o = G.ordNow()) { const a = o[4], n = a.length, dn = [a[n - 1], a[n - 2], ...(keep ? [] : [a[n - 3]])], inc = dn.filter(G.mine); return { dn, inc, d: clamp(inc.length + 2 - (up2 ? 2 : 1), 0, 4) }; },
  dNow: () => G.S.kx ? G.S.kx.d : G.domino(true, false).d,
  zone(pos, t = G.S.tier) {
    const n = G.size(t); if (t === 8) { const e = G.quali(pos); if (e) return 'eu' + e.c; } else if (G.se() && (t === 3 || t === 6)) { if (pos < 3) return pos === 1 ? 'up' : 'kv'; } else if (pos < 4) return pos < 3 ? 'up' : 'kv';
    if (!t) return ''; const d = G.se() && t < 4 ? G.dNow() : 2; return pos > n - d ? 'dn' : pos === n - d ? 'kv' : '';
  },
  // Kvalgrupp till Division 3: en nia från Division 3 och tre tvåor från Division 4, alla möter alla en gång
  kvgrupp() {
    const S = G.S, up = S.tier === 3, far = k => k.r !== G.reg(), th = shuf(G.hidden(3, far)), fo = shuf(G.hidden(4, far)), seen = new Set(), pickD = q => { const o = []; for (const k of th) if (o.length < q && !seen.has(k.r)) { seen.add(k.r); o.push(k); } return o; }, o = up ? [fo[0], ...pickD(2)] : pickD(3);
    return { g: 1, hi: 4, r: 0, d3: up ? fo[0].n : G.club.n, tm: [{ me: 1, n: G.club.n }, ...o.map(k => G.mk1(k.n, G.base(G.natT(k)) * (1 + R() * .12)))].map(x => ({ ...x, w: 0, d: 0, l: 0, gf: 0, ga: 0 })) };
  },
  finalsSe() {
    const S = G.S, t = S.tier, o = G.ordNow(), pos = o[t].findIndex(x => x.me) + 1, n = G.size(t); S.kv = null; const at = (l, p) => { const x = o[l][p - 1]; return x.me ? null : x; };
    if (t === 3 && pos === 2 && S.arena >= G.need() || t === 4 && pos === n - 2) S.kv = G.kvgrupp();
    S.kx = { keep: R() < .35, u2: R() < .25 }; S.kx.d = G.domino(S.kx.keep, S.kx.u2, o).d; if (S.kv) return; const d = l => l < 4 ? S.kx.d : 2;
    if (t < 8 && t !== 3 && pos === (t === 6 ? 2 : 3) && S.arena >= G.need()) S.kv = { hi: t + 1, home: false, opp: at(t + 1, G.size(t + 1) - d(t + 1)) };
    else if (t > 0 && pos === n - d(t) && !(t === 3 && pos < 3)) S.kv = { hi: t, home: true, opp: at(t - 1, t === 7 ? 2 : 3) };
  },
  kvNext() { const S = G.S, k = S.kv; return { k: 'P', x: S.tier, home: k.r !== 1, opp: k.tm[k.r + 1], t: `Kval till Division 3, match ${k.r + 1} av 3` }; },
  kvPlay(m) {
    const k = G.S.kv, put = (a, b, x, y) => { for (const [t, f, g] of [[a, x, y], [b, y, x]]) { t.gf += f; t.ga += g; t[f > g ? 'w' : f < g ? 'l' : 'd']++; } }, r = [[2, 3], [3, 1], [1, 2]][k.r]; put(k.tm[0], k.tm[k.r + 1], ...m.g); put(k.tm[r[0]], k.tm[r[1]], ...sim(k.tm[r[0]].st, k.tm[r[1]].st, 0)); k.r++;
    const tb = G.rank(k.tm), p = tb.findIndex(x => x.me) + 1; if (k.r < 3) return `Ni ligger ${['etta', 'tvåa', 'trea', 'fyra'][p - 1]} i kvalgruppen. ${3 - k.r === 1 ? 'En match' : 'Två matcher'} kvar, och bara ettan får plats i Division 3.`;
    k.res = p === 1 ? 'w' : 'l'; k.win = tb[0].n; return p === 1 ? 'Ni vann kvalgruppen och spelar i Division 3 nästa säsong!' : `${k.win} vann kvalgruppen. Det blir ${G.serie(3)} nästa säsong.`;
  },
  info(n) { const r = bas4.info(n); if (r) { if (r.t !== undefined) r.serie = G.serie(r.t); return r; } const x = G.S.kv?.tm?.find(x => x.n === n && !x.me); return x ? { ...x, serie: G.hemma(n) } : null; },
  // Vinnaren av den Etta som inte är vår. Klubbar med ett förflutet högre upp vinner oftare.
  annanEtta(N) { const v = new Set(N.flat().map(x => x.n)), h = NORR.has(G.reg()), a = REG.filter(k => k.c === 'se' && !k.own && k.n !== G.club.n && !v.has(k.n) && G.natT(k) === 6 && NORR.has(k.r) !== h); if (!a.length) return null; const k = a[G.wpick(a.map(k => k.t === 8 ? 6 : k.t === 7 ? 4 : k.t === 6 ? 1.5 : .7))]; return G.mk1(k.n, G.base(6) * (1.08 + R() * .08)); },
  // Ny säsong: rätt antal upp och ner på varje nivå, och varje klubb till serien där den hör hemma
  flyttSe(ord, bar, r) {
    const S = G.S, t0 = S.tier, kv = S.kv, nt = S.nt ||= {}, kx = S.kx || { keep: true, u2: false }, N = ord.map(a => [...a]), nm = a => a.map(x => x.n), rm = (t, a) => N[t] = N[t].filter(x => !a.includes(x)), away = [];
    const lo = t => ord[t].filter(x => !(x.me && bar)), sw = (b, up, dn) => { rm(b, up); rm(b + 1, dn); N[b].push(...dn); N[b + 1] = [...N[b + 1], ...up]; };
    // Vi själva eller motståndaren kan ha avgjort kvalet på planen
    const kval = (b, x, y) => kv && !kv.g && b === kv.hi - 1 ? (x.me ? kv.res === 'w' : kv.res === 'l') : !x.me && !y.me && R() < .4, M = {};
    for (const b of [7, 6, 5, 4]) { const l = lo(b), h = ord[b + 1], n = h.length, ett = b === 6, z = ett ? l[1] : l[2], up = l.slice(0, ett ? 1 : 2), dn = [h[n - 1], h[n - 2]]; if (kval(b, z, h[n - 3])) { up.push(z); dn.push(h[n - 3]); } M[b] = [up, dn]; sw(b, up, dn); if (ett) { const w = G.annanEtta(N); if (w) { N[7].push(w); r.ett = w.n; } } }
    // Gränsen mellan Division 3 och distriktet
    const l3 = lo(3), me2 = kv?.g && t0 === 3, me8 = kv?.g && t0 === 4, u2 = me2 ? kv.res === 'w' : !l3[1].me && kx.u2, keep = me8 ? kv.res === 'w' : ord[4][ord[4].length - 3].me ? true : kx.keep, up3 = [l3[0], ...(u2 ? [l3[1]] : [])], D = G.domino(keep, u2, ord), ut = D.dn.filter(x => !G.mine(x)); let d = clamp(D.inc.length + 2 - up3.length, 0, 4);
    rm(4, D.dn); rm(3, up3); N[4].push(...up3); N[3] = [...D.inc, ...N[3]]; M[3] = [up3, D.dn]; for (const x of ut) { nt[x.n] = 3; away.push(x.n); }
    if (kv?.g && kv.win !== G.club.n) { nt[kv.win] = 4; if (kv.d3 !== kv.win && kv.d3 !== G.club.n) nt[kv.d3] = 3; }
    // Dominoeffekten vidare ner i distriktet
    for (const b of [2, 1, 0]) { const l = lo(b), h = ord[b + 1], n = h.length, up = l.slice(0, 2), skip = up3.includes(h[n - 1 - d]), dn = d ? h.slice(n - d) : []; if (!skip && kval(b, l[2], h[n - 1 - d])) { up.push(l[2]); dn.push(h[n - 1 - d]); } M[b] = [up, dn]; sw(b, up, dn); }
    // Fyll på och sortera efter var klubbarna hör hemma
    const me = G.reg(), gone = (x, t) => { nt[x.n] = t; }, in_ = new Set(), all = () => new Set(N.flat().map(x => x.n)), hid = (t, f) => { const v = all(); return REG.filter(k => k.c === 'se' && !k.own && k.n !== G.club.n && !v.has(k.n) && G.natT(k) === t && f(k)); }, neu = (k, t) => { in_.add(k.n); return G.mk1(k.n, G.base(t) * (.88 + R() * .2)); };
    for (const t of [6, 5, 4]) { const n = G.size(t), was = new Set(nm(ord[t])), own = new Set([...M[t - 1][0]].map(x => x.n)), sc = (r_, name) => (t === 6 && NORR.has(r_) !== NORR.has(me) ? 9 : 0) + ddist(me, r_) + R() * .7 - (was.has(name) ? .5 : 0) - (own.has(name) ? 1 : 0), c = [...N[t].map(x => [x.me ? -99 : sc(G.regOf(x), x.n), x, 1]), ...hid(t, () => true).map(k => [sc(k.r, k.n), k, 0])].sort((a, b) => a[0] - b[0]); for (const q of c.slice(n)) if (q[2]) gone(q[1], t); N[t] = c.slice(0, n).map(q => q[2] ? q[1] : neu(q[1], t)); }
    for (const t of [3, 2, 1, 0]) { const n = 10; for (const x of N[t].filter(x => !G.mine(x))) { const c = [t, t - 1, t + 1].filter(q => q >= 0 && q < 4).map(q => hid(q, k => k.r === me)).find(a => a.length); if (!c) break; rm(t, [x]); gone(x, t); N[t].push(neu(pick(c), t)); }
      while (N[t].length > n) { const x = [...N[t]].filter(x => !x.me).sort((a, b) => a.st - b.st)[0]; rm(t, [x]); gone(x, t); }
      while (N[t].length < n) { const c = [t, t - 1, t + 1].filter(q => q >= 0 && q < 4).map(q => hid(q, k => k.r === me)).find(a => a.length) || [t, t + 1].map(q => hid(q, k => k.r !== me).sort((a, b) => ddist(me, a.r) - ddist(me, b.r)).slice(0, 4)).find(a => a.length); N[t].push(neu(pick(c), t)); } }
    N.forEach((a, t) => a.forEach(x => { if (!x.me) nt[x.n] = t; })); // resten av landet rör också på sig
    const v = all(), oth = t => REG.filter(k => k.c === 'se' && !k.own && !v.has(k.n) && k.r !== me && G.natT(k) === t); for (let i = 0; i < 2; i++) { const a = pick(oth(4)), b = pick(oth(3)); if (a && b) { nt[a.n] = 3; nt[b.n] = 4; } }
    for (const n in nt) if (RBY['se' + n]?.t === nt[n]) delete nt[n]; S.py = N; S.kx = null;
    const add = (h, a) => a.length && r.mv.push([h, a]); if (t0 < 8) add('Upp från ' + G.serie(t0), nm(M[t0][0])); if ((t0 === 6 || t0 === 7) && r.ett) add(`Upp från Ettan ${NORR.has(me) ? 'Södra' : 'Norra'}`, [r.ett]); if (t0 > 4) add('Ner från ' + G.serie(t0), nm(M[t0 - 1][1])); if (t0 === 3) add('Ner från ' + G.serie(3), nm(M[2][1])); else if (t0 && t0 < 3) add('Ner från ' + G.serie(t0), nm(M[t0 - 1][1]));
    if (t0 < 5) { add(`Från Division 3 till ${G.serie(3)}`, nm(D.inc)); add('Från Division 3 till andra distrikt', ut.map(x => `${x.n} (${G.regOf(x)})`)); r.dom = `${D.inc.length || 'Inget'} lag kom ner till distriktet och ${up3.length} gick upp. Därför åkte ${d || 'inget lag'} ${d ? 'lag ' : ''}direkt ur ${G.serie(3)}.`; }
  }
});
