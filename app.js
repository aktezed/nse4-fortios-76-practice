// Application controller for NSE4-FGT-AD-7-6 Practice Exam

const BANK_SELECT_KEY = 'nse4_selected_bank_v1';
const STRIP_PAGE_SIZE = 13;
const DISPLAY_LETTERS = ['A', 'B', 'C', 'D', 'E'];

const QUESTION_BANKS = {
  realistic76: {
    id: 'realistic76',
    title: 'NSE 4 FortiOS 7.6 - Real-Exam Scenario Prep',
    shortLabel: 'Real-Exam Prep 7.6 (64 Qs)',
    itemPrefix: 'Scenario Q',
    sourceDesc: '64 original FortiOS 7.6 real-exam scenario questions covering all 16 official domains (4 questions per domain) with weak-spot analytics.',
    storageKey: 'nse4_76_realistic_exam_state_v1',
    progressEndpoint: '/api/progress?bank=realistic76',
    defaultMinutes: 100,
    getQuestions: () => (typeof REALISTIC_EXAM_QUESTIONS !== 'undefined' ? REALISTIC_EXAM_QUESTIONS : [])
  }
};

const state = {
  bankId: 'realistic76',
  view: 'exam', // 'exam' | 'overview' | 'results' | 'settings'
  questions: [],
  optionOrder: {}, // questionId -> ['C', 'A', 'D', 'B']
  currentIndex: 0,
  stripStartIndex: 0,
  userAnswers: {}, // questionId -> ['A']
  flaggedIds: new Set(),
  submitted: false,
  instantFeedback: false,
  timerEnabled: true,
  timerDurationMinutes: 100,
  remainingSeconds: 100 * 60,
  timerInterval: null,
  matrixFilter: 'all',
  resultsFilter: 'answered',
  resultsDomainFilter: 'all',
  pendingResetShuffle: false,
  scoreHistory: [],
  recordedAttemptId: null
};

function getCurrentBank() {
  return QUESTION_BANKS[state.bankId] || QUESTION_BANKS.realistic76;
}

function getBankQuestions() {
  return getCurrentBank().getQuestions();
}

document.addEventListener('DOMContentLoaded', async () => {
  const savedBank = localStorage.getItem(BANK_SELECT_KEY);
  if (savedBank && QUESTION_BANKS[savedBank]) {
    state.bankId = savedBank;
  }
  await initExamState();
  bindEvents();
  startCountdown();
  renderAll();
});

function applySavedPayload(saved) {
  if (!saved || typeof saved !== 'object') return false;
  const bankQuestions = getBankQuestions();
  const defaultMins = getCurrentBank().defaultMinutes;

  if (Array.isArray(saved.questionOrder) && saved.questionOrder.length === bankQuestions.length) {
    const byId = Object.fromEntries(bankQuestions.map(q => [q.id, q]));
    state.questions = saved.questionOrder.map(id => byId[id]).filter(Boolean);
  }
  if (state.questions.length !== bankQuestions.length) {
    state.questions = [...bankQuestions];
  }
  state.currentIndex = Math.min(Math.max(0, saved.currentIndex || 0), Math.max(0, state.questions.length - 1));
  state.stripStartIndex = Math.floor(state.currentIndex / STRIP_PAGE_SIZE) * STRIP_PAGE_SIZE;
  state.optionOrder = (saved.optionOrder && typeof saved.optionOrder === 'object' && !Array.isArray(saved.optionOrder))
    ? saved.optionOrder
    : {};
  state.userAnswers = saved.userAnswers || {};
  state.flaggedIds = new Set(saved.flaggedIds || []);
  state.submitted = Boolean(saved.submitted);
  state.instantFeedback = Boolean(saved.instantFeedback);
  state.timerDurationMinutes = saved.timerDurationMinutes ?? defaultMins;
  state.timerEnabled = saved.timerEnabled !== undefined
    ? Boolean(saved.timerEnabled)
    : state.timerDurationMinutes > 0;
  state.remainingSeconds = typeof saved.remainingSeconds === 'number' && saved.remainingSeconds > 0
    ? saved.remainingSeconds
    : (state.timerDurationMinutes || defaultMins) * 60;
  state.scoreHistory = Array.isArray(saved.scoreHistory) ? saved.scoreHistory : [];
  state.recordedAttemptId = saved.recordedAttemptId || null;
  return true;
}

async function initExamState() {
  const bank = getCurrentBank();
  const bankQuestions = bank.getQuestions();

  // Reset in-memory state cleanly before loading the selected bank
  state.questions = [...bankQuestions];
  state.optionOrder = {};
  state.currentIndex = 0;
  state.stripStartIndex = 0;
  state.userAnswers = {};
  state.flaggedIds = new Set();
  state.submitted = false;
  state.instantFeedback = false;
  state.timerDurationMinutes = bank.defaultMinutes;
  state.timerEnabled = true;
  state.remainingSeconds = bank.defaultMinutes * 60;
  state.scoreHistory = [];
  state.recordedAttemptId = null;

  let localSaved = null;
  const savedRaw = localStorage.getItem(bank.storageKey);
  if (savedRaw) {
    try {
      localSaved = JSON.parse(savedRaw);
    } catch (err) {
      console.warn('Could not parse localStorage exam state:', err);
    }
  }

  let diskSaved = null;
  if (location.protocol.startsWith('http')) {
    try {
      const res = await fetch(bank.progressEndpoint, { cache: 'no-store' });
      if (res.ok) {
        diskSaved = await res.json();
      }
    } catch (_) {
      // Static server fallback
    }
  }

  const localCount = Object.keys(localSaved?.userAnswers || {}).length;
  const diskCount = Object.keys(diskSaved?.userAnswers || {}).length;
  const localTime = localSaved?.updatedAt || 0;
  const diskTime = diskSaved?.updatedAt || 0;

  // Prefer whichever store is newer; fall back to answer count if timestamps match
  let chosen = null;
  if (diskTime !== localTime) {
    chosen = diskTime > localTime ? diskSaved : localSaved;
  } else {
    chosen = diskCount >= localCount ? (diskSaved || localSaved) : localSaved;
  }

  if (chosen && Object.keys(chosen).length > 0 && applySavedPayload(chosen)) {
    if (state.submitted && !state.recordedAttemptId && Object.keys(state.userAnswers).length > 0) {
      recordCurrentAttempt('submitted');
    }
    persistState();
    return;
  }
}

async function switchQuestionBank(nextBankId) {
  if (!QUESTION_BANKS[nextBankId] || nextBankId === state.bankId) return;
  persistState();
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
  state.bankId = nextBankId;
  state.resultsDomainFilter = 'all';
  localStorage.setItem(BANK_SELECT_KEY, nextBankId);
  await initExamState();
  startCountdown();
  switchView('exam');
  renderAll();
}

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getOrderedOptions(q) {
  const savedIds = state.optionOrder?.[q.id];
  if (!Array.isArray(savedIds) || savedIds.length !== q.options.length) {
    return q.options;
  }
  const byId = Object.fromEntries(q.options.map(opt => [opt.id, opt]));
  const ordered = savedIds.map(id => byId[id]).filter(Boolean);
  return ordered.length === q.options.length ? ordered : q.options;
}

function getDisplayLetterMap(q) {
  const ordered = getOrderedOptions(q);
  const map = {};
  ordered.forEach((opt, idx) => {
    map[opt.id] = DISPLAY_LETTERS[idx] || opt.id;
  });
  return map;
}

function formatDisplayLetters(q, canonicalIds) {
  const letterMap = getDisplayLetterMap(q);
  return (canonicalIds || [])
    .map(id => letterMap[id] || id)
    .sort();
}

