(function(){
  'use strict';
  var $=function(s,c){return(c||document).querySelector(s)};
  var $$=function(s,c){return[].slice.call((c||document).querySelectorAll(s))};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var ss={get:function(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};
  var IMG='https://lh3.googleusercontent.com/gps-cs-s/';
  document.documentElement.classList.remove('no-js');
  document.body.classList.remove('no-js');

  /* ------------------------------------------------ images: blur-up + srcset */
  function buildPh(el){
    var id=el.getAttribute('data-img'); if(!id)return;
    var sizes=el.getAttribute('data-sizes')||'(max-width:900px) 90vw, 40vw';
    el.style.setProperty('--lq','url("'+IMG+id+'=w48")');
    var img=document.createElement('img');
    img.decoding='async';
    if(el.hasAttribute('data-eager')){img.loading='eager';img.setAttribute('fetchpriority','high')}else img.loading='lazy';
    img.alt=el.getAttribute('data-alt')||'';
    img.sizes=sizes;
    img.srcset=[480,800,1200,1600,2200].map(function(w){return IMG+id+'=w'+w+' '+w+'w'}).join(', ');
    img.src=IMG+id+'=w1200';
    var ar=el.getAttribute('data-ar'); if(ar) el.style.setProperty('--ar',ar);
    function ok(){el.classList.add('loaded')}
    img.addEventListener('load',ok);
    img.addEventListener('error',function(){el.classList.add('err');img.remove()});
    el.appendChild(img);
    if(img.complete&&img.naturalWidth)ok();
  }
  $$('.ph[data-img]').forEach(buildPh);

  /* ------------------------------------------------ preloader (first visit) & page transitions */
  var loader=$('#loader'), curtain=$('#curtain');
  var fromInternal=ss.get('kx-nav')==='1';
  ss.set('kx-nav','0');
  function startPage(){document.body.classList.add('ready');revealInit()}
  if(reduce){ if(loader)loader.remove(); startPage(); }
  else if(fromInternal){
    if(loader)loader.remove();
    curtain.classList.add('reveal');
    requestAnimationFrame(function(){requestAnimationFrame(function(){curtain.classList.add('go')})});
    setTimeout(startPage,250);
    setTimeout(function(){curtain.className='curtain'},1100);
  } else if(loader && !ss.get('kx-seen')){
    ss.set('kx-seen','1');
    var minT=1500,t0=Date.now();
    function finish(){var d=Math.max(0,minT-(Date.now()-t0));setTimeout(function(){loader.classList.add('done');setTimeout(startPage,250);setTimeout(function(){loader.remove()},1200)},d)}
    if(document.readyState==='complete')finish();else window.addEventListener('load',finish);
    setTimeout(function(){if(loader.isConnected&&!loader.classList.contains('done'))finish()},3500);
  } else { if(loader)loader.remove(); startPage(); }

  document.addEventListener('click',function(e){
    var a=e.target.closest('a'); if(!a)return;
    var href=a.getAttribute('href')||'';
    if(a.target==='_blank'||e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0)return;
    if(!/\.html(#.*)?$/.test(href)||/^https?:/.test(href))return;
    var here=location.pathname.split('/').pop()||'index.html';
    if(href.split('#')[0]===here){return}
    if(reduce)return;
    e.preventDefault();
    ss.set('kx-nav','1');
    document.body.classList.remove('menu-open');
    curtain.className='curtain';void curtain.offsetWidth;curtain.classList.add('cover');
    setTimeout(function(){location.href=href},650);
  });
  window.addEventListener('pageshow',function(e){if(e.persisted){curtain.className='curtain'}});

  /* ------------------------------------------------ split headings into lines (by <br> markers) */
  $$('.lines').forEach(function(el){
    var parts=el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML=parts.map(function(p){return '<span class="ln"><span>'+p.trim()+'</span></span>'}).join('');
  });

  /* ------------------------------------------------ reveal on scroll */
  var revealed=false;
  function revealInit(){
    if(revealed)return;revealed=true;
    var t=$$('.rv,.rv-s,.lines,[data-reveal]'),w=$$('.wipe');
    if(!('IntersectionObserver' in window)||reduce){t.concat(w).forEach(function(x){x.classList.add('in')});return}
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.14,rootMargin:'0px 0px -6% 0px'});
    t.forEach(function(x){io.observe(x)});
    /* clip-path:inset(100%) has no visible area, so watch the parent instead */
    var parents=[];w.forEach(function(x){if(parents.indexOf(x.parentElement)<0)parents.push(x.parentElement)});
    var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){$$('.wipe',e.target).forEach(function(x){x.classList.add('in')});io2.unobserve(e.target)}})},{threshold:.08});
    parents.forEach(function(p){io2.observe(p)});
  }

  /* ------------------------------------------------ counters */
  var cs=$$('[data-count]');
  function count(el){var to=parseFloat(el.dataset.count),dec=+(el.dataset.dec||0),t0=null,dur=1600;
    if(reduce){el.textContent=to.toFixed(dec).replace('.',',');return}
    requestAnimationFrame(function st(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/dur),e=1-Math.pow(1-p,4);el.textContent=(to*e).toFixed(dec).replace('.',',');if(p<1)requestAnimationFrame(st)});
  }
  if('IntersectionObserver' in window){var co=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);co.unobserve(e.target)}})},{threshold:.6});cs.forEach(function(c){co.observe(c)})}else cs.forEach(count);

  /* ------------------------------------------------ header / scroll */
  var header=$('#header'),mbar=$('#mbar'),totop=$('#totop'),last=0,tick=false;
  var ringC=totop?$('circle',totop):null,L=2*Math.PI*26;
  if(ringC){ringC.style.strokeDasharray=L;ringC.style.strokeDashoffset=L}
  var hs=$('.hscroll'),hsTrack=hs?$('.hs-track',hs):null,hsBar=hs?$('.hs-progress i',hs):null;
  var par=$$('[data-par]');
  function sizeHs(){
    if(!hs)return;
    if(innerWidth<900){hs.style.height='';return}
    var dist=hsTrack.scrollWidth-innerWidth;
    hs.style.height=(innerHeight+Math.max(0,dist))+'px';
  }
  function onScroll(){
    var y=pageYOffset,max=document.documentElement.scrollHeight-innerHeight;
    header.classList.toggle('scrolled',y>40);
    var open=document.body.classList.contains('menu-open');
    header.classList.toggle('hide',!open&&y>last+4&&y>300);
    if(y<last-4)header.classList.remove('hide');
    if(mbar)mbar.classList.toggle('show',y>420);
    if(totop){totop.classList.toggle('show',y>600);if(ringC)ringC.style.strokeDashoffset=L*(1-(max>0?y/max:0))}
    if(hs&&innerWidth>=900&&!reduce){
      var r=hs.getBoundingClientRect(),dist=hsTrack.scrollWidth-innerWidth,p=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));
      hsTrack.style.transform='translate3d('+(-dist*p)+'px,0,0)';
      if(hsBar)hsBar.style.transform='scaleX('+p+')';
    }
    if(!reduce)par.forEach(function(el){var r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;var c=(r.top+r.height/2-innerHeight/2)/innerHeight;el.style.transform='translate3d(0,'+(c*-(+el.dataset.par||40))+'px,0)'});
    last=y;tick=false;
  }
  addEventListener('scroll',function(){if(!tick){requestAnimationFrame(onScroll);tick=true}},{passive:true});
  addEventListener('resize',function(){sizeHs();onScroll()});
  addEventListener('load',function(){sizeHs();onScroll()});
  sizeHs();onScroll();
  if(totop)totop.addEventListener('click',function(){scrollTo({top:0,behavior:reduce?'auto':'smooth'})});

  /* ------------------------------------------------ nav pill */
  var nav=$('.nav');
  if(nav){
    var pill=$('.pill',nav),cur=$('a[aria-current=page]',nav);
    function moveTo(a){if(!a){pill.style.opacity=0;return}pill.style.opacity=1;pill.style.width=a.offsetWidth+'px';pill.style.transform='translateX('+a.offsetLeft+'px)'}
    moveTo(cur);
    $$('a',nav).forEach(function(a){a.addEventListener('mouseenter',function(){moveTo(a)})});
    nav.addEventListener('mouseleave',function(){moveTo(cur)});
    addEventListener('load',function(){moveTo(cur)});
  }

  /* ------------------------------------------------ mobile menu */
  var burger=$('#burger');
  if(burger)burger.addEventListener('click',function(){var o=!document.body.classList.contains('menu-open');document.body.classList.toggle('menu-open',o);burger.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''});
  $$('.mmenu a').forEach(function(a){a.addEventListener('click',function(){document.body.classList.remove('menu-open');document.body.style.overflow=''})});

  /* ------------------------------------------------ desktop-only flourishes */
  if(fine&&!reduce){
    var cur=$('#cur'),dot=$('.cur-dot',cur),ring=$('.cur-ring',cur),mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my;
    addEventListener('mousemove',function(e){if(!cur.classList.contains('on')){cur.classList.add('on');rx=e.clientX;ry=e.clientY}mx=e.clientX;my=e.clientY;dot.style.transform='translate('+mx+'px,'+my+'px)'},{passive:true});
    (function loop(){rx+=(mx-rx)*.16;ry+=(my-ry)*.16;ring.style.transform='translate('+rx+'px,'+ry+'px)';requestAnimationFrame(loop)})();
    document.addEventListener('mouseover',function(e){
      var v=e.target.closest('[data-view]'),l=e.target.closest('a,button');
      cur.classList.toggle('view',!!v);cur.classList.toggle('link',!v&&!!l);
    });
    document.addEventListener('mouseleave',function(){cur.classList.remove('on')});
    $$('.mag').forEach(function(b){
      b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.22)+'px,'+((e.clientY-r.top-r.height/2)*.35)+'px)'});
      b.addEventListener('mouseleave',function(){b.style.transform=''});
    });
    $$('.scard').forEach(function(c){c.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')})});
    var col=$('.collage');
    if(col){var cs2=$$('.c',col);addEventListener('mousemove',function(e){var x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;cs2.forEach(function(c,i){var k=(i+1)*10;c.style.translate=(x*k)+'px '+(y*k)+'px'})},{passive:true})}
  }

  /* ------------------------------------------------ lightbox */
  var lb=$('#lb');
  if(lb){
    var items=$$('[data-lb]'),lbImg=$('img',lb),cap=$('.lb-c',lb),idx=0;
    function show(i){idx=(i+items.length)%items.length;var it=items[idx];lbImg.classList.remove('ok');lbImg.onload=function(){lbImg.classList.add('ok')};lbImg.src=IMG+it.getAttribute('data-lb')+'=w2000';lbImg.alt=it.getAttribute('data-cap')||'';cap.innerHTML='<b></b> &nbsp;·&nbsp; '+(idx+1)+' / '+items.length;$('b',cap).textContent=it.getAttribute('data-cap')||''}
    function open(i){show(i);lb.classList.add('open');document.body.style.overflow='hidden'}
    function close(){lb.classList.remove('open');document.body.style.overflow=''}
    items.forEach(function(it,i){it.tabIndex=0;it.addEventListener('click',function(){open(i)});it.addEventListener('keydown',function(e){if(e.key==='Enter')open(i)})});
    $('.lb-x',lb).onclick=close;$('.lb-p',lb).onclick=function(){show(idx-1)};$('.lb-n',lb).onclick=function(){show(idx+1)};
    lb.addEventListener('click',function(e){if(e.target===lb||e.target.classList.contains('lb-stage'))close()});
    document.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(idx-1);if(e.key==='ArrowRight')show(idx+1)});
    var tx=null;lb.addEventListener('touchstart',function(e){tx=e.touches[0].clientX},{passive:true});
    lb.addEventListener('touchend',function(e){if(tx===null)return;var d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)show(idx+(d<0?1:-1));tx=null});
  }

  /* ------------------------------------------------ opening hours */
  var nowEl=$('#now');
  try{
    var p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Warsaw',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});
    var m=(+p.hour%24)*60+(+p.minute),on=p.weekday!=='Sun'&&m>=420&&m<1020;
    if(nowEl){nowEl.textContent=on?'Teraz otwarte':'Teraz zamknięte';if(on)nowEl.classList.add('on')}
    var map={Mon:'pn',Tue:'pn',Wed:'pn',Thu:'pn',Fri:'pn',Sat:'sb',Sun:'nd'};
    var row=$('.hours [data-day="'+map[p.weekday]+'"]');if(row)row.classList.add('today');
  }catch(e){if(nowEl)nowEl.remove()}
  $$('.year').forEach(function(y){y.textContent=new Date().getFullYear()});
})();
