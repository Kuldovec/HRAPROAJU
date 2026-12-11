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

if (typeof getPragueDateKey !== 'function') {
  window.getPragueDateKey = function (offsetDays = 0) {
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
  };
}

if (typeof formatCzechDate !== 'function') {
  window.formatCzechDate = function (dateKey) {
    if (!dateKey || typeof dateKey !== 'string') return '';
    const parts = dateKey.split('-');
    if (parts.length !== 3) return dateKey;
    return `${Number(parts[2])}. ${Number(parts[1])}. ${parts[0]}`;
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

function getCurrentRiddleKey() {
  const riddleText = (typeof currentDailyRiddle !== 'undefined' && currentDailyRiddle && currentDailyRiddle.text)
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

function saveState() {
  state.todayDate = todayDateKey;
  state.todayHints = Array.isArray(state.todayHintsList) ? state.todayHintsList.length : 0;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    syncHintsWithCurrentRiddle();
  });
}