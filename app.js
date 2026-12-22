(() => {
'use strict';

// Stable IDs: a question's ID is its index in QUESTIONS, so Wrong Only
// always retests the exact questions that were answered wrong.
const ALL_QUESTIONS = QUESTIONS.map((q, i) => ({ ...q, id: i }));
const GROUP_NAMES = {
  pythagorean: 'Pythagorean',
  a_plus_b: 'A ± B',
  two_three_a: '2A / 3A',
  c_plus_d: 'C + D',
  product: 'Product'
};
const $ = id => document.getElementById(id);
const shuffle = arr => { // Fisher-Yates: sort-by-random is biased
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// ---- Validated localStorage (never trust stored shapes) ----
function storeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (e) { return fallback; }
}
function storeSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
}
// Wrong list: array of unique integer question IDs in range.
function loadWrong() {
  const raw = storeGet('wrongQs', []);
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter(id =>
    Number.isInteger(id) && id >= 0 && id < ALL_QUESTIONS.length))];
}
// Spaced repetition meta: {id: {count, due(epoch ms)}} — validated/clamped.
function loadWrongMeta() {
  const raw = storeGet('wrongMeta', {});
  const out = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [k, v] of Object.entries(raw)) {
      const id = Number(k);
      if (Number.isInteger(id) && id >= 0 && id < ALL_QUESTIONS.length &&
          v && typeof v === 'object') {
        out[id] = {
          count: clamp(Number.isInteger(v.count) ? v.count : 1, 1, 99),
          due: Number.isFinite(v.due) ? v.due : 0
        };
      }
    }
  }
  return out;
}
const SR_DAYS = [1, 3, 7, 14, 30]; // interval grows with wrong count
function markWrong(id) {
  const wrong = loadWrong();
  if (!wrong.includes(id)) wrong.push(id);
  storeSet('wrongQs', wrong);
  const meta = loadWrongMeta();
  const count = (meta[id] ? meta[id].count : 0) + 1;
  const days = SR_DAYS[Math.min(count - 1, SR_DAYS.length - 1)];
  meta[id] = { count, due: Date.now() + days * 86400000 };
  storeSet('wrongMeta', meta);
}
function markRight(id) {
  storeSet('wrongQs', loadWrong().filter(x => x !== id));
  const meta = loadWrongMeta();
  delete meta[id];
  storeSet('wrongMeta', meta);
}
// PB: reject anything impossible (pct outside 0-100, score > total, ...).
function validPBEntry(b) {
  return b && typeof b === 'object' &&
    Number.isInteger(b.score) && Number.isInteger(b.total) &&
    b.total > 0 && b.score >= 0 && b.score <= b.total &&
    Number.isFinite(b.pct) && b.pct >= 0 && b.pct <= 100 &&
    b.pct === Math.round((b.score / b.total) * 100) &&
    typeof b.date === 'string' && b.date.length > 0 && b.date.length <= 32;
}
function loadPB() {
  const raw = storeGet('pb', {});
  const out = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const key of ['quiz', 'exam']) {
      if (validPBEntry(raw[key])) out[key] = raw[key];
    }
  }
  return out;
}
// Attempt history + daily streak, validated.
function loadHistory() {
  const raw = storeGet('trigHistory', []);
  if (!Array.isArray(raw)) return [];
  return raw.filter(h => h && typeof h === 'object' &&
    typeof h.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(h.date) &&
    Number.isFinite(h.pct) && h.pct >= 0 && h.pct <= 100).slice(-30);
}
const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function loadStreak() {
  const raw = storeGet('trigStreak', null);
  if (raw && typeof raw === 'object' &&
      typeof raw.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.last) &&
      Number.isInteger(raw.count) && raw.count >= 0 && raw.count <= 3650) return raw;
  return { last: '', count: 0 };
}
function recordAttempt(pct) {
  const history = loadHistory();
  history.push({ date: dayKey(), pct });
  storeSet('trigHistory', history.slice(-30));
  const streak = loadStreak();
  const today = dayKey();
  const yesterday = dayKey(new Date(Date.now() - 86400000));
  if (streak.last === today) { /* already counted today */ }
  else if (streak.last === yesterday) { streak.count += 1; streak.last = today; }
  else { streak.count = 1; streak.last = today; }
  storeSet('trigStreak', streak);
  return streak;
}

