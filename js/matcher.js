function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function scoreToStatus(percent) {
  if (percent >= 100) return 'win';
  if (percent >= 92) return 'volcano';
  if (percent >= 80) return 'fire';
  if (percent >= 65) return 'sun';
  if (percent >= 50) return 'sunlet';
  if (percent >= 30) return 'water';
  if (percent >= 15) return 'snowflake';
  return 'ice';
}

function evaluateGuess(rawInput, riddle) {
  const guess = normalizeText(rawInput);
  if (!guess) return { status: 'ice', percent: 0 };

  const answers = (riddle.answers || []).map(normalizeText).filter(Boolean);
  const hints = (riddle.closeHints || []).map(normalizeText).filter(Boolean);
  const allTargets = [...answers, ...hints];

  for (const ans of answers) {
    if (guess === ans) return { status: 'win', percent: 100 };
    if (ans.length >= 5 && levenshtein(guess, ans) <= 1) return { status: 'win', percent: 100 };
  }

  let bestPercent = 0;

  for (const ans of answers) {
    if (ans.length >= 4) {
      const dist = levenshtein(guess, ans);
      if (dist === 2) bestPercent = Math.max(bestPercent, 95);
      else if (dist === 3 && ans.length >= 6) bestPercent = Math.max(bestPercent, 88);

      if (guess.length >= 4 && (ans.includes(guess) || guess.includes(ans))) {
        bestPercent = Math.max(bestPercent, 93);
      }
      if (guess.length >= 4 && ans.slice(0, 4) === guess.slice(0, 4)) {
        bestPercent = Math.max(bestPercent, 74);
      }
      if (guess.length >= 3 && ans.slice(0, 3) === guess.slice(0, 3)) {
        bestPercent = Math.max(bestPercent, 58);
      }
    }
  }

  for (const hint of hints) {
    if (guess === hint) bestPercent = Math.max(bestPercent, 89);
    else if (hint.length >= 4 && levenshtein(guess, hint) <= 1) bestPercent = Math.max(bestPercent, 85);
    else if (hint.length >= 4 && guess.length >= 4 && (hint.includes(guess) || guess.includes(hint))) {
      bestPercent = Math.max(bestPercent, 81);
    } else if (hint.length >= 3 && guess.length >= 3 && hint.slice(0, 3) === guess.slice(0, 3)) {
      bestPercent = Math.max(bestPercent, 56);
    }
  }

  const clusterScore = getSemanticClusterScore(guess, allTargets);
  if (clusterScore > 0) {
    const ref = answers[0] || '';
    const lenDiff = Math.abs(guess.length - ref.length);
    const fineAdjust = Math.max(-6, Math.min(8, 5 - lenDiff * 2));
    bestPercent = Math.max(bestPercent, clusterScore + fineAdjust);
  }

  if (bestPercent === 0) {
    const isGuessNum = /^\d+$/.test(guess);
    const isAnsNum = answers.some(a => /^\d+$/.test(a));

    if (isGuessNum && isAnsNum) {
      const gNum = Number(guess);
      const aNum = Number(answers.find(a => /^\d+$/.test(a)));
      const ratio = aNum > 0 ? Math.min(gNum, aNum) / Math.max(gNum, aNum) : 0;
      bestPercent = Math.round(50 + ratio * 38);
    } else if (guess.length <= 2 || guess.length > 22) {
      bestPercent = Math.min(12, guess.length * 4);
    } else {
      const ref = answers[0] || 'slovo';
      const setA = new Set(guess.replace(/\s/g, '').split(''));
      const setB = new Set(ref.replace(/\s/g, '').split(''));
      let shared = 0;
      setA.forEach(ch => { if (setB.has(ch)) shared++; });
      const overlapRatio = shared / Math.max(setA.size, setB.size, 1);
      const lenPenalty = Math.min(15, Math.abs(guess.length - ref.length) * 3);
      bestPercent = Math.max(4, Math.min(44, Math.round(12 + overlapRatio * 34 - lenPenalty)));
    }
  }

  const finalPercent = Math.max(1, Math.min(99, Math.round(bestPercent)));
  return { status: scoreToStatus(finalPercent), percent: finalPercent };
}