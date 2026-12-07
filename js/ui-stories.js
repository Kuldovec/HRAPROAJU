let storyProgress = null;
let storyInputMode = 'question'; // 'question' | 'solve'

const storyEls = {
  storyTitle: document.getElementById('storyCaseTitle'),
  storyStamp: document.getElementById('storyCaseStamp'),
  storyPrompt: document.getElementById('storyPromptText'),
  storyImg: document.getElementById('storyIllustrationImg'),
  clueDotsWrap: document.getElementById('storyClueDots'),
  clueCountText: document.getElementById('storyClueCountText'),
  requestHintBtn: document.getElementById('requestStoryHintBtn'),
  revealedHintsBox: document.getElementById('storyRevealedHints'),
  modeTabQuestion: document.getElementById('storyTabQuestion'),
  modeTabSolve: document.getElementById('storyTabSolve'),
  storyInput: document.getElementById('storyInput'),
  storySubmitBtn: document.getElementById('storySubmitBtn'),
  storyFeedback: document.getElementById('storyFeedbackBox'),
  storySolvedBox: document.getElementById('storySolvedBox'),
  storySecretTruth: document.getElementById('storySecretTruthText'),
  storyStatsLine: document.getElementById('storySolvedStatsLine'),
  interrogationLog: document.getElementById('storyInterrogationLog'),
  hintConfirmModal: document.getElementById('hintConfirmModal'),
  hintConfirmNumber: document.getElementById('hintConfirmNumber'),
  hintConfirmInput: document.getElementById('hintConfirmInput'),
  hintConfirmErr: document.getElementById('hintConfirmErr'),
  hintConfirmSubmitBtn: document.getElementById('hintConfirmSubmitBtn'),
  hintConfirmCancelBtn: document.getElementById('hintConfirmCancelBtn')
};

function renderStoryUI() {
  if (!currentDailyStory || !storyProgress) return;

  storyEls.storyTitle.textContent = currentDailyStory.title || 'Případ dne';
  storyEls.storyPrompt.textContent = currentDailyStory.publicPrompt;

  if (currentDailyStory.imageUrl) {
    storyEls.storyImg.src = currentDailyStory.imageUrl;
    storyEls.storyImg.style.display = 'block';
  }

  // 4 odhalené stopy (tečky)
  const foundCount = storyProgress.cluesFound.length;
  storyEls.clueCountText.textContent = `Odhalené stopy: ${foundCount} / 4`;
  storyEls.clueDotsWrap.innerHTML = [0, 1, 2, 3].map(idx => {
    const isFound = storyProgress.cluesFound.includes(idx);
    return `<span class="clue-dot ${isFound ? 'found' : ''}"></span>`;
  }).join('');

  // Tlačítko 4 nápověd
  const usedCount = storyProgress.hintsUsed.length;
  storyEls.requestHintBtn.textContent = `🔍 Nápověda (${usedCount} / 4)`;
  storyEls.requestHintBtn.disabled = storyProgress.solved || usedCount >= 4;

  // Seznam použitých nápověd
  if (usedCount > 0) {
    storyEls.revealedHintsBox.style.display = 'flex';
    storyEls.revealedHintsBox.innerHTML = storyProgress.hintsUsed.map((h, i) => `
      <div class="revealed-hint-item"><strong>Nápověda #${i + 1}:</strong> ${escapeHtml(h.text)}</div>
    `).join('');
  } else {
    storyEls.revealedHintsBox.style.display = 'none';
  }

  // Výslechový log
  storyEls.interrogationLog.innerHTML = '';
  const verdictLabels = {
    yes: '🩸 ANO',
    no: '✖️ NE',
    irrelevant: '🌫️ NEPODSTATNÉ',
    invalid: '⚠️ PTEJ SE ANO / NE'
  };

  [...storyProgress.log].reverse().forEach(entry => {
    const div = document.createElement('div');
    div.className = 'q-log-item';
    div.innerHTML = `
      <div class="q-log-top">
        <span class="q-log-question">${escapeHtml(entry.question)}</span>
        <span class="q-verdict-badge ${entry.verdict}">${verdictLabels[entry.verdict] || entry.verdict}</span>
      </div>
      ${entry.note ? `<div class="q-log-note">${escapeHtml(entry.note)}</div>` : ''}
    `;
    storyEls.interrogationLog.appendChild(div);
  });

  // Stav po vyřešení případu
  if (storyProgress.solved) {
    storyEls.storyStamp.textContent = 'PŘÍPAD UZAVŘEN';
    storyEls.storyStamp.classList.add('solved');
    storyEls.storyInput.disabled = true;
    storyEls.storySubmitBtn.disabled = true;
    storyEls.storySolvedBox.style.display = 'block';
    storyEls.storySecretTruth.textContent = storyProgress.secretTruth || '';
    storyEls.storyStatsLine.textContent = `Vyřešeno: ${usedCount} ${usedCount === 1 ? 'nápověda' : (usedCount >= 2 && usedCount <= 4 ? 'nápovědy' : 'nápověd')} · ${storyProgress.questionsCount} otázek`;
  } else {
    storyEls.storyStamp.textContent = 'NEVYŘEŠENO';
    storyEls.storyStamp.classList.remove('solved');
    storyEls.storyInput.disabled = false;
    storyEls.storySubmitBtn.disabled = false;
    storyEls.storySolvedBox.style.display = 'none';
  }
}

