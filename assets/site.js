/* The frame around every page: contents, tabs and the row at the bottom. */
(function(){'use strict';
const {Edge,Scene,css,n3,h,s,icon,pan,Round,Menu,strokes,surface,press,clamp,lerp,smooth,rubber,squircle}=window.Syro;
const doc=document.documentElement;const still=matchMedia('(prefers-reduced-motion: reduce)'),ctx={get reduced(){return still.matches},textures:true},root=document.body.dataset.root||'';
const MAP=[['Get started',['Introduction','Swipe moves, tap commits']],['Foundations',['Reach','Space','Scroll','Clear View','Accessibility']],['Styles',['Black and colour','Skylight','Smoked Glass and Falloff','Corners','Motion','Type']],['Components',[['Bottom bar','components/bottom-bar.html'],'Round buttons','Cards','Menus','Sheets','Time wheel','Mood meter','Settings rows']]];
const main=document.querySelector('main'),panels=[...document.querySelectorAll('.panel')],names=panels.map(p=>p.dataset.name);

const pages=()=>MAP.map(([t,pages])=>h('section','',[h('h3','',t),h('ul','',pages.map(p=>{const l=typeof p!=='string';if(!l)return h('li','soon',p);const a=h('a','',p[0],{href:root+p[1]});if(location.pathname.endsWith(p[1])){a.setAttribute('aria-current','page');a.addEventListener('click',e=>{e.preventDefault();contents(0)})}return h('li','',a)}))])).concat(h('p','sub','Pages in grey aren’t written yet.'));
/* Contents: a whole screen, so it rises from below. */
const list=h('nav','contents-in',[h('h2','t39','Contents'),...pages()],{'aria-label':'Contents'}),cover=h('div','contents',list);
const LINES=[5.4,6.4,18.6,6.4,5.4,12,18.6,12,5.4,17.6,18.6,17.6],CROSS=[6.4,6.4,17.6,17.6,12,12,12,12,6.4,17.6,17.6,6.4],mark=strokes(t=>LINES.map((v,i)=>lerp(v,CROSS[i],t)));
const lead=Round(ctx,{label:'Contents',icon:mark,click:()=>contents(open?0:1),press:(i,p)=>css(i,'transform',`scale(${n3(1-.14*p)})`)});lead.setAttribute('aria-expanded','false');
const chip=h('span','now',[h('span','names',names.map(n=>h('span','',n))),icon('DropDown',24,'var(--TextSecondary)')],{}),pick=h('button','pick',chip,{'aria-haspopup':'true','aria-expanded':'false'});
const dot=h('i','dot'),tabs=names.map((n,i)=>{const skin=h('span','tab-skin',n),b=h('button','tab-text',skin,{role:'tab',id:'tab-'+i,'aria-controls':panels[i].id});press(b,skin,ctx,{scale:.96,click:()=>go(i)});return b}),strip=h('div','strip',[dot,...tabs],{role:'tablist','aria-label':document.querySelector('h1').textContent});
const pill=surface(h('div','pill site-pill',[pick,strip]),{blur:39,rim:true,shadow:39,light:.8,pinch:true},ctx);[pill,dot].forEach(squircle);press(pick,chip,ctx,{scale:.96,click:()=>toggle(!shown)});
const row=h('div','row site-row',[lead,pill]),pop=Menu(ctx,names,i=>{toggle(false);go(i)},true),scrim=h('div','scrim');pop.classList.add('site-menu');
const top=Edge(true,'fixed'),low=Edge(false,'fixed');
/* With a mouse and room to spare there is no thumb to reach for: every page is listed on the left, the sections sit
   under the title, and the demo stays beside the text. */
const index=h('div','index',pages()),side=h('nav','side',[h('p','brand','Syro'),index],{'aria-label':'Pages'}),slot=h('div','tabs-slot'),beside=h('aside','beside',null,{'aria-label':'Demo'}),live=document.querySelector('[data-demo]'),home=live&&live.parentNode;
main.prepend(side);main.append(beside);document.querySelector('header').after(slot);
document.body.append(cover,top,low,scrim,row,pop);

let ends=names.map(()=>0),open=false,shown=false,rolled=false,cur=0,pw=243,wide=false,desk=false,away=false,W=1,H=1;
/* The whole frame is one drawing: Contents rising, the sections beside each other and the row that answers to both. */
const scene=new Scene(draw,()=>{if(wide)marker(clamp(px.x,0,names.length-1),ctx.reduced)},()=>wide&&px.moving),
  cx=scene.spring(0,.0006),px=scene.spring(0,.0006),hide=scene.spring(0),veil=scene.spring(0),up=scene.spring(0,.0006);let sheet=null;
function draw(){const R=ctx.reduced;sections(px.x,R);
  const y=desk?0:cx.x,t=clamp(y,0,1),z=up.x,m=Math.max(y,z);css(main,'transform',R||Math.abs(m)<.0001?'none':`translateY(${n3(-m*H)}px)`);css(main,'visibility',m<.999?'':'hidden');
  if(sheet){css(sheet,'transform',R?'none':`translateY(${n3((1-z)*H)}px)`);css(sheet,'opacity',n3(R?clamp(z,0,1):1));css(sheet,'visibility',z>.001?'':'hidden');sheet.draw(clamp(z,0,1))}
  low.fade(1-clamp(veil.x,0,1));if(desk){const a=1-clamp(hide.x,0,1);pill.fade(a);css(strip,'opacity',n3(a));return}
  css(cover,'transform',R?'none':`translateY(${n3((1-y)*H)}px)`);css(cover,'opacity',n3(R?t:1));css(cover,'visibility',y>.001?'':'hidden');
  let c=t,blink=1;if(R){blink=Math.abs(2*c-1);c=c<.5?0:1}mark.set(c);
  const rw=84+pw,lx=lerp(-(rw/2-36),0,c),right=lerp(rw/2,36,c),w=clamp(right-lx-48,0,pw),f=1-w/pw,sq=clamp(w/72,0,1),a=(1-clamp(hide.x,0,1))*blink,d=(pw-Math.max(w,72))/2,fa=n3((1-smooth(f,.1,.5))*a);
  css(lead,'transform',`translate(-50%,0) translateX(${n3(lx)}px)`);lead.fade(a);css(pill,'transform',`translate(-50%,0) translateX(${n3((lx+48+right)/2)}px) scale(${n3(sq)})`);pill.fade(Math.min(1,sq*4)*a);css(pill,'visibility',sq*blink>.01?'':'hidden');
  /* What is written on the pill stays by the end it belongs to. */
  pill.pinch(d);css(chip.firstChild,'transform',`translateX(${n3(d)}px)`);css(chip.children[1],'transform',`translateX(${n3(-d)}px)`);if(wide){css(strip,'transform',`translateX(${n3(d)}px)`);css(strip,'opacity',fa);
    /* A finger can stop it anywhere, so a name is gone by the time the end of the glass gets to it. */
    tabs.forEach((e,i)=>css(e,'opacity',n3(smooth(w-ends[i]+21,0,30))));css(dot,'opacity',n3(.1521*smooth(w-ends[cur],0,9)))}else css(pick,'opacity',fa);
  if(wide)return;const p=clamp(px.x,0,names.length-1);[...chip.firstChild.children].forEach((e,i)=>{const d=i-p;css(e,'opacity',n3(clamp(1-Math.abs(d)*2,0,1)));css(e,'transform',R?'none':`translateX(${n3(d*48)}px)`)})}
function marker(p,R){const i=Math.min(Math.floor(p),names.length-2),t=p-i,A=tabs[i],B=tabs[i+1],W=lerp(A.offsetWidth,B.offsetWidth,t),X=lerp(A.offsetLeft,B.offsetLeft,t),b=R?0:Math.sin(Math.PI*t);dot.style.width=W+'px';dot.style.transform=`translateX(${X}px) scale(${1+.22*b*72/W},${1-.08*b})`;tabs.forEach((e,k)=>e.style.setProperty('--on',clamp(1-Math.abs(p-k),0,1)))}
function contents(c,v){if(shown)toggle(false);open=c===1;if(open)document.dispatchEvent(new Event('covered'));else if(cover.contains(document.activeElement))lead.focus({preventScroll:true});lead.setAttribute('aria-expanded',open);lead.setAttribute('aria-label',open?'Close':'Contents');main.inert=open;cover.inert=false;pill.inert=open;doc.classList.toggle('locked',open);if(open&&cx.x<.001)cover.scrollTop=0;cover.classList.add('moving');cx.to(c,ctx.reduced?'Gentle':'Sheet',v??null,landed);see()}
/* Until it lands, a finger can still catch it. */
function landed(){cover.classList.remove('moving');cover.inert=!open}
/* It comes back down the way Settings does in Cyclo: pulled from its top, and it stays under the finger. */
let pull=false,cx0=0;const topped=()=>cover.classList.toggle('topped',cover.scrollTop<1);cover.addEventListener('scroll',topped,{passive:true});topped();
pan(cover,{y:8,ignore:e=>e.pointerType==='mouse'||!open&&!cx.moving,start:()=>{pull=cx.moving;cx0=cx.x;if(pull)cx.stop()},
  move:d=>{if(!pull){if(d<=0||cover.scrollTop>=1)return;pull=true}cx.snap(clamp(cx0-d/H,0,1))},
  end:v=>{if(!pull)return;pull=false;v=-v/H;contents(Math.abs(v)>.55?(v>0?1:0):cx.x>.5?1:0,v)}});
/* A demo in full screen rises the same way, over the row. */
window.Syro.sheet=(el,on,done)=>{if(shown)toggle(false);sheet=el;main.inert=row.inert=on;el.inert=!on;doc.classList.toggle('locked',on);up.to(on?1:0,ctx.reduced?'Gentle':'Sheet',null,done)};
function toggle(v){shown=v;pick.setAttribute('aria-expanded',v);scrim.style.display=v?'block':'';if(v){const r=pill.getBoundingClientRect();pop.style.left=r.left+'px';pop.open();pop.btns[cur].focus({preventScroll:true})}else{if(pop.contains(document.activeElement))pick.focus({preventScroll:true});pop.close()}}
scrim.addEventListener('click',()=>toggle(false));
addEventListener('keydown',e=>{if(e.key==='Escape'){if(shown)toggle(false);else if(open)contents(0)}if(shown&&/ArrowUp|ArrowDown/.test(e.key)){e.preventDefault();const b=pop.btns,i=b.indexOf(document.activeElement);b[clamp(i+(e.key==='ArrowDown'?1:-1),0,b.length-1)].focus()}});
strip.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();const n=clamp(cur+d,0,names.length-1);go(n);tabs[n].focus({preventScroll:true})}});

