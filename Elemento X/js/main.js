(function (global) {
  'use strict';

  const EX = (global.ElementoX = global.ElementoX || {});

  document.addEventListener('DOMContentLoaded', () => {
    const mathEngine = new EX.MathEngine(1);
    const practiceCatalog = new EX.PracticeCatalog();
    const scoreBoard = new EX.ScoreBoard();
    const adventureStore = new EX.AdventureStore();
    const engine = new EX.GameEngine(mathEngine);
    const humanCtrl = new EX.HumanController();
    const botCtrl = new EX.BotController();
    const audio = new EX.AudioSFX();
    const canvas = document.getElementById('game-canvas');
    const renderer = new EX.CanvasRenderer(canvas);

    // DOM elements
    const screenMenu = document.getElementById('screen-menu');
    const screenPractice = document.getElementById('screen-practice');
    const screenGame = document.getElementById('screen-game');
    const screenSummary = document.getElementById('screen-summary');
    const screenAdventure = document.getElementById('screen-adventure');

    const lvlButtons = Array.from(document.querySelectorAll('.lvl-btn'));
    const skinButtonsWrap = document.getElementById('skin-buttons');
    const btnStart = document.getElementById('btn-start');
    const btnPractice = document.getElementById('btn-practice');
    const btnAdventure = document.getElementById('btn-adventure');
    const btnRecords = document.getElementById('btn-records');
    const btnPracticeBack = document.getElementById('btn-practice-back');
    const toggleTeacherUnlock = document.getElementById('toggle-teacher-unlock');
    const practiceGlobalProgress = document.getElementById('practice-global-progress');
    const practicePanelsContainer = document.getElementById('practice-panels-container');
    const opTabs = Array.from(document.querySelectorAll('.op-tab'));

    // Tutorial DOM elements
    const overlayTutorial = document.getElementById('overlay-tutorial');
    const tutStepPill = document.getElementById('tut-step-pill');
    const tutHeading = document.getElementById('tut-heading');
    const tutSteps = Array.from(document.querySelectorAll('.tut-step'));
    const tutDots = Array.from(document.querySelectorAll('.tut-dot'));
    const btnTutSkipTop = document.getElementById('btn-tut-skip-top');
    const btnTutSkipBottom = document.getElementById('btn-tut-skip-bottom');
    const btnTutPrev = document.getElementById('btn-tut-prev');
    const btnTutNext = document.getElementById('btn-tut-next');
    const chkTutDontShow = document.getElementById('chk-tut-dont-show');
    const tutArrowFeedback = document.getElementById('tut-arrow-feedback');
    const tutSpaceFeedback = document.getElementById('tut-space-feedback');
    const tutDemoBean = document.getElementById('tut-demo-bean');
    const tutKeySpace = document.getElementById('tut-key-space');
    const tutArrowKeys = {
      ArrowUp: { el: document.getElementById('tut-key-up'), label: 'Dedo Mayor → Subir (↑)' },
      ArrowDown: { el: document.getElementById('tut-key-down'), label: 'Dedo Mayor → Bajar (↓)' },
      ArrowLeft: { el: document.getElementById('tut-key-left'), label: 'Dedo Índice → Izquierda (←)' },
      ArrowRight: { el: document.getElementById('tut-key-right'), label: 'Dedo Anular → Derecha (→)' }
    };

    const btnMute = document.getElementById('btn-mute');
    const btnMenuBack = document.getElementById('btn-menu-back');
    const btnNextRound = document.getElementById('btn-next-round');
    const btnEndSecondary = document.getElementById('btn-end-secondary');
    const btnPlayAgain = document.getElementById('btn-play-again');
    const btnSummaryMenu = document.getElementById('btn-summary-menu');
    const btnSummaryRecords = document.getElementById('btn-summary-records');

    // Score & Arcade Leaderboard DOM elements
    const hudScoreChip = document.getElementById('hud-score-chip');
    const hudScore = document.getElementById('hud-score');
    const endScoreBonus = document.getElementById('end-score-bonus');
    const summaryFinalScore = document.getElementById('summary-final-score');
    const arcadeEntryBox = document.getElementById('arcade-entry-box');
    const arcadeSlotsWrap = document.getElementById('arcade-slots');
    const btnSaveRecord = document.getElementById('btn-save-record');
    const arcadeSavedBanner = document.getElementById('arcade-saved-banner');
    const overlayRecords = document.getElementById('overlay-records');
    const recordsTbody = document.getElementById('records-tbody');
    const btnRecordsClose = document.getElementById('btn-records-close');
    const btnRecordsReset = document.getElementById('btn-records-reset');

    // Adventure PvE DOM elements (Forager-style)
    const adventureCanvas = document.getElementById('adventure-canvas');
    const advZoneName = document.getElementById('adv-zone-name');
    const advZoneSub = document.getElementById('adv-zone-sub');
    const advClassPill = document.getElementById('adv-class-pill');
    const advHpText = document.getElementById('adv-hp-text');
    const advHpFill = document.getElementById('adv-hp-fill');
    const advGold = document.getElementById('adv-gold');
    const advGemAdd = document.getElementById('adv-gem-add');
    const advGemSub = document.getElementById('adv-gem-sub');
    const advGemMul = document.getElementById('adv-gem-mul');
    const advGemDiv = document.getElementById('adv-gem-div');
    const advLuckStatus = document.getElementById('adv-luck-status');
    const advToast = document.getElementById('adv-toast');
    const advHotbarWrap = document.getElementById('adv-hotbar-wrap');
    const advHotbar = document.getElementById('adv-hotbar');
    const btnAdvPotion = document.getElementById('btn-adv-potion');
    const advPotionQty = document.getElementById('adv-potion-qty');

    const btnAdvForge = document.getElementById('btn-adv-forge');
    const btnAdvMissions = document.getElementById('btn-adv-missions');
    const btnAdvCity = document.getElementById('btn-adv-city');
    const btnAdvMenu = document.getElementById('btn-adv-menu');

    const overlayAdvForge = document.getElementById('overlay-adv-forge');
    const btnAdvForgeClose = document.getElementById('btn-adv-forge-close');
    const forgePreviewCanvas = document.getElementById('forge-preview-canvas');
    const forgeHeroSummary = document.getElementById('forge-hero-summary');
    const btnForgeBuyPotion = document.getElementById('btn-forge-buy-potion');
    const advForgeGrid = document.getElementById('adv-forge-grid');

    const overlayAdvMissions = document.getElementById('overlay-adv-missions');
    const btnAdvMissionsClose = document.getElementById('btn-adv-missions-close');
    const advMissionsList = document.getElementById('adv-missions-list');

    const hudRoundName = document.getElementById('hud-round-name');
    const hudLevel = document.getElementById('hud-level');
    const hudStage = document.getElementById('hud-stage');
    const hudCognitive = document.getElementById('hud-cognitive');
    const hudMathBox = document.getElementById('hud-math-box');
    const hudOpBadge = document.getElementById('hud-op-badge');
    const hudOpTag = document.getElementById('hud-op-tag');
    const hudOperation = document.getElementById('hud-operation');
    const opCenterCallout = document.getElementById('op-center-callout');
    const calloutBadge = document.getElementById('callout-badge');
    const calloutTag = document.getElementById('callout-tag');
    const calloutEquation = document.getElementById('callout-equation');
    const hudTimer = document.getElementById('hud-timer');
    const hudQualLabel = document.getElementById('hud-qual-label');
    const hudQualified = document.getElementById('hud-qualified');
    const toastBanner = document.getElementById('toast-banner');

    const overlayIntro = document.getElementById('overlay-intro');
    const introEyebrow = document.getElementById('intro-eyebrow');
    const introTitle = document.getElementById('intro-title');
    const introSub = document.getElementById('intro-sub');
    const introOpPreview = document.getElementById('intro-op-preview');
    const introCountdown = document.getElementById('intro-countdown');

    const overlayRoundEnd = document.getElementById('overlay-round-end');
    const endBadge = document.getElementById('end-badge');
    const endTitle = document.getElementById('end-title');
    const endReason = document.getElementById('end-reason');

    const TUTORIAL_SKIP_KEY = 'elementoX_skip_tutorial_v1';
    const LAST_ARCADE_NAME_KEY = 'elementoX_last_arcade_name_v1';
    const PLAYER_SKIN_KEY = 'elementoX_player_skin_v1';
    const TUTORIAL_TITLES = [
      'Posición de los dedos en las flechas',
      'Salto e impulso con la Barra Espaciadora',
      'Cómo ganar cada tramo de Elemento: X'
    ];

    let selectedStartLevel = 1;
    let selectedSkinId = 'ninja_gold';
    let activePracticeOp = '+';
    let lastShownProblemId = null;
    let lastShownScore = -1;
    let toastTimeout = null;
    let calloutTimeout = null;
    let dockPulseTimeout = null;
    let lastTimestamp = performance.now();

    // Arcade 5-letter entry state
    let arcadeChars = ['P', 'L', 'Y', 'R', '1'];
    let arcadeActiveSlot = 0;
    let arcadeEntryActive = false;
    let lastSavedRecordId = null;
    let recordsModalOpen = false;

    function loadLastArcadeChars() {
      try {
        const saved = localStorage.getItem(LAST_ARCADE_NAME_KEY);
        if (saved && saved.length > 0) {
          const clean = saved.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
          if (clean.length > 0) {
            return Array.from({ length: 5 }, (_, i) => clean[i] || ' ');
          }
        }
      } catch (_) {
        // Ignore storage restrictions
      }
      return ['A', ' ', ' ', ' ', ' '];
    }

    function saveLastArcadeName(name) {
      try {
        localStorage.setItem(LAST_ARCADE_NAME_KEY, name);
      } catch (_) {
        // Ignore storage restrictions
      }
    }

    function renderArcadeSlots() {
      arcadeSlotsWrap.innerHTML = '';
      for (let i = 0; i < 5; i++) {
        const slot = document.createElement('div');
        slot.className = `arcade-slot ${i === arcadeActiveSlot ? 'active' : ''}`.trim();

        const btnUp = document.createElement('button');
        btnUp.type = 'button';
        btnUp.className = 'slot-step-btn';
        btnUp.textContent = '▲';
        btnUp.setAttribute('aria-label', `Subir letra ${i + 1}`);
        btnUp.addEventListener('click', () => {
          arcadeActiveSlot = i;
          cycleArcadeChar(i, 1);
        });

        const charBox = document.createElement('button');
        charBox.type = 'button';
        charBox.className = 'arcade-char';
        charBox.textContent = arcadeChars[i] === ' ' ? '_' : arcadeChars[i];
        charBox.addEventListener('click', () => {
          arcadeActiveSlot = i;
          renderArcadeSlots();
        });

        const btnDown = document.createElement('button');
        btnDown.type = 'button';
        btnDown.className = 'slot-step-btn';
        btnDown.textContent = '▼';
        btnDown.setAttribute('aria-label', `Bajar letra ${i + 1}`);
        btnDown.addEventListener('click', () => {
          arcadeActiveSlot = i;
          cycleArcadeChar(i, -1);
        });

        slot.appendChild(btnUp);
        slot.appendChild(charBox);
        slot.appendChild(btnDown);
        arcadeSlotsWrap.appendChild(slot);
      }
    }

    function cycleArcadeChar(slotIdx, dir) {
      const alphabet = EX.ARCADE_CHARS;
      const curIdx = alphabet.indexOf(arcadeChars[slotIdx]);
      const safeIdx = curIdx >= 0 ? curIdx : 0;
      const nextIdx = (safeIdx + dir + alphabet.length) % alphabet.length;
      arcadeChars[slotIdx] = alphabet[nextIdx];
      audio.unlock();
      audio.playCountdown(1);
      renderArcadeSlots();
    }

    function saveCurrentArcadeRecord() {
      if (!arcadeEntryActive) return;
      const rawName = arcadeChars.join('').replace(/\s+/g, '');
      const summary = mathEngine.getSummary();
      const wonCrown = Boolean(engine.roundOutcome && engine.roundOutcome.wonCrown);
      const res = scoreBoard.addScore({
        name: rawName,
        score: engine.episodeScore,
        wonCrown,
        level: summary.level,
        accuracy: summary.accuracy
      });
      saveLastArcadeName(res.entry.name);
      lastSavedRecordId = res.entry.id;
      arcadeEntryActive = false;

      audio.unlock();
      audio.playCrown();
      arcadeEntryBox.classList.add('hidden');
      arcadeSavedBanner.textContent = `🏆 ¡Récord de ${res.entry.name} (${res.entry.score} pts) guardado en el Puesto #${res.rank}!`;
      arcadeSavedBanner.classList.remove('hidden');
    }

    function openRecordsModal(highlightId = lastSavedRecordId) {
      recordsModalOpen = true;
      renderRecordsTable(highlightId);
      overlayRecords.classList.remove('hidden');
    }

    function closeRecordsModal() {
      recordsModalOpen = false;
      overlayRecords.classList.add('hidden');
    }

    function renderRecordsTable(highlightId = null) {
      const entries = scoreBoard.getEntries();
      recordsTbody.innerHTML = '';
      entries.forEach((entry, idx) => {
        const tr = document.createElement('tr');
        if (idx === 0) tr.classList.add('row-top1');
        if (highlightId && entry.id === highlightId) tr.classList.add('row-highlight');

        const rankLabel = idx === 0 ? '🥇 1' : idx === 1 ? '🥈 2' : idx === 2 ? '🥉 3' : String(idx + 1);
        const crownCell = entry.wonCrown ? '👑' : '—';

        const tdRank = document.createElement('td');
        tdRank.textContent = rankLabel;
        const tdName = document.createElement('td');
        tdName.className = 'rec-name';
        tdName.textContent = entry.name;
        const tdCrown = document.createElement('td');
        tdCrown.textContent = crownCell;
        const tdLevel = document.createElement('td');
        tdLevel.textContent = `Nv. ${entry.level}`;
        const tdAcc = document.createElement('td');
        tdAcc.textContent = `${entry.accuracy}%`;
        const tdScore = document.createElement('td');
        tdScore.className = 'col-score rec-score';
        tdScore.textContent = String(entry.score);
        tr.append(tdRank, tdName, tdCrown, tdLevel, tdAcc, tdScore);
        recordsTbody.appendChild(tr);
      });
    }

    let tutorialOpen = false;
    let tutorialStep = 0;
    let tutorialCallback = null;
    let testedArrows = new Set();

    function shouldSkipAutoTutorial() {
      try {
        return localStorage.getItem(TUTORIAL_SKIP_KEY) === '1';
      } catch (_) {
        return false;
      }
    }

    function setSkipAutoTutorial(skip) {
      try {
        localStorage.setItem(TUTORIAL_SKIP_KEY, skip ? '1' : '0');
      } catch (_) {
        // Ignore storage restrictions
      }
    }

    function renderTutorialStep() {
      tutStepPill.textContent = `PASO ${tutorialStep + 1} DE ${tutSteps.length}`;
      tutHeading.textContent = TUTORIAL_TITLES[tutorialStep];
      tutSteps.forEach((el, idx) => el.classList.toggle('active', idx === tutorialStep));
      tutDots.forEach((dot, idx) => dot.classList.toggle('active', idx === tutorialStep));
      btnTutPrev.classList.toggle('hidden', tutorialStep === 0);

      const isLast = tutorialStep === tutSteps.length - 1;
      if (isLast) {
        btnTutNext.textContent = tutorialCallback ? '🚀 ¡EMPEZAR PARTIDA!' : '¡ENTENDIDO!';
      } else {
        btnTutNext.textContent = 'Siguiente →';
      }
    }

    function openTutorial(onReadyCallback = null) {
      tutorialOpen = true;
      tutorialStep = 0;
      tutorialCallback = onReadyCallback;
      testedArrows = new Set();

      Object.values(tutArrowKeys).forEach((k) => {
        k.el.classList.remove('pressed', 'tested');
      });
      tutKeySpace.classList.remove('pressed');
      tutArrowFeedback.innerHTML =
        '💡 ¡Pruébalo ahora! Presiona las flechas <kbd>←</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>→</kbd> en tu teclado para iluminarlas.';
      tutSpaceFeedback.innerHTML =
        '💡 ¡Pruébalo ahora! Presiona <kbd>Espacio</kbd> para ver saltar al personaje.';

      chkTutDontShow.checked = shouldSkipAutoTutorial();
      renderTutorialStep();
      overlayTutorial.classList.remove('hidden');
    }

    function closeTutorial(runCallback = true) {
      // Allow Enter to confirm active modal/overlay primary actions (while respecting Tab focus on buttons)
      if (e.code === 'Enter') {
        const activeTag = document.activeElement ? document.activeElement.tagName : '';
        if (activeTag === 'BUTTON' || activeTag === 'INPUT' || activeTag === 'A') {
          return; // Let native Enter trigger the focused element cleanly
        }
        if (!overlayRoundEnd.classList.contains('hidden')) {
          e.preventDefault();
          btnNextRound.click();
          return;
        }
        if (tutorialOpen) {
          e.preventDefault();
          btnTutNext.click();
          return;
        }
        if (!overlayAdvForge.classList.contains('hidden')) {
          e.preventDefault();
          closeAdvForge();
          return;
        }
        if (!overlayAdvMissions.classList.contains('hidden')) {
          e.preventDefault();
          closeAdvMissions();
          return;
        }
      }

      if (!tutorialOpen) return;
      tutorialOpen = false;
      setSkipAutoTutorial(chkTutDontShow.checked);
      overlayTutorial.classList.add('hidden');
      const cb = tutorialCallback;
      tutorialCallback = null;
      if (runCallback && typeof cb === 'function') {
        cb();
      }
    }

    function triggerTutorialSpaceDemo() {
      audio.unlock();
      audio.playJump();
      tutKeySpace.classList.add('pressed');
      setTimeout(() => tutKeySpace.classList.remove('pressed'), 220);

      tutDemoBean.classList.remove('jumping');
      void tutDemoBean.offsetWidth;
      tutDemoBean.classList.add('jumping');
      tutSpaceFeedback.textContent =
        '🌟 ¡Salto + impulso probado! Usa Espacio para cruzar charcos de slime y barras.';
    }

    function runWithTutorialGate(startFn) {
      if (shouldSkipAutoTutorial()) {
        startFn();
      } else {
        openTutorial(startFn);
      }
    }

    btnTutSkipTop.addEventListener('click', () => closeTutorial(true));
    btnTutSkipBottom.addEventListener('click', () => closeTutorial(true));
    btnTutPrev.addEventListener('click', () => {
      if (tutorialStep > 0) {
        tutorialStep--;
        renderTutorialStep();
      }
    });
    btnTutNext.addEventListener('click', () => {
      if (tutorialStep < tutSteps.length - 1) {
        tutorialStep++;
        renderTutorialStep();
      } else {
        closeTutorial(true);
      }
    });
    tutKeySpace.addEventListener('click', triggerTutorialSpaceDemo);

    window.addEventListener('keydown', (e) => {
      if (recordsModalOpen) {
        if (e.code === 'Escape') {
          e.preventDefault();
          closeRecordsModal();
        }
        return;
      }

      // Keyboard shortcuts 1-5 during Forager Adventure mode (select tool & strike immediately!)
      if (adventureWorld && adventureWorld.active && !adventureWorld.paused && screenAdventure.classList.contains('active')) {
        const idx = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code);
        if (idx >= 0) {
          e.preventDefault();
          audio.unlock();
          adventureWorld.selectTool(idx, true);
          return;
        }
        if (e.code === 'KeyQ') {
          e.preventDefault();
          useAdventurePotion();
          return;
        }
      }

      if (arcadeEntryActive && screenSummary.classList.contains('active')) {
        if (e.code === 'Enter') {
          e.preventDefault();
          saveCurrentArcadeRecord();
          return;
        }
        if (e.code === 'ArrowLeft') {
          e.preventDefault();
          arcadeActiveSlot = (arcadeActiveSlot + 4) % 5;
          renderArcadeSlots();
          return;
        }
        if (e.code === 'ArrowRight') {
          e.preventDefault();
          arcadeActiveSlot = (arcadeActiveSlot + 1) % 5;
          renderArcadeSlots();
          return;
        }
        if (e.code === 'ArrowUp') {
          e.preventDefault();
          cycleArcadeChar(arcadeActiveSlot, 1);
          return;
        }
        if (e.code === 'ArrowDown') {
          e.preventDefault();
          cycleArcadeChar(arcadeActiveSlot, -1);
          return;
        }
        if (e.code === 'Backspace') {
          e.preventDefault();
          arcadeChars[arcadeActiveSlot] = ' ';
          arcadeActiveSlot = Math.max(0, arcadeActiveSlot - 1);
          renderArcadeSlots();
          return;
        }
        if (e.key && e.key.length === 1 && /^[a-zA-Z0-9]$/.test(e.key)) {
          e.preventDefault();
          arcadeChars[arcadeActiveSlot] = e.key.toUpperCase();
          audio.unlock();
          audio.playCountdown(1);
          arcadeActiveSlot = Math.min(4, arcadeActiveSlot + 1);
          renderArcadeSlots();
          return;
        }
      }

      // Allow Enter to confirm active modal/overlay primary actions (while respecting Tab focus on buttons)
      if (e.code === 'Enter') {
        const activeTag = document.activeElement ? document.activeElement.tagName : '';
        if (activeTag === 'BUTTON' || activeTag === 'INPUT' || activeTag === 'A') {
          return; // Let native Enter trigger the focused element cleanly
        }
        if (!overlayRoundEnd.classList.contains('hidden')) {
          e.preventDefault();
          btnNextRound.click();
          return;
        }
        if (tutorialOpen) {
          e.preventDefault();
          btnTutNext.click();
          return;
        }
        if (!overlayAdvForge.classList.contains('hidden')) {
          e.preventDefault();
          closeAdvForge();
          return;
        }
        if (!overlayAdvMissions.classList.contains('hidden')) {
          e.preventDefault();
          closeAdvMissions();
          return;
        }
      }

      if (!tutorialOpen) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        closeTutorial(true);
        return;
      }
      if (tutorialStep === 0 && tutArrowKeys[e.code]) {
        e.preventDefault();
        audio.unlock();
        audio.playCountdown(1);
        const info = tutArrowKeys[e.code];
        info.el.classList.add('pressed', 'tested');
        testedArrows.add(e.code);
        setTimeout(() => info.el.classList.remove('pressed'), 180);
        if (testedArrows.size >= 4) {
          tutArrowFeedback.textContent =
            '🌟 ¡Excelente postura! Ya probaste los 3 dedos en las 4 flechas.';
        } else {
          tutArrowFeedback.textContent = `✓ ${info.label} (${testedArrows.size}/4 probadas)`;
        }
      } else if (tutorialStep === 1 && e.code === 'Space') {
        e.preventDefault();
        triggerTutorialSpaceDemo();
      }
    });

    function showScreen(target) {
      screenMenu.classList.remove('active');
      screenPractice.classList.remove('active');
      screenGame.classList.remove('active');
      screenSummary.classList.remove('active');
      screenAdventure.classList.remove('active');
      target.classList.add('active');
      if (target !== screenAdventure && adventureWorld) {
        adventureWorld.active = false;
      }
    }

    function formatEquationHTML(problem) {
      const elem = problem.element;
      return `${problem.a} <span class="eq-op" style="color:${elem.color}">${elem.symbol}</span> ${problem.b} = ?`;
    }

    function hideOperationCallout() {
      if (calloutTimeout) clearTimeout(calloutTimeout);
      if (dockPulseTimeout) clearTimeout(dockPulseTimeout);
      opCenterCallout.classList.add('hidden');
      opCenterCallout.classList.remove('animate');
    }

    function pulseHudMathBox() {
      hudMathBox.classList.remove('pulse');
      void hudMathBox.offsetWidth;
      hudMathBox.classList.add('pulse');
    }

    function triggerOperationCallout(problem, tagPrefix = '') {
      if (!problem) return;
      const elem = problem.element;

      calloutBadge.textContent = elem.symbol;
      calloutBadge.style.color = elem.color;
      calloutBadge.style.borderColor = elem.color;
      calloutBadge.style.background = `${elem.dark}cc`;

      calloutTag.textContent = `${tagPrefix}${elem.name.toUpperCase()}`;
      calloutTag.style.color = elem.color;
      calloutEquation.innerHTML = formatEquationHTML(problem);

      opCenterCallout.style.borderColor = elem.color;
      opCenterCallout.style.boxShadow = `0 14px 40px rgba(0, 0, 0, 0.58), 0 0 38px ${elem.glow}`;

      opCenterCallout.classList.remove('hidden', 'animate');
      void opCenterCallout.offsetWidth;
      opCenterCallout.classList.add('animate');

      if (calloutTimeout) clearTimeout(calloutTimeout);
      if (dockPulseTimeout) clearTimeout(dockPulseTimeout);

      // Pulse the top HUD box right as the center callout glides into it
      dockPulseTimeout = setTimeout(() => {
        pulseHudMathBox();
      }, 860);

      calloutTimeout = setTimeout(() => {
        opCenterCallout.classList.add('hidden');
        opCenterCallout.classList.remove('animate');
      }, 1180);
    }

    function showToast(text, borderColor = '#facc15', durationMs = 2300) {
      toastBanner.textContent = text;
      toastBanner.style.borderColor = borderColor;
      toastBanner.classList.remove('hidden');
      if (toastTimeout) clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => {
        toastBanner.classList.add('hidden');
      }, durationMs);
    }

    function formatTime(sec) {
      const s = Math.max(0, Math.ceil(sec));
      const mm = Math.floor(s / 60);
      const ss = s % 60;
      return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
    }

    // Character skin picker (live vector canvas previews)
    function loadSavedSkinId() {
      try {
        const saved = localStorage.getItem(PLAYER_SKIN_KEY);
        if (saved && EX.CHARACTER_SKINS.some((s) => s.id === saved)) {
          return saved;
        }
      } catch (_) {
        // Ignore storage errors
      }
      return EX.CHARACTER_SKINS[0].id;
    }

    function renderSkinPicker() {
      const previewCanvas = document.getElementById('avatar-preview-canvas');
      const wheelCanvas = document.getElementById('color-wheel-canvas');
      const nameEl = document.getElementById('avatar-name');
      const summaryEl = document.getElementById('avatar-gear-summary');
      const btnPrev = document.getElementById('btn-avatar-prev');
      const btnNext = document.getElementById('btn-avatar-next');
      const btnReset = document.getElementById('btn-avatar-reset');
      const btnResetJourney = document.getElementById('btn-reset-journey');
      const targetBtns = Array.from(document.querySelectorAll('.color-target-btn'));
      const selPattern = document.getElementById('sel-pattern-style');
      const selFace = document.getElementById('sel-face-shape');
      const selOutline = document.getElementById('sel-outline-width');
      const selHead = document.getElementById('sel-head-item');
      const selMouth = document.getElementById('sel-mouth-style');

      if (!previewCanvas || !EX.AVATAR_PART_OPTIONS) return;

      const presets = EX.ALL_AVATAR_PRESETS || [];
      let activeColorTarget = 'bodyColor';
      let currentPresetIdx = 0;

      // Always drive the player with the unified customizable bean silhouette
      selectedSkinId = 'custom';
      engine.setPlayerSkin('custom');

      function getCurrentCfg() {
        return EX.loadCustomAvatar();
      }

      const foundIdx = presets.findIndex((p) => p.id === getCurrentCfg().presetId);
      if (foundIdx >= 0) currentPresetIdx = foundIdx;

      function populateSelect(sel, options, selectedVal) {
        if (!sel || !options) return;
        sel.innerHTML = '';
        options.forEach((opt) => {
          const o = document.createElement('option');
          o.value = String(opt.id);
          o.textContent = opt.label;
          if (String(opt.id) === String(selectedVal)) o.selected = true;
          sel.appendChild(o);
        });
      }

      function drawAvatarPreview() {
        const ctx = previewCanvas.getContext('2d');
        const skin = EX.getCustomAvatarSkin();
        ctx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
        ctx.save();
        ctx.translate(previewCanvas.width / 2, previewCanvas.height / 2 + 16);
        ctx.scale(2.55, 2.55);
        EX.CanvasRenderer.drawCharacterShape(ctx, skin, {
          walkCycle: 0.4,
          facingX: 0.35,
          facingY: 0,
          isJumping: false,
          isHuman: true,
          cosmetics: adventureStore.getEquippedCosmetics(),
          time: 0.6
        });
        ctx.restore();
      }

      function syncStudioControls() {
        const cfg = getCurrentCfg();
        populateSelect(selPattern, EX.AVATAR_PART_OPTIONS.patternStyle, cfg.patternStyle || 'solid');
        populateSelect(selFace, EX.AVATAR_PART_OPTIONS.faceShape, cfg.faceShape || 'circle');
        populateSelect(selOutline, EX.AVATAR_PART_OPTIONS.outlineWidth, cfg.outlineWidth || 2.6);
        populateSelect(selHead, EX.AVATAR_PART_OPTIONS.headItem, cfg.headItem || 'none');
        populateSelect(selMouth, EX.AVATAR_PART_OPTIONS.mouthStyle, cfg.mouthStyle || 'smile');

        if (presets[currentPresetIdx]) {
          if (nameEl) nameEl.textContent = presets[currentPresetIdx].name;
          if (summaryEl) summaryEl.textContent = `Plantilla ${currentPresetIdx + 1} / ${presets.length}`;
        }
        drawAvatarPreview();
      }

      function updateCfg(patch) {
        const next = { ...getCurrentCfg(), ...patch };
        if (patch.bodyColor && !patch.handColor) next.handColor = patch.bodyColor;
        EX.saveCustomAvatar(next);
        selectedSkinId = 'custom';
        engine.setPlayerSkin('custom');
        try {
          localStorage.setItem(PLAYER_SKIN_KEY, 'custom');
        } catch (_) {
          // Ignore storage errors
        }
        drawAvatarPreview();
      }

      function drawColorWheel() {
        if (!wheelCanvas) return;
        const ctx = wheelCanvas.getContext('2d');
        const w = wheelCanvas.width;
        const h = wheelCanvas.height;
        const cx = w / 2;
        const cy = h / 2;
        const maxR = Math.min(cx, cy) - 2;
        const rings = 9;
        const segs = 28;
        ctx.clearRect(0, 0, w, h);

        for (let rIdx = rings; rIdx >= 1; rIdx--) {
          const rOuter = (rIdx / rings) * maxR;
          const rInner = ((rIdx - 1) / rings) * maxR;
          const light = rIdx === 1 ? 94 : 20 + (rIdx / rings) * 46;
          const sat = rIdx === 1 ? 0 : 88;
          for (let s = 0; s < segs; s++) {
            const a0 = ((s + (rIdx % 2) * 0.5) / segs) * Math.PI * 2;
            const a1 = ((s + 1 + (rIdx % 2) * 0.5) / segs) * Math.PI * 2;
            const hue = ((s / segs) * 360) % 360;
            ctx.beginPath();
            ctx.arc(cx, cy, rOuter, a0, a1);
            ctx.arc(cx, cy, rInner, a1, a0, true);
            ctx.closePath();
            ctx.fillStyle = `hsl(${hue}, ${sat}%, ${light}%)`;
            ctx.fill();
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
        // Dark crisp center dot for black/charcoal selection
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * 0.09, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
      }

      function pickWheelColor(evt) {
        if (!wheelCanvas) return;
        const rect = wheelCanvas.getBoundingClientRect();
        const x = (evt.clientX - rect.left) * (wheelCanvas.width / rect.width);
        const y = (evt.clientY - rect.top) * (wheelCanvas.height / rect.height);
        const ctx = wheelCanvas.getContext('2d');
        const px = ctx.getImageData(Math.max(0, Math.min(wheelCanvas.width - 1, Math.round(x))), Math.max(0, Math.min(wheelCanvas.height - 1, Math.round(y))), 1, 1).data;
        if (px[3] < 20) return;
        const hex = `#${[px[0], px[1], px[2]].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
        updateCfg({ [activeColorTarget]: hex });
      }

      if (!previewCanvas.dataset.studioBound) {
        previewCanvas.dataset.studioBound = '1';
        drawColorWheel();

        let draggingWheel = false;
        if (wheelCanvas) {
          wheelCanvas.addEventListener('pointerdown', (e) => {
            draggingWheel = true;
            audio.unlock();
            pickWheelColor(e);
          });
          window.addEventListener('pointermove', (e) => {
            if (draggingWheel) pickWheelColor(e);
          });
          window.addEventListener('pointerup', () => {
            draggingWheel = false;
          });
        }

        targetBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            activeColorTarget = btn.dataset.target || 'bodyColor';
            targetBtns.forEach((b) => b.classList.toggle('active', b === btn));
            audio.unlock();
            audio.playCountdown(1);
          });
        });

        if (selPattern) selPattern.addEventListener('change', () => updateCfg({ patternStyle: selPattern.value }));
        if (selFace) selFace.addEventListener('change', () => updateCfg({ faceShape: selFace.value }));
        if (selOutline) selOutline.addEventListener('change', () => updateCfg({ outlineWidth: Number(selOutline.value) }));
        if (selHead) selHead.addEventListener('change', () => updateCfg({ headItem: selHead.value }));
        if (selMouth) selMouth.addEventListener('change', () => updateCfg({ mouthStyle: selMouth.value }));

        const applyPreset = (idx) => {
          if (!presets.length) return;
          currentPresetIdx = (idx + presets.length) % presets.length;
          const p = presets[currentPresetIdx];
          EX.saveCustomAvatar({
            ...EX.DEFAULT_CUSTOM_AVATAR,
            ...p,
            presetId: p.id,
            archetype: 'base',
            outlineColor: p.outlineColor || '#0f172a',
            outlineWidth: p.outlineWidth || 2.6,
            patternStyle: p.patternStyle || 'solid',
            faceShape: p.faceShape || 'circle'
          });
          audio.unlock();
          audio.playCountdown(1);
          syncStudioControls();
        };

        if (btnPrev) btnPrev.addEventListener('click', () => applyPreset(currentPresetIdx - 1));
        if (btnNext) btnNext.addEventListener('click', () => applyPreset(currentPresetIdx + 1));
        if (btnReset) {
          btnReset.addEventListener('click', () => {
            EX.resetCustomAvatar();
            currentPresetIdx = 0;
            audio.unlock();
            audio.playCountdown(1);
            syncStudioControls();
          });
        }
        if (btnResetJourney) {
          btnResetJourney.addEventListener('click', () => {
            if (!window.confirm('¿Borrar progreso guardado (récords, práctica, aventura y avatar)?')) return;
            (EX.RESET_STORAGE_KEYS || []).forEach((k) => {
              try { localStorage.removeItem(k); } catch (_) {}
            });
            window.location.reload();
          });
        }
      }

      syncStudioControls();
    }

    selectedSkinId = loadSavedSkinId();
    engine.setPlayerSkin(selectedSkinId);
    engine.setPlayerCosmetics(adventureStore.getEquippedCosmetics());
    renderSkinPicker();

    // Level picker
    lvlButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedStartLevel = Number(btn.dataset.level) || 1;
        lvlButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    function startNewEpisode() {
      audio.unlock();
      renderer.resetVisuals();
      lastShownProblemId = null;
      lastShownScore = -1;
      arcadeEntryActive = false;
      showScreen(screenGame);
      engine.startEpisode(selectedStartLevel);
      syncHUD(true);
    }

    function openPracticeHub(opKey = activePracticeOp) {
      activePracticeOp = opKey;
      engine.state = 'MENU';
      hideOperationCallout();
      overlayIntro.classList.add('hidden');
      overlayRoundEnd.classList.add('hidden');
      renderPracticeHub();
      showScreen(screenPractice);
    }

    function launchPracticePanel(panelId) {
      const panel = practiceCatalog.getPanel(panelId);
      if (!panel || !practiceCatalog.isUnlocked(panelId)) return;
      audio.unlock();
      renderer.resetVisuals();
      lastShownProblemId = null;
      showScreen(screenGame);
      engine.startPracticePanel(panel);
      syncHUD(true);
    }

    function renderPracticeHub() {
      const globalStats = practiceCatalog.getGlobalStats();
      practiceGlobalProgress.textContent = `${globalStats.completed} / ${globalStats.total} paneles`;

      const tabCountIds = {
        '+': 'tab-count-add',
        '-': 'tab-count-sub',
        '×': 'tab-count-mul',
        '÷': 'tab-count-div'
      };

      ['+', '-', '×', '÷'].forEach((op) => {
        const list = practiceCatalog.getPanelsForOp(op);
        const done = list.filter((p) => practiceCatalog.isCompleted(p.id)).length;
        const el = document.getElementById(tabCountIds[op]);
        if (el) el.textContent = `${done}/${list.length}`;
      });

      const activeElem = EX.ELEMENTS[activePracticeOp];
      opTabs.forEach((tab) => {
        const isCurrent = tab.dataset.op === activePracticeOp;
        tab.classList.toggle('active', isCurrent);
        if (isCurrent) {
          tab.style.setProperty('--tab-accent', activeElem.color);
        }
      });

      const opPanels = practiceCatalog.getPanelsForOp(activePracticeOp);
      practicePanelsContainer.innerHTML = '';

      // Group panels by pedagogical phase
      const phaseOrder =
        activePracticeOp === '+' || activePracticeOp === '-'
          ? [{ key: 'progressive', title: 'Progresión hasta 100 · Niveles por tiempo', hint: 'Supera cada nivel antes de que termine la cuenta regresiva para desbloquear mayor complejidad', cols: '' }]
          : [
              { key: 'seq', title: 'Fase 1 · Tablas Consecutivas (1 al 10)', hint: 'Recorre cada tabla en orden (×1 a ×10). Superar una tabla desbloquea la siguiente y su modo alternado.', cols: '' },
              { key: 'alt', title: 'Fase 2 · Tablas Alternadas (1 al 10)', hint: 'La misma tabla con operaciones en orden salteado para afianzar memoria activa.', cols: '' },
              { key: 'mix', title: 'Fase 3 · Todas Mezcladas', hint: 'Desafíos combinados al superar las tablas alternadas correspondientes.', cols: 'cols-3' }
            ];

      phaseOrder.forEach((phaseInfo) => {
        const items = opPanels.filter((p) => p.phase === phaseInfo.key);
        if (items.length === 0) return;

        const block = document.createElement('div');
        block.className = 'practice-phase-block';

        const header = document.createElement('div');
        header.className = 'phase-header';
        header.innerHTML = `<span class="phase-title" style="color:${activeElem.color}">${phaseInfo.title}</span><span class="phase-hint">${phaseInfo.hint}</span>`;
        block.appendChild(header);

        const grid = document.createElement('div');
        grid.className = `panels-grid ${phaseInfo.cols}`.trim();

        items.forEach((panel) => {
          const unlocked = practiceCatalog.isUnlocked(panel.id);
          const record = practiceCatalog.getRecord(panel.id);
          const completed = Boolean(record && record.completed);

          const card = document.createElement('button');
          card.className = `panel-card ${completed ? 'completed' : ''} ${unlocked ? '' : 'locked'}`.trim();
          card.style.setProperty('--card-accent', activeElem.color);
          card.disabled = !unlocked;

          const starsText = completed
            ? '★'.repeat(record.stars) + '☆'.repeat(3 - record.stars)
            : unlocked
              ? '▶ Jugar'
              : '🔒';

          const rightMeta = completed
            ? `Mejor: +${record.bestTimeLeft}s`
            : `⏱ ${panel.timeLimit}s`;

          card.innerHTML = `
            <div>
              <div class="panel-top">
                <span class="panel-title">${panel.title}</span>
                <span class="panel-stars">${starsText}</span>
              </div>
              <p class="panel-desc">${panel.desc}</p>
            </div>
            <div class="panel-meta">
              <span>${panel.count} ops</span>
              <span>${rightMeta}</span>
            </div>
          `;

          if (unlocked) {
            card.addEventListener('click', () =>
              runWithTutorialGate(() => launchPracticePanel(panel.id))
            );
          }
          grid.appendChild(card);
        });

        block.appendChild(grid);
        practicePanelsContainer.appendChild(block);
      });
    }

    // ==================== ADVENTURE PvE LOGIC (FORAGER DIEGETIC) ====================
    let adventureWorld = null;
    let advToastTimer = null;

    function showAdvToast(text, borderColor = '#34d399', ms = 2500) {
      advToast.textContent = text;
      advToast.style.borderColor = borderColor;
      advToast.classList.remove('hidden');
      if (advToastTimer) clearTimeout(advToastTimer);
      advToastTimer = setTimeout(() => advToast.classList.add('hidden'), ms);
    }

    function syncCosmeticsEverywhere() {
      engine.setPlayerCosmetics(adventureStore.getEquippedCosmetics());
      renderSkinPicker();
    }

    function syncAdventureHUD(zoneOverride = null) {
      const d = adventureStore.data;
      const maxHp = adventureStore.getMaxHp();
      const zone = zoneOverride || (adventureWorld ? adventureWorld.getCurrentZone() : EX.ADVENTURE_ZONES.ciudad);

      advZoneName.textContent = zone.name.toUpperCase();
      advZoneSub.textContent = zone.subtitle;
      advClassPill.textContent = `⭐ Nv. ${d.level} (${d.xp}/${adventureStore.getXpForNextLevel()} XP) · ${d.ownedCosmetics.length}/${EX.FORGE_COSMETICS.length} objetos`;

      advHpText.textContent = `${d.hp}/${maxHp}`;
      advHpFill.style.width = `${Math.max(0, Math.min(100, (d.hp / maxHp) * 100))}%`;

      advGold.textContent = `💰 ${d.gold}`;
      advGemAdd.textContent = String(d.gems['+']);
      advGemSub.textContent = String(d.gems['-']);
      advGemMul.textContent = String(d.gems['×']);
      advGemDiv.textContent = String(d.gems['÷']);
      advLuckStatus.textContent = `🎲 Suerte d20: +${adventureStore.getD20LuckBonus()} · 🎯 Misiones: ${d.completedMissionsCount}`;

      advPotionQty.textContent = `x${d.potionsHp}`;
      btnAdvPotion.disabled = d.potionsHp <= 0 || d.hp >= maxHp;
    }

    function renderAdventureHotbar() {
      if (!adventureWorld) return;
      const tools = adventureWorld.getToolsForCurrentZone();
      if (tools.length === 0) {
        advHotbarWrap.classList.add('hidden');
        return;
      }
      advHotbarWrap.classList.remove('hidden');
      advHotbar.innerHTML = '';

      tools.forEach((tool, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `hotbar-btn ${idx === adventureWorld.selectedToolIdx ? 'active' : ''}`.trim();
        btn.innerHTML = `<strong>${tool.label}</strong><small>[${tool.key}] ${tool.sub}</small>`;
        btn.addEventListener('click', () => {
          audio.unlock();
          adventureWorld.selectTool(idx, true);
        });
        advHotbar.appendChild(btn);
      });
    }

    function useAdventurePotion() {
      const healed = adventureStore.usePotionHp();
      if (healed > 0) {
        audio.unlock();
        audio.playCorrect();
        syncAdventureHUD();
        showAdvToast(`🧪 Poción de Vida: +${healed} HP`, '#4ade80', 1800);
      }
    }

    function renderForgePreview() {
      if (!forgePreviewCanvas) return;
      const pctx = forgePreviewCanvas.getContext('2d');
      pctx.clearRect(0, 0, forgePreviewCanvas.width, forgePreviewCanvas.height);
      pctx.save();
      pctx.translate(60, 72);
      pctx.scale(1.85, 1.85);
      EX.CanvasRenderer.drawCharacterShape(pctx, EX.getSkinById(selectedSkinId), {
        walkCycle: 0.4,
        facingX: 0.7,
        facingY: 0,
        isJumping: false,
        isHuman: true,
        cosmetics: adventureStore.getEquippedCosmetics(),
        time: 0.8
      });
      pctx.restore();

      const eq = adventureStore.getEquippedCosmetics();
      const parts = [];
      ['weapon', 'cape', 'aura'].forEach((slot) => {
        if (eq[slot]) {
          const item = EX.FORGE_COSMETICS.find((c) => c.id === eq[slot]);
          if (item) parts.push(`${item.icon} ${item.name}`);
        }
      });
      forgeHeroSummary.textContent =
        parts.length > 0 ? parts.join(' · ') : 'Sin accesorios forjados equipados';
      btnForgeBuyPotion.disabled = adventureStore.data.gold < 25;
    }

    function openAdvForge() {
      adventureWorld.paused = true;
      renderAdvForge();
      overlayAdvForge.classList.remove('hidden');
    }

    function closeAdvForge() {
      overlayAdvForge.classList.add('hidden');
      adventureWorld.paused = false;
      renderAdventureHotbar();
    }

    function renderAdvForge() {
      renderForgePreview();
      advForgeGrid.innerHTML = '';

      EX.FORGE_COSMETICS.forEach((item) => {
        const owned = adventureStore.isCosmeticOwned(item.id);
        const equipped = adventureStore.data.equipped[item.slot] === item.id;
        const canAfford = adventureStore.canAfford(item.costGold, item.costGems);

        const slotNames = { weapon: 'ARMA', hat: 'CASCO', cape: 'CAPA', aura: 'AURA' };
        const gemParts = Object.entries(item.costGems).map(([op, qty]) => `${qty} (${op})`);
        const costLabel = `💰 ${item.costGold}${gemParts.length ? ' + ' + gemParts.join(' · ') : ''}`;
        const btnLabel = equipped ? '✓ Equipado (Quitar)' : owned ? 'Equipar' : 'Forjar';

        const card = document.createElement('div');
        card.className = 'shop-item-card';
        card.innerHTML = `
          <div class="shop-item-top">
            <span class="shop-icon">${item.icon}</span>
            <div>
              <strong>${item.name} <small style="color:#94a3b8;font-weight:700">[${slotNames[item.slot] || item.slot}]</small></strong>
              <small>${item.desc}</small>
            </div>
          </div>
          <div class="shop-buy-row">
            <span class="shop-cost">${owned ? '✓ En tu inventario' : costLabel}</span>
            <button class="btn-buy" type="button" ${!owned && !canAfford ? 'disabled' : ''}>${btnLabel}</button>
          </div>
        `;

        const btn = card.querySelector('.btn-buy');
        btn.addEventListener('click', () => {
          const res = adventureStore.craftOrEquipCosmetic(item.id);
          if (res.ok) {
            audio.unlock();
            audio.playCorrect();
            syncCosmeticsEverywhere();
            syncAdventureHUD();
            renderAdvForge();
            if (res.action === 'crafted') {
              showAdvToast(`🔨 ¡Forjaste y equipaste ${item.name}!`, '#facc15', 2600);
            }
            if (res.completedMissions && res.completedMissions.length > 0) {
              const m = res.completedMissions[0];
              showAdvToast(`🎯 ¡Misión cumplida: ${m.title}! +${m.rewardGold}💰`, '#34d399', 2800);
            }
          }
        });
        advForgeGrid.appendChild(card);
      });
    }

    function openAdvMissions() {
      adventureWorld.paused = true;
      renderAdvMissions();
      overlayAdvMissions.classList.remove('hidden');
    }

    function closeAdvMissions() {
      overlayAdvMissions.classList.add('hidden');
      adventureWorld.paused = false;
    }

    function renderAdvMissions() {
      advMissionsList.innerHTML = '';
      adventureStore.data.missions.forEach((m) => {
        const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
        const row = document.createElement('div');
        row.className = 'mission-row';
        row.innerHTML = `
          <div class="mission-top">
            <strong>🎯 ${m.title} (${m.progress}/${m.target})</strong>
            <span class="mission-reward">💰 +${m.rewardGold} · 💎 +${m.rewardGems} (${m.rewardGemOp})</span>
          </div>
          <p class="mission-desc">${m.desc}</p>
          <div class="mini-bar"><div class="mini-bar-fill hp-fill" style="width:${pct}%"></div></div>
        `;
        advMissionsList.appendChild(row);
      });
    }

    adventureWorld = new EX.AdventureWorld(adventureCanvas, adventureStore, {
      onZoneChange: (zone) => {
        syncAdventureHUD(zone);
        renderAdventureHotbar();
        if (adventureWorld && adventureWorld.active) {
          showAdvToast(`🗺️ ${zone.name}`, zone.borderColor, 1900);
        }
      },
      onToolsChange: renderAdventureHotbar,
      onHudSync: () => syncAdventureHUD(),
      onHit: () => {
        audio.unlock();
        audio.playCountdown(1);
      },
      onError: () => {
        audio.unlock();
        audio.playWrong();
      },
      onHeal: () => {
        audio.unlock();
        audio.playCorrect();
        syncAdventureHUD();
        showAdvToast('💠 Fuente de Nexus: ¡HP restaurado al 100%!', '#38bdf8');
      },
      onNodeCleared: (node, roll) => {
        audio.unlock();
        audio.playCorrect();
        syncAdventureHUD();
        if (roll.leveledUp) {
          audio.playCrown();
          showAdvToast(`🎉 ¡SUBISTE AL NIVEL ${roll.newLevel}! HP restaurado`, '#facc15', 2800);
        } else if (roll.completedMissions.length > 0) {
          const m = roll.completedMissions[0];
          audio.playQualified();
          showAdvToast(`🎯 ¡Misión cumplida: ${m.title}! +${m.rewardGold}💰 +${m.rewardGems}(${m.rewardGemOp})`, '#34d399', 2900);
        }
      },
      onD20Tick: (tickCount) => {
        audio.unlock();
        if (audio.playD20Tick) audio.playD20Tick(tickCount % 6);
      },
      onD20Settled: (d) => {
        audio.unlock();
        if (d.isFumble) {
          if (audio.playD20Fail) audio.playD20Fail();
          showAdvToast(`💥 ¡PIFIA NATURAL (1)! El dado rodó mal... +${d.goldGain}💰`, '#ef4444', 2800);
        } else if (d.tier.key === 'legendary') {
          if (audio.playD20Legend) audio.playD20Legend();
          else audio.playCrown();
          showAdvToast(`🌟 ¡LEGENDARIO! 💰 +${d.goldGain} · 💎 +${d.gemGain} (+1 de cada gema)`, '#facc15', 3400);
        } else if (d.tier.key === 'epic') {
          if (audio.playD20Rare) audio.playD20Rare(true);
          else audio.playQualified();
        } else if (d.tier.key === 'rare') {
          if (audio.playD20Rare) audio.playD20Rare(false);
        }
      },
      onRespawnCity: () => {
        audio.playWrong();
        showAdvToast('🏥 Reapareciste en Ciudad de Nexus con HP completo (sin perder objetos)', '#38bdf8', 2900);
      },
      onOpenForge: openAdvForge,
      onOpenMissions: openAdvMissions
    });

    function openAdventureMode() {
      audio.unlock();
      engine.state = 'MENU';
      hideOperationCallout();
      overlayIntro.classList.add('hidden');
      overlayRoundEnd.classList.add('hidden');
      showScreen(screenAdventure);
      adventureWorld.active = true;
      adventureWorld.paused = false;
      adventureWorld._resize();
      syncAdventureHUD();
      renderAdventureHotbar();
    }

    btnAdventure.addEventListener('click', openAdventureMode);
    btnAdvPotion.addEventListener('click', useAdventurePotion);
    btnAdvForge.addEventListener('click', openAdvForge);
    btnAdvForgeClose.addEventListener('click', closeAdvForge);
    btnForgeBuyPotion.addEventListener('click', () => {
      const res = adventureStore.buyPotionHp();
      if (res.ok) {
        audio.unlock();
        audio.playCorrect();
        syncAdventureHUD();
        renderForgePreview();
        showAdvToast('🧪 Compraste 1 Poción de Vida', '#4ade80', 1800);
      }
    });
    btnAdvMissions.addEventListener('click', openAdvMissions);
    btnAdvMissionsClose.addEventListener('click', closeAdvMissions);
    btnAdvCity.addEventListener('click', () => {
      closeAdvForge();
      closeAdvMissions();
      adventureWorld.enterZone('ciudad');
    });
    btnAdvMenu.addEventListener('click', () => {
      closeAdvForge();
      closeAdvMissions();
      showScreen(screenMenu);
    });

    btnStart.addEventListener('click', () => runWithTutorialGate(startNewEpisode));
    btnPlayAgain.addEventListener('click', startNewEpisode);
    btnPractice.addEventListener('click', () => openPracticeHub(activePracticeOp));
    btnRecords.addEventListener('click', () => openRecordsModal());
    btnSummaryRecords.addEventListener('click', () => openRecordsModal(lastSavedRecordId));
    btnRecordsClose.addEventListener('click', closeRecordsModal);
    btnRecordsReset.addEventListener('click', () => {
      if (window.confirm('¿Reiniciar el Top 10 Arcade a los puntajes iniciales?')) {
        scoreBoard.resetToDefault();
        lastSavedRecordId = null;
        renderRecordsTable(null);
      }
    });
    btnSaveRecord.addEventListener('click', saveCurrentArcadeRecord);
    btnPracticeBack.addEventListener('click', () => showScreen(screenMenu));

    toggleTeacherUnlock.addEventListener('change', () => {
      practiceCatalog.teacherUnlockAll = toggleTeacherUnlock.checked;
      renderPracticeHub();
    });

    opTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        activePracticeOp = tab.dataset.op;
        renderPracticeHub();
      });
    });

    btnMute.addEventListener('click', () => {
      audio.unlock();
      const muted = audio.toggleMute();
      btnMute.textContent = muted ? '🔇' : '🔊';
    });

    const goToMenu = () => {
      hideOperationCallout();
      if (engine.isPractice && screenGame.classList.contains('active')) {
        openPracticeHub(activePracticeOp);
        return;
      }
      engine.state = 'MENU';
      overlayIntro.classList.add('hidden');
      overlayRoundEnd.classList.add('hidden');
      showScreen(screenMenu);
    };

    btnMenuBack.addEventListener('click', goToMenu);
    btnSummaryMenu.addEventListener('click', () => {
      arcadeEntryActive = false;
      engine.state = 'MENU';
      showScreen(screenMenu);
    });

    btnEndSecondary.addEventListener('click', () => {
      openPracticeHub(activePracticeOp);
    });

    btnNextRound.addEventListener('click', () => {
      audio.unlock();
      overlayRoundEnd.classList.add('hidden');
      renderer.resetVisuals();
      lastShownProblemId = null;

      if (engine.isPractice && engine.roundOutcome) {
        const outcome = engine.roundOutcome;
        if (outcome.qualified && outcome.nextPanelId && practiceCatalog.isUnlocked(outcome.nextPanelId)) {
          launchPracticePanel(outcome.nextPanelId);
        } else {
          launchPracticePanel(outcome.panelId);
        }
        return;
      }

      engine.advanceAfterRoundEnd();
      if (engine.state === 'EPISODE_SUMMARY') {
        renderSummary();
        showScreen(screenSummary);
      } else {
        syncHUD(true);
      }
    });

    function syncHUD(forcePulse = false) {
      const cfg = engine.activeConfig;
      const stage = engine.getCurrentHumanStage();
      const problem = stage.problem;
      const elem = problem.element;

      if (engine.isPractice) {
        const panel = engine.activePracticePanel;
        hudScoreChip.classList.add('hidden');
        hudRoundName.textContent = `PRÁCTICA · ${elem.name.toUpperCase()}`;
        hudLevel.textContent = panel.title;
        hudQualLabel.textContent = 'PROGRESO';
        const doneCount = engine.getHuman().qualified ? engine.stages.length : stage.index;
        hudQualified.textContent = `${doneCount} / ${engine.stages.length}`;
      } else if (engine.isRecovery) {
        hudScoreChip.classList.remove('hidden');
        hudRoundName.textContent = 'RECUPERACIÓN';
        hudLevel.textContent = `Nivel ${mathEngine.level}`;
        hudQualLabel.textContent = 'OBJETIVO';
        hudQualified.textContent = '3 TRAMOS';
      } else {
        hudScoreChip.classList.remove('hidden');
        hudRoundName.textContent = cfg.isFinal ? 'FINAL · CORONA' : `RONDA ${cfg.index + 1} / 3`;
        hudLevel.textContent = `Nivel ${mathEngine.level}`;
        hudQualLabel.textContent = cfg.isFinal ? 'CORONA' : 'CLASIFICADOS';
        hudQualified.textContent = `${engine.qualifiedIds.length} / ${cfg.qualifyLimit}`;
      }

      if (!engine.isPractice && engine.episodeScore !== lastShownScore) {
        lastShownScore = engine.episodeScore;
        hudScore.textContent = String(engine.episodeScore);
        hudScoreChip.classList.remove('pop');
        void hudScoreChip.offsetWidth;
        hudScoreChip.classList.add('pop');
      }

      hudStage.textContent = `Tramo ${stage.index + 1} / ${engine.stages.length}`;
      hudTimer.textContent = formatTime(engine.roundTimeLeft);

      // Cognitive window / practice phase indicator
      if (engine.isPractice) {
        hudCognitive.textContent = engine.activePracticePanel.phaseLabel;
      } else if (engine.isRecovery || stage.isFinalPortalStage) {
        hudCognitive.textContent = engine.isRecovery ? 'Modo práctica sin bots' : '¡1.º en acertar gana!';
      } else {
        const minWin = mathEngine.getMinCognitiveWindow();
        const rem = Math.max(0, Math.ceil(minWin - stage.humanCognitiveTimer));
        hudCognitive.textContent =
          rem > 0 ? `Escudo mental: ${rem}s` : 'Cupo libre (bots pueden cerrar)';
      }

      // Active math operation display
      if (problem.id !== lastShownProblemId || forcePulse) {
        const isNewDuringPlay = lastShownProblemId !== null && problem.id !== lastShownProblemId && engine.state === 'PLAYING';
        lastShownProblemId = problem.id;

        hudOpBadge.textContent = elem.symbol;
        hudOpBadge.style.color = elem.color;
        hudOpBadge.style.borderColor = elem.color;
        hudOpBadge.style.background = `${elem.dark}cc`;

        hudOpTag.textContent = elem.name.toUpperCase();
        hudOpTag.style.color = elem.color;
        hudOperation.innerHTML = formatEquationHTML(problem);
        hudMathBox.style.borderColor = elem.color;
        hudMathBox.style.boxShadow = `0 0 26px ${elem.glow}`;
        pulseHudMathBox();

        if (isNewDuringPlay) {
          triggerOperationCallout(problem);
        }
      }

      // Round intro overlay sync
      if (engine.state === 'ROUND_INTRO') {
        overlayIntro.classList.remove('hidden');
        introEyebrow.textContent = engine.isPractice
          ? engine.activePracticePanel.phaseLabel.toUpperCase()
          : engine.isRecovery
            ? 'SEGUNDA OPORTUNIDAD'
            : 'PREPARADOS';
        introTitle.textContent = cfg.name;
        introSub.textContent = cfg.subtitle;
        introOpPreview.textContent = `${problem.text} = ?`;
        const c = Math.ceil(engine.introTimer);
        introCountdown.textContent = c > 0 ? String(c) : '¡YA!';
      } else {
        overlayIntro.classList.add('hidden');
      }
    }

    function processEvents() {
      const events = engine.consumeEvents();
      for (const ev of events) {
        if (ev.type === 'COUNTDOWN_BEEP') {
          audio.playCountdown(ev.number);
        } else if (ev.type === 'ROUND_GO') {
          audio.playGo();
          showToast('🚀 ¡A correr! Cruza el portal con el resultado correcto', '#38bdf8', 2200);
          triggerOperationCallout(engine.getCurrentHumanStage().problem);
        } else if (ev.type === 'JUMP') {
          audio.playJump();
        } else if (ev.type === 'OBSTACLE_HIT') {
          audio.playBump();
          renderer.triggerShake(0.16, 5);
          renderer.spawnBurst(ev.x, ev.y, '#f97316', 12);
        } else if (ev.type === 'SLIME_FALL') {
          audio.playSlime();
          renderer.triggerShake(0.24, 7);
          renderer.spawnBurst(ev.x, ev.y, '#f472b6', 20);
          renderer.addFloatingText(ev.x, ev.y - 16, '¡SLIME! Reintentando tramo', '#f472b6');
        } else if (ev.type === 'PORTAL_CORRECT') {
          audio.playCorrect();
          renderer.spawnBurst(ev.x, ev.y, ev.color, 28);
          const correctLabel =
            !engine.isPractice && ev.scoreDelta > 0 ? `+${ev.scoreDelta} PTS ✓` : '¡CORRECTO! ✓';
          renderer.addFloatingText(ev.x, ev.y - 20, correctLabel, '#4ade80');
          if (!engine.isPractice && ev.levelChanged > 0) {
            showToast(`🔥 ¡Racha perfecta! Subiste al Nivel ${ev.newLevel}`, '#facc15', 2500);
          }
        } else if (ev.type === 'BOT_PORTAL_ENTER') {
          renderer.spawnBurst(ev.x, ev.y, ev.color, 12);
        } else if (ev.type === 'PORTAL_WRONG') {
          audio.playWrong();
          renderer.triggerShake(0.24, 8);
          renderer.spawnBurst(ev.x, ev.y, '#ef4444', 24);
          const wrongLabel =
            !engine.isPractice && ev.scoreDelta < 0
              ? `✕ ${ev.chosen} (${ev.scoreDelta} PTS)`
              : `✕ ${ev.chosen} incorrecto`;
          renderer.addFloatingText(ev.x, ev.y - 18, wrongLabel, '#f87171');
          const lvlMsg =
            ev.levelChanged < 0 ? ` · Ajustado a Nivel ${ev.newLevel}` : '';
          showToast(`❌ Portal equivocado — Reintenta este tramo${lvlMsg}`, '#ef4444', 2400);
        } else if (ev.type === 'PORTAL_RELOCATED') {
          if (ev.affectsHuman) {
            audio.playRelocate();
            showToast(`⚡ ¡Portal cerrado (3/3)! Nueva operación: ${ev.newText} = ?`, '#facc15', 2800);
            const curProb = engine.getCurrentHumanStage().problem;
            lastShownProblemId = curProb.id;
            syncHUD(true);
            triggerOperationCallout(curProb, '⚡ NUEVA · ');
          }
        } else if (ev.type === 'QUALIFIED') {
          audio.playQualified();
          renderer.spawnConfetti(ev.x, ev.y);
          showToast(
            engine.isPractice ? '🌟 ¡PANEL DE PRÁCTICA COMPLETADO!' : `🎉 ¡CLASIFICADO en ${ev.rank}.º lugar!`,
            '#4ade80',
            2200
          );
        } else if (ev.type === 'CROWN_WIN') {
          audio.playCrown();
          renderer.spawnConfetti(ev.x, ev.y);
          showToast('👑 ¡CORONA OBTENIDA!', '#facc15', 3000);
        } else if (ev.type === 'ROUND_ENDED') {
          hideOperationCallout();
          showRoundEndModal(ev.outcome);
        }
      }
    }

    function showRoundEndModal(outcome) {
      overlayRoundEnd.classList.remove('hidden');
      endBadge.className = 'end-badge';
      btnEndSecondary.classList.add('hidden');
      endScoreBonus.classList.add('hidden');

      const endCard = overlayRoundEnd.querySelector('.end-card');
      if (endCard) endCard.classList.remove('practice-achievement');

      if (outcome.isPractice) {
        btnEndSecondary.classList.remove('hidden');
        if (outcome.qualified) {
          if (endCard) endCard.classList.add('practice-achievement');
          const res = practiceCatalog.recordCompletion(
            outcome.panelId,
            outcome.timeLeft,
            outcome.timeLimit,
            outcome.errors
          );
          const panel = practiceCatalog.getPanel(outcome.panelId);
          if (panel) {
            const roll = adventureStore.addPracticeReward(panel.opKey, res.stars);
            const elem = EX.ELEMENTS[panel.opKey];
            const mTxt = roll.completedMissions.length ? ` · 🎯 ¡Misión cumplida!` : '';
            endScoreBonus.textContent = `🎲 Cofre d20: ${roll.effectiveRoll} (${roll.tier.label}) · 💰 +${roll.goldGain} · 💎 +${roll.gemGain} (${elem.symbol})${mTxt}`;
            endScoreBonus.classList.remove('hidden');
          }
          const stars = '★'.repeat(res.stars) + '☆'.repeat(3 - res.stars);
          endBadge.classList.add('crown');
          endBadge.textContent = `🏆 ¡LOGRO DESBLOQUEADO! ${stars}`;
          const nextPanel = outcome.nextPanelId ? practiceCatalog.getPanel(outcome.nextPanelId) : null;
          const hasNext = outcome.nextPanelId && practiceCatalog.isUnlocked(outcome.nextPanelId);
          endTitle.textContent = hasNext && nextPanel
            ? `¡SUPERADO! SIGUE: ${nextPanel.title.toUpperCase()}`
            : '¡PRÁCTICA COMPLETADA!';
          btnNextRound.textContent = hasNext ? 'SIGUIENTE PANEL →' : 'REPETIR PANEL';
        } else {
          endBadge.classList.add('fail');
          endBadge.textContent = '⏱️ TIEMPO AGOTADO';
          endTitle.textContent = '¡SIGUE PRACTICANDO!';
          btnNextRound.textContent = 'REINTENTAR PANEL';
        }
        endReason.textContent = outcome.reason;
        return;
      }

      if (outcome.wonCrown) {
        endBadge.classList.add('crown');
        endBadge.textContent = '👑 ¡GANADOR DE LA CORONA!';
        endTitle.textContent = 'CAMPEÓN DE ELEMENTO: X';
        btnNextRound.textContent = 'VER PODIO Y ESTADÍSTICAS';
      } else if (outcome.qualified) {
        endBadge.textContent = outcome.isRecovery ? '¡RECUPERACIÓN SUPERADA!' : '¡CLASIFICADO!';
        endTitle.textContent = outcome.isRecovery
          ? '¡DE VUELTA EN EL TORNEO!'
          : `${outcome.rank}.º LUGAR — MEDALLA DE ${outcome.medal.toUpperCase()}`;
        btnNextRound.textContent = 'SIGUIENTE RONDA';
      } else {
        endBadge.classList.add('fail');
        endBadge.textContent = outcome.isFinal ? 'FINAL TERMINADA' : 'NO CLASIFICASTE';
        endTitle.textContent = outcome.isFinal
          ? '¡CASI LOGRAS LA CORONA!'
          : 'PASE A RONDA DE RECUPERACIÓN';
        btnNextRound.textContent = outcome.isFinal
          ? 'VER RESUMEN DEL EPISODIO'
          : 'IR A RECUPERACIÓN (3 EJERCICIOS)';
      }

      let chestBonusText = '';
      if (!outcome.isPractice && !outcome.isRecovery && outcome.qualified) {
        const roll = adventureStore.addRaceChestReward(engine.roundIndex, outcome.wonCrown);
        if (roll) {
          const opTxt = roll.opKey ? `${roll.gemGain} (${roll.opKey})` : `+Gemas Mixtas`;
          const mTxt = roll.completedMissions.length ? ' · 🎯 ¡Misión cumplida!' : '';
          chestBonusText = ` · 🎁 Baúl d20: ${roll.effectiveRoll} (${roll.tier.label}) 💰 +${roll.goldGain} 💎 ${opTxt}${mTxt}`;
        }
      }

      if (!outcome.isPractice && (outcome.roundBonus > 0 || chestBonusText)) {
        const ptsPart =
          outcome.roundBonus > 0
            ? `+${outcome.roundBonus} PTS (Tiempo +${outcome.timeBonus} · Medalla +${outcome.medalBonus}) · Total: ${outcome.totalScore} PTS`
            : '';
        endScoreBonus.textContent = `${ptsPart}${chestBonusText}`.trim();
        endScoreBonus.classList.remove('hidden');
      }

      endReason.textContent = outcome.reason;
    }

    function renderSummary() {
      const summary = mathEngine.getSummary();
      const wonCrown = engine.roundOutcome && engine.roundOutcome.wonCrown;

      document.getElementById('summary-eyebrow').textContent = wonCrown
        ? 'VICTORIA TOTAL'
        : 'EPISODIO COMPLETADO';
      document.getElementById('summary-title').textContent = wonCrown
        ? '👑 ¡CAMPEÓN DE ELEMENTO: X!'
        : '¡GRAN PRÁCTICA MATEMÁTICA!';

      summaryFinalScore.textContent = `${engine.episodeScore} PTS`;
      arcadeSavedBanner.classList.add('hidden');

      if (scoreBoard.isHighScore(engine.episodeScore)) {
        arcadeChars = loadLastArcadeChars();
        arcadeActiveSlot = 0;
        arcadeEntryActive = true;
        renderArcadeSlots();
        arcadeEntryBox.classList.remove('hidden');
      } else {
        arcadeEntryActive = false;
        arcadeEntryBox.classList.add('hidden');
      }

      document.getElementById('stat-solved').textContent = String(summary.totalSolved);
      document.getElementById('stat-accuracy').textContent = `${summary.accuracy}%`;
      document.getElementById('stat-level').textContent = `Nivel ${summary.level}`;
      document.getElementById('stat-recoveries').textContent = String(engine.recoveriesUsed);

      const medalsWrap = document.getElementById('summary-medals');
      medalsWrap.innerHTML = '';
      engine.roundMedals.forEach((m, idx) => {
        const div = document.createElement('div');
        div.className = 'medal-item';
        const icon =
          m.medal === 'Corona'
            ? '👑'
            : m.medal === 'Oro'
              ? '🥇'
              : m.medal === 'Plata'
                ? '🥈'
                : m.medal === 'Bronce'
                  ? '🥉'
                  : '🔄';
        div.innerHTML = `<small>Ronda ${idx + 1}</small><strong>${icon} ${m.medal}</strong>`;
        medalsWrap.appendChild(div);
      });

      const opsWrap = document.getElementById('summary-ops');
      opsWrap.innerHTML = '';
      ['+', '-', '×', '÷'].forEach((key) => {
        const elem = EX.ELEMENTS[key];
        const st = summary.stats[key];
        const card = document.createElement('div');
        card.className = 'op-stat-card';
        card.style.borderColor = elem.color;
        card.innerHTML = `<span style="color:${elem.color}">${elem.symbol} ${elem.name}</span><small>✓ ${st.correct} · ✕ ${st.wrong}</small>`;
        opsWrap.appendChild(card);
      });
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
      lastTimestamp = now;

      if (adventureWorld && adventureWorld.active) {
        const advInput = adventureWorld.paused ? { dx: 0, dy: 0, jump: false } : humanCtrl.getInput();
        adventureWorld.update(dt, advInput, EX.getSkinById(selectedSkinId));
      } else if (engine.state === 'ROUND_INTRO' || engine.state === 'PLAYING' || engine.state === 'ROUND_END') {
        const inputMap = {};
        if (engine.state === 'PLAYING') {
          inputMap.human = humanCtrl.getInput();
          Object.assign(inputMap, botCtrl.getInputs(engine, dt));
        }
        engine.update(dt, inputMap);
        processEvents();
        syncHUD(false);
        renderer.render(engine, dt);
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  });
})(window);
