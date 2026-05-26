const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;

let gameRunning = false;
let isPaused = false;
let score = 0, bestScore = +localStorage.getItem('turbodash_best') || 0;
let lives = 3, level = 1;
let frameCount = 0;
let keys = {};

const ROAD_LEFT = 80, ROAD_RIGHT = 400;
const ROAD_W = ROAD_RIGHT - ROAD_LEFT;

let player = {
  x: W/2, y: H - 120,
  w: 36, h: 60,
  color: '#ff2244',
  invincible: 0,
  turbo: false,
};

let enemies = [];
let enemySpawnRate = 90;
let particles = [];
let baseSpeed = 4;
let currentSpeed = baseSpeed;

const scoreEl = document.getElementById('score-display');
const levelEl = document.getElementById('level-display');
const bestEl  = document.getElementById('best-display');
const speedBar = document.getElementById('speed-bar');
const levelFlash = document.getElementById('level-flash');
const hearts = [document.getElementById('h1'), document.getElementById('h2'), document.getElementById('h3')];

bestEl.textContent = bestScore;

/* AUDIO SYSTEMS */
const startSound = new Audio('start_game.mp3');     // Lagu khusus di Menu Utama (Home)
const carSound = new Audio('car.mp3');       // Lagu khusus saat Mobil Balapan Jalan
const crashSound = new Audio('crash.mp3');       // Efek suara pendek pas tabrakan
const gameOverSound = new Audio('game_over.mp3');     // Lagu khusus pas kalah (Game Over)

// Atur loop musik agar terus mengulang
startSound.loop = true;
startSound.volume = 0.5;

carSound.loop = true;
carSound.volume = 0.4;

// Fungsi baru khusus untuk kembali ke halaman utama Ultimate Game Hub
function backToHub() {
  gameRunning = false;
  isPaused = false;
  
  // Matikan semua suara saat keluar ke hub utama
  startSound.pause();
  carSound.pause();
  gameOverSound.pause();
  
  ctx.clearRect(0, 0, W, H);
  window.location.href = '../../index.html'; 
}

function showStart() {
  document.getElementById('start-screen').classList.remove('hidden');
  document.getElementById('gameover-screen').classList.add('hidden');
  document.getElementById('pause-screen').classList.add('hidden');
  gameRunning = false;
  isPaused = false;
  ctx.clearRect(0, 0, W, H);

  // === 1. MUSIK PAS DI HOME ===
  carSound.pause();        // Pastikan lagu balapan mati
  gameOverSound.pause();   // Pastikan lagu game over mati
  
  startSound.currentTime = 0;
  startSound.play().catch(e => console.log("Menunggu interaksi user untuk musik Home:", e));
}

function startGame() {
  document.getElementById('start-screen').classList.add('hidden');
  document.getElementById('gameover-screen').classList.add('hidden');
  document.getElementById('pause-screen').classList.add('hidden');
  
  // === 2. MUSIK PAS PERMAINAN DIMULAI ===
  startSound.pause();      // Matikan musik Home agar tidak tabrakan!
  
  carSound.currentTime = 0;
  carSound.play().catch(e => console.log(e)); // Nyalakan musik mobil jalan
  
  score = 0; lives = 3; level = 1; frameCount = 0;
  baseSpeed = 4; currentSpeed = baseSpeed;
  enemySpawnRate = 90;
  enemies = []; particles = [];
  player.x = W/2; player.y = H - 120;
  player.invincible = 0;
  
  updateHUD();
  hearts.forEach(h => h.classList.remove('lost'));
  
  gameRunning = true;
  isPaused = false;
  requestAnimationFrame(loop);
}

function togglePause() {
  if (!gameRunning) return; 

  if (!isPaused) {
    isPaused = true;
    carSound.pause(); // Pause musik mobil saat game di-pause
    document.getElementById('pause-screen').classList.remove('hidden');
  } else {
    resumeGame();
  }
}

function resumeGame() {
  isPaused = false;
  carSound.play().catch(e => console.log(e)); // Lanjutkan musik mobil saat resume permainan
  document.getElementById('pause-screen').classList.add('hidden');
  requestAnimationFrame(loop);
}

