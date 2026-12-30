/* The live pieces of the Bottom bar page. */
(function(){'use strict';
const {D,T,Edge,Spring,searchBox,h,icon,surface,press,pan,BottomRow,Scroller,navRow,SwitchRow,WakeCard,MeterCard,FactorsCard,MoodCard,Chart,MoodChart,RoutineCard,clamp,lerp,rubber}=window.Syro;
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
function demo(root){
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
  feed.tabIndex=saved.tabIndex=sett.tabIndex=0;feed.setAttribute('role','region');feed.setAttribute('aria-label',T('main_tab_feed'));saved.setAttribute('role','region');saved.setAttribute('aria-label',T('main_tab_saved'));sett.setAttribute('role','region');sett.setAttribute('aria-label',T('settings_title'));
  const stage=h('div','stage',null,{'data-stage':'',role:'group','aria-label':'Live bottom bar'});let page=0,open=false;
  const row=BottomRow(ctx,{page:i=>go(i),settings:()=>cover(1),close:()=>cover(0)});
  stage.append(main,sett,...edges,row);root.append(stage);
  const scroll=[Scroller(feed,feedIn),Scroller(saved,savedIn),Scroller(sett,setIn)];
  const fade=(e,a)=>{e.firstChild.style.opacity=a};
  const px=new Spring(0,x=>{const w=stage.offsetWidth,c=clamp(x,0,1),b=Math.sin(Math.PI*c);
    if(ctx.reduced){feed.style.transform=saved.style.transform='';fade(feed,clamp(1-2*c,0,1));fade(saved,clamp(2*c-1,0,1))}
    else{feed.style.transform=`translateX(${-x*w}px)`;saved.style.transform=`translateX(${(1-x)*w}px)`;fade(feed,lerp(1,.4,clamp(x,0,1)));fade(saved,lerp(1,.4,clamp(1-x,0,1)))}
    feed.style.visibility=x>=.999?'hidden':'';saved.style.visibility=x<=.001?'hidden':'';glow.style.opacity=.63*(1-c)*(ctx.reduced?1:lerp(1,.55,b));glow.style.transform=ctx.reduced?'':`scale(${lerp(1,.86,b)})`;row.set({page:x})},.0006);
  const cx=new Spring(0,c=>{const H=stage.offsetHeight,t=clamp(c,0,1);if(ctx.reduced){main.style.transform=sett.style.transform='';sett.style.opacity=t}else{main.style.transform=`translateY(${-c*H}px)`;sett.style.transform=`translateY(${(1-c)*H}px)`;sett.style.opacity=1}
    main.style.visibility=c>=.999?'hidden':'';sett.style.visibility=c<=.001?'hidden':'';row.set({cover:c})},.0006);
  const hide=new Spring(0,x=>row.set({hidden:x}));
  function go(i,v){page=i;feed.inert=i===1;saved.inert=i===0;px.to(i,ctx.reduced?'Gentle':'Page',v)}
  function cover(c,v){const was=open;open=c===1;main.inert=open;sett.inert=!open;row.setOpen(open);if(open&&!was&&stage.contains(document.activeElement))row.lead.focus({preventScroll:true});cx.to(c,ctx.reduced?'Gentle':'Sheet',v??null)}
  stage.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){e.stopPropagation();cover(0)}const v={ArrowDown:120,ArrowUp:-120,PageDown:360,PageUp:-360}[e.key];if(v&&!e.defaultPrevented&&!row.contains(e.target)){e.preventDefault();const sc=now();sc.to(sc.y+v)}});
  /* Keep a card reached with Tab clear of the row. */
  stage.addEventListener('focusin',e=>{const sc=now(),v=[feed,saved,sett].find(p=>p!==e.target&&p.contains(e.target));if(!v||!e.target.matches(':focus-visible'))return;const a=e.target.getBoundingClientRect(),b=stage.getBoundingClientRect();if(a.top<b.top+63)sc.to(sc.y+a.top-b.top-90);else if(a.bottom>b.bottom-150)sc.to(sc.y+a.bottom-b.bottom+170)});
  const now=()=>open?scroll[2]:scroll[page];
  let mode='',from=0,base=0,caught=false,lift=0;
  /* The buttons in the text do here what a finger would. */
  const moves={settings:()=>cover(open?0:1),page:()=>{if(open)cover(0);go(page?0:1)},drag:()=>{if(open)cover(0);const sc=now();hide.to(1,'ContentOut');sc.to(sc.y>sc.max/2?0:sc.y+360);clearTimeout(lift);lift=setTimeout(()=>hide.to(0,'VeilOut'),900)}};
  document.querySelectorAll('.try').forEach(b=>{const k=h('span','',[glyph('Play'),b.textContent]);b.textContent='';b.append(surface(k,{r:15},ctx));press(b,k,ctx,{click:()=>{const o=new IntersectionObserver(([e])=>{if(e.isIntersecting){o.disconnect();moves[b.dataset.play]()}},{threshold:.5});o.observe(stage);stage.scrollIntoView({block:'nearest',behavior:ctx.reduced?'auto':'smooth'})}})});
  /* One finger, one direction. Sideways moves the pages; up and down scrolls, or pulls Settings back down from its top. */
  pan(stage,{x:12,y:8,
    down:()=>{clearTimeout(lift);caught=cx.moving||px.moving||now().hold()},
    start:(axis,e)=>{mode='';base=0;const onRow=row.contains(e.target);
      if(axis==='x'){if(open||cx.x>.001)return;mode='page';from=px.x;px.stop();return}
      if(cx.moving){mode='cover';from=cx.x;cx.stop();return}
      if(onRow&&open)return;mode=open?'maybe':'scroll';now().start();hide.to(1,'ContentOut')},
    move:d=>{const W=stage.offsetWidth,H=stage.offsetHeight;
      if(mode==='page'){const x=from-d/W,c=clamp(x,0,1);px.snap(c+rubber(x-c,1))}
      if(mode==='maybe'&&d){mode=d>0&&scroll[2].y<=.5?'cover':'scroll';if(mode==='cover'){from=cx.x;hide.to(0,'VeilOut')}}
      /* Settings is all the way up and the finger keeps going: from there on it scrolls. */
      if(mode==='cover'&&from-d/H>1){if(!open)cover(1);cx.snap(1);mode='scroll';base=(from-1)*H;now().start();hide.to(1,'ContentOut')}
      if(mode==='cover')cx.snap(clamp(from-d/H,0,1));
      if(mode==='scroll')now().move(d-base)},
    end:v=>{const W=stage.offsetWidth,H=stage.offsetHeight;
      if(mode==='page'){v=-v/W;go(Math.abs(v)>.55?(v>0?1:0):px.x>.5?1:0,v)}
      if(mode==='cover'){v=-v/H;cover(Math.abs(v)>.55?(v>0?1:0):cx.x>.5?1:0,v)}
      if(mode==='scroll')now().end(v);hide.to(0,'VeilOut');mode=''}});
  /* Beside the text, the wheel scrolls the demo it is over. Inside the text it keeps scrolling the page. */
  stage.addEventListener('wheel',e=>{if(e.ctrlKey||!document.documentElement.classList.contains('split'))return;e.preventDefault();now().by(e.deltaY*(e.deltaMode?30:1))},{passive:false});
  stage.addEventListener('click',e=>{if(caught&&!row.contains(e.target)){e.stopPropagation();e.preventDefault()}caught=false},true);
  /* The drawing with and without textures fade into each other while everything keeps moving. */
  const tex=new Spring(1,x=>{stage.style.setProperty('--tex',clamp(x,0,1));stage.classList.toggle('flat',x<1)});
  /* A page already on its way arrives the way it left; the next one follows the new setting. */
  let calm=ctx.reduced;const settle=()=>{if(px.moving||cx.moving)return requestAnimationFrame(settle);if(ctx.reduced===calm)return;ctx.reduced=calm;px.render(px.x);cx.render(cx.x)};
  const calmRow=SwitchRow(ctx,T('settings_reduce_motion'),calm,()=>{calm=!calm;settle();calmRow.show(calm)}),texRow=SwitchRow(ctx,T('settings_advanced_textures'),true,()=>{ctx.textures=!ctx.textures;tex.to(ctx.textures?1:0,'VeilOut');texRow.show(ctx.textures)});
  root.append(h('div','switches',[texRow,calmRow]));
  still.addEventListener('change',()=>{calm=still.matches;settle();calmRow.show(calm)});
  new ResizeObserver(()=>{row.set({width:stage.offsetWidth});px.render(px.x);cx.render(cx.x)}).observe(stage);
  saved.inert=sett.inert=true;px.render(0);cx.render(0)}

/* Drawings of the same row, for the measurements and for running Rise by hand. */
function figure(root,scrub){const ctx={reduced:false,textures:true},row=BottomRow(ctx,{page(){},settings(){},close(){}});row.inert=true;row.setAttribute('aria-hidden','true');const box=h('div','fig-row',row);root.prepend(box);
  new ResizeObserver(()=>{const w=box.offsetWidth,k=clamp((w-48)/345,.5,1);box.style.height=72*k+'px';box.style.setProperty('--k',k);row.set({width:w})}).observe(box);
  if(scrub){const set=()=>{row.set({cover:scrub.value/100});scrub.style.setProperty('--v',scrub.value/100);scrub.setAttribute('aria-valuetext',scrub.value+' percent open')};scrub.addEventListener('input',set);set()}}
document.querySelectorAll('[data-demo=bar]').forEach(demo);
document.querySelectorAll('[data-icons]').forEach(e=>e.append(...e.dataset.icons.split(' ').map(glyph)));
document.querySelectorAll('[data-figure=size]').forEach(e=>figure(e));
document.querySelectorAll('[data-figure=morph]').forEach(e=>figure(e,e.querySelector('input')));
})();