function getWrongQuestionIds() {
  return state.questions
    .filter(q => {
      const sel = state.userAnswers[q.id] || [];
      return sel.length >= q.correct.length && !isQuestionCorrect(q);
    })
    .map(q => q.id);
}

function getDomainStats() {
  const hasDomains = state.questions.some(q => Boolean(q.domain));
  if (!hasDomains) return [];

  const map = new Map();
  state.questions.forEach(q => {
    const dom = q.domain || 'General';
    if (!map.has(dom)) {
      map.set(dom, {
        domain: dom,
        total: 0,
        answered: 0,
        completed: 0,
        correct: 0,
        wrong: 0,
        wrongIds: []
      });
    }
    const entry = map.get(dom);
    entry.total += 1;
    const sel = state.userAnswers[q.id] || [];
    if (sel.length > 0) entry.answered += 1;
    if (sel.length >= q.correct.length) {
      entry.completed += 1;
      if (isQuestionCorrect(q)) {
        entry.correct += 1;
      } else {
        entry.wrong += 1;
        entry.wrongIds.push(q.id);
      }
    }
  });

  return Array.from(map.values()).map(entry => {
    const accuracyPct = entry.completed > 0 ? Math.round((entry.correct / entry.completed) * 100) : null;
    const totalPct = entry.total > 0 ? Math.round((entry.correct / entry.total) * 100) : 0;
    let status = 'pending';
    if (entry.completed > 0) {
      if (accuracyPct < 60) status = 'weak';
      else if (accuracyPct < 80) status = 'review';
      else status = 'strong';
    }
    return {
      ...entry,
      accuracyPct,
      totalPct,
      status
    };
  });
}

