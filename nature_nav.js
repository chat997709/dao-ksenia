
(function(){
  const supportsRM = window.matchMedia('(prefers-reduced-motion: reduce)');
  let allow = !supportsRM.matches;
  supportsRM.addEventListener('change', e => allow = !e.matches);

  function addTilt(root){
    if(!root) return;
    root.classList.add('nature-tilt');
    let raf = 0;
    const childSel = root.getAttribute('data-tilt-target') || null;
    const child = childSel ? root.querySelector(childSel) : root;
    if(child) child.classList.add('nature-tilt-child');
    function onMove(e){
      if(!allow) return;
      const rect = root.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      if(raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(()=>{
        const rx = y * -4;
        const ry = x * 6;
        const tz = 8;
        (child||root).style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
      });
    }
    function reset(){
      if(raf) cancelAnimationFrame(raf);
      (child||root).style.transform = 'translateZ(0)';
    }
    root.addEventListener('mousemove', onMove, {passive: true});
    root.addEventListener('mouseleave', reset, {passive: true});
    root.addEventListener('touchstart', ()=>{}, {passive: true});
  }

  document.addEventListener('DOMContentLoaded', function(){
    const header = document.querySelector('.site-header') || document.querySelector('header');
    if(header){
      header.classList.add('nature-wood');
      // optional glow
      if(!header.querySelector('.header-leaf-glow')){
        const glow = document.createElement('div');
        glow.className = 'header-leaf-glow';
        header.querySelector('.container')?.appendChild(glow);
      }
      addTilt(header);
      // tilt buttons
      document.querySelectorAll('.btn-wood').forEach(btn => addTilt(btn));
      // upgrade existing nav links to wood buttons visually if requested
      document.querySelectorAll('.site-header .nav a[data-wood]').forEach(a => {
        a.classList.add('btn-wood');
      });
    }
  });
})();
