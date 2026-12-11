let currentArchiveSort = 'date'; // 'date' | 'stars'

const profileEls = {
  profileNickDisplay: document.getElementById('profileNickDisplay'),
  statSolved: document.getElementById('statSolved'),
  statTodayAttempts: document.getElementById('statTodayAttempts'),
  statAvgGuesses: document.getElementById('statAvgGuesses'),
  statStreak: document.getElementById('statStreak'),
  badgesGrid: document.getElementById('badgesGrid'),
  riddleArchiveList: document.getElementById('riddleArchiveList'),
  copyShareUrlBtn: document.getElementById('copyShareUrlBtn')
};

const BADGE_DEFINITIONS = [
  { key: 'streak_365',   icon: '👑', name: 'Král roku',         desc: '365 vyřešených dnů za sebou bez zaváhání' },
  { key: 'hard_riddle',  icon: '🧠', name: 'Velmistr logiky',   desc: 'Vyřešení nejtěžší slovní hádanky (9–10/10)' },
  { key: 'hard_math',    icon: '📐', name: 'Matematický génius',desc: 'Vyřešení nejtěžší matematické otázky (9–10/10)' },
  { key: 'first_try',    icon: '🎯', name: 'První trefa',       desc: 'Uhádnutí dnešní výzvy hned na 1. pokus' },
  { key: 'streak_7',     icon: '🔥', name: 'Nezlomný týden',    desc: '7 vyřešených dnů v řadě bez přerušení' },
  { key: 'speedster',    icon: '⚡', name: 'Bleskový postřeh',  desc: 'Průměr pod 2 tipy (min. 5 vyřešených dnů)' }
];

function renderBadges() {
  if (!profileEls.badgesGrid) return;
  profileEls.badgesGrid.innerHTML = '';

  const userBadges = (state.badges && typeof state.badges === 'object') ? state.badges : {};

  BADGE_DEFINITIONS.forEach(def => {
    const raw = userBadges[def.key];
    let count = 0;
    let lastDate = '';

    if (typeof raw === 'number') {
      count = raw;
    } else if (raw && typeof raw === 'object') {
      count = Number(raw.count || 1);
      lastDate = raw.lastDate || '';
    } else if (typeof raw === 'string' && raw.length > 0) {
      count = 1;
      lastDate = raw;
    }

    const isUnlocked = count > 0;
    const card = document.createElement('div');
    card.className = `badge-card ${isUnlocked ? 'unlocked' : 'locked'}`;

    const countPill = count > 1 ? `<span class="badge-count-pill">${count}×</span>` : '';
    const dateLine = isUnlocked
      ? `<span class="badge-date">${lastDate ? `Získáno: ${escapeHtml(lastDate)}` : 'Získáno ✓'}</span>`
      : '';

    card.innerHTML = `
      ${countPill}
      <div class="badge-icon">${def.icon}</div>
      <div class="badge-info">
        <div class="badge-name">${def.name}</div>
        <div class="badge-desc">${def.desc}</div>
        ${dateLine}
      </div>
    `;
    profileEls.badgesGrid.appendChild(card);
  });
}

function renderProfile() {
  if (profileEls.profileNickDisplay) {
    profileEls.profileNickDisplay.textContent = state.nickname || 'Hráč';
  }
  if (profileEls.statSolved) profileEls.statSolved.textContent = state.solvedCount || 0;
  if (profileEls.statTodayAttempts) profileEls.statTodayAttempts.textContent = state.todayAttempts || 0;
  if (profileEls.statStreak) profileEls.statStreak.textContent = state.streak || 0;

  if (profileEls.statAvgGuesses) {
    if (state.solvedCount > 0 && state.totalWinGuesses > 0) {
      const avg = (state.totalWinGuesses / state.solvedCount).toFixed(1).replace('.', ',');
      profileEls.statAvgGuesses.textContent = avg;
    } else {
      profileEls.statAvgGuesses.textContent = '—';
    }
  }

  renderBadges();
}

