export default async function handler(req, res) {
  const FIREBASE_DB_URL = process.env.FIREBASE_DB_URL;
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  if (!FIREBASE_DB_URL || !GEMINI_API_KEY) {
    return res.status(500).json({ error: 'Chybí konfigurace serveru (FIREBASE_DB_URL nebo GEMINI_API_KEY).' });
  }

  const now = new Date();
  const pragueDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Prague',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(now);

  const cleanDbUrl = FIREBASE_DB_URL.replace(/\/$/, '');

  try {
    // 1. Zkontroluj, zda už dnešní Černá historka v DB neexistuje
    const existingRes = await fetch(`${cleanDbUrl}/daily_stories/${pragueDate}.json`);
    const existingStory = await existingRes.json();

    if (existingStory && existingStory.publicPrompt) {
      // Vrátíme POUZE veřejnou část (tajné řešení zůstává na serveru!)
      return res.status(200).json({
        story: {
          dateKey: pragueDate,
          title: existingStory.title,
          publicPrompt: existingStory.publicPrompt,
          imageUrl: existingStory.imageUrl,
          totalClues: 4
        }
      });
    }

    // 2. Vygeneruj novou originální Černou historku přes Gemini
    const systemPrompt = `Vymysli originální, chytrou a mrazivou českou detektivní hádanku ve stylu "Černé historky" (Black Stories).
Příběh musí mít zdánlivě absurdní úvodní scénu (2–4 věty), ale naprosto logické, překvapivé vysvětlení, na které lze přijít pokládáním otázek Ano/Ne.
Vrať POUZE čistý JSON v této přesné struktuře (bez markdownu):
{
  "title": "Krátký temný název případu (max 4 slova)",
  "publicPrompt": "Úvodní popis záhadné scény, který vidí hráč (nesmí prozradit pointu).",
  "secretTruth": "Kompletní detailní vysvětlení, co se přesně stalo, kdo, jak a proč.",
  "clues": [
    "1. klíčový fakt příběhu",
    "2. klíčový fakt příběhu",
    "3. klíčový fakt příběhu",
    "4. klíčový fakt příběhu"
  ],
  "hints": [
    "Nápověda 1 (jemné nasměrování k 1. stopě)",
    "Nápověda 2 (nasměrování ke 2. stopě)",
    "Nápověda 3 (konkrétnější vodítko ke 3. stopě)",
    "Nápověda 4 (zásadní vodítko k pointě)"
  ],
  "imagePrompt": "Anglický popis temné noir komiksové / uhlové ilustrace scény bez textu, vhodný pro generátor obrázků."
}`;

    const aiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: systemPrompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.9 }
        })
      }
    );

    const aiJson = await aiRes.json();
    const rawText = aiJson?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);

    // Temná noir ilustrace vygenerovaná z anglického popisu scény
    const encodedPrompt = encodeURIComponent(
      `${parsed.imagePrompt || 'dark noir crime scene detective mystery'}, dark moody charcoal sketch, red and black shadows, cinematic lighting, no text`
    );
    const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=800&height=450&nologo=true&seed=${pragueDate.replace(/-/g, '')}`;

    const fullRecord = {
      title: parsed.title || 'Půlnoční spis',
      publicPrompt: parsed.publicPrompt,
      secretTruth: parsed.secretTruth,
      clues: Array.isArray(parsed.clues) ? parsed.clues.slice(0, 4) : [],
      hints: Array.isArray(parsed.hints) ? parsed.hints.slice(0, 4) : [],
      imageUrl,
      createdAt: Date.now()
    };

    await fetch(`${cleanDbUrl}/daily_stories/${pragueDate}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fullRecord)
    });

    return res.status(200).json({
      story: {
        dateKey: pragueDate,
        title: fullRecord.title,
        publicPrompt: fullRecord.publicPrompt,
        imageUrl: fullRecord.imageUrl,
        totalClues: 4
      }
    });
  } catch (err) {
    return res.status(500).json({ error: 'Nepodařilo se načíst Černou historku.' });
  }
}