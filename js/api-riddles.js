function getYesterdayDateKey() {
  const baseTime = new Date(`${todayDateKey}T12:00:00`).getTime();
  const yDate = new Date(baseTime - 86400000);
  const y = yDate.getFullYear();
  const m = String(yDate.getMonth() + 1).padStart(2, '0');
  const d = String(yDate.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function loadTodayRiddle() {
  if (FIREBASE_DB_URL) {
    const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
    try {
      const res = await fetch(`${cleanUrl}/daily_riddles/${todayDateKey}.json`);
      const data = await res.json();
      if (data && data.text) {
        currentDailyRiddle = data;
        return data;
      }

      const triggerRes = await fetch('/api/generate-daily');
      if (triggerRes.ok) {
        const triggered = await triggerRes.json();
        if (triggered.riddle && triggered.riddle.text) {
          currentDailyRiddle = triggered.riddle;
          return triggered.riddle;
        }
      }
    } catch (err) {
      console.warn('Chyba načítání serverové hádanky:', err);
    }
  }

  currentDailyRiddle = getFallbackUniqueRiddle();
  return currentDailyRiddle;
}

async function loadRiddleArchive() {
  const yesterdayKey = getYesterdayDateKey();
  const allowedKeys = [todayDateKey, yesterdayKey];
  const byDate = {};

  if (FIREBASE_DB_URL) {
    try {
      const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
      const res = await fetch(`${cleanUrl}/daily_riddles.json`);
      const data = await res.json();

      if (data && typeof data === 'object') {
        const deletePromises = [];

        Object.entries(data).forEach(([dateKey, item]) => {
          if (allowedKeys.includes(dateKey) && item && item.text) {
            byDate[dateKey] = { dateKey, ...item };
          } else if (dateKey < yesterdayKey) {
            // Automatické smazání starších hádanek z historie DB, aby se mohly znovu použít
            deletePromises.push(
              fetch(`${cleanUrl}/daily_riddles/${encodeURIComponent(dateKey)}.json`, {
                method: 'DELETE'
              })
            );
          }
        });

        if (deletePromises.length > 0) {
          await Promise.allSettled(deletePromises);
        }
      }
    } catch (err) {
      console.warn('Chyba načítání a čištění historie hádanek:', err);
    }
  }

  // Dnešní aktivní hádanka
  if (currentDailyRiddle && currentDailyRiddle.text && !byDate[todayDateKey]) {
    byDate[todayDateKey] = { dateKey: todayDateKey, ...currentDailyRiddle };
  }

  // Včerejší hádanka (pokud ještě nebyla v DB, doplní se z lokálního seznamu)
  if (!byDate[yesterdayKey] && Array.isArray(RIDDLES) && RIDDLES.length > 0) {
    const numDate = Number(yesterdayKey.replace(/-/g, '')) || 1;
    const yRiddle = RIDDLES[numDate % RIDDLES.length];
    if (yRiddle && yRiddle.text) {
      byDate[yesterdayKey] = { dateKey: yesterdayKey, ...yRiddle };
    }
  }

  return Object.values(byDate).sort((a, b) => b.dateKey.localeCompare(a.dateKey));
}