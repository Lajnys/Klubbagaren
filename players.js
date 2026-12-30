// Spelarna: ålder, attribut, tröjnummer, åldrande och individuell träning. Ingen DOM här.
// p.at är elva värden 1-99 i samma ordning som ATT. p.sk är det vägda snittet för spelarens egen position.
const ATT = [['sn', 'Snabbhet'], ['ko', 'Kondition'], ['sp', 'Spelförståelse'], ['pa', 'Passning'], ['st', 'Skott'], ['ni', 'Nick'], ['bk', 'Bollkontroll'], ['ta', 'Tackling'], ['il', 'Inlägg'], ['fa', 'Fasta situationer'], ['mv', 'Målvaktsspel']];
const AI = Object.fromEntries(ATT.map(([k], i) => [k, i])), ATG = [['Fysik', ['sn', 'ko', 'ni']], ['Teknik', ['bk', 'pa', 'st', 'il', 'fa']], ['Spel', ['sp', 'ta', 'mv']]];
const wv = o => ATT.map(([k]) => o[k] || 0), SIDE = wv({ ta: .25, sn: .2, il: .18, ko: .15, sp: .1, pa: .07, bk: .05 }), WM = wv({ il: .24, sn: .22, pa: .15, bk: .15, ko: .14, st: .05, ta: .05 }), WG = wv({ sn: .26, bk: .24, st: .2, il: .18, pa: .07, ko: .05 });
const PW = {
  MV: wv({ mv: .78, sp: .12, pa: .05, sn: .05 }), MB: wv({ ta: .34, ni: .24, sp: .18, ko: .08, sn: .08, pa: .08 }), HB: SIDE, VB: SIDE, CDM: wv({ ta: .28, sp: .22, pa: .2, ko: .15, bk: .08, ni: .07 }), CM: wv({ pa: .28, sp: .22, ko: .17, bk: .15, ta: .1, st: .08 }),
  CAM: wv({ pa: .24, bk: .24, st: .2, sp: .18, sn: .07, fa: .07 }), HM: WM, VM: WM, HY: WG, VY: WG, ST: wv({ st: .38, ni: .18, sn: .18, bk: .15, sp: .11 })
};
// Dit spelare kan skickas. at: vad som tränas, n: hur många matcher, inj: bara för skadade, jr: högsta ålder
const ACTS = {
  plan: { n: 'Extrapass på planen', at: ['st', 'bk', 'fa'], g: 2 }, gym: { n: 'Gymmet', at: ['sn', 'ko', 'ni'], g: 3 }, hall: { n: 'Fotbollshallen', at: ['pa', 'sp', 'ta', 'il'], g: 3 }, akad: { n: 'Akademin', at: ATT.slice(0, 9).map(x => x[0]), g: 2, jr: 20 }, rehab: { n: 'Rehab', at: [], inj: 1 }
};
const ageMul = a => a < 20 ? 1.4 : a < 24 ? 1.15 : a < 30 ? 1 : .7;
const bas2 = { player: G.player, migrate: G.migrate, endMatch: G.endMatch, endSeason: G.endSeason, value: G.value, trainCost: G.trainCost, free: G.free, fit: G.fit, injure: G.injure, discipline: G.discipline, loan: G.loan, best: G.best };
Object.assign(G, {
  a: (p, k) => p.at ? p.at[AI[k]] : p.sk, ovr: (p, sp = p.sp) => { const w = PW[sp]; let s = 0; for (let i = 0; i < 11; i++) s += w[i] * p.at[i]; return s; },
  // Taket: 99, eller 101 för en levande legend (ikon.js)
  mx9: p => Math.min(101, 99 + (p.iko || 0) + (p.mod || 0)),
  jun: p => p.age < 20, vet: p => p.age > 31, top: p => Math.min(p.pot, G.skCap()), erf: p => Math.round(clamp((p.age - 15) * 3.6 + (p.mt || 0) * .35, 1, 99)),
  re(p) { p.sk = clamp(Math.round(G.ovr(p) + 1e-6), 1, Math.min(G.mx9(p), p.pot || 99)); },
  // Ger en spelare ålder, kropp och attribut som passar positionen, åldern och styrkan han redan har
  shape(p) {
    if (p.at) return p; const w = PW[p.sp], mx = Math.max(...w), lo = POT.findIndex(x => x[1] > p.sk), x = G.stars(p) - 1 - (lo < 0 ? 4 : lo); p.age ||= x > 1 ? ri(16, 20) : x > 0 ? ri(17, 26) : pick([19, 21, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33]);
    const y = G.jun(p), v = G.vet(p); p.at = ATT.map(([k]) => { let f = w[AI[k]] ? .74 + .34 * w[AI[k]] / mx : p.sp === 'MV' || k === 'mv' ? (k === 'mv' ? .16 : .42) : .56; f *= .82 + R() * .36; if (k === 'sn' || k === 'ko') f *= y ? 1.12 : v ? .82 : 1; if (k === 'sp') f *= y ? .82 : v ? 1.2 : 1; return clamp(Math.round(p.sk * f), 1, 99); });
    G.fitTo(p, p.sk); p.cm ||= ({ MV: 190, MB: 187, ST: 184, CDM: 182 }[p.sp] || 177) + ri(-6, 6); p.kg ||= Math.round((p.cm - 100) * (.88 + R() * .1)); return p;
  },
  // Flyttar de viktiga attributen tills snittet träffar en viss styrka
  fitTo(p, sk) { const w = PW[p.sp]; for (let n = 0; n < 900; n++) { const d = sk - G.ovr(p); if (Math.abs(d) < .3) break; const s = Math.sign(d), c = [...w.keys()].filter(i => w[i] && (s > 0 ? p.at[i] < G.mx9(p) : p.at[i] > 1)); if (!c.length) break; const i = Math.abs(d) < .8 ? c.sort((a, b) => w[a] - w[b])[ri(0, Math.min(2, c.length - 1))] : c[G.wpick(c.map(i => w[i]))]; p.at[i] += s; } p.sk = sk; },
  // En nivå upp, fördelat på det som betyder mest för positionen
  up(p, n = 1) { const t = Math.min(G.mx9(p), p.pot, p.sk + n); if (t > p.sk) { const w = PW[p.sp], to = Math.min(t, G.ovr(p) + (t - p.sk)); for (let k = 0; k < 400 && G.ovr(p) < to; k++) { const c = [...w.keys()].filter(i => w[i] && p.at[i] < G.mx9(p)); if (!c.length) break; p.at[c[G.wpick(c.map(i => w[i]))]]++; } G.fitTo(p, t); } },
  player(sk, pos, luck) { return G.shape(bas2.player(sk, pos, luck)); },
  // Tröjnummer: 1-11 efter position, sedan nästa lediga
  nums() { const S = G.S, u = new Set(S.pl.map(p => p.nr).filter(Boolean)), W = { MV: [1], HB: [2], VB: [3], MB: [4, 5], CDM: [6], HM: [7], CM: [8], ST: [9], CAM: [10], VM: [11], HY: [7], VY: [11] }; for (const p of [...S.pl].sort((a, b) => b.sk - a.sk)) if (!p.nr) { let n = W[p.sp].find(x => !u.has(x)); if (!n) for (n = 12; u.has(n);) n++; p.nr = n; u.add(n); } },
  people() { const S = G.S; for (const p of [...S.pl, ...S.mk]) G.shape(p); G.nums(); },
  migrate() { const r = bas2.migrate(); G.people(); return r; },
  // Attributen avgör hur bra någon klarar en ovan position
  fit(p, sp) { const f = bas2.fit(p, sp); return p.at && p.sp !== sp && p.pos !== 'MV' && sp !== 'MV' ? Math.min(1, f * clamp(1 + (G.ovr(p, sp) / Math.max(1, G.ovr(p)) - .87) * .35, .95, 1.06)) : f; }, fam: bas2.fit,
  free: (p, c) => bas2.free(p, c) && !p.act,
  value: p => Math.round(bas2.value(p) * (p.age < 20 ? 1.25 : p.age < 24 ? 1.1 : p.age < 29 ? 1 : p.age < 32 ? .8 : .5)),
  trainCost: p => Math.round(bas2.trainCost(p) * (p.age < 20 ? .8 : p.age > 30 ? 1.3 : 1)),
  // Ett enskilt attribut: priset följer hur mycket det betyder för positionen
  atCost: (p, i) => Math.max(5, Math.round(G.trainCost(p) * Math.max(.12, PW[p.sp][i] * 1.1))),
  atOk: (p, i) => p.at[i] < Math.min(G.mx9(p), Math.round(G.skCap() * 1.25 + 6)) && G.ovr(p) + PW[p.sp][i] < G.top(p) + .5,
  atTrain(p, i) { const c = G.atCost(p, i); if (G.S.kr < c || !G.atOk(p, i)) return false; G.S.kr -= c; p.at[i]++; G.re(p); G.S.stat.tr++; return true; },
  // ---- Skicka spelare till anläggningarna ----
  actCap: k => { const l = G.lvl(k); return l ? 1 + (l >= 3) + (l >= 6) + (l >= 9) : 0; }, actIn: k => G.S.pl.filter(p => p.act === k).length, actLen: k => G.lvl(k) >= 6 ? 1 : 2,
  actWhy(p, k) { const A = ACTS[k]; return !G.lvl(k) ? 'Inte byggt än' : A.inj && !p.inj ? 'Bara för skadade' : !A.inj && p.inj ? 'Skadad' : A.jr && p.age > A.jr ? `Upp till ${A.jr} år` : p.act !== k && G.actIn(k) >= G.actCap(k) ? 'Fullt' : !A.inj && p.sk >= G.top(p) ? (p.sk >= p.pot ? 'Fullärd' : G.capK(p)) : ''; },
  send(p, k) { if (p.act === k) { p.act = 0; return true; } if (p.loan || G.actWhy(p, k)) return false; p.job = 0; p.act = k; p.al = G.actLen(k); return true; },
  actGain(p, k) { const A = ACTS[k], l = G.lvl(k), up = {}; for (const a of A.at) { const i = AI[a]; if (A.jr && R() < .45) continue; let n = Math.max(1, Math.round(p.at[i] * .012 * (A.g + .35 * l) * ageMul(p.age) + R() * .8)); while (n-- > 0 && p.at[i] < G.mx9(p) && G.ovr(p) + PW[p.sp][i] < G.top(p) + .5) { p.at[i]++; up[a] = (up[a] || 0) + 1; } } G.re(p); return up; },
  actTick() { const out = []; for (const p of G.S.pl) { if (!p.act) continue; if (p.act === 'rehab') { if (!p.inj) { p.act = 0; out.push([p.n, 'är tillbaka från rehab', {}]); } } else if (--p.al <= 0) { const k = p.act; p.act = 0; out.push([p.n, 'är klar: ' + ACTS[k].n.toLowerCase(), G.actGain(p, k)]); } } return out; },
  discipline(m) { const r = new Set(G.S.pl.filter(p => p.act === 'rehab' && p.inj)), o = bas2.discipline(m); for (const p of r) p.inj = Math.max(0, p.inj - 1 - (G.lvl('rehab') >= 5 ? 1 : 0)); return o; },
  injure(m, i) { const h = bas2.injure(m, i), p = m.lu[i].p; if (G.vet(p)) h.d = Math.ceil(h.d * 1.3); return h; },
  loan(p) { const r = bas2.loan(p); if (r) p.act = 0; return r; },
  endMatch(m) { const out = bas2.endMatch(m); for (const id of new Set(m.used)) { const p = G.S.pl.find(x => x.id === id); if (p) p.mt = (p.mt || 0) + 1; } out.act = G.actTick(); return out; },
  // Vem som växer efter en match. Unga oftare, och ännu oftare med en veteran i truppen
  grow(a) { const v = G.S.pl.some(G.vet); return a[G.wpick(a.map(p => p.age < 20 ? (v ? 5 : 4) : p.age < 24 ? 2 : p.age < 30 ? 1 : .3))]; },
  // Alla blir ett år äldre. Unga utvecklas, veteraner tappar fart och slutar till sist
  endSeason() {
    const r = bas2.endSeason(), S = G.S; r.quit = []; r.grew = []; r.slow = [];
    for (const p of [...S.pl]) {
      if (p === r.youth) { p.age = ri(16, 18); continue; } p.age++; const o = p.sk; if (p.age < 24) G.up(p, Math.min(p.age < 20 ? ri(1, 3) : ri(0, 2), Math.max(0, G.top(p) - p.sk)));
      else if (p.age > 31) { const f = p.age > 33 ? .07 : .04; for (const k of ['sn', 'ko']) p.at[AI[k]] = Math.max(1, Math.round(p.at[AI[k]] * (1 - f * (.6 + R() * .8)))); p.at[AI.sp] = Math.min(G.mx9(p), p.at[AI.sp] + 1); G.re(p); p.sk = Math.min(p.sk, p.pot); if (p.age > 33) p.pot = Math.max(p.sk, p.pot - ri(1, 3)); }
      if (p.sk > o) r.grew.push([p.n, p.sk - o]); else if (p.sk < o) r.slow.push([p.n, o - p.sk]);
    }
    G.nums(); return r;
  }
});
if (typeof module !== 'undefined') Object.assign(module.exports, { ATT, PW, ACTS });