function getAllHistoricalDateKeys(remoteKeys) {
  const set = new Set();

  // 1. Všechna data uložená ve Firebase až po dnešek
  remoteKeys.forEach(k => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(k) && k <= todayDateKey) set.add(k);
  });

  // 2. Všechna data, která hráč kdy vyřešil nebo ohodnotil
  (state.solvedDates || []).forEach(k => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(k) && k <= todayDateKey) set.add(k);
  });
  Object.keys(state.favoriteRiddles || {}).forEach(k => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(k) && k <= todayDateKey) set.add(k);
  });

  // 3. Doplníme minimálně posledních 30 dnů ze záložního seznamu hádanek, aby historie nebyla prázdná
  const totalBackDays = (typeof FALLBACK_RIDDLES !== 'undefined' && Array.isArray(FALLBACK_RIDDLES))
    ? Math.max(30, FALLBACK_RIDDLES.length)
    : 30;

  for (let offset = 0; offset < totalBackDays; offset++) {
    const dk = getPragueDateKey(-offset);
    if (dk <= todayDateKey) set.add(dk);
  }

  return Array.from(set);
}

async function renderRiddleArchive() {
  if (!profileEls.riddleArchiveList) return;

  let remoteRiddles = {};
  if (typeof FIREBASE_DB_URL !== 'undefined' && FIREBASE_DB_URL) {
    try {
      const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');
      const res = await fetch(`${cleanUrl}/daily_riddles.json`);
      const data = await res.json();
      if (data && typeof data === 'object') remoteRiddles = data;
    } catch (err) {
      console.warn('Chyba načítání archivu hádanek:', err);
    }
  }

  const solvedSet = new Set(Array.isArray(state.solvedDates) ? state.solvedDates : []);
  if (state.todaySolved) solvedSet.add(todayDateKey);

  const allDates = getAllHistoricalDateKeys(Object.keys(remoteRiddles));
  const items = [];
  const seenTexts = new Set();

  allDates.sort((a, b) => b.localeCompare(a)).forEach(dateKey => {
    let r = remoteRiddles[dateKey];
    if (!r && typeof getFallbackRiddleForDate === 'function') {
      r = getFallbackRiddleForDate(dateKey);
    }
    if (!r || !r.text) return;

    const isSolved = solvedSet.has(dateKey);
    // Dnešní hádanku ukážeme ve vzpomínkách až po jejím vyřešení, všechny starší dny ukážeme vždy
    if (dateKey === todayDateKey && !isSolved) return;

    // Pokud by záložní generátor vrátil duplicitní text pro dny bez databáze, přeskočíme duplicitu
    const normQuestion = r.text.trim().toLowerCase();
    if (!remoteRiddles[dateKey] && seenTexts.has(normQuestion)) return;
    seenTexts.add(normQuestion);

    const mainAnswer = Array.isArray(r.answers) && r.answers.length > 0 ? r.answers[0] : '—';
    const rawRating = state.favoriteRiddles ? state.favoriteRiddles[dateKey] : 0;
    const stars = rawRating === true ? 10 : Math.min(10, Math.max(0, Number(rawRating) || 0));

    items.push({
      dateKey,
      text: r.text,
      answer: mainAnswer,
      explanation: r.explanation || '',
      isSolved,
      stars
    });
  });

  profileEls.riddleArchiveList.innerHTML = '';

  if (items.length === 0) {
    profileEls.riddleArchiveList.innerHTML = '<div class="empty-lb">Zatím tu nejsou žádné minulé hádanky.</div>';
    return;
  }

  if (currentArchiveSort === 'stars') {
    items.sort((a, b) => b.stars - a.stars || b.dateKey.localeCompare(a.dateKey));
  } else {
    items.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  }

  items.forEach(item => {
    const card = document.createElement('div');
    card.className = 'archive-card';

    let starsHtml = '';
    for (let s = 1; s <= 10; s++) {
      const filled = s <= item.stars ? 'filled' : '';
      starsHtml += `<button type="button" class="star-rate-btn ${filled}" data-date="${item.dateKey}" data-star="${s}" title="Hodnotit ${s} z 10 hvězdiček">★</button>`;
    }

    const statusBadge = item.isSolved
      ? `<span class="arch-status-pill solved">✓ Vyřešeno</span>`
      : `<span class="arch-status-pill missed">Minulá výzva</span>`;

    const ratingLabel = item.stars > 0 ? `<span class="star-score-tag">${item.stars}/10</span>` : '';

    card.innerHTML = `
      <div class="archive-card-top">
        <div class="archive-badges-left">
          <span class="archive-date-badge">📅 ${formatCzechDate(item.dateKey)}</span>
          ${statusBadge}
        </div>
        <div class="star-rating-wrap">
          <div class="star-rating-row ten-stars" aria-label="Hodnocení hádanky 1 až 10 hvězdiček">
            ${starsHtml}
          </div>
          ${ratingLabel}
        </div>
      </div>
      <div class="archive-question">${escapeHtml(item.text)}</div>
      <div class="archive-answer-pill">
        <span>Správná odpověď:</span> <strong>${escapeHtml(item.answer)}</strong>
      </div>
      ${item.explanation ? `<div class="archive-exp-text">${escapeHtml(item.explanation)}</div>` : ''}
    `;
    profileEls.riddleArchiveList.appendChild(card);
  });

  profileEls.riddleArchiveList.querySelectorAll('.star-rate-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const dk = btn.dataset.date;
      const clickedStar = Number(btn.dataset.star);
      const currentVal = Number(state.favoriteRiddles[dk] || 0);

      if (currentVal === clickedStar) {
        delete state.favoriteRiddles[dk];
      } else {
        state.favoriteRiddles[dk] = clickedStar;
      }

      saveState();
      await renderRiddleArchive();
      await syncPlayerToLive();
    });
  });
}

