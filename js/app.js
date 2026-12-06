let currentLbMode = 'guesses';
let cachedPlayers = [];
let systemConfig = { maintenance: false, bannerText: '' };
let isAdminUnlocked = sessionStorage.getItem('pismeno_admin') === '1';

const DEFAULT_SUBTITLE = 'Hádanky a matematické chytáky';

const els = {
  headerSubtitle: document.getElementById('headerSubtitle'),
  maintenanceView: document.getElementById('maintenanceView'),
  bottomNav: document.getElementById('bottomNav'),
  difficultyBlock: document.getElementById('difficultyBlock'),
  difficultyLabel: document.getElementById('difficultyLabel'),
  flamesMeter: document.getElementById('flamesMeter'),
  riddleText: document.getElementById('riddleText'),
  answerInput: document.getElementById('answerInput'),
  submitBtn: document.getElementById('submitBtn'),
  feedbackBox: document.getElementById('feedbackBox'),
  historyWrap: document.getElementById('historyWrap'),
  guessHistory: document.getElementById('guessHistory'),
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
  adminTriggerBtn: document.getElementById('adminTriggerBtn'),
  adminModal: document.getElementById('adminModal'),
  closeAdminBtn: document.getElementById('closeAdminBtn'),
  adminLoginStep: document.getElementById('adminLoginStep'),
  adminControlsStep: document.getElementById('adminControlsStep'),
  adminPassInput: document.getElementById('adminPassInput'),
  adminLoginBtn: document.getElementById('adminLoginBtn'),
  adminLoginErr: document.getElementById('adminLoginErr'),
  adminMaintToggle: document.getElementById('adminMaintToggle'),
  adminBannerInput: document.getElementById('adminBannerInput'),
  adminSaveBtn: document.getElementById('adminSaveBtn'),
  adminSaveOk: document.getElementById('adminSaveOk')
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"');
}

function applySystemConfig(cfg) {
  systemConfig = cfg;

  const customText = (cfg.bannerText || '').trim();
  if (customText) {
    els.headerSubtitle.textContent = customText;
    els.headerSubtitle.classList.add('custom-notice');
  } else {
    els.headerSubtitle.textContent = DEFAULT_SUBTITLE;
    els.headerSubtitle.classList.remove('custom-notice');
  }

  if (cfg.maintenance) {
    els.maintenanceView.style.display = 'block';
    els.bottomNav.style.display = 'none';
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  } else {
    els.maintenanceView.style.display = 'none';
    els.bottomNav.style.display = 'grid';
    const anyActive = document.querySelector('.tab-panel.active');
    if (!anyActive) {
      const activeNav = document.querySelector('.nav-btn.active');
      const targetTab = activeNav ? activeNav.dataset.tab : 'tab-game';
      document.getElementById(targetTab).classList.add('active');
    }
  }
}

function renderDifficulty(rawScore) {
  const score = Math.min(10, Math.max(0, Number.isFinite(Number(rawScore)) ? Math.round(Number(rawScore)) : 5));
  els.difficultyLabel.innerHTML = `Obtížnost <span>${score}/10</span>`;

  let flamesHtml = '';
  for (let i = 1; i <= 10; i++) {
    const stateClass = i <= score ? 'on' : 'off';
    flamesHtml += `<span class="flame-item ${stateClass}">🔥</span>`;
  }
  els.flamesMeter.innerHTML = flamesHtml;
  els.difficultyBlock.style.display = 'block';
}

function renderGuessHistory() {
  if (!state.todayGuesses || state.todayGuesses.length === 0) {
    els.historyWrap.style.display = 'none';
    return;
  }

  els.historyWrap.style.display = 'block';
  els.guessHistory.innerHTML = '';

  const labels = {
    win: 'Správně',
    close: 'Jsi blízko',
    wrong: 'Vedle'
  };

  [...state.todayGuesses].reverse().forEach((item, idx) => {
    const num = state.todayGuesses.length - idx;
    const row = document.createElement('div');
    row.className = 'history-item';
    row.innerHTML = `
      <span class="history-text">${num}. ${escapeHtml(item.text)}</span>
      <span class="history-tag ${item.status}">${labels[item.status] || 'Vedle'}</span>
    `;
    els.guessHistory.appendChild(row);
  });
}

async function fetchPlayers() {
  cachedPlayers = await loadPlayersFromDB();
  renderLeaderboard();
  updateTodayRankInProfile();
}

function updateTodayRankInProfile() {
  const todaySolvers = cachedPlayers
    .filter(p => p.todayDate === todayDateKey && p.todaySolved)
    .sort((a, b) => a.todayAttempts - b.todayAttempts || (a.todaySolvedAt || 0) - (b.todaySolvedAt || 0));

  if (!state.todaySolved || todaySolvers.length === 0) {
    els.statTodayRank.textContent = '—';
    return;
  }

  const myIndex = todaySolvers.findIndex(p => p.isMe);
  els.statTodayRank.textContent = myIndex !== -1 ? `${myIndex + 1}. z ${todaySolvers.length}` : '—';
}

