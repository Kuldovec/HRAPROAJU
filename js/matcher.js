function normalizeText(str) {
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const matrix = Array.from({ length: b.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      matrix[i][j] = b[i - 1] === a[j - 1]
        ? matrix[i - 1][j - 1]
        : Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1);
    }
  }
  return matrix[b.length][a.length];
}

function evaluateGuess(rawInput, riddle) {
  const normInput = normalizeText(rawInput);
  if (!normInput) return 'empty';

  const inputWords = normInput.split(' ');

  const isWin = riddle.answers.some(ans => {
    const normAns = normalizeText(ans);
    if (normInput === normAns) return true;
    if (normAns.length >= 3 && (` ${normInput} `).includes(` ${normAns} `)) return true;

    const ansWords = normAns.split(' ');
    return ansWords.every(aw =>
      inputWords.some(iw =>
        iw === aw ||
        (aw.length >= 4 && iw.startsWith(aw)) ||
        (aw.length >= 5 && levenshtein(iw, aw) <= 1)
      )
    );
  });

  if (isWin) return 'win';

  const hints = riddle.closeHints || [];
  const isClose = hints.some(hint => {
    const normHint = normalizeText(hint);
    if ((` ${normInput} `).includes(` ${normHint} `)) return true;
    return inputWords.some(iw =>
      iw === normHint ||
      (normHint.length >= 4 && iw.startsWith(normHint.slice(0, 4))) ||
      (normHint.length >= 5 && levenshtein(iw, normHint) <= 1)
    );
  });

  if (isClose) return 'close';

  return 'wrong';
}