'use strict';
// Record a private copy of the current wiring so rewinding never edits the circuit.
function PinTrace(lab,editor,fail){
 const names={switch:'Float switch',sht:'SHT31',led:'LED',fan:'Fan',adc:'Pressure',valve:'Valve'};
 const partKey=q=>'slot'+q.c.slot;
 const fmt=n=>typeof n==='number'?String(+n.toFixed(4)):String(n);
 const output=c=>['fan','valve','led'].includes(c.key);
 let parts,fields=[];
 function state(c){
  switch(c.key){
   case 'switch':return c.val?'Closed · LOW':'Open · HIGH';
   case 'sht':return c.val+' °C · '+c.hum+'% RH';
   case 'adc':return c.val+' bar · '+(c.val*.03).toFixed(2)+' V';
   case 'led':return c.val?'LED on':'LED off';
   case 'fan':return c.val+'% duty';
   case 'valve':return c.val?'Valve open':'Valve closed'
  }
 }
 function describe(key,f){
  if(key==='cpu')return ['ESP32-S3','The controller follows your sketch. setup() runs once. loop() then repeats, reading inputs and updating outputs.','Controller'];
  if(key==='usb')return ['Serial Monitor','The sketch sends text through the board’s serial interface. This message is for the learner. It does not drive a device.',f.serial.trimEnd().split('\n').at(-1)||'No output yet'];
  const q=parts.find(q=>partKey(q)===key),c=f.circuits.find(c=>c.slot===q.c.slot);
  return [names[q.key]+' · GPIO '+q.gpio+(q.clock!=null?' / '+q.clock:''),lab.spec(c).summary,state(c)]
 }
 function prepare(form){
  parts=lab.parts().map(p=>({...p,c:{...p.c}}));fields=[];
  for(const q of parts)if(output(q.c))q.c.val=0;
  const run=document.getElementById('tr-rerun'),note=form.querySelector('small');
  form.replaceChildren(run,note);
  for(const q of parts){
   const c=q.c;if(output(c))continue;
   for(const key of c.key==='sht'?['val','hum']:['val']){
    const el=document.createElement('input'),row=document.createElement('label'),value=document.createElement('output');
    const title=c.key==='sht'?key==='val'?'Temperature':'Humidity':names[c.key];
    row.append(title+' · GPIO '+q.gpio+' ',value,el);
    if(c.key==='switch'){el.type='checkbox';el.checked=!!c.val}
    else{el.type='range';el.min=0;el.max=c.key==='sht'&&key==='val'?55:100;el.value=c[key]}
    el.id='tr-'+c.key+'-'+q.gpio+'-'+key;value.setAttribute('for',el.id);
    fields.push({el,c,key,value});form.insertBefore(row,run)
   }
  }
  document.getElementById('tr-input').hidden=!fields.length;
  document.querySelector('#tr-stage canvas').setAttribute('aria-label','Your ESP32-S3 board and wired devices. Drag to rotate and select a component to inspect it.');
  return editor.value
 }
 function scales(){
  for(const {el,c,key,value} of fields){
   c[key]=el.type==='checkbox'?+el.checked:+el.value;
   value.textContent=c.key==='switch'?state(c):c[key]+(c.key==='adc'?' bar':key==='hum'?'%':' °C')
  }
 }
 function record(source){
  const lines=source.split('\n'),frames=[],snapshot=parts.map(p=>({...p,c:{...p.c}}));
  const byPin=n=>snapshot.find(p=>p.gpio===n||p.clock===n);
  const circuits=()=>snapshot.map(p=>({...p.c}));
  let event,now=0,serial='',pending='',last=null,bus;
  // Calls are evaluated inside out. Apply each write only at its own animation step.
  const bindings=new Map(),writes=[];
  function add(q,title,note,badge,route='',pin=q?.gpio,detail=''){
   const key=q?partKey(q):route==='serial'?'usb':'cpu';
   const f={line:event.line,phase:event.phase,code:lines[event.line-1].trim(),title,note,badge,focus:key,route,pin,serial,detail,circuits:circuits(),now};
   frames.push(f);
   if(route==='write')last=q
  }
  function trace(e){
   event=e;
   const compare=e.comparisons.at(-1);
   const test=compare?fmt(compare.a)+' '+compare.op+' '+fmt(compare.b)+' is '+(compare.value?'true':'false')+'. ':'';
   const stored=e.name?e.name+' = '+fmt(e.value):'';
   let handled=false;
   for(const call of e.calls){
    const {name,args,value}=call,[pin,arg]=args;
    const q=byPin(pin),label='GPIO '+pin;
    const [sensor,fun]=name.split('.');
    if(name==='Serial.begin'){
     add(null,'Start serial communication','Serial.begin sets the communication speed. This channel lets you see what the ESP32 reads.',pin+' baud','serial')
    }else if(name==='Wire.begin'){
     bus=q;add(bus,'Start the I²C bus','SDA on GPIO '+pin+' carries data in both directions. SCL on GPIO '+arg+' provides the clock that keeps the transfer in step.','SDA '+pin+' · SCL '+arg,'clock',arg)
    }else if(fun==='begin'){
     bindings.set(sensor,bus);
     add(bus,'Find the sensor','The ESP32 addresses the SHT31 at 0x44. Its reply confirms the sensor is available.','0x44 · Ready','setup')
    }else if(fun==='readTemperature'||fun==='readHumidity'){
     const part=bindings.get(sensor),temp=fun==='readTemperature',reading=fmt(value)+(temp?' °C':'% RH');
     add(part,temp?'Read temperature':'Read humidity','The SHT31 sends '+reading+' to the ESP32 over SDA on GPIO '+part.gpio+'. '+(temp?'Temperature tells us how warm it is.':'RH means relative humidity.'),reading,'read',part.gpio,stored)
    }else if(name==='pinMode'){
     const mode=arg===5?'INPUT_PULLUP':arg===1?'INPUT':'OUTPUT';
     add(q,'Configure '+label,mode==='INPUT_PULLUP'?'A weak internal pull-up holds an open switch HIGH. Closing it connects this input to ground, so the pin reads LOW.':arg===1?'The board will read the conditioned sensor voltage on this input.':'The ESP32 can now send a signal to the '+names[q.key].toLowerCase()+'. Setting the mode alone does not turn it on.',label+' · '+mode,'pin',pin)
    }else if(name==='digitalRead'){
     add(q,'Read the float switch',value?'The contact is open. The pull-up holds '+label+' HIGH, so digitalRead returns 1.':'The closed contact connects '+label+' to ground. digitalRead returns LOW, or 0.',state(q.c),'read',pin,stored)
    }else if(name==='analogRead'){
     add(q,'Measure the analogue signal','The interface converts '+q.c.val+' bar to '+(q.c.val*.03).toFixed(2)+' V. The simulated converter on '+label+' returns '+value+' on a scale of 0 to 4095.',value+' counts','read',pin,stored)
    }else if(name==='digitalWrite'||name==='analogWrite'){
     const {c,v}=writes.shift();c.val=v;
     const signal=name==='analogWrite'?'PWM '+arg+' / 255':arg?'HIGH':'LOW';
     const effect=q.key==='led'?(v?'The external LED lights. The series resistor limits current.':'The LED goes dark because its pin is LOW.'):q.key==='fan'?(v?'The driver switches power rapidly. It is on for '+v+'% of each cycle. The rotation illustrates this setting.':'No drive pulses reach the fan. It stops.'):(v?'The driver energizes the coil and opens the valve.':'The coil loses power and the valve closes.');
     add(q,label+' sends '+signal,test+effect,state(q.c),'write',pin,q.key==='fan'||q.key==='valve'?'The driver switches a separate supply.':'')
    }else if(name==='Serial.print'||name==='Serial.println'){
     serial+=pending;pending='';
     const text=serial.trimEnd().split('\n').at(-1)||'Blank line';
     add(null,'Send text to the computer',name==='Serial.print'?'print sends text through the serial port. The next value continues on the same line.':'println finishes this line of text and moves the cursor to the next line.',text.slice(-32),'serial',null,serial.trimEnd().split('\n').slice(-3).join('  ·  ').slice(-100))
    }else continue;
    handled=true
   }
   if(e.isDelay){
    add(last,'Wait '+e.value+' milliseconds','The outputs hold their current states during delay(). '+(last?state(last.c)+'. ':'')+'When the wait ends, the ESP32 continues with the next instruction.',e.value+' ms','wait',last?.gpio,'Simulated time · '+now+' → '+(now+e.value)+' ms')
   }else if(e.kind==='if'){
    add(null,'Test the condition',test+(e.value?'The condition is true. Execute the first branch.':'The condition is false. Skip the first branch and follow else if present.'),e.value?'True':'False','branch')
   }else if(!handled&&e.name){
    const q=/pin\d*$/i.test(e.name)&&byPin(e.value);
    if(q)add(q,'Name '+('GPIO '+e.value),e.name+' refers to this '+names[q.key].toLowerCase()+' connection. '+(q.key==='led'&&e.value===4?'The PDF wiring says GPIO 4 but its listing says 13. This example uses 4 throughout.':'The name lets the sketch reuse the same pin number.'),stored,'pin',e.value);
    else if(e.type==='Adafruit_SHT31')add(null,'Prepare the sensor library','This creates a software object for the SHT31. The sketch will use it to request temperature and humidity.',e.name);
    else add(null,'Store '+e.name,'The ESP32 saves this value in memory so the sketch can use it later.',stored)
   }else if(!handled)add(null,'Evaluate this instruction','The controller works out the expression on this line.',fmt(e.value))
  }
  const engine=ArduinoLab.machine(source,snapshot,{trace,now:()=>now,write:(c,v)=>writes.push({c,v}),print:t=>{pending+=t}});
  for(let n=0;n<256;n++){
   const {value}=engine.next();
   if(value===null){
    if(!frames.length)throw Error('Add an instruction to setup() or loop() to start the walkthrough.');
    if(frames.at(-1).phase==='loop()')frames.at(-1).note+=' Next, loop() repeats without setup().';
    return {frames}
   }
   now+=value
  }
  throw Error('Use fewer delay statements in one pass.')
 }
 return {prepare,scales,record,describe,fail,model:(stage,inspect)=>PinModel(stage,inspect,lab,names)}
}
