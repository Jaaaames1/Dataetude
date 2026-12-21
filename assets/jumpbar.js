// Pinned section chips for the guide pages: same behaviour as the Glossary's bar.
(function(){
  var pills=[].slice.call(document.querySelectorAll('#pills a')),secs=pills.map(function(a){return document.getElementById(a.dataset.sec);});
  var bar=document.getElementById('secbar'),top=document.getElementById('totop');if(!bar||!top)return;
  var barTop=bar.getBoundingClientRect().top+window.scrollY;
  function setOn(id){pills.forEach(function(a){var on=a.dataset.sec===id;a.classList.toggle('on',on);
    if(on){var p=a.parentNode,l=a.offsetLeft-p.offsetLeft,r=l+a.offsetWidth;if(l<p.scrollLeft+8||r>p.scrollLeft+p.clientWidth-8)p.scrollLeft=l-p.clientWidth/2+a.offsetWidth/2;}});}
  var lock=null,lockT=0;
  pills.forEach(function(a){a.addEventListener('click',function(){lock=a.dataset.sec;setOn(lock);clearTimeout(lockT);lockT=setTimeout(function(){lock=null;},1500);});});
  function onScroll(){
    if(lock){clearTimeout(lockT);lockT=setTimeout(function(){lock=null;onScroll();},150);top.classList.toggle('show',window.scrollY>barTop+200);return;}
    var y=bar.getBoundingClientRect().bottom+40,cur=null;
    secs.forEach(function(s){if(s.getBoundingClientRect().top<=y)cur=s.id;});
    if(!cur){var f=secs[0];cur=f&&f.getBoundingClientRect().top<window.innerHeight?f.id:null;}
    setOn(cur);
    top.classList.toggle('show',window.scrollY>barTop+200);
  }
  function margins(){var h=bar.offsetHeight+10;secs.forEach(function(s){s.style.scrollMarginTop=h+'px';});}
  margins();window.addEventListener('resize',margins);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(margins);
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  top.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});
})();
