'use strict';
// Plain-language teaching examples. The chapter references and trainer notes remain separate.
const FirstSteps=(()=>{
// Each topic has a hook, a definition, three scenes, one hands-on task and a short glossary.
const core=[
 ['How can your phone tell you the room is hot?',
 'The Internet of Things (IoT) connects physical devices so they can share information. Think of a thermometer that sends a reading to your phone. The arrangement of parts along the way is called the architecture.',
 ['Measure','A sensor measures something in the world. This probe measures temperature. Its transmitter turns that reading into an electrical signal that can travel along a wire.'],
 ['Read','A microcontroller is a tiny computer. It turns the signal into a number it can use. For example, it can decide to run a fan even before anyone looks at a screen.'],
 ['Share','The gateway collects readings and forwards them to the cloud. The cloud means computers reached over a network. A dashboard is a screen that shows readings and trends.'],
 ['Select Direct Wi-Fi above the model. Which box disappears?','The separate gateway disappears. The smart device sends its own reading over Wi-Fi. The sensor still has to measure the temperature.'],
 [['Input and output','An input brings information in. An output sends something out. A temperature goes in and a fan command goes out.'],['Local and remote','Local equipment is at the site. A remote service is reached over a network, which connects devices so they can exchange information.'],['Signal and protocol','A signal carries information. A protocol is a set of rules for exchanging messages. The labels between devices show different ways they communicate. The following lessons explain those labels.'],['Using a 3D model','Select a label to learn its job. Drag empty space to turn the model. Click a part to see it alone, then press Escape to come back. You can do all the experiments without hardware.']]],
 ['How does a temperature become a number?',
 'A controller cannot feel heat. A sensor measures it. An interface makes the signal suitable for the controller. Imagine the marks on a thermometer replaced by electrical readings.',
 ['Cold end','At 0 °C this transmitter sends 4 milliamps (mA). Current is the flow of electric charge. Here even the lowest temperature has a signal.'],
 ['Hot end','At 100 °C the current reaches 20 mA. A resistor opposes current. As more current flows, the voltage across this resistor increases. Voltage is the electrical difference between two points.'],
 ['Halfway','50 °C is halfway between 0 and 100. Halfway from 4 to 20 mA is 12 mA. Divide by 1,000 to get 0.012 amps. Multiply by 120 ohms of resistance to get 1.44 volts.'],
 ['Move Temperature to 75 °C. Predict the current before you move the slider.','The full span is 20 − 4 = 16 mA. Three quarters of 16 is 12. Add the starting 4 mA to get 16 mA. The voltage is 0.016 × 120 = 1.92 V.'],
 [['Volts, amps and ohms','Volts (V) measure voltage, amps (A) measure current and ohms (Ω) measure resistance. Across a resistor, volts = amps × ohms. A milliamp is one thousandth of an amp.'],['Analogue and digital','Analogue signals vary across a range, like a volume knob. An analogue-to-digital converter (ADC) measures a voltage as a number. A digital switch has two states, like a door being open or closed.'],['Pulses and Hz','A pulse is a brief change of state. Six pulses in one second means six hertz (Hz). A flow meter needs a calibration, such as how much water passes for each pulse.'],['Serial bus and polling','Devices send bits, the individual 0s and 1s in a message, one after another. On this shared path the controller asks one numbered meter for a reading. That request is a poll.'],['I²C and the SHT31','I²C lets nearby chips communicate. SDA carries data and SCL keeps time. The address 0x44 identifies this sensor. It measures temperature and relative humidity (RH), a measure of moisture in the air.'],['Input protection','A sensor may produce a higher voltage than a board can tolerate. A suitable interface scales the signal and protects the board against faults. The 0–10 V tab shows transmitter voltage before scaling. The resistor in the current example measures current and cannot provide all fault protection.']]],
 ['How can a tiny computer move a fan?',
 'A sensor tells the controller what happened. An actuator makes something happen. A fan motor is an actuator. The controller gives the instruction and a driver switches power to the motor.',
 ['Short bursts','Power reaches the fan in repeated bursts. At 25% duty cycle the driver is on for a quarter of each cycle. Look for the narrow high parts of the graph.'],
 ['Long bursts','At 75% the on-time is longer. This technique is pulse-width modulation (PWM). It changes average power. The percentage alone cannot tell you the exact fan speed.'],
 ['Switch a valve','A solenoid is a coil that produces a magnetic field when current flows. That field can move a valve. The driver is off here, so the coil has no power.'],
 ['Move Solenoid switch to On. Which part supplies the coil current?','The driver connects the coil to a separate supply. The controller only sends a small instruction. A suitable driver and protection keep the load current away from the controller pin.'],
 [['Pin, load and driver','A pin is a connection point. The load uses power. A driver uses a small signal to control power from a suitable supply. A transistor or relay can do this job.'],['Protection and isolation','A coil can produce a voltage spike when switched off. Its driver needs suitable protection. Isolation lets information cross between circuits without a direct electrical connection.'],['Analogue command','A valve can open partway. Here 4 mA asks for 0%, 12 mA for 50% and 20 mA for 100%. A command is a request. A separate reading confirms movement.'],['Drive and Modbus','A variable frequency drive (VFD) controls a motor. A reference is the requested setting, such as speed. A drive may accept a voltage or a digital message using rules such as Modbus.']]],
 ['How does a program blink a light?',
 'The ESP32 is a small computer on a board. Arduino is a way to write instructions for it. A program is called a sketch. An LED is a tiny light. Follow one instruction at a time.',
 ['Set up','The number 4 identifies a connection on the board. The name ledPin stands for that number. setup() runs once at startup. pinMode makes the pin an output so it can send a signal.'],
 ['Light on','loop() repeats the instructions inside its braces. digitalWrite sets the electrical state. HIGH lights this LED. delay(500) holds that state for 500 milliseconds, or half a second.'],
 ['Light off','LOW turns this LED off. A second half-second wait follows. The program then goes back to the start of loop(). Look at the highlighted line below the model.'],
 ['Press Run under the code. Count a full blink, then press Pause.','Two half-second waits make one second. The pin setup does not repeat each time. Try Step forward to read each instruction at your own pace.'],
 [['GPIO, power and ground','GPIO means general-purpose input/output. A numbered pin can read a signal or send a command. A 3V3 terminal supplies 3.3 volts. GND is the shared reference and return. Each has a different job.'],['Reading the code','Read from top to bottom. const int gives a whole number a fixed name. Parentheses hold inputs to an instruction, braces group instructions and a semicolon ends a statement. The word void means a function returns no value.'],['Why GPIO 4?','PDF pages 5–6 describe wiring to GPIO 4, but Listing 1 declares 13. The guided blink uses 4. The wired pin and the code must agree. A series resistor limits LED current.'],['Reading the switch example','An internal pull-up resistor normally holds the input HIGH. Closing the switch connects it to ground, so it reads LOW. An if statement makes a choice. The double equals sign checks whether two values match. The serial monitor displays messages the sketch prints.']]],
 ['How does a device ask for information?',
 'Imagine asking a librarian to record a number, then asking to see the latest two numbers. The device asking is the client. The computer answering is the server. HTTP gives them rules for requests and replies.',
 ['Save a value','The board asks the simulated service to save 28 in Field 1, a named storage slot. The reply gives an entry number. That number identifies the record. It is different from the value you sent.'],
 ['Read it back','The board asks for the latest two records. Look for field1 in the reply below. The words and brackets are JSON, a way to organise data so programs can read it.'],
 ['Check identity','HTTPS uses TLS to protect the exchange. A certificate lets the client check which server it reached. This comparison turns on identity checks in the model. All requests stay inside the lesson.'],
 ['Untick Compare verified TLS. What protection does this classroom experiment lose?','The link is still encrypted, but the example skips the server identity check. In real use, verify the certificate and hostname and keep credentials private.'],
 [['HTTP, HTTPS and TLS','HTTP provides rules for web messages. HTTPS carries them over TLS, which can keep messages private, detect changes and authenticate the server.'],['URL and API','The URL tells the client where to send a request. An API is a set of operations a service offers to programs. An API key is a credential that can grant access. The example screen omits it.'],['Status 200 and the body','200 indicates a successful HTTP response. The body is the returned content. Check it for the record or result you wanted.'],['ThingSpeak and the experiment','ThingSpeak is a service used in the PDF. This lesson simulates it locally. The PDF’s setInsecure() skips server certificate verification. A trusted certificate authority (CA) helps a real client check the server’s certificate.']]],
 ['How can one message reach several people?',
 'Imagine following two news channels. You can stop following one and keep the other. MQTT lets devices send messages through a central service called a broker. Each channel has a name called a topic.',
 ['Send to both','The sender is the publisher. The cloud server and the monitoring computer have both asked for temperature updates. Each is a subscriber. See who received the message below.'],
 ['Remove the PC','The computer stopped following the temperature topic. The same reading now goes only to the cloud server. The value inside the message is called the payload.'],
 ['Change topic','The computer still follows humidity. It receives this message even though it stopped following temperature. A subscription is a request to receive messages on a particular topic.'],
 ['Select Temperature, untick both recipients and press Publish. Who receives the reading?','Neither of these subscribers receives it. The broker checks which topics each subscriber follows, even if the value stays the same.'],
 [['Topic and payload','Think of an envelope. The topic, such as factory/temperature, tells the broker where to route a message. The payload is what is inside, such as 25.6.'],['Compare with HTTP','With HTTP a client asks a server for a response. With MQTT a subscriber can register interest once and receive later messages from the broker.'],['Secure communication','The PDF uses unencrypted MQTT on port 1883. A port identifies a network service. Signing in alone leaves traffic readable. Real deployments need verified TLS and protected credentials.']]],
 ['What if the Internet stops working?',
 'A fish pond needs enough oxygen. A sensor measures oxygen dissolved in the water. An aerator adds oxygen by mixing air and water. A controller at the pond can start it and a remote dashboard can show readings.',
 ['Normal pond','The controller compares oxygen with a target called a set point. Above that target the aerator stays off in this model. The dashboard has a fresh reading.'],
 ['Lose the link','The Internet link is down. The dashboard cannot see fresh readings. The controller is still next to the pond and can read the sensor.'],
 ['Oxygen falls','The controller sees low oxygen and starts the aerator. Notice that the remote dashboard still has no fresh data. This is why it matters where a decision is made.'],
 ['Select Compressed air, choose Offline and set demand to Unusually high. What continues locally?','The station still regulates pressure on site. High demand can come from a leak or changed production. A remote operator needs fresh readings before investigating.'],
 [['Local control and remote monitoring','Control changes something at the site. Monitoring lets someone observe it. A local control loop measures, compares and acts repeatedly.'],['Compressed air','A compressor raises air pressure to run equipment. Air demand is how much air the equipment uses. A high reading is a reason to investigate.'],['Tell the whole story','Point to the sensor, name the decision, identify the actuator and say what the dashboard shows. Then explain which parts need the Internet. You have now traced a complete IoT system.']]]
];
const labs=[
 ['Why send one signal on two wires?',
 'Imagine two people standing on different steps. If the whole staircase rises, their height difference stays the same. An RS-485 receiver reads the voltage difference between two wires, often labelled A and B.',
 ['Compare wires','Here the voltages are 2 and 1 volts. Subtract them to get a difference of 1 volt. The devices on this shared pair take turns talking.'],
 ['Add interference','Noise is an unwanted electrical change. Add half a volt to each wire. Now 2.5 minus 1.5 is still 1. Twisting the pair helps both wires pick up similar noise.'],
 ['Two paths','A second pair here gives each direction a path of its own. Four wires in a real device could serve other purposes. Check that device’s diagram.'],
 ['Choose RS-232. What does this receiver compare its signal with?','This RS-232 example uses a shared reference. RS-485 uses the difference between two signal conductors.'],
 [['Serial port','A connection for sending data one bit after another. A UART handles bit timing. A transceiver converts between board signals and the RS-485 wires.'],['Half and full duplex','Taking turns is half duplex. Sending and receiving at the same time is full duplex. The pair count here describes signal pairs only.'],['Equal noise','Noise can affect real wires unequally. The equal change in this model illustrates how comparing two voltages can cancel a shared disturbance.']]],
 ['How do two meters share one conversation?',
 'Imagine taking attendance. The teacher calls one name and only that person answers. Modbus RTU gives devices rules for exchanging messages. In this lab they share an RS-485 wire pair.',
 ['Ask meter 2','The controller sends a request with an address, the number that identifies a meter. Both meters can hear it. Only meter 2 should answer.'],
 ['Hear the reply','Meter 2 returns the reading. Meter 1 stays quiet. Asking each device in turn is called polling.'],
 ['Wait in silence','The addressed meter did not answer in time. This is a timeout. A missing reading is different from a reading of zero.'],
 ['Choose Collision. Press Send request and then Show contention. What went wrong?','Two devices tried to drive the shared pair together. Their signals can interfere and make the reply unreadable.'],
 [['Bus and frame','A bus is a shared communication path. A frame is one organised block of data, such as a request or reply.'],['Controller and device','Older notes may say master and slave. Here the controller asks and an addressed device replies. RS-485 describes the electrical link. Modbus RTU describes the messages and rules.']]],
 ['Can a signal cross a gap without a wire?',
 'Think of a flashlight and a light detector. An optocoupler puts both inside one package. Light carries a signal between two electrically separate circuits.',
 ['Light off','The input LED is dark. Nothing shines on the detector. The output switch stays off in this example.'],
 ['Light on','The input LED lights up. A light-sensitive switch called a phototransistor responds and lets current flow on the other side.'],
 ['Remove power','Light still crosses the gap. Without its own supply, the output circuit cannot deliver useful current. Information arrived, but power is missing.'],
 ['Choose LED on and tick Separate the two sides. Can you trace a metal connection across the gap?','The cutaway shows a light path across an insulating barrier. Each side has its own electrical circuit.'],
 [['Isolation','Electrical isolation keeps circuits separate so current has no direct conducting path between them. A suitable driver may still be needed to power the load.'],['LED','A light-emitting diode converts electrical energy into light. The orange beam is a drawing aid.']]],
 ['What if the factory screen goes blank?',
 'A factory operator watches equipment from a screen. SCADA means supervisory control and data acquisition. It brings measurements together so people can monitor a process. Ignition is one platform for this.',
 ['Read the site','A local controller reads 25 °C. Ignition Edge at the site passes the reading to a central Gateway. The Gateway supplies the display.'],
 ['Raise the heat','Temperature rises to 40 °C. A connected display can now show the change. Perspective runs in a browser. Vision is a desktop client.'],
 ['Lose a display','The operator loses the screen, but the Gateway still receives 40 °C. The display and the collector are different parts of the system.'],
 ['Choose Site link lost. Change Raise field temperature. Which reading becomes stale?','The site sees the change. The central Gateway no longer has a fresh reading from that site. A stale value is an old reading.'],
 [['PLC and Edge','A programmable logic controller (PLC) is an industrial computer near the process. In this example an Edge installation forwards its data.'],['Gateway and client','The Ignition Gateway runs central services. A client asks for information to display. A generic IoT gateway can have a different job.']]],
 ['How do computers stay on during a power cut?',
 'A data center houses computers called servers. They need continuous electricity and cooling. The monitoring system reports what happens to each part.',
 ['Normal power','Electricity comes from the grid, the public power network. Cooling moves heat away from the racks that hold the servers.'],
 ['Power cut','An uninterruptible power supply (UPS) draws energy from a group of batteries. It keeps the protected equipment powered for a limited time.'],
 ['Backup ready','In this example a generator is now stable and the transfer has succeeded. The generator supplies the equipment beyond the short battery interval.'],
 ['Select Cooling fault. Can the servers face a problem even when electricity is available?','Yes. The machines produce heat. Losing cooling can raise their temperature while they still have power.'],
 [['Battery bank and generator','A battery bank stores energy for an immediate response. A generator produces electrical power but takes time to start.'],['Fire alert','The dashboard reports an alarm. Dedicated fire protection operates independently. This is an observation exercise.']]],
 ['How can a machine detect a bottle nearby?',
 'A proximity sensor detects an object without touching it. Imagine bottles moving down a conveyor. Try the same shape in metal and plastic before changing the sensor.',
 ['Metal target','An inductive sensor creates an electromagnetic field. Nearby metal changes that field. HIGH means this example detected something.'],
 ['Plastic target','Keep the distance the same. Plastic does not trigger this inductive sensor. Its output is LOW.'],
 ['Change sensor','A capacitive sensor responds to a change in an electric field. This one is adjusted to detect the plastic target as well as metal.'],
 ['Choose Remove target. What should the output be with no object nearby?','It returns to LOW here. A real sensor’s result also depends on material, distance and adjustment.'],
 [['Target and calibration','The target is the object you want to detect. Calibration sets up a sensor to respond under known conditions.'],['HIGH and LOW','These are two electrical states. In this example HIGH stands for detected. Some circuits, such as a switch connected to ground, use LOW for an active input.']]],
 ['What still works if a remote screen loses contact?',
 'A network links devices so they can exchange information. Start with a reading inside one building and follow it to a dashboard somewhere else. Then break the remote link.',
 ['Follow data','Telemetry means sending measurements to another place. A small board such as an ESP32 reads a sensor. A gateway can send that number to a remote service for display.'],
 ['In a building','Buildings have different jobs. BACnet/IP lets building equipment share information over a network. SNMP helps monitor network equipment.'],
 ['Remote outage','The local board and gateway can still exchange readings. The remote dashboard has no new data. One missing link does not tell us what caused the outage.'],
 ['Go back to Telemetry and select STM32. Which job stays the same when the board changes?','The board still collects a measurement. The hardware and software needed to read a sensor depend on the board.'],
 [['ESP32 and STM32','These are families of microcontrollers, small computers used inside devices. The editable wiring lab uses an ESP32-S3.'],['ThingsBoard and ThingSpeak','Both can help display readings from connected devices. The trainer mentions ThingsBoard. The PDF examples use ThingSpeak. This lesson only simulates the exchange.']]]
];
const $=s=>document.querySelector(s),click=s=>$(s).click();
const mode=(i,id='mode')=>click('#'+id+' button:nth-child('+(i+1)+')');
const active=(i,id='mode')=>$('#'+id+' button:nth-child('+(i+1)+')')?.getAttribute('aria-pressed')==='true';
function set(sel,v){
 const el=$(sel);
 if(el.type==='checkbox')el.checked=v;else el.value=v;
 el.dispatchEvent(new Event(el.type==='range'?'input':'change',{bubbles:true}))
}
// Each demonstration uses the existing simulation controls and the same rendering path.
const tour=[
 s=>{mode(0);document.querySelectorAll('.device')[[0,1,3][s]].click()},
 s=>{mode(0);set('#level',[0,100,50][s])},
 s=>{mode(s===2?1:0);set('#level',[25,75,0][s])},
 s=>{click('#reset');for(let j=0;j<[1,3,5][s];j++)click('#step')},
 s=>{if(s!==2){mode(s);set('#param',s?2:28);click('#send')}set('#verified',s===2)},
 s=>{mode(+(s===2));set('#sub0',true);set('#sub1',s!==1);click('#publish')},
 s=>{mode(0);mode(+(s!==0),'network');mode(+(s===2),'eventMode')}
];
const practice=[
 s=>{mode(+(s===2));set('#twist',true);set('#noise',s===1)},
 s=>{mode(+(s===2));set('#addr',1);click('#step');if(s)click('#step')},
 s=>{mode(s);set('#explode',false)},
 s=>{mode(s===2?2:0);set('#vision',0);set('#high',s!==0)},
 s=>{mode(s);set('#offline',false)},
 s=>{mode(+(s===2));set('#material',+(s!==0))},
 s=>{mode(s);if(s!==1)set('#stm',0)}
];
// The final challenge is completed by operating the model, independently of the scored quiz.
const tasks=[
 ['#mode',()=>active(1)],
 ['#level',e=>e.target.id==='level'&&active(0)&&+$('#level').value===75],
 ['#level',e=>e.target.id==='level'&&active(1)&&+$('#level').value===1],
 ['#run',e=>e.target.closest('#run')&&$('#run').textContent==='Run'&&$('#code .lit')?.textContent.includes('delay')],
 ['#verified',()=>!$('#verified').checked],
 ['#mode',e=>active(0)&&e.target.closest('#publish')&&!$('#sub0').checked&&!$('#sub1').checked],
 ['#mode',()=>active(1)&&active(1,'network')&&active(1,'eventMode')]
];
const labTasks=[
 ['#mode',()=>active(2)],
 ['#mode',()=>active(2)&&$('#result').textContent.includes('Collision ·')],
 ['#mode',()=>active(1)&&$('#explode').checked],
 ['#mode',e=>active(1)&&e.target.id==='high'&&e.type==='change'],
 ['#mode',()=>active(3)],
 ['#material',()=>$('#material').value==='2'],
 ['#mode',()=>active(0)&&$('#stm').value==='1']
];
function starter(){
 return `<section class="fs-warm" aria-label="First experiment">
  <div class="fs-flex"><strong>Start here · Cool a room</strong><small>Practice example</small></div>
  <p>Slide the temperature past 30 °C. The sensor measures the room. The controller checks a rule. The fan acts on the result.</p>
  <div class="fs-loop">
   <div><small>1 · Sensor</small><label for="fsTemp">Room <output id="fsReading">26 °C</output></label><input id="fsTemp" type="range" min="20" max="40" value="26" aria-label="Room temperature in degrees Celsius"></div>
   <span>→</span><div><small>2 · Controller</small><b>30 °C or more?</b><output id="fsDecision">No</output></div>
   <span>→</span><div><small>3 · Action</small><div class="fs-flex"><svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true"><circle cx="24" cy="24" r="22" stroke="currentColor" fill="none" opacity=".55"/><g fill="currentColor">${[0,90,180,270].map(n=>'<path transform="rotate('+n+' 24 24)" d="M24 24 Q6 10 20 6 Q36 3 24 24Z"/>').join('')}<circle cx="24" cy="24" r="4"/></g></svg><output id="fsFan">Fan off</output></div></div>
  </div>
  <div class="fs-flex fs-phone"><label><input type="checkbox" id="fsLink" checked> Internet connected</label><output id="fsPhone" aria-live="polite"></output></div>
  <p id="fsWhy"></p>
 </section>`
}
function initStarter(){
 const update=()=>{
  const n=+$('#fsTemp').value,on=n>=30,link=$('#fsLink').checked;
  $('#fsReading').textContent=n+' °C';$('#fsDecision').textContent=on?'Yes':'No';
  $('#fsFan').textContent=on?'Fan on':'Fan off';
  $('.fs-loop').classList.toggle('cool',on);
  $('#fsPhone').textContent=link?'Phone shows '+n+' °C':'Phone offline';
  $('#fsWhy').textContent=link?'Now turn off the Internet above. Will the fan still respond?':'Move the slider again. The local controller still runs the fan. Only the phone has lost updates.'
 };
 $('#fsTemp').oninput=$('#fsLink').onchange=update;update()
}
function extraPractice(){
 return `<section class="first-code">
  <h3>Try your first program <small>Extra practice</small></h3>
  <p>These local simulations need no equipment. Both open in a separate tab.</p>
  <ol><li><a href="class1.html#lesson-1/object-2/pin-4/manual" target="_blank" rel="noopener">Wire a light ↗</a> Drag LED+ to pin 4, then GND to a ground pin marked G. The module includes the resistor. Open <b>Code</b> and press <b>Run</b>. Change both delays from 500 to 250 and run again. Does the light blink faster?</li>
  <li><a href="class1.html#lesson-1/object-2/sketch" target="_blank" rel="noopener">Try a switch ↗</a> Press <b>Run</b> and toggle the switch. The line with <code>if</code> asks a yes-or-no question. Change <code>== LOW</code> to <code>== HIGH</code> and run again. Which switch position lights the LED now?</li></ol>
  <p>Escape hides the code. Press C on the board to bring it back. The editor simulates a limited set of Arduino instructions.</p></section>`
}
let endTask=()=>{};
function teach(trainer,i){
 endTask();
 const item=(trainer?labs:core)[i],box=$('#firstSteps'),area=$('.lab');
 const [question,intro,one,two,three,tryIt,terms]=item;
 $('#intro').textContent=intro;
 box.innerHTML=`
 ${!trainer&&i===0?starter():''}
 <section class="fs-walk">
 <div class="fs-flex fs-head"><h2>${question}</h2><button id="fsTerms" aria-controls="fsWords" aria-expanded="false">Key words</button></div>
 <dl id="fsWords" hidden>${terms.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')}</dl>
 <div class="fs-steps">${[one,two,three].map(([label],j)=>'<button data-walk="'+j+'" aria-pressed="false"><b>'+(j+1)+'</b>'+label+'</button>').join('')}<button data-walk="3" aria-pressed="false">Your turn →</button></div>
 <div id="fsExplain" role="status">Select the numbered steps to change the model below. Then choose <b>Your turn</b> to try it yourself.</div>
 </section>`;
 if(!trainer&&i===0)initStarter();
 StudyGuide.mount($('.fs-walk'),i+(trainer?7:0));
 if(!trainer&&i===3)$('#supplement').insertAdjacentHTML('beforeend',extraPractice());
 const words=$('#fsWords');
 $('#fsTerms').onclick=e=>{words.hidden=!words.hidden;e.currentTarget.setAttribute('aria-expanded',!words.hidden)};
 const [target,pass]=(trainer?labTasks:tasks)[i];
 const spot=$('#fsExplain'),buttons=[...box.querySelectorAll('[data-walk]')];
 const hint=document.createElement('div');hint.className='fs-task';hint.hidden=true;
 hint.setAttribute('role','status');
 let waiting=false,demonstrating=false;
 function clear(){
  waiting=false;hint.hidden=true;hint.remove();
  area.querySelectorAll('.fs-target').forEach(el=>el.classList.remove('fs-target'))
 }
 function check(e){
  if(demonstrating||!waiting)return;
  if(!pass(e)){
   // Lead the learner from a mode selector to its newly displayed control.
   let next=null,note='';
   if(trainer){
    if(i===1&&active(2)){
     next='#step';note=$('#step').textContent==='Send request'?'Send the request to one meter.':'Press Show contention. Watch what happens when two devices speak at once.'
    }
    if(i===2&&active(1)){next='#explode';note='Turn on Separate the two sides and look for the light path.'}
    if(i===3&&active(1)){next='#high';note='Toggle Raise field temperature. Compare the field and Gateway readings.'}
    if(i===6&&active(0)){next='#stm';note='In the Board list choose STM32. Trace the new reading.'}
   }else{
    if(i===1&&e.target.id==='level'&&active(0)){
     note='You set '+e.target.value+' °C. Move '+(+e.target.value<75?'right':'left')+' toward 75 °C or use the arrow keys.';next='#level'
    }
    if(i===3&&$('#run').textContent==='Pause'){next='#run';note='Count one full blink, then press Pause.'}
    if(i===5&&active(0)){
     const id=['#sub0','#sub1'].find(s=>$(s).checked);
     next=id||'#publish';note=id?'Untick '+(id==='#sub0'?'Cloud server':'Monitoring PC')+' for this topic.':'No recipients are selected. Press Publish to test your prediction.'
    }
    if(i===6&&active(1)){
     next=active(1,'network')?'#eventMode':'#network';note=active(1,'network')?'Choose Unusually high. Compare the two messages below.':'Select Offline under Internet connection.'
    }
   }
   if(next){
    const anchor=trainer?$('#tools'):i===5?$('#lab .stage'):i===6?$('#lab .stage'):null;
    const move=anchor&&anchor.previousElementSibling!==hint;
    if(move)anchor.before(hint);
    hint.innerHTML='<b>Next step</b> '+note;
    area.querySelectorAll('.fs-target').forEach(el=>el.classList.remove('fs-target'));
    $(next)?.classList.add('fs-target');
    if(move)hint.scrollIntoView({block:'nearest'})
   }
   return
  }
  waiting=false;
  area.querySelectorAll('.fs-target').forEach(el=>el.classList.remove('fs-target'));
  hint.classList.add('fs-success');hint.innerHTML='<b>That worked.</b> '+tryIt[1]+' <button type="button">Quick check ↓</button>';
  hint.querySelector('button').onclick=()=>{$('.quiz').scrollIntoView({block:'center'});$('.answers button')?.focus({preventScroll:true})};
  spot.textContent='You did it. '+tryIt[1];
  if(hint.getBoundingClientRect().bottom<0)hint.scrollIntoView({block:'nearest'})
 }
 for(const name of ['input','change','click'])area.addEventListener(name,check);
 endTask=()=>{clear();for(const name of ['input','change','click'])area.removeEventListener(name,check)};
 buttons.forEach((b,s)=>b.onclick=()=>{
  clear();demonstrating=true;
  try{(trainer?practice:tour)[i](Math.min(s,2))}
  finally{demonstrating=false}
  buttons.forEach(btn=>btn.setAttribute('aria-pressed',btn===b));
  b.focus({preventScroll:true});
  if(s===3){
   waiting=true;spot.textContent=tryIt[0];
   hint.classList.remove('fs-success');hint.innerHTML='<b>Your turn</b> '+tryIt[0];hint.hidden=false;
   const a=trainer?(i===5?$('#tools'):$('#stage3')):[$('#lab .grid'),$('#demo'),$('#demo'),$('.illustration')?.parentElement,$('.transport'),$('#lab .grid'),$('#lab .grid')][i];
   a.before(hint);
   $(target).classList.add('fs-target');
   hint.scrollIntoView({block:'start'})
  }else{
   spot.textContent=item[s+2][1];
   if($('.fs-walk').getBoundingClientRect().top>innerHeight*.32||$('.fs-walk').getBoundingClientRect().top<0)
    $('.fs-walk').scrollIntoView({block:'start'})
  }
 })
}
return {teach,description:(g,n)=>(g?labs:core)[n].slice(0,2)}
})();
