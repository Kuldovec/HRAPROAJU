const STORAGE_KEY = 'pismeno_daily_v1';

// Výpočet dnešního klíče (YYYY-MM-DD) a pořadí dne
function getTodayInfo() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const dateKey = `${year}-${month}-${day}`;

  // Počet dnů od 1. 1. 2026 pro deterministický výběr denní hádanky
  const epoch = new Date(2026, 0, 1);
  const diffDays = Math.floor((new Date(year, now.getMonth(), now.getDate()) - epoch) / 86400000);
  const index = Math.abs(diffDays) % RIDDLES.length;

  return {
    dateKey,
    dayNumber: Math.max(1, diffDays + 1),
    riddle: RIDDLES[index]
  };
}

const today = getTodayInfo();

let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
  nickname: 'Hráč',
  score: 0,
  streak: 0,
  bestStreak: 0,
  solvedCount: 0,
  lastPlayedDate: null,
  todayStatus: null, // 'win' | 'lose'
  todayAttempts: 0
};

// Pokud je nový den, resetuj denní stav (a případně šňůru, pokud včera nevyhrál)
if (state.lastPlayedDate !== today.dateKey) {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

  if (state.lastPlayedDate !== yKey || state.todayStatus !== 'win') {
    state.streak = 0;
  }
  state.todayStatus = null;
  state.todayAttempts = 0;
}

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

// DOM prvky
const els = {
  dayLabel: document.getElementById('dayLabel'),
  riddleText: document.getElementById('riddleText'),
  answerInput: document.getElementById('answerInput'),
  submitBtn: document.getElementById('submitBtn'),
  giveUpBtn: document.getElementById('giveUpBtn'),
  giveupArea: document.getElementById('giveupArea'),
  feedbackBox: document.getElementById('feedbackBox'),
  countdownBox: document.getElementById('countdownBox'),
  nickInput: document.getElementById('nickInput'),
  saveNickBtn: document.getElementById('saveNickBtn'),
  statStreak: document.getElementById('statStreak'),
  statBestStreak: document.getElementById('statBestStreak'),
  statSolved: document.getElementById('statSolved'),
  statScore: document.getElementById('statScore'),
  leaderboardList: document.getElementById('leaderboardList')
};

// Inicializace dnešní hádanky
function initDailyGame() {
  els.dayLabel.textContent = `Hádanka #${today.dayNumber}`;
  els.riddleText.textContent = today.riddle.text;

  if (state.todayStatus === 'win') {
    lockGame(
      'win',
      `<strong>Správně! Dnešní hádanku máš vyřešenou.</strong><br>${today.riddle.explanation}`
    );
  } else if (state.todayStatus === 'lose') {
    lockGame(
      'reveal',
      `<strong>Správná odpověď: ${today.riddle.answers[0].toUpperCase()}</strong><br>${today.riddle.explanation}`
    );
  }
}

function submitAnswer() {
  if (state.todayStatus) return;

  const userVal = normalize(els.answerInput.value);
  if (!userVal) return;

  state.todayAttempts++;
  const r = today.riddle;

  const isCorrect = r.answers.some(ans => {
    const normAns = normalize(ans);
    return userVal === normAns || (userVal.length >= 4 && normAns.includes(userVal));
  });

  if (isCorrect) {
    const earned = Math.max(20, 100 - (state.todayAttempts - 1) * 15);
    state.score += earned;
    state.streak += 1;
    state.solvedCount += 1;
    if (state.streak > state.bestStreak) {
      state.bestStreak = state.streak;
    }
    state.lastPlayedDate = today.dateKey;
    state.todayStatus = 'win';
    saveState();

    lockGame(
      'win',
      `<strong>Přesně tak! (+${earned} bodů)</strong><br>${r.explanation}`
    );
    renderProfile();
    renderLeaderboard();
  } else {
    saveState();
    els.feedbackBox.style.display = 'block';
    els.feedbackBox.className = 'feedback wrong';
    els.feedbackBox.textContent = 'To není ono, zkus to znovu.';
    els.answerInput.select();
  }
}

function giveUp() {
  if (state.todayStatus) return;

  state.streak = 0;
  state.lastPlayedDate = today.dateKey;
  state.todayStatus = 'lose';
  saveState();

  const r = today.riddle;
  lockGame(
    'reveal',
    `<strong>Správná odpověď: ${r.answers[0].toUpperCase()}</strong><br>${r.explanation}`
  );
  renderProfile();
  renderLeaderboard();
}

function lockGame(type, htmlMessage) {
  els.answerInput.disabled = true;
  els.submitBtn.disabled = true;
  els.giveupArea.style.display = 'none';

  els.feedbackBox.style.display = 'block';
  els.feedbackBox.className = `feedback ${type}`;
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

// PROFIL HRÁČE
function renderProfile() {
  els.nickInput.value = state.nickname;
  els.statStreak.textContent = state.streak;
  els.statBestStreak.textContent = state.bestStreak;
  els.statSolved.textContent = state.solvedCount;
  els.statScore.textContent = state.score;
}

els.saveNickBtn.addEventListener('click', () => {
  const val = els.nickInput.value.trim();
  if (!val) return;
  state.nickname = val;
  saveState();
  renderLeaderboard();
  els.saveNickBtn.textContent = 'Uloženo ✓';
  setTimeout(() => {
    els.saveNickBtn.textContent = 'Uložit';
  }, 1500);
});

// ŽEBŘÍČEK
function renderLeaderboard() {
  const rivals = [
    { name: 'Matematik_CZ', streak: 14, score: 1320 },
    { name: 'Šifra314', streak: 9, score: 890 },
    { name: 'BystráHlava', streak: 6, score: 610 },
    { name: 'Kuba_L', streak: 3, score: 340 },
    { name: 'TerezaK', streak: 1, score: 180 }
  ];

  const allPlayers = [
    ...rivals,
    { name: state.nickname, streak: state.streak, score: state.score, isMe: true }
  ];

  allPlayers.sort((a, b) => b.streak - a.streak || b.score - a.score);

  els.leaderboardList.innerHTML = '';
  allPlayers.forEach((p, idx) => {
    const row = document.createElement('div');
    row.className = `lb-row ${p.isMe ? 'me' : ''} ${idx === 0 ? 'top-1' : ''}`;
    row.innerHTML = `
      <div class="lb-left">
        <span class="lb-rank">${idx + 1}.</span>
        <span class="lb-name">${p.name}${p.isMe ? ' (Ty)' : ''}</span>
      </div>
      <div class="lb-stats">
        <span>Šňůra: <strong>${p.streak}</strong></span>
        <span>Body: <strong>${p.score}</strong></span>
      </div>
    `;
    els.leaderboardList.appendChild(row);
  });
}

// PŘEPÍNÁNÍ SPODNÍCH ZÁLOŽEK
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

// UDÁLOSTI HRY
els.submitBtn.addEventListener('click', submitAnswer);
els.answerInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitAnswer();
});
els.giveUpBtn.addEventListener('click', giveUp);

// START
initDailyGame();
renderProfile();
renderLeaderboard();