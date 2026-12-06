// Sem vlož URL své Firebase Realtime Database pro sdílený LIVE žebříček mezi všemi hráči:
// Příklad: 'https://tvoje-databaze-default-rtdb.europe-west1.firebasedatabase.app'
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

  return {
    dateKey,
    riddle: RIDDLES[index]
  };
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

// Reset při přechodu na nový den
if (state.todayDate !== today.dateKey) {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

  if (state.lastSolvedDate !== yKey) {
    state.streak = 0;
  }
  state.todayDate = today.dateKey;
  state.todaySolved = false;
  state.todayAttempts = 0;
  state.todaySolvedAt = null;
}

let currentLbMode = 'guesses'; // 'guesses' | 'streak'
let cachedPlayers = [];

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function normalize(str) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, '')
    .trim();
}

const els = {
  riddleText: document.getElementById('riddleText'),
  answerInput: document.getElementById('answerInput'),
  submitBtn: document.getElementById('submitBtn'),
  feedbackBox: document.getElementById('feedbackBox'),
  countdownBox: document.getElementById('countdownBox'),
  nickInput: document.getElementById('nickInput'),
  saveNickBtn: document.getElementById('saveNickBtn'),
  statStreak: document.getElementById('statStreak'),
  statTodayRank: document.getElementById('statTodayRank'),
  statBestStreak: document.getElementById('statBestStreak'),
  statTodayAttempts: document.getElementById('statTodayAttempts'),
  statAvgGuesses: document.getElementById('statAvgGuesses'),
  statSolved: document.getElementById('statSolved'),
  leaderboardList: document.getElementById('leaderboardList'),
  liveBadge: document.getElementById('liveBadge')
};

