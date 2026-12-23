'use strict';
(()=>{
// Titles, source pages, learning goal, actions, self-check and links to further practice.
const core=[
 ['IoT architecture','1','Trace a reading from the sensor to the cloud.',
  ['Select the temperature sensor, microcontroller, gateway and cloud in order. Say what each contributes.',
   'Choose <b>Via gateway</b> and press <b>Play flow</b>. Follow the reading across both networks.',
   'Switch to <b>Direct Wi-Fi</b>. Predict which device drops out, then replay the flow.'],
  'Where does the route change?', 'The gateway gathers local readings and forwards them. In the direct route, the Wi-Fi device can reach the cloud itself. Next, look at how the controller obtains the reading.',[6,3]],
 ['Sensor inputs','2, 6–8','Turn a physical measurement into a value the controller can read.',
  ['Select <b>4–20 mA</b>. Move temperature from 0 to 50 to 100 °C. Compare current with the voltage across 120 Ω.',
   'Switch to <b>0–10 V</b>. Read the protection note. Then compare a <b>Digital</b> state with a count of <b>Pulses</b>.',
   'Try <b>Serial bus</b> and poll each meter. Under <b>I²C</b>, press <b>Read SHT31</b> and identify the data and clock lines.'],
  'How does the controller get a usable input?', 'At 50 °C the current is 12 mA. Multiply 0.012 A by 120 Ω to get 1.44 V. A 10 V signal needs scaling and protection. A bus sensor instead sends digital data.',[5,0,1]],
 ['Actuator outputs','3, 6–7','Explain how a low-power command can control a larger load.',
  ['Choose <b>PWM fan</b>. Move the duty cycle from 25% to 75% and compare the on-time.',
   'Select <b>On / off</b> and switch the solenoid. Locate the driver between the controller and the load.',
   'Compare <b>0–10 V</b>, <b>4–20 mA</b> and <b>Modbus</b>. Identify how each carries a command.'],
  'Who supplies the load current?', 'The controller signals a suitable driver, which switches power from the load supply. Select protection for the actual load. PWM duty cycle alone cannot tell you the precise fan speed.',[2]],
 ['ESP32 & Arduino','4–8','Connect each line of the sketch to a visible hardware change.',
  ['Use <b>Step forward</b> to trace <code>setup()</code> once. Then trace two passes of <code>loop()</code>.',
   'Watch the LED while you press <b>Run</b>. Add the two delays to predict the full blink period.',
   'For extra practice, open the switch and LED sketch below. Run it, click the float switch, then change <code>== LOW</code> to <code>== HIGH</code> and run again.'],
  'Why does the blink take a full second?', 'The on and off intervals each last 500 ms. The PDF wiring text uses GPIO 4, while Listing 1 declares 13. The guided blink uses 4. Always match the sketch to the connection.',[6]],
 ['HTTP & HTTPS','3–4, 8–12','Follow a request and response, then check how the client identifies the server.',
  ['In <b>Write Field 1</b>, change the value and press <b>Send request</b>. Inspect the response body.',
   'Choose <b>Read latest</b>, request two results and compare the response with the write result.',
   'Tick <b>Compare verified TLS</b>. Identify the security check the experiment skips. All requests in this lesson stay local.'],
  'Does a successful response prove server identity?', 'A success status describes the request. The PDF’s experimental <code>setInsecure()</code> skips certificate verification. A deployment must verify the certificate and hostname and protect credentials.',[6]],
 ['MQTT messaging','4, 12–17','Predict which subscribers receive each published value.',
  ['Choose <b>Temperature</b>. Keep both subscribers selected and press <b>Publish</b>.',
   'Untick the PC for temperature only. Publish again, then switch to <b>Humidity</b> and publish.',
   'Find the topic and payload for each message. Tick <b>Compare verified TLS</b> to see what changes for deployment.'],
  'Why can the PC still receive humidity?', 'The broker checks subscriptions for each topic. The payload carries the reading. The PDF’s port 1883 experiment uses plaintext. Deploy with verified TLS and protected credentials.',[3]],
 ['IoT applications','17–19','Decide what must keep working during an Internet outage.',
  ['Choose <b>Fish pond</b> and set the connection to <b>Offline</b>. Change oxygen to <b>Low</b>.',
   'Compare the local controller with the remote dashboard, then restore <b>Online</b>.',
   'Choose <b>Compressed air</b> and try <b>Unusually high</b> demand. Repeat the outage and identify what still runs.'],
  'Can you explain the whole system?', 'Trace oxygen sensing, local decision, aerator command and remote reporting. The local controller can start aeration offline. Pressure regulation also stays local. High air demand is a clue to investigate, not proof of a leak.',[4,3]]
];
const ids=['rs485','modbus','opto','ignition','datacenter','proximity','network'];
const extras=[
 ['RS-485 wiring','7','Compare differential wiring with a single-ended signal.',
  ['Start with <b>One pair</b>. Follow A and B. Reverse the traffic direction.',
   'Enable <b>Equal noise</b>. Subtract B from A before and after. Inspect the twisted pair.',
   'Compare <b>Two pairs</b> with <b>RS-232</b>. Count the paths for each direction.'],
  'What can you infer from four wires?', 'Equal interference cancels in the difference in this ideal example. RS-485 can use one or two signal pairs. Check the device diagram to identify any other conductors.',[1]],
 ['Modbus polling','1, 4, 7','Follow a request to one meter on a shared bus.',
  ['Under <b>Normal reply</b>, select Meter 2 and <b>Send request</b>. Decide which meter should speak.',
   'Use <b>Show reply</b> and finish the transaction. Repeat for Meter 1.',
   'Compare <b>No reply</b> with <b>Collision</b>. Step through each fault.'],
  'What keeps a shared bus orderly?', 'Only the addressed meter should reply. Silence can cause a timeout. Simultaneous transmitters can corrupt a frame. RS-485 defines the electrical link and Modbus RTU defines the exchange.',[1]],
 ['Optocouplers','3, 7','Separate information transfer from the supply of load power.',
  ['Select <b>LED off</b> and separate the two sides of the cutaway.',
   'Select <b>LED on</b>. Trace the light from emitter to detector.',
   'Choose <b>Output unpowered</b>. Check which side still emits light.'],
  'What crosses the isolation barrier?', 'Light conveys the input state. The output circuit needs its own power to deliver current, and the load may still need a driver.',[2]],
 ['Ignition SCADA','1–2','Locate a stale reading between the field site, Gateway and display.',
  ['In <b>Connected</b>, raise the field temperature. Follow the PLC and Edge reading to the Gateway.',
   'Switch between <b>Perspective</b> and <b>Vision</b>. Compare the browser and desktop views.',
   'Compare <b>Client offline</b> with <b>Site link lost</b>. Change the temperature during each fault.'],
  'Where does fresh data stop?', 'An offline client loses its view while the Gateway can still collect data. A broken site link leaves the central reading stale even when the field controller sees the change.',[0,6]],
 ['Data-center automation','17–19','Trace backup power and distinguish alarms from remote monitoring.',
  ['Start at <b>Normal</b> and locate the battery bank, generator and server racks.',
   'Choose <b>Grid loss</b>, then <b>Generator ready</b>. Track which source supports the load.',
   'Compare <b>Cooling fault</b> with <b>Fire alert</b>. Switch the remote link offline and inspect local indications.'],
  'What bridges the generator start delay?', 'The battery-backed UPS supports the IT load in this model. Monitoring, cooling and fire protection have different functions. A remote dashboard cannot replace site protection.',[6]],
 ['Proximity sensors','2, 6','Predict whether the target material changes detection.',
  ['Select <b>Inductive</b> and compare metal with plastic.',
   'Keep plastic in position and switch to <b>Capacitive</b>.',
   'Remove the target, then restore it. Watch how the output changes.'],
  'Why does plastic change the comparison?', 'The inductive example responds to a metal target. The calibrated capacitive example also detects plastic at this distance. Material, distance and adjustment affect detection.',[1]],
 ['Network paths','1–4, 8–12','Separate local control from remote telemetry and building services.',
  ['Choose <b>Telemetry</b>. Trace the data route and compare the ESP32 and STM32 examples.',
   'Switch to <b>Building</b>. Identify where BACnet/IP and SNMP appear.',
   'Choose <b>Remote outage</b>. Inspect what remains available locally.'],
  'Do networked devices all serve the same purpose?', 'BACnet/IP supports building automation. SNMP supports network management. A remote outage can interrupt visualisation while local control continues.',[0,4]]
];
const doc=document,home=doc.getElementById('planHome'),link=doc.getElementById('planLink');
const host=home?-1:doc.getElementById('orbit')?1:0;
const groups=[core,extras],path=(g,n)=>g?'trainer.html#'+ids[n]:'class1.html#lesson-'+(n+1);
const mark=(g,n)=>g?ids[n]:'lesson-'+(n+1);
const num=n=>String(n+1).padStart(2,'0');
function build(){
 const list=[...doc.querySelectorAll('#nav button')],current=Math.max(0,list.findIndex(b=>b.hasAttribute('aria-current')));
 const passed=i=>!!list[i]?.querySelector('.done');
 const shell=home||doc.createElement('dialog');
 if(!home){
  shell.id='planDialog';shell.setAttribute('aria-labelledby','planTitle');doc.body.append(shell);
  shell.addEventListener('close',()=>shell.remove(),{once:true})
 }
 let group=host===1?1:0,n=current;
 const selected=[0,0];selected[group]=n;
 shell.innerHTML=`<div class="plan">
 <div class="pl-head"><div><small><a href="index.html">← All classes</a> &nbsp; / &nbsp; Class 1</small><h1 id="planTitle">Lesson plan</h1></div>
 <div class="pl-links"><a href="guide.html" target="_blank" rel="noopener">Notes &amp; sources ↗</a>${home?'':'<button class="pl-close" aria-label="Close lesson plan">×</button>'}</div></div>
 <p class="pl-intro"></p>
 <div class="pl-tabs"><button data-set="0">Core lessons <span>7</span></button><button data-set="1">Optional labs <span>7</span></button><span id="plScore"></span></div>
 <a class="class-next" href="class2.html">Class 2 · Connecting Modbus devices to IoT platforms →</a>
 <div class="pl-layout"><div><div id="plMenu" role="group" aria-label="Choose a topic"></div><select aria-label="Choose a topic" id="plSelect"></select></div>
 <article id="plTopic" aria-live="polite"></article></div>
 <details class="pl-help"><summary>How do the 3D controls and checks work?</summary>
 <p>Choose a label for an explanation. Click a 3D part to see it alone. Drag to orbit, pinch or scroll to zoom, and use Home to reset. Move the pointer or tap the background to show controls. Escape returns to the lesson.</p>
 <p>In <b>Wire pins</b>, choose a GPIO and device, then <b>Wire by hand</b>. Drag between board pins and terminals. Open <b>Code</b> to edit and run a local Arduino example. Escape hides the editor while it runs. Press C on the board to reopen it.</p>
 <p>Predict the result, try the steps, then answer the quick check below the model. Read the feedback and retry as needed. A correct answer marks that topic passed. Use <b>Next lesson</b> to continue and <b>Review progress</b> after the seventh PDF lesson.</p>
 <p>PDF lessons and optional trainer labs have separate scores. Keep each tab open to retain its checks. Reloading resets them. Open the plan from a lesson or lab to see that tab’s score. The questions on this page are for practice and do not change your score. The outline and page matrix explain where the material comes from.</p></details>
 </div>`;
 const $=s=>shell.querySelector(s);
 function render(){
  const trainer=group===1,data=groups[group],label=trainer?'lab':'lesson',here=group===host;
  const [title,pages,goal,steps,question,answer,related]=data[n];
  selected[group]=n;shell.querySelector('.plan').classList.toggle('pl-trainer',trainer);
  shell.querySelectorAll('[data-set]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.set)===group));
  $('.pl-intro').textContent=trainer?
   'Pick any lab to practise a topic from the trainer notes. Change one condition at a time, compare the results and try the lab’s own check. These labs are optional.':
   'Start with the room and fan in lesson 1. No hardware or coding experience is needed. Each lesson has three numbered demonstrations, a “Your turn” task and a quick check. Use Key words whenever a term is new.';
  $('#plScore').textContent=here?list.filter((_,i)=>passed(i)).length+' of 7 checks passed':trainer?'Optional practice':'Recommended order';
  $('#plMenu').innerHTML=data.map(([name],i)=>`<button data-unit="${i}" aria-pressed="${i===n}"><span>${num(i)}</span>${name}${here&&passed(i)?'<b aria-label="Passed">✓</b>':here&&i===current?'<b aria-label="Current topic">•</b>':''}</button>`).join('');
  $('#plSelect').innerHTML=data.map(([name],i)=>`<option value="${i}" ${i===n?'selected':''}>${num(i)} · ${name}${here&&passed(i)?' ✓':''}</option>`).join('');
  const verb=here&&n===current?'Resume':here&&passed(n)?'Revisit':'Open';
  $('#plTopic').innerHTML=`
   <div class="pl-origin"><span>${trainer?'Trainer addition':'PDF lesson'} ${num(n)}</span> ${trainer?'Related PDF':'PDF'} ${pages.length===1?'p.':'pp.'} ${pages}</div>
   <h2>${title}</h2><p class="pl-goal">${FirstSteps.description(group,n)[1]}</p>
   <p class="pl-next"><a target="_blank" rel="noopener" href="${StudyGuide.book(n+7*group)}">Read this chapter with worked examples ↗</a></p>
   <p class="pl-next"><b>After the three demonstrations</b> · ${goal}</p>
   <ol>${steps.map(s=>'<li>'+s+'</li>').join('')}</ol>
   <details class="pl-reveal"><summary>${question}</summary><p>${answer}</p></details>
   <div class="pl-actions"><a class="pl-go" href="${path(group,n)}" ${here?'data-resume':home?'':'target="_blank" rel="noopener"'}>${verb} ${label} ${n+1} →</a>
   <div class="pl-pager"><button aria-label="Previous topic" data-dir="-1" ${n===0?'disabled':''}>‹</button><span>${n+1} / 7</span><button aria-label="Next topic" data-dir="1" ${n===6?'disabled':''}>›</button></div></div>
   ${!trainer&&n===3?`<div class="pl-extra"><b>Extra practice</b><a href="class1.html#lesson-1/object-2/pin-8/manual" target="_blank" rel="noopener">Wire the SHT31 ↗</a><a href="class1.html#lesson-1/object-2/sketch" target="_blank" rel="noopener">Switch and LED sketch ↗</a></div>`:''}
   <div class="pl-extra"><b>${trainer?'Related PDF lessons':'Optional trainer labs'}</b>${related.map(i=>'<button data-related="'+i+'">'+groups[1-group][i][0]+' →</button>').join('')}</div>`;
 }
 function readHash(){
  const id=location.hash.slice(1);group=ids.includes(id)?1:0;
  n=group?ids.indexOf(id):/^lesson-[1-7]$/.test(id)?Number(id.slice(-1))-1:0;
  render()
 }
 function choose(g,i,focus){
  group=g;n=i;render();
  if(home)history.replaceState(null,'','#'+mark(g,i));
  if(focus)$(focus)?.focus({preventScroll:true})
 }
 $('#plSelect').onchange=e=>choose(group,+e.target.value);
 shell.onclick=e=>{
  const b=e.target.closest('button,a');
  if(!home&&(e.target===shell||b?.classList.contains('pl-close'))){shell.close();return}
  if(!b)return;
  const d=b.dataset;
  if('resume' in d&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
   e.preventDefault();shell.close();if(n!==current)list[n].click();return
  }
  if('set' in d)choose(+d.set,selected[+d.set]);
  if('unit' in d)choose(group,+d.unit,'[data-unit="'+d.unit+'"]');
  if('dir' in d)choose(group,n+Number(d.dir),'[data-dir="'+d.dir+'"]:enabled');
  if('related' in d){choose(1-group,+d.related);$('#plTopic').scrollIntoView({block:'nearest'})}
 };
 if(home){readHash();window.addEventListener('hashchange',readHash)}
 else{render();shell.showModal();shell.scrollTop=0}
}
if(home)build();
else{
 link.addEventListener('click',e=>{
  if(e.ctrlKey||e.shiftKey||e.metaKey)return;
  e.preventDefault();build()
 })
}
})();
