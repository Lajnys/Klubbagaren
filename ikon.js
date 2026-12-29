// Levande spelare på väg in i Hall of fame. Ingen DOM här.
// p.iko: 2 när han fått legendbonusen. Den ges en gång, höjer alla attribut, styrkan och maxnivån med två, och följer med honom sedan
const LEGP = 1000, bas24 = { migrate: G.migrate, endMatch: G.endMatch, endSeason: G.endSeason };
Object.assign(G, {
  // Kulturbärare: 30 eller äldre, och skulle ta plats i Hall of fame om han slutade i dag
  kultur(p) { const H = G.S.hof || []; if (p.age < 30 || p.from || !p.cr || !G.S.pl.includes(p)) return false; const n = G.hofP(p); return n >= 150 && (H.length < HOFM || n > H[H.length - 1].pt); },
  ikoKoll() {
    const ut = []; for (const p of G.S.pl) { if (p.iko || p.from || !p.at || p.age > 29 || G.hofP(p) <= LEGP) continue; const s = p.sk; G.tak9(p); p.b9[1] += 2; p.iko = 2; p.at = p.at.map(v => Math.min(101, v + 2)); p.pot = Math.min(101, p.pot + 2); p.sk = Math.min(101, s + 2); if (p.cr) p.cr.hi = Math.max(p.cr.hi || 0, p.sk); ut.push(p.n); } return ut;
  },
  // Den som redan har poängen får bonusen när sparningen öppnas, och nämns efter nästa match
  migrate() { const r = bas24.migrate(), n = G.ikoKoll(); if (n.length) (G.S.ikn ||= []).push(...n); return r; },
  endMatch(m) { const o = bas24.endMatch(m), S = G.S; o.iko = [...(S.ikn || []), ...G.ikoKoll()]; delete S.ikn; return o; },
  endSeason() { const r = bas24.endSeason(); r.iko = G.ikoKoll(); return r; }
});
