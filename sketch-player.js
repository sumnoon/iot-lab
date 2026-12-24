'use strict';
function SketchPlayer({stop,exchange,tcp}){
 const $=id=>document.getElementById('tr-'+id),dialog=document.getElementById('player');
 const parts={
  pc:['PowerHud and the console','Two programs share this computer. PowerHud answers as a sensor on one USB port. Serial Monitor receives text on another.'],
  bus:['The serial link','One adapter connects to the computer. Another translates the ESP32’s UART signals. A and B carry requests and replies on the same pair.'],
  cpu:['The ESP32','The controller asks the questions, converts the reply into measurements and decides when to request circulation.'],
  relay:['The pump driver','GPIO 25 supplies the command. The driver switches a separate power supply for the pump.'],
  pump:['The pump and outlet','The motor can run while the pipe is blocked. Watch for water at the outlet as well as the power signal.']
 };
 let model,frames,source,index=0,timer,inspecting=false;
 function pause(){
  clearTimeout(timer);timer=null;$('play').textContent='Play';$('play').setAttribute('aria-pressed','false')
 }
 function inspect(key){
  pause();inspecting=true;model.focus(key);
  $('title').textContent=parts[key][0];$('note').textContent=parts[key][1];
  $('bytes').textContent='Choose Focus to return to this instruction.';$('line').textContent='Inspect';$('code').textContent=key==='pump'?frames[index].flow?'Flow detected':frames[index].pump?'Pump on · no flow':'Pump off':parts[key][0]
 }
 function show(n){
  index=clamp(n,0,frames.length-1);inspecting=false;
  const f=frames[index],last=index===frames.length-1;
  dialog.dataset.focus=f.focus;dialog.dataset.route=f.route;dialog.dataset.pump=f.pump?'on':'off';dialog.dataset.flow=String(f.flow);
  $('count').textContent=(index+1)+' / '+frames.length;
  $('line').textContent='Line '+f.line;$('code').textContent=f.code;
  $('title').textContent=f.title;$('note').textContent=f.note;
  $('bytes').textContent=f.detail;
  $('seek').value=index+1;$('seek').setAttribute('aria-valuetext','Step '+(index+1)+' of '+frames.length+', line '+f.line);
  $('back').disabled=!index;$('next').textContent=last?'Replay':'Next';
  model.show(f);
  if(last)pause()
 }
 function go(n){pause();show(n)}
 function play(){
  if(timer){pause();return}
  if(inspecting||index===frames.length-1)show(inspecting?index:0);
  $('play').textContent='Pause';$('play').setAttribute('aria-pressed','true');
  function schedule(){
   const f=frames[index];
   const ms=Math.max(2450,f.note.length*32,f.detail?3550:0);
   timer=setTimeout(()=>{show(index+1);if(timer)schedule()},ms/Number($('speed').value))
  }
  schedule()
 }
 function settings(visible){
  $('options').hidden=!visible;$('input').setAttribute('aria-expanded',visible);if(visible)pause()
 }
 function scales(){
  $('deg').value=(+$('temp').value/10).toFixed(1);$('acid').value=(+$('ph').value/100).toFixed(2)
 }
 function record(again){
  pause();settings(false);
  const vals={temp:+$('temp').value,ph:+$('ph').value,block:$('block').checked,fault:$('fault').checked};
  try{
   const read=(...args)=>exchange(...args,vals);
   const take=recordSketch(source,read,tcp(),vals.block);
   frames=take.frames;
   if(!dialog.open)dialog.showModal();
   model??=SketchModel($('stage'),inspect);
   $('seek').max=frames.length;
   const request=frames.findIndex(f=>f.route==='ask'||f.route==='broken');
   show(again&&request>=0?request:0)
  }catch(err){
   close();const editor=document.getElementById('editor');
   editor.open=true;
   const note=document.getElementById('runNote');note.textContent=err.message;note.className='warn';note.scrollIntoView({block:'center'})
  }
 }
 function open(){
  stop();source=document.getElementById('code').value;
  for(const id of ['temp','ph'])$(id).value=document.getElementById(id).value;
  for(const id of ['fault','block'])$(id).checked=document.getElementById(id).checked;
  $('fault-label').textContent=tcp()?'Mismatch TCP reply ID':'Damage the RTU reply';
  scales();record(false)
 }
 function close(navigating=false){
  pause();model?.stop();
  if(dialog.open)dialog.close();
  if(navigating!==true&&location.hash.endsWith('/trace'))history.replaceState(null,'',location.hash.slice(0,-6))
 }
 $('exit').onclick=close;
 dialog.oncancel=e=>{e.preventDefault();if(!$('options').hidden)settings(false);else close()};
 $('input').onclick=()=>settings($('options').hidden);
 $('options').oninput=scales;
 $('options').onsubmit=e=>{e.preventDefault();record(true)};
 $('first').onclick=()=>go(0);$('back').onclick=()=>go(index-1);
 $('next').onclick=()=>go((index+1)%frames.length);
 $('play').onclick=play;$('seek').oninput=()=>go(+$('seek').value-1);
 $('wide').onclick=()=>{pause();if(inspecting)show(index);model.overview()};
 $('focus').onclick=()=>go(index);$('in').onclick=()=>model.zoom(.83);$('out').onclick=()=>model.zoom(1.2);
 dialog.onkeydown=e=>{
  if(e.target.matches('input,select')||!$('options').hidden)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(index+(e.key==='ArrowLeft'?-1:1))}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 window.addEventListener('pagehide',close);
 return {open,close}
}
