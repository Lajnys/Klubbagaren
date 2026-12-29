// Närkamper, nickdueller, specialister och vad som händer när någon blir utvisad. Ingen DOM här.
// p.eg: valda specialiteter (nycklar i ATT). m.nk/m.nd: andel vunna närkamper och nickdueller. m.rk: utvisad som ännu inte är löst
const EGMAX = 2, SPEC = {
  sn: ['Blixtsnabb', 'Laget får fler frilägen.'], ko: ['Outtröttlig', 'Laget blir 1 % starkare från minut 65.'], ni: ['Nickspecialist', 'Hörnor och inlägg blir mål 25 % oftare när han nickar.'], bk: ['Bollkonstnär', 'Laget får mer boll och 1 % fler lägen.'],
  pa: ['Speluppläggare', 'Laget får 2 % fler lägen.'], st: ['Avslutare', 'Hans vanliga skott blir mål 8 % oftare.'], il: ['Inläggskung', 'Laget får fler lägen på inlägg.'], fa: ['Frisparksexpert', 'Hans straffar och frisparkar går in oftare.'],
  sp: ['Spelsinne', 'Han får hälften så många kort.'], ta: ['Bollvinnare', 'Motståndaren får 2 % färre lägen.'], mv: ['Muren', 'Motståndarens skott blir mål 6 % mer sällan.']
}, EGCAP = { sn: 2, ko: 3, bk: 3, pa: 2, il: 2, ta: 3 };
const bas16 = { tune: G.tune, cards: G.cards, play: G.play, boll: G.boll, match: G.match };
Object.assign(G, {
  // Bollar på minst 90 ger en specialitet. Högst två räknas: de valda först, sedan de som väger mest för positionen
  egAll: p => p?.at ? ATT.map(x => x[0]).filter(k => G.a(p, k) >= 90 && (p.pos === 'MV' ? k === 'mv' || k === 'sp' : k !== 'mv')) : [],
  eg(p) { const L = G.egAll(p), v = (p?.eg || []).filter(k => L.includes(k)), w = p?.at && PW[p.sp]; return [...v, ...L.filter(k => !v.includes(k)).sort((a, b) => w[AI[b]] - w[AI[a]] || p.at[AI[b]] - p.at[AI[a]])].slice(0, EGMAX); },
  har: (p, k) => !!p && G.a(p, k) >= 90 && G.eg(p).includes(k),
  egN(ps, k) { return Math.min(EGCAP[k] || 11, ps.filter(p => G.har(p, k)).length); },
  // Lagets snitt i en boll jämfört med spelarnas styrka
  snitt(ps, k) { const L = ps.filter(p => p.pos !== 'MV'); return L.length ? L.reduce((s, p) => s + G.a(p, k) / Math.max(1, p.sk), 0) / L.length : .8; },
  vara: m => m.lu.filter(x => x.p && !x.out).map(x => x.p), deras: m => (m.ox || []).filter((x, i) => x?.p && !m.oo?.[i]).map(x => x.p),
  match(t) { const m = bas16.match(t); m.nz = [(R() - .5) * 8, (R() - .5) * 10]; G.tune(m); return m; },
  tune(m) {
    if (!m.spec && m.lu.some(x => x.out)) { const L = m.lu.filter(x => !x.out), v = L.reduce((s, x) => s + x.v, 0) / L.length; for (const x of m.lu) if (x.out) x.v = v; } // tom plats räknas som lagets snitt, själva straffet ligger i m.rd
    bas16.tune(m); if (m.spec) return; const A = G.vara(m), B = G.deras(m), q = B.length > 6;
    // Tackling mot bollkontroll åt båda håll, och nick mot nick
    const t = q ? clamp((G.snitt(A, 'ta') / G.snitt(B, 'bk') / 1.15 - 1) * .2, -.06, .06) : 0, b = q ? clamp((G.snitt(A, 'bk') / G.snitt(B, 'ta') * 1.15 - 1) * .2, -.06, .06) : 0, n = q ? clamp(G.snitt(A, 'ni') / G.snitt(B, 'ni') - 1, -.4, .4) : 0;
    m.cn *= 1 - t; m.at *= 1 + b; m.nn = n; m.nk = Math.round(clamp(50 + (t + b) * 110 + (m.nz?.[0] || 0), 25, 75)); m.nd = Math.round(clamp(50 + n * 45 + (m.nz?.[1] || 0), 22, 78));
    const N = k => G.egN(A, k), O = k => G.egN(B, k); m.at *= (1 + .02 * N('pa') + .01 * N('bk')) * (1 - .02 * O('ta')); m.cn *= (1 + .02 * O('pa') + .01 * O('bk')) * (1 - .02 * N('ta')); m.ko += .01 * N('ko');
    // Luckor efter utvisningar: var hålet är avgör vad det kostar
    for (const x of m.lu) if (x.out) { const L = { B: [1, 1.2], M: [.97, 1], A: [.92, .93] }[x.pos]; if (L) { m.at *= L[0]; m.cn *= L[1]; } }
    (m.ox || []).forEach((x, i) => { if (!m.oo?.[i]) return; const L = { B: [1.06, 1.02], M: [1, .97], A: [.95, .92] }[SPG[x.sp || x.p.sp]]; if (L) { m.at *= L[0]; m.cn *= L[1]; } });
    // Ovana spelare i försvaret: bra i tackling, spelförståelse och nick kostar mindre
    for (const x of m.lu) if (x.pos === 'B' && x.p && !x.out && G.fam(x.p, x.sp) < .88) m.cn *= 1 + .14 * (1 - clamp((G.a(x.p, 'ta') * .6 + G.a(x.p, 'sp') * .2 + G.a(x.p, 'ni') * .2) / Math.max(1, x.p.sk), 0, 1));
  },
  boll(m) { return Math.round(clamp(bas16.boll(m) + 2 * (G.egN(G.vara(m), 'bk') - G.egN(G.deras(m), 'bk')), 22, 78)); },
  // Hörnor och inlägg: vem som nickar
  nickare(m) { return G.wpick(m.lu.map(x => x.out || x.pos === 'MV' ? 0 : ({ MB: 2.6, ST: 4, CDM: 1.4, CM: 1.3 }[x.sp] || .9) * (x.p ? clamp(G.a(x.p, 'ni') / Math.max(1, x.p.sk), .3, 1.5) : .7))); },
  hornP(m, s) { return clamp((s ? .22 : .22 + .03 * G.egN(G.vara(m), 'il')) * (1 + (s ? -1 : 1) * m.nn * .5 || 1), .1, .36); },
  // ---- Utvisning: flytta spelare på planen ----
  lucka: m => m.lu.findIndex(x => x.out),
  // Byter plats på två. Är den ena platsen tom flyttar spelaren dit och lämnar sin egen tom.
  flytta(m, i, j) {
    const a = m.lu[i], b = m.lu[j]; if (!i || !j || i === j || !a || !b || a.out && b.out) return false; const put = (x, s) => x.out || !x.p ? { ...x, pos: s.pos, sp: s.sp } : G.inh(s, x.p); const na = put(a, b), nb = put(b, a); m.lu[i] = nb; m.lu[j] = na;
    if (m.seq && !m.seq.s) for (const k of ['i', 'j']) m.seq[k] = m.seq[k] === i ? j : m.seq[k] === j ? i : m.seq[k]; G.tune(m); return true;
  },
  // Hur bra läget är: egna chanser mot deras
  lage: m => 3.4 * Math.log(m.me) + Math.log(m.at) - Math.log(m.cn),
  basta(m) { const j = G.lucka(m); if (j < 1) return 0; const v0 = G.lage(m); let b = 0, v = v0 + .004; for (let i = 1; i < 11; i++) { if (m.lu[i].out || !m.lu[i].p || m.lu[i].pos === m.lu[j].pos) continue; const lu = m.lu, t = [...lu]; t.f = lu.f; const s = m.seq; m.seq = null; m.lu = t; G.flytta(m, i, j); const x = G.lage(m); if (x > v) { v = x; b = i; } m.lu = lu; m.seq = s; } G.tune(m); return b; },
  // Löser hålet på bästa sätt. Svarar med vem som flyttade och vart
  losa(m) { const j = G.lucka(m), i = G.basta(m); if (!i) return null; const p = m.lu[i].p, sp = m.lu[j].sp; G.flytta(m, i, j); return { p, sp }; },
  // Motståndare på planen som har gult kort
  varnade: m => (m.ox || []).map((x, i) => ({ i, p: x?.p })).filter(({ i, p }) => i && p && !m.oo?.[i] && m.ev.some(e => e.s && e.i === i && e.t === 'y')),
  // Utmana de varnade: chansen till ett andra gult beror på er snabbhet och bollkontroll mot hans tackling och spelförståelse. Ibland faller någon av er för lätt.
  utmC(m, p, n) { const A = G.vara(m), t = (G.a(p, 'ta') * .6 + G.a(p, 'sp') * .4) / Math.max(1, m.op), v = (G.snitt(A, 'sn') + G.snitt(A, 'bk')) / 2 * m.me / Math.max(1, m.op); return .0037 * clamp(v / Math.max(.3, t), .5, 1.7) * (G.har(p, 'sp') ? .5 : 1) * (m.db ? 1.2 : 1) / n ** .35; },
  utman(m) {
    if (!m.utm || m.spec) return; const V = G.varnade(m); if (!V.length) { m.utm = 0; m.dA /= .95; G.tune(m); return; }
    for (const { i, p } of V) if (m.rd[1] < 3 && R() < G.utmC(m, p, V.length)) { m.rd[1]++; m.oo[i] = 1; m.ev.push({ min: m.min, s: 1, i, t: 'yr', key: 'o' + i, n: p.n, ut: 1 }); return; }
    if (R() < .0025) { const a = m.lu.map((x, i) => ({ x, i })).filter(({ x }) => x.p && !x.out && x.pos !== 'MV' && x.pos !== 'B' && !m.ev.some(e => !e.s && e.id === x.p.id)); if (a.length) { const { x, i } = pick(a); m.ev.push({ min: m.min, s: 0, i, t: 'y', key: x.p.id, id: x.p.id, n: x.p.n, ut: 1 }); } }
  },
  cards(m) { const n = m.ev.length; bas16.cards(m); G.utman(m); for (const e of m.ev.slice(n)) if (e.t !== 'y') { if (!m.spec) G.tune(m); if (!e.s && !m.spec) m.rk = { n: e.n, i: e.i }; } },
  play(m) { // snabbspelade matcher löser utvisningar själva
    const c = m.lu.filter(x => x.out).length; for (let n = c; m.min < 90;) { const slut = m.min + 1; for (; m.min < slut; m.min++) { if (m.hc) G.hcAuto(m); const e = G.minute(m); if (e?.g) G.goal(m, e); while (m.hq.length) { const i = m.hq.shift(); if (m.lu[i].p && !m.lu[i].out) { G.injure(m, i); G.autoSub(m, i); } } } const u = m.lu.filter(x => x.out).length; if (u > n || m.rk) { n = u; m.rk = 0; G.tune(m); G.losa(m); } }
  }
});
