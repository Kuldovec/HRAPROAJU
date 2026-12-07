const gameEls = {
  difficultyBlock: document.getElementById('difficultyBlock'),
  difficultyPill: document.getElementById('difficultyPill'),
  difficultyTierName: document.getElementById('difficultyTierName'),
  flamesMeter: document.getElementById('flamesMeter'),
  riddleText: document.getElementById('riddleText'),
  answerInput: document.getElementById('answerInput'),
  submitBtn: document.getElementById('submitBtn'),
  feedbackBox: document.getElementById('feedbackBox'),
  winSummaryBox: document.getElementById('winSummaryBox'),
  winSummaryAnswer: document.getElementById('winSummaryAnswer'),
  winMetricAttempt: document.getElementById('winMetricAttempt'),
  winMetricRank: document.getElementById('winMetricRank'),
  winMetricTotal: document.getElementById('winMetricTotal'),
  winSummaryExp: document.getElementById('winSummaryExp'),
  historyWrap: document.getElementById('historyWrap'),
  guessHistory: document.getElementById('guessHistory'),
  countdownBox: document.getElementById('countdownBox'),
  winModal: document.getElementById('winModal'),
  closeWinModalBtn: document.getElementById('closeWinModalBtn'),
  winModalTitle: document.getElementById('winModalTitle'),
  winModalEval: document.getElementById('winModalEval'),
  winModalExplanation: document.getElementById('winModalExplanation')
};

const TEMP_SCALE_STEPS = [
  { key: 'ice',       emoji: '🧊' },
  { key: 'snowflake', emoji: '❄️' },
  { key: 'water',     emoji: '💧' },
  { key: 'sunlet',    emoji: '🌤️' },
  { key: 'sun',       emoji: '☀️' },
  { key: 'fire',      emoji: '🔥' },
  { key: 'volcano',   emoji: '🌋' }
];

const TEMP_EMOJI_MAP = {
  ice: '🧊',
  snowflake: '❄️',
  water: '💧',
  sunlet: '🌤️',
  sun: '☀️',
  fire: '🔥',
  volcano: '🌋',
  win: '🎉'
};

const STATUS_DEFAULT_PCT = {
  ice: 8,
  snowflake: 22,
  water: 38,
  sunlet: 56,
  sun: 72,
  fire: 85,
  volcano: 95,
  win: 100
};

function buildFeedbackParticlesHtml(status) {
  if (status === 'ice') {
    return `
      <div class="fb-particle-layer">
        <span class="fb-particle ice-floe">🧊</span>
        <span class="fb-particle ice-floe">🧊</span>
        <span class="fb-particle ice-floe">🧊</span>
      </div>`;
  }
  if (status === 'snowflake') {
    return `
      <div class="fb-particle-layer">
        <span class="fb-particle snow-flake">❄️</span>
        <span class="fb-particle snow-flake">❄️</span>
        <span class="fb-particle snow-flake">❄️</span>
        <span class="fb-particle snow-flake">❄️</span>
      </div>`;
  }
  if (status === 'water') {
    return `<div class="fb-particle-layer"><div class="fb-particle water-wave"></div></div>`;
  }
  if (status === 'sunlet' || status === 'sun') {
    return `<div class="fb-particle-layer"><div class="fb-particle sun-beam"></div></div>`;
  }
  if (status === 'fire' || status === 'volcano') {
    return `
      <div class="fb-particle-layer">
        <span class="fb-particle fire-spark"></span>
        <span class="fb-particle fire-spark"></span>
        <span class="fb-particle fire-spark"></span>
        <span class="fb-particle fire-spark"></span>
      </div>`;
  }
  return '';
}

