console.log("Trig Master loaded");

// Dark mode
const darkToggle = document.getElementById('darkToggle');
darkToggle.onclick = () => {
  document.body.classList.toggle('dark');
  darkToggle.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
};

// Tab switching
document.querySelectorAll('.tabBtn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.tabBtn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  };
});

// Render formulas
const formulasDiv = document.getElementById('formulas');
Object.keys(FORMULAS).forEach(group => {
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = `
    <div class="card-header">${group.replace('_',' ').toUpperCase()} ▼</div>
    <div class="card-content">
      ${FORMULAS[group].map(f => `<div class="formula">${f}</div>`).join('')}
    </div>
  `;
  card.querySelector('.card-header').onclick = () => card.classList.toggle('open');
  card.querySelectorAll('.formula').forEach(f => {
    f.onclick = () => {
      navigator.clipboard.writeText(f.textContent);
      showToast('Copied!');
    };
  });
  formulasDiv.appendChild(card);
});

// Quiz logic
let currentQ = 0, score = 0, questions = [], timer = null, timeLeft = 600;
let examMode = false;

const quizMenu = document.getElementById('quizMenu');
const quizArea = document.getElementById('quizArea');
const resultArea = document.getElementById('resultArea');
const questionBox = document.getElementById('questionBox');
const optionsBox = document.getElementById('optionsBox');
const timerDiv = document.getElementById('timer');
const progressDiv = document.getElementById('progress');
const submitBtn = document.getElementById('submitBtn');
const nextBtn = document.getElementById('nextBtn');

document.getElementById('startQuiz').onclick = () => startQuiz(10, false);
document.getElementById('wrongOnly').onclick = () => startWrongOnly();
document.getElementById('quickExam').onclick = () => startExam(20, 600);
document.getElementById('mixedExam').onclick = () => startExam(12, 900);

function startQuiz(n, isExam) {
  examMode = isExam;
  questions = [...QUESTIONS].sort(() => 0.5 - Math.random()).slice(0, n);
  if (!isExam) questions = questions.filter(q => q.group !== 'mixed');
  initQuiz();
}

function startExam(n, secs) {
  timeLeft = secs;
  startQuiz(n, true);
}

function startWrongOnly() {
  try {
    const wrong = JSON.parse(localStorage.getItem('wrongQs') || '[]');
    questions = QUESTIONS.filter((q,i) => wrong.includes(i)).slice(0, 10);
    if (questions.length === 0) return alert('No wrong questions yet!');
    initQuiz();
  } catch(e) { alert('Storage error'); }
}

function initQuiz() {
  currentQ = 0; score = 0;
  quizMenu.style.display = 'none';
  resultArea.style.display = 'none';
  quizArea.style.display = 'block';
  if (examMode) startTimer();
  showQuestion();
}

function startTimer() {
  clearInterval(timer);
  timer = setInterval(() => {
    timeLeft--;
    const mins = Math.floor(timeLeft/60);
    const secs = timeLeft%60;
    timerDiv.textContent = `${mins}:${secs.toString().padStart(2,'0')}`;
    if (timeLeft < 120) timerDiv.classList.add('danger');
    if (timeLeft <= 0) submitQuiz();
  }, 1000);
}

function showQuestion() {
  const q = questions[currentQ];
  progressDiv.textContent = `Q ${currentQ+1}/${questions.length}`;
  questionBox.textContent = q.q;
  optionsBox.innerHTML = q.options.map((opt,i) => 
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
  const ans = parseInt(submitBtn.dataset.ans);
  if (isNaN(ans)) return alert('Select an option');
  
  const correct = questions[currentQ].ans === ans;
  if (correct) score++;
  else {
    try {
      const wrong = JSON.parse(localStorage.getItem('wrongQs') || '[]');
      if (!wrong.includes(currentQ)) wrong.push(currentQ);
      localStorage.setItem('wrongQs', JSON.stringify(wrong));
    } catch(e) {}
  }
  
  currentQ++;
  if (currentQ >= questions.length) submitQuiz();
  else showQuestion();
  submitBtn.dataset.ans = '';
};

function submitQuiz() {
  clearInterval(timer);
  quizArea.style.display = 'none';
  resultArea.style.display = 'block';
  
  document.getElementById('scoreText').textContent = `Score: ${score}/${questions.length}`;
  
  try {
    const pb = JSON.parse(localStorage.getItem('pb') || '{}');
    const key = examMode ? 'exam' : 'quiz';
    if (!pb[key] || score > pb[key].score) {
      pb[key] = {score, date: new Date().toLocaleDateString()};
      localStorage.setItem('pb', JSON.stringify(pb));
    }
    document.getElementById('pbText').textContent = `PB: ${pb[key].score}/${questions.length} on ${pb[key].date}`;
  } catch(e) {}
}

document.getElementById('restartBtn').onclick = () => {
  resultArea.style.display = 'none';
  quizMenu.style.display = 'block';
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