function logoutCurrentPlayer() {
  if (!confirm('Opravdu se chceš odhlásit ze svého účtu?')) return;

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch { /* ignorovat */ }

  state = {
    ...defaultState,
    todayDate: todayDateKey
  };
  saveState();

  // Zobrazíme přihlašovací okno nebo obnovíme aplikaci
  const welcomeModal = document.getElementById('welcomeModal');
  if (welcomeModal) {
    welcomeModal.style.display = 'flex';
  }
  window.location.reload();
}

function initProfileEvents() {
  document.querySelectorAll('.archive-sort-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      document.querySelectorAll('.archive-sort-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentArchiveSort = btn.dataset.sort;
      await renderRiddleArchive();
    });
  });

  // Oprava tlačítka „Odhlásit se z účtu“ (najde ho podle ID i podle textu)
  const logoutBtn = document.getElementById('logoutPlayerBtn')
    || document.getElementById('logoutBtn')
    || Array.from(document.querySelectorAll('#tab-profile button, .btn-logout')).find(
      b => /odhl[aá]sit/i.test(b.textContent || '')
    );

  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      logoutCurrentPlayer();
    });
  }

  if (profileEls.copyShareUrlBtn) {
    profileEls.copyShareUrlBtn.addEventListener('click', async () => {
      const urlText = 'https://pismeno.vercel.app';
      try {
        await navigator.clipboard.writeText(urlText);
        profileEls.copyShareUrlBtn.textContent = 'Zkopírováno ✓';
        profileEls.copyShareUrlBtn.classList.add('copied');
        setTimeout(() => {
          profileEls.copyShareUrlBtn.textContent = 'Kopírovat';
          profileEls.copyShareUrlBtn.classList.remove('copied');
        }, 2200);
      } catch {
        alert('Odkaz ke sdílení: ' + urlText);
      }
    });
  }
}