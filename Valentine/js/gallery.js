// Gallery carousel logic
(function(){
  const grid = document.getElementById('grid');
  const modal = document.getElementById('carousel');
  const img = document.getElementById('carouselImg');
  const captionEl = document.getElementById('carouselCaption');
  const prev = document.getElementById('prevBtn');
  const next = document.getElementById('nextBtn');
  const closeBtn = document.getElementById('closeBtn');
  const openBtn = document.getElementById('openCarousel');

  const sources = Array.from(grid.querySelectorAll('img')).map(i=>i.src);
  const captions = Array.from(grid.querySelectorAll('img')).map(i=>i.alt);
  let index = 0;

  function open(i){ 
    index = i; 
    img.src = sources[index]; 
    captionEl.textContent = captions[index] || ''; 
    modal.classList.add('open'); 
    modal.setAttribute('aria-hidden','false'); 
    if (typeof musicController !== 'undefined') {
      musicController.play();
    }
  }
  function close(){ modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); }
  function prevSlide(){ index = (index - 1 + sources.length) % sources.length; img.src = sources[index]; captionEl.textContent = captions[index] || ''; }
  function nextSlide(){ index = (index + 1) % sources.length; img.src = sources[index]; captionEl.textContent = captions[index] || ''; }

  grid.addEventListener('click', (e)=>{
    const photoItem = e.target.closest('.photo-item');
    if(photoItem){
      const imgInItem = photoItem.querySelector('img');
      const i = Array.from(grid.querySelectorAll('.photo-item')).indexOf(photoItem);
      open(i);
    }
  });
  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e)=>{ if(e.target === modal) close(); });
  prev.addEventListener('click', prevSlide);
  next.addEventListener('click', nextSlide);

  // Start music on first click anywhere if not already started
  document.addEventListener('click', () => {
    if (typeof musicController !== 'undefined') {
      musicController.play();
    }
  }, { once: true });
})();