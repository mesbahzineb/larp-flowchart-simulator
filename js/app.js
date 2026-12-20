/* Main Application Controller for LARP Flowchart Simulator (Prof. Mesbah Zineb) */
(function () {
  const STORAGE_KEY = "larp_mesbah_zineb_saved_v3";

  const I18n = window.LarpI18n;
  const Model = window.LarpModel;
  const Renderer = window.LarpRenderer;
  const Simulator = window.LarpSimulator;

  const IF_MODELS = [
    {
      id: "single-left",
      titleAr: "شرط أحادي: Vrai يسار — Faux للأسفل",
      titleFr: "Si simple : Vrai gauche — Faux bas",
      titleEn: "Single If: Vrai left — Faux down",
      opts: { branchMode: "single-left" },
      svg: `<svg viewBox="0 0 56 48"><line x1="34" y1="2" x2="34" y2="10" stroke="#475569" stroke-width="1.6"/><polygon points="34,10 46,19 34,28 22,19" fill="#ede9fe" stroke="#7c3aed" stroke-width="1.6"/><path d="M22,19 L10,19 L10,38 L34,38" fill="none" stroke="#16a34a" stroke-width="1.5"/><line x1="34" y1="28" x2="34" y2="46" stroke="#dc2626" stroke-width="1.5"/><text x="15" y="15" font-size="8" font-weight="bold" fill="#15803d">V</text><text x="38" y="35" font-size="8" font-weight="bold" fill="#b91c1c">F</text></svg>`
    },
    {
      id: "single-right",
      titleAr: "شرط أحادي: Vrai يمين — Faux للأسفل",
      titleFr: "Si simple : Vrai droite — Faux bas",
      titleEn: "Single If: Vrai right — Faux down",
      opts: { branchMode: "single-right" },
      svg: `<svg viewBox="0 0 56 48"><line x1="22" y1="2" x2="22" y2="10" stroke="#475569" stroke-width="1.6"/><polygon points="22,10 34,19 22,28 10,19" fill="#ede9fe" stroke="#7c3aed" stroke-width="1.6"/><path d="M34,19 L46,19 L46,38 L22,38" fill="none" stroke="#16a34a" stroke-width="1.5"/><line x1="22" y1="28" x2="22" y2="46" stroke="#dc2626" stroke-width="1.5"/><text x="37" y="15" font-size="8" font-weight="bold" fill="#15803d">V</text><text x="12" y="35" font-size="8" font-weight="bold" fill="#b91c1c">F</text></svg>`
    },
    {
      id: "left-yes",
      titleAr: "شرط مزدوج: Vrai يسار — Faux يمين",
      titleFr: "Si/Sinon : Vrai gauche — Faux droite",
      titleEn: "If/Else: Vrai left — Faux right",
      opts: { branchMode: "left-yes" },
      svg: `<svg viewBox="0 0 56 48"><line x1="28" y1="2" x2="28" y2="9" stroke="#475569" stroke-width="1.6"/><polygon points="28,9 39,18 28,27 17,18" fill="#ede9fe" stroke="#7c3aed" stroke-width="1.6"/><path d="M17,18 L9,18 L9,39 L28,39" fill="none" stroke="#16a34a" stroke-width="1.5"/><path d="M39,18 L47,18 L47,39 L28,39" fill="none" stroke="#dc2626" stroke-width="1.5"/><line x1="28" y1="39" x2="28" y2="46" stroke="#475569" stroke-width="1.5"/><text x="9" y="14" font-size="8" font-weight="bold" fill="#15803d">V</text><text x="41" y="14" font-size="8" font-weight="bold" fill="#b91c1c">F</text></svg>`
    },
    {
      id: "right-yes",
      titleAr: "شرط مزدوج: Faux يسار — Vrai يمين",
      titleFr: "Si/Sinon : Faux gauche — Vrai droite",
      titleEn: "If/Else: Faux left — Vrai right",
      opts: { branchMode: "right-yes" },
      svg: `<svg viewBox="0 0 56 48"><line x1="28" y1="2" x2="28" y2="9" stroke="#475569" stroke-width="1.6"/><polygon points="28,9 39,18 28,27 17,18" fill="#ede9fe" stroke="#7c3aed" stroke-width="1.6"/><path d="M17,18 L9,18 L9,39 L28,39" fill="none" stroke="#dc2626" stroke-width="1.5"/><path d="M39,18 L47,18 L47,39 L28,39" fill="none" stroke="#16a34a" stroke-width="1.5"/><line x1="28" y1="39" x2="28" y2="46" stroke="#475569" stroke-width="1.5"/><text x="9" y="14" font-size="8" font-weight="bold" fill="#b91c1c">F</text><text x="41" y="14" font-size="8" font-weight="bold" fill="#15803d">V</text></svg>`
    }
  ];

  const LOOP_MODELS = [
    {
      id: "hex-while-right",
      titleAr: "طالما: Vrai يدور يميناً — Faux يساراً",
      titleFr: "Tant que : Vrai boucle droite — Faux gauche",
      titleEn: "While: Vrai loops right — Faux left",
      opts: { loopShape: "hexagon", loopKind: "while", loopSide: "right" },
      svg: `<svg viewBox="0 0 56 50"><line x1="28" y1="2" x2="28" y2="9" stroke="#475569" stroke-width="1.5"/><polygon points="21,9 35,9 40,17 35,25 21,25 16,17" fill="#fce7f3" stroke="#db2777" stroke-width="1.6"/><path d="M28,25 L28,38 L48,38 L48,17 L40,17" fill="none" stroke="#db2777" stroke-width="1.5"/><path d="M16,17 L8,17 L8,43 L28,43 L28,48" fill="none" stroke="#dc2626" stroke-width="1.5"/><text x="31" y="34" font-size="8" font-weight="bold" fill="#15803d">V</text><text x="8" y="13" font-size="8" font-weight="bold" fill="#b91c1c">F</text></svg>`
    },
    {
      id: "hex-while-left",
      titleAr: "طالما: Vrai يدور يساراً — Faux يميناً",
      titleFr: "Tant que : Vrai boucle gauche — Faux droite",
      titleEn: "While: Vrai loops left — Faux right",
      opts: { loopShape: "hexagon", loopKind: "while", loopSide: "left" },
      svg: `<svg viewBox="0 0 56 50"><line x1="28" y1="2" x2="28" y2="9" stroke="#475569" stroke-width="1.5"/><polygon points="21,9 35,9 40,17 35,25 21,25 16,17" fill="#fce7f3" stroke="#db2777" stroke-width="1.6"/><path d="M28,25 L28,38 L8,38 L8,17 L16,17" fill="none" stroke="#db2777" stroke-width="1.5"/><path d="M40,17 L48,17 L48,43 L28,43 L28,48" fill="none" stroke="#dc2626" stroke-width="1.5"/><text x="20" y="34" font-size="8" font-weight="bold" fill="#15803d">V</text><text x="41" y="13" font-size="8" font-weight="bold" fill="#b91c1c">F</text></svg>`
    },
    {
      id: "hex-until-left",
      titleAr: "كرر حتى: Faux يعود يساراً — Vrai للأسفل",
      titleFr: "Répéter : Faux boucle gauche — Vrai bas",
      titleEn: "Repeat-Until: Faux loops left — Vrai down",
      opts: { loopShape: "hexagon", loopKind: "until", loopSide: "left" },
      svg: `<svg viewBox="0 0 56 50"><line x1="28" y1="2" x2="28" y2="24" stroke="#475569" stroke-width="1.5"/><polygon points="21,24 35,24 40,32 35,40 21,40 16,32" fill="#fce7f3" stroke="#db2777" stroke-width="1.6"/><path d="M16,32 L8,32 L8,11 L28,11" fill="none" stroke="#db2777" stroke-width="1.5"/><line x1="28" y1="40" x2="28" y2="48" stroke="#16a34a" stroke-width="1.5"/><text x="9" y="28" font-size="8" font-weight="bold" fill="#b91c1c">F</text><text x="32" y="47" font-size="8" font-weight="bold" fill="#15803d">V</text></svg>`
    },
    {
      id: "hex-until-right",
      titleAr: "كرر حتى: Faux يعود يميناً — Vrai للأسفل",
      titleFr: "Répéter : Faux boucle droite — Vrai bas",
      titleEn: "Repeat-Until: Faux loops right — Vrai down",
      opts: { loopShape: "hexagon", loopKind: "until", loopSide: "right" },
      svg: `<svg viewBox="0 0 56 50"><line x1="28" y1="2" x2="28" y2="24" stroke="#475569" stroke-width="1.5"/><polygon points="21,24 35,24 40,32 35,40 21,40 16,32" fill="#fce7f3" stroke="#db2777" stroke-width="1.6"/><path d="M40,32 L48,32 L48,11 L28,11" fill="none" stroke="#db2777" stroke-width="1.5"/><line x1="28" y1="40" x2="28" y2="48" stroke="#16a34a" stroke-width="1.5"/><text x="41" y="28" font-size="8" font-weight="bold" fill="#b91c1c">F</text><text x="32" y="47" font-size="8" font-weight="bold" fill="#15803d">V</text></svg>`
    },
    {
      id: "hex-for-right",
      titleAr: "حلقة عدّاد (Pour)",
      titleFr: "Boucle POUR",
      titleEn: "Counter Loop (Pour)",
      opts: { loopShape: "hexagon", loopKind: "for", loopSide: "right" },
      svg: `<svg viewBox="0 0 56 50"><path d="M23,2 L23,12" stroke="#475569" stroke-width="1.5" fill="none"/><polygon points="20,12 36,12 42,20 36,28 20,28 14,20" fill="#fce7f3" stroke="#db2777" stroke-width="1.6"/><line x1="15" y1="20" x2="41" y2="20" stroke="#db2777" stroke-width="1.2"/><line x1="28" y1="12" x2="28" y2="20" stroke="#db2777" stroke-width="1.2"/><path d="M28,28 L28,39 L48,39 L48,6 L33,6 L33,12" fill="none" stroke="#db2777" stroke-width="1.5"/><path d="M14,20 L7,20 L7,44 L28,44 L28,49" fill="none" stroke="#dc2626" stroke-width="1.5"/><text x="31" y="36" font-size="8" font-weight="bold" fill="#15803d">V</text><text x="7" y="16" font-size="8" font-weight="bold" fill="#b91c1c">F</text></svg>`
    }
  ];

  let history = null;
  let selectedNodeId = null;
  let activeSlot = null;
  let contextNodeId = null;
  let clipboardNode = null;
  let simSession = null;
  let simRunMode = false;
  let zoomScale = 1;
  let lastSvgDims = { width: 500, height: 500 };
  let lastPointerInSvg = false;
  let draggedPayload = null;

  // Teacher Timer & Attempt Counter State
  let timerConfig = null; // { minutes, pin }
  let remainingSeconds = 0;
  let timerIntervalId = null;
  let isExerciseLocked = false;
  let attemptCount = 0;
  let pendingPinAction = "open_teacher"; // "open_teacher" | "switch_student"

  // DOM Elements
  const svgEl = document.getElementById("flowchart-svg");
  const viewportEl = document.getElementById("canvas-viewport");
  const popoverEl = document.getElementById("insert-popover");
  const contextMenuEl = document.getElementById("node-context-menu");
  const ctxBpLabel = document.getElementById("ctx-bp-label");

  const btnRun = document.getElementById("btn-run");
  const btnStep = document.getElementById("btn-step");
  const btnStop = document.getElementById("btn-stop");
  const btnUndo = document.getElementById("btn-undo");
  const btnRedo = document.getElementById("btn-redo");
  const btnClear = document.getElementById("btn-clear");
  const btnExportPng = document.getElementById("btn-export-png");
  const btnExportJson = document.getElementById("btn-export-json");
  const inputImportJson = document.getElementById("input-import-json");

  const btnZoomIn = document.getElementById("btn-zoom-in");
  const btnZoomOut = document.getElementById("btn-zoom-out");
  const btnZoomReset = document.getElementById("btn-zoom-reset");
  const zoomLabel = document.getElementById("zoom-label");

  const inspectorEmpty = document.getElementById("inspector-empty");
  const inspectorForm = document.getElementById("inspector-form");
  const inspectorBadge = document.getElementById("inspector-badge");
  const inspectorFieldLabel = document.getElementById("inspector-field-label");
  const inspectorInput = document.getElementById("inspector-input");
  const singleExprGroup = document.getElementById("single-expr-group");
  const forFieldsGroup = document.getElementById("for-fields-group");
  const forVarInput = document.getElementById("for-var-input");
  const forStepInput = document.getElementById("for-step-input");
  const forInitInput = document.getElementById("for-init-input");
  const forEndInput = document.getElementById("for-end-input");
  const quickSymbolsEl = document.getElementById("quick-symbols");
  const ifOptionsGroup = document.getElementById("if-options-group");
  const inspectorIfGrid = document.getElementById("inspector-if-grid");
  const loopOptionsGroup = document.getElementById("loop-options-group");
  const inspectorLoopGrid = document.getElementById("inspector-loop-grid");
  const btnMoveUp = document.getElementById("btn-move-up");
  const btnMoveDown = document.getElementById("btn-move-down");
  const btnDeleteNode = document.getElementById("btn-delete-node");

  const simStatusBar = document.getElementById("sim-status-bar");
  const simStatusText = document.getElementById("sim-status-text");
  const simStepCounter = document.getElementById("sim-step-counter");
  const stepExplainCard = document.getElementById("step-explain-card");
  const stepExplainText = document.getElementById("step-explain-text");
  const consoleOutputEl = document.getElementById("console-output");
  const consoleInputForm = document.getElementById("console-input-form");
  const consolePromptLabel = document.getElementById("console-prompt-label");
  const consoleInputBox = document.getElementById("console-input-box");
  const varsTbody = document.getElementById("vars-tbody");
  const pseudoCodeEl = document.getElementById("pseudo-code");
  const pseudoVarTypesBox = document.getElementById("pseudo-var-types-box");
  const pseudoVarTypesList = document.getElementById("pseudo-var-types-list");
  const btnCopyPseudo = document.getElementById("btn-copy-pseudo");

  // Teacher & Student Mode Buttons + Banner & Modal
  const btnStudentMode = document.getElementById("btn-student-mode");
  const btnTeacherMode = document.getElementById("btn-teacher-mode");
  const exerciseBanner = document.getElementById("exercise-banner");
  const timerPill = document.getElementById("timer-pill");
  const timerDisplay = document.getElementById("timer-display");
  const attemptCountDisplay = document.getElementById("attempt-count-display");
  const bannerLockMsg = document.getElementById("banner-lock-msg");
  const btnRetryAttempt = document.getElementById("btn-retry-attempt");
  const btnFinishAttempt = document.getElementById("btn-finish-attempt");

  const teacherModal = document.getElementById("teacher-modal");
  const btnCloseTeacherModal = document.getElementById("btn-close-teacher-modal");
  const teacherPinGate = document.getElementById("teacher-pin-gate");
  const inputPinVerify = document.getElementById("input-pin-verify");
  const btnVerifyPin = document.getElementById("btn-verify-pin");
  const pinErrorMsg = document.getElementById("pin-error-msg");
  const teacherEditorContent = document.getElementById("teacher-editor-content");
  const teacherTimerForm = document.getElementById("teacher-timer-form");
  const exMinutesInput = document.getElementById("ex-minutes-input");
  const exPinInput = document.getElementById("ex-pin-input");
  const chkClearOnLaunch = document.getElementById("chk-clear-on-launch");
  const btnStopTimerMode = document.getElementById("btn-stop-timer-mode");
  const btnInstallApp = document.getElementById("btn-install-app");
  let deferredInstallPrompt = null;

  function init() {
    I18n.setLang("ar");
    loadInitialProgram();
    renderAllShapePickers();
    bindEvents();
    setupPwa();
    syncModeVisuals();
    refreshAll();
    fitZoom();
  }

  function setupPwa() {
    if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      btnInstallApp.classList.remove("hidden");
    });
    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      btnInstallApp.classList.add("hidden");
    });
    btnInstallApp.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      btnInstallApp.classList.add("hidden");
    });
  }

  function loadInitialProgram() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.body)) {
          history = Model.createHistory(parsed);
          return;
        }
      }
    } catch (_) {}
    const empty = Model.createEmptyProgram("Algorithme_1");
    history = Model.createHistory(empty);
  }

  function saveToLocalStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history.get()));
    } catch (_) {}
  }

  function renderShapeGrid(container, models, mode, onPick, activeModelId) {
    const lang = I18n.getLang();
    container.innerHTML = "";
    models.forEach((m) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "model-tile" + (activeModelId === m.id ? " is-current" : "");
      btn.title = lang === "fr" ? m.titleFr : lang === "en" ? m.titleEn : m.titleAr;
      let svgMarkup = m.svg;
      if (lang === "en") {
        svgMarkup = svgMarkup.replace(/>V</g, ">T<");
      }
      btn.innerHTML = svgMarkup;

      if (mode === "palette") {
        btn.setAttribute("draggable", "true");
        btn.addEventListener("dragstart", (e) => {
          if (isExerciseLocked) {
            e.preventDefault();
            return;
          }
          const blockType = models === IF_MODELS ? "if" : "while";
          draggedPayload = { type: blockType, opts: m.opts };
          e.dataTransfer.setData("text/plain", blockType);
          svgEl.classList.add("is-dragging-block");
        });
        btn.addEventListener("dragend", () => {
          draggedPayload = null;
          svgEl.classList.remove("is-dragging-block");
          svgEl.querySelectorAll(".fc-slot.drag-over").forEach((s) => s.classList.remove("drag-over"));
        });
      }

      btn.addEventListener("click", () => onPick(m));
      container.appendChild(btn);
    });
  }

  function renderAllShapePickers() {
    document.querySelectorAll(".svg-kw-read").forEach((el) => {
      el.textContent = I18n.t("kwRead");
    });
    document.querySelectorAll(".svg-kw-write").forEach((el) => {
      el.textContent = I18n.t("kwWrite");
    });
    renderShapeGrid(document.getElementById("palette-if-grid"), IF_MODELS, "palette", (m) => {
      if (isExerciseLocked) return;
      const target = activeSlot || { parentId: "root", branch: "body", index: history.get().body.length };
      insertNewBlock("if", target, m.opts);
    });
    renderShapeGrid(document.getElementById("palette-loop-grid"), LOOP_MODELS, "palette", (m) => {
      if (isExerciseLocked) return;
      const target = activeSlot || { parentId: "root", branch: "body", index: history.get().body.length };
      insertNewBlock("while", target, m.opts);
    });
    renderShapeGrid(document.getElementById("popover-if-grid"), IF_MODELS, "popover", (m) => {
      insertNewBlock("if", activeSlot, m.opts);
    });
    renderShapeGrid(document.getElementById("popover-loop-grid"), LOOP_MODELS, "popover", (m) => {
      insertNewBlock("while", activeSlot, m.opts);
    });
  }

  function getActiveIfModelId(node) {
    return node.branchMode || "left-yes";
  }

  function getActiveLoopModelId(node) {
    const shape = node.loopShape || "hexagon";
    const kind = node.loopKind || "while";
    const side = node.loopSide || "right";
    const match = LOOP_MODELS.find(
      (m) => m.opts.loopShape === shape && m.opts.loopKind === kind && m.opts.loopSide === side
    );
    return match ? match.id : "hex-while-right";
  }

  // Teacher Mode Timer & Attempt Tracking
  function formatTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function syncModeVisuals() {
    const isTeacherActive = Boolean(timerConfig);
    document.body.classList.toggle("teacher-white-mode", isTeacherActive);
    btnStudentMode.classList.toggle("active", !isTeacherActive);
    btnTeacherMode.classList.toggle("active", isTeacherActive);
  }

  function startStudentTimer(config, clearCanvas, isRetry = false) {
    stopSimulationIfActive();
    stopExerciseTimer();

    timerConfig = { ...config };
    syncModeVisuals();
    attemptCount = isRetry ? attemptCount + 1 : 1;
    attemptCountDisplay.textContent = String(attemptCount);

    remainingSeconds = Math.max(1, Number(config.minutes) || 10) * 60;
    isExerciseLocked = false;

    if (clearCanvas) {
      const empty = Model.createEmptyProgram("Algorithme_1");
      history.commit(empty);
      selectedNodeId = null;
      clearConsole();
      updateVarsTable({}, null);
    }

    bannerLockMsg.classList.add("hidden");
    btnRetryAttempt.classList.add("hidden");
    btnFinishAttempt.classList.remove("hidden");
    exerciseBanner.classList.remove("hidden");
    updateTimerDisplay();

    if (isRetry) {
      appendLog("info", `${I18n.t("attemptLogPrefix")} ${attemptCount}`);
      switchTab("console");
    }

    timerIntervalId = setInterval(() => {
      if (remainingSeconds > 0) {
        remainingSeconds--;
        updateTimerDisplay();
        if (remainingSeconds === 0) {
          stopExerciseTimer();
          lockStudentExercise(I18n.t("msgTimeUp"));
        }
      }
    }, 1000);

    refreshAll();
    fitZoom();
  }

  function retryStudentAttempt() {
    if (!timerConfig) return;
    clearConsole();
    updateVarsTable({}, null);
    startStudentTimer(timerConfig, false, true);
  }

  function stopTimerModeCompletely() {
    stopExerciseTimer();
    timerConfig = null;
    attemptCount = 0;
    isExerciseLocked = false;
    exerciseBanner.classList.add("hidden");
    bannerLockMsg.classList.add("hidden");
    syncModeVisuals();
    refreshAll();
  }

  function updateTimerDisplay() {
    timerDisplay.textContent = formatTimer(remainingSeconds);
    timerPill.classList.remove("timer-warn", "timer-expired");
    if (remainingSeconds <= 0) {
      timerPill.classList.add("timer-expired");
    } else if (remainingSeconds <= 60) {
      timerPill.classList.add("timer-warn");
    }
  }

  function stopExerciseTimer() {
    if (timerIntervalId !== null) {
      clearInterval(timerIntervalId);
      timerIntervalId = null;
    }
  }

  function lockStudentExercise(message) {
    isExerciseLocked = true;
    closePopover();
    closeContextMenu();
    selectedNodeId = null;
    bannerLockMsg.textContent = message;
    bannerLockMsg.classList.remove("hidden");
    btnRetryAttempt.classList.remove("hidden");
    btnFinishAttempt.classList.add("hidden");
    appendLog("warn", message);
    switchTab("console");
    refreshAll();
  }

  function openTeacherModal(action = "open_teacher") {
    pendingPinAction = action;
    teacherModal.classList.remove("hidden");
    pinErrorMsg.classList.add("hidden");
    inputPinVerify.value = "";

    if (timerConfig && timerConfig.pin) {
      teacherPinGate.classList.remove("hidden");
      teacherEditorContent.classList.add("hidden");
      inputPinVerify.focus();
    } else {
      teacherPinGate.classList.add("hidden");
      teacherEditorContent.classList.remove("hidden");
    }
  }

  function closeTeacherModal() {
    teacherModal.classList.add("hidden");
  }

  function refreshAll() {
    const prog = history.get();
    const snap = simSession ? simSession.getSnapshot() : null;
    const isRunning = snap && ["running", "waiting_input", "paused", "breakpoint"].includes(snap.status);

    lastSvgDims = Renderer.render(svgEl, prog, {
      selectedNodeId,
      activeNodeId: snap ? snap.activeNodeId : null,
      isRunning: Boolean(isRunning),
      isLocked: isExerciseLocked
    });
    applyZoom();

    btnUndo.disabled = !history.canUndo() || isRunning || isExerciseLocked;
    btnRedo.disabled = !history.canRedo() || isRunning || isExerciseLocked;
    btnClear.disabled = isExerciseLocked;

    renderPseudoAndVarTypes(prog);
    refreshInspector();
    saveToLocalStorage();
  }

  function renderPseudoAndVarTypes(prog) {
    const t = I18n.t;
    const entries = Model.inferVariableTypes(prog);
    if (entries.length === 0) {
      pseudoVarTypesBox.classList.add("hidden");
      pseudoVarTypesList.innerHTML = "";
    } else {
      pseudoVarTypesBox.classList.remove("hidden");
      pseudoVarTypesList.innerHTML = "";
      entries.forEach((entry) => {
        const chip = document.createElement("div");
        chip.className = "var-type-chip";

        const lbl = document.createElement("span");
        lbl.className = "mono-cell";
        lbl.textContent = entry.name + " :";

        const sel = document.createElement("select");
        sel.disabled = isExerciseLocked;
        [
          { v: "int", label: t("algoTypeInt") },
          { v: "real", label: t("algoTypeReal") },
          { v: "string", label: t("algoTypeString") },
          { v: "bool", label: t("algoTypeBool") }
        ].forEach((opt) => {
          const o = document.createElement("option");
          o.value = opt.v;
          o.textContent = opt.label;
          if (opt.v === entry.typeKey) o.selected = true;
          sel.appendChild(o);
        });

        sel.addEventListener("change", () => {
          const next = Model.cloneProgram(history.get());
          next.varTypes[entry.name] = sel.value;
          history.commit(next);
          refreshAll();
        });

        chip.appendChild(lbl);
        chip.appendChild(sel);
        pseudoVarTypesList.appendChild(chip);
      });
    }

    pseudoCodeEl.textContent = Model.generatePseudocode(prog);
  }

  function refreshInspector() {
    const prog = history.get();
    if (!selectedNodeId) {
      inspectorEmpty.classList.remove("hidden");
      inspectorForm.classList.add("hidden");
      inspectorBadge.textContent = "—";
      inspectorBadge.className = "badge-muted";
      return;
    }

    const found = Model.findNodeById(prog.body, selectedNodeId);
    if (!found) {
      selectedNodeId = null;
      refreshInspector();
      return;
    }

    const node = found.node;
    const t = I18n.t;
    inspectorEmpty.classList.add("hidden");
    inspectorForm.classList.remove("hidden");

    const meta = {
      input: { badge: t("badgeInput"), cls: "badge-in", lbl: t("lblVarsInput") },
      output: { badge: t("badgeOutput"), cls: "badge-out", lbl: t("lblExprOutput") },
      assign: { badge: t("badgeAssign"), cls: "badge-assign", lbl: t("lblAssign") },
      if: { badge: t("badgeIf"), cls: "badge-if", lbl: t("lblCond") },
      while: { badge: t("badgeWhile"), cls: "badge-while", lbl: t("lblCond") }
    }[node.type];

    inspectorBadge.textContent = meta.badge;
    inspectorBadge.className = `badge-pill ${meta.cls}`;

    const isForNode = node.type === "while" && (node.loopKind || "while") === "for";
    if (isForNode) {
      singleExprGroup.classList.add("hidden");
      quickSymbolsEl.classList.add("hidden");
      forFieldsGroup.classList.remove("hidden");
      forVarInput.value = node.forVar || "";
      forStepInput.value = node.forStep !== undefined ? node.forStep : "1";
      forInitInput.value = node.forInit || "";
      forEndInput.value = node.forEnd || "";
      forVarInput.disabled = isExerciseLocked;
      forStepInput.disabled = isExerciseLocked;
      forInitInput.disabled = isExerciseLocked;
      forEndInput.disabled = isExerciseLocked;
    } else {
      forFieldsGroup.classList.add("hidden");
      singleExprGroup.classList.remove("hidden");
      quickSymbolsEl.classList.remove("hidden");
      inspectorFieldLabel.textContent = meta.lbl;
      inspectorInput.placeholder = "";
      inspectorInput.value = node.text;
      inspectorInput.disabled = isExerciseLocked;
    }

    if (node.type === "if") {
      ifOptionsGroup.classList.remove("hidden");
      renderShapeGrid(
        inspectorIfGrid,
        IF_MODELS,
        "inspector",
        (m) => {
          if (isExerciseLocked) return;
          const next = Model.cloneProgram(history.get());
          const f = Model.findNodeById(next.body, selectedNodeId);
          if (!f) return;
          Object.assign(f.node, m.opts);
          history.commit(next);
          refreshAll();
        },
        getActiveIfModelId(node)
      );
    } else {
      ifOptionsGroup.classList.add("hidden");
    }

    if (node.type === "while") {
      loopOptionsGroup.classList.remove("hidden");
      renderShapeGrid(
        inspectorLoopGrid,
        LOOP_MODELS,
        "inspector",
        (m) => {
          if (isExerciseLocked) return;
          const next = Model.cloneProgram(history.get());
          const f = Model.findNodeById(next.body, selectedNodeId);
          if (!f) return;
          Object.assign(f.node, m.opts);
          history.commit(next);
          refreshAll();
        },
        getActiveLoopModelId(node)
      );
    } else {
      loopOptionsGroup.classList.add("hidden");
    }

    btnMoveUp.disabled = found.index === 0 || isExerciseLocked;
    btnMoveDown.disabled = found.index === found.list.length - 1 || isExerciseLocked;
    btnDeleteNode.disabled = isExerciseLocked;
  }

  function commitNodeText(skipSvgRender = false) {
    if (!selectedNodeId || isExerciseLocked) return;
    const prog = Model.cloneProgram(history.get());
    const found = Model.findNodeById(prog.body, selectedNodeId);
    if (!found) return;
    const n = found.node;

    if (n.type === "while" && (n.loopKind || "while") === "for") {
      const v = forVarInput.value.trim();
      const init = forInitInput.value.trim();
      const end = forEndInput.value.trim();
      const step = forStepInput.value.trim() || "1";
      const composed = v && init && end ? `${v} ← ${init} .. ${end}` + (step !== "1" ? ` PAS ${step}` : "") : "";
      if (n.forVar === v && n.forInit === init && n.forEnd === end && n.forStep === step && n.text === composed) {
        return;
      }
      n.forVar = v;
      n.forInit = init;
      n.forEnd = end;
      n.forStep = step;
      n.text = composed;
    } else {
      const newVal = inspectorInput.value.trim();
      if (n.text === newVal) return;
      n.text = newVal;
    }

    history.commit(prog);
    if (skipSvgRender) {
      renderPseudoAndVarTypes(prog);
      saveToLocalStorage();
    } else {
      refreshAll();
    }
  }

  function insertNewBlock(type, slotInfo, opts) {
    if (!slotInfo || isExerciseLocked) return;
    stopSimulationIfActive();
    const prog = Model.cloneProgram(history.get());
    const node = Model.createNode(type, "", opts);
    const ok = Model.insertNodeAt(prog, slotInfo.parentId, slotInfo.branch, Number(slotInfo.index), node);
    if (ok) {
      history.commit(prog);
      selectedNodeId = node.id;
      closePopover();
      refreshAll();
      if (node.type === "while" && node.loopKind === "for") {
        forVarInput.focus();
      } else {
        inspectorInput.focus();
      }
    }
  }

  function openPopoverAtSlot(slotEl) {
    if (isExerciseLocked) return;
    closeContextMenu();
    const rect = slotEl.getBoundingClientRect();
    const areaRect = viewportEl.parentElement.getBoundingClientRect();

    activeSlot = {
      parentId: slotEl.getAttribute("data-parent-id"),
      branch: slotEl.getAttribute("data-branch"),
      index: slotEl.getAttribute("data-index")
    };

    popoverEl.classList.remove("hidden");
    const popW = popoverEl.offsetWidth || 275;
    const popH = popoverEl.offsetHeight || 260;

    let left = rect.left - areaRect.left + 16;
    let top = rect.top - areaRect.top + 16;

    if (left + popW > areaRect.width - 12) left = Math.max(12, areaRect.width - popW - 12);
    if (top + popH > areaRect.height - 12) top = Math.max(12, rect.top - areaRect.top - popH - 10);

    popoverEl.style.left = `${left}px`;
    popoverEl.style.top = `${top}px`;
  }

  function closePopover() {
    popoverEl.classList.add("hidden");
    activeSlot = null;
  }

  // Right-Click Context Menu
  function openContextMenu(clientX, clientY, nodeId) {
    if (isExerciseLocked) return;
    const found = Model.findNodeById(history.get().body, nodeId);
    if (!found) return;

    closePopover();
    contextNodeId = nodeId;
    selectedNodeId = nodeId;
    refreshAll();

    const node = found.node;
    const invertBtn = contextMenuEl.querySelector('[data-ctx="invert"]');
    const pasteBtn = contextMenuEl.querySelector('[data-ctx="paste"]');
    invertBtn.disabled = node.type !== "if" && node.type !== "while";
    pasteBtn.disabled = !clipboardNode;
    ctxBpLabel.textContent = node.breakpoint ? I18n.t("ctxBpOff") : I18n.t("ctxBpOn");

    contextMenuEl.classList.remove("hidden");
    const mw = contextMenuEl.offsetWidth || 210;
    const mh = contextMenuEl.offsetHeight || 280;
    let left = clientX;
    let top = clientY;
    if (left + mw > window.innerWidth - 10) left = Math.max(10, window.innerWidth - mw - 10);
    if (top + mh > window.innerHeight - 10) top = Math.max(10, window.innerHeight - mh - 10);
    contextMenuEl.style.left = `${left}px`;
    contextMenuEl.style.top = `${top}px`;
  }

  function closeContextMenu() {
    contextMenuEl.classList.add("hidden");
    contextNodeId = null;
  }

  function invertNode(nodeId) {
    if (!nodeId || isExerciseLocked) return;
    const prog = Model.cloneProgram(history.get());
    const found = Model.findNodeById(prog.body, nodeId);
    if (!found) return;
    const node = found.node;
    if (node.type === "if") {
      const flip = {
        "left-yes": "right-yes",
        "right-yes": "left-yes",
        "single-left": "single-right",
        "single-right": "single-left"
      };
      node.branchMode = flip[node.branchMode || "left-yes"] || "right-yes";
    } else if (node.type === "while") {
      node.loopSide = node.loopSide === "left" ? "right" : "left";
    } else {
      return;
    }
    history.commit(prog);
    refreshAll();
  }

  function convertNode(nodeId, targetType) {
    if (!nodeId || isExerciseLocked) return;
    const prog = Model.cloneProgram(history.get());
    const found = Model.findNodeById(prog.body, nodeId);
    if (!found) return;
    const old = found.node;
    if (old.type === targetType) return;

    const fresh = Model.createNode(targetType, old.text || "");
    fresh.id = old.id;
    fresh.breakpoint = Boolean(old.breakpoint);
    if (old.type === "if" && targetType === "while") {
      fresh.body = old.yes || [];
    } else if (old.type === "while" && targetType === "if") {
      fresh.yes = old.body || [];
    }
    found.list[found.index] = fresh;
    history.commit(prog);
    selectedNodeId = fresh.id;
    refreshAll();
  }

  function toggleBreakpoint(nodeId) {
    if (!nodeId || isExerciseLocked) return;
    const prog = Model.cloneProgram(history.get());
    const found = Model.findNodeById(prog.body, nodeId);
    if (!found) return;
    found.node.breakpoint = !found.node.breakpoint;
    history.commit(prog);
    refreshAll();
  }

  function showNodeHelp(nodeId) {
    const found = Model.findNodeById(history.get().body, nodeId);
    if (!found) return;
    const map = {
      input: "helpNodeInput",
      output: "helpNodeOutput",
      assign: "helpNodeAssign",
      if: "helpNodeIf",
      while: "helpNodeWhile"
    };
    const msg = I18n.t(map[found.node.type] || "stepExplainIdle");
    switchTab("console");
    stepExplainCard.classList.remove("hidden");
    stepExplainText.textContent = msg;
    stepExplainCard.classList.add("is-highlighted");
  }

  function applyZoom() {
    svgEl.style.width = `${Math.round(lastSvgDims.width * zoomScale)}px`;
    svgEl.style.height = `${Math.round(lastSvgDims.height * zoomScale)}px`;
    zoomLabel.textContent = `${Math.round(zoomScale * 100)}%`;
  }

  function setZoom(next) {
    zoomScale = Math.max(0.45, Math.min(1.85, next));
    applyZoom();
  }

  function fitZoom() {
    const vw = viewportEl.clientWidth - 40;
    const vh = viewportEl.clientHeight - 40;
    if (vw <= 0 || vh <= 0) return;
    const scaleW = vw / lastSvgDims.width;
    const scaleH = vh / lastSvgDims.height;
    const target = Math.min(1.05, Math.max(0.55, Math.min(scaleW, scaleH)));
    setZoom(target);
  }

  function clearConsole() {
    consoleOutputEl.innerHTML = "";
    consoleInputForm.classList.add("hidden");
    stepExplainCard.classList.add("hidden");
    stepExplainText.textContent = I18n.t("stepExplainIdle");
    stepExplainCard.classList.remove("is-highlighted", "is-error");
    updateStatusBar("idle", 0);
  }

  function appendLog(kind, text) {
    const line = document.createElement("div");
    line.className = `console-line log-${kind}`;
    line.textContent = text;
    consoleOutputEl.appendChild(line);
    consoleOutputEl.scrollTop = consoleOutputEl.scrollHeight;
  }

  function updateStatusBar(status, stepCount) {
    const t = I18n.t;
    const statusMap = {
      idle: { text: t("statusIdle"), cls: "status-idle" },
      running: { text: t("statusRunning"), cls: "status-running" },
      waiting_input: { text: t("statusPausedInput"), cls: "status-waiting" },
      paused: { text: t("statusPausedStep"), cls: "status-paused" },
      breakpoint: { text: t("statusPausedBreak"), cls: "status-waiting" },
      done: { text: t("statusDone"), cls: "status-done" },
      stopped: { text: t("statusStopped"), cls: "status-stopped" },
      error: { text: t("statusError"), cls: "status-error" }
    };
    const info = statusMap[status] || statusMap.idle;
    simStatusBar.className = `sim-status-bar ${info.cls}`;
    simStatusText.textContent = info.text;
    simStepCounter.textContent = stepCount > 0 ? `${t("msgStepCount")}: ${stepCount}` : "";

    const active = ["running", "waiting_input", "paused", "breakpoint"].includes(status);
    btnStop.disabled = !active;
    btnRun.disabled = status === "running" || status === "waiting_input";
    btnStep.disabled = status === "running" || status === "waiting_input";
  }

  function updateVarsTable(env, changedVar) {
    const t = I18n.t;
    const keys = Object.keys(env || {});
    if (keys.length === 0) {
      varsTbody.innerHTML = `<tr><td colspan="3" class="empty-cell">${t("noVars")}</td></tr>`;
      return;
    }

    varsTbody.innerHTML = "";
    keys.forEach((k) => {
      const val = env[k];
      const tr = document.createElement("tr");
      if (k === changedVar) tr.className = "var-changed";

      const tdName = document.createElement("td");
      tdName.className = "mono-cell";
      tdName.textContent = k;

      const tdVal = document.createElement("td");
      tdVal.className = "mono-cell";
      if (typeof val === "number" && !Number.isInteger(val)) {
        tdVal.textContent = Number(val.toFixed(6)).toString();
      } else if (typeof val === "boolean") {
        tdVal.textContent = val ? t("errBoolTrue") : t("errBoolFalse");
      } else {
        tdVal.textContent = String(val);
      }

      const tdType = document.createElement("td");
      tdType.textContent = typeof val === "number" ? t("typeNumber") : typeof val === "boolean" ? t("typeBool") : t("typeString");

      tr.appendChild(tdName);
      tr.appendChild(tdVal);
      tr.appendChild(tdType);
      varsTbody.appendChild(tr);
    });
  }

  function switchTab(tabName) {
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-tab") === tabName);
    });
    document.querySelectorAll(".tab-pane").forEach((p) => {
      p.classList.toggle("active", p.id === `tab-${tabName}`);
    });
  }

  function ensureSession() {
    if (!simSession || ["done", "stopped", "error"].includes(simSession.getSnapshot().status)) {
      clearConsole();
      updateVarsTable({}, null);
      switchTab("console");
      if (timerConfig && attemptCount > 0) {
        appendLog("info", `${I18n.t("attemptLogPrefix")} ${attemptCount}`);
      }
      simSession = Simulator.createSession(history.get(), {
        onUpdate: (event, payload, snap) => {
          if (event === "log" && payload) {
            appendLog(payload.kind, payload.text);
          }
          if (!simRunMode && snap.explanation) {
            stepExplainCard.classList.remove("hidden");
            stepExplainText.textContent = snap.explanation;
            stepExplainCard.classList.toggle("is-error", snap.status === "error");
            stepExplainCard.classList.toggle("is-highlighted", snap.status !== "error");
          } else if (simRunMode) {
            stepExplainCard.classList.add("hidden");
          }
          if (event === "need_input" && payload) {
            consoleInputForm.classList.remove("hidden");
            consolePromptLabel.textContent = `${I18n.t("promptEnterValue")} (${payload.varName}):`;
            consoleInputBox.value = "";
            consoleInputBox.focus();
          } else if (snap.status !== "waiting_input") {
            consoleInputForm.classList.add("hidden");
          }
          updateVarsTable(snap.env, snap.lastChangedVar);
          updateStatusBar(snap.status, snap.stepCount);
          if (event === "status" && snap.status === "error" && timerConfig && !isExerciseLocked) {
            stopExerciseTimer();
            lockStudentExercise(I18n.t("msgErrorLocked"));
            return;
          }
          refreshAll();
        }
      });
    }
    return simSession;
  }

  function stopSimulationIfActive() {
    if (simSession) {
      const st = simSession.getSnapshot().status;
      if (["running", "waiting_input", "paused", "breakpoint"].includes(st)) {
        simSession.stop();
      }
      simSession = null;
      consoleInputForm.classList.add("hidden");
      updateStatusBar("idle", 0);
    }
  }

  async function saveBlobWithPicker(blob, suggestedName, acceptMap, extLabel) {
    if (typeof window.showSaveFilePicker === "function") {
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName,
          types: [{ description: extLabel, accept: acceptMap }]
        });
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        appendLog("success", I18n.t("msgSavedSuccess"));
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return; // User clicked Cancel
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = suggestedName;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportAsPng() {
    const clone = svgEl.cloneNode(true);
    clone.querySelectorAll(".fc-slot, .fc-bp-dot").forEach((el) => el.remove());
    clone.setAttribute("width", lastSvgDims.width);
    clone.setAttribute("height", lastSvgDims.height);
    clone.style.width = "";
    clone.style.height = "";

    const styleEl = document.createElementNS("http://www.w3.org/2000/svg", "style");
    styleEl.textContent = `
      text { font-family: "Segoe UI", Tahoma, Arial, sans-serif; }
      .fc-terminal .fc-shape { fill: #d1fae5; stroke: #059669; stroke-width: 2.2; }
      .fc-io .fc-shape { fill: #e0f2fe; stroke: #0284c7; stroke-width: 2; }
      .fc-assign .fc-shape { fill: #fef3c7; stroke: #d97706; stroke-width: 2; }
      .fc-diamond .fc-shape { fill: #ede9fe; stroke: #7c3aed; stroke-width: 2; }
      .fc-hexagon .fc-shape { fill: #fce7f3; stroke: #db2777; stroke-width: 2; }
      .fc-hex-divider { stroke: #db2777; stroke-width: 1.8; }
      .fc-hex-tag { fill: #9d174d; font-size: 11px; font-weight: 800; }
      .fc-label { fill: #0f172a; font-size: 13.5px; font-weight: 600; }
      .fc-placeholder { fill: #94a3b8; font-size: 12px; font-style: italic; font-weight: 500; }
      .fc-code-text { unicode-bidi: isolate; }
      .fc-label-bold { font-weight: 700; font-size: 14.5px; }
      .fc-kw-tag { fill: #0369a1; font-size: 11px; font-weight: 700; }
      .fc-edge { stroke: #475569; stroke-width: 2; }
      .fc-edge-yes { stroke: #16a34a; stroke-width: 2; }
      .fc-edge-no { stroke: #dc2626; stroke-width: 2; }
      .fc-edge-loop { stroke: #db2777; stroke-width: 2; stroke-dasharray: 5 3; }
      .fc-junction { fill: #475569; }
      .fc-junction-loop { fill: #db2777; }
      .fc-branch-label { font-size: 12px; font-weight: 800; }
      .lbl-yes { fill: #15803d; }
      .lbl-no { fill: #b91c1c; }
    `;
    clone.insertBefore(styleEl, clone.firstChild);

    const svgData = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = function () {
      const scale = 2;
      const canvas = document.createElement("canvas");
      canvas.width = lastSvgDims.width * scale;
      canvas.height = lastSvgDims.height * scale;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);

      canvas.toBlob((pngBlob) => {
        if (!pngBlob) return;
        const name = `${(history.get().name || "organigramme").replace(/\s+/g, "_")}.png`;
        saveBlobWithPicker(pngBlob, name, { "image/png": [".png"] }, "PNG Image");
      }, "image/png");
    };
    img.src = url;
  }

  function exportAsJson() {
    const data = JSON.stringify(history.get(), null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const name = `${(history.get().name || "organigramme").replace(/\s+/g, "_")}.larp.json`;
    saveBlobWithPicker(blob, name, { "application/json": [".json"] }, "LARP Flowchart JSON");
  }

  function bindEvents() {
    svgEl.addEventListener("click", (e) => {
      closeContextMenu();
      const slot = e.target.closest(".fc-slot");
      if (slot) {
        e.stopPropagation();
        openPopoverAtSlot(slot);
        return;
      }

      const nodeEl = e.target.closest(".fc-node");
      if (nodeEl) {
        closePopover();
        const id = nodeEl.getAttribute("data-node-id");
        if (id && !id.startsWith("__")) {
          selectedNodeId = id;
          refreshAll();
          // Keep keyboard focus on the canvas so Delete / Backspace / Ctrl+C work directly
          if (document.activeElement && inspectorForm.contains(document.activeElement)) {
            document.activeElement.blur();
          }
        } else {
          selectedNodeId = null;
          refreshAll();
        }
        return;
      }

      closePopover();
      selectedNodeId = null;
      refreshAll();
    });

    svgEl.addEventListener("dblclick", (e) => {
      if (isExerciseLocked) return;
      const nodeEl = e.target.closest(".fc-node");
      if (!nodeEl) return;
      const id = nodeEl.getAttribute("data-node-id");
      if (!id || id.startsWith("__")) return;
      selectedNodeId = id;
      refreshAll();
      const f = Model.findNodeById(history.get().body, id);
      if (f && f.node.type === "while" && (f.node.loopKind || "while") === "for") {
        forVarInput.focus();
      } else {
        inspectorInput.focus();
      }
    });

    // Right-Click Context Menu on SVG nodes
    svgEl.addEventListener("contextmenu", (e) => {
      const nodeEl = e.target.closest(".fc-node");
      if (nodeEl) {
        const id = nodeEl.getAttribute("data-node-id");
        if (id && !id.startsWith("__")) {
          e.preventDefault();
          e.stopPropagation();
          openContextMenu(e.clientX, e.clientY, id);
        }
      }
    });

    contextMenuEl.addEventListener("click", (e) => {
      const convBtn = e.target.closest("[data-convert]");
      if (convBtn && contextNodeId) {
        const target = contextNodeId;
        closeContextMenu();
        convertNode(target, convBtn.getAttribute("data-convert"));
        return;
      }

      const item = e.target.closest("[data-ctx]");
      if (!item || item.disabled || !contextNodeId) return;
      const action = item.getAttribute("data-ctx");
      const targetId = contextNodeId;

      if (action === "convert") return;
      closeContextMenu();

      if (action === "edit") {
        selectedNodeId = targetId;
        refreshAll();
        const f = Model.findNodeById(history.get().body, targetId);
        if (f && f.node.type === "while" && (f.node.loopKind || "while") === "for") forVarInput.focus();
        else inspectorInput.focus();
      } else if (action === "invert") {
        invertNode(targetId);
      } else if (action === "copy") {
        const f = Model.findNodeById(history.get().body, targetId);
        if (f) clipboardNode = Model.cloneSubtreeWithNewIds(f.node);
      } else if (action === "cut") {
        const f = Model.findNodeById(history.get().body, targetId);
        if (f) {
          clipboardNode = Model.cloneSubtreeWithNewIds(f.node);
          const prog = Model.cloneProgram(history.get());
          Model.deleteNodeById(prog, targetId);
          history.commit(prog);
          selectedNodeId = null;
          refreshAll();
        }
      } else if (action === "paste") {
        if (clipboardNode) {
          const prog = Model.cloneProgram(history.get());
          const copy = Model.cloneSubtreeWithNewIds(clipboardNode);
          if (Model.insertNodeAfter(prog, targetId, copy)) {
            history.commit(prog);
            selectedNodeId = copy.id;
            refreshAll();
          }
        }
      } else if (action === "delete") {
        const prog = Model.cloneProgram(history.get());
        if (Model.deleteNodeById(prog, targetId)) {
          history.commit(prog);
          selectedNodeId = null;
          refreshAll();
        }
      } else if (action === "breakpoint") {
        toggleBreakpoint(targetId);
      } else if (action === "help") {
        showNodeHelp(targetId);
      }
    });

    document.addEventListener("click", (e) => {
      if (!contextMenuEl.classList.contains("hidden") && !contextMenuEl.contains(e.target)) {
        closeContextMenu();
      }
      if (!popoverEl.classList.contains("hidden") && !popoverEl.contains(e.target) && !e.target.closest(".fc-slot")) {
        closePopover();
      }
    });

    // Drag & Drop for basic palette items
    document.querySelectorAll("#palette-basic .palette-item").forEach((item) => {
      item.addEventListener("dragstart", (e) => {
        if (isExerciseLocked) {
          e.preventDefault();
          return;
        }
        const blockType = item.getAttribute("data-block-type");
        draggedPayload = { type: blockType, opts: {} };
        e.dataTransfer.setData("text/plain", blockType);
        svgEl.classList.add("is-dragging-block");
      });
      item.addEventListener("dragend", () => {
        draggedPayload = null;
        svgEl.classList.remove("is-dragging-block");
        svgEl.querySelectorAll(".fc-slot.drag-over").forEach((s) => s.classList.remove("drag-over"));
      });
      item.addEventListener("click", () => {
        if (isExerciseLocked) return;
        const type = item.getAttribute("data-block-type");
        const target = activeSlot || { parentId: "root", branch: "body", index: history.get().body.length };
        insertNewBlock(type, target);
      });
    });

    svgEl.addEventListener("dragover", (e) => {
      const slot = e.target.closest(".fc-slot");
      if (slot && draggedPayload && !isExerciseLocked) {
        e.preventDefault();
        svgEl.querySelectorAll(".fc-slot.drag-over").forEach((s) => {
          if (s !== slot) s.classList.remove("drag-over");
        });
        slot.classList.add("drag-over");
      }
    });

    svgEl.addEventListener("drop", (e) => {
      const slot = e.target.closest(".fc-slot");
      if (slot && draggedPayload && !isExerciseLocked) {
        e.preventDefault();
        const payload = draggedPayload;
        draggedPayload = null;
        svgEl.classList.remove("is-dragging-block");
        insertNewBlock(
          payload.type,
          {
            parentId: slot.getAttribute("data-parent-id"),
            branch: slot.getAttribute("data-branch"),
            index: slot.getAttribute("data-index")
          },
          payload.opts
        );
      }
    });

    popoverEl.querySelectorAll("[data-insert-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        insertNewBlock(btn.getAttribute("data-insert-type"), activeSlot);
      });
    });
    document.getElementById("btn-close-popover").addEventListener("click", closePopover);

    document.addEventListener(
      "pointerdown",
      (e) => {
        lastPointerInSvg = Boolean(svgEl.contains(e.target));
      },
      true
    );

    inspectorForm.addEventListener("submit", (e) => {
      e.preventDefault();
      commitNodeText(false);
      if (document.activeElement && inspectorForm.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    });
    inspectorInput.addEventListener("blur", () => {
      commitNodeText(lastPointerInSvg);
      lastPointerInSvg = false;
    });
    [forVarInput, forStepInput, forInitInput, forEndInput].forEach((inp) => {
      inp.addEventListener("blur", () => {
        commitNodeText(lastPointerInSvg);
        lastPointerInSvg = false;
      });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commitNodeText(false);
          inp.blur();
        }
      });
    });

    document.getElementById("quick-symbols").addEventListener("click", (e) => {
      if (isExerciseLocked) return;
      const btn = e.target.closest("button[data-sym]");
      if (!btn) return;
      const sym = btn.getAttribute("data-sym");
      const start = inspectorInput.selectionStart ?? inspectorInput.value.length;
      const end = inspectorInput.selectionEnd ?? inspectorInput.value.length;
      const val = inspectorInput.value;
      inspectorInput.value = val.slice(0, start) + sym + val.slice(end);
      let caret = start + sym.length;
      if (sym === '""' || sym === "()") {
        caret = start + 1;
      }
      inspectorInput.focus();
      inspectorInput.setSelectionRange(caret, caret);
    });

    btnMoveUp.addEventListener("click", () => {
      if (!selectedNodeId || isExerciseLocked) return;
      const prog = Model.cloneProgram(history.get());
      if (Model.moveNode(prog, selectedNodeId, -1)) {
        history.commit(prog);
        refreshAll();
      }
    });

    btnMoveDown.addEventListener("click", () => {
      if (!selectedNodeId || isExerciseLocked) return;
      const prog = Model.cloneProgram(history.get());
      if (Model.moveNode(prog, selectedNodeId, 1)) {
        history.commit(prog);
        refreshAll();
      }
    });

    btnDeleteNode.addEventListener("click", () => {
      if (!selectedNodeId || isExerciseLocked) return;
      const prog = Model.cloneProgram(history.get());
      if (Model.deleteNodeById(prog, selectedNodeId)) {
        history.commit(prog);
        selectedNodeId = null;
        refreshAll();
      }
    });

    // Simulation Controls
    btnRun.addEventListener("click", () => {
      closePopover();
      closeContextMenu();
      selectedNodeId = null;
      simRunMode = true;
      stepExplainCard.classList.add("hidden");
      const session = ensureSession();
      session.run();
    });

    btnStep.addEventListener("click", () => {
      closePopover();
      closeContextMenu();
      selectedNodeId = null;
      simRunMode = false;
      stepExplainCard.classList.remove("hidden");
      const session = ensureSession();
      session.step();
    });

    btnStop.addEventListener("click", () => {
      if (simSession) {
        simSession.stop();
        refreshAll();
      }
    });

    consoleInputForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!simSession) return;
      const val = consoleInputBox.value;
      simSession.submitInput(val, simRunMode);
    });

    btnUndo.addEventListener("click", () => {
      if (isExerciseLocked) return;
      const prev = history.undo();
      if (prev) {
        selectedNodeId = null;
        refreshAll();
      }
    });

    btnRedo.addEventListener("click", () => {
      if (isExerciseLocked) return;
      const next = history.redo();
      if (next) {
        selectedNodeId = null;
        refreshAll();
      }
    });

    btnClear.addEventListener("click", () => {
      if (isExerciseLocked) return;
      if (history.get().body.length > 0 && !confirm(I18n.t("msgConfirmClear"))) return;
      stopSimulationIfActive();
      const empty = Model.createEmptyProgram("Algorithme_1");
      history.commit(empty);
      selectedNodeId = null;
      clearConsole();
      updateVarsTable({}, null);
      refreshAll();
    });

    // Teacher & Student Mode Events
    btnStudentMode.addEventListener("click", () => {
      if (!timerConfig) {
        syncModeVisuals();
        return;
      }
      if (timerConfig.pin) {
        openTeacherModal("switch_student");
      } else {
        stopTimerModeCompletely();
      }
    });
    btnTeacherMode.addEventListener("click", () => openTeacherModal("open_teacher"));
    btnCloseTeacherModal.addEventListener("click", closeTeacherModal);

    btnVerifyPin.addEventListener("click", () => {
      if (!timerConfig || inputPinVerify.value === timerConfig.pin) {
        pinErrorMsg.classList.add("hidden");
        if (pendingPinAction === "switch_student") {
          stopTimerModeCompletely();
          closeTeacherModal();
        } else {
          teacherPinGate.classList.add("hidden");
          teacherEditorContent.classList.remove("hidden");
        }
      } else {
        pinErrorMsg.classList.remove("hidden");
      }
    });

    teacherTimerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const cfg = {
        minutes: Math.max(1, Math.min(180, Number(exMinutesInput.value) || 10)),
        pin: exPinInput.value.trim()
      };
      startStudentTimer(cfg, chkClearOnLaunch.checked, false);
      closeTeacherModal();
    });

    btnStopTimerMode.addEventListener("click", () => {
      stopTimerModeCompletely();
      closeTeacherModal();
    });

    btnFinishAttempt.addEventListener("click", () => {
      stopExerciseTimer();
      lockStudentExercise(I18n.t("msgAttemptDone"));
    });

    btnRetryAttempt.addEventListener("click", retryStudentAttempt);

    // Tabs
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
    });

    btnCopyPseudo.addEventListener("click", () => {
      navigator.clipboard?.writeText(pseudoCodeEl.textContent).then(() => {
        const orig = btnCopyPseudo.textContent;
        btnCopyPseudo.textContent = I18n.t("copied");
        setTimeout(() => (btnCopyPseudo.textContent = orig), 1400);
      });
    });

    document.querySelectorAll(".lang-btn[data-set-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lang = btn.getAttribute("data-set-lang");
        I18n.setLang(lang);
        document.querySelectorAll(".lang-btn[data-set-lang]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        renderAllShapePickers();
        refreshAll();
        const snap = simSession ? simSession.getSnapshot() : null;
        updateStatusBar(snap ? snap.status : "idle", snap ? snap.stepCount : 0);
        if (snap && snap.explanation && !simRunMode) stepExplainText.textContent = snap.explanation;
        else stepExplainText.textContent = I18n.t("stepExplainIdle");
        if (!snap || Object.keys(snap.env).length === 0) updateVarsTable({}, null);
      });
    });

    // Export / Import
    btnExportPng.addEventListener("click", exportAsPng);
    btnExportJson.addEventListener("click", exportAsJson);
    inputImportJson.addEventListener("change", (e) => {
      if (isExerciseLocked) {
        alert(I18n.t("msgTimeLockNotice"));
        inputImportJson.value = "";
        return;
      }
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || !Array.isArray(parsed.body)) throw new Error("Invalid format");
          stopSimulationIfActive();
          const loaded = {
            name: parsed.name || "Organigramme",
            varTypes: parsed.varTypes || {},
            body: Model.hydrateList(parsed.body)
          };
          history.commit(loaded);
          selectedNodeId = null;
          clearConsole();
          updateVarsTable({}, null);
          refreshAll();
          fitZoom();
        } catch (_) {
          alert(I18n.t("msgInvalidFile"));
        }
      };
      reader.readAsText(file);
      inputImportJson.value = "";
    });

    // Zoom Controls & Wheel Zoom
    btnZoomIn.addEventListener("click", () => setZoom(zoomScale + 0.12));
    btnZoomOut.addEventListener("click", () => setZoom(zoomScale - 0.12));
    btnZoomReset.addEventListener("click", fitZoom);
    viewportEl.addEventListener(
      "wheel",
      (e) => {
        if (e.ctrlKey) {
          e.preventDefault();
          setZoom(zoomScale + (e.deltaY < 0 ? 0.1 : -0.1));
        }
      },
      { passive: false }
    );

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement ? document.activeElement.tagName : "";
      const typing = tag === "INPUT" || tag === "TEXTAREA";

      if (e.key === "F5") {
        e.preventDefault();
        btnRun.click();
      } else if (e.key === "F10") {
        e.preventDefault();
        btnStep.click();
      } else if (e.key === "F1" && selectedNodeId) {
        e.preventDefault();
        showNodeHelp(selectedNodeId);
      } else if (e.key === "Escape") {
        closePopover();
        closeContextMenu();
        if (!teacherModal.classList.contains("hidden")) closeTeacherModal();
        if (simSession && !btnStop.disabled) btnStop.click();
      } else if (!typing && !isExerciseLocked && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        btnUndo.click();
      } else if (!typing && !isExerciseLocked && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        btnRedo.click();
      } else if (!typing && !isExerciseLocked && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "c" && selectedNodeId) {
        e.preventDefault();
        const f = Model.findNodeById(history.get().body, selectedNodeId);
        if (f) clipboardNode = Model.cloneSubtreeWithNewIds(f.node);
      } else if (!typing && !isExerciseLocked && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "x" && selectedNodeId) {
        e.preventDefault();
        const f = Model.findNodeById(history.get().body, selectedNodeId);
        if (f) {
          clipboardNode = Model.cloneSubtreeWithNewIds(f.node);
          const prog = Model.cloneProgram(history.get());
          Model.deleteNodeById(prog, selectedNodeId);
          history.commit(prog);
          selectedNodeId = null;
          refreshAll();
        }
      } else if (!typing && !isExerciseLocked && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "v" && selectedNodeId && clipboardNode) {
        e.preventDefault();
        const prog = Model.cloneProgram(history.get());
        const copy = Model.cloneSubtreeWithNewIds(clipboardNode);
        if (Model.insertNodeAfter(prog, selectedNodeId, copy)) {
          history.commit(prog);
          selectedNodeId = copy.id;
          refreshAll();
        }
      } else if (!typing && !isExerciseLocked && (e.key === "Delete" || e.key === "Backspace") && selectedNodeId) {
        e.preventDefault();
        btnDeleteNode.click();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
