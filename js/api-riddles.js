async function loadTodayRiddle() {
  const pool = typeof getRiddlePoolForArchive === 'function' ? getRiddlePoolForArchive() : [];
  const usedTexts = new Set();

  if (typeof getArchiveRiddleTexts === 'function') {
    getArchiveRiddleTexts().forEach(t => usedTexts.add(t));
  }

  let candidate = null;

  if (FIREBASE_DB_URL) {
    const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
    try {
      const res = await fetch(`${cleanUrl}/daily_riddles/${todayDateKey}.json`);
      const data = await res.json();
      if (data && data.text) {
        candidate = data;
      }
    } catch (err) {
      console.warn('Chyba načítání dnešní hádanky z DB:', err);
    }
  }

  if (candidate && candidate.text) {
    const cleanCandidate = candidate.text.trim();
    const isAlreadySeen = usedTexts.has(cleanCandidate) ||
      /mám města, ale žádné domy/i.test(cleanCandidate) ||
      /když mě pojmenuješ, okamžitě mě zničíš/i.test(cleanCandidate);

    if (!isAlreadySeen) {
      currentDailyRiddle = candidate;
      return currentDailyRiddle;
    }
  }

  // Vybereme novou hádanku ze seznamu, která ještě nebyla
  if (typeof pickFreshDailyRiddle === 'function') {
    currentDailyRiddle = pickFreshDailyRiddle(candidate);
  } else {
    const fresh = pool.find(r => r && r.text && !usedTexts.has(r.text.trim()));
    currentDailyRiddle = fresh || getFallbackUniqueRiddle([...usedTexts], todayDateKey);
  }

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

  if (currentDailyRiddle && currentDailyRiddle.text && !byDate[todayDateKey]) {
    byDate[todayDateKey] = { dateKey: todayDateKey, ...currentDailyRiddle };
  }

  return Object.values(byDate).sort((a, b) => b.dateKey.localeCompare(a.dateKey));
}