function buildRowParticlesHtml(status) {
  if (status === 'ice') {
    return `
      <div class="row-fx-layer">
        <span class="row-fx-item r-ice">🧊</span>
        <span class="row-fx-item r-ice">🧊</span>
      </div>`;
  }
  if (status === 'snowflake') {
    return `
      <div class="row-fx-layer">
        <span class="row-fx-item r-snow">❄️</span>
        <span class="row-fx-item r-snow">❄️</span>
      </div>`;
  }
  if (status === 'water') {
    return `<div class="row-fx-layer"><div class="row-fx-item r-water"></div></div>`;
  }
  if (status === 'sunlet' || status === 'sun' || status === 'win') {
    return `<div class="row-fx-layer"><div class="row-fx-item r-sun"></div></div>`;
  }
  if (status === 'fire' || status === 'volcano') {
    return `
      <div class="row-fx-layer">
        <span class="row-fx-item r-spark"></span>
        <span class="row-fx-item r-spark"></span>
        <span class="row-fx-item r-spark"></span>
      </div>`;
  }
  return '';
}

function renderFeedbackCard(status, percent, attemptNum, specialEgg) {
  const heroEmoji = TEMP_EMOJI_MAP[status] || '🧊';
  const safePct = Math.max(0, Math.min(100, Number(percent) || 0));
  const activeIdx = TEMP_SCALE_STEPS.findIndex(s => s.key === status);

  const meterHtml = TEMP_SCALE_STEPS.map((step, idx) => {
    let cls = 'off';
    if (idx < activeIdx) cls = 'passed';
    else if (idx === activeIdx) cls = 'current';
    return `<div class="temp-step ${cls}">${step.emoji}</div>`;
  }).join('');

  const eggHtml = specialEgg
    ? `<div class="easter-egg-callout ${specialEgg.tone}">${escapeHtml(specialEgg.text)}</div>`
    : '';

  gameEls.feedbackBox.style.display = 'block';
  gameEls.feedbackBox.className = `feedback ${status}`;
  gameEls.feedbackBox.innerHTML = `
    ${buildFeedbackParticlesHtml(status)}
    <div class="fb-content-z">
      <div class="fb-top-row">
        <div class="fb-hero-left">
          <span class="fb-hero-emoji">${heroEmoji}</span>
          <span class="fb-percent-big">${safePct} %</span>
        </div>
        <span class="fb-attempt-pill">Pokus č. ${attemptNum}</span>
      </div>

      <div class="similarity-bar-wrap">
        <div class="similarity-bar-track">
          <div class="similarity-bar-fill" style="width: ${safePct}%;"></div>
        </div>
        <div class="similarity-scale-labels">
          <span>0 %</span>
          <span>50 %</span>
          <span>100 %</span>
        </div>
      </div>

      <div class="temp-meter-track">${meterHtml}</div>
      ${eggHtml}
    </div>
  `;
}

function renderDifficulty(rawScore) {
  const score = Math.min(10, Math.max(0, Number.isFinite(Number(rawScore)) ? Math.round(Number(rawScore)) : 5));
  gameEls.difficultyPill.textContent = `${score} / 10`;

  let tierLabel = 'Střední výzva';
  if (score <= 2) tierLabel = 'Zahřívací rozcvička';
  else if (score <= 4) tierLabel = 'Lehčí oříšek';
  else if (score <= 6) tierLabel = 'Střední výzva';
  else if (score <= 8) tierLabel = 'Těžký chyták';
  else tierLabel = 'Mistrovská úroveň';

  gameEls.difficultyTierName.textContent = tierLabel;

  let flamesHtml = '';
  for (let i = 1; i <= 10; i++) {
    const stateClass = i <= score ? 'on' : 'off';
    flamesHtml += `<div class="flame-slot ${stateClass}">🔥</div>`;
  }
  gameEls.flamesMeter.innerHTML = flamesHtml;
  gameEls.difficultyBlock.style.display = 'block';
}

function isMathRiddle(riddle) {
  const ans = (riddle.answers || []).join(' ');
  const txt = `${riddle.text || ''} ${ans}`;
  return /\d/.test(ans) || /(kolik|cislo|cislice|lich|sud|procent|rychlost|rovnice|matemat|soucet|nasob)/i.test(txt);
}

function incrementBadge(key) {
  const cur = state.badges[key];
  let count = 0;
  if (typeof cur === 'number') count = cur;
  else if (cur && typeof cur === 'object') count = Number(cur.count || 1);
  else if (typeof cur === 'string' && cur.length > 0) count = 1;

  state.badges[key] = {
    count: count + 1,
    lastDate: formatCzechDate(todayDateKey)
  };
}

