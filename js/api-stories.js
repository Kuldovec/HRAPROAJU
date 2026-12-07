let currentDailyStory = null;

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
      if (data && data.story) {
        currentDailyStory = data.story;
        return data.story;
      }
    }
  } catch (err) {
    console.warn('Chyba načítání Černé historky:', err);
  }

  // Záložní offline případ pro testování
  currentDailyStory = {
    dateKey: todayDateKey,
    title: 'Poslední zápalka',
    publicPrompt: 'Uprostřed nehostinné pouště leží mrtvý nahý muž. Kolem něj nejsou žádné stopy po autě ani po jiných lidech, jen v zaťaté pěsti drží zlomenou dřevěnou sirku. Co se mu stalo?',
    imageUrl: 'https://image.pollinations.ai/prompt/dead%20man%20in%20desert%20holding%20a%20broken%20matchstick,%20dark%20noir%20charcoal%20sketch,%20red%20and%20black%20shadows,%20no%20text?width=800&height=450&nologo=true',
    totalClues: 4
  };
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