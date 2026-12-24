// Screenshot viewer: tap a screenshot to open it full screen.
// Close with the X, a tap outside the picture, Esc, a swipe up or down, or the phone's Back button.
// Swipe left/right or use the arrow keys to move between screenshots.
(function(){
  var imgs=Array.from(document.querySelectorAll('.screenshot-item img, .shots img'));
  if(!imgs.length)return;
  var current=0,lb=null,lbImg=null,lbCounter=null,lastFocus=null;

  function open(idx){
    current=idx;
    if(!lb){
      lastFocus=document.activeElement;
      lb=document.createElement('div');
      lb.className='lightbox';
      lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Screenshot');
      lbImg=document.createElement('img');
      lbCounter=document.createElement('div');lbCounter.className='lb-count';
      var x=document.createElement('button');x.type='button';x.className='lb-close';x.setAttribute('aria-label','Close screenshot');
      x.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      x.addEventListener('click',function(e){e.stopPropagation();close();});
      lb.appendChild(lbImg);lb.appendChild(lbCounter);lb.appendChild(x);
      document.body.appendChild(lb);
      document.documentElement.classList.add('lb-open');
      // Phone back button closes the screenshot instead of leaving the page
      try{history.pushState({lightbox:1},'');}catch(e){}
      // Close on background tap (not on the picture)
      lb.addEventListener('click',function(e){if(e.target===lb)close();});
      var startX=0,startY=0;
      lb.addEventListener('touchstart',function(e){startX=e.touches[0].clientX;startY=e.touches[0].clientY;},{passive:true});
      lb.addEventListener('touchend',function(e){
        var dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;
        if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>40){if(dx<0)nav(1);else nav(-1);}
        else if(Math.abs(dy)>80&&Math.abs(dx)<40){close();}
      },{passive:true});
      x.focus({preventScroll:true});
    }
    lbImg.src=imgs[current].src;
    lbImg.alt=imgs[current].alt;
    lbCounter.textContent=(current+1)+' / '+imgs.length;
  }
  function nav(dir){current=(current+dir+imgs.length)%imgs.length;open(current);}
  function close(fromBack){
    if(lb&&lb.parentNode){
      lb.parentNode.removeChild(lb);lb=null;document.documentElement.classList.remove('lb-open');
      if(!fromBack&&history.state&&history.state.lightbox){try{history.back();}catch(e){}}
      if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});
    }
  }
  document.addEventListener('keydown',function(e){
    if(!lb)return;
    if(e.key==='ArrowRight')nav(1);else if(e.key==='ArrowLeft')nav(-1);else if(e.key==='Escape')close();
  });
  window.addEventListener('popstate',function(){if(lb)close(true);});
  imgs.forEach(function(img,i){
    img.setAttribute('tabindex','0');img.setAttribute('role','button');
    img.setAttribute('aria-label',(img.alt||'Screenshot')+', open larger');
    img.addEventListener('click',function(){open(i);});
    img.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(i);}});
  });
})();
