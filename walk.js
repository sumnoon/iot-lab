'use strict';
const Walkthrough=(()=>{
 // One reusable canvas per page, independent of the main experiment and its 3D inspector.
 let stage,cam,dismiss;
 const pause=()=>{if(cam){cam.animate=null;cam.stop()}};
 function build(i,state){
  const previous=m;
  try{
   if(i<7)return courseModel(i,state);
   m=new Mesh();
   [wiring,polling,opto,scada,datacenter,proximity,network][i-7](state);
   m.freeze();
   return m
  }finally{m=previous}
 }
 function createStage(){
  stage=document.createElement('div');
  stage.className='walk-stage';
  stage.innerHTML='<canvas tabindex="0" aria-label="3D demonstration. Drag to rotate, pinch to zoom, or use arrow keys, plus, minus and Home. Press Enter to try the highlighted action."></canvas>'+
   '<svg class="walk-overlay" aria-hidden="true"><path class="walk-line"/><circle class="walk-ring" r="10"/><circle class="walk-dot" r="4"/><circle class="walk-signal" r="6" visibility="hidden"/><g class="walk-badge"><rect height="26" rx="7"/><text y="18" text-anchor="middle"></text></g></svg>'+
   '<div hidden>'+Studio.dial+'</div><div class="walk-camera">'+Studio.button('minus','Zoom out')+Studio.button('plus','Zoom in')+Studio.button('reset','Reset view')+'</div>';
  cam=Studio.camera(stage,true)
 }
 function mount(host,i,lesson=null){
  dismiss?.();pause();
  if(!stage)createStage();
  const steps=lesson?.steps??walkSteps[i],root=host.querySelector('.walk-slot');
  const $=s=>root.querySelector(s);
  const sections=[...host.querySelectorAll('.walk-section')];
  root.innerHTML=`<div class="walk-head"><strong>Try it in 3D</strong><span class="walk-count"></span><button class="walk-enter" type="button" aria-label="Full screen walkthrough">${Studio.svg(Studio.path.full)} Full screen</button></div>
  <div class="study-flow" role="group" aria-label="Demonstration steps">${steps.map((s,k)=>'<button type="button"><span>'+(k+1)+'</span>'+s.title+'</button>').join('')}</div>
  <div class="walk-mount"></div>
  <div class="walk-screen-nav"><button class="walk-wide" type="button">Whole model</button><button class="walk-exit" type="button" aria-label="Exit full screen" title="Exit full screen (Esc)">${Studio.svg(Studio.path.close)}</button></div>
  <div class="walk-status" role="status" aria-atomic="true"><div class="walk-focus-heading"><span></span><strong></strong></div><strong class="walk-value"></strong><p class="walk-note"></p></div>
  <div class="walk-actions"><button class="walk-back" aria-label="Previous step">← Back</button><button class="walk-try"></button><button class="walk-next">Next →</button></div>
  <div class="walk-tip"><span>Drag to rotate · Tap gold to try</span><button class="walk-more">Read why ↓</button></div>`;
  $('.walk-mount').append(stage);
  const buttons=[...root.querySelectorAll('.study-flow button')],go=$('.walk-try'),prev=$('.walk-back'),next=$('.walk-next');
  const badge=$('.walk-badge'),rect=$('.walk-badge rect'),text=$('.walk-badge text'),dot=$('.walk-dot'),ring=$('.walk-ring'),line=$('.walk-line'),signal=$('.walk-signal');
  const at=(node,x,y)=>{node.setAttribute('cx',x);node.setAttribute('cy',y)};
  let index=0,done=false,mesh,selected;
  const theater=document.createElement('dialog');
  theater.className='walk-theater';
  theater.setAttribute('aria-label',(lesson?.title??chapters[i].title)+' walkthrough');
  root.after(theater);
  const enter=$('.walk-enter'),exit=$('.walk-exit'),wide=$('.walk-wide');
  let overview=false,pose=null,travel=null,native=false;
  const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Fit real projected vertices, so long cables, small pins and tall racks each fill the view.
  function reframe(all=false){
   if(!theater.open)return;
   overview=all;
   wide.textContent=all?'Focus on part':'Whole model';
   root.classList.toggle('walk-wide-view',all);
   const part=mesh.groups[selected],anchor=mesh.labels[selected].pos;
   // Optical paths and empty sensing fields need their surroundings for context.
   const context=(i===9&&selected===2)||(i===12&&selected===1&&mesh.labels[1].name==='Clear')||(i===3&&selected===1);
   const detail=all||context||!part.end||part.end===part.start?null:{
    center:anchor,data:mesh.data.subarray(part.start,part.end),
    groups:[{id:selected,start:0,end:part.end-part.start}]
   };
   const start=pose;
   travel=quiet()?null:performance.now();
   let cached;
   cam.framing=({now,w,h,right,up,fit})=>{
    const key=[...right,...up,w,h].join(',');
    if(key!==cached?.key){
     let center=mesh.center,scale=fit;
     if(!all){
      let l=0,r=0,b=0,t=0;
      const d=mesh.data;
      for(let j=part.start;j<part.end;j+=9){
       const x=d[j]-anchor[0],y=d[j+1]-anchor[1],z=d[j+2]-anchor[2];
       const u=x*right[0]+y*right[1]+z*right[2],v=x*up[0]+y*up[1]+z*up[2];
       l=Math.min(l,u);r=Math.max(r,u);b=Math.min(b,v);t=Math.max(t,v)
      }
      center=plus(anchor,plus(times(right,(l+r)/2),times(up,(b+t)/2)));
      // Some teaching targets are gaps or fields, with no physical surface.
      scale=Math.min(.72*w/Math.max(1.55,r-l),.74*h/Math.max(1.25,t-b));
      if(i===9&&selected===2)scale=Math.min(scale,w/5.7,h/2.9);
      if(i===12&&selected===1)scale=Math.min(scale,w/3.9,h/3.1);
      if(i===3&&selected===1)scale=Math.min(scale,w/4.1,h/3.4)
     }
     cached={key,center,scale}
    }
    let {center,scale}=cached;
    if(travel!==null){
     const t=clamp((now-travel)/480,0,1),a=t*t*(3-2*t);
     const from=start||{center:mesh.center,scale:fit};
     center=plus(from.center,times(minus(center,from.center),a));
     scale=from.scale*Math.pow(scale/from.scale,a);
     if(t<1)cam.refresh();else travel=null
    }
    // Keep the whole assembly during the pan, then remove occluding geometry.
    pose={center,scale,detail:travel===null?detail:null};
    return pose
   };
   cam.command('reset')
  }
  let scroll;
  function closeScreen(){
   if(!theater.open)return;
   if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});
   native=false;pose=travel=null;
   root.classList.remove('walk-playing','walk-wide-view');
   theater.before(root);theater.close();
   document.removeEventListener('fullscreenchange',syncScreen);
   window.removeEventListener('hashchange',closeScreen);
   cam.framing=null;cam.command('reset');
   enter.focus({preventScroll:true});
   if(scroll&&root.isConnected)window.scrollTo(scroll.x,scroll.y)
  }
  function syncScreen(){
   if(document.fullscreenElement===root)native=true;
   else if(native)closeScreen()
  }
  function openScreen(){
   if(theater.open)return;
   // A modal fills the viewport even on devices that don't permit native full screen.
   scroll={x:scrollX,y:scrollY};
   theater.append(root);root.classList.add('walk-playing');
   theater.showModal();go.focus({preventScroll:true});
   document.addEventListener('fullscreenchange',syncScreen);
   window.addEventListener('hashchange',closeScreen);
   if(document.fullscreenEnabled&&root.requestFullscreen){
    root.requestFullscreen({navigationUI:'hide'}).catch(()=>{/* Keep the viewport fallback. */})
   }
   reframe()
  }
  enter.onclick=openScreen;exit.onclick=closeScreen;
  wide.onclick=()=>reframe(!overview);
  theater.oncancel=e=>{e.preventDefault();closeScreen()};
  root.onkeydown=e=>{
   if(!theater.open||e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.key==='Escape'){e.preventDefault();closeScreen();return}
   if(e.target.tagName==='CANVAS')return;
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();
    if(e.key==='ArrowLeft')prev.click();else next.click()
   }
  };
  cam.onAction=k=>{if(k==='full')theater.open?closeScreen():openScreen()};
  dismiss=closeScreen;
  function show(k,applied=false,keep=false){
   pause();index=k;done=applied;
   const s=steps[k];
   const state=done?s.after:s.before;
   mesh=lesson?lesson.model(state):build(i,state);
   selected=s.part;
   buttons.forEach((b,j)=>j===k?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
   sections.forEach((el,j)=>el.classList.toggle('walk-related',s.section===j));
   root.dataset.phase=done?'after':'before';
   $('.walk-count').textContent='Step '+(k+1)+' of '+steps.length;
   prev.disabled=!k;
   go.textContent=done?'↺ Reset step':s.action;
   next.textContent=k===steps.length-1?'Finish ✓':'Next →';
   $('.walk-value').textContent=done?s.result:s.start;
   $('.walk-note').textContent=done?s.why:s.prompt;
   // Preserve the material colours of the active part. Dim the rest of the assembly.
   const base=mesh.data.slice();
   function focus(part){
    selected=part;
    const {start,end}=mesh.groups[part];
    for(let n=6;n<base.length;n+=9){
     const factor=n>=start&&n<end?1.14:.76;
     for(let j=0;j<3;j++)mesh.data[n+j]=base[n+j]*factor
    }
    mesh.changed=true;
    const name=mesh.labels[part].name;
    root.dataset.part=name;
    $('.walk-focus-heading span').textContent=(lesson?.badge??(i<7?'PDF lesson':'Trainer lab'))+' · Step '+(k+1)+' of '+steps.length;
    $('.walk-focus-heading strong').textContent=name;
    text.textContent=name;
    cam.refresh()
   }
   focus(selected);
   let progress=0;
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const trace=done&&s.path.length>1&&!reduced;
   const delay=theater.open&&done&&!reduced?480:0;
   signal.setAttribute('visibility',trace?'visible':'hidden');
   cam.overlay=(model,project,w,h)=>{
    if(theater.open&&!overview)return;
    const offset=stage.querySelector('canvas').offsetTop;
    const pin=project(model.labels[selected].pos);
    const x=clamp(pin[0],6,w-6),y=offset+clamp(pin[1],6,h-6);
    const width=Math.ceil(text.getComputedTextLength())+22;
    const left=clamp(x-width/2,5,w-width-5);
    rect.setAttribute('width',width);text.setAttribute('x',width/2);
    badge.setAttribute('transform','translate('+left+',7)');
    line.setAttribute('d','M'+(left+width/2)+' 33 L'+x+' '+y);
    at(dot,x,y);at(ring,x,y);
    if(trace){
     const t=Math.min(s.path.length-1.00001,progress*(s.path.length-1)),j=Math.floor(t);
     const a=mesh.labels[s.path[j]].pos,b=mesh.labels[s.path[j+1]].pos;
     const [px,py]=project(plus(a,times(minus(b,a),t-j)));
     at(signal,px,py+offset);
     signal.setAttribute('visibility',progress>0&&progress<1?'visible':'hidden')
    }
   };
   const motion=mesh.motion?.length,packet=mesh.motion?.[0]?.track;
   // The broker receives the publication before fan-out to matching subscribers.
   const animate=elapsed=>{
    if(i!==5)return animateCourse(mesh,elapsed);
    const tracks=mesh.motion;
    mesh.motion=tracks.slice(0,1);animateCourse(mesh,elapsed*2);
    mesh.motion=tracks.slice(1);animateCourse(mesh,Math.max(0,elapsed*2-1750));
    mesh.motion=tracks
   };
   if(motion)animate(reduced?1750:0);
   if(!reduced&&(trace||motion)){
    let start;
    cam.animate=now=>{
     start??=now;
     const elapsed=Math.max(0,now-start-delay);
     progress=Math.min(1,elapsed/1600);
     if(motion)animate(elapsed);
     if(elapsed>=(motion&&!packet?4200:1750))cam.animate=null
    }
   }
   cam.onSelect=part=>{
    if(part<0)return;
    if(part===s.part){go.click();return}
    const label=mesh.labels[part];
    focus(part);reframe();
    $('.walk-value').textContent=label.name;
    $('.walk-note').textContent=label.help||['The probe turns warmth into a signal.','The controller reads the signal and prepares a record.','This box collects readings from the local devices.','A server stores readings for the dashboard.'][label.name==='Cloud platform'?3:part];
    go.textContent='Back to step '+(index+1)
   };
   cam.set(mesh,keep?null:[i===11?-14:i===3?6:12,i===11?36:i===3?37:i===7?39:24]);
   // Show both ends of a transfer, plus the effects that occur away from the named part.
   const shared=s.path.length>1||packet||[5,8,10,12,13].includes(i)
    ||(i===2&&(k===1||k===3))||(i===6&&k===4)
    ||(i===9&&k!==2)||(i===11&&k!==4);
   $('.walk-status').scrollTop=0;
   reframe(!!(done&&shared))
  }
  function moveTo(el){
   el.scrollIntoView({block:'start'});
   el.focus({preventScroll:true})
  }
  function step(k){
   show(k);
   if(theater.open)return;
   const r=root.getBoundingClientRect();
   if(r.top<0||r.bottom>innerHeight)root.scrollIntoView({block:'start'})
  }
  go.onclick=()=>show(index,selected===steps[index].part?!done:done,true);
  badge.onclick=dot.onclick=ring.onclick=()=>go.click();
  $('canvas').onkeyup=e=>{if(e.key==='Enter')go.click()};
  buttons.forEach((b,k)=>b.onclick=()=>step(k));
  prev.onclick=()=>step(index-1);
  next.onclick=()=>{
   if(index+1<steps.length)step(index+1);
   else{
    closeScreen();
    const work=host.querySelector('.study-work');work.tabIndex=-1;moveTo(work)
   }
  };
  $('.walk-more').onclick=()=>{
   const section=sections[steps[index].section];section.tabIndex=-1;moveTo(section)
  };
  sections.forEach((el,j)=>el.querySelector('button').onclick=()=>{
   const k=steps[index].section===j?index:steps.findIndex(s=>s.section===j);
   show(k);root.scrollIntoView({block:'start'});go.focus({preventScroll:true})
  });
  show(0)
 }
 return {mount,pause}
})();
