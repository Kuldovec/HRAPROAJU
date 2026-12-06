const FIREBASE_DB_URL = '';
const STORAGE_KEY = 'pismeno_daily_v3';

function getTodayInfo() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const dateKey = `${year}-${month}-${day}`;

  const epoch = new Date(2026, 0, 1);
  const diffDays = Math.floor((new Date(year, now.getMonth(), now.getDate()) - epoch) / 86400000);
  const index = Math.abs(diffDays) % RIDDLES.length;

  return { dateKey, riddle: RIDDLES[index] };
}

const today = getTodayInfo();

function generatePlayerId() {
  return 'plr_' + Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}

let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
  playerId: generatePlayerId(),
  nickname: '',
  streak: 0,
  bestStreak: 0,
  solvedCount: 0,
  totalWinGuesses: 0,
  lastSolvedDate: null,
  todayDate: today.dateKey,
  todaySolved: false,
  todayAttempts: 0,
  todaySolvedAt: null
};

if (!state.playerId) state.playerId = generatePlayerId();

if (state.todayDate !== today.dateKey) {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

  if (state.lastSolvedDate !== yKey) state.streak = 0;
  state.todayDate = today.dateKey;
  state.todaySolved = false;
  state.todayAttempts = 0;
  state.todaySolvedAt = null;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

async function syncPlayerToLive() {
  const hasActivity = state.solvedCount > 0 || state.todaySolved || state.nickname.trim().length > 0;
  if (!hasActivity || !FIREBASE_DB_URL) return;

  const displayName = state.nickname.trim() || `Hráč #${state.playerId.slice(-4).toUpperCase()}`;
  const payload = {
    name: displayName,
    streak: state.streak,
    bestStreak: state.bestStreak,
    solvedCount: state.solvedCount,
    todayDate: state.todayDate,
    todaySolved: state.todaySolved,
    todayAttempts: state.todayAttempts,
    todaySolvedAt: state.todaySolvedAt || 0,
    updatedAt: Date.now()
  };

  try {
    const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
    await fetch(`${cleanUrl}/players/${state.playerId}.json`, {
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
    const hasActivity = state.solvedCount > 0 || state.todaySolved;
    if (!hasActivity) return [];
    return [{
      id: state.playerId,
      name: state.nickname.trim() || `Hráč #${state.playerId.slice(-4).toUpperCase()}`,
      streak: state.streak,
      bestStreak: state.bestStreak,
      solvedCount: state.solvedCount,
      todayDate: state.todayDate,
      todaySolved: state.todaySolved,
      todayAttempts: state.todayAttempts,
      todaySolvedAt: state.todaySolvedAt || 0,
      isMe: true
    }];
  }

  try {
    const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
    const res = await fetch(`${cleanUrl}/players.json`);
    const data = await res.json();
    if (!data) return [];
    return Object.entries(data).map(([id, info]) => ({
      id,
      ...info,
      isMe: id === state.playerId
    }));
  } catch (err) {
    console.warn('Chyba načítání LIVE žebříčku:', err);
    return [];
  }
}