// Spelarnas historia i klubben. p.sh: en rad per avslutad säsong { s, t division, m, g, r, x }, p.fk: hur han kom hit { c klubb, s säsong, kr, a akademi }
const bas15 = { endSeason: G.endSeason, bid: G.bid, buy: G.buy, hall: G.hall };
Object.assign(G, {
  bid(p, k) { const c = p.club, a = G.S.tf.kop, q = bas15.bid(p, k); if (q) { q.fk = { c, s: G.S.season, kr: G.S.tf.kop - a }; delete q.sh; } return q; },
  buy(p, len) { const kr = p.c, r = bas15.buy(p, len); if (r) p.fk = { s: G.S.season, kr }; return r; },
  hall(p, w, to) { const e = bas15.hall(p, w, to); if (e && p.sh?.length) e.sh = p.sh; return e; },
  endSeason() {
    const S = G.S; for (const p of S.pl) { const s = p.st; if (!p.from && s?.m) (p.sh ||= []).push({ s: S.season, t: S.tier, m: s.m, g: s.g, r: +(s.r / s.m).toFixed(1), x: +(s.x || 0).toFixed(1) }); }
    const r = bas15.endSeason(); if (r.youth && G.S.pl.includes(r.youth)) r.youth.fk = { a: 1, s: G.S.season }; return r;
  },
  // Säsong för säsong, med allt som hände innan raderna började sparas samlat i en rad
  karr(p) {
    const S = G.S, c = p.cr || { f: S.season, r: 0, rm: 0 }, st = p.st || { m: 0, g: 0, r: 0 }, A = (p.sh || []).filter(x => !x.l), m = (p.mt || 0) - st.m - A.reduce((s, x) => s + x.m, 0), g = (p.tg || 0) - st.g - A.reduce((s, x) => s + x.g, 0), rad = [];
    if (!p.from && (st.m || !p.ln?.m)) rad.push({ s: S.season, nu: 1, t: S.tier, m: st.m, g: st.g, r: st.m ? st.r / st.m : 0, x: st.x || 0, st }); if (p.ln?.m) rad.push({ s: S.season, nu: 1, l: p.ln.k, t: p.ln.t, m: p.ln.m, g: p.ln.g, r: p.ln.r / p.ln.m, x: p.ln.x || 0, st: p.ln }); rad.push(...[...(p.sh || [])].reverse());
    const forst = p.sh?.length ? p.sh[0].s : S.season; if (m > 0) { const rm = (c.rm || 0) - st.m - A.reduce((s, x) => s + x.m, 0), r = (c.r || 0) - st.r - A.reduce((s, x) => s + x.r * x.m, 0); rad.push({ s: c.f, e: Math.max(c.f, forst - 1), m, g: Math.max(0, g), r: rm > 0 ? clamp(r / rm, 1, 10) : 0 }); }
    return rad;
  }
});
// ---- Vad bollarna gör ----
const LDBET = { B: 'backarna', M: 'mittfältet', A: 'anfallet' }, BOLL = {
  sn: 'Med kontringar som matchplan ger lagets snabbhet upp till 6 % fler eller färre lägen.', ko: 'Från minut 65 ger lagets kondition upp till 5 % mer eller mindre styrka.', pa: 'Lagets passningar ger upp till 6 procentenheter mer eller mindre bollinnehav.',
  st: 'Hans vanliga skott blir mål upp till 20 % oftare eller mer sällan. Skott väger också 60 % på straffar och 20 % på frisparkar.', fa: 'Väger 80 % på frisparkar och 40 % på straffar.'
};
const bollV = (p, k) => Math.round(PW[p.sp][AI[k]] * 100);
const bollText = (p, k) => {
  const v = bollV(p, k), w = PW[p.sp], mv = p.pos === 'MV', a = [v ? `<p>Väger <b>${v} %</b> av styrkan för en ${PN[p.sp].toLowerCase()}. Tio steg till ger ${(v / 10).toFixed(1).replace('.', ',')} i styrka.</p>` : `<p>Ändrar inte styrkan för en ${PN[p.sp].toLowerCase()}.</p>`];
  if (BOLL[k] && !(mv && ['sn', 'ko', 'pa'].includes(k))) a.push(`<p>${BOLL[k]}</p>`);
  const E = LDE[p.pos]; if (E) for (const [L, t] of [[E.oa, 'fram'], [E.da, 'hem']]) if (L.includes(k)) a.push(`<p>Hjälper till när ${LDBET[p.pos]} ${t === 'fram' ? 'går framåt. Då ger bollen fler egna lägen' : p.pos === 'A' ? 'jobbar hem. Då ger bollen färre lägen för motståndaren' : 'stannar hemma. Då ger bollen färre lägen för motståndaren'}, upp till 4 %.</p>`);
  for (const x of p.po || []) if (PW[x][AI[k]]) a.push(`<p>Väger ${Math.round(PW[x][AI[k]] * 100)} % när han spelar ${PN[x].toLowerCase()}.</p>`);
  if (k === 'ta' && !mv) a.push('<p>Lagets tackling mot deras bollkontroll avgör närkamperna: upp till 6 % färre eller fler lägen för motståndaren.</p>'); if (k === 'bk' && !mv) a.push('<p>Lagets bollkontroll mot deras tackling ger er upp till 6 % fler eller färre lägen.</p>'); if (k === 'ni' && !mv) a.push('<p>Avgör hörnor och inlägg åt båda hållen: vem som når bollen och hur ofta det blir mål.</p>');
  if (!v && a.length === 1) { const n = Object.keys(PW).filter(x => x !== 'MV' && !['VB', 'VM', 'VY'].includes(x) && PW[x][AI[k]] >= .14).map(x => ({ HB: 'ytterback', HM: 'yttermittfältare', HY: 'ytter' }[x] || PN[x].toLowerCase())); a.push(`<p>${n.length && !mv ? `Gör nytta först om han skolas om, till exempel till ${n.slice(0, 2).join(' eller ')}.` : 'Gör ingen nytta för honom i matcherna.'}</p>`); }
  if (mv ? k === 'mv' || k === 'sp' : k !== 'mv') a.push(`<p><b>${SPEC[k][0]}</b> vid 90 eller mer. ${SPEC[k][1]}</p>`);
  return a.join('');
};
// Vad n steg kostar, så långt taket och pengarna räcker
const bollPris = (p, i, n) => { const q = { ...p, at: [...p.at] }; let k = 0, c = 0; while (k < n && G.atOk(q, i)) { const x = G.atCost(q, i); if (c + x > G.S.kr) break; c += x; q.at[i]++; G.re(q); k++; } return [k, c]; };
