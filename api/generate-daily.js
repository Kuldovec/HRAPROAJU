export default async function handler(req, res) {
  const FIREBASE_DB_URL = process.env.FIREBASE_DB_URL;
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  if (!FIREBASE_DB_URL || !GEMINI_API_KEY) {
    return res.status(500).json({ error: 'Chybí FIREBASE_DB_URL nebo GEMINI_API_KEY ve Vercel Environment Variables.' });
  }

  const pragueNow = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Prague' }));
  const targetDate = new Date(pragueNow.getTime() + 60 * 60 * 1000);
  const year = targetDate.getFullYear();
  const month = String(targetDate.getMonth() + 1).padStart(2, '0');
  const day = String(targetDate.getDate()).padStart(2, '0');
  const dateKey = `${year}-${month}-${day}`;

  const cleanUrl = FIREBASE_DB_URL.replace(/\/$/, '');

  try {
    const checkRes = await fetch(`${cleanUrl}/daily_riddles/${dateKey}.json`);
    const existing = await checkRes.json();
    if (existing && existing.text) {
      await fetch(`${cleanUrl}/current_riddle.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(existing)
      });
      return res.status(200).json({ status: 'already_exists', dateKey });
    }

    const historyRes = await fetch(`${cleanUrl}/daily_riddles.json`);
    const historyData = await historyRes.json();
    const forbidden = historyData
      ? Object.values(historyData).slice(-100).map(item => `${item.text} (${(item.answers || [])[0]})`)
      : [];

    const prompt = `Vymysli 1 originální, chytrou českou hádanku, logický chyták nebo matematický hlavolam.
Pravidla:
- ŽÁDNÉ jazykolamy ani doplňování slov do říkanek. Pouze logické hádanky, slovní chytáky nebo matematické úlohy.
- Nesmí se opakovat ani být podobná těmto předchozím hádankám: [${forbidden.join(' | ')}].
- Odpověď musí být jednoznačná (1 až 3 slova).
- Ohodnoť reálnou obtížnost celé číslo od 0 do 10 (0 = banální, 5 = střední, 10 = extrémně těžký chyták).
- Vrať POUZE čistý JSON objekt bez markdownu v tomto formátu:
{
  "text": "Text samotné hádanky v češtině",
  "difficulty": 5,
  "answers": ["hlavni odpoved", "synonymum 1", "synonymum 2"],
  "closeHints": ["klicove slovo 1", "klicove slovo 2", "klicove slovo 3"],
  "explanation": "Krátké a jasné vysvětlení, proč je to správně."
}`;

    const aiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.9,
            responseMimeType: 'application/json'
          }
        })
      }
    );

    const aiData = await aiRes.json();
    const rawText = aiData?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return res.status(502).json({ error: 'AI nevrátila platnou odpověď.', details: aiData });
    }

    const parsed = JSON.parse(rawText);
    const diffScore = Math.min(10, Math.max(0, Number.isFinite(Number(parsed.difficulty)) ? Math.round(Number(parsed.difficulty)) : 5));

    const newRiddle = {
      id: `daily_${dateKey}`,
      dateKey,
      difficulty: diffScore,
      text: parsed.text.trim(),
      answers: parsed.answers,
      closeHints: parsed.closeHints || [],
      explanation: parsed.explanation || '',
      createdAt: Date.now()
    };

    await fetch(`${cleanUrl}/daily_riddles/${dateKey}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRiddle)
    });

    await fetch(`${cleanUrl}/current_riddle.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRiddle)
    });

    return res.status(200).json({ status: 'generated', dateKey, riddle: newRiddle });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}