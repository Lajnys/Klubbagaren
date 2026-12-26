// Cuperna: den inhemska cupen spelas omgång för omgång även när ni är ute, och distriktsmästerskapet för svenska klubbar.
// S.dm: r omgång, R antal omgångar, ties, by (fri lottning), at (efter vilken serieomgång), log[r] = [[hemma, borta, mål, mål, straffar]], ch vinnare
// S.vila = { C, D }: vila de ordinarie i cupen eller i DM. S.xr: reservelvan. S.cuph: tidigare vinnare
const DMW = [1, 1, 1, .95, .84, .72, .62, .55, .5], DMO = ['första', 'andra', 'tredje', 'fjärde', 'femte', 'sjätte', 'sjunde', 'åttonde'];
const bas10 = { next: G.next, crowd: G.crowd, lineup: G.lineup, pickSlot: G.pickSlot, setForm: G.setForm, newSeason: G.newSeason, endSeason: G.endSeason, endMatch: G.endMatch, migrate: G.migrate, info: G.info };
// Ett resultat som passar med vem som gick vidare
const cupSc = (a, b, w) => { for (let i = 0; i < 30; i++) { const g = sim(Math.max(1, a), Math.max(1, b)); if (g[0] === g[1]) return i > 1 || R() < .4 ? [...g, 1] : cupSc(a, b, w); if (g[0] > g[1] === !w) return g; } return w ? [0, 1] : [1, 0]; };
Object.assign(G, {
  niv(n) { return G.team(n)?.t ?? G.natT(RBY['se' + n] || { n, t: 0 }); },
  // Resultaten i en omgång. Vår egen match hämtas från planen.
  cupLog(d, W, st) { const m = G.m_, me = G.club.n; (d.log ||= {})[d.r] = d.ties.map(t => { const i = t.indexOf(me), w = W.includes(t[0]) ? 0 : 1; if (i >= 0 && m) { const g = i ? [m.g[1], m.g[0]] : [...m.g]; return [...t, ...g, g[0] === g[1] ? 1 : 0, w]; } const g = cupSc(st(t[0]), st(t[1]), w); return [...t, g[0], g[1], g[2] || 0, w]; }); },
  cupPr: r => Math.round(450 * 2.7 ** G.S.tier * (1 + r * .4)),
  cupTick(all) {
    const S = G.S, c = S.dc, d = S.dm; if (c && c.s !== 'in') while (!c.ch && (all || G.vid(CUP_AT[c.r]) <= S.lg.r)) { const W = G.cupWin(); if (!c.ch) G.cupDraw(W); }
    if (d && d.s !== 'in') while (!d.ch && (all || d.at[d.r] <= S.lg.r)) { const W = G.dmWin(); if (!d.ch) G.dmDraw(W); }
  },
  // ---- Distriktsmästerskapet ----
  dmRn: (r, d = G.S.dm) => ({ 1: 'final', 2: 'semifinal', 3: 'kvartsfinal', 4: 'åttondelsfinal' })[d.R - r] || DMO[r] + ' omgången',
  dmPr(r) { const d = G.S.dm, k = 90 * 2 ** Math.min(G.S.tier, 3); return Math.round(k * (r === d.R - 1 ? 12 : 1 + r * .5) / 10) * 10; },
  // Lagen högre upp vilar sina ordinarie, lite mindre när det börjar dra ihop sig
  dmW(n) { const d = G.S.dm, w = DMW[G.niv(n)]; return d.R - d.r < 3 ? w + (1 - w) * .3 : w; },
  dmSt(n) { const x = G.team(n); if (x?.me) return G.power('D'); return (x?.st || G.base(G.niv(n)) * (.86 + hash(n) % 97 / 97 * .26)) * G.dmW(n); },
  dmNew() {
    const S = G.S; S.dm = null; if (!G.se()) return; const N = S.lg.fx.length, r0 = S.lg.r, me = G.club.n, reg = G.reg(), a = REG.filter(k => k.c === 'se' && !k.own && !k.gone && k.r === reg && k.n !== me).map(k => k.n), all = a.length + 1, W = [me];
    const o = a.map(n => [n, G.niv(n) + R() * (all > 64 ? 4 : .9)]).sort((x, y) => y[1] - x[1]).map(x => x[0]); W.push(...o.slice(0, 63)); const n = W.length, RR = Math.ceil(Math.log2(n)); if (N - r0 < RR + 1 || n < 4) return;
    const at = [], cu = new Set(S.dc?.s === 'in' ? CUP_AT.map(G.vid) : []); for (let i = 0; i < RR; i++) { let x = Math.max(r0 + 1 + i, Math.round(r0 + (i + 1) * (N - r0) / (RR + .6))); if (at.length && x <= at[i - 1]) x = at[i - 1] + 1; if (cu.has(x) && x + 1 <= N - (RR - 1 - i)) x++; at.push(Math.min(x, N)); }
    S.dm = { r: 0, R: RR, s: 'in', ties: [], by: [], at, log: {}, reg, n: all, m: n }; const by = 2 ** RR - n, s = W.map(n => [n, G.niv(n) + R() * .5]).sort((x, y) => y[1] - x[1]).map(x => x[0]); G.dmDraw(s.slice(by), s.slice(0, by));
  },
  dmDraw(q, by = []) { const d = G.S.dm, a = shuf([...q]); d.by = by; d.ties = []; while (a.length > 1) { const x = a.pop(), y = a.pop(); d.ties.push(G.niv(y) < G.niv(x) ? [y, x] : [x, y]); } },
  dmWin(win) {
    const d = G.S.dm, me = G.club.n, W = d.ties.map(t => { const i = t.indexOf(me); if (i >= 0 && win !== undefined) return t[win ? i : 1 - i]; const s = t.map(G.dmSt); return R() < s[0] ** 5 / (s[0] ** 5 + s[1] ** 5) ? t[0] : t[1]; });
    G.cupLog(d, W, G.dmSt); const V = [...W, ...d.by]; if (V.length === 1) { d.ch = V[0]; return V; } d.r++; return V;
  },
  dmStep(w) {
    const S = G.S, d = S.dm, r = d.r, V = G.dmWin(w), me = G.club.n; if (!w) { d.s = 'x'; d.out = r; if (d.ch) return `Ni föll i DM-finalen. ${d.ch} är distriktsmästare.`; G.dmDraw(V); return 'Ni är ute ur DM.'; }
    if (d.ch) { d.s = 'w'; S.cups.push([S.season, 21]); return `${me} är distriktsmästare i ${d.reg}!`; } G.dmDraw(V); const o = d.ties.find(t => t.includes(me)).find(n => n !== me); return `Ni är vidare i DM! Nästa motstånd i ${G.dmRn(d.r)}: ${o} (${G.serie(G.niv(o))}).`;
  },
  next() {
    const S = G.S, b = bas10.next(), d = S.dm; if (b && b.k === 'C' && b.ot - S.tier > 1 && S.dc.r < 4) { b.opp = { ...b.opp, st: +(b.opp.st * .88).toFixed(1) }; b.svag = 1; }
    if (d?.s !== 'in' || b && b.k !== 'L' && b.k !== 'P' || !(d.at[d.r] <= S.lg.r || !S.lg.fx[S.lg.r])) return b;
    const t = d.ties.find(t => t.includes(G.club.n)); if (!t) { G.dmDraw(G.dmWin()); return G.next(); }
    const h = t[0] === G.club.n, n = t[h ? 1 : 0], fin = d.r === d.R - 1, x = G.team(n), ot = G.niv(n), st = +Math.max(2, G.dmSt(n)).toFixed(1); return { k: 'D', x: Math.min(S.tier, 3), ax: ot, home: h || fin, neu: fin, fin, opp: { ...(x || G.mk1(n, st)), st }, ot, svag: G.dmW(n) < .9 ? 1 : 0, t: `DM i ${d.reg}, ${G.dmRn(d.r)}` };
  },
  crowd(n) { const S = G.S; if (n.k !== 'D') return bas10.crowd(n); const f = 1 + S.dm.r / S.dm.R; return Math.round(n.home ? Math.min(CAP[S.arena - 1], S.sup * .3 * f) : CAP[Math.min(n.ax, 5)] * (.15 + R() * .15) * f); },
  // ---- Vila ordinarie: en egen elva som bara gäller i cuperna ----
  vil: c => (c === 'C' || c === 'D') && !!G.S.vila?.[c],
  resE(f) { const S = G.S, c = G.comp(), sl = FSP[f], xi = S.xi; S.xi = null; const top = new Set(bas10.lineup('L', f).map(x => x.p?.id)); S.xi = xi; const o = G.assign(sl.map((_, i) => i), S.pl.filter(p => G.free(p, c) && !top.has(p.id)), (p, i) => G.vOf(p, sl[i])), ids = Array(11).fill(0); for (const i in o) if (G.fam(o[i], sl[i]) >= .7) ids[i] = o[i].id; return { f, ids }; },
  medR(c, fn, f = G.S.form) { if (!G.vil(c)) return fn(); const S = G.S, xi = S.xi; S.xi = S.xr || G.resE(f); const old = S.xi; try { return fn(); } finally { if (S.xi !== old || S.xr) S.xr = S.xi; S.xi = xi; } },
  lineup: (c = 'L', f = G.S.form) => G.medR(c, () => bas10.lineup(c, f), f),
  pickSlot(i, id) { const S = G.S, c = G.comp(); if (!G.vil(c)) return bas10.pickSlot(i, id); const ids = G.lineup(c).map(x => x.p?.id || 0), j = ids.indexOf(id); if (j >= 0) ids[j] = ids[i]; ids[i] = id; S.xr = { f: S.form, ids }; },
  setForm(k) { const S = G.S, c = G.comp(); if (G.vil(c) && S.xr) { const ids = G.lineup(c, k).map(x => x.p?.id || 0); S.xr = { f: k, ids }; } const v = S.vila; S.vila = null; bas10.setForm(k); S.vila = v; },
  // ---- Säsong ----
  cupMin(d, rn) { return !d ? '' : d.s === 'w' ? 'Vinnare' : d.s === 'x' ? 'Ute i ' + rn(d.out) : ''; },
  endMatch(m) { const out = bas10.endMatch(m); if (m.k === 'C' || m.k === 'D') G.S.xr = null; G.cupTick(); return out; },
  endSeason() { const S = G.S, s = S.season; G.cupTick(1); const d = S.dm, h = { s, C: [S.dc.ch, G.cupMin(S.dc, r => CUPR[r])] }; if (d?.ch) h.D = [d.ch, G.cupMin(d, G.dmRn)]; (S.cuph ||= []).push(h); S.cuph = S.cuph.slice(-15); const r = bas10.endSeason(); if (h.D) r.dm = h.D[0]; return r; },
  newSeason() { bas10.newSeason(); G.S.xr = null; G.S.mg.D ||= {}; G.dmNew(); },
  migrate() { const r = bas10.migrate(), S = G.S; S.mg.D ||= {}; if (S.dm === undefined) G.dmNew(); return r; },
  info(n) { const r = bas10.info(n); if (r) return r; const d = G.S.dm; if (!d || !d.ties.some(t => t.includes(n) && t.includes(G.club.n))) return null; return { ...G.mk1(n, +G.dmSt(n).toFixed(1)), serie: G.hemma(n) }; }
});
