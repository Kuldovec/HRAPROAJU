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

// ČESKÉ VÝZNAMOVÉ OKRUHY (SLOVA V JEDNÉ SKUPINĚ MAJÍ VYSOKOU VÝZNAMOVOU BLÍZKOST)
const SEMANTIC_CLUSTERS = [
  ['chleb', 'chleba', 'rohlik', 'houska', 'pecivo', 'bageta', 'kolac', 'buchta', 'toast', 'mouka', 'pekárna', 'pekarna', 'kurka'],
  ['mapa', 'globus', 'atlas', 'plan', 'planek', 'krajina', 'svetadil', 'kontinent', 'zeme', 'zemepis', 'kompas', 'navigace', 'trasa', 'cesta', 'mesto', 'hora', 'reka', 'more', 'ocean'],
  ['cas', 'hodiny', 'hodina', 'minuta', 'sekunda', 'vterina', 'den', 'noc', 'tyden', 'mesic', 'rok', 'kalendar', 'budik', 'cifernik', 'rucicka', 'budoucnost', 'minulost', 'pritomnost'],
  ['dira', 'jama', 'otvor', 'tunel', 'propast', 'prasklina', 'skvira', 'mezera', 'nic', 'prazdno', 'vzduch', 'vakuum'],
  ['stin', 'tma', 'svetlo', 'slunce', 'mesic', 'lampa', 'zarovka', 'svicka', 'odraz', 'zrcadlo', 'paprsek'],
  ['ohen', 'plamen', 'jiskra', 'kour', 'popel', 'uhlik', 'drevo', 'zapalka', 'sirka', 'krb', 'taborak', 'teplo', 'zar'],
  ['voda', 'dest', 'kapka', 'snih', 'led', 'mrak', 'oblak', 'mlha', 'para', 'studanka', 'potok', 'jezero', 'rybnik'],
  ['kniha', 'knizka', 'stranka', 'list', 'pismeno', 'slovo', 'veta', 'pribeh', 'pohadka', 'noviny', 'casopis', 'sesit', 'papir', 'tuzka', 'pero', 'abeceda'],
  ['jmeno', 'prezdivka', 'nazev', 'titul', 'podpis', 'slovo', 'ja', 'clovek', 'osoba'],
  ['srdce', 'hlava', 'ruka', 'noha', 'oko', 'oci', 'ucho', 'usi', 'nos', 'pusa', 'usta', 'zub', 'zuby', 'jazyk', 'prst', 'prsty', 'mozek', 'krev', 'dech', 'hlas'],
  ['klavesnice', 'klavesa', 'pocitac', 'mys', 'monitor', 'obrazovka', 'mobil', 'telefon', 'displej', 'tlacitko'],
  ['klic', 'zamek', 'dvere', 'okno', 'klika', 'brana', 'vrata', 'dum', 'byt', 'strecha', 'zed', 'stena', 'podlaha', 'strop', 'schod', 'schody'],
  ['auto', 'kolo', 'bicykl', 'vlak', 'autobus', 'letadlo', 'lod', 'volant', 'motor', 'silnice', 'koleje'],
  ['pes', 'kocka', 'kun', 'krava', 'prase', 'ovce', 'ptak', 'ryba', 'had', 'mys', 'medved', 'vlk', 'liska', 'zajic', 'zvire'],
  ['strom', 'les', 'kvetina', 'ruze', 'trava', 'list', 'koren', 'vetev', 'jablko', 'hruska', 'ovoce', 'zelenina'],
  ['penize', 'mince', 'bankovka', 'koruna', 'zlato', 'stribro', 'poklad', 'penezenka', 'banka', 'bohatstvi'],
  ['tajemstvi', 'slib', 'ticho', 'zvuk', 'ozvena', 'hlas', 'myslenka', 'sen', 'pamet', 'vzpominka']
];

function getSemanticClusterScore(guess, targets) {
  const guessWords = guess.split(' ').filter(Boolean);
  let bestScore = 0;

  for (const cluster of SEMANTIC_CLUSTERS) {
    const targetInCluster = targets.some(t =>
      t.split(' ').some(tw => cluster.includes(tw))
    );
    if (!targetInCluster) continue;

    for (const gw of guessWords) {
      if (cluster.includes(gw)) {
        bestScore = Math.max(bestScore, 76);
      } else if (gw.length >= 4 && cluster.some(cw => cw.startsWith(gw.slice(0, 4)) || gw.startsWith(cw.slice(0, 4)))) {
        bestScore = Math.max(bestScore, 68);
      }
    }
  }
  return bestScore;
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

  // 1. PŘESNÁ VÝHRA (100 %)
  for (const ans of answers) {
    if (guess === ans) return { status: 'win', percent: 100 };
    if (ans.length >= 5 && levenshtein(guess, ans) <= 1) return { status: 'win', percent: 100 };
  }

  let bestPercent = 0;

  // 2. TVAROVÁ BLÍZKOST K ODPOVĚDI (92 % - 98 %)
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

  // 3. SHODA S NÁPOVĚDNÝMI SLOVY (closeHints -> 82 % - 90 %)
  for (const hint of hints) {
    if (guess === hint) bestPercent = Math.max(bestPercent, 89);
    else if (hint.length >= 4 && levenshtein(guess, hint) <= 1) bestPercent = Math.max(bestPercent, 85);
    else if (hint.length >= 4 && guess.length >= 4 && (hint.includes(guess) || guess.includes(hint))) {
      bestPercent = Math.max(bestPercent, 81);
    } else if (hint.length >= 3 && guess.length >= 3 && hint.slice(0, 3) === guess.slice(0, 3)) {
      bestPercent = Math.max(bestPercent, 56);
    }
  }

  // 4. VÝZNAMOVÁ BLÍZKOST PODLE SÉMANTICKÝCH OKRUHŮ (např. rohlík <-> chléb, glóbus <-> mapa)
  const clusterScore = getSemanticClusterScore(guess, allTargets);
  if (clusterScore > 0) {
    // Jemné rozlišení podle délky a společných písmen, aby slova neměla stejné číslo
    const ref = answers[0] || '';
    const lenDiff = Math.abs(guess.length - ref.length);
    const fineAdjust = Math.max(-6, Math.min(8, 5 - lenDiff * 2));
    bestPercent = Math.max(bestPercent, clusterScore + fineAdjust);
  }

  // 5. ZÁKLADNÍ STRUKTURÁLNÍ PODOBNOST (čísla, délka slova, společné znaky -> 5 % - 45 %)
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
  return {
    status: scoreToStatus(finalPercent),
    percent: finalPercent
  };
}