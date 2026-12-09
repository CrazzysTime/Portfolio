(() => {
  const KEY = 'cookie-consent-v1';
  const FONTS = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap';
  let fontLink = null;

  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  const save = (external) => {
    try { localStorage.setItem(KEY, JSON.stringify({ necessary: true, external, date: new Date().toISOString() })); } catch (e) {}
  };

  function loadFonts() {
    if (fontLink) return;
    fontLink = document.createElement('link');
    fontLink.rel = 'stylesheet';
    fontLink.href = FONTS;
    document.head.appendChild(fontLink);
  }

  function decide(external) {
    const before = read();
    save(external);
    if (external) loadFonts();
    else if (before && before.external) location.reload(); // visszavonás: a betöltött külső tartalom eltávolítása
  }

  function closeBanner() {
    const b = document.querySelector('.ck-banner');
    if (b) b.remove();
  }

  function showBanner(openSettings) {
    closeBanner();
    const current = read();
    const b = document.createElement('div');
    b.className = 'ck-banner';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'Süti és adatvédelmi beállítások');
    b.innerHTML = `
      <h2>🍪 Adatvédelmi beállítások</h2>
      <p>Az oldal működéséhez nem használunk követő sütiket. A betűtípusokat a Google Fonts szolgáltatásból töltjük be, ehhez a hozzájárulásodat kérjük. Részletek: <a href="adatkezeles.html">Adatkezelési tájékoztató</a>.</p>
      <div class="ck-panel${openSettings ? ' open' : ''}">
        <div class="ck-row"><div><strong>Szükséges</strong><span>A döntésed megjegyzése a böngésződben (localStorage). Mindig aktív.</span></div><input type="checkbox" checked disabled aria-label="Szükséges"></div>
        <div class="ck-row"><div><strong>Külső szolgáltatások</strong><span>Google Fonts betűtípusok (Google Ireland Limited). A látogatás IP-címe a Google-höz kerül.</span></div><input type="checkbox" id="ck-ext" ${current && current.external ? 'checked' : ''} aria-label="Külső szolgáltatások"></div>
      </div>
      <div class="ck-actions">
        <button class="ck-btn ck-btn-primary" data-a="all">Mindet elfogadom</button>
        <button class="ck-btn" data-a="none">Csak a szükségesek</button>
        <button class="ck-btn" data-a="settings">${openSettings ? 'Mentés' : 'Beállítások'}</button>
      </div>`;
    b.addEventListener('click', (e) => {
      const a = e.target.dataset && e.target.dataset.a;
      if (!a) return;
      if (a === 'all') { decide(true); closeBanner(); }
      else if (a === 'none') { decide(false); closeBanner(); }
      else if (a === 'settings') {
        const panel = b.querySelector('.ck-panel');
        if (panel.classList.contains('open')) { decide(b.querySelector('#ck-ext').checked); closeBanner(); }
        else { panel.classList.add('open'); e.target.textContent = 'Mentés'; }
      }
    });
    document.body.appendChild(b);
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-cookie-settings]')) showBanner(true);
  });

  const saved = read();
  if (saved) { if (saved.external) loadFonts(); }
  else document.addEventListener('DOMContentLoaded', () => showBanner(false));
})();
