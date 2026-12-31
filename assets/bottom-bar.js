/* The live pieces of the Bottom bar page. */
(function(){'use strict';
const {D,T,Round,strokes,playFilm,gather,Edge,Spring,Scene,css,n3,searchBox,h,icon,surface,press,pan,BottomRow,Scroller,navRow,SwitchRow,WakeCard,MeterCard,FactorsCard,MoodCard,Chart,MoodChart,RoutineCard,clamp,lerp,rubber}=window.Syro;
/* Orchid Twilight, the colours from 19:00 to 21:00. The demo is set at 20:15 on Monday the 28th. */
const SKY=['#251144','#af578b'],NOW=20*60+15,still=matchMedia('(prefers-reduced-motion: reduce)');
/* A month of made-up days, from Tuesday the 1st: how the night went (0 the best, 4 the worst), coffees, mL of water and the
   mood in the evening. A day with many coffees tends to be followed by a worse night. Every chart, face and average is
   worked out from here. */
const LOG=[[1,2,1750,1],[1,2,2000,1],[2,3,1500,1],[1,2,1750,0],[0,1,1250,0],[0,1,1500,1],[2,3,1750,2],
  [1,2,2000,1],[2,5,1250,2],[4,4,1000,3],[2,3,1500,1],[1,1,1750,0],[0,0,1750,0],[1,2,2000,1],
  [0,2,2250,0],[1,2,1750,1],[1,4,1500,2],[3,3,1000,2],[1,1,1500,1],[0,0,2000,0],[0,2,1750,1],
  [1,2,1750,1],[1,3,1500,1],[2,4,1250,2],[3,2,1500,1],[1,1,1750,0],[0,1,2000,0],[0,1,1500,1]],LEFT=[null,null,null],WEEKDAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const mean=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length),coffeeLevel=n=>n<=2?1:n<=4?2:n===5?3:4;
/* Hydration.kt, for an adult: 1800 mL a day. Too much counts as badly as too little. */
const waterLevel=ml=>{const p=ml/18;return p<20||p>280?4:p<45||p>230?3:p<70||p>180?2:p<90||p>140?1:0};
/* BedtimeEngine.kt, for an adult who prefers to be asleep at 23:00 and takes 15 minutes to get there: what today's coffees
   and mood add to those minutes. The three choices about the day only change the preparation, which the Feed doesn't show.
   Times are minutes since midnight. */
function latency(wake,coffees,mood){const five=x=>Math.ceil(x/5)*5,onset=wake-450,extra=bed=>{let m=mood===4?10:mood===3?5:0;
    if(coffees.length){const last=Math.max(...coffees),dose=coffees.reduce((a,t)=>a+107*.5**((last-t)/300),0),clears=last+Math.trunc(clamp(8.8+(dose-107)*4.4/110.5,0,24)*60);if(bed<clears)m+=clamp(five(dose*.5**(Math.max(0,bed-last)/300)/10.7),5,30)}
    const early=1380-bed;return Math.min(45,m+(early>0?five(Math.min(20,early/6)):0))},first=extra(onset-15);return 15+Math.max(first,extra(onset-15-first))}

/* An icon that goes with text: always grey, and cropped to its drawing so the 6 between them is what you see. */
function glyph(n){const i=icon(n,24,'var(--TextSecondary)');const b=D.box[n],k=24/D.icons[n].box;i.setAttribute('viewBox',b.join(' '));i.setAttribute('width',b[2]*k);i.setAttribute('height',b[3]*k);return i}
/* Two corners that open the demo to the whole screen and close into an X. */
const CORNERS=[18.6,5.4,13.8,5.4,18.6,5.4,18.6,10.2,5.4,18.6,10.2,18.6,5.4,18.6,5.4,13.8],CROSS=[17.6,6.4,12,12,17.6,17.6,12,12,6.4,17.6,12,12,6.4,6.4,12,12],corners=()=>strokes(t=>CORNERS.map((v,i)=>lerp(v,CROSS[i],t)));
function demo(root){const cast=gather(new Set);
  const ctx={reduced:still.matches,textures:true},log=LOG.map(d=>[...d]),today=log[27],coffees=[8*60+30];
  /* The Feed plans for the first routine that wakes you up in the next 24 hours. */
  const routines=[{name:'Routine 1',wake:7*60,soon:true},{name:'Routine 2',wake:7*60+30,days:[1,2,3,4,5],soon:true},{name:'Routine 3',wake:9*60,days:[0,6]}];routines.forEach(r=>{r.on=true});
  const plan=()=>{const w=routines.filter(r=>r.on&&r.soon).map(r=>r.wake+1440);if(!w.length)return{wake:null};const wake=Math.min(...w);return{wake,latency:latency(wake,coffees,today[3])}};
  const col=i=>log.map(d=>d[i]),days=log.slice(-7).map((_,i)=>WEEKDAYS[(i+2)%7]),say=f=>log.slice(-7).map((d,i)=>days[i]+' '+f(d)).join(', '),good=l=>T('feed_feeling_level_'+(l+1)),tall=l=>[183,153,123,93,63][l]/183;
  const scale=(levels,spoken)=>({days:days.map(d=>d[0]),week:levels.slice(-7).map(tall),month:[...levels,...LEFT],average:mean(levels),spoken});
  const sleepData=()=>scale(col(0),say(d=>good(d[0]))),waterData=()=>scale(col(2).map(waterLevel),say(d=>d[2]+' mL')),moodData=()=>({month:[...col(3),...LEFT],average:mean(col(3))}),
    coffeeData=()=>{const c=col(1),w=c.slice(-7),max=Math.max(...w);return{...scale(c.map(coffeeLevel),say(d=>d[1])),week:w.map(n=>max?n/max:0),max,maxFace:coffeeLevel(mean(w)),average:coffeeLevel(mean(c))}};
  const coffeeNow=()=>({value:today[1],level:coffeeLevel(today[1]),spoken:String(today[1])}),waterNow=()=>({value:today[2],level:waterLevel(today[2]),spoken:today[2]+' mL, '+good(waterLevel(today[2]))+(today[2]>2520?', more than you need':'')});
  const coffeeChart=Chart(ctx,T('tracking_caffeine'),coffeeData()),waterChart=Chart(ctx,T('tracking_water'),waterData()),moodChart=MoodChart(ctx,moodData()),wake=WakeCard(ctx,SKY,Chart(ctx,T('tracking_restfulness'),sleepData()),plan());
  /* The hours wait until the taps are over, as in Cyclo. */
  let wait=0;const replan=()=>{clearTimeout(wait);wait=setTimeout(()=>wake.set(plan()),1200)};
  const coffee=MeterCard(ctx,{icon:'LocalCafe',step:1,max:99,less:T('feed_caffeine_less'),more:T('feed_caffeine_more'),...coffeeNow(),change:n=>{if(n>today[1])coffees.push(NOW);else coffees.pop();today[1]=n;coffee.set(coffeeNow());coffeeChart.set(coffeeData());replan()}},coffeeChart),
    water=MeterCard(ctx,{icon:'HumidityHigh',step:250,max:10000,unit:T('feed_water_unit'),less:T('feed_water_less'),more:T('feed_water_more'),...waterNow(),change:n=>{today[2]=n;water.set(waterNow());waterChart.set(waterData())}},waterChart),
    feeling=MoodCard(ctx,{level:today[3],change:l=>{today[3]=l;moodChart.set(moodData());replan()}},moodChart);
  const label=t=>h('p','label ts sub',t),wakeLabel=label(T('feed_wake_title'));
  const feedIn=h('div','page-in',[h('p','t24 ts',T('feed_greeting_evening')),h('p','ts sub','20:15'),wakeLabel,wake,label(T('feed_caffeine_title')),coffee,label(T('feed_water_title')),water,
    label(T('feed_sleep_title')),FactorsCard(ctx,['exercise','meal','nap'].map(n=>T('feed_factor_'+n))),label(T('feed_feeling_title')),feeling]),
   savedIn=h('div','page-in',[searchBox(ctx),...routines.map(r=>RoutineCard(ctx,{...r,change:on=>{r.on=on;const p=plan();clearTimeout(wait);wake.set(p);wakeLabel.textContent=T(p.wake==null?'tracking_restfulness':'feed_wake_title')}}))]),
   setIn=h('div','page-in',[h('p','t24 ts',T('settings_title')),...D.rows.map(r=>navRow(ctx,T(r[0]),r[1],r[2]))]);
  const feed=h('div','page',feedIn),saved=h('div','page',savedIn),glow=h('div','skylight'),main=h('div','world',[glow,feed,saved]),sett=h('div','page settings',setIn),edges=[Edge(true),Edge(false)];
  feed.setAttribute('role','region');feed.setAttribute('aria-label',T('main_tab_feed'));saved.setAttribute('role','region');saved.setAttribute('aria-label',T('main_tab_saved'));sett.setAttribute('role','region');sett.setAttribute('aria-label',T('settings_title'));
  const stage=h('div','stage',null,{'data-stage':'',role:'group','aria-label':'Live bottom bar'});let page=0,open=false;
  const state={width:393,get page(){return px.x},get cover(){return cx.x},get hidden(){return hide.x}};
  /* Both pages, Settings, the light and the row are one drawing. */
  let W=1,H=1;const see=(e,v)=>css(e,'visibility',v?'':'hidden');
  const scene=new Scene(()=>{const R=ctx.reduced,x=px.x,c=clamp(x,0,1),b=Math.sin(Math.PI*c),y=cx.x,t=clamp(y,0,1);
    css(feed,'transform',R?'none':`translateX(${n3(-x*W)}px)`);css(saved,'transform',R?'none':`translateX(${n3((1-x)*W)}px)`);css(feedIn,'opacity',n3(R?clamp(1-2*c,0,1):lerp(1,.4,c)));css(savedIn,'opacity',n3(R?clamp(2*c-1,0,1):lerp(.4,1,c)));see(feed,x<.999);see(saved,x>.001);
    css(glow,'opacity',n3(.63*(1-c)*(R?1:lerp(1,.55,b))));css(glow,'transform',`scale(${n3(R?1:lerp(1,.86,b))})`);
    css(main,'transform',R?'none':`translateY(${n3(-y*H)}px)`);css(sett,'transform',R?'none':`translateY(${n3((1-y)*H)}px)`);css(sett,'opacity',n3(R?t:1));see(main,y<.999);see(sett,y>.001);row.draw()},()=>row.live()),
   px=scene.spring(0,.0006),cx=scene.spring(0,.0006),hide=scene.spring(0);
  const row=BottomRow(ctx,{state,page:i=>go(i),settings:()=>cover(1),close:()=>cover(0)});
  stage.append(main,sett,...edges,row);root.append(stage);
  const scroll=[Scroller(feed,feedIn),Scroller(saved,savedIn),Scroller(sett,setIn)];
  /* The finger that shows the gestures. */
  const tip=h('i','tip',null,{'aria-hidden':'true'}),hand=new Scene(()=>{const a=clamp(fa.x,0,1);css(tip,'transform',`translate(${n3(fx.x)}px,${n3(fy.x)}px) scale(${n3(ctx.reduced?1:lerp(1.2,1,a))})`);css(tip,'opacity',n3(a))}),fx=hand.spring(0,.1),fy=hand.spring(0,.1),fa=hand.spring(0);
  stage.append(tip);hand.show();gather(null);
  function go(i,v){page=i;feed.inert=i===1;saved.inert=i===0;px.to(i,ctx.reduced?'Gentle':'Page',v)}
  function cover(c,v){const was=open;open=c===1;main.inert=open;sett.inert=!open;row.setOpen(open);if(open&&!was&&stage.contains(document.activeElement))row.lead.focus({preventScroll:true});cx.to(c,ctx.reduced?'Gentle':'Sheet',v??null)}
  stage.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){e.stopPropagation();cover(0)}const v={ArrowDown:120,ArrowUp:-120,PageDown:360,PageUp:-360}[e.key];if(v&&big&&!e.defaultPrevented&&!row.contains(e.target)){e.preventDefault();const sc=now();sc.to(sc.y+v)}});
  /* Keep a card reached with Tab clear of the row. */
  stage.addEventListener('focusin',e=>{if(mode==='auto'&&e.target.matches(':focus-visible'))yours();const sc=now(),v=[feed,saved,sett].find(p=>p!==e.target&&p.contains(e.target));if(!v||!e.target.matches(':focus-visible'))return;const a=e.target.getBoundingClientRect(),b=stage.getBoundingClientRect();if(a.top<b.top+63)sc.to(sc.y+a.top-b.top-90);else if(a.bottom>b.bottom-150)sc.to(sc.y+a.bottom-b.bottom+170)});
  const now=()=>open?scroll[2]:scroll[page];

  /* What the demo is doing: `still` until play, and again when paused · `auto` shows the gestures by itself · `yours` once
     you touch it. `it` is the list of gestures; each step says how many milliseconds come before the next. */
  let mode='still',it=null,timer=0,left=0,since=0,held=null,fresh=true;const STROKE='Reveal',site={get reduced(){return still.matches},textures:true};
  const poke=(e,type)=>{const r=e.getBoundingClientRect();(type==='pointerdown'?e:window).dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:99,clientX:r.left+r.width/2,clientY:r.top+r.height/2}))},drop=()=>{if(held){held=null;poke(stage,'pointerup')}};
  const touch=(x,y)=>{fx.snap(x);fy.snap(y);fa.to(1,'LightIn')},off=()=>fa.to(0,'LightOut'),slide=(dx,dy)=>{fx.to(fx.target+dx,STROKE);fy.to(fy.target+dy,STROKE)};
  function*tap(b,then){const r=b.getBoundingClientRect(),o=stage.getBoundingClientRect();touch(r.left+r.width/2-o.left,r.top+r.height/2-o.top);yield 320;poke(held=b.firstElementChild,'pointerdown');yield 140;drop();then();off()}
  function*drag(dir){const sc=now(),n=clamp(sc.y+dir*Math.min(H*.45,300),0,sc.max),d=ctx.reduced?0:n-sc.y;touch(W*.72,H*.45+d/2);yield 320;hide.to(1,'ContentOut');if(d){sc.to(n,STROKE);slide(0,-d)}yield 850;off();hide.to(0,'VeilOut');yield 800}
  /* Halfway there it changes its mind, because every movement can be caught. */
  function*swipe(){const a=page,b=1-a,s=b-a,to=x=>{slide(-s*(x-was)*W,0);px.to(a+s*x,STROKE);was=x};let was=0;if(ctx.reduced){yield*tap(row.tabs[b],()=>go(b));yield 1100;return}touch(W*(b?.85:.15),H*.42);yield 320;to(.55);yield 700;to(.2);yield 560;to(.62);yield 360;off();go(b);yield 1100}
  function*rise(){yield*tap(row.lead,()=>cover(1));yield 1200}
  function*fall(){if(ctx.reduced)yield*tap(row.lead,()=>cover(0));else{touch(W/2,H*.2);yield 320;slide(0,H*.45);cx.to(.55,STROKE);yield 700;slide(0,-H*.25);cx.to(.8,STROKE);yield 560;slide(0,H*.35);cx.to(.45,STROKE);yield 360;off();cover(0)}yield 1000}
  function*clean(){if(open){cover(0);yield 600}}
  function*tour(){yield*clean();if(page){go(0);yield 600}if(now().y>1&&!ctx.reduced){now().to(0);yield 600}for(yield 300;;yield 900){yield*drag(1);yield*drag(-1);yield*swipe();yield*rise();yield*fall();yield*swipe()}}
  const moves={*settings(){if(open&&!big)yield*fall();else{yield*clean();yield*rise()}},*page(){yield*clean();yield*swipe()},*drag(){yield*clean();const sc=now();yield*drag(sc.y>sc.max/2?-1:1)}};
  const rest=ms=>{left=ms;since=performance.now();timer=setTimeout(step,ms)},step=()=>{const n=it.next();if(n.done){it=null;show('yours')}else rest(n.value)};
  const freeze=()=>cast.forEach(e=>e.freeze()),thaw=()=>cast.forEach(e=>e.thaw());
  function play(own){if(own||!it){yours();it=own||tour();show('auto');step()}else{show('auto');thaw();rest(left)}}
  function pause(){if(mode!=='auto')return;clearTimeout(timer);left=Math.max(0,left-(performance.now()-since));freeze();show('still')}
  /* Whatever was halfway goes to the nearest end, unless a finger takes it from there. */
  function yours(){clearTimeout(timer);const ran=it;it=null;drop();thaw();if(ran){off();hide.to(0,'VeilOut');if(px.target%1)go(Math.round(px.x));if(cx.target%1)cover(Math.round(cx.x))}if(mode!=='yours')show('yours')}

  /* Play waits over the picture. The first time it's used it goes under it, and stays there as pause and play. */
  const face=playFilm(),faceBig=playFilm(),shutIcon=corners(),growIcon=corners(),squeeze=(i,p)=>css(i,'transform',`scale(${n3(1-.14*p)})`),turn=()=>mode==='auto'?pause():play();
  const start=Round(site,{label:'',icon:face,press:squeeze,click:()=>{if(mode!=='auto'&&!document.documentElement.classList.contains('split'))ctl.scrollIntoView({block:'nearest',behavior:site.reduced?'auto':'smooth'});turn()}}),startBig=Round(site,{label:'',icon:faceBig,press:squeeze,click:turn}),
    grow=Round(site,{label:'Open full screen',icon:growIcon,press:squeeze,click:()=>enlarge()}),shut=Round(site,{label:'Close full screen',icon:shutIcon,press:squeeze,click:()=>history.state?.full?history.back():shrink()}),ctl=h('div','ctl',[start,grow]);
  let far=0;const deck=new Scene(()=>{const R=site.reduced,on=clamp(run.x,0,1);let d=dock.x,a=1;if(R){a=Math.abs(2*d-1);d=d<.5?0:1}css(start,'transform',`translate(${n3(-42*d)}px,${n3((d-1)*far)}px)`);css(grow,'transform',`translateX(${n3(42*d)}px)`);start.fade(a);grow.fade(a);[face,faceBig].forEach(f=>f.set(R?Math.round(on):on))}),dock=deck.spring(0),run=deck.spring(0);
  function show(m){mode=m;const on=m==='auto';if(m!=='still'||!fresh){fresh=false;if(dock.target!==1)dock.to(1,site.reduced?'Gentle':'SheetOpen')}run.to(on?1:0,'Gentle');[start,startBig].forEach(b=>b.setAttribute('aria-label',on?'Pause the demo':'Play the demo'))}

  /* Full screen is the same demo, moved to a layer of its own that rises over the page. A copy keeps its place. */
  const deep=h('div','full',h('div','ctl',[startBig,shut]),{role:'dialog','aria-modal':'true','aria-label':'Bottom bar demo'}),away=()=>stage.parentNode===deep;deep.draw=z=>shutIcon.set(site.reduced?1:z);deep.inert=true;deep.style.visibility='hidden';document.body.append(deep);let big=false,copy=null,back=grow,next=null;
  /* A finger or a key that gets there before the gesture starts has it from then on. */
  ['pointerdown','keydown'].forEach(n=>deep.addEventListener(n,()=>{next=null},true));
  const picture=()=>{const c=stage.cloneNode(true);c.inert=true;c.removeAttribute('data-stage');c.querySelector('.tip').remove();return c},wheel=e=>{if(e.ctrlKey)return;e.preventDefault();yours();now().by(e.deltaY*(e.deltaMode?30:1))};
  const fit=()=>{W=stage.offsetWidth;H=stage.offsetHeight;state.width=W;scene.refresh();if(!away()){
    /* In the middle of the picture, or a little higher if the site's own row would be over it when the page opens. */
    const top=stage.getBoundingClientRect().top+scrollY,bar=document.querySelector('.site-row')?.getBoundingClientRect().top||0,free=bar-51-top;far=H+51-(free>=60?Math.min(H/2,free):H/2);deck.refresh()}},reach=v=>[feed,saved,sett].forEach(p=>{if(v)p.tabIndex=0;else p.removeAttribute('tabindex')});
  /* What is still hidden can't take focus, so it waits for the drawing that shows it. */
  const land=b=>Promise.resolve().then(()=>b.focus({preventScroll:true}));
  function enlarge(by=grow,then){if(big)return;big=true;back=by;next=then;if(!away()){clearTimeout(timer);freeze();copy=picture();stage.replaceWith(copy);deep.prepend(stage);fit();stage.addEventListener('wheel',wheel,{passive:false});reach(true)}yours();/* Going back only closes it. The page stays where it was read. */history.scrollRestoration='manual';history.pushState({full:true},'');window.Syro.sheet(deep,true,()=>next&&next());land(shut)}
  function shrink(){if(!big)return;big=false;yours();now().hold();window.Syro.sheet(deep,false,()=>{copy.replaceWith(stage);copy=null;stage.removeEventListener('wheel',wheel);reach(false);fit()});land(back);
    /* The copy shows the demo as it will be, at the size it goes back to. */
    Promise.resolve().then(()=>{if(big||!copy)return;W=copy.offsetWidth;H=copy.offsetHeight;state.width=W;const c=scene.settled(picture);copy.replaceWith(c);copy=c;fit()})}
  addEventListener('popstate',()=>{if(big){shrink();setTimeout(()=>{if(!big)history.scrollRestoration='auto'})}});deep.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented)shut.click()});
  /* Out of sight it stops. Only play starts it again; what you were doing yourself just finishes. */
  new IntersectionObserver(es=>{if(away())return;const e=es[es.length-1];if(e.intersectionRatio<.2){if(mode==='auto')pause();else if(mode==='yours')freeze()}else if(mode==='yours')thaw()},{threshold:[0,.2]}).observe(stage);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  /* With less motion Contents fades in on top, and the observer can't see that. */
  document.addEventListener('covered',pause);

  let what='',from=0,base=0,caught=false,mouse=false;
  /* The buttons in the text show one gesture. Beside the text it plays where it is. Anywhere else the page would have to leave
     the line you were reading, so the demo rises over it, and closing it takes you back there. */
  document.querySelectorAll('.try').forEach(b=>{const k=h('span','',[glyph('Play'),b.textContent]);b.textContent='';b.append(surface(k,{r:15},ctx));press(b,k,ctx,{click:()=>{const go=()=>play(moves[b.dataset.play]());if(document.documentElement.classList.contains('split'))go();else enlarge(b,go)}})});
  /* One finger, one direction. Sideways moves the pages; up and down scrolls, or pulls Settings back down from its top.
     Inside the text a finger going up or down belongs to the page, so only a mouse can do that here. */
  pan(stage,{x:12,get y(){return big||mouse?8:0},ignore:e=>!e.isTrusted,
    down:e=>{mouse=e.pointerType==='mouse';caught=mode==='yours'&&(cx.moving||px.moving||now().hold())},
    start:(axis,e)=>{yours();what='';base=0;const onRow=row.contains(e.target);
      if(axis==='x'){if(open||cx.x>.001)return;what='page';from=px.x;px.stop();return}
      if(cx.moving){what='cover';from=cx.x;cx.stop();return}
      if(onRow&&open)return;what=open?'maybe':'scroll';now().start();hide.to(1,'ContentOut')},
    move:d=>{if(what==='page'){const x=from-d/W,c=clamp(x,0,1);px.snap(c+rubber(x-c,1))}
      if(what==='maybe'&&d){what=d>0&&scroll[2].y<=.5?'cover':'scroll';if(what==='cover'){from=cx.x;hide.to(0,'VeilOut')}}
      /* Settings is all the way up and the finger keeps going: from there on it scrolls. */
      if(what==='cover'&&from-d/H>1){if(!open)cover(1);cx.snap(1);what='scroll';base=(from-1)*H;now().start();hide.to(1,'ContentOut')}
      if(what==='cover')cx.snap(clamp(from-d/H,0,1));
      if(what==='scroll')now().move(d-base)},
    end:v=>{if(what==='page'){v=-v/W;go(Math.abs(v)>.55?(v>0?1:0):px.x>.5?1:0,v)}
      if(what==='cover'){v=-v/H;cover(Math.abs(v)>.55?(v>0?1:0):cx.x>.5?1:0,v)}
      if(what==='scroll')now().end(v);hide.to(0,'VeilOut');what=''}});
  stage.addEventListener('click',e=>{/* A tap on the picture, before anything has moved, means play. */if(fresh&&!e.target.closest('button,.meter')){caught=false;return start.click()}if(mode!=='yours')yours();if(caught&&!row.contains(e.target)){e.stopPropagation();e.preventDefault()}caught=false},true);
  /* The drawing with and without textures fade into each other while everything keeps moving. */
  const tex=new Spring(1,x=>{stage.style.setProperty('--tex',clamp(x,0,1));stage.classList.toggle('flat',x<1)});
  /* A page already on its way arrives the way it left; the next one follows the new setting. */
  let calm=ctx.reduced;const settle=()=>{if(px.moving||cx.moving)return requestAnimationFrame(settle);if(ctx.reduced===calm)return;ctx.reduced=calm;scene.show()};
  const calmRow=SwitchRow(ctx,T('settings_reduce_motion'),calm,()=>{calm=!calm;settle();calmRow.show(calm)}),texRow=SwitchRow(ctx,T('settings_advanced_textures'),true,()=>{ctx.textures=!ctx.textures;tex.to(ctx.textures?1:0,'VeilOut');texRow.show(ctx.textures)});
  root.prepend(ctl);root.append(h('div','switches',[texRow,calmRow]));
  still.addEventListener('change',()=>{calm=still.matches;settle();calmRow.show(calm)});
  new ResizeObserver(fit).observe(stage);
  saved.inert=sett.inert=true;scene.show();show('still');deck.show()}

/* Drawings of the same row, for the measurements and for running Rise by hand. */
function figure(root,scrub){const ctx={reduced:false,textures:true},row=BottomRow(ctx,{page(){},settings(){},close(){}});row.inert=true;row.setAttribute('aria-hidden','true');const box=h('div','fig-row',row);root.prepend(box);
  new ResizeObserver(()=>{const w=box.offsetWidth,k=clamp((w-48)/345,.5,1);box.style.height=72*k+'px';box.style.setProperty('--k',k);row.set({width:w})}).observe(box);
  if(scrub){const set=()=>{row.set({cover:scrub.value/100});scrub.style.setProperty('--v',scrub.value/100);scrub.setAttribute('aria-valuetext',scrub.value+' percent open')};scrub.addEventListener('input',set);set()}}
document.querySelectorAll('[data-demo=bar]').forEach(demo);
document.querySelectorAll('[data-icons]').forEach(e=>e.append(...e.dataset.icons.split(' ').map(glyph)));
document.querySelectorAll('[data-figure=size]').forEach(e=>figure(e));
document.querySelectorAll('[data-figure=morph]').forEach(e=>figure(e,e.querySelector('input')));
})();
