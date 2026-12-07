let currentDailyStory = null;

const FALLBACK_CZ_STORY = {
  dateKey: todayDateKey,
  title: 'Poslední potlesk v lóži',
  publicPrompt:
    'Slavný operní dirigent byl nalezen mrtev ve své soukromé lóži těsně po skončení premiéry. Dveře byly zamčené zevnitř, na těle neměl žádné stopy po zápase ani jedu a na stole před ním ležela jen prázdná sklenička a rozbité kapesní hodinky zastavené přesně ve 22:14. Vrah nikdy do lóže nevstoupil. Jak zemřel?',
  imageUrl: '',
  totalClues: 4
};

function getStoryProgressKey(dateKey) {
  const pid = state.playerId || 'guest';
  return `pismeno_story_${pid}_${dateKey}`;
}

function loadLocalStoryProgress(dateKey) {
  const raw = localStorage.getItem(getStoryProgressKey(dateKey));
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      return {
        questionsCount: Number(parsed.questionsCount || 0),
        hintsUsed: Array.isArray(parsed.hintsUsed) ? parsed.hintsUsed : [],
        cluesFound: Array.isArray(parsed.cluesFound) ? parsed.cluesFound : [],
        log: Array.isArray(parsed.log) ? parsed.log : [],
        solved: Boolean(parsed.solved),
        solvedAt: parsed.solvedAt || null,
        secretTruth: parsed.secretTruth || null
      };
    } catch (e) {}
  }
  return {
    questionsCount: 0,
    hintsUsed: [],
    cluesFound: [],
    log: [],
    solved: false,
    solvedAt: null,
    secretTruth: null
  };
}

function saveLocalStoryProgress(dateKey, progress) {
  localStorage.setItem(getStoryProgressKey(dateKey), JSON.stringify(progress));
}

async function fetchTodayStory() {
  try {
    const res = await fetch('/api/generate-story');
    if (res.ok) {
      const data = await res.json();
      if (data && data.story && data.story.publicPrompt) {
        currentDailyStory = data.story;
        return data.story;
      }
    }
  } catch (err) {
    console.warn('Chyba načítání Černé historky:', err);
  }

  currentDailyStory = { ...FALLBACK_CZ_STORY, dateKey: todayDateKey };
  return currentDailyStory;
}

async function sendDetectiveRequest(payload) {
  const res = await fetch('/api/ask-detective', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Vypravěč neodpovídá.');
  return await res.json();
}