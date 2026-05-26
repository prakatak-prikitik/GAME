const baseSymbols = [
  "🍎","🍌","🍇","🍒",
  "🍉","🥝","🍍","🍑"
];

let symbols = [];

let first = null;
let second = null;

let lock = false;

let moves = 0;
let time = 0;

let timer;

let paused = false;

/* AUDIO */
const flipSound =
  new Audio("flip.mp3");

const winSound =
  new Audio("win.mp3");

const startSound =
  new Audio("start.mp3");

/* BACKGROUND MUSIC */
const bgMusic =
  new Audio("bgmusic.mp3");

bgMusic.loop = true;
bgMusic.volume = 0.5;

/* SHOW LEVEL */
function showLevel() {

  document.getElementById("levelScreen")
    .style.display = "flex";
}

/* SET LEVEL */
function setLevel(level) {

  if (level === "easy") {
    symbols = baseSymbols.slice(0,4);
  }

  if (level === "medium") {
    symbols = baseSymbols.slice(0,6);
  }

  if (level === "hard") {
    symbols = baseSymbols;
  }

  document.getElementById("levelScreen")
    .style.display = "none";

  goToGame();
}

/* READY */
function goToGame() {

  startSound.play().catch(()=>{});

  bgMusic.play().catch(()=>{});

  const ready =
    document.getElementById("readyText");

  ready.classList.add("show-ready");

  ready.innerText =
    "ARE YOU READY?";

  setTimeout(() => {
    ready.innerText = "3";
  }, 1500);

  setTimeout(() => {
    ready.innerText = "2";
  }, 2500);

  setTimeout(() => {
    ready.innerText = "1";
  }, 3500);

  setTimeout(() => {
    ready.innerText = "GO!";
  }, 4500);

  setTimeout(() => {

    ready.classList.remove(
      "show-ready"
    );

    document.getElementById(
      "gameScreen"
    ).classList.add("show-game");

    startGame();

  }, 5500);
}

/* START GAME */
function startGame() {

  const game =
    document.getElementById("game");

  game.innerHTML = "";

  first = null;
  second = null;

  lock = false;

  moves = 0;
  time = 0;

  paused = false;

  document.getElementById("time")
    .textContent = 0;

  document.getElementById("moves")
    .textContent = 0;

  document.getElementById("pauseBtn")
    .innerHTML = "⏸️ Pause";

  document.getElementById("pauseOverlay")
    .classList.remove("show-pause");

  let cards =
    [...symbols, ...symbols]
      .sort(() => 0.5 - Math.random());

  cards.forEach(sym => {

    const card =
      document.createElement("div");

    card.classList.add("card");

    card.innerHTML = `
      <div class="inner">
        <div class="front">?</div>
        <div class="back">${sym}</div>
      </div>
    `;

    card.dataset.symbol = sym;

    card.addEventListener(
      "click",
      flip
    );

    game.appendChild(card);
  });

  clearInterval(timer);

  timer = setInterval(() => {

    time++;

    document.getElementById("time")
      .textContent = time;

  }, 1000);
}

/* FLIP */
function flip() {

  if (paused) return;

  if (lock || this === first)
    return;

  flipSound.currentTime = 0;

  flipSound.play().catch(()=>{});

  this.classList.add("flipped");

  if (!first) {

    first = this;

    return;
  }

  second = this;

  moves++;

  document.getElementById("moves")
    .textContent = moves;

  if (
    first.dataset.symbol ===
    second.dataset.symbol
  ) {

    first.removeEventListener(
      "click",
      flip
    );

    second.removeEventListener(
      "click",
      flip
    );

    reset();

    checkWin();

  } else {

    lock = true;

    setTimeout(() => {

      first.classList.remove(
        "flipped"
      );

      second.classList.remove(
        "flipped"
      );

      reset();

    }, 800);
  }
}

/* RESET */
function reset() {

  first = null;
  second = null;

  lock = false;
}

/* WIN */
function checkWin() {

  const all =
    document.querySelectorAll(".card");

  if (
    document.querySelectorAll(".flipped")
      .length === all.length
  ) {

    clearInterval(timer);

    bgMusic.pause();

    winSound.play().catch(()=>{});

    document.getElementById("winText")
      .classList.add("show-win");
  }
}

/* PLAY AGAIN */
function playAgain() {

  document.getElementById("winText")
    .classList.remove("show-win");

  bgMusic.currentTime = 0;

  bgMusic.play().catch(()=>{});

  startGame();
}

/* HOME */function goHome() {
  clearInterval(timer);
  bgMusic.pause();
  bgMusic.currentTime = 0;

  document.getElementById("winText")
    .classList.remove("show-win");

  document.getElementById("gameScreen")
    .classList.remove("show-game");

  // Tambahkan baris ini untuk balik ke halaman utama
  window.location.href = "../../index.html";
}


/* OPEN PAUSE */
function togglePause() {

  paused = true;

  clearInterval(timer);

  bgMusic.pause();

  document.getElementById("pauseOverlay")
    .classList.add("show-pause");
}

/* RESUME GAME */
function resumeGame() {

  paused = false;

  bgMusic.play().catch(()=>{});

  document.getElementById("pauseOverlay")
    .classList.remove("show-pause");

  clearInterval(timer);

  timer = setInterval(() => {

    time++;

    document.getElementById("time")
      .textContent = time;

  }, 1000);
}