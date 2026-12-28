// Site menu: button at the top left of every page, opens a drawer listing every app and its pages.
(function(){
  var PLAY='https://play.google.com/store/apps/details?id=com.james.pianoscales';
  var GROUPS=[
    {name:'Piano Scales Lab',base:'/piano-scales-lab',links:[
      ['About the app','/piano-scales-lab/'],['Open web app','/Apps/Scales-App.html'],['Get it on Google Play',PLAY],
      ['User guide','/piano-scales-lab/guide'],['Scales & Arpeggios','/piano-scales-lab/scales'],['Chord Progressions','/piano-scales-lab/chords'],
      ['All Chords','/piano-scales-lab/all-chords'],['Circle of Fifths','/piano-scales-lab/circle-of-fifths'],['Fingering Editor','/piano-scales-lab/fingering'],
      ['Metronome','/piano-scales-lab/metro'],['Synth & Sound','/piano-scales-lab/synth'],
      ['Glossary','/piano-scales-lab/glossary'],['Music Theory','/piano-scales-lab/info'],['Themes & Settings','/piano-scales-lab/settings']]},
    {name:'Pads Loop Lab',base:'/pads-lab',links:[
      ['About the app','/pads-lab/'],['Open web app','/Apps/Pads-App.html'],['User guide','/pads-lab/guide'],
      ['Loops','/pads-lab/loops'],['Melody','/pads-lab/melody-loops'],['Chords','/pads-lab/chords'],['Loops','/pads-lab/loops'],['Melody','/pads-lab/melody-loops'],['Chords','/pads-lab/chords'],['Drums','/pads-lab/drums'],['Samples','/pads-lab/samples'],['Effects','/pads-lab/effects'],['Steps','/pads-lab/steps'],['Settings','/pads-lab/settings']]},
    {name:'Lyrics Lab',base:'/lyrics-lab',links:[
      ['About the app','/lyrics-lab/'],['Open web app','/Apps/Lyrics-App.html'],['User guide','/lyrics-lab/guide']]}
  ];
  var wrap=document.querySelector('.site-header .wrap');if(!wrap)return;
  var path=location.pathname.replace(/\.html$/,'').replace(/\/index$/,'/');
  function same(h){var p=h.replace(/\.html$/,'');return p===path||p+'/'===path||p===path+'/';}
  function el(t,a,txt){var e=document.createElement(t);for(var k in a)e.setAttribute(k,a[k]);if(txt)e.textContent=txt;return e;}

  var btn=el('button',{'class':'menu-btn',type:'button','aria-label':'Open menu','aria-expanded':'false','aria-controls':'site-menu'});
  btn.innerHTML='<svg class="burger" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path class="b1" d="M4 7h16"/><path class="b2" d="M4 12h16"/><path class="b3" d="M4 17h16"/></svg>';
  var lead=el('div',{'class':'header-lead'});wrap.insertBefore(lead,wrap.firstChild);
  lead.appendChild(btn);lead.appendChild(wrap.querySelector('.site-name'));

  var shade=el('div',{'class':'menu-shade',hidden:''});
  var panel=el('nav',{'class':'menu-panel',id:'site-menu','aria-label':'Site menu',hidden:''});
  var head=el('div',{'class':'menu-head'});
  var close=el('button',{'class':'menu-close',type:'button','aria-label':'Close menu'});
  close.innerHTML='<svg class="burger" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path class="b1" d="M4 7h16"/><path class="b2" d="M4 12h16"/><path class="b3" d="M4 17h16"/></svg>';
  var hm=el('a',{href:'/','class':'menu-home'});hm.innerHTML='Data Etude <span class="brand-pk">Studios</span>';head.appendChild(close);head.appendChild(hm);panel.appendChild(head);
  var list=el('div',{'class':'menu-list'});panel.appendChild(list);
  GROUPS.forEach(function(g){
    var d=el('details',{'class':'menu-group'});
    if(path.indexOf(g.base)===0)d.open=true;
    var s=el('summary',{},g.name);d.appendChild(s);
    var ul=el('div',{'class':'menu-links'});
    var gi=g.links.map(function(l){return l[0];}).indexOf('User guide');
    var sub=null;
    g.links.forEach(function(l,i){
      var a=el('a',{href:l[1]},l[0]);
      if(i<=gi)a.className='menu-key';
      var cur=l[1].indexOf('http')!==0&&same(l[1]);
      if(cur)a.setAttribute('aria-current','page');
      if(i>gi){
        if(!sub){sub=el('details',{'class':'menu-subgroup'});sub.appendChild(el('summary',{},'Help pages'));
          var box=el('div',{'class':'menu-sublinks'});sub.appendChild(box);ul.appendChild(sub);}
        if(cur)sub.open=true;
        sub.lastChild.appendChild(a);
      } else ul.appendChild(a);
    });
    d.appendChild(ul);list.appendChild(d);
  });
  var foot=el('div',{'class':'menu-foot'});
  foot.appendChild(el('a',{href:'mailto:support@dataetude.co.uk'},'support@dataetude.co.uk'));
  foot.appendChild(el('a',{href:'/privacy'},'Privacy policy'));
  list.appendChild(foot);
  document.body.appendChild(shade);document.body.appendChild(panel);

  var isOpen=false;
  function open(){if(isOpen)return;isOpen=true;shade.hidden=false;panel.hidden=false;
    void panel.offsetWidth;document.documentElement.classList.add('menu-open');
    btn.setAttribute('aria-expanded','true');
    try{history.pushState({menu:1},'');}catch(e){}
    var cur=panel.querySelector('[aria-current]')||close;cur.focus({preventScroll:false});}
  function shut(fromPop){if(!isOpen)return;isOpen=false;document.documentElement.classList.remove('menu-open');
    btn.setAttribute('aria-expanded','false');
    setTimeout(function(){if(!isOpen){shade.hidden=true;panel.hidden=true;}},220);
    if(!fromPop&&history.state&&history.state.menu){try{history.back();}catch(e){}}
    btn.focus();}
  btn.addEventListener('click',open);close.addEventListener('click',function(){shut();});
  shade.addEventListener('click',function(){shut();});
  // Phone back button closes the menu instead of leaving the page
  window.addEventListener('popstate',function(){if(isOpen)shut(true);});
  document.addEventListener('keydown',function(e){if(isOpen&&e.key==='Escape')shut();});
  // Following a link inside the menu: drop the history entry first so Back works normally afterwards
  panel.addEventListener('click',function(e){var a=e.target.closest('a');if(!a||!isOpen)return;
    var href=a.getAttribute('href');if(href.indexOf('#')===0)return;
    e.preventDefault();isOpen=false;document.documentElement.classList.remove('menu-open');
    var go=function(){location.href=href;};
    if(history.state&&history.state.menu){window.addEventListener('popstate',go,{once:true});history.back();}else go();});
})();