/* Tabs are neighbours, so they come in from the side. Only the page at rest takes up height.
   A finger or a trackpad moves them with the browser's own scroll: they stand in a row inside `box`, and nothing here has
   to run for them to follow. Taps, keys and the pull at the end use the springs, over the same row. */
const box=document.querySelector('.panels'),last=names.length-1;const foot=document.querySelector('footer');let near=-1,peek=false,base=0,lift=0,was=0,will=0;
/* What the browser stops at. The pages themselves won't do: a spring moves them, and the scroll would follow. */
panels.forEach((e,i)=>{const stop=h('i','stop');[e,stop].forEach(k=>k.style.setProperty('--i',i));box.append(stop)});
/* Where a page starts once it settles: the top of the tabs, or where the reader already is if that is higher. */
const start=()=>Math.max(0,box.getBoundingClientRect().top+scrollY-(desk?69:24));
function arrange(){/* The browser scrolls by whole pixels, so this is one too. */lift=Math.round(Math.max(0,scrollY-start()));panels.forEach((e,i)=>{const on=i===base;e.classList.toggle('flow',on);e.classList.toggle('by',!on&&(through||i===near));e.inert=i!==cur;e.style.top=on?'':lift+'px'});
  /* The arriving page may be the longer one. */
  box.classList.toggle('moving',near!==-1&&!swiping);was=panels[base].offsetHeight;will=near<0||peek?was:lift+panels[near].offsetHeight;box.style.minHeight=near<0?'':Math.max(was,will)+'px'}
