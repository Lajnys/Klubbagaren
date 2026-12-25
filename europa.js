// Europas slutspel med riktiga resultat i alla möten. e.h[runda] = lista med { t: [i, j], a: första mötet, b: returen, p: straffar, w: vinnaren }, alltid i lagens ordning i t.
// Lag t[1] är hemma först, t[0] i returen. Finalen är en enda match (b tom).
const bas6 = { endMatch: G.endMatch };
Object.assign(G, {
  koNu() { const e = G.S.eu; if (!e?.ties || e.ch && e.h?.[e.r]) return null; e.h ||= []; if (!e.h[e.r]) { e.h[e.r] = e.ties.map(t => ({ t: [...t] })); if (e.leg && e.agg) G.koLeg1(e.agg); } return e.h[e.r]; },
  // Första mötena i den här rundan. my: vårt eget resultat ur vårt perspektiv
  koLeg1(my) { const e = G.S.eu, H = G.koNu(), st = i => e.tm[i].st || 1; if (!H || e.r === 4) return; for (const x of H) if (!x.a) { const q = x.t.indexOf(0); if (q >= 0) { if (my) x.a = q ? [my[1], my[0]] : [...my]; } else x.a = sim(st(x.t[1]), st(x.t[0])).reverse(); } },
  // Spelar klart rundan. win: hur vår egen match gick
  koRound(win) {
    const e = G.S.eu, m = G.m_, ord = [1, 8, 4, 5, 2, 7, 3, 6], fin = e.r === 4, st = i => e.tm[i].st || 1, H = G.koNu(); G.koLeg1();
    const W = H.map(x => {
      const q = x.t.indexOf(0), [i, j] = x.t; if (q >= 0 && win !== undefined) { const g = m?.k === 'K' ? m.g : null, o = a => a && (q ? [a[1], a[0]] : [...a]); if (g) x[fin ? 'a' : 'b'] = o(g); if (m?.pen) x.p = o(m.pen); return x.w = win ? 0 : x.t[1 - q]; }
      if (fin) x.a = sim(st(i), st(j), 0); else x.b = sim(st(i), st(j)); const s = [x.a[0] + (x.b?.[0] || 0), x.a[1] + (x.b?.[1] || 0)]; if (s[0] === s[1]) { const v = R() < clamp(.5 + (st(i) - st(j)) / 200, .3, .7), p = pick([[5, 4], [4, 3], [4, 2], [3, 1], [6, 5]]); x.p = v ? p : [p[1], p[0]]; return x.w = v ? i : j; } return x.w = s[0] > s[1] ? i : j;
    });
    const by = (a, b) => e.rk.indexOf(a) < e.rk.indexOf(b) ? [a, b] : [b, a]; if (W.length === 1) { e.ch = e.tm[W[0]].n; return; }
    e.ties = e.r === 0 ? W.map((w, j) => [e.rk[ord[j] - 1], w]) : W.filter((_, j) => j % 2 === 0).map((w, j) => by(w, W[j * 2 + 1])); e.r++; e.leg = 0; e.agg = null; G.koNu();
  },
  endMatch(m) { const e = G.S.eu, l1 = m.k === 'K' && !m.last, _ = m.kr = m.k === 'K' ? e.r : undefined, out = bas6.endMatch(m); if (l1 && G.S.eu === e) G.koLeg1(m.g); if (m.k === 'K' || m.k === 'E' && e.last) out.euro = 1; return out; }
});
