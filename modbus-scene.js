'use strict';
function ModbusScene(change){
 const $=s=>document.querySelector(s),stage=$('#stage'),canvas=$('canvas'),draw=makeRenderer(canvas),pins=$('#pins');
 const names=['V+','0V','A','B'],colors=['ff927f','cad9ef','6bceff','ffd268'];
 const wireTips=['V+ supplies the sensor in this model.','0V completes the power circuit.','A and B carry data as a pair. Match the labels on these two simulated devices.','B completes the data pair. This model uses one pair for both directions.'];
 const pos=n=>[n<4?-1.74:1.74,.54,(n%4-1.5)*1.14];
 let wires=[],first=null,mesh,targets=[],farm=false,system={},yaw,pitch,zoom,drag,frame;
 const active=new Map(),line=$('#lead line'),pulse=$('#pulse');
 function say(msg,warn=false){$('#message').textContent=msg;$('#message').className=warn?'warn':''}
 function hardware(){
  const old=m;m=new Mesh();
  try{
   chassis(-2.83,0,3.04,4.64,pcb);
   chassis(2.83,0,3.04,4.64,slate);
   chassis(-3.22,.08,1.69,3.28,ink);
   for(let d of [-1,1])for(let n=0;n<13;n++){
    const x=-3.22+d*.73,z=(n-6)*.24;
    rod([x,.15,z],[x,.4,z],.045,gold,8)
   }
   box(-3.22,.4,-.54,1.14,.45,1.32,metal,.05);chip(-3.22,.79,.75);port(-3.22,.27,1.67);
   fins(-3.22,.64,-.53,7,.131,.072,.022,.61,slate);
   lamp(-2.64,.28,1.23,system.valid?green:orange,.095);
   box(3.19,.46,-.78,1.79,.63,1.84,ice,.09);
   box(3.19,.8,-.78,1.49,.09,1.16,black,.03);
   for(let k=0;k<7;k++)box(2.62+.19*k,.86,-.78,.105,.03,.72,system.valid&&k<system.ph/200?green:slate);
   lamp(3.19,.78,-.08,wires.includes(0)&&wires.includes(1)?green:dim,.08);
   rod([3.19,.45,.06],[3.19,.45,1.52],.27,teal);
   rod([3.19,.45,1.52],[3.19,.45,1.98],.15,metal);
   for(let n=0;n<8;n++){
    const [x,y,z]=pos(n);box(x,.33,z,.68,.4,.78,ink,.04);
    rod([x,y,z],[x,y+.09,z],.25,colors[n%4]);screw(x,y+.1,z,.15)
   }
   for(const n of wires){
    const z=pos(n)[2];
    m.tube([[-1.74,.6,z],[-1.39,.86,z],[-.87,1,z],[.87,1,z],[1.39,.86,z],[1.74,.6,z]],.065,colors[n])
   }
   m.freeze();return m
  }finally{m=old}
 }
 function add(point,name,help,n){
  const b=document.createElement('button');b.textContent=name;
  if(n!=null){
   b.dataset.pin=n;b.className='pin';b.style.setProperty('--wire','#'+colors[n%4]);
   b.setAttribute('aria-label',(n<4?'Controller ':'Sensor ')+name);
   b.onclick=e=>{if(e.detail===0)connect(n)}
  }else b.onclick=()=>say(help);
  pins.append(b);targets.push([point,b])
 }
 function setTargets(){
  targets=[];pins.replaceChildren();
  if(farm){
   const help=['Nutrient tank and probe. Use the two sliders to change the measurements.','The ESP32 checks the reply and compares temperature with your rule.','The relay controls the pump. A bright blue outlet means flow was detected.','The screen shows a copy of the readings. Amber means the commanded flow is missing.'];
   mesh.labels.forEach(({pos},i)=>add(pos,['Tank','ESP32','Pump','Display'][i],help[i]))
  }else{
   for(let n=0;n<8;n++)add(pos(n),names[n%4],wireTips[n%4],n);
   add([-3.26,.68,0],'ESP32','This controller has a simulated RS-485 interface and sensor supply. In TCP mode it also acts as the gateway.');
   add([3.21,.79,0],'Sensor','Device 1 answers at 9600 bit/s. Offset 0 is temperature, 1 is pH and 2 is voltage.')
  }
 }
 function camera(){
  const w=stage.clientWidth,h=stage.clientHeight;
  const a=yaw*rad,b=pitch*rad,right=[Math.cos(a),0,-Math.sin(a)],eye=[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)],up=cross(eye,right);
  const k=zoom*Math.min((w-26)/(farm?12:9.45),(h-14)/(farm?5.5:5.65));
  const project=p=>{const d=minus(p,mesh.center);return [w/2+dot(d,right)*k,h/2-dot(d,up)*k]};
  return {project,eye,up,right,scale:[2*k/w,2*k/h]}
 }
 function render(){
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h||!mesh)return;
  const r=Math.min(1.6,devicePixelRatio,1500/w);
  if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){canvas.width=Math.round(w*r);canvas.height=Math.round(h*r)}
  const view=camera();draw(mesh,view);
  for(const [pt,btn] of targets){
   const [x,y]=view.project(pt);btn.style.left=x+'px';btn.style.top=y+'px';
   if(btn.hasAttribute('data-pin')){
    const n=+btn.dataset.pin;
    btn.classList.toggle('wired',wires.includes(n%4));btn.setAttribute('aria-pressed',first===n)
   }
  }
 }
 function resetView(){yaw=farm?10:0;pitch=farm?29:62;zoom=1;render()}
 function update(state=system){
  system=state;mesh=farm?FarmModels(0,{k:2,on:state.valid,system}):hardware();
  if(!targets.length)setTargets();
  $('#count').textContent=wires.length+' / 4 wires';$('#undo').disabled=$('#clear').disabled=!wires.length;
  render()
 }
 function switchView(on){
  farm=on;first=null;targets=[];update();resetView();
  $('#switch').textContent=farm?'View wiring':'View farm';$('#switch').setAttribute('aria-pressed',farm);
  $('#tips').textContent=farm?'Select a device name to explore it. Drag to rotate, pinch or scroll to zoom. Choose View wiring to see how the sensor connects.':'Drag between matching terminals or tap each end. Tap a connected terminal to remove its wire. Drag empty space to rotate, pinch or scroll to zoom.';
  say(farm?'Select a component. Send a valid reading to update the display and pump.':'Connect each terminal to the same label on the other device.')
 }
 function set(next,msg){
  first=null;wires=next;change();say(msg||'Wiring updated. Send another request.')
 }
 function connect(n){
  if(first===null){
   if(wires.includes(n%4)){set(wires.filter(v=>v!==n%4),names[n%4]+' disconnected. Select its two ends to reconnect.');return}
   first=n;say(wireTips[n%4]+' Select '+names[n%4]+' on the other device.')
  }else{
   const start=first;first=null;
   if(n===start)say('Selection cancelled.');
   else if((start<4)===(n<4))say('Connect across the gap, from one device to the other.',true);
   else if(start%4!==n%4)say('Connection rejected. '+names[start%4]+' must go to '+names[start%4]+'. '+wireTips[start%4],true);
   else {set([...wires,n%4],names[n%4]+' connected. '+(wires.length===3?'All four connected. Send a request.':wireTips[n%4]));return}
  }
  render()
 }
 const pin=e=>e?.closest('[data-pin]')?.dataset.pin;
 const distance=()=>{const [a,b]=[...active.values()];return Math.hypot(a.x-b.x,a.y-b.y)||1};
 function hide(){line.setAttribute('x1',0);line.setAttribute('x2',0);line.setAttribute('y1',0);line.setAttribute('y2',0)}
 stage.onpointerdown=e=>{
  if(e.button!==0||e.target.closest('button:not(.pin)'))return;
  active.set(e.pointerId,{x:e.clientX,y:e.clientY});stage.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,yaw,pitch,n:pin(e.target),zoom};
  if(active.size>=2){drag.dist=distance();hide();first=null}
 };
 stage.onpointermove=e=>{
  if(!active.has(e.pointerId)||!drag)return;
  active.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(drag.dist){if(active.size>=2){zoom=clamp(drag.zoom*distance()/drag.dist,.62,2.6);render()}return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(drag.n!=null){
   const rect=stage.getBoundingClientRect();
   for(const [key,v] of Object.entries({x1:drag.x-rect.x,y1:drag.y-rect.y,x2:e.clientX-rect.x,y2:e.clientY-rect.y}))line.setAttribute(key,v)
  }else{yaw=drag.yaw+dx*.55;pitch=clamp(drag.pitch+dy*.46,-89,89);render()}
 };
 stage.onpointerup=e=>{
  const d=drag;active.delete(e.pointerId);hide();if(!active.size)drag=null;
  if(!d||d.dist||d.n==null)return;
  const end=pin(document.elementFromPoint(e.clientX,e.clientY));
  if(end==null){say('Drop the wire on a labeled terminal.',true);return}
  if(end!==d.n){first=+d.n;if(wires.includes(first%4)){first=null;say('That terminal is in use. Tap it to disconnect.',true);return}}
  connect(+end)
 };
 stage.onpointercancel=()=>{active.clear();drag=null;hide()};
 function magnify(f){zoom=clamp(zoom*f,.62,2.6);render()}
 stage.onwheel=e=>{e.preventDefault();magnify(e.deltaY<0?1.12:1/1.12)};
 $('#zoomIn').onclick=()=>magnify(1.18);$('#zoomOut').onclick=()=>magnify(1/1.18);$('#home').onclick=resetView;
 $('#switch').onclick=()=>switchView(!farm);
 $('#focus').onclick=()=>{
  const full=$('#scene').classList.toggle('full');
  $('#focus').textContent=full?'Exit full screen':'Full screen';$('#focus').setAttribute('aria-pressed',full)
 };
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#scene').classList.contains('full'))$('#focus').click();else{first=null;render()}}});
 $('#auto').onclick=()=>{if(farm)switchView(false);set([0,1,2,3],'V+ and 0V supply power. A and B carry the question and answer.')};
 $('#undo').onclick=()=>{if(farm)switchView(false);set(wires.slice(0,-1))};
 $('#clear').onclick=()=>{if(farm)switchView(false);set([],'Start with V+. Drag to the other V+ terminal.')};
 new ResizeObserver(render).observe(stage);
 function stop(){cancelAnimationFrame(frame);pulse.hidden=true}
 function signal(){
  stop();if(farm||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const t=performance.now();
  function step(now){
   if(farm||now-t>=1300){stop();return}
   const x=(1-Math.abs(1-(now-t)/650))*3.48-1.74;
   const [u,v]=camera().project([x,1,.57]);pulse.hidden=false;pulse.style.left=u+'px';pulse.style.top=v+'px';frame=requestAnimationFrame(step)
  }frame=requestAnimationFrame(step)
 }
 return {update,say,signal,stop,missing:()=>names.filter((v,i)=>!wires.includes(i)),reset(wired,showFarm){wires=wired?[0,1,2,3]:[];switchView(showFarm)}}
}
