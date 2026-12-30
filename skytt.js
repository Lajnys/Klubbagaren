// Skytteligan följer spelaren. Målen räknas per plats i lagen, så när någon byter klubb flyttas de till S.skm: { id, n namn, f klubben de gjordes för, c L eller E, g mål }
const bas30 = { take: G.take, sellTo: G.sellTo, scorers: G.scorers, newSeason: G.newSeason, migrate: G.migrate, give: G.give };
Object.assign(G, {
  // Alla tabeller där klubben n har skyttar
  skTab(n, c) { const S = G.S, A = c === 'E' ? [S.eu?.tm] : [S.lg?.tm, ...Object.values(S.oth || {}).map(o => o?.tm)]; return A.filter(Boolean).flatMap(a => a.filter(t => t.n === n && !t.me && t.sc)); },
  skAdd(id, n, f, c, g) { if (!g) return; const L = G.S.skm ||= [], e = L.find(x => x.id === id && x.f === f && x.c === c); e ? e.g += g : L.push({ id, n, f, c, g }); },
  take(p) {
    const q = bas30.take(p), L = G.S.skm ||= []; if (p.raw) { for (const e of L) if (e.id === p.raw) e.id = q.id; return q; } if (!(p.j < 5) || String(p.id).startsWith('z:')) return q;
    for (const c of ['L', 'E']) { let g = 0; for (const t of G.skTab(p.club, c)) { g = Math.max(g, t.sc[p.j] || 0); t.sc[p.j] = 0; } G.skAdd(q.id, q.n, p.club, c, g); } return q;
  },
  sellTo(p, n, kr) { const v = bas30.sellTo(p, n, kr), M = G.S.mg; if (!G.S.pl.includes(p) && M) for (const c of ['L', 'E']) if (M[c]?.[p.n]) { G.skAdd(p.id, p.n, G.club.n, c, M[c][p.n]); delete M[c][p.n]; } return v; },
  // Den som bytt till en annan klubb fortsätter att göra mål där
  give(t, n) {
    const S = G.S, I = S.tf?.i[t.n]; if (n && I && S.skm?.length) { const c = S.eu?.tm?.includes(t) ? 'E' : 'L', E = S.skm.filter((e, i, a) => e.c === c && I.some(p => p.id === e.id) && a.findIndex(x => x.id === e.id && x.c === c) === i); if (E.length) for (let i = n; i > 0; i--) if (R() < Math.min(.5, .24 * E.length)) { pick(E).g++; n--; } }
    return bas30.give(t, n);
  },
  // Var spelaren är nu: vår klubb, en annan klubb eller okänt
  skNu(id) { const S = G.S; if (S.pl.some(p => p.id === id)) return G.club.n; for (const n in S.tf.i) if (S.tf.i[n].some(p => p.id === id)) return n; return ''; },
  scorers(tm, c = 'L') {
    const o = bas30.scorers(tm, c), S = G.S, inne = new Set(tm.map(t => t.n)), P = {}; for (const e of S.skm || []) if (e.c === c && inne.has(e.f)) { const x = P[e.id] ||= { id: e.id, n: e.n, g: 0, f: e.f }; x.g += e.g; x.f = e.f; } const L = Object.values(P); if (!L.length) return o;
    const vi = tm.some(t => t.me), ut = new Set(); for (const x of L) { const k = G.skNu(x.id), v = k === G.club.n; if (v && vi) { x.g += S.mg[c]?.[x.n] || 0; x.me = 1; ut.add(x.n); } if (k && inne.has(k)) x.t = k; else { x.t = x.f; if (k) x.nu = k; } }
    return [...o.filter(x => !(x.me && !x.lan && ut.has(x.n))), ...L].sort((a, b) => b.g - a.g || (b.me || 0) - (a.me || 0)).slice(0, 15);
  },
  newSeason() { G.S.skm = []; return bas30.newSeason(); },
  // Sparningar från före rättningen: ge tillbaka målen till spelare som ni redan hämtat den här säsongen. Andelen räknas på när han kom
  migrate() {
    const r = bas30.migrate(), S = G.S; if (S.skm) return r; S.skm = []; const R0 = S.lg?.r || 0; if (!R0) return r;
    for (const p of S.pl) {
      const n = p.from || (p.fk?.s === S.season ? p.fk.c : ''), O = n && S.tf.o[n]; if (!O || p.bt === undefined) continue; const del = clamp(1 - (S.stat.m - p.bt) * .8 / R0, 0, 1);
      for (const j in O) { if (j > 4) continue; const e = G.gen(n, +j), lk = G.dom(n) || RBY[G.club.c + n] ? G.club.c : ''; let ja = 0; for (let k = 0; k < e.r; k++) if (seedName(lk, n, +j + 20 * e.d + 300 * k) === p.n) ja = 1; if (!ja) continue; for (const c of ['L', 'E']) { let g = 0; for (const t of G.skTab(n, c)) { const v = Math.round((t.sc[j] || 0) * del); g = Math.max(g, v); t.sc[j] -= v; } G.skAdd(p.id, p.n, n, c, g); } break; }
    } return r;
  }
});
