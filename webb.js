// Bara i webbversionen: hemskärm, säkrare lagring och uppdateringar utan att spelaren behöver göra något.
{
  const S = window.__spel, minne = { las: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, skriv: (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { } } };
  navigator.storage?.persist?.().catch(() => { });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });

  // Tillbaka in i samma klubb efter en uppdatering
  const ater = minne.las('ater'); minne.skriv('ater', null);
  if (ater && S.root.s[ater]) { S.A.valj(ater); S.A.start(); }

  // Ny version? Vänta tills ingen match, ruta eller meny är öppen, spara och ladda om.
  let ny = null;
  const kolla = async () => { if (document.hidden || ny) return; try { const v = (await (await fetch('version.json?' + Date.now(), { cache: 'no-store' })).json()).v; if (v && v !== VER && minne.las('forsokt') !== v) ny = v; } catch { } };
  const byt = () => { if (!ny || S.upptagen || document.hidden) return; S.save(); minne.skriv('forsokt', ny); if (S.G.S) minne.skriv('ater', S.G.S.club); location.reload(); };
  kolla(); setInterval(kolla, 12e4); setInterval(byt, 2e3); addEventListener('visibilitychange', () => { if (!document.hidden) kolla(); });

  // Första besöket på telefon: tipsa om hemskärmen innan man börjar, eftersom appen där har sin egen sparning
  const ua = navigator.userAgent, ios = /iPhone|iPad/.test(ua), mob = ios || /Android/.test(ua), app = matchMedia('(display-mode: standalone)').matches || navigator.standalone, inb = /FBAN|FBAV|Instagram|Messenger|Snapchat|Line\//.test(ua);
  let fraga = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); fraga = e; });
  S.A.laggtill = async () => { S.A.stang(); if (fraga) { fraga.prompt(); fraga = null; } };
  if (mob && !app && !Object.keys(S.root.s).length) setTimeout(() => {
    if (S.G.S || S.upptagen) return; const m = document.getElementById('modal');
    m.innerHTML = '<div><h2>' + (inb ? 'Öppna i webbläsaren' : 'Lägg spelet på hemskärmen') + '</h2><p>' + (inb ? 'Här inne kan sparningen försvinna. Öppna menyn och välj att öppna sidan i ' + (ios ? 'Safari' : 'Chrome') + '.' : ios ? 'Tryck på dela-knappen i Safari och välj Lägg till på hemskärmen. Starta sedan alltid spelet därifrån, så ligger sparningen säkrast.' : 'Då startar det som en app och sparningen ligger säkrast.') + '</p><div class="stack">' + (fraga && !inb ? '<button class="btn pri w" data-a="laggtill">Lägg till</button><button class="btn lt w" data-a="stang">Inte nu</button>' : '<button class="btn pri w" data-a="stang">Jag förstår</button>') + '</div></div>'; m.hidden = false;
  }, 1500);
}