function persistState() {
  const bank = getCurrentBank();
  const payload = {
    bankId: state.bankId,
    questionOrder: state.questions.map(q => q.id),
    optionOrder: state.optionOrder,
    currentIndex: state.currentIndex,
    userAnswers: state.userAnswers,
    flaggedIds: Array.from(state.flaggedIds),
    submitted: state.submitted,
    instantFeedback: state.instantFeedback,
    timerEnabled: state.timerEnabled,
    timerDurationMinutes: state.timerDurationMinutes,
    remainingSeconds: state.remainingSeconds,
    domainSummary: getDomainStats(),
    wrongQuestionIds: getWrongQuestionIds(),
    scoreHistory: state.scoreHistory,
    recordedAttemptId: state.recordedAttemptId,
    updatedAt: Date.now()
  };
  try {
    localStorage.setItem(bank.storageKey, JSON.stringify(payload));
  } catch (err) {
    console.warn('Could not persist exam state to localStorage:', err);
  }
  if (location.protocol.startsWith('http')) {
    fetch(bank.progressEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(() => {});
  }
}

function getProgressStats() {
  const total = state.questions.length;
  let answered = 0;
  let completed = 0;
  let correct = 0;
  let wrong = 0;

  state.questions.forEach(q => {
    const sel = state.userAnswers[q.id] || [];
    if (sel.length > 0) {
      answered += 1;
    }
    if (sel.length >= q.correct.length) {
      completed += 1;
      if (isQuestionCorrect(q)) {
        correct += 1;
      } else {
        wrong += 1;
      }
    }
  });

  return {
    total,
    answered,
    completed,
    correct,
    wrong,
    unanswered: total - answered,
    flagged: state.flaggedIds.size
  };
}

function detectOrderMode(questions) {
  if (Object.keys(state.optionOrder || {}).length > 0) {
    return 'shuffled';
  }
  const bankQuestions = getBankQuestions();
  if (!Array.isArray(questions) || questions.length !== bankQuestions.length) {
    return 'pdf';
  }
  const isOrdered = questions.every((q, idx) => q.id === bankQuestions[idx].id);
  return isOrdered ? 'pdf' : 'shuffled';
}

function recordCurrentAttempt(reason = 'submitted') {
  const stats = getProgressStats();
  if (stats.answered === 0 && reason !== 'submitted') return null;

  const totalPct = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
  const accuracyPct = stats.completed > 0 ? Math.round((stats.correct / stats.completed) * 100) : 0;
  const passed = totalPct >= 70 && stats.completed > 0;
  const elapsedSeconds = (state.timerEnabled && state.timerDurationMinutes > 0)
    ? Math.max(0, state.timerDurationMinutes * 60 - state.remainingSeconds)
    : null;

  const existingIdx = state.recordedAttemptId
    ? state.scoreHistory.findIndex(item => item.id === state.recordedAttemptId)
    : -1;

  if (existingIdx !== -1) {
    const existing = state.scoreHistory[existingIdx];
    const updated = {
      ...existing,
      timestamp: existing.timestamp || Date.now(),
      orderMode: detectOrderMode(state.questions),
      instantFeedback: Boolean(state.instantFeedback),
      submitted: Boolean(state.submitted || reason === 'submitted'),
      reason: state.submitted ? 'submitted' : (existing.reason || reason),
      total: stats.total,
      answered: stats.answered,
      completed: stats.completed,
      correct: stats.correct,
      wrong: stats.wrong,
      unanswered: stats.unanswered,
      accuracyPct,
      totalPct,
      passed,
      elapsedSeconds,
      domainSummary: getDomainStats(),
      wrongQuestionIds: getWrongQuestionIds()
    };
    state.scoreHistory[existingIdx] = updated;
    return updated;
  }

  const nextAttemptNumber = state.scoreHistory.reduce(
    (maxNum, item) => Math.max(maxNum, item.attemptNumber || 0),
    0
  ) + 1;

  const entry = {
    id: `attempt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    attemptNumber: nextAttemptNumber,
    timestamp: Date.now(),
    orderMode: detectOrderMode(state.questions),
    instantFeedback: Boolean(state.instantFeedback),
    submitted: Boolean(state.submitted || reason === 'submitted'),
    reason,
    total: stats.total,
    answered: stats.answered,
    completed: stats.completed,
    correct: stats.correct,
    wrong: stats.wrong,
    unanswered: stats.unanswered,
    accuracyPct,
    totalPct,
    passed,
    elapsedSeconds,
    domainSummary: getDomainStats(),
    wrongQuestionIds: getWrongQuestionIds()
  };

  state.scoreHistory.push(entry);
  state.recordedAttemptId = entry.id;
  return entry;
}

function deleteHistoryEntry(attemptId) {
  state.scoreHistory = state.scoreHistory.filter(item => item.id !== attemptId);
  if (state.recordedAttemptId === attemptId) {
    state.recordedAttemptId = null;
  }
  persistState();
  renderResultsView();
}

function requestClearHistoryConfirmation() {
  const modal = document.getElementById('submit-modal');
  const titleEl = document.getElementById('submit-modal-title');
  const summaryEl = document.getElementById('submit-summary-text');
  const confirmBtn = document.getElementById('submit-confirm-btn');

  titleEl.textContent = 'Clear All Score History?';
  summaryEl.textContent = `This will permanently delete all ${state.scoreHistory.length} saved attempt(s) from Score History. Your current active exam answers will not be affected.`;
  confirmBtn.textContent = 'Yes, Clear Score History';
  confirmBtn.dataset.modalAction = 'clear-history';

  modal.style.display = 'flex';
  confirmBtn.focus();
}

function clearScoreHistory() {
  state.scoreHistory = [];
  state.recordedAttemptId = null;
  document.getElementById('submit-modal').style.display = 'none';
  persistState();
  renderResultsView();
}

function formatHistoryTimestamp(ts) {
  if (!ts) return 'Unknown date';
  try {
    return new Intl.DateTimeFormat(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(ts));
  } catch (_) {
    return new Date(ts).toLocaleString();
  }
}

function requestResetConfirmation(shuffleQuestions = false) {
  state.pendingResetShuffle = Boolean(shuffleQuestions);
  const stats = getProgressStats();
  const modal = document.getElementById('submit-modal');
  const titleEl = document.getElementById('submit-modal-title');
  const summaryEl = document.getElementById('submit-summary-text');
  const confirmBtn = document.getElementById('submit-confirm-btn');
  const totalPct = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
  const orderLabel = shuffleQuestions ? 'shuffled (questions & answers) ' : '';

  titleEl.textContent = shuffleQuestions ? 'Reshuffle Questions & Answers?' : 'Restart Exam (Ordered)?';
  if (stats.answered > 0) {
    summaryEl.textContent = state.submitted
      ? `Your score (${stats.correct}/${stats.total}, ${totalPct}%) is saved in Score History. Starting a fresh ${orderLabel}attempt will clear the workspace for a new run.`
      : `You currently have ${stats.answered} answered questions (${stats.correct} correct, ${stats.wrong} wrong). Your current progress will be saved to Score History before starting a fresh ${orderLabel}attempt.`;
  } else {
    summaryEl.textContent = `Start a fresh ${orderLabel}attempt from Question 1?`;
  }
  confirmBtn.textContent = shuffleQuestions ? 'Yes, Save & Reshuffle' : 'Yes, Save & Restart';
  confirmBtn.dataset.modalAction = 'reset';

  modal.style.display = 'flex';
  confirmBtn.focus();
}

function resetExamSession(shuffleQuestions = false) {
  const stats = getProgressStats();
  if (stats.answered > 0) {
    recordCurrentAttempt(state.submitted ? 'submitted' : 'reset');
  }
  state.recordedAttemptId = null;

  const bank = getCurrentBank();
  const bankQuestions = bank.getQuestions();
  const pool = shuffleQuestions ? shuffleArray(bankQuestions) : [...bankQuestions];
  const newOptionOrder = {};
  if (shuffleQuestions) {
    pool.forEach(q => {
      newOptionOrder[q.id] = shuffleArray(q.options.map(o => o.id));
    });
  }
  state.questions = pool;
  state.optionOrder = newOptionOrder;
  state.currentIndex = 0;
  state.stripStartIndex = 0;
  state.userAnswers = {};
  state.flaggedIds = new Set();
  state.submitted = false;
  state.resultsDomainFilter = 'all';
  const mins = state.timerDurationMinutes > 0 ? state.timerDurationMinutes : bank.defaultMinutes;
  state.remainingSeconds = mins * 60;
  document.getElementById('submit-modal').style.display = 'none';
  persistState();
  startCountdown();
  switchView('exam');
  renderAll();
}

function setInstantFeedbackMode(enabled) {
  state.instantFeedback = Boolean(enabled);
  persistState();
  renderAll();
}

function shouldRevealQuestion(q) {
  if (state.submitted) return true;
  if (!state.instantFeedback) return false;
  const selected = state.userAnswers[q.id] || [];
  return selected.length >= q.correct.length;
}

function setTimerMode(enabled, durationMinutes = null) {
  state.timerEnabled = Boolean(enabled);
  if (durationMinutes !== null && durationMinutes > 0) {
    state.timerDurationMinutes = durationMinutes;
    state.remainingSeconds = durationMinutes * 60;
  } else if (state.timerEnabled && state.remainingSeconds <= 0) {
    const fallbackMins = state.timerDurationMinutes > 0 ? state.timerDurationMinutes : getCurrentBank().defaultMinutes;
    state.timerDurationMinutes = fallbackMins;
    state.remainingSeconds = fallbackMins * 60;
  }
  persistState();
  startCountdown();
  renderHeaderStatus();
}

function startCountdown() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
  updateTimerDisplay();

  if (state.submitted || !state.timerEnabled) {
    return;
  }

  state.timerInterval = setInterval(() => {
    if (state.submitted || !state.timerEnabled) {
      clearInterval(state.timerInterval);
      return;
    }
    if (state.remainingSeconds > 0) {
      state.remainingSeconds -= 1;
      updateTimerDisplay();
      if (state.remainingSeconds % 5 === 0) {
        persistState();
      }
      if (state.remainingSeconds === 0) {
        clearInterval(state.timerInterval);
        finalizeExamSubmission();
      }
    }
  }, 1000);
}

function updateTimerDisplay() {
  const rowEl = document.getElementById('strip-timer-row');
  const displayEl = document.getElementById('timer-display');
  const toggleBtn = document.getElementById('toggle-timer-btn');
  const modeBtn = document.getElementById('toggle-mode-btn');

  if (rowEl) {
    rowEl.classList.toggle('timer-disabled', !state.timerEnabled);
  }

  if (toggleBtn) {
    toggleBtn.textContent = state.timerEnabled ? 'Disable Timer' : 'Enable Timer';
    toggleBtn.setAttribute('aria-pressed', state.timerEnabled ? 'true' : 'false');
  }

  if (modeBtn) {
    modeBtn.textContent = state.instantFeedback ? 'Instant Answer: On' : 'Instant Answer: Off';
    modeBtn.setAttribute('aria-pressed', state.instantFeedback ? 'true' : 'false');
    modeBtn.classList.toggle('active-toggle', state.instantFeedback);
  }

  if (!displayEl) return;

  if (!state.timerEnabled) {
    displayEl.textContent = 'Disabled';
    return;
  }

  const total = Math.max(0, state.remainingSeconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  displayEl.textContent = [hrs, mins, secs].map(v => String(v).padStart(2, '0')).join(':');
}

function switchView(targetView) {
  state.view = targetView;
  document.querySelectorAll('.workspace-view').forEach(section => {
    section.classList.toggle('active', section.id === `view-${targetView}`);
  });
  document.querySelectorAll('.side-nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === targetView);
  });

  if (targetView === 'overview') {
    renderMatrixOverview();
  } else if (targetView === 'results') {
    renderResultsView();
  }
}

function renderBankMetadata() {
  const bank = getCurrentBank();
  const total = state.questions.length;

  const titleEl = document.getElementById('exam-header-title');
  if (titleEl) {
    titleEl.textContent = bank.title;
  }

  const bankSelect = document.getElementById('bank-select');
  if (bankSelect && bankSelect.value !== bank.id) {
    bankSelect.value = bank.id;
  }

  const overviewTitle = document.getElementById('overview-title');
  if (overviewTitle) {
    overviewTitle.textContent = `All Questions Matrix (${total} Questions)`;
  }

  const allChip = document.getElementById('overview-all-chip');
  if (allChip) {
    allChip.textContent = `All (${total})`;
  }

  const settingsDesc = document.getElementById('settings-source-desc');
  if (settingsDesc) {
    settingsDesc.textContent = bank.sourceDesc;
  }

  const realBtn = document.getElementById('select-bank-realistic-btn');
  const pdfBtn = document.getElementById('select-bank-pdf-btn');
  if (realBtn) realBtn.className = bank.id === 'realistic76' ? 'btn-solid-blue' : 'btn-soft-blue';
  if (pdfBtn) pdfBtn.className = bank.id === 'pdf76' ? 'btn-solid-blue' : 'btn-soft-blue';
}

function renderAll() {
  renderBankMetadata();
  renderHeaderStatus();
  renderNumberStrip();
  renderCurrentQuestion();
  if (state.view === 'overview') renderMatrixOverview();
  if (state.view === 'results') renderResultsView();
}

function renderHeaderStatus() {
  const pill = document.getElementById('exam-status-pill');
  const topSubmitBtn = document.getElementById('top-submit-btn');
  updateTimerDisplay();
  if (!pill || !topSubmitBtn) return;

  const stats = getProgressStats();

  if (state.submitted) {
    pill.textContent = `Saved: ${stats.answered}/${stats.total} | Correct: ${stats.correct} | Wrong: ${stats.wrong}`;
    pill.classList.add('submitted');
    topSubmitBtn.textContent = 'View Score Report';
  } else if (state.instantFeedback) {
    pill.textContent = `Saved: ${stats.answered}/${stats.total} | Correct: ${stats.correct} | Wrong: ${stats.wrong}`;
    pill.classList.remove('submitted');
    topSubmitBtn.textContent = 'Submit Exam';
  } else {
    pill.textContent = `Saved: ${stats.answered} / ${stats.total}`;
    pill.classList.remove('submitted');
    topSubmitBtn.textContent = 'Submit Exam';
  }
}

function renderNumberStrip() {
  const listEl = document.getElementById('number-strip-list');
  const prevArrow = document.getElementById('strip-prev-btn');
  const nextArrow = document.getElementById('strip-next-btn');
  if (!listEl) return;

  listEl.innerHTML = '';
  const total = state.questions.length;
  const start = Math.max(0, Math.min(state.stripStartIndex, Math.max(0, total - STRIP_PAGE_SIZE)));
  const end = Math.min(total, start + STRIP_PAGE_SIZE);

  prevArrow.disabled = start === 0;
  nextArrow.disabled = end >= total;

  for (let idx = start; idx < end; idx++) {
    const q = state.questions[idx];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'q-num-pill tabular-nums';
    btn.textContent = String(idx + 1);

    const selected = state.userAnswers[q.id] || [];
    const isAnswered = selected.length > 0;
    const isCurrent = idx === state.currentIndex;
    const isFlagged = state.flaggedIds.has(q.id);

    if (isAnswered) btn.classList.add('answered');
    if (isCurrent) {
      btn.classList.add('current');
      btn.setAttribute('aria-current', 'step');
    }

    if (shouldRevealQuestion(q)) {
      const ok = isQuestionCorrect(q);
      btn.classList.add(ok ? 'review-correct' : 'review-wrong');
    }

    btn.setAttribute('aria-label', `Question ${idx + 1}${isFlagged ? ' (Flagged)' : ''}${isAnswered ? ' (Answered)' : ''}`);

    if (isFlagged) {
      const dot = document.createElement('span');
      dot.className = 'q-flag-dot';
      dot.setAttribute('aria-hidden', 'true');
      btn.appendChild(dot);
    }

    btn.addEventListener('click', () => {
      goToQuestion(idx);
    });

    listEl.appendChild(btn);
  }
}

function goToQuestion(idx) {
  if (idx < 0 || idx >= state.questions.length) return;
  state.currentIndex = idx;

  if (idx < state.stripStartIndex || idx >= state.stripStartIndex + STRIP_PAGE_SIZE) {
    state.stripStartIndex = Math.floor(idx / STRIP_PAGE_SIZE) * STRIP_PAGE_SIZE;
  }

  persistState();
  if (state.view !== 'exam') {
    switchView('exam');
  }
  renderAll();
}

function appendInlineCodeParagraph(container, text) {
  const p = document.createElement('p');
  const parts = text.split(/(`[^`]+`)/g);
  parts.forEach(part => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      const code = document.createElement('code');
      code.className = 'inline-code';
      code.textContent = part.slice(1, -1);
      p.appendChild(code);
    } else if (part.length > 0) {
      p.appendChild(document.createTextNode(part));
    }
  });
  container.appendChild(p);
}

