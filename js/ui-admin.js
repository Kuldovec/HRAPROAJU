const adminEls = {
  headerSubtitle: document.getElementById('headerSubtitle'),
  maintenanceView: document.getElementById('maintenanceView'),
  bottomNav: document.getElementById('bottomNav'),
  adminNavBtn: document.getElementById('adminNavBtn'),
  adminTriggerBtn: document.getElementById('adminTriggerBtn'),
  adminLoginModal: document.getElementById('adminLoginModal'),
  closeAdminLoginBtn: document.getElementById('closeAdminLoginBtn'),
  adminPassInput: document.getElementById('adminPassInput'),
  adminLoginBtn: document.getElementById('adminLoginBtn'),
  adminLoginErr: document.getElementById('adminLoginErr'),
  adminTotalPlayers: document.getElementById('adminTotalPlayers'),
  adminTodayActive: document.getElementById('adminTodayActive'),
  adminTodaySolved: document.getElementById('adminTodaySolved'),
  adminSuccessRate: document.getElementById('adminSuccessRate'),
  adminGlobalAvg: document.getElementById('adminGlobalAvg'),
  adminTopStreak: document.getElementById('adminTopStreak'),
  adminPlayerList: document.getElementById('adminPlayerList'),
  adminMaintToggle: document.getElementById('adminMaintToggle'),
  adminBannerInput: document.getElementById('adminBannerInput'),
  adminSaveBtn: document.getElementById('adminSaveBtn'),
  adminSaveOk: document.getElementById('adminSaveOk'),
  adminLogoutBtn: document.getElementById('adminLogoutBtn')
};