// ---- Dark mode (persisted) ----
const darkToggle = $('darkToggle');
const ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
const ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
function applyDark(on) {
  document.body.classList.toggle('dark', on);
  darkToggle.innerHTML = on ? ICON_SUN : ICON_MOON;
  darkToggle.setAttribute('aria-pressed', on ? 'true' : 'false');
  const meta = $('themeColor');
  if (meta) meta.setAttribute('content', on ? '#0b1220' : '#f5f7fa');
  // Android bridge (no-op in a browser): match status/nav bars to theme.
  try { if (window.AndroidTheme) window.AndroidTheme.setDark(on); } catch (e) {}
}
try { applyDark(localStorage.getItem('trigDark') === '1'); } catch (e) {}
darkToggle.onclick = () => {
  const on = !document.body.classList.contains('dark');
  applyDark(on);
  try { localStorage.setItem('trigDark', on ? '1' : '0'); } catch (e) {}
};

// ---- Anti-cheat lock: Formulas + Flashcards lock during an attempt,
// and their DOM is cleared so answers can't be read from the page. ----
let attemptActive = false;
const LOCK_ICON = ' <svg class="lockIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
const svgIcon = paths =>
  '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
const ICON_BOOK = svgIcon('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>');
const ICON_CARDS = svgIcon('<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 6V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-2"/>');
const ICON_FLAME = svgIcon('<path d="M12 22c4 0 7-2.9 7-7 0-3-2-5.5-3.5-7C14 6.5 13 5 13 2c-3 2-5 4.5-5 7-1-.5-1.7-1.3-2-2.5C5.4 8 5 9.9 5 12c0 5 3 10 7 10z"/>');
const ICON_CHECK = svgIcon('<path d="M20 6 9 17l-5-5"/>');
const ICON_X = svgIcon('<path d="M18 6 6 18M6 6l12 12"/>');
const ICON_COPY = svgIcon('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>');
const lockedTabs = [
  { btn: $('formulasTab'), label: 'Formulas', icon: ICON_BOOK },
  { btn: $('flashTab'), label: 'Flashcards', icon: ICON_CARDS }
];
function setLocked(locked) {
  attemptActive = locked;
  for (const { btn, label, icon } of lockedTabs) {
    if (!btn) continue;
    btn.disabled = locked;
    btn.setAttribute('aria-disabled', locked ? 'true' : 'false');
    btn.title = locked ? 'Locked during an attempt — finish or quit first' : '';
    btn.innerHTML = icon + '<span>' + label + '</span>' + (locked ? LOCK_ICON : '');
  }
  if (locked) {
    // Wipe formula/flashcard/review content from the DOM for the attempt.
    $('formulas').innerHTML = '';
    $('reviewBox').innerHTML = '';
    $('flashText').textContent = '';
    $('flashGroup').textContent = '';
  } else {
    renderFormulas();
    renderFlash();
  }
}

// Tab switching
document.querySelectorAll('.tabBtn').forEach(btn => {
  btn.onclick = () => {
    if (attemptActive && btn.dataset.tab !== 'practice') {
      showToast('Locked — finish or quit first');
      return;
    }
    document.querySelectorAll('.tabBtn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    $(btn.dataset.tab).classList.add('active');
  };
});

// Clipboard with fallback; toast only tells the truth
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e2) { return false; }
  }
}

