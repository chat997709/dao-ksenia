
// 3D hover highlight + tilt for .wood-link,.wood-btn
(function(){
  const fine = matchMedia('(pointer:fine)').matches;
  if(!fine) return;
  function bind(node){
    let over=false;
    function move(e){
      const r=node.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      const rx=(0.5-y)*8, ry=(x-0.5)*12;
      node.style.transform=`translateY(-4px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    }
    function reset(){ node.style.transform=''; }
    node.addEventListener('mouseenter', ()=>over=true);
    node.addEventListener('mousemove', e=>over&&move(e));
    node.addEventListener('mouseleave', ()=>{over=false; reset();});
    node.addEventListener('focus', ()=> node.style.transform='translateY(-4px)');
    node.addEventListener('blur', reset);
  }
  document.querySelectorAll('.wood-link,.wood-btn').forEach(bind);
})();
