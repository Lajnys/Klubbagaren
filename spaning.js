// Formationer mot varandra, och motståndare som scoutar oss. Ingen DOM här.
// S.fh: våra senaste formationer, nyast sist. m.bl: { v väntad formation, p hur väl förberedda 0-1, n av a matcher, om: de ställde om }
const MOT = {}; // MOT[vår][deras] = [fördel -1..1, varför]
for (const [a, b, d, t] of [
  ['433', '343', .9, 'Yttrarna hittar ytorna utanför tre backar'], ['433', '352', 1, 'Yttrarna hittar ytorna utanför tre backar'], ['433', '541', .6, 'Tre anfallare drar isär en låg backlinje'],
  ['442', '433', .7, 'Fyra mittfältare vinner över tre'], ['442', '541', .8, 'Två anfallare och inlägg stör en låg backlinje'], ['442', '343', .5, 'Dubbla kanter stänger ytorna för deras yttrar'],
  ['4231', '442', .8, 'Spelaren bakom anfallaren hittar rum mellan lagdelarna'], ['4231', '433', .5, 'Två sittande mittfältare skyddar mot tre anfallare'], ['4231', '532', .8, 'Kreatörerna låser upp ett lågt försvar'],
  ['352', '442', .9, 'Fem mittfältare äger mittplanen'], ['352', '4231', .8, 'Tre mittbackar tar hand om en ensam anfallare'], ['352', '541', .5, 'Övertag på mitten håller trycket uppe'],
  ['343', '451', 1, 'Tre anfallare binder hela backlinjen'], ['343', '352', .5, 'Yttrarna kommer bakom deras kantspelare'], ['343', '4231', .5, 'Hög press på deras uppspel'],
  ['532', '343', 1, 'Fem backar tar hand om tre anfallare, och kontringarna får ytor'], ['532', '433', .8, 'Fem backar tar hand om tre anfallare'], ['532', '352', .6, 'Kantbackarna möter deras kantspelare tidigt'],
  ['451', '442', .5, 'En extra mittfältare ger mer boll'], ['451', '532', .9, 'Fem mittfältare vaskar fram lägen mot ett lågt försvar'], ['451', '4231', .5, 'Tre centrala mittfältare stänger av kreatören'],
  ['541', '343', .8, 'Två täta linjer ger deras anfall ingen yta'], ['541', '4231', .5, 'Två täta linjer ger kreatören ingen yta'], ['541', '451', .4, 'De kommer inte igenom, och matchen blir jämn']
]) { (MOT[a] ||= {})[b] = [d, t]; (MOT[b] ||= {})[a] = [-d, t]; }
const FVIKT = .1, bas18 = { newSeason: G.newSeason, next: G.next, endMatch: G.endMatch, match: G.match };
Object.assign(G, {
  // Varje serie ska ha rätt antal lag. Saknas det någon kliver de bästa underifrån upp, och längst ner fylls det på med lag från trakten
  jamna() {
    const S = G.S, P = S.py, c = G.club, inn = new Set(P.flat().map(x => x.n)), bast = (t, v) => { const a = P[t].map((x, i) => [x.me ? NaN : x.st * v, i]).filter(x => x[0] === x[0]).sort((a, b) => b[0] - a[0]); return a.length ? P[t].splice(a[0][1], 1)[0] : null; };
    for (let t = 8; t > 0; t--) { while (P[t].length > G.maxN(t)) { const x = bast(t, -1); if (!x) break; P[t - 1].push(x); } while (P[t].length < G.maxN(t)) { const x = bast(t - 1, 1); if (!x) break; P[t].push(x); } }
    while (P[0].length > G.maxN(0)) { if (!bast(0, -1)) break; } if (P[0].length >= G.maxN(0)) return;
    const [f, o] = LOCAL[LOCAL[c.id] ? c.id : { en: 'nff', de: 'bvb', es: 'ath', it: 'gen' }[c.c] || 'osk'], N = shuf(f.flatMap(a => sp_(o).map(b => a.replace('#', b)))); while (P[0].length < G.maxN(0) && N.length) { const n = N.pop(); if (!inn.has(n) && n !== c.n) { inn.add(n); P[0].push(G.mk1(n, G.base(0) * (.88 + R() * .2))); } }
  },
  newSeason() { G.fyll(); G.jamna(); return bas18.newSeason(); },
  mot: (a, b) => MOT[a]?.[b]?.[0] || 0,
  // Vad de vet om oss: vanligaste formationen i de fem senaste matcherna, senaste väger mest
  blick() {
    const h = (G.S.fh || []).slice(-5); if (h.length < 3) return null; const w = {}; h.forEach((f, i) => w[f] = (w[f] || 0) + 1 + i * .15); const v = Object.keys(w).sort((a, b) => w[b] - w[a])[0], n = h.filter(f => f === v).length; if (n < 3) return null;
    return { v, n, a: h.length, p: clamp((n - 2) / 3 * (.7 + .04 * G.S.tier) * (G.svar?.() ? 1.3 : 1), 0, 1) };
  },
  // Förberedda motståndare kan ställa om till en formation som passar mot den de väntar sig
  next() {
    const n = bas18.next(); if (!n || !n.opp || n.k === 'LL') return n; const b = n.bl = G.blick(); if (!b || b.p < .3) return n; const h = hash(n.opp.n + G.S.stat.m + 'f') % 100; if (h >= b.p * 65) return n;
    const own = n.opp.f || '442', c = Object.keys(MOT[b.v]).filter(f => MOT[b.v][f][0] <= -.5).sort(), f = c[h % c.length]; if (f && G.mot(b.v, own) > -.5) { n.opp = { ...n.opp, f }; n.bl = { ...b, om: own }; } return n;
  },
  // Lägen framåt och bakåt för en formation mot en annan, med deras förberedelser inräknade
  formF(k, o, bl) {
    const F = FORMS[k], O = FORMS[o] || FORMS['442'], d = G.mot(k, o); let a = F.a * O.d * (1 + FVIKT * d), c = F.d * O.a * (1 - FVIKT * d);
    if (bl) if (k === bl.v) { a *= 1 - .12 * bl.p; c *= 1 + .09 * bl.p; } else { a *= 1 + .05 * bl.p; c *= 1 - .03 * bl.p; } return [a, c];
  },
  // Väntade poäng för formationen, med samma formler som matchen
  formP(k, o, bl = o.bl) {
    const O = FORMS[o.f] || FORMS['442'], L = Math.log(G.power(G.comp(), k) * (1 + clamp((FORMS[k].s[1] - O.s[1]) * .022, -.045, .045)) / o.st) * 1.7, q = Math.exp(1.1 * Math.tanh(L / 1.1)), [a, c] = G.formF(k, o.f || '442', bl), P = (l, n) => { let p = Math.exp(-l), s = [p]; for (let i = 1; i < n; i++) s.push(p *= l / i); return s; }, A = P(1.75 * q * a, 9), B = P(1.5 / q * c, 9);
    let w = 0, u = 0; A.forEach((x, i) => B.forEach((y, j) => { if (i > j) w += x * y; else if (i === j) u += x * y; })); return w * 3 + u;
  },
  best(o, bl) { let b = G.S.form, v = -1; for (const k in FORMS) { const x = G.formP(k, o, bl); if (x > v + 1e-9) { v = x; b = k; } } return b; },
  match(t) { const m = bas18.match(t); m.f0 = m.form; return m; },
  endMatch(m) { const r = bas18.endMatch(m); const h = G.S.fh ||= []; h.push(m.f0 || m.form); if (h.length > 6) h.shift(); return r; }
});
