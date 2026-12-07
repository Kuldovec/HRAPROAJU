let activeAppMode = 'riddles'; // 'riddles' | 'stories'

function renderHeaderFullDate() {
  const el = document.getElementById('todayFullDateDisplay');
  if (!el) return;

  const now = new Date();
  const weekday = new Intl.DateTimeFormat('cs-CZ', {
    timeZone: 'Europe/Prague',
    weekday: 'long'
  }).format(now);

  const datePart = new Intl.DateTimeFormat('cs-CZ', {
    timeZone: 'Europe/Prague',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(now);

  el.textContent = `${weekday} · ${datePart}`;
}

async function refreshAllPlayers() {
  allPlayersCache = await loadPlayersFromDB();
  renderProfile();
  renderLeaderboard();
  if (state.todaySolved) updateWinSummaryStats();
  if (isAdminUnlocked) renderAdminStats();
}

function startLogoPiAnimation() {
  const wrap = document.querySelector('.pi-morph-wrap');
  if (!wrap) return;

  setInterval(() => {
    wrap.classList.add('is-pi-number');
    setTimeout(() => {
      wrap.classList.remove('is-pi-number');
    }, 10000);
  }, 60000);
}

function switchAppMode(mode) {
  activeAppMode = mode;
  document.querySelectorAll('.mode-switch-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.appMode === mode);
  });

  const subtitleEl = document.getElementById('headerSubtitle');
  const gameView = document.getElementById('riddleGameView');
  const storyView = document.getElementById('blackStoryView');
  const navFirstText = document.getElementById('navFirstTabText');

  if (mode === 'stories') {
    document.body.classList.add('dark-stories-mode');
    if (subtitleEl) subtitleEl.textContent = 'Temné detektivní záhady · Ptej se Ano / Ne';
    if (gameView) gameView.style.display = 'none';
    if (storyView) storyView.style.display = 'block';
    if (navFirstText) navFirstText.textContent = 'Případ';

    // Automaticky přepneme záložku žebříčku na Černé historky
    const storyLbBtn = document.querySelector('.lb-tab-btn[data-mode="stories"]');
    if (storyLbBtn) storyLbBtn.click();
  } else {
    document.body.classList.remove('dark-stories-mode');
    if (subtitleEl) subtitleEl.textContent = systemConfig.bannerText || 'Hádanky a matematické chytáky';
    if (gameView) gameView.style.display = 'block';
    if (storyView) storyView.style.display = 'none';
    if (navFirstText) navFirstText.textContent = 'Hádanka';

    const riddleLbBtn = document.querySelector('.lb-tab-btn[data-mode="guesses"]');
    if (riddleLbBtn) riddleLbBtn.click();
  }
}

function initNavigationEvents() {
  document.querySelectorAll('.mode-switch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      switchAppMode(btn.dataset.appMode);
    });
  });

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
      if (btn.dataset.tab === 'tab-leaderboard') refreshAllPlayers();
      if (btn.dataset.tab === 'tab-profile') {
        refreshAllPlayers();
        renderRiddleArchive();
      }
      if (btn.dataset.tab === 'tab-admin') refreshAllPlayers();
    });
  });
}

async function bootstrapApp() {
  renderHeaderFullDate();
  gameEls.answerInput.disabled = true;
  gameEls.submitBtn.disabled = true;

  initGameEvents();
  initStoriesEvents();
  initLeaderboardEvents();
  initAuthEvents();
  initProfileEvents();
  initAdminEvents();
  initNavigationEvents();
  startLogoPiAnimation();

  checkWelcomeAuth();
  updateAdminTabVisibility();

  const cfg = await loadSystemConfig();
  applySystemConfig(cfg);

  const riddle = await loadTodayRiddle();
  renderDifficulty(riddle.difficulty);
  gameEls.riddleText.textContent = riddle.text;
  renderGuessHistory();

  if (state.todaySolved) {
    lockGame();
  } else {
    gameEls.answerInput.disabled = false;
    gameEls.submitBtn.disabled = false;
    if (!systemConfig.maintenance && state.registered) gameEls.answerInput.focus();
  }

  await initDailyStoryModule();

  renderProfile();
  await syncPlayerToLive();
  await refreshAllPlayers();
  await renderRiddleArchive();

  setInterval(async () => {
    await refreshAllPlayers();
    const latestCfg = await loadSystemConfig();
    applySystemConfig(latestCfg);
  }, 10000);
}

bootstrapApp();