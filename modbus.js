'use strict';
(()=>{
 const $=s=>document.querySelector(s),{word,bytes,frame,checkBytes}=ModbusFrame;
 const pract=[
  ['tester','Simulate a sensor','In class, the trainer uses PowerHud Modbus Tester. Here the sliders stand in for the sensor. Set water pH to 6.25 using the slider and send a request. Look for 625 counts in the reply.','decode'],
  ['esp32','Connect the ESP32','Connect V+ and 0V for power, then A and B for data. Run the program to read all three registers. The board includes a simulated RS-485 interface.','rtu'],
  ['control','Program the pump','Run the program with a 24 °C threshold. Change 24 to 28 and run it again. What happens at a water temperature of 25 °C?','registers'],
  ['project','Monitor the hydroponic farm','The starter rule and wiring are loaded. Run the program via TCP. Look for flow, then block the pipe and run again. Clear the blockage and retry. Can you restore flow?','farm']
 ];
 const tasks=[
  ['Check the water flow','Send a request at 25 °C. The sample rule starts circulation above 24 °C. Block the pipe and send again. Watch the outlet and flow indicator.'],
  ['Compare two routes','Send over serial RTU, then switch to TCP via gateway and send again. Compare the request bytes below. The serial pair stays in place behind the gateway.'],
  ['Find the pH register','Choose just the pH register and send. The second register has offset 1 because counting starts at zero. Try offset 3 to see an exception.'],
  ['Catch a damaged reply','Enable a damaged reply and send over serial RTU. The CRC check should fail. Turn the fault off and send again to get a valid reading.'],
  ['Decode a water sample','Set water pH to 6.25. Send a request and compare the two pH bytes with the raw count and decimal reading.'],
  ['Match the transaction','Send with a different reply ID via TCP. Then clear the fault and try again. The reply must echo the question’s transaction ID.'],
  ...pract.map(a=>a.slice(1,3))
 ];
 const ids=[...modbusLessons.map(l=>l.id),...pract.map(p=>p[0])];
 const menu=$('#mission');
 for(const [name,items] of [['Handbook practice',modbusLessons.map(l=>l.short)],['Trainer practical',pract.map(a=>a[1])]]){
  const group=document.createElement('optgroup');group.label=name;
  items.forEach((title,i)=>group.append(new Option((i+1)+' · '+title,ids[name==='Trainer practical'?6+i:i])));
  menu.append(group)
 }
 const field=id=>$('#'+id),num=id=>Number(field(id).value),tcp=()=>field('mode').value==='tcp';
 const status=(s,c='')=>{$('#status').textContent=s;$('#status').className=c};
 const scene=ModbusScene(()=>invalidate('Wiring changed. Send again to test it.'));
 const template='readHolding(1, 0, 3);\nfloat tempC = reg[0] * 0.1;\nbool pump = tempC > 24;';
 let i,seen,done;
 function display(s={}){
  const labels=[['Temperature',s.temp==null?'—':s.temp.toFixed(1)+' °C'],['pH',s.ph==null?'—':(s.ph/100).toFixed(2)],['Pump',s.pump?'On':s.temp==null?'Idle':'Off'],['Flow',s.flow?'Detected':s.alert?'Blocked':s.temp==null?'—':'None']];
  $('#dashboard').replaceChildren(...labels.map(([k,v])=>{
   const el=document.createElement('div');el.textContent=k;
   const b=document.createElement('b');b.textContent=v;el.append(b);return el
  }));
  $('#dashboard').className=s.alert?'warning':'';
  scene.update(s)
 }
 function invalidate(msg){
  scene.stop();display();scene.say(msg);$('#response').textContent='Waiting for a new request.';status(msg);$('#next').hidden=!done
 }
 function build(){
  const start=field('offset').value,all=start==='all';
  const body=[num('unit'),3,...word(all?0:+start),0,all?3:1];
  $('#request').value=tcp()?bytes([0,17,0,0,0,6,...body]):frame(body);
  $('#format').textContent=tcp()?'Transaction ID · protocol · length · unit · function · offset · count':'Device · function · offset · count · CRC (low byte first)';
  $('#path').textContent=tcp()?'Network client → TCP gateway on ESP32 → serial sensor':'ESP32 → serial sensor over RS-485';
  $('#faultName').textContent=tcp()?'Return a different transaction ID':'Damage one reply byte';
 }
 function sliders(){
  $('#value').textContent=(num('ph')/100).toFixed(2);$('#degrees').textContent=(num('temp')/10).toFixed(1)
 }
 function reset(){
  i=Math.max(0,ids.indexOf(location.hash.slice(1)));menu.value=ids[i];seen=new Set();done=false;
  $('#back').href='class2.html#'+(pract[i-6]?.[3]||ids[i]);$('#back').hidden=false;
  $('#number').textContent=i<6?'Lesson '+(i+1)+' of 6 · Practice':'Trainer practical '+(i-5)+' of 4';
  $('#task').textContent=tasks[i][0];$('#help').textContent=tasks[i][1];
  document.title=tasks[i][0]+' · Class 2 practice';
  $('#trainer').hidden=i>=6;
  $('#settings').append($('#pipe'));
  $('#settings').after($('#editor'));
  $('.control').append($('#feedback'));
  if(i>=7){
   $('#programArea').append($('#editor'),$('#feedback'));
   if(i===9)$('#editor').before($('#pipe'))
  }
  $('#settings').reset();field('mode').value=i===5||i===9?'tcp':'rtu';
  $('#code').value=template;$('#editor').open=i>=7;
  $('#next').textContent=i===9?'Return to handbook':i===5?'Trainer practical →':i>=6?'Next activity →':'Next lesson →';
  scene.reset(i!==7,[0,8,9].includes(i));sliders();build();
  invalidate(i===7?'Connect four wires, then run the program.':i>=8?'Run the program to start.':'Ready. Send a request to read the sensor.');
  window.scrollTo(0,0)
 }
 function reply(data,notes){
  const label=document.createElement('b'),code=document.createElement('code'),info=document.createElement('p');
  label.textContent='Reply';code.textContent=bytes(data);info.textContent=notes;$('#response').replaceChildren(label,code,info)
 }
 function fail(msg){
  status(msg,'warn');scene.say(msg,true)
 }
 function execute(program){
  invalidate('Checking request…');
  let op='>',limit=24;
  if(program){
   const code=$('#code').value.trim().split(/\r?\n/).map(s=>s.replace(/\s+/g,''));
   const a=/^readHolding\(([12]),([0-3]),([1-3])\);$/.exec(code[0]);
   const c=/^boolpump=tempC(>=|<=|>|<)(\d{1,3}(?:\.\d+)?);$/.exec(code[2]);
   if(!a)return fail('Line 1 needs readHolding(device, offset, count); Use device 1 or 2, offset 0–3 and count 1–3.');
   if(code[1]!=='floattempC=reg[0]*0.1;')return fail('Line 2 must convert register 0 from tenths of a degree. Use Reset code to restore the example.');
   if(!c||code.length!==3)return fail('Line 3 needs a comparison such as bool pump = tempC > 24; Use exactly three lines.');
   op=c[1];limit=+c[2];
   field('unit').value=a[1];
   const choice=a[3]==='1'?a[2]:a[2]==='0'&&a[3]==='3'?'all':'custom';
   if(choice==='custom')return fail('This practice editor supports one register or all three starting at 0. Try readHolding(1, 0, 3);');
   field('offset').value=choice;build()
  }
  const missing=scene.missing();
  if(missing.length)return fail('Missing '+missing.join(', ')+'. '+(missing.includes('V+')||missing.includes('0V')?'The sensor needs a supply and return.':'Both data wires must be connected.')+' Use View wiring to check.');
  const str=$('#request').value.trim();
  if(!/^[a-f\d]{2}(?:\s+[a-f\d]{2})*$/i.test(str))return fail('Enter two hexadecimal digits per byte with spaces between them, or choose Rebuild.');
  const data=str.split(/\s+/).map(x=>parseInt(x,16)),network=tcp();
  if(data.length!==(network?12:8))return fail('This read needs '+(network?12:8)+' bytes. Choose Rebuild.');
  if(network&&bytes(data.slice(2,6))!=='00 00 00 06')return fail('Check the TCP header. Use protocol 0000 and length 0006 for this request.');
  if(!network&&frame(data.slice(0,6))!==bytes(data))return fail('Request CRC failed. The sensor ignores the request. Rebuild it to calculate a fresh CRC.');
  const [unit,fc,h,l,j,k]=data.slice(network?6:0),start=h*256+l,count=j*256+k;
  if(num('rate')!==9600)return fail('No serial reply. Set the serial speed to 9600 bit/s to match the sensor.');
  if(unit!==1)return fail('No reading. This sensor answers as device 1. Check the ID in your program or request.');
  if(fc!==3||!count||count>3)return fail('This simulator reads one to three holding registers using function 03. Choose Rebuild.');
  const fault=field('fault').checked,tx=data[0]*256+data[1],id=fault?(tx+1)%65536:tx;
  const values=[num('temp'),num('ph'),6],outOfRange=start+count>3;
  const body=outOfRange?[1,0x83,2]:[1,3,count*2,...values.slice(start,start+count).flatMap(word)];
  const result=network?[...word(id),0,0,...word(body.length),...body]:[...body,...checkBytes(body)];
  if(!network&&fault)result[3]^=1;
  scene.signal();
  const damaged=network?id!==tx:bytes(checkBytes(result.slice(0,-2)))!==bytes(result.slice(-2));
  if(damaged){
   const reason=network?'Transaction '+bytes(word(id))+' does not match '+bytes(word(tx))+'.':'The reply data changed after the CRC was calculated.';
   seen.add(network?'id':'crc');reply(result,reason);
   return fail((network?'Wrong transaction ID. ':'CRC failed. ')+'Reading discarded. Clear the fault and retry.')
  }
  if(outOfRange){reply(result,'Exception 02 · illegal data address');return fail('Only offsets 0, 1 and 2 exist here. Try a smaller offset or quantity.')}
  const raw=[],notes=[],payload=result.slice(network?9:3);
  for(let n=0;n<count;n++){
   const r=start+n,x=payload[n*2]*256+payload[n*2+1];raw[r]=x;
   notes.push(bytes(word(x))+' → '+x+' × '+[0.1,0.01,0.1][r]+' = '+(x/[10,100,10][r]).toFixed(r===1?2:1)+[' °C',' pH',' mV'][r])
  }
  reply(result,notes.join('\n'));
  if(program&&raw[0]==null)return fail('The read worked, but your program needs temperature at offset 0. Change line 1 to readHolding(1, 0, 3);');
  const temp=raw[0]==null?null:raw[0]/10;
  const pump=temp!=null&&({'>':temp>limit,'<':temp<limit,'>=':temp>=limit,'<=':temp<=limit})[op],flow=pump&&!field('block').checked,alert=pump&&!flow;
  display({temp,ph:raw[1],pump,flow,alert,valid:true});
  seen.add(network?'tcp':'rtu');if(alert)seen.add('blocked');if(flow)seen.add('flow');
  if(i===8&&program)seen.add(pump?'on':'off');
  if(i===9&&program&&network&&count===3){
   if(alert&&seen.has('running'))seen.add('alarm');
   if(flow&&seen.has('alarm'))seen.add('restored');
   if(flow)seen.add('running')
  }
  const complete=[seen.has('flow')&&seen.has('blocked'),seen.has('tcp')&&seen.has('rtu'),start===1&&count===1,!network&&seen.has('crc'),raw[1]===625,network&&seen.has('id'),raw[1]===625,program&&count===3&&!network,seen.has('on')&&seen.has('off'),seen.has('restored')][i];
  const feedback=['Try the other pipe condition.','Send using the other route.','Choose only offset 1.','Try a damaged RTU reply, then restore it.','Set pH to 6.25 and read it.','Try a mismatched TCP reply, then restore it.','Set pH to 6.25 and read it.', 'Run the program over RTU to read all three registers.','Run the program with a different threshold to switch the pump.',!seen.has('running')?'Run all three reads together via TCP with the pipe open.':!seen.has('alarm')?'Block the pipe and run the program again.':'Unblock the pipe and run again.'][i];
  const report=(network?'TCP ID matched. ':'RTU CRC passed. ')+(temp==null?'Temperature was not requested. Pump idle.':(program?'Program':'Default rule')+' checks '+temp.toFixed(1)+' '+op+' '+limit+' °C. '+(alert?'Pump on, but no flow. Check the pipe.':flow?'Pump on. Flow confirmed.':'Pump off.'));
  done=done||complete;$('#next').hidden=!done;
  status(report+' '+(complete?'Activity complete.':feedback),alert?'warn':complete?'ok':'');
  scene.say(report,alert)
 }
 $('#block').oninput=()=>{if(i===9)invalidate('Pipe condition changed. Run again to check the flow.')};
 $('#settings').oninput=e=>{
  sliders();
  if(e.target.matches('select'))build();
  invalidate('Settings changed. '+(i>=7?'Run the program again.':'Send another request.'))
 };
 $('#request').oninput=()=>invalidate('Edited request. Send to test it, or rebuild from the settings.');
 $('#build').onclick=()=>{build();invalidate('Request rebuilt from the settings.')};
 $('#send').onclick=()=>execute(false);$('#run').onclick=()=>execute(true);
 $('#code').oninput=()=>invalidate('Program edited. Choose Run program to test it.');
 $('#restore').onclick=()=>{$('#code').value=template;invalidate('Example restored. Run the program.')};
 menu.onchange=()=>location.hash=menu.value;
 $('#reset').onclick=reset;
 $('#next').onclick=()=>{if(i===9)$('#back').click();else location.hash=ids[i+1]};
 window.addEventListener('hashchange',reset);reset()
})();