function gameOver() {
  gameRunning = false;
  
  // === 3. MUSIK PAS KALAH ===
  carSound.pause(); // Matikan musik mobil jalan agar tidak tabrakan!
  
  gameOverSound.currentTime = 0;
  gameOverSound.play().catch(e => console.log(e)); // Putar lagu khusus Game Over

  if (score > bestScore) { bestScore = score; localStorage.setItem('turbodash_best', bestScore); }
  document.getElementById('final-score').textContent = score;
  document.getElementById('best-score-go').textContent = bestScore;
  document.getElementById('gameover-screen').classList.remove('hidden');
}

function updateHUD() {
  scoreEl.textContent = score;
  levelEl.textContent = level;
  bestEl.textContent = bestScore;
  speedBar.style.height = Math.min(100, (currentSpeed / 10) * 100) + '%';
}

window.addEventListener('keydown', e => { 
  keys[e.key] = true; 
  if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
    togglePause();
  }
});

window.addEventListener('keyup', e => { keys[e.key] = false; });

let touchStartX = null;
canvas.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; });
canvas.addEventListener('touchmove', e => {
  if (isPaused || !gameRunning) return;
  e.preventDefault();
  const dx = e.touches[0].clientX - touchStartX;
  player.x = Math.max(ROAD_LEFT + player.w/2, Math.min(ROAD_RIGHT - player.w/2, player.x + dx * 0.3));
  touchStartX = e.touches[0].clientX;
}, {passive: false});

const enemyColors = ['#00eeff','#ff9900','#aa00ff','#00ff88','#ff66aa'];

function spawnEnemy() {
  const margin = 24;
  const x = ROAD_LEFT + margin + Math.random() * (ROAD_W - margin*2);
  enemies.push({
    x, y: -70, w: 34, h: 58,
    color: enemyColors[Math.floor(Math.random() * enemyColors.length)],
    speed: currentSpeed * (0.5 + Math.random() * 0.7),
  });
}

function spawnExplosion(x, y) {
  for (let i = 0; i < 24; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = 2 + Math.random() * 5;
    particles.push({
      x, y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      life: 1,
      decay: 0.03 + Math.random() * 0.04,
      size: 3 + Math.random() * 6,
      color: Math.random() < 0.5 ? '#ff2244' : '#ffdd00',
    });
  }
}

