let currentArchiveSort = 'date';

const profileEls = {
  welcomeAuthModal: document.getElementById('welcomeAuthModal'),
  authLoginView: document.getElementById('authLoginView'),
  authRegisterView: document.getElementById('authRegisterView'),
  showRegisterViewBtn: document.getElementById('showRegisterViewBtn'),
  showLoginViewBtn: document.getElementById('showLoginViewBtn'),
  loginNickInput: document.getElementById('loginNickInput'),
  loginPassInput: document.getElementById('loginPassInput'),
  loginAuthErr: document.getElementById('loginAuthErr'),
  loginSubmitBtn: document.getElementById('loginSubmitBtn'),
  regNickInput: document.getElementById('regNickInput'),
  regPassInput: document.getElementById('regPassInput'),
  regAuthErr: document.getElementById('regAuthErr'),
  regSubmitBtn: document.getElementById('regSubmitBtn'),
  profileNickDisplay: document.getElementById('profileNickDisplay'),
  logoutPlayerBtn: document.getElementById('logoutPlayerBtn'),
  statStreak: document.getElementById('statStreak'),
  statTodayAttempts: document.getElementById('statTodayAttempts'),
  statAvgGuesses: document.getElementById('statAvgGuesses'),
  statSolved: document.getElementById('statSolved'),
  badgesGrid: document.getElementById('badgesGrid'),
  riddleArchiveList: document.getElementById('riddleArchiveList'),
  shareGameUrl: document.getElementById('shareGameUrl'),
  copyShareUrlBtn: document.getElementById('copyShareUrlBtn')
};

const BADGE_DEFINITIONS = [
  {
    key: 'streak_365',
    icon: '👑',
    name: 'Král roku',
    desc: '365 vyřešených dnů za sebou bez zaváhání'
  },
  {
    key: 'hard_riddle',
    icon: '🧠',
    name: 'Velmistr logiky',
    desc: 'Vyřešení nejtěžší slovní hádanky (9–10/10)'
  },
  {
    key: 'hard_math',
    icon: '📐',
    name: 'Matematický génius',
    desc: 'Vyřešení nejtěžší matematické otázky (9–10/10)'
  },
  {
    key: 'first_try',
    icon: '🎯',
    name: 'První trefa',
    desc: 'Uhádnutí dnešní výzvy hned na 1. pokus'
  },
  {
    key: 'streak_7',
    icon: '🔥',
    name: 'Nezlomný týden',
    desc: '7 vyřešených dnů v řadě bez přerušení'
  },
  {
    key: 'speedster',
    icon: '⚡',
    name: 'Bleskový postřeh',
    desc: 'Průměr pod 2 tipy (min. 5 vyřešených dnů)'
  }
];

function formatCzechDate(dateKey) {
  const [y, m, d] = String(dateKey).split('-');
  if (!y || !m || !d) return dateKey;
  return `${Number(d)}. ${Number(m)}. ${y}`;
}

function checkWelcomeAuth() {
  if (!state.registered) {
    profileEls.authLoginView.style.display = 'block';
    profileEls.authRegisterView.style.display = 'none';
    profileEls.welcomeAuthModal.style.display = 'flex';
  } else {
    profileEls.welcomeAuthModal.style.display = 'none';
  }
}

function renderBadges() {
  if (!profileEls.badgesGrid) return;
  profileEls.badgesGrid.innerHTML = '';

  BADGE_DEFINITIONS.forEach(b => {
    const unlockedDate = state.badges[b.key];
    const isUnlocked = Boolean(unlockedDate);

    const card = document.createElement('div');
    card.className = `badge-card ${isUnlocked ? 'unlocked' : 'locked'}`;
    card.innerHTML = `
      <div class="badge-icon">${b.icon}</div>
      <div class="badge-body">
        <div class="badge-name">${b.name}</div>
        <div class="badge-desc">${b.desc}</div>
        ${isUnlocked ? `<div class="badge-date">Získáno: ${escapeHtml(unlockedDate)}</div>` : ''}
      </div>
    `;
    profileEls.badgesGrid.appendChild(card);
  });
}