function evaluateAndUnlockBadges(riddle, attempts) {
  if (state.streak > 0 && state.streak % 7 === 0) incrementBadge('streak_7');
  if (state.streak > 0 && state.streak % 365 === 0) incrementBadge('streak_365');

  if (attempts === 1) {
    incrementBadge('first_try');
  } else if (attempts >= 2 && attempts <= 5) {
    incrementBadge('sharp_shooter');
  }

  if (state.solvedCount >= 5 && (state.totalWinGuesses / state.solvedCount) < 2.0) {
    const cur = state.badges['speedster'];
    if (!cur) incrementBadge('speedster');
  }

  const diff = Number(riddle.difficulty || 5);
  if (diff >= 9) {
    if (isMathRiddle(riddle)) incrementBadge('hard_math');
    else incrementBadge('hard_riddle');
  }
}

function renderGuessHistory() {
  if (!state.todayGuesses || state.todayGuesses.length === 0) {
    gameEls.historyWrap.style.display = 'none';
    return;
  }

  gameEls.historyWrap.style.display = 'block';
  gameEls.guessHistory.innerHTML = '';

  const enriched = state.todayGuesses.map((item, idx) => ({
    ...item,
    attemptNum: item.attemptNum || (idx + 1),
    percent: typeof item.percent === 'number' ? item.percent : (STATUS_DEFAULT_PCT[item.status] || 10)
  }));

  const sortedByCloseness = [...enriched].sort((a, b) => b.percent - a.percent || b.attemptNum - a.attemptNum);

  sortedByCloseness.forEach((item) => {
    const emojiOnly = TEMP_EMOJI_MAP[item.status] || '🧊';
    const isLatest = item.attemptNum === state.todayAttempts;
    const row = document.createElement('div');
    row.className = `history-item st-${item.status} ${isLatest ? 'latest-guess' : ''}`;
    row.innerHTML = `
      <div class="history-bar-bg ${item.status}" style="width: ${item.percent}%;"></div>
      ${buildRowParticlesHtml(item.status)}
      <div class="history-left">
        <span class="history-attempt-badge">#${item.attemptNum}</span>
        <span class="history-text">${escapeHtml(item.text)}</span>
      </div>
      <div class="history-right">
        <span class="history-pct">${item.percent} %</span>
        <span class="history-tag ${item.status}">${emojiOnly}</span>
      </div>
    `;
    gameEls.guessHistory.appendChild(row);
  });
}

function updateCountdown() {
  const now = new Date();
  const pragueNow = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Prague' }));
  const tomorrowPrague = new Date(pragueNow.getFullYear(), pragueNow.getMonth(), pragueNow.getDate() + 1);
  const diff = tomorrowPrague - pragueNow;

  const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
  const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
  gameEls.countdownBox.innerHTML = `Další hádanka za <strong>${h}:${m}:${s}</strong>`;
}

function updateWinSummaryStats() {
  if (!state.todaySolved || !currentDailyRiddle) return;

  const mainAnswer = Array.isArray(currentDailyRiddle.answers) && currentDailyRiddle.answers.length > 0
    ? currentDailyRiddle.answers[0]
    : '—';

  const solvers = allPlayersCache
    .filter(p => p.todayDate === todayDateKey && p.todaySolved && p.todayAttempts > 0)
    .sort((a, b) => a.todayAttempts - b.todayAttempts || (a.todaySolvedAt || 0) - (b.todaySolvedAt || 0));

  const myIndex = solvers.findIndex(p => p.isMe);
  const rankText = myIndex !== -1 ? `${myIndex + 1}. místo` : '1. místo';
  const totalCount = Math.max(1, solvers.length);
  const totalLabel = totalCount === 1 ? '1 hráč' : (totalCount < 5 ? `${totalCount} hráči` : `${totalCount} hráčů`);

  gameEls.winSummaryAnswer.textContent = mainAnswer;
  gameEls.winMetricAttempt.textContent = `${state.todayAttempts}. pokus`;
  gameEls.winMetricRank.textContent = rankText;
  gameEls.winMetricTotal.textContent = totalLabel;
  gameEls.winSummaryExp.textContent = currentDailyRiddle.explanation || '';
}