// ---- Formula Book (real buttons: keyboard accessible) ----
function renderFormulas() {
  const formulasDiv = $('formulas');
  formulasDiv.innerHTML = '';
  Object.keys(FORMULAS).forEach(group => {
    const card = document.createElement('div');
    card.className = 'card';
    const header = document.createElement('button');
    header.type = 'button';
    header.className = 'card-header';
    header.setAttribute('aria-expanded', 'false');
    header.innerHTML = `<span>${GROUP_NAMES[group] || group.replaceAll('_', ' ')}</span>` +
      '<svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    header.onclick = () => {
      const open = card.classList.toggle('open');
      header.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    const content = document.createElement('div');
    content.className = 'card-content';
    FORMULAS[group].forEach(f => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'formula';
      row.innerHTML = '<span class="formulaText"></span>' + ICON_COPY;
      row.querySelector('.formulaText').textContent = f;
      row.title = 'Tap to copy';
      row.onclick = async () =>
        showToast(await copyText(f) ? 'Copied!' : 'Copy failed');
      content.appendChild(row);
    });
    card.append(header, content);
    formulasDiv.appendChild(card);
  });
}

// ---- Flashcards: front = left side, tap to flip to the full formula ----
let flashDeck = [], flashIdx = 0, flashFlipped = false;
function buildDeck() {
  flashDeck = [];
  for (const [group, list] of Object.entries(FORMULAS)) {
    for (const f of list) {
      const eq = f.indexOf('=');
      flashDeck.push({
        group: GROUP_NAMES[group] || group,
        front: eq > 0 ? f.slice(0, eq).trim() + ' = ?' : f,
        back: f
      });
    }
  }
}
function renderFlash() {
  if (!flashDeck.length) buildDeck();
  const card = flashDeck[flashIdx];
  $('flashProgress').textContent = `Card ${flashIdx + 1}/${flashDeck.length}`;
  $('flashGroup').textContent = card.group;
  $('flashText').textContent = flashFlipped ? card.back : card.front;
  $('flashHint').textContent = flashFlipped ? 'Tap to hide' : 'Tap to reveal';
  $('flashCard').setAttribute('aria-label',
    `Flashcard ${flashIdx + 1} of ${flashDeck.length}: ` +
    (flashFlipped ? card.back : card.front) + '. Tap to flip.');
}
$('flashCard').onclick = () => {
  flashFlipped = !flashFlipped;
  const card = $('flashCard');
  card.classList.remove('flipping'); void card.offsetWidth; card.classList.add('flipping');
  renderFlash();
};
$('flashNext').onclick = () => {
  flashIdx = (flashIdx + 1) % flashDeck.length; flashFlipped = false; renderFlash();
};
$('flashPrev').onclick = () => {
  flashIdx = (flashIdx - 1 + flashDeck.length) % flashDeck.length;
  flashFlipped = false; renderFlash();
};
$('flashShuffle').onclick = () => {
  flashDeck = shuffle(flashDeck); flashIdx = 0; flashFlipped = false; renderFlash();
};

// ---- Home stats: streak + last-7 attempt bars + Wrong Only count ----
function renderHome() {
  const streak = loadStreak();
  const history = loadHistory().slice(-7);
  const wrong = loadWrong();
  const meta = loadWrongMeta();
  const due = wrong.filter(id => !meta[id] || meta[id].due <= Date.now()).length;
  $('wrongOnly').innerHTML = svgIcon('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>') +
    `<span>Wrong Only (${wrong.length})` + (wrong.length && due ? ` · ${due} due` : '') + '</span>';
  const bars = history.map((h, i) =>
    `<div class="barWrap" title="${h.date}: ${h.pct}%">` +
    `<div class="bar" style="height:${Math.max(4, h.pct)}%;animation-delay:${i * 60}ms"></div>` +
    `<span>${h.pct}%</span></div>`).join('');
  $('homeStats').innerHTML =
    `<p class="streakText">${ICON_FLAME}<span>Day streak: <strong>${streak.count}</strong></span></p>` +
    (history.length
      ? `<div class="bars" aria-label="Last ${history.length} attempt scores">${bars}</div>`
      : '<p class="mutedText">Finish an attempt to start your streak.</p>');
}

