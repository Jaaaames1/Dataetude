// Screenshot viewer: tap a screenshot to open it full screen.
// Close with the X, a tap outside the picture, Esc, a swipe up or down, or the phone's Back button.
// Swipe left/right or use the arrow keys to move between screenshots.
// Swipes use springs that start from where the picture is and carry on at the finger's speed,
// so a flick, a slow drag and a grab mid-flight all feel continuous.
(function(){
  var imgs=Array.from(document.querySelectorAll('.screenshot-item img, .shots img'));
  if(!imgs.length)return;
  var lastTouch=0,current=0,lb=null,lbImg=null,lbCounter=null,lastFocus=null,viaKey=false;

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
        lbImg.style.transition='none';SP.stop();
        if(e.touches.length===2){mode='pinch';pd0=dist(e.touches[0],e.touches[1]);ps0=Z.s;ptx0=Z.x;pty0=Z.y;pm=mid(e.touches[0],e.touches[1]);return;}
        if(e.touches.length!==1)return;
        sx=e.touches[0].clientX-P.x;sy=e.touches[0].clientY-P.y;dx=P.x;dy=P.y;axis=P.x?'x':(P.y?'y':null);t0=Date.now();hist=[];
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
        if(!axis&&(Math.abs(dx)>10||Math.abs(dy)>10))axis=Math.abs(dx)>Math.abs(dy)?'x':'y';
        track(e.touches[0]);
        if(axis==='x'){P.x=imgs.length<2?rubber(dx,innerWidth):dx;P.y=0;render();}
        else if(axis==='y'){P.y=dy;P.x=0;render();}
      },{passive:true});
      lb.addEventListener('touchend',function(e){
        if(mode==='pinch'){if(e.touches.length===0){mode=null;if(Z.s<1.05)resetZ(true);}else if(e.touches.length===1){mode='pan';sx=e.touches[0].clientX;sy=e.touches[0].clientY;ptx0=Z.x;pty0=Z.y;}return;}
        var moved=Math.abs(dx)>10||Math.abs(dy)>10,now=Date.now(),t=e.changedTouches[0];lastTouch=now;
        if(!moved&&now-t0<250){
          if(now-lastTap<320){lastTap=0;toggleZoom(t.clientX,t.clientY);mode=null;return;}
          lastTap=now;
        }
        if(mode==='pan'){mode=null;return;}
        if(mode!=='swipe'){mode=null;return;}
        mode=null;if(!axis){if(P.x||P.y)settle(0,0);return;}
        var v=velocity();
        if(axis==='x'){
          var endX=P.x+project(v.x,0.99);
          if(imgs.length>1&&Math.abs(endX)>innerWidth*0.3)slide(endX<0?1:-1,v.x);
          else SP.to('x',0,v.x,1,0.35);
        }else{
          var endY=P.y+project(v.y,0.99);
          if(Math.abs(endY)>innerHeight*0.25)dismiss(endY>0?1:-1,v.y);
          else SP.to('y',0,v.y,1,0.35);
        }
      });
      // Desktop: scroll wheel zooms around the pointer, double-click toggles, drag pans while zoomed
      lb.addEventListener('wheel',function(e){e.preventDefault();lbImg.style.transition='none';
        var ns=Math.min(4,Math.max(1,Z.s*Math.exp(-e.deltaY*0.0015)));zoomAt(ns,e.clientX,e.clientY,Z.s,Z.x,Z.y);if(Z.s<1.02)resetZ(false);},{passive:false});
      lbImg.addEventListener('dblclick',function(e){if(Date.now()-lastTouch<800)return;toggleZoom(e.clientX,e.clientY);});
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
  var rm=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;
  function preload(i){var el=imgs[(i+imgs.length)%imgs.length],im=new Image();im.src=el.dataset.full||el.src;}
  function nav(dir){if(imgs.length>1){SP.stop();P.x=P.y=0;slide(dir);}}
  // Swipe position of the open picture (separate from zoom) and its springs
  var P={x:0,y:0},hist=[];
  function render(){
    if(!lbImg)return;
    if(!P.x&&!P.y){applyZ();if(lb)lb.style.backgroundColor='';return;}
    var sc=1-Math.min(Math.abs(P.y)/1600,.12);
    lbImg.style.transform='translate('+P.x+'px,'+P.y+'px) rotate('+(P.x/90)+'deg) scale('+sc+')';
    lb.style.backgroundColor=P.y?'rgba(5,4,9,'+Math.max(0,0.94-Math.abs(P.y)/500)+')':'';
  }
  function track(t){var now=performance.now();hist.push({t:now,x:t.clientX,y:t.clientY});while(hist.length>2&&now-hist[0].t>100)hist.shift();}
  function velocity(){if(hist.length<2)return{x:0,y:0};var a=hist[0],b=hist[hist.length-1],dt=(b.t-a.t)/1000;
    if(dt<=0||performance.now()-b.t>80)return{x:0,y:0};return{x:(b.x-a.x)/dt,y:(b.y-a.y)/dt};}
  // Where a flick would come to rest (Apple's deceleration projection)
  function project(v,d){return (v/1000)*d/(1-d);}
  // Resistance past the edge instead of a hard stop
  function rubber(o,dim){return (o*dim*0.55)/(dim+0.55*Math.abs(o));}
  // Spring with Apple-style damping ratio and response (seconds), started from the live position and velocity
  var SP=(function(){
    var raf=0,axisK=null,target=0,vel=0,k=0,c=0,done=null,last=0;
    function step(now){
      var dt=Math.min(0.032,(now-last)/1000);last=now;
      var x=P[axisK],steps=4,h=dt/steps;
      for(var i=0;i<steps;i++){var acc=-k*(x-target)-c*vel;vel+=acc*h;x+=vel*h;}
      P[axisK]=x;
      if(Math.abs(x-target)<0.5&&Math.abs(vel)<20){P[axisK]=target;render();raf=0;var d=done;done=null;if(d)d();return;}
      if(done&&done.early&&done.early())return;
      render();raf=requestAnimationFrame(step);
    }
    return{
      to:function(ax,t,v0,zeta,resp,cb){if(raf)cancelAnimationFrame(raf);axisK=ax;target=t;vel=v0||0;
        k=Math.pow(2*Math.PI/resp,2);c=4*Math.PI*zeta/resp;done=cb||null;last=performance.now();raf=requestAnimationFrame(step);},
      stop:function(){if(raf)cancelAnimationFrame(raf);raf=0;done=null;},
      vel:function(){return vel;}
    };
  })();
  function settle(){SP.to(P.x?'x':'y',0,0,1,0.35);}
  function reduced(){return rm&&rm.matches;}
  // Next picture: the current one carries on off-screen at the finger's speed, the next arrives from the other side
  function slide(dir,v0){
    if(!lb)return;
    var next=(current+dir+imgs.length)%imgs.length;
    if(reduced()){P.x=P.y=0;lbImg.style.transition='opacity .2s ease';lbImg.style.opacity='0';
      setTimeout(function(){if(!lb)return;open(next);render();lbImg.style.opacity='1';},180);return;}
    var w=innerWidth,v=v0||-dir*1800;
    var cb=function(){
      if(!lb)return;open(next);
      P.x=dir*w*0.85;render();
      SP.to('x',0,-dir*Math.max(600,Math.abs(SP.vel())*0.6),0.85,0.38);
    };
    cb.early=function(){if(Math.abs(P.x)>=w*0.85){SP.stop();cb();return true;}return false;};
    SP.to('x',-dir*w*1.1,v,1,0.3,cb);
  }
  function dismiss(dir,v0){
    if(reduced()){close();return;}
    var h=innerHeight,cb=function(){close();};
    cb.early=function(){if(Math.abs(P.y)>=h*0.7){SP.stop();close();return true;}return false;};
    SP.to('y',dir*h,v0||dir*1500,1,0.3,cb);
  }
  function close(fromBack){
    if(lb&&lb.parentNode){
      SP.stop();P.x=P.y=0;lb.parentNode.removeChild(lb);lb=null;document.documentElement.classList.remove('lb-open');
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
