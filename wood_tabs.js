
// Auto-wrap text in <span> for any .wood-tab without span
(function(){
  function wrap(node){
    if(node.querySelector('span')) return;
    const span = document.createElement('span');
    while(node.firstChild) span.appendChild(node.firstChild);
    node.appendChild(span);
  }
  document.querySelectorAll('.wood-tab, .stone-btn').forEach(wrap);

  // 3D hover only for precise pointers
  if(!matchMedia('(pointer:fine)').matches) return;
  function bind(n){
    let on=false;
    n.addEventListener('mouseenter', ()=> on=true);
    n.addEventListener('mouseleave', ()=> { on=false; n.style.transform=''; });
    n.addEventListener('mousemove', e=>{
      if(!on) return;
      const r = n.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      const rx = (0.5 - y) * 10;
      const ry = (x - 0.5) * 14;
      n.style.transform = `translateY(-3px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
  }
  document.querySelectorAll('.wood-tab, .stone-btn').forEach(bind);
})();
