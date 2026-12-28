// Gillberga/Lista IF: socknarna väster om Eskilstuna, med egna modeller, eget landskap och en supertalang.
const GLIF = 'Gillberga/Lista IF', FALUR = '#8e2f24', SPAN = '#6b4d3c', PUTS = '#f4f1e8';
// Trappgavel: stapel av allt smalare block, bredden längs x
const trappg = (g, x, y, z, w, d, c, n = 4, r = 0) => { for (let i = 0; i < n; i++) g.box(x, y + i * .36, z, w * (1 - i / n), .38, d, c, r); };
const djur = (g, x, z, r, c, s = 1) => { const C = Math.cos(r), S = Math.sin(r); g.box(x, .32 * s, z, 1.05 * s, .5 * s, .5 * s, c, r); g.box(x + C * .65 * s, .6 * s, z - S * .65 * s, .34 * s, .3 * s, .28 * s, c, r); for (const u of [-.36, .36]) for (const v of [-.15, .15]) g.box(x + (u * C + v * S) * s, 0, z + (v * C - u * S) * s, .1 * s, .34 * s, .1 * s, '#4b3a2e', r); };
const mur = (g, x0, z0, x1, z1, n) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n, q = i * 7 % 5 / 5; g.box(x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t, .5 + q * .2, .34 + q * .2, .5 + (i % 3) * .08, ['#9a9790', '#87837c', '#aaa69d', '#8f7f76'][i % 4], q * 2, .42, .4); } };
if (typeof LM !== 'undefined') Object.assign(LM, {
  // Vit medeltidskyrka: trappgavlar på torn och gravkor, mångkantigt kor
  gillbergak(g) {
    const f = '#3a4650'; g.cyl(0, 0, 0, 4.7, 4.7, .05, '#8dae5a', 18);
    g.box(.5, 0, 0, 5, 2.4, 2.7, PUTS); g.gable(.5, 2.4, 0, 2.95, 1.75, 5.1, SPAN, Math.PI / 2, PUTS); g.cyl(3, 0, 0, 1.35, 1.35, 2.4, PUTS, 8, .39); g.cyl(3, 2.4, 0, 1.5, 0, 1.7, SPAN, 8, .39);
    for (const s of [-1, 1]) { g.box(1.2, 0, s * 1.7, 2.1, 2.4, 1.6, PUTS); g.gable(1.2, 2.4, s * 1.4, 2.1, 1.3, 2, SPAN, 0, PUTS); trappg(g, 1.2, 2.4, s * 2.52, 2.3, .22, PUTS, 5); g.box(1.2, .8, s * 2.52, .5, 1.1, .06, f); g.cyl(1.2, 2.75, s * 2.6, .2, .2, .06, f, 10); }
    g.box(-2.8, 0, 0, 1.9, 5.3, 1.9, PUTS); g.gable(-2.8, 5.3, 0, 1.9, 1.5, 1.8, SPAN, Math.PI / 2, PUTS); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) g.box(-2.8 + s * .92, 5.3 + i * .36, 0, .22, .38, 2.05 * (1 - i / 5), PUTS); g.box(-2.8, 4, s * .96, .55, .9, .04, f); g.box(-2.8 + s * .96, 4, 0, .04, .9, .55, f); }
    for (const x of [-1.1, -.2]) for (const s of [-1, 1]) g.box(x, .8, s * 1.37, .4, 1.1, .05, f); g.box(-2.8, 0, .97, .7, 1.2, .06, '#5b3a28');
    mur(g, -4.2, 3.6, -.7, 3.6, 8); mur(g, .7, 3.6, 4.2, 3.6, 8); g.box(0, .04, 3, 1, .03, 2, '#cdb890'); for (const [x, z] of [[-3.4, 2.4], [-1.6, 2.9], [2.7, 2.9], [3.6, 2.5]]) g.box(x, 0, z, .3, .5, .12, STONE); trad(g, [[-4, -2.4], [3.9, -2.7], [0, -3.4]]);
  },
  // Lista kyrka: tornlös, brett spåntak, gravkor med lanternin och klockstapel bredvid
  listak(g) {
    const f = '#3a4650'; g.cyl(0, 0, 0, 4.7, 4.7, .05, '#8dae5a', 18);
    g.box(.3, 0, -.5, 5.4, 2.2, 3, PUTS); g.gable(.3, 2.2, -.5, 3.4, 2.3, 5.6, SPAN, Math.PI / 2, PUTS); g.box(-2.42, 2.4, -.5, .05, .8, .16, f); g.cyl(-2.42, 1.4, -.5, .02, .02, .1, f); for (const x of [-1.6, 1]) g.box(x, .7, 1.02, .45, 1.1, .05, f);
    g.box(-.3, 0, 1.5, 1.5, 1.4, 1.4, PUTS); g.gable(-.3, 1.4, 1.5, 1.75, 1.1, 1.6, SPAN, 0, PUTS); g.box(-.3, 0, 2.22, .55, 1, .05, '#6b3d2a');
    g.box(2.3, 0, 1.5, 1.9, 2.1, 1.9, PUTS); g.box(2.3, 2.1, 1.5, 2.15, 1.25, 2.15, SPAN, 0, .6, .6); g.cyl(2.3, 3.35, 1.5, .34, .34, .5, SPAN, 8); g.cyl(2.3, 3.85, 1.5, .52, .1, .4, SPAN, 8); g.cyl(2.3, 4.25, 1.5, .1, .02, .9, SPAN, 6); g.sph(2.3, 4.75, 1.5, .12, GULD); g.box(2.3, .8, 2.47, .4, .9, .05, f);
    const X = -3.6, Z = .9; for (const a of [-1, 1]) for (const b of [-1, 1]) g.beam([X + a * .75, 0, Z + b * .75], [X + a * .3, 2.9, Z + b * .3], .18, FALUR); g.box(X, 1.2, Z, 1.15, .12, 1.15, FALUR); g.box(X, 2.7, Z, 1.1, .7, 1.1, FALUR); g.sph(X, 2.4, Z, .3, '#b08d3c'); g.box(X, 3.4, Z, 1.5, .8, 1.5, SPAN, 0, .3, .3); g.cyl(X, 4.2, Z, .16, 0, 1, SPAN, 6);
    mur(g, -4.3, 3.5, 4.2, 3.5, 17); trad(g, [[4.1, -1.8], [-3.7, -2.4], [3.9, 3], [.6, -3.4]]);
  },
  // Biby: röd timrad huvudbyggnad på terrassmur, klocktorn på taket och röda flyglar
  biby(g) {
    g.box(0, 0, 0, 9, .04, 7.4, '#8fb356'); g.box(0, 0, -1.4, 8, .7, 3.4, '#8b867e'); for (let i = 0; i < 26; i++) g.box(-3.8 + i % 13 * .63, .08 + (i > 12 ? .32 : 0), .32, .52, .26, .06, i % 3 ? '#a39e95' : '#77736c');
    for (let i = 0; i < 5; i++) g.box(0, 0, .45 + i * .2, 1.5, .7 - i * .14, .22, '#a8a39a');
    g.box(0, .7, -1.5, 6.4, 2.3, 2.3, FALUR); g.win(0, .8, -1.5, 6.4, 2.1, 2.3, 9, 2, 3, WHITE, .42); g.box(0, 3, -1.5, 6.7, .75, 2.6, '#3f3a3a', 0, 5.6, 1.7); g.box(0, 3.75, -1.5, 5.5, .28, 1.6, FALUR); g.box(0, 4.03, -1.5, 5.8, .75, 1.9, '#3f3a3a', 0, 4.4, .1);
    for (const x of [-1.9, 1.9]) g.box(x, 4.3, -1.5, .4, 1.1, .4, '#a5563f'); g.box(0, 4.5, -1.5, .85, 1, .85, FALUR); g.cyl(0, 5.5, -1.5, .7, .1, .6, '#3f3a3a', 8); g.cyl(0, 6.1, -1.5, .1, .02, .8, '#3f3a3a', 5); g.cyl(0, 5, -1.05, .26, .26, .05, WHITE, 10);
    for (const s of [-1, 1]) { house(g, s * 3.6, 2.2, 1.3, 1.3, 2.6, FALUR, '#5a4740'); g.box(s * 3.6 - s * .67, 0, 2.2, .05, .9, .5, WHITE); } g.box(0, .04, 2.4, 4.6, .03, 2.6, '#cdb890'); g.cyl(0, .05, 2.5, .8, .8, .12, '#6f9a45', 12); trad(g, [[0, 2.5], [-4.2, -2.6], [4.2, -2.6]], .85);
  },
  // Raden av låga moränryggar som isen lämnade på åkrarna i Lista
  degeer(g) {
    g.box(0, 0, 0, 9, .04, 7.8, '#cdbb5c'); for (let i = 0; i < 6; i++) g.box(-4 + i * 1.6, .04, 0, .8, .015, 7.8, '#bfae52');
    [-2.7, 0, 2.7].forEach((z, k) => { const r = .06 - k * .05; g.box(0, 0, z, 8.4, 1.5 + k % 2 * .35, 2.1, '#6c9440', r, 6.4, .3); g.box(0, 1.5 + k % 2 * .35, z, 6.2, .05, .28, '#a9b862', r); for (let i = 0; i < 8; i++) g.box(-3.3 + i * .95, .35 + i % 3 * .12, z + (i % 2 ? .6 : -.6), .4 + i % 3 * .14, .36, .4, i % 2 ? '#9a9790' : '#87837c', i); });
    trad(g, [[-4.1, -1.3], [4.1, -3.6], [-4, 3.6]], .75); gran(g, [[-.6, -2.7, 1.3], [.4, 2.7, 1.3]], .8); djur(g, -1.6, 1.35, .3, '#efeadd', .8); djur(g, -.4, 1.5, 2.6, '#efeadd', .8); djur(g, 1.9, -1.4, 1, '#efeadd', .8); djur(g, 2.9, -1.2, 3, '#4b4038', .8); human(g, -1.8, 1.8, 0, .6, '#1d57b8');
    g.box(3.7, 0, 1.35, .08, 1, .08, WOOD); g.box(3.7, .9, 1.35, .9, .55, .08, '#7a5230');
  },
  // Halvt raserad stenbro över Hyndevadsströmmen, med fiskare
  ingbron(g) {
    g.box(0, 0, 0, 9, .05, 7.6, '#86a94f'); water(g, 0, .04, 0, 5.6, 7.6); for (let i = 0; i < 9; i++) g.box(-2.2 + i * .55, .1, -2.8 + (i * 5 % 9) * .7, .7, .03, .1, WHITE);
    const k = '#8d877d'; for (const s of [-1, 1]) { g.box(s * 3.5, 0, 0, 1.7, 1.7, 2, k); g.box(s * 3.5, 1.7, 0, 1.9, .16, 2.1, '#a39d92'); for (const z of [-.95, .95]) for (let i = 0; i < 3; i++) g.box(s * (2.9 + i * .6), 1.86, z, .2, .45, .2, '#77726a'); }
    for (const [x, h] of [[-1.5, 1.7], [1.2, 1.35]]) { g.box(x, 0, 0, .9, h, 2.2, k, 0, .75, 1.9); g.box(x, 0, 1.3, .5, h * .6, .6, k, .78, .3, .3); }
    g.box(-2.1, 1.7, 0, 1.9, .16, 1.9, '#a39d92'); g.hexa([[-1.1, 1.6, -.9], [.3, .3, -.9], [.3, .3, .9], [-1.1, 1.6, .9], [-1.1, 1.78, -.9], [.3, .5, -.9], [.3, .5, .9], [-1.1, 1.78, .9]], '#978f84'); g.beam([1.2, 1.4, .5], [2.7, 1.75, .5], .16, WOOD);
    for (let i = 0; i < 7; i++) g.box(.2 + i % 3 * .5, .05, -1.6 + i * .5, .5, .3 + i % 2 * .15, .45, i % 2 ? k : '#77726a', i); human(g, -3.4, 1.86, .3, .65, '#1d57b8'); g.beam([-3.2, 2.4, .5], [-2, 3.1, 2.2], .05, WOOD); g.beam([-2, 3.1, 2.2], [-1.9, .15, 2.6], .025, WHITE); human(g, 3.3, .05, 2.6, .65, '#e8b71c'); g.beam([3.1, .7, 2.6], [1.8, 1.5, 2.8], .05, WOOD); g.beam([1.8, 1.5, 2.8], [1.6, .1, 2.9], .025, WHITE);
    for (const x of [-2.9, 2.9]) for (let i = 0; i < 6; i++) g.cyl(x + Math.sin(i * 3) * .12, 0, -3.4 + i * .42, .05, .02, .9, '#7f9a45', 4); trad(g, [[-4, -2.8], [4, -2.6], [-4.1, 2.9]], .8);
  },
  // Klosters kyrka: mörkrött tegel och två höga torn med kopparhuvar
  klosterk(g) {
    const k = '#9a4631', m = '#87392a', K = '#6f8f7c'; g.box(0, 0, 0, 7, .06, 8.4, '#cfc6b2'); g.box(0, 0, -1.6, 3.2, 3.6, 5, k); g.gable(0, 3.6, -1.6, 3.5, 1.7, 5.1, '#a8452f', 0, k); for (const s of [-1, 1]) { g.box(s * 1.95, 0, -1.6, .8, 2.1, 4.6, m, 0, .5, 4.6); for (let i = 0; i < 4; i++) { g.box(s * 1.72, 0, -3.4 + i * 1.2, .5, 3.3, .3, m); g.box(s * 1.62, 2.2, -2.8 + i * 1.2, .06, 1.1, .4, '#33434f'); } } g.cyl(0, 0, -4, 1.5, 1.5, 3, k, 10); g.cyl(0, 3, -4, 1.65, 0, 1.4, '#a8452f', 10);
    g.box(0, 0, 1.7, 3.9, 5.2, 1.9, k); g.box(0, 5.2, 1.7, 4.05, .16, 2.05, m); for (const s of [-1, 1]) { const x = s * 1.12; g.box(x, 5.2, 1.7, 1.55, 2.3, 1.55, k); g.box(x, 6, 1.7, .5, 1.1, 1.6, DARK); g.box(x, 6, 1.7, 1.6, 1.1, .5, DARK); g.box(x, 7.5, 1.7, 1.7, .16, 1.7, m); g.cyl(x, 7.66, 1.7, .85, .55, .6, K, 8); g.cyl(x, 8.26, 1.7, .5, .5, .8, K, 8); g.cyl(x, 9.06, 1.7, .66, .25, .45, K, 8); g.cyl(x, 9.5, 1.7, .2, .02, .9, K, 6); g.sph(x, 10.45, 1.7, .12, GULD); }
    for (const x of [-1.2, 0, 1.2]) { g.box(x, .1, 2.67, .75, x ? 1.4 : 1.8, .06, '#4b2a1e'); } g.box(0, 2.6, 2.67, .7, 1.7, .06, '#33434f'); for (let i = 0; i < 3; i++) g.box(0, 0, 2.9 + i * .22, 4, .3 - i * .1, .24, STONE); trad(g, [[-3, 3.4], [3, 3.4], [-3.2, -3.6], [3.2, -3.6]], .85);
  },
  // Munktell: tegelverkstad med sågtandstak och en grön traktor framför
  munktell(g) {
    const k = '#b5613f'; g.box(0, 0, 0, 9, .05, 7.6, '#cbc4b4'); g.box(0, 0, -1.6, 8, 2.6, 3.2, k); g.win(0, .3, -1.6, 8, 2.1, 3.2, 10, 1, 4, WHITE, .6); for (let i = 0; i < 4; i++) { const x = -3 + i * 2; g.hexa([[x - 1, 2.6, -3.2], [x + 1, 2.6, -3.2], [x + 1, 2.6, 0], [x - 1, 2.6, 0], [x - 1, 3.7, -3.2], [x - .9, 3.7, -3.2], [x - .9, 3.7, 0], [x - 1, 3.7, 0]], '#5d6871'); }
    g.cyl(3.3, 0, -2.9, .5, .34, 6.4, '#a5513a', 10); g.box(0, 1.9, .06, 3.4, .6, .08, '#2b5a3c'); g.box(0, 2.1, .12, 2.6, .18, .04, WHITE);
    const G = '#2f7a45', z = 2.2; g.box(.5, .75, z, 2.1, .7, .75, G); g.box(1.6, .7, z, .15, .8, .8, DARK); g.box(-.8, .75, z, 1, .5, 1, G); g.box(-1.1, 1.25, z, .2, .7, .6, DARK); g.beam([-.3, 1.4, z], [-.6, 1.75, z], .07, DARK); g.cyl(.9, 1.45, z, .09, .09, .9, DARK, 7);
    for (const s of [-1, 1]) { const hj = (x, r, w) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, b = (i + 1) / 12 * 6.283; g.beam([x + Math.cos(a) * r * .85, r + Math.sin(a) * r * .85, z + s * w], [x + Math.cos(b) * r * .85, r + Math.sin(b) * r * .85, z + s * w], .3, SVART); } for (let i = 0; i < 3; i++) { const a = i / 3 * 3.1416; g.beam([x - Math.cos(a) * r * .8, r - Math.sin(a) * r * .8, z + s * w], [x + Math.cos(a) * r * .8, r + Math.sin(a) * r * .8, z + s * w], .16, '#c4242e'); } }; hj(-.9, .85, .75); hj(1.35, .5, .6); }
    human(g, -2.9, 0, 2.4, .65, '#1d57b8'); human(g, 3, 0, 2.7, .65, '#e8b71c'); trad(g, [[-4, 3], [4, 1.4]], .75);
  }
});
// Hjälmaren i väster, moränryggar över åkrarna, stenmurar och betesdjur
if (typeof EGEN !== 'undefined') EGEN.gl = ({ g, occ, fix, skog, vag, GRUS }) => {
  const rygg = (x, z, l, r, h = 2.7) => { const C = Math.cos(r), S = Math.sin(r); g.box(x, 0, z, l, h, 6, '#6c9440', r, l * .82, 1); g.box(x, h, z, l * .8, .06, .9, '#a9b862', r); for (let i = 0; i < l / 3.2; i++) { const u = -l * .4 + i * 3.1, v = i % 2 ? 1.7 : -1.6; g.box(x + u * C + v * S, h * .42, z - u * S + v * C, .7 + i % 3 * .25, .6, .7, i % 2 ? '#9a9790' : '#87837c', i); if (i % 3 === 1) { const a = x + u * C, b = z - u * S; g.cyl(a, h - .1, b, .16, .12, 1, '#6b4a2c', 5); g.sph(a, h + 1.9, b, 1.25, i % 2 ? '#5a963f' : '#6ba043', 1, 7); } } };
  for (const [x, z, l, r] of [[-82, -40, 34, .1], [-80, -30, 38, .06], [-83, -20, 32, .02], [82, -39, 36, -.08], [80, -29, 32, -.04], [83, -20, 38, -.02], [92, 0, 22, .12], [80, 25, 34, .05], [-34, -81, 40, .05], [34, -81, 38, -.05]]) rygg(x, z, l, r);
  // Sjön möter ån som i verkligheten blir Hyndevadsströmmen
  g.box(-96, 0, 25, 66, .1, 23, '#d8c99a', 0, 64, 21.6); g.kind = 1; g.box(-97, .08, 26, 64, .08, 21, WATER); g.box(-118, .06, 34, 30, .08, 40, WATER); g.kind = 0; for (const [x, z, r] of [[-78, 26, 3.2], [-92, 22, 2.2], [-104, 31, 4]]) { g.cyl(x, .1, z, r, r * .5, .8, '#7fa24a', 10); g.sph(x, 1.6, z, r * .45, '#4f8a3c', 1, 7); g.cyl(x + r * .4, .7, z + .4, r * .3, 0, 3, '#2f6b3a', 7); }
  for (const [z, q] of [[15.5, 3], [21, 1.9], [27, 2.6], [33, 3.4]]) { g.cyl(-63, 0, z, q, q * .8, .24, '#8fb851', 12); for (let i = 0; i < 7; i++) g.cyl(-63 - q * .9 + Math.sin(i * 4) * .3, .1, z - q * .5 + i * q * .16, .06, .02, 1.1, '#8aa04a', 4); }
  g.box(-69.5, .3, 21, 7, .12, 1.1, WOOD); for (const x of [-72.4, -70, -67.6]) g.cyl(x, 0, 21, .1, .1, .6, '#5b4632', 5); bat(g, -72, 23.4, 1.3, '#f4f1e8'); bat(g, -85, 29, .4, '#1d57b8'); bat(g, -98, 19.5, 2.2, '#a3392c');
  g.box(-66.5, 0, 17.6, 2.6, 1.6, 2, FALUR); g.gable(-66.5, 1.6, 17.6, 2.3, 1, 2.8, SPAN, Math.PI / 2, FALUR); for (let i = 0; i < 40; i++) g.cyl(-65 - i * .9, .05, 15 + Math.sin(i * 2.3) * .5, .06, .02, 1 + i % 3 * .2, '#8aa04a', 4);
  for (const [a, b, c, d] of [[-58, -14, -104, -14], [58, -14, 74, -14], [76, 13.4, 104, 13.4], [57.6, 15, 57.6, 33]]) mur(g, a, b, c, d, Math.round(Math.hypot(c - a, d - b) / .8));
  [[-88, -4], [-84, 2], [-91, 5], [-96, -2], [-81, -6], [-100, 4], [-86, 8]].forEach(([x, z], i) => djur(g, x, z, i * 1.3, i % 3 ? '#6b3f2c' : '#f0ece2', 1.7)); [[66, 20], [69, 24], [64, 27], [72, 19], [67, 30], [61, 22]].forEach(([x, z], i) => djur(g, x, z, i * 1.9, i === 3 ? '#4b4038' : '#efeadd', 1.05));
};
SMALL['Gillberga, Eskilstuna'] = [
  ['Gillberga kyrka', 'gillbergak', 'Vit kyrka från 1100-talet med trappgavlar på tornet.'], ['Lista kyrka', 'listak', 'Kyrkan utan torn. Klockorna hänger i stapeln bredvid.'], ['Biby säteri', 'biby', 'Röd timmerbyggnad från omkring 1600, med klocka på taket.'],
  ['De Geer-moränerna', 'degeer', 'Rader av ryggar som inlandsisen lämnade på Listas åkrar.'], ['Ingenjörsbron', 'ingbron', 'Halvt raserad bro över Hyndevadsströmmen. Fiskarna är kvar.'],
  ['Rademachersmedjorna', 'redtown', 'Smedernas trähus från 1650-talet, inne i Eskilstuna.'], ['Klosters kyrka', 'klosterk', 'Eskilstunas två kopparkrönta torn vid ån, från 1929.'], ['Munktellmuseet', 'munktell', 'Här byggdes traktorerna som plöjde Sverige.'], ['Parken Zoo', 'zoo', 'Djur, karuseller och sommarkonserter.'], ['Sigurdsristningen', 'hallrist', 'Drakdödaren Sigurd, ristad i berget på 1000-talet.']];
