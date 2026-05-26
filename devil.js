const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const levelText = document.getElementById('level-text');
const deathText = document.getElementById('death-text');

let currentLevel = 1;
let deaths = 0;
let keys = {};

// Sistem Player Fisika
let player = {
  x: 50, y: 300, w: 20, h: 20,
  vx: 0, vy: 0,
  speed: 4.5,
  gravity: 0.45,
  jumpForce: -9,
  grounded: false,
  jumpCount: 0,          
  maxJumps: 2            
};

let goal = { x: 540, y: 310, w: 25, h: 40, isMoving: false };
let platforms = [];
let spikes = [];

/* AUDIO SYSTEMS */
const dieSound = new Audio('die.mp3'); 
const nextLevelSound = new Audio('win.mp3'); 
const jumpSound = new Audio('jump.mp3'); // Sound loncat

function backToHub() {
  window.location.href = '../../index.html';
}

function showWinModal() {
  document.getElementById('final-deaths').textContent = deaths;
  document.getElementById('win-modal').style.display = 'flex';
}

function restartGame() {
  document.getElementById('win-modal').style.display = 'none';
  currentLevel = 1;
  deaths = 0;
  deathText.textContent = deaths;
  loadLevel(1);
}

function loadLevel(lv) {
  player.x = 40; player.y = 250;
  player.vx = 0; player.vy = 0;
  player.grounded = false; player.jumpCount = 0; 
  goal.x = 540; goal.y = 310; goal.isMoving = false;

  platforms = [{ x: 0, y: 350, w: 100, h: 50 }, { x: 500, y: 350, w: 100, h: 50 }];
  spikes = [];

  switch(lv) {
    case 1:
      platforms.push({ x: 100, y: 350, w: 400, h: 50 });
      for (let i = 200; i < 400; i += 25) spikes.push({ x: i, y: 332, w: 24, h: 18 });
      break;
    case 2:
      platforms.push({ x: 100, y: 350, w: 400, h: 50 });
      spikes.push({ x: 250, y: 332, w: 24, h: 18 }, { x: 300, y: 230, w: 24, h: 18 }, { x: 350, y: 332, w: 24, h: 18 });
      break;
    case 3:
      platforms.push({ x: 100, y: 350, w: 400, h: 50, isFake: true, fallProgress: 0 });
      break;
    case 4:
      platforms.push({ x: 100, y: 350, w: 400, h: 50 });
      spikes.push({ x: 280, y: 352, w: 30, h: 30, isSurprise: true, targetY: 220, speed: 12 });
      break;
    case 5:
      platforms.push({ x: 100, y: 350, w: 400, h: 50 }, { x: 480, y: 200, w: 120, h: 15 });
      spikes.push({ x: 250, y: -30, w: 24, h: 24, isCeilingTrap: true, triggerX: 180 }, { x: 380, y: -30, w: 24, h: 24, isCeilingTrap: true, triggerX: 300 });
      break;
    case 6:
      platforms.push({ x: 150, y: 350, w: 60, h: 50 }, { x: 350, y: 350, w: 60, h: 50 });
      for (let i = 100; i < 500; i += 40) if (i < 150 || (i > 210 && i < 350) || i > 410) spikes.push({ x: i, y: 380, w: 24, h: 20 });
      break;
    case 7:
      platforms.push({ x: 100, y: 350, w: 400, h: 50, isFake: true, fallProgress: 0 });
      spikes.push({ x: 150, y: 332, w: 24, h: 18, isPatrol: true, minX: 150, maxX: 450, dir: 1, pSpeed: 3 });
      break;
    case 8:
      platforms.push({ x: 100, y: 350, w: 400, h: 50 });
      for (let i = 120; i < 480; i += 24) if (i < 260 || i > 320) spikes.push({ x: i, y: 180, w: 24, h: 24 });
      spikes.push({ x: 280, y: 332, w: 24, h: 18 });
      break;
    case 9:
      platforms.push({ x: 100, y: 350, w: 400, h: 50 });
      spikes.push({ x: 500, y: 310, w: 30, h: 40, isSurprise: true, targetY: 150, speed: 15 });
      break;
    case 10:
      platforms.push({ x: 100, y: 350, w: 200, h: 50, isFake: true, fallProgress: 0 }, { x: 300, y: 350, w: 200, h: 50 });
      spikes.push({ x: 380, y: 352, w: 30, h: 30, isSurprise: true, targetY: 240, speed: 10 });
      spikes.push({ x: 200, y: -30, w: 24, h: 24, isCeilingTrap: true, triggerX: 120 });
      break;
    // --- NEW LEVELS 11-15 ---
    case 11:
      platforms.push({ x: 100, y: 350, w: 400, h: 50 });
      spikes.push({ x: 150, y: 332, w: 24, h: 18, isStalker: true });
      break;
    case 12:
      platforms.push({ x: 150, y: 300, w: 40, h: 10 }, { x: 280, y: 250, w: 40, h: 10 }, { x: 410, y: 200, w: 40, h: 10 });
      for(let i=100; i<500; i+=60) spikes.push({ x: i, y: 380, w: 25, h: 25 });
      break;
    case 13:
      platforms.push({ x: 100, y: 350, w: 400, h: 50 });
      for(let i=150; i<450; i+=80) spikes.push({ x: i, y: -40, w: 24, h: 24, isCeilingTrap: true, triggerX: i-100 });
      break;
    case 14:
      platforms.push({ x: 100, y: 350, w: 400, h: 50 });
      goal.isMoving = true;
      break;
    case 15:
      platforms.push({ x: 100, y: 350, w: 400, h: 50, isFake: true, fallProgress: 0.4 });
      spikes.push({ x: 200, y: 332, w: 24, h: 18, isPatrol: true, minX: 120, maxX: 480, dir: 1, pSpeed: 7 });
      break;
    default:
      showWinModal();
      return;
  }
  levelText.textContent = currentLevel;
}