function renderFormattedPrompt(container, promptText) {
  container.innerHTML = '';
  const blocks = String(promptText || '').split(/(```[\s\S]*?```)/g);
  blocks.forEach(block => {
    if (!block) return;
    if (block.startsWith('```') && block.endsWith('```')) {
      const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]*\n/, '');
      const pre = document.createElement('pre');
      pre.className = 'cli-block';
      const code = document.createElement('code');
      code.textContent = inner.replace(/\n$/, '');
      pre.appendChild(code);
      container.appendChild(pre);
      return;
    }
    block.split('\n\n').forEach(para => {
      const trimmed = para.trim();
      if (trimmed) {
        appendInlineCodeParagraph(container, trimmed);
      }
    });
  });
}

function renderCurrentQuestion() {
  const q = state.questions[state.currentIndex];
  if (!q) return;

  const headingEl = document.getElementById('question-heading');
  const badgeEl = document.getElementById('q-select-badge');
  const promptEl = document.getElementById('question-prompt');
  const exhibitsEl = document.getElementById('question-exhibits');
  const explBoxEl = document.getElementById('question-explanation-box');
  const optionsListEl = document.getElementById('options-list');
  const flagBtn = document.getElementById('flag-question-btn');
  const flagLabel = document.getElementById('flag-btn-label');
  const prevBtn = document.getElementById('prev-question-btn');
  const nextLabel = document.getElementById('next-btn-label');

  const requiredCount = q.correct.length;
  const userSelected = state.userAnswers[q.id] || [];
  const revealNow = shouldRevealQuestion(q);

  headingEl.textContent = `Question ${state.currentIndex + 1} of ${state.questions.length} (${getCurrentBank().itemPrefix}${q.number})`;

  if (requiredCount > 1) {
    badgeEl.textContent = `Select ${requiredCount} options (${userSelected.length}/${requiredCount})`;
    badgeEl.classList.add('multi');
  } else {
    badgeEl.textContent = 'Select 1 option';
    badgeEl.classList.remove('multi');
  }

  // Render prompt paragraphs and CLI code blocks
  renderFormattedPrompt(promptEl, q.prompt);

  // Render Exhibit Images
  exhibitsEl.innerHTML = '';
  if (Array.isArray(q.images) && q.images.length > 0) {
    exhibitsEl.style.display = 'flex';
    q.images.forEach((imgObj, i) => {
      const fig = document.createElement('figure');
      fig.className = 'exhibit-figure';

      const zoomBtn = document.createElement('button');
      zoomBtn.type = 'button';
      zoomBtn.className = 'exhibit-img-btn';
      const labelText = imgObj.label || `Question ${q.number} Exhibit ${i + 1}`;
      zoomBtn.setAttribute('aria-label', `Zoom ${labelText}`);

      const img = document.createElement('img');
      img.src = imgObj.src;
      img.alt = labelText;
      img.loading = 'lazy';
      zoomBtn.appendChild(img);

      zoomBtn.addEventListener('click', () => {
        openLightbox(imgObj.src, labelText);
      });

      const cap = document.createElement('figcaption');
      cap.className = 'exhibit-caption';
      cap.textContent = `${labelText} (Click image to enlarge)`;

      fig.appendChild(zoomBtn);
      fig.appendChild(cap);
      exhibitsEl.appendChild(fig);
    });
  } else {
    exhibitsEl.style.display = 'none';
  }

  // Render Options Stack
  const orderedOptions = getOrderedOptions(q);
  optionsListEl.innerHTML = '';
  orderedOptions.forEach((opt, idx) => {
    const displayLetter = DISPLAY_LETTERS[idx] || opt.id;
    const isSelected = userSelected.includes(opt.id);
    const isCorrectOpt = q.correct.includes(opt.id);

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'option-card';
    card.setAttribute('aria-pressed', isSelected ? 'true' : 'false');

    if (!revealNow) {
      if (isSelected) {
        card.classList.add('selected');
      }
    } else {
      if (isCorrectOpt) {
        card.classList.add('review-correct-answer');
      } else if (isSelected && !isCorrectOpt) {
        card.classList.add('review-wrong-choice');
      }
    }

    const badge = document.createElement('span');
    badge.className = 'option-letter-badge';
    badge.textContent = displayLetter;

    const body = document.createElement('span');
    body.className = 'option-body';

    const txtSpan = document.createElement('span');
    txtSpan.textContent = opt.text;
    body.appendChild(txtSpan);

    if (opt.image) {
      const optImg = document.createElement('img');
      optImg.src = opt.image;
      optImg.alt = `Option ${displayLetter} exhibit`;
      optImg.className = 'option-inline-img';
      body.appendChild(optImg);
    }

    card.appendChild(badge);
    card.appendChild(body);

    if (revealNow) {
      if (isCorrectOpt) {
        const tag = document.createElement('span');
        tag.className = 'option-status-tag tag-correct';
        tag.textContent = isSelected ? 'Correct ✓' : 'Correct Answer';
        card.appendChild(tag);
      } else if (isSelected) {
        const tag = document.createElement('span');
        tag.className = 'option-status-tag tag-wrong';
        tag.textContent = 'Your Choice ✗';
        card.appendChild(tag);
      }
    }

    card.addEventListener('click', () => {
      handleOptionSelect(q, opt.id);
    });

    optionsListEl.appendChild(card);
  });

  // Render Explanation Box if submitted OR if Instant Answer Mode is triggered
  if (revealNow) {
    const ok = isQuestionCorrect(q);
    const correctDisplay = formatDisplayLetters(q, q.correct);
    explBoxEl.style.display = 'block';
    explBoxEl.className = `explanation-panel ${ok ? 'is-correct' : 'is-wrong'}`;
    explBoxEl.innerHTML = '';

    const header = document.createElement('div');
    header.className = `expl-header ${ok ? 'correct' : 'wrong'}`;
    header.textContent = ok
      ? `Correct (${correctDisplay.join(', ')})`
      : `Incorrect - Official Answer: ${correctDisplay.join(', ')}`;

    explBoxEl.appendChild(header);

    if (q.domain) {
      const domTag = document.createElement('div');
      domTag.className = 'expl-domain-tag';
      domTag.textContent = `Domain: ${q.domain}`;
      explBoxEl.appendChild(domTag);
    }

    const explP = document.createElement('p');
    explP.className = 'expl-text';
    explP.textContent = q.explanation;

    explBoxEl.appendChild(explP);

    if (q.learnMore) {
      const lmDiv = document.createElement('div');
      lmDiv.className = 'expl-learn-more';
      lmDiv.innerHTML = formatLearnMoreLinks(q.learnMore);
      explBoxEl.appendChild(lmDiv);
    }
  } else {
    explBoxEl.style.display = 'none';
    explBoxEl.innerHTML = '';
  }

  // Bottom bar controls
  const isFlagged = state.flaggedIds.has(q.id);
  flagBtn.classList.toggle('is-flagged', isFlagged);
  flagLabel.textContent = isFlagged ? 'Flagged' : 'Flag question';

  prevBtn.disabled = state.currentIndex === 0;
  if (state.currentIndex === state.questions.length - 1) {
    nextLabel.textContent = state.submitted ? 'View Score Report' : 'Finish & Submit';
  } else {
    nextLabel.textContent = 'Next';
  }
}