function drawRoad() {
  ctx.fillStyle = '#0a2a0a';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1a1c22';
  ctx.fillRect(ROAD_LEFT, 0, ROAD_W, H);

  const glowL = ctx.createLinearGradient(ROAD_LEFT - 20, 0, ROAD_LEFT + 20, 0);
  glowL.addColorStop(0, 'transparent');
  glowL.addColorStop(1, 'rgba(255,34,68,0.15)');
  ctx.fillStyle = glowL;
  ctx.fillRect(ROAD_LEFT - 20, 0, 40, H);

  const glowR = ctx.createLinearGradient(ROAD_RIGHT - 20, 0, ROAD_RIGHT + 20, 0);
  glowR.addColorStop(0, 'rgba(255,34,68,0.15)');
  glowR.addColorStop(1, 'transparent');
  ctx.fillStyle = glowR;
  ctx.fillRect(ROAD_RIGHT - 20, 0, 40, H);

  for (let y = 0; y < H; y += 40) {
    const offset = (frameCount * currentSpeed * 0.5) % 40;
    const yy = y - offset;
    ctx.fillStyle = (Math.floor(yy / 40) % 2 === 0) ? '#cc2233' : '#ffffff';
    ctx.fillRect(ROAD_LEFT - 14, yy, 14, 40);
    ctx.fillStyle = (Math.floor(yy / 40) % 2 === 0) ? '#cc2233' : '#ffffff';
    ctx.fillRect(ROAD_RIGHT, yy, 14, 40);
  }

  ctx.strokeStyle = '#f0c040';
  ctx.lineWidth = 4;
  ctx.setLineDash([50, 40]);
  ctx.lineDashOffset = -(frameCount * currentSpeed * 0.5) % 90;
  ctx.beginPath();
  ctx.moveTo(W/2, 0);
  ctx.lineTo(W/2, H);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  ctx.setLineDash([30, 60]);
  ctx.lineDashOffset = -(frameCount * currentSpeed * 0.5) % 90;
  for (const lx of [W/2 - ROAD_W/4, W/2 + ROAD_W/4]) {
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, H);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function drawCar(x, y, w, h, color, isPlayer, invincible) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, h/2 + 4, w/2, 8, 0, 0, Math.PI*2);
  ctx.fill();

  if (isPlayer && invincible > 0 && Math.floor(invincible / 5) % 2 === 0) {
    ctx.globalAlpha = 0.4;
  }
  ctx.shadowColor = color;
  ctx.shadowBlur = isPlayer ? 20 : 10;

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(-w/2, -h/2, w, h, 6);
  ctx.fill();

  ctx.fillStyle = isPlayer ? 'rgba(0,238,255,0.6)' : 'rgba(0,0,0,0.6)';
  if (!isPlayer) {
    ctx.beginPath();
    ctx.roundRect(-w/2+5, h/2-22, w-10, 14, 3);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.roundRect(-w/2+5, -h/2+6, w-10, 14, 3);
    ctx.fill();
  }

  ctx.fillStyle = '#111';
  const wy = h/2 - 10;
  ctx.fillRect(-w/2 - 5, -wy, 7, 14);
  ctx.fillRect(w/2 - 2, -wy, 7, 14);
  ctx.fillRect(-w/2 - 5, wy - 12, 7, 14);
  ctx.fillRect(w/2 - 2, wy - 12, 7, 14);

  if (isPlayer && (keys['ArrowUp'] || keys['w'] || keys['W'])) {
    const flameH = 15 + Math.random() * 12;
    const grad = ctx.createLinearGradient(0, h/2, 0, h/2 + flameH);
    grad.addColorStop(0, '#ff8800');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ff4400';
    ctx.beginPath();
    ctx.moveTo(-6, h/2);
    ctx.lineTo(6, h/2);
    ctx.lineTo(0, h/2 + flameH);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawParticles() {
  for (const p of particles) {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

let lastFlash = -999;
function flashLevel() {
  if (frameCount - lastFlash < 120) return;
  lastFlash = frameCount;
  levelFlash.textContent = `⚡ LEVEL ${level}`;
  levelFlash.classList.remove('show');
  void levelFlash.offsetWidth;
  levelFlash.classList.add('show');
}

function update() {
  frameCount++;

  const newLevel = 1 + Math.floor(score / 500);
  if (newLevel > level) {
    level = newLevel;
    baseSpeed = 4 + level * 0.8;
    enemySpawnRate = Math.max(30, 90 - level * 10);
    flashLevel();
  }

  player.turbo = keys['ArrowUp'] || keys['w'] || keys['W'];
  currentSpeed = player.turbo ? baseSpeed * 1.6 : baseSpeed;

  if (keys['ArrowLeft'] || keys['a'] || keys['A'])
    player.x = Math.max(ROAD_LEFT + player.w/2, player.x - 5);
  if (keys['ArrowRight'] || keys['d'] || keys['D'])
    player.x = Math.min(ROAD_RIGHT - player.w/2, player.x + 5);

  score += player.turbo ? 2 : 1;
  if (score > bestScore) bestScore = score;

  if (frameCount % Math.round(enemySpawnRate) === 0) spawnEnemy();

  for (let i = enemies.length - 1; i >= 0; i--) {
    enemies[i].y += enemies[i].speed + currentSpeed;
    if (enemies[i].y > H + 80) { enemies.splice(i, 1); continue; }

    if (player.invincible <= 0) {
      if (
        Math.abs(player.x - enemies[i].x) < (player.w/2 + enemies[i].w/2 - 4) &&
        Math.abs(player.y - enemies[i].y) < (player.h/2 + enemies[i].h/2 - 4)
      ) {
        spawnExplosion(enemies[i].x, enemies[i].y);
        enemies.splice(i, 1);
        lives--;
        player.invincible = 120;

        // === 4. EFEK SUARA TABRAKAN SHORT (CRASH) ===
        crashSound.currentTime = 0;
        crashSound.play().catch(e => console.log(e));

        if (lives <= 0) { setTimeout(gameOver, 300); return; }
        hearts[lives].classList.add('lost');
        continue;
      }
    }
  }

  if (player.invincible > 0) player.invincible--;

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx; p.y += p.vy;
    p.life -= p.decay; p.vy += 0.1;
    if (p.life <= 0) particles.splice(i, 1);
  }

  updateHUD();
}

function loop() {
  if (!gameRunning || isPaused) return; 
  
  ctx.clearRect(0, 0, W, H);
  drawRoad();
  for (const e of enemies) drawCar(e.x, e.y, e.w, e.h, e.color, false, 0);
  drawCar(player.x, player.y, player.w, player.h, player.color, true, player.invincible);
  drawParticles();
  update();
  requestAnimationFrame(loop);
}

// Menjalankan inisialisasi awal saat file dipanggil
showStart();