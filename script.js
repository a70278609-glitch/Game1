const board = document.getElementById("gameBoard");
const timerEl = document.getElementById("timer");
const attemptsEl = document.getElementById("attempts");
const bestScoreEl = document.getElementById("bestScore");
const winScreen = document.getElementById("winScreen");
const winText = document.getElementById("winText");

const difficultySelect = document.getElementById("difficulty");
const restartBtn = document.getElementById("restartBtn");

const emojisEasy = ["🍕","🚗","🐶","🎮","⚽","🎧","🌙","🔥"];
const emojisHard = [...emojisEasy, "🍎","🚀","🎲","📱"];

let firstCard = null;
let secondCard = null;
let lock = false;

let attempts = 0;
let matched = 0;

let timer = 0;
let interval = null;
let started = false;

function gridSize() {
  return difficultySelect.value === "easy" ? 4 : 6;
}

function emojis() {
  return difficultySelect.value === "easy" ? emojisEasy : emojisHard;
}

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function startGame() {
  board.innerHTML = "";
  clearInterval(interval);

  const size = gridSize();
  const total = size * 4;

  const selected = shuffle(emojis()).slice(0, total / 2);
  const cards = shuffle([...selected, ...selected]);

  board.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

  attempts = 0;
  matched = 0;
  timer = 0;
  started = false;

  updateUI();

  cards.forEach(emoji => {
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <div class="card-inner">
        <div class="card-face front">❓</div>
        <div class="card-face back">${emoji}</div>
      </div>
    `;

    card.addEventListener("click", () => flip(card, emoji));
    board.appendChild(card);
  });

  loadBest();
}

function startTimer() {
  interval = setInterval(() => {
    timer++;
    timerEl.textContent = timer;
  }, 1000);
}

function flip(card, emoji) {
  if (lock || card.classList.contains("flip")) return;

  if (!started) {
    started = true;
    startTimer();
  }

  card.classList.add("flip");

  if (!firstCard) {
    firstCard = { card, emoji };
    return;
  }

  secondCard = { card, emoji };
  attempts++;
  updateUI();

  check();
}

function check() {
  lock = true;

  if (firstCard.emoji === secondCard.emoji) {
    matched++;

    reset();

    if (matched === emojis().length / 2) {
      endGame();
    }

  } else {
    setTimeout(() => {
      firstCard.card.classList.remove("flip");
      secondCard.card.classList.remove("flip");
      reset();
    }, 800);
  }
}

function reset() {
  firstCard = null;
  secondCard = null;
  lock = false;
}

function updateUI() {
  attemptsEl.textContent = attempts;
  timerEl.textContent = timer;
}

function endGame() {
  clearInterval(interval);

  const key = "best_" + difficultySelect.value;
  const best = localStorage.getItem(key);

  if (!best || timer < best) {
    localStorage.setItem(key, timer);
  }

  winText.textContent = `Temps: ${timer}s | Tentatives: ${attempts}`;
  winScreen.classList.remove("hidden");

  loadBest();
}

function loadBest() {
  const key = "best_" + difficultySelect.value;
  const best = localStorage.getItem(key);
  bestScoreEl.textContent = best ? best + "s" : "--";
}

function restartGame() {
  winScreen.classList.add("hidden");
  startGame();
}

restartBtn.addEventListener("click", restartGame);
difficultySelect.addEventListener("change", startGame);

window.restartGame = restartGame;

startGame();