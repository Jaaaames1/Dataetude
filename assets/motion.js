// Shimmer on "Free forever": a sweep of pink light when it scrolls into view,
// then again every 6 seconds while it stays on screen.
(function(){
  var els=document.querySelectorAll('.shimmer');if(!els.length||!('IntersectionObserver' in window))return;
  var rm=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;
  function sweep(el){if(rm&&rm.matches)return;el.classList.remove('shine');void el.offsetWidth;el.classList.add('shine');}
  var timers=new WeakMap();
  var io=new IntersectionObserver(function(entries){entries.forEach(function(e){
    var el=e.target;
    if(e.isIntersecting){if(!timers.get(el)){sweep(el);timers.set(el,setInterval(function(){sweep(el);},6000));}}
    else if(timers.get(el)){clearInterval(timers.get(el));timers.delete(el);}
  });},{threshold:.5});
  els.forEach(function(el){io.observe(el);el.addEventListener('animationend',function(){el.classList.remove('shine');});});
})();
