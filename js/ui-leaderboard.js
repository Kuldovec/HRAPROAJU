let currentLbMode = 'guesses'; // 'guesses' | 'streak' | 'stories'

const lbEls = {
  leaderboardList: document.getElementById('leaderboardList'),
  totalPlayersCount: document.getElementById('totalPlayersCount')
};

function renderLeaderboard() {
  lbEls.totalPlayersCount.textContent = `Registrovaní hráči: ${allPlayersCache.length}`;

  let sorted = [];
  if (currentLbMode === 'stories') {
    // 1. Primárně podle počtu použitých nápověd (0 nápověd je nejvýše)
    // 2. Sekundárně podle počtu položených otázek
    // 3. Při shodě podle času vyřešení
    sorted = allPlayersCache
      .filter(p => p.todayStoryDate === todayDateKey && p.todayStorySolved && p.todayStoryQuestions > 0)
      .sort((a, b) =>
        (a.todayStoryHints || 0) - (b.todayStoryHints || 0) ||
        a.todayStoryQuestions - b.todayStoryQuestions ||
        (a.todayStorySolvedAt || 0) - (b.todayStorySolvedAt || 0)
      );
  } else if (currentLbMode === 'guesses') {
    sorted = allPlayersCache
      .filter(p => p.todayDate === todayDateKey && p.todaySolved && p.todayAttempts > 0)
      .sort((a, b) => a.todayAttempts - b.todayAttempts || (a.todaySolvedAt || 0) - (b.todaySolvedAt || 0));
  } else {
    sorted = allPlayersCache
      .filter(p => (p.streak || 0) > 0)
      .sort((a, b) => (b.streak || 0) - (a.streak || 0) || (b.solvedCount || 0) - (a.solvedCount || 0));
  }

  lbEls.leaderboardList.innerHTML = '';

  if (sorted.length === 0) {
    let emptyText = 'Dnes ještě nikdo dnešní hádanku nevyřešil. Buď první!';
    if (currentLbMode === 'stories') emptyText = 'Dnešní Černou historku ještě nikdo nerozlouskl. Budeš první detektiv?';
    if (currentLbMode === 'streak') emptyText = 'Zatím nikdo nedrží aktivní vítěznou šňůru.';
    lbEls.leaderboardList.innerHTML = `<div class="empty-lb">${emptyText}</div>`;
    return;
  }

  sorted.forEach((p, idx) => {
    const rank = idx + 1;
    let rankBadge = `${rank}.`;
    let topClass = '';
    if (rank === 1) { rankBadge = '🥇'; topClass = 'top-1'; }
    else if (rank === 2) { rankBadge = '🥈'; topClass = 'top-2'; }
    else if (rank === 3) { rankBadge = '🥉'; topClass = 'top-3'; }

    let scoreHtml = '';
    if (currentLbMode === 'stories') {
      const h = p.todayStoryHints || 0;
      const q = p.todayStoryQuestions || 0;
      const hLbl = h === 1 ? 'nápověda' : (h >= 2 && h <= 4 ? 'nápovědy' : 'nápověd');
      const qLbl = q === 1 ? 'otázka' : (q >= 2 && q <= 4 ? 'otázky' : 'otázek');
      scoreHtml = `<strong>${h} ${hLbl}</strong><small>${q} ${qLbl}</small>`;
    } else if (currentLbMode === 'guesses') {
      const lbl = p.todayAttempts === 1 ? 'tip' : (p.todayAttempts < 5 ? 'tipy' : 'tipů');
      scoreHtml = `<strong>${p.todayAttempts} ${lbl}</strong><small>šňůra ${p.streak || 0} 🔥</small>`;
    } else {
      const dLbl = p.streak === 1 ? 'den' : (p.streak < 5 ? 'dny' : 'dnů');
      scoreHtml = `<strong>${p.streak} ${dLbl} 🔥</strong><small>celkem ${p.solvedCount || 0}×</small>`;
    }

    const row = document.createElement('div');
    row.className = `lb-row ${topClass} ${p.isMe ? 'me' : ''}`;
    row.innerHTML = `
      <div class="lb-rank">${rankBadge}</div>
      <div class="lb-name">${escapeHtml(p.name)}${p.isMe ? '<span class="me-tag">TY</span>' : ''}</div>
      <div class="lb-score">${scoreHtml}</div>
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