window.addEventListener('keydown', e => {
  if([' ', 'ArrowUp', 'w', 'W'].includes(e.key)) {
    e.preventDefault();
    if (!keys[e.key] && player.jumpCount < player.maxJumps) {
      player.vy = player.jumpForce;
      player.grounded = false;
      player.jumpCount++;
      jumpSound.currentTime = 0;
      jumpSound.play().catch(() => {});
    }
  }
  keys[e.key] = true;
});

window.addEventListener('keyup', e => { keys[e.key] = false; });

function update() {
  if (keys['ArrowRight'] || keys['d'] || keys['D']) player.vx = player.speed;
  else if (keys['ArrowLeft'] || keys['a'] || keys['A']) player.vx = -player.speed;
  else player.vx = 0;

  player.vy += player.gravity;
  player.y += player.vy;
  checkPlatformCollisions('y');
  player.x += player.vx;
  checkPlatformCollisions('x');

  platforms.forEach(p => {
    if (p.isFake && player.x + player.w > p.x && player.x < p.x + p.w) {
      p.fallProgress += 0.25; 
      p.y += p.fallProgress;
    }
  });

  spikes.forEach(s => {
    if (s.isSurprise && player.x > s.x - 130) if (s.y > s.targetY) s.y -= s.speed;
    if (s.isCeilingTrap && player.x > s.triggerX) s.y += 9;
    if (s.isPatrol) {
      s.x += s.pSpeed * s.dir;
      if (s.x > s.maxX || s.x < s.minX) s.dir *= -1;
    }
    if (s.isStalker) {
        if(player.x > s.x) s.x += 2.5;
        else s.x -= 2.5;
    }
  });

  if (currentLevel === 5 && player.x > 250) goal.y = 160;
  if (goal.isMoving && player.x > goal.x - 120) {
      goal.x += 4;
      if(goal.x > 570) goal.x = 570;
  }

  if (player.y > canvas.height) playerDie();

  spikes.forEach(s => {
    if (player.x < s.x + s.w && player.x + player.w > s.x &&
        player.y < s.y + s.h && player.y + player.h > s.y) playerDie();
  });

  if (player.x < goal.x + goal.w && player.x + player.w > goal.x &&
      player.y < goal.y + goal.h && player.y + player.h > goal.y) {
    nextLevelSound.currentTime = 0;
    nextLevelSound.play().catch(() => {});
    currentLevel++;
    loadLevel(currentLevel);
  }
}

function checkPlatformCollisions(axis) {
  platforms.forEach(p => {
    if (player.x < p.x + p.w && player.x + player.w > p.x &&
        player.y < p.y + p.h && player.y + player.h > p.y) {
      if (axis === 'y') {
        if (player.vy > 0) { 
          player.y = p.y - player.h;
          player.vy = 0;
          player.grounded = true;
          player.jumpCount = 0;
        } else if (player.vy < 0) { 
          player.y = p.y + p.h;
          player.vy = 0;
        }
      } else if (axis === 'x') {
        if (player.vx > 0) player.x = p.x - player.w; 
        else if (player.vx < 0) player.x = p.x + p.w; 
      }
    }
  });
}

function playerDie() {
  dieSound.currentTime = 0;
  dieSound.play().catch(() => {});
  deaths++;
  deathText.textContent = deaths;
  loadLevel(currentLevel); 
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ff00aa';
  ctx.shadowBlur = 10;
  ctx.shadowColor = '#ff00aa';
  platforms.forEach(p => ctx.fillRect(p.x, p.y, p.w, p.h));

  ctx.fillStyle = '#ff0055';
  ctx.shadowColor = '#ff0055';
  spikes.forEach(s => {
    ctx.beginPath();
    if (s.isCeilingTrap) {
      ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + s.w / 2, s.y + s.h); ctx.lineTo(s.x + s.w, s.y);
    } else {
      ctx.moveTo(s.x, s.y + s.h); ctx.lineTo(s.x + s.w / 2, s.y); ctx.lineTo(s.x + s.w, s.y + s.h);
    }
    ctx.fill();
  });

  ctx.fillStyle = '#00eeff';
  ctx.shadowColor = '#00eeff';
  ctx.fillRect(goal.x, goal.y, goal.w, goal.h);
  
  ctx.fillStyle = '#ffff00';
  ctx.shadowColor = '#ffff00';
  ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.shadowBlur = 0;
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loadLevel(1);
loop();