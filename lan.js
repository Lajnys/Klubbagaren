// Spelarstatistik och lån. Ingen DOM här.
// p.st får utöver m, g, r, x: a assist, sk skott, sm på mål, y gula, rd röda, mn minuter, hn hållna nollor, nk/nt vunna och totala närkamper, br brytningar, ra räddningar, im insläppta
// p.ln: lånet den här säsongen { k klubb, t division, samma siffror, f: de fem senaste matcherna, gy gula mot avstängning, av avstängd }. Efter säsongen blir det en rad i p.sh med l: klubben
const STK = ['m', 'g', 'a', 'sk', 'sm', 'x', 'y', 'rd', 'mn', 'hn', 'nk', 'nt', 'br', 'ra', 'im', 'r'], SHK = ['a', 'y', 'rd', 'hn', 'nk', 'nt', 'br', 'ra', 'im'];
const PASSV = { MV: .1, MB: .5, HB: 1.4, VB: 1.4, CDM: 1.3, CM: 2.2, CAM: 3.4, HM: 2.6, VM: 2.6, HY: 3, VY: 3, ST: 2.6 }, SKOTTV = { MV: 0, MB: .5, HB: .7, VB: .7, CDM: 1.2, CM: 1.9, CAM: 3.2, HM: 2.4, VM: 2.4, HY: 4, VY: 4, ST: 5.5 };
const NARKV = { MV: .3, MB: 7, HB: 6.5, VB: 6.5, CDM: 8, CM: 6.5, CAM: 4.5, HM: 5, VM: 5, HY: 4.5, VY: 4.5, ST: 5.5 }, BRYTV = { MV: .3, MB: 2.4, HB: 1.9, VB: 1.9, CDM: 2.5, CM: 1.5, CAM: .6, HM: .9, VM: .9, HY: .5, VY: .5, ST: .3 };
const bas23 = { match: G.match, sub: G.sub, noSub: G.noSub, goal: G.goal, shotx: G.shotx, rate_: G.rate_, put: G.put, give: G.give, scorers: G.scorers, loan: G.loan, endSeason: G.endSeason, farmTick: G.farmTick, bid: G.bid };
Object.assign(G, {
  // ---- Egna matcher ----
  match(t) { const m = bas23.match(t); m.fr = {}; m.ti = {}; for (const id of m.used) m.fr[id] = 0; return m; },
  sub(m, i, p) { const o = m.lu[i]?.p, r = bas23.sub(m, i, p); if (r && m.fr) { if (o) m.ti[o.id] ??= m.min; if (p) m.fr[p.id] ??= m.min; } return r; },
  noSub(m, i) { const p = m.lu[i].p; if (p && m.ti) m.ti[p.id] ??= m.min; return bas23.noSub(m, i); },
  // Passningen till målet: en medspelare som är bra på passningar och inlägg
  goal(m, e) {
    bas23.goal(m, e); if (e.s || m.spec || e.hc || e.mo === 'P' || e.mo === 'F') return; const g = m.sc[m.sc.length - 1]; if (!g || g.s || R() > .76) return;
    const i = G.wpick(m.lu.map((x, i) => x.out || i === e.i ? 0 : PASSV[x.sp] * (x.p ? clamp((G.a(x.p, 'pa') * .6 + G.a(x.p, 'il') * .4) / Math.max(1, x.p.sk), .5, 1.4) : .6))), p = m.lu[i]?.p; if (p && i !== e.i) { g.as = p.id; g.an = p.n; }
  },
  shotx(m, e) { bas23.shotx(m, e); if (e.s && !m.spec) m.sl[m.sl.length - 1].k = m.lu[0]?.p?.id; },
  minut_(m, id) { const e = m.ev.find(x => x.id === id && x.t !== 'y'); return Math.max(1, Math.round(Math.min(90, m.ti?.[id] ?? 90, e ? e.min : 90) - (m.fr?.[id] || 0))); },
  // Närkamper och brytningar för en spelare. v: lagets andel vunna närkamper, q: hur bra han är för nivån
  forsv(p, sp, mn, v = 50, q = 1) { const k = mn / 90, nt = poi(NARKV[sp] * k), u = clamp((v + (G.a(p, 'ta') / Math.max(1, p.sk) - .8) * 25 + (q - 1) * 30) / 100, .22, .8); let nk = 0; for (let i = 0; i < nt; i++) if (R() < u) nk++; return { nt, nk, br: poi(BRYTV[sp] * k * clamp(G.a(p, 'sp') / Math.max(1, p.sk), .6, 1.3)) }; },
  asN: (m, id) => m.sc.filter(x => !x.s && x.as === id).length, raN: (m, id) => m.sl.filter(x => x.s && x.k === id && x.o && !x.g).length,
  // Assist och räddningar höjer betyget
  rtP(m, p) { return G.asN(m, p.id) * .45 + (p.pos === 'MV' ? clamp((G.raN(m, p.id) - 3) * .12, -.2, .6) : 0); },
  rate_(m) {
    bas23.rate_(m); if (m.spec) return; for (const x of m.rt) {
      const p = G.S.pl.find(y => y.id === x.id), s = p?.st; if (!s) continue; const mn = G.minut_(m, x.id), sp = m.lu.find(y => y.p === p)?.sp || p.sp, S1 = m.sl.filter(q => q.id === x.id), mv = p.pos === 'MV';
      x.a = G.asN(m, x.id); x.mn = mn; const d = { a: x.a, sk: S1.length, sm: S1.filter(q => q.o).length, y: x.y ? 1 : 0, rd: x.red ? 1 : 0, mn, hn: !m.g[1] && mn > 59 && (mv || p.pos === 'B') ? 1 : 0, ...G.forsv(p, sp, mn, m.nk || 50) };
      if (mv) { x.ra = d.ra = G.raN(m, x.id); d.im = m.sl.filter(q => q.s && q.k === x.id && q.g).length; } for (const k in d) if (d[k]) s[k] = (s[k] || 0) + d[k];
    }
  },
  // ---- Utlånade spelare spelar i farmarklubbens riktiga matcher ----
  // Lagets styrka utan våra spelare, och hur han står sig mot den
  lnBas() { const f = G.farmX(); return f ? Math.max(3, f.x.st - G.S.pl.reduce((s, p) => s + (p.loan ? p.lb || 0 : 0), 0)) : 0; }, lnQ: p => { const b = G.lnBas(); return b ? p.sk / b : 1; },
  lnStart: p => clamp(.72 + (G.lnQ(p) - 1) * 2.4, G.svar() ? .04 : .35, .96), lnRoll(p) { const s = G.lnStart(p); return s > .8 ? 'Given i startelvan' : s > .5 ? 'Startar oftast' : s > .3 ? 'Slåss om en plats' : 'Mest på bänken'; },
  lnNy(p) { const f = G.farmX(); if (!f) return null; if (p.ln && p.ln.k !== f.x.n) G.lnSpar(p); return p.ln ||= { k: f.x.n, t: f.t, m: 0, g: 0, r: 0, f: [] }; },
  lnSpar(p) { const l = p.ln; if (l?.m) { const o = { s: G.S.season, l: l.k, t: l.t, m: l.m, g: l.g, r: +(l.r / l.m).toFixed(1), x: +(l.x || 0).toFixed(1) }; for (const k of SHK) if (l[k]) o[k] = l[k]; (p.sh ||= []).push(o); } delete p.ln; },
  loan(p) { const r = bas23.loan(p); if (r) G.lnNy(p); return r; },
  // En match: t lagets rad i tabellen, a gjorda, b insläppta, o motståndaren. Svarar med hur många mål våra spelare gjorde
  lnMatch(t, a, b, o, hemma) {
    const S = G.S, L = S.pl.filter(p => p.loan), D = []; let mv = 0; if (!L.length) return 0; const h = Math.sign(a - b);
    for (const p of [...L].sort((x, y) => y.sk - x.sk)) {
      const l = G.lnNy(p); if (!l) continue; let mn = 0, w = ''; if (p.inj) w = 'skadad'; else if (l.av) { l.av--; w = 'avstängd'; } else if (p.pos === 'MV' && mv) w = 'bänk'; else if (R() < G.lnStart(p)) mn = R() < .78 || p.pos === 'MV' ? 90 : ri(58, 85); else if (p.pos !== 'MV' && R() < clamp(G.lnQ(p) - .35, .15, .7)) mn = ri(8, 32); else w = 'bänk';
      if (p.pos === 'MV' && mn) mv = 1; D.push({ p, l, mn, w, q: G.lnQ(p), g: 0, a: 0 });
    }
    const pa = D.filter(d => d.mn), tyngd = (T, d) => T[d.p.sp] * clamp(d.q ** 1.6, .45, 2) * d.mn / 90; let egna = 0;
    for (let i = 0; i < a; i++) { const dra = (T, inte) => { const v = pa.map(d => d === inte ? 0 : tyngd(T, d)), rest = Math.max(4, 20 - pa.reduce((s, d) => s + T[d.p.sp] * d.mn / 90, 0)), j = G.wpick([...v, rest]); return pa[j]; }, s = dra(SKOTTV); if (s) { s.g++; egna++; } if (R() < .7) { const x = dra(PASSV, s); if (x) x.a++; } }
    for (const d of D) {
      const { p, l, mn, g, q } = d, e = { o: o.n, h: hemma ? 1 : 0, s: [a, b], mn }; if (mn) {
        const mv_ = p.pos === 'MV', bak = mv_ || p.pos === 'B', kv = clamp(q, .6, 1.5), y = R() < (mv_ ? .012 : p.pos === "A" ? .05 : .08) * mn / 90, rd = !y && R() < .005, sk = g + poi(SKOTTV[p.sp] * .28 * kv * mn / 90), ra = mv_ ? poi((2.4 + b * .3) * mn / 90) : 0;
        const r = +clamp(6.2 + clamp((q - 1) * 1.6, -.6, .9) * mn / 90 + h * .5 + g * .9 + d.a * .45 + (bak && mn > 59 ? (b ? b > 2 ? -.6 : 0 : .7) : 0) + (mv_ ? clamp((ra - 3) * .12, -.2, .6) : 0) + (R() + R() - 1) * .9 * (mn > 40 ? 1 : .5) - (y ? .2 : 0) - (rd ? 1.5 : 0), 3, 10).toFixed(1);
        const v = { m: 1, g, a: d.a, r, mn, sk, sm: g + Math.round((sk - g) * .4), x: g * .3 + (sk - g) * .1 + R() * .05 * sk, y: y ? 1 : 0, rd: rd ? 1 : 0, hn: !b && mn > 59 && bak ? 1 : 0, ra, im: mv_ ? b : 0, ...G.forsv(p, p.sp, mn, 50, q) }; for (const k in v) if (v[k]) l[k] = +((l[k] || 0) + v[k]).toFixed(2);
        e.r = r; if (g) e.g = g; if (d.a) e.a = d.a; if (y) e.y = 1; if (rd) e.rd = 1; if (ra) e.ra = ra; if (y) { l.gy = (l.gy || 0) + 1; if (l.gy > 2) { l.gy = 0; l.av = 1; } } if (rd) l.av = 1;
      } else e.w = d.w; l.f.push(e); if (l.f.length > 5) l.f.shift(); if (g || d.a) (S.lny ||= []).push([p.id, g, d.a]);
    } return egna;
  },
  put(A, B, x, y) {
    const S = G.S, n = S.farm?.n, i = n && !A.me && !B.me ? (A.n === n ? 1 : B.n === n ? 2 : 0) : 0; if (!i) return bas23.put(A, B, x, y);
    G.ln_ = { t: i === 1 ? A : B, k: i === 1 ? G.lnMatch(A, x, y, B, 1) : G.lnMatch(B, y, x, A, 0) }; bas23.put(A, B, x, y); G.ln_ = null;
  },
  give(t, n) { return bas23.give(t, G.ln_?.t === t ? Math.max(0, n - G.ln_.k) : n); },
  scorers(tm, c = 'L') {
    const o = bas23.scorers(tm, c); if (c !== 'L') return o; const E = G.S.pl.filter(p => p.ln?.g && tm.some(t => t.n === p.ln.k && !t.me)).map(p => ({ n: p.n, t: p.ln.k, g: p.ln.g, me: 1, lan: 1 }));
    return E.length ? [...o, ...E].sort((a, b) => b.g - a.g || (b.me || 0) - (a.me || 0)).slice(0, 15) : o;
  },
  // Hur mycket han spelat av de senaste matcherna: 0 till 1
  lnTid: p => { const f = p.ln?.f || []; return f.length ? f.reduce((s, e) => s + e.mn, 0) / f.length / 90 : null; }, lnBet: p => { const f = (p.ln?.f || []).filter(e => e.mn); return f.length ? f.reduce((s, e) => s + e.r, 0) / f.length : 0; },
  // Chansen att bli bättre efter en omgång. Normal: speltid är bara en bonus. Svår: på bänken händer ingenting.
  lnU(p) { const t = G.lnTid(p) ?? .5, b = G.lnBet(p), v = b ? clamp((b - 6.5) * .3, -.15, .35) : 0; return .16 * (G.svar() ? t * (1.2 + v) : 1 + t * (.3 + Math.max(0, v))); },
  farmTick() { const S = G.S, o = bas23.farmTick(), N = S.lny || []; delete S.lny; if (o) o.mal = N.map(([id, g, a]) => [S.pl.find(p => p.id === id)?.n, g, a]).filter(x => x[0]).reduce((A, x) => { const y = A.find(z => z[0] === x[0]); if (y) { y[1] += x[1]; y[2] += x[2]; } else A.push(x); return A; }, []); return o; },
  // Bedömningen hos farmarklubben: [klass, rubrik, förklaring]
  lnOmd(p) {
    const n = p.ln?.f.length || 0, t = G.lnTid(p), L = G.lineup('L').filter(x => x.pos === p.pos), w = L.sort((a, b) => a.v - b.v)[0], full = p.sk >= G.top(p); if (p.inj) return ['ku', 'Skadad', `Tillbaka om ${p.inj} ${p.inj > 1 ? 'matcher' : 'match'}.`];
    if (w && p.sk >= w.v) return ['jr', 'Redo för er', `Han är minst lika bra som ${w.p ? w.p.n : 'junioren'} i er elva.`]; if (n > 2 && t < .35) return ['ku', 'Får för lite speltid', G.svar() ? 'På bänken utvecklas han inte. Hämta hem honom eller välj en klubb i en lägre serie.' : 'Han hade utvecklats snabbare i en klubb i en lägre serie.'];
    if (n < 3) return ['sl', 'Nyss utlånad', `${G.lnRoll(p)}.`]; if (full) return ['sl', 'Kommer inte längre just nu', 'Han kan inte bli bättre förrän ni går upp eller bygger ut Träningsplanen.']; return ['vt', 'Behöver mer tid', G.lnBet(p) >= 7 ? 'Han spelar bra och utvecklas snabbt.' : t > .7 ? 'Han får bra med speltid och utvecklas.' : 'Han får en del speltid.'];
  },
  bid(p, k) { const q = bas23.bid(p, k); if (q) delete q.ln; return q; },
  // Säsongen blir rader i historiken: först lånet, sedan matcherna hos er
  endSeason() {
    const S = G.S, n = S.season, F = new Map(S.pl.map(p => [p, p.st])); for (const p of S.pl) if (p.ln) G.lnSpar(p); const r = bas23.endSeason();
    for (const [p, s] of F) { const x = !p.from && s?.m && p.sh?.find(x => x.s === n && !x.l); if (x) for (const k of SHK) if (s[k]) x[k] = s[k]; } return r;
  }
});
