'use strict';
const Walkthrough=(()=>{
 // One reusable canvas per page, independent of the main experiment and its 3D inspector.
 let stage,cam;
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
 function mount(host,i){
  pause();
  if(!stage)createStage();
  const steps=walkSteps[i],root=host.querySelector('.walk-slot');
  const $=s=>root.querySelector(s);
  const sections=[...host.querySelectorAll('.walk-section')];
  root.innerHTML=`<div class="walk-head"><strong>Try it in 3D</strong><span class="walk-count"></span></div>
  <div class="study-flow" role="group" aria-label="Demonstration steps">${steps.map((s,k)=>'<button type="button"><span>'+(k+1)+'</span>'+s.title+'</button>').join('')}</div>
  <div class="walk-mount"></div>
  <div class="walk-status" role="status" aria-atomic="true"><strong class="walk-value"></strong><p class="walk-note"></p></div>
  <div class="walk-actions"><button class="walk-back" aria-label="Previous step">← Back</button><button class="walk-try"></button><button class="walk-next">Next →</button></div>
  <div class="walk-tip"><span>Drag to rotate · Tap gold to try</span><button class="walk-more">Read why ↓</button></div>`;
  $('.walk-mount').append(stage);
  const buttons=[...root.querySelectorAll('.study-flow button')],go=$('.walk-try'),prev=$('.walk-back'),next=$('.walk-next');
  const badge=$('.walk-badge'),rect=$('.walk-badge rect'),text=$('.walk-badge text'),dot=$('.walk-dot'),ring=$('.walk-ring'),line=$('.walk-line'),signal=$('.walk-signal');
  const at=(node,x,y)=>{node.setAttribute('cx',x);node.setAttribute('cy',y)};
  let index=0,done=false,mesh,selected;
  function show(k,applied=false,keep=false){
   pause();index=k;done=applied;
   const s=steps[k];
   mesh=build(i,done?s.after:s.before);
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
    text.textContent=name;
    cam.refresh()
   }
   focus(selected);
   let progress=0;
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const trace=done&&s.path.length>1&&!reduced;
   signal.setAttribute('visibility',trace?'visible':'hidden');
   cam.overlay=(model,project,w,h)=>{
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
     signal.setAttribute('visibility',progress<1?'visible':'hidden')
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
     const elapsed=now-start;
     progress=Math.min(1,elapsed/1600);
     if(motion)animate(elapsed);
     if(elapsed>=(motion&&!packet?4200:1750))cam.animate=null
    }
   }
   cam.onSelect=part=>{
    if(part<0)return;
    if(part===s.part){go.click();return}
    const label=mesh.labels[part];
    focus(part);
    $('.walk-value').textContent=label.name;
    $('.walk-note').textContent=label.help||['The probe turns warmth into a signal.','The controller reads the signal and prepares a record.','This box collects readings from the local devices.','A server stores readings for the dashboard.'][label.name==='Cloud platform'?3:part];
    go.textContent='Back to step '+(index+1)
   };
   cam.set(mesh,keep?null:[i===11?-14:i===3?6:12,i===11?36:i===3?37:i===7?39:24])
  }
  function moveTo(el){
   el.scrollIntoView({block:'start'});
   el.focus({preventScroll:true})
  }
  function step(k){
   show(k);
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
