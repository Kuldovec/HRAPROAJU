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

function hideDarkStoriesControls() {
  document.querySelectorAll('.mode-switch-btn, .mode-switcher, .mode-switcher-wrap, #blackStoryView, #darkStoriesPanel').forEach(el => {
    el.style.display = 'none';
  });

  document.querySelectorAll('header h1, header h2, header h3, .app-header h1, .app-header h2, .app-header h3, .brand-subtitle, button, a, .mode-btn, .lb-tab').forEach(el => {
    const txt = (el.textContent || '').trim();
    if (/^čern[eé]\s*historky(\s*\(brzy\))?$/i.test(txt) || /čern[eé]\s*historky/i.test(txt)) {
      const parentSwitcher = el.closest('.mode-switcher, .mode-switcher-wrap');
      if (parentSwitcher && parentSwitcher.children.length <= 2) {
        parentSwitcher.style.display = 'none';
      } else {
        el.style.display = 'none';
      }
    }
  });
}

function switchAppMode(mode) {
  activeAppMode = 'riddles';
  document.querySelectorAll('.mode-switch-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.appMode === 'riddles');
  });

  const subtitleEl = document.getElementById('headerSubtitle');
  const gameView = document.getElementById('riddleGameView');
  const storyView = document.getElementById('blackStoryView');
  const navFirstText = document.getElementById('navFirstTabText');

  document.body.classList.remove('dark-stories-mode');
  if (subtitleEl) subtitleEl.textContent = systemConfig.bannerText || 'Hádanky a matematické chytáky';
  if (gameView) gameView.style.display = 'block';
  if (storyView) storyView.style.display = 'none';
  if (navFirstText) navFirstText.textContent = 'Hádanka';
  hideDarkStoriesControls();
}

function initNavigationEvents() {
  document.querySelectorAll('.mode-switch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      switchAppMode('riddles');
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
      hideDarkStoriesControls();
    });
  });
}

function getArchiveRiddleTexts() {
  const pool = typeof getRiddlePoolForArchive === 'function' ? getRiddlePoolForArchive() : [];
  if (!pool.length) return [];

  const streakNum = Number((typeof state !== 'undefined' && state.streak) || 0);
  const targetCount = Math.max(streakNum, pool.length);
  const texts = [];

  for (let i = 0; i < targetCount; i++) {
    const r = pool[i % pool.length];
    if (r && r.text) texts.push(r.text.trim());
  }
  return texts;
}

function pickFreshDailyRiddle(candidate) {
  const pool = typeof getRiddlePoolForArchive === 'function' ? getRiddlePoolForArchive() : [];
  if (!pool.length) return candidate;

  const pinnedKey = `pismeno_pinned_riddle_${typeof todayDateKey !== 'undefined' ? todayDateKey : 'today'}`;
  try {
    const savedPinnedText = localStorage.getItem(pinnedKey);
    if (savedPinnedText) {
      const matched = pool.find(r => r && r.text && r.text.trim() === savedPinnedText.trim());
      if (matched) return matched;
    }
  } catch { /* ignorovat */ }

  const archiveTexts = getArchiveRiddleTexts();
  const seenSet = new Set(archiveTexts);
  if (candidate && candidate.text) seenSet.add(candidate.text.trim());

  const currentDomText = (typeof gameEls !== 'undefined' && gameEls.riddleText)
    ? String(gameEls.riddleText.textContent || '').trim()
    : '';
  if (currentDomText) seenSet.add(currentDomText);

  // 1. Hádanka, která vůbec není ve vzpomínkách ani na obrazovce
  const unseen = pool.find(r => r && r.text && !seenSet.has(r.text.trim()));
  const chosen = unseen || (() => {
    // 2. Když jsou všechny ve vzpomínkách, vyber nejméně častou, ale ne aktuální
    const counts = new Map();
    pool.forEach(r => {
      if (r && r.text) counts.set(r.text.trim(), 0);
    });
    archiveTexts.forEach(t => {
      counts.set(t, (counts.get(t) || 0) + 1);
    });

    const candidatesSorted = [...pool]
      .filter(r => r && r.text && r.text.trim() !== currentDomText)
      .sort((a, b) => (counts.get(a.text.trim()) || 0) - (counts.get(b.text.trim()) || 0));

    return candidatesSorted[0] || candidate || getFallbackRiddleForDate(todayDateKey);
  })();

  try {
    if (chosen && chosen.text) {
      localStorage.setItem(pinnedKey, chosen.text.trim());
    }
  } catch { /* ignorovat */ }

  return chosen;
}

async function bootstrapApp() {
  renderHeaderFullDate();
  gameEls.answerInput.disabled = true;
  gameEls.submitBtn.disabled = true;

  initGameEvents();
  initLeaderboardEvents();
  initAuthEvents();
  initProfileEvents();
  initAdminEvents();
  initNavigationEvents();
  startLogoPiAnimation();
  hideDarkStoriesControls();

  checkWelcomeAuth();
  updateAdminTabVisibility();

  const cfg = await loadSystemConfig();
  applySystemConfig(cfg);

  const rawRiddle = await loadTodayRiddle();
  const baseRiddle = (rawRiddle && rawRiddle.text && !/502/i.test(rawRiddle.text))
    ? rawRiddle
    : getFallbackRiddleForDate(todayDateKey);

  const riddle = state.todaySolved ? baseRiddle : pickFreshDailyRiddle(baseRiddle);
  currentDailyRiddle = riddle;
  if (typeof syncHintsWithCurrentRiddle === 'function') {
    syncHintsWithCurrentRiddle();
  }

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

  renderProfile();
  await syncPlayerToLive();
  await refreshAllPlayers();
  await renderRiddleArchive();
  hideDarkStoriesControls();

  setInterval(async () => {
    await refreshAllPlayers();
    const latestCfg = await loadSystemConfig();
    applySystemConfig(latestCfg);
    hideDarkStoriesControls();
  }, 10000);
}

bootstrapApp();