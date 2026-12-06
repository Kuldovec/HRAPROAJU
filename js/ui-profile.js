const profileEls = {
  welcomeAuthModal: document.getElementById('welcomeAuthModal'),
  welcomeNameInput: document.getElementById('welcomeNameInput'),
  welcomeEmailInput: document.getElementById('welcomeEmailInput'),
  welcomeAuthErr: document.getElementById('welcomeAuthErr'),
  welcomeSubmitBtn: document.getElementById('welcomeSubmitBtn'),
  regStateInfo: document.getElementById('regStateInfo'),
  logoutPlayerBtn: document.getElementById('logoutPlayerBtn'),
  editNickInput: document.getElementById('editNickInput'),
  saveNickBtn: document.getElementById('saveNickBtn'),
  statStreak: document.getElementById('statStreak'),
  statBestStreak: document.getElementById('statBestStreak'),
  statTodayAttempts: document.getElementById('statTodayAttempts'),
  statAvgGuesses: document.getElementById('statAvgGuesses'),
  statSolved: document.getElementById('statSolved'),
  riddleArchiveList: document.getElementById('riddleArchiveList')
};

function formatCzechDate(dateKey) {
  const [y, m, d] = String(dateKey).split('-');
  if (!y || !m || !d) return dateKey;
  return `${Number(d)}. ${Number(m)}. ${y}`;
}

function checkWelcomeAuth() {
  if (!state.registered) {
    profileEls.welcomeAuthModal.style.display = 'flex';
  } else {
    profileEls.welcomeAuthModal.style.display = 'none';
  }
}

function renderProfile() {
  if (state.registered) {
    profileEls.editNickInput.value = state.nickname;
    profileEls.regStateInfo.textContent = `E-mail: ${state.email}`;
  }

  profileEls.statStreak.textContent = state.streak;
  profileEls.statBestStreak.textContent = state.bestStreak;
  profileEls.statTodayAttempts.textContent = state.todayAttempts;
  profileEls.statSolved.textContent = state.solvedCount;
  profileEls.statAvgGuesses.textContent = (state.solvedCount > 0 && state.totalWinGuesses > 0)
    ? (state.totalWinGuesses / state.solvedCount).toFixed(1).replace('.', ',')
    : '—';
}

async function renderRiddleArchive() {
  const archive = await loadRiddleArchive();
  profileEls.riddleArchiveList.innerHTML = '';

  if (archive.length === 0) {
    profileEls.riddleArchiveList.innerHTML = '<div class="empty-lb">Zatím zde nejsou žádné uložené hádanky.</div>';
    return;
  }

  archive.forEach(item => {
    const isSolved = state.solvedDates.includes(item.dateKey) || (item.dateKey === todayDateKey && state.todaySolved);
    const mainAns = Array.isArray(item.answers) && item.answers.length > 0 ? item.answers[0] : '';

    const card = document.createElement('div');
    card.className = 'archive-item';
    card.innerHTML = `
      <div class="archive-head">
        <span>📅 ${formatCzechDate(item.dateKey)}</span>
        <span>${isSolved ? '✓ Uhádnuto' : 'Neuhádnuto'}</span>
      </div>
      <div class="archive-question">${escapeHtml(item.text)}</div>
      <div class="archive-answer ${isSolved ? 'solved' : 'unsolved'}">
        ${isSolved ? `Správná odpověď: ${escapeHtml(mainAns)}` : '🔒 Odpověď je skrytá (tuto hádanku jsi neuhádl)'}
      </div>
    `;
    profileEls.riddleArchiveList.appendChild(card);
  });
}

function initProfileEvents() {
  profileEls.welcomeSubmitBtn.addEventListener('click', async () => {
    const name = profileEls.welcomeNameInput.value.trim();
    const email = profileEls.welcomeEmailInput.value.trim();

    if (!name) {
      profileEls.welcomeAuthErr.textContent = 'Zadej prosím své jméno.';
      profileEls.welcomeAuthErr.style.display = 'block';
      return;
    }
    if (!email || !email.includes('@')) {
      profileEls.welcomeAuthErr.textContent = 'Zadej prosím platný e-mail.';
      profileEls.welcomeAuthErr.style.display = 'block';
      return;
    }

    profileEls.welcomeAuthErr.style.display = 'none';
    profileEls.welcomeSubmitBtn.disabled = true;
    profileEls.welcomeSubmitBtn.textContent = 'Vstupuji...';

    await loginOrRegisterPlayer(name, email);
    profileEls.welcomeAuthModal.style.display = 'none';
    renderProfile();
    await refreshAllPlayers();
    await renderRiddleArchive();

    if (state.todaySolved && currentDailyRiddle) {
      lockGame(`<strong>🎉 Správně! Dnešní hádanku máš vyřešenou (${state.todayAttempts}. pokus).</strong><br>${currentDailyRiddle.explanation}`);
    }

    profileEls.welcomeSubmitBtn.disabled = false;
    profileEls.welcomeSubmitBtn.textContent = 'Vstoupit do hry';
  });

  profileEls.logoutPlayerBtn.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  });

  profileEls.saveNickBtn.addEventListener('click', async () => {
    const val = profileEls.editNickInput.value.trim();
    if (!val) return;
    state.nickname = val;
    saveState();
    await syncPlayerToLive();
    await refreshAllPlayers();
    profileEls.saveNickBtn.textContent = 'Uloženo ✓';
    setTimeout(() => { profileEls.saveNickBtn.textContent = 'Uložit jméno'; }, 1500);
  });
}