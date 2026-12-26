// Cuperna: den inhemska cupen spelas omgång för omgång även när ni är ute, och distriktsmästerskapet för svenska klubbar.
// S.dm: gr grupper, gd gruppomgång, r omgång i slutspelet, R antal omgångar, ties, by, at (efter vilken serieomgång), log[r] = [[hemma, borta, mål, mål, straffar]], ch vinnare
// S.vila = { C, D }: vila de ordinarie i cupen eller i DM. S.xr: reservelvan. S.cuph: tidigare vinnare
const bs = x => /final$/.test(x) ? x + 'en' : x; // bestämd form: kvartsfinalen
const DMW = [1, 1, 1, .98, .95, .9, .85, .8, .75], DMO = ['första', 'andra', 'tredje', 'fjärde', 'femte', 'sjätte', 'sjunde', 'åttonde'];
const bas10 = { next: G.next, crowd: G.crowd, lineup: G.lineup, pickSlot: G.pickSlot, setForm: G.setForm, newSeason: G.newSeason, endSeason: G.endSeason, endMatch: G.endMatch, migrate: G.migrate, info: G.info, goal: G.goal, match: G.match };
// Ett resultat som passar med vem som gick vidare
const cupSc = (a, b, w) => { for (let i = 0; i < 30; i++) { const g = sim(Math.max(1, a), Math.max(1, b)); if (g[0] === g[1]) return i > 1 || R() < .4 ? [...g, 1] : cupSc(a, b, w); if (g[0] > g[1] === !w) return g; } return w ? [0, 1] : [1, 0]; };
Object.assign(G, {
  niv(n) { return G.team(n)?.t ?? G.natT(RBY['se' + n] || { n, t: 0 }); },
  // Resultaten i en omgång. Vår egen match hämtas från planen.
  cupLog(d, W, st) { const m = G.m_, me = G.club.n; (d.log ||= {})[d.r] = d.ties.map(t => { const i = t.indexOf(me), w = W.includes(t[0]) ? 0 : 1; if (i >= 0 && m) { const g = i ? [m.g[1], m.g[0]] : [...m.g]; return [...t, ...g, g[0] === g[1] ? 1 : 0, w]; } const g = cupSc(st(t[0]), st(t[1]), w); return [...t, g[0], g[1], g[2] || 0, w]; }); },
  cupPr: r => Math.round(450 * 2.7 ** G.S.tier * (1 + r * .4)),
  cupTick(all) {
    const S = G.S, c = S.dc, d = S.dm; if (c && c.s !== 'in') while (!c.ch && (all || G.vid(CUP_AT[c.r]) <= S.lg.r)) { const W = G.cupWin(); if (!c.ch) G.cupDraw(W); }
    if (d && d.s !== 'in') while (!d.ch && (all || G.dmAt(d) <= S.lg.r)) { if (d.fas === 'g') { G.dmGrp(); continue; } const W = G.dmWin(); if (!d.ch) G.dmDraw(W); }
  },
  // ---- Distriktsmästerskapet ----
  dmRn: (r, d = G.S.dm) => r === 'g' ? 'gruppspelet' : r < d.P ? 'omgång ' + (r + 1 + d.o) : ({ 1: 'final', 2: 'semifinal', 3: 'kvartsfinal', 4: 'åttondelsfinal' })[d.R - r] || DMO[r] + ' omgången',
  dmPr(r) { const d = G.S.dm, k = 90 * 2 ** Math.min(G.S.tier, 3); return Math.round(k * (r === d.R - 1 ? 12 : 1 + r * .5) / 10) * 10; },
  // Lagen högre upp vilar sina ordinarie, lite mindre när det börjar dra ihop sig
  dmW(n) { const d = G.S.dm, w = DMW[G.niv(n)]; return d.fas !== 'g' && d.R - d.r < 3 ? w + (1 - w) * .3 : w; },
  dmSt(n) { const x = G.team(n); if (x?.me) return G.power('D'); return (x?.st || G.base(G.niv(n)) * (.86 + hash(n) % 97 / 97 * .26)) * G.dmW(n); },
  // DM: Division 5–7 i grupper om fyra (fas g), gruppettorna och Division 2–4 i omgång 4, Ettan och uppåt i åttondelsfinalen (fas k).
  // d.P utslagsomgångar före åttondelsfinalen, d.mid och d.hi lagen som går in senare, d.o = 3 gör att slutspelets datum ligger efter gruppspelets.
  dmNew() {
    const S = G.S; S.dm = null; if (!G.se()) return; const N = S.lg.fx.length, r0 = S.lg.r, me = G.club.n, reg = G.reg(), a = [me, ...REG.filter(k => k.c === 'se' && !k.own && !k.gone && k.r === reg && k.n !== me).map(k => k.n)];
    const jag = (L, n) => { const x = shuf(L.filter(n => n !== me)); if (L.includes(me)) x.unshift(me); return x.slice(0, n); }, top = L => [...L].sort((x, y) => G.niv(y) - G.niv(x) || (y === me) - (x === me)); let low = a.filter(n => G.niv(n) < 3), mid0 = a.filter(n => G.niv(n) > 2); if (low.length < 4) { mid0 = a; low = []; }
    const L4 = low.length >> 2; let E, hi, mid; for (E of [16, 8, 4]) { hi = top(mid0.filter(n => G.niv(n) > 5)).slice(0, E / 4); mid = mid0.filter(n => !hi.includes(n)); if (mid.length + L4 >= E - hi.length) break; }
    const t = E - hi.length, q = (mid.length + L4) / t, P = q <= 1 ? 0 : q <= 2.5 ? 1 : 2, pl = t * 2 ** P, g = clamp(pl - mid.length, Math.min(4, L4), L4); mid = jag(mid, pl - g); if (mid.length + g + hi.length < 3) return;
    const o = g ? 3 : 0, RR = P + Math.log2(E), T = RR + o; if (N - r0 < T) return;
    const at = [], cu = new Set(S.dc?.s === 'in' ? CUP_AT.map(G.vid) : []); for (let i = 0; i < T; i++) { let x = Math.max(r0 + 1 + i, Math.round(r0 + (i + 1) * (N - r0) / (T + .6))); if (i && x <= at[i - 1]) x = at[i - 1] + 1; if (cu.has(x) && x + 1 <= N - (T - 1 - i)) x++; at.push(Math.min(x, N - (T - 1 - i))); }
    // Seedade i fyra lager, ett lag ur varje lager per grupp
    const s = jag(low, g * 4).map(n => [n, G.niv(n) + R() * .5]).sort((x, y) => y[1] - x[1]).map(x => x[0]), gr = Array.from({ length: g }, () => ({ tm: [], rs: [] })); for (let p = 0; p < 4; p++) shuf(s.slice(p * g, p * g + g)).forEach((n, i) => gr[i].tm.push({ n, w: 0, d: 0, l: 0, gf: 0, ga: 0 }));
    S.dm = { v: 3, fas: g ? 'g' : 'k', gd: 0, o, gr, mid, hi, P, r: 0, R: RR, s: 'in', ties: [], by: [], at, log: {}, reg, n: a.length, m: s.length + mid.length + hi.length }; if (!g) G.dmDraw(mid);
  },
  dmFx: (g, r) => [[[0, 1], [2, 3]], [[2, 0], [3, 1]], [[0, 3], [1, 2]]][r].map(([a, b]) => G.niv(g.tm[b].n) < G.niv(g.tm[a].n) ? [b, a] : [a, b]),
  dmAt: (d = G.S.dm) => d.fas === 'g' ? d.at[d.gd] : d.at[(d.o || 0) + d.r],
  // Vår nästa match: [hemma, borta], eller null när vi står över
  dmTie(d = G.S.dm) { const me = G.club.n; if (d.fas !== 'g') return d.ties.find(t => t.includes(me)); const g = d.gr.find(g => g.tm.some(x => x.n === me)), t = g && G.dmFx(g, d.gd).find(t => t.some(i => g.tm[i].n === me)); return t && t.map(i => g.tm[i].n); },
  // Bonusstraffar: en per division, högst tre mål räknas
  dmSim(a, b) { const g = sim(Math.max(1, G.dmSt(a)), Math.max(1, G.dmSt(b))), d = G.niv(a) - G.niv(b); let k = 0; for (let i = 0; i < Math.abs(d) && k < 3; i++) if (R() < .76) k++; g[d > 0 ? 1 : 0] += k; return g; },
  dmGrp(m) {
    const S = G.S, d = S.dm, me = G.club.n; for (const g of d.gr) g.rs[d.gd] = G.dmFx(g, d.gd).map(([i, j]) => { const a = g.tm[i], b = g.tm[j], z = m && (a.n === me ? [...m.g] : b.n === me ? [m.g[1], m.g[0]] : null) || G.dmSim(a.n, b.n); for (const [t, f, h] of [[a, z[0], z[1]], [b, z[1], z[0]]]) { t.gf += f; t.ga += h; t[f > h ? 'w' : f < h ? 'l' : 'd']++; } return [a.n, b.n, ...z, 0, z[0] > z[1] ? 0 : z[0] < z[1] ? 1 : -1]; });
    d.gd++; const mi = d.gr.find(g => g.tm.some(x => x.n === me)), p = mi ? G.rank(mi.tm).findIndex(x => x.n === me) : -1, pt = ['etta', 'tvåa', 'trea', 'fyra'][p]; if (d.gd < 3) return p < 0 ? '' : `Ni ligger ${pt} i DM-gruppen. ${d.gd === 2 ? 'En omgång' : 'Två omgångar'} kvar, och bara ettan går vidare.`;
    d.vid = d.gr.map(g => G.rank(g.tm)[0].n); d.fas = 'k'; G.dmDraw([...d.vid, ...d.mid]); if (p < 0) return ''; if (p) { d.s = 'x'; d.out = 'g'; return `Ni slutade ${pt} i gruppen. DM är över för i år.`; }
    const o = G.dmTie()?.find(n => n !== me); return 'Ni vann gruppen! ' + (o ? `I DM:s ${G.dmRn(0)} väntar ${o} (${G.serie(G.niv(o))}).` : `Ni är direkt vidare till ${bs(G.dmRn(1))}.`);
  },
  // Lottar nästa omgång. Klubbarna högst upp kliver in i omgång d.P, och går det inte jämnt ut får lag högt upp stå över.
  dmDraw(q) {
    const d = G.S.dm, lv = n => G.niv(n) + R() * .5; let a = [...q]; if (d.hi && d.r === d.P) a.push(...d.hi); d.by = [];
    if (d.v && d.r < d.P) { const ut = (2 ** (d.R - d.P) - d.hi.length) * 2 ** (d.P - d.r - 1), by = Math.max(0, 2 * ut - a.length); if (by) { a = a.map(n => [n, lv(n)]).sort((x, y) => y[1] - x[1]).map(x => x[0]); d.by = a.splice(0, by); } }
    a = shuf(a); d.ties = []; while (a.length > 1) { const x = a.pop(), y = a.pop(); d.ties.push(G.niv(y) < G.niv(x) ? [y, x] : [x, y]); }
  },
  dmWin(win) {
    const d = G.S.dm, me = G.club.n, m = G.m_, L = d.ties.map(t => { const i = t.indexOf(me); if (i >= 0 && win !== undefined) { const g = m ? i ? [m.g[1], m.g[0]] : [...m.g] : win === !i ? [1, 0] : [0, 1]; return [...t, ...g, g[0] === g[1] ? 1 : 0, win ? i : 1 - i]; } const g = G.dmSim(...t); return [...t, ...g, g[0] === g[1] ? 1 : 0, g[0] > g[1] ? 0 : g[0] < g[1] ? 1 : R() < .5 ? 0 : 1]; });
    d.log[d.r] = L; const V = [...L.map(x => x[x[5]]), ...d.by]; if (V.length === 1) { d.ch = V[0]; return V; } d.r++; return V;
  },
  dmStep(w) {
    const S = G.S, d = S.dm, r = d.r, V = G.dmWin(w), me = G.club.n; if (!w) { d.s = 'x'; d.out = r; if (d.ch) return `Ni föll i DM-finalen. ${d.ch} är distriktsmästare.`; G.dmDraw(V); return 'Ni är ute ur DM.'; }
    if (d.ch) { d.s = 'w'; S.cups.push([S.season, 21]); return `${me} är distriktsmästare i ${d.reg}!`; } G.dmDraw(V); const o = G.dmTie()?.find(n => n !== me); return o ? `Ni är vidare i DM! Nästa motstånd i ${G.dmRn(d.r)}: ${o} (${G.serie(G.niv(o))}).` : `Ni är vidare i DM och står över ${bs(G.dmRn(d.r))}.`;
  },
  // ---- Bonusstraffarna i vår match ----
  // m.hc = { s: vilket lag, n: antal, v: 0 före avspark, 1 delat, 2 före andra halvlek, t: slagna, k: mål, u: vilka som har slagit }
  hcPl: h => [h.n, Math.ceil(h.n / 2), 0][h.v],
  hcNext(m, auto) {
    const h = m.hc; if (!h || h.k > 2 || h.t >= (m.half || auto && m.min >= 45 ? h.n : G.hcPl(h))) return null; let i; if (h.s) { i = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find(j => !h.u.includes(j)) ?? 0; h.u.push(i); }
    else { const key = x => x.p ? x.p.id : 'j' + x.sp, w = G.role('p', m.lu), a = m.lu.map((x, i) => [x, i]).filter(([x]) => !x.out).sort(([x], [y]) => (y === w) - (x === w) || (y.p ? G.rv('p', y.p) : 0) - (x.p ? G.rv('p', x.p) : 0)), q = a.find(([x]) => !h.u.includes(key(x))) || a[0]; i = q[1]; h.u.push(key(q[0])); }
    h.t++; return { s: h.s, i, x: .76, mo: h.s ? 'X' : 'P', hc: h.t, hn: h.n };
  },
  hcAuto(m) { let e; while (e = G.hcNext(m, 1)) { const x = m.lu[e.i]; if (R() < (e.s ? .74 : clamp(.62 + .16 * (x.p ? G.rv('p', x.p) : x.v) / m.op, .6, .88))) G.goal(m, e); } },
  // Bonusmål räknas i resultatet men inte som skott eller xG
  goal(m, e) { if (!e.hc) return bas10.goal(m, e); const sl = m.sl; m.sl = []; bas10.goal(m, e); m.sl = sl; m.sc[m.sc.length - 1].hc = 1; m.hc.k++; },
  match(t) { const m = bas10.match(t), n = m.k === 'D' ? m.ot - G.S.tier : 0; if (n) m.hc = { s: n > 0 ? 0 : 1, n: Math.abs(n), v: n > 0 ? G.S.hcv || 0 : [0, 0, 1, 2][hash(m.opp.n + G.S.season) % 4], t: 0, k: 0, u: [] }; return m; },
  next() {
    const S = G.S, b = bas10.next(), d = S.dm; if (b && b.k === 'C' && b.ot - S.tier > 1 && S.dc.r < 4) { b.opp = { ...b.opp, st: +(b.opp.st * .88).toFixed(1) }; b.svag = 1; }
    if (d?.s !== 'in' || b && b.k !== 'L' && b.k !== 'P' || !(G.dmAt(d) <= S.lg.r || !S.lg.fx[S.lg.r])) return b;
    const gs = d.fas === 'g', t = G.dmTie(d); if (!t) { if (gs) G.dmGrp(); else G.dmDraw(G.dmWin()); return G.next(); }
    const h = t[0] === G.club.n, n = t[h ? 1 : 0], fin = !gs && d.r === d.R - 1, x = G.team(n), ot = G.niv(n), st = +Math.max(2, G.dmSt(n)).toFixed(1); return { k: 'D', x: Math.min(S.tier, 3), ax: ot, home: h || fin, neu: fin, fin, opp: { ...(x || G.mk1(n, st)), st }, ot, svag: G.dmW(n) < .9 ? 1 : 0, t: `DM i ${d.reg}, ${gs ? `gruppspel, match ${d.gd + 1} av 3` : G.dmRn(d.r)}`, gs };
  },
  crowd(n) { const S = G.S; if (n.k !== 'D') return bas10.crowd(n); const f = S.dm.fas === 'g' ? 1 : 1.2 + S.dm.r / S.dm.R; return Math.round(n.home ? Math.min(CAP[S.arena - 1], S.sup * .3 * f) : CAP[Math.min(n.ax, 5)] * (.15 + R() * .15) * f); },
  // ---- Vila ordinarie: en egen elva som bara gäller i cuperna ----
  vil: c => (c === 'C' || c === 'D') && !!G.S.vila?.[c],
  resE(f) { const S = G.S, c = G.comp(), sl = FSP[f], xi = S.xi; S.xi = null; const top = new Set(bas10.lineup('L', f).map(x => x.p?.id)); S.xi = xi; const o = G.assign(sl.map((_, i) => i), S.pl.filter(p => G.free(p, c) && !top.has(p.id)), (p, i) => G.vOf(p, sl[i])), ids = Array(11).fill(0); for (const i in o) if (G.fam(o[i], sl[i]) >= .7) ids[i] = o[i].id; return { f, ids }; },
  medR(c, fn, f = G.S.form) { if (!G.vil(c)) return fn(); const S = G.S, xi = S.xi; S.xi = S.xr || G.resE(f); const old = S.xi; try { return fn(); } finally { if (S.xi !== old || S.xr) S.xr = S.xi; S.xi = xi; } },
  lineup: (c = 'L', f = G.S.form) => G.medR(c, () => bas10.lineup(c, f), f),
  pickSlot(i, id) { const S = G.S, c = G.comp(); if (!G.vil(c)) return bas10.pickSlot(i, id); const ids = G.lineup(c).map(x => x.p?.id || 0), j = ids.indexOf(id); if (j >= 0) ids[j] = ids[i]; ids[i] = id; S.xr = { f: S.form, ids }; },
  setForm(k) { const S = G.S, c = G.comp(); if (G.vil(c) && S.xr) { const ids = G.lineup(c, k).map(x => x.p?.id || 0); S.xr = { f: k, ids }; } const v = S.vila; S.vila = null; bas10.setForm(k); S.vila = v; },
  // ---- Säsong ----
  cupMin(d, rn) { return !d ? '' : d.s === 'w' ? 'Vinnare' : d.s === 'x' ? 'Ute i ' + bs(rn(d.out)) : ''; },
  endMatch(m) { const out = bas10.endMatch(m); if (m.k === 'C' || m.k === 'D') G.S.xr = null; G.cupTick(); return out; },
  endSeason() { const S = G.S, s = S.season; G.cupTick(1); const d = S.dm, h = { s, C: [S.dc.ch, G.cupMin(S.dc, r => CUPR[r])] }; if (d?.ch) h.D = [d.ch, G.cupMin(d, G.dmRn)]; (S.cuph ||= []).push(h); S.cuph = S.cuph.slice(-15); const r = bas10.endSeason(); if (h.D) r.dm = h.D[0]; return r; },
  newSeason() { bas10.newSeason(); G.S.xr = null; G.S.mg.D ||= {}; G.dmNew(); },
  migrate() { const r = bas10.migrate(), S = G.S; S.mg.D ||= {}; const o = S.dm; if (o === undefined || o && !o.v && !o.r && o.s === 'in') { G.dmNew(); S.dm ||= o; } return r; },
  info(n) { const r = bas10.info(n); if (r) return r; const d = G.S.dm; if (!d || d.ch || !(d.ties.some(t => t.includes(n)) || d.gr?.some(g => g.tm.some(x => x.n === n)))) return null; return { ...G.mk1(n, +G.dmSt(n).toFixed(1)), serie: G.hemma(n) }; }
});