/* The footer ends up somewhere else when the pages differ in length: it fades out where it was, before the arriving page gets there,
   and in where it will be. */
function footer(x){const t=near<0||was===will?0:clamp(Math.abs((x-base)/(near-base)),0,1);css(foot,'opacity',n3(1-smooth(Math.min(t,1-t),0,.22)));css(foot,'transform',`translateY(${near<0?0:(t<.5?was:will)-Math.max(was,will)}px)`)}
/* Which page is about to come in. A jump over several goes straight there. */
function aim(x){const n=Math.abs(cur-base)>1?cur:x>base?Math.min(base+1,names.length-1):x<base?Math.max(base-1,0):base;if(n!==base&&n!==near){near=n;arrange()}}
/* A page is as wide as the area it moves in, so it's gone from sight before it stops. */
const leap=()=>!through&&Math.abs(cur-base)>1;let through=false,next=-1;
function sections(x,R){if(near<0&&x===base)return;if(swiping){if(!dims.length)panels.forEach((e,i)=>css(e,'opacity',n3(lerp(1,.4,clamp(Math.abs(i-x),0,1)))));return footer(x)}const far=leap(),at=box.classList.contains('moving')?0:base,s=Math.sign(cur-base),t=far?(x-base)/(cur-base):0;
  (through?panels.map((_,i)=>i):[base,near]).forEach(i=>{if(i<0)return;const e=panels[i],d=far?(i===base?-t*s:(1-t)*s):i-x;css(e,'transform',`translateX(${n3(((R?0:d)-i+at)*W)}px)`);css(e,'opacity',n3(R?clamp(1-2*Math.abs(d),0,1):lerp(1,.4,clamp(Math.abs(d),0,1))))});footer(x)}
