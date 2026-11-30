// theme toggle
(function(){
  var root=document.documentElement, btn=document.getElementById('themeBtn');
  try{var saved=localStorage.getItem('theme'); if(saved) root.setAttribute('data-theme',saved);}catch(e){}
  btn.addEventListener('click',function(){
    var cur=root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
    var next=cur==='dark'?'light':'dark';
    root.setAttribute('data-theme',next);
    try{localStorage.setItem('theme',next);}catch(e){}
  });
  document.getElementById('yr').textContent=new Date().getFullYear();
})();

// lightbox: open images in-page instead of a new tab
(function(){
  var lb=document.getElementById('lb'); if(!lb) return; var img=lb.querySelector('img'), cap=lb.querySelector('figcaption');
  var links=[].slice.call(document.querySelectorAll('a[data-lightbox]')), i=0, last=null;
  function show(n){
    i=(n+links.length)%links.length; var a=links[i], t=a.querySelector('img');
    img.src=a.getAttribute('href'); img.alt=t?t.alt:'';
    var fc=a.closest('figure')&&a.closest('figure').querySelector('figcaption');
    cap.textContent=fc?fc.textContent:(t?t.alt:'');
  }
  function open(n){ last=document.activeElement; show(n); lb.hidden=false; lb.classList.add('open'); document.body.style.overflow='hidden'; lb.querySelector('.x').focus(); }
  function close(){ lb.classList.remove('open'); lb.hidden=true; document.body.style.overflow=''; img.src=''; if(last) last.focus(); }
  links.forEach(function(a,n){ a.addEventListener('click',function(e){ e.preventDefault(); open(n); }); });
  lb.querySelector('.x').addEventListener('click',close);
  lb.querySelector('.prev').addEventListener('click',function(){show(i-1)});
  lb.querySelector('.next').addEventListener('click',function(){show(i+1)});
  lb.addEventListener('click',function(e){ if(e.target===lb) close(); });
  document.addEventListener('keydown',function(e){
    if(!lb.classList.contains('open')) return;
    if(e.key==='Escape') close(); else if(e.key==='ArrowLeft') show(i-1); else if(e.key==='ArrowRight') show(i+1);
  });
})();

// rover competition video switcher (loads YouTube only on click)
(function(){
  var box=document.getElementById('roverPlayer'), cap=document.getElementById('roverCap');
  if(!box) return;
  function play(){
    box.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+box.dataset.vid+'?autoplay=1&rel=0" title="OzU Rover Team video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  }
  box.querySelector('.play').addEventListener('click',play);
  document.querySelectorAll('button.badge').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('button.badge').forEach(function(x){x.classList.remove('active')});
      b.classList.add('active'); cap.textContent=b.dataset.cap;
      var playing=!!box.querySelector('iframe');
      if(playing){ box.dataset.vid=b.dataset.vid; play(); }
      else { var btn=box.querySelector('.play').outerHTML; box.dataset.vid=b.dataset.vid; box.innerHTML='<img alt="" src="https://i.ytimg.com/vi/'+b.dataset.vid+'/hqdefault.jpg">'+btn; box.querySelector('.play').addEventListener('click',play); }
    });
  });
})();

// reveal on scroll
(function(){
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return;}
  var io=new IntersectionObserver(function(entries){entries.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}})},{threshold:.08});
  els.forEach(function(e){io.observe(e)});
})();

