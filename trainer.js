'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const glyphs={
 pair:'M2 7c9 0 11 10 20 10M2 17C11 17 13 7 22 7M2 4v6m0 4v6m20-16v6m0 4v6',
 poll:'M4 7h16l-4-4m4 14H4l4 4M2 11h5m10 2h5',
 light:'M3 4v16M21 4v16M6 8l6 4-6 4ZM16 8v8M12 5l4-2M12 19l4 2',
 server:'M2 3h20v7H2zM2 14h20v7H2zM6 6h1m-1 11h1M11 6h7m-7 11h7',
 scada:'M3 3h18v14H3zM12 17v4m-5 0h10M6 12l4-4 3 3 5-5',
 signal:'M3 12h4l3-9 4 18 3-9h4',
 net:'M9 3h6v5H9z M2 16h6v5H2z M16 16h6v5h-6z M12 8v4M5 16v-4h14v4',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
 check:'M5 12l5 5 9-10', left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',close:'M6 6l12 12m-12 0L18 6',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',bulb:'M9 21h6M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4z'
};
const icon=(k,n=19)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[k]}"/></svg>`;
const labs=[
 {id:'rs485',name:'RS-485 wiring',glyph:'pair',model:wiring,angle:19,tilt:28,
 intro:'Compare signal pairs, change the direction and add equal interference to both wires.',
 modes:['One pair','Two pairs','RS-232'],start:{twist:true,reverse:false,noise:false},
 pages:'7',text:'The PDF describes a shared bus, noise resistance, the UART and an external RS-485 transceiver. The wiring variants and RS-232 comparison expand the trainer notes. Four conductors including A/B were mentioned. Their other functions remain uncertain. A second signal pair here is just one possible arrangement. Real installations may also require a reference, shielding, bias and termination. Follow the equipment documentation.',
 controls:s=>s.mode===2?'<span>One direction shown · point-to-point example</span>':check('twist','Twist pairs',s.twist)+check('noise','Equal noise (+0.5 V)',s.noise)+(s.mode===0?btn('reverse','Reverse direction'):''),
 explain:s=>{
  if(s.mode===2)return ['Single-ended signalling','In this RS-232 example, one signal is measured against a common reference. Compare that with the two conductors carrying a single differential signal in the RS-485 views.'];
  const a=s.noise?'2.5':'2.0',b=s.noise?'1.5':'1.0';
  return [(s.mode===1?'Full-duplex · two paths':'Half-duplex · '+(s.reverse?'Node 2 to 1':'Node 1 to 2'))+'  ·  '+a+' V − '+b+' V = 1.0 V',
   (s.mode===1?'One pair per direction allows simultaneous traffic. ':'Both directions share one pair, one driver at a time. ')+(s.noise?'Equal interference cancels in the difference. ':'These example voltages illustrate a single bit. ')+(s.twist?'Twisting helps equalise pickup.':'Untwisted wires may pick up unequal noise. The equal-noise switch is an idealisation.')]
 },
 question:['Four conductors are mentioned, including A/B. What can we infer?',['Always two signal pairs','Always two power wires','Check the device diagram'],2,'The unidentified wires could serve different purposes. A/B alone does not establish the rest of the wiring.']},
 {id:'modbus',name:'Modbus polling',glyph:'poll',model:polling,angle:14,tilt:26,
 intro:'Choose a meter and step through a Modbus RTU exchange on a shared RS-485 pair.',
 modes:['Normal reply','No reply','Collision'],start:{addr:2,phase:0,fault:0},
 pages:'1, 4, 7',text:'Figure 1 names Modbus RTU and page 7 separates electrical signalling from protocol rules. Polling, silence, timeouts and contention are trainer extensions. The controller and addressed device are historically called master and slave. The collision is an illustrative fault. A well-behaved unaddressed device stays silent.',
 controls:s=>select('addr','Address',['Meter 1','Meter 2'],s.addr-1)+btn('step',['Send request',s.mode===1?'Wait for timeout':s.mode===2?'Show contention':'Show reply','End transaction','Poll again'][s.phase],true)+btn('idle','Reset bus')+'<span>Step '+(s.phase+1)+' of 4</span>',
 explain:s=>[
 ['Bus idle','The controller owns the next request. Both meters listen. Select the address of the meter you want to read.'],
 ['Read request · meter '+s.addr,'The request travels down the shared pair. Both meters see the frame. Only meter '+s.addr+' should answer once the controller releases the line.'],
 [['Reply · meter '+s.addr+' returns '+(s.addr===1?'25.6':'27.1')+' °C','The addressed device drives the line back to the controller. The other meter remains silent.'],['Timeout · no valid reply','The response window expires. A timeout is missing information, never a zero reading. The controller may retry or move on.'],['Collision · conflicting transmitters','Two devices drive the shared pair at once. Their signals can conflict, corrupting the response. Verify unique addressing and driver timing.']][s.mode],
 ['Bus released',s.mode?'This example discards the failed reading. Start a fresh request or choose another meter.':'The exchange has ended. A new request can begin after the required quiet interval.']
 ][s.phase],
 question:['Meter 2 is addressed. What should meter 1 do?',['Stay silent','Reply immediately','Repeat the request'],0,'On this shared serial bus, only the addressed meter replies to this request.']},
 {id:'opto',name:'Optocouplers',glyph:'light',model:opto,angle:21,tilt:24,
 intro:'Inspect the cutaway. Change the input and output power to see what crosses the isolation barrier.',
 modes:['LED off','LED on','Output unpowered'],start:{mode:1,explode:false},
 pages:'3, 7',text:'The PDF discusses electrical isolation and protection. The LED–phototransistor example comes from the trainer notes. Light is shown in orange for visibility. The model omits package insulation, component values and detailed wiring. A load may still require a driver and protection.',
 controls:s=>check('explode','Separate the two sides',s.explode)+'<span>Cutaway · conceptual circuit</span>',
 explain:s=>[['LED dark · detector inactive','With no input current, the LED emits no light. In the simplified circuit the phototransistor remains off.'],['Light crosses the barrier','Input current lights the LED. Light activates the phototransistor, allowing current to flow in its separately powered circuit. No wire connects the two sides.'],['Light present · output supply off','The LED still emits light. With no output-side supply, this circuit cannot deliver useful load current. The optical signal carries information.']][s.mode],
 question:['What crosses the insulation in this optocoupler?',['A common ground wire','Light','The load current'],1,'The light conveys the input state while the two electrical circuits stay isolated.']},
 {id:'ignition',name:'Ignition SCADA',glyph:'scada',model:scada,angle:18,tilt:23,
 intro:'Follow a process value through a field site, a central Gateway and an operator display.',
 modes:['Connected','Site link lost','Client offline'],start:{vision:false,high:false},
 pages:'1–2',text:'The PDF names SCADA and draws a generic IoT gateway. Ignition products are trainer additions. This example uses one possible arrangement with an Edge installation at the field site. The screens and values are illustrative. Buffering and recovery depend on configuration.',
 controls:s=>select('vision','Display',['Perspective','Vision'],+s.vision)+check('high','Raise field temperature',s.high),
 explain:s=>{
  let val=s.high?'40 °C':'25 °C',name=s.vision?'Vision desktop client':'Perspective browser session';
  if(s.mode===1)return ['Field '+val+' · central reading stale','The field controller and Edge can still see the process. The central Gateway has no fresh value across the failed link. The orange chart represents stale data.'];
  if(s.mode===2)return ['Gateway receives '+val+' · screen offline','The Gateway still receives the field reading. Only this '+name+' is disconnected. Losing a display does not prove that collection stopped.'];
  return [val+' reaches the '+name,'A PLC reads the temperature. Here, Ignition Edge forwards it to the central Gateway, which supplies the display. '+(s.high?'The chart flags the simulated change.':'Switch the display to compare the two clients.')]
 },
 question:['Only the operator’s desktop client closes. What can keep receiving field data?',['The closed window','A disconnected screen','The central Gateway'],2,'Collection can continue on the Gateway independently of this client.']},
 {id:'datacenter',name:'Data center',title:'Data-center automation',glyph:'server',model:datacenter,angle:23,tilt:32,
 intro:'Switch operating conditions and inspect how power, cooling and alarm monitoring affect a server room.',
 modes:['Normal','Grid loss','Generator ready','Cooling fault','Fire alert'],start:{offline:false},
 pages:'17–19',text:'The PDF uses ponds and compressed air to show local control and remote monitoring. The data center, battery bank, generator, cooling, storage and fire-alarm examples come from the spoken notes. The term “storage” was unspecified. Equipment is grouped for learning, not laid out as a real facility. Transfer controls, protection and emergency procedures are outside this model.',
 controls:s=>check('offline','Remote link offline',s.offline)+'<span>Signal bars · '+(s.offline?'offline':'online')+'</span>',
 explain:s=>{
  let [title,note]=[['Grid supply · normal cooling','Grid power feeds this example site. A UPS keeps energy available in the battery bank. Cooling removes heat from the racks.'],['Battery bridge · generator pending','The grid supply is lost. In this example the UPS uses its batteries to keep the IT load powered for a limited time while standby generation becomes available.'],['Generator online · transfer complete','This scenario assumes the generator is stable and a transfer has succeeded. It now supplies the backed-up load. Batteries no longer carry that load alone.'],['Cooling fault · heat risk','Temperature can rise even when power is healthy. The model marks affected racks and cooling paths in amber.'],['Fire alarm reported','The supervisory system observes the panel status. Dedicated fire protection operates independently. This simulation has no fire-system controls.']][s.mode];
  return [title,note+(s.offline?' Remote readings are unavailable. Local systems continue.':' The dashboard receives status updates.')]
 },
 question:['During the example’s generator start delay, what supports the IT load?',['The cooling fans','The UPS battery bank','The dashboard'],1,'The battery-backed UPS bridges the gap until standby supply is ready and transferred.']},
 {id:'proximity',name:'Proximity sensors',glyph:'signal',model:proximity,angle:17,tilt:24,
 intro:'Change the target material and compare the two sensing principles at a fixed distance.',
 modes:['Inductive','Capacitive'],start:{material:0},
 pages:'2, 6',text:'The PDF names proximity switches and digital inputs. The trainer adds sensing principles. These examples assume suitable calibration and compatible targets. Real detection ranges vary. Industrial outputs require appropriate electrical interfacing.',
 controls:s=>select('material','Target',['Metal','Plastic','Remove target'],s.material),
 explain:s=>[(s.mode?s.material!==2:s.material===0)?'Detected · HIGH':'Clear · LOW',s.mode?'The sensor responds to a change in capacitance. In this example, either metal or plastic produces enough change to trigger detection.':'A nearby metal target affects the inductive sensor’s electromagnetic field. The plastic target does not trigger it.'],
 question:['Which example can detect the plastic target?',['Capacitive','Inductive','Neither'],0,'The capacitive sensor is calibrated to detect this target at the illustrated distance.']},
 {id:'network',name:'Network paths',glyph:'net',model:network,angle:16,tilt:25,
 intro:'Compare a telemetry route with building automation, then disconnect the remote application.',
 modes:['Telemetry','Building','Remote outage'],start:{stm:false},
 pages:'1–4, 8–12',text:'The PDF uses ESP32-S3 and ThingSpeak. STM32, ThingsBoard, BACnet/IP and SNMP are trainer additions. The possible KNX/CAN phrase remains unresolved. HTTP and MQTT are application-layer protocols. TCP provides an ordered, reliable byte stream. ICMP supports diagnostics and control. Excessive traffic can disrupt availability. Monitor anomalies and use appropriate defensive controls. The outage is a simple disconnected link with no traffic generation.',
 controls:s=>s.mode===1?'<span>Illustrative supervisory link</span>':select('stm','Board',['ESP32','STM32'],+s.stm),
 explain:s=>[['Local measurements → remote dashboard','A suitably interfaced board supplies data to a local gateway. The gateway can use verified HTTPS to reach ThingsBoard. A network protocol alone does not determine whether communication is local or remote.'],['BACnet/IP · building automation','Heating, ventilation and air conditioning equipment can report data over BACnet/IP. Separately, SNMP can monitor network devices. These protocols serve different purposes.'],['Remote view unavailable','The board and gateway can still communicate locally. The remote dashboard has no fresh data. A failed link does not identify the cause of an outage.']][s.mode],
 question:['Which protocol here supports building automation over IP?',['SNMP','BACnet/IP','ICMP'],1,'BACnet/IP supports building automation. SNMP is used for network management.']}
];
const canvas=$('#orbit'),pins=$('#pins'),draw=makeRenderer(canvas);
let index=0,lesson,state,yaw,pitch,zoom,marked=-1,labels=true,frame=0,spinFrame=0;
const answers=labs.map(()=>-1),states=labs.map(l=>({mode:0,...l.start}));
function check(k,name,on){return `<label><input type="checkbox" id="${k}" ${on?'checked':''}>${name}</label>`}
function btn(k,name,primary=false){return `<button id="${k}" class="${primary?'primary':''}">${name}</button>`}
function select(k,name,opts,which){return `<label>${name}<select id="${k}">${opts.map((v,j)=>`<option value="${j}" ${which===j?'selected':''}>${v}</option>`).join('')}</select></label>`}
function queue(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint()})}
function stopSpin(){
 if(!spinFrame)return;
 cancelAnimationFrame(spinFrame);spinFrame=0;$('#spin').textContent='Spin 360°'
}
$('#spin').onclick=()=>{
 if(spinFrame)return stopSpin();
 const start=performance.now(),a=yaw;
 function turn(t){
  const f=clamp((t-start)/12000,0,1);
  orbit(f===1?a:a+360*f,pitch,zoom,true);
  if(f<1)spinFrame=requestAnimationFrame(turn);else stopSpin()
 }
 $('#spin').textContent='Stop spin';spinFrame=requestAnimationFrame(turn)
};
function orbit(a,b,z=zoom,auto=false){
 if(!auto)stopSpin();
 yaw=a===360?360:((a%360)+360)%360;pitch=clamp(b,-90,90);zoom=clamp(z,.64,2.3);
 $('#angle').value=Math.round(yaw);$('#degrees').value=Math.round(yaw)+'°';
 $('#angle').setAttribute('aria-valuetext',Math.round(yaw)+' degrees');
 queue()
}
function reset(){orbit(lesson.angle,lesson.tilt,1)}
function paint(){
 const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1);
 if(!w||!h||!m)return;
 if(canvas.width!==Math.round(w*dpr))canvas.width=Math.round(w*dpr);
 if(canvas.height!==Math.round(h*dpr))canvas.height=Math.round(h*dpr);
 const a=yaw*rad,b=pitch*rad;
 const eye=[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)],right=[Math.cos(a),0,-Math.sin(a)],up=cross(eye,right);
 const span=v=>{
  let max=0;
  for(const p of m.hull)max=Math.max(max,Math.abs(dot(p,v)));
  return max
 };
 const small=w<610,margin=labels?(small?46:40):10;
 const scale=Math.min((w-30)/(2*span(right)),(h-2*margin)/(2*span(up)),w/(small?6:7.8))*zoom;
 draw(m,{eye,right,up,scale:[scale*2/w,scale*2/h]});
 pickCamera={eye,right,up,center:m.center,pixels:scale};
 const project=p=>{let d=minus(p,m.center);return [w/2+dot(d,right)*scale,h/2-dot(d,up)*scale]};
 pins.style.display=labels?'block':'none';
 if(!labels)return;
 const points=m.labels.map((item,i)=>{
  const tag=pins.querySelectorAll('button')[i],[x,y]=project(item.pos);
  return {x,y,i,tag,width:tag.offsetWidth+6,height:tag.offsetHeight}
 }).sort((p,q)=>p.x-q.x);
 let rows=[[],[]];
 for(let p of points){
  const bottom=index===4?(Math.cos(a)*Math.sign(b||1)>0?[1,4]:[0,2,3]).includes(p.i)
   :points.length===4?[1,3].includes(p.i):p.i===(index===0||index===2?2:1);
  rows[+bottom].push(p);
 }
 let svg='';
 for(let i=0;i<2;i++){
  const row=rows[i];let prev=4;
  for(let p of row){p.left=Math.max(prev,p.x-p.width/2);prev=p.left+p.width}
  if(prev>w-4&&row.reduce((sum,p)=>sum+p.width,0)>w-8){
   for(let p of row){p.tag.style.fontSize='10px';p.tag.style.paddingInline='3px';p.width=p.tag.offsetWidth+3}
  }
  let end=w-4;
  for(let p of row.reverse()){
   let pad=small?7:5,top=i?h-p.height-pad:pad;
   p.left=Math.min(p.left,end-p.width);end=p.left;
   if(p.left<0){top+=i?-32:32;p.left=5}
   let tx=p.left+p.width/2;
   p.tag.style.left=tx+'px';p.tag.style.top=top+'px';
   svg+=`<line x1="${tx}" y1="${top+p.height/2}" x2="${p.x}" y2="${p.y}"/><circle cx="${p.x}" cy="${p.y}" r="4" fill="#${m.labels[p.i].accent}"/>`
  }
 }
 $('.lead').innerHTML=svg
}
function explain(){
 const info=m.labels[marked], [heading,body]=info?[info.name,info.help]:lesson.explain(state);
 $('#result').innerHTML=`<div class="tile">${icon(lesson.glyph,25)}</div><div class="copy"><h2>${heading}</h2><p>${body}</p></div>`+(info?btn('back','Show scenario'):'');
 if(info)$('#back').onclick=()=>{marked=-1;explain()};
 $$('#pins button').forEach((b,i)=>b.setAttribute('aria-pressed',i===marked))
}
function build(controls=true){
 marked=-1;m=new Mesh();lesson.model(state);m.freeze();Studio.sync(m);
 pins.innerHTML='<svg class="lead" aria-hidden="true"></svg>'+m.labels.map((p,i)=>`<button class="pin" data-pin="${i}" style="--swatch:#${p.accent}"><i></i>${p.name}</button>`).join('');
 if(controls)$('#tools').innerHTML=lesson.controls(state);
 $$('#mode button').forEach((b,j)=>b.setAttribute('aria-pressed',j===state.mode));
 explain();queue()
}
function progress(){
 let count=answers.filter((a,i)=>a===labs[i].question[2]).length;
 $('#score').textContent=count+' of '+labs.length;$('progress').value=count;
 $('#nav').innerHTML=labs.map((l,i)=>`<button data-lab="${i}" ${index===i?'aria-current="step"':''}>${icon(l.glyph)}${l.name}${answers[i]===l.question[2]?'<i class="done">'+icon('check',13)+'</i>':'<i></i>'}</button>`).join('');
 const nav=$('#nav'),b=$('#nav [aria-current]');nav.scrollLeft=b.offsetLeft-nav.offsetLeft-(nav.clientWidth-b.offsetWidth)/2;
 $('#nextLab').innerHTML=index===labs.length-1?'Review labs':'Next lab '+icon('right',16)
}
function answer(i){
 answers[index]=i;const q=lesson.question,ok=q[2]===i;
 $$('.answers button').forEach((btn,j)=>{btn.className=i===j?(ok?'good':'bad'):'';btn.setAttribute('aria-pressed',i===j)});
 $('#checkStatus').textContent=ok?'Passed':'';
 $('#feedback').className=ok?'ok':'';$('#feedback').textContent=i<0?'':(ok?'Correct. ':'Try again. ')+q[3];
 progress()
}
function show(i){
 index=i;lesson=labs[i];state=states[i];labels=true;$('#showLabels').setAttribute('aria-pressed','true');
 $('#stage3').classList.toggle('largeScene',index===4);
 $('#ref').innerHTML='Related PDF '+(lesson.pages.length===1?'page ':'pages ')+`<a href="guide.html#page-${parseInt(lesson.pages)}" target="_blank" rel="noopener">${lesson.pages}</a>`;
 $('h1').textContent=lesson.title||lesson.name;$('#intro').textContent=lesson.intro;
 $('#counter').textContent=(i+1)+' / '+labs.length;$('#prev').disabled=!i;$('#next').disabled=i===labs.length-1;
 $('#mode').innerHTML=lesson.modes.map((t,j)=>`<button data-mode="${j}">${t}</button>`).join('');
 $('#context').open=false;$('#contextCopy').innerHTML='<p>'+lesson.text+'</p>';
 $('#question').textContent=lesson.question[0];$('.answers').innerHTML=lesson.question[1].map((text,j)=>`<button data-answer="${j}"><b>${'ABC'[j]}</b>${text}</button>`).join('');
 build();reset();FirstSteps.teach(true,i);answer(answers[i]);window.scrollTo(0,0)
}
function navigate(i){
 if(i===index)return;
 location.hash=labs[i].id
}
function fromHash(){show(Math.max(0,labs.findIndex(l=>location.hash==='#'+l.id)))}
window.addEventListener('hashchange',fromHash);
$('#nav').onclick=e=>{let el=e.target.closest('button');if(el)navigate(+el.dataset.lab)};
$('#next').onclick=()=>navigate(index+1);$('#prev').onclick=()=>navigate(index-1);
$('#nextLab').onclick=()=>{let missing=labs.findIndex((l,i)=>answers[i]!==l.question[2]);if(index===labs.length-1&&missing===index){$('#question').scrollIntoView({block:'center'});return}navigate(index===labs.length-1?Math.max(0,missing):index+1)};
$('.answers').onclick=e=>{let el=e.target.closest('button');if(el)answer(+el.dataset.answer)};
$('#mode').onclick=e=>{let el=e.target.closest('button');if(!el)return;state.mode=+el.dataset.mode;if(index===1){state.phase=0;state.fault=state.mode}if(index===0)state.reverse=false;build()};
$('#tools').onchange=e=>{
 const el=e.target,key=el.id;
 if(el.tagName==='SELECT')state[key]=key==='addr'?+el.value+1:key==='material'?+el.value:!!+el.value;
 else state[key]=el.checked;
 if(key==='addr'){state.phase=0;build();$('#addr').focus({preventScroll:true})}else if(key==='offline'){build();$('#offline').focus({preventScroll:true})}else build(false)
};
$('#tools').onclick=e=>{
 const el=e.target.closest('button');if(!el)return;
 if(el.id==='reverse')state.reverse=!state.reverse;
 if(el.id==='step')state.phase=state.phase===3?1:state.phase+1;
 if(el.id==='idle')state.phase=0;
 build();$('#'+el.id).focus({preventScroll:true})
};
pins.onclick=e=>{
 let b=e.target.closest('button');if(!b)return;let i=+b.dataset.pin;
 stopSpin();marked=marked===i?-1:i;explain();
};
$('#showLabels').onclick=()=>{labels=!labels;$('#showLabels').setAttribute('aria-pressed',labels);marked=-1;explain();queue()};
$('#angle').oninput=e=>orbit(+e.target.value,pitch);
for(let k of ['left','right','up','down','full','reset'])$('#'+k).innerHTML=icon(k,17);
$('#guide').innerHTML=icon('book',17)+'Notes &amp; outline';$('#guide').setAttribute('aria-label','Notes and outline');
$('#qLabel').innerHTML=icon('bulb')+'Trainer check';
function command(k){
 if(k==='reset')reset();
 else orbit(yaw+(k==='right'?15:k==='left'?-15:0),pitch+(k==='up'?10:k==='down'?-10:0),zoom*(k==='plus'?1.16:k==='minus'?1/1.16:1))
}
for(let k of ['left','right','up','down','reset','minus','plus'])$('#'+k).onclick=()=>command(k);
canvas.onkeydown=e=>{
 const k={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'plus','=':'plus','-':'minus',Home:'reset'}[e.key];
 if(k){e.preventDefault();command(k)}
};
let drag,pickCamera;
canvas.onpointerdown=e=>{stopSpin();drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(!canvas.hasPointerCapture(e.pointerId)||!drag)return;orbit(drag[2]+(e.clientX-drag[0])*.56,drag[3]+(e.clientY-drag[1])*.45)};
function expand(on){
 $('#stage3').classList.toggle('expanded',on);$('#full').innerHTML=icon(on?'close':'full',17);
 $('#full').title=on?'Close expanded view':'Expand 3D view';$('#full').setAttribute('aria-label',$('#full').title);
 for(const el of $$('header,aside,.origin,.title,#intro,#context,.quiz,footer'))el.inert=on;
 const stage=$('#stage3');
 if(on)stage.append($('#tools'),$('#result'));
 else stage.after($('#tools'),$('#result'));
 queue()
}
function sceneAction(id){
 const press=(title,key)=>[title,()=>$(key)?.click()];
 const modeCycle=title=>[title,()=>$$('#mode button')[(state.mode+1)%lesson.modes.length].click()];
 if(index===0&&state.mode!==2)return press('Twist or untwist','#twist');
 if(index===1)return press('Step transaction','#step');
 if(index===2)return modeCycle('Change LED power');
 if(index===3)return id===3?['Switch display',()=>{const el=$('#vision');el.value=state.vision?'0':'1';el.dispatchEvent(new Event('change',{bubbles:true}))}]:press('Change reading','#high');
 if(index===4)return ['Change site condition',()=>{let i=[1,2,3,3,4][id]||1;$$('#mode button')[state.mode===i?0:i].click()}];
 if(index===5)return modeCycle('Switch sensing principle');
 if(index===6&&id!==1)return modeCycle('Change network state')
}
$('#full').onclick=()=>{stopSpin();Studio.open(m,marked<0?[2,0,0,2,1,0,0][index]:marked,sceneAction)};
canvas.onpointerup=e=>{
 if(!drag||!pickCamera||Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>4)return;
 let r=canvas.getBoundingClientRect(),i=Studio.pick(m,pickCamera,(e.clientX-r.left-r.width/2)/pickCamera.pixels,(r.top+r.height/2-e.clientY)/pickCamera.pixels);
 if(i>=0)Studio.open(m,i,sceneAction)
};

new ResizeObserver(queue).observe($('#scene'));fromHash();