/* The page that arrived was `lift` further down: moving it up and the scroll by the same amount leaves it where it is. */
function adopt(){const to=Math.max(0,scrollY-lift);base=cur;near=-1;arrange();scrollTo(0,to)}
/* A hidden page can't take focus, so a followed link hands it over once the page has arrived. */
let land=false;
function settle(){through=false;if(base!==cur)adopt();else{near=-1;arrange()}[...panels,foot].forEach(e=>{e.style.transform=e.style.opacity=''});rest();if(land){land=false;panels[cur].focus({preventScroll:true})}see();if(next>=0){const n=next;next=-1;if(n!==cur)go(n)}}
function mark2(){rolled=false;if(desk)see();tabs.forEach((b,i)=>{b.setAttribute('aria-selected',i===cur);b.tabIndex=i===cur?0:-1});pop.mark(cur);pick.setAttribute('aria-label','Section: '+names[cur]);document.querySelector('.skip').hash=panels[cur].id}
/* The row stands where the page at rest is. */
function rest(){if(Math.abs(box.scrollLeft-base*W)>.5)box.scrollTo({left:base*W,behavior:'instant'})}
let swiping=false,dims=[],seen=[0,0],late=0;
/* The dimming is tied to the scroll itself, where the browser can do that, so it keeps up with it. */
const line=window.ScrollTimeline&&new ScrollTimeline({source:box,axis:'inline'});
function swipe(){const p=box.scrollLeft/W;if(!swiping){if(px.moving||near>=0||!W||Math.abs(p-base)<.002)return;swiping=true;seen=[p,performance.now(),0];if(line)dims=panels.map((e,i)=>e.animate({opacity:panels.map((_,k)=>k===i?1:.4)},{timeline:line,fill:'both'}))}
  const t=performance.now();if(t>seen[1])seen=[p,t,(p-seen[0])/(t-seen[1])*1000];
  /* Swiped on past the neighbour: that one becomes the page at rest, and the next one can come in. */
  const n=p>base?Math.floor(p+.001):Math.ceil(p-.001);if(n!==base&&Math.abs(p-n)>.002&&n>=0&&n<=last){cur=n;mark2();adopt()}
  aim(p);box.classList.add('swiping');px.snap(p);if(!('onscrollend' in window)){clearTimeout(late);late=setTimeout(arrive,140)}}
