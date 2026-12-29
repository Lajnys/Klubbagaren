// Staden: nya byggen, el, mat och kunskap, forskning, stadens nivå och byggen som stärker varandra.
// S.mat, S.kun = lager. S.fo = { id: forskningsnivå }. S.cl = senast firade stadsnivå. El är inget lager utan en gräns för hur mycket som kan byggas.
FAC.push(
  { id: 'gard', o: 2, n: 'Gården', t: 1, k: 0, c: 5, d: 'Odlar mat till spelarna. Ett mätt lag spelar bättre.' },
  { id: 'skola', o: 2, n: 'Skolan', t: 1, k: 0, c: 5, sg: 1.5, d: 'Ger kunskap till forskningen och bättre juniorer.' },
  { id: 'vard', o: 2, n: 'Vårdcentralen', t: 2, k: 0, c: 5, sg: 1.5, d: 'Färre skador, och tryggare invånare.' },
  { id: 'bos', o: 2, n: 'Bostäderna', t: 2, k: .5, c: 5, sg: 2.5, d: 'Fler invånare som blir supportrar och kunder.' },
  { id: 'fanz', o: 2, n: 'Fanzonen', t: 3, k: .4, c: 5, sg: 4, d: 'Uppladdning med storbildsskärm. Ger mer tryck på hemmaplan.' },
  { id: 'sol', o: 2, n: 'Solparken', t: 3, k: 0, c: 6, d: 'El till arenan och de stora byggena.' },
  { id: 'bad', o: 2, n: 'Badhuset', t: 4, k: .9, d: 'Simbassäng för staden och återhämtning för skadade spelare.' },
  { id: 'holm', o: 2, n: 'Stadsparken', t: 4, k: .9, d: 'Lek, glass och utflykter. Familjerna trivs, och trivseln höjer stadens intäkter.' },
  { id: 'analys', o: 2, n: 'Analyscentret', t: 4, k: 0, c: 6, d: 'Mycket kunskap, snabbare scouter och bättre matchförberedelser.' });
