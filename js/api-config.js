async function loadSystemConfig() {
  const localFallback = JSON.parse(localStorage.getItem('pismeno_sys_cfg') || 'null') || {
    maintenance: false,
    bannerText: ''
  };

  if (!FIREBASE_DB_URL) return localFallback;

  try {
    const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
    const res = await fetch(`${cleanUrl}/system_config.json`);
    const data = await res.json();
    if (data && typeof data === 'object') {
      const cfg = {
        maintenance: Boolean(data.maintenance),
        bannerText: String(data.bannerText || '')
      };
      localStorage.setItem('pismeno_sys_cfg', JSON.stringify(cfg));
      return cfg;
    }
  } catch (err) {
    console.warn('Chyba načítání systémového nastavení:', err);
  }
  return localFallback;
}

async function saveSystemConfig(cfg) {
  localStorage.setItem('pismeno_sys_cfg', JSON.stringify(cfg));
  if (!FIREBASE_DB_URL) return;

  try {
    const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
    await fetch(`${cleanUrl}/system_config.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        maintenance: Boolean(cfg.maintenance),
        bannerText: String(cfg.bannerText || ''),
        updatedAt: Date.now()
      })
    });
  } catch (err) {
    console.warn('Chyba ukládání systémového nastavení:', err);
  }
}