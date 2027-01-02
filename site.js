'use strict';
const q=(selector,root=document)=>root.querySelector(selector);
const all=selector=>Array.from(document.querySelectorAll(selector));
const english=document.documentElement.lang==='en';
const menu=q('#menu'),nav=q('#nav'),switcher=q('#language');
const languagePath=switcher.getAttribute('href');
function changeMenu(on){
 nav.classList.toggle('open',on);
 menu.setAttribute('aria-expanded',String(on));
}
menu.onclick=()=>changeMenu(!nav.classList.contains('open'));
nav.onclick=()=>changeMenu(false);
document.addEventListener('click',event=>{if(!event.target.closest('.topbar'))changeMenu(false)});
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
// File previews, older browsers and motion-sensitive visitors use instant navigation.
if (location.protocol.startsWith('http') && !reduced.matches && window.CSSViewTransitionRule) {
  const style = document.createElement('style');
  style.textContent = '@view-transition{navigation:auto}';
  document.head.append(style);
  reduced.addEventListener('change', () => {style.disabled = reduced.matches});
}
const hero = q('.hero');
const bar = q('.topbar');
const dialog = q('#viewer');
const twoDigits = n => String(n).padStart(2,'0');
const text = (cn,en) => english ? en : cn;
const guardKeys = event => event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
function animate(el, frames, duration = 620, delay = 0) {
  if (!reduced.matches && el.animate) {
    return el.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.18,.77,.17,1)'});
  }
}
function onSwipe(area, change) {
  let origin;
  area.addEventListener('touchstart',e => {
    origin = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  area.addEventListener('touchcancel',() => {origin=null});
  area.addEventListener('touchend',e => {
    if (!origin || e.touches.length || window.visualViewport?.scale > 1) return;
    const dx = origin.clientX - e.changedTouches[0].clientX;
    const dy = origin.clientY - e.changedTouches[0].clientY;
    origin=null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)*2) change(Math.sign(dx));
  }, {passive:true});
}

