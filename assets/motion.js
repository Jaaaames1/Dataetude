// One shimmer sweep across "Free forever" each time it scrolls into view (at most every 8 seconds).
(function(){
  var els=document.querySelectorAll('.shimmer');if(!els.length||!('IntersectionObserver' in window))return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var last=new WeakMap();
  var io=new IntersectionObserver(function(entries){entries.forEach(function(e){
    if(!e.isIntersecting)return;var el=e.target,t=Date.now();
    if(last.get(el)&&t-last.get(el)<8000)return;last.set(el,t);
    el.classList.remove('shine');void el.offsetWidth;el.classList.add('shine');
  });},{threshold:.6});
  els.forEach(function(el){io.observe(el);el.addEventListener('animationend',function(){el.classList.remove('shine');});});
})();
