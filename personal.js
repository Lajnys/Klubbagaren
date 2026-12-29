// Personalen: personer med nivå, styrka och lön. Ingen DOM här.
// S.ps: [{ i id, k roll, n namn, a ålder, v nivå 1-5, s styrka, e säsong han kom, h löneläge }]. S.staff[k] är fortfarande antalet.
// S.sok[k]: { m matchen de sökte, L tre sökande }. S.nf: { n motståndare, at, cn } påverkar nästa match. S.lock: { i, c klubb } någon vill värva
const NIV = [0, .5, .75, 1, 1.3, 1.6], NIVN = ['', 'Nybörjare', 'Lovande', 'Rutinerad', 'Skicklig', 'Toppklass'], NIVC = [0, .45, .7, 1, 1.7, 2.8], NIVL = [0, .5, .75, 1, 1.7, 2.7];
const STY = {
  tran: { B: ['Försvar', 'Motståndarna får färre lägen.'], M: ['Mittfält', 'Laget styr mer av matchen.'], A: ['Anfall', 'Laget får fler lägen.'], MV: ['Målvakter', 'Motståndarna får lite färre lägen, och målvakter utvecklas oftare.'], ung: ['Unga', 'Spelare under 21 utvecklas oftare.'] },
  fys: { fore: ['Förebygga', 'Färre skador.'], reh: ['Rehab', 'Skadade kommer tillbaka snabbare.'], ork: ['Ork', 'Laget är starkare i slutet av matcherna, och tröttnar mindre på Svår.'] },
  vakt: { gras: ['Gräs', 'Planen slits mindre.'], bygg: ['Bygg', 'Byggen går ännu snabbare.'], spar: ['Sparsam', 'Billigare skötsel av planen.'] },
  scout: { mot: ['Motståndare', 'Rapporterna blir klara snabbare.'], tal: ['Talanger', 'Fler på marknaden kan bli riktigt bra.'], fynd: ['Fynd', 'Lägre priser på marknaden.'] },
  kass: { spons: ['Sponsorer', 'Bättre sponsoravtal inför varje säsong.'], lon: ['Löner', 'Spelarna begär lägre lön.'], bilj: ['Biljetter', 'Mer biljettpengar från varje match.'] },
  klack: { tryck: ['Tryck', 'Starkare på hemmaplan.'], varv: ['Värvare', 'Fler nya supportrar efter matcherna.'], derby: ['Derby', 'Extra starkt i derbyn.'] }
};
const SAM = [['fys', 'fore', 'vakt', 'gras', 'Mjukt underlag', 'Färre skador på hemmaplan'], ['tran', 'ung', 'scout', 'tal', 'Talangfabriken', 'Akademins spelare får högre potential'], ['kass', 'bilj', 'klack', 'varv', 'Fullt hus', '3 % mer biljettpengar']];
Object.assign(STAFF.kass, { d: 'Samlar in alla intäkter åt dig och ökar dem.' }); Object.assign(STAFF.tran, { d: 'Gör laget starkare.' }); Object.assign(STAFF.vakt, { d: 'Snabbare byggen, och gräsmattan återhämtar sig fortare.' });
Object.assign(STAFF.scout, { d: 'Spanar på motståndare och hittar bättre och billigare spelare.' }); Object.assign(STAFF.fys, { d: 'Skador läker snabbare.' }); Object.assign(STAFF.klack, { d: 'Fler nya supportrar och mer hemmatryck.' });
const bas20 = {}; for (const k of ['staffNames', 'hire', 'fire', 'staffCost', 'dur', 'str', 'tune', 'hurt', 'injure', 'endMatch', 'endSeason', 'newSeason', 'lonF', 'trott', 'match', 'grDrift', 'grLaga', 'market', 'migrate', 'fresh']) bas20[k] = G[k];
const pid20 = () => { let h = 0; for (const p of G.S.ps) h = Math.max(h, p.i); for (const k in G.S.sok || {}) for (const p of G.S.sok[k].L) h = Math.max(h, p.i); return h + 1; };
Object.assign(G, {
  ny20(k, v, s, n) { const S = G.S, tag = new Set(S.ps.map(p => p.n)); return { i: pid20(), k, n: n || nameFor(G.club.c, .08 + .02 * S.tier, tag), a: clamp(ri(24, 40) + v * 3, 24, 62), v, s: s || pick(Object.keys(STY[k])), e: S.season }; },
  // Listan stämmer alltid med antalet per roll. De som fanns innan får nivå 3
  staffNames() {
    const S = G.S; S.stn ||= {}; S.ps ||= []; for (const k in STY) { const old = (S.stn[k] || []).slice(); let L = S.ps.filter(p => p.k === k); while (L.length < (S.staff[k] || 0)) { const b = Object.keys(STY[k]), q = b.filter(s => !L.some(p => p.s === s)); const p = G.ny20(k, 3, pick(q.length ? q : b), old[L.length]); S.ps.push(p); L.push(p); } while (L.length > (S.staff[k] || 0)) { const p = L.pop(); S.ps = S.ps.filter(x => x !== p); } S.stn[k] = L.map(p => p.n); }
  },
  alla20() { const S = G.S; let n = 0; for (const k in STY) n += S.staff[k] || 0; if (!S.ps || S.ps.length !== n) G.staffNames(); return S.ps; },
  // Hur mycket en roll ger, räknat i vanliga medarbetare på nivå 3, och hur mycket en styrka ger
  sta(k) { let n = 0; for (const p of G.alla20()) if (p.k === k) n += NIV[p.v]; return n; },
  sty(k, s) { let n = 0; for (const p of G.alla20()) if (p.k === k && p.s === s) n += NIV[p.v]; return n; },
  sam: ([a, s, b, t]) => G.sty(a, s) > 0 && G.sty(b, t) > 0,
  migrate() { const r = bas20.migrate(); G.alla20(); return r; }, fresh(id, f) { bas20.fresh(id, f); G.alla20(); return G.S; },
  // ---- Lön och anställning ----
  plon: p => Math.max(2, Math.round(8 * 2.7 ** G.S.tier * NIVL[p.v] * (p.h || 1))), plonS: () => G.alla20().reduce((s, p) => s + G.plon(p), 0),
  pkost: (k, v) => Math.round(bas20.staffCost(k) * NIVC[v]),
  sokande(k) {
    const S = G.S, q = (S.sok ||= {})[k]; if (q && S.stat.m - q.m < 4 && q.L.length) return q.L; const o = S.sok[k] = { m: S.stat.m, L: [] }, st = shuf(Object.keys(STY[k])), t = S.tier; const v = () => clamp(Math.round(2 + t * .2 + (R() + R() - 1) * 2), 1, 5);
    const V = [v(), v(), v()].sort((a, b) => a - b); if (V[0] > 2) V[0] = 2; if (V[2] < 3) V[2] = 3; V.forEach((x, i) => o.L.push(G.ny20(k, x, st[i]))); return o.L;
  },
  hire(k, i) {
    if (k === 'arb') return bas20.hire(k); const S = G.S, L = G.sokande(k), p = L.find(x => x.i === +i) || L.find(x => x.v === 3) || L[1], c = G.pkost(k, p.v); if (S.kr < c || G.staffN() >= G.staffCap() || S.staff[k] >= STAFF[k].max) return false;
    G.alla20(); S.kr -= c; S.staff[k]++; p.e = S.season; S.ps.push(p); delete S.sok[k]; G.staffNames(); return p;
  },
  sackC: p => Math.round(STAFF[p.k].c * STAFF[p.k].g ** (G.S.staff[p.k] - 1) * .5 * NIVC[p.v] * (1 + .25 * (G.S.sack || 0))),
  bort20(p) { const S = G.S; S.ps = S.ps.filter(x => x !== p); S.staff[p.k]--; S.sct = (S.sct || []).slice(0, G.scLedN()); G.staffNames(); },
  fire(k) { if (k === 'arb') return bas20.fire(k); const S = G.S, p = G.alla20().find(x => x.i === +k); if (!p) return ''; const c = G.sackC(p); if (S.kr < c) return ''; S.kr -= c; S.sack = (S.sack || 0) + 1; G.hf20 = G.bort20(p); return p.n; },
  // ---- Effekter ----
  byggF: () => 1 - Math.min(.75, .08 * G.sta('vakt') + .04 * G.sty('vakt', 'bygg')), dur: (id, l) => bas20.dur(id, l) * G.byggF(),
  scTime: () => Math.max(12, Math.round(Math.max(20, 50 - 6 * G.sta('scout')) * (1 - Math.min(.4, .15 * G.sty('scout', 'mot'))))),
  lonF(p, len) { const v = bas20.lonF(p, len); return G.S.ps ? sig(v * (1 - Math.min(.16, .04 * G.sty('kass', 'lon')))) : v; },
  grDrift: k => Math.round(bas20.grDrift(k) * (1 - Math.min(.6, .2 * G.sty('vakt', 'spar')))),
  tune(m) {
    bas20.tune(m); if (m.spec) return; const t = s => G.sty('tran', s); m.at *= 1 + Math.min(.08, .02 * t('A')); m.cn *= 1 - Math.min(.1, .02 * t('B') + .015 * t('MV')); m.mid += Math.min(.04, .008 * t('M')); m.ko += Math.min(.03, .01 * G.sty('fys', 'ork'));
    const f = G.S.nf; if (f && f.n === m.opp.n) { m.at *= 1 + (f.at || 0); m.cn *= 1 - (f.cn || 0); }
  },
  match(t) { const m = bas20.match(t); if (m.home && !m.neu) m.hem = (m.hem || 0) + Math.min(.03, .008 * G.sty('klack', 'tryck')); if (m.db) m.hem = (m.hem || 0) + Math.min(.05, .02 * G.sty('klack', 'derby')); return m; },
  hurt(m) { if (!m.spec && R() < Math.min(.4, .12 * G.sty('fys', 'fore')) + (m.gr?.vem === 'h' && G.sam(SAM[0]) ? .1 : 0)) return; bas20.hurt(m); },
  injure(m, i) { const h = bas20.injure(m, i); h.d = Math.max(1, Math.round(h.d * (1 - Math.min(.36, .12 * G.sty('fys', 'reh'))))); return h; },
  trott(m) { bas20.trott(m); const x = Math.round(Math.min(9, 3 * G.sty('fys', 'ork'))); if (x) for (const p of G.S.pl) p.tr = Math.max(0, (p.tr || 0) - x); },
  market() { bas20.market(); const S = G.S; if (!S.ps) return; const f = Math.min(.2, .05 * G.sty('scout', 'fynd')), t = Math.min(.5, .12 * G.sty('scout', 'tal')); for (const p of S.mk) { if (R() < t) p.pot = Math.min(99, Math.max(p.pot, p.sk) + ri(5, 14)); p.c = Math.round(p.c * (1 - f)); } },
  newSeason() { const r = bas20.newSeason(), f = 1 + Math.min(.3, .08 * G.sty('kass', 'spons')); for (const o of G.S.so) o.v = Math.round(o.v * f); return r; },
  endMatch(m) {
    const S = G.S, g0 = S.gr.sl, slit = m.gr?.vem === 'h', out = bas20.endMatch(m);
    if (slit) { const s = YTOR[S.gr.u].w * GRAS[m.gr.k].l * Math.min(.5, .18 * G.sty('vakt', 'gras')); S.gr.sl = Math.max(0, Math.round((S.gr.sl - s) * 10) / 10); }
    const b = Math.min(.2, .05 * G.sty('kass', 'bilj')) + (G.sam(SAM[2]) ? .03 : 0), x = Math.round(out.gate * b); if (x) { S.kr += x; out.gate += x; } if (out.ds > 0) { const y = Math.round(out.ds * Math.min(.4, .12 * G.sty('klack', 'varv'))); S.sup += y; out.ds += y; }
    if (m.k === 'L') { const w = G.plonS(); out.plon = Math.min(w, Math.max(0, Math.floor(S.kr))); S.kr -= out.plon; }
    const U = (f, c) => { if (R() < Math.min(.3, c)) { const a = S.pl.filter(p => f(p) && !p.inj && !p.loan && p.sk < G.top(p)); if (a.length) { const p = pick(a); G.up(p); out.tr ? (out.tr2 = p.n) : (out.tr = p.n); } } }, sk = Math.min(1, 26 / S.lg.fx.length); U(p => p.age < 21, .06 * G.sty('tran', 'ung') * sk); U(p => p.pos === 'MV', .03 * G.sty('tran', 'MV') * sk);
    if (S.nf && S.nf.n === m.opp.n) S.nf = null; if (S.lock && !S.ps.some(p => p.i === S.lock.i)) S.lock = null; return out;
  },
  endSeason() {
    const S = G.S, sam = G.sam(SAM[1]), r = bas20.endSeason(); r.pers = []; for (const p of G.alla20()) { p.a++; if (p.v < 5 && R() < [0, .4, .3, .2, .1][p.v] + (p.a < 35 ? .08 : 0)) { p.v++; r.pers.push([p.n, p.k, p.v]); } } if (sam && r.youth) { r.youth.pot = Math.min(99, r.youth.pot + ri(4, 10)); } S.sok = {}; return r;
  },
  // ---- Förslag från personalen. Svarar med { q, o: [[svar, vad det ger, gör]] } eller null ----
  pkl() { const S = G.S; return Math.max(60, Math.round(G.grBas() * .04)); },
  forslag() {
    const S = G.S, n = G.next(), P = G.alla20(); if (!n || !n.opp || !P.length) return null; const vem = k => { const a = P.filter(p => p.k === k); return a.length ? pick(a) : null; }, c = G.pkl(), kr = v => v <= S.kr, bet = v => S.kr -= v, L = [], add = (k, w, f) => { const p = w && vem(k); if (p) L.push(() => f(p)); }, hem = n.home && !n.neu && !n.fin, nej = t => ['Nej tack', 'Inget händer', () => t], o = n.opp.n;
    // Den som vill värva går före
    const s = P.filter(p => p.v > 3 && !p.sl && !p.leg && G.hofS(p) < 350 && !(p.lk > S.stat.m)); if (s.length && R() < .2) { const p = pick(s), kl = pick(S.lg.tm.filter(x => !x.me)).n, v = Math.round(G.pkost(p.k, p.v) * .5); p.lk = S.stat.m + 25; return { p, q: `${kl} vill anställa ${p.n}, er ${STAFF[p.k].n.toLowerCase()} på nivå ${p.v}.`, o: [['Höj lönen och behåll', `Lönen blir 30 % högre`, () => { p.h = +((p.h || 1) * 1.3).toFixed(2); return `${p.n} stannar.`; }], ['Låt dem köpa loss kontraktet', `Ni får`, () => { S.kr += v; const e = G.bort20(p, 'Gick till ' + kl); return `${p.n} går till ${kl}.${e ? ' Han får en plats i Hall of fame.' : ''}`; }, v]] }; }
    add('vakt', hem && S.gr.sl > 30 && S.gr.u !== 'k', p => ({ p, q: `${p.n} vill jobba natten med planen inför mötet med ${o}.`, o: [['Kör på', 'Planen blir mycket finare. Kostar', () => { bet(c); S.gr.sl = Math.max(0, S.gr.sl - 25); return 'Planen ser nästan ny ut.'; }, -c], nej('Planen får vara som den är.')] }));
    add('vakt', hem, p => ({ p, q: `${p.n} vill vattna extra inför ${n.db ? 'derbyt' : 'mötet'} mot ${o}. Bollen går snabbare och ni är vana vid det.`, o: [['Vattna extra', '3 % fler lägen i matchen. Kostar', () => { bet(c); S.nf = { n: o, at: .03 }; return 'Slangarna är framme redan i gryningen.'; }, -c], nej('Vaktmästaren rullar ihop slangen.')] }));
    { const U = S.pl.filter(p => p.age < 23 && !p.inj && !p.loan && p.sk < G.top(p)); add('tran', U.length, p => { const u = pick(U), v = Math.round(G.trainCost(u) * .6); return { p, q: `${p.n} vill stanna kvar efter träningen med ${u.n}, ${u.age} år.`, o: [['Bra idé', `${u.n} blir ett steg bättre. Kostar`, () => { bet(v); G.up(u); return `${u.n} är nu ${u.sk}.`; }, -v], nej('Laget går hem i tid.')] }; }); }
    add('tran', 1, p => ({ p, q: `${p.n} undrar vad laget ska öva på inför ${o}.`, o: [['Anfallsspel', '3 % fler lägen', () => { S.nf = { n: o, at: .03 }; return 'Målvakten fick jobba hela veckan.'; }], ['Försvarsspel', 'De får 3 % färre lägen', () => { S.nf = { n: o, cn: .03 }; return 'Backlinjen sitter som ett smäck.'; }], ['Lek och skratt', 'Moralen stiger', () => { S.mor = clamp((S.mor || 0) + 1, -5, 5); return 'Laget går hem med ett leende.'; }]] }));
    { const I = S.pl.filter(p => p.inj > 2); add('fys', I.length, p => { const u = pick(I); return { p, q: `${p.n} vill ge ${u.n} specialbehandling. Han är borta ${u.inj} matcher till.`, o: [['Gör det', 'Han kommer tillbaka två matcher tidigare. Kostar', () => { bet(c); u.inj = Math.max(1, u.inj - 2); return `${u.n} är snart tillbaka.`; }, -c], nej('Han får vila sig frisk.')] }; }); }
    add('scout', !S.rep[o] && !G.scouting(o), p => ({ p, q: `${p.n} har en kompis i ${o} och kan fixa en rapport.`, o: [['Ja tack', 'Gratis scoutrapport till nästa match', () => { G.report(o); return `Rapporten om ${o} är klar.`; }], nej('Kompisen får vara i fred.')] }));
    add('scout', S.mk.length > 3, p => ({ p, q: `${p.n} har hört talas om en ung spelare som ingen annan har upptäckt.`, o: [['Bjud hit honom', 'En talang dyker upp på marknaden. Resan kostar', () => { bet(c); const u = G.player(G.base(S.tier) * .75, pick(['B', 'M', 'M', 'A']), .3); u.age = ri(16, 18); u.pot = Math.min(99, Math.max(u.pot, u.sk + ri(12, 30))); u.c = Math.round(G.value(u) * .8); S.mk.pop(); S.mk.unshift(u); return `${u.n}, ${u.age} år, finns nu under Laget, Marknad.`; }, -c], nej('Ryktet får vara ett rykte.')] }));
    add('kass', 1, p => ({ p, q: `${p.n} har hittat en firma som vill köpa en skylt vid entrén.`, o: [['Sälj platsen', 'Några supportrar tycker att den är ful. Ger', () => { S.kr += c * 3; S.sup = Math.round(S.sup * .99); return 'Skylten är uppe.'; }, c * 3], ['Bjud in en barnförening i stället', 'Fler supportrar', () => { S.sup += Math.round(S.sup * .02 * G.room()) + 2; return 'Barnen målade en egen skylt.'; }]] }));
    add('klack', hem, p => ({ p, q: `${p.n} vill samla alla på torget före ${n.db ? 'derbyt' : 'matchen'} mot ${o}.`, o: [['Bjud på korv', 'Extra tryck i matchen. Kostar', () => { bet(c); S.nf = { n: o, at: .04 }; S.sup += Math.round(S.sup * .01 * G.room()) + 1; return 'Hela torget sjunger.'; }, -c], nej('Klacken möts vid arenan som vanligt.')] }));
    add('klack', !hem && !n.fin, p => ({ p, q: `${p.n} vill ordna bussar till bortamatchen mot ${o}.`, o: [['Betala bussarna', 'Stöd på bortaplan. Kostar', () => { bet(c); S.nf = { n: o, at: .03, cn: .01 }; return 'Tre bussar är fulla.'; }, -c], nej('Några åker i egna bilar.')] }));
    const f = L.length ? pick(L)() : null; return f && (f.o[0][3] < 0 && !kr(-f.o[0][3]) ? null : f);
  }
});
