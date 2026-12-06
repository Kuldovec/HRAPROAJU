let currentLbMode = 'guesses';

const lbEls = {
  totalPlayersCount: document.getElementById('totalPlayersCount'),
  leaderboardList: document.getElementById('leaderboardList'),
  statTodayRank: document.getElementById('statTodayRank')
};

function updateTodayRankInProfile() {
  const solvers = allPlayersCache
    .filter(p => p.todayDate === todayDateKey && p.todaySolved)
    .sort((a, b) => a.todayAttempts - b.todayAttempts || (a.todaySolvedAt || 0) - (b.todaySolvedAt || 0));

  if (!state.todaySolved || !state.registered || solvers.length === 0) {
    lbEls.statTodayRank.textContent = '—';
    return;
  }

  const myIndex = solvers.findIndex(p => p.isMe);
  lbEls.statTodayRank.textContent = myIndex !== -1 ? `${myIndex + 1}. z ${solvers.length}` : '—';
}

function renderLeaderboard() {
  lbEls.leaderboardList.innerHTML = '';
  lbEls.totalPlayersCount.textContent = `Registrovaní hráči: ${allPlayersCache.length}`;

  const isGuesses = currentLbMode === 'guesses';
  const list = isGuesses
    ? allPlayersCache
        .filter(p => p.todayDate === todayDateKey && p.todaySolved && p.todayAttempts > 0)
        .sort((a, b) => a.todayAttempts - b.todayAttempts || (a.todaySolvedAt || 0) - (b.todaySolvedAt || 0))
    : allPlayersCache
        .filter(p => (p.bestStreak || 0) > 0)
        .sort((a, b) => (b.bestStreak || 0) - (a.bestStreak || 0) || (b.streak || 0) - (a.streak || 0));

  if (list.length === 0) {
    lbEls.leaderboardList.innerHTML = `<div class="empty-lb">${
      isGuesses
        ? 'Dnes ještě nikdo neuhádl. Buď první a zapiš svůj výsledek!'
        : 'Zatím tu není žádná vítězná šňůra. Vyřeš dnešní hádanku!'
    }</div>`;
    return;
  }

  const medals = ['🥇', '🥈', '🥉'];

  list.forEach((p, idx) => {
    const row = document.createElement('div');
    row.className = `lb-row ${p.isMe ? 'me' : ''} ${idx === 0 ? 'top-1' : ''}`;

    const rankBadge = idx < 3 ? medals[idx] : `${idx + 1}.`;
    const val = isGuesses ? p.todayAttempts : (p.bestStreak || 0);
    const label = isGuesses
      ? (val === 1 ? '1 tip' : (val < 5 ? `${val} tipy` : `${val} tipů`))
      : (val === 1 ? '1 den' : (val < 5 ? `${val} dny` : `${val} dnů`));

    row.innerHTML = `
      <div class="lb-left">
        <span class="lb-rank">${rankBadge}</span>
        <span class="lb-name">${escapeHtml(p.name)}</span>
      </div>
      <div class="lb-value"><strong>${label}</strong></div>
    `;
    lbEls.leaderboardList.appendChild(row);
  });
}

function initLeaderboardEvents() {
  document.querySelectorAll('.lb-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.lb-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentLbMode = btn.dataset.mode;
      renderLeaderboard();
    });
  });
}