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
const dialog=q('#viewer');
all('[data-zoom]').forEach(el=>el.onclick=event=>{
 if(!dialog.showModal || event.metaKey || event.ctrlKey)return;
 event.preventDefault();
 q('img',dialog).src=el.dataset.zoom;
 q('img',dialog).alt=q('figcaption',dialog).textContent=el.dataset.caption;
 dialog.showModal();
 document.body.classList.add('modal');
});
q('.close',dialog).onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
dialog.onclose=()=>document.body.classList.remove('modal');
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
 for(let s of sections){if(s.getBoundingClientRect().top<=Math.max(170,innerHeight*.25))current=s}
 if(y+innerHeight>=document.documentElement.scrollHeight-4)current=sections.at(-1);
 if(toc) {
  q('.readbar').style.transform='scaleX('+Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')';
  q('.back').classList.toggle('visible',y>700);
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
if(isHome){
 let slide=0;
 const slides=all('.slide');
 function show(n){
  slide=(n+slides.length)%slides.length;
  slides.forEach((el,i)=>{
   el.classList.toggle('current',i===slide);
   el.setAttribute('aria-hidden',String(i!==slide));
  });
  q('#now').textContent='0'+(slide+1);
  q('.counter i').style.setProperty('--pos',100*slide+'%');
 }
 q('#prev').onclick=()=>show(slide-1);q('#next').onclick=()=>show(slide+1);
 let origin;
 q('.hero').addEventListener('touchstart',e=>{origin=e.touches[0]},{passive:true});
 q('.hero').addEventListener('touchend',e=>{
  const f=e.changedTouches[0];if(!origin)return;
  const d=origin.clientX-f.clientX;
  if(Math.abs(d)>55&&Math.abs(d)>2*Math.abs(f.clientY-origin.clientY))show(slide+Math.sign(d));
 },{passive:true});
 all('[data-select]').forEach(btn=>btn.onclick=()=>{
  all('[data-select]').forEach(el=>el.setAttribute('aria-pressed',String(el===btn)));
  all('.work').forEach(w=>w.hidden=btn.dataset.select!=='all'&&!w.classList.contains(btn.dataset.select));
 });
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
