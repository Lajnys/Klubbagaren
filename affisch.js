// Matchrutan före match: två tröjor, tid, väder och styrka på en lugn yta. Ljus på dagen, mörk på kvällen. Ren SVG
function affTroja(x, a, b, pa, kv, id) {
  const d = 'M22 6 2 18l8 22 10-4v46h40V36l10 4 8-22L58 6c-4 8-32 8-36 0z', m = pa === 'halv' ? `<path d="M40 0h40v84H40z" fill="${b}"/>` : pa === 'rand' ? [18, 40, 62].map(v => `<path d="M${v - 5} 0h10v84h-10z" fill="${b}"/>`).join('') : b ? `<path d="M0 0h13l-1 44H0zM80 0H67l1 44h12z" fill="${b}"/>` : '';
  return `<g transform="translate(${x - 36} 22) scale(.9)"><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="M0 0h80v84H0z" fill="${a}"/>${m}</g><path d="${d}" fill="none" stroke="${kv ? '#ffffff59' : '#17191d2e'}" stroke-width="1.6" stroke-linejoin="round"/></g>`;
}
const VIK = { // små väderikoner, 24 x 24
  sol: '<circle cx="12" cy="12" r="4.5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/>', klart: '<path d="M19 14.500A8 8 0 1 1 10 4.500a6.500 6.500 0 0 0 9 10z"/>', moln: '<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 10.500 3.800 3.800 0 0 0 7 18z"/>',
  regn: '<path d="M7 14h10a3.700 3.700 0 0 0 .5-7.300A6 6 0 0 0 6 7.200 3.500 3.500 0 0 0 7 14zM8.500 17.500l-1 3M12.500 17.500l-1 3M16.500 17.500l-1 3"/>', sno: '<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500"/>', dimma: '<path d="M4 8h12M8 12h12M4 16h12"/>'
};
// o: { h, b: { n, a, b, pa, s styrka }, tid: { dag, t, kv }, v väder }
function affisch(o) {
  const kv = o.tid.kv, f = kv ? '#ffffff' : '#17191d', g = kv ? '#ffffffa6' : '#5b626c', nm = (n, x) => `<text x="${x}" y="126" font-size="${n.length > 15 ? 13 : n.length > 11 ? 15 : 17}" fill="${f}" ${n.length > 18 ? 'textLength="150" lengthAdjust="spacingAndGlyphs"' : ''}>${n}</text>`;
  return `<svg class="aff" viewBox="0 0 360 164" role="img" aria-label="${o.h.n}, styrka ${o.h.s}, mot ${o.b.n}, styrka ${o.b.s}. ${o.tid.txt}, ${o.v.txt}"><path d="M0 0h360v164H0z" fill="${kv ? '#1b2233' : '#f1f3f5'}"/>${affTroja(86, o.h.a, o.h.b, o.h.pa, kv, 'aft1')}${affTroja(274, o.b.a, o.b.b, o.b.pa, kv, 'aft2')}
<g text-anchor="middle" font-family="Bevan,Rockwell,serif"><text x="180" y="60" font-size="25" fill="${f}">${o.tid.t}</text>${nm(o.h.n, 86)}${nm(o.b.n, 274)}<text x="86" y="149" font-size="18" fill="${g}">${o.h.s}</text><text x="274" y="149" font-size="18" fill="${g}">${o.b.s}</text><g font-family="system-ui,sans-serif" font-size="12.500" fill="${g}"><text x="180" y="37">${o.tid.dag}</text><text x="180" y="147">styrka</text></g></g><g transform="translate(169 71) scale(.92)" fill="none" stroke="${g}" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round">${VIK[o.v.t] || ''}</g></svg>`;
}
