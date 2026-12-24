'use strict';
// The PC listener is a local model. Port names are examples, never read from this computer.
function TesterGuide(scene,ready){
 const $=s=>document.querySelector(s),box=$('#guide');
 let page,listening=false,prepared=false;
 const select=(id,label,options)=>'<label>'+label+'<select id="'+id+'"><option value="">Choose…</option>'+options.map(v=>'<option>'+v+'</option>').join('')+'</select></label>';
 const help='<button class="hardwareLink">Real equipment &amp; Arduino IDE ↗</button>';
 function message(t,ok=false){$('#hint').textContent=t;$('#hint').className=ok?'ok':'warn'}
 function setup(){
  const steps=[
   ['Who answers?','Your ESP32 asks a question. PowerHud stands in for the sensor and answers. In the desktop app open File. Which window can answer?','<div class="choices"><button id="poller">New Poller</button><button id="slave">New Slave Simulator</button></div>'],
   ['Choose the right cable','In Listen On Interface, choose Serial and RTU. Our example PC lists COM3 for the ESP32 USB cable and COM7 for the separate USB–RS-485 adapter. Pick the adapter. Your PC may use different numbers.',select('transport','Interface',['IP','Serial'])+select('framing','Mode',['ASCII','RTU'])+select('port','COM port',['COM3','COM7'])],
   ['Make both ends agree','Use 9600 bits per second and 8N1. That means 8 data bits, no parity bit and 1 stop bit. Device 1 answers only requests for its ID.',select('baud','Baud rate',['19200','9600'])+select('bits','Data bits',['7','8'])+select('parity','Parity',['Even','None','Odd'])+select('stops','Stop bits',['1','2'])+select('address','Slave ID',['1','2'])],
   ['Give the sensor values','Choose Holding Registers (4x) in Data Table. Type 250, 625 and 6 into the first three Values cells. The class example uses integer counts. The sketch converts them to meaningful units.',select('table','Data Table',['Coils (0x)','Input Registers (3x)','Holding Registers (4x)'])+'<div id="grid" hidden></div>']
  ];
  const [title,info,body]=steps[page];
  box.innerHTML='<small>PowerHud rehearsal · '+(page+1)+' of 4</small><h3>'+title+'</h3><p>'+info+'</p><div class="fields">'+body+'</div><div class="actions">'+(page?'<button id="prevStep">Back</button><button id="apply">'+['','Check connection','Start Listening','Check values'][page]+'</button>':'')+'</div><p id="hint" role="status"></p>'+help;
  if(page)$('#prevStep').onclick=()=>{listening=false;page--;setup()};
  if(page===0){
   $('#poller').onclick=()=>message('A poller asks questions too. We need a server that waits for the ESP32. Try New Slave Simulator.');
   $('#slave').onclick=()=>{page++;setup()}
  }else if(page===1)$('#apply').onclick=()=>{
   if($('#transport').value!=='Serial')return message('An RS-485 cable uses the Serial interface. IP is for a network.');
   if($('#framing').value!=='RTU')return message('Choose RTU so both ends use the same message format.');
   if($('#port').value!=='COM7')return message('Use COM7 for the adapter. Leave COM3 free for Arduino IDE.');
   page++;setup()
  };
  else if(page===2)$('#apply').onclick=()=>{
   for(const [id,value,reason] of [['baud','9600','Choose 9600 to match Serial2.'],['bits','8','The 8 in 8N1 means eight data bits.'],['parity','None','N stands for no parity.'],['stops','1','The final 1 is one stop bit.'],['address','1','The sketch addresses device 1.']]){
    if($('#'+id).value!==value)return message(reason)
   }
   listening=true;page++;setup()
  };
  else{
   message('Listening on COM7 · RTU · 9600 8N1 · ID 1',true);
   const grid=$('#grid');
   grid.innerHTML=['Temperature','pH','Voltage'].map((s,n)=>'<label>'+n+' · '+s+'<input type="number" id="raw'+n+'" step="1" min="0" max="65535"><output id="scaled'+n+'">—</output></label>').join('');
   $('#table').onchange=()=>{
    grid.hidden=$('#table').selectedIndex!==3;
    message(grid.hidden?'Function 03 reads holding registers. Try the 4x table.':'Offsets begin at zero. Watch the units change as you type.',!grid.hidden)
   };
   grid.oninput=()=>[10,100,10].forEach((d,j)=>{
    const v=$('#raw'+j).value;$('#scaled'+j).textContent=v===''?'—':(Number(v)/d).toFixed(j===1?2:1)+[' °C',' pH',' mV'][j]
   });
   $('#apply').onclick=()=>{
    if(grid.hidden)return message('Choose Holding Registers (4x) first.');
    for(const [n,value] of [250,625,6].entries())if(+$('#raw'+n).value!==value)return message('Check offset '+n+'. Enter '+value+' raw counts. The program will apply the scale.');
    prepared=true;$('#temp').value=250;$('#ph').value=625;
    $('#grid').querySelectorAll('input').forEach(el=>el.disabled=true);
    $('#table').disabled=true;$('#prevStep').hidden=true;$('#apply').hidden=true;
    message('Listening. You stored 25.0 °C, pH 6.25 and 0.6 mV. Now connect the ESP32.',true);ready();
    $('#next').scrollIntoView({block:'nearest'})
   }
  }
  scene.say(['The PC adapter on the right connects PowerHud to the serial pair.','The ESP32 USB cable has a different job from the RS-485 adapter.','Both ends need the same serial settings.','The simulated sensor is listening. No data moves until the ESP32 asks.'][page])
 }
 function wiring(){
  const text=page===0?'Use the 3.3 V automatic RS-485 adapter in this model. With power off, connect 3V3 → VCC and GND → GND. GPIO 17 sends to RX. GPIO 16 listens to TX. The ESP32 cannot talk directly to A/B.':'The second adapter plugs into the PC by USB. Connect A to A and B to B on these labeled devices. Check polarity in both manuals on real equipment. Neither adapter sends power over A/B.';
  box.innerHTML='<div class="choices"><button id="uart" aria-pressed="'+(page===0)+'">1 · ESP32 pins</button><button id="pair" aria-pressed="'+(page===1)+'">2 · RS-485 pair</button></div><p>'+text+'</p><p id="hint" role="status"></p><button id="continueWire"></button>'+help;
  for(const [j,key] of ['uart','pair'].entries())$('#'+key).onclick=()=>{page=j;scene.side(key);wiring()};
  $('#continueWire').textContent=page===0?'Next · RS-485 pair →':'Open Arduino sketch ↓';
  $('#continueWire').onclick=()=>{
   if(!page&&scene.missing('uart').length)return message('Complete the four logic connections or choose Show wiring.');
   if(!page)return $('#pair').click();
   if(scene.missing('uart').length||scene.missing('pair').length)return message('Finish both wiring steps before running the sketch.');
   $('#editor').open=true;$('#editor').scrollIntoView({block:'start'})
  };
  refresh()
 }
 function refresh(){
  if(!$('#continueWire'))return;
  const a=scene.missing('uart'),b=scene.missing('pair');
  message(a.length?'ESP32 side · still needed '+a.join(', '):b.length?'Logic side ready. Connect '+b.join(' and ')+' on the RS-485 side.':'All six leads connected. Run once and read the Serial Monitor.',!a.length&&!b.length)
 }
 box.onclick=e=>{if(e.target.closest('.hardwareLink')){$('#hardware').open=true;$('#hardware').scrollIntoView()}};
 return {refresh,start(i){
  page=0;box.replaceChildren();
  if(i===6){listening=prepared=false;setup()}
  if(i===7){
   $('#ph').value=prepared&&listening?625:700;
   $('#help').textContent=prepared&&listening?'PowerHud is listening with your pH value of 6.25. Wire both sides, then run the sketch.':'This shortcut loads a listening tester with pH 7.00. Start at Set up PowerHud to configure it yourself.';
   wiring()
  }
 }}
}
