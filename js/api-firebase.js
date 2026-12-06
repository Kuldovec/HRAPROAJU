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
  if (!FIREBASE_DB_URL) return [];
  try {
    const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
    const res = await fetch(`${cleanUrl}/daily_riddles.json`);
    const data = await res.json();
    if (!data || typeof data !== 'object') return [];

    return Object.entries(data)
      .map(([dateKey, item]) => ({ dateKey, ...item }))
      .filter(item => item && item.text && item.dateKey <= todayDateKey)
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  } catch (err) {
    console.warn('Chyba načítání historie hádanek:', err);
    return [];
  }
}

async function loginOrRegisterPlayer(name, email) {
  const cleanEmail = email.trim().toLowerCase();
  const id = emailToPlayerId(cleanEmail);
  state.playerId = id;
  state.email = cleanEmail;
  state.registered = true;

  if (FIREBASE_DB_URL) {
    const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
    try {
      const res = await fetch(`${cleanUrl}/players/${encodeURIComponent(id)}.json`);
      const existing = await res.json();
      if (existing && typeof existing === 'object') {
        state.nickname = name.trim() || existing.name || '';
        state.streak = Math.max(state.streak, existing.streak || 0);
        state.bestStreak = Math.max(state.bestStreak, existing.bestStreak || 0);
        state.solvedCount = Math.max(state.solvedCount, existing.solvedCount || 0);
        state.totalWinGuesses = Math.max(state.totalWinGuesses, existing.totalWinGuesses || 0);
        if (Array.isArray(existing.solvedDates)) {
          state.solvedDates = Array.from(new Set([...state.solvedDates, ...existing.solvedDates]));
        }
        if (existing.badges && typeof existing.badges === 'object') {
          state.badges = { ...existing.badges, ...state.badges };
        }
        if (existing.todayDate === todayDateKey && existing.todaySolved) {
          state.todaySolved = true;
          state.todayAttempts = existing.todayAttempts || state.todayAttempts;
          state.todaySolvedAt = existing.todaySolvedAt || state.todaySolvedAt;
        }
      } else {
        state.nickname = name.trim();
      }
    } catch (err) {
      state.nickname = name.trim();
    }
  } else {
    state.nickname = name.trim();
  }

  saveState();
  await syncPlayerToLive();
}

async function syncPlayerToLive() {
  if (!state.registered || !FIREBASE_DB_URL) return;

  const displayName = state.nickname.trim() || 'Hráč';
  const payload = {
    name: displayName,
    email: state.email,
    streak: state.streak,
    bestStreak: state.bestStreak,
    solvedCount: state.solvedCount,
    totalWinGuesses: state.totalWinGuesses,
    solvedDates: state.solvedDates,
    badges: state.badges,
    todayDate: state.todayDate,
    todaySolved: state.todaySolved,
    todayAttempts: state.todayAttempts,
    todaySolvedAt: state.todaySolvedAt || 0,
    updatedAt: Date.now()
  };

  try {
    const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
    await fetch(`${cleanUrl}/players/${encodeURIComponent(state.playerId)}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.warn('Chyba zápisu do LIVE žebříčku:', err);
  }
}

async function loadPlayersFromDB() {
  if (!FIREBASE_DB_URL) {
    if (!state.registered) return [];
    return [{
      id: state.playerId,
      name: state.nickname,
      email: state.email,
      streak: state.streak,
      bestStreak: state.bestStreak,
      solvedCount: state.solvedCount,
      todayDate: state.todayDate,
      todaySolved: state.todaySolved,
      todayAttempts: state.todayAttempts,
      todaySolvedAt: state.todaySolvedAt || 0,
      updatedAt: Date.now(),
      isMe: true
    }];
  }

  try {
    const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
    const res = await fetch(`${cleanUrl}/players.json`);
    const data = await res.json();
    if (!data) return [];

    return Object.entries(data)
      .filter(([, info]) => info && info.email)
      .map(([id, info]) => ({
        id,
        ...info,
        isMe: id === state.playerId
      }));
  } catch (err) {
    console.warn('Chyba načítání LIVE žebříčku:', err);
    return [];
  }
}