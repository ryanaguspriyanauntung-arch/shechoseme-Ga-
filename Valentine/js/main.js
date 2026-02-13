// Main JS: particles background + CTA confetti + navbar elevation
(function(){
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let W, H; let particles = []; let confettiBoost = 0;

  function resize(){ W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; }
  window.addEventListener('resize', resize); resize();

  function makeHeart(x, y, size, color, alpha){
    ctx.save(); ctx.translate(x, y); ctx.scale(size, size); ctx.globalAlpha = alpha;
    ctx.beginPath();
    // Heart path approximated using Bezier curves
    ctx.moveTo(0, -1);
    ctx.bezierCurveTo(0.5, -1.6, 1.5, -1.0, 1.4, -0.2);
    ctx.bezierCurveTo(1.3, 0.6, 0.6, 1.0, 0.0, 1.4);
    ctx.bezierCurveTo(-0.6, 1.0, -1.3, 0.6, -1.4, -0.2);
    ctx.bezierCurveTo(-1.5, -1.0, -0.5, -1.6, 0, -1);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  function spawn(n){
    for(let i=0;i<n;i++){
      particles.push({
        x: Math.random()*W, y: Math.random()*H,
        vx: (Math.random()*0.4-0.2), vy: (Math.random()*0.6-0.1),
        size: Math.random()*0.6 + 0.2,
        alpha: Math.random()*0.35 + 0.2,
        hue: 330 + Math.random()*20
      });
    }
  }
  spawn(80);

  function step(){
    ctx.clearRect(0,0,W,H);
    // soft vignette
    const g = ctx.createRadialGradient(W*0.8, H*0.1, 0, W*0.8, H*0.1, W);
    g.addColorStop(0, 'rgba(255,45,166,0.05)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0,0,W,H);

    for(let p of particles){
      p.x += p.vx; p.y += p.vy + confettiBoost*0.4;
      if(p.x < -20) p.x = W+20; if(p.x > W+20) p.x = -20;
      if(p.y < -20) p.y = H+20; if(p.y > H+20) p.y = -20;
      const color = `hsla(${p.hue}, 95%, 65%, ${p.alpha})`;
      makeHeart(p.x, p.y, p.size*8, color, p.alpha);
    }

    confettiBoost *= 0.96; if(confettiBoost < 0.01) confettiBoost = 0;
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);

  // Navbar elevation on scroll
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    if(window.scrollY > 4) navbar.classList.add('elevated'); else navbar.classList.remove('elevated');
  });

  // CTA buttons logic
  const yesBtn = document.getElementById('yes-btn');
  const noBtn = document.getElementById('no-btn');
  const msg = document.getElementById('love-message');

  const wittyTexts = [
    "Nice try, sayang! 😂",
    "Gak bisa kaburrr! 😝",
    "Ups, coba lagi! 😉",
    "Hayo mau pencet apa? 😂",
    "No is not an option! 💖",
    "I'm too fast for you! 😎"
  ];

  if (noBtn) {
    const moveButton = () => {
      const x = Math.random() * (window.innerWidth - noBtn.offsetWidth);
      const y = Math.random() * (window.innerHeight - noBtn.offsetHeight);
      
      noBtn.style.position = 'fixed';
      noBtn.style.left = `${x}px`;
      noBtn.style.top = `${y}px`;
      
      const randomText = wittyTexts[Math.floor(Math.random() * wittyTexts.length)];
      msg.textContent = randomText;
    };

    noBtn.addEventListener('mouseover', moveButton);
    noBtn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      moveButton();
    });
    noBtn.addEventListener('click', (e) => {
      e.preventDefault();
      moveButton();
    });
  }

  if (yesBtn) {
    yesBtn.addEventListener('click', () => {
      confettiBoost = 3;
      spawn(100);
      msg.textContent = 'YAY! I love you so much! ❤️❤️❤️';
      
      // Mark music as should be playing when we get to gallery
      localStorage.setItem('musicPlaying', 'true');
      
      setTimeout(() => {
        window.location.href = 'gallery.html';
      }, 1500);
    });
  }
})();
