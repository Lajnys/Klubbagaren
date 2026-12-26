// Ljud. Publiken byggs av många enskilda röster med egen tonhöjd och vokal, plus handklapp. Inget är inspelat.
const LJ = (() => {
  const SR = 22050, TAU = 6.28318, rnd = (a, b) => a + Math.random() * (b - a);
  // Vokaler: de tre starkaste formanterna i Hz och hur starka de är
  const VO = { a: [[780, 1], [1250, .7], [2650, .3]], å: [[470, 1], [850, .6], [2600, .16]], e: [[560, 1], [1750, .6], [2500, .35]], ö: [[520, 1], [1350, .6], [2350, .25]] };
  const ny = d => { const n = d * SR | 0; return [new Float32Array(n), new Float32Array(n)]; };
  // En röst: stämbandspulser genom tre resonanser. f(u) tonhöjd och a(u) styrka, u går 0–1.
  const rost = (ut, t0, d, f, a, vo, st, luft = .12) => {
    const kv = Math.random() < .35, sk = kv ? 1.16 : rnd(.95, 1.05), F = VO[vo].map(([h, g]) => { const w = TAU * h * sk / SR, r = Math.exp(-Math.PI * h * .11 / SR); return [2 * r * Math.cos(w), -r * r, g * (1 - r) * 2.2, 0, 0]; }), p = rnd(.15, .85), L = Math.sqrt(1 - p) * st, H = Math.sqrt(p) * st, i0 = t0 * SR | 0, n = d * SR | 0, vf = rnd(4.5, 6.5), vd = rnd(.006, .02), sl = rnd(0, 6); let ph = Math.random(), dr = 0, lp = 0;
    for (let i = 0; i < n && i0 + i < ut[0].length; i++) {
      const u = i / n; dr += (Math.random() - .5) * .0016; dr *= .9995; const dp = f(u) * (1 + dr + vd * Math.sin(TAU * vf * i / SR + sl)) / SR; ph += dp; if (ph >= 1) ph--;
      let s = 1 - 2 * ph; if (ph < dp) { const x = ph / dp; s -= 1 - (x + x - x * x); s += 0; } else if (ph > 1 - dp) { const x = (ph - 1) / dp; s -= x * x + x + x + 1; } // mjukare hopp, mindre skorr
      lp += (s - lp) * .7; const e = lp + (Math.random() * 2 - 1) * luft; let o = 0; for (const q of F) { const y = e * q[2] + q[0] * q[3] + q[1] * q[4]; q[4] = q[3]; q[3] = y; o += y; }
      const g = o * a(u); ut[0][i0 + i] += g * L; ut[1][i0 + i] += g * H;
    }
  };
  // Ett handklapp: kort smäll med klang mellan 900 och 2200 Hz
  const klapp = (ut, t, st) => { const h = rnd(900, 2200), w = TAU * h / SR, r = Math.exp(-Math.PI * h * .45 / SR), i0 = t * SR | 0, n = .03 * SR | 0, p = Math.random(); let a = 0, b = 0; for (let i = 0; i < n && i0 + i < ut[0].length; i++) { const y = (Math.random() * 2 - 1) * Math.exp(-i / (SR * .004)) * .5 + 2 * r * Math.cos(w) * a - r * r * b; b = a; a = y; ut[0][i0 + i] += y * st * (1 - p); ut[1][i0 + i] += y * st * p; } };
  // Läktarens studs, borttagen bas och jämn nivå
  const klar = (ut, topp = .85, ljus = 0) => { let m = 0; for (const c of ut) { const n = c.length; for (const [d, g] of [[.029, .3], [.053, .24], [.087, .17], [.131, .11]]) { const k = d * SR | 0; for (let i = n - 1; i >= k; i--) c[i] += c[i - k] * g; } let x = 0, y = 0, z = 0; for (let i = 0; i < n; i++) { y = .945 * (y + c[i] - x); x = c[i]; z += (y - z) * .28; c[i] = y + ljus * (y - z); const a = Math.abs(y); if (a > m) m = a; } const s = SR * .06 | 0; for (let i = 0; i < s; i++) c[n - 1 - i] *= i / s; } for (const c of ut) for (let i = 0; i < c.length; i++) c[i] *= topp / (m || 1); return ut; };
  const f0 = () => Math.random() < .35 ? rnd(290, 430) : rnd(170, 290), ner = (u, t) => u > t ? Math.max(0, 1 - (u - t) / (1 - t)) ** 1.5 : 1;
  const GEN = {
    // Mål: alla skriker till nästan samtidigt, håller i och klappar
    mal(n) { const ut = ny(3.2); for (let k = 0; k < n; k++) { const b = f0() * 1.15, t = rnd(0, .16) ** 1.2, d = rnd(1.1, 2.7), up = rnd(.05, .12), st = rnd(.5, 1); rost(ut, t, d, u => b * (u < up ? .72 + .4 * u / up : 1.12 - .28 * (u - up)), u => Math.min(1, u * d / .035) * ner(u, .45), pickV('aaaeö'), st, .16); if (k % 3 === 0) rost(ut, rnd(1, 1.9), rnd(.5, 1.1), u => b * (1.1 - .3 * u), u => Math.min(1, u * 9) * ner(u, .4), 'a', st * .7); } for (let k = 0; k < n * 9; k++) klapp(ut, .35 + rnd(0, 1) ** .8 * 2.6, rnd(.35, .8) * (1 - k / n / 18)); return klar(ut, .85, 2.2); },
    // Nära: ett fallande "åååh"
    nara(n) { const ut = ny(1.5); for (let k = 0; k < n; k++) { const b = f0(), d = rnd(.7, 1.25); rost(ut, rnd(0, .14), d, u => b * (u < .12 ? .9 + u * 1.8 : 1.13 - .42 * (u - .12)), u => Math.min(1, u * d / .06) * ner(u, .3), Math.random() < .8 ? 'å' : 'ö', rnd(.5, 1), .1); } return klar(ut, .85, .7); },
    // Insläppt: ett lägre stön
    ston(n) { const ut = ny(1.6); for (let k = 0; k < n; k++) { const b = f0() * .72, d = rnd(.7, 1.3); rost(ut, rnd(0, .3), d, u => b * (1.05 - .4 * u), u => Math.min(1, u * d / .12) * ner(u, .25), 'å', rnd(.4, 1), .14); } return klar(ut, .7); },
    // Heja: ett kort "hej!" och ett klapp
    hej(n) { const ut = ny(.55), m = Math.max(5, n * .6 | 0); for (let k = 0; k < m; k++) { const b = f0() * 1.1; rost(ut, rnd(0, .035), rnd(.2, .3), u => b * (1.12 - .3 * u), u => Math.min(1, u * 9) * ner(u, .45), 'e', rnd(.5, 1), .16); klapp(ut, .01 + rnd(0, .03), rnd(.3, .6)); } return klar(ut, .85, 1.6); },
    app(n) { const ut = ny(2.6); for (let k = 0; k < n * 14; k++) klapp(ut, rnd(0, 1) ** 1.25 * 2.5, rnd(.3, .8) * (1 - k / n / 28)); for (let k = 0; k < n / 4; k++) { const b = f0() * 1.15; rost(ut, rnd(.05, .9), rnd(.3, .7), u => b * (1.1 - .25 * u), u => Math.min(1, u * 9) * ner(u, .4), 'a', rnd(.4, .8)); } return klar(ut); },
    // Sorl: prat från läktaren i stavelser. Slutet tonas in i början så att det kan gå runt.
    sorl(n) { const D = 6, X = .8, ut = ny(D + X), m = Math.max(6, n * .55 | 0); for (let k = 0; k < m; k++) { let t = rnd(0, .8), b = Math.random() < .35 ? rnd(180, 240) : rnd(95, 150); const st = rnd(.25, 1) ** 1.5; while (t < D + X) { const s = rnd(3, 9) | 0; for (let q = 0; q < s && t < D + X; q++) { const d = rnd(.1, .24), h = b * rnd(.9, 1.18); rost(ut, t, d, u => h * (1.04 - .1 * u), u => Math.sin(Math.PI * Math.min(1, u)) ** .7, pickV('aeåöe'), st, .1); t += d * rnd(.85, 1.1); } t += rnd(.25, 1.5); } } klar(ut, .8); const N = D * SR | 0, x = X * SR | 0; return ut.map(c => { const r = c.slice(0, N); for (let i = 0; i < x; i++) { const w = i / x; r[i] = r[i] * Math.sqrt(w) + (c[N + i] || 0) * Math.sqrt(1 - w); } return r; }); },
    // Domarens visselpipa: kulan får tonen att fladdra
    pipa() { const ut = ny(.62); let p1 = 0, p2 = 0; for (let i = 0; i < ut[0].length; i++) { const t = i / SR, g = t < .13 ? Math.min(1, t / .008) * Math.min(1, (.13 - t) / .015) : t > .19 && t < .6 ? Math.min(1, (t - .19) / .01) * Math.min(1, (.6 - t) / .08) : 0, k = Math.sin(TAU * 38 * t); p1 += TAU * (2780 + 90 * k) / SR; p2 += TAU * (3110 + 90 * k) / SR; ut[0][i] = ut[1][i] = g * (.72 + .28 * k) * (.5 * Math.sin(p1) + .32 * Math.sin(p2) + .06 * (Math.random() * 2 - 1)); } return ut; },
    // Foten mot bollen
    spark() { const ut = ny(.16); let p = 0, l = 0; for (let i = 0; i < ut[0].length; i++) { const t = i / SR; p += TAU * (62 + 150 * Math.exp(-t * 45)) / SR; l += (Math.random() * 2 - 1 - l) * .35; ut[0][i] = ut[1][i] = .8 * Math.sin(p) * Math.exp(-t * 26) + l * .7 * Math.exp(-t * 190); } return ut; },
    // Två hammarslag mot trä
    hammare() { const ut = ny(.4); for (const [t0, h] of [[0, 410], [.17, 370]]) for (let i = 0; i < .14 * SR; i++) { const t = i / SR, v = (.55 * Math.sin(TAU * h * t) + .3 * Math.sin(TAU * h * 2.76 * t)) * Math.exp(-t * 42) + (Math.random() * 2 - 1) * .35 * Math.exp(-t * 300); const q = (t0 * SR | 0) + i; if (q < ut[0].length) { ut[0][q] += v; ut[1][q] += v; } } return ut; },
    // Ett mynt som klingar
    mynt() { const ut = ny(.42); for (const [t0, h] of [[0, 1870], [.065, 2490]]) for (let i = 0; i + (t0 * SR | 0) < ut[0].length; i++) { const t = i / SR, v = Math.min(1, t / .002) * (.32 * Math.sin(TAU * h * t) * Math.exp(-t * 13) + .14 * Math.sin(TAU * h * 2.41 * t) * Math.exp(-t * 24)); const q = (t0 * SR | 0) + i; ut[0][q] += v; ut[1][q] += v; } return ut; }
  };
  const pickV = s => s[Math.random() * s.length | 0];
  // ---- Uppspelning ----
  let on = () => true, igang = () => false, ac = null, ut = null, bf = {}, kl = 22, sorl = null;
  const pa = () => { if (!on()) return null; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); const k = ac.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; k.attack.value = .004; k.release.value = .22; ut = ac.createGain(); ut.connect(k).connect(ac.destination); } if (ac.state !== 'running' && !document.hidden) ac.resume(); return ac; } catch { return null; } };
  const buf = n => { const k = n + (GEN[n].length ? kl : ''); if (!bf[k]) { const c = GEN[n](kl), b = ac.createBuffer(2, c[0].length, SR); b.copyToChannel(c[0], 0); b.copyToChannel(c[1], 1); bf[k] = b; } return bf[k]; };
  const spela = (n, v = .5, o = {}) => { if (!pa()) return; try { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf(n); s.playbackRate.value = o.r || 1; s.loop = !!o.loop; g.gain.value = v; s.connect(g).connect(ut); s.start(ac.currentTime + (o.w || 0)); return { s, g }; } catch { } };
  const tyst = () => { if (!sorl) return; const { s, g } = sorl; sorl = null; try { g.gain.setTargetAtTime(0, ac.currentTime, .3); s.stop(ac.currentTime + 1.5); } catch { } };
  let vol = .6;
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : on() && ac.resume(); });
  return {
    GEN, SR, spela, tyst, koppla(a, b) { on = a; igang = b; },
    ton(f, d, t, v, w) { if (!pa()) return; try { const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + w; o.type = t; o.frequency.setValueAtTime(f, n); g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(v, n + .006); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(ut); o.start(n); o.stop(n + d + .02); } catch { } },
    // Fler på läktaren ger fler röster och högre ljud. Ljuden räknas fram ett i taget så att spelet inte hackar.
    match(att) { kl = att < 400 ? 9 : att < 4000 ? 20 : 38; vol = clamp(.3 + Math.log10(Math.max(20, att)) * .15, .45, 1); tyst(); if (!pa()) return; let i = 0; const L = ['hej', 'nara', 'mal', 'ston', 'sorl'], nx = () => { if (!on()) return; try { buf(L[i]); } catch { return; } if (++i < L.length) setTimeout(nx, 60); else if (igang()) sorl = spela('sorl', .13 * vol, { loop: 1 }) || null; }; setTimeout(nx, 250); },
    pub(n, v = 1) { spela(n, v * vol, { r: .95 + Math.random() * .1 }); },
    av() { tyst(); }
  };
})();