function openWinPopup(attempts, explanation) {
  const specialWinMsg = typeof getSpecialWinComment === 'function'
    ? getSpecialWinComment(attempts, currentDailyRiddle ? currentDailyRiddle.difficulty : 5)
    : null;

  let evalText = `Dnešní hádanku jsi pokořil na ${attempts}. pokus.`;
  if (specialWinMsg) {
    evalText = `${specialWinMsg} (${attempts}. pokus)`;
  } else if (attempts === 1) {
    evalText = 'Neuvěřitelné! Trefa hned na 1. pokus – čistá genialita.';
  } else if (attempts <= 3) {
    evalText = `Skvělý postřeh! Uhádnuto na ${attempts}. pokus.`;
  }

  gameEls.winModalTitle.textContent = attempts >= 60 ? 'No konečně!' : (attempts === 1 ? 'Brilantní trefa!' : 'Gratulujeme!');
  gameEls.winModalEval.textContent = evalText;
  gameEls.winModalExplanation.textContent = explanation || '';
  gameEls.winModal.style.display = 'flex';
}

let countdownIntervalStarted = false;

function lockGame() {
  gameEls.answerInput.disabled = true;
  gameEls.submitBtn.disabled = true;
  gameEls.feedbackBox.style.display = 'none';
  gameEls.winSummaryBox.style.display = 'block';
  updateWinSummaryStats();

  gameEls.countdownBox.style.display = 'block';
  updateCountdown();
  if (!countdownIntervalStarted) {
    countdownIntervalStarted = true;
    setInterval(updateCountdown, 1000);
  }
}

async function submitAnswer() {
  if (state.todaySolved || !currentDailyRiddle || systemConfig.maintenance) return;
  const rawVal = gameEls.answerInput.value.trim();
  const normVal = normalizeText(rawVal);
  if (!normVal) return;

  const existingGuess = state.todayGuesses.find(g => normalizeText(g.text) === normVal);
  if (existingGuess) {
    const pct = typeof existingGuess.percent === 'number'
      ? existingGuess.percent
      : (STATUS_DEFAULT_PCT[existingGuess.status] || 15);
    renderFeedbackCard(existingGuess.status, pct, state.todayAttempts, {
      tone: 'sarcasm',
      text: '🔄 Tenhle tip už máš dole v seznamu, zkus jiné slovo!'
    });
    gameEls.answerInput.select();
    return;
  }

  const evalObj = evaluateGuess(rawVal, currentDailyRiddle);
  const result = evalObj.status;
  const percent = evalObj.percent;

  state.todayAttempts++;
  state.todayGuesses.push({
    text: rawVal,
    status: result,
    percent,
    attemptNum: state.todayAttempts
  });

  if (result === 'win') {
    state.streak += 1;
    state.solvedCount += 1;
    state.totalWinGuesses += state.todayAttempts;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;
    state.lastSolvedDate = todayDateKey;
    state.todaySolved = true;
    state.todaySolvedAt = Date.now();
    if (!state.solvedDates.includes(todayDateKey)) state.solvedDates.push(todayDateKey);

    evaluateAndUnlockBadges(currentDailyRiddle, state.todayAttempts);
    saveState();

    renderGuessHistory();
    lockGame();
    openWinPopup(state.todayAttempts, currentDailyRiddle.explanation);
    renderProfile();
    await syncPlayerToLive();
    await refreshAllPlayers();
  } else {
    const specialEgg = typeof getSpecialGuessComment === 'function'
      ? getSpecialGuessComment(result)
      : null;

    saveState();
    renderGuessHistory();
    renderProfile();
    renderFeedbackCard(result, percent, state.todayAttempts, specialEgg);

    gameEls.answerInput.value = '';
    gameEls.answerInput.focus();
  }
}

function initGameEvents() {
  gameEls.submitBtn.addEventListener('click', submitAnswer);
  gameEls.answerInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitAnswer();
  });

  gameEls.closeWinModalBtn.addEventListener('click', () => {
    gameEls.winModal.style.display = 'none';
  });
  gameEls.winModal.addEventListener('click', (e) => {
    if (e.target === gameEls.winModal) gameEls.winModal.style.display = 'none';
  });
}