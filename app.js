console.log("Trig Master loaded");

// Stable IDs: a question's ID is its index in QUESTIONS, so Wrong Only
// always retests the exact questions that were answered wrong.
const ALL_QUESTIONS = QUESTIONS.map((q, i) => ({ ...q, id: i }));

// Dark mode (persisted)
const darkToggle = document.getElementById('darkToggle');
const ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
const ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
function applyDark(on) {
  document.body.classList.toggle('dark', on);
  darkToggle.innerHTML = on ? ICON_SUN : ICON_MOON;
  const meta = document.getElementById('themeColor');
  if (meta) meta.setAttribute('content', on ? '#0b1220' : '#f5f7fa');
}
try { applyDark(localStorage.getItem('trigDark') === '1'); } catch (e) {}
darkToggle.onclick = () => {
  const on = !document.body.classList.contains('dark');
  applyDark(on);
  try { localStorage.setItem('trigDark', on ? '1' : '0'); } catch (e) {}
};

// Anti-cheat: Formula Book locks during an active quiz/exam attempt.
let attemptActive = false;
const formulasTab = document.getElementById('formulasTab');
function setFormulasLocked(locked) {
  attemptActive = locked;
  if (!formulasTab) return;
  formulasTab.disabled = locked;
  formulasTab.setAttribute('aria-disabled', locked ? 'true' : 'false');
  formulasTab.title = locked ? 'Locked during an attempt — finish or quit first' : '';
  formulasTab.textContent = locked ? 'Formula Book (locked)' : 'Formula Book';
}

