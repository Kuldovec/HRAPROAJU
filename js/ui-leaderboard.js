let currentLbMode = 'guesses'; // 'guesses' | 'streak'

const lbEls = {
  leaderboardList: document.getElementById('leaderboardList'),
  totalPlayersCount: document.getElementById('totalPlayersCount')
};

function renderLeaderboard() {
  if (!lbEls.leaderboardList) return;

  if (lbEls.totalPlayersCount) {
    lbEls.totalPlayersCount.textContent = `Registrovaní hráči: ${allPlayersCache.length}`;
  }

  let sorted = [];
  if (currentLbMode === 'guesses') {
    const solvedPlayers = allPlayersCache
      .filter(p => p.todayDate === todayDateKey && p.todaySolved && p.todayAttempts > 0)
      .sort((a, b) =>
        (a.todayHints || 0) - (b.todayHints || 0) ||
        a.todayAttempts - b.todayAttempts ||
        (a.todaySolvedAt || 0) - (b.todaySolvedAt || 0)
      );

    const activeUnsolvedPlayers = allPlayersCache
      .filter(p =>
        p.todayDate === todayDateKey &&
        !p.todaySolved &&
        ((p.todayAttempts || 0) > 0 || (p.todayHints || 0) > 0)
      )
      .sort((a, b) =>
        (a.todayHints || 0) - (b.todayHints || 0) ||
        (b.todayAttempts || 0) - (a.todayAttempts || 0)
      );

    sorted = [...solvedPlayers, ...activeUnsolvedPlayers];
  } else {
    sorted = allPlayersCache
      .filter(p => (p.streak || 0) > 0)
      .sort((a, b) => (b.streak || 0) - (a.streak || 0) || (b.solvedCount || 0) - (a.solvedCount || 0));
  }

  lbEls.leaderboardList.innerHTML = '';

  if (sorted.length === 0) {
    const emptyText = currentLbMode === 'streak'
      ? 'Zatím nikdo nedrží aktivní vítěznou šňůru.'
      : 'Dnes ještě nikdo nezačal hádat. Buď první!';
    lbEls.leaderboardList.innerHTML = `<div class="empty-lb">${emptyText}</div>`;
    return;
  }

  let solvedRankCounter = 0;

  sorted.forEach((p) => {
    let rankBadge = '⏳';
    let topClass = '';
    let scoreHtml = '';

    if (currentLbMode === 'guesses') {
      const hintsUsed = p.todayHints || 0;
      const attempts = p.todayAttempts || 0;
      const tipLbl = attempts === 1 ? 'tip' : (attempts >= 2 && attempts <= 4 ? 'tipy' : 'tipů');
      const hintTag = hintsUsed > 0 ? `<small style="color:#fde047;">· ${hintsUsed} 💡</small>` : '';

      if (p.todaySolved) {
        solvedRankCounter++;
        rankBadge = solvedRankCounter === 1 ? '🥇' : (solvedRankCounter === 2 ? '🥈' : (solvedRankCounter === 3 ? '🥉' : `${solvedRankCounter}.`));
        if (solvedRankCounter <= 3) topClass = `top-${solvedRankCounter}`;
        scoreHtml = `<strong>${attempts} ${tipLbl}</strong>${hintTag}`;
      } else {
        rankBadge = '⏳';
        topClass = 'in-progress';
        scoreHtml = `<small style="color:#94a3b8;">hádá (${attempts} ${tipLbl})</small>${hintTag}`;
      }
    } else {
      solvedRankCounter++;
      rankBadge = solvedRankCounter === 1 ? '🥇' : (solvedRankCounter === 2 ? '🥈' : (solvedRankCounter === 3 ? '🥉' : `${solvedRankCounter}.`));
      if (solvedRankCounter <= 3) topClass = `top-${solvedRankCounter}`;

      const dLbl = p.streak === 1 ? 'den' : (p.streak < 5 ? 'dny' : 'dnů');
      scoreHtml = `<div class="lb-streak-pill"><strong>${p.streak} ${dLbl}</strong><span class="lb-sparkle-flame">🔥</span></div>`;
    }

    const row = document.createElement('div');
    row.className = `lb-row ${topClass} ${p.isMe ? 'me' : ''}`;
    if (!p.todaySolved && currentLbMode === 'guesses') {
      row.style.opacity = '0.82';
      row.style.borderStyle = 'dashed';
    }
    row.innerHTML = `
      <div class="lb-rank">${rankBadge}</div>
      <div class="lb-name" style="flex:1 1 auto; text-align:left;">${escapeHtml(p.name)}</div>
      <div class="lb-score" style="text-align:right; flex-shrink:0;">${scoreHtml}</div>
    `;
    lbEls.leaderboardList.appendChild(row);
  });
}

function initLeaderboardEvents() {
  document.querySelectorAll('.lb-tab-btn').forEach(btn => {
    if (btn.dataset.mode === 'stories') {
      btn.style.display = 'none';
      return;
    }
    btn.addEventListener('click', () => {
      document.querySelectorAll('.lb-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentLbMode = btn.dataset.mode === 'streak' ? 'streak' : 'guesses';
      renderLeaderboard();
    });
  });
}