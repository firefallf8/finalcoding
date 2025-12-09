// Game state
let gameState = "idle"; // "idle" | "countdown" | "playing" | "finished"
let score = 0;
let gameInterval = null;
let countdownInterval = null;
let timeLeft = 30; // seconds

// DOM references
const scoreDisplay = document.getElementById("score-display");
const timeDisplay = document.getElementById("time-display");
const countdownEl = document.getElementById("countdown");
const clickButton = document.getElementById("click-button");
const buttonLabel = document.getElementById("button-label");
const resultEl = document.getElementById("result");
const restartButton = document.getElementById("restart-button");
const confettiContainer = document.getElementById("confetti-container");
const roachImage = document.getElementById("roach-image");

// Two roach images
const ROACH_NORMAL = "images/roach_1.png";
const ROACH_SQUISHED = "images/roach_2.png";

// squish sound
const squishSound = new Audio("images/squish.mp3");

// ===== Game functions =====
function resetGameUI() {
  gameState = "idle";
  score = 0;
  timeLeft = 30;

  scoreDisplay.textContent = "Clicks: 0";
  timeDisplay.textContent = "Time: 30.0";

  countdownEl.classList.add("hidden");
  resultEl.classList.add("hidden");
  restartButton.classList.add("hidden");

  buttonLabel.textContent = "Start";

  clearInterval(gameInterval);
  clearInterval(countdownInterval);

  clearConfetti();

  // Reset roach image to normal

  roachImage.src = ROACH_NORMAL;
  roachImage.classList.add("roach-normal");
  roachImage.classList.remove("roach-squished");

  clickButton.classList.remove("pulse");
}

function startCountdown() {
  gameState = "countdown";
  let count = 3;

  countdownEl.textContent = count;
  countdownEl.classList.remove("hidden");
  resultEl.classList.add("hidden");
  restartButton.classList.add("hidden");

  scoreDisplay.textContent = "Clicks: 0";
  timeDisplay.textContent = "Time: 30.0";

  buttonLabel.textContent = ""; // hide text during countdown

  countdownInterval = setInterval(() => {
    count -= 1;
    if (count > 0) {
      countdownEl.textContent = count;
    } else {
      countdownEl.textContent = "Go!";
      clearInterval(countdownInterval);

      // Small delay before starting the game to prepare player
      setTimeout(() => {
        countdownEl.classList.add("hidden");
        startGame();
      }, 800);
    }
  }, 1000);
}

function startGame() {
  gameState = "playing";
  score = 0;
  const startTime = Date.now();

  roachImage.src = ROACH_NORMAL;
  buttonLabel.textContent = "Click!";

  clickButton.classList.add("pulse");

  gameInterval = setInterval(() => {
    const elapsed = (Date.now() - startTime) / 1000;
    timeLeft = Math.max(0, 30 - elapsed);
    timeDisplay.textContent = `Time: ${timeLeft.toFixed(1)}`;

    if (timeLeft <= 0) {
      endGame();
    }
  }, 100);
}

function endGame() {
  gameState = "finished";
  clearInterval(gameInterval);
  timeDisplay.textContent = "Time: 0.0";
  buttonLabel.textContent = "Done";

  clickButton.classList.remove("pulse");

  // change to squished roach image at the end
  roachImage.src = ROACH_SQUISHED;
  roachImage.classList.remove("roach-normal");
  roachImage.classList.add("roach-squished");
  resultEl.textContent = `You got ${score} clicks in 30 seconds!`;
  resultEl.classList.remove("hidden");
  restartButton.classList.remove("hidden");

  launchConfetti();
}

// Confetti 
function launchConfetti() {
  clearConfetti();
  const colors = ["#d7263d", "#2e7d32", "#ffca28", "#ffffff", "#8d6e63"];
  const pieces = 90;

  for (let i = 0; i < pieces; i++) {
    const conf = document.createElement("div");
    conf.classList.add("confetti");

    const left = Math.random() * 100; // vw
    const delay = Math.random() * 2; // s
    const duration = 3 + Math.random() * 2; // s
    const size = 6 + Math.random() * 8;

    conf.style.left = left + "vw";
    conf.style.width = size + "px";
    conf.style.height = size * 0.4 + "px";
    conf.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];
    conf.style.animationDelay = delay + "s";
    conf.style.animationDuration = duration + "s";

    confettiContainer.appendChild(conf);
  }

  setTimeout(clearConfetti, 6000);
}

function clearConfetti() {
  while (confettiContainer.firstChild) {
    confettiContainer.removeChild(confettiContainer.firstChild);
  }
}

// ===== Event listeners =====

clickButton.addEventListener("click", () => {
  if (gameState === "idle") {
    // Start the game flow
    startCountdown();
  } else if (gameState === "playing") {
    // Count clicks during play
    score += 1;
    scoreDisplay.textContent = `Clicks: ${score}`;

    // Play squish sound
    try {
      squishSound.currentTime = 0; // rewind so that fast clicks still squish
      squishSound.play();
    } catch (e) {
    }
    // Shake the roach clicks
    roachImage.classList.remove("shake");
    void roachImage.offsetWidth;
    roachImage.classList.add("shake");

    // shake  
    $(clickButton)
      .addClass("pressed")
      .delay(80)
      .queue(function (next) {
        $(this).removeClass("pressed");
        next();
      });
  }
  // Ignore clicks during countdown and whan finished
});

restartButton.addEventListener("click", () => {
  resetGameUI();
});

// Small jQuery hover effect on title
$(document).ready(function () {
  $("#game-title").on("mouseenter", function () {
    $(this).css("textShadow", "0 0 8px rgba(255,255,255,0.9)");
  });

  $("#game-title").on("mouseleave", function () {
    $(this).css("textShadow", "0 0 4px rgba(255,255,255,0.5)");
  });
});

// Initialize
resetGameUI();