function handleOptionSelect(q, optionId) {
  const required = q.correct.length;
  const current = [...(state.userAnswers[q.id] || [])];

  if (required === 1) {
    state.userAnswers[q.id] = [optionId];
  } else {
    const existingIdx = current.indexOf(optionId);
    if (existingIdx !== -1) {
      current.splice(existingIdx, 1);
    } else {
      if (current.length >= required) {
        current.shift();
      }
      current.push(optionId);
    }
    state.userAnswers[q.id] = current.sort();
  }

  if (state.submitted && state.recordedAttemptId) {
    recordCurrentAttempt('submitted');
  }

  persistState();
  renderHeaderStatus();
  renderNumberStrip();
  renderCurrentQuestion();
}

function toggleFlagCurrentQuestion() {
  const q = state.questions[state.currentIndex];
  if (!q) return;
  if (state.flaggedIds.has(q.id)) {
    state.flaggedIds.delete(q.id);
  } else {
    state.flaggedIds.add(q.id);
  }
  persistState();
  renderNumberStrip();
  renderCurrentQuestion();
}

function isQuestionCorrect(q) {
  const selected = [...(state.userAnswers[q.id] || [])].sort();
  const target = [...q.correct].sort();
  if (selected.length !== target.length) return false;
  return selected.every((val, i) => val === target[i]);
}

function renderMatrixOverview() {
  const grid = document.getElementById('matrix-grid');
  if (!grid) return;
  grid.innerHTML = '';

  state.questions.forEach((q, idx) => {
    const selected = state.userAnswers[q.id] || [];
    const isAnswered = selected.length > 0;
    const isFlagged = state.flaggedIds.has(q.id);

    if (state.matrixFilter === 'answered' && !isAnswered) return;
    if (state.matrixFilter === 'unanswered' && isAnswered) return;
    if (state.matrixFilter === 'flagged' && !isFlagged) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'matrix-cell tabular-nums';
    if (isAnswered) btn.classList.add('answered');
    if (idx === state.currentIndex) btn.classList.add('current');

    if (shouldRevealQuestion(q)) {
      btn.classList.add(isQuestionCorrect(q) ? 'review-correct' : 'review-wrong');
    }

    const numSpan = document.createElement('span');
    numSpan.textContent = String(idx + 1);

    const subSpan = document.createElement('span');
    subSpan.className = 'matrix-sub';
    subSpan.textContent = isAnswered ? formatDisplayLetters(q, selected).join(',') : '-';

    btn.appendChild(numSpan);
    btn.appendChild(subSpan);

    if (isFlagged) {
      const dot = document.createElement('span');
      dot.className = 'q-flag-dot';
      btn.appendChild(dot);
    }

    btn.addEventListener('click', () => {
      goToQuestion(idx);
    });

    grid.appendChild(btn);
  });

  if (grid.children.length === 0) {
    const emptyMsg = document.createElement('p');
    emptyMsg.className = 'subview-desc';
    emptyMsg.textContent = `No questions match this filter. Select "All (${state.questions.length})" to view every question.`;
    grid.appendChild(emptyMsg);
  }
}

