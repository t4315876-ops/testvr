// app.js

const questions = [
  {
    q: "Chi fu il primo imperatore di Roma?",
    answers: ["Giulio Cesare", "Augusto", "Nerone"],
    correct: 1 // index 1 (Augusto)
  },
  {
    q: "In che anno e' stata fondata Roma?",
    answers: ["476 d.C.", "1492 d.C.", "753 a.C."],
    correct: 2 // index 2 (753 a.C.)
  },
  {
    q: "Quale struttura era usata per i gladiatori?",
    answers: ["Il Pantheon", "Il Foro Romano", "Il Colosseo"],
    correct: 2 // index 2 (Il Colosseo)
  }
];

let currentQuestion = 0;
let score = 0;
let timeLeft = 180; // 3 minutes
let timerInterval;

// Wait for DOM
document.addEventListener("DOMContentLoaded", () => {
  const startBtn = document.getElementById("start-btn");
  const uiOverlay = document.getElementById("ui-overlay");
  
  startBtn.addEventListener("click", () => {
    uiOverlay.classList.add("hidden");
    startQuiz();
  });
});

// A-Frame Component for Quiz Logic
AFRAME.registerComponent('quiz-logic', {
  init: function () {
    this.quizContainer = document.getElementById('quiz-container');
    this.resultContainer = document.getElementById('result-container');
    this.questionText = document.getElementById('question-text');
    this.answersContainer = document.getElementById('answers-container');
    this.timerText = document.getElementById('timer-text');
    this.scoreText = document.getElementById('score-text');
    this.restartBtn = document.getElementById('restart-btn');

    // Bind methods
    this.handleAnswerClick = this.handleAnswerClick.bind(this);
    
    // Setup restart
    this.restartBtn.addEventListener('click', () => {
      this.resultContainer.setAttribute('visible', 'false');
      startQuiz();
    });

    // Expose methods globally for app to call
    window.quizApp = this;
  },

  showQuestion: function (index) {
    if (index >= questions.length) {
      endQuiz();
      return;
    }

    const qData = questions[index];
    this.questionText.setAttribute('value', qData.q);
    
    // Clear previous answers
    while (this.answersContainer.firstChild) {
      this.answersContainer.removeChild(this.answersContainer.firstChild);
    }

    // Create answer buttons
    const yOffsets = [0.3, -0.2, -0.7]; // Positions for 3 answers
    
    qData.answers.forEach((ans, i) => {
      const btn = document.createElement('a-entity');
      btn.setAttribute('class', 'clickable answer-btn');
      btn.setAttribute('position', `0 ${yOffsets[i]} 0`);
      btn.setAttribute('geometry', 'primitive: plane; width: 2.8; height: 0.4');
      btn.setAttribute('material', 'color: #333333; shader: flat');
      
      // Text
      const text = document.createElement('a-text');
      text.setAttribute('value', ans);
      text.setAttribute('align', 'center');
      text.setAttribute('position', '0 0 0.01');
      text.setAttribute('color', '#ffffff');
      text.setAttribute('width', '3');
      text.setAttribute('font', 'mozillavr');
      
      btn.appendChild(text);

      // Interactions
      btn.addEventListener('mouseenter', () => {
        btn.setAttribute('material', 'color: #555555');
      });
      btn.addEventListener('mouseleave', () => {
        btn.setAttribute('material', 'color: #333333');
      });
      
      btn.addEventListener('click', () => {
        this.handleAnswerClick(i, qData.correct);
      });

      this.answersContainer.appendChild(btn);
    });
    
    this.updateScore();
  },

  handleAnswerClick: function (selectedIndex, correctIndex) {
    if (selectedIndex === correctIndex) {
      score++;
    }
    currentQuestion++;
    this.showQuestion(currentQuestion);
  },

  updateScore: function() {
    this.scoreText.setAttribute('value', `Punteggio: ${score}/3`);
  },

  updateTimer: function() {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    const formatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    this.timerText.setAttribute('value', `Tempo: ${formatted}`);
  },
  
  showResult: function() {
    this.quizContainer.setAttribute('visible', 'false');
    this.resultContainer.setAttribute('visible', 'true');
    
    const resultScore = document.getElementById('result-score');
    resultScore.setAttribute('value', `Hai risposto a ${score} su 3 domande.\nTempo rimanente: ${this.timerText.getAttribute('value').replace('Tempo: ', '')}`);
  }
});

function startQuiz() {
  currentQuestion = 0;
  score = 0;
  timeLeft = 180;
  
  if (window.quizApp) {
    window.quizApp.quizContainer.setAttribute('visible', 'true');
    window.quizApp.resultContainer.setAttribute('visible', 'false');
    window.quizApp.showQuestion(currentQuestion);
    window.quizApp.updateTimer();
    
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      timeLeft--;
      window.quizApp.updateTimer();
      
      if (timeLeft <= 0) {
        endQuiz();
      }
    }, 1000);
  }
}

function endQuiz() {
  clearInterval(timerInterval);
  if (window.quizApp) {
    window.quizApp.showResult();
  }
}