function renderLeaderboard() {
  els.leaderboardList.innerHTML = '';

  const isGuesses = currentLbMode === 'guesses';
  const list = isGuesses
    ? cachedPlayers
        .filter(p => p.todayDate === todayDateKey && p.todaySolved && p.todayAttempts > 0)
        .sort((a, b) => a.todayAttempts - b.todayAttempts || (a.todaySolvedAt || 0) - (b.todaySolvedAt || 0))
    : cachedPlayers
        .filter(p => (p.bestStreak || 0) > 0)
        .sort((a, b) => (b.bestStreak || 0) - (a.bestStreak || 0) || (b.streak || 0) - (a.streak || 0));

  if (list.length === 0) {
    els.leaderboardList.innerHTML = `<div class="empty-lb">${
      isGuesses
        ? 'Dnes ještě nikdo neuhádl. Buď první a zapiš svůj výsledek!'
        : 'Zatím tu není žádná vítězná šňůra. Vyřeš dnešní hádanku!'
    }</div>`;
    return;
  }

  list.forEach((p, idx) => {
    const row = document.createElement('div');
    row.className = `lb-row ${p.isMe ? 'me' : ''} ${idx === 0 ? 'top-1' : ''}`;

    const val = isGuesses ? p.todayAttempts : (p.bestStreak || 0);
    const label = isGuesses
      ? (val === 1 ? '1 tip' : (val < 5 ? `${val} tipy` : `${val} tipů`))
      : (val === 1 ? '1 den' : (val < 5 ? `${val} dny` : `${val} dnů`));

    row.innerHTML = `
      <div class="lb-left">
        <span class="lb-rank">${idx + 1}.</span>
        <span class="lb-name">${escapeHtml(p.name)}${p.isMe ? ' (Ty)' : ''}</span>
      </div>
      <div class="lb-value"><strong>${label}</strong></div>
    `;
    els.leaderboardList.appendChild(row);
  });
}

async function initDailyGame() {
  els.answerInput.disabled = true;
  els.submitBtn.disabled = true;

  const cfg = await loadSystemConfig();
  applySystemConfig(cfg);

  const riddle = await loadTodayRiddle();
  renderDifficulty(riddle.difficulty);
  els.riddleText.textContent = riddle.text;
  renderGuessHistory();

  if (state.todaySolved) {
    lockGame(`<strong>Správně! Dnešní hádanku máš vyřešenou (${state.todayAttempts}. pokus).</strong><br>${riddle.explanation}`);
  } else {
    els.answerInput.disabled = false;
    els.submitBtn.disabled = false;
    if (!systemConfig.maintenance) els.answerInput.focus();
  }
}

async function submitAnswer() {
  if (state.todaySolved || !currentDailyRiddle || systemConfig.maintenance) return;
  const rawVal = els.answerInput.value.trim();
  const normVal = normalizeText(rawVal);
  if (!normVal) return;

  const alreadyTried = state.todayGuesses.some(g => normalizeText(g.text) === normVal);
  if (alreadyTried) {
    els.feedbackBox.style.display = 'block';
    els.feedbackBox.className = 'feedback close';
    els.feedbackBox.textContent = 'Tenhle tip už máš v seznamu dole, zkus jiný!';
    els.answerInput.select();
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
    saveState();

    renderGuessHistory();
    lockGame(`<strong>Přesně tak! Uhádnuto na ${state.todayAttempts}. pokus.</strong><br>${currentDailyRiddle.explanation}`);
    renderProfile();
    await syncPlayerToLive();
    await fetchPlayers();
  } else if (result === 'close') {
    saveState();
    renderGuessHistory();
    renderProfile();
    els.feedbackBox.style.display = 'block';
    els.feedbackBox.className = 'feedback close';
    els.feedbackBox.textContent = `Jsi fakt blízko! (pokus č. ${state.todayAttempts}) – zkus to ještě upřesnit.`;
    els.answerInput.value = '';
    els.answerInput.focus();
  } else {
    saveState();
    renderGuessHistory();
    renderProfile();
    els.feedbackBox.style.display = 'block';
    els.feedbackBox.className = 'feedback wrong';
    els.feedbackBox.textContent = `To není ono (pokus č. ${state.todayAttempts}), zkus to znovu.`;
    els.answerInput.value = '';
    els.answerInput.focus();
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
  const pragueNow = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Prague' }));
  const tomorrowPrague = new Date(pragueNow.getFullYear(), pragueNow.getMonth(), pragueNow.getDate() + 1);
  const diff = tomorrowPrague - pragueNow;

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
  els.statAvgGuesses.textContent = (state.solvedCount > 0 && state.totalWinGuesses > 0)
    ? (state.totalWinGuesses / state.solvedCount).toFixed(1).replace('.', ',')
    : '—';
}

/* E-MAILOVÉ OVĚŘENÍ BEZ HESLA (MAGIC LINK) */
async function initEmailAuth() {
  if (!window.firebase || !firebase.apps.length) return;
  const auth = firebase.auth();

  if (auth.isSignInWithEmailLink(window.location.href)) {
    let email = localStorage.getItem('pismeno_email_for_signin');
    if (!email) {
      email = window.prompt('Potvrď prosím svůj e-mail pro dokončení přihlášení:');
    }
    if (email) {
      try {
        const cred = await auth.signInWithEmailLink(email, window.location.href);
        localStorage.removeItem('pismeno_email_for_signin');
        window.history.replaceState({}, document.title, window.location.pathname);
        if (cred.user) {
          state.playerId = cred.user.uid;
          saveState();
          await syncPlayerToLive();
          await fetchPlayers();
        }
      } catch (err) {
        console.warn('Chyba ověření odkazu:', err);
      }
    }
  }

  auth.onAuthStateChanged(async (user) => {
    const guestView = document.getElementById('authGuestView');
    const verifiedView = document.getElementById('authVerifiedView');
    const verifiedText = document.getElementById('verifiedEmailText');
    if (!guestView || !verifiedView) return;

    if (user && user.email) {
      state.playerId = user.uid;
      saveState();
      guestView.style.display = 'none';
      verifiedView.style.display = 'block';
      verifiedText.textContent = `✓ ${user.email}`;
    } else {
      guestView.style.display = 'block';
      verifiedView.style.display = 'none';
    }
  });

  const sendBtn = document.getElementById('sendMagicLinkBtn');
  if (sendBtn) {
    sendBtn.addEventListener('click', async () => {
      const emailEl = document.getElementById('emailInput');
      const statusEl = document.getElementById('authStatusMsg');
      const email = emailEl.value.trim();
      if (!email || !email.includes('@')) {
        statusEl.textContent = 'Zadej prosím platný e-mail.';
        return;
      }
      sendBtn.disabled = true;
      try {
        await auth.sendSignInLinkToEmail(email, {
          url: window.location.origin,
          handleCodeInApp: true
        });
        localStorage.setItem('pismeno_email_for_signin', email);
        statusEl.textContent = `Ověřovací odkaz jsme poslali na ${email}. Klikni na něj ve své schránce!`;
      } catch (err) {
        statusEl.textContent = 'Nepodařilo se odeslat e-mail: ' + err.message;
      } finally {
        sendBtn.disabled = false;
      }
    });
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => auth.signOut());
  }
}

