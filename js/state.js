if (typeof nickToPlayerId !== 'function') {
  window.nickToPlayerId = function (nick) {
    const clean = String(nick || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '');
    return 'nick_' + clean;
  };
}

if (typeof hashPassword !== 'function') {
  window.hashPassword = async function (password) {
    const str = String(password || '');
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      const data = new TextEncoder().encode(str);
      const hashBuf = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hashBuf))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    }
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fnv_' + (h >>> 0).toString(16);
  };
}

if (typeof getFallbackRiddleForDate !== 'function') {
  window.getFallbackRiddleForDate = function (dateKey) {
    const list = (typeof FALLBACK_RIDDLES !== 'undefined' && Array.isArray(FALLBACK_RIDDLES)) ? FALLBACK_RIDDLES : [];
    if (list.length === 0) {
      return {
        text: 'Když mě pojmenuješ, okamžitě mě zničíš a přestanu existovat. Co jsem?',
        answers: ['ticho'],
        explanation: 'Jakmile vyslovíš slovo „ticho“, porušíš ho.',
        difficulty: 4
      };
    }
    let hash = 0;
    const str = String(dateKey || todayDateKey);
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    const idx = Math.abs(hash) % list.length;
    return list[idx];
  };
}

if (typeof getFallbackUniqueRiddle !== 'function') {
  window.getFallbackUniqueRiddle = function (usedTextsOrDates, dateKey) {
    const list = (typeof FALLBACK_RIDDLES !== 'undefined' && Array.isArray(FALLBACK_RIDDLES)) ? FALLBACK_RIDDLES : [];
    if (list.length === 0) {
      return getFallbackRiddleForDate(dateKey || todayDateKey);
    }
    const usedSet = new Set(Array.isArray(usedTextsOrDates) ? usedTextsOrDates : []);
    const unused = list.find(r => r && r.text && !usedSet.has(r.text));
    return unused || getFallbackRiddleForDate(dateKey || todayDateKey);
  };
}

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

    if (
      parsed.lastSolvedDate &&
      parsed.lastSolvedDate !== todayDateKey &&
      parsed.lastSolvedDate !== yesterdayDateKey
    ) {
      parsed.streak = 0;
    }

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