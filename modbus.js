'use strict';
(()=>{
 const $=s=>document.querySelector(s),{word,bytes,frame,checkBytes}=ModbusFrame;
 const pract=[
  ['tester','Simulate a sensor','Practise the desktop menus here. No software, COM port or hardware is accessed. Version labels can vary.','decode'],
  ['esp32','Connect the ESP32','Connect the automatic adapter to the ESP32, then wire the data pair to the PC adapter.','rtu'],
  ['control','Program the pump','Choose Run once. Change limitC from 24.0 to 28.0 near the top and run again. What happens at a water temperature of 25 °C?','registers'],
  ['project','Monitor the hydroponic farm','The starter rule and wiring are loaded. Run once. A simulated TCP client requests the RTU readings through a gateway. Look for flow, then block the pipe and run again. Clear the blockage and retry. Can you restore flow?','farm']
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
 const status=(s,c='')=>{
  $('#status').textContent=s;$('#status').className=c;
  $('#runNote').textContent=s;$('#runNote').className=c
 };
 const scene=ModbusScene(()=>{guide.refresh();invalidate('Wiring changed. Run again to test it.')});
 const guide=TesterGuide(scene,()=>{
  sliders();done=true;status('Activity complete. The tester is ready to answer.','ok');$('#next').hidden=false
 });
 let i,seen,done,timer,step=0;
 function stop(){clearTimeout(timer);timer=null;$('#repeat').textContent='Keep polling'}
 function monitor(text){
  const log=$('#serial');log.textContent=(log.textContent+text).slice(-4000);log.scrollTop=log.scrollHeight
 }
 function explain(n,focus=true){
  const notes=SensorSketch.notes;step=clamp(n,0,notes.length-1);
  const [start,end,title,info]=notes[step],code=$('#code');
  $('#stepTitle').textContent=(step+1)+' / '+notes.length+' · '+title;
  $('#stepNote').textContent=info;$('#earlier').disabled=!step;$('#later').disabled=step===notes.length-1;
  const a=code.value.indexOf(start),b=end?code.value.indexOf(end,a+1):code.value.length;
  if(a>=0&&b>a){
   if(focus)code.focus({preventScroll:true});
   code.setSelectionRange(a,b);
   code.scrollTop=Math.max(0,code.value.slice(0,a).split('\n').length-2)*parseFloat(getComputedStyle(code).lineHeight)
  }else $('#stepNote').textContent+=' Reset code to highlight the original lines.'
 }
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
  stop();scene.stop();display();scene.say(msg);$('#response').textContent='Waiting for a new request.';status(msg);$('#next').hidden=!done
 }
 function build(){
  const start=field('offset').value,all=start==='all';
  const body=[num('unit'),3,...word(all?0:+start),0,all?3:1];
  $('#request').value=tcp()?bytes([0,17,0,0,0,6,...body]):frame(body);
  $('#format').textContent=tcp()?'Transaction ID · protocol · length · unit · function · offset · count':'Device · function · offset · count · CRC (low byte first)';
  $('#path').textContent=i===7?'ESP32 → UART adapter → RS-485 pair → PowerHud on the PC':tcp()?'Network client → TCP gateway on ESP32 → serial sensor':'ESP32 → serial sensor over RS-485';
  $('#faultName').textContent=tcp()?'Return a different transaction ID':'Damage one reply byte';
 }
 function sliders(){
  $('#value').textContent=(num('ph')/100).toFixed(2);$('#degrees').textContent=(num('temp')/10).toFixed(1)
 }
 function reset(){
  i=Math.max(0,ids.indexOf(location.hash.slice(1).split('/')[0]));menu.value=ids[i];seen=new Set();done=false;
  $('#back').href='class2.html#'+(pract[i-6]?.[3]||ids[i]);$('#back').hidden=false;
  $('#number').textContent=i<6?'Lesson '+(i+1)+' of 6 · Practice':'Trainer practical '+(i-5)+' of 4';
  $('#task').textContent=tasks[i][0];$('#help').textContent=tasks[i][1];
  document.title=tasks[i][0]+' · Class 2 practice';
  stop();$('#serial').textContent='';
  document.body.dataset.lab=ids[i];
  $('#trainer').hidden=i>=6;$('#trail').hidden=i<6;$('#linkMap').hidden=i!==6&&i!==7;
  [...$('#trail').children].forEach((a,n)=>a.setAttribute('aria-current',n===i-6?'step':'false'));
  $('#traceDemo').hidden=i===6;$('#editor').hidden=i===6;$('#predict').hidden=i!==7;$('#advance').hidden=true;$('#result').textContent='';
  $('#request').readOnly=i>=6;
  $('#settings label:has(#mode)').hidden=i===7;
  $('#settings').hidden=i===6;
  $('#settings').append($('#pipe'));
  $('#settings').after($('#editor'));
  $('.control').append($('#feedback'));
  if(i>=7){
   $('.desk').append($('#editor'));$('#programArea').append($('#feedback'));
   if(i===9)$('#feedback').before($('#pipe'))
  }
  $('#settings').reset();field('mode').value=i===5||i===9?'tcp':'rtu';
  $('#code').value=SensorSketch.example;$('#editor').open=i>=7;
  $('#next').textContent=i===9?'Return to handbook':i===5?'Trainer practical →':i>=6?'Next activity →':'Next lesson →';
  $('#advance').textContent=$('#next').textContent;
  $('#advance').href=i===9?$('#back').href:'#'+ids[i+1];
  scene.reset(i!==7,[0,8,9].includes(i),i===7?'uart':i===6?'pair':'sensor');
  guide.start(i);sliders();build();explain(0,false);
  if(i===6){display();status('');$('#next').hidden=true}
  else invalidate(i===7?'Wire the ESP32 to the adapter, then connect the data pair.':i>=8?'Choose Run once to start.':'Ready. Send a request to read the sensor.');
  window.scrollTo(0,0);
  if(location.hash.endsWith('/trace')&&i!==6)player.open()
 }
 function reply(data,notes){
  const label=document.createElement('b'),code=document.createElement('code'),info=document.createElement('p');
  label.textContent='Reply';code.textContent=bytes(data);info.textContent=notes;$('#response').replaceChildren(label,code,info)
 }
 function fail(msg){
  display();status(msg,'warn');scene.say(msg,true)
 }
 function exchange(device,speed,offset,quantity,record,inputs){
  const program=device!==undefined;
  let str=$('#request').value.trim();
  if(program){
   const body=[device,3,...word(offset),...word(quantity)];
   str=tcp()?bytes([0,17,0,0,0,6,...body]):frame(body);
   if(record)record.request=str;else $('#request').value=str;
  }
  const missing=i===7?[...scene.missing('uart'),...scene.missing('pair')]:scene.missing();
  const fail=(message,error=226)=>({error,message});
  if(missing.length)return fail('Missing '+missing.join(', ')+'. Check both ends of each wire.');
  if(record)record.sent=true;
  if(!/^[a-f\d]{2}(?:\s+[a-f\d]{2})*$/i.test(str))return fail('Enter two hexadecimal digits per byte with spaces between them, or choose Rebuild.');
  const data=str.split(/\s+/).map(x=>parseInt(x,16)),network=tcp();
  if(data.length!==(network?12:8))return fail('This read needs '+(network?12:8)+' bytes. Choose Rebuild.');
  if(network&&bytes(data.slice(2,6))!=='00 00 00 06')return fail('Check the TCP header. Use protocol 0000 and length 0006 for this request.');
  if(!network&&frame(data.slice(0,6))!==bytes(data))return fail('Request CRC failed. The sensor ignores the request. Rebuild it to calculate a fresh CRC.');
  const [unit,fc,h,l,j,k]=data.slice(network?6:0),start=h*256+l,count=j*256+k;
  if((program?speed:num('rate'))!==9600)return fail('No serial reply. Set '+(program?'Serial2.begin':'the serial speed')+' to 9600 to match the sensor.');
  if(unit!==1)return fail('No reading. This sensor answers as device 1. Check the ID in your program or request.');
  if(fc!==3||!count||count>3)return fail('This simulator reads one to three holding registers using function 03. Choose Rebuild.');
  const fault=inputs?.fault??field('fault').checked,tx=data[0]*256+data[1],id=fault?(tx+1)%65536:tx;
  const values=[inputs?.temp??num('temp'),inputs?.ph??num('ph'),6],outOfRange=start+count>3;
  const body=outOfRange?[1,0x83,2]:[1,3,count*2,...values.slice(start,start+count).flatMap(word)];
  const result=network?[...word(id),0,0,...word(body.length),...body]:[...body,...checkBytes(body)];
  if(!network&&fault)result[3]^=1;
  if(record)record.reply=bytes(result);else scene.signal();
  const damaged=network?id!==tx:bytes(checkBytes(result.slice(0,-2)))!==bytes(result.slice(-2));
  if(damaged){
   const reason=network?'Transaction '+bytes(word(id))+' does not match '+bytes(word(tx))+'.':'The reply data changed after the CRC was calculated.';
   if(!record){seen.add(network?'id':'crc');reply(result,reason)}
   return fail((network?'Wrong transaction ID. ':'CRC failed. ')+'Reading discarded. Clear the fault and retry.',network?226:227)
  }
  if(outOfRange){if(!record)reply(result,'Exception 02 · illegal data address');return fail('Only offsets 0, 1 and 2 exist here. Try a smaller offset or quantity.',2)}
  const raw=[],notes=[],payload=result.slice(network?9:3);
  for(let n=0;n<count;n++){
   const r=start+n,x=payload[n*2]*256+payload[n*2+1];raw[r]=x;
   notes.push(bytes(word(x))+' → '+x+' × '+[0.1,0.01,0.1][r]+' = '+(x/[10,100,10][r]).toFixed(r===1?2:1)+[' °C',' pH',' mV'][r])
  }
  if(!record)reply(result,notes.join('\n'));
  return {raw,network,start,count}
 }
 function present(result,program){
  if(result.error){fail(result.message);return}
  const {raw,network,start,count}=result,temp=raw[0]==null?null:raw[0]/10;
  const pump=program?result.pump:temp!=null&&temp>24,flow=pump&&!field('block').checked,alert=pump&&!flow;
  display({temp,ph:raw[1],pump,flow,alert,valid:true});
  seen.add(network?'tcp':'rtu');if(alert)seen.add('blocked');if(flow)seen.add('flow');
  if(i===8&&program)seen.add(pump?'on':'off');
  if(i===9&&program&&network&&count===3){
   if(alert&&seen.has('running'))seen.add('alarm');
   if(flow&&seen.has('alarm'))seen.add('restored');
   if(flow)seen.add('running')
  }
  const complete=[seen.has('flow')&&seen.has('blocked'),seen.has('tcp')&&seen.has('rtu'),start===1&&count===1,!network&&seen.has('crc'),raw[1]===625,network&&seen.has('id'),raw[1]===625,program&&count===3&&!network,seen.has('on')&&seen.has('off'),seen.has('restored')][i];
  const feedback=['Try the other pipe condition.','Send using the other route.','Choose only offset 1.','Try a damaged RTU reply, then restore it.','Set pH to 6.25 and read it.','Try a mismatched TCP reply, then restore it.','Set pH to 6.25 and read it.', 'Run the sketch over RTU to read all three registers.','Run the program with a different threshold to switch the pump.',!seen.has('running')?'Run all three reads together via TCP with the pipe open.':!seen.has('alarm')?'Block the pipe and run the program again.':'Unblock the pipe and run again.'][i];
  const report=(network?'TCP ID matched. ':'RTU CRC passed. ')+(temp==null?'Temperature not requested. ':temp.toFixed(1)+' °C. ')+(program?'Sketch output · ':'Default rule · ')+(alert?'Pump on, but no flow. Check the pipe.':flow?'Pump on. Flow confirmed.':'Pump off.');
  done=done||complete;$('#next').hidden=!done;
  $('#advance').hidden=!done||i<7;
  status(report+' '+(complete?'Activity complete.':feedback),alert?'warn':complete?'ok':'');
  scene.say(report,alert)
 }
 function run(repeat){
  invalidate('Checking sketch…');$('#serial').textContent='';
  try{
   const cycle=SensorSketch.machine($('#code').value,exchange,monitor);
   function tick(){
    try{
     const result=cycle();present(result,true);
     if(repeat){
      $('#repeat').textContent='Stop polling';timer=setTimeout(tick,Math.max(350,result.wait))
     }
    }catch(e){stop();fail(e.message)}
   }
   tick()
  }catch(e){fail(e.message)}
 }
 $('#block').oninput=()=>{if(i===9&&!timer)invalidate('Pipe condition changed. Run again to check the flow.')};
 $('#settings').oninput=e=>{
  sliders();$('#result').textContent='';
  if(e.target.matches('select'))build();
  if(timer&&!e.target.matches('select'))return;
  invalidate('Settings changed. '+(i>=7?'Run the sketch again.':'Send another request.'))
 };
 $('#request').oninput=()=>invalidate('Edited request. Send to test it, or rebuild from the settings.');
 $('#build').onclick=()=>{build();invalidate('Request rebuilt from the settings.')};
 $('#send').onclick=()=>{invalidate('Checking request…');present(exchange(),false)};
 $('#run').onclick=()=>run(false);
 $('#repeat').onclick=()=>{if(timer){stop();status('Polling stopped. The last reading is shown.')}else run(true)};
 $('#code').oninput=()=>invalidate('Sketch edited. Choose Run once to test it.');
 $('#restore').onclick=()=>{$('#code').value=SensorSketch.example;explain(0);invalidate('Sketch restored. Choose Run once.')};
 $('#predict .choices').onclick=e=>{
  if(e.target.tagName!=='BUTTON')return;
  const correct=e.target.textContent==='7.00';
  $('#ph').value=700;sliders();
  $('#result').textContent=(correct?'Correct. ':'Try again. ')+'Each count is 0.01 pH. 700 ÷ 100 = 7.00. '+(timer?'Watch the next line.':'Choose Run once to check.')
 };
 $('#wipe').onclick=()=>$('#serial').textContent='';
 $('#earlier').onclick=()=>explain(step-1);$('#later').onclick=()=>explain(step+1);
 $('#download').onclick=()=>{
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([$('#code').value+'\n'],{type:'text/plain'}));
  a.href=url;a.download='HydroponicReader.ino';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 };
 window.addEventListener('pagehide',stop);
 menu.onchange=()=>location.hash=menu.value;
 $('#reset').onclick=reset;
 $('#next').onclick=()=>{if(i===9)$('#back').click();else location.hash=ids[i+1]};
 const player=SketchPlayer({stop,exchange,tcp});
 $('#watch').onclick=player.open;
 $('#traceDemo').onclick=player.open;
 window.addEventListener('hashchange',()=>{player.close(true);reset()});reset()
})();
