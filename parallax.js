/* Parallax engine. No layout thrash. Respects reduced motion. */
(function(){
  const mediaReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let enabled = !mediaReduce.matches;
  mediaReduce.addEventListener('change', e => { enabled = !e.matches; });

  const layers = new Set();
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if(en.isIntersecting){ layers.add(en.target); }
      else{ layers.delete(en.target); }
    });
  }, {root: null, rootMargin: '0px', threshold: 0});

  function collect(){
    document.querySelectorAll('[data-parallax][data-speed]').forEach(el => io.observe(el));
  }

  let ticking = false;

  function onScroll(){
    if(!ticking){
      ticking = true;
      requestAnimationFrame(tick);
    }
  }

  function tick(){
    ticking = false;
    if(!enabled) return;
    const vh = window.innerHeight || 1;
    layers.forEach(el => {
      const speed = parseFloat(el.getAttribute('data-speed')) || 0;
      const rect = el.getBoundingClientRect();
      const middle = rect.top + rect.height * 0.5;
      const delta = (middle - vh * 0.5);
      const translateY = -delta * speed;
      el.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0)`;
    });
  }

  function rafKick(){ onScroll(); }

  function smallScreen(){ return Math.min(window.innerWidth, window.innerHeight) < 400; }

  function enable(){
    if(smallScreen()){ enabled = false; return; }
    enabled = !mediaReduce.matches;
  }

  window.addEventListener('scroll', onScroll, {passive: true});
  window.addEventListener('resize', () => { enable(); rafKick(); }, {passive: true});
  document.addEventListener('readystatechange', () => {
    if(document.readyState === 'complete' || document.readyState === 'interactive'){
      enable();
      collect();
      rafKick();
    }
  });

  window.ParallaxRegister = function(node){
    if(node && node.hasAttribute('data-parallax') && node.hasAttribute('data-speed')){
      io.observe(node);
      rafKick();
    }
  };
})();
