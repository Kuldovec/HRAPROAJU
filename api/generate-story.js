const BUILTIN_STORIES = [
  {
    dateKey: '2026-12-07',
    title: 'Poslední potlesk v lóži',
    publicPrompt:
      'Slavný operní dirigent byl nalezen mrtev ve své soukromé lóži těsně po skončení premiéry. Dveře byly zamčené zevnitř, na těle neměl žádné stopy po zápase ani jedu a na stole před ním ležela jen prázdná sklenička a rozbité kapesní hodinky zastavené přesně ve 22:14. Vrah nikdy do lóže nevstoupil. Jak zemřel?',
    secretTruth:
      'Dirigent měl těžkou srdeční vadu a v kapse nosil kardiostimulátor citlivý na silné elektromagnetické pole. Jeho rival – hlavní zvukař divadla – ukryl přímo pod podlahu jeho lóže průmyslový elektromagnet a přesně ve 22:14 během závěrečného potlesku ho na dálku zapnul, čímž zastavil dirigentovy hodinky i jeho kardiostimulátor.',
    clues: [
      'Oběť měla vážné srdeční onemocnění a kardiostimulátor.',
      'Vrah použil technické zařízení skryté mimo samotnou lóži.',
      'Zastavené hodinky i smrt způsobilo silné magnetické pole.',
      'Pachatelem byl někdo ze zákulisí divadla (zvukař).'
    ],
    hints: [
      'Podívej se blíž na ty zastavené kapesní hodinky – co dokáže zastavit mechanické hodinky bez dotyku?',
      'Dirigent nebyl úplně zdravý a jeho život závisel na malém přístroji v těle.',
      'Vrah nepotřeboval klíč od lóže, protože útočil skrz podlahu nebo stěnu.',
      'Silný elektromagnet spuštěný během potlesku zastavil jak hodinky, tak dirigentův kardiostimulátor.'
    ],
    imagePrompt:
      'Dark moody noir crime scene inside an empty vintage red velvet theater opera box at night, a shattered pocket watch and an empty crystal glass on a small wooden table, dramatic shadows, crimson and black charcoal illustration style, no text, no letters'
  }
];

async function generateNoirImageBase64(geminiKey, promptText) {
  try {
    const imgRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${geminiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instances: [{ prompt: promptText }],
          parameters: { sampleCount: 1, aspectRatio: '16:9' }
        })
      }
    );
    if (!imgRes.ok) return null;
    const imgJson = await imgRes.json();
    const b64 = imgJson?.predictions?.[0]?.bytesBase64Encoded;
    return b64 ? `data:image/jpeg;base64,${b64}` : null;
  } catch (e) {
    return null;
  }
}

export default async function handler(req, res) {
  const FIREBASE_DB_URL = process.env.FIREBASE_DB_URL;
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  const now = new Date();
  const pragueDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Prague',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(now);

  const cleanDbUrl = FIREBASE_DB_URL ? FIREBASE_DB_URL.replace(/\/$/, '') : '';

  try {
    // 1. Pokud už dnešní případ ve Firebase existuje, vrátíme ho všem hráčům stejně
    if (cleanDbUrl) {
      const existingRes = await fetch(`${cleanDbUrl}/daily_stories/${pragueDate}.json`);
      const existingStory = await existingRes.json();

      if (existingStory && existingStory.publicPrompt) {
        // Pokud u dnešního záznamu ještě chybí AI obrázek, dogenerujeme ho přes Google Imagen
        let finalImg = existingStory.imageUrl || '';
        if ((!finalImg || finalImg.includes('pollinations.ai')) && GEMINI_API_KEY) {
          const generatedImg = await generateNoirImageBase64(
            GEMINI_API_KEY,
            existingStory.imagePrompt ||
              'Dark moody noir detective crime scene illustration, crimson and black shadows, dramatic lighting, no text'
          );
          if (generatedImg) {
            finalImg = generatedImg;
            await fetch(`${cleanDbUrl}/daily_stories/${pragueDate}.json`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ imageUrl: finalImg })
            });
          }
        }

        return res.status(200).json({
          story: {
            dateKey: pragueDate,
            title: existingStory.title,
            publicPrompt: existingStory.publicPrompt,
            imageUrl: finalImg,
            totalClues: 4
          }
        });
      }
    }

    // 2. Použijeme připravený český případ nebo necháme Gemini vytvořit nový
    let selected = BUILTIN_STORIES.find(s => s.dateKey === pragueDate);

    if (!selected && GEMINI_API_KEY) {
      const systemPrompt = `Vymysli mrazivou, chytrou a originální českou detektivní hádanku ve stylu "Černé historky" (Black Stories).
Příběh musí mít tajemnou úvodní scénu v češtině (3–4 věty) a naprosto logické vysvětlení, na které lze přijít otázkami Ano/Ne.
Vrať POUZE čistý JSON:
{
  "title": "Temný český název případu (max 4 slova)",
  "publicPrompt": "Český popis záhadné scény, který vidí hráč.",
  "secretTruth": "Kompletní české vysvětlení, co se přesně stalo.",
  "clues": ["1. česká stopa", "2. česká stopa", "3. česká stopa", "4. česká stopa"],
  "hints": ["1. česká nápověda", "2. česká nápověda", "3. česká nápověda", "4. česká nápověda"],
  "imagePrompt": "Anglický popis temné noir ilustrace místa činu bez jakéhokoli textu či nápisů"
}`;

      const aiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: systemPrompt }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.85 }
          })
        }
      );
      const aiJson = await aiRes.json();
      selected = JSON.parse(aiJson?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
    }

    if (!selected || !selected.publicPrompt) {
      selected = BUILTIN_STORIES[0];
    }

    // 3. Vygenerujeme AI noir obrázek přes Google Imagen 3
    let imageUrl = '';
    if (GEMINI_API_KEY) {
      imageUrl = (await generateNoirImageBase64(GEMINI_API_KEY, selected.imagePrompt)) || '';
    }

    const fullRecord = {
      title: selected.title,
      publicPrompt: selected.publicPrompt,
      secretTruth: selected.secretTruth,
      clues: selected.clues.slice(0, 4),
      hints: selected.hints.slice(0, 4),
      imagePrompt: selected.imagePrompt,
      imageUrl,
      createdAt: Date.now()
    };

    if (cleanDbUrl) {
      await fetch(`${cleanDbUrl}/daily_stories/${pragueDate}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fullRecord)
      });
    }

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
    const fallback = BUILTIN_STORIES[0];
    return res.status(200).json({
      story: {
        dateKey: pragueDate,
        title: fallback.title,
        publicPrompt: fallback.publicPrompt,
        imageUrl: '',
        totalClues: 4
      }
    });
  }
}