function renderProfile() {
  if (state.registered) {
    profileEls.profileNickDisplay.textContent = state.nickname;
  }

  profileEls.statStreak.textContent = state.streak;
  profileEls.statTodayAttempts.textContent = state.todayAttempts;
  profileEls.statSolved.textContent = state.solvedCount;
  profileEls.statAvgGuesses.textContent = (state.solvedCount > 0 && state.totalWinGuesses > 0)
    ? (state.totalWinGuesses / state.solvedCount).toFixed(1).replace('.', ',')
    : '—';

  renderBadges();
}

async function renderRiddleArchive() {
  const archive = await loadRiddleArchive();
  profileEls.riddleArchiveList.innerHTML = '';

  if (archive.length === 0) {
    profileEls.riddleArchiveList.innerHTML = '<div class="empty-lb">Zatím zde nejsou žádné uložené hádanky.</div>';
    return;
  }

  const sortedArchive = [...archive].sort((a, b) => {
    if (currentArchiveSort === 'stars') {
      const starsA = Number(state.favoriteRiddles[a.dateKey] || 0);
      const starsB = Number(state.favoriteRiddles[b.dateKey] || 0);
      if (starsB !== starsA) return starsB - starsA;
    }
    return b.dateKey.localeCompare(a.dateKey);
  });

  sortedArchive.forEach(item => {
    const isToday = item.dateKey === todayDateKey;
    const isSolved = state.solvedDates.includes(item.dateKey) || (isToday && state.todaySolved);
    const mainAns = Array.isArray(item.answers) && item.answers.length > 0 ? item.answers[0] : '—';
    const currentStars = Number(state.favoriteRiddles[item.dateKey] || 0);

    const card = document.createElement('div');
    card.className = `archive-item ${currentStars > 0 ? 'is-starred' : ''}`;

    let starsHtml = '';
    for (let s = 1; s <= 3; s++) {
      starsHtml += `<button type="button" class="star-btn ${s <= currentStars ? 'active' : ''}" data-star="${s}" title="${s} ${s === 1 ? 'hvězdička' : 'hvězdičky'}">⭐</button>`;
    }

    let answerBlockHtml = '';
    if (isSolved) {
      answerBlockHtml = `<div class="archive-answer solved">✓ Správná odpověď: ${escapeHtml(mainAns)}</div>`;
    } else if (isToday) {
      answerBlockHtml = `<div class="archive-answer unsolved">🔒 Dnešní hádanka zatím čeká na rozluštění</div>`;
    } else {
      answerBlockHtml = `<div class="archive-answer faded-missed">Správná odpověď: ${escapeHtml(mainAns)} (neuhádnuto)</div>`;
    }

    card.innerHTML = `
      <div class="archive-head">
        <span class="archive-date-badge">📅 ${formatCzechDate(item.dateKey)}</span>
        <div class="star-rating-group" aria-label="Oblíbenost hádanky">${starsHtml}</div>
      </div>
      <div class="archive-question">${escapeHtml(item.text)}</div>
      ${answerBlockHtml}
    `;

    card.querySelectorAll('.star-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const clickedStar = Number(btn.dataset.star);
        const nextRating = (state.favoriteRiddles[item.dateKey] === clickedStar) ? 0 : clickedStar;
        if (nextRating === 0) {
          delete state.favoriteRiddles[item.dateKey];
        } else {
          state.favoriteRiddles[item.dateKey] = nextRating;
        }
        saveState();
        renderRiddleArchive();
        await syncPlayerToLive();
      });
    });

    profileEls.riddleArchiveList.appendChild(card);
  });
}

