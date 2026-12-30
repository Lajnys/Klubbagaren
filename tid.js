// Avsparkstid. Samma match får alltid samma tid. Efter 18.30 är det kvällsmatch: mörkt runt arenan och strålkastare på planen
const VDAG = { må: 'Måndag', ti: 'Tisdag', on: 'Onsdag', to: 'Torsdag', fr: 'Fredag', lö: 'Lördag', sö: 'Söndag' }, TLIST = {
  E: 'ti 18.45|ti 21.00|on 18.45|on 21.00|on 21.00|ti 21.00', EL: 'to 18.45|to 21.00', EF: 'lö 21.00', C: 'on 19.00|to 19.00|on 18.45|lö 15.00', CF: 'lö 17.30|sö 15.00', D: 'ti 19.00|on 19.00|to 19.00|sö 14.00', P: 'on 19.00|to 19.00|lö 15.00|sö 15.00',
  L0: 'lö 14.00|sö 13.00|lö 12.00|sö 15.00|fr 19.00|ti 19.15|on 19.00', L4: 'lö 15.00|sö 15.00|lö 13.00|sö 17.30|fr 19.00|må 19.00|to 19.00', L7: 'lö 15.00|sö 14.00|lö 17.30|sö 16.30|lö 15.00|må 19.00|sö 19.00|fr 19.00', LL: 'lö 18.00|ti 20.45|sö 20.45|fr 20.45|må 20.45'
};
Object.assign(G, {
  tid(m) {
    const S = G.S, q = m.k, k = q === 'LL' ? 'LL' : q === 'K' || q === 'E' || q === 'Q' ? (m.fin ? 'EF' : m.x > 10 ? 'E' : q === 'Q' && !m.x ? 'EL' : m.x === 11 ? 'E' : 'EL') : q === 'C' ? (m.fin ? 'CF' : 'C') : q === 'D' || q === 'P' ? q : S.tier < 4 ? 'L0' : S.tier < 7 ? 'L4' : 'L7';
    const L = TLIST[k].split('|'), [d, t] = L[hash([S.season, q, q === 'LL' ? S.ll?.d : q === 'L' ? S.lg.r : m.opp.n + m.t, 'tid'].join('|')) % L.length].split(' '), h = +t.replace('.', '');
    return { dag: VDAG[d], t, kv: h >= 1830, sen: h >= 1700 && h < 1830, txt: `${VDAG[d]} kl. ${t}` };
  }
});