/* ADMIN PANEL LOGIKA */
function openAdminModal() {
  els.adminSaveOk.style.display = 'none';
  els.adminLoginErr.style.display = 'none';

  if (isAdminUnlocked) {
    els.adminLoginStep.style.display = 'none';
    els.adminControlsStep.style.display = 'block';
    els.adminMaintToggle.checked = Boolean(systemConfig.maintenance);
    els.adminBannerInput.value = systemConfig.bannerText || '';
  } else {
    els.adminLoginStep.style.display = 'block';
    els.adminControlsStep.style.display = 'none';
    els.adminPassInput.value = '';
  }
  els.adminModal.style.display = 'flex';
}

els.adminTriggerBtn.addEventListener('click', openAdminModal);
els.closeAdminBtn.addEventListener('click', () => { els.adminModal.style.display = 'none'; });
els.adminModal.addEventListener('click', (e) => { if (e.target === els.adminModal) els.adminModal.style.display = 'none'; });

function tryAdminLogin() {
  if (els.adminPassInput.value === ADMIN_PASSWORD) {
    isAdminUnlocked = true;
    sessionStorage.setItem('pismeno_admin', '1');
    openAdminModal();
  } else {
    els.adminLoginErr.style.display = 'block';
  }
}

els.adminLoginBtn.addEventListener('click', tryAdminLogin);
els.adminPassInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryAdminLogin(); });

els.adminSaveBtn.addEventListener('click', async () => {
  const newCfg = {
    maintenance: els.adminMaintToggle.checked,
    bannerText: els.adminBannerInput.value.trim()
  };
  await saveSystemConfig(newCfg);
  applySystemConfig(newCfg);
  els.adminSaveOk.style.display = 'block';
});

els.saveNickBtn.addEventListener('click', async () => {
  const val = els.nickInput.value.trim();
  if (!val) return;
  state.nickname = val;
  saveState();
  await syncPlayerToLive();
  await fetchPlayers();
  els.saveNickBtn.textContent = 'Uloženo ✓';
  setTimeout(() => { els.saveNickBtn.textContent = 'Uložit'; }, 1500);
});

document.querySelectorAll('.lb-tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.lb-tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentLbMode = btn.dataset.mode;
    renderLeaderboard();
  });
});

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'tab-leaderboard' || btn.dataset.tab === 'tab-profile') fetchPlayers();
  });
});

els.submitBtn.addEventListener('click', submitAnswer);
els.answerInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') submitAnswer(); });

initDailyGame();
initEmailAuth();
renderProfile();
syncPlayerToLive().then(fetchPlayers);
setInterval(async () => {
  fetchPlayers();
  const latestCfg = await loadSystemConfig();
  applySystemConfig(latestCfg);
}, 10000);