if (typeof LOK !== 'undefined') { const E_ = LOK.Eskilstuna; LOK['Gillberga, Eskilstuna'] = { gard: ['Hallsta gård'], vard: E_.vard, scen: E_.scen, bad: E_.bad }; }
const mk1 = makeClub;
makeClub = function (k) {
  const c = mk1(k); if (k.n !== GLIF) return c;
  c.s = 'GLIF'; c.lm = SMALL['Gillberga, Eskilstuna'].map(x => L(...x)); c.lmT = LMT(10); c.krog = 'Krogen i Gillberga'; c.fik = 'Fiket i Lista'; c.sites = ['Skogen på Hedlandet', 'Kalkbrottet på Hedlandet', 'Smedjan i Biby']; return c;
};
// Supertalangen finns i truppen när man startar med klubben. Första kontraktet är billigt och långt.
const bas12 = { fresh: G.fresh };
G.fresh = (id, f) => {
  const r = bas12.fresh(id, f), S = G.S; if (G.club.n !== GLIF) return r; const p = S.pl.filter(x => x.sp === 'ST').sort((a, b) => a.sk - b.sk)[0];
  Object.assign(p, { n: 'Pierre Höglund', age: 16, sk: 34, pot: 99, cm: 188, kg: 90 }); delete p.at; G.shape(p); G.fitTo(p, 34); p.kt = S.season + 4; p.lon = G.lonF({ sk: 14 }, 5); p.cr.hi = 34; p.tal = 1; const n9 = S.pl.find(x => x.nr === 9); if (n9 && n9 !== p) [n9.nr, p.nr] = [p.nr, 9]; return r;
};
// Han växer av sig själv 2-4 steg per säsong tills han är 23, även när divisionen sätter stopp för träningen
const bas13 = { endSeason: G.endSeason };
G.endSeason = () => {
  const fore = G.S.pl.filter(p => p.tal).map(p => [p, p.sk]), r = bas13.endSeason();
  for (const [p, o] of fore) if (G.S.pl.includes(p) && p.age < 24) { const n = Math.min(p.pot, o + ri(2, 4)) - p.sk; if (n > 0) { G.up(p, n); r.grew = r.grew.filter(x => x[0] !== p.n); r.grew.push([p.n, p.sk - o]); } }
  return r;
};