// Tab switching
document.querySelectorAll('.tabBtn').forEach(btn => {
  btn.onclick = () => {
    if (attemptActive && btn.dataset.tab === 'formulas') {
      showToast('Formula Book locked — finish or quit first');
      return;
    }
    document.querySelectorAll('.tabBtn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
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

// Render formulas
const formulasDiv = document.getElementById('formulas');
Object.keys(FORMULAS).forEach(group => {
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = `
    <div class="card-header">${group.replaceAll('_', ' ').toUpperCase()} <svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></div>
    <div class="card-content">
      ${FORMULAS[group].map(f => `<div class="formula">${f}</div>`).join('')}
    </div>
  `;
  card.querySelector('.card-header').onclick = () => card.classList.toggle('open');
  card.querySelectorAll('.formula').forEach(f => {
    f.onclick = async () => {
      showToast(await copyText(f.textContent) ? 'Copied!' : 'Copy failed');
    };
  });
  formulasDiv.appendChild(card);
});

// Quiz logic
let currentQ = 0, score = 0, questions = [], answers = [];
let timer = null, timeLeft = 600, examMode = false, finished = false;

const quizMenu = document.getElementById('quizMenu');
const examOptions = document.getElementById('examOptions');
const quizArea = document.getElementById('quizArea');
const resultArea = document.getElementById('resultArea');
const questionBox = document.getElementById('questionBox');
const optionsBox = document.getElementById('optionsBox');
const timerDiv = document.getElementById('timer');
const progressDiv = document.getElementById('progress');
const submitBtn = document.getElementById('submitBtn');
const reviewBox = document.getElementById('reviewBox');

const shuffle = arr => [...arr].sort(() => 0.5 - Math.random());

document.getElementById('startQuiz').onclick = () => startQuiz(10, false);
document.getElementById('wrongOnly').onclick = () => startWrongOnly();
document.getElementById('quickExam').onclick = () => startExam(20, 600, null);
document.getElementById('mixedExam').onclick = () => startExam(12, 900, 'mixed');

function startQuiz(n, isExam, onlyGroup) {
  examMode = isExam;
  // Filter first, then slice, so the count matches the label.
  let pool = ALL_QUESTIONS;
  if (onlyGroup) pool = pool.filter(q => q.group === onlyGroup);
  else if (!isExam) pool = pool.filter(q => q.group !== 'mixed');
  questions = shuffle(pool).slice(0, Math.min(n, pool.length));
  initQuiz();
}

function startExam(n, secs, onlyGroup) {
  timeLeft = secs;
  startQuiz(n, true, onlyGroup);
}

function startWrongOnly() {
  try {
    const wrong = JSON.parse(localStorage.getItem('wrongQs') || '[]');
    questions = shuffle(ALL_QUESTIONS.filter(q => wrong.includes(q.id))).slice(0, 10);
    if (questions.length === 0) return alert('No wrong questions yet!');
    examMode = false;
    initQuiz();
  } catch (e) { alert('Storage error'); }
}

function renderTimer() {
  const t = Math.max(0, timeLeft);
  timerDiv.textContent = `${Math.floor(t / 60)}:${(t % 60).toString().padStart(2, '0')}`;
  timerDiv.classList.toggle('danger', examMode && t < 120);
}

function initQuiz() {
  setFormulasLocked(true);
  currentQ = 0; score = 0; answers = []; finished = false;
  clearInterval(timer);
  quizMenu.style.display = 'none';
  examOptions.style.display = 'none';
  resultArea.style.display = 'none';
  quizArea.style.display = 'block';
  timerDiv.style.display = examMode ? 'block' : 'none';
  renderTimer();
  if (examMode) startTimer();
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
  progressDiv.textContent = `Q ${currentQ + 1}/${questions.length}`;
  questionBox.textContent = q.q;
  optionsBox.innerHTML = q.options.map((opt, i) =>
    `<button type="button" class="optionBtn" data-i="${i}">${opt}</button>`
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
  const ans = parseInt(submitBtn.dataset.ans);
  if (isNaN(ans)) return alert('Select an option');

  const q = questions[currentQ];
  const correct = q.ans === ans;
  answers.push({ q, ans, correct });
  if (correct) score++;
  try {
    let wrong = JSON.parse(localStorage.getItem('wrongQs') || '[]');
    if (correct) wrong = wrong.filter(id => id !== q.id);
    else if (!wrong.includes(q.id)) wrong.push(q.id);
    localStorage.setItem('wrongQs', JSON.stringify(wrong));
  } catch (e) {}

  currentQ++;
  if (currentQ >= questions.length) submitQuiz();
  else showQuestion();
};

function submitQuiz() {
  if (finished) return;
  finished = true;
  setFormulasLocked(false);
  clearInterval(timer);
  quizArea.style.display = 'none';
  resultArea.style.display = 'block';

  const total = questions.length;
  const pct = total ? Math.round((score / total) * 100) : 0;
  document.getElementById('scoreText').textContent = `Score: ${score}/${total} (${pct}%)`;

  // Review: every question, your answer, the correct answer, hint if any
  reviewBox.innerHTML = '<h3>Review</h3>' + answers.map((a, i) => `
    <div class="reviewItem ${a.correct ? 'right' : 'wrong'}">
      <p><strong>${i + 1}. ${a.q.q}</strong> ${a.correct ? '(correct)' : '(wrong)'}</p>
      <p>Your answer: ${a.q.options[a.ans]}</p>
      ${a.correct ? '' : `<p>Correct: ${a.q.options[a.q.ans]}</p>`}
      ${a.q.hint ? `<p class="hint">Hint: ${a.q.hint}</p>` : ''}
    </div>`).join('');

  try {
    const pb = JSON.parse(localStorage.getItem('pb') || '{}');
    const key = examMode ? 'exam' : 'quiz';
    // Compare by percentage so different quiz lengths are fair.
    if (!pb[key] || typeof pb[key].pct !== 'number' || pct > pb[key].pct) {
      pb[key] = { score, total, pct, date: new Date().toLocaleDateString() };
      localStorage.setItem('pb', JSON.stringify(pb));
    }
    const b = pb[key];
    document.getElementById('pbText').textContent =
      `PB: ${b.score}/${b.total} (${b.pct}%) on ${b.date}`;
  } catch (e) {}
}

document.getElementById('quitBtn').onclick = () => {
  // Quitting abandons the attempt: no score, no PB, formulas unlock.
  finished = true;
  setFormulasLocked(false);
  clearInterval(timer);
  quizArea.style.display = 'none';
  resultArea.style.display = 'none';
  quizMenu.style.display = 'block';
  examOptions.style.display = 'block';
  timerDiv.classList.remove('danger');
  showToast('Attempt quit — Formula Book unlocked');
};

document.getElementById('restartBtn').onclick = () => {
  setFormulasLocked(false);
  clearInterval(timer);
  resultArea.style.display = 'none';
  quizArea.style.display = 'none';
  quizMenu.style.display = 'block';
  examOptions.style.display = 'block';
  timerDiv.classList.remove('danger');
};

// Toast
function showToast(msg) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1000);
}
