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
  statTodayAttempts: document.getElementById('statTodayAttempts'),
  statAvgGuesses: document.getElementById('statAvgGuesses'),
  statSolved: document.getElementById('statSolved'),
  badgesGrid: document.getElementById('badgesGrid'),
  riddleArchiveList: document.getElementById('riddleArchiveList')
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
    profileEls.editNickInput.value = state.nickname;
    profileEls.regStateInfo.textContent = `Účet: ${state.email}`;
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
    setTimeout(() => { profileEls.saveNickBtn.textContent = 'Uložit'; }, 1500);
  });
}