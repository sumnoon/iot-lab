'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const paths = {
 arch:'M9 3h6v5H9z M2 16h6v5H2z M16 16h6v5h-6z M12 8v4M5 16v-4h14v4',
 wave:'M2 12h4l3-9 5 18 3-9h5',
 motor:'M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3 M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 web:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 radio:'M5 4a11 11 0 0 0 0 16M19 4a11 11 0 0 1 0 16 M8 7a7 7 0 0 0 0 10M16 7a7 7 0 0 1 0 10 M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 apps:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
 ext:'M7 17 18 6M7 6h11v11',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',next:'M4 12h16m-7-7 7 7-7 7',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
 cube:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10',
 wifi:'M2 8q10-8 20 0M5 12q7-6 14 0M8 16q4-4 8 0M12 20h.01',
 thermo:'M9 13V5a3 3 0 0 1 6 0v8a5 5 0 1 1-6 0M12 10v8m6-12h3m-3 4h2',
 cloud:'M6 19a5 5 0 0 1-.8-10A7 7 0 0 1 19 10a4.6 4.6 0 0 1-1 9z',
 play:'M6 4v16l13-8z',pause:'M8 5v14M16 5v14',close:'M6 6l12 12M18 6 6 18',check:'M5 12l5 5 9-10',
 quiz:'M7 5H4v17h16V5h-3M8 3h8v4H8zM8 14l3 3 5-6',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6M12 7h.01',
 shield:'M12 2Q8 5 3 5q0 13 9 17 9-4 9-17-5 0-9-3M8 12l3 3 5-6',
 warn:'M10 4Q12 1 14 4L22 19Q23 21 20 21H4Q1 21 2 19ZM12 9v5m0 3h.01'
};
function icon(key,size=19){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${key==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`}
const lessons=[
 ['Architecture','arch','IoT architecture','Follow a temperature reading from the sensor to the cloud. Select a device to explore its role.','1',architecture,
 'Which device collects data from local controllers and forwards it to the cloud?',
 ['Temperature sensor','IoT gateway','Cloud dashboard'],1,
 ['A sensor measures a physical quantity. Look for the bridge between networks.','The gateway gathers local readings and forwards them over the network. A Wi-Fi smart sensor can also connect directly.','The dashboard displays data after it reaches the cloud. Find the device between the controller and cloud.']],
 ['Sensors','wave','Sensor inputs','Change a measurement and watch how the electrical signal represents it.','2, 6–8',sensors,
 'A 12 mA signal crosses a 120 Ω resistor. What voltage does the controller measure?',
 ['1.44 V','2.40 V','12 V'],0,
 ['0.012 A × 120 Ω = 1.44 V. The signal is halfway between 4 and 20 mA.','That is the upper end, where 0.020 A × 120 Ω = 2.40 V.','Convert milliamps to amps before multiplying by resistance.']],
 ['Actuators','motor','Actuator outputs','An actuator turns a command into a physical action. Try switching a load or varying its power.','3, 6–7',actuators,
 'What should sit between an ESP32 output and a 24 V solenoid?',
 ['A direct wire','An input voltage divider','A suitable driver circuit'],2,
 ['The GPIO is a low-voltage logic pin. It cannot power this load directly.','A divider can scale an input voltage. The solenoid needs a power switching stage.','A rated driver switches the load supply. Add the protection and isolation the circuit requires.']],
 ['ESP32 & Arduino','chip','ESP32 & Arduino','Step through an Arduino sketch and watch a simulated LED respond to each instruction.','4–8',arduino,
 'How long does one complete blink cycle take in this sketch?',
 ['500 ms','1,000 ms','2,000 ms'],1,
 ['That covers just one state. Include both delays.','The LED spends 500 ms on and 500 ms off. setup() runs once and loop() repeats.','There are two 500 ms waits per loop. Count one ON interval and one OFF interval.']],
 ['HTTP & HTTPS','web','HTTP & HTTPS','HTTP pairs a client request with a server response. HTTPS adds TLS to protect the connection.','3–4, 8–12',http,
 'What must change before deploying the PDF’s HTTPS experiment?',
 ['Keep setInsecure()','Only check for HTTP 200','Verify the server certificate'],2,
 ['This disables server certificate verification. An encrypted connection alone cannot establish server identity.','A status code describes a response. It does not authenticate the server.','Verify the server certificate against a trusted CA and check the hostname. Keep Wi-Fi passwords and API keys private.']],
 ['MQTT','radio','MQTT messaging','Publish a message and see which subscribers the broker reaches. Try changing a subscription.','4, 12–17',mqtt,
 'Which part of a published message does the broker use to select subscribers?',
 ['Topic','Payload','Sensor value'],0,
 ['The broker matches the topic against subscriptions. The payload carries the actual data.','The payload contains the data. Look for the address that identifies the stream.','The reading is usually inside the payload. Routing depends on the message address.']],
 ['Applications','apps','IoT applications','Compare a fish pond and a compressor station. Disconnect the Internet to test what stays local.','17–19',applications,
 'Oxygen falls while the farm is offline. What should start the aerator?',
 ['The cloud dashboard','The local controller','A remote subscriber'],1,
 ['Remote monitoring is unavailable during an outage. Move critical decisions to the pond.','The local controller can act on the oxygen reading even when remote monitoring is unavailable.','A remote subscriber depends on a connection. The pond needs control on site.']]
];
let current=0,answers=lessons.map(()=>-1),timer;
const lab=$('#lab'),modal=$('#modal'),dialog=$('dialog'),supp=$('#supplement');
function stop(){clearInterval(timer);timer=null}
function progress(){
 const count=lessons.filter((l,i)=>answers[i]===l[8]).length;
 $('progress').value=count;$('#score').textContent=count+' of 7';
 $('#nav').innerHTML=lessons.map(([n,k],i)=>`<button data-i="${i}" ${i===current?'aria-current="step"':''}>${icon(k,21)}${n}${answers[i]===lessons[i][8]?`<i class="done" aria-label="Passed">${icon('check',13)}</i>`:'<i></i>'}</button>`).join('');
 $('#nav [aria-current]').scrollIntoView({block:'nearest',inline:'nearest'});
 $('#continue').innerHTML=(current===6?'Review progress':'Next lesson')+icon('next',17);
}
function answer(i){
 answers[current]=i;
 const l=lessons[current],ok=i===l[8];
 $$('.answers button').forEach((b,j)=>{b.className=i===j?(ok?'good':'bad'):'';b.setAttribute('aria-pressed',i===j)});
 $('#feedback').className=ok?'ok':'';
 $('#feedback').textContent=i<0?'':(ok?'Correct. ':'Try again. ')+l[9][i];
 $('#checkStatus').textContent=ok?'Passed':'';
 progress();
}
function show(i,focus=true){
 stop();current=i;pdfView.begin(i);const l=lessons[i];
 $('h1').textContent=l[2];$('#intro').textContent=l[3];$('#counter').textContent=(i+1)+' / 7';
 $('#prev').disabled=!i;$('#next').disabled=i===6;
 $('#pages').innerHTML=icon('book',17)+'PDF '+(i===0?'page ':'pages ')+l[4];
 $('#source').href='guide.html#page-'+parseInt(l[4]);
 $('#question').textContent=l[6];
 $('.answers').innerHTML=l[7].map((text,j)=>`<button data-choice="${j}"><b>${'ABC'[j]}</b>${text}</button>`).join('');
 supp.innerHTML='';lab.innerHTML='';l[5]();pdfView.mount();FirstSteps.teach(false,i);answer(answers[i]);
 const extras=[
  [['ignition','Ignition SCADA'],['network','Network paths']],
  [['rs485','RS-485 wiring'],['modbus','Modbus polling'],['proximity','Proximity sensors']],
  [['opto','Optocoupler cutaway']],
  [['network','ESP32 and STM32']],
  [['network','Local and remote networks']],
  [['ignition','Supervisory displays']],
  [['datacenter','Data center'],['ignition','Ignition SCADA']]
 ];
 supp.insertAdjacentHTML('beforeend','<div class="trainerLinks">'+icon('cube',18)+'<b>3D trainer labs</b>'+extras[i].map(([id,name])=>'<a target="_blank" rel="noopener" href="trainer.html#'+id+'">'+name+'</a>').join('')+'</div>');
 if(focus)$('h1').focus({preventScroll:true});
 window.scrollTo(0,0);
}
function openDialog(title,html){
 modal.innerHTML=`<div class="bar"><h2 id="dialogTitle">${title}</h2><button class="square" aria-label="Close" id="close">${icon('close')}</button></div>`+html;
 dialog.setAttribute('aria-labelledby','dialogTitle');$('#close').onclick=()=>dialog.close();dialog.showModal();
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
$('#nav').onclick=e=>{const b=e.target.closest('button');if(b&&+b.dataset.i!==current)show(+b.dataset.i)};
$('.answers').onclick=e=>{let b=e.target.closest('button');if(b)answer(+b.dataset.choice)};
$('#prev').onclick=()=>show(current-1);$('#next').onclick=()=>show(current+1);
$('#continue').onclick=()=>{
 if(current<6)return show(current+1);
 let todo=lessons.findIndex((l,i)=>answers[i]!==l[8]);
 openDialog(todo<0?'All seven checks passed':'Your progress',`<p>${$('#score').textContent} checks passed. ${todo<0?'You traced measurements, chose interfaces and kept critical control local.':'Return to any unfinished check to try again.'}</p><div class="controls"><button id="review" class="primary">${todo<0?'Revisit architecture':'Go to '+lessons[todo][0]}</button><button id="stay">Close</button></div>`);
 $('#review').onclick=()=>{dialog.close();show(Math.max(0,todo))};$('#stay').onclick=()=>dialog.close()
};
$('#guide').innerHTML=icon('book',17)+'Notes &amp; outline';$('#guide').setAttribute('aria-label','Notes and outline');
$('#restart').innerHTML=icon('reset',17)+'Restart lesson';$('#restart').setAttribute('aria-label','Restart lesson');
$('#restart').onclick=()=>{
 openDialog('Restart lesson?','<p>This clears all seven checks for this session.</p><div class="controls"><button id="cancel">Cancel</button><button class="primary" id="clear">Restart</button></div>');
 $('#cancel').onclick=()=>dialog.close();$('#clear').onclick=()=>{dialog.close();answers.fill(-1);show(0)}
};
$('#prev').innerHTML=icon('left');$('#next').innerHTML=icon('right');$('#qLabel').innerHTML=icon('quiz',20)+'Quick check';$('#source').innerHTML=icon('book',17)+'Page notes'+icon('ext',15);
function segments(labels,id='mode',active=0){
 return `<div class="segments" id="${id}">${labels.map((l,i)=>`<button aria-pressed="${active===i}" data-value="${i}">${l}</button>`).join('')}</div>`
}
function bind(fn,id='mode'){
 $('#'+id).onclick=e=>{let b=e.target.closest('button');if(!b)return;
 $$('#'+id+' button').forEach(t=>t.setAttribute('aria-pressed',t===b));fn(+b.dataset.value)}
}
function note(str,k='info'){return `<div class="extra">${icon(k,21)}<div>${str}</div></div>`}
function warning(str){return `<div class="warning">${icon('warn',21)}<p>${str}</p></div>`}
function more(title,str){return `<details><summary>${title}</summary>${str}</details>`}
const parts={
 sensor:['Temperature sensor','thermo','A sensor measures temperature. Its transmitter uses a small current to represent the reading. The sensor lesson shows how to read this signal.','Find the metal probe, the round display and the side connector. Only the sensing end needs to reach the measurement point.'],
 board:['Microcontroller','chip','A small computer converts the signal to a number. An interface called a transceiver lets it send that number along a pair of wires to the gateway.','Look for the metal radio module, the USB connector and the two rows of header pins. The pins carry logic and power. This simplified board does not show a pinout.'],
 gateway:['IoT gateway','arch','The gateway gathers local readings and forwards them. HTTP and MQTT are two sets of rules for sending messages. Lessons 5 and 6 show how to protect them.','The two network ports and antennas represent wired and wireless links. A gateway can connect local equipment to a wider network.'],
 cloud:['Cloud platform','cloud','The server stores the reading. A dashboard can plot temperature over time so an operator can spot changes.','The server stack represents storage and processing. The chart represents what an operator sees. The cloud is a symbol for remote computing.']
};
function viewer(key){
 let i=0;
 const choices=Object.keys(parts);
 openDialog('Hardware photo angles',`<div class="controls"><select aria-label="Model" id="model">${choices.map(k=>`<option value="${k}" ${key===k?'selected':''}>${parts[k][0]}</option>`).join('')}</select><span class="hint">Drag to rotate</span></div>
 <div class="viewer grid"><img id="spin" draggable="false"></div><div class="row"><button class="square" id="ccw" aria-label="Rotate left">${icon('left')}</button><input id="angle" aria-label="Rotation" type="range" min="0" max="23" value="0"><button class="square" id="cw" aria-label="Rotate right">${icon('right')}</button></div><p id="partInfo"></p>`);
 const img=$('#spin'),angle=$('#angle');
 function turn(n){i=(n+2400)%24;img.src='assets/'+key+i+'.png';angle.value=i;angle.setAttribute('aria-valuetext',i*15+' degrees')}
 function load(){key=$('#model').value;img.alt=parts[key][0];$('#partInfo').textContent=parts[key][3];turn(0)}
 let x,base;
 img.onpointerdown=e=>{x=e.clientX;base=i;img.setPointerCapture(e.pointerId)};
 img.onpointermove=e=>{if(img.hasPointerCapture(e.pointerId))turn(base+Math.round((e.clientX-x)/12))};
 $('#model').onchange=load;$('#ccw').onclick=()=>turn(i-1);$('#cw').onclick=()=>turn(i+1);angle.oninput=()=>turn(+angle.value);load()
}
function architecture(){
 let direct=0,index=0,keys;
 lab.innerHTML=`<div class="grid"><div class="bar">${segments([icon('arch',16)+'Via gateway',icon('wifi',16)+'Direct Wi-Fi'])}<button id="view">${icon('cube',17)}3D view</button></div><div class="route"></div></div><div class="detail"><div class="tile"></div><div class="copy" aria-live="polite"></div><button class="primary" id="play"></button></div>`;
 const play=$('#play');
 function update(){
  const key=keys[index],p=parts[key];pdfView.update({index,direct});
  let title=['Sense temperature','Process the signal','Forward the reading','Store and display'][Object.keys(parts).indexOf(key)],text=p[2];
  if(direct&&index===0)text='A smart sensor combines the sensing element with an ESP32. The reading stays inside the device until the ESP32 sends it.';
  if(direct&&index===1){title='Send over Wi-Fi';text='The ESP32 reads the sensor and connects to the cloud over Wi-Fi. This path skips the separate industrial gateway.'}
  $('.detail .tile').innerHTML=icon(p[1],25);$('.copy').innerHTML=`<h2>${title}</h2><p>${text}</p>`;
  $$('.device').forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
  $$('.link').forEach((b,i)=>b.classList.toggle('active',i===index));
  play.innerHTML=timer?icon('pause',16)+'Pause flow':index===keys.length-1?icon('reset',16)+'Replay flow':icon('play',16)+'Play flow';
 }
 function draw(v){
  stop();direct=v;index=0;keys=v?['sensor','board','cloud']:Object.keys(parts);
  const signals=v?['Internal','Wi-Fi']:['4–20 mA','RS-485','HTTP / MQTT'];
  $('.route').className='route'+(v?' short':'');
  $('.route').innerHTML=keys.map((k,i)=>`<button class="device"><span>${v&&i<2?['Sensor','ESP32'][i]:parts[k][0]}</span></button>`+(i<signals.length?`<div class="link"><span>${signals[i]}</span></div>`:'')).join('');
  $$('.device').forEach((b,i)=>b.onclick=()=>{stop();index=i;update()});update()
 }
 bind(draw);draw(0);
 supp.innerHTML=more('Trainer notes · Local networks and dashboards',trainer('A controller can poll local equipment with Modbus RTU. A gateway can then send readings to a remote dashboard over HTTPS. Protocol choice and network reach are separate decisions. HTTPS can also run locally.')+trainer('ThingsBoard can display device telemetry. The course examples use ThingSpeak.')+'<p><b>PDF, Figure 1.</b> Other paths include an energy meter on Modbus RTU, a PLC on Ethernet with Modbus TCP/IP, and a remote node using DNP3 via LoRa.</p>');
 $('#view').onclick=()=>{stop();update();viewer(keys[index])};
 play.onclick=()=>{
  if(timer)stop();else{
   if(index===keys.length-1)index=0;
   timer=setInterval(()=>{index++;if(index===keys.length-1)stop();update()},3500)
  } update()
 };
}
function trainer(str){return '<p><b class="trainer">Trainer note</b> '+str+'</p>'}
function graph(value,max,kind){
 const x=18+value/max*264,y=95-value/max*76;
 if(kind==='linear')return `<svg class="trace" viewBox="0 0 300 116" role="img" aria-label="Linear scale at ${value} percent"><path d="M18 10V95H289M18 57H282M150 19V95" stroke="#d4def2" fill="none"/><path d="M18 95L282 19H18Z" fill="#eaf2ff" opacity=".45"/><path d="M18 95L282 19" stroke="#215ada" stroke-width="3"/><path d="M18 ${y}H${x}V95" fill="none" stroke="#5081cb" stroke-dasharray="4 3"/><circle cx="${x}" cy="${y}" r="6" fill="#2259df" stroke="white" stroke-width="2"/><g font-size="11" text-anchor="middle" fill="#54657d"><text x="18" y="110">0%</text><text x="150" y="110">50%</text><text x="282" y="110">100%</text></g></svg>`;
 let n=kind==='pulse'?value:4,ratio=kind==='pulse'?.5:value/max;
 let d='M12 84';for(let i=0;i<n;i++)d+=' V26 h'+(276/n*ratio)+' V84 H'+(12+276*(i+1)/n);
 if(ratio===0||ratio===1)d='M12 '+(ratio?26:84)+'H288';
 return `<svg class="trace" viewBox="0 0 300 112" aria-label="Digital waveform" role="img"><path d="M12 26H288M12 84H288" stroke="#d4def2"/><path d="${d}" fill="none" stroke="#2259df" stroke-width="3"/><g font-size="11" fill="#54657d"><text x="12" y="16">HIGH</text><text x="12" y="103">LOW</text><text x="288" text-anchor="end" y="103">${kind==='pulse'?'1 second':'Time →'}</text></g></svg>`
}
function sensors(){
 lab.innerHTML=`<div class="grid"><div class="bar">${segments(['4–20 mA','0–10 V','Digital','Pulses','Serial bus','I²C'])}</div><div class="stage" id="demo"></div></div><div id="explain"></div>`;
 const data=[
 ['Temperature','°C','4–20 mA current loop','The transmitter maps 0–100 °C onto 4–20 mA. A 120 Ω resistor converts that current to a voltage using V = IR.','Use suitable input protection and consider isolation. The resistor alone does not protect against faults.'],
 ['Pressure','bar','0–10 V pressure transmitter','Every volt represents 10 bar over this 0–100 bar range. The voltage shown is at the transmitter.','Never apply 10 V directly to the ESP32. Scale and protect the input before the analogue-to-digital converter (ADC).'],
 ['Switch','','Two digital states','A proximity, limit or float switch reports one of two states. This example maps detection to HIGH.','A 24 V PNP or NPN sensor needs a compatible input interface before a low-voltage GPIO.'],
 ['Pulse rate','Hz','Flow meter','A receiver counts pulses in a time window. In this one-second illustration, six pulses mean 6 Hz. A calibration factor would convert that rate to flow.','Match the pulse voltage and timing to the receiver. The example rate is illustrative.']
 ];
 function draw(i){
  let box=$('#demo'),ex=$('#explain');
  if(i===5){
   pdfView.update({i});
   box.innerHTML='<div class="split"><div class="meter"><div class="row"><button id="sample">Read SHT31</button><span id="shtData" role="status">Ready at 0x44</span></div><pre>Wire.begin(8, 9);\nsensor.begin(0x44);</pre></div><div class="copy"><h2>Two shared lines</h2><p>SDA carries data and SCL carries the clock. The address identifies which sensor should respond. The class example uses an SHT31 library to read both measurements.</p></div></div>';
   let sample=0;
   $('#sample').onclick=()=>{sample++;$('#shtData').textContent=[25.6,26.1,25.8][(sample-1)%3]+' °C · '+[60,61,62][(sample-1)%3]+'% RH';pdfView.update({i,sample})};
   ex.innerHTML=note('<h3>Board-level interface</h3><p>The sample readings are simulated. SDA and SCL illustrate communication only. Power and ground are omitted.</p>','chip');return
  }
  if(i===4){
   pdfView.update({i});
   box.innerHTML=`<div class="diagram"><div class="endpoint"><img alt="" src="assets/gateway.png">Controller</div><div class="line">RS-485 pair${arrow()}<small>Modbus RTU</small></div><div class="endpoint"><img alt="" src="assets/sensor.png">Meter 1 or 2</div></div>
   <div class="meter"><div class="row"><b class="trainer">Trainer note</b><button id="poll1">Poll meter 1</button><button id="poll2">Poll meter 2</button></div><div id="log" role="status">Choose one address. Only the addressed meter should reply.</div></div>`;
   let busy=false;
   [1,2].forEach(id=>$('#poll'+id).onclick=()=>{
    if(busy)return;busy=true;$('#poll1').disabled=$('#poll2').disabled=true;$('#log').textContent='Request to meter '+id+' • Other meter silent';
    setTimeout(()=>{if(!box.contains(logNode))return;logNode.textContent='Meter '+id+' replies • '+(id===1?'25.6 °C':'27.1 °C')+' • Bus free';busy=false;$('#poll1').disabled=$('#poll2').disabled=false},650)
   });
   const logNode=$('#log');
   ex.innerHTML=note('<h3>Electrical signalling and message rules</h3><p>RS-485 defines the electrical interface. An ESP32 needs a UART serial port and an external transceiver. Modbus RTU defines how devices exchange data.</p>'+trainer('In serial Modbus polling, one controller (historically “master”) queries one addressed device (“slave”) at a time. Competing transmitters on a shared pair can corrupt data.'),'radio');return
  }
  let [label,unit,title,description,safe]=data[i],max=[100,100,1,10][i];
  box.innerHTML=`<div class="split"><div class="meter"><div class="readout"><label for="level">${label}</label><strong id="val"></strong></div><div id="graph"></div><input type="range" min="${i===3?1:0}" max="${max}" value="${[50,50,1,6][i]}" id="level"><code aria-live="polite" id="math"></code></div><div class="copy"><h2>${title}</h2><p>${description}</p><div class="output" id="signal"></div></div></div>`;
  ex.innerHTML=note('<h3>Input protection</h3><p>'+safe+'</p>','shield');
  function change(){
   let v=+$('#level').value,a=4+v*.16;pdfView.update({i,v});
   $('#graph').innerHTML=graph(v,max,['linear','linear','digital','pulse'][i]);
   $('#val').textContent=i===2?(v?'Detected':'Clear'):v+' '+unit;
   $('#math').textContent=[a.toFixed(2)+' mA × 120 Ω ÷ 1000 = '+(a*.12).toFixed(2)+' V',(v/10).toFixed(1)+' V × 10 bar/V = '+v+' bar','digitalRead(4) → '+v,v+' pulses ÷ 1 s = '+v+' Hz'][i];
   $('#signal').textContent=['ADC input • '+(a*.12).toFixed(2)+' V','Sensor output • '+(v/10).toFixed(1)+' V',v?'HIGH • 1':'LOW • 0',v+' pulses per second'][i]
  }
  $('#level').oninput=change;change()
 }
 bind(draw);draw(0);
 supp.innerHTML=more('Trainer notes · Proximity sensors, serial ports and interference',trainer('Inductive proximity sensors detect metal. Capacitive sensors respond to capacitance changes and can also sense nonmetals. Either principle can produce a digital switch output.')+trainer('RS-232 is typically single-ended and point-to-point. RS-485 receivers read the difference between two lines. Twisting the pair helps both wires pick up similar interference, which a differential receiver can reject.')+trainer('A common half-duplex link shares one A/B pair. A four-wire full-duplex arrangement uses two signal pairs. The note mentioned four wires including A/B. The other two roles are unknown. Check the device diagram.'))+
 more('PDF · Board buses and industrial Ethernet','<p>A bus lets devices share a communication path. I²C uses one line for data (SDA) and a second to keep time (SCL). Each chip has an address, like a house number. SPI is another way to connect nearby chips, usually with a separate selection signal for each device. Arduino provides ready-made tools called libraries, including Wire.h and SPI.h.</p><p>Ethernet is a common way to link machines on a wired network. The following names describe different communication needs. Modbus TCP lets a controller request meter readings. EtherCAT supports precisely timed motion. PROFINET links industrial equipment. OPC UA helps machines exchange values with descriptions of what those values mean.</p><p>IEC 61850 is a family of standards used in electricity substations. In one exchange a client asks a server for data (MMS). In another a device sends an urgent event to interested devices (GOOSE).</p>')
}
function actuators(){
 lab.innerHTML=`<div class="grid"><div class="bar">${segments(['PWM fan','On / off','0–10 V','4–20 mA','Modbus'])}</div><div id="demo" class="stage"></div></div>`+
 note('<h3>Protect the controller</h3><p>Use a suitable transistor, MOSFET or relay driver for external loads. Industrial analogue commands need compatible output circuits. Isolation helps separate sensitive logic from higher voltages and electrical noise.</p>'+trainer('An optocoupler sends a signal across an isolation barrier using light. A separate power stage may still be needed.'),'shield');
 function draw(i){
  let binary=i===1||i===4;
  $('#demo').innerHTML=`<div class="split"><div class="meter"><div class="readout"><label for="level">${['Duty cycle','Solenoid switch','Drive reference','Valve command','Drive command'][i]}</label><strong id="val"></strong></div><div id="graph"></div><input type="range" id="level" min="0" max="${binary?1:100}" value="${binary?1:50}"><code id="math"></code></div><div class="copy"><h2>${['Pulse-width modulation','Switched output','Variable frequency drive','Proportional valve','Network command'][i]}</h2><p>${['Pulse width sets the fraction of time the driver is on. A larger duty cycle delivers more average power. Actual fan speed depends on the load.','The GPIO commands a driver. The driver switches the load supply to energise a solenoid valve.','The analogue output stage supplies a speed reference to a VFD. Its configured range determines the actual motor speed.','In this example, the output circuit converts a position command into 4–20 mA for the actuator.','A smart drive can receive commands and return status over Modbus RTU or TCP. This illustration assumes a successful reply.'][i]}</p><div class="output" role="status" id="result"></div></div></div>`;
  function change(){
   let v=+$('#level').value;pdfView.update({i,v});
   $('#val').textContent=binary?(v?'On':'Off'):v+'%';
   $('#math').textContent=['GPIO → driver → fan','GPIO → driver → solenoid','Output stage → VFD','Output stage → valve','Controller ⇄ smart drive'][i];
   $('#graph').innerHTML=i===4?`<div class="line">Send ${v?'RUN':'STOP'}${arrow()}Receive ${v?'RUNNING':'STOPPED'}</div>`:graph(v,binary?1:100,i>1?'linear':'pwm');
   $('#result').textContent=[v+'% on, '+(100-v)+'% off',v?'Coil energised':'Coil de-energised',(v/10).toFixed(1)+' V reference',(4+v*.16).toFixed(2)+' mA reference',v?'Running':'Stopped'][i]
  }
  $('#level').oninput=change;change()
 }
 bind(draw);draw(0)
}
function arduino(){
 lab.innerHTML=`<div class="grid stage split"><div class="illustration"><div class="lamp"><span class="led"></span><span id="state"></span></div><button id="board">${icon('cube')}Board photo angles</button></div><div><pre id="code"></pre><div class="row" style="margin-top:14px"><button class="primary" id="step">Step forward ${icon('next',16)}</button><button id="run">Run</button><button id="reset" class="square" aria-label="Reset sketch">${icon('reset',17)}</button></div></div></div><div class="detail"><div class="tile">${icon('chip',25)}</div><div class="copy" aria-live="polite"></div></div>`;
 lab.insertAdjacentHTML('beforeend',StudyGuide.demos());
 const lines=['const int ledPin = 4;','void setup() {','  pinMode(ledPin, OUTPUT);','}','void loop() {','  digitalWrite(ledPin, HIGH);','  delay(500);','  digitalWrite(ledPin, LOW);','  delay(500);','}'];
 let pos=0;const steps=[0,2,5,6,7,8],msgs=['The example uses GPIO 4. Step through setup() once, then watch loop() repeat.','pinMode configures GPIO 4 as a digital output once after startup.','HIGH lights the external LED.','The output stays HIGH for 500 milliseconds.','LOW turns the LED off.','The LED stays off for 500 milliseconds. The next instruction returns to the start of loop().'];
 function paint(){
  let on=pos===2||pos===3;pdfView.update({on,pos});
  $('#code').innerHTML=lines.map((l,i)=>'<span class="'+(steps[pos]===i?'lit':'')+'">'+l+'</span>').join('');
  $('.led').classList.toggle('on',on);$('#state').textContent='LED '+(on?'on':'off');
  $('#run').textContent=timer?'Pause':'Run';
  $('.copy').innerHTML='<h2>'+(pos===0?'Pin selection':pos===1?'setup() runs once':'loop() repeats')+'</h2><p>'+msgs[pos]+'</p>'
 }
 $('#step').onclick=()=>{stop();pos=pos===5?2:pos+1;paint()};
 $('#reset').onclick=()=>{stop();pos=0;paint()};
 $('#run').onclick=()=>{
  if(timer){stop();paint();return}
  function tick(){pos=pos===3||pos===2?5:3;paint()}
  timer=setInterval(tick,500);tick()
 };
 $('#board').onclick=()=>{stop();paint();viewer('board')};paint();
 supp.innerHTML=warning('<b>PDF discrepancy on pages 5–6.</b> The wiring and explanation say GPIO 4, but Listing 1 declares <code>ledPin = 13</code>. This model uses GPIO 4 throughout. Match code to the wired pin. The PDF describes a 220–330 Ω series resistor and LED cathode to GND.')+
 more('Board selection, serial output and the SHT31','<p>For the generic ESP32-S3, the notes on page 5 specify the Espressif board package, ESP32S3 Dev Module and the correct USB port. The board package tells the programming tools which hardware they are working with. The USB port identifies the connection to the board. You do not need either to run the local simulation. The PDF examples are separate sketches. GPIO 4 also appears as an input in later examples.</p><p><code>Serial.begin(115200)</code> sets the signalling rate for the serial connection. For a physical UART, the sender and receiver must agree on that rate. <code>Serial.println()</code> prints a line to the serial monitor. The SHT31 example uses <code>Wire.begin(8, 9)</code> for SDA and SCL and address <code>0x44</code> to read temperature and humidity.</p>'+trainer('STM32 is another microcontroller family. Board pins and peripheral support vary. The PDF examples target ESP32-S3.'))
}
function arrow(reverse=false){return `<svg viewBox="0 0 210 20" preserveAspectRatio="none" aria-hidden="true"><path transform="${reverse?'translate(210 0) scale(-1 1)':''}" d="M2 10H205M196 3l9 7-9 7" stroke="#326be7" stroke-width="2" fill="none"/></svg>`}
function end(img,name){return '<div class="endpoint"><img src="assets/'+img+'.png" alt="">'+name+'</div>'}
function http(){
 let items=[24.8,25],mode=0;
 lab.innerHTML=`<div class="grid"><div class="bar">${segments(['Write Field 1','Read latest'])}<span class="hint">Offline simulation</span></div><div class="stage"><div class="diagram">${end('board','ESP32-S3')}<div class="line">GET request${arrow()}${arrow(true)}HTTP response</div>${end('cloud','ThingSpeak')}</div>
 <div class="packet" id="url"></div><div class="controls"><div class="flex" id="params"></div><button class="primary" id="send">Send request</button></div>
 <pre style="margin-top:16px" id="response" role="status"></pre></div></div>`+
 note('<h3>Read the response body</h3><p>HTTP 200 means the server handled the request. Check the body for an entry ID after a write or JSON data after a read. Try writing a value, then reading the latest two entries.</p>','web');
 function url(){
  let v=$('#param').value;pdfView.update({mode,entries:items.length,secure:!!$('#verified')?.checked});
  $('#url').innerHTML='<code>https://telemetry.example<wbr><b>'+(mode?'/channels/EXAMPLE_CHANNEL/fields/1.json':'/update')+'</b><wbr>?demo=true<wbr>&amp;'+(mode?'results=':'field1=')+v+'</code>';
  if(!mode)$('#chosen').textContent=v;
  $('#response').textContent='Waiting for a simulated request…'
 }
 function draw(i){
  mode=i;
  $('#params').innerHTML=mode?'<label for="param">Results</label><select id="param"><option>1</option><option>2</option></select>':'<label for="param">Field 1</label><input type="range" id="param" min="0" max="50" step="0.1" value="25.6"><strong id="chosen"></strong>';
  $('#param').oninput=url;url()
 }
 $('#send').onclick=()=>{
  let v=+$('#param').value;
  if(!mode)items.push(v);pdfView.update({mode,entries:items.length,sent:true,secure:!!$('#verified')?.checked});
  let body=mode?JSON.stringify({feeds:items.slice(-v).map(field1=>({field1:String(field1)}))}):String(items.length);
  $('#response').textContent='HTTP 200 OK   •   '+(mode?'JSON (simplified)':'Entry ID')+'\n'+body
 };
 bind(draw);draw(0);
 supp.innerHTML=warning('<b>Experiment only.</b> The PDF uses <code>client.setInsecure()</code>. TLS still encrypts the link, but the client skips server certificate verification. <b>For deployment</b>, verify the server certificate and hostname, protect keys and keep credentials private.')+
 more('Inside the request · PDF and trainer notes','<p>The displayed address is illustrative. It starts with HTTPS, followed by a computer name (the host) and a path that chooses an operation. A question mark starts the list of extra values and &amp; separates them. In the PDF, Wi-Fi connects the board to a network. DNS looks up the network address for the host. The sketch tests a TCP connection to port 443, the usual service number for HTTPS, and writes and reads every 20 seconds. The simulation uses sample readings on demand.</p>'+trainer('The application layer describes how programs talk to each other. HTTP and MQTT are two examples. The example uses TCP underneath for an ordered, reliable byte stream. A successful TCP connection alone says nothing about certificate validity. The spoken TCP phrase was uncertain.')+trainer('ICMP supports network control and diagnostics. Excessive echo traffic can disrupt availability. Monitor anomalies and use appropriate defensive rate limits. There is no traffic generator here.'))
}
function mqtt(){
 lab.innerHTML=`<div class="grid"><div class="bar">${segments(['Temperature','Humidity'])}<span class="hint">Offline simulation</span></div><div class="stage">
 <div class="diagram">${end('board','Publisher')}<div class="line">Publish${arrow()}</div><div class="endpoint"><div class="tile">${icon('radio',35)}</div>Broker</div><div class="line">Forward${arrow()}</div><div class="checks"><label><input type="checkbox" id="sub0" checked> Cloud server</label><label><input type="checkbox" id="sub1" checked> Monitoring PC</label></div></div>
 <div class="packet" id="message"></div><div class="controls"><span class="hint">Tick subscribers for this topic.</span><button id="publish" class="primary">${icon('radio')}Publish</button></div><div class="output" id="delivered" role="status"></div></div></div>`+
 note('<h3>Match the topic, deliver the payload</h3><p>The topic names a stream. The payload holds a value, text, JSON or binary data. Subscriptions are independent for each stream. Untick the PC for temperature and publish to both topics in turn.</p>','radio');
 let idx=0,subs=[[true,true],[true,true]],count=0;
 const devices=['Cloud server','Monitoring PC'],topics=['factory/temperature','factory/humidity'];
 function state(i){
  idx=i;pdfView.update({idx,subs:subs[idx].slice(),secure:!!$('#verified')?.checked});$('#message').innerHTML='Topic &nbsp; <code>'+topics[i]+'</code> &nbsp; · &nbsp; Payload &nbsp; <code><b>'+(i?60:25.6)+'</b></code>';
  $$('.checks input').forEach((b,j)=>{b.checked=subs[i][j];b.parentNode.classList.remove('received')});
  $('#delivered').textContent='Ready to publish'
 }
 $$('.checks input').forEach((b,j)=>b.onchange=()=>{subs[idx][j]=b.checked;state(idx)});
 $('#publish').onclick=()=>{
  pdfView.update({idx,subs:subs[idx].slice(),sent:true,secure:!!$('#verified')?.checked});const who=devices.filter((d,j)=>subs[idx][j]);count++;
  $$('.checks input').forEach((b,j)=>b.parentNode.classList.toggle('received',subs[idx][j]));
  $('#delivered').textContent='Message '+count+' • '+(who.length?'Received by '+who.join(' and '):'No matching subscribers')
 };
 bind(state);state(0);
 supp.innerHTML=warning('<b>Experiment only.</b> The PDF uses unencrypted MQTT on port 1883. Login credentials alone do not encrypt traffic. <b>For deployment</b>, use TLS with certificate and hostname verification and keep credentials private.')+
 more('ThingSpeak · Publish Field 1 and receive Field 2','<p>ThingSpeak defines its own topics. The ESP32 publishes <code>field1=25.6</code> to <code>channels/EXAMPLE_CHANNEL/publish</code> and subscribes to <code>channels/EXAMPLE_CHANNEL/subscribe/fields/field2</code>. An authorised device can update Field 2.</p><p>In the class sketch, <code>mqtt.loop()</code> maintains communication. A callback is a function that runs when something happens. Here it prints the data when a message arrives. The counter advances every second and publishes every 55 seconds. The sketch checks Wi-Fi and broker connectivity.</p><div class="row"><button id="advance">Advance 55 s</button><button id="receive">Simulate Field 2 update</button></div><p id="serial" role="status">Serial Monitor • 115200 baud</p>');
 let clock=0;$('#advance').onclick=()=>{$('#serial').textContent='Published • field1='+(clock+=55)};$('#receive').onclick=()=>$('#serial').textContent='Received • 25'
}
function applications(){
 let plant=false,online=true,alarm=false;
 lab.innerHTML=`<div class="grid"><div class="bar">${segments(['Fish pond','Compressed air'])}</div><div class="stage split"><figure class="photo"><img id="site" alt=""><figcaption></figcaption></figure><div class="meter"><div><h3 id="condition"></h3><div id="event"></div></div><div><h3>Internet connection</h3>${segments(['Online','Offline'],'network')}</div></div></div></div><div class="results" aria-live="polite"><div><h3>Local controller</h3><p id="local"></p></div><div><h3>Remote dashboard</h3><p id="remote"></p></div></div><div id="measures"></div>`;
 function update(){
  pdfView.update({plant,online,alarm});$('#local').textContent=plant?'Pressure regulation continues on site.':alarm?'Oxygen is below the set point. The controller starts the aerator.':'Oxygen is above the set point. The aerator stays off in this model.';
  $('#remote').textContent=!online?'Offline. No fresh readings or live remote alerts.':plant?(alarm?'Unusual air demand. Check for leaks or changed production.':'Air demand is typical. Compare pressure and energy across stations.'):alarm?'Low oxygen alert. Aerator command sent locally.':'Oxygen readings reach the farm dashboard.';
 }
 function draw(i){
  plant=!!i;alarm=false;
  $('#site').src='assets/'+(plant?'plant':'pond')+'.svg';$('#site').alt=plant?'Industrial compressor station':'Pond aerators';
  $('figcaption').textContent=plant?'Illustration · Compressor station':'Illustration · Mechanical aeration';
  $('#condition').textContent=plant?'Air demand':'Dissolved oxygen';
  $('#event').innerHTML=segments(plant?['Typical','Unusually high']:['Above set point','Low'],'eventMode');
  bind(j=>{alarm=!!j;update()},'eventMode');
  $('#measures').innerHTML=note(plant?'<h3>Find a change in demand</h3><p>Track pressure, flow, temperature, dew point, energy and equipment status. A gateway gathers readings via 4–20 mA, RS-485 with Modbus RTU or Ethernet. High flow can suggest leakage, but other causes are possible.</p>':'<h3>Watch the pond at night</h3><p>Dissolved oxygen can fall quickly at night. Track ammonia, pH, temperature, salinity and aerator status too. A command alone cannot prove the equipment is running.</p>','wave');update()
 }
 bind(draw);bind(i=>{online=!i;update()},'network');draw(0);
 supp.innerHTML=more('Trainer notes · Data centres, buildings and SCADA',trainer('A data centre might monitor battery banks, generator status, storage, cooling and fire alarms. Treat alarm monitoring as observation. Dedicated safety systems retain their own functions. The notes do not specify the storage type.')+trainer('SNMP supports network equipment monitoring and management. BACnet/IP supports building automation over IP. The possible KNX or CAN reference is unresolved.')+trainer('SCADA means supervisory control and data acquisition. In Ignition, the Gateway runs central services. Perspective provides browser sessions and Vision provides desktop clients. Edge is a lightweight field edition. The generic IoT gateway in Figure 1 is not identified as an Ignition product.'))
}
const entry=location.hash.match(/^#lesson-([1-7])(?:\/object-([1-5]))?(?:\/pin-(\d+)(\/manual)?)?(\/sketch(?:\/(trace|blink|climate))?)?$/);
show(entry?Number(entry[1])-1:0,false);
if(entry?.[2])pdfView.isolate(+entry[2]-1);
if(entry?.[5]&&PinLab.active)PinLab.example(entry[6]);
if(entry?.[3]&&PinLab.active){PinLab.openPin(+entry[3]);if(entry[4])PinLab.place()}
