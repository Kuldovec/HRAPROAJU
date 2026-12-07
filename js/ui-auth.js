const authEls = {
  welcomeAuthModal: document.getElementById('welcomeAuthModal'),
  authLoginView: document.getElementById('authLoginView'),
  authRegisterView: document.getElementById('authRegisterView'),
  showRegisterViewBtn: document.getElementById('showRegisterViewBtn'),
  showLoginViewBtn: document.getElementById('showLoginViewBtn'),
  loginNickInput: document.getElementById('loginNickInput'),
  loginPassInput: document.getElementById('loginPassInput'),
  loginAuthErr: document.getElementById('loginAuthErr'),
  loginSubmitBtn: document.getElementById('loginSubmitBtn'),
  regNickInput: document.getElementById('regNickInput'),
  regPassInput: document.getElementById('regPassInput'),
  regAuthErr: document.getElementById('regAuthErr'),
  regSubmitBtn: document.getElementById('regSubmitBtn'),
  logoutPlayerBtn: document.getElementById('logoutPlayerBtn')
};

function checkWelcomeAuth() {
  if (!state.registered) {
    authEls.authLoginView.style.display = 'block';
    authEls.authRegisterView.style.display = 'none';
    authEls.welcomeAuthModal.style.display = 'flex';
  } else {
    authEls.welcomeAuthModal.style.display = 'none';
  }
}

async function finishAuthSuccess() {
  authEls.welcomeAuthModal.style.display = 'none';
  renderProfile();
  renderGuessHistory();
  await refreshAllPlayers();
  await renderRiddleArchive();

  if (state.todaySolved && currentDailyRiddle) {
    lockGame();
  } else {
    gameEls.answerInput.disabled = false;
    gameEls.submitBtn.disabled = false;
    if (!systemConfig.maintenance) gameEls.answerInput.focus();
  }
}

function initAuthEvents() {
  authEls.showRegisterViewBtn.addEventListener('click', () => {
    authEls.loginAuthErr.style.display = 'none';
    authEls.authLoginView.style.display = 'none';
    authEls.authRegisterView.style.display = 'block';
    authEls.regNickInput.focus();
  });

  authEls.showLoginViewBtn.addEventListener('click', () => {
    authEls.regAuthErr.style.display = 'none';
    authEls.authRegisterView.style.display = 'none';
    authEls.authLoginView.style.display = 'block';
    authEls.loginNickInput.focus();
  });

  authEls.loginSubmitBtn.addEventListener('click', async () => {
    const nick = authEls.loginNickInput.value.trim();
    const pass = authEls.loginPassInput.value;

    if (!nick || !pass) {
      authEls.loginAuthErr.textContent = 'Vyplň prosím přezdívku i heslo.';
      authEls.loginAuthErr.style.display = 'block';
      return;
    }

    authEls.loginAuthErr.style.display = 'none';
    authEls.loginSubmitBtn.disabled = true;
    authEls.loginSubmitBtn.textContent = 'Přihlašuji...';

    try {
      await loginExistingPlayer(nick, pass);
      await finishAuthSuccess();
    } catch (err) {
      authEls.loginAuthErr.textContent = err.message;
      authEls.loginAuthErr.style.display = 'block';
    } finally {
      authEls.loginSubmitBtn.disabled = false;
      authEls.loginSubmitBtn.textContent = 'Přihlásit se';
    }
  });

  authEls.regSubmitBtn.addEventListener('click', async () => {
    const nick = authEls.regNickInput.value.trim();
    const pass = authEls.regPassInput.value;

    if (!nick) {
      authEls.regAuthErr.textContent = 'Zadej prosím přezdívku.';
      authEls.regAuthErr.style.display = 'block';
      return;
    }
    if (!pass || pass.length < 4) {
      authEls.regAuthErr.textContent = 'Heslo musí mít alespoň 4 znaky.';
      authEls.regAuthErr.style.display = 'block';
      return;
    }

    authEls.regAuthErr.style.display = 'none';
    authEls.regSubmitBtn.disabled = true;
    authEls.regSubmitBtn.textContent = 'Vytvářím účet...';

    try {
      await registerNewPlayer(nick, pass);
      await finishAuthSuccess();
    } catch (err) {
      authEls.regAuthErr.textContent = err.message;
      authEls.regAuthErr.style.display = 'block';
    } finally {
      authEls.regSubmitBtn.disabled = false;
      authEls.regSubmitBtn.textContent = 'Registrace a vstup do hry';
    }
  });

  authEls.logoutPlayerBtn.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  });
}