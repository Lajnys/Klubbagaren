// Slutspelet: ärkerivalen, ekonomin på Svår i de två högsta serierna, och storprojekten. Ingen DOM här.
// S.riv: { n klubb, y säsonger som rival, tr tränare, sat satsning (nyckel i SATS), bu omgångar då budet kommer, k9 säsongen vi tog tränaren, m [v,o,f], st { lag: styrka i serien } }
// S.eko: { in intäkter i år, ut kostnader i år, fi förra årets intäkter, tak lönetak }, S.skuld obetalt, S.skv varnad, S.spj: { p: { projekt: klara etapper }, nu { id, k matcher kvar, n } }
const ARK = { n: [.9, .92], s: [.875, .925], ovr: .07, trappa: 3 }, EKS = { inc: { 7: .85, 8: .6 }, hem: 60, upp: { 7: .25, 8: .4 }, stj: .2, tak: .9, tim: 90, av: 6 };
const SATS = {
  anf: { n: 'köper anfallare', d: 'De skapar fler lägen mot er.', cn: 1.05 }, bak: { n: 'förstärker försvaret', d: 'Ni får färre lägen mot dem.', at: .95 },
  mitt: { n: 'bygger om mittfältet', d: 'De styr mer av matchen.', mid: -.015 }, unga: { n: 'satsar på sin akademi', d: 'Svagare nu, starkare nästa säsong.', st: -.02 }
};
const RCIT = ['Vi är inte rädda för {k}. De ska vara rädda för oss.', 'Alla pratar om {k}. Efter matchen pratar de om oss.', 'De har pengarna. Vi har laget.', 'Jag har sett {k} spela. Vi vet precis var det gör ont.', 'Det är nu tabellen avgörs.', 'Hälsa publiken att de kan gå hem tidigt.', 'Respekt för {k}, men poängen tar vi.', 'Mina spelare har väntat på den här matchen hela säsongen.'];
const PROJ = {
  stad: { n: 'Nya stadsdelen', d: 'Bostäder, butiker och gator söder om ån.', e: '4 % mer från alla byggen', c: 1 },
  akad: { n: 'Internationella akademin', d: 'Egna planer och elevhem för unga från hela världen.', e: 'Akademins junior får 4 högre potential', c: 1.2 },
  spar: { n: 'Spårvägen', d: 'Spårvagnar kör supportrarna till matcherna.', e: '4 % mer biljettpengar', c: .8 },
  sjuk: { n: 'Barnsjukhuset', d: 'Klubbens gåva till staden, med lekplats och helikopterplatta.', e: '5 % färre skador och fler supportrar', c: .9 },
  noje: { n: 'Nöjesparken', d: 'Pariserhjul, karuseller och ljus över ån.', e: 'Bättre moral när säsongen börjar', c: .7 }
}, PJK = [1e9, 2.5e9, 5e9], PJM = [12, 16, 20];
const bas22 = {}; for (const k of ['newSeason', 'endSeason', 'match', 'tune', 'endMatch', 'info', 'lonF', 'inc', 'tick', 'ext', 'extAll', 'buy', 'buyWhy', 'lanWhy', 'pts', 'migrate', 'fresh', 'hurt', 'plonS', 'collect']) bas22[k] = G[k];
Object.assign(G, {
  topp: () => G.S.tier > 6, svt: () => G.svar() && G.S.tier > 6,
  rvInit() { const S = G.S; S.eko ||= { in: 0, ut: 0, fi: 0, tak: 0, v2: 1 }; S.skuld ||= 0; S.spj ||= { p: {}, nu: null }; },
  // Äldre sparningar kunde ha många hemmamatcher i rad. Omgångarna som är kvar läggs om så att hemma och borta växlar
  fxJamn() {
    const L = G.S.lg, hem = f => f.find(q => q.includes(0))[0] === 0, mot = f => { const q = f.find(q => q.includes(0)); return q[0] || q[1]; }, r = L.r, N = L.fx.length; if (r >= N) return; let rad = 0, max = 0, sist = null;
    for (let i = Math.max(0, r - 6); i < N; i++) { const h = hem(L.fx[i]); rad = h === sist ? rad + 1 : 1; sist = h; if (i >= r) max = Math.max(max, rad); } if (max < 4) return;
    const kvar = L.fx.slice(r), ut = []; sist = r ? hem(L.fx[r - 1]) : null; rad = 0; for (let i = r - 1; i >= 0 && hem(L.fx[i]) === sist; i--) rad++;
    while (kvar.length) { const nh = kvar.filter(hem).length, nb = kvar.length - nh, samma = sist ? nh : nb, andra = sist ? nb : nh; const v = sist === null ? nh >= nb : samma > andra + 1 && rad < 2 || !andra ? sist : !sist, nyss = [...L.fx.slice(0, r), ...ut].slice(-3).map(mot); let k = kvar.findIndex(f => hem(f) === v && !nyss.includes(mot(f))); if (k < 0) k = kvar.findIndex(f => hem(f) === v); rad = v === sist ? rad + 1 : 1; sist = v; ut.push(kvar.splice(k, 1)[0]); }
    L.fx = [...L.fx.slice(0, r), ...ut];
  },
  migrate() { const r = bas22.migrate(), S = G.S; G.rvInit(); if (S.eko.by !== undefined) { delete S.eko.by; if (S.skuld) { S.skuld = 0; S.skv = 0; } } G.fxJamn(); if (!S.eko.v2) { S.eko.v2 = 1; if (G.svt()) for (const p of S.pl) if (p.lon && p.sk > 85) p.lon = Math.min(p.lon, G.lonF(p, 3)); } if (S.riv && !S.riv.jm) { S.riv.jm = 1; const x = G.svar() && S.riv.st && S.lg.tm.find(t => t.n === S.riv.n); if (x) S.riv.st[x.n] = x.st = +Math.min(x.st, Math.max(x.st * .9, G.power() * .915)).toFixed(1); } return r; }, fresh(id, f) { const S0 = G.S; bas22.fresh(id, f); G.rvInit(); return G.S; },
  pts: t => t.w * 3 + t.d - (t.av || 0),
  // ---- Ärkerivalen ----
  // Den klubb som oftast ligger i toppen med oss. Derbyklubbar väljs hellre
  rivVal() {
    const S = G.S, L = S.py[8].filter(x => !x.me); if (S.tier !== 8 || !L.length) return null; const p = x => x.st * (derbyOf(G.club.id, x.n) ? 1.15 : 1) * (1 + .1 * (S.rivh?.[x.n] || 0)); return L.sort((a, b) => p(b) - p(a))[0].n;
  },
  rivTr: () => nameFor(G.club.c, .25, new Set()),
  rivNy(byt) {
    const S = G.S; if (S.tier !== 8) { S.riv = S.riv ? { ...S.riv, st: null, bu: [] } : null; return; } const kvar = S.riv && S.py[8].some(x => x.n === S.riv.n) && !byt, n = kvar ? S.riv.n : G.rivVal(); if (!n) { S.riv = null; return; }
    if (!kvar) S.riv = { n, y: 0, tr: G.rivTr(), m: [0, 0, 0], ny: 1, jm: 1 }; const r = S.riv, sv = G.svar(), N = S.lg.fx.length, fa = r.sat; r.y++; r.sat = pick(Object.keys(SATS)); r.bu = (sv ? [.2, .5, .75] : [.5]).map(q => Math.round(N * (q + (R() - .5) * .15))); r.k9 = 0;
    // Styrkan i serien växer fram under några säsonger. Klubbens trupp ändras inte, så köp och scouting fungerar som förut
    const me = G.power(), w = Math.min(1, (r.y + 1) / ARK.trappa), [a, b] = sv ? ARK.s : ARK.n, X = a + R() * (b - a) + (SATS[r.sat].st || 0) + (fa === 'unga' && kvar ? .02 : 0), lyft = (x, v) => { x.st = +(x.st + (v - x.st) * (v > x.st ? w : x.n === n ? .7 : 0)).toFixed(1); r.st[x.n] = x.st; };
    r.st = {}; const T = S.lg.tm.filter(x => !x.me).sort((p, q) => q.st - p.st), m = T.find(x => x.n === n); if (m) lyft(m, me * X); T.filter(x => x.n !== n).slice(0, 3).forEach((x, i) => lyft(x, me * (X - ARK.ovr - .02 * i)));
  },
  rivS(n) { const v = G.S.riv?.st?.[n], x = G.S.lg.tm.find(t => t.n === n); return v ? x?.st || v : 0; }, // styrkan med tränare och medvind, bara i högsta serien
  rivKv: () => { const r = G.S.riv, v = r && G.rivS(r.n); return v ? v * G.svM() / G.power() : 0; },
  info(n) { const x = bas22.info(n), v = x && G.rivS(n); return v ? { ...x, st: v } : x; },
  // Ta deras tränare: dyrt, en gång per säsong, och de blir sämre på en gång
  rivTrC: () => Math.round(G.pkost('tran', 5) * 3 + G.grBas() * 4),
  rivTrWhy() { const S = G.S, r = S.riv; return !r?.st ? 'Bara i högsta serien' : r.k9 ? 'De har redan bytt tränare i år' : G.staffN() >= G.staffCap() ? 'Klubbhuset är fullt' : S.staff.tran >= STAFF.tran.max ? 'Ni har redan så många tränare ni kan ha' : S.kr < G.rivTrC() ? 'Pengarna räcker inte än' : ''; },
  rivTa() { if (G.rivTrWhy()) return null; const S = G.S, r = S.riv; S.kr -= G.rivTrC(); const p = G.ny20('tran', 5, null, r.tr); G.alla20(); S.staff.tran++; S.ps.push(p); p.mt = 0; p.vi = 0; p.cu = []; G.staffNames(); r.tr = G.rivTr(); r.k9 = S.season; const x = S.lg.tm.find(t => t.n === r.n); if (x) { x.st = +(x.st * .96).toFixed(1); r.st[r.n] = x.st; } return p; },
  // Budet på en av våra bästa. svar: 0 sälj, 1 nej, 2 nej men höj lönen
  rivBud() {
    const S = G.S, r = S.riv; if (!r?.bu?.length || !r.st || S.lg.r < r.bu[0]) return null; r.bu.shift(); const a = S.pl.filter(p => G.fri(p) && !p.tal).sort((p, q) => q.sk - p.sk).slice(0, 4); if (S.pl.length < 13 || !a.length) return null;
    const p = pick(a); return { id: p.id, n: p.n, kr: sig(G.value(p) * (1.4 + R() * .6)), hoj: sig((p.lon || 0) * 1.25) };
  },
  rivSvar(b, i) {
    const S = G.S, r = S.riv, p = S.pl.find(x => x.id === b.id); if (!p) return 'Spelaren är inte kvar.'; if (i === 0) { const v = G.sellTo(p, r.n, b.kr); if (!v) return 'Ni har för få spelare för att sälja.'; const x = S.lg.tm.find(t => t.n === r.n); if (x) { x.st = +(x.st * 1.015).toFixed(1); r.st[r.n] = x.st; } return `${p.n} byter till ${r.n}. De blir starkare.`; }
    if (i === 2) { p.lon = b.hoj; return `${p.n} skriver på och stannar.`; } if (G.svar()) { S.mor = clamp((S.mor || 0) - 1, -5, 5); return `${p.n} blir kvar, men är besviken. Moralen sjunker.`; } return `${p.n} blir kvar.`;
  },
  match(t) {
    const m = bas22.match(t), r = G.S.riv; if (!r?.st) return m; if (m.k !== 'L' && r.st[m.opp.n]) { const x = G.team(m.opp.n); if (x?.st) { m.op *= Math.max(1, r.st[m.opp.n] / x.st); G.tune(m); } }
    if (m.opp.n === r.n) { m.riv = 1; m.cit = RCIT[(G.S.season * 7 + m.t.length + G.S.lg.r) % RCIT.length].replace('{k}', G.club.n); G.tune(m); } return m;
  },
  tune(m) { bas22.tune(m); if (!m.riv || m.spec) return; const s = SATS[G.S.riv?.sat] || {}; m.at *= s.at || 1; m.cn *= s.cn || 1; m.mid += s.mid || 0; },
  // ---- Ekonomin på Svår ----
  lonF(p, len) { const v = bas22.lonF(p, len); return G.S?.eko && G.svt() && p.sk > 85 ? sig(v * (1 + (p.sk - 85) * EKS.stj)) : v; },
  inc(id, l) { const v = bas22.inc(id, l); return v * (1 + .04 * G.pj('stad')) * (G.svt() ? EKS.inc[G.S.tier] * (1 - G.upp()) * (G.S.skuld > 0 ? .7 : 1) : 1); },
  // Underhållet av byggena dras löpande: det man hämtar är redan efter underhåll. Efter matchen betalas bara arenan
  upp: () => G.svt() ? EKS.upp[G.S.tier] : 0,
  // Kassören hinner med en timme när man är borta
  tick() { const S = G.S, dt = Math.min(480, (G.now() - S.ts) / 6e4), k0 = S.kr, i = G.svt() && dt > EKS.hem && S.staff.kass ? G.incAll() * (dt - EKS.hem) : 0, d = bas22.tick(); if (i) S.kr = Math.max(k0, S.kr - i); if (S.eko) G.byg(S.kr - k0); return d; },
  byg(v) { const E = G.S.eko; if (v > 0) { const b = v / (1 - G.upp()); E.in += b; E.ut += b - v; } }, collect(id) { const v = bas22.collect(id); if (G.S.eko) G.byg(v); return v; },
  stopp: () => G.svt() && G.S.skuld > 0, 
  // Lönetaket är det högsta av förra säsongens intäkter och vad klubben kan dra in med dagens byggen, så att snabbt spel inte straffas och varje bygge höjer taket direkt
  takB: () => G.incAll() * EKS.tim / (1 - G.upp()) * (G.S.skuld > 0 ? 1 / .7 : 1) + (G.S.eko.mi || 0),
  tak: () => { const E = G.S.eko; return G.svt() && E?.tak ? Math.round(Math.max(E.tak, G.takB() * EKS.tak)) : 0; },
  takWhy(p, len) { const t = G.tak(); if (!t || p.sk <= 85 || G.S.pl.includes(p) && !p.from) return ''; // egna spelare får alltid nytt kontrakt
    const n = G.payroll() + G.lonF(p, len); return n > t ? 'Lönetaket spräcks. Sälj eller låt någon annans kontrakt gå ut först.' : ''; },
  buyStop: (p, len) => G.stopp() ? 'Köpstopp. Betala skulden först.' : G.takWhy(p, len),
  buy(p, len = 3) { return G.buyStop(p, Math.min(len, Math.max(...G.lens(p)))) ? false : bas22.buy(p, len); }, buyWhy: p => bas22.buyWhy(p) || G.buyStop(p, Math.min(3, Math.max(...G.lens(p)))), lanWhy: p => bas22.lanWhy(p) || (G.stopp() ? 'Köpstopp. Betala skulden först.' : ''),
  ext(p, len) { if (G.takWhy(p, len)) return false; bas22.ext(p, len); return true; }, extAll(a = G.ut()) { let n = 0; for (const p of a) if (G.ext(p, Math.min(2, Math.max(...G.lens(p)))) !== false) n++; return n; },
  endMatch(m) {
    const S = G.S, w = Math.round(G.payroll() / S.lg.fx.length), dr = G.drift(m), pl = bas22.plonS(), riv = m.riv && S.riv, L = m.k === 'L', sv = G.svt(), sl = G.stopp(), out = bas22.endMatch(m), E = S.eko;
    if (G.pj('spar')) { const x = Math.round(out.gate * .04 * G.pj('spar')); S.kr += x; out.gate += x; }
    E.mt = (E.mt || 0) + (out.gate || 0) + (out.prize || 0) + (out.sp || 0) + (out.adv || 0); E.in += (out.gate || 0) + (out.prize || 0) + (out.sp || 0) + (out.adv || 0); E.ut += (out.lon || 0) + (out.drift || 0) + (out.plon || 0) + (out.plan || 0) + (out.sres || 0);
    if (sv && L) { const brist = Math.max(0, w - (out.lon || 0)) + Math.max(0, dr - (out.drift || 0)) + Math.max(0, pl - (out.plon || 0)); if (brist > 0) { S.skuld += brist; out.brist = brist; } }
    if (S.skuld > 0) { const b = Math.min(Math.max(0, Math.floor(S.kr)), S.skuld); S.kr -= b; S.skuld -= b; out.skb = b; out.skk = S.skuld; if (sl && !S.skuld) out.skfri = 1; }
    if (riv) { S.riv.m[2 - out.res]++; out.riv = out.res; } out.rbud = L ? G.rivBud() : null;
    const P = S.spj; if (P.nu && --P.nu.k <= 0) { const i = P.nu.id; P.p[i] = (P.p[i] || 0) + 1; P.nu = null; if (i === 'sjuk') S.sup += Math.round(S.sup * .03) + 50; out.pj = i; } return out;
  },
  endSeason() {
    const S = G.S, E = S.eko, sv = G.svt(), t = S.tier, r0 = S.riv, tb = G.table(), h = S.rivh ||= {}; if (t === 8) { for (const k in h) { h[k] = +(h[k] * .7).toFixed(2); if (h[k] < .1) delete h[k]; } tb.slice(0, 3).forEach(x => { if (!x.me) h[x.n] = +((h[x.n] || 0) + 1).toFixed(2); }); }
    const rp = r0?.st ? tb.findIndex(x => x.n === r0.n) + 1 : 0, av = sv && S.skuld > 0 && S.skv ? EKS.av : 0, varn = sv && S.skuld > 0 && !S.skv; S.rivb = rp > 6 ? (S.rivb || 0) + 1 : 0; // slutar rivalen utanför sexan två gånger tar någon annan över
    S.rivc = S.rivb > 1 ? 1 : 0; const r = bas22.endSeason(); if (rp) r.riv = [r0.n, rp, r.pos]; if (S.riv?.ny && S.riv.st) { r.rivny = S.riv.n; delete S.riv.ny; }
    if (r.youth && G.pj('akad')) r.youth.pot = Math.min(99, r.youth.pot + 4 * G.pj('akad')); if (G.pj('noje')) S.mor = Math.max(S.mor || 0, G.pj('noje'));
    S.skv = varn || av ? 1 : 0; if (av) { S.lg.tm[0].av = av; r.av = av; } if (varn) r.varn = S.skuld;
    // Lönetaket bygger på förra säsongens intäkter, och följer med upp eller ner i seriesystemet
    E.fi = Math.round(E.in); r.eko = [Math.round(E.in), Math.round(E.ut)]; E.mi = Math.round(E.mt || 0); E.mt = 0; E.in = E.ut = 0; E.tak = Math.round(E.fi * EKS.tak * (S.tier > t ? 2 : S.tier < t ? .6 : 1)); return r;
  },
  newSeason() { const r = bas22.newSeason(), S = G.S; if (S.pl?.length && S.lg) { const b = S.rivc; S.rivc = 0; G.rivNy(b); if (S.eko) G.malSatt(); } return r; },
  // ---- Storprojekt ----
  pj: k => G.S.spj?.p[k] || 0, pjC: k => Math.round(PJK[Math.min(2, G.pj(k))] * PROJ[k].c * (G.svar() ? .3 : 1)), pjM: k => PJM[Math.min(2, G.pj(k))],
  pjWhy(k) { const S = G.S; return S.top < 7 && S.tier < 7 ? 'Öppnar i näst högsta serien' : G.pj(k) > 2 ? 'Klart' : S.spj.nu ? 'Ett projekt i taget' : G.stopp() ? 'Betala skulden först' : S.kr < G.pjC(k) ? 'Pengarna räcker inte än' : ''; },
  pjStart(k) { if (G.pjWhy(k)) return false; const S = G.S, n = G.pjM(k); S.kr -= G.pjC(k); S.spj.nu = { id: k, k: n, n }; return true; },
  hurt(m) { if (!m.spec && R() < .05 * G.pj('sjuk')) return; bas22.hurt(m); }
});
