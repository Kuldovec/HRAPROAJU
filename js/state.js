function getPragueDateKey(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Prague',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(d);

  const y = parts.find(p => p.type === 'year').value;
  const m = parts.find(p => p.type === 'month').value;
  const day = parts.find(p => p.type === 'day').value;
  return `${y}-${m}-${day}`;
}

const todayDateKey = getPragueDateKey(0);
const yesterdayDateKey = getPragueDateKey(-1);

const defaultState = {
  playerId: null,
  nickname: '',
  passwordHash: '',
  registered: false,
  streak: 0,
  bestStreak: 0,
  solvedCount: 0,
  totalWinGuesses: 0,
  solvedDates: [],
  favoriteRiddles: {},
  badges: {},
  lastSolvedDate: null,
  todayDate: todayDateKey,
  todaySolved: false,
  todayAttempts: 0,
  todayHints: 0,
  todayHintsList: [],
  todayGuesses: [],
  todaySolvedAt: null
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultState };
    const parsed = JSON.parse(raw);

    // KONTROLA PŘERUŠENÍ ŠŇŮRY (jen pokud nehrál ani dnes ani včera)
    if (
      parsed.lastSolvedDate &&
      parsed.lastSolvedDate !== todayDateKey &&
      parsed.lastSolvedDate !== yesterdayDateKey
    ) {
      parsed.streak = 0;
    }

    // NOVÝ DEN -> VŽDY VYMAZAT VČEREJŠÍ TIPY I VČEREJŠÍ NÁPOVĚDY!
    if (parsed.todayDate !== todayDateKey) {
      parsed.todayDate = todayDateKey;
      parsed.todaySolved = false;
      parsed.todayAttempts = 0;
      parsed.todayHints = 0;
      parsed.todayHintsList = [];
      parsed.todayGuesses = [];
      parsed.todaySolvedAt = null;
    }

    if (!Array.isArray(parsed.solvedDates)) parsed.solvedDates = [];
    if (!parsed.favoriteRiddles || typeof parsed.favoriteRiddles !== 'object') parsed.favoriteRiddles = {};
    if (!parsed.badges || typeof parsed.badges !== 'object') parsed.badges = {};
    if (!Array.isArray(parsed.todayHintsList)) parsed.todayHintsList = [];
    parsed.todayHints = parsed.todayHintsList.length;

    return { ...defaultState, ...parsed };
  } catch {
    return { ...defaultState };
  }
}

let state = loadState();

function saveState() {
  state.todayDate = todayDateKey;
  state.todayHints = Array.isArray(state.todayHintsList) ? state.todayHintsList.length : 0;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}