// A shared full-frame viewer for the contact sheet, the archive and article figures.
let group=[], number=0;
const photo = q('img',dialog);
const caption = q('figcaption',dialog);
const steps = q('.light-steps');
caption.setAttribute('aria-live','polite');
dialog.setAttribute('aria-label',text('查看大图','Image viewer'));
function displayFrame(n) {
  number=(n + group.length) % group.length;
  const item=group[number];
  photo.src=item.dataset.zoom;
  photo.alt=caption.textContent=item.dataset.caption;
  steps.hidden=group.length<2;
  q('span',steps).textContent=twoDigits(number+1)+' / '+twoDigits(group.length);
  animate(photo,[{opacity:.2,transform:'scale(.985)'},{opacity:1,transform:'scale(1)'}],400);
}
function view(el,items) {
  if (!dialog.showModal) { location.href=el.dataset.zoom;return }
  group=items;
  displayFrame(group.indexOf(el));
  dialog.showModal();
  document.body.classList.add('modal');
}
all('[data-zoom]').forEach(el => el.addEventListener('click',event => {
  if (guardKeys(event) && el.tagName==='A') return;
  event.preventDefault();
  view(el,all('[data-zoom]:not([hidden])'));
}));
q('.close',dialog).onclick=() => dialog.close();
all('[data-step]').forEach(el => el.onclick=() => displayFrame(number+Number(el.dataset.step)));
dialog.addEventListener('click',e => {if(e.target===dialog) dialog.close()});
dialog.addEventListener('close',() => document.body.classList.remove('modal'));
dialog.addEventListener('keydown',event => {
  if (guardKeys(event) || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  displayFrame(number+(event.key==='ArrowLeft'?-1:1));
});
onSwipe(dialog,dir => displayFrame(number+dir));

menu.addEventListener('click',event => {
  if(menu.getAttribute('aria-expanded')==='true' && !event.detail) q('a',nav).focus();
});
document.addEventListener('keydown',event => {
  if (event.key==='Escape' && nav.classList.contains('open')) menu.focus();
});
document.addEventListener('focusin',event => {
  if(!bar.contains(event.target)) changeMenu(false);
});
matchMedia('(max-width:1000px)').addEventListener('change',() => changeMenu(false));
const toc=q('.toc');
function expandToc(on){
 if(!toc)return;
 q('button',toc).setAttribute('aria-expanded',String(on));
 toc.classList.toggle('expanded',on);
}
if(toc){
 q('button',toc).onclick=()=>expandToc(!toc.classList.contains('expanded'));
 q('#chapters').onclick=()=>expandToc(false);
}
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'){changeMenu(false);expandToc(false)}
});
function reveal(){
 const el=document.getElementById(location.hash.slice(1));
 if(el?.tagName==='DETAILS')el.open=true;
 switcher.href=languagePath+location.hash;
}
window.addEventListener('hashchange',reveal);
reveal();
const isHome=!!q('.hero');
const isLab=!!q('.lab-wrap');
const sections=all(isHome?'.hero,main>section[id]':isLab?'.lab-wrap>section':'.chapter');
const links=all(isHome?'#nav a':isLab?'.lab-nav a':'#chapters a');
let scheduled=false,active;
function position(){
 scheduled=false;
 let current=sections[0];
 const y=scrollY;
 if(hero) {
   const height=hero.offsetHeight;
   bar.classList.toggle('solid',y>height*.12);
   const progress=Math.max(0,Math.min(y/height,1));
   hero.style.setProperty('--drift',reduced.matches?'0px':Math.round(height*progress*.26)+'px');
   hero.style.setProperty('--lift',reduced.matches?'0px':Math.round(height*progress*.13)+'px');
   hero.style.setProperty('--opacity',reduced.matches?'1':Math.max(0,1-progress*1.75));
 }
 for(let s of sections){if(s.getBoundingClientRect().top<=Math.max(170,innerHeight*.25))current=s}
 if(y+innerHeight>=document.documentElement.scrollHeight-4)current=sections.at(-1);
 if(toc) {
  q('.readbar').style.transform='scaleX('+Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')';
  q('.back').classList.toggle('visible',y>Math.min(700,innerHeight*.55));
 }
 if(!current||active===current)return;
 active=current;
 const id=current.id||'top';
 const target=id==='experiment'?'lab':id;
 for(const el of links){
  const on=isHome?el.dataset.target===target:el.hash==='#'+target;
  el.classList.toggle('active',on);
  if(on)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current');
  if(on&&toc&&innerWidth>900){
    let box=q('#chapters');
    if(el.offsetTop<box.scrollTop||el.offsetTop+el.offsetHeight>box.scrollTop+box.clientHeight)box.scrollTop=el.offsetTop-box.clientHeight*.4;
  }
  if(on&&isLab&&el.parentElement.scrollWidth>el.parentElement.clientWidth)el.parentElement.scrollLeft=el.offsetLeft-36;
 }
 switcher.href=languagePath+(id==='top'?'':'#'+id);
}
function onScroll(){if(!scheduled){requestAnimationFrame(position);scheduled=true}}
window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);
position();

