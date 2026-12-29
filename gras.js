// Gräsmattan: underlag, skötsel och slitage. Ingen DOM här. planGeo ritar planen men anropas bara från modellerna.
// S.gr: u underlag (n naturgräs, h hybrid, k konstgräs), sk skötsel, sl slitage 0-100, vx matcher tills gräset vuxit klart
// m.gr: { k läge (u + sk), sl, vem: 'h' hemma, 'b' borta, 'n' neutral plan }
const YTOR = {
  n: { n: 'Naturgräs', d: 'Billigast att lägga. Slits av varje hemmamatch och behöver vaktmästare.', t: 0, c: 1, w: 13, sk: ['no', 'v', 'ho', 'to'] },
  k: { n: 'Konstgräs', d: 'Dyrt att lägga men billigt i drift. Slits långsamt, men går inte att laga.', t: 1, c: 5, w: 1.6, sk: ['v', 'to'] },
  h: { n: 'Hybrid', d: 'Naturgräs med konstfibrer. Dyrast, men nästan alltid i toppskick.', t: 4, c: 9, w: 5, sk: ['v', 'to'] }
};
// f bollens fart, tp fler eller färre lägen för båda, w bollar som underlaget gynnar, s skaderisk, l slitage, c kostnad per hemmamatch (del av fullt hus)
const GRAS = {
  nno: { n: 'Vanlig klippning', d: 'Jämnt för båda lagen.', f: 1, tp: 0, w: {}, s: 1, l: 1, c: .01 },
  nv: { n: 'Kort och vattnat', d: 'Bollen går snabbare och det blir fler lägen.', f: 1.25, tp: .04, w: { pa: .6, sn: .4 }, s: 1, l: 1.15, c: .025 },
  nho: { n: 'Låt växa', d: 'Bollen går långsammare och det blir färre lägen.', f: .78, tp: -.07, w: { ta: .5, ni: .5 }, s: .9, l: .7, c: .004 },
  nto: { n: 'Kort och torrt', d: 'Bollen studsar och är svår att få ner. Fler skador.', f: .92, tp: -.02, w: { bk: .6, ko: .4 }, s: 1.25, l: 1.35, c: .006 },
  hv: { n: 'Vattna', d: 'Bollen går snabbare och det blir fler lägen.', f: 1.28, tp: .04, w: { pa: .6, sn: .4 }, s: .95, l: 1.1, c: .035 },
  hto: { n: 'Vattna inte', d: 'Jämnt för båda lagen.', f: 1.04, tp: 0, w: {}, s: 1, l: 1, c: .02 },
  kv: { n: 'Vattna', d: 'Snabbast av alla. Det blir fler lägen.', f: 1.42, tp: .06, w: { pa: .5, sn: .5 }, s: 1.08, l: .9, c: .012 },
  kto: { n: 'Vattna inte', d: 'Bollen fastnar och studsar högt. Fler skador.', f: .88, tp: -.02, w: { bk: .6, ko: .4 }, s: 1.3, l: 1.2, c: .002 }
};
// Klubbar vars riktiga hemmaplan är känd för sitt underlag
const YTAK = { 'Örebro SK': 'k', 'Hammarby IF': 'k', 'Djurgårdens IF': 'k', 'IF Elfsborg': 'k', 'BK Häcken': 'k', 'IK Sirius': 'k', 'IFK Norrköping': 'k', 'Malmö FF': 'n', 'AIK': 'n', 'IFK Göteborg': 'n', 'GAIS': 'n', 'Kalmar FF': 'n' };
const bas19 = { match: G.match, tune: G.tune, hurt: G.hurt, endMatch: G.endMatch, migrate: G.migrate, fresh: G.fresh };
Object.assign(G, {
  grInit() { G.S.gr ||= { u: 'n', sk: 'no', sl: 12, vx: 0 }; },
  migrate() { const r = bas19.migrate(); G.grInit(); return r; },
  fresh(id, f) { bas19.fresh(id, f); G.grInit(); return G.S; },
  // Läget just nu. Gräs som ska växa är vanligt klippt tills det vuxit klart
  grK: (g = G.S.gr) => g.u + (g.vx > 0 ? 'no' : g.sk),
  // Vad det kostar: räknas i fulla hus på den egna arenan
  grBas: () => CAP[G.S.arena - 1] * TICKET[Math.min(G.S.tier, 11)],
  grPris: u => Math.round(G.grBas() * YTOR[u].c), grDrift: k => Math.round(G.grBas() * GRAS[k].c),
  grLagg(u) { const S = G.S, c = G.grPris(u); if (S.kr < c || S.tier < YTOR[u].t) return false; S.kr -= c; S.gr = { u, sk: YTOR[u].sk.includes(S.gr.sk) ? S.gr.sk : u === 'n' ? 'no' : 'v', sl: 0, vx: 0 }; return true; },
  grSk(k) { const g = G.S.gr; if (!YTOR[g.u].sk.includes(k) || g.sk === k) return; g.vx = k === 'ho' ? 2 : 0; g.sk = k; },
  // Återhämtning mellan matcherna. Konstgräs går inte att laga
  grLaga: () => G.S.gr.u === 'k' ? 0 : 4 + 1.8 * G.sta('vakt'),
  grSkick: s => s < 20 ? 'Toppskick' : s < 45 ? 'Bra skick' : s < 70 ? 'Sliten' : 'Mycket sliten',
  // Motståndarnas plan. Samma lag har alltid samma underlag
  yta(n, t, land) {
    const h = hash(n + 'plan') % 100, nord = ['se', 'no', 'fi'].includes(land), u = YTAK[n] && t > 3 ? YTAK[n] : nord ? (h < (t > 2 ? 42 : 18) ? 'k' : h > 84 && t > 5 ? 'h' : 'n') : t > 6 ? (h < 4 ? 'k' : h < 70 ? 'h' : 'n') : h < 12 ? 'k' : 'n';
    const L = YTOR[u].sk, v = hash(n + 'sk') % 100, sk = u === 'n' ? (v < 40 ? 'no' : v < 62 + t * 2 ? 'v' : v < 88 ? 'ho' : 'to') : v < 50 + t * 5 ? 'v' : 'to'; return { u, sk: L.includes(sk) ? sk : L[0], sl: u === 'n' ? clamp(38 - t * 3 + v % 25, 5, 60) : v % 25 };
  },
  // Vem underlaget gynnar: positivt är vi. Lagens snitt i bollarna jämförs, och slitna planer ger mindre fördel
  grF(k, sl, A, B) { const w = GRAS[k].w; if (!A.length || B.length < 7) return 0; let s = 0; for (const x in w) s += w[x] * (G.snitt(A, x) / G.snitt(B, x) - 1); return clamp(s * .8, -.09, .09) * (1 - sl / 150); },
  // Hur nästa hemmamatch påverkas av varje skötsel
  grVem(n, k) { const o = G.oppXI(n.opp.n, CK(n.k)), A = G.lineup(CK(n.k)).filter(x => x.p).map(x => x.p); return G.grF(k, G.S.gr.sl, A, (o || []).filter(x => x?.p).map(x => x.p)); },
  match(t) {
    const m = bas19.match(t), S = G.S; if (m.fin || m.neu) m.gr = { k: 'hv', sl: 8, vem: 'n' }; else if (m.home) m.gr = { k: G.grK(), sl: S.gr.sl, vem: 'h' };
    else {
      const y = G.yta(m.opp.n, m.ax ?? m.ot ?? m.x, m.opp.land || (m.k === 'E' || m.k === 'K' || m.k === 'Q' ? m.opp.l || '' : G.club.c)); m.gr = { k: y.u + y.sk, sl: y.sl, vem: 'b' };
      if (G.svar()) m.gr.k = YTOR[y.u].sk.map(s => y.u + s).sort((a, b) => G.grF(a, y.sl, G.vara(m), G.deras(m)) - G.grF(b, y.sl, G.vara(m), G.deras(m)))[0]; // på Svår sköter de planen så att den passar dem bäst
    }
    G.tune(m); return m;
  },
  tune(m) { bas19.tune(m); if (m.spec || !m.gr) return; const g = GRAS[m.gr.k], a = m.grv = G.grF(m.gr.k, m.gr.sl, G.vara(m), G.deras(m)), t = 1 + g.tp - m.gr.sl / 100 * .06; m.at *= t * (1 + a); m.cn *= t * (1 - a); },
  hurt(m) { const f = m.gr && !m.spec ? GRAS[m.gr.k].s * (1 + m.gr.sl / 250) : 1; if (f < 1 && R() > f) return; bas19.hurt(m); if (f > 1 && !m.hq.length && R() < f - 1) bas19.hurt(m); },
  endMatch(m) {
    const out = bas19.endMatch(m), S = G.S, g = S.gr; if (m.gr?.vem === 'h') { const c = Math.min(Math.max(0, Math.floor(S.kr)), G.grDrift(m.gr.k)); S.kr -= c; out.plan = c; g.sl = clamp(g.sl + YTOR[g.u].w * GRAS[m.gr.k].l, 0, 100); }
    g.sl = Math.round(clamp(g.sl - G.grLaga(), 0, 100) * 10) / 10; if (g.vx > 0) g.vx--; return out;
  }
});
STAFF.vakt.d = 'Byggen går 8 % snabbare per person, och gräsmattan återhämtar sig snabbare.';
// Ritar planen. kind .2 långt gräs, .3 torrt, .4 vått (se FS i engine.js)
const PLF = { nno: ['#57aa41', '#64b84c'], nv: ['#3f9a3a', '#4faa45'], nho: ['#4b8f35', '#54983b'], nto: ['#9aa64a', '#a8b154'], hv: ['#3a9c3f', '#4caf4b'], hto: ['#58ad45', '#69bd51'], kv: ['#1f8a4c', '#239152'], kto: ['#3f9560', '#459b65'] };
function planGeo(g, l, gr) {
  const k = gr.k, F = PLF[k], u = k[0], sl = Math.max(gr.sl, l < 2 && u === 'n' ? 25 : 0), våt = k.slice(1) === 'v', ram = u === 'k' ? '#2b7d4c' : k === 'nto' ? '#8f9a48' : l < 3 ? '#79a94a' : '#4f9c3c';
  g.box(0, 0, 0, 9.6, .06, 13.6, ram); g.kind = våt ? .4 : k === 'nho' ? .2 : k.slice(1) === 'to' && u !== 'h' ? .3 : 0;
  if (u === 'h') for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) g.box(-3.5 + j, .06, -5.5 + i, 1, .02, 1, F[(i + j) % 2]); // hybrid klipps i rutor
  else if (u === 'k') { for (let i = 0; i < 6; i++) g.box(0, .06, -5 + i * 2, 8, .02, 2, F[i % 2]); g.kind = 0; for (let i = 1; i < 6; i++) g.box(0, .081, -6 + i * 2, 8, .002, .03, '#1c6b3d'); } // våder med skarvar
  else for (let i = 0; i < 12; i++) g.box(0, .06, -5.5 + i, 8, .02, 1, F[i % 2]);
  g.kind = 0;
  // Slitage: målområden först, sedan mitten och kanterna
  const P = [[0, 5.2, 1], [0, -5.2, 1], [0, .2, .8], [1.6, .6, .6], [-2, -2, .55], [2.2, 3.4, .55], [-1.8, 3, .6], [1.4, -3.4, .55], [-3.3, 1, .5], [3.3, -1.4, .5]], jord = u === 'k' ? '#8a8f6a' : '#a98f5a';
  P.forEach(([x, z, r], i) => { const q = clamp((sl - 14 - i * 6.5) / 40, 0, 1); if (q <= 0) return; const R = r * (.35 + .75 * q); g.cyl(x, .08, z, R * 1.25, R * 1.25, .008, u === 'k' ? '#6a9468' : '#8f9d50', 9, i); g.cyl(x + .05, .088, z, R * .8, R * .75, .008, jord, 8, i * 2); });
  // Långt gräs: tuvor
  if (k === 'nho') for (let i = 0; i < 420; i++) { const x = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 3.95, z = (Math.sin(i * 78.233) * 12543.123 % 1) * 5.95; g.cyl(x, .08, z, .055, 0, .13, i % 3 ? '#5fa344' : '#3f8030', 3, i); }
}