function formatLastSeen(ts) {
  if (!ts) return 'neznámo';
  const d = new Date(ts);
  return d.toLocaleString('cs-CZ', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function updateAdminTabVisibility() {
  if (isAdminUnlocked) {
    adminEls.adminNavBtn.style.display = 'flex';
    adminEls.bottomNav.classList.add('has-admin');
    adminEls.adminMaintToggle.checked = Boolean(systemConfig.maintenance);
    adminEls.adminBannerInput.value = systemConfig.bannerText || '';
    renderAdminStats();
  } else {
    adminEls.adminNavBtn.style.display = 'none';
    adminEls.bottomNav.classList.remove('has-admin');
    const adminTab = document.getElementById('tab-admin');
    if (adminTab.classList.contains('active')) {
      adminTab.classList.remove('active');
      document.getElementById('tab-game').classList.add('active');
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelector('.nav-btn[data-tab="tab-game"]').classList.add('active');
    }
  }
}

function applySystemConfig(cfg) {
  systemConfig = cfg;

  const customText = (cfg.bannerText || '').trim();
  if (customText) {
    adminEls.headerSubtitle.textContent = customText;
    adminEls.headerSubtitle.classList.add('custom-notice');
  } else {
    adminEls.headerSubtitle.textContent = DEFAULT_SUBTITLE;
    adminEls.headerSubtitle.classList.remove('custom-notice');
  }

  if (cfg.maintenance && !isAdminUnlocked) {
    adminEls.maintenanceView.style.display = 'block';
    adminEls.bottomNav.style.display = 'none';
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  } else {
    adminEls.maintenanceView.style.display = 'none';
    adminEls.bottomNav.style.display = 'grid';
    const anyActive = document.querySelector('.tab-panel.active');
    if (!anyActive) {
      const activeNav = document.querySelector('.nav-btn.active');
      const targetTab = activeNav ? activeNav.dataset.tab : 'tab-game';
      document.getElementById(targetTab).classList.add('active');
    }
  }
}

function renderAdminStats() {
  const todayPlayed = allPlayersCache.filter(p => p.todayDate === todayDateKey && ((p.todayAttempts || 0) > 0 || p.todaySolved));
  const todaySolvers = allPlayersCache.filter(p => p.todayDate === todayDateKey && p.todaySolved);

  const successRate = todayPlayed.length > 0
    ? `${Math.round((todaySolvers.length / todayPlayed.length) * 100)} %`
    : '0 %';

  const todayAvg = todaySolvers.length > 0
    ? (todaySolvers.reduce((acc, p) => acc + (p.todayAttempts || 0), 0) / todaySolvers.length).toFixed(1).replace('.', ',')
    : '—';

  const topStreak = allPlayersCache.reduce((max, p) => Math.max(max, p.bestStreak || 0), 0);

  adminEls.adminTotalPlayers.textContent = allPlayersCache.length;
  adminEls.adminTodayActive.textContent = todayPlayed.length;
  adminEls.adminTodaySolved.textContent = todaySolvers.length;
  adminEls.adminSuccessRate.textContent = successRate;
  adminEls.adminGlobalAvg.textContent = todayAvg;
  adminEls.adminTopStreak.textContent = topStreak;

  adminEls.adminPlayerList.innerHTML = '';
  const sorted = [...allPlayersCache].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  if (sorted.length === 0) {
    adminEls.adminPlayerList.innerHTML = '<div style="font-size:0.82rem;color:var(--muted);">Zatím se nikdo nezaregistroval.</div>';
    return;
  }

  sorted.forEach(p => {
    const solvedToday = p.todayDate === todayDateKey && p.todaySolved;
    const avg = (p.solvedCount > 0 && p.totalWinGuesses > 0)
      ? (p.totalWinGuesses / p.solvedCount).toFixed(1).replace('.', ',')
      : '—';
    const badgesCount = p.badges ? Object.keys(p.badges).length : 0;

    const row = document.createElement('div');
    row.className = 'admin-player-item';
    row.innerHTML = `
      <div class="ap-top">
        <span class="ap-name">${escapeHtml(p.name || 'Hráč')}</span>
        <span class="ap-status ${solvedToday ? 'done' : 'idle'}">
          ${solvedToday ? `Dnes: ${p.todayAttempts} tipů ✓` : (p.todayDate === todayDateKey && p.todayAttempts > 0 ? `Dnes: ${p.todayAttempts} tipů` : 'Dnes nehrál')}
        </span>
      </div>
      <div class="ap-meta">
        Šňůra: ${p.streak || 0} (max ${p.bestStreak || 0}) · Vyřešeno: ${p.solvedCount || 0}× · Průměr: ${avg} · Odznaky: ${badgesCount} · Aktivita: ${formatLastSeen(p.updatedAt)}
      </div>
      <div class="ap-actions-row">
        <button type="button" class="btn-reset-pw">Resetovat heslo</button>
        <button type="button" class="btn-delete-player">Odstranit hráče</button>
      </div>
    `;

    row.querySelector('.btn-reset-pw').addEventListener('click', async () => {
      const newPw = window.prompt(`Zadej nové dočasné heslo pro hráče ${p.name}:`, '1234');
      if (!newPw || newPw.trim().length < 4) return;
      await resetPlayerPasswordByAdmin(p.id, newPw.trim());
      window.alert(`Heslo pro ${p.name} bylo změněno na: ${newPw.trim()}`);
    });

    // ODSTRANĚNÍ HRÁČE S HESLEM 1212
    row.querySelector('.btn-delete-player').addEventListener('click', async () => {
      const confirmCode = window.prompt(`Pro trvalé odstranění hráče "${p.name}" zadej bezpečnostní heslo:`);
      if (confirmCode === null) return;
      if (confirmCode.trim() !== '1212') {
        window.alert('Nesprávné heslo pro odstranění hráče.');
        return;
      }
      await deletePlayerByAdmin(p.id);
      if (p.id === state.playerId) {
        localStorage.removeItem(STORAGE_KEY);
        location.reload();
        return;
      }
      await refreshAllPlayers();
    });

    adminEls.adminPlayerList.appendChild(row);
  });
}

function openAdminTrigger() {
  if (isAdminUnlocked) {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    adminEls.adminNavBtn.classList.add('active');
    document.getElementById('tab-admin').classList.add('active');
    renderAdminStats();
  } else {
    adminEls.adminLoginErr.style.display = 'none';
    adminEls.adminPassInput.value = '';
    adminEls.adminLoginModal.style.display = 'flex';
  }
}

function tryAdminLogin() {
  if (adminEls.adminPassInput.value === ADMIN_PASSWORD) {
    isAdminUnlocked = true;
    sessionStorage.setItem('pismeno_admin', '1');
    adminEls.adminLoginModal.style.display = 'none';
    updateAdminTabVisibility();
    applySystemConfig(systemConfig);
    openAdminTrigger();
  } else {
    adminEls.adminLoginErr.style.display = 'block';
  }
}

function initAdminEvents() {
  adminEls.adminTriggerBtn.addEventListener('click', openAdminTrigger);
  adminEls.closeAdminLoginBtn.addEventListener('click', () => { adminEls.adminLoginModal.style.display = 'none'; });
  adminEls.adminLoginModal.addEventListener('click', (e) => {
    if (e.target === adminEls.adminLoginModal) adminEls.adminLoginModal.style.display = 'none';
  });

  adminEls.adminLoginBtn.addEventListener('click', tryAdminLogin);
  adminEls.adminPassInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') tryAdminLogin();
  });

  adminEls.adminSaveBtn.addEventListener('click', async () => {
    const newCfg = {
      maintenance: adminEls.adminMaintToggle.checked,
      bannerText: adminEls.adminBannerInput.value.trim()
    };
    await saveSystemConfig(newCfg);
    applySystemConfig(newCfg);
    adminEls.adminSaveOk.style.display = 'block';
    setTimeout(() => { adminEls.adminSaveOk.style.display = 'none'; }, 2500);
  });

  adminEls.adminLogoutBtn.addEventListener('click', () => {
    isAdminUnlocked = false;
    sessionStorage.removeItem('pismeno_admin');
    updateAdminTabVisibility();
    applySystemConfig(systemConfig);
  });
}