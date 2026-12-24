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
      // Drag-follow swipe: the picture moves with the finger, then slides on or snaps back
      var sx=0,sy=0,dx=0,dy=0,axis=null,dragging=false,t0=0;
      lb.addEventListener('touchstart',function(e){if(e.touches.length!==1||busy)return;
        sx=e.touches[0].clientX;sy=e.touches[0].clientY;dx=dy=0;axis=null;dragging=true;t0=Date.now();
        lbImg.style.transition='none';},{passive:true});
      lb.addEventListener('touchmove',function(e){if(!dragging)return;
        dx=e.touches[0].clientX-sx;dy=e.touches[0].clientY-sy;
        if(!axis&&(Math.abs(dx)>8||Math.abs(dy)>8))axis=Math.abs(dx)>Math.abs(dy)?'x':'y';
        if(axis==='x'){var edge=(imgs.length<2)?0.25:1;lbImg.style.transform='translateX('+dx*edge+'px) rotate('+(dx*edge/60)+'deg)';}
        else if(axis==='y'){lbImg.style.transform='translateY('+dy+'px) scale('+(1-Math.min(Math.abs(dy)/1600,.12))+')';lb.style.backgroundColor='rgba(5,4,9,'+(0.94-Math.min(Math.abs(dy)/500,.6))+')';}
      },{passive:true});
      lb.addEventListener('touchend',function(){if(!dragging)return;dragging=false;
        var fast=(Date.now()-t0)<250;
        if(axis==='x'&&imgs.length>1&&(Math.abs(dx)>70||(fast&&Math.abs(dx)>30))){slide(dx<0?1:-1);}
        else if(axis==='y'&&(Math.abs(dy)>110||(fast&&Math.abs(dy)>50))){lbImg.style.transition='transform .22s ease,opacity .22s ease';lbImg.style.transform='translateY('+(dy>0?1:-1)*window.innerHeight*0.6+'px)';lbImg.style.opacity='0';lb.style.transition='background-color .22s ease';lb.style.backgroundColor='rgba(5,4,9,0)';setTimeout(function(){close();},200);}
        else{lbImg.style.transition='transform .3s cubic-bezier(.2,.8,.2,1)';lbImg.style.transform='';lb.style.backgroundColor='';}
      });
      x.focus({preventScroll:true});
    }
    lbImg.src=imgs[current].src;
    lbImg.alt=imgs[current].alt;
    lbCounter.textContent=(current+1)+' / '+imgs.length;
    preload(current+1);preload(current-1);
  }
  var busy=false,rm=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;
  function preload(i){var im=new Image();im.src=imgs[(i+imgs.length)%imgs.length].src;}
  function nav(dir){if(imgs.length>1)slide(dir);}
  // Current picture slides off one side, the next comes in from the other
  function slide(dir){
    if(busy||!lb)return;
    var next=(current+dir+imgs.length)%imgs.length;
    if(rm&&rm.matches){open(next);return;}
    busy=true;var w=window.innerWidth;
    lbImg.style.transition='transform .26s cubic-bezier(.4,0,.2,1),opacity .26s ease';
    lbImg.style.transform='translateX('+(-dir*w*0.9)+'px) rotate('+(-dir*4)+'deg)';lbImg.style.opacity='0';
    setTimeout(function(){
      if(!lb){busy=false;return;}
      open(next);
      lbImg.style.transition='none';lbImg.style.transform='translateX('+(dir*w*0.6)+'px)';lbImg.style.opacity='0';
      void lbImg.offsetWidth;
      lbImg.style.transition='transform .34s cubic-bezier(.2,.8,.2,1),opacity .28s ease';
      lbImg.style.transform='';lbImg.style.opacity='1';
      setTimeout(function(){busy=false;},300);
    },240);
  }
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
