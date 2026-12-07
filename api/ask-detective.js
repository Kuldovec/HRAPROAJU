export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Povolena pouze metoda POST.' });
  }

  const FIREBASE_DB_URL = process.env.FIREBASE_DB_URL;
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  const { action, dateKey, input, revealedHintIndexes = [], foundClueIndexes = [] } = req.body || {};

  if (!FIREBASE_DB_URL || !GEMINI_API_KEY || !dateKey) {
    return res.status(400).json({ error: 'Chybějící parametry požadavku.' });
  }

  const cleanDbUrl = FIREBASE_DB_URL.replace(/\/$/, '');

  try {
    const storyRes = await fetch(`${cleanDbUrl}/daily_stories/${encodeURIComponent(dateKey)}.json`);
    const story = await storyRes.json();

    if (!story || !story.secretTruth) {
      return res.status(404).json({ error: 'Případ nebyl nalezen.' });
    }

    // AKCE 1: VYDÁNÍ POTVRZENÉ NÁPOVĚDY (0 až 3)
    if (action === 'hint') {
      const allHints = Array.isArray(story.hints) ? story.hints : [];
      // Vybereme první nápovědu, kterou hráč ještě nemá (preferujeme dosud neodhalené stopy)
      let chosenIdx = -1;
      for (let i = 0; i < allHints.length; i++) {
        if (!revealedHintIndexes.includes(i) && !foundClueIndexes.includes(i)) {
          chosenIdx = i;
          break;
        }
      }
      if (chosenIdx === -1) {
        for (let i = 0; i < allHints.length; i++) {
          if (!revealedHintIndexes.includes(i)) {
            chosenIdx = i;
            break;
          }
        }
      }

      if (chosenIdx === -1) {
        return res.status(200).json({ done: true, message: 'Všechny 4 nápovědy už byly použity.' });
      }

      return res.status(200).json({
        hintIndex: chosenIdx,
        hintText: allHints[chosenIdx]
      });
    }

    // AKCE 2: OVĚŘENÍ FINÁLNÍHO ŘEŠENÍ HRÁČE
    if (action === 'solve') {
      const judgePrompt = `Jsi přísný, ale spravedlivý vypravěč hry Černé historky.
Veřejné zadání: "${story.publicPrompt}"
Skutečné tajné řešení: "${story.secretTruth}"
Hráčův pokus o finální vysvětlení: "${input}"

Rozhodni, zda hráč vystihl hlavní podstatu a příčinu příběhu (nemusí znát každé nepodstatné slovíčko, ale musí chápat klíčový zvrat a důvod).
Vrať POUZE čistý JSON:
{
  "solved": true nebo false,
  "reply": "Krátká reakce vypravěče (pokud false, naznač bez prozrazení point, co v jeho verzi ještě chybí)."
}`;

      const aiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: judgePrompt }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
          })
        }
      );

      const aiJson = await aiRes.json();
      const parsed = JSON.parse(aiJson?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');

      return res.status(200).json({
        solved: Boolean(parsed.solved),
        reply: parsed.reply || (parsed.solved ? 'Případ uzavřen!' : 'Tohle ještě není celý příběh.'),
        secretTruth: parsed.solved ? story.secretTruth : null
      });
    }

    // AKCE 3: VÝSLECH – OTÁZKA ANO / NE / NEPODSTATNÉ
    const questionPrompt = `Jsi tajemný vypravěč hry Černé historky.
Veřejné zadání: "${story.publicPrompt}"
Tajné řešení: "${story.secretTruth}"
4 klíčové stopy (indexy 0, 1, 2, 3): ${JSON.stringify(story.clues || [])}
Otázka hráče: "${input}"

Pravidla:
1. Pokud otázka NENÍ položená tak, aby se na ni dalo odpovědět Ano nebo Ne (např. "Kdo ho zabil?", "Proč to udělal?"), nastav verdict na "invalid".
2. Jinak nastav verdict na "yes" (Ano), "no" (Ne) nebo "irrelevant" (Nepodstatné).
3. Pokud je verdict "yes" a otázka přímo odhaluje některou ze 4 klíčových stop, uveď její index (0–3) v poli "unlockedClueIndex", jinak null.
4. Do "note" napiš max. 1 krátkou atmosférickou větu vypravěče (bez prozrazení dalších faktů).

Vrať POUZE čistý JSON:
{
  "verdict": "yes" | "no" | "irrelevant" | "invalid",
  "unlockedClueIndex": 0 | 1 | 2 | 3 | null,
  "note": "Krátká poznámka vypravěče"
}`;

    const aiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: questionPrompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
        })
      }
    );

    const aiJson = await aiRes.json();
    const parsed = JSON.parse(aiJson?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');

    return res.status(200).json({
      verdict: parsed.verdict || 'irrelevant',
      unlockedClueIndex: typeof parsed.unlockedClueIndex === 'number' ? parsed.unlockedClueIndex : null,
      note: parsed.note || ''
    });
  } catch (err) {
    return res.status(500).json({ error: 'Vypravěč teď mlčí (chyba komunikace).' });
  }
}