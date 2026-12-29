/* Syro: the motion, surfaces and components of Cyclo 3.4.4, rebuilt for the web. 1 dp = 1 px. */
(function(){'use strict';
const D=window.SYRO,SP=D.springs,NS='http://www.w3.org/2000/svg';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(x,a=0,b=1)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const rubber=(o,d,c=.55)=>d<=0?0:Math.sign(o)*(1-1/(Math.abs(o)*c/d+1))*d;
const T=k=>{if(!D.text[k])throw new Error('Missing string: '+k);return D.text[k]};

/* One clock for every animation; it stops when nothing moves. */
const live=new Set();let raf=0,last=0;
function frame(t){const dt=clamp((t-last)/1000,0,.064);last=t;live.forEach(f=>{if(f(dt)===false)live.delete(f)});raf=live.size?requestAnimationFrame(frame):0}
function run(f){live.add(f);if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
/* A spring keeps its speed when the target changes, so any animation can be interrupted. */
class Spring{
  constructor(x,render,eps=.001){this.x=this.target=x;this.v=0;this.render=render;this.eps=eps;this.f=dt=>this.step(dt)}
  get moving(){return live.has(this.f)}
  to(target,name,v,done){this.target=target;this.s=SP[name];if(v!=null)this.v=v;this.done=done;run(this.f);return this}
  snap(x){this.x=this.target=x;this.v=0;live.delete(this.f);this.render(x)}
  stop(){live.delete(this.f);this.v=0}
  step(dt){const w=2*Math.PI/this.s[0],k=w*w,c=2*this.s[1]*w;
    for(let left=dt;left>0;left-=.004){const h=Math.min(left,.004);this.v+=(-k*(this.x-this.target)-c*this.v)*h;this.x+=this.v*h}
    if(Math.abs(this.x-this.target)<this.eps&&Math.abs(this.v)<this.eps*10){this.x=this.target;this.v=0;live.delete(this.f);this.render(this.x);const d=this.done;this.done=null;if(d)d();return live.has(this.f)}
    this.render(this.x)}
}
function h(tag,cls,kids,attrs){const e=document.createElement(tag);if(cls)e.className=cls;[].concat(kids??[]).forEach(k=>e.append(k));for(const a in attrs||{})e.setAttribute(a,attrs[a]);if(tag==='button')e.type='button';return e}
function s(tag,attrs,kids){const e=document.createElementNS(NS,tag);for(const a in attrs||{})e.setAttribute(a,attrs[a]);[].concat(kids??[]).forEach(k=>e.append(k));return e}
function icon(name,size,color){const i=D.icons[name];if(!i)throw new Error('Missing icon: '+name);size=size||i.box;return s('svg',{class:'ico',width:size,height:size,viewBox:`${i.x||0} ${i.y||0} ${i.box} ${i.box}`,'aria-hidden':'true'},s('path',{d:i.d,fill:color||'var(--TextPrimary)'}))}

/* Continuous corners (SmoothCorners.kt), 60 % smoothing. */
function smoothPath(w,hh,R,sm=.6){const b=Math.min(w,hh)/2,r=Math.min(R,b),q=Math.PI/180;if(r<=0)return`M0 0H${w}V${hh}H0Z`;const m=Math.min(sm,Math.max(0,b/r-1)),p=Math.min((1+m)*r,b),arc=90*(1-m),L=Math.sin(arc/2*q)*r*Math.SQRT2,t=r*Math.tan((90-arc)/4*q),be=45*m,c=t*Math.cos(be*q),d=c*Math.tan(be*q),B=(p-L-c-d)/3,A=2*B,n=x=>+x.toFixed(3),a=(x,y)=>`A${n(r)} ${n(r)} 0 0 1 ${n(x)} ${n(y)}`;
  return['M',n(w-p),0,'C',n(w-p+A),0,n(w-p+A+B),0,n(w-p+A+B+c),n(d),a(w-d,p-A-B-c),'C',n(w),n(p-A-B),n(w),n(p-A),n(w),n(p),'L',n(w),n(hh-p),'C',n(w),n(hh-p+A),n(w),n(hh-p+A+B),n(w-d),n(hh-p+A+B+c),a(w-p+A+B+c,hh-d),'C',n(w-p+A+B),n(hh),n(w-p+A),n(hh),n(w-p),n(hh),'L',n(p),n(hh),'C',n(p-A),n(hh),n(p-A-B),n(hh),n(p-A-B-c),n(hh-d),a(d,hh-p+A+B+c),'C',0,n(hh-p+A+B),0,n(hh-p+A),0,n(hh-p),'L',0,n(p),'C',0,n(p-A),0,n(p-A-B),n(d),n(p-A-B-c),a(p-A-B-c,d),'C',n(p-A-B),0,n(p-A),0,n(p),0,'Z'].join(' ')}
/* The radius comes from the stylesheet. Ends that are already half circles have no straight edge to smooth. */
const sizes=new ResizeObserver(es=>es.forEach(({target:e,borderBoxSize:[b]})=>{const w=b.inlineSize,hh=b.blockSize,r=parseFloat(getComputedStyle(e).borderTopLeftRadius);if(w&&hh)e.style.setProperty('--sq',r&&r<Math.min(w,hh)/2?`path("${smoothPath(w,hh,r)}")`:'none')}));
function squircle(e){sizes.observe(e,{box:'border-box'});return e}

/* Drags. The first handler that recognises a direction owns the finger. */
const owner=new Map();
function pan(el,o){let on=null;
  el.addEventListener('pointerdown',e=>{if(on||e.button||(o.ignore&&o.ignore(e)))return;on={id:e.pointerId,x:e.clientX,y:e.clientY,go:'',tr:[[e.timeStamp,e.clientX,e.clientY]]};if(o.down)o.down(e)});
  addEventListener('pointermove',e=>{if(!on||e.pointerId!==on.id)return;let dx=e.clientX-on.x,dy=e.clientY-on.y;const all=e.getCoalescedEvents?.()||[];(all.length?all:[e]).forEach(q=>on.tr.push([q.timeStamp,q.clientX,q.clientY]));on.tr.splice(0,on.tr.length-30);
    if(!on.go){const X=Math.abs(dx),Y=Math.abs(dy),x=o.x&&X>=o.x&&X>Y*1.2,y=o.y&&Y>=o.y&&Y>X;if((!x&&!y)||owner.has(on.id))return;on.go=x?'x':'y';owner.set(on.id,el);/* Keep what was travelled beyond the slop, or a quick flick would lose it. */if(x){on.x+=Math.sign(dx)*o.x;dx=e.clientX-on.x}else{on.y+=Math.sign(dy)*o.y;dy=e.clientY-on.y}try{el.setPointerCapture(on.id)}catch(_){}dispatchEvent(new CustomEvent('syro-drag'));o.start(on.go,e)}
    o.move(on.go==='x'?dx:dy,e)});
  const end=e=>{if(!on||e.pointerId!==on.id)return;const g=on,now=e.timeStamp,l=g.tr.length,p=now-g.tr[l-1][0]<100?g.tr.filter((q,i)=>now-q[0]<100||i===l-2):[],a=p[0],b=p[p.length-1],dt=a?(b[0]-a[0])/1000:0,i=g.go==='x'?1:2;on=null;
    if(g.go){owner.delete(g.id);const stop=c=>{c.stopPropagation();c.preventDefault()};el.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>el.removeEventListener('click',stop,true),0);o.end(dt>.005?(b[i]-a[i])/dt:0,e.type==='pointercancel')}
    if(o.up)o.up(e)};
  addEventListener('pointerup',end);addEventListener('pointercancel',end)}

/* Gel (Pressable.kt): the button is the still touch area, `skin` is what gives way. */
function press(btn,skin,ctx,o={}){const scale=o.scale||.96;let ox=.5,oy=.5,W=1,H=1,held=false;
  const draw=()=>{const a=1-scale,sx=Math.min(a*W,8),sy=Math.min(a*H*1.25,5);skin.style.transformOrigin=`${ox*100}% ${oy*100}%`;skin.style.transform=gx.x||gy.x?`scale(${1-gx.x*sx/W},${1-gy.x*sy/H})`:'';if(o.icon)o.icon(gx.x)};
  const gx=new Spring(0,draw),gy=new Spring(0,draw),lit=h('i','lit'),glow=new Spring(0,x=>{lit.style.opacity=clamp(x,0,1)*(small?.192:.12)});let small=false;skin.classList.add('skin');skin.append(lit);
  const down=e=>{held=true;if(ctx.reduced){small=Math.max(skin.offsetWidth,skin.offsetHeight)<100;lit.classList.toggle('spot',small);return glow.to(1,'LightIn')}const r=btn.getBoundingClientRect();W=skin.offsetWidth;H=skin.offsetHeight;ox=oy=.5;if(e&&e.clientX!=null&&r.width){ox=.5+(clamp((e.clientX-r.left)/r.width,0,1)-.5)*.35;oy=.5+(clamp((e.clientY-r.top)/r.height,0,1)-.5)*.35}gx.to(1,'GelPressX');gy.to(1,'GelPressY')};
  const up=()=>{if(!held)return;held=false;if(glow.x||glow.target){if(glow.x<.7)glow.to(1,'LightIn',null,()=>glow.to(0,'LightOut'));else glow.to(0,'LightOut')}if(gx.x||gx.target){gx.to(0,'GelReleaseX',Math.max(0,1-gx.x)*9);gy.to(0,'GelReleaseY',Math.max(0,1-gy.x)*9)}};
  btn.addEventListener('pointerdown',e=>{if(!e.button)down(e)});['pointerup','pointercancel','syro-drag'].forEach(n=>addEventListener(n,up));
  btn.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)down()});btn.addEventListener('keyup',up);btn.addEventListener('blur',up);
  if(o.click)btn.addEventListener('click',o.click);return btn}