// hero: streamlines of potential flow around the initials "dfc"
// (flow around an ellipse fitted to the text: cylinder solution in stretched coordinates)
(function(){
  var c=document.getElementById('flow'); if(!c) return; var ctx=c.getContext('2d');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W,H,dpr,cx,cy,A,B,fs,parts=[],N,TXT='dfc';
  function rgb(){return getComputedStyle(document.documentElement).getPropertyValue('--flow').trim()}
  function font(){return '500 '+fs+'px "JetBrains Mono", ui-monospace, monospace'}
  function resize(){
    dpr=Math.min(window.devicePixelRatio||1,2);
    W=c.clientWidth;H=c.clientHeight;
    c.width=W*dpr;c.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    if(W>700){fs=Math.min(H*0.24,130);cx=W*0.78;cy=H*0.5;}
    else{fs=Math.min(W*0.09,38);cx=W*0.80;cy=H-fs*0.85;}
    ctx.font=font();
    var tw=ctx.measureText(TXT).width;
    A=tw/2+fs*0.22; B=fs*0.40+fs*0.20;
    N=Math.round(W*H/2600);
    parts=[];for(var i=0;i<N;i++)parts.push(spawn(true));
    ctx.clearRect(0,0,W,H);
  }
  function inside(x,y,k){var dx=(x-cx)/A,dy=(y-cy)/B;return dx*dx+dy*dy<k}
  function spawn(anywhere){
    var p;
    do{p={x:anywhere?Math.random()*W:-10-Math.random()*40,y:Math.random()*H,age:0,life:200+Math.random()*300};}
    while(inside(p.x,p.y,1.1));
    return p;
  }
  function vel(x,y){
    var dx=(x-cx)/A,dy=(y-cy)/B,r2=dx*dx+dy*dy;
    if(r2<1)return [0,0];
    var r4=r2*r2;
    return [1-(dx*dx-dy*dy)/r4, -2*dx*dy/r4*(B/A)];
  }
  var U=1.4;
  function step(){
    var col=rgb();
    ctx.globalCompositeOperation='destination-out';
    ctx.fillStyle='rgba(0,0,0,0.035)';ctx.fillRect(0,0,W,H);
    ctx.globalCompositeOperation='source-over';
    ctx.lineWidth=1.1;
    for(var i=0;i<parts.length;i++){
      var p=parts[i],v=vel(p.x,p.y),sp=Math.hypot(v[0],v[1]);
      var nx=p.x+v[0]*U,ny=p.y+v[1]*U;
      var a=Math.min(0.75,0.25+0.3*sp)*Math.min(1,p.age/30);
      ctx.strokeStyle='rgba('+col+','+a.toFixed(3)+')';
      ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(nx,ny);ctx.stroke();
      p.x=nx;p.y=ny;p.age++;
      // left the screen: re-enter upstream; died of old age or hit the body: reappear anywhere,
      // so particle density stays even across the whole width (they fade in via age)
      if(p.x>W+10||p.y<-10||p.y>H+10)parts[i]=spawn(false);
      else if(p.age>p.life||inside(p.x,p.y,1))parts[i]=spawn(true);
    }
    // the body: the initials
    ctx.font=font();ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='rgba('+col+',0.95)';
    ctx.fillText(TXT,cx,cy+fs*0.04);
    if(!reduce)requestAnimationFrame(step);
  }
  resize();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(resize);
  if(reduce){for(var k=0;k<160;k++)step();}else requestAnimationFrame(step);
  var t;window.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(resize,150)});
})();

// video tabs on project pages
(function(){
  var p=document.getElementById('vtabPlayer'); if(!p) return;
  document.querySelectorAll('.vtab').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('.vtab').forEach(function(x){x.classList.remove('active')}); b.classList.add('active');
      p.querySelector('iframe').src='https://www.youtube-nocookie.com/embed/'+b.dataset.vid+'?rel=0';
    });
  });
})();

// .cfd <-> dfc (initials): c and d swap places along arcs, c over the top, d underneath
(function(){
  var b=document.querySelector('nav .brand'), f=b&&b.querySelector('.flip');
  if(!f||f.children.length!==3) return;
  var c=f.children[0], d=f.children[2];
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var p=0, target=0, raf=null, last=0, DUR=650;
  function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function render(){
    var D=d.offsetLeft-c.offsetLeft, H=c.offsetHeight*0.55, e=ease(p), lift=Math.sin(Math.PI*e)*H;
    c.style.transform='translate('+(D*e).toFixed(2)+'px,'+(-lift).toFixed(2)+'px)';
    d.style.transform='translate('+(-D*e).toFixed(2)+'px,'+lift.toFixed(2)+'px)';
  }
  function tick(now){
    var dt=last?now-last:16; last=now;
    var step=dt/DUR;
    p = target>p ? Math.min(target,p+step) : Math.max(target,p-step);
    render();
    if(p!==target) raf=requestAnimationFrame(tick); else {raf=null; last=0;}
  }
  function go(to,hint){
    target=to; b.classList.toggle('revealing',hint);
    if(reduce){p=to;render();return;}
    if(!raf) raf=requestAnimationFrame(tick);
  }
  b.addEventListener('mouseenter',function(){go(1,true)});
  b.addEventListener('mouseleave',function(){go(0,false)});
  b.addEventListener('focus',function(){go(1,true)});
  b.addEventListener('blur',function(){go(0,false)});
  if(!document.querySelector('header.hero')||reduce) return;
  setTimeout(function(){ go(1,true); setTimeout(function(){ go(0,false); },2600); },1400);
})();
