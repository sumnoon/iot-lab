'use strict';
const pdfView=(()=>{
 let chapter=-1,mesh,focus=-1,mode='',state,ready=false,pending=0;
 const host=document.createElement('div'),b=Studio.button;
 host.id='pdfScene';
 host.innerHTML='<div class="pdf-stage"><canvas tabindex="0" aria-label="3D lesson. Click an object to isolate it. Drag to rotate and tilt. Use arrow keys, plus and minus to adjust the view."></canvas><div class="pdf-pins"></div></div>'+
 '<div class="pdf-camera"><div class="flex">'+b('prev','Rotate left')+Studio.dial+b('next','Rotate right')+'</div>'+b('spin','Spin 360°')+'<span class="hint3">Drag to rotate · Click to isolate</span>'+
 '<div class="flex">'+b('up','Tilt up')+b('down','Tilt down')+b('minus','Zoom out')+b('plus','Zoom in')+b('reset','Reset view')+'</div></div>'+
 '<div class="annotation" aria-live="polite" hidden></div>';
 const camera=Studio.camera(host,false),pins=host.querySelector('.pdf-pins'),detail=host.querySelector('.annotation');
 const toolbar=document.createElement('div');toolbar.className='modelTools flex';
 toolbar.innerHTML='<button type="button" id="wirePins">Wire pins</button><button type="button" id="pdfLabels" aria-pressed="true">Labels</button><button type="button" id="focusModel" title="Isolate the selected model without lesson panels">'+Studio.svg(Studio.path.full)+'3D view</button>';
 const labels=toolbar.querySelector('#pdfLabels');
 function mark(){
  pins.querySelectorAll('.pdf-pin').forEach((t,i)=>t.setAttribute('aria-pressed',focus===i));
  const info=mesh.labels[focus];
  detail.hidden=chapter===0||!info;
  if(!detail.hidden){
   detail.innerHTML='<div><strong>'+info.name+'</strong><p>'+info.help+'</p></div><button class="partButton">Isolate</button><button class="closeNote" aria-label="Close component description">'+Studio.svg(Studio.path.close)+'</button>';
   detail.querySelector('.partButton').onclick=()=>open(focus);
   detail.querySelector('.closeNote').onclick=()=>{focus=-1;mark()}
  }
 }
 function action(id){
  const control=(title,selector)=>[title,()=>document.querySelector(selector)?.click()];
  if(chapter===1&&state.i===5)return control('Sample SHT31','#sample');
  if((chapter===1||chapter===2)&&document.querySelector('#level')){
   const level=document.querySelector('#level');
   return [level.max==='1'?'Toggle state':'Change level',()=>{
    const next=+level.value+Math.max(1,Math.round(+level.max/4));
    level.value=next>+level.max?level.min:next;level.dispatchEvent(new Event('input'))
   }]
  }
  if(chapter===3)return ['Toggle LED',()=>{
   const click=()=>document.querySelector('#step').click();
   const was=state.on;
   for(let i=0;i<4&&was===state.on;i++)click()
  }];
  if(chapter===4)return id===1?control('Switch TLS mode','#verified'):control('Send simulated request','#send');
  if(chapter===5)return id===2||id===3?control('Toggle subscription','#sub'+(id-2)):control('Publish locally','#publish');
  if(chapter===6)return id===3?control('Toggle connection','#network button[aria-pressed=false]'):control(state.plant?'Change air demand':'Change oxygen level','#eventMode button[aria-pressed=false]')
 }
 function open(i){
  if(i<0)i=[0,0,2,3,1,1,1][chapter];
  camera.stopSpin();
  if(chapter===0&&timer)document.querySelector('#play').click();
  if(chapter===3&&timer)document.querySelector('#run').click();
  Studio.open(mesh,i,action)
 }
 camera.onAction=k=>{if(k==='full')open(focus)};
 camera.onSelect=i=>{if(i>=0)open(i)};
 labels.onclick=()=>{
  const off=host.classList.toggle('no-labels');labels.setAttribute('aria-pressed',!off);
  if(chapter!==0){focus=-1;mark()}camera.refresh()
 };
 const wireButton=toolbar.querySelector('#wirePins');
 wireButton.onclick=()=>{
  const id=mesh.groups.findIndex(g=>g.esp);
  if(id<0)return;
  open(id);
  PinLab.openPin(chapter===1&&state.i===5?8:4)
 };
 toolbar.querySelector('#focusModel').onclick=()=>open(focus);
 pins.onclick=e=>{
  const anchor=e.target.closest('[data-anchor]');if(anchor){open(+anchor.dataset.anchor);return}
  const t=e.target.closest('button');if(!t)return;
  const i=+t.dataset.object;camera.stopSpin();
  if(chapter===0){document.querySelectorAll('.device')[i].click();return}
  focus=i===focus?-1:i;mark()
 };
 camera.overlay=(obj,project,w,h)=>{
  if(host.classList.contains('no-labels'))return;
  const tags=pins.querySelectorAll('.pdf-pin');
  let rows=[[],[]],out='';
  obj.labels.forEach((item,i)=>{
   let [x,y]=project(item.pos),el=tags[i];
   let row=obj.labels.length===5?i%2:obj.labels.length===4?(chapter===5?[1,3].includes(i):i%2):i===1;
   rows[+row].push({el,x,y,width:el.offsetWidth+5,item})
  });
  rows.forEach((row,k)=>{
   row.sort((a,b)=>a.x-b.x);
   let edge=3;
   for(let p of row){p.start=Math.max(edge,p.x-p.width/2);edge=p.start+p.width}
   edge=w-3;
   for(let p of row.reverse()){
    let {el,x,y,width,item}=p;
    let left=Math.min(p.start,edge-width),top=k?h-el.offsetHeight-6:6;
    if(left<0){left=4;top+=k?-30:30}
    edge=left;
    const u=left+width/2;
    el.style.left=u+'px';el.style.top=top+'px';
    out+='<line x1="'+u+'" y1="'+(top+el.offsetHeight/2)+'" x2="'+x+'" y2="'+y+'"/><circle data-anchor="'+obj.labels.indexOf(item)+'" cx="'+x+'" cy="'+y+'" r="4" fill="#'+item.accent+'"/>'
   }
  });
  pins.querySelector('svg').innerHTML=out
 };
 function rebuild(){
  pending=0;if(!ready)return;
  const id=chapter+':'+(state.i??state.plant??state.direct??'');
  const change=mode!==id;mode=id;
  if(change)focus=-1;
  if(chapter===0)focus=state.index;
  mesh=courseModel(chapter,state);wireButton.hidden=!mesh.groups.some(g=>g.esp);
  const tags=[...pins.querySelectorAll('button')];
  if(tags.length!==mesh.labels.length||change){
   pins.innerHTML='<svg aria-hidden="true"></svg>'+mesh.labels.map((item,i)=>'<button class="pdf-pin" data-object="'+i+'"></button>').join('')
  }
  pins.querySelectorAll('button').forEach((el,i)=>{el.textContent=mesh.labels[i].name;el.style.setProperty('--swatch','#'+mesh.labels[i].accent)});
  mark();
  const start=performance.now(),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  camera.animate=null;
  if(mesh.motion.length){
   if(still)animateCourse(mesh,1800);
   else camera.animate=t=>{
    if(document.querySelector('#objectOnly').open)return;
    animateCourse(mesh,Math.max(0,t-start));
    if(mesh.motion[0].track&&t-start>=1750)camera.animate=null
   }
  }
  Studio.sync(mesh);
  camera.set(mesh,change?[[16,24],[18,28],[18,27],[20,36],[14,24],[21,27],[20,32]][chapter]:null)
 }
 function update(data){
  state=data;
  if(ready&&!pending)pending=requestAnimationFrame(rebuild)
 }
 function begin(i){
  ready=false;mode='';chapter=i;focus=-1;state={};
  camera.stop();if(pending)cancelAnimationFrame(pending);pending=0;
  host.classList.remove('no-labels');labels.setAttribute('aria-pressed','true')
 }
 function mount(){
  const lab=document.querySelector('#lab');lab.dataset.topic=chapter;
  let bar=lab.querySelector('.bar');
  if(!bar){
   bar=document.createElement('div');bar.className='bar';bar.innerHTML='<strong>GPIO 4 · external LED</strong>';
   const grid=document.createElement('div');grid.className='grid';grid.append(bar);lab.prepend(grid)
  }
  toolbar.querySelectorAll('#view').forEach(el=>el.remove());
  bar.append(toolbar);bar.after(host);
  if(chapter===0){
   const photo=document.querySelector('#view');photo.innerHTML='Photo angles';photo.title='Original rendered hardware views';toolbar.prepend(photo)
  }
  if(chapter===4||chapter===5){
   const panel=document.createElement('div');panel.className='transport';
   panel.innerHTML='<label><input id="verified" type="checkbox"> Compare verified TLS</label><span></span>';
   host.after(panel);
   const toggle=panel.querySelector('input');
   function render(){
    panel.querySelector('span').textContent=toggle.checked?'Deployment model · encrypted with server identity checks':chapter===4?'Class experiment · TLS without server certificate verification':'Class experiment · unencrypted MQTT on port 1883';
    panel.classList.toggle('verified',toggle.checked);
    update({...state,secure:toggle.checked})
   }
   toggle.onchange=render;render()
  }
  document.querySelector('#originPages').textContent=document.querySelector('#pages').textContent.replace('PDF ','');
  ready=true;rebuild()
 }
 return {mount,begin,update,isolate(i){
  if(mesh.groups[i]){
   if(chapter===0&&state.index!==i){document.querySelectorAll('.device')[i].click();cancelAnimationFrame(pending);rebuild()}
   open(i)
  }
 }}
})();