function drop(){swiping=false;dims.forEach(a=>a.cancel());dims=[];box.classList.remove('swiping')}
function arrive(){if(!swiping)return;const p=box.scrollLeft/W,n=Math.round(p);if(Math.abs(p-n)>.01)return;const moved=n!==cur||n!==base;drop();cur=n;px.snap(n);if(moved){mark2();history.replaceState(null,'','#'+panels[n].id)}settle()}
/* A tap while the browser is still moving them: the springs take over from there. */
function take(){if(!swiping)return;const[p,t,v]=seen,to=performance.now()-t<80?v:0;drop();box.classList.add('moving');px.hold(p+to*(performance.now()-t)/1000,to);px.target=p;scene.follow()}
box.addEventListener('scroll',()=>{if(box.scrollTop)box.scrollTop=0;swipe()},{passive:true});box.addEventListener('scrollend',arrive);
/* Dragging to select text would push the row sideways. */
box.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')box.classList.add('held')});['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>box.classList.remove('held')));
function go(i,v,quick){/* A jump over several pages shows only the two ends, so it arrives before it turns. */if(!quick&&px.moving&&leap()&&i!==cur){next=i;return}next=-1;
  /* Already between two pages: the row carries on past the ones in the way. */if(swiping||near>=0&&!leap()&&px.x!==base)through=Math.abs(i-base)>1;take();if(!quick&&px.moving&&i!==cur){/* Changing target mid-way: land on the nearest page first. */const n=Math.round(px.x);if(n!==base&&n===cur)adopt()}
  cur=i;mark2();panels.forEach((e,k)=>{e.inert=k!==cur});if(!quick)history.replaceState(null,'','#'+panels[i].id);if(quick){px.snap(i);settle();return}if(i===base&&px.x===i)return settle();aim(i===base?px.x:i);px.to(i,ctx.reduced?'Gentle':'Page',v??null,settle)}
/* At the end of a page the browser has nowhere left to go, so a finger pulling up brings the next one in from the side.
   As in Cyclo's Introduction, only a drag that starts there does it: reading to the end never changes the page. */
let ended=false;const idle=()=>!open&&!shown&&!main.inert,tail=h('i','tail');main.after(tail);
new IntersectionObserver(es=>{ended=es[es.length-1].isIntersecting;doc.classList.toggle('end',ended)},{rootMargin:'0px 0px 2px'}).observe(tail);
/* Here a finger moves the pages by script: to catch one on its way, to pull at the end, and with less motion. */
let f0=0,byX=false,byY=false,up1=false;pan(main,{get x(){return byX?18:0},get y(){return byY?12:0},ignore:e=>e.pointerType==='mouse'||open||e.target.closest('[data-stage],input,.scroll-x'),down:e=>{byX=ctx.reduced||px.moving&&!leap()&&!through||!box.contains(e.target);byY=ended&&!px.moving&&!swiping&&idle()},
 start:axis=>{up1=axis==='y';f0=px.x;px.stop()},move:d=>{const n=f0-d/W,lo=up1?base:Math.max(0,base-1),hi=Math.min(last,base+1),c=clamp(n,lo,hi);aim(c);px.snap(up1&&n<c?c:c+rubber(n-c,1))},end:v=>{v=-v/W;if(up1){const o=px.x-base;return go(base<last&&o>0&&(v>.5||o+v*.4995>.5)?base+1:base,v)}const lo=Math.max(0,base-1),hi=Math.min(names.length-1,base+1);go(clamp(Math.abs(v)>.55?(v>0?Math.floor(px.x)+1:Math.ceil(px.x)-1):Math.round(px.x),lo,hi),v)}});
