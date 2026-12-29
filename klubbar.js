// Klubbarnas utveckling: ekonomi med tak, guldåldrar och kriser. Ingen DOM här.
// S.kl[n] = { w: ekonomi 0-1, a: akademi och arena 0-1, t: år i toppen, p: 'g' guldålder / 'k' kris / 'u' utmanare, y: år kvar, h: styrkan de senaste säsongerna }
const KLN = { g: 'Guldgeneration', k: 'Kris', u: 'Satsar för att utmana er' };
const bas8 = { kassa: G.kassa, pay: G.pay, endSeason: G.endSeason, endMatch: G.endMatch, newEu: G.newEu, migrate: G.migrate, fresh: G.fresh };
Object.assign(G, {
  kl(n) { const K = G.S.kl ||= {}; return K[n] ||= { w: +(.35 + hash(n) % 31 / 100 + ((RBY[G.club.c + n]?.t || 0) > 7 ? .12 : 0)).toFixed(2), a: 0, t: 0, h: [] }; },
  // Kassan har ett tak efter lagets storlek. Det som blir över går till arena och akademi.
  kTak: n => { const x = G.ref(n); return x ? Math.round(95 * 1.15 ** (x.st * 1.1) * 4.5) : 0; }, kassa: n => Math.min(G.kTak(n), Math.round(bas8.kassa(n) * (.6 + .8 * G.kl(n).w))),
  pay(n, v) { bas8.pay(n, v); if (!G.dom(n)) return; const k = G.S.tf.k, t = G.kTak(n), o = bas8.kassa(n) - t; if (v > 0 && o > 0 && k[n]) { k[n] = Math.round(k[n] - o); const c = G.kl(n); c.a = +Math.min(1, c.a + Math.min(.25, o / t)).toFixed(2); } },
  klStat(n) { const c = G.kl(n), h = c.h, x = G.ref(n), a = [...h, x?.st || 0], d = a.length > 1 ? a[a.length - 1] - a[a.length - 2] : 0, q = x ? d / x.st : 0; return { h: a.slice(-6), d, pil: q > .02 ? 'upp' : q < -.02 ? 'ner' : 'still', eko: c.w > .66 ? 'Stark' : c.w > .38 ? 'Stabil' : 'Svag', p: c.p, y: c.y }; },
  // Varje säsongsskifte. ord: tabellerna innan lagen flyttades
  utv(ord) {
    const S = G.S, was = {}, ev = []; ord.forEach((a, t) => a.forEach((x, i) => { was[x.n] = [t, i / (a.length - 1)]; })); const eu = new Set((S.eu?.tm || []).filter(x => !x.me).map(x => x.n)), me = G.power(), live = new Set();
    S.py.forEach((a, k) => {
      const B = G.base(k), dom = k === S.tier || k === 8 ? me / B : 1, hi = B * (k === 8 ? clamp(dom * .99, 1.22, 1.42) : 1.2), L = a.filter(x => !x.me);
      for (const x of L) {
        live.add(x.n); const c = G.kl(x.n), [t, q] = was[x.n] || [k, .6], ner = t > k, upp = t < k; c.h = [...c.h, x.st].slice(-5);
        c.w = clamp(c.w * .72 + .28 * (upp ? .55 : ner ? .3 : .9 - .75 * q + (eu.has(x.n) ? .15 : 0)) - (ner ? .12 : 0) - (c.t > 2 ? .06 : 0), .05, 1); c.a = Math.max(0, c.a * .85 - .01); c.t = !upp && !ner && q < .25 ? c.t + 1 : 0;
        if (c.p && --c.y <= 0) { c.p = 0; c.y = 0; }
        if (!c.p) { const g = .05 + .06 * c.a + (c.w > .6 ? .02 : 0), kr = .05 + (c.t > 2 ? .16 : 0) + (ner ? .1 : 0) + (c.w < .25 ? .05 : 0), r = R(); if (r < g) { c.p = 'g'; c.y = ri(2, 4); ev.push([x.n, k, 'g']); } else if (r < g + kr) { c.p = 'k'; c.y = ri(1, 3); c.t = 0; ev.push([x.n, k, 'k']); } }
      }
      // När ni drar ifrån i högsta serien satsar två klubbar för att komma ikapp
      if (k === 8 && dom > 1.16 && L.filter(x => G.kl(x.n).p === 'u').length < 2) { const x = L.filter(x => !G.kl(x.n).p || G.kl(x.n).p === 'g').sort((p, q) => G.kl(q.n).w - G.kl(p.n).w)[0]; if (x) { const c = G.kl(x.n); c.p = 'u'; c.y = 3; ev.push([x.n, k, 'u']); } }
      for (const x of L) { const c = G.kl(x.n), T = c.p === 'u' ? Math.max(1.1, dom * .97) : .885 + .2 * c.w + .05 * c.a + (c.p === 'g' ? .13 : c.p === 'k' ? -.13 : 0); x.st = +clamp(x.st * .62 + B * T * .38 + (R() - .5) * B * .06, B * .8, hi).toFixed(1); c.w = +c.w.toFixed(2); c.a = +c.a.toFixed(2); }
    }); for (const n in S.kl) if (!live.has(n)) delete S.kl[n];
    const E_ = S.ek ||= {}; EUP.flat().forEach(n => { E_[n] = +clamp((E_[n] || 0) * .8 + (R() - .5) * .9, -1, 1).toFixed(2); }); return ev;
  },
  // Europas storklubbar går också upp och ner
  ekSort: a => { const E_ = G.S.ek || {}; return a.map((n, i) => [i - (E_[n] || 0) * 9, n]).sort((x, y) => x[0] - y[0]).map(x => x[1]); },
  // Driften av arena och byggen betalas efter varje serieomgång
  drift: m => { const S = G.S, l = Object.values(S.b).reduce((s, b) => s + (b.l || 0), 0); return Math.round(CAP[S.arena - 1] * TICKET[Math.min(S.tier, 8)] * .05 * (.6 + l / 90) * (m && !m.home ? .4 : 1)); },
  endMatch(m) { const out = bas8.endMatch(m), S = G.S; if (m.k === 'L') { out.drift = Math.min(Math.max(0, Math.floor(S.kr)), G.drift(m)); S.kr -= out.drift; } return out; }
});
