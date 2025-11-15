
(function(){
  const fine = matchMedia('(pointer:fine)').matches;
  if(!fine) return;
  function bind(node){
    let over = false;
    function tilt(e){
      const r = node.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top ) / r.height;
      const rx = (0.5 - y) * 10;
      const ry = (x - 0.5) * 14;
      node.style.transform = `translateY(-4px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      node.style.setProperty('--mx', (x*100).toFixed(2) + '%');
      node.style.setProperty('--my', (y*100).toFixed(2) + '%');
    }
    function reset(){
      node.style.transform = '';
      node.style.setProperty('--mx','50%');
      node.style.setProperty('--my','50%');
    }
    node.addEventListener('mouseenter', ()=> over=true);
    node.addEventListener('mousemove',  e=> over && tilt(e));
    node.addEventListener('mouseleave', ()=>{ over=false; reset(); });
    node.addEventListener('focus', ()=> node.style.transform='translateY(-4px)');
    node.addEventListener('blur', reset);
  }
  document.querySelectorAll('.birch-3d').forEach(bind);
})();
