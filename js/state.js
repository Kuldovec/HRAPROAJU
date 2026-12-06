let currentDailyRiddle = null;
let allPlayersCache = [];
let systemConfig = { maintenance: false, bannerText: '' };
let isAdminUnlocked = sessionStorage.getItem('pismeno_admin') === '1';

function nickToPlayerId(nick) {
  const clean = nick.trim().toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '_');
  return 'nick_' + clean;
}

async function hashPassword(password) {
  const msgUint8 = new TextEncoder().encode('pismeno_salt_' + String(password));
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
  playerId: '',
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
  todayGuesses: [],
  todaySolvedAt: null,
  usedComments: [],
  lastSpecialAttempt: 0,
  lastSpecialTone: ''
};

if (!Array.isArray(state.todayGuesses)) state.todayGuesses = [];
if (!Array.isArray(state.solvedDates)) state.solvedDates = [];
if (!Array.isArray(state.usedComments)) state.usedComments = [];
if (!state.badges || typeof state.badges !== 'object') state.badges = {};
if (!state.favoriteRiddles || typeof state.favoriteRiddles !== 'object') state.favoriteRiddles = {};

if (state.todayDate !== todayDateKey) {
  const yDate = new Date(Date.now() - 86400000);
  const yParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Prague',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(yDate);
  const yKey = `${yParts.find(p => p.type === 'year').value}-${yParts.find(p => p.type === 'month').value}-${yParts.find(p => p.type === 'day').value}`;

  if (state.lastSolvedDate !== yKey) state.streak = 0;
  state.todayDate = todayDateKey;
  state.todaySolved = false;
  state.todayAttempts = 0;
  state.todayGuesses = [];
  state.todaySolvedAt = null;
  state.usedComments = [];
  state.lastSpecialAttempt = 0;
  state.lastSpecialTone = '';
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getFallbackUniqueRiddle() {
  const numericDate = Number(todayDateKey.replace(/-/g, '')) || 1;
  const index = numericDate % RIDDLES.length;
  return RIDDLES[index];
}