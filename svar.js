// Utvecklingstak, stjärnornas krav och svårighetsgraden Svår. Ingen DOM här.
// S.sv: 1 = Svår. S.svN: vald grad från nästa säsong. S.mal: styrelsens mål { p: sämsta placering, t: text }. p.tr: trötthet 0-100. p.vl: matchen då han senast vill ha besked om flytt. p.b9: [säsong, styrka när säsongen började]
const SV = { op: 1.08, in: .85, mp: .8, lon: 1.35, start: 45, tung: 1.6 };
const bas17 = { eff: G.eff, match: G.match, endMatch: G.endMatch, endSeason: G.endSeason, newSeason: G.newSeason, inc: G.inc, lonF: G.lonF, ext: G.ext, hurt: G.hurt, up: G.up, train: G.train, bids: G.bids };
Object.assign(G, {
  // ---- För alla: Europa höjer nivån med högst en division, tills man spelar i högsta serien ----
  rk9: () => G.S.tier > 7 ? G.rk() : Math.min(G.rk(), G.S.tier + 1),
  lim: () => { const k = G.rk9(); return Math.min(99, Math.round((k > 8 ? TBASE[Math.min(k, 11)] : G.base(k)) * 1.12 + 2)); },
  // Varför en spelare inte kan bli bättre just nu. Kort till rutorna, lång till knapparna
  arKlar: p => !!p && p.sk < Math.min(p.pot, Math.min(101, G.skCap() + (p.iko || 0) + (p.mod || 0))) && p.sk >= G.tak9(p),
  capK: p => G.arKlar(p) ? 'Klar för i år' : G.lim() <= 14 + 9 * G.lvl('plan') ? G.S.tier < 8 ? 'Kräver högre division' : 'Kräver spel i Europa' : 'Bygg ut Träningsplanen',
  capW: p => G.arKlar(p) ? 'Klar för i år. Från 90 blir han högst två steg bättre per säsong' : G.lim() <= 14 + 9 * G.lvl('plan') ? G.S.tier < 8 ? 'Gå upp i serierna för att utveckla spelarna mer' : 'Gå längre i Europa för att utveckla spelarna mer' : 'Bygg ut Träningsplanen för att nå högre',
  // Från 90 tar varje steg tid: högst två per säsong
  tak9(p) { const s = G.S.season; if (!p.b9 || p.b9[0] !== s) p.b9 = [s, p.sk]; return Math.max(90, p.b9[1] + 2); },
  top: p => Math.min(p.pot, Math.min(101, G.skCap() + (p.iko || 0) + (p.mod || 0)), G.tak9(p)),
  up(p, n = 1) { const t = Math.max(p.sk, G.tak9(p)); return bas17.up(p, Math.min(n, t - p.sk)); },
  train(p) { return p.sk >= G.top(p) ? false : bas17.train(p); },
  // Över 85 vill man spela i högsta serien, över 90 i Europa och över 94 i Champions League
  want(p) { const t = G.S.tier, k = G.rk(); return t < 8 ? p.sk <= Math.min(85, G.base(G.rk9()) * 1.25 + 2) : p.sk <= 90 || (p.sk > 94 ? k > 10 : k > 9); },
  // ---- Svår ----
  svar: () => !!G.S?.sv, svM: () => G.S?.sv ? SV.op : 1, // det motståndarna får extra i matcherna. All styrka som visas räknar med det
  satt(v) { const S = G.S; if (S.lg.r === 0 && !S.stat.m) { S.sv = v; delete S.svN; G.malSatt(); return 1; } if (v === (S.sv || 0)) delete S.svN; else S.svN = v; return 0; },
  // Trötta spelare tappar upp till en tiondel av styrkan
  eff: p => { const e = bas17.eff(p); return G.svar() && p.tr > SV.start ? e * (1 - (p.tr - SV.start) * .0018) : e; },
  trott(m) {
    const S = G.S, U = new Set(m.used), vila = { v: 16, n: 9, h: 5 }[S.tr || 'n'] + G.sta('fys'); for (const p of S.pl) {
      const x = U.has(p.id) ? 21 - clamp(G.a(p, 'ko') / Math.max(1, p.sk), .4, 1.3) * 7 + (p.age > 31 ? 3 : 0) - (p.pos === 'MV' ? 8 : 0) : -20; p.tr = Math.round(clamp((p.tr || 0) + x - vila * (U.has(p.id) ? 1 : 1.3), 0, 100));
    }
  },
  match(t) { const m = bas17.match(t); if (G.svar()) { m.op *= G.svM(); G.tune(m); } return m; },
  hurt(m) { // trötta skadas oftare, och det är oftast den tröttaste som går sönder
    if (!G.svar()) return bas17.hurt(m); const L = m.lu.filter((x, i) => i && x.p && !x.out), w = L.map(x => .4 + Math.max(0, (x.p.tr || 0) - 25) / 30), s = L.length ? w.reduce((a, b) => a + b, 0) / L.length : 1, n = m.hq.length;
    bas17.hurt(m); if (m.hq.length === n && s > .7 && R() < s - .7) bas17.hurt(m); if (m.hq.length > n && L.length) m.hq[m.hq.length - 1] = m.lu.indexOf(L[G.wpick(w)]);
  },
  inc(id, l) { const v = bas17.inc(id, l); return G.svar() ? v * SV.in : v; },
  lonF(p, len) { const v = bas17.lonF(p, len); return G.svar() ? sig(v * SV.lon) : v; },
  ext(p, len) { bas17.ext(p, len); if (p.vl) { p.lon = sig(p.lon * 1.25); p.vl = 0; p.ls = 0; } },
  // Stjärnor som är för bra för nivån, eller vantrivs, kan begära att få lämna
  villBort(out) {
    const S = G.S; for (const p of S.pl) if (p.vl && S.stat.m >= p.vl) { p.vl = 0; p.ls = 0; p.kt = S.season; S.mor = clamp((S.mor || 0) - 1, -5, 5); out.vb = [p.n, 'fick inget besked. Han går gratis efter säsongen om ni inte förlänger.']; }
    if (S.pl.some(p => p.vl)) return; const B = G.base(S.tier) * 1.2, a = S.pl.filter(p => G.fri(p) && S.stat.m - (p.bt ?? -20) > 15 && p.sk > B); if (a.length && R() < ((S.mor || 0) < -1 ? .1 : .035)) { const p = a[G.wpick(a.map(p => p.sk - B + 1))]; p.vl = S.stat.m + 8; p.ls = 1; out.vb = [p.n, 'vill till en större klubb. Förläng med höjd lön eller sälj honom inom åtta matcher.']; }
  },
  endMatch(m) {
    const S = G.S, out = bas17.endMatch(m); if (!G.svar()) return out;
    for (const k of ['gate', 'prize', 'adv', 'sp']) if (out[k]) { const v = Math.round(out[k] * SV.mp); S.kr -= out[k] - v; out[k] = v; } S.kr = Math.max(0, S.kr); G.trott(m); G.villBort(out); return out;
  },
  // Styrelsens mål utgår från hur bra laget är jämfört med serien när säsongen börjar
  malSatt() { const S = G.S; if (!G.svar()) { S.mal = null; return; } const n = S.lg.tm.length, q = S.lg.tm.filter(x => !x.me && x.st > G.power()).length + 1, p = q <= 2 ? 3 : Math.min(q + 1, Math.max(4, n - 4)); S.mal = { p, t: p >= n - 5 ? `Håll er kvar, minst plats ${p}` : `Minst plats ${p}` }; },
  newSeason() { const r = bas17.newSeason(), S = G.S; for (const p of S.pl) { p.tr = 0; p.vl = 0; p.b9 = [S.season, p.sk]; } G.malSatt(); return r; },
  endSeason() {
    const S = G.S, mal = G.svar() ? S.mal : null, t = S.tier, r = bas17.endSeason();
    if (mal) { const ok = r.pos <= mal.p; r.mal = [mal.t, ok]; if (ok) S.kr += r.malb = Math.round(r.prize * .25); else { for (const o of S.so) o.v = Math.round(o.v * .7); S.mor = clamp((S.mor || 0) - 1, -5, 5); } }
    // Rivalerna satsar när ni ligger i toppen
    if (G.svar() && r.pos <= 3) { const T = S.lg.tm.filter(x => !x.me).sort((a, b) => b.st - a.st).slice(0, 3), B = G.base(S.tier) * 1.3; for (const x of T) if (x.st < B) G.shift(x.n, Math.min(B - x.st, x.st * .06)); }
    if (S.svN !== undefined) { S.sv = S.svN; delete S.svN; for (const p of S.pl) { p.tr = 0; p.vl = 0; } G.malSatt(); r.svN = 1; }
    return r;
  }
});