async function handleStorySubmit() {
  if (!currentDailyStory || !storyProgress || storyProgress.solved) return;
  const text = storyEls.storyInput.value.trim();
  if (!text) return;

  storyEls.storyInput.disabled = true;
  storyEls.storySubmitBtn.disabled = true;
  storyEls.storyFeedback.style.display = 'none';

  try {
    if (storyInputMode === 'solve') {
      const resp = await sendDetectiveRequest({
        action: 'solve',
        dateKey: currentDailyStory.dateKey,
        input: text
      });

      storyProgress.questionsCount += 1;

      if (resp.solved) {
        storyProgress.solved = true;
        storyProgress.solvedAt = Date.now();
        storyProgress.secretTruth = resp.secretTruth;
        saveLocalStoryProgress(currentDailyStory.dateKey, storyProgress);

        // Uložíme výsledek hráče do Firebase pro žebříček Černých historek
        state.todayStoryDate = todayDateKey;
        state.todayStorySolved = true;
        state.todayStoryHints = storyProgress.hintsUsed.length;
        state.todayStoryQuestions = storyProgress.questionsCount;
        state.todayStorySolvedAt = storyProgress.solvedAt;
        saveState();
        await syncPlayerToLive();
        await refreshAllPlayers();
      } else {
        saveLocalStoryProgress(currentDailyStory.dateKey, storyProgress);
        storyEls.storyFeedback.style.display = 'block';
        storyEls.storyFeedback.textContent = `🕵️ ${resp.reply}`;
      }
    } else {
      const resp = await sendDetectiveRequest({
        action: 'question',
        dateKey: currentDailyStory.dateKey,
        input: text
      });

      if (resp.verdict !== 'invalid') {
        storyProgress.questionsCount += 1;
      }
      if (typeof resp.unlockedClueIndex === 'number' && !storyProgress.cluesFound.includes(resp.unlockedClueIndex)) {
        storyProgress.cluesFound.push(resp.unlockedClueIndex);
      }

      storyProgress.log.push({
        question: text,
        verdict: resp.verdict,
        note: resp.note || ''
      });
      saveLocalStoryProgress(currentDailyStory.dateKey, storyProgress);
    }

    storyEls.storyInput.value = '';
    renderStoryUI();
  } catch (err) {
    storyEls.storyFeedback.style.display = 'block';
    storyEls.storyFeedback.textContent = err.message || 'Chyba spojení s vypravěčem.';
  } finally {
    if (!storyProgress.solved) {
      storyEls.storyInput.disabled = false;
      storyEls.storySubmitBtn.disabled = false;
      storyEls.storyInput.focus();
    }
  }
}

async function confirmAndUnlockHint() {
  const val = storyEls.hintConfirmInput.value.trim().toLowerCase();
  if (val !== 'potvrzuji') {
    storyEls.hintConfirmErr.style.display = 'block';
    return;
  }

  storyEls.hintConfirmErr.style.display = 'none';
  storyEls.hintConfirmSubmitBtn.disabled = true;
  storyEls.hintConfirmSubmitBtn.textContent = 'Otevírám stopu...';

  try {
    const resp = await sendDetectiveRequest({
      action: 'hint',
      dateKey: currentDailyStory.dateKey,
      revealedHintIndexes: storyProgress.hintsUsed.map(h => h.index),
      foundClueIndexes: storyProgress.cluesFound
    });

    if (resp && typeof resp.hintIndex === 'number') {
      storyProgress.hintsUsed.push({ index: resp.hintIndex, text: resp.hintText });
      saveLocalStoryProgress(currentDailyStory.dateKey, storyProgress);
      renderStoryUI();
    }
    storyEls.hintConfirmModal.style.display = 'none';
  } catch (err) {
    storyEls.hintConfirmErr.textContent = 'Nepodařilo se načíst nápovědu.';
    storyEls.hintConfirmErr.style.display = 'block';
  } finally {
    storyEls.hintConfirmSubmitBtn.disabled = false;
    storyEls.hintConfirmSubmitBtn.textContent = 'Odemknout nápovědu';
  }
}

function initStoriesEvents() {
  storyEls.modeTabQuestion.addEventListener('click', () => {
    storyInputMode = 'question';
    storyEls.modeTabQuestion.classList.add('active');
    storyEls.modeTabSolve.classList.remove('active');
    storyEls.storyInput.placeholder = 'Zeptej se vypravěče (otázka Ano / Ne)...';
    storyEls.storySubmitBtn.textContent = 'Vyslechnout';
  });

  storyEls.modeTabSolve.addEventListener('click', () => {
    storyInputMode = 'solve';
    storyEls.modeTabSolve.classList.add('active');
    storyEls.modeTabQuestion.classList.remove('active');
    storyEls.storyInput.placeholder = 'Popiš vlastními slovy, co se přesně stalo...';
    storyEls.storySubmitBtn.textContent = 'Uzavřít případ';
  });

  storyEls.storySubmitBtn.addEventListener('click', handleStorySubmit);
  storyEls.storyInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleStorySubmit();
  });

  // Otevření potvrzovacího okna pro nápovědu
  storyEls.requestHintBtn.addEventListener('click', () => {
    if (!storyProgress || storyProgress.hintsUsed.length >= 4 || storyProgress.solved) return;
    storyEls.hintConfirmNumber.textContent = `${storyProgress.hintsUsed.length + 1} / 4`;
    storyEls.hintConfirmInput.value = '';
    storyEls.hintConfirmErr.style.display = 'none';
    storyEls.hintConfirmModal.style.display = 'flex';
    setTimeout(() => storyEls.hintConfirmInput.focus(), 50);
  });

  storyEls.hintConfirmSubmitBtn.addEventListener('click', confirmAndUnlockHint);
  storyEls.hintConfirmInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') confirmAndUnlockHint();
  });

  storyEls.hintConfirmCancelBtn.addEventListener('click', () => {
    storyEls.hintConfirmModal.style.display = 'none';
  });
}

async function initDailyStoryModule() {
  await fetchTodayStory();
  storyProgress = loadLocalStoryProgress(currentDailyStory.dateKey);
  renderStoryUI();
}