// ---- Quiz logic ----
let currentQ = 0, score = 0, questions = [], answers = [];
let timer = null, timeLeft = 600, finished = false;
let mode = 'quiz'; // 'quiz' | 'exam' | 'wrong' — Wrong Only never touches PB

const quizMenu = $('quizMenu'), examOptions = $('examOptions'),
  quizArea = $('quizArea'), resultArea = $('resultArea'),
  questionBox = $('questionBox'), optionsBox = $('optionsBox'),
  timerDiv = $('timer'), progressDiv = $('progress'),
  submitBtn = $('submitBtn'), reviewBox = $('reviewBox');

$('startQuiz').onclick = () => startQuiz(10, 'quiz', null);
$('wrongOnly').onclick = () => startWrongOnly();
$('quickExam').onclick = () => startExam(20, 600, null);
$('mixedExam').onclick = () => startExam(12, 900, 'mixed');

function startQuiz(n, quizMode, onlyGroup) {
  mode = quizMode;
  // Filter first, then slice, so the count matches the label.
  let pool = ALL_QUESTIONS;
  if (onlyGroup) pool = pool.filter(q => q.group === onlyGroup);
  else if (quizMode === 'quiz') pool = pool.filter(q => q.group !== 'mixed');
  questions = shuffle(pool).slice(0, Math.min(n, pool.length));
  initQuiz();
}
function startExam(n, secs, onlyGroup) {
  timeLeft = secs;
  startQuiz(n, 'exam', onlyGroup);
}
function startWrongOnly() {
  const wrong = loadWrong();
  if (wrong.length === 0) return alert('No wrong questions yet!');
  const meta = loadWrongMeta();
  // Spaced repetition order: due first, then most-often-wrong first.
  const now = Date.now();
  const ordered = [...wrong].sort((a, b) => {
    const ma = meta[a] || { count: 1, due: 0 };
    const mb = meta[b] || { count: 1, due: 0 };
    const dueDiff = (mb.due <= now) - (ma.due <= now);
    return dueDiff !== 0 ? dueDiff : mb.count - ma.count;
  });
  questions = ordered.slice(0, 10).map(id => ALL_QUESTIONS[id]);
  mode = 'wrong';
  initQuiz();
}

function renderTimer() {
  const t = Math.max(0, timeLeft);
  timerDiv.textContent = `${Math.floor(t / 60)}:${(t % 60).toString().padStart(2, '0')}`;
  timerDiv.classList.toggle('danger', mode === 'exam' && t < 120);
}

function initQuiz() {
  setLocked(true); // also clears formulas/flashcards/review from the DOM
  currentQ = 0; score = 0; answers = []; finished = false;
  clearInterval(timer);
  quizMenu.style.display = 'none';
  examOptions.style.display = 'none';
  $('homeStats').style.display = 'none';
  resultArea.style.display = 'none';
  quizArea.style.display = 'block';
  timerDiv.style.display = mode === 'exam' ? 'block' : 'none';
  renderTimer();
  if (mode === 'exam') startTimer();
  showQuestion();
}
function startTimer() {
  clearInterval(timer);
  renderTimer();
  timer = setInterval(() => {
    timeLeft--;
    renderTimer();
    if (timeLeft <= 0) submitQuiz();
  }, 1000);
}

