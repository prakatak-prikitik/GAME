const menuMusic =
  document.getElementById(
    "menuMusic"
  );

menuMusic.volume = 0.5;

window.addEventListener(
  "click",
  () => {

    menuMusic.play()
      .catch(()=>{});

  },
  { once:true }
);

function playMemory() {

  location.href =
    "games/memory/memory.html";
}

function playRacing() {

  location.href =
    "games/racing/racing.html";
}

function playTicTacToe() {

  location.href =
    "games/tic_tac/tic.html";
}

function playPuzzle() {

  location.href =
    "games/puzzle/puzzle.html";
}

function playDevil() {

  location.href =
    "games/devil/devil.html";
}