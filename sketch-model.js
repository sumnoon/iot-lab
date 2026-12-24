'use strict';
// An exploded teaching model. The two USB paths have different jobs.
function SketchModel(stage,inspect){
 const canvas=stage.querySelector('canvas'),draw=makeRenderer(canvas);
 const points={
  pc:[-4.95,1.03,0],bus:[-2.31,.46,0],cpu:[.12,.35,0],relay:[2.49,.5,0],pump:[4.84,.8,0]
 };
 const names={pc:'PowerHud',bus:'RS-485',cpu:'ESP32',relay:'Driver',pump:'Pump'};
 const paths={
  ask:[[.12,.49,.5],[-.6,.42,.5],[-1.4,.43,.36],[-1.91,.45,.24],[-2.74,.45,.24],[-3.16,.44,.25],[-3.68,.43,.29],[-4.89,.34,.52],[-4.89,1.39,.23]],
  drive:[[.13,.53,.7],[.9,.43,.7],[1.58,.48,.7],[2.14,.52,.72],[2.54,.86,.26]],
  power:[[2.61,.83,.24],[3.07,.49,.44],[3.69,.37,.44],[4.25,.37,.42],[4.79,.9,.76]],
  print:[[.1,.36,-1.08],[-.1,.41,-1.74],[-.55,.43,-1.94],[-4.45,.43,-1.94],[-4.97,.54,-1.57],[-4.97,1.4,.2]],
  water:[[4.86,1.52,0],[4.86,2.06,0],[5.08,2.29,0],[5.9,2.29,0],[6.08,2.11,0],[6.08,.72,0]]
 };
 paths.serial=paths.ask.slice(0,4);paths.answer=[...paths.ask].reverse();paths.reject=paths.answer;
 paths.console=paths.print;
 const focusSpans={pc:7.2,bus:7.6,cpu:6.6,relay:7.3,pump:7};
 const labels={},tags=stage.querySelector('.tr-tags'),particle=stage.querySelector('.tr-dot'),marker=stage.querySelector('.tr-value');
 const drops=Array.from({length:4},()=>{const d=document.createElement('span');d.className='tr-water';stage.append(d);return d});
 for(const key in names){
  const b=document.createElement('button');b.textContent=names[key];b.dataset.component=key;
  b.onclick=()=>inspect(key);tags.append(b);labels[key]=b
 }
 let rotor,lastSpin=0;
 let mesh,frame,selected,animation,started,from,to,view,drag,project,hit=[],active=new Map();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const tint=()=>frame.route==='reject'||frame.route==='broken'?'ff9a72':frame.route==='ask'?'ffd47a':'61f4ce';
 function build(){
  const old=m;m=new Mesh();
  const glow=tint(),pump=frame.pump,alive=k=>selected===k;
  function base(id,w,d,color){
   const x=points[id][0];
   box(x,-.25,0,w+.16,.14,d+.16,alive(id)?glow:'1c354c',.064);
   chassis(x,0,w,d,color);
   if(alive(id))for(const a of [-1,1])for(const b of [-1,1]){
    const u=x+a*(w/2+.05),z=b*(d/2+.05);
    box(u,.196,z-b*.23,.068,.067,.5,glow,.028);box(u-a*.23,.196,z,.5,.067,.068,glow,.028)
   }
  }
  function path(track,color,r=.045){m.tube(track,r,color,10)}
  try{
   // PC, keyboard, input cells and status strip.
   base('pc',2.45,2.29,slate);
   box(-4.95,.75,-.38,.29,1.16,.26,metal,.05);
   box(-4.95,1.57,-.26,2.63,1.75,.23,ink,.085);
   box(-4.95,1.57,-.126,2.4,1.52,.07,'0a2036',.032);
   box(-4.95,2.13,-.066,2.24,.19,.047,frame.route==='print'?teal:blue);
   for(let k=0;k<3;k++){
    const y=1.78-.33*k;
    box(-4.95,y,-.065,2.16,.242,.058,'254662');
    lamp(-5.86,y,-.017,k===1?cyan:green,.055);
    box(-5.4,y,-.017,.54,.064,.035,ice);
    for(let n=0;n<4;n++)box(-4.73+.185*n,y,-.017,.114,.105,.041,n===k?orange:alive('pc')?glow:metal,.016)
   }
   box(-5.05,.24,.65,1.69,.16,.71,black,.049);
   for(let j=0;j<4;j++)fins(-5.05,.334,.434+j*.14,11,.144,.109,.031,.091,j===3?dim:metal);
   box(-3.99,.24,.65,.27,.17,.4,metal,.067);
   // Isolated USB interface and the automatic UART adapter.
   base('bus',1.75,1.98,'244461');
   for(const dir of [-1,1]){
    const x=-2.31+dir*.56;
    box(x,.22,0,.53,.21,1.64,dir===1?teal:slate,.05);
    box(x,.4,-.15,.38,.15,.56,black,.03);
    for(const s of [-1,1])for(let k=0;k<4;k++)box(x+s*.22,.362,-.34+.125*k,.083,.063,.073,gold);
    box(x,.45,.52,.54,.35,.46,blue,.044);
    screw(x-.123,.65,.5,.08);screw(x+.123,.65,.5,.08);
    lamp(x,.4,-.651,alive('bus')?glow:green,.065)
   }
   // Differential pair.
   for(const dir of [-1,1])path(Array.from({length:28},(_,k)=>[-2.88+k*1.13/27,.68+dir*.085*Math.cos(k*.58),.63+dir*.085*Math.sin(k*.58)]),dir>0?cyan:orange,.035);
   path([[-3.85,.28,.31],[-3.46,.5,.41],[-2.89,.42,.6]],'6988ac',.082);
   for(const d of [-1,1])path([[-1.68,.46,.5+d*.1],[-1.15,.56,.36+d*.14],[-.62,.43,.5+d*.13]],d>0?blue:gold);
   // CPU board and independent USB serial console.
   base('cpu',1.83,2.87,pcb);
   for(const d of [-1,1])for(let k=0;k<13;k++){
    const x=.12+d*.744,z=(k-6)*.2;
    box(x,.225,z,.165,.16,.167,black,.012);rod([x,.3,z],[x,.434,z],.038,gold,7)
   }
   box(.12,.31,-.46,1.11,.37,1.24,metal,.045);
   fins(.12,.504,-.78,8,.11,.057,.019,.27,slate);
   box(.12,.51,-.242,.6,.02,.23,slate);
   chip(.12,.59,.56);port(.12,.298,1.4);
   lamp(.55,.238,.99,pump?green:orange,.075);
   path(paths.print.slice(0,-1),alive('pc')?'558fe7':slate,.058);
   // Logic output, isolated driver and switched supply.
   path(paths.drive.slice(1,-1),pump?green:'a590fe',.057);
   base('relay',1.55,1.94,'174675');
   box(2.49,.57,-.17,1.12,.82,1.07,blue,.085);
   box(2.49,.99,-.17,.87,.042,.64,ice,.018);
   fins(2.49,1.019,-.17,5,.14,.052,.021,.27,slate);
   for(let k=0;k<3;k++){const x=2.12+.38*k;box(x,.37,.65,.353,.46,.43,teal,.033);screw(x,.62,.65)}
   lamp(3.13,.26,.61,pump?green:dim,.085);
   path(paths.power.slice(1,-1),pump?orange:slate,.063);
   // Pump volute, delivery pipe and receiving tank.
   base('pump',2.67,2.47,slate);
   rod([4.58,.92,-.78],[4.58,.92,.56],.729,'2169cb',28);
   for(let k=0;k<5;k++)rod([4.58,.92,-.62+k*.185],[4.58,.92,-.57+k*.185],.765,teal,24);
   rod([4.58,.92,.56],[4.58,.92,.695],.775,metal,32);
   const first=m.data.length;
   fan(4.58,.92,.705,.683,pump?'65ffca':dim);
   rotor={first,rest:m.data.slice(first)};
   path(paths.water.slice(0,-1),frame.flow?'33aed9':metal,.129);
   rod([6.08,2.095,0],[6.08,1.85,0],.159,pump&&!frame.flow?red:slate);
   box(5.926,.414,0,.69,.53,1.47,blue,.058);
   box(5.926,.7,0,.66,.088,1.41,frame.flow?cyan:'2a7099',.036);
   lamp(5.88,.399,.75,pump?(frame.flow?green:red):dim,.095);
   m.freeze();mesh=m
  }finally{m=old}
 }
 function target(key,overview=false){
  let x=points[key][0],span=focusSpans[key],pitch=30;
  if(!overview&&key===frame.focus){
   if(['ask','answer','reject','console','print','broken'].includes(frame.route)){x=-2.66;span=8.6}
   if(frame.route==='drive'){x=1.26;span=6.42}
   if(frame.route==='power'){x=4.07;span=6.42}
   if(frame.focus==='cpu'&&!frame.route)pitch=46
  }
  return {x:overview?0:clamp(x,-4.12,4.07),span:overview?14.1:span,yaw:overview?7:-7,pitch,height:overview?5.55:key==='cpu'&&!frame.route?3.6:4.55}
 }
 function paint(){
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h||!mesh)return;
  const dpr=Math.min(1.8,devicePixelRatio,1500/w);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
  const a=view.yaw*rad,b=view.pitch*rad;
  const eye=[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)],right=[Math.cos(a),0,-Math.sin(a)],up=cross(eye,right);
  const center=[view.x,.91,0],k=Math.min((w-18)/view.span,(h-70)/view.height);
  project=p=>{const d=minus(p,center);return [w/2+k*dot(d,right),h/2-k*dot(d,up)]};
  draw(mesh,{eye,right,up,center,scale:[k*2/w,k*2/h]});
  hit=[];
  for(const id in labels){
   const [x,y]=project(points[id]),b=labels[id],active=id===selected;
   hit.push({x,y,id,r:Math.max(20,k*.99),depth:dot(points[id],eye)});
   b.hidden=x<20||x>w-20||y<0||y>h;
   b.setAttribute('aria-pressed',active);
   const wide=id==='pc'||id==='pump'?2.05:1.47;
   b.style.left=clamp(x,44,w-44)+'px';b.style.top=clamp(y+k*wide,23,h-21)+'px';
   if(active){marker.hidden=b.hidden;marker.style.left=clamp(x,marker.offsetWidth/2+7,w-marker.offsetWidth/2-7)+'px';marker.style.top=clamp(y-k*wide-13,21,h-28)+'px'}
  }
  // Retain the active label when zoomed out on small screens.
  const visible=Object.values(labels).filter(b=>!b.hidden).sort((a,b)=>Number(b.dataset.component===selected)-Number(a.dataset.component===selected));
  const used=[stage.querySelector('.tr-view').getBoundingClientRect()];
  for(const b of visible){
   const r=b.getBoundingClientRect();
   if(used.some(q=>q.left<r.right+3&&q.right>r.left-3&&q.top<r.bottom&&q.bottom>r.top))b.hidden=true;
   else used.push(r)
  }
 }
 function along(path,t,node){
  const f=clamp(t,0,.9999)*(path.length-1),i=Math.floor(f);
  const [x,y]=project(plus(path[i],times(minus(path[i+1],path[i]),f-i)));
  node.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)'
 }
 function spin(time){
  const c=Math.cos(time*.0025),s=Math.sin(time*.0025),v=rotor.rest;
  // Rotate the impeller vertices and surface normals about its shaft.
  for(let i=0;i<v.length;i+=9){
   const j=i+rotor.first,x=v[i]-4.58,y=v[i+1]-.92;
   mesh.data[j]=4.58+x*c-y*s;mesh.data[j+1]=.92+y*c+x*s;
   mesh.data[j+3]=v[i+3]*c-v[i+4]*s;mesh.data[j+4]=v[i+3]*s+v[i+4]*c
  }
  mesh.changed=true
 }
 function animate(now){
  if(!mesh)return;
  const t=Math.max(0,now-started),motion=!reduced.matches;
  if(frame.pump&&motion&&now-lastSpin>=48){
   spin(now);lastSpin=now;if(!from)paint()
  }
  if(from){
   const f=motion?1-Math.pow(1-clamp(t/480,0,1),3):1;
   for(const key in to)view[key]=from[key]+(to[key]-from[key])*f;
   paint();if(f===1)from=null
  }
  const path=frame.route==='power'&&!frame.pump?null:paths[frame.route];
  particle.hidden=!path;
  if(path)along(path,motion?clamp((t%1800-220)/1270,0,1):.58,particle);
  drops.forEach((drop,i)=>{
   drop.hidden=!frame.flow;
   if(frame.flow)along(paths.water,motion?((t/1200+i/4)%1):i/4,drop)
  });
  if(motion&&(path||frame.pump||from))animation=requestAnimationFrame(animate)
 }
 function focus(key,overview=false,instant=false){
  selected=key;to=target(key,overview);
  labels.pc.textContent=['print','console'].includes(frame.route)?'USB console':'PowerHud';
  if(!view||instant)view={...to};
  from={...view};cancelAnimationFrame(animation);started=performance.now();
  marker.textContent=key===frame.focus?frame.badge:names[key];
  stage.style.setProperty('--active','#'+tint());
  build();animate(started)
 }
 function show(next){frame=next;focus(frame.focus)}
 function resize(base,n){
  const span=clamp(base.span*n,3.6,20);
  view.height=base.height*span/base.span;view.span=span
 }
 function zoom(n){from=null;resize(view,n);paint()}
 const distance=()=>{const [p,q]=[...active.values()];return Math.hypot(p.x-q.x,p.y-q.y)||1};
 stage.onpointerdown=e=>{
  if(e.target.closest('button')||e.button!==0)return;
  from=null;stage.setPointerCapture(e.pointerId);
  active.set(e.pointerId,{x:e.clientX,y:e.clientY});drag={...view,left:e.clientX,top:e.clientY};
  if(active.size===2)drag.pinch=distance()
 };
 stage.onpointermove=e=>{
  if(!active.has(e.pointerId)||!drag)return;
  active.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(drag.pinch){if(active.size===2)resize(drag,drag.pinch/distance())}
  else{view.yaw=drag.yaw+(e.clientX-drag.left)*.48;view.pitch=clamp(drag.pitch+(e.clientY-drag.top)*.42,-86,86)}
  paint()
 };
 stage.onpointerup=e=>{
  if(!active.has(e.pointerId))return;
  active.delete(e.pointerId);
  if(drag&&!drag.pinch&&Math.hypot(e.clientX-drag.left,e.clientY-drag.top)<5){
   const rect=stage.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
   const d=o=>Math.hypot(x-o.x,y-o.y);
   const part=hit.filter(o=>d(o)<o.r).sort((a,b)=>d(a)-d(b))[0];if(part)inspect(part.id)
  }
  if(!active.size)drag=null
 };
 stage.onpointercancel=()=>{active.clear();drag=null};
 stage.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?1.11:.9)};
 new ResizeObserver(()=>{if(mesh)paint()}).observe(stage);
 return {show,focus,zoom,reset(){focus(frame.focus)},overview(){focus(frame.focus,true)},stop(){
  cancelAnimationFrame(animation);active.clear();drag=mesh=view=from=null
 }}
}