/* The same pull with a wheel or a trackpad. It has to start at the end too, after the scroll that got there has died down. */
let beat=0,sum=0,from=false,back=0;/* What is left of the push that changed the page would scroll the new one. */
const hush=()=>{doc.classList.add('hush');const t0=performance.now(),f=()=>{if(performance.now()-beat>120||performance.now()-t0>1500)doc.classList.remove('hush');else setTimeout(f,40)};f()};
const calm=()=>{clearTimeout(back);const on=sum>0;sum=0;from=peek=false;if(on&&cur===base)go(base)};
addEventListener('wheel',e=>{if(e.ctrlKey)return;const f=e.deltaMode?30:1,d=e.deltaY*f,fresh=e.timeStamp-beat>200;beat=e.timeStamp;roll(e,fresh);if(e.shiftKey||Math.abs(e.deltaX*f)>Math.abs(d)){if(!box.contains(e.target)||e.target.closest('[data-stage]'))return;
    /* A wheel turns in steps too short to reach the next page, so one step is enough. */
    if(e.shiftKey&&fresh&&idle()&&!px.moving)go(clamp(cur+Math.sign(e.deltaX||e.deltaY),0,last));return}
  if(!sum){if(fresh)from=ended&&idle()&&!px.moving&&!swiping&&!e.target.closest('.index');if(!from||d<=0)return}else if(d<0)return calm();
  sum+=d;clearTimeout(back);if(sum>=200&&base<last){sum=0;from=peek=false;arrange();hush();return go(base+1)}/* Only showing, so the page doesn't get longer: the wheel would scroll on. */peek=true;aim(Math.min(last,base+.5));px.to(base+rubber(sum/W,1),'LightFollow');back=setTimeout(calm,360)},{passive:true});
/* Keys: left and right for the pages beside, and the keys that turn a page carry on into the next one. */
addEventListener('keydown',e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||!idle()||e.target.closest('input,select,textarea,[role=tablist],[data-stage],.scroll-x,.side'))return;const side=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,on=side||ended&&!e.repeat&&(e.key==='PageDown'||e.key===' '&&!e.shiftKey&&!e.target.closest('button,a'))?side||1:0,n=clamp(cur+on,0,last);if(!on)return;e.preventDefault();if(n===cur||side&&e.repeat)return;land=panels[cur].contains(document.activeElement);go(n)});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const i=panels.findIndex(p=>'#'+p.id===a.hash);if(i<0)return;e.preventDefault();land=true;go(i)});
addEventListener('hashchange',()=>{/* The browser has already gone there by itself. */const i=panels.findIndex(p=>'#'+p.id===location.hash);if(!swiping)rest();if(i>=0)go(i)});

/* Clear View over the browser's own scroll. Touch events keep coming while it scrolls; pointer events don't. */
let t0=null,gone=false;const show=()=>{gone=false;see()};
addEventListener('touchstart',e=>{if(e.touches.length===1&&!e.target.closest('.full'))t0=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});
addEventListener('touchmove',e=>{if(!t0||gone||pull)return;const x=Math.abs(e.touches[0].clientX-t0[0]),y=Math.abs(e.touches[0].clientY-t0[1]);if(y>8&&y>x){gone=true;if(desk)see();else hide.to(1,'ContentOut')}},{passive:true});
['touchend','touchcancel'].forEach(n=>addEventListener(n,e=>{if(!e.touches.length){t0=null;if(gone)show()}},{passive:true}));
/* With a mouse the wheel is what moves the page, and moving the pointer is what lifts the finger. The wheel stops at every
   notch, so waiting for that would make the tabs blink. */
let px0=0,py0=0;function roll(e,fresh){if(!desk||!idle()||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.target.closest('.index'))return;px0=e.screenX;py0=e.screenY;if(fresh&&!strip.querySelector(':focus-visible')){rolled=true;see()}}
const unroll=()=>{if(rolled){rolled=false;see()}};
addEventListener('pointermove',e=>{if(rolled&&Math.hypot(e.screenX-px0,e.screenY-py0)>6)unroll()},{passive:true});addEventListener('pointerdown',unroll);addEventListener('keydown',unroll);
/* Only once they stand over the text. Under the title they are part of the page. */
const stuck=()=>{const t=document.querySelector('header');return scrollY>t.offsetTop+t.offsetHeight+24};
/* The site's row steps aside while a demo's own row is in the same place. The browser says when that happens, so nothing
   has to be measured while the page scrolls. */
