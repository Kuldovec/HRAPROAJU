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

        <path d="M74,82 L164,-4 L177,9 L87,95 Z" fill="url(#axeWoodHandle)" stroke="#090300" stroke-width="2"/>
        <path d="M92,65 L105,78 L100,83 L87,70 Z" fill="#4b5563"/>
        <path d="M148,11 L161,24 L156,29 L143,16 Z" fill="#4b5563"/>

        <path d="M36,138 L66,158" stroke="#000000" stroke-width="5" stroke-linecap="round"/>
        <path d="M38,139 L64,157" stroke="#991b1b" stroke-width="2" stroke-linecap="round"/>

        <path d="M64,56 L96,88 L64,154 C38,138 26,110 34,76 Z" fill="url(#axeSteelMain)" stroke="#090d16" stroke-width="2"/>
        <circle cx="72" cy="74" r="2.5" fill="#d1d5db"/>
        <circle cx="84" cy="86" r="2.5" fill="#d1d5db"/>

        <path d="M64,154 C38,138 26,110 34,76 L46,82 C40,108 49,130 68,143 Z" fill="url(#axeBevel)"/>
        <path d="M64,154 C38,138 26,110 34,76 L43,80 C37,106 46,128 66,144 Z" fill="url(#bladeBloodDeep)" opacity="0.92"/>
        <path d="M62,140 C67,147 68,154 64,159 C60,154 59,147 62,140 Z" fill="#dc2626"/>
      </svg>
    </div>

    <!-- OBŘÍ KAPKA KRVE (60s) -->
    <div class="giant-blood-drop-anchor" aria-hidden="true">
      <div class="giant-blood-drop"></div>
      <div class="blood-splat-bottom"></div>
    </div>

    <div class="case-file-header">
      <div>
        <span class="case-stamp">ZAPEČETĚNÝ SPIS</span>
        <h2 class="section-title" style="margin-top: 10px; color: #fecaca;">Připravuje se…</h2>
      </div>
    </div>

    <div class="story-prompt-box" style="margin-bottom: 18px;">
      Vyšetřovací spis se právě sepisuje. Již brzy se tu ponoříš do temných detektivních záhad, kde budeš klást otázky <strong>Ano / Ne</strong>, odhalovat skryté stopy a soutěžit o titul nejlepšího detektiva.
    </div>

    <button type="button" class="btn-primary btn-full" id="backToRiddlesBtn" style="background: linear-gradient(135deg, #7f1d1d, #dc2626); border: 1px solid rgba(252, 165, 165, 0.35);">
      ← Zpět na denní hádanku πsmeno
    </button>
  `;

  const backBtn = document.getElementById('backToRiddlesBtn');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (typeof switchAppMode === 'function') switchAppMode('riddles');
    });
  }
}

mountBlackStoriesCard();