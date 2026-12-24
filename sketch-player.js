'use strict';
function SketchPlayer({stop,exchange,tcp,board}){
 document.body.insertAdjacentHTML('beforeend',`<dialog id="player" aria-labelledby="tr-name">
<div class="tr-bar"><strong id="tr-name">Arduino in 3D</strong><span id="tr-count"></span><small class="tr-hint">Drag to rotate · Select a component to inspect it</small>
<button id="tr-input" aria-controls="tr-options" aria-expanded="false">Experiment</button>
<button id="tr-exit" aria-label="Close 3D player">✕</button></div>
<form hidden id="tr-options">
<label>Water °C <output id="tr-deg"></output><input id="tr-temp" type="range" min="150" max="350"></label>
<label>pH <output id="tr-acid"></output><input id="tr-ph" type="range" min="0" max="1400"></label>
<label><input id="tr-fault" type="checkbox"> <span id="tr-fault-label"></span></label>
<label><input id="tr-block" type="checkbox"> Block pipe</label>
<button id="tr-rerun" type="submit">Run with changes</button>
<small>Changes apply to this walkthrough only.</small>
</form>
<div id="tr-stage">
<canvas aria-label="Rotatable 3D view of the Arduino sketch"></canvas>
<div class="tr-tags"></div><span class="tr-dot"></span><b class="tr-value"></b>
<div class="tr-view"><button id="tr-wide">Overview</button><button id="tr-focus">Focus</button><button id="tr-out" aria-label="Zoom out">−</button><button id="tr-in" aria-label="Zoom in">+</button></div>
</div>
<section id="tr-copy" aria-live="polite" aria-atomic="true">
<div class="tr-code"><span id="tr-line"></span><code id="tr-code"></code></div>
<h2 id="tr-title"></h2><p id="tr-note"></p><div id="tr-bytes"></div>
</section>
<div class="tr-nav"><input type="range" id="tr-seek" min="1" aria-label="Execution step">
<button id="tr-first" aria-label="Restart walkthrough">↺</button>
<button id="tr-back">Back</button><button id="tr-play">Play</button><button id="tr-next">Next</button>
<select id="tr-speed" aria-label="Playback speed"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select></div>
</dialog>`);
 const $=id=>document.getElementById('tr-'+id),dialog=document.getElementById('player');
 const parts=board?null:{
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
  const part=board?board.describe(key,frames[index]):parts[key];
  $('title').textContent=part[0];$('note').textContent=part[1];
  $('bytes').textContent='Choose Focus to return to this instruction.';$('line').textContent='Inspect';$('code').textContent=board?part[2]:key==='pump'?frames[index].flow?'Flow detected':frames[index].pump?'Pump on · no flow':'Pump off':part[0]
 }
 function show(n){
  index=clamp(n,0,frames.length-1);inspecting=false;
  const f=frames[index],last=index===frames.length-1;
  dialog.dataset.focus=f.focus;dialog.dataset.route=f.route;if(!board){dialog.dataset.pump=f.pump?'on':'off';dialog.dataset.flow=String(f.flow)}
  $('count').textContent=(index+1)+' / '+frames.length;
  $('line').textContent='Line '+f.line+(f.phase?' · '+f.phase:'');$('code').textContent=f.code;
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
  if(board)return board.scales();
  $('deg').value=(+$('temp').value/10).toFixed(1);$('acid').value=(+$('ph').value/100).toFixed(2)
 }
 function record(again){
  pause();settings(false);
  const vals=board?null:{temp:+$('temp').value,ph:+$('ph').value,block:$('block').checked,fault:$('fault').checked};
  try{
   const read=(...args)=>exchange(...args,vals);
   const take=board?board.record(source):recordSketch(source,read,tcp(),vals.block);
   frames=take.frames;
   if(!dialog.open)dialog.showModal();
   model??=(board?board.model:SketchModel)($('stage'),inspect);
   $('seek').max=frames.length;
   const request=frames.findIndex(f=>board?['read','write'].includes(f.route):f.route==='ask'||f.route==='broken');
   show(again&&request>=0?request:0)
  }catch(err){
   close();if(board){board.fail(err);return}const editor=document.getElementById('editor');
   editor.open=true;
   const note=document.getElementById('runNote');note.textContent=err.message;note.className='warn';note.scrollIntoView({block:'center'})
  }
 }
 function open(){
  stop();
  if(board){
   dialog.classList.add('pin-player');source=board.prepare($('options'));scales();record(false);return
  }
  source=document.getElementById('code').value;
  for(const id of ['temp','ph'])$(id).value=document.getElementById(id).value;
  for(const id of ['fault','block'])$(id).checked=document.getElementById(id).checked;
  $('fault-label').textContent=tcp()?'Mismatch TCP reply ID':'Damage the RTU reply';
  scales();record(false)
 }
 function close(navigating=false){
  pause();model?.stop();
  if(dialog.open)dialog.close();
  if(navigating!==true&&/\/(trace|blink|climate)$/.test(location.hash))history.replaceState(null,'',location.hash.slice(0,location.hash.lastIndexOf('/')))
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
