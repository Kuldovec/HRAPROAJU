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
  const byDate = {};

  if (FIREBASE_DB_URL) {
    try {
      const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
      const res = await fetch(`${cleanUrl}/daily_riddles.json`);
      const data = await res.json();

      if (data && typeof data === 'object') {
        // Jednorázové vyčištění starých hádanek před dnešním resetem (7. 12. 2026), od teď se ukládají všechny normálně
        const resetCutoff = '2026-12-07';
        const deletePromises = [];

        Object.entries(data).forEach(([dateKey, item]) => {
          if (dateKey < resetCutoff) {
            deletePromises.push(
              fetch(`${cleanUrl}/daily_riddles/${encodeURIComponent(dateKey)}.json`, {
                method: 'DELETE'
              })
            );
          } else if (item && item.text && dateKey <= todayDateKey) {
            byDate[dateKey] = { dateKey, ...item };
          }
        });

        if (deletePromises.length > 0) {
          await Promise.allSettled(deletePromises);
        }
      }
    } catch (err) {
      console.warn('Chyba načítání historie hádanek:', err);
    }
  }

  // Aktuální dnešní hádanka se uloží a zobrazí vždy
  if (currentDailyRiddle && currentDailyRiddle.text && !byDate[todayDateKey]) {
    byDate[todayDateKey] = { dateKey: todayDateKey, ...currentDailyRiddle };
  }

  return Object.values(byDate).sort((a, b) => b.dateKey.localeCompare(a.dateKey));
}