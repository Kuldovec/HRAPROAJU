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
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function evaluateGuess(rawInput, riddle) {
  const clean = normalizeText(rawInput);
  if (!clean) return 'ice';

  const answers = (riddle.answers || []).map(normalizeText).filter(Boolean);
  const hints = (riddle.closeHints || []).map(normalizeText).filter(Boolean);

  // 1. PŘESNÁ VÝHRA
  for (const ans of answers) {
    if (clean === ans) return 'win';
    if (ans.length >= 5 && levenshtein(clean, ans) === 1) return 'win';
  }

  // 2. HOŘÍ (těsně vedle – rozdíl 2 znaky nebo přesný kořen odpovědi)
  for (const ans of answers) {
    if (ans.length >= 4 && levenshtein(clean, ans) === 2) return 'burning';
    if (ans.length >= 4 && (clean.includes(ans) || ans.includes(clean))) return 'burning';
  }

  // 3. PŘIHOŘÍVÁ (trefeno nápovědné slovo nebo jeho těsná varianta)
  const words = clean.split(' ');
  for (const hint of hints) {
    if (clean.includes(hint) || hint.includes(clean)) return 'hot';
    for (const w of words) {
      if (w.length >= 4 && hint.length >= 4 && levenshtein(w, hint) <= 1) return 'hot';
    }
  }

  // 4. VLAŽNÉ (podobná délka nebo shoda prvních písmen / číselného typu)
  const isInputNum = /^\d+$/.test(clean);
  const isAnsNum = answers.some(a => /^\d+$/.test(a));
  if (isInputNum && isAnsNum) return 'warm';

  for (const ans of answers) {
    if (ans.length >= 3 && clean.length >= 3 && ans.slice(0, 2) === clean.slice(0, 2)) {
      return 'warm';
    }
  }

  // 5. SAMÁ VODA vs. LEDOVÁ
  if (clean.length >= 3 && answers.some(a => Math.abs(a.length - clean.length) <= 1)) {
    return 'water';
  }

  return 'ice';
}