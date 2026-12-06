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

function evaluateGuess(rawInput, riddle) {
  const guess = normalizeText(rawInput);
  if (!guess) return 'ice';

  const answers = (riddle.answers || []).map(normalizeText).filter(Boolean);
  const hints = (riddle.closeHints || []).map(normalizeText).filter(Boolean);

  // 1. VÝHRA
  for (const ans of answers) {
    if (guess === ans) return 'win';
    if (ans.length >= 5 && levenshtein(guess, ans) <= 1) return 'win';
  }

  // 2. SOPKA (doslova 2 písmena nebo těsný kořen od správné odpovědi)
  for (const ans of answers) {
    if (ans.length >= 4 && levenshtein(guess, ans) === 2) return 'volcano';
    if (ans.length >= 4 && guess.length >= 4 && (ans.includes(guess) || guess.includes(ans))) {
      return 'volcano';
    }
  }

  // 3. OHEŇ (přímá shoda s closeHints)
  for (const hint of hints) {
    if (guess === hint) return 'fire';
    if (hint.length >= 4 && levenshtein(guess, hint) <= 1) return 'fire';
  }

  // 4. SLUNCE (blízko nápovědnému slovu nebo shoda prvních 4 znaků)
  for (const hint of hints) {
    if (hint.length >= 4 && guess.length >= 4 && (hint.includes(guess) || guess.includes(hint))) {
      return 'sun';
    }
    if (hint.length >= 5 && levenshtein(guess, hint) === 2) return 'sun';
  }
  for (const ans of answers) {
    if (ans.length >= 4 && guess.length >= 4 && ans.slice(0, 4) === guess.slice(0, 4)) {
      return 'sun';
    }
  }

  // 5. SLUNÍČKO (shoda typu – číslo vs. číslo, nebo stejná první 2–3 písmena)
  const isGuessNum = /^\d+$/.test(guess);
  const isAnsNum = answers.some(a => /^\d+$/.test(a));
  if (isGuessNum && isAnsNum) return 'sunlet';

  for (const ans of answers) {
    if (ans.length >= 3 && guess.length >= 3 && ans.slice(0, 3) === guess.slice(0, 3)) {
      return 'sunlet';
    }
  }
  for (const hint of hints) {
    if (hint.length >= 3 && guess.length >= 3 && hint.slice(0, 3) === guess.slice(0, 3)) {
      return 'sunlet';
    }
  }

  // 6. VODA (alespoň trochu podobná délka a stejné počáteční písmeno nebo rozumné slovo)
  for (const ans of answers) {
    if (ans.length >= 3 && guess.length >= 3 && ans[0] === guess[0] && Math.abs(ans.length - guess.length) <= 2) {
      return 'water';
    }
  }

  // 7. VLOČKA vs. LED (úplné nesmysly, extrémně krátké/dlouhé vstupy nebo obrovský rozdíl délky jdou do ledu)
  const mainLen = answers[0] ? answers[0].length : 5;
  if (guess.length <= 2 || guess.length > 22 || Math.abs(guess.length - mainLen) >= 6) {
    return 'ice';
  }

  return 'snowflake';
}