function renderScoreHistorySection() {
  const section = document.createElement('section');
  section.className = 'history-section';
  section.setAttribute('aria-labelledby', 'score-history-heading');

  const history = [...state.scoreHistory].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  const totalAttempts = history.length;

  const header = document.createElement('div');
  header.className = 'history-header';
  header.innerHTML = `
    <div>
      <h2 id="score-history-heading" class="history-title">Score History (${totalAttempts})</h2>
      <p class="subview-desc">Completed and restarted attempts are saved automatically before shuffling or resetting.</p>
    </div>
    ${totalAttempts > 0 ? '<button type="button" class="btn-soft-danger" id="clear-history-btn">Clear History</button>' : ''}
  `;
  section.appendChild(header);

  if (totalAttempts === 0) {
    const emptyMsg = document.createElement('p');
    emptyMsg.className = 'subview-desc';
    emptyMsg.textContent = 'No saved attempts yet. Your score will be saved here automatically when you submit an exam or restart.';
    section.appendChild(emptyMsg);
    return section;
  }

  const bestScorePct = Math.max(...history.map(item => item.totalPct || 0));
  const latestScorePct = history[0]?.totalPct ?? 0;
  const avgScorePct = Math.round(
    history.reduce((sum, item) => sum + (item.totalPct || 0), 0) / totalAttempts
  );
  const passedCount = history.filter(item => item.passed).length;

  const kpis = document.createElement('div');
  kpis.className = 'history-kpis';
  kpis.innerHTML = `
    <div class="history-kpi-card">
      <span class="history-kpi-label">Attempts</span>
      <span class="history-kpi-value tabular-nums">${totalAttempts}</span>
    </div>
    <div class="history-kpi-card">
      <span class="history-kpi-label">Best Score</span>
      <span class="history-kpi-value tabular-nums">${bestScorePct}%</span>
    </div>
    <div class="history-kpi-card">
      <span class="history-kpi-label">Latest Score</span>
      <span class="history-kpi-value tabular-nums">${latestScorePct}%</span>
    </div>
    <div class="history-kpi-card">
      <span class="history-kpi-label">Average / Passed</span>
      <span class="history-kpi-value tabular-nums">${avgScorePct}% (${passedCount}/${totalAttempts})</span>
    </div>
  `;
  section.appendChild(kpis);

  const tableWrap = document.createElement('div');
  tableWrap.className = 'history-table-wrap';

  const table = document.createElement('table');
  table.className = 'history-table';
  table.innerHTML = `
    <thead>
      <tr>
        <th>Attempt</th>
        <th>Date &amp; Time</th>
        <th>Mode</th>
        <th>Score</th>
        <th>Result</th>
        <th>Action</th>
      </tr>
    </thead>
  `;

  const tbody = document.createElement('tbody');
  history.forEach((item, idx) => {
    const tr = document.createElement('tr');

    const tdAttempt = document.createElement('td');
    tdAttempt.className = 'tabular-nums';
    const numStrong = document.createElement('strong');
    numStrong.textContent = `#${item.attemptNumber || (totalAttempts - idx)}`;
    tdAttempt.appendChild(numStrong);

    const tdDate = document.createElement('td');
    tdDate.className = 'tabular-nums';
    tdDate.textContent = formatHistoryTimestamp(item.timestamp);

    const tdMode = document.createElement('td');
    const orderBadge = document.createElement('span');
    orderBadge.className = 'history-mode-badge';
    orderBadge.textContent = item.orderMode === 'shuffled' ? 'Shuffled' : 'Ordered';
    const feedbackBadge = document.createElement('span');
    feedbackBadge.className = 'history-mode-badge neutral';
    feedbackBadge.textContent = item.instantFeedback ? 'Instant Answer' : 'Exam Mode';
    const statusSub = document.createElement('span');
    statusSub.className = 'history-subtext';
    statusSub.textContent = item.submitted ? 'Submitted & Graded' : `Saved on Reset (${item.answered}/${item.total} answered)`;
    tdMode.appendChild(orderBadge);
    tdMode.appendChild(feedbackBadge);
    tdMode.appendChild(statusSub);

    const tdScore = document.createElement('td');
    tdScore.className = 'tabular-nums';
    const scoreStrong = document.createElement('strong');
    scoreStrong.textContent = `${item.correct} / ${item.total} (${item.totalPct}%)`;
    const scoreSub = document.createElement('span');
    scoreSub.className = 'history-subtext';
    scoreSub.textContent = `Wrong: ${item.wrong}${item.unanswered ? ` · Unanswered: ${item.unanswered}` : ''}`;
    tdScore.appendChild(scoreStrong);
    tdScore.appendChild(scoreSub);

    const tdResult = document.createElement('td');
    const resBadge = document.createElement('span');
    resBadge.className = `score-pass-badge ${item.passed ? 'passed' : 'failed'}`;
    resBadge.style.margin = '0';
    resBadge.textContent = item.passed ? 'PASSED' : 'NOT PASSED';
    tdResult.appendChild(resBadge);

    const tdAction = document.createElement('td');
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn-table-delete';
    delBtn.textContent = 'Delete';
    delBtn.setAttribute('aria-label', `Delete attempt ${item.attemptNumber || (totalAttempts - idx)}`);
    delBtn.addEventListener('click', () => deleteHistoryEntry(item.id));
    tdAction.appendChild(delBtn);

    tr.appendChild(tdAttempt);
    tr.appendChild(tdDate);
    tr.appendChild(tdMode);
    tr.appendChild(tdScore);
    tr.appendChild(tdResult);
    tr.appendChild(tdAction);
    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  tableWrap.appendChild(table);
  section.appendChild(tableWrap);

  return section;
}

function renderDomainDiagnosticSection() {
  const domainStats = getDomainStats();
  if (domainStats.length === 0) return null;

  const sorted = [...domainStats].sort((a, b) => {
    const aScore = a.accuracyPct === null ? 999 : a.accuracyPct;
    const bScore = b.accuracyPct === null ? 999 : b.accuracyPct;
    if (aScore !== bScore) return aScore - bScore;
    return b.wrong - a.wrong;
  });

  const weakList = sorted.filter(d => d.status === 'weak' || d.status === 'review');

  const section = document.createElement('section');
  section.className = 'history-section';
  section.setAttribute('aria-labelledby', 'domain-diagnostic-heading');

  const header = document.createElement('div');
  header.className = 'history-header';

  const titleWrap = document.createElement('div');
  const h2 = document.createElement('h2');
  h2.id = 'domain-diagnostic-heading';
  h2.className = 'history-title';
  h2.textContent = 'Domain Diagnostic & Weak-Spot Analysis';

  const desc = document.createElement('p');
  desc.className = 'subview-desc';
  if (weakList.length > 0) {
    desc.textContent = `Priority review areas: ${weakList.map(d => `${d.domain} (${d.accuracyPct}%)`).join(' · ')}`;
  } else if (sorted.some(d => d.completed > 0)) {
    desc.textContent = 'All graded domains are currently >= 80%. Weakest topics will automatically surface at the top.';
  } else {
    desc.textContent = 'Answer questions to automatically surface weak domains across all 16 NSE 4 topics. Results are saved to disk for review.';
  }

  titleWrap.appendChild(h2);
  titleWrap.appendChild(desc);
  header.appendChild(titleWrap);

  if (state.resultsDomainFilter !== 'all') {
    const resetDomBtn = document.createElement('button');
    resetDomBtn.type = 'button';
    resetDomBtn.className = 'btn-soft-blue btn-compact';
    resetDomBtn.textContent = 'Show All Domains';
    resetDomBtn.addEventListener('click', () => {
      state.resultsDomainFilter = 'all';
      renderResultsView();
    });
    header.appendChild(resetDomBtn);
  }

  section.appendChild(header);

  const tableWrap = document.createElement('div');
  tableWrap.className = 'history-table-wrap';
  const table = document.createElement('table');
  table.className = 'history-table';

  const thead = document.createElement('thead');
  thead.innerHTML = `
    <tr>
      <th>Domain / Lesson</th>
      <th>Score</th>
      <th>Accuracy</th>
      <th>Status</th>
      <th>Wrong Questions</th>
      <th>Inspect</th>
    </tr>
  `;
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  sorted.forEach(item => {
    const tr = document.createElement('tr');

    const tdDom = document.createElement('td');
    const domStrong = document.createElement('strong');
    domStrong.textContent = item.domain;
    tdDom.appendChild(domStrong);

    const tdScore = document.createElement('td');
    tdScore.className = 'tabular-nums';
    tdScore.textContent = `${item.correct} / ${item.completed} graded (${item.total} total)`;

    const tdAcc = document.createElement('td');
    tdAcc.className = 'tabular-nums';
    tdAcc.textContent = item.accuracyPct === null ? '-' : `${item.accuracyPct}%`;

    const tdStatus = document.createElement('td');
    const badge = document.createElement('span');
    badge.style.margin = '0';
    if (item.status === 'weak') {
      badge.className = 'score-pass-badge failed';
      badge.textContent = 'WEAK (<60%)';
    } else if (item.status === 'review') {
      badge.className = 'score-pass-badge domain-review';
      badge.textContent = 'NEEDS REVIEW';
    } else if (item.status === 'strong') {
      badge.className = 'score-pass-badge passed';
      badge.textContent = 'STRONG';
    } else {
      badge.className = 'history-mode-badge neutral';
      badge.textContent = 'PENDING';
    }
    tdStatus.appendChild(badge);

    const tdWrong = document.createElement('td');
    tdWrong.className = 'tabular-nums';
    tdWrong.textContent = item.wrongIds.length > 0 ? item.wrongIds.join(', ') : '-';

    const tdAct = document.createElement('td');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = state.resultsDomainFilter === item.domain ? 'btn-solid-blue btn-compact' : 'btn-soft-blue btn-compact';
    btn.textContent = item.wrong > 0 ? `Review Wrong (${item.wrong})` : 'Filter';
    btn.addEventListener('click', () => {
      state.resultsDomainFilter = item.domain;
      state.resultsFilter = item.wrong > 0 ? 'wrong' : 'all';
      renderResultsView();
      document.getElementById('results-heading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    tdAct.appendChild(btn);

    tr.appendChild(tdDom);
    tr.appendChild(tdScore);
    tr.appendChild(tdAcc);
    tr.appendChild(tdStatus);
    tr.appendChild(tdWrong);
    tr.appendChild(tdAct);
    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  tableWrap.appendChild(table);
  section.appendChild(tableWrap);
  return section;
}

function renderResultsView() {
  const container = document.getElementById('results-content');
  if (!container) return;
  container.innerHTML = '';

  const stats = getProgressStats();
  const accuracyPct = stats.completed > 0 ? Math.round((stats.correct / stats.completed) * 100) : 0;
  const totalPct = Math.round((stats.correct / stats.total) * 100);
  const passed = (state.submitted ? totalPct : accuracyPct) >= 70 && stats.completed > 0;

  const summaryHeader = document.createElement('div');
  summaryHeader.className = 'results-summary-banner';
  summaryHeader.innerHTML = `
    <div>
      <span class="score-pass-badge ${passed ? 'passed' : 'failed'}">
        ${state.submitted
          ? (totalPct >= 70 ? `PASSED (${totalPct}% · PASS >= 70%)` : `NOT PASSED (${totalPct}% · TARGET 70%)`)
          : `LIVE PROGRESS: ${stats.completed} GRADED (${accuracyPct}% ACCURACY)`}
      </span>
      <div class="score-big tabular-nums">
        ${stats.correct} Correct &middot; ${stats.wrong} Wrong &middot; ${stats.unanswered} Unanswered
      </div>
      <p class="subview-desc" style="margin-top:6px;">
        Your answers and score history are saved automatically. Restarting or reshuffling saves your current attempt to Score History first.
      </p>
    </div>
    <div class="setting-btn-row">
      <button type="button" class="btn-soft-blue" id="review-in-workspace-btn">Continue at Question ${state.currentIndex + 1}</button>
      ${!state.submitted ? `<button type="button" class="btn-solid-blue" id="res-submit-now-btn">Grade All ${stats.total} Questions</button>` : ''}
      <button type="button" class="btn-solid-blue" id="retake-shuffled-btn">Reshuffle &amp; Restart</button>
      <button type="button" class="btn-soft-blue" id="retake-exam-btn">Restart (Ordered)</button>
    </div>
  `;
  container.appendChild(summaryHeader);
  const diagSection = renderDomainDiagnosticSection();
  if (diagSection) {
    container.appendChild(diagSection);
  }
  container.appendChild(renderScoreHistorySection());

  const domainNotice = state.resultsDomainFilter !== 'all'
    ? ` (Filtered: ${state.resultsDomainFilter})`
    : '';

  const filterBar = document.createElement('div');
  filterBar.className = 'subview-header';
  filterBar.innerHTML = `
    <div>
      <h2 id="results-heading" class="subview-title">Saved Answers &amp; Breakdown${domainNotice}</h2>
      <p class="subview-desc">Click any question below to open it directly in the exam workspace.</p>
    </div>
    <div class="filter-group">
      <button type="button" class="filter-chip ${state.resultsFilter === 'answered' ? 'active' : ''}" data-res-filter="answered">Answered (${stats.answered})</button>
      <button type="button" class="filter-chip ${state.resultsFilter === 'wrong' ? 'active' : ''}" data-res-filter="wrong">Wrong (${stats.wrong})</button>
      <button type="button" class="filter-chip ${state.resultsFilter === 'correct' ? 'active' : ''}" data-res-filter="correct">Correct (${stats.correct})</button>
      <button type="button" class="filter-chip ${state.resultsFilter === 'all' ? 'active' : ''}" data-res-filter="all">All (${stats.total})</button>
    </div>
  `;
  container.appendChild(filterBar);

  const list = document.createElement('div');
  list.className = 'review-cards-list';

  state.questions.forEach((q, idx) => {
    if (state.resultsDomainFilter !== 'all' && (q.domain || 'General') !== state.resultsDomainFilter) return;
    const userSel = state.userAnswers[q.id] || [];
    const hasAnswered = userSel.length >= q.correct.length;
    const ok = hasAnswered && isQuestionCorrect(q);

    if (state.resultsFilter === 'answered' && userSel.length === 0) return;
    if (state.resultsFilter === 'wrong' && (!hasAnswered || ok)) return;
    if (state.resultsFilter === 'correct' && !ok) return;

    const item = document.createElement('article');
    item.className = 'review-item-card';

    const top = document.createElement('div');
    top.className = 'review-item-top';
    const userDisplay = formatDisplayLetters(q, userSel);
    const correctDisplay = formatDisplayLetters(q, q.correct);
    const statusLabel = !hasAnswered
      ? `In Progress / Unanswered | Selected: ${userDisplay.length ? userDisplay.join(', ') : 'None'}`
      : `${ok ? 'Correct' : 'Wrong'} | Your Answer: ${userDisplay.join(', ')} | Official Answer: ${correctDisplay.join(', ')}`;

    top.innerHTML = `
      <strong>Question ${idx + 1} (${getCurrentBank().itemPrefix}${q.number})${q.domain ? ` · ${q.domain}` : ''}</strong>
      <span class="score-pass-badge ${ok ? 'passed' : 'failed'}" style="margin:0;">
        ${statusLabel}
      </span>
    `;

    const pPrompt = document.createElement('div');
    pPrompt.className = 'question-prompt-body';
    pPrompt.style.margin = '0 0 10px';
    renderFormattedPrompt(pPrompt, q.prompt);

    item.appendChild(top);
    item.appendChild(pPrompt);

    if (hasAnswered || state.submitted) {
      const pExpl = document.createElement('p');
      pExpl.className = 'expl-text';
      pExpl.textContent = q.explanation;
      item.appendChild(pExpl);
    }

    const jumpBtn = document.createElement('button');
    jumpBtn.type = 'button';
    jumpBtn.className = 'btn-soft-blue btn-compact';
    jumpBtn.style.marginTop = '12px';
    jumpBtn.textContent = 'Open Question & Exhibit';
    jumpBtn.addEventListener('click', () => goToQuestion(idx));

    item.appendChild(jumpBtn);
    list.appendChild(item);
  });

  if (list.children.length === 0) {
    const emptyP = document.createElement('p');
    emptyP.className = 'subview-desc';
    emptyP.textContent = `No questions in this filter yet. Answer some questions or switch to "All (${stats.total})".`;
    list.appendChild(emptyP);
  }

  container.appendChild(list);

  document.getElementById('review-in-workspace-btn')?.addEventListener('click', () => switchView('exam'));
  document.getElementById('res-submit-now-btn')?.addEventListener('click', () => openSubmitConfirmation());
  document.getElementById('retake-shuffled-btn')?.addEventListener('click', () => requestResetConfirmation(true));
  document.getElementById('retake-exam-btn')?.addEventListener('click', () => requestResetConfirmation(false));
  document.getElementById('clear-history-btn')?.addEventListener('click', () => requestClearHistoryConfirmation());

  container.querySelectorAll('[data-res-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.resultsFilter = btn.dataset.resFilter;
      renderResultsView();
    });
  });
}

function openSubmitConfirmation() {
  if (state.submitted) {
    switchView('results');
    return;
  }

  const stats = getProgressStats();
  const titleEl = document.getElementById('submit-modal-title');
  const summaryEl = document.getElementById('submit-summary-text');
  const confirmBtn = document.getElementById('submit-confirm-btn');

  titleEl.textContent = 'Finish & Grade Exam?';
  summaryEl.textContent = `You have answered ${stats.answered} of ${stats.total} questions (${stats.unanswered} unanswered, ${stats.flagged} flagged). Submitting will reveal answers for all ${stats.total} questions while keeping your saved choices.`;
  confirmBtn.textContent = 'Yes, Submit & View Results';
  confirmBtn.dataset.modalAction = 'submit';

  const modal = document.getElementById('submit-modal');
  modal.style.display = 'flex';
  confirmBtn.focus();
}

function finalizeExamSubmission() {
  state.submitted = true;
  state.resultsFilter = 'all';
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
  recordCurrentAttempt('submitted');
  document.getElementById('submit-modal').style.display = 'none';
  persistState();
  switchView('results');
  renderAll();
}

function openLightbox(src, caption) {
  const modal = document.getElementById('lightbox-modal');
  const img = document.getElementById('lightbox-img');
  const cap = document.getElementById('lightbox-caption');
  img.src = src;
  cap.textContent = caption;
  modal.style.display = 'flex';
  document.getElementById('lightbox-close-btn')?.focus();
}

function closeModals() {
  document.getElementById('lightbox-modal').style.display = 'none';
  document.getElementById('help-modal').style.display = 'none';
  document.getElementById('submit-modal').style.display = 'none';
}

function formatLearnMoreLinks(text) {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return '<strong>Learn more:</strong> ' + escaped.replace(
    /(https?:\/\/[^\s)]+)/g,
    '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
  );
}

function bindEvents() {
  // Question bank switcher (header select & settings buttons)
  document.getElementById('bank-select')?.addEventListener('change', e => {
    switchQuestionBank(e.target.value);
  });

  document.getElementById('select-bank-realistic-btn')?.addEventListener('click', () => {
    switchQuestionBank('realistic76');
  });

  document.getElementById('select-bank-pdf-btn')?.addEventListener('click', () => {
    switchQuestionBank('pdf76');
  });

  // Sidebar navigation
  document.querySelectorAll('.side-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      switchView(btn.dataset.view);
    });
  });

  // Top header Instant Answer mode toggle button
  document.getElementById('toggle-mode-btn')?.addEventListener('click', () => {
    setInstantFeedbackMode(!state.instantFeedback);
  });

  // Top header timer toggle button
  document.getElementById('toggle-timer-btn')?.addEventListener('click', () => {
    setTimerMode(!state.timerEnabled);
  });

  // Strip paging arrows
  document.getElementById('strip-prev-btn')?.addEventListener('click', () => {
    state.stripStartIndex = Math.max(0, state.stripStartIndex - STRIP_PAGE_SIZE);
    renderNumberStrip();
  });

  document.getElementById('strip-next-btn')?.addEventListener('click', () => {
    const maxStart = Math.max(0, state.questions.length - STRIP_PAGE_SIZE);
    state.stripStartIndex = Math.min(maxStart, state.stripStartIndex + STRIP_PAGE_SIZE);
    renderNumberStrip();
  });

  // Bottom bar buttons
  document.getElementById('flag-question-btn')?.addEventListener('click', () => {
    toggleFlagCurrentQuestion();
  });

  document.getElementById('prev-question-btn')?.addEventListener('click', () => {
    if (state.currentIndex > 0) {
      goToQuestion(state.currentIndex - 1);
    }
  });

  document.getElementById('next-question-btn')?.addEventListener('click', () => {
    if (state.currentIndex < state.questions.length - 1) {
      goToQuestion(state.currentIndex + 1);
    } else if (state.submitted) {
      switchView('results');
    } else {
      openSubmitConfirmation();
    }
  });

  // Submit buttons
  document.getElementById('top-submit-btn')?.addEventListener('click', () => {
    openSubmitConfirmation();
  });

  document.getElementById('quick-submit-btn')?.addEventListener('click', () => {
    switchView('results');
  });

  document.getElementById('submit-confirm-btn')?.addEventListener('click', e => {
    const action = e.currentTarget.dataset.modalAction;
    if (action === 'reset') {
      resetExamSession(state.pendingResetShuffle);
    } else if (action === 'clear-history') {
      clearScoreHistory();
    } else {
      finalizeExamSubmission();
    }
  });

  document.getElementById('submit-cancel-btn')?.addEventListener('click', closeModals);
  document.getElementById('submit-return-btn')?.addEventListener('click', closeModals);

  // Help & Lightbox modals
  document.getElementById('open-help-btn')?.addEventListener('click', () => {
    document.getElementById('help-modal').style.display = 'flex';
    document.getElementById('help-close-btn')?.focus();
  });

  document.getElementById('help-close-btn')?.addEventListener('click', closeModals);
  document.getElementById('lightbox-close-btn')?.addEventListener('click', closeModals);

  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) closeModals();
    });
  });

  // Overview matrix filter chips
  document.querySelectorAll('[data-matrix-filter]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-matrix-filter]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      state.matrixFilter = chip.dataset.matrixFilter;
      renderMatrixOverview();
    });
  });

  // Settings actions: Answer reveal mode
  document.getElementById('set-exam-mode-btn')?.addEventListener('click', () => {
    setInstantFeedbackMode(false);
    switchView('exam');
  });

  document.getElementById('set-practice-mode-btn')?.addEventListener('click', () => {
    setInstantFeedbackMode(true);
    switchView('exam');
  });

  // Settings actions: Timer presets
  document.querySelectorAll('[data-timer-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const mins = Number(btn.dataset.timerPreset);
      if (mins === 0) {
        setTimerMode(false);
      } else {
        setTimerMode(true, mins);
      }
      switchView('exam');
    });
  });

  document.getElementById('restart-ordered-btn')?.addEventListener('click', () => {
    requestResetConfirmation(false);
  });

  document.getElementById('restart-shuffled-btn')?.addEventListener('click', () => {
    requestResetConfirmation(true);
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeModals();
      return;
    }

    const modalOpen = Array.from(document.querySelectorAll('.modal-backdrop')).some(
      m => m.style.display !== 'none'
    );
    if (modalOpen || state.view !== 'exam') return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;

    const q = state.questions[state.currentIndex];
    if (!q) return;

    const orderedOptions = getOrderedOptions(q);
    const keyUpper = e.key.toUpperCase();
    if (['A', 'B', 'C', 'D', 'E'].includes(keyUpper)) {
      const idx = DISPLAY_LETTERS.indexOf(keyUpper);
      if (orderedOptions[idx]) {
        e.preventDefault();
        handleOptionSelect(q, orderedOptions[idx].id);
      }
    } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      if (orderedOptions[idx]) {
        e.preventDefault();
        handleOptionSelect(q, orderedOptions[idx].id);
      }
    } else if (e.key === 'ArrowRight' || keyUpper === 'N') {
      if (state.currentIndex < state.questions.length - 1) {
        e.preventDefault();
        goToQuestion(state.currentIndex + 1);
      }
    } else if (e.key === 'ArrowLeft' || keyUpper === 'P') {
      if (state.currentIndex > 0) {
        e.preventDefault();
        goToQuestion(state.currentIndex - 1);
      }
    } else if (keyUpper === 'F') {
      e.preventDefault();
      toggleFlagCurrentQuestion();
    }
  });
}
