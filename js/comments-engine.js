function pickUniqueComment(category, tone) {
  const bank = tone === 'support' ? SUPPORT_COMMENTS : SARCASM_COMMENTS;
  const list = bank[category] || bank.ice;
  const used = Array.isArray(state.usedComments) ? state.usedComments : [];

  const unused = list.filter(msg => !used.includes(msg));
  const candidates = unused.length > 0 ? unused : list;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];

  if (!Array.isArray(state.usedComments)) state.usedComments = [];
  state.usedComments.push(chosen);
  state.lastSpecialAttempt = state.todayAttempts;
  state.lastSpecialTone = tone;
  return { text: chosen, tone };
}

function getSpecialGuessComment(status) {
  const attempts = state.todayAttempts;
  const guesses = state.todayGuesses;
  const sinceLast = attempts - (state.lastSpecialAttempt || 0);
  const nextBalancedTone = state.lastSpecialTone === 'sarcasm' ? 'support' : 'sarcasm';

  if (state.lastSpecialAttempt > 0 && sinceLast < 12) return null;

  let coldStreak = 0;
  for (let i = guesses.length - 1; i >= 0; i--) {
    if (guesses[i].status === 'ice' || guesses[i].status === 'snowflake') coldStreak++;
    else break;
  }

  if (coldStreak === 7) return pickUniqueComment(status, 'sarcasm');
  if (coldStreak === 15) return pickUniqueComment(status, nextBalancedTone);

  if (status === 'ice' && guesses.length >= 2) {
    const recent = guesses.slice(-4, -1);
    if (recent.some(g => g.status === 'fire' || g.status === 'volcano')) {
      return pickUniqueComment('ice', 'sarcasm');
    }
  }

  if ((status === 'fire' || status === 'volcano') && guesses.length >= 2) {
    const prev = guesses[guesses.length - 2];
    if (prev && (prev.status === 'ice' || prev.status === 'snowflake')) {
      return pickUniqueComment(status, 'support');
    }
  }

  if (status === 'volcano' && guesses.length >= 4) {
    if (guesses.slice(-4).every(g => g.status === 'volcano')) {
      return pickUniqueComment('volcano', nextBalancedTone);
    }
  }

  const rankOrder = { ice: 1, snowflake: 2, water: 3, sunlet: 4, sun: 5, fire: 6, volcano: 7 };
  if (guesses.length >= 4) {
    const g4 = guesses.slice(-4);
    if (
      rankOrder[g4[0].status] < rankOrder[g4[1].status] &&
      rankOrder[g4[1].status] < rankOrder[g4[2].status] &&
      rankOrder[g4[2].status] < rankOrder[g4[3].status]
    ) {
      return pickUniqueComment(status, 'support');
    }
  }

  if (attempts >= 12 && Math.random() < 0.065) {
    return pickUniqueComment(status, nextBalancedTone);
  }

  return null;
}

function getSpecialWinComment(attempts, difficulty) {
  if (attempts >= 60) return pickUniqueComment('win', 'sarcasm').text;
  if (attempts >= 30) return pickUniqueComment('win', Math.random() < 0.5 ? 'support' : 'sarcasm').text;
  if (attempts <= 3 || Number(difficulty) >= 9) return pickUniqueComment('win', 'support').text;
  return null;
}