// The first act. Change the image behind a stationary name, with an aperture
// moving in the same direction as the chosen arrow. Pause time when offscreen.
function initSlides(){
  const slides=all('.slide'), thumbs=all('.thumb'), labels=all('.still-info');
  const play=q('.play-state'), pictures=q('.pictures');
  const duration=9600;
  let current=0, elapsed=0, last=null, frame=null, paused=reduced.matches;
  let inView=hero.getBoundingClientRect().bottom > innerHeight*.3;
  let transition=0;
  function select(index, direction=1) {
    const next=(index+slides.length)%slides.length;
    elapsed=0;
    play.style.setProperty('--remaining',1);
    if (current===next) return;
    const previous=current;
    current=next;
    const serial=++transition;
    pictures.classList.add('changed');
    slides.forEach((slide,i) => {
      slide.getAnimations?.().forEach(a => a.cancel());
      slide.classList.toggle('current',i===current);
      slide.classList.toggle('departing',i===previous);
      thumbs[i].setAttribute('aria-pressed',String(i===current));
      labels[i].hidden=i!==current;
    });
    const from=direction>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)';
    const move = animate(slides[current],[
      {clipPath:from,transform:'scale(1.095)'},
      {clipPath:'inset(0 0 0 0)',transform:'scale(1)'}
    ],1050);
    animate(slides[previous],[{transform:'translateX(0)'},{transform:'translateX('+(-direction*6)+'%)'}],1050);
    const clear=()=>{if(transition===serial) slides[previous].classList.remove('departing')};
    if (move) move.onfinish=clear;
    else clear();
    q('#now').textContent=twoDigits(current+1);
    animate(labels[current],[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],510,110);
  }
  function tick(time){
    if(last!==null) elapsed+=Math.max(0,time-last);
    last=time;
    if (elapsed>=duration) select(current+1);
    play.style.setProperty('--remaining',1-elapsed/duration);
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    const stop=paused||!inView||document.hidden||dialog.open||nav.classList.contains('open');
    play.classList.toggle('paused',paused);
    play.setAttribute('aria-label',paused?text('播放剧照','Play slideshow'):text('暂停自动轮播','Pause slideshow'));
    if (stop) {cancelAnimationFrame(frame);frame=last=null}
    else if(frame===null) frame=requestAnimationFrame(tick);
  }
  function manual(index, dir) {
    paused=true;
    select(index,dir);
    sync();
  }
  play.onclick=() => {paused=!paused;sync()};
  q('#prev').onclick=()=>manual(current-1,-1);
  q('#next').onclick=()=>manual(current+1,1);
  thumbs.forEach((el,i) => el.onclick=()=>manual(i,i>current?1:-1));
  const stills=labels.map(label=>q('.work[data-zoom="'+label.dataset.view+'"]'));
  labels.forEach((el,i) => el.onclick=()=>{view(stills[i],stills);sync()});
  onSwipe(hero,dir=>manual(current+dir,dir));
  document.addEventListener('keydown',e=>{
    if(!inView || dialog.open || nav.classList.contains('open') || guardKeys(e) ||
       !['ArrowLeft','ArrowRight'].includes(e.key) ||
       (!hero.contains(e.target) && e.target!==document.body)) return;
    e.preventDefault();
    const dir=e.key==='ArrowLeft'?-1:1;
    manual(current+dir,dir);
    if(thumbs.includes(e.target)) thumbs[current].focus({preventScroll:true});
    if(labels.includes(e.target)) labels[current].focus({preventScroll:true});
  });
  // A keyboard user can take as long as needed to read any still caption.
  hero.addEventListener('focusin',e=>{
    if(e.target!==play && e.target.matches(':focus-visible')) {paused=true;sync()}
  });
  const resetPointer=()=>{hero.style.setProperty('--px','0px');hero.style.setProperty('--py','0px')};
  hero.addEventListener('pointermove',event=>{
    if (event.pointerType!=='mouse'||reduced.matches||!inView) return;
    hero.style.setProperty('--px',((event.clientX/innerWidth-.5)*-20)+'px');
    hero.style.setProperty('--py',((event.clientY/innerHeight-.5)*-12)+'px');
  },{passive:true});
  hero.addEventListener('pointerleave',resetPointer);
  if(window.IntersectionObserver){
    new IntersectionObserver(([entry])=>{inView=entry.intersectionRatio>=.3;sync()},{threshold:.3}).observe(hero);
  }
  new MutationObserver(sync).observe(nav,{attributes:true,attributeFilter:['class']});
  new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',()=>{if(reduced.matches){paused=true;resetPointer()}sync();onScroll()});
  sync();
}

function initArchive() {
  const archive=q('.archive'), works=all('.work'),preview=q('.preview');
  const projection=q('.projection'), images=q('.preview-images');
  const filters=all('[data-select]'), modes=all('[data-mode]');
  let selected;
  const frames=works.map(work=>{
    const img=q('img',work).cloneNode(false);
    img.alt='';
    images.append(img);
    return img;
  });
  function project(work){
    if(selected===work) return;
    selected=work;
    works.forEach((item,i)=>{
      item.classList.toggle('selected',item===work);
      frames[i].classList.toggle('selected',item===work);
    });
    const title=q('.work-label span',work).textContent;
    q('.credits span').textContent=title;
    q('.credits small').textContent=q('small',work).textContent;
    q('.enlarge').replaceChildren(q('svg',work).cloneNode(true));
    projection.setAttribute('aria-label',(work.href?text('观看影片','Watch '):text('查看剧照','View '))+title);
    projection.toggleAttribute('data-link',!!work.href);
  }
  preview.hidden=false;
  project(works[0]);
  projection.onclick=()=>selected.click();
  works.forEach(work=>{
    work.addEventListener('pointerenter',event=>{
      if(archive.dataset.layout==='index' && event.pointerType==='mouse') project(work);
    });
    work.addEventListener('focus',()=>project(work));
  });
  function refresh(){
    const shown=works.filter(item=>!item.hidden);
    if(selected.hidden) project(shown[0]);
    preview.hidden=archive.dataset.layout!=='index';
    shown.forEach((item,i)=>{
      item.getAnimations?.().forEach(animation=>{
        if(animation.id==='filter') animation.cancel();
      });
      const arrival=animate(item,[{opacity:.3,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],490,i*37);
      if(arrival) arrival.id='filter';
    });
    onScroll();
  }
  filters.forEach(button=>button.onclick=()=>{
    if(button.getAttribute('aria-pressed')==='true') return;
    filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===button)));
    const value=button.dataset.select;
    works.forEach(work=>work.hidden=value!=='all'&&!work.classList.contains(value));
    refresh();
  });
  modes.forEach(mode=>mode.onclick=()=>{
    if(mode.dataset.mode===archive.dataset.layout) return;
    modes.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===mode)));
    archive.dataset.layout=mode.dataset.mode;
    refresh();
  });
}

