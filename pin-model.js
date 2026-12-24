'use strict';
// Use the wiring editor's meshes, exact pin positions and curved lead coordinates.
function PinModel(stage,inspect,lab,names){
 const cam=Studio.camera(stage,true),tags=stage.querySelector('.tr-tags'),badge=stage.querySelector('.tr-value'),dotEl=stage.querySelector('.tr-dot');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),labels=new Map();
 let current,selected,mesh,points,route,begin,old,target,view,travel,anim;
 const key=c=>'slot'+c.slot;
 function resetLabels(){
  labels.clear();tags.replaceChildren();
  for(const [id,point] of Object.entries(points)){
   const b=document.createElement('button');b.textContent=point.title;b.dataset.component=id;
   b.onclick=()=>inspect(id);tags.append(b);labels.set(id,b)
  }
 }
 function pose(id,wide){
  const c=points[id],p=c.circuit;
  let center=[0,.18,0],width=10.75,height=6.9;
  if(!wide){
   if(p){
    const pin=lab.pins[c.pin];
    center=[(c.pos[0]+pin.x)*.5,.32,(c.pos[2]+pin.z)*.5];
    width=Math.max(5.65,Math.abs(c.pos[0]-pin.x)+3.2);height=Math.max(4.35,Math.abs(c.pos[2]-pin.z)+3.6)
   }else{
    center=[0,.28,id==='usb'?1.54:-.85];width=5.65;height=id==='usb'?4.5:5.35
   }
  }
  return {center,width,height}
 }
 function focus(id,wide=false){
  selected=id;const p=points[id],c=p.circuit;
  const active=id===current.focus;
  const spot=c?{x:p.pos[0],z:p.pos[2],w:2.28,d:2.14,pin:p.pin}:id==='usb'?{x:-.47,z:2.5,w:.9,d:.85}:{x:0,z:-1.4,w:1.73,d:1.94};
  mesh=lab.construct(current.circuits,spot);
  route=null;
  if(active&&c&&['read','write','clock','setup'].includes(current.route)){
   const lead=mesh.leads.find(l=>l.to===c.ports.find(t=>t.pin===p.pin)?.at);
   if(lead)route=current.route==='read'?[...lead.points].reverse():lead.points
  }
  if(active&&id==='usb')route=[[0,.5,-1.4],[-.1,.39,.12],[-.18,.31,.81],[-.44,.51,1.7],[-.47,.32,2.85]];
  target=pose(id,wide);old=view||target;begin=performance.now();
  stage.style.setProperty('--active',current.route==='read'?'#ffe37e':'#68ffde');
  badge.textContent=active?current.badge:p.title;
  for(const [k,b] of labels)b.setAttribute('aria-pressed',id===k);
  cam.animate=!reduced.matches&&mesh.motion.length?t=>lab.rotateFans(mesh,t-begin):null;
  cam.set(mesh,[7,59])
 }
 cam.framing=({w,h,now})=>{
  const f=reduced.matches?1:1-Math.pow(1-clamp((now-begin)/425,0,1),3);
  const mix=(a,b)=>a+(b-a)*f;
  view={center:old.center.map((v,j)=>mix(v,target.center[j])),width:mix(old.width,target.width),height:mix(old.height,target.height)};
  if(f<1)cam.refresh();
  return {center:view.center,scale:Math.min((w-12)/view.width,Math.max(75,h-52)/view.height)}
 };
 function pulse(){
  if(!travel||!route)return;
  const progress=reduced.matches?.5:clamp(((performance.now()-begin)%1600-150)/1220,0,1);
  const t=progress*(travel.length-1),n=Math.min(travel.length-2,Math.floor(t)),a=travel[n],b=travel[n+1];
  dotEl.style.transform='translate('+(a[0]+(b[0]-a[0])*(t-n))+'px,'+(a[1]+(b[1]-a[1])*(t-n))+'px) translate(-50%,-50%)';
  if(!reduced.matches)anim=requestAnimationFrame(pulse)
 }
 cam.overlay=(_,project,w,h)=>{
  const boxes=[stage.querySelector('.tr-view').getBoundingClientRect()];
  const order=[selected,...Object.keys(points).filter(k=>k!==selected)];
  for(const id of order){
   const part=points[id],b=labels.get(id),[x,y]=project(part.pos);
   const lift=part.circuit?Math.abs(project([part.pos[0],.16,part.pos[2]+1.1])[1]-y):h*.16;
   b.hidden=x<0||x>w||y<0||y>h;
   if(id===selected){
    badge.hidden=b.hidden;
    const bx=badge.offsetWidth/2+8;
    badge.style.left=clamp(x,bx,w-bx)+'px';badge.style.top=clamp(y-Math.max(lift+21,h*.2),66,h-32)+'px';
    boxes.push(badge.getBoundingClientRect())
   }
   if(b.hidden)continue;
   const edge=b.offsetWidth/2+4;
   b.style.left=clamp(x,edge,w-edge)+'px';b.style.top=clamp(y+Math.max(lift+16,h*.12),22,h-20)+'px';
   const rect=b.getBoundingClientRect();
   if(boxes.some(r=>r.right+4>rect.left&&r.left<rect.right+4&&r.top<rect.bottom+4&&r.bottom+4>rect.top))b.hidden=true;
   else boxes.push(rect)
  }
  cancelAnimationFrame(anim);dotEl.hidden=!route;
  if(route){travel=route.map(project);pulse()}
 };
 cam.onSelect=id=>{
  if(id===-1)return;
  let c;
  if(id>=200)c=current.circuits[Math.floor((id-200)/10)];
  else if(id>=100)c=current.circuits[id-100];
  else if(id>=0)c=current.circuits.find(c=>c.pin===id||c.scl===id);
  inspect(c?key(c):'cpu')
 };
 function show(f){
  current=f;
  points={cpu:{title:'ESP32-S3',pos:[0,.4,-1.4]},usb:{title:'Serial',pos:[-.47,.32,2.49]}};
  for(const c of f.circuits){
   const x=c.slot%2?3.565:-3.565,z=c.slot<2?-1.42:1.39;
   const pin=f.focus===key(c)&&c.scl!=null&&lab.pins[c.scl].n===f.pin?c.scl:c.pin;
   points[key(c)]={title:names[c.key]+' · '+lab.pins[pin].n,circuit:c,pos:[x,.48,z],pin}
  }
  resetLabels();focus(f.focus)
 }
 return {show,focus,overview:()=>focus(current.focus,true),reset:()=>focus(current.focus),zoom:n=>cam.command(n>1?'minus':'plus'),
  stop(){cam.animate=null;cam.stop();cancelAnimationFrame(anim);travel=route=view=null}}
}
