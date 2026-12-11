let isAdminUnlocked = sessionStorage.getItem('pismeno_admin_unlocked') === '1';

const adminEls = {
  adminTriggerBtn: document.getElementById('adminTriggerBtn'),
  adminNavBtn: document.getElementById('adminNavBtn'),
  adminLoginModal: document.getElementById('adminLoginModal'),
  closeAdminLoginBtn: document.getElementById('closeAdminLoginBtn'),
  adminPassInput: document.getElementById('adminPassInput'),
  adminLoginBtn: document.getElementById('adminLoginBtn'),
  adminLoginErr: document.getElementById('adminLoginErr'),
  adminLogoutBtn: document.getElementById('adminLogoutBtn'),
  adminTotalPlayers: document.getElementById('adminTotalPlayers'),
  adminTodayActive: document.getElementById('adminTodayActive'),
  adminTodaySolved: document.getElementById('adminTodaySolved'),
  adminSuccessRate: document.getElementById('adminSuccessRate'),
  adminGlobalAvg: document.getElementById('adminGlobalAvg'),
  adminTopStreak: document.getElementById('adminTopStreak'),
  adminMaintToggle: document.getElementById('adminMaintToggle'),
  adminBannerInput: document.getElementById('adminBannerInput'),
  adminSaveBtn: document.getElementById('adminSaveBtn'),
  adminSaveOk: document.getElementById('adminSaveOk'),
  adminPlayerList: document.getElementById('adminPlayerList')
};

function applySystemConfig() {
  const cfg = (typeof systemConfig !== 'undefined' && systemConfig) ? systemConfig : { maintenance: false, bannerText: '' };
  const isMaint = Boolean(cfg.maintenance);
  const bannerTxt = (cfg.bannerText || '').trim();

  if (adminEls.adminMaintToggle) adminEls.adminMaintToggle.checked = isMaint;
  if (adminEls.adminBannerInput) adminEls.adminBannerInput.value = bannerTxt;

  const subEl = document.querySelector('.subtitle, .header-sub, #headerSubtitle');
  if (subEl) {
    if (!subEl.dataset.defaultText) subEl.dataset.defaultText = subEl.textContent;
    subEl.textContent = bannerTxt || subEl.dataset.defaultText;
  }

  const maintBanner = document.getElementById('maintenanceBanner');
  if (maintBanner) {
    maintBanner.style.display = isMaint ? 'block' : 'none';
  }

  if (isMaint && typeof gameEls !== 'undefined' && gameEls.riddleText) {
    gameEls.riddleText.textContent = 'Právě probíhá krátká údržba hry. Zkus to prosím za chvilku!';
    if (gameEls.answerInput) gameEls.answerInput.disabled = true;
    if (gameEls.submitBtn) gameEls.submitBtn.disabled = true;
  }
}

function updateAdminTabVisibility() {
  if (adminEls.adminNavBtn) adminEls.adminNavBtn.style.display = isAdminUnlocked ? 'flex' : 'none';
  if (adminEls.adminTriggerBtn) adminEls.adminTriggerBtn.classList.toggle('unlocked', isAdminUnlocked);
}