Object.assign(typeof POS !== 'undefined' ? POS : {}, { skola: [-21.5, 50], vard: [21.5, 50], bos: [-31, 50.5], bad: [31, 50.5], holm: [31, 50.5], fanz: [-9, 60.5], analys: [9, 60.5], sol: [-20, 61], gard: [20, 61] });
const ELU = { hotell: 1, tv: 1, scen: 2, torn: 2, hall: 2, museum: 1, analys: 1, bad: 1 };
const FORSK = { data: ['Matchdata', '+0,7 % lagstyrka per nivå'], hals: ['Skadeförebyggande', '5 % färre skador per nivå'], tal: ['Talangjakt', 'Större chans till riktiga talanger från akademin'], bygg: ['Byggteknik', '4 % billigare byggen per nivå'], el: ['Grön energi', '15 % mer el per nivå'], pub: ['Publikupplevelse', '4 % mer biljettpengar per nivå'] };
const SYN = [['skola', 'akad', 'Skola och akademi', 'Större chans till talanger'], ['gym', 'hall', 'Idrottscentrum', '5 % billigare träning'], ['krog', 'gard', 'Lokala råvaror', '30 % mer från restaurangen'], ['torg', 'fanz', 'Fanmarsch', 'Mer tryck på hemmaplan'], ['rehab', 'bad', 'Vattenträning', 'Skador läker en match snabbare'], ['bos', 'skola', 'Barnfamiljer', '10 % fler invånare'], ['museum', 'hotell', 'Weekendpaket', '20 % mer från hotellet och museet']];
const STN = ['Litet samhälle', 'Samhälle', 'Köping', 'Småstad', 'Växande stad', 'Stad', 'Stor stad', 'Regionstad', 'Storstad', 'Metropol', 'Världsstad'];
const basS = {}; for (const k of ['inc', 'cost', 'build', 'finish', 'trainCost', 'str', 'hurt', 'injure', 'match', 'tune', 'tick', 'endMatch', 'endSeason', 'migrate', 'fresh', 'scTime']) basS[k] = G[k];
Object.assign(G, {
  stInit() { const S = G.S; S.mat ??= 0; S.kun ??= 0; S.fo ||= {}; S.cl ??= G.stad().l; }, migrate() { const r = basS.migrate(); G.stInit(); return r; }, fresh(id, f) { basS.fresh(id, f); G.stInit(); return G.S; },
  fo: k => G.S.fo?.[k] || 0, syn: (a, b) => G.lvl(a) >= 3 && G.lvl(b) >= 3, stP: () => Object.values(G.S.b).reduce((s, b) => s + (b.l || 0), 0) + G.S.arena,
  stad() { const P = G.stP(), l = Math.min(10, Math.floor(Math.sqrt(P / 2.5))), lm = G.club.lm.filter((_, i) => G.lvl('l' + i)).length, tr = clamp(30 + 3 * G.lvl('vard') + 3 * G.lvl('bad') + 2 * G.lvl('holm') + 2 * G.lvl('skola') + 2 * G.lvl('scen') + 2 * lm, 0, 100); return { l, P, nx: l < 10 ? Math.ceil(2.5 * (l + 1) ** 2) : 0, pv: Math.ceil(2.5 * l * l), n: STN[l], tr, inv: Math.round((400 + P * 60) * 1.35 ** Math.min(8, G.S.top) * (1 + .12 * G.lvl('bos')) * (G.syn('bos', 'skola') ? 1.1 : 1)), k: .03 * l * tr / 100 }; },
  // ---- El ----
  elCap: () => Math.round((14 + 7 * G.lvl('sol')) * (1 + .15 * G.fo('el'))), elUse: () => Math.max(0, G.S.arena - 4) * 2 + Object.entries(ELU).reduce((s, [k, v]) => s + v * G.lvl(k), 0), elNeed: id => id === 'arena' ? (G.S.arena >= 4 ? 2 : 0) : ELU[id] || 0, elOk: id => !G.elNeed(id) || G.elUse() + G.elNeed(id) <= G.elCap(),
  // ---- Mat ----
  matR: () => 2.5 * G.lvl('gard'), matCap: () => 100 + 120 * G.lvl('gard'), matN: () => 8 + 2 * G.S.tier, fed: () => !!G.lvl('gard') && G.S.mat >= G.matN(),
  // ---- Forskning ----
  kunR: () => G.lvl('skola') + 2 * G.lvl('analys'), foC: k => Math.round(40 * 2.4 ** G.fo(k)), forska(k) { const S = G.S, c = G.foC(k); if (G.fo(k) >= 5 || S.kun < c) return false; S.kun -= c; S.fo[k] = G.fo(k) + 1; return true; },
  inc(id, l) { const v = basS.inc(id, l); return v ? v * (1 + G.stad().k) * (id === 'krog' && G.syn('krog', 'gard') ? 1.3 : 1) * ((id === 'museum' || id === 'hotell') && G.syn('museum', 'hotell') ? 1.2 : 1) : 0; },
  cost(id, l) { const c = basS.cost(id, l); c.kr = Math.round(c.kr * (1 - .04 * G.fo('bygg'))); return c; }, build: id => G.elOk(id) && basS.build(id),
  finish(c) { const r = basS.finish(c), n = G.stad(); if (n.l > (G.S.cl ?? 0)) { G.S.cl = n.l; const k = Math.round(400 * 2.5 ** Math.min(G.S.top, 8)); G.S.kr += k; G.S.sup += Math.round(G.S.sup * .04); G.news = `Staden har vuxit till ${n.n.toLowerCase()}! +${fm_(k)} kr och fler supportrar`; } return r; },
  trainCost: p => Math.round(basS.trainCost(p) * (G.syn('gym', 'hall') ? .95 : 1)), scTime: () => Math.round(basS.scTime() * (1 - .06 * G.lvl('analys'))),
  str: (lu, fresh) => basS.str(lu, fresh) * (1 + .007 * G.fo('data') + (G.fed() ? .015 : 0)),
  hurt(m) { if (R() < Math.min(.6, .04 * G.lvl('vard') + .05 * G.fo('hals'))) return; basS.hurt(m); },
  injure(m, i) { const h = basS.injure(m, i); h.d = Math.max(1, Math.round(h.d * (1 - .03 * G.lvl('bad'))) - (G.syn('rehab', 'bad') ? 1 : 0)); return h; },
  match(t) { const m = basS.match(t); m.hem = m.home && !m.neu ? .006 * G.lvl('fanz') + (G.syn('torg', 'fanz') ? .01 : 0) : 0; return m; },
  tune(m) { basS.tune(m); if (m.rep) m.mid += .002 * G.lvl('analys'); },
  tick() { const S = G.S, dt = clamp((G.now() - S.ts) / 6e4, 0, 480), r = basS.tick(); if (G.lvl('gard')) S.mat = Math.min(G.matCap(), (S.mat || 0) + G.matR() * dt); return r; },
  endMatch(m) { const f = G.fed(), n = G.matN(), out = basS.endMatch(m), S = G.S, x = Math.round(out.gate * .04 * G.fo('pub')); if (x) { S.kr += x; out.gate += x; } if (f) { S.mat -= n; out.mat = n; } out.kun = G.kunR(); S.kun += out.kun; S.sup += Math.round(S.sup * .0008 * G.stad().l * G.room()); return out; },
  endSeason() {
    const r = basS.endSeason(), p = r.youth, c = .04 * G.lvl('skola') + .07 * G.fo('tal') + (G.syn('skola', 'akad') ? .15 : 0); if (p && R() < c) { p.pot = Math.min(99, p.pot + ri(8, 18)); r.talang = 1; }
    for (const q of G.S.pl) if (q.age < 20 && !q.from && q.sk < G.top(q) && R() < .03 * G.lvl('skola')) { G.up(q); r.grew.push([q.n, 1]); } return r;
  }
});
const fm_ = n => n > 999999 ? (n / 1e6).toFixed(1).replace('.', ',') + ' mn' : n > 9999 ? Math.round(n / 1e3) + ' t' : String(n);
QUESTS.push(['Bygg Gården', () => G.lvl('gard') > 0, 'gard'], ['Bygg Skolan', () => G.lvl('skola') > 0, 'skola'], ['Forska fram något nytt', () => Object.keys(G.S.fo || {}).length > 0, '#stad']);
if (typeof FM !== 'undefined') Object.assign(FM, {
  gard(g, c, l) { for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) if (i * 4 + j < 6 + l * 2) g.box(-2.6 + i * .8, .02, 1 + j * .55, .6, .28, .35, ['#7aaa48', '#d9b13c', '#5f8f3a'][(i + j) % 3]); g.box(1.4, 0, -1.4, 3, 1.7, 2.4, RED); g.gable(1.4, 1.7, -1.4, 3.3, 1.2, 2.7, '#5a4a42', 0, RED); g.box(1.4, .02, -.18, 1.1, 1.2, .06, WHITE); g.cyl(-1, 0, -1.8, .7, .7, 2.4 + l * .08, '#c9ced3', 12); g.sph(-1, 2.4 + l * .08, -1.8, .7, '#aab2ba', .8, 12, 1); if (l > 4) { g.box(2.6, 0, 1.8, 1.6, .9, 2, GLASS); g.gable(2.6, .9, 1.8, 1.6, .6, 2, '#cfe8ee'); } },
  skola(g, c, l) { const h = 1.7 + (l > 4 ? 1.2 : 0); g.box(0, 0, 0, 6, h, 2.4, '#d9a35f'); g.win(0, .2, 0, 6, h - .3, 2.4, 7, l > 4 ? 2 : 1, 2, '#e8f3f6', .6); g.gable(0, h, 0, 2.5, .9, 6.2, ROOF, Math.PI / 2, '#d9a35f'); g.box(0, h, 1.1, 1.3, 1.5, .5, '#e6b878'); g.cyl(0, h + .9, 1.4, .34, .34, .08, WHITE, 12); g.box(-2, .02, 2.6, 1.6, .03, 1.4, '#5f7fa0'); g.beam([2, 0, 2.6], [2, 1.2, 2.6], .08, DARK); g.box(2, 1.1, 2.6, .8, .6, .06, WHITE); if (l > 7) { g.box(2.7, 0, 1.9, 1.6, 1.4, 1.6, GLASS); } },
  vard(g, c, l) { const h = 1.8 + Math.floor(l / 4) * .9; g.box(0, 0, 0, 4.8, h, 3, WHITE); g.win(0, .2, 0, 4.8, h - .3, 3, 5, 1 + Math.floor(l / 4), 3, '#7fb7cf', .55); g.box(0, h, 0, 5, .16, 3.2, '#c8ced3'); g.box(0, h + .3, 1.2, .36, 1.2, .18, '#2c9c6e'); g.box(0, h + .72, 1.2, 1.2, .36, .18, '#2c9c6e'); g.box(0, 1, 1.9, 1.8, .12, 1, '#2c9c6e'); if (l > 5) { g.cyl(0, h + .16, -.6, .9, .9, .06, '#5b636c', 14); } },
  bos(g, c, l) { const k = ['#d98f6c', '#e6c27a', '#8fb0a0', '#c97f7f']; for (let i = 0; i < Math.min(4, 1 + Math.ceil(l / 2)); i++) { const x = i % 2 ? 1.6 : -1.6, z = i < 2 ? -1.4 : 1.6, n = 2 + Math.floor((l + i) / 3), h = n * .85; g.box(x, 0, z, 2.3, h, 2, k[i]); g.win(x, .1, z, 2.3, h - .1, 2, 3, n, 2, '#f3f7f8', .5); g.gable(x, h, z, 2.1, .7, 2.5, ROOF, Math.PI / 2, k[i]); } },
  fanz(g, c, l) { g.box(0, 0, 0, 6.4, .06, 5, '#b9b2a4'); g.box(0, 1.1, -2, 3.8, 2.1, .25, DARK); g.kind = 2; g.box(0, 1.25, -1.86, 3.5, 1.8, .06, '#9ed0ff'); g.kind = 0; for (const x of [-1.6, 1.6]) g.box(x, 0, -2, .2, 1.1, .2, DARK); for (let i = 0; i < Math.min(5, 2 + (l / 2 | 0)); i++) { const x = -2.6 + i * 1.3; g.box(x, 0, 1.7, .9, .8, .7, WHITE); g.gable(x, .8, 1.7, 1.1, .4, .9, i % 2 ? c.b : c.a); } flag(g, -3, 0, -1.4, c.a, c.b, 3); flag(g, 3, 0, -1.4, c.a, c.b, 3); },
  sol(g, c, l) { const n = Math.min(12, 3 + l); for (let i = 0; i < n; i++) { const x = -2.4 + i % 4 * 1.6, z = -1.8 + (i / 4 | 0) * 1.7; g.beam([x, 0, z], [x, .7, z], .1, '#9aa3ab'); g.hexa([[x - .7, .45, z + .5], [x + .7, .45, z + .5], [x + .7, 1.05, z - .5], [x - .7, 1.05, z - .5], [x - .7, .53, z + .5], [x + .7, .53, z + .5], [x + .7, 1.13, z - .5], [x - .7, 1.13, z - .5]], i % 2 ? '#234a86' : '#2b5698'); } if (l > 5) { g.cyl(3.4, 0, -2.6, .14, .08, 5, WHITE, 8); for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .4; g.beam([3.4, 5, -2.45], [3.4 + Math.cos(a) * 1.9, 5 + Math.sin(a) * 1.9, -2.45], .12, WHITE); } } },
  bad(g, c, l) { g.box(-1.2, 0, 0, 3.8, 2, 4, '#e9e4d8'); g.win(-1.2, .3, 0, 3.8, 1.5, 4, 4, 1, 4, '#8fd0dc', .75); g.box(-1.2, 2, 0, 4, .18, 4.2, '#2f7fb5'); water(g, 2.2, .03, .2, 2.2, 3.6); g.arc(q => [1.2 + Math.sin(q * 6) * .5 + q * .9, 2.6 - q * 2.3, -1.6 + q * 1.8], 12, .28, '#e8b71c'); g.beam([1.2, 0, -1.6], [1.2, 2.6, -1.6], .16, DARK); if (l > 5) g.sph(-1.2, 2.1, 0, 1.5, GLASS, .6, 10, 1); },
  analys(g, c, l) { const n = 2 + Math.floor(l / 2), h = n * .75; g.cyl(0, 0, 0, 2.3, 2.3, h, '#5f7f96', 14); for (let i = 0; i < n; i++) lit(g, () => g.cyl(0, i * .75 + .22, 0, 2.34, 2.34, .34, i % 2 ? '#bfe6ff' : LIT, 14)); g.cyl(0, h, 0, 2.45, 2.45, .16, DARK, 14); g.beam([0, h, 0], [0, h + 1.8, 0], .1, '#c9ced3'); g.sph(.5, h + .9, .3, .6, WHITE, .5, 8, 1); }
});