// Synchronizace reálného hráče do LIVE databáze
async function syncPlayerToLive() {
  const hasActivity = state.solvedCount > 0 || state.todaySolved || state.nickname.trim().length > 0;
  if (!hasActivity) return;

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

  if (FIREBASE_DB_URL) {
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
}

// Stažení hráčů z databáze a aktualizace pořadí
async function fetchPlayers() {
  let players = [];

  if (FIREBASE_DB_URL) {
    try {
      const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
      const res = await fetch(`${cleanUrl}/players.json`);
      const data = await res.json();
      if (data) {
        players = Object.entries(data).map(([id, info]) => ({
          id,
          ...info,
          isMe: id === state.playerId
        }));
      }
      els.liveBadge.style.opacity = '1';
    } catch (err) {
      console.warn('Chyba načítání LIVE žebříčku:', err);
    }
  }

  // Záložní lokální režim bez externí DB
  if (!FIREBASE_DB_URL) {
    const hasActivity = state.solvedCount > 0 || state.todaySolved;
    if (hasActivity) {
      players.push({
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
      });
    }
  }

  cachedPlayers = players;
  renderLeaderboard();
  updateTodayRankInProfile();
}

// Výpočet dnešního pořadí hráče ze všech dnešních řešitelů
function updateTodayRankInProfile() {
  const todaySolvers = cachedPlayers
    .filter(p => p.todayDate === today.dateKey && p.todaySolved)
    .sort((a, b) => a.todayAttempts - b.todayAttempts || (a.todaySolvedAt || 0) - (b.todaySolvedAt || 0));

  if (!state.todaySolved || todaySolvers.length === 0) {
    els.statTodayRank.textContent = '—';
    return;
  }

  const myIndex = todaySolvers.findIndex(p => p.isMe);
  if (myIndex !== -1) {
    els.statTodayRank.textContent = `${myIndex + 1}. z ${todaySolvers.length}`;
  } else {
    els.statTodayRank.textContent = '—';
  }
}

function renderLeaderboard() {
  els.leaderboardList.innerHTML = '';

  if (currentLbMode === 'guesses') {
    const list = cachedPlayers
      .filter(p => p.todayDate === today.dateKey && p.todaySolved && p.todayAttempts > 0)
      .sort((a, b) => a.todayAttempts - b.todayAttempts || (a.todaySolvedAt || 0) - (b.todaySolvedAt || 0));

    if (list.length === 0) {
      els.leaderboardList.innerHTML = `
        <div class="empty-lb">
          Dnes ještě nikdo neuhádl. Buď první a zapiš svůj výsledek!
        </div>
      `;
      return;
    }

    list.forEach((p, idx) => {
      const row = document.createElement('div');
      row.className = `lb-row ${p.isMe ? 'me' : ''} ${idx === 0 ? 'top-1' : ''}`;
      const attemptLabel = p.todayAttempts === 1 ? '1 tip' : (p.todayAttempts < 5 ? `${p.todayAttempts} tipy` : `${p.todayAttempts} tipů`);
      row.innerHTML = `
        <div class="lb-left">
          <span class="lb-rank">${idx + 1}.</span>
          <span class="lb-name">${escapeHtml(p.name)}${p.isMe ? ' (Ty)' : ''}</span>
        </div>
        <div class="lb-value">
          <strong>${attemptLabel}</strong>
        </div>
      `;
      els.leaderboardList.appendChild(row);
    });
  } else {
    const list = cachedPlayers
      .filter(p => (p.bestStreak || 0) > 0)
      .sort((a, b) => (b.bestStreak || 0) - (a.bestStreak || 0) || (b.streak || 0) - (a.streak || 0));

    if (list.length === 0) {
      els.leaderboardList.innerHTML = `
        <div class="empty-lb">
          Zatím tu není žádná vítězná šňůra. Vyřeš dnešní hádanku!
        </div>
      `;
      return;
    }

    list.forEach((p, idx) => {
      const row = document.createElement('div');
      row.className = `lb-row ${p.isMe ? 'me' : ''} ${idx === 0 ? 'top-1' : ''}`;
      const best = p.bestStreak || 0;
      const daysLabel = best === 1 ? '1 den' : (best < 5 ? `${best} dny` : `${best} dnů`);
      row.innerHTML = `
        <div class="lb-left">
          <span class="lb-rank">${idx + 1}.</span>
          <span class="lb-name">${escapeHtml(p.name)}${p.isMe ? ' (Ty)' : ''}</span>
        </div>
        <div class="lb-value">
          <strong>${daysLabel}</strong>
        </div>
      `;
      els.leaderboardList.appendChild(row);
    });
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"');
}

function initDailyGame() {
  els.riddleText.textContent = today.riddle.text;

  if (state.todaySolved) {
    lockGame(
      `<strong>Správně! Dnešní hádanku máš vyřešenou (${state.todayAttempts}. pokus).</strong><br>${today.riddle.explanation}`
    );
  }
}

async function submitAnswer() {
  if (state.todaySolved) return;

  const userVal = normalize(els.answerInput.value);
  if (!userVal) return;

  state.todayAttempts++;
  const r = today.riddle;

  const isCorrect = r.answers.some(ans => {
    const normAns = normalize(ans);
    return userVal === normAns || (userVal.length >= 4 && normAns.includes(userVal));
  });

  if (isCorrect) {
    state.streak += 1;
    state.solvedCount += 1;
    state.totalWinGuesses += state.todayAttempts;
    if (state.streak > state.bestStreak) {
      state.bestStreak = state.streak;
    }
    state.lastSolvedDate = today.dateKey;
    state.todaySolved = true;
    state.todaySolvedAt = Date.now();
    saveState();

    lockGame(
      `<strong>Přesně tak! Uhádnuto na ${state.todayAttempts}. pokus.</strong><br>${r.explanation}`
    );
    renderProfile();
    await syncPlayerToLive();
    await fetchPlayers();
  } else {
    saveState();
    renderProfile();
    els.feedbackBox.style.display = 'block';
    els.feedbackBox.className = 'feedback wrong';
    els.feedbackBox.textContent = `To není ono (pokus č. ${state.todayAttempts}), zkus to znovu.`;
    els.answerInput.select();
  }
}

function lockGame(htmlMessage) {
  els.answerInput.disabled = true;
  els.submitBtn.disabled = true;

  els.feedbackBox.style.display = 'block';
  els.feedbackBox.className = 'feedback win';
  els.feedbackBox.innerHTML = htmlMessage;

  els.countdownBox.style.display = 'block';
  updateCountdown();
  setInterval(updateCountdown, 1000);
}

function updateCountdown() {
  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const diff = tomorrow - now;

  const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
  const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');

  els.countdownBox.innerHTML = `Další hádanka za <strong>${h}:${m}:${s}</strong>`;
}

function renderProfile() {
  els.nickInput.value = state.nickname;
  els.statStreak.textContent = state.streak;
  els.statBestStreak.textContent = state.bestStreak;
  els.statTodayAttempts.textContent = state.todayAttempts;
  els.statSolved.textContent = state.solvedCount;

  if (state.solvedCount > 0 && state.totalWinGuesses > 0) {
    const avg = (state.totalWinGuesses / state.solvedCount).toFixed(1).replace('.', ',');
    els.statAvgGuesses.textContent = avg;
  } else {
    els.statAvgGuesses.textContent = '—';
  }
}

els.saveNickBtn.addEventListener('click', async () => {
  const val = els.nickInput.value.trim();
  if (!val) return;
  state.nickname = val;
  saveState();
  await syncPlayerToLive();
  await fetchPlayers();

  els.saveNickBtn.textContent = 'Uloženo ✓';
  setTimeout(() => {
    els.saveNickBtn.textContent = 'Uložit';
  }, 1500);
});

// Přepínání módů uvnitř žebříčku (Nejméně tipů vs Nejdelší šňůra)
document.querySelectorAll('.lb-tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.lb-tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentLbMode = btn.dataset.mode;
    renderLeaderboard();
  });
});

// Přepínání spodních záložek
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');

    if (btn.dataset.tab === 'tab-leaderboard' || btn.dataset.tab === 'tab-profile') {
      fetchPlayers();
    }
  });
});

els.submitBtn.addEventListener('click', submitAnswer);
els.answerInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitAnswer();
});

// START
initDailyGame();
renderProfile();
syncPlayerToLive().then(fetchPlayers);
setInterval(fetchPlayers, 10000);