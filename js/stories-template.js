function mountBlackStoriesCard() {
  const container = document.getElementById('blackStoryView');
  if (!container) return;

  container.innerHTML = `
    <!-- MASIVNÍ ZASEKLÁ SEKERA NA PRAVÉ HRANĚ SPISU -->
    <div class="embedded-axe-wrap" aria-hidden="true">
      <svg class="axe-svg" viewBox="0 0 180 210">
        <defs>
          <linearGradient id="axeSteelMain" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#e5e7eb"/>
            <stop offset="35%" stop-color="#9ca3af"/>
            <stop offset="70%" stop-color="#374151"/>
            <stop offset="100%" stop-color="#111827"/>
          </linearGradient>
          <linearGradient id="axeBevel" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#f3f4f6"/>
            <stop offset="100%" stop-color="#6b7280"/>
          </linearGradient>
          <linearGradient id="axeWoodHandle" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#78350f"/>
            <stop offset="45%" stop-color="#451a03"/>
            <stop offset="100%" stop-color="#1c0a00"/>
          </linearGradient>
          <linearGradient id="bladeBloodDeep" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#7f1d1d"/>
            <stop offset="50%" stop-color="#dc2626"/>
            <stop offset="100%" stop-color="#450a0a"/>
          </linearGradient>
        </defs>

        <!-- Těžké dřevěné topůrko s kováním -->
        <path d="M74,82 L164,-4 L177,9 L87,95 Z" fill="url(#axeWoodHandle)" stroke="#090300" stroke-width="2"/>
        <!-- Kovové objímky na topůrku -->
        <path d="M92,65 L105,78 L100,83 L87,70 Z" fill="#4b5563"/>
        <path d="M148,11 L161,24 L156,29 L143,16 Z" fill="#4b5563"/>

        <!-- Trhlina / zásek ve spisu v místě vniknutí čepele -->
        <path d="M36,138 L66,158" stroke="#000000" stroke-width="5" stroke-linecap="round"/>
        <path d="M38,139 L64,157" stroke="#991b1b" stroke-width="2" stroke-linecap="round"/>

        <!-- Mohutná kovaná hlava sekery -->
        <path d="M64,56 L96,88 L64,154 C38,138 26,110 34,76 Z" fill="url(#axeSteelMain)" stroke="#090d16" stroke-width="2"/>
        <!-- Nýty na hlavě sekery -->
        <circle cx="72" cy="74" r="2.5" fill="#d1d5db"/>
        <circle cx="84" cy="86" r="2.5" fill="#d1d5db"/>

        <!-- Broušené zakrvácené ostří -->
        <path d="M64,154 C38,138 26,110 34,76 L46,82 C40,108 49,130 68,143 Z" fill="url(#axeBevel)"/>
        <path d="M64,154 C38,138 26,110 34,76 L43,80 C37,106 46,128 66,144 Z" fill="url(#bladeBloodDeep)" opacity="0.92"/>

        <!-- Stékající pramínek krve ke spodní špičce čepele -->
        <path d="M62,140 C67,147 68,154 64,159 C60,154 59,147 62,140 Z" fill="#dc2626"/>
      </svg>
    </div>

    <!-- OBŘÍ KAPKA KRVE (TVOŘÍ SE 60 SEKUND A UKÁPNE ZE ŠPIČKY SEKERY) -->
    <div class="giant-blood-drop-anchor" aria-hidden="true">
      <div class="giant-blood-drop"></div>
      <div class="blood-splat-bottom"></div>
    </div>

    <div class="case-file-header">
      <div>
        <span class="case-stamp" id="storyCaseStamp">NEVYŘEŠENO</span>
        <h2 class="section-title" id="storyCaseTitle" style="margin-top: 8px; color: #fecaca;">Načítám spis...</h2>
      </div>
    </div>

    <div class="story-prompt-box" id="storyPromptText">Otevírám zapečetěnou složku dnešního případu...</div>

    <!-- TEMNÁ ILUSTRACE POD TEXTEM -->
    <div class="story-illustration-frame">
      <img id="storyIllustrationImg" class="story-illustration-img" alt="Ilustrace místa činu" style="display: none;">
      <div class="story-illustration-vignette"></div>
    </div>

    <!-- UKAZATEL ODHALENÝCH STOP (0/4) A TLAČÍTKO NÁPOVĚDY -->
    <div class="clues-and-hints-bar">
      <div class="clues-progress-wrap">
        <span id="storyClueCountText">Odhalené stopy: 0 / 4</span>
        <div class="clue-dots" id="storyClueDots"></div>
      </div>
      <button type="button" class="btn-story-hint" id="requestStoryHintBtn">🔍 Nápověda (0 / 4)</button>
    </div>

    <!-- SEZNAM ODHALENÝCH NÁPOVĚD -->
    <div class="revealed-hints-box" id="storyRevealedHints" style="display: none;"></div>

    <!-- VÝHERNÍ PANEL PO UZAVŘENÍ PŘÍPADU -->
    <div class="win-summary-box" id="storySolvedBox" style="display: none; margin-bottom: 16px;">
      <div class="win-answer-banner">
        <span class="win-ans-lbl">Skutečné rozuzlení</span>
        <strong class="win-ans-val" id="storySolvedStatsLine">—</strong>
      </div>
      <div class="win-summary-exp" id="storySecretTruthText"></div>
    </div>

    <!-- PŘEPÍNAČ: OTÁZKA ANO/NE VS. FINÁLNÍ ŘEŠENÍ -->
    <div class="story-input-tabs">
      <button type="button" class="story-mode-tab active" id="storyTabQuestion">Otázka (Ano / Ne)</button>
      <button type="button" class="story-mode-tab" id="storyTabSolve">Mám řešení!</button>
    </div>

    <div class="answer-row">
      <input type="text" id="storyInput" placeholder="Zeptej se vypravěče (otázka Ano / Ne)..." autocomplete="off">
      <button class="btn-primary" id="storySubmitBtn">Vyslechnout</button>
    </div>

    <div class="revealed-hint-item" id="storyFeedbackBox" style="display: none; margin-top: 12px;"></div>

    <!-- VÝSLECHOVÝ LOG -->
    <div class="interrogation-log" id="storyInterrogationLog"></div>
  `;
}

mountBlackStoriesCard();