// Screenshot viewer: tap a screenshot to open it full screen.
// Close with the X, a tap outside the picture, Esc, a swipe up or down, or the phone's Back button.
// Swipe left/right or use the arrow keys to move between screenshots.
(function(){
  var imgs=Array.from(document.querySelectorAll('.screenshot-item img, .shots img'));
  if(!imgs.length)return;
  var current=0,lb=null,lbImg=null,lbCounter=null,lastFocus=null,viaKey=false;

  function open(idx){
    current=idx;
    if(!lb){
      lastFocus=viaKey?document.activeElement:null;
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
      // Touch: pinch to zoom, double-tap to zoom, drag to pan while zoomed,
      // otherwise the picture follows the finger to swipe between screenshots or close.
      var sx=0,sy=0,dx=0,dy=0,axis=null,mode=null,t0=0,lastTap=0,pd0=0,ps0=1,ptx0=0,pty0=0,pm=null;
      function dist(a,b){return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);}
      function mid(a,b){return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2};}
      lb.addEventListener('touchstart',function(e){
        if(busy)return;lbImg.style.transition='none';
        if(e.touches.length===2){mode='pinch';pd0=dist(e.touches[0],e.touches[1]);ps0=Z.s;ptx0=Z.x;pty0=Z.y;pm=mid(e.touches[0],e.touches[1]);return;}
        if(e.touches.length!==1)return;
        sx=e.touches[0].clientX;sy=e.touches[0].clientY;dx=dy=0;axis=null;t0=Date.now();
        mode=Z.s>1.01?'pan':'swipe';ptx0=Z.x;pty0=Z.y;
      },{passive:true});
      lb.addEventListener('touchmove',function(e){
        if(mode==='pinch'&&e.touches.length===2){
          var m=mid(e.touches[0],e.touches[1]),ns=Math.min(4,Math.max(1,ps0*dist(e.touches[0],e.touches[1])/pd0));
          zoomAt(ns,m.x,m.y,ps0,ptx0+(m.x-pm.x),pty0+(m.y-pm.y));return;}
        if(e.touches.length!==1)return;
        dx=e.touches[0].clientX-sx;dy=e.touches[0].clientY-sy;
        if(mode==='pan'){Z.x=ptx0+dx;Z.y=pty0+dy;clampZ();applyZ();return;}
        if(mode!=='swipe')return;
        if(!axis&&(Math.abs(dx)>8||Math.abs(dy)>8))axis=Math.abs(dx)>Math.abs(dy)?'x':'y';
        if(axis==='x'){var edge=(imgs.length<2)?0.25:1;lbImg.style.transform='translateX('+dx*edge+'px) rotate('+(dx*edge/60)+'deg)';}
        else if(axis==='y'){lbImg.style.transform='translateY('+dy+'px) scale('+(1-Math.min(Math.abs(dy)/1600,.12))+')';lb.style.backgroundColor='rgba(5,4,9,'+(0.94-Math.min(Math.abs(dy)/500,.6))+')';}
      },{passive:true});
      lb.addEventListener('touchend',function(e){
        if(mode==='pinch'){if(e.touches.length===0){mode=null;if(Z.s<1.05)resetZ(true);}else if(e.touches.length===1){mode='pan';sx=e.touches[0].clientX;sy=e.touches[0].clientY;ptx0=Z.x;pty0=Z.y;}return;}
        var moved=Math.abs(dx)>10||Math.abs(dy)>10,now=Date.now(),t=e.changedTouches[0];
        if(!moved&&now-t0<250){
          if(now-lastTap<320){lastTap=0;toggleZoom(t.clientX,t.clientY);mode=null;return;}
          lastTap=now;
        }
        if(mode==='pan'){mode=null;return;}
        if(mode!=='swipe'){mode=null;return;}
        mode=null;var fast=(now-t0)<250;
        if(axis==='x'&&imgs.length>1&&(Math.abs(dx)>70||(fast&&Math.abs(dx)>30))){slide(dx<0?1:-1);}
        else if(axis==='y'&&(Math.abs(dy)>110||(fast&&Math.abs(dy)>50))){lbImg.style.transition='transform .22s ease,opacity .22s ease';lbImg.style.transform='translateY('+(dy>0?1:-1)*window.innerHeight*0.6+'px)';lbImg.style.opacity='0';lb.style.transition='background-color .22s ease';lb.style.backgroundColor='rgba(5,4,9,0)';setTimeout(function(){close();},200);}
        else if(axis){lbImg.style.transition='transform .3s cubic-bezier(.2,.8,.2,1)';lbImg.style.transform='';lb.style.backgroundColor='';}
      });
      // Desktop: scroll wheel zooms around the pointer, double-click toggles, drag pans while zoomed
      lb.addEventListener('wheel',function(e){e.preventDefault();lbImg.style.transition='none';
        var ns=Math.min(4,Math.max(1,Z.s*Math.exp(-e.deltaY*0.0015)));zoomAt(ns,e.clientX,e.clientY,Z.s,Z.x,Z.y);if(Z.s<1.02)resetZ(false);},{passive:false});
      lbImg.addEventListener('dblclick',function(e){toggleZoom(e.clientX,e.clientY);});
      var md=null;
      lbImg.addEventListener('mousedown',function(e){if(Z.s<=1.01)return;e.preventDefault();md={x:e.clientX,y:e.clientY,tx:Z.x,ty:Z.y};lbImg.style.transition='none';});
      window.addEventListener('mousemove',function(e){if(!md||!lb)return;Z.x=md.tx+e.clientX-md.x;Z.y=md.ty+e.clientY-md.y;clampZ();applyZ();});
      window.addEventListener('mouseup',function(){md=null;});
      if(viaKey)x.focus({preventScroll:true});
    }
    Z.s=1;Z.x=0;Z.y=0;if(lb)lb.classList.remove('zoomed');
    lbImg.src=imgs[current].dataset.full||imgs[current].src;
    lbImg.alt=imgs[current].alt;
    lbCounter.textContent=(current+1)+' / '+imgs.length;
    preload(current+1);preload(current-1);
  }
  // Zoom state: scale and offset of the open screenshot
  var Z={s:1,x:0,y:0};
  function applyZ(){lbImg.style.transform=(Z.s>1.001||Z.x||Z.y)?'translate('+Z.x+'px,'+Z.y+'px) scale('+Z.s+')':'';
    if(lb)lb.classList.toggle('zoomed',Z.s>1.01);}
  function clampZ(){var w=lbImg.offsetWidth,h=lbImg.offsetHeight,mx=Math.max(0,(w*Z.s-window.innerWidth)/2+24),my=Math.max(0,(h*Z.s-window.innerHeight)/2+24);
    if(Z.s<=1.01){mx=my=0;}Z.x=Math.max(-mx,Math.min(mx,Z.x));Z.y=Math.max(-my,Math.min(my,Z.y));}
  function zoomAt(ns,px,py,s0,tx0,ty0){
    var cx=lbImg.offsetLeft+lbImg.offsetWidth/2,cy=lbImg.offsetTop+lbImg.offsetHeight/2;
    var qx=(px-cx-tx0)/s0,qy=(py-cy-ty0)/s0;
    Z.s=ns;Z.x=px-cx-ns*qx;Z.y=py-cy-ns*qy;clampZ();applyZ();}
  function resetZ(anim){Z.s=1;Z.x=0;Z.y=0;if(anim)lbImg.style.transition='transform .25s cubic-bezier(.2,.8,.2,1)';applyZ();}
  function toggleZoom(px,py){lbImg.style.transition='transform .28s cubic-bezier(.2,.8,.2,1)';
    if(Z.s>1.01)resetZ(false);else zoomAt(2.5,px,py,1,0,0);}
  var busy=false,rm=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;
  function preload(i){var el=imgs[(i+imgs.length)%imgs.length],im=new Image();im.src=el.dataset.full||el.src;}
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
    if(e.key==='Escape'){close();return;}
    if(e.key==='+'||e.key==='='){lbImg.style.transition='transform .2s ease';zoomAt(Math.min(4,Z.s*1.4),innerWidth/2,innerHeight/2,Z.s,Z.x,Z.y);return;}
    if(e.key==='-'){lbImg.style.transition='transform .2s ease';var n=Math.max(1,Z.s/1.4);if(n<1.02)resetZ(false);else zoomAt(n,innerWidth/2,innerHeight/2,Z.s,Z.x,Z.y);return;}
    if(Z.s>1.01)return;
    if(e.key==='ArrowRight')nav(1);else if(e.key==='ArrowLeft')nav(-1);
  });
  window.addEventListener('popstate',function(){if(lb)close(true);});
  imgs.forEach(function(img,i){
    img.setAttribute('tabindex','0');img.setAttribute('role','button');
    img.setAttribute('aria-label',(img.alt||'Screenshot')+', open larger');
    img.addEventListener('click',function(){viaKey=false;img.blur();open(i);});
    img.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();viaKey=true;open(i);}});
  });
})();