const demos=[...document.querySelectorAll('.live .hit')],around=new Set();let band=null;
function watch(){if(band)band.disconnect();around.clear();if(doc.classList.contains('split'))return see();const r=desk?{top:innerHeight-87,bottom:innerHeight}:row.getBoundingClientRect();band=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?around.add(e.target):around.delete(e.target));see()},{rootMargin:`${-Math.max(0,Math.round(r.top-12))}px 0px ${-Math.max(0,Math.round(innerHeight-r.bottom-12))}px 0px`});demos.forEach(e=>band.observe(e))}
function see(){if(desk){const x=(gone||rolled)&&stuck()?1:0,z=around.size?1:0;slot.classList.toggle('away',x===1);if(hide.target!==x)hide.to(x,x?'ContentOut':'VeilOut');if(veil.target!==z)veil.to(z,z?'ContentOut':'VeilOut');return}
  away=!open&&!row.contains(document.activeElement)&&around.size>0;row.classList.toggle('away',away);const x=away?1:0,k=away?'ContentOut':'VeilOut';if(veil.target!==x)veil.to(x,k);if(!gone&&hide.target!==x)hide.to(x,k)}
/* On a computer the title starts high, so the top band only comes down once something is passing under it. */
const lower=()=>css(top,'transform',desk?`translateY(${Math.min(0,scrollY-87)}px)`:'none');
addEventListener('scroll',()=>{if(desk){lower();if(rolled||gone)see()}},{passive:true});row.addEventListener('focusin',see);row.addEventListener('focusout',()=>setTimeout(see));
const DESK=matchMedia('(min-width:960px) and (hover:hover) and (pointer:fine)');
function place(){desk=DESK.matches;const split=desk&&innerWidth>=1180;doc.classList.toggle('desk',desk);doc.classList.toggle('split',split);
  const to=desk?slot:row;if(pill.parentNode!==to){to.append(pill);rolled=gone=false;hide.snap(0);pill.style.cssText='';if(desk){pill.pinch(0);pill.fade(1);strip.style.transform='';[strip,dot,...tabs].forEach(e=>{e.style.opacity=''});if(shown)toggle(false);if(open){contents(0);cx.snap(0);landed()}main.style.transform=main.style.visibility=''}}
  if(live){const at=split?beside:home;if(live.parentNode!==at)at.prepend(live)}}
function size(){place();wide=desk||innerWidth>=720;doc.classList.toggle('wide',wide);const vw=doc.clientWidth;pw=wide?strip.offsetWidth:Math.min(vw-48-84,261);pill.style.width=desk?'':pw+'px';if(wide)ends=tabs.map(e=>e.offsetLeft+e.offsetWidth);W=box.getBoundingClientRect().width;H=innerHeight;box.style.setProperty('--w',W+'px');if(!swiping)box.scrollTo({left:base*W,behavior:'instant'});
  /* The blur only covers the column that scrolls under it. Across the whole window it cost four times as much. */
  const r=box.getBoundingClientRect();[top,low].forEach(e=>{e.style.left=desk?r.left+'px':'';e.style.right=desk?vw-r.right+'px':''});lower();scene.refresh();watch()}
addEventListener('resize',size);DESK.addEventListener('change',size);const here=side.querySelector('[aria-current]');if(here)index.scrollTop=Math.max(0,here.offsetTop+here.offsetHeight+87-index.clientHeight);still.addEventListener('change',()=>scene.refresh());document.fonts.ready.then(size);/* Text size can change without the window changing. */new ResizeObserver(size).observe(strip);
document.querySelectorAll('.fig,.side li>a,.tab-skin,.points>li').forEach(squircle);document.querySelectorAll('.next').forEach(a=>{const k=a.firstElementChild;surface(k,{r:15},ctx);press(a,k,ctx)});
cover.inert=true;mark2();const first=Math.max(0,panels.findIndex(p=>'#'+p.id===location.hash));base=cur=first;arrange();px.snap(first);size();if(location.hash)scrollTo(0,0);
Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]).then(()=>{size();doc.classList.remove('wait')});
})();