function showQuestion() {
  const q = questions[currentQ];
  submitBtn.dataset.ans = '';
  submitBtn.innerHTML = '<span>' + (currentQ === questions.length - 1 ? 'Finish' : 'Next') + '</span>' +
    svgIcon('<path d="m9 6 6 6-6 6"/>');
  quizArea.classList.remove('questionIn'); void quizArea.offsetWidth;
  quizArea.classList.add('questionIn');
  progressDiv.textContent = `Q ${currentQ + 1}/${questions.length}`;
  const pct = Math.round((currentQ / questions.length) * 100);
  $('progressFill').style.width = pct + '%';
  $('progressBar').setAttribute('aria-valuenow', String(pct));
  questionBox.textContent = q.q;
  optionsBox.innerHTML = q.options.map((opt, i) =>
    `<button type="button" class="optionBtn" data-i="${i}" style="animation-delay:${i * 50}ms"><span class="optLetter">${'ABCD'[i] || i + 1}</span><span>${opt}</span></button>`
  ).join('');
  optionsBox.querySelectorAll('.optionBtn').forEach(btn => {
    btn.onclick = () => {
      optionsBox.querySelectorAll('.optionBtn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      submitBtn.dataset.ans = btn.dataset.i;
    };
  });
}

submitBtn.onclick = () => {
  if (finished) return;
  const ans = parseInt(submitBtn.dataset.ans, 10);
  if (isNaN(ans)) return alert('Select an option');
  const q = questions[currentQ];
  const correct = q.ans === ans;
  answers.push({ q, ans, correct });
  if (correct) { score++; markRight(q.id); } else markWrong(q.id);
  currentQ++;
  if (currentQ >= questions.length) submitQuiz();
  else showQuestion();
};

function submitQuiz() {
  if (finished) return;
  finished = true;
  clearInterval(timer);
  // Timeout: every unanswered question joins the review (and Wrong Only).
  for (let i = answers.length; i < questions.length; i++) {
    answers.push({ q: questions[i], ans: null, correct: false });
    markWrong(questions[i].id);
  }
  const total = questions.length;
  const pct = total ? Math.round((score / total) * 100) : 0;
  $('scoreText').textContent = `Score: ${score}/${total} (${pct}%)`;
  reviewBox.innerHTML = '<h3>Review</h3>' + answers.map((a, i) => `
    <div class="reviewItem ${a.correct ? 'right' : 'wrong'}" style="animation-delay:${Math.min(i, 10) * 50}ms">
      <span class="reviewIcon">${a.correct ? ICON_CHECK : ICON_X}</span>
      <p><strong>${i + 1}. ${a.q.q}</strong> ${a.correct ? '(correct)' : a.ans === null ? '(not answered)' : '(wrong)'}</p>
      <p>Your answer: ${a.ans === null ? 'Not answered' : a.q.options[a.ans]}</p>
      ${a.correct ? '' : `<p>Correct: ${a.q.options[a.q.ans]}</p>`}
      ${a.q.hint ? `<p class="hint">Hint: ${a.q.hint}</p>` : ''}
    </div>`).join('');

  recordAttempt(pct);
  if (mode === 'wrong') {
    // Wrong Only is repair practice — it must not pollute the quiz PB.
    $('pbText').textContent = 'Wrong Only does not count toward your PB.';
  } else {
    const pb = loadPB();
    const key = mode; // 'quiz' or 'exam'
    // Compare by percentage so different quiz lengths are fair.
    if (!pb[key] || pct > pb[key].pct) {
      pb[key] = { score, total, pct, date: new Date().toLocaleDateString() };
      storeSet('pb', pb);
    }
    const b = pb[key];
    $('pbText').textContent = `PB: ${b.score}/${b.total} (${b.pct}%) on ${b.date}`;
  }

  quizArea.style.display = 'none';
  resultArea.style.display = 'block';
  setLocked(false); // re-renders formulas + flashcards
  renderHome();
}

function backToMenu() {
  finished = true;
  clearInterval(timer);
  quizArea.style.display = 'none';
  resultArea.style.display = 'none';
  quizMenu.style.display = 'block';
  examOptions.style.display = 'block';
  $('homeStats').style.display = 'block';
  timerDiv.classList.remove('danger');
  setLocked(false);
  renderHome();
}
$('quitBtn').onclick = () => {
  if (!confirm('Quit this attempt? Your score will not be saved.')) return;
  backToMenu();
  showToast('Attempt quit — Formulas unlocked');
};
$('restartBtn').onclick = backToMenu;

// Toast
let toastTimer = null;
function showToast(msg) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1200);
}

// Initial render
renderFormulas();
buildDeck();
renderFlash();
renderHome();
})();