/* Smoked Glass keeps the hue of what passes behind it and takes the lightness of #101011. Chrome won't blend a layer with a
   backdrop blur under it, so the same sum runs as a filter on the backdrop: C - Y(C) + Y(#101011). Values below zero get
   cut, which lifts the lightness, so the sum runs three times to bring it back.
   shortcut: only Chromium takes an SVG filter here; other browsers get the darkened blur in syro.css until they do. */
const LUM=/Chrom(e|ium)\//.test(navigator.userAgent);
if(LUM){document.documentElement.classList.add('lum');const Y=[.3,.59,.11],m=[0,1,2].map(r=>[...[0,1,2].map(c=>(r===c)-Y[c]),0,16.1/255].join(' ')).join(' ')+' 0 0 0 1 0';
  document.body.append(s('svg',{width:0,height:0,'aria-hidden':'true',style:'position:absolute'},s('filter',{id:'smoked',x:0,y:0,width:'100%',height:'100%','color-interpolation-filters':'sRGB'},[0,1,2].map(()=>s('feColorMatrix',{values:m})))))}
/* Falloff (ProgressiveBlur.kt): the blur grows evenly from nothing to its full strength at the edge of the screen. Each
   layer blurs what the one before already blurred. With five the steps don't show; every layer more slows scrolling down. */
const EDGE=11.5;
function Edge(top,cls=''){const N=5,to=top?'top':'bottom';return h('div','edge '+to+' '+cls,Array.from({length:N},(_,i)=>{const e=h('i'),b='blur('+(EDGE/N*Math.sqrt(2*i+1)).toFixed(2)+'px)',from=100*i/N,m=`linear-gradient(to ${to},transparent,#000 ${(100/(N-i)).toFixed(2)}%)`;e.style.cssText=`${top?'bottom':'top'}:${from}%;-webkit-backdrop-filter:${b};backdrop-filter:${b};-webkit-mask-image:${m};mask-image:${m}`;return e}))}

