let currentDailyRiddle = null;
let allPlayersCache = [];
let systemConfig = { maintenance: false, bannerText: '' };

function nickToPlayerId(nick) {
  const clean = String(nick || '')
    .trim()
    .toLowerCase()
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

function formatCzechDate(dateKey) {
  if (!dateKey || typeof dateKey !== 'string') return '';
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${Number(parts[2])}. ${Number(parts[1])}. ${parts[0]}`;
}

const BUILTIN_ARCHIVE_FALLBACKS = [
  {
    text: 'Když mě pojmenuješ, okamžitě mě zničíš a přestanu existovat. Co jsem?',
    answers: ['ticho'],
    explanation: 'Jakmile vyslovíš slovo „ticho“, porušíš ho.'
  },
  {
    text: 'Čím víc toho bereš, tím víc toho zanecháváš za sebou. Co je to?',
    answers: ['kroky', 'stopy'],
    explanation: 'Když jdeš, zanecháváš za sebou kroky nebo stopy.'
  },
  {
    text: 'Mám města, ale žádné domy; mám hory, ale žádné stromy; mám vodu, ale žádné ryby. Co jsem?',
    answers: ['mapa'],
    explanation: 'Na mapě jsou zakreslená města, hory i řeky, ale ve skutečnosti tam nejsou.'
  },
  {
    text: 'Co jde pořád nahoru a nikdy nejde dolů?',
    answers: ['vek', 'věk'],
    explanation: 'Věk člověka jen roste.'
  },
  {
    text: 'Mám zuby, ale nikdy nejím; mám hlavu, ale nemám mozek. Co jsem?',
    answers: ['hřeben', 'hreben'],
    explanation: 'Hřeben má zuby a říká se mu hlava hřebenu.'
  },
  {
    text: 'Když mě postavíš do rohu, dokážu cestovat po celém světě. Co jsem?',
    answers: ['poštovní známka', 'postovni znamka', 'známka', 'znamka'],
    explanation: 'Poštovní známka se lepí do rohu obálky a putuje po světě.'
  },
  {
    text: 'Co má krk, ale nemá hlavu?',
    answers: ['láhev', 'lahev', 'flaška', 'flaska'],
    explanation: 'Láhev má hrdlo neboli krk, ale nemá hlavu.'
  },
  {
    text: 'Čím více mne sušíš, tím jsem mokřejší. Co jsem?',
    answers: ['ručník', 'rucnik', 'utěrka', 'uterka'],
    explanation: 'Ručník saje vodu, když jím něco sušíš.'
  }
];

function getRiddlePoolForArchive() {
  const external = (typeof FALLBACK_RIDDLES !== 'undefined' && Array.isArray(FALLBACK_RIDDLES))
    ? FALLBACK_RIDDLES.filter(r => r && r.text)
    : [];
  const merged = [...external];
  BUILTIN_ARCHIVE_FALLBACKS.forEach(item => {
    const exists = merged.some(m => m.text.trim().toLowerCase() === item.text.trim().toLowerCase());
    if (!exists) merged.push(item);
  });
  return merged;
}

function getFallbackRiddleForDate(dateKey) {
  const list = getRiddlePoolForArchive();
  let hash = 0;
  const str = String(dateKey || todayDateKey);
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  const idx = Math.abs(hash) % list.length;
  return list[idx];
}

function getFallbackUniqueRiddle(usedTextsOrDates, dateKey) {
  const list = getRiddlePoolForArchive();
  const usedSet = new Set(Array.isArray(usedTextsOrDates) ? usedTextsOrDates : []);
  const unused = list.find(r => r && r.text && !usedSet.has(r.text));
  return unused || getFallbackRiddleForDate(dateKey || todayDateKey);
}

function getCurrentRiddleKey() {
  const riddleText = (currentDailyRiddle && currentDailyRiddle.text)
    ? String(currentDailyRiddle.text).trim()
    : '';
  return `${todayDateKey}::${riddleText}`;
}

function clearActiveHintsUI() {
  state.todayHints = 0;
  state.todayHintsList = [];
  state.hints = [];

  document.querySelectorAll('.hint-item, .hint-card, .hint-box, .hints-list .hint').forEach(el => el.remove());

  const hintCountEl = document.getElementById('hintCount') || document.querySelector('[data-hint-count]');
  if (hintCountEl) hintCountEl.textContent = '0';

  const hintBtn = document.getElementById('hintBtn') || Array.from(document.querySelectorAll('button')).find(b => /nápověda/i.test(b.textContent || ''));
  if (hintBtn) {
    hintBtn.innerHTML = hintBtn.innerHTML.replace(/\(použito:\s*\d+\)/i, '(použito: 0)');
  }
}

function syncHintsWithCurrentRiddle() {
  const key = getCurrentRiddleKey();
  if (state.hintsRiddleKey && state.hintsRiddleKey !== key) {
    clearActiveHintsUI();
  }
  state.hintsRiddleKey = key;
  saveState();
}

const defaultState = {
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
  todayHints: 0,
  todayHintsList: [],
  hints: [],
  hintsRiddleKey: '',
  todayGuesses: [],
  todaySolvedAt: null,
  usedComments: [],
  lastSpecialAttempt: 0,
  lastSpecialTone: ''
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultState };
    const parsed = JSON.parse(raw);

    const yestKey = getPragueDateKey(-1);
    if (
      parsed.lastSolvedDate &&
      parsed.lastSolvedDate !== todayDateKey &&
      parsed.lastSolvedDate !== yestKey
    ) {
      parsed.streak = 0;
    }

    if (parsed.todayDate !== todayDateKey) {
      parsed.todayDate = todayDateKey;
      parsed.todaySolved = false;
      parsed.todayAttempts = 0;
      parsed.todayHints = 0;
      parsed.todayHintsList = [];
      parsed.hints = [];
      parsed.hintsRiddleKey = '';
      parsed.todayGuesses = [];
      parsed.todaySolvedAt = null;
    }

    if (!Array.isArray(parsed.solvedDates)) parsed.solvedDates = [];
    if (!Array.isArray(parsed.todayGuesses)) parsed.todayGuesses = [];
    if (!Array.isArray(parsed.usedComments)) parsed.usedComments = [];
    if (!Array.isArray(parsed.hints)) parsed.hints = [];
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

const OFFLINE_PLAYERS_KEY = 'pismeno_offline_players_v1';

function saveOfflinePlayerBackup(playerObj) {
  if (!playerObj || !playerObj.playerId) return;
  try {
    const raw = localStorage.getItem(OFFLINE_PLAYERS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[playerObj.playerId] = {
      ...map[playerObj.playerId],
      ...playerObj,
      updatedAt: Date.now()
    };
    localStorage.setItem(OFFLINE_PLAYERS_KEY, JSON.stringify(map));
  } catch { /* ignorovat */ }
}

function getOfflinePlayersBackup() {
  try {
    const raw = localStorage.getItem(OFFLINE_PLAYERS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    return Object.values(map);
  } catch {
    return [];
  }
}

function saveState() {
  state.todayDate = todayDateKey;
  state.todayHints = Array.isArray(state.todayHintsList) ? state.todayHintsList.length : 0;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

  if (state && state.playerId && state.nickname) {
    saveOfflinePlayerBackup({
      playerId: state.playerId,
      nickname: state.nickname,
      passwordHash: state.passwordHash || '',
      streak: state.streak || 0,
      bestStreak: state.bestStreak || 0,
      solvedCount: state.solvedCount || 0,
      totalWinGuesses: state.totalWinGuesses || 0,
      solvedDates: state.solvedDates || [],
      favoriteRiddles: state.favoriteRiddles || {},
      badges: state.badges || {},
      lastSolvedDate: state.lastSolvedDate || null,
      todaySolved: !!state.todaySolved,
      todayAttempts: state.todayAttempts || 0,
      todayGuesses: state.todayGuesses || [],
      todaySolvedAt: state.todaySolvedAt || null
    });
  }
}

if (typeof loadPlayersFromDB === 'function') {
  const _origLoadPlayersFromDB = loadPlayersFromDB;
  loadPlayersFromDB = async function () {
    try {
      const remote = await _origLoadPlayersFromDB();
      if (Array.isArray(remote) && remote.length > 0) {
        remote.forEach(p => saveOfflinePlayerBackup(p));
        return remote;
      }
      return getOfflinePlayersBackup();
    } catch {
      return getOfflinePlayersBackup();
    }
  };
}

if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    syncHintsWithCurrentRiddle();
  });
}