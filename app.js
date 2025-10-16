// Simple quiz app (vanilla JS). QUESTIONS array can be edited to add/remove questions.
// The script sends a POST to save_score.php with JSON: {username, score, total, details}
// Ensure save_score.php is correctly configured to accept POST requests.

const QUESTIONS = [
  {
    q: "Which of these is the strongest practice for account security?",
    options: ["Use the same password on all sites", "Use a unique long password + password manager", "Share passwords with friends", "Use your pet's name as password"],
    correct: 1
  },
  {
    q: "What does two-factor authentication (2FA) do?",
    options: ["Sends an email once a year", "Requires a second verification step beyond password", "Makes passwords shorter", "Backs up your photos"],
    correct: 1
  },
  {
    q: "Which action is a common sign of phishing?",
    options: ["A well-known company domain", "Spelling mistakes and urgent request to click a link", "Personalised profile greeting", "Secure HTTPS padlock"],
    correct: 1
  },
  {
    q: "What should you check when allowing third-party apps access to your social account?",
    options: ["Permissions requested and whether they make sense", "The app's color scheme", "Number of likes of the app", "How many friends use it"],
    correct: 0
  },
  {
    q: "Which setting reduces who can see your posts?",
    options: ["Making your account public", "Turning off notifications", "Setting privacy to 'Friends only' or similar", "Decreasing font size"],
    correct: 2
  },
  {
    q: "If you lose access to your account, what is a recommended recovery practice?",
    options: ["Ignore it", "Use account recovery options and keep recovery contacts updated", "Create multiple accounts with same email", "Post about it publicly"],
    correct: 1
  }
];

let current = 0;
let score = 0;
let answers = [];

const startBtn = document.getElementById('start-btn');
const quizEl = document.getElementById('quiz');
const introEl = document.getElementById('quiz-intro');
const questionText = document.getElementById('question-text');
const answersEl = document.getElementById('answers');
const nextBtn = document.getElementById('next-btn');
const progressEl = document.getElementById('progress');
const resultsEl = document.getElementById('results');
const scoreText = document.getElementById('score-text');
const adviceEl = document.getElementById('advice');
const retryBtn = document.getElementById('retry-btn');
const usernameInput = document.getElementById('username');

startBtn.addEventListener('click', () => {
  introEl.classList.add('hidden');
  quizEl.classList.remove('hidden');
  current = 0; score = 0; answers = [];
  showQuestion();
});

function showQuestion(){
  const q = QUESTIONS[current];
  progressEl.textContent = `Question ${current+1} of ${QUESTIONS.length}`;
  questionText.textContent = q.q;
  answersEl.innerHTML = '';
  q.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'answer';
    btn.type = 'button';
    btn.textContent = opt;
    btn.addEventListener('click', () => selectAnswer(idx, btn));
    answersEl.appendChild(btn);
  });
  nextBtn.disabled = true;
}

function selectAnswer(idx, btn){
  // deselect others
  Array.from(answersEl.children).forEach(c=>c.classList.remove('selected'));
  btn.classList.add('selected');
  nextBtn.disabled = false;
  answers[current] = idx;
}

nextBtn.addEventListener('click', () => {
  // evaluate current answer
  const selected = answers[current];
  if (selected === QUESTIONS[current].correct) score++;
  current++;
  if (current < QUESTIONS.length) {
    showQuestion();
    nextBtn.disabled = true;
  } else {
    finishQuiz();
  }
});

function finishQuiz(){
  quizEl.classList.add('hidden');
  resultsEl.classList.remove('hidden');
  const percentage = Math.round((score / QUESTIONS.length) * 100);
  scoreText.textContent = `You scored ${score} out of ${QUESTIONS.length} (${percentage}%)`;
  adviceEl.innerHTML = generateAdvice(percentage);
  // attempt to save score to backend
  const payload = {
    username: usernameInput.value || null,
    score: score,
    total: QUESTIONS.length,
    percentage: percentage,
    details: answers
  };
  saveScore(payload);
}

function generateAdvice(percentage){
  if (percentage >= 80) return "Great job — you have strong awareness. Keep using 2FA and unique passwords.";
  if (percentage >= 50) return "Not bad. Review password hygiene and phishing signs to improve further.";
  return "You may be at risk. Review basics like unique passwords, 2FA, and how to spot phishing attempts.";
}

retryBtn.addEventListener('click', () => {
  resultsEl.classList.add('hidden');
  introEl.classList.remove('hidden');
});

// POST result to save_score.php
function saveScore(payload){
  fetch('save_score.php', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(payload)
  }).then(r => r.json())
    .then(res => {
      console.log('save response', res);
      if (res && res.success) {
        // optionally show saved id or message
        const p = document.createElement('p');
        p.textContent = 'Score saved (ID: ' + res.id + ')';
        resultsEl.appendChild(p);
      } else {
        console.warn('Could not save score', res);
      }
    })
    .catch(err => {
      console.warn('Error saving score', err);
    });
}
