// Matchen före, under och efter. Bygger ut reglerna i data.js. Ingen DOM här.
// Förberett men avstängt: ork (0-100) och form (-3 till 3) sparas per spelare och räknas in i eff() när ORKFORM är true.
const ORKFORM = false, XGM = { P: .76, F: .2, O: .36, X: .76 };
const PLANS = {
  std: { n: 'Vanligt spel', a: 1, c: 1, b: 0, t: 'Inga särskilda order.' },
  press: { n: 'Hög press', a: 1.14, c: 1.07, b: 5, t: 'Fler lägen, men fler kort och skador, och luckor efter 70 minuter.' },
  kontra: { n: 'Kontring', a: .94, c: .88, b: -9, t: 'Stå lågt och slå till snabbt. Bäst mot starkare lag.' },
  boll: { n: 'Håll bollen', a: .93, c: .87, b: 12, t: 'Lugnt passningsspel. Få lägen åt båda håll.' },
  mark: { n: 'Markera', a: .97, c: .86, b: 0, t: 'En spelare följer deras nyckelspelare. Kräver scoutrapport.' }
};
const CK = k => k === 'C' || k === 'D' ? k : 'EKQ'.includes(k) ? 'E' : 'L', CKN = { L: 'serien', C: 'cupen', D: 'DM', E: 'Europa' };
const HURTS = ['sträckning', 'stukad fot', 'smäll på knät', 'ont i ljumsken', 'hjärnskakning', 'blåmärke på vaden'];
// Namn som alltid blir samma för samma lag och nummer
const seedName = (land, team, j) => { let h = 17 + j * 7919; for (const c of team) h = (h * 33 + c.charCodeAt(0)) % 2147483647; const r = () => (h = h * 16807 % 2147483647) / 2147483647, K = ['no', 'bk', 'af', 'mo', 'sa', 'fr', 'en', 'de', 'es', 'it', 'se']; r(); const k = !land || r() < .22 ? K[r() * 11 | 0] : land, [f, e] = FOLK[k]; return f[r() * f.length | 0] + ' ' + e[r() * e.length | 0].replace(/^(de|van)-/, '$1 '); };
const base_ = { endMatch: G.endMatch, endSeason: G.endSeason, newSeason: G.newSeason, migrate: G.migrate };
const tot = m => m.agg ? [m.agg[0] + m.g[0], m.agg[1] + m.g[1]] : m.g; // ställningen sammanlagt i dubbelmöten
Object.assign(G, {
  eff: p => ORKFORM ? p.sk * (.7 + .003 * (p.ork ?? 100)) * (1 + .02 * (p.form || 0)) : p.sk,
  comp() { const n = G.next(); return n ? CK(n.k) : 'L'; },
  free: (p, c) => !p.job && !p.loan && !p.inj && !p.ban?.[c],
  // Hur stor del av förmågan spelaren får ut på en exakt position. Fel fot på kanten kostar lite.
  fit(p, sp) { const o = p.sp || p.pos, g = SPG[sp], f = o === sp ? 1 : p.pos === 'MV' || sp === 'MV' ? .5 : FIT[o + sp] || (p.pos === g ? .9 : .8); return f * ({ HB: 'V', HM: 'V', VB: 'H', VM: 'H' }[sp] === p.ft ? .98 : 1); },
  vOf: (p, sp) => G.eff(p) * G.fit(p, sp),
  // Fördelar spelare på lediga platser så att summan blir så hög som möjligt
  assign(slots, items, val) {
    const o = {}, q = []; for (const i of slots) for (const x of items) q.push([val(x, i), i, x]); q.sort((a, b) => b[0] - a[0]); const got = new Set(); for (const [, i, x] of q) if (!(i in o) && !got.has(x)) { o[i] = x; got.add(x); }
    const K = Object.keys(o).map(Number); for (let r = 0, ch = 1; ch && r < 6; r++) { ch = 0; for (const i of K) { for (const j of K) if (i < j && val(o[i], j) + val(o[j], i) > val(o[i], i) + val(o[j], j) + 1e-6) { [o[i], o[j]] = [o[j], o[i]]; ch = 1; } for (const x of items) if (!got.has(x) && val(x, i) > val(o[i], i) + 1e-6) { got.delete(o[i]); got.add(x); o[i] = x; ch = 1; } } } return o;
  },
  // Äldre sparningar: ge alla en exakt position, i första hand så att den valda formationen går ihop
  exact() {
    const S = G.S; if (S.pl.every(p => p.sp) && S.mk.every(p => p.sp)) return; const sw = { HY: 'HM', VY: 'VM', HM: 'HY', VM: 'VY', CDM: 'CDM', CM: 'CM' }, set = (p, sp) => { p.sp = sp; p.ft = footFor(sp); }; let need = FSP[S.form].map(sp => sp);
    const xi = (S.xi?.f === S.form ? S.xi.ids : []).map(id => S.pl.find(p => p.id === id)); xi.forEach((p, i) => { if (p && !p.sp && SPG[need[i]] === p.pos) { set(p, need[i]); need[i] = 0; } }); need = need.filter(Boolean);
    for (const p of [...S.pl].sort((a, b) => b.sk - a.sk)) if (!p.sp) { let i = need.findIndex(x => SPG[x] === p.pos); if (i >= 0) { set(p, need.splice(i, 1)[0]); continue; } i = need.findIndex(x => SPG[sw[x]] === p.pos); if (i >= 0) set(p, sw[need.splice(i, 1)[0]]); else set(p, pick(SPW[p.pos])); } for (const p of S.mk) if (!p.sp) set(p, pick(SPW[p.pos]));
  },
  migrate() { const r = base_.migrate(); G.exact(); return r; },
  jr: () => Math.max(4, TBASE[G.S.tier] * (.5 + .025 * G.lvl('akad'))),
  // Startelvan: ägarens val först, luckor fylls med de bästa som är lediga
  lineup(c = 'L', f = G.S.form) {
    const S = G.S, sl = FSP[f], out = sl.map(sp => ({ pos: SPG[sp], sp })), pool = S.pl.filter(p => G.free(p, c)), jr = G.jr(), val = (p, i) => G.vOf(p, sl[i]), left = () => out.map((x, i) => i).filter(i => !out[i].p);
    const use = (i, p, w) => { const ft = G.fit(p, sl[i]); out[i] = { pos: SPG[sl[i]], sp: sl[i], p, v: G.vOf(p, sl[i]), ft }; if (G.fam(p, sl[i]) < .88) out[i].off = 1; if (w) out[i].w = 1; pool.splice(pool.indexOf(p), 1); };
    if (S.xi) { const P = S.xi.ids.map(id => pool.find(p => p.id === id)); if (S.xi.f === f) P.forEach((p, i) => p && use(i, p, 1)); else { const o = G.assign(left(), P.filter(Boolean), val); for (const i in o) use(+i, o[i], 1); } }
    const o = G.assign(left(), pool, val); for (const i in o) if (G.fam(o[i], sl[i]) >= .88 || val(o[i], i) > jr) use(+i, o[i]);
    for (const i of left()) out[i] = { pos: SPG[sl[i]], sp: sl[i], v: jr, jr: 1 };
    return out;
  },
  fixXi() { const S = G.S; if (!S.xi || S.xi.f !== S.form) S.xi = { f: S.form, ids: G.lineup(G.comp()).map(x => x.p?.id || 0) }; },
  pickSlot(i, id) { const S = G.S; G.fixXi(); const a = S.xi.ids, cur = G.lineup(G.comp()).map(x => x.p?.id || 0), j = cur.indexOf(id); cur.forEach((x, k) => a[k] = x); if (j >= 0) a[j] = a[i]; a[i] = id; },
  setForm(k) { const S = G.S; if (S.xi) { const ids = G.lineup(G.comp(), k).map(x => x.p?.id || 0); S.xi = { f: k, ids }; } S.form = k; },
  // Roller: c kapten, p straffar, f frisparkar
  role(r, lu) { const a = lu.filter(x => x.p && !x.out), w = a.find(x => x.p.id === G.S.role?.[r]); if (w) return w; return [...a].sort((x, y) => G.rv(r, y.p) - G.rv(r, x.p))[0]; }, rv: (r, p) => r === 'c' ? G.erf(p) : Math.round(r === 'f' ? G.a(p, 'fa') * .8 + G.a(p, 'st') * .2 : G.a(p, 'fa') * .4 + G.a(p, 'st') * .6),
  str(lu, fresh = 0) { const S = G.S, c = G.role('c', lu); return lu.reduce((s, x) => s + x.v, 0) / 11 * (1 + .03 * G.sta('tran')) * (1 + .008 * (S.mor || 0)) * (1 + .0002 * (c ? G.erf(c.p) : 0)) * (1 + .012 * fresh); },
  power: (c = 'L', f) => G.str(G.lineup(c, f)),
  best(o) { const O = FORMS[o.f] || FORMS['442']; let b = G.S.form, v = -1e9; for (const k in FORMS) { const F = FORMS[k], q = (G.power(G.comp(), k) * (1 + clamp((F.s[1] - O.s[1]) * .022, -.045, .045)) / o.st) ** 1.7, x = q * F.a * O.d * (O.s[0] < 4 && F.s[2] > 2 ? 1.06 : 1) - F.d * O.a * (F.s[0] < 4 && O.s[2] > 2 ? 1.06 : 1) / q; if (x > v) { v = x; b = k; } } return b; },
  // ---- Före ----
  match(tac = G.S.tac ?? 1) {
    const S = G.S, n = G.next(), c = CK(n.k), rep = S.rep[n.opp.n]; n.db = derbyOf(G.club.id, n.opp.n); n.mx = Math.min(n.x, S.tier + 3); const lu = G.lineup(c);
    const m = { ...n, c, lu, tac, rep, form: S.form, plan: S.plan === 'mark' && !rep ? 'std' : S.plan || 'std', op: n.opp.st * (S.nx?.n === n.opp.n ? 1 + S.nx.k : 1), cheer: 0, talk: 0, g: [0, 0], min: 0, ev: [], rd: [0, 0], subs: 0, fresh: 0, used: lu.filter(x => x.p).map(x => x.p.id), gone: [], sc: [], sh: [0, 0], so: [0, 0], xg: [0, 0], sl: [], bz: (R() - .5) * 8, hq: [], hurts: [], mos: 0, dA: 1, dC: 1, qd: 0 };
    m.att = n.db && n.k !== 'D' && n.home && !n.neu ? Math.min(CAP[S.arena - 1], Math.round(S.sup * 1.25)) : G.crowd(n); G.tune(m); return m;
  },
  tune(m) { // räknar om styrka och lägen efter byten, formation och plan
    const F = FORMS[m.form], O = FORMS[m.opp.f] || FORMS['442'], P = PLANS[m.plan]; m.me = G.str(m.lu, m.fresh); { const L = m.lu.filter(x => x.p && x.p.pos !== 'MV'), av = k => L.length ? L.reduce((s, x) => s + G.a(x.p, k) / Math.max(1, x.p.sk), 0) / L.length : .8; m.ko = clamp((av('ko') - .8) * .2, -.05, .05); m.sn_ = clamp((av('sn') - .8) * .25, -.06, .06); m.pa = clamp((av('pa') - .75) * 30, -6, 6); } m.mid = clamp((F.s[1] - O.s[1]) * .022, -.045, .045) + (m.rep ? .03 : 0);
    const [fa, fc] = G.formF(m.form, m.opp.f || '442', m.bl); m.at = fa * P.a * (m.plan === 'kontra' ? (m.op > m.me ? 1.1 : 1) + m.sn_ : 1); m.cn = fc * P.c;
  },
  // ---- Under ----
  minute(m) {
    G.cards(m); G.hurt(m); const S = G.S, a = m.me * .87 ** m.rd[0] * (1 + (m.home && !m.neu ? .05 + .01 * G.sta('klack') + (m.hem || 0) : 0) + m.cheer * (m.db ? .16 : .12) + m.talk + m.mid + (m.min > 65 ? m.ko : 0)), b = m.op * .87 ** m.rd[1], T = [[.72, .68], [1, 1], [1.38, 1.36]][m.tac], L = Math.log(a / b) * (m.k === 'C' ? 1.05 : m.db ? 1.45 : 1.7), q = Math.exp(1.1 * Math.tanh(L / 1.1)); // klart bättre lag vinner stort, men inte hur stort som helst
    let e = null; if (R() < .057 * q * T[0] * m.at * m.dA) e = { s: 0 }; else if (R() < .07 / q * T[1] * m.cn * m.dC * (m.plan === 'press' && m.min > 70 ? 1.12 : 1)) e = { s: 1 }; if (!e || m.g[e.s] > 7 && R() < .15 * (m.g[e.s] - 5)) return null; // vid åtta mål slår laget av på takten
    // En del lägen blir avgörande lägen: straff, frispark, friläge, eller straff emot
    if (!e.s && m.mos < 4 && R() < (m.fast ? .42 : .3)) { const z = R(); e.mo = z < .14 ? 'P' : z < (m.fast ? .6 : .46) ? 'F' : 'O'; e.g = R() < { P: .76, F: .2, O: .36 }[e.mo]; m.mos++; } else if (!e.s && m.mos < 4 && R() < .03 * G.egN(G.vara(m), 'sn')) { e.mo = 'O'; e.g = R() < .36; m.mos++; } else if (e.s && R() < .07) { e.mo = 'X'; e.g = R() < .72; }
    e.i = e.s ? G.wpick((m.plan === 'mark' ? [18, 26, 20, 16, 12] : [36, 25, 17, 13, 9]).map((w, j) => m.oo?.[10 - j] ? 0 : w)) : G.shooter(m, e.mo); e.x = XGM[e.mo] || .3 * (.25 + 1.5 * R());
    if (!e.mo) { // vanligt läge, ibland en hörna eller ett inlägg där nicken avgör
      if (R() < G.hornP(m, e.s)) { e.hn = 1; if (!e.s) e.i = G.nickare(m); } const p = !e.s && m.lu[e.i].p, o = e.s && m.ox?.[10 - e.i]?.p, k = e.hn ? 'ni' : 'st', B = G.deras(m), A = G.vara(m);
      e.g = R() < e.x * (p ? clamp(.5 + .45 * G.a(p, k) / Math.max(1, p.sk), .8, 1.2) : 1) * (e.hn ? 1 + (e.s ? -1 : 1) * m.nn * .3 : 1) * (G.har(p || o, k) ? (e.hn ? 1.25 : 1.08) : 1) * ((e.s ? A : B).some(q => q.pos === 'MV' && G.har(q, 'mv')) ? .94 : 1);
    } else if (!e.s && !e.g && (e.mo === 'P' || e.mo === 'F') && G.har(m.lu[e.i].p, 'fa') && R() < (e.mo === 'P' ? .3 : .1)) e.g = true; G.shotx(m, e); m.sh[e.s]++; if (e.g || R() < .4) { m.so[e.s]++; m.sl[m.sl.length - 1].o = 1; } return e;
  },
  wpick(w) { let x = R() * w.reduce((a, b) => a + b, 0), i = 0; while ((x -= w[i]) > 0 && i < w.length - 1) i++; return i; },
  shooter(m, mo) { if (mo === 'P' || mo === 'F') { const x = G.role(mo === 'P' ? 'p' : 'f', m.lu); if (x) return m.lu.indexOf(x); } return G.wpick(m.lu.map(x => x.out ? 0 : { MV: 0, MB: .5, HB: .7, VB: .7, CDM: 1.2, CM: 1.9, CAM: 3.2, HM: 2.4, VM: 2.4, HY: 4, VY: 4, ST: 5.5 }[x.sp] * (x.p && { HY: 'V', VY: 'H' }[x.sp] === x.p.ft ? 1.15 : 1))); },
  // xG: hur ofta ett sådant läge blir mål för en vanlig skytt. m.sl är alla skott i matchen
  shotx(m, e) { m.xg[e.s] += e.x; m.sl.push({ s: e.s, min: m.min, x: e.x, id: e.s ? 0 : m.lu[e.i]?.p?.id }); },
  // Chansen till vinst, oavgjort och förlust med de lägen som skapades
  xres(m) { const D = [0, 1].map(s => m.sl.filter(q => q.s === s).reduce((d, q) => { const o = Array(d.length + 1).fill(0); d.forEach((v, i) => { o[i] += v * (1 - q.x); o[i + 1] += v * q.x; }); return o; }, [1])); let w = 0, l = 0; D[0].forEach((a, i) => D[1].forEach((b, j) => { if (i > j) w += a * b; else if (j > i) l += a * b; })); return [w, 1 - w - l, l]; },
  goal(m, e) { m.g[e.s]++; for (let i = m.sl.length - 1; i >= 0; i--) if (m.sl[i].s === e.s) { m.sl[i].g = 1; if (!m.sl[i].o) { m.sl[i].o = 1; m.so[e.s]++; } break; } const x = m.lu[e.i]; m.sc.push(e.s ? { s: 1, min: m.min, j: e.i, n: G.sname(m.opp.n, e.i), mo: e.mo } : { s: 0, min: m.min, id: x.p?.id, n: x.p ? x.p.n : 'En junior', mo: e.mo }); },
  // Kort. Målvakten slipper. Två gula i samma match blir rött, och laget spelar vidare med en man mindre.
  cards(m) {
    const k = m.db ? 1.6 : 1; for (const s of [0, 1]) {
      const kk = k * (!s && m.plan === 'press' ? 1.35 : 1) * (!s && m.lugn ? .45 : 1), y = R() < .0125 * kk, r = !y && R() < .0007 * kk; if (!y && !r || m.rd[s] > 2) continue;
      const i = pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2, 3, 4, 5, 6]), x = s ? null : m.lu[i], p = x?.p, key = s ? 'o' + i : p ? p.id : 'j' + i; if (x?.out || s && m.oo?.[i]) continue; const was = m.ev.filter(e => e.key === key); if (was.some(e => e.t !== 'y') || was.length && R() < .7 || G.har(p || m.ox?.[i]?.p, 'sp') && R() < .5) continue;
      const t = r ? 'r' : was.length ? 'yr' : 'y'; if (t !== 'y') { m.rd[s]++; if (x) x.out = 1; else if (m.oo) m.oo[i] = 1; } m.ev.push({ min: m.min, s, i, t, key, id: p?.id, n: s ? m.ox?.[i].p.n || m.opp.n : p ? p.n : 'En junior' });
    }
  },
  hurt(m) { const S = G.S; if (m.hq.length || R() > .004 * { v: .6, n: 1, h: 1.5 }[S.tr || 'n'] * (m.plan === 'press' ? 1.25 : 1) * (m.db ? 1.2 : 1) * (1 - .05 * G.lvl('rehab'))) return; const i = ri(1, 10); if (m.lu[i].out || !m.lu[i].p) return; m.hq.push(i); },
  injure(m, i) { const S = G.S, p = m.lu[i].p, z = R(), d = Math.max(1, Math.round((z < .6 ? ri(1, 3) : z < .88 ? ri(4, 6) : ri(7, 11)) * (1 - .1 * Math.min(6, G.sta('fys'))) * (1 - .05 * G.lvl('rehab')))), h = { id: p.id, n: p.n, d, w: pick(HURTS) }; m.hurts.push(h); m.gone.push(p.id); return h; },
  bench: m => G.S.pl.filter(p => G.free(p, m.c) && !m.gone.includes(p.id) && !m.lu.some(x => x.p === p)).sort((a, b) => b.sk - a.sk),
  sub(m, i, p) { if (m.subs >= 5 || m.lu[i].out && !m.lu[i].hurt) return false; const o = m.lu[i]; if (o.p && !m.gone.includes(o.p.id)) m.gone.push(o.p.id); m.lu[i] = p ? G.inh(o, p) : { pos: o.pos, sp: o.sp, v: G.jr(), jr: 1 }; m.subs++; if (p) { m.used.push(p.id); if (m.min >= 60) m.fresh++; } G.tune(m); return true; },
  inh: (o, p) => ({ pos: o.pos, sp: o.sp, p, v: G.vOf(p, o.sp), ft: G.fit(p, o.sp), ...(G.fam(p, o.sp) < .88 ? { off: 1 } : {}) }),
  noSub(m, i) { if (!m.lu[i].out) { m.lu[i].out = 1; m.rd[0]++; } },
  autoSub(m, i) { const b = G.bench(m).sort((a, c) => G.vOf(c, m.lu[i].sp) - G.vOf(a, m.lu[i].sp))[0]; if (!G.sub(m, i, b)) G.noSub(m, i); },
  reform(m, k) { // byter formation med dem som är på planen
    const sl = FSP[k], out = Array(11), all = [...m.lu], put = (i, x) => { const ft = x.p ? G.fit(x.p, sl[i]) : 1; out[i] = { ...x, pos: SPG[sl[i]], sp: sl[i], v: x.p ? G.vOf(x.p, sl[i]) : x.v, ft }; delete out[i].off; if (x.p && G.fam(x.p, sl[i]) < .88) out[i].off = 1; all.splice(all.indexOf(x), 1); };
    put(0, m.lu[0]); const o = G.assign([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], all.filter(x => !x.out), (x, i) => x.p ? G.vOf(x.p, sl[i]) : x.v); for (const i in o) put(+i, o[i]); for (let i = 1; i < 11; i++) if (!out[i]) put(i, all[0]); m.lu = out; m.form = k; G.tune(m);
  },
  play(m) { for (; m.min < 90; m.min++) { if (m.hc) G.hcAuto(m); const e = G.minute(m); if (e?.g) G.goal(m, e); while (m.hq.length) { const i = m.hq.shift(); if (m.lu[i].p && !m.lu[i].out) { G.injure(m, i); G.autoSub(m, i); } } } },
  // ---- Efter ----
  discipline(m) {
    const S = G.S, c = m.c, out = []; for (const p of S.pl) { if (p.ban?.[c]) { p.ban[c]--; if (!p.ban[c]) delete p.ban[c]; } if (p.inj) p.inj = Math.max(0, p.inj - 1 - (S.tr === 'v' && R() < .5 ? 1 : 0)); }
    for (const e of m.ev) { if (e.s || !e.id) continue; const p = S.pl.find(x => x.id === e.id); if (!p) continue; p.y ||= {}; p.ban ||= {}; if (e.t !== 'y') { p.ban[c] = 1; out.push(p.n + (e.t === 'r' ? ', rött kort' : ', två gula')); } else if (!m.ev.some(x => x.id === e.id && x.t !== 'y')) { p.y[c] = (p.y[c] || 0) + 1; if (p.y[c] >= 3) { p.y[c] = 0; p.ban[c] = 1; out.push(p.n + ', tre gula kort'); } } }
    for (const h of m.hurts) { const p = S.pl.find(x => x.id === h.id); if (p) p.inj = h.d; } return out;
  },
  boll(m) { const F = FORMS[m.form], O = FORMS[m.opp.f] || FORMS['442']; return Math.round(clamp(50 + (m.pa || 0) + clamp((m.me / m.op - 1) * 40, -14, 14) + PLANS[m.plan].b + (F.s[1] - O.s[1]) * 3 + (m.rd[1] - m.rd[0]) * 6 + (m.bz || 0), 22, 78)); },
  rate_(m) {
    const S = G.S, res = Math.sign(m.g[0] - m.g[1]), F = FORMS[m.form], O = FORMS[m.opp.f] || FORMS['442'];
    m.rt = [...new Set(m.used)].map(id => { const p = S.pl.find(x => x.id === id); if (!p) return null; const g = m.sc.filter(x => x.id === id).length, k = m.ev.filter(x => x.id === id), red = k.some(x => x.t !== 'y'), D = p.pos === 'MV' || p.pos === 'B'; return { id, n: p.n, pos: p.pos, sp: p.sp, g, y: k.length && !red, red, r: +clamp(6.2 + clamp((G.eff(p) / m.op - 1) * 1.6, -.6, .7) + res * .5 + g * .9 + (D ? (m.g[1] ? m.g[1] > 2 ? -.6 : 0 : .7) : 0) + G.rtP(m, p) + (R() + R() - 1) * .9 - (k.length ? .2 : 0) - (red ? 1.5 : 0), 3, 10).toFixed(1) }; }).filter(Boolean).sort((a, b) => b.r - a.r);
    m.boll = G.boll(m);
    for (const x of m.rt) { const p = S.pl.find(y => y.id === x.id), s = p.st ||= { m: 0, g: 0, r: 0 }; s.m++; s.g += x.g; s.r += x.r; s.x = (s.x || 0) + m.sl.reduce((a, q) => a + (q.id === x.id ? q.x : 0), 0); p.tg = (p.tg || 0) + x.g; }
    const L = S.mg[m.c]; for (const x of m.sc) if (!x.s && x.id) L[x.n] = (L[x.n] || 0) + 1;
  },
  endMatch(m) {
    const S = G.S, res = Math.sign(m.g[0] - m.g[1]); G.rate_(m); { const X = S.xs?.s === S.season ? S.xs : S.xs = { s: S.season, n: 0, f: 0, a: 0, g: 0, c: 0 }; X.n++; X.f += m.xg[0]; X.a += m.xg[1]; X.g += m.g[0]; X.c += m.g[1]; } G.m_ = m; const out = base_.endMatch(m); G.m_ = null; if (S.nx?.n === m.opp.n) S.nx = null;
    S.mor = clamp((S.mor || 0) + (res ? res * (m.db ? 2 : 1) : -Math.sign(S.mor || 0)), -5, 5);
    const c = { v: 0, n: .06, h: .3 }[S.tr || 'n'] + (S.tr === 'v' ? 0 : .04 * G.lvl('gym')) * Math.min(1, 26 / S.lg.fx.length); if (R() < c) { const a = S.pl.filter(p => m.used.includes(p.id) && p.sk < G.top(p)); if (a.length) { const p = G.grow(a); G.up(p); out.tr = p.n; } }
    if (m.k === 'L') out.farm = G.farmTick(); return out;
  },
  // Prat med en spelare efter matchen, en gång per match
  talkTo(m, id, k) {
    const S = G.S, x = m.rt.find(y => y.id === id), p = S.pl.find(y => y.id === id), mo = d => S.mor = clamp((S.mor || 0) + d, -5, 5); if (!x || !p || m.tk) return ''; m.tk = 1; const n = p.n.split(' ')[0];
    if (k === 'b') { if (x.r >= 7) { mo(1); return `${n} sken upp, och hela laget med honom. Moralen stiger.`; } if (x.r < 5.8) { mo(-1); return `Laget undrar vad du tittade på. Moralen sjunker.`; } return `${n} tackar och kör vidare.`; }
    if (k === 'k') { if (x.r < 6) { if (R() < .5 && p.sk < G.top(p)) { G.up(p); return `${n} tog åt sig och stannade kvar på planen. Han blev bättre!`; } mo(-1); return `${n} surade i duschen. Moralen sjunker.`; } mo(-2); return `${n} tyckte att han var bra, och laget håller med honom. Moralen sjunker rejält.`; }
    const v = Math.round(G.value(p) * .08); S.kr += v; if (x.red || x.r < 5.2) return `Böterna gick in i lagkassan. Ingen protesterade.`; mo(-2); return `Böterna kändes orättvisa. Moralen sjunker rejält.`;
  },
  put(A, B, x, y) { const m = G.m_; for (const [t, f, g, u] of [[A, x, y, B], [B, y, x, A]]) { t.gf += f; t.ga += g; const k = f > g ? 'w' : f < g ? 'l' : 'd'; t[k]++; t.fm = ((t.fm || '') + k).slice(-5); if (t.me) continue; t.sc ||= [0, 0, 0, 0, 0]; if (u.me && m) for (const s of m.sc) { if (s.s && !s.rep) t.sc[s.j]++; } else G.give(t, f); } },
  give(t, n) { t.sc ||= [0, 0, 0, 0, 0]; for (let i = 0; i < n; i++) if (R() < .9) t.sc[G.wpick([36, 25, 17, 13, 9])]++; },
  // Skytteliga för en serie (c = L) eller Europa (c = E)
  scorers(tm, c = 'L') { const o = []; for (const t of tm) if (t.me) for (const n in G.S.mg[c]) o.push({ n, t: t.n, g: G.S.mg[c][n], me: 1 }); else (t.sc || []).forEach((g, j) => g && o.push({ t: t.n, j, g })); return o.sort((a, b) => b.g - a.g || (b.me || 0) - (a.me || 0)).slice(0, 15).map(x => ({ ...x, n: x.n || G.sname(x.t, x.j) })); },
  // ---- Farmarklubb: minst tre serier under ----
  farmGap: () => G.S.tier - 3, farmCost: () => Math.round(260 * 2.5 ** G.S.tier), farmX: () => { const S = G.S; for (let t = 0; t < 9; t++) { const x = S.farm && S.py[t].find(x => x.n === S.farm.n); if (x) return { x, t }; } return null; },
  farmDeal(n) { const S = G.S, c = G.farmCost(); if (S.kr < c || S.farm || G.team(n).t > G.farmGap()) return false; S.kr -= c; S.farm = { n, s: S.season }; return true; },
  loan(p) { const S = G.S, f = G.farmX(); if (!f || p.loan || S.pl.filter(q => q.loan).length >= 4 || S.pl.filter(q => !q.loan).length <= 11) return false; p.job = 0; p.loan = 'w'; p.lb = Math.max(0, (p.sk - f.x.st) / 11); f.x.st = +(f.x.st + p.lb).toFixed(1); return true; },
  recall(p) { const f = G.farmX(); if (f && p.lb) f.x.st = +(f.x.st - p.lb).toFixed(1); p.loan = 0; p.lb = 0; }, farmEnd() { for (const p of G.S.pl) if (p.loan) G.recall(p); G.S.farm = null; },
  loanYield(p) { const d = SITES.find(x => x.id === p.loan), l = Math.max(1, G.lvl(p.loan)); return Math.round(d.k * (.6 + p.sk / 14) * (1 + .6 * (l - 1)) * 2.5); },
  farmTick() { const S = G.S, o = { w: 0, s: 0, t: 0, up: [] }; if (!S.farm) return null; for (const p of S.pl) if (p.loan) { const v = G.loanYield(p); S[p.loan] += v; o[p.loan] += v; if (R() < G.lnU(p) && p.sk < G.top(p)) { G.up(p); o.up.push(p.n); } } return o; },
  // ---- Säsong ----
  newSeason() { const S = G.S; S.mg = { L: {}, C: {}, E: {} }; S.nx = null; for (const p of S.pl) { p.y = {}; p.st = { m: 0, g: 0, r: 0 }; } base_.newSeason(); },
  endSeason() {
    const S = G.S, top = G.scorers(S.lg.tm)[0], s = S.season, t = S.tier, bon = top?.me ? Math.round(1500 * 2.75 ** t) : 0; if (top?.me) { (S.boots ||= []).push([s, t, top.n, top.g]); S.kr += bon; }
    const r = base_.endSeason(); r.boot = top; r.bon = bon; const f = G.farmX(); if (S.farm && (!f || f.t > G.farmGap())) { r.farm = S.farm.n; G.farmEnd(); } return r;
  },
  migrate4() {
    const S = G.S; for (const p of S.pl) { p.y = typeof p.y === 'number' && p.y ? { L: p.y } : {}; p.ban = typeof p.ban === 'number' && p.ban ? { L: p.ban } : {}; p.st = { m: 0, g: 0, r: 0 }; }
    S.staff.fys ||= 0; Object.assign(S, { v: 4, xi: null, role: {}, plan: 'std', tr: 'n', mor: 0, farm: null, boots: [], nx: null, mg: { L: {}, C: {}, E: {} } });
    const fill = tm => tm.forEach(t => { if (!t.me && !t.sc) G.give(t, t.gf); }); fill(S.lg.tm); for (const t in S.oth) fill(S.oth[t].tm); if (S.eu?.tm) fill(S.eu.tm); G.staffNames();
  }
});
// Snabba beslut under matchen. k = när frågan är rimlig, varje svar ändrar matchen och ger en rad i referatet.
const DECS = [
  { k: m => m.min > 70 && tot(m)[0] > tot(m)[1], q: m => `Ni leder med ${tot(m).join('–')}${m.agg ? ' sammanlagt' : ''} och det är inte långt kvar. Vad gör ni?`, o: [['Backa hem', 'Färre lägen åt båda håll', m => { m.dA *= .55; m.dC *= .68; return 'Alla man bakom bollen.'; }], ['Sök avgörandet', 'Fler lägen åt båda håll', m => { m.dA *= 1.3; m.dC *= 1.2; return 'Vi går för ett mål till!'; }]] },
  { k: m => m.min > 68 && tot(m)[0] < tot(m)[1], q: m => `Ni ligger under med ${tot(m)[1] - tot(m)[0]} mål${m.agg ? ' sammanlagt' : ''}. Tränaren undrar om ni ska chansa.`, o: [['Kasta fram alla', 'Många fler lägen, men öppet bakåt', m => { m.dA *= 1.55; m.dC *= 1.45; return 'Backarna är med i anfallet!'; }], ['Behåll lugnet', 'Lite fler lägen', m => { m.dA *= 1.1; return 'Laget fortsätter tålmodigt.'; }]] },
  { k: m => m.ev.some(e => !e.s && e.t === 'y' && m.lu.some(x => x.p?.id === e.id && !x.out)), q: m => { const e = m.ev.find(e => !e.s && e.t === 'y' && m.lu.some(x => x.p?.id === e.id && !x.out)); return `${e.n} har gult kort och går in hårt i varje duell.`; }, o: [['Säg åt honom att lugna sig', 'Tryggare, men lite sämre försvar', m => { m.dC *= 1.05; const e = m.ev.find(e => !e.s && e.t === 'y'); e.calm = 1; return 'Han nickar och backar ett steg.'; }], ['Låt honom köra på', 'Bättre försvar, risk för rött', m => { m.dC *= .86; if (R() < .25) { const e = m.ev.find(e => !e.s && e.t === 'y' && m.lu.some(x => x.p?.id === e.id && !x.out)), i = m.lu.findIndex(x => x.p?.id === e.id); m.lu[i].out = 1; m.rd[0]++; m.ev.push({ min: m.min, s: 0, i, t: 'yr', key: e.id, id: e.id, n: e.n }); return `${e.n} fick sitt andra gula!`; } return 'Han vinner varje duell.'; }]] },
  { k: m => m.min > 20, q: () => 'De byter till långbollar mot er backlinje.', o: [['Sjunk djupare', 'Färre lägen emot', m => { m.dC *= .85; m.dA *= .93; return 'Backlinjen tar tio steg bakåt.'; }], ['Pressa bollhållaren', 'Fler egna lägen', m => { m.dA *= 1.15; m.dC *= 1.05; return 'Vi jagar högt upp i planen.'; }]] },
  { k: m => m.home && !m.neu, q: () => 'Klacken undrar om de ska dra igång den stora ramsan nu, eller spara rösterna till slutet.', o: [['Nu!', 'Kraftigt tryck direkt', m => { m.cheer = 1; m.dA *= 1.06; return 'Hela arenan sjunger!'; }], ['Spara till slutet', 'Mer tryck efter 75 minuter', m => { m.late = 1; return 'Klacken laddar.'; }]] },
  { k: m => m.min > 25 && m.min < 80, q: m => `Domaren missar en tydlig frispark. Bänken kokar.`, o: [['Protestera högljutt', 'Kan ge er nästa domslut', m => { if (R() < .55) { m.dA *= 1.12; return 'Domaren verkar ta intryck.'; } m.talk -= .04; return 'Domaren blev bara irriterad.'; }], ['Bit ihop', 'Inget händer', () => 'Spelet rullar vidare.']] }
];
// Presskonferens. s: seger, d: oavgjort, f: förlust, a: alltid
const PRESS = [
  { k: 's', q: 'Stark seger! Vad säger du om laget?', o: [['”Spelarna ska ha all ära.”', { mor: 1 }, 'Spelarna läser tidningen högt på bussen.'], ['”Vi kan bli mycket bättre.”', { sup: .01 }, 'Supportrarna gillar att du siktar högt.'], ['”Ingen slår oss nu.”', { sup: .04, nx: .04 }, 'Rubriken sitter uppe i nästa motståndares omklädningsrum.']] },
  { k: 'f', q: 'En tung förlust. Vem bär ansvaret?', o: [['”Det gör jag.”', { mor: 2 }, 'Laget uppskattar att du tog smällen.'], ['”Spelarna måste skärpa sig.”', { mor: -2, sup: .03 }, 'Läktaren håller med. Omklädningsrummet gör det inte.'], ['”Domaren avgjorde.”', { kr: -.4, sup: .02 }, 'Förbundet skickar en böteslapp.']] },
  { k: 'd', q: 'En poäng vunnen eller två tappade?', o: [['”En bra poäng.”', { mor: 1 }, 'Laget går hem med rak rygg.'], ['”Två tappade.”', { mor: -1, sup: .02 }, 'Supportrarna nickar.']] },
  { k: 'a', q: n => `Nästa motstånd är ${n}. Vad väntar du dig?`, o: [['”De är favoriter.”', { nx: -.03, sup: -.01 }, 'De tar matchen lite för lätt.'], ['”Vi vinner den matchen.”', { sup: .03, nx: .03, mor: 1 }, 'Laget tänder till, och det gör motståndarna också.'], ['”Vi tar en match i taget.”', {}, 'Journalisten gäspar.']] },
  { k: 'a', q: 'Ryktet säger att en av dina spelare är på väg bort.', o: [['”Han stannar.”', { mor: 1 }, 'Skönt besked för laget.'], ['”Alla har ett pris.”', { mor: -1, kr: .8 }, 'En sponsor hör av sig och vill synas i samband med affären.']] },
  { k: 'a', q: 'Supportrarna klagar på biljettpriserna.', o: [['”Vi bjuder barnen nästa match.”', { kr: -.8, sup: .06 }, 'Familjeläktaren blir full.'], ['”Kvalitet kostar.”', { sup: -.03, kr: .5 }, 'Det buas lite på torget.']] }
];
G.press = fx => { const S = G.S; if (fx.mor) S.mor = clamp((S.mor || 0) + fx.mor, -5, 5); if (fx.nx) { const n = G.next(); if (n) S.nx = { n: n.opp.n, k: fx.nx }; } G.event({ kr: fx.kr, sup: fx.sup }); };
// Skott i ett avgörande läge. u: -1 till 1 i sidled, h: 0 till 1 i höjd, rel: skyttens klass mot motståndet
G.shot = (k, u, h, rel, ku, wall) => {
  const e = .05 + .09 * clamp(1.5 - rel, .1, 1), g = () => (R() + R() + R() - 1.5) / 1.5; u += g() * e * 1.6; h = Math.max(.03, h + g() * e * 1.6); const s = Math.sign(u) || 1;
  let kx = k === 'P' ? (R() < .42 ? s * .6 : R() < .3 ? 0 : -s * .6) : k === 'F' ? clamp(u, ku - .5, ku + .5) : ku + clamp(u - ku, -.24, .24);
  const rx = { P: .36, F: .27, O: .33 }[k], hit = k === 'F' && wall && u > wall[0] && u < wall[1] && h < .5, miss = Math.abs(u) > 1 || h > 1, save = !miss && !hit && ((u - kx) / rx) ** 2 + ((h - .4) / .62) ** 2 < 1; return { u, h, kx, r: hit ? 'mur' : miss ? 'miss' : save ? 'save' : 'goal' };
};
QUESTS.push(['Skriv avtal med en farmarklubb', () => !!G.S.farm, '#farm'], ['Öppna Klubbmuseet', () => G.lvl('museum') > 0, 'museum'], ['Få skyttekungen i serien', () => !!G.S.boots?.length, '#match'], ['Res Klubbskrapan', () => G.lvl('torn') > 0, 'torn']);
if (typeof module !== 'undefined') Object.assign(module.exports, { DECS, PRESS });