function renderAdminStats() {
  const total = allPlayersCache.length;
  const activeToday = allPlayersCache.filter(p => p.todayDate === todayDateKey && (p.todayAttempts > 0 || p.todaySolved));
  const solvedToday = activeToday.filter(p => p.todaySolved);

  const successRate = activeToday.length > 0
    ? Math.round((solvedToday.length / activeToday.length) * 100)
    : 0;

  const avgToday = solvedToday.length > 0
    ? (solvedToday.reduce((sum, p) => sum + (p.todayAttempts || 0), 0) / solvedToday.length).toFixed(1).replace('.', ',')
    : '—';

  const topStreak = allPlayersCache.reduce((max, p) => Math.max(max, p.bestStreak || p.streak || 0), 0);

  if (adminEls.adminTotalPlayers) adminEls.adminTotalPlayers.textContent = total;
  if (adminEls.adminTodayActive) adminEls.adminTodayActive.textContent = activeToday.length;
  if (adminEls.adminTodaySolved) adminEls.adminTodaySolved.textContent = solvedToday.length;
  if (adminEls.adminSuccessRate) adminEls.adminSuccessRate.textContent = `${successRate} %`;
  if (adminEls.adminGlobalAvg) adminEls.adminGlobalAvg.textContent = avgToday;
  if (adminEls.adminTopStreak) adminEls.adminTopStreak.textContent = topStreak;

  if (!adminEls.adminPlayerList) return;
  adminEls.adminPlayerList.innerHTML = '';
  const sortedByRecent = [...allPlayersCache].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  sortedByRecent.forEach(p => {
    const isPlayingToday = p.todayDate === todayDateKey && ((p.todayAttempts || 0) > 0 || p.todaySolved);
    const todayStatus = isPlayingToday
      ? (p.todaySolved ? `Dnes: ${p.todayAttempts} tipů ✓` : `Dnes: ${p.todayAttempts} tipů`)
      : 'Dnes nehrál';

    const avgStr = p.solvedCount > 0 && p.totalWinGuesses > 0
      ? (p.totalWinGuesses / p.solvedCount).toFixed(1).replace('.', ',')
      : '—';

    const badgeCount = (p.badges && typeof p.badges === 'object') ? Object.keys(p.badges).length : 0;

    const lastTime = p.updatedAt
      ? new Date(p.updatedAt).toLocaleString('cs-CZ', { timeZone: 'Europe/Prague', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
      : '—';

    const row = document.createElement('div');
    row.className = 'admin-player-card';
    row.innerHTML = `
      <div class="admin-player-top">
        <strong class="admin-player-name">${escapeHtml(p.name)}</strong>
        <span class="admin-today-badge ${p.todaySolved && isPlayingToday ? 'solved' : ''}">${todayStatus}</span>
      </div>
      <div class="admin-player-meta">
        <span>🔥 Šňůra: <strong>${p.streak || 0}</strong> (max ${p.bestStreak || 0})</span>
        <span>•</span>
        <span>Vyřešeno: ${p.solvedCount || 0}×</span>
        <span>•</span>
        <span>Průměr: ${avgStr}</span>
        <span>•</span>
        <span>Odznaky: ${badgeCount}</span>
        <span>•</span>
        <span>Aktivita: ${lastTime}</span>
      </div>
      <div class="admin-player-actions">
        <button type="button" class="btn-admin-action streak" data-id="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name)}" data-streak="${p.streak || 0}">🔥 Upravit šňůru</button>
        <button type="button" class="btn-admin-action reset" data-id="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name)}">🔑 Reset hesla</button>
        <button type="button" class="btn-admin-action del" data-id="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name)}">🗑️ Odstranit</button>
      </div>
    `;
    adminEls.adminPlayerList.appendChild(row);
  });

  adminEls.adminPlayerList.querySelectorAll('.btn-admin-action.streak').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      const name = btn.dataset.name;
      const currentStreak = btn.dataset.streak || '0';
      const val = prompt(`Nastav počet dnů vítězné šňůry pro hráče „${name}“:`, currentStreak);
      if (val === null) return;
      const num = parseInt(val.trim(), 10);
      if (isNaN(num) || num < 0) {
        alert('Zadej prosím celé nezáporné číslo (např. 5).');
        return;
      }
      await updatePlayerStreakByAdmin(id, num);
      await refreshAllPlayers();
      alert(`Šňůra hráče „${name}“ byla nastavena na ${num} dnů ✓`);
    });
  });

  adminEls.adminPlayerList.querySelectorAll('.btn-admin-action.reset').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      const name = btn.dataset.name;
      const newPass = prompt(`Zadej nové dočasné heslo pro hráče „${name}“ (min. 4 znaky):`, '1234');
      if (!newPass || newPass.trim().length < 4) return;
      await resetPlayerPasswordByAdmin(id, newPass.trim());
      alert(`Heslo pro hráče „${name}“ bylo změněno na: ${newPass.trim()}`);
    });
  });

  adminEls.adminPlayerList.querySelectorAll('.btn-admin-action.del').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      const name = btn.dataset.name;
      if (!confirm(`Opravdu chceš trvale odstranit hráče „${name}“ ze hry a žebříčku?`)) return;
      await deletePlayerByAdmin(id);
      await refreshAllPlayers();
    });
  });
}

function initAdminEvents() {
  if (adminEls.adminTriggerBtn) {
    adminEls.adminTriggerBtn.addEventListener('click', () => {
      if (isAdminUnlocked) {
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        adminEls.adminNavBtn.classList.add('active');
        document.getElementById('tab-admin').classList.add('active');
        refreshAllPlayers();
        return;
      }
      adminEls.adminLoginModal.style.display = 'flex';
      adminEls.adminPassInput.value = '';
      adminEls.adminLoginErr.style.display = 'none';
      adminEls.adminPassInput.focus();
    });
  }

  if (adminEls.closeAdminLoginBtn) {
    adminEls.closeAdminLoginBtn.addEventListener('click', () => {
      adminEls.adminLoginModal.style.display = 'none';
    });
  }

  function tryAdminLogin() {
    if (adminEls.adminPassInput.value === ADMIN_PASSWORD) {
      isAdminUnlocked = true;
      sessionStorage.setItem('pismeno_admin_unlocked', '1');
      adminEls.adminLoginModal.style.display = 'none';
      updateAdminTabVisibility();

      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      adminEls.adminNavBtn.classList.add('active');
      document.getElementById('tab-admin').classList.add('active');
      refreshAllPlayers();
    } else {
      adminEls.adminLoginErr.style.display = 'block';
    }
  }

  if (adminEls.adminLoginBtn) adminEls.adminLoginBtn.addEventListener('click', tryAdminLogin);
  if (adminEls.adminPassInput) {
    adminEls.adminPassInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') tryAdminLogin();
    });
  }

  if (adminEls.adminLogoutBtn) {
    adminEls.adminLogoutBtn.addEventListener('click', () => {
      isAdminUnlocked = false;
      sessionStorage.removeItem('pismeno_admin_unlocked');
      updateAdminTabVisibility();
      document.querySelector('.nav-btn[data-tab="tab-game"]').click();
    });
  }

  if (adminEls.adminSaveBtn) {
    adminEls.adminSaveBtn.addEventListener('click', async () => {
      adminEls.adminSaveBtn.disabled = true;
      const ok = await saveSystemConfig(adminEls.adminMaintToggle.checked, adminEls.adminBannerInput.value);
      adminEls.adminSaveBtn.disabled = false;
      if (ok) {
        adminEls.adminSaveOk.style.display = 'block';
        setTimeout(() => { adminEls.adminSaveOk.style.display = 'none'; }, 3000);
      }
    });
  }
}