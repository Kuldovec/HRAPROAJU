async function refreshAllPlayers() {
  allPlayersCache = await loadPlayersFromDB();
  renderProfile();
  renderLeaderboard();
  updateTodayRankInProfile();
  if (isAdminUnlocked) renderAdminStats();
}

function initNavigationEvents() {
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
    });
  });
}

async function bootstrapApp() {
  gameEls.answerInput.disabled = true;
  gameEls.submitBtn.disabled = true;

  initGameEvents();
  initLeaderboardEvents();
  initProfileEvents();
  initAdminEvents();
  initNavigationEvents();

  checkWelcomeAuth();

  const cfg = await loadSystemConfig();
  applySystemConfig(cfg);

  const riddle = await loadTodayRiddle();
  renderDifficulty(riddle.difficulty);
  gameEls.riddleText.textContent = riddle.text;
  renderGuessHistory();

  if (state.todaySolved) {
    lockGame(`<strong>🎉 Správně! Dnešní hádanku máš vyřešenou (${state.todayAttempts}. pokus).</strong><br>${riddle.explanation}`);
  } else {
    gameEls.answerInput.disabled = false;
    gameEls.submitBtn.disabled = false;
    if (!systemConfig.maintenance && state.registered) gameEls.answerInput.focus();
  }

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