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

async function registerNewPlayer(nick, password) {
  const cleanNick = nick.trim();
  const id = nickToPlayerId(cleanNick);
  if (id === 'nick_') throw new Error('Zadej platnou přezdívku.');

  const pwHash = await hashPassword(password);
  const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');

  const checkRes = await fetch(`${cleanUrl}/players/${encodeURIComponent(id)}.json`);
  const existing = await checkRes.json();
  if (existing && existing.name) {
    throw new Error('Tahle přezdívka už je obsazená. Zvol jinou nebo se přihlas.');
  }

  state.playerId = id;
  state.nickname = cleanNick;
  state.passwordHash = pwHash;
  state.registered = true;
  state.streak = 0;
  state.bestStreak = 0;
  state.solvedCount = 0;
  state.totalWinGuesses = 0;
  state.solvedDates = [];
  state.favoriteRiddles = {};
  state.badges = {};
  state.todaySolved = false;
  state.todayAttempts = 0;
  state.todayGuesses = [];
  state.todaySolvedAt = null;

  saveState();
  await syncPlayerToLive();
}

async function loginExistingPlayer(nick, password) {
  const cleanNick = nick.trim();
  const id = nickToPlayerId(cleanNick);
  const pwHash = await hashPassword(password);
  const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');

  const res = await fetch(`${cleanUrl}/players/${encodeURIComponent(id)}.json`);
  const existing = await res.json();

  if (!existing || !existing.name) {
    throw new Error('Účet s touto přezdívkou neexistuje. Klikni dole na Registrace.');
  }

  if (existing.passwordHash !== pwHash) {
    throw new Error('Nesprávné heslo.');
  }

  state.playerId = id;
  state.nickname = existing.name;
  state.passwordHash = pwHash;
  state.registered = true;
  state.streak = existing.streak || 0;
  state.bestStreak = existing.bestStreak || 0;
  state.solvedCount = existing.solvedCount || 0;
  state.totalWinGuesses = existing.totalWinGuesses || 0;
  state.solvedDates = Array.isArray(existing.solvedDates) ? existing.solvedDates : [];
  state.favoriteRiddles = (existing.favoriteRiddles && typeof existing.favoriteRiddles === 'object') ? existing.favoriteRiddles : {};
  state.badges = (existing.badges && typeof existing.badges === 'object') ? existing.badges : {};
  state.lastSolvedDate = existing.lastSolvedDate || null;

  if (existing.todayDate === todayDateKey) {
    state.todaySolved = Boolean(existing.todaySolved);
    state.todayAttempts = existing.todayAttempts || 0;
    state.todayGuesses = Array.isArray(existing.todayGuesses) ? existing.todayGuesses : [];
    state.todaySolvedAt = existing.todaySolvedAt || null;
  } else {
    state.todaySolved = false;
    state.todayAttempts = 0;
    state.todayGuesses = [];
    state.todaySolvedAt = null;
  }

  saveState();
  await syncPlayerToLive();
}

async function resetPlayerPasswordByAdmin(playerId, newTempPassword) {
  const pwHash = await hashPassword(newTempPassword);
  const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
  await fetch(`${cleanUrl}/players/${encodeURIComponent(playerId)}.json`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passwordHash: pwHash })
  });
}

async function deletePlayerByAdmin(playerId) {
  const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
  await fetch(`${cleanUrl}/players/${encodeURIComponent(playerId)}.json`, {
    method: 'DELETE'
  });
}

async function syncPlayerToLive() {
  if (!state.registered || !FIREBASE_DB_URL || !state.playerId) return;

  const payload = {
    name: state.nickname,
    passwordHash: state.passwordHash,
    streak: state.streak,
    bestStreak: state.bestStreak,
    solvedCount: state.solvedCount,
    totalWinGuesses: state.totalWinGuesses,
    solvedDates: state.solvedDates,
    favoriteRiddles: state.favoriteRiddles,
    badges: state.badges,
    lastSolvedDate: state.lastSolvedDate,
    todayDate: state.todayDate,
    todaySolved: state.todaySolved,
    todayAttempts: state.todayAttempts,
    todayGuesses: state.todayGuesses,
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
  if (!FIREBASE_DB_URL) return [];

  try {
    const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
    const res = await fetch(`${cleanUrl}/players.json`);
    const data = await res.json();
    if (!data) return [];

    return Object.entries(data)
      .filter(([, info]) => info && info.name)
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