const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusDisplay = document.getElementById('status-display');
const restartBtn = document.getElementById('btn-restart');

let gameActive = true;
let currentPlayer = "X";
let gameState = ["", "", "", "", "", "", "", "", ""];

/* AUDIO SYSTEMS */
// Mengambil file audio dari folder memory karena di folder tic_tac tidak ada file mp3
const clickSound = new Audio('../memory/flip.mp3'); 
const winSound = new Audio('../memory/win.mp3');     

const winningConditions = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], 
  [0, 3, 6], [1, 4, 7], [2, 5, 8], 
  [0, 4, 8], [2, 4, 6]             
];

// Keluar dari folder 'tic_tac' dan folder 'games' untuk menuju index.html utama
function backToHub() {
  window.location.href = '../../index.html';
}

function handleCellClick(e) {
  const clickedCell = e.target;
  const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

  if (gameState[clickedCellIndex] !== "" || !gameActive) return;

  clickSound.currentTime = 0;
  clickSound.play().catch(err => console.log(err));

  gameState[clickedCellIndex] = currentPlayer;
  clickedCell.textContent = currentPlayer;
  clickedCell.classList.add(currentPlayer.toLowerCase());

  handleResultValidation();
}

function handleResultValidation() {
  let roundWon = false;
  let winningPattern = [];

  for (let i = 0; i < winningConditions.length; i++) {
    const winCondition = winningConditions[i];
    let a = gameState[winCondition[0]];
    let b = gameState[winCondition[1]];
    let c = gameState[winCondition[2]];

    if (a === '' || b === '' || c === '') continue;
    
    if (a === b && b === c) {
      roundWon = true;
      winningPattern = winCondition;
      break;
    }
  }

  if (roundWon) {
    winSound.currentTime = 0;
    winSound.play().catch(err => console.log(err));

    statusDisplay.innerHTML = `Pemain <span class="player-${currentPlayer.toLowerCase()}">${currentPlayer}</span> MENANG! 🎉`;
    winningPattern.forEach(index => cells[index].classList.add('win-cell'));
    gameActive = false;
    return;
  }

  let roundDraw = !gameState.includes("");
  if (roundDraw) {
    winSound.currentTime = 0;
    winSound.play().catch(err => console.log(err));

    statusDisplay.innerHTML = `<span style="color: #ffbb00;">Game SERI! 🤝</span>`;
    gameActive = false;
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusDisplay.innerHTML = `Giliran Pemain <span class="player-${currentPlayer.toLowerCase()}">${currentPlayer}</span>`;
}

function restartGame() {
  gameActive = true;
  currentPlayer = "X";
  gameState = ["", "", "", "", "", "", "", "", ""];
  statusDisplay.innerHTML = `Giliran Pemain <span class="player-x">X</span>`;
  
  cells.forEach(cell => {
    cell.textContent = "";
    cell.className = "cell"; 
  });
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
restartBtn.addEventListener('click', restartGame);