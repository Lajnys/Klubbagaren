// Klackens match. Före avspark: tifo i flera steg, som i Allsvenskan (först märket, flaggorna eller mosaiken, sedan motivet och till sist bengaler).
// Under matchen: sång, flaggor, halsdukar, rök och ibland en ny duk i andra halvlek. Läktaren läser av matchen men påverkar den aldrig.
function Klack(liv) {
  const kl = v => v < 0 ? 0 : v > 1 ? 1 : v;
  // [längd i sekunder, vikt]. led, under, sen: läget i matchen. stor: riktig läktare. eld: derby, final, Europa eller ärkerival
  const AKT = { hopp: [6, o => o.led ? 3 : 1.6], hals: [7, o => o.stor ? 1.8 : 0], flagg: [7.5, o => o.under ? 1.2 : 2.6], tung: [7, o => o.stor ? o.under ? 2.6 : 1.2 : 0], rok: [7, o => o.stor ? o.eld ? 1.5 : .5 : 0], beng: [7, o => o.stor ? o.eld ? o.sen ? 3 : 1.2 : o.sen ? .7 : .15 : 0] };
  let k = null; const start = (n, d) => { k.akt = n; k.t = 0; k.d = d ?? AKT[n]?.[0] ?? 7; k.hist = [n, ...k.hist].slice(0, 3); };
  const valj = o => { const L = Object.keys(AKT).map(n => [n, k.hist.includes(n) ? 0 : AKT[n][1](o)]).filter(x => x[1] > 0); let r = Math.random() * L.reduce((s, x) => s + x[1], 0); for (const [n, v] of L) if ((r -= v) <= 0) return n; return L[0]?.[0]; };
  const Q = {
    // prog: stegen före avspark [{ n: dukens nummer eller 'flagg', s: sekunder }], fin: bengaler som avslutning, vepa och tva: dukarnas nummer
    ny(f) { k = { prog: [], ...f, akt: '', t: 0, d: 0, T: 0, paus: 4, hist: [], tyst: 0, bort: 0, fest: 0, ut: 0, ch: 0, elden: 0 }; k.lang = k.prog.reduce((s, x) => s + x.s, 0); }, bort() { k = null; }, get nu() { return k; }, start,
    mal(hem) { if (!k) return; if (hem) { k.fest = 5; k.tyst = 0; } else { k.bort = 6; k.tyst = 5; k.fest = 0; } if (k.akt !== 'tva') { k.akt = ''; k.paus = 5; } },
    steg(dt, o) {
      if (!k) return; k.T += dt; for (const n of ['fest', 'tyst', 'bort']) k[n] = Math.max(0, k[n] - dt); k.ch += ((o.chans ? 1 : 0) - k.ch) * Math.min(1, dt * 6); if (o.inn) { k.inT = (k.inT || 0) + dt; return; } k.ut += dt; if (o.gang) return; k.t += dt;
      if (k.akt && k.t > k.d) { k.akt = ''; k.paus = 2 + Math.random() * 2; }
      if (!k.akt && (k.paus -= dt) <= 0) { if (k.tva && !k.t2 && o.min > 46) { k.t2 = 1; start('tva', 9); } else start(valj(o)); }
    },
    get u() { return !k || !k.akt ? 0 : kl(Math.min(k.t * 1.1, (k.d - k.t) * .9)); },
    // Hur mycket av varje duk som är uppe. Före avspark går stegen i tur och ordning, och det sista ligger kvar en stund in i matchen
    dukar(n) { const d = Array(n).fill(0); if (!k) return d; const t = k.inT || 0, ner = 1 - kl((k.ut - 3.5) * .7); let a = 0; k.prog.forEach((x, i) => { const sist = i === k.prog.length - 1, u = Math.min(kl((t - a) * .95), sist ? ner : kl((a + x.s - t) * 1.7)); if (x.n !== 'flagg') d[x.n] = Math.max(d[x.n], u); else k.fl = u; a += x.s; }); if (k.prog.length && k.prog[0].n !== 'flagg') k.fl = 0; if (k.res) d[k.res] = Math.min(kl((t - (k.lang - k.prog.at(-1).s) - 1.1) * .55), ner); if (k.vepa) d[k.vepa] = k.inT ? kl((t - .5) * 1.1) : 1; if (k.tva && k.akt === 'tva') d[k.tva] = Q.u; k.elden = k.fin ? Math.min(kl((t - k.lang + 3.4) * .9), 1 - kl((k.ut - 4) * .5)) : 0; return d; },
    // Hur en person rör sig: [hopp, vridning, sträckning]. zon 1 klacken, 2 bortaklacken, 0 övriga som reser sig vid chanser och mål
    folk(p, T, u, inn) {
      const f = p.r * 6.28; if (p.zon === 2) { const b = kl(k.bort); return [Math.abs(Math.sin(T * (b ? 8 : 4.6) + f * (b ? 1 : .12))) * (b ? .4 * b : k.fest ? 0 : .08), 0, 1 + .15 * b]; }
      if (k.fest) { const e = kl(k.fest * .7); return [Math.abs(Math.sin(T * 7.5 + f)) * (p.zon ? .42 : .24) * e, 0, 1 + .16 * e]; } if (k.tyst) return [0, 0, 1 - .1 * kl(k.tyst) * p.r];
      if (p.zon !== 1) { const c = k.ch * (p.r < .65 ? 1 : .2); return [.05 * c, 0, 1 + .2 * c]; }
      let y = Math.abs(Math.sin(T * 4.6 + f * .12)) * (inn ? .025 : .07); if (k.akt === 'hopp') y = Math.abs(Math.sin(T * 6.6 + (p.r - .5) * .5)) * .36 * u + y * (1 - u); if (k.akt === 'hals') y *= 1 - u; return [y, k.akt === 'hals' ? Math.sin(T * 1.7 + p.s[1]) * .12 * u : 0, 1 + .12 * k.ch];
    },
    rita(T, P, o) {
      if (!k) return; const u = Q.u, { a, b, g } = k, ut = (p, h) => [p.s[0], p.s[1] + (p.y || 0) + h, p.s[2]], K = k.K ||= P.filter(p => p.zon === 1), B = k.B ||= P.filter(p => p.zon === 2), J = o.enk ? .5 : 1, n0 = K.length;
      const flaggor = (v, del, s = 1) => K.forEach((p, i) => { if (i % del || i > 380 * J) return; const q = ut(p, .1); liv.flagga(q[0], q[1], q[2] + .1, (1 + p.r * .45) * s, p.r * 6.28, 1, i % 3, i / del % 2 ? a : b, i / del % 2 ? b : a, kl(v * 1.6 - p.r * .6)); });
      const eld = (n, v, z, i0) => { for (let i = 0; i < n; i++) { const p = K[Math.floor((i + .5) / n * n0)]; if (p) { const q = ut(p, .75); liv.bengal(q[0], q[1], q[2] + z, i + i0, T, kl(v * 2 - p.r)); } } };
      if (k.fl > .02) { flaggor(k.fl, 3, 1.1); liv.fx('stor', T, k.fl, a, b, g); }
      // Bengalerna efter motivet: en rad längst upp bakom duken och några i hörnen
      if (k.elden > .02) for (let i = 0; i < 9; i++) { const p = liv.yta((i + .5) / 9, o.tak ? .93 : 1.03, o.tak ? .5 : .3); liv.bengal(p[0], p[1], p[2], i, T, kl(k.elden * 2 - (Math.abs(i - 4) / 4))); }
      if (k.akt === 'hals') { const C = [a, b].map(hex); K.forEach((p, i) => { if (i % 4 > 2 || i > 460 * J) return; const q = ut(p, .66); liv.remsa(q[0] + Math.sin(T * 1.7 + p.s[1]) * .06, q[1] + .04, q[2] + .14, .25 * u, .085, Math.sin(T * 1.7 + p.s[1]) * .14, C[(p.r * 9 | 0) % 2], u); liv.remsa(q[0] + Math.sin(T * 1.7 + p.s[1]) * .06, q[1] + .04, q[2] + .16, .09 * u, .085, Math.sin(T * 1.7 + p.s[1]) * .14, C[1 - (p.r * 9 | 0) % 2], u); }); }
      const lugn = kl((k.ut - 5) * .6) * (k.tyst ? 1 - kl(k.tyst) * .75 : 1); if (k.akt === 'flagg') flaggor(u, 3, 1.5);
      // Några storflaggor svingas hela matchen, längst fram och uppe i mitten
      if (lugn > .02 && k.akt !== 'tva') for (const [i, x, y] of [[0, .12, .1], [1, .36, .5], [2, .64, .16], [3, .88, .46], [4, .5, .82]]) { if (!o.stor && i > 1) break; const p = liv.yta(x, y, .15); liv.flagga(p[0], p[1] - .2, p[2], 2.3 + i % 2 * .4, i * 1.9, 1.1, i % 3, i % 2 ? b : a, i % 2 ? a : b, lugn); }
      if (k.akt === 'tung') liv.fx('stor', T, u, a, b, g); if (k.akt === 'rok') liv.fx('rok', T, u, a, b, g); if (k.akt === 'beng') eld(o.eld ? 11 : 6, u, .1, 0);
      if (k.fest) { const e = kl(k.fest * .8); flaggor(e, 7, 1.15); if (o.eld && o.stor) eld(5, e, .1, 50); }
      const e = kl(k.bort); B.forEach((p, i) => { if (i % (e ? 8 : 15) !== 3) return; const q = ut(p, .1); liv.flagga(q[0], q[1], q[2], 1.05 + .3 * e, p.r * 6.28, .75 + .35 * e, i % 3, k.bf, k.bg, 1); }); if (e && o.eld && o.stor) for (const i of [.3, .7]) { const p = B[Math.floor(B.length * i)]; if (p) { const q = ut(p, .8); liv.bengal(q[0], q[1], q[2], i * 9, T, e); } }
    },
    // Klackledaren på sin pall och två trummor framför läktaren
    ledare(T, fig, trum, S, utse) {
      if (!k) return; const ja = k.tyst ? 0 : 1, takt = k.fest || k.akt === 'hopp' ? 6.6 : k.akt === 'hals' ? 1.7 : 4.6, U = n => ({ ...utse(n), a: k.a, b: k.b, pa: 0, sh: '#17191d', st: '#17191d', nr: 0 }), z = -6.72; let n = 0;
      fig.satt(-3.75, .26, z, Math.PI, S, U('klackledaren'), { ph: T * takt, am: .12 * ja, po: ja * (.55 + .45 * Math.sin(T * takt)), my: .1 }); trum.set(n++, -3.75, .1, z, 0, 1.5, .5, 1.5, '#7b828b');
      for (const x of [3.45, 4.15]) { fig.satt(x, .1, z, Math.PI, S, U('trum' + x), { ph: T * takt * 1.5, am: .3 * ja, my: .1 }); trum.set(n++, x, .1, z - .36, 0, 1, 1, 1, x > 4 ? k.b : k.a); } trum.flush(n);
    }
  };
  return Q;
}
