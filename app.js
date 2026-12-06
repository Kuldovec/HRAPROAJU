let activeCategory = 'Vše';
let filteredRiddles = [...RIDDLES];
let currentIndex = 0;
let attempts = 0;
let hintsUsed = 0;
let roundOver = false;

const STORAGE_KEY = 'pismeno_state_v1';

let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
  score: 0,
  streak: 0,
  bestStreak: 0,
  solvedIds: []
};

// DOM prvky
const els = {
  score: document.getElementById('score'),
  streak: document.getElementById('streak'),
  bestStreak: document.getElementById('bestStreak'),
  solvedCount: document.getElementById('solvedCount'),
  totalCount: document.getElementById('totalCount'),
  category: document.getElementById('category'),
  attempts: document.getElementById('attempts'),
  riddleText: document.getElementById('riddleText'),
  hintsBox: document.getElementById('hintsBox'),
  hintsLeft: document.getElementById('hintsLeft'),
  answerInput: document.getElementById('answerInput'),
  submitBtn: document.getElementById('submitBtn'),
  hintBtn: document.getElementById('hintBtn'),
  giveUpBtn: document.getElementById('giveUpBtn'),
  nextBtn: document.getElementById('nextBtn'),
  feedbackBox: document.getElementById('feedbackBox'),
  filterBar: document.getElementById('filterBar')
};

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  updateStatsUI();
}

function updateStatsUI() {
  els.score.textContent = state.score;
  els.streak.textContent = state.streak;
  els.bestStreak.textContent = state.bestStreak;
  els.solvedCount.textContent = state.solvedIds.length;
  els.totalCount.textContent = RIDDLES.length;
}

function normalize(str) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, '')
    .trim();
}

function setCategory(cat, btn) {
  activeCategory = cat;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  filteredRiddles = cat === 'Vše'
    ? [...RIDDLES]
    : RIDDLES.filter(r => r.category === cat);

  const unsolvedIdx = filteredRiddles.findIndex(r => !state.solvedIds.includes(r.id));
  currentIndex = unsolvedIdx !== -1 ? unsolvedIdx : 0;
  loadRiddle();
}

function loadRiddle() {
  const r = filteredRiddles[currentIndex];
  attempts = 0;
  hintsUsed = 0;
  roundOver = false;

  const isAlreadySolved = state.solvedIds.includes(r.id);
  els.category.textContent = r.category + (isAlreadySolved ? ' ✓' : '');
  els.riddleText.textContent = r.text;
  els.attempts.textContent = '0';
  els.hintsBox.innerHTML = '';
  els.hintsLeft.textContent = r.hints.length;

  els.answerInput.value = '';
  els.answerInput.disabled = false;
  els.answerInput.focus();

  els.submitBtn.disabled = false;
  els.hintBtn.disabled = false;
  els.giveUpBtn.style.display = 'inline-block';
  els.nextBtn.style.display = 'none';

  els.feedbackBox.style.display = 'none';
  els.feedbackBox.className = 'feedback';
}

function showHint() {
  if (roundOver) return;
  const r = filteredRiddles[currentIndex];
  if (hintsUsed >= r.hints.length) return;

  const hintEl = document.createElement('div');
  hintEl.className = 'hint-item';
  hintEl.textContent = `💡 Nápověda ${hintsUsed + 1}: ${r.hints[hintsUsed]}`;
  els.hintsBox.appendChild(hintEl);

  hintsUsed++;
  const left = r.hints.length - hintsUsed;
  els.hintsLeft.textContent = left;
  if (left === 0) {
    els.hintBtn.disabled = true;
  }
}

function submitAnswer() {
  if (roundOver) return;
  const userVal = normalize(els.answerInput.value);
  if (!userVal) return;

  attempts++;
  els.attempts.textContent = attempts;

  const r = filteredRiddles[currentIndex];
  const isCorrect = r.answers.some(ans => {
    const normAns = normalize(ans);
    return userVal === normAns || (userVal.length >= 4 && normAns.includes(userVal));
  });

  els.feedbackBox.style.display = 'block';

  if (isCorrect) {
    roundOver = true;
    const isFirstSolve = !state.solvedIds.includes(r.id);
    const earned = isFirstSolve ? Math.max(10, 100 - (attempts - 1) * 15 - hintsUsed * 20) : 0;

    if (isFirstSolve) {
      state.score += earned;
      state.solvedIds.push(r.id);
    }
    state.streak++;
    if (state.streak > state.bestStreak) {
      state.bestStreak = state.streak;
    }
    saveState();

    els.feedbackBox.className = 'feedback win';
    const ptsText = isFirstSolve ? `(+${earned} bodů)` : '(již dříve vyřešeno)';
    els.feedbackBox.innerHTML = `<strong>Správně! ${ptsText}</strong><br>${r.explanation}`;
    finishRoundUI();
  } else {
    els.feedbackBox.className = 'feedback wrong';
    els.feedbackBox.innerHTML = `To není ono. Zkus to znovu nebo si vezmi nápovědu!`;
    els.answerInput.select();
  }
}

function giveUp() {
  if (roundOver) return;
  roundOver = true;
  state.streak = 0;
  saveState();

  const r = filteredRiddles[currentIndex];
  els.feedbackBox.style.display = 'block';
  els.feedbackBox.className = 'feedback reveal';
  els.feedbackBox.innerHTML = `<strong>Správná odpověď: ${r.answers[0].toUpperCase()}</strong><br>${r.explanation}`;
  finishRoundUI();
}

function finishRoundUI() {
  els.answerInput.disabled = true;
  els.submitBtn.disabled = true;
  els.hintBtn.disabled = true;
  els.giveUpBtn.style.display = 'none';
  els.nextBtn.style.display = 'inline-block';
}

function nextRiddle() {
  currentIndex = (currentIndex + 1) % filteredRiddles.length;
  loadRiddle();
}

// Propojení událostí (Event Listeners)
els.submitBtn.addEventListener('click', submitAnswer);
els.answerInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitAnswer();
});
els.hintBtn.addEventListener('click', showHint);
els.giveUpBtn.addEventListener('click', giveUp);
els.nextBtn.addEventListener('click', nextRiddle);

els.filterBar.addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;
  setCategory(btn.dataset.cat, btn);
});

// Start hry
updateStatsUI();
loadRiddle();