async function finishAuthSuccess() {
  profileEls.welcomeAuthModal.style.display = 'none';
  renderProfile();
  renderGuessHistory();
  await refreshAllPlayers();
  await renderRiddleArchive();

  if (state.todaySolved && currentDailyRiddle) {
    lockGame();
  } else {
    gameEls.answerInput.disabled = false;
    gameEls.submitBtn.disabled = false;
    if (!systemConfig.maintenance) gameEls.answerInput.focus();
  }
}

function initProfileEvents() {
  document.querySelectorAll('.archive-sort-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.archive-sort-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentArchiveSort = btn.dataset.sort;
      renderRiddleArchive();
    });
  });

  profileEls.showRegisterViewBtn.addEventListener('click', () => {
    profileEls.loginAuthErr.style.display = 'none';
    profileEls.authLoginView.style.display = 'none';
    profileEls.authRegisterView.style.display = 'block';
    profileEls.regNickInput.focus();
  });

  profileEls.showLoginViewBtn.addEventListener('click', () => {
    profileEls.regAuthErr.style.display = 'none';
    profileEls.authRegisterView.style.display = 'none';
    profileEls.authLoginView.style.display = 'block';
    profileEls.loginNickInput.focus();
  });

  profileEls.loginSubmitBtn.addEventListener('click', async () => {
    const nick = profileEls.loginNickInput.value.trim();
    const pass = profileEls.loginPassInput.value;

    if (!nick || !pass) {
      profileEls.loginAuthErr.textContent = 'Vyplň prosím přezdívku i heslo.';
      profileEls.loginAuthErr.style.display = 'block';
      return;
    }

    profileEls.loginAuthErr.style.display = 'none';
    profileEls.loginSubmitBtn.disabled = true;
    profileEls.loginSubmitBtn.textContent = 'Přihlašuji...';

    try {
      await loginExistingPlayer(nick, pass);
      await finishAuthSuccess();
    } catch (err) {
      profileEls.loginAuthErr.textContent = err.message;
      profileEls.loginAuthErr.style.display = 'block';
    } finally {
      profileEls.loginSubmitBtn.disabled = false;
      profileEls.loginSubmitBtn.textContent = 'Přihlásit se';
    }
  });

  profileEls.regSubmitBtn.addEventListener('click', async () => {
    const nick = profileEls.regNickInput.value.trim();
    const pass = profileEls.regPassInput.value;

    if (!nick) {
      profileEls.regAuthErr.textContent = 'Zadej prosím přezdívku.';
      profileEls.regAuthErr.style.display = 'block';
      return;
    }
    if (!pass || pass.length < 4) {
      profileEls.regAuthErr.textContent = 'Heslo musí mít alespoň 4 znaky.';
      profileEls.regAuthErr.style.display = 'block';
      return;
    }

    profileEls.regAuthErr.style.display = 'none';
    profileEls.regSubmitBtn.disabled = true;
    profileEls.regSubmitBtn.textContent = 'Vytvářím účet...';

    try {
      await registerNewPlayer(nick, pass);
      await finishAuthSuccess();
    } catch (err) {
      profileEls.regAuthErr.textContent = err.message;
      profileEls.regAuthErr.style.display = 'block';
    } finally {
      profileEls.regSubmitBtn.disabled = false;
      profileEls.regSubmitBtn.textContent = 'Registrace a vstup do hry';
    }
  });

  if (profileEls.copyShareUrlBtn) {
    profileEls.copyShareUrlBtn.addEventListener('click', async () => {
      const urlText = profileEls.shareGameUrl.textContent.trim();
      try {
        await navigator.clipboard.writeText(urlText);
        profileEls.copyShareUrlBtn.textContent = 'Zkopírováno ✓';
        setTimeout(() => { profileEls.copyShareUrlBtn.textContent = 'Kopírovat'; }, 2000);
      } catch (err) {
        window.prompt('Zkopíruj odkaz na hru:', urlText);
      }
    });
  }

  profileEls.logoutPlayerBtn.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  });
}