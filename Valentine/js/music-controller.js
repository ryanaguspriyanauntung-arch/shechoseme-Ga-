
const musicController = (function() {
  const LYRICS = [
    { time: 2.77, text: "Not much to talk to, I know how I look" },
    { time: 8.28, text: "What I know about life comes out of a book" },
    { time: 14.30, text: "But of all of the people there are in the world" },
    { time: 19.48, text: "She chose me" },
    { time: 33.25, text: "Most of my life I've been on my own" },
    { time: 38.67, text: "Whatever I did, I did it alone" },
    { time: 44.18, text: "And then she came along, now I'm not alone" },
    { time: 50.13, text: "Since she chose me" },
    { time: 55.42, text: "Every night I thank the lucky stars above me" },
    { time: 60.30, text: "Someone as beautiful as she could freely love me" },
    { time: 65.94, text: "And she really loves me" },
    { time: 68.78, text: "From time to time I ask myself" },
    { time: 74.20, text: "Why was it I and nobody else?" },
    { time: 79.31, text: "The most beautiful girl that I'd ever seen" },
    { time: 85.20, text: "And she chose me" },
    { time: 98.48, text: "And she really loves me" },
    { time: 103.50, text: "From time to time I ask myself" },
    { time: 109.90, text: "Why was it I and not someone else?" },
    { time: 114.50, text: "The most beautiful girl in all of the world" },
    { time: 121.31, text: "And she chose me" }
  ];

  let audio = null;
  let lyricsEl = null;

  function init() {
    // Check if audio already exists (e.g. in gallery.html)
    audio = document.getElementById('bgMusic');
    
    if (!audio) {
      audio = document.createElement('audio');
      audio.id = 'bgMusic';
      audio.loop = true;
      audio.innerHTML = '<source src="assets/music/your-song.mp3" type="audio/mpeg">';
      document.body.appendChild(audio);
    }

    // Create lyrics element if it doesn't exist
    if (!document.getElementById('lyrics-container')) {
      lyricsEl = document.createElement('div');
      lyricsEl.id = 'lyrics-container';
      lyricsEl.className = 'lyrics-container';
      document.body.appendChild(lyricsEl);
    } else {
      lyricsEl = document.getElementById('lyrics-container');
    }

    // Restore state from localStorage
    const savedTime = localStorage.getItem('musicTime');
    const isPlaying = localStorage.getItem('musicPlaying') === 'true';

    if (savedTime) {
      audio.currentTime = parseFloat(savedTime);
    }

    if (isPlaying) {
      // Only start if we are not on the index page
      const isIndex = window.location.pathname.endsWith('index.html') || 
                     (window.location.pathname.endsWith('/') && !window.location.pathname.includes('.html'));
      
      if (!isIndex) {
         playMusic();
      }
    }

    // Update localStorage periodically
    audio.addEventListener('timeupdate', () => {
      localStorage.setItem('musicTime', audio.currentTime);
      updateLyrics();
    });

    audio.addEventListener('play', () => {
      localStorage.setItem('musicPlaying', 'true');
    });

    audio.addEventListener('pause', () => {
      localStorage.setItem('musicPlaying', 'false');
    });
  }

  function playMusic() {
    audio.play().catch(err => {
      console.log("Autoplay blocked, waiting for interaction");
      // If blocked, wait for first click
      document.addEventListener('click', () => {
        audio.play();
      }, { once: true });
    });
  }

  function updateLyrics() {
    const currentTime = audio.currentTime;
    const currentLyric = LYRICS.reduce((prev, curr) => {
      if (currentTime >= curr.time) {
        return curr;
      }
      return prev;
    }, null);

    if (currentLyric) {
      lyricsEl.textContent = currentLyric.text;
      lyricsEl.classList.add('visible');
    } else {
      lyricsEl.textContent = '';
      lyricsEl.classList.remove('visible');
    }
  }

  // Initialize on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return {
    play: playMusic,
    getAudio: () => audio
  };
})();
