const adminEls = {
  headerSubtitle: document.getElementById('headerSubtitle'),
  maintenanceView: document.getElementById('maintenanceView'),
  bottomNav: document.getElementById('bottomNav'),
  adminTriggerBtn: document.getElementById('adminTriggerBtn'),
  adminModal: document.getElementById('adminModal'),
  closeAdminBtn: document.getElementById('closeAdminBtn'),
  adminLoginStep: document.getElementById('adminLoginStep'),
  adminControlsStep: document.getElementById('adminControlsStep'),
  adminPassInput: document.getElementById('adminPassInput'),
  adminLoginBtn: document.getElementById('adminLoginBtn'),
  adminLoginErr: document.getElementById('adminLoginErr'),
  adminTotalPlayers: document.getElementById('adminTotalPlayers'),
  adminTodayActive: document.getElementById('adminTodayActive'),
  adminTodaySolved: document.getElementById('adminTodaySolved'),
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

  if (cfg.maintenance) {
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

  adminEls.adminTotalPlayers.textContent = allPlayersCache.length;
  adminEls.adminTodayActive.textContent = todayPlayed.length;
  adminEls.adminTodaySolved.textContent = todaySolvers.length;

  adminEls.adminPlayerList.innerHTML = '';
  const sorted = [...allPlayersCache].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  if (sorted.length === 0) {
    adminEls.adminPlayerList.innerHTML = '<div style="font-size:0.82rem;color:var(--muted);">Zatím se nikdo nepřihlásil.</div>';
    return;
  }

  sorted.forEach(p => {
    const solvedToday = p.todayDate === todayDateKey && p.todaySolved;
    const avg = (p.solvedCount > 0 && p.totalWinGuesses > 0)
      ? (p.totalWinGuesses / p.solvedCount).toFixed(1).replace('.', ',')
      : '—';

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
        ${escapeHtml(p.email)}<br>
        Šňůra: ${p.streak || 0} (rekord ${p.bestStreak || 0}) · Vyřešeno: ${p.solvedCount || 0}× · Průměr: ${avg} · Aktivita: ${formatLastSeen(p.updatedAt)}
      </div>
    `;
    adminEls.adminPlayerList.appendChild(row);
  });
}

function openAdminModal() {
  adminEls.adminSaveOk.style.display = 'none';
  adminEls.adminLoginErr.style.display = 'none';

  if (isAdminUnlocked) {
    adminEls.adminLoginStep.style.display = 'none';
    adminEls.adminControlsStep.style.display = 'block';
    adminEls.adminMaintToggle.checked = Boolean(systemConfig.maintenance);
    adminEls.adminBannerInput.value = systemConfig.bannerText || '';
    renderAdminStats();
  } else {
    adminEls.adminLoginStep.style.display = 'block';
    adminEls.adminControlsStep.style.display = 'none';
    adminEls.adminPassInput.value = '';
  }
  adminEls.adminModal.style.display = 'flex';
}

function tryAdminLogin() {
  if (adminEls.adminPassInput.value === ADMIN_PASSWORD) {
    isAdminUnlocked = true;
    sessionStorage.setItem('pismeno_admin', '1');
    openAdminModal();
  } else {
    adminEls.adminLoginErr.style.display = 'block';
  }
}

function initAdminEvents() {
  adminEls.adminTriggerBtn.addEventListener('click', openAdminModal);
  adminEls.closeAdminBtn.addEventListener('click', () => { adminEls.adminModal.style.display = 'none'; });
  adminEls.adminModal.addEventListener('click', (e) => {
    if (e.target === adminEls.adminModal) adminEls.adminModal.style.display = 'none';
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
  });

  adminEls.adminLogoutBtn.addEventListener('click', () => {
    isAdminUnlocked = false;
    sessionStorage.removeItem('pismeno_admin');
    adminEls.adminModal.style.display = 'none';
  });
}