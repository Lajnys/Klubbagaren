// Moderklubb och flaggor. Ingen DOM här.
// p.mod: 1 när vår klubb är spelarens moderklubb. Kom han hit som högst 20 år och har han spelat minst 75 matcher och tre säsonger hos oss får han +1 i allt, en gång
const MODA = 20, MODM = 75, MODS = 3, bas29 = { migrate: G.migrate, endMatch: G.endMatch, endSeason: G.endSeason };
// Klubbar som fostrar spelare i länder som inte har egna serier i spelet
const WMOD = { br: 'Santos|Flamengo|Palmeiras|São Paulo|Grêmio|Fluminense|Internacional', ar: 'River Plate|Boca Juniors|Newell’s Old Boys|Lanús|Vélez Sarsfield|Rosario Central', uy: 'Peñarol|Nacional Montevideo|Danubio|Defensor Sporting', co: 'Atlético Nacional|Millonarios|Envigado|Deportivo Cali', ec: 'Independiente del Valle|Barcelona Guayaquil|LDU Quito', mx: 'Guadalajara|América|Pachuca|Santos Laguna', us: 'FC Dallas|Philadelphia Union|LA Galaxy', ca: 'Toronto FC|Vancouver Whitecaps|CF Montréal', cr: 'Saprissa|Alajuelense|Herediano', ma: 'Wydad Casablanca|Raja Casablanca|FUS Rabat', sn: 'Génération Foot|Diambars|Casa Sports', ng: 'Enyimba|Kano Pillars|Shooting Stars', eg: 'Al Ahly|Zamalek|Ismaily', gh: 'Asante Kotoko|Hearts of Oak|Right to Dream', ci: 'ASEC Mimosas|Africa Sports|Stella Club', cm: 'Coton Sport|Canon Yaoundé|Union Douala', jp: 'Kashima Antlers|Yokohama F. Marinos|Gamba Osaka|Urawa Reds', kr: 'FC Seoul|Pohang Steelers|Ulsan HD|Suwon Bluewings', ir: 'Persepolis|Esteghlal|Sepahan', au: 'Sydney FC|Melbourne Victory|Central Coast Mariners', iq: 'Al-Shorta|Al-Zawraa|Al-Quwa Al-Jawiya', li: 'Vaduz' };
const EMOJI = (() => { const T = { en: 'gbeng', sct: 'gbsct', wls: 'gbwls' }, I = { svk: 'sk' }, U = String.fromCodePoint; return Object.fromEntries(Object.keys(NATK).map(k => [k, k === 'nir' ? '' : T[k] ? U(0x1F3F4) + [...T[k]].map(c => U(0xE0000 + c.charCodeAt(0))).join('') + U(0xE007F) : [...(I[k] || k).toUpperCase()].map(c => U(0x1F1E6 + c.charCodeAt(0) - 65)).join('')])); })();
Object.assign(G, {
  modIn: p => p.age - (G.S.season - (p.cr?.f ?? G.S.season)),
  // Är han på väg att få oss som moderklubb?
  modVag: p => !p.mod && !p.from && !!p.cr && G.modIn(p) <= MODA,
  // Spelarens moderklubb. Andra spelare får en klubb i sitt hemland, alltid samma
  modK(p) {
    if (p.mod) return G.club.n; if (p.mk0) return p.mk0; const k = KNAT[G.natOf(p)], h = hash(p.n + (p.na || '')), fx = p.club, hem = fx && REG.find(x => x.n === fx)?.c === k; if (hem && h % 10 < 3) return fx;
    const L = (NAT[k] ? [...sp_(NAT[k][3]), ...sp_(NAT[k][3]), ...sp_(NAT[k][2]), ...sp_(NAT[k][1])] : sp_(WMOD[k] || '')).filter(n => n && n !== G.club.n), n = L.length ? L[h % L.length] : ''; if (n && G.S.pl.includes(p)) p.mk0 = n; return n;
  },
  modKoll() {
    const ut = []; for (const p of G.S.pl) { if (!p.at || !G.modVag(p) || (p.mt || 0) < MODM || G.S.season - p.cr.f + 1 < MODS) continue; const s = p.sk, tak = p.iko ? 101 : 100; G.tak9(p); p.b9[1]++; p.mod = 1; p.at = p.at.map(v => Math.max(v, Math.min(tak, v + 1))); p.pot = Math.max(p.pot, Math.min(tak, p.pot + 1)); p.sk = Math.max(s, Math.min(tak, s + 1)); if (p.cr) p.cr.hi = Math.max(p.cr.hi || 0, p.sk); ut.push(p.n); } return ut;
  },
  migrate() { const r = bas29.migrate(), n = G.modKoll(); if (n.length) (G.S.mon ||= []).push(...n); return r; },
  endMatch(m) { const o = bas29.endMatch(m), S = G.S; o.mod = [...(S.mon || []), ...G.modKoll()]; delete S.mon; return o; },
  endSeason() { const r = bas29.endSeason(); r.mod = G.modKoll(); return r; }
});
