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
  state.lastSolvedDate = null;
  state.todayDate = todayDateKey;
  state.todaySolved = false;
  state.todayAttempts = 0;
  state.todayHints = 0;
  state.todayHintsList = [];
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
  state.todayDate = todayDateKey;

  if (existing.todayDate === todayDateKey) {
    state.todaySolved = Boolean(existing.todaySolved);
    state.todayAttempts = existing.todayAttempts || 0;
    state.todayHintsList = Array.isArray(existing.todayHintsList) ? existing.todayHintsList : [];
    state.todayHints = state.todayHintsList.length;
    state.todayGuesses = Array.isArray(existing.todayGuesses) ? existing.todayGuesses : [];
    state.todaySolvedAt = existing.todaySolvedAt || null;
  } else {
    state.todaySolved = false;
    state.todayAttempts = 0;
    state.todayHints = 0;
    state.todayHintsList = [];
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

async function updatePlayerStreakByAdmin(playerId, newStreak) {
  const safeStreak = Math.max(0, Math.round(Number(newStreak) || 0));
  const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');

  const res = await fetch(`${cleanUrl}/players/${encodeURIComponent(playerId)}.json`);
  const existing = (await res.json()) || {};
  const newBest = Math.max(Number(existing.bestStreak || 0), safeStreak);

  await fetch(`${cleanUrl}/players/${encodeURIComponent(playerId)}.json`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      streak: safeStreak,
      bestStreak: newBest,
      adminStreakUpdatedAt: Date.now()
    })
  });

  if (playerId === state.playerId) {
    state.streak = safeStreak;
    state.bestStreak = newBest;
    saveState();
  }
}

async function deletePlayerByAdmin(playerId) {
  const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
  await fetch(`${cleanUrl}/players/${encodeURIComponent(playerId)}.json`, {
    method: 'DELETE'
  });
}

async function syncPlayerToLive() {
  if (!state.registered || !FIREBASE_DB_URL || !state.playerId) return;

  // Pokud admin změnil hráči šňůru v databázi, převezmeme ji před odesláním
  try {
    const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
    const checkRes = await fetch(`${cleanUrl}/players/${encodeURIComponent(state.playerId)}.json`);
    const remote = await checkRes.json();
    if (remote && typeof remote.streak === 'number') {
      if ((remote.adminStreakUpdatedAt || 0) > (state.lastLocalSyncAt || 0)) {
        state.streak = remote.streak;
        state.bestStreak = Math.max(state.bestStreak || 0, remote.bestStreak || remote.streak);
      }
    }
  } catch { /* ignorovat výpadek při čtení */ }

  state.todayDate = todayDateKey;
  state.todayHints = Array.isArray(state.todayHintsList) ? state.todayHintsList.length : 0;
  state.lastLocalSyncAt = Date.now();
  saveState();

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
    todayDate: todayDateKey,
    todaySolved: state.todaySolved,
    todayAttempts: state.todayAttempts,
    todayHints: state.todayHints,
    todayHintsList: state.todayHintsList,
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

    const meRemote = data[state.playerId];
    if (meRemote && typeof meRemote.streak === 'number') {
      if (meRemote.streak !== state.streak && (meRemote.adminStreakUpdatedAt || 0) > 0) {
        state.streak = meRemote.streak;
        state.bestStreak = Math.max(state.bestStreak || 0, meRemote.bestStreak || meRemote.streak);
        saveState();
      }
    }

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