'use strict';
// Capture one isolated pass through the user's sketch. No UI or score changes while recording.
function recordSketch(source,exchange,network,blocked){
 const lines=source.split('\n'),frames=[];
 let current,serial='',pump=false,read={},lastOutput='';
 const fmt=x=>typeof x==='number'?String(+x.toFixed(5)):String(x);
 function add(focus,title,note,badge,route='',detail=''){
  frames.push({line:current.line,code:lines[current.line-1]?.trim()||'',focus,title,note,badge,route,detail,
   pump,flow:pump&&!blocked,serial})
 }
 function ask(device,baud,start,count){
  const meta={device,baud,start,count};
  read={...exchange(device,baud,start,count,meta),...meta};
  return read
 }
 function step(e){
  current=e;
  const get=name=>e.calls.find(c=>c.name===name);
  const pair=e.comparisons.at(-1),test=pair?fmt(pair.a)+' '+pair.op+' '+fmt(pair.b)+' is '+(pair.value?'true':'false')+'. ':'';
  const arg=get('digitalWrite'),print=get('Serial.print')||get('Serial.println');
  const from=get('node.getResponseBuffer');
  if(get('node.readHoldingRegisters')){
   const {count,start,device,sent,request,reply,error,message,raw}=read;
   const question='Read '+count+' holding register'+(count===1?'':'s')+' from offset '+start+' on device '+device+'.';
   if(!sent)add('bus','The request cannot get through',message,'Open circuit','broken');
   else{
    add('bus',network?'The gateway requests a reading':'The ESP32 asks PowerHud',question+' '+(network?'The lab gateway relays the TCP request over RS-485. The sketch uses RTU.':'The adapter puts the request on the A/B pair.'),'Read · 03','ask',request);
    if(!reply)add('cpu','No reply arrives',message+' The read returns '+error+'.','Timeout · '+error);
    else if(error)add('cpu','Reject the reply',message+' The read returns '+error+'.','Error '+error,'reject',reply);
    else{
     const counts=raw.slice(start,start+count).join(' · ');
     add('pc','PowerHud returns the data','PowerHud stands in for the sensor. These are raw counts, still waiting for conversion.',counts,'answer',reply);
     add('cpu','The ESP32 accepts the reply',(network?'The gateway matched the transaction. ':'The CRC check passed. ')+'The reply buffer now holds '+counts+'. The read returned 0 for success.',e.name?e.name+' = 0':'Read OK')
    }
   }
   if(e.kind!=='if')return
  }
  if(e.kind==='if'){
   add('cpu',e.value?'Enter the if branch':'Skip the if branch',test+(e.value?'Run the statements inside this block.':'Continue to the alternative path, if present.'),e.value?'True':'False');return
  }
  if(from){
   const n=from.args[0],val=fmt(e.value);
   add('cpu','Convert a register','Buffer slot '+n+' contains '+from.value+'. The expression on this line gives '+val+'. '+(['Temperature uses tenths of a degree.','pH uses hundredths.','Probe voltage uses tenths of a millivolt.'][read.start+n]||''),from.value+' → '+val);return
  }
  if(arg){
   const on=!!arg.args[1];
   add('relay','GPIO '+arg.args[0]+' goes '+(on?'HIGH':'LOW'),test+(on?'The ESP32 signals the driver. The separate power circuit runs the pump.':'The driver receives an off command. The pump stays off or stops.'),on?'HIGH · 1':'LOW · 0','drive');
   pump=on;
   if(on||read.request)add('pump',!on?'Pump off':blocked?'Pump on, pipe blocked':'Water circulates',!on?'The relay has removed pump power. No flow is detected.':blocked?'The motor has power but water cannot pass. A pump command alone does not prove flow.':'The powered motor moves water through the pipe. The flow indicator confirms movement in this model.',!on?'Off':blocked?'No flow':'Flow detected','power');
   return
  }
  if(print){
   const recent=serial.trimEnd().split('\n').at(-1)||'New line';
   add('pc','Write to the Serial Monitor','The ESP32 sends '+JSON.stringify(lastOutput.replace(/\n$/,''))+' to the USB console. '+(print.name.endsWith('println')?'The next output starts on a new line.':'The next output stays on this line.'),recent.slice(-32),'print',serial.trimEnd().split('\n').slice(-3).join('  ·  '));return
  }
  if(get('Serial.begin'))add('pc','Open the Serial Monitor','The computer listens for text at 115200 baud. This USB connection is separate from the Modbus cable.','USB · 115200','console');
  else if(get('Serial2.begin'))add('bus','Open the sensor port','Pin 17 sends bytes and pin 16 receives them. The automatic adapter converts those signals to RS-485.',get('Serial2.begin').args[0]+' · 8N1','serial');
  else if(get('node.begin'))add('pc','Choose a device','The ESP32 remembers which device to ask on Serial2. PowerHud is configured as device 1. No request has gone out yet.','ID '+get('node.begin').args[0]);
  else if(get('pinMode'))add('cpu','Prepare an output','GPIO '+get('pinMode').args[0]+' is now an output for the driver. It carries a control signal, not motor power.','GPIO '+get('pinMode').args[0]);
  else if(e.kind==='expr'&&e.calls.length)add('cpu','Execute the instruction','The ESP32 evaluates the function on this line.','ESP32');
  else if(e.type==='ModbusMaster')add('cpu','Create the Modbus client','The sketch creates '+e.name+' in ESP32 memory. It will ask PowerHud for sensor readings. Select any labeled component to inspect it.','Modbus client');
  else if(e.name)add('cpu','Store '+e.name,(e.name==='pumpPin'?'This is the GPIO connected to the simulated pump driver.':e.name==='limitC'?'This is the practice temperature threshold in °C. Change it in the editor to try a different rule.':'The ESP32 saves this value so another instruction can use it.'),e.name+' = '+fmt(e.value));
  else add(pump?'pump':'cpu','Wait before the next poll','The sketch waits '+e.value+' milliseconds. The output keeps its state. The next pass starts at loop(), without repeating setup().',e.value+' ms','wait')
 }
 const engine=SensorSketch.machine(source,ask,t=>{lastOutput=t;serial+=t},step);
 const result=engine();
 if(!frames.length)throw Error('There are no executable statements to show.');
 return {frames,result}
}
