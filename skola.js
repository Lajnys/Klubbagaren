// Omskolning på Träningsplanen. p.po: inlärda positioner, p.mal: position som tränas just nu, p.ov: matcher kvar per position om någon hämtats hem i förtid
const POMAX = 3, bas11 = { fam: G.fam, fit: G.fit, send: G.send, actTick: G.actTick, actWhy: G.actWhy };
Object.assign(G, {
  kan: (p, sp) => p.sp === sp || !!p.po?.includes(sp),
  // Inlärd position: 97–100 % av styrkan, beroende på hur väl attributen passar
  fam: (p, sp) => p.po?.includes(sp) ? 1 : bas11.fam(p, sp),
  fit: (p, sp) => p.po?.includes(sp) && p.sp !== sp ? (p.at ? clamp(.98 * (1 + (G.ovr(p, sp) / Math.max(1, G.ovr(p)) - .87) * .35), .97, 1) : .98) : bas11.fit(p, sp),
  // Närbesläktade positioner går fort, helt nya tar tid. Unga lär sig lättare, och en fin plan hjälper
  skLen(p, sp) { if (p.ov?.[sp]) return p.ov[sp]; const f = Math.max(...[p.sp, ...(p.po || [])].map(a => a === sp ? 1 : FIT[a + sp] || (SPG[a] === SPG[sp] ? .9 : .8))); return Math.max(f >= .93 ? 2 : 3, (f >= .93 ? 2 : f >= .9 ? 3 : 5) - (G.lvl('plan') >= 6 ? 1 : 0) - (p.age < 20 ? 1 : 0) + (p.age > 31 ? 1 : 0)); },
  skWhy(p, sp) { return !G.lvl('plan') ? 'Bygg Träningsplanen först' : p.inj ? 'Han är skadad' : p.loan ? 'Han är utlånad' : p.sp === 'MV' ? 'Målvakter kan inte skolas om' : (p.po?.length || 0) >= POMAX ? `Han kan redan ${POMAX} extra positioner` : p.act !== 'plan' && G.actIn('plan') >= G.actCap('plan') ? 'Det är fullt på Träningsplanen' : sp && (sp === 'MV' || G.kan(p, sp)) ? 'Det går inte' : ''; },
  skVal: p => Object.keys(PW).filter(sp => sp !== 'MV' && !G.kan(p, sp)).sort((a, b) => G.skLen(p, a) - G.skLen(p, b) || bas11.fit(p, b) - bas11.fit(p, a)),
  skola(p, sp) { if (G.skWhy(p, sp)) return false; p.job = 0; p.act = 'plan'; p.mal = sp; p.al = G.skLen(p, sp); return true; },
  send(p, k) { const r = bas11.send(p, k); if (r) p.mal = 0; return r; },
  actTick() {
    const ut = [], S = G.S.pl.filter(p => p.act === 'plan' && p.mal);
    for (const p of S) { const sp = p.mal; if (--p.al > 0) { (p.ov ||= {})[sp] = p.al; continue; } (p.po ||= []).push(sp); if (p.ov) delete p.ov[sp]; p.act = 0; p.mal = 0; ut.push([p.n, `kan nu spela som ${PN[sp].toLowerCase()}`, {}]); }
    const kvar = S.filter(p => p.act); for (const p of kvar) p.act = 0; const r = bas11.actTick(); for (const p of kvar) p.act = 'plan'; return [...ut, ...r];
  }
});
