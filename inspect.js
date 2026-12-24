'use strict';
// Orthographic camera, triangle picking and the object-only inspector shared by both lessons.
const Studio=(()=>{
 const svg=(path)=>'<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="'+path+'"/></svg>';
 const path={prev:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6',close:'M6 6l12 12M18 6 6 18',reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',spin:'M4 9q8-7 16 0 5 7-8 9m4-4-4 4 4 3M9 18q-10-2-6-8',plus:'M5 12h14M12 5v14',minus:'M5 12h14',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',full:'M3 9V3h6M15 3h6v6m0 6v6h-6M9 21H3v-6',expand:'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5M4 4l6 6m10-6-6 6m6 10-6-6M4 20l6-6',pause:'M8 5v14M16 5v14',all:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10',move:'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4m12-8 4 4-4 4'};
 const button=(k,text,caption='')=>'<button type="button" data-cam="'+k+'" title="'+text+'" aria-label="'+text+'">'+svg(path[k])+caption+'</button>';
 const dial='<input class="azimuth" aria-label="Rotation angle" type="range" min="0" max="360" value="0"><output class="az-value"></output>';
 function pick(mesh,v,x,y){
  if(!mesh||!v)return -1;
  const d=mesh.data,px=x+dot(v.center,v.right),py=y+dot(v.center,v.up);
  let best=-Infinity,hit=-1;
  const u=v.right,t=v.up,e=v.eye;
  const proj=(i,a)=>d[i]*a[0]+d[i+1]*a[1]+d[i+2]*a[2];
  for(let range of mesh.groups){
   for(let i=range.start;i<range.end;i+=27){
    let a=proj(i,u),b=proj(i+9,u),c=proj(i+18,u);
    if(px<Math.min(a,b,c)||px>Math.max(a,b,c))continue;
    let f=proj(i,t),g=proj(i+9,t),h=proj(i+18,t);
    if(py<Math.min(f,g,h)||py>Math.max(f,g,h))continue;
    let den=(g-h)*(a-c)+(c-b)*(f-h);if(Math.abs(den)<1e-10)continue;
    let l=((g-h)*(px-c)+(c-b)*(py-h))/den,r=((h-f)*(px-c)+(a-c)*(py-h))/den;
    if(l<0||r<0||l+r>1)continue;
    let depth=proj(i,e)*l+proj(i+9,e)*r+proj(i+18,e)*(1-l-r);
    if(depth>best){best=depth;hit=range.id}
   }
  }
  return hit
 }
 function extract(mesh,id,amount=0){
  const range=mesh.groups[id];
  if(!range||range.end<=range.start)return mesh;
  const part=new Mesh(),d=part.data=mesh.data.slice(range.start,range.end);
  part.primitives=mesh.primitives.filter(i=>i>=range.start&&i<range.end).map(i=>i-range.start);
  if(amount){
   const bounds=[...part.primitives,d.length],center=[0,0,0];
   for(let i=0;i<d.length;i+=9)for(let j=0;j<3;j++)center[j]+=d[i+j]*9/d.length;
   for(let k=0;k<bounds.length-1;k++){
    let a=bounds[k],b=bounds[k+1],p=[0,0,0];
    for(let i=a;i<b;i+=9)for(let j=0;j<3;j++)p[j]+=d[i+j]*9/(b-a);
    let shift=times(minus(p,center),amount);
    for(let i=a;i<b;i+=9)for(let j=0;j<3;j++)d[i+j]+=shift[j]
   }
  }
  part.groups=[{start:0,end:d.length,id}];part.freeze();
  part.motion=amount?[]:(mesh.motion||[]).filter(a=>a.start>=range.start&&a.end<=range.end).map(a=>({...a,start:a.start-range.start,end:a.end-range.start}));
  return part
 }
 function camera(root,isolated){
  const find=q=>root.querySelector(q),canvas=find('canvas'),draw=makeRenderer(canvas),slider=find('.azimuth');
  let mesh,view,visibleMesh,yaw=0,tilt=26,zoom=1,dx=0,dy=0,basis=[0,26],frame=0,spin=null,drag=null,pan=false,last=0;
  const touches=new Map();
  const api={onGrip:null,onSelect:null,framing:null,overlay:null,animate:null,onAction:null,
   set(obj,angles){mesh=obj;if(angles){basis=angles;cmd('reset')}else queue()},
   get angles(){return [yaw,tilt]},refresh:queue,stop(){spin=null;cancelAnimationFrame(frame);frame=0;touches.clear();drag=null;update()},
   stopSpin(){spin=null;update()},command:cmd};
  function queue(){if(!frame)frame=requestAnimationFrame(paint)}
  function update(){
   if(!slider)return;
   slider.value=Math.round(yaw);find('.az-value').value=Math.round(yaw)+'°';
   let b=find('[data-cam=spin]');
   if(b&&b.dataset.active!==String(!!spin)){
    b.dataset.active=!!spin;b.innerHTML=svg(path[spin?'pause':'spin'])+(isolated?'':spin?'Pause':'Spin 360°');
    b.title=spin?'Stop rotation':'Spin 360°';b.setAttribute('aria-label',b.title)
   }
  }
  function move(a,t,s=zoom,auto=false){
   if(!auto)spin=null;
   yaw=a===360?360:((a%360)+360)%360;tilt=clamp(t,-90,90);zoom=clamp(s,.52,5);
   update();queue()
  }
  function cmd(k){
   if(k==='spin'){spin=spin?null:[performance.now(),yaw];update();queue()}
   else if(k==='reset'){dx=dy=0;pan=false;find('[data-cam=move]')?.setAttribute('aria-pressed','false');move(...basis,1)}
   else if(k==='move'){pan=!pan;find('[data-cam=move]').setAttribute('aria-pressed',pan)}
   else if(['prev','next','up','down','plus','minus'].includes(k))move(yaw+(k==='prev'?-15:k==='next'?15:0),tilt+(k==='up'?10:k==='down'?-10:0),zoom*(k==='plus'?1.2:k==='minus'?1/1.2:1));
   else api.onAction?.(k)
  }
  function paint(now){
   frame=0;
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!mesh||!w||!h)return;
   if(spin){
    const f=clamp((now-spin[0])/12000,0,1);
    yaw=f===1?spin[1]:(spin[1]+f*360)%360;if(f===1)spin=null;update()
   }
   const dpr=Math.min(devicePixelRatio||1,2,2400/w);
   if(canvas.width!==Math.round(w*dpr))canvas.width=Math.round(w*dpr);
   if(canvas.height!==Math.round(h*dpr))canvas.height=Math.round(h*dpr);
   const a=yaw*rad,b=tilt*rad,eye=[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)],right=[Math.cos(a),0,-Math.sin(a)],up=cross(eye,right);
   const span=v=>{let r=.001;for(let p of mesh.hull)r=Math.max(r,Math.abs(dot(p,v)));return r};
   const pad=isolated?Math.max(18,h*.085):root.classList.contains('no-labels')?14:41;
   const fit=Math.min((w*(isolated?.88:.94))/(2*span(right)),Math.max(40,h-2*pad)/(2*span(up)));
   const target=api.framing?.({mesh,now,w,h,right,up,fit});
   const scale=(target?.scale??fit)*zoom;
   const center=minus(target?.center??mesh.center,plus(times(right,dx/scale),times(up,-dy/scale)));
   view={eye,right,up,scale:[scale*2/w,scale*2/h],center,pixels:scale};
   if(api.animate&&now-last>34){last=now;api.animate(now)}
   visibleMesh=target?.detail||mesh;
   if(visibleMesh!==mesh&&mesh.changed)visibleMesh.changed=true;
   draw(visibleMesh,view);
   api.overlay?.(mesh,p=>[w/2+dot(minus(p,center),right)*scale,h/2-dot(minus(p,center),up)*scale],w,h);
   if(spin||(api.animate&&root.getBoundingClientRect().bottom>0&&root.getBoundingClientRect().top<innerHeight))queue()
  }
  root.addEventListener('click',e=>{let b=e.target.closest('[data-cam]');if(b)cmd(b.dataset.cam)});
  if(slider)slider.oninput=()=>move(+slider.value,tilt);
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onwheel=e=>{e.preventDefault();move(yaw,tilt,zoom*Math.exp(-clamp(e.deltaY,-150,150)*.0017))};
  canvas.onkeydown=e=>{
   const k={ArrowLeft:'prev',ArrowRight:'next',ArrowUp:'up',ArrowDown:'down','+':'plus','=':'plus','-':'minus',Home:'reset',' ':'spin',p:'move',f:'full',e:'expand'}[e.key];
   if(k){e.preventDefault();cmd(k)}
  };
  const pinch=()=>{let [[x,y],[x1,y1]]=touches.values();return [(x+x1)/2,(y+y1)/2,Math.max(4,Math.hypot(x-x1,y-y1))]};
  canvas.onpointerdown=e=>{
   drag?.grip?.cancel();
   canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY]);spin=null;update();
   drag={x:e.clientX,y:e.clientY,yaw,tilt,zoom,dx,dy,panning:pan||e.shiftKey||e.button>0,moved:false};
   if(touches.size>1)drag.pinch=pinch();
   else if(!drag.panning)drag.grip=api.onGrip?.(e)
  };
  canvas.onpointermove=e=>{
   if(!drag||!touches.has(e.pointerId))return;
   touches.set(e.pointerId,[e.clientX,e.clientY]);
   const x=e.clientX-drag.x,y=e.clientY-drag.y;
   if(drag.pinch&&touches.size>=2){
    let [u,v,d]=pinch();dx=drag.dx+u-drag.pinch[0];dy=drag.dy+v-drag.pinch[1];move(yaw,tilt,drag.zoom*d/drag.pinch[2]);return
   }
   if(!drag.moved&&Math.hypot(x,y)<4)return;
   drag.moved=true;
   if(drag.grip){drag.grip.move(e);return}
   if(drag.panning){dx=drag.dx+x;dy=drag.dy+y;queue()}
   else move(drag.yaw+x*.51,drag.tilt+y*.43)
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(touches.delete(e.pointerId)){drag?.grip?.cancel();drag=null}};
  canvas.onpointerup=e=>{
   touches.delete(e.pointerId);let d=drag;drag=null;
   if(d?.grip){d.grip.end(e,d.moved||Math.hypot(e.clientX-d.x,e.clientY-d.y)>=4);return}
   if(!d||d.moved||d.pinch||!view||e.button!==0)return;
   const r=canvas.getBoundingClientRect();
   const id=pick(visibleMesh,view,(e.clientX-r.left-r.width/2)/view.pixels,(r.top+r.height/2-e.clientY)/view.pixels);
   api.onSelect?.(id,e)
  };
  new ResizeObserver(queue).observe(canvas);
  if(!isolated)new IntersectionObserver(queue).observe(canvas);
  return api
 }
 const shell=document.createElement('dialog');shell.id='objectOnly';shell.setAttribute('aria-label','Isolated 3D object');
 shell.innerHTML='<canvas tabindex="0" aria-label="Drag to orbit, pinch or scroll to zoom, Shift drag to pan. Escape closes."></canvas>'+
 '<div class="float exit">'+button('close','Close 3D view (Esc)')+'</div><div class="float cycle">'+button('prev','Previous component')+'<select aria-label="Choose component"></select>'+button('next','Next component')+'</div>'+
 '<div class="float deck">'+button('spin','Spin 360°')+dial+button('up','Tilt up')+button('down','Tilt down')+button('minus','Zoom out')+button('plus','Zoom in')+button('move','Pan (Shift + drag)')+button('expand','Separate model parts (E)')+button('reset','Reset view (Home)')+'</div>';
 document.body.append(shell);
 const sel=shell.querySelector('select'),toggle=shell.querySelector('[data-cam=expand]');
 let rootMesh,cam,choice=-1,spaced=false,hide,action;
 const use=document.createElement('button');use.id='modelAction';use.className='float';shell.append(use);
 use.onclick=()=>{activate();reveal()};
 function activate(){
  if(PinLab.active){PinLab.openPin(4);return}
  const pair=action?.(choice);
  if(pair)pair[1]();else if(choice>=0)cam.command('expand')
 }
 function reveal(){
  shell.classList.remove('clean');clearTimeout(hide);
  hide=setTimeout(()=>{if(!shell.querySelector('.float:hover')||matchMedia('(hover:none)').matches)shell.classList.add('clean')},1750)
 }
 function choose(id,keep=false){
  choice=id;sel.value=id;
  if(!keep)spaced=false;
  toggle.disabled=id<0;toggle.setAttribute('aria-pressed',spaced);
  const board=rootMesh.groups[id]?.esp&&!spaced;
  if(!board)PinLab.leave();
  if(board){
   use.hidden=true;
   shell.querySelector('canvas').setAttribute('data-object','ESP32-S3-DevKitC-1 v1.1');
   PinLab.mount(shell,cam,keep&&PinLab.active);return
  }
  const current=id<0?rootMesh:rootMesh.groups[id]?.esp?extract(PinLab.forExplode(),0,.55):extract(rootMesh,id,spaced?.55:0);
  const pair=rootMesh.groups[id]?.esp?null:action?.(id);use.hidden=!pair;use.textContent=pair?.[0]||'';
  const start=performance.now();
  cam.animate=null;
  if(current.motion?.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   cam.animate=t=>{
    animateCourse(current,Math.max(0,t-start));
    if(current.motion[0].track&&t-start>1750)cam.animate=null
   }
  }
  cam.set(current,keep?null:[24,24]);
  shell.querySelector('canvas').setAttribute('data-object',sel.selectedOptions[0].textContent)
 }
 function cycle(dir){
  const n=sel.options.length;choose(+sel.options[(sel.selectedIndex+n+dir)%n].value)
 }
 function sync(mesh){
  if(!shell.open)return;
  rootMesh=mesh;
  for(const opt of sel.options)if(+opt.value>=0)opt.textContent=mesh.labels[+opt.value]?.name||opt.textContent;
  choose(choice,true)
 }
 function open(mesh,id=-1,actions=null){
  action=actions;rootMesh=mesh;
  sel.innerHTML='<option value="-1">Whole scene</option>';
  for(let g of mesh.groups)if(g.end>g.start)sel.add(new Option(mesh.labels[g.id]?.name||'Component '+(g.id+1),g.id));
  if(!cam){
   cam=camera(shell,true);
   cam.onAction=k=>{
    if(k==='close'||k==='full')shell.close();
    if(k==='expand'&&choice>=0){spaced=!spaced;choose(choice,true)}
   };
   cam.onSelect=(i,e)=>{if(PinLab.select(i,e)){reveal();return}if(choice<0&&i>=0)choose(i);else if(i>=0)activate();reveal()};
   shell.querySelector('.cycle').onclick=e=>{if(e.target.closest('button')){e.stopPropagation();cycle(e.target.closest('button').dataset.cam==='prev'?-1:1)}};
   sel.onchange=()=>choose(+sel.value);
   shell.onclose=()=>{PinLab.leave();cam.stop();clearTimeout(hide);rootMesh=null};
   shell.onpointermove=e=>{if(e.buttons&&e.target.tagName==='CANVAS')shell.classList.add('clean');else reveal()};
   shell.onkeydown=shell.onwheel=shell.onpointerdown=reveal;
   shell.addEventListener('keydown',e=>{
    if(e.target.tagName==='CANVAS'&&e.key==='Enter')activate();
    if(e.target.tagName==='CANVAS'&&['[',']'].includes(e.key))cycle(e.key==='['?-1:1)
   });
  }
  shell.showModal();shell.querySelector('canvas').focus({preventScroll:true});choose([...sel.options].some(o=>+o.value===id)?id:-1);shell.classList.add('clean')
 }
 return {open,sync,camera,button,dial,pick,svg,path}
})();
