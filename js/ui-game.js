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

const TEMP_META = {
  ice:       { badge: '🧊 Led',       msg: '🧊 Led – tohle je úplně mimo směr.' },
  snowflake: { badge: '❄️ Vločka',    msg: '❄️ Vločka – pořád tuhá zima, zkus jiný úhel.' },
  water:     { badge: '💧 Voda',      msg: '💧 Samá voda – už nemrzneš, ale cíl je daleko.' },
  sunlet:    { badge: '🌤️ Sluníčko',  msg: '🌤️ Sluníčko – už se trochu přibližuješ.' },
  sun:       { badge: '☀️ Slunce',    msg: '☀️ Slunce – horká stopa, jsi ve správném okruhu!' },
  fire:      { badge: '🔥 Oheň',      msg: '🔥 Oheň – přihořívá, jsi těsně u cíle!' },
  volcano:   { badge: '🌋 Sopka',     msg: '🌋 Sopka – doslova o vlásek od správné odpovědi!' },
  win:       { badge: '🎉 Správně',   msg: '🎉 Přesně tak!' }
};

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

function evaluateAndUnlockBadges(riddle, attempts) {
  const todayStr = formatCzechDate(todayDateKey);
  const unlock = (key) => {
    if (!state.badges[key]) state.badges[key] = todayStr;
  };

  if (state.bestStreak >= 7) unlock('streak_7');
  if (state.bestStreak >= 365) unlock('streak_365');
  if (attempts === 1) unlock('first_try');

  if (state.solvedCount >= 5 && (state.totalWinGuesses / state.solvedCount) < 2.0) {
    unlock('speedster');
  }

  const diff = Number(riddle.difficulty || 5);
  if (diff >= 9) {
    if (isMathRiddle(riddle)) {
      unlock('hard_math');
    } else {
      unlock('hard_riddle');
    }
  }
}

function renderGuessHistory() {
  if (!state.todayGuesses || state.todayGuesses.length === 0) {
    gameEls.historyWrap.style.display = 'none';
    return;
  }

  gameEls.historyWrap.style.display = 'block';
  gameEls.guessHistory.innerHTML = '';

  [...state.todayGuesses].reverse().forEach((item, idx) => {
    const num = state.todayGuesses.length - idx;
    const meta = TEMP_META[item.status] || TEMP_META.ice;
    const row = document.createElement('div');
    row.className = 'history-item';
    row.innerHTML = `
      <span class="history-text">${num}. ${escapeHtml(item.text)}</span>
      <span class="history-tag ${item.status}">${meta.badge}</span>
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

  const alreadyTried = state.todayGuesses.some(g => normalizeText(g.text) === normVal);
  if (alreadyTried) {
    gameEls.feedbackBox.style.display = 'block';
    gameEls.feedbackBox.className = 'feedback sunlet';
    gameEls.feedbackBox.textContent = '🌤️ Tenhle tip už máš dole v seznamu, zkus jiný!';
    gameEls.answerInput.select();
    return;
  }

  const result = evaluateGuess(rawVal, currentDailyRiddle);
  state.todayAttempts++;
  state.todayGuesses.push({ text: rawVal, status: result });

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
    const specialComment = typeof getSpecialGuessComment === 'function'
      ? getSpecialGuessComment(result, rawVal)
      : null;

    saveState();
    renderGuessHistory();
    renderProfile();

    const meta = TEMP_META[result] || TEMP_META.ice;
    const displayMsg = specialComment || meta.msg;

    gameEls.feedbackBox.style.display = 'block';
    gameEls.feedbackBox.className = `feedback ${result}`;
    gameEls.feedbackBox.textContent = `${displayMsg} (pokus č. ${state.todayAttempts})`;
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