function initCues(){
  const models=q('.models');
  function playOnce(){
    models.classList.remove('running');
    void models.offsetHeight;
    models.classList.add('running');
  }
  q('#replay').onclick=playOnce;
  function updateMotion(){
    q('#replay').hidden=reduced.matches;
    if(reduced.matches) models.classList.remove('running');
  }
  updateMotion();
  reduced.addEventListener('change',updateMotion);
  if(!window.IntersectionObserver) return;
  document.body.classList.add('reporting');
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting) continue;
      const el=entry.target;
      if(!reduced.matches){
        el.classList.add('arriving');
        if(el===models) playOnce();
      }
      observer.unobserve(el);
    }
  },{rootMargin:'0px 0px -5% 0px'});
  all('[data-enter]').forEach(el=>observer.observe(el));
}
if(isHome){
  initArchive();
  initCues();
  initSlides();
}
if(isLab){
 const frames=all('iframe');
 function measure(){for(const f of frames){const h=f.contentDocument?.body?.getBoundingClientRect().height;if(h>30)f.style.height=Math.ceil(h+8)+'px'}}
 frames.forEach(f=>f.addEventListener('load',measure));
 window.addEventListener('message',event=>{
  if(event.data?.type==='stage-size'&&frames.some(f=>f.contentWindow===event.source))measure();
 });
 window.addEventListener('load',()=>{measure();if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()});
 measure();
 const a=q('#sliderA'),b=q('#sliderB');
 const clamp=x=>Math.min(1200,Math.max(300,x));
 function update(){
  const x=+a.value,y=+b.value,da=clamp(x),db=clamp(y),diff=Math.abs(db-da);
  q('#vA').textContent=x;q('#vB').textContent=y;
  q('#dA').textContent=da;q('#dB').textContent=db;
  q('#delta').textContent=diff+' ms';
  const earlier=da<db?'A':'B';
  q('#explain').textContent=english?
   (diff?'Stage '+earlier+' moves first.':x===y?'The two holds are equal.':'Different holds have reached the same limit.'):
   (diff?'舞台 '+earlier+' 先动。':x===y?'两次等待时长相同。':'不同的等待触及同一限值，舞台同时起动。');
 }
 a.oninput=b.oninput=update;
 q('#flatten').onclick=()=>{a.value=80;b.value=260;update()};
 q('#reset').onclick=()=>{a.value=360;b.value=880;update()};update();
 const scenes=all('[data-scene]');
 function compare(btn){
  scenes.forEach(el=>el.setAttribute('aria-pressed',String(el===btn)));
  const [f,m,c,p,w]=btn.dataset.scene.split(',').map(Number);
  all('.bars>div').forEach((el,i)=>{let n=i?m:f;q('i',el).style.width=n/55*100+'%';q('b',el).textContent=n});
  q('#scene-detail').textContent=english?'Speaker changes in '+c+' of '+p+' adjacent pairs. “Wait a moment” occurs '+w+(w===1?' time.':' times.'):'相邻 '+p+' 对发言中，'+c+' 对换人。「等一下」出现 '+w+' 次。';
 }
 scenes.forEach(el=>el.onclick=()=>compare(el));compare(scenes[0]);
}
