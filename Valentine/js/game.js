// Mobile-friendly bouncing ball + paddle game
(function(){
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const startBtn = document.getElementById('startBtn');
  const bounceBadge = document.getElementById('bounceBadge');
  const overlay = document.getElementById('game-overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayMsg = document.getElementById('overlay-msg');
  const restartBtn = document.getElementById('restartBtn');
  const nextPageBtn = document.getElementById('nextPageBtn');

  let width, height, rafId, running = false;
  const paddle = { x: 0, y: 0, w: 100, h: 15, speed: 10 };
  const ball = { x: 0, y: 0, r: 25, vx: 4, vy: -4 }; // Slower starting speed
  let bounces = 0;
  const WIN_SCORE = 20;

  // Sound effects using Web Audio API
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  function playExplosionSound() {
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(150, audioCtx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(40, audioCtx.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.1);
  }

  // Ball photo
  const ballImg = new Image();
  ballImg.src = 'assets/images/ball-photo.jpg'; // User should upload this
  // Fallback if image doesn't exist
  ballImg.onerror = () => {
    ballImg.src = 'https://via.placeholder.com/100x100?text=❤️';
  };

  // Explosion particles
  let particles = [];
  function createExplosion(x, y) {
    for (let i = 0; i < 15; i++) {
      particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        size: Math.random() * 5 + 2,
        life: 1.0,
        color: `hsl(${330 + Math.random() * 30}, 100%, 70%)`
      });
    }
  }

  function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.02;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function drawParticles() {
    particles.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      // Draw small hearts or circles for explosion
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1.0;
  }

  function resize(){
    const containerWidth = Math.min(window.innerWidth - 40, 400);
    const containerHeight = 600;
    canvas.width = containerWidth;
    canvas.height = containerHeight;
    width = canvas.width; height = canvas.height;
    paddle.w = 100; paddle.h = 15; paddle.y = height - 60;
    if(!running){ 
      paddle.x = width/2 - paddle.w/2; 
      ball.x = width/2; 
      ball.y = height/2; 
    }
  }
  window.addEventListener('resize', resize);
  resize();

  function drawBg(){ 
    ctx.fillStyle = '#0b0b10';
    ctx.fillRect(0,0,width,height); 
  }

  function drawPaddle(){ 
    ctx.fillStyle = '#ff2da6';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#ff2da6';
    ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
    ctx.shadowBlur = 0;
  }

  function drawBall(){ 
    ctx.save();
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    
    if (ballImg.complete) {
      ctx.drawImage(ballImg, ball.x - ball.r, ball.y - ball.r, ball.r * 2, ball.r * 2);
    } else {
      ctx.fillStyle = '#ff69b4';
      ctx.fill();
    }
    ctx.restore();
    
    // Border for ball
    ctx.strokeStyle = '#ff2da6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  function update(){
    if(!running) return;
    ball.x += ball.vx; ball.y += ball.vy;

    // wall collision
    if(ball.x - ball.r < 0){ ball.x = ball.r; ball.vx *= -1.02; }
    if(ball.x + ball.r > width){ ball.x = width - ball.r; ball.vx *= -1.02; }
    if(ball.y - ball.r < 0){ ball.y = ball.r; ball.vy *= -1.02; }

    // paddle collision
    if(ball.y + ball.r >= paddle.y && ball.y - ball.r <= paddle.y + paddle.h &&
       ball.x >= paddle.x && ball.x <= paddle.x + paddle.w && ball.vy > 0){
      ball.y = paddle.y - ball.r;
      ball.vy *= -1.03; // Slightly increase speed but less than before
      ball.vx *= 1.01;
      
      bounces++;
      bounceBadge.textContent = `Bounces: ${bounces} / ${WIN_SCORE}`;
      
      createExplosion(ball.x, ball.y + ball.r);
      playExplosionSound();

      if (bounces >= WIN_SCORE) {
        win();
      }
    }

    // lose condition
    if(ball.y - ball.r > height){
      lose();
    }

    updateParticles();
    draw();
    rafId = requestAnimationFrame(update);
  }

  function draw(){
    drawBg();
    drawParticles();
    drawPaddle();
    drawBall();
  }

  function win() {
    running = false;
    cancelAnimationFrame(rafId);
    overlayTitle.textContent = "You Won My Heart! ❤️";
    overlayMsg.textContent = "Congratulations sayang! You are the best! I love you so much! 💖💖💖";
    overlay.style.display = 'block';
    nextPageBtn.style.display = 'inline-flex';
  }

  function lose() {
    running = false;
    cancelAnimationFrame(rafId);
    overlayTitle.textContent = "Game Over 🥺";
    overlayMsg.textContent = "Gapapa sayangg kamu tetap menang di hatii aku🩷🩷🩷";
    overlay.style.display = 'block';
    nextPageBtn.style.display = 'inline-flex';
  }

  function reset(){
    bounces = 0;
    bounceBadge.textContent = `Bounces: 0 / ${WIN_SCORE}`;
    ball.x = width/2; ball.y = height/2; 
    ball.vx = (Math.random() > 0.5 ? 5 : -5); 
    ball.vy = -5;
    paddle.x = width/2 - paddle.w/2;
    particles = [];
    overlay.style.display = 'none';
  }

  function start(){ 
    if(!running){ 
      running = true; 
      rafId = requestAnimationFrame(update);
      startBtn.style.display = 'none';
    } 
  }

  startBtn.addEventListener('click', start);
  restartBtn.addEventListener('click', () => {
    reset();
    start();
  });

  nextPageBtn.addEventListener('click', () => {
    window.location.href = 'final.html';
  });

  // Controls
  document.addEventListener('keydown', (e)=>{
    if(e.key === 'ArrowLeft') paddle.x = Math.max(0, paddle.x - 30);
    if(e.key === 'ArrowRight') paddle.x = Math.min(width - paddle.w, paddle.x + 30);
  });

  const handleMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const x = (clientX - rect.left) * (width / rect.width);
    paddle.x = Math.min(Math.max(x - paddle.w/2, 0), width - paddle.w);
  };

  canvas.addEventListener('mousemove', handleMove);
  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    handleMove(e);
  }, { passive: false });

  draw();
})();