/* Surfaces. Each layer carries its own opacity (--a): fading the parent would switch the blur off. */
function surface(el,o,ctx){el.classList.add('sf');const add=c=>el.prepend(h('i','l '+c));if(o.rim)add('rim');if(o.veil)add('veil');if(o.blur||o.veil)add('plain');add('fill');if(o.blur||o.veil)add(o.blur?'bd':'bd still');if(o.shadow)add('sh'+o.shadow);if(o.r){el.style.borderRadius=o.r+'px';squircle(el)}if(o.light)light(el,ctx,o.light);return el}
function light(el,ctx,strength){const dot=h('i'),wrap=h('i','l light',dot);el.append(wrap);let R=120;
  const draw=()=>{dot.style.cssText=`width:${2*R}px;height:${2*R}px;left:${x.x-R}px;top:${y.x-R}px;opacity:${clamp(a.x,0,1)*strength}`},x=new Spring(0,draw,.1),y=new Spring(0,draw,.1),a=new Spring(0,draw);
  const at=e=>{const r=el.getBoundingClientRect(),k=el.offsetWidth/(r.width||1);return[(e.clientX-r.left)*k,(e.clientY-r.top)*k]};let id=null;
  el.addEventListener('pointerdown',e=>{id=e.pointerId;const p=at(e);R=Math.max(120,.9*Math.min(el.offsetWidth,el.offsetHeight));x.snap(p[0]);y.snap(p[1]);a.to(1,'LightIn')});
  addEventListener('pointermove',e=>{if(e.pointerId!==id||ctx.reduced)return;const p=at(e);x.to(p[0],'LightFollow');y.to(p[1],'LightFollow')});
  ['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>{if(e.pointerId===id){id=null;a.to(0,'LightOut')}}))}

/* Icons that become other icons (MorphIcon.kt): three strokes, 2.65 wide, on a grid of 24. */
const GLYPH={Plus:[12,18.16,12,5.84,12,12,5.84,12,12,12,18.16,12],Close:[6.4,6.4,17.6,17.6,12,12,6.4,17.6,12,12,17.6,6.4]};
function strokes(){const p=s('path',{fill:'none',stroke:'var(--TextPrimary)','stroke-width':2.65,'stroke-linecap':'round'}),e=s('svg',{class:'ico',width:24,height:24,viewBox:'0 0 24 24','aria-hidden':'true'},p);
  e.set=a=>{let d='';for(let i=0;i<12;i+=2)d+=(i%4?'L':'M')+a[i].toFixed(3)+' '+a[i+1].toFixed(3);p.setAttribute('d',d)};e.mix=(a,b,t)=>e.set(a.map((v,i)=>lerp(v,b[i],t)));return e}
function plusToClose(t){const g=t*Math.PI/4,len=lerp(1,7.92/6.16,t),c=Math.cos(g)*len,n=Math.sin(g)*len,P=GLYPH.Plus,o=[];for(let i=0;i<12;i+=2){const x=P[i]-12,y=P[i+1]-12;o.push(12+x*c-y*n,12+x*n+y*c)}return o}
/* The gear turning into an X (GearMorph.kt): one outline of 180 points around the same centre. */
let outline;
function gearOutline(N){if(outline)return outline;const src=s('path',{d:D.icons.SettingsLarge.d.split('Z')[0]+'Z'}),len=src.getTotalLength(),gear=new Array(N).fill(0);
  for(let i=0;i<N*8;i++){const p=src.getPointAtLength(len*i/(N*8)),a=Math.atan2(p.y-12,p.x-12),k=Math.floor((a/(2*Math.PI)*N+N)%N);gear[k]=Math.max(gear[k],Math.hypot(p.x-12,p.y-12))}
  for(let i=0;i<N;i++)if(!gear[i])gear[i]=gear[(i+N-1)%N];return outline=gear}
function GearIcon(){const N=180,gear=gearOutline(N),path=s('path',{fill:'var(--TextPrimary)','fill-rule':'evenodd'}),e=s('svg',{class:'ico',width:24,height:24,viewBox:'0 0 24 24','aria-hidden':'true'},path);
  const arm=f=>{const c=Math.abs(Math.cos(f)),n=Math.abs(Math.sin(f)),side=n<1e-4?1e9:1.325/n;return side*c<=7.92?side:7.92*c+Math.sqrt(Math.max(0,1.325*1.325-7.92*7.92*n*n))},cross=a=>Math.max(arm(a-Math.PI/4),arm(a+Math.PI/4));
  e.set=t=>{let d='';for(let i=0;i<N;i++){const a=i*2*Math.PI/N,f=(i-t*N/4+2*N)%N,k=Math.floor(f),r=lerp(lerp(gear[k],gear[(k+1)%N],f-k),cross(a),t);d+=(i?'L':'M')+(12+r*Math.cos(a)).toFixed(2)+' '+(12+r*Math.sin(a)).toFixed(2)}d+='Z';const o=3.5*(1-smooth(t,0,.45));if(o>.05)d+=`M${12-o} 12a${o} ${o} 0 1 0 ${2*o} 0a${o} ${o} 0 1 0 ${-2*o} 0Z`;path.setAttribute('d',d)};e.set(0);return e}

/* A round button, 72 (CycloRoundButton). */
function Round(ctx,o){const skin=h('span','round'),b=h('button','hit',skin,{'aria-label':o.label});surface(skin,o.accent?{shadow:39}:{blur:39,rim:true,shadow:39,light:.8},ctx);if(o.accent)skin.classList.add('acc');const i=h('span','ic',o.icon);skin.append(i);press(b,skin,ctx,{scale:.88,click:o.click,icon:p=>o.press&&!ctx.reduced&&o.press(i,p)});b.skin=skin;return b}

/* The row at the bottom (MainChrome.kt and CoverChrome.kt).
   state: page 0 Feed..1 Saved · cover 0 row..1 open screen · hidden 0..1 Clear View */
function BottomRow(ctx,o){const gear=GearIcon(),plus=strokes();
  let st={page:0,cover:0,hidden:0,width:393},open=false;
  const lead=Round(ctx,{label:T('main_settings'),icon:gear,click:()=>open?o.close():o.settings(),press:(i,p)=>{const x=smooth(st.cover,0,.7);i.style.transform=`rotate(${22*p*(1-x)}deg) scale(${1-.14*p*x})`}}),trail=Round(ctx,{label:T('main_add_routine'),icon:plus,accent:true,click:o.add,press:(i,p)=>{i.style.transform=`scale(${1-.14*p})`}});
  const dots=[h('i','dot'),h('i','dot')],tabs=['Home','Bookmark'].map((n,i)=>{const on=icon(n,24),skin=h('span','tab-skin',[icon(n,24,'var(--TextSecondary)'),on]),b=h('button','tab',skin,{role:'tab','aria-label':T(i?'main_tab_saved':'main_tab_feed')});press(b,skin,ctx,{scale:.88,click:()=>o.page(i)});b.on=on;return b});
  const pill=surface(h('div','pill',[...dots,...tabs],{role:'tablist','aria-label':'Pages'}),{blur:39,rim:true,shadow:39,light:.8},ctx),row=h('div','row',[lead,pill,trail]);
  tabs.forEach((b,i)=>b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=e.key==='ArrowRight'?1:0;o.page(n);tabs[n].focus()}}));
  function draw(){const k=clamp((st.width-48)/345,.5,1),R=ctx.reduced;let c=clamp(st.cover,0,1),blink=1;if(R){blink=Math.abs(2*c-1);c=c<.5?0:1}
    const show=(1-clamp(st.hidden,0,1))*blink,size=lerp(k,1,c),lx=lerp(-136.5*k,0,c),tx=lerp(136.5*k,0,c),bar=177*k,btn=72*k,w=clamp(tx-lx-(273*k-bar),0,bar),fold=clamp((bar-w)/(bar-btn),0,1),sq=clamp(w/btn,0,1);
    const put=(e,x,sc,a,y=0)=>{e.style.transform=`translate(-50%,0) translate(${x}px,${y}px) scale(${sc})`;e.style.setProperty('--a',a*show);e.style.visibility=a*blink>.01?'':'hidden'};
    put(trail,tx,size*lerp(1,.7,smooth(c,.6,1)),1-smooth(c,.88,.98));put(lead,lx,size,1);put(pill,(lx+tx)/2,k*sq,Math.min(1,sq*4),-36*k*(1-sq));
    const pw=lerp(177,72,fold),p=clamp(st.page,0,1),fa=1-smooth(fold,.1,.7),b=Math.sin(Math.PI*p);pill.style.width=pw+'px';
    dots.forEach((d,i)=>{d.style.opacity=R?.1521*(1-Math.abs(p-i))*show:i?0:.1521*fa*show;d.style.transform=R?`translateX(${9+87*i}px)`:`translateX(${lerp((pw-177)/2+9+87*p,(pw-72)/2,fold)}px) scale(${1+.22*b},${1-.08*b})`});
    tabs.forEach((t,i)=>{t.style.transform=`translateX(${(pw-177)/2+9+87*i+87*(.5-i)*fold}px) scale(${1-.4*fold})`;t.style.opacity=fa*show;t.on.style.opacity=clamp(1-Math.abs(st.page-i),0,1);const sel=Math.round(p)===i;t.setAttribute('aria-selected',sel);t.tabIndex=sel&&!open?0:-1});
    gear.set(smooth(c,0,.7));plus.set(plusToClose(R?0:c))}
  row.set=n=>{Object.assign(st,n);draw()};row.state=st;
  row.setOpen=v=>{open=v;lead.setAttribute('aria-label',v?T('sleep_prompt_close'):T('main_settings'));pill.inert=trail.inert=v;draw()};
  Object.assign(row,{lead,trail,pill,tabs});draw();return row}

/* A menu that pours out of the button under it. */
function Menu(ctx,items,pick){const btns=items.map((t,i)=>{const skin=h('span','opt',t),b=h('button','',skin);press(b,skin,ctx,{scale:.97,click:()=>pick(i)});return b}),m=surface(h('div','menu',btns,{role:'group'}),{blur:39,rim:true,shadow:24,r:24,light:1},ctx);
  const draw=()=>{const a=clamp(w.x,0,1);m.style.setProperty('--a',smooth(a,0,.5));m.style.visibility=a>.001?'':'hidden';m.style.transform=ctx.reduced?'':`scale(${lerp(.72,1,w.x)},${lerp(.64,1,t.x)})`;const f=!ctx.reduced&&a<.995?`blur(${3*(1-a)}px)`:'';btns.forEach(b=>{b.style.filter=f})},w=new Spring(0,draw),t=new Spring(0,draw);
  m.inert=true;m.open=()=>{m.inert=false;m.style.visibility='';w.to(1,ctx.reduced?'Gentle':'Enter');t.to(1,ctx.reduced?'Gentle':'MenuPour')};m.close=()=>{m.inert=true;w.to(0,ctx.reduced?'Gentle':'Exit');t.to(0,ctx.reduced?'Gentle':'MenuRetract')};m.btns=btns;draw();return m}

/* The mood scale, from best (0) to worst (4). A value between two levels gets the colour between them. */
const MOOD=['MoodViolet','MoodBlue','MoodOkay','MoodSky','MoodMint'],FACE=['Mood','SentimentSatisfied','SentimentNeutral','SentimentDissatisfied','SentimentDissatisfied'];
const mood=x=>{x=clamp(x,0,4);const i=Math.min(3,Math.floor(x));return x===i?`var(--${MOOD[i]})`:`color-mix(in oklab,var(--${MOOD[i+1]}) ${((x-i)*100).toFixed(1)}%,var(--${MOOD[i]}))`};
/* A face changing expression (AnimatedFace.kt): the disc and the eyes stay, and the mouth goes from one shape to the next. */
let parts;
function faceParts(){if(parts)return parts;const cut=FACE.map(f=>D.icons[f].d.split('Z').filter(x=>x.trim()).map(d=>{const p=s('path',{d:d+'Z'}),L=p.getTotalLength(),at=n=>p.getPointAtLength((n%L+L)%L),scan=Array.from({length:120},(_,i)=>at(i*L/120));return{d:d+'Z',L,at,scan,top:Math.min(...scan.map(q=>q.y))}})),n=24;
  return parts={body:cut[0].filter(p=>p.top<8).map(p=>p.d).join(''),mouths:cut.map(ps=>{const m=ps.find(p=>p.top>8),end=k=>m.scan.reduce((b,q,i)=>k*q.x<k*m.scan[b].x?i:b,0)*m.L/120,l=end(1),ahead=((end(-1)-l)%m.L+m.L)%m.L,half=w=>Array.from({length:n},(_,i)=>m.at(l+w*i/(n-1))),y=q=>q.reduce((a,p)=>a+p.y,0),one=half(ahead),two=half(ahead-m.L);return y(one)<y(two)?[...one,...two.reverse()]:[...two,...one.reverse()]})}}
function Face(ctx,level){const {body,mouths}=faceParts(),a=s('path',{'fill-rule':'evenodd'}),b=s('path',{'fill-rule':'evenodd'}),e=s('svg',{class:'ico face',width:15,height:15,viewBox:'0 0 15 15','aria-hidden':'true'},[a,b]);
  const shape=(p,i,t)=>p.setAttribute('d',body+mouths[i].map((q,k)=>(k?'L':'M')+lerp(q.x,mouths[Math.min(i+1,4)][k].x,t).toFixed(3)+' '+lerp(q.y,mouths[Math.min(i+1,4)][k].y,t).toFixed(3)).join('')+'Z');
  e.set=x=>{x=clamp(x,0,4);const i=Math.min(3,Math.floor(x)),t=x-i;if(ctx.reduced&&t){shape(a,i,0);a.style.fill=mood(i);a.style.opacity=1-t;shape(b,i+1,0);b.style.fill=mood(i+1);b.style.opacity=t}else{shape(a,i,t);a.style.fill=mood(x);a.style.opacity=1;b.style.opacity=0}};
  /* It lifts and leans back when things get better, and sinks when they get worse. */
  const lean=()=>{e.style.transform=tilt.x||lift.x||tall.x||wide.x?`translateY(${lift.x}px) rotate(${tilt.x}deg) scale(${1+wide.x},${1+tall.x})`:''},tilt=new Spring(0,lean),lift=new Spring(0,lean),tall=new Spring(0,lean),wide=new Spring(0,lean),at=new Spring(level,e.set);let now=level;
  e.react=l=>{const d=Math.sign(now-l);now=l;if(!d||ctx.reduced)return;tilt.to(0,'FaceTilt',tilt.v-d*120);lift.to(0,'FaceTilt',lift.v-d*22);tall.to(0,'IconDeformY',tall.v+d*.9);wide.to(0,'IconDeformX',wide.v-d*.54)};
  e.glide=l=>{if(at.target!==l)at.to(l,ctx.reduced?'Gentle':'FaceChange')};e.to=l=>{e.react(l);e.glide(l)};e.set(level);return e}

/* Cards */
const sep=()=>h('div','sep'),card=(ctx,kids,cls='')=>surface(h('div','card '+cls,kids),{veil:true,r:15},ctx);
const quiet=e=>{e.setAttribute('aria-disabled','true');e.tabIndex=-1;e.style.pointerEvents='none';return e};
const more=l=>quiet(h('button','more',icon('MoreHorizontal',15,'var(--TextSecondary)'),{'aria-label':l}));
/* The charts (TrackingCharts.kt). set() takes levels from 0 to 4, or null for a day without a record, and everything
   that changed moves there on a spring. */
const change=ctx=>ctx.reduced?'CardCollapse':'ChartChange',dashes=x=>s('line',{x1:x,x2:291,y1:8,y2:8,stroke:'var(--TextSecondary)','stroke-opacity':.15,'stroke-width':2,'stroke-linecap':'round','stroke-dasharray':'4 4'});
const put=(e,x,y)=>{e.setAttribute('x',x);e.setAttribute('y',y);return e};
function blocks(ctx,v,month,at){const box=smoothPath(15,15,6);return month.map((m,i)=>{const [x,y]=at(i),p=s('path',{d:box,transform:`translate(${x} ${y})`});v.append(p);if(m==null){p.style.fill='var(--TextSecondary)';p.style.fillOpacity=.24;return null}const sp=new Spring(m,l=>{p.style.fill=mood(l)});sp.render(m);return sp})}
const repaint=(ctx,cells,month)=>month.forEach((l,i)=>{if(l!=null&&cells[i].target!==l)cells[i].to(l,change(ctx))});
function Chart(ctx,label,o){const v=s('svg',{viewBox:'0 0 315 216',width:'100%',role:'img'}),text=(x,y,a,t)=>{const e=s('text',{x,y,fill:'var(--TextSecondary)','font-size':15,...a});e.textContent=t;v.append(e);return e};
  const bars=o.week.map((x,i)=>{v.append(s('rect',{x:i*24,y:189,width:15,height:2,rx:1,fill:'var(--Accent)'}));text(i*24+7.5,211,{'text-anchor':'middle'},o.days[i]);const p=s('path',{fill:'var(--Accent)'});v.append(p);const sp=new Spring(x,k=>{const H=clamp(k,0,1.2)*183;p.setAttribute('d',H>.5?smoothPath(15,H,6):'');p.setAttribute('transform',`translate(${i*24} ${183-H})`)},.0005);sp.render(x);return sp});
  const legend=o.max==null,top=legend?null:text(168,14,{'fill-opacity':.63},o.max),maxFace=legend?null:put(Face(ctx,o.maxFace),184,2);if(legend)[0,1,2,3,4].forEach(l=>v.append(put(Face(ctx,l),168,l*30)));else v.append(maxFace);
  const mean=put(Face(ctx,o.average),300,0);v.append(dashes(legend?192:208),mean);const cells=blocks(ctx,v,o.month,i=>[228+i%4*24,32+Math.floor(i/4)*24]);
  v.set=n=>{n.week.forEach((x,i)=>{if(bars[i].target!==x)bars[i].to(x,change(ctx))});repaint(ctx,cells,n.month);mean.glide(n.average);if(!legend){top.textContent=n.max||'';maxFace.style.opacity=n.max?1:0;maxFace.glide(n.maxFace)}v.setAttribute('aria-label',`${label}. ${T('tracking_week_chart')}: ${n.spoken}. ${T('tracking_month_chart')}, ${T('feed_feeling_level_'+(n.average+1))}`)};v.set(o);return v}
function MoodChart(ctx,o){const v=s('svg',{viewBox:'0 0 315 93',width:'100%',role:'img'}),mean=put(Face(ctx,o.average),300,0);v.append(dashes(0),mean);const cells=blocks(ctx,v,o.month,i=>[i%13*25,30+Math.floor(i/13)*24]);
  v.set=n=>{repaint(ctx,cells,n.month);mean.glide(n.average);v.setAttribute('aria-label',`${T('tracking_mood')}. ${T('tracking_month_chart')}, ${T('feed_feeling_level_'+(n.average+1))}`)};v.set(o);return v}
/* Text that rolls when it changes (RollingText): the new one comes down from above. */
function RollingText(ctx,text,cls=''){const e=h('span','roll '+cls,h('span','',text));let now=text;
  e.show=t=>{if(t===now)return;now=t;while(e.children.length>1)e.firstChild.remove();const old=e.firstChild,nu=h('span','',t);old.setAttribute('aria-hidden','true');e.append(nu);
    const set=(g,away,y,fade)=>{g.style.opacity=clamp(1-away*fade,0,1);if(!ctx.reduced){g.style.transform=away?`translateY(${y*.7*1.252}em) scale(${1-.18*away})`:'';g.style.filter=away>.01?`blur(${3*away}px)`:''}};
    const sp=new Spring(0,x=>{const a=clamp(x,0,1);set(old,a,x,1.6);set(nu,1-a,x-1,1)});sp.render(0);sp.to(1,'Snappy',null,()=>old.remove())};return e}
/* A number whose digits roll one by one (RollingNumber.kt): only the ones that change, from the right, 40 ms apart. A
   digit that appears or goes opens or closes its own space. */
function RollingNumber(ctx,value){const e=h('span','num',null,{'aria-hidden':'true'}),places=[];
  const glyph=(p,c,from)=>{const g={c,el:h('span','',c)};g.sp=new Spring(from,x=>{const a=clamp(Math.abs(x),0,1),k=g.el.style;k.opacity=clamp(1-a*1.3,0,1);k.transform=ctx.reduced||!x?'':`translateY(${x*.7*1.252}em) scale(${1-.18*a})`;k.filter=ctx.reduced||a<.01?'':`blur(${3*a}px)`});g.sp.render(from);p.el.append(g.el);return g};
  const add=c=>{const p={el:h('i'),on:null,timer:0};p.w=new Spring(c==null?0:1,x=>{p.el.style.width=x===1?'':Math.max(0,x)*wide()+'px'});if(c!=null)p.on=glyph(p,c,0);else p.w.render(0);e.prepend(p.el);places.push(p);return p},wide=()=>parseFloat(getComputedStyle(places[0].el.lastChild).width)||9;
  [...String(value)].reverse().forEach(add);
  e.show=n=>{const dir=Math.sign(n-value);if(!dir)return;value=n;const digits=[...String(n)].reverse();while(places.length<digits.length)add(null);let order=0;
    places.forEach((p,i)=>{const want=digits[i];clearTimeout(p.timer);if(p.on?.c===want)return;const turn=()=>{const old=p.on;if(old)old.sp.to(-dir,'Snappy',null,()=>old.el.remove());p.on=want==null?null:glyph(p,want,dir);if(p.on)p.on.sp.to(0,'Snappy');p.w.to(want==null?0:1,ctx.reduced?'Gentle':'Reflow')},wait=ctx.reduced?0:order++*40;if(wait)p.timer=setTimeout(turn,wait);else turn()})};return e}

const clock=m=>`${String(Math.floor(m/60)%24).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
/* The wake time and the six times to go to bed for it, one per sleep cycle (WakeTimeCard). */
function WakeCard(ctx,sky,graph,o){const bed=k=>clock(o.wake-90*(6-k)-o.latency+1440),wake=h('span','ts grow',clock(o.wake)),hours=[['Star',0],['Star',0],['SentimentSatisfied',1],['SentimentNeutral',2],['SentimentDissatisfied',3],['SentimentDissatisfied',4]].map(([ic,l],k)=>{const t=RollingText(ctx,bed(k),'ts');return Object.assign(h('div','hour',[icon(ic,15,`var(--${MOOD[l]})`),t]),{t})});
  const plan=h('div','',[h('div','info',[icon('Sunny',15,'var(--TextSecondary)'),wake,more(T('feed_wake_more'))]),sep(),h('div','hours',hours.slice(0,2)),h('div','hours',hours.slice(2)),sep()]),c=card(ctx,[plan,graph],'wake');c.style.setProperty('--sky-top',sky[0]);c.style.setProperty('--sky-base',sky[1]);
  /* Without a routine to wake up for, only the chart stays. */
  c.set=n=>{plan.hidden=n.wake==null;c.classList.toggle('wake',n.wake!=null);if(n.wake==null)return;o=n;wake.textContent=clock(o.wake);hours.forEach((e,k)=>e.t.show(bed(k)))};return c}
/* Caffeine and water: an icon and a face, then the amount between two buttons that repeat while held (MeterCard). */
function MeterCard(ctx,o,graph){const f=Face(ctx,o.level),num=RollingNumber(ctx,o.value),say=h('span','sr',o.spoken,{role:'status'}),max=o.max;
  const button=(ic,label,d)=>{const i=icon(ic,15),skin=squircle(h('span','step',i)),b=h('button','hit33',skin,{'aria-label':label}),fade=new Spring(1,x=>{i.style.opacity=x});let timer=0,held=false;
    const again=n=>{held=true;step(d);timer=setTimeout(again,clamp(300-Math.max(0,n-3)*30,120,300),n+1)},stop=()=>{clearTimeout(timer);timer=0;setTimeout(()=>{held=false})};
    press(b,skin,ctx,{scale:.88,click:()=>{if(!held)step(d)}});b.addEventListener('pointerdown',e=>{if(!e.button)timer=setTimeout(again,400,0)});['pointerup','pointercancel','syro-drag'].forEach(n=>addEventListener(n,()=>{if(timer)stop()}));b.addEventListener('contextmenu',e=>e.preventDefault());
    b.dim=v=>{b.setAttribute('aria-disabled',v);fade.to(v?.39:1,change(ctx))};return b};
  const less=button('Remove',o.less,-1),plus=button('Add',o.more,1),step=d=>{const n=clamp(o.value+d*o.step,0,max);if(n!==o.value)o.change(n)};
  const c=card(ctx,[h('div','meter-row',[icon(o.icon,15,'var(--TextSecondary)'),f,h('span','grow'),less,h('span','amount',[num,...(o.unit?[' '+o.unit]:[])],{'aria-hidden':'true'}),say,plus]),sep(),graph]);
  c.set=n=>{o={...o,...n};num.show(o.value);f.to(o.level);say.textContent=o.spoken;less.dim(o.value<=0);plus.dim(o.value>=max)};c.set({});return c}
/* What might affect the night (SleepFactorsCard). The label thickens as it is chosen: both weights sit on the same spot,
   spaced to the same width, and one fades into the other. */
function FactorsCard(ctx,names){return card(ctx,names.map(name=>{const thin=h('span','',name),bold=h('b','',name,{'aria-hidden':'true'}),tick=icon('SmallCheck',15),ring=h('i','ring'),skin=squircle(h('span','factor',[ring,h('span','weigh',[thin,bold]),tick])),b=h('button','nav-hit',skin,{role:'checkbox','aria-checked':'false'});let on=false;
    const draw=()=>{const c=clamp(t.x,0,1),mid=c>0&&c<1;ring.style.opacity=tick.style.opacity=c;/* The thin one stays underneath until the end, or the text would dim halfway. */thin.style.opacity=ctx.reduced?1-c:c<1?1:0;bold.style.opacity=c;thin.style.letterSpacing=bold.style.letterSpacing='';if(mid&&!ctx.reduced){const w=thin.offsetWidth,W=bold.offsetWidth;thin.style.letterSpacing=(W-w)*c/name.length+'px';bold.style.letterSpacing=(w-W)*(1-c)/name.length+'px'}},t=new Spring(0,draw),grow=new Spring(.6,x=>{tick.style.transform=ctx.reduced?'':`scale(${x})`});draw();grow.render(.6);
    return press(b,skin,ctx,{click:()=>{on=!on;b.setAttribute('aria-checked',on);t.to(on?1:0,'Gentle');grow.to(on?1:.6,on?'Enter':'Exit')}})}),'stack')}
function MoodCard(ctx,o,graph){const names=[1,2,3,4,5].map(i=>T('feed_feeling_level_'+i)),f=Face(ctx,o.level),fc=h('span','m-face',f),ball=h('i','ball'),bar=h('div','meter',[0,1,2,3,4].map(i=>{const d=h('i','pt');d.style.left=`calc(11.5px + (100% - 23px)*${i/4})`;return d}).concat(ball),{role:'slider',tabindex:'0','aria-label':T('feed_feeling_meter'),'aria-valuemin':1,'aria-valuemax':5});
  let k=4-o.level;const say=()=>{bar.setAttribute('aria-valuenow',k+1);bar.setAttribute('aria-valuetext',names[4-k])},pickd=n=>{if(n===k)return;k=n;say();f.react(4-k);o.change(4-k)},track=()=>Math.max(1,bar.offsetWidth-23);
  const draw=()=>{const tr=track(),c=clamp(sp.x,0,1),x=11.5+tr*(c+rubber(sp.x-c,.06,.3)),z=16*grow.x;ball.style.cssText=`width:${z}px;height:${z}px;transform:translate(${x-z/2}px,${-z/2}px)`;fc.style.transform=`translateX(${x-7.5}px)`;f.set(4-4*c)},sp=new Spring(k/4,draw,.0008),grow=new Spring(1,draw);
  const go=(n,v)=>{pickd(clamp(n,0,4));sp.to(k/4,ctx.reduced?'SheetClose':'MoodSettle',v)},at=e=>(e.clientX-bar.getBoundingClientRect().left-11.5)/track();let off=0;
  pan(bar,{x:4,down:()=>{if(!ctx.reduced)grow.to(1.2,'MoodHold')},up:()=>grow.to(1,'MoodHold'),start:(_,e)=>{off=sp.x-at(e);sp.stop()},move:(_,e)=>{off*=.86;const x=at(e)+off;sp.snap(x);pickd(Math.round(clamp(x,0,1)*4))},end:v=>{v/=track();go(Math.round(clamp(sp.x+v*.12,0,1)*4),v)}});
  bar.addEventListener('click',e=>go(Math.round(clamp(at(e),0,1)*4)));bar.addEventListener('keydown',e=>{const d=/Right|Up/.test(e.key)?1:/Left|Down/.test(e.key)?-1:0;if(d){e.preventDefault();e.stopPropagation();go(k+d)}});say();new ResizeObserver(draw).observe(bar);return card(ctx,[h('div','m-wrap',[fc,bar]),sep(),graph])}
/* A row with a switch (CycloSwitchRow.kt). The ball stretches as fast as it travels. */
function SwitchRow(ctx,label,on,flip){const a=h('i','knob'),b=h('i','knob'),track=h('span','switch',[a,b]),skin=h('span','nav toggle',[h('span','grow',label),track]),e=h('button','nav-hit',skin,{role:'switch','aria-checked':on});surface(skin,{veil:true,r:15},ctx);
  const sp=new Spring(on?1:0,p=>{const c=clamp(p,0,1);track.style.setProperty('--on',c*100+'%');b.style.opacity=ctx.reduced?.63*(1-c):0;if(ctx.reduced){a.style.cssText=`opacity:${c};transform:translateX(15px)`;return}const more=5*clamp(Math.abs(sp?.v||0)/6,0,1);a.style.cssText=`opacity:${lerp(.63,1,c)};width:${15+more}px;transform:translateX(${15*p-more*p}px)`});sp.render(sp.x);
  e.show=v=>{e.setAttribute('aria-checked',v);sp.to(v?1:0,ctx.reduced?'Gentle':'Toggle')};return press(e,skin,ctx,{click:flip})}
/* Play and pause: the two halves of the triangle become the bars. */
function playPause(){const A=[5.53,4.1,8.2,5.8,8.2,9.2,5.53,10.9,8.2,5.8,10.88,7.5,10.88,7.5,8.2,9.2],B=[4.735,4.2425,4.735,4.2425,4.735,10.7575,4.735,10.7575,10.265,4.2425,10.265,4.2425,10.265,10.7575,10.265,10.7575],p=s('path',{fill:'var(--TextPrimary)',stroke:'var(--TextPrimary)','stroke-linecap':'round','stroke-linejoin':'round'}),e=s('svg',{class:'ico',width:15,height:15,viewBox:'0 0 15 15','aria-hidden':'true'},p),a=icon('Play',15).firstChild,b=icon('Pause',15).firstChild;e.append(a,b);
  e.set=(t,reduced)=>{t=clamp(t,0,1);const mid=!reduced&&t>0&&t<1;p.style.display=mid?'':'none';a.style.opacity=mid?0:1-t;b.style.opacity=mid?0:t;if(mid){let d='';for(let i=0;i<16;i+=2)d+=(i%8?'L':'M')+lerp(A[i],B[i],t)+' '+lerp(A[i+1],B[i+1],t)+(i%8===6?'Z':'');p.setAttribute('d',d);p.setAttribute('stroke-width',lerp(1.656,3.3125,t))}};return e}
/* A repeating routine spells out the week; the days it skips are dimmed. */
const DAYS=['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'];
const week=on=>h('span','week',DAYS.flatMap((d,i)=>[i?' ':'',h('span',on.includes(i)?'':'offday',d[0],{'aria-hidden':'true'})]).concat(h('span','sr',DAYS.filter((_,i)=>on.includes(i)).join(', '))));
function RoutineCard(ctx,{name,wake,days,change}){const off=h('i','off'),pp=playPause(),fill=h('i','on'),skin=h('span','c39',[fill,pp]),t=h('button','hit39',skin,{role:'switch','aria-checked':'true','aria-label':T('saved_toggle').replace('%1$s',name)});let on=true;
  const sp=new Spring(1,x=>{const c=clamp(x,0,1);fill.style.opacity=c;off.style.opacity=1-c;pp.set(x,ctx.reduced)});sp.render(1);press(t,skin,ctx,{scale:.88,click:()=>{on=!on;t.setAttribute('aria-checked',on);sp.to(on?1:0,'Gentle');change(on)}});
  const small=(ic,k)=>quiet(h('button','hit39',h('span','c39',icon(ic,15)),{'aria-label':T(k).replace('%1$s',name)})),line=(ic,x)=>h('div','info',[icon(ic,15,'var(--TextSecondary)'),h('span','',x)]);
  return card(ctx,[h('div','info name',[h('b','grow',name),more(T('routine_more').replace('%1$s',name))]),sep(),line('Sunny',clock(wake)),days?line('Autorenew',week(days)):line('Counter1',T('repeat_just_once')),h('div','actions',[small('Delete','saved_delete'),small('Edit','saved_edit'),t]),off],'routine')}
/* The search box above the saved routines (SavedRoutinesScreen.kt). */
const searchBox=ctx=>{const e=card(ctx,[h('span','grow sub',T('saved_search_placeholder')),icon('Mic',24,'var(--TextSecondary)')],'search');return e};
/* Settings row, 54 high. */
function navRow(ctx,label,color,ic,o={}){const skin=h('span','nav',[h('span','disc',icon(ic,16),{style:'background:'+color}),h('span','grow',label)]),e=h(o.href?'a':'button','nav-hit',skin,o.href?{href:o.href}:{});surface(skin,{veil:true,r:15},ctx);return o.click||o.href?press(e,skin,ctx,{click:o.click}):quiet(e)}

/* Scrolling as in the app (CycloScroll.kt): 0.998 per ms, resistance 0.55 past the ends. */
function Scroller(view,inner){let y=0,v=0,max=0,rolling=false;const size=()=>{max=Math.max(0,inner.offsetHeight-view.offsetHeight);if(!rolling&&!back.moving)set(clamp(y,0,max))},set=n=>{y=n;inner.style.transform=`translateY(${-n}px)`},back=new Spring(0,set,.1);new ResizeObserver(size).observe(inner);new ResizeObserver(size).observe(view);
  const roll=dt=>{if(!rolling)return false;const d=Math.pow(.998,dt*1000);y+=v*(d-1)/(Math.log(.998)*1000);v*=d;if(y<0||y>max){rolling=false;back.x=y;back.to(clamp(y,0,max),'Bounce',v);return false}set(y);if(Math.abs(v)<20){rolling=false;return false}};let raw=0;
  return{get y(){return y},get max(){return max},
    /* Returns true when the touch only stopped a fast page. */
    hold(){const fast=(rolling&&Math.abs(v)>300)||(back.moving&&Math.abs(back.v)>300);rolling=false;back.stop();return fast},
    start(){rolling=false;back.stop();const e=clamp(y,0,max),H=view.offsetHeight,o=Math.abs(y-e)/H;raw=e+Math.sign(y-e)*(o?(1/(1-o)-1)/.55*H:0)},
    move(d){const n=raw-d,e=clamp(n,0,max);set(e+rubber(n-e,view.offsetHeight))},
    end(vel){v=-vel;if(y<0||y>max){back.x=y;back.to(clamp(y,0,max),'Bounce',v)}else if(Math.abs(v)>20){rolling=true;run(roll)}},
    /* A wheel adds to where the page is already going. */
    by(d){const goal=clamp((back.moving?back.target:y)+d,0,max);rolling=false;if(!back.moving){back.x=y;back.v=0}back.to(goal,'Bounce')},
    to(n){rolling=false;back.x=y;back.to(clamp(n,0,max),'Bounce',0)}}}

window.Syro={D,T,Edge,Spring,h,s,icon,pan,press,surface,squircle,smoothPath,strokes,GLYPH,Round,BottomRow,Menu,Scroller,navRow,SwitchRow,WakeCard,MeterCard,FactorsCard,MoodCard,Chart,MoodChart,RoutineCard,searchBox,clamp,lerp,smooth,rubber};
})();
