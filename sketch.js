'use strict';
function sketchEditor(root,lab){
 const add=(tag,id,cls='')=>{const n=document.createElement(tag);n.id=id;n.className=cls;n.hidden=true;root.append(n);return n};
 const launch=add('button','codePick','float'),drawer=add('section','sketchPanel');
 launch.title='Arduino sketch (C)';launch.textContent='</> Code';
 drawer.setAttribute('aria-label','Arduino editor');
 drawer.innerHTML=`
 <div class="sk-head"><strong>Arduino</strong><button id="skWatch">▶ Follow in 3D</button><button id="skClose" aria-label="Hide code (Esc)" title="Hide code">${Studio.svg(Studio.path.close)}</button></div>
 <div class="sk-tools"><button id="skRun" title="Ctrl + Enter">▶ Run</button><button id="skReset" title="Regenerate the wiring example">Reset</button><button id="skUndo" hidden>Restore edits</button><button id="skHelp" aria-expanded="false" title="Supported code">Help</button></div>
 <div id="skInfo" role="status"></div>
 <div id="skGuide" hidden><b>Follow in 3D</b> stops live operation and replays one simulated setup and loop with your wiring and sketch. Experiment adjusts playback inputs only.<br><br><b>Arduino subset</b> · Edit the sketch and press Ctrl + Enter. Use constants, numeric variables, arithmetic, comparisons, if / else, setup(), loop(), millis() and delay().<br><br>Use pinMode, digitalRead, digitalWrite, analogRead, analogWrite, map, constrain, Serial.print and Serial.println. This lab models Wire and Adafruit_SHT31. It uses simplified numeric precision and timing. Other libraries and arbitrary C++ require a full toolchain.<br><br>Moving a wire updates its pin. Adding or removing a module regenerates the example. Restore edits retrieves your last custom draft. Press C on the board to reopen.</div>
 <div class="sk-work"><div class="sk-lines" aria-hidden="true"></div><pre id="skPaint" aria-hidden="true"></pre><textarea id="skCode" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" wrap="off" aria-label="Editable Arduino sketch"></textarea></div>
 <div id="skInputs"></div>
 <div class="sk-monitor"><div><b>Serial monitor</b><button id="skClear">Clear</button></div><pre id="skSerial" tabindex="0"></pre></div>`;
 const get=s=>drawer.querySelector(s),editor=get('#skCode'),info=get('#skInfo'),serial=get('#skSerial'),btn=get('#skRun');
 let running=false,timer,parts=[],defaults='',backup='',structure='',report='',incomplete=false,generated=null;
 const output=q=>['led','valve','fan'].includes(q.key);
 function template(parts){
  const names=new Map(),decl=[],setup=['Serial.begin(115200);'],loop=[],end=[],includes=[],notes=[];
  if(parts.some(q=>q.key==='sht'))includes.push('#include <Wire.h>','#include <Adafruit_SHT31.h>');
  for(const q of parts){
   const seq=(names.get(q.key)||0)+1;names.set(q.key,seq);
   const suffix=seq===1?'':seq;
   const name=({led:'led',fan:'fan',valve:'valve',sht:'sda',adc:'analog',switch:'switch'})[q.key]+'Pin'+suffix;
   const define=(n,id)=>decl.push('const int '+n+' = '+id+';');
   const read=(title,expr)=>loop.push('Serial.print("'+title+' ");','Serial.println('+expr+');');
   if(q.missing)notes.push('// '+q.title+' needs '+q.missing);
   define(name,q.gpio);
   if(q.key==='sht'){
    const clk='sclPin'+suffix,s='sht'+suffix;
    define(clk,q.clock);decl.push('Adafruit_SHT31 '+s+';');
    setup.push('Wire.begin('+name+', '+clk+');',s+'.begin(0x44);');
    read('Temp C',s+'.readTemperature()');read('RH %',s+'.readHumidity()')
   }else{
    setup.push('pinMode('+name+', '+(q.key==='switch'?'INPUT_PULLUP':q.key==='adc'?'INPUT':'OUTPUT')+');');
    if(q.key==='led'){
     if(parts.some(p=>p.key==='switch')){
      loop.push('if (digitalRead(switchPin) == LOW) {','  digitalWrite('+name+', HIGH);','} else {','  digitalWrite('+name+', LOW);','}')
     }else{loop.push('digitalWrite('+name+', HIGH);');end.push('digitalWrite('+name+', LOW);')}
    }
    if(q.key==='fan')loop.push('analogWrite('+name+', 153);');
    if(q.key==='valve')loop.push('digitalWrite('+name+', LOW);');
    if(q.key==='switch')read('Switch', 'digitalRead('+name+')');
    if(q.key==='adc')read('ADC', 'analogRead('+name+')')
   }
  }
  if(!parts.length)notes.push('// Click an ESP32 pin to add a device.');
  const fn=(name,lines)=>'void '+name+'() {\n  '+lines.join('\n  ')+'\n}';
  const body=[...includes,...decl,'',fn('setup',setup),'',fn('loop',[...loop,'delay(500);',...end,...(end.length?['delay(500);']:[])])].join('\n').trim();
  return {notes:notes.length?notes.join('\n')+'\n':'',decl,body}
 }
 function status(msg,mode=''){info.textContent=msg;info.dataset.mode=mode}
 function syncScroll(){
  get('#skPaint').scrollTop=editor.scrollTop;get('#skPaint').scrollLeft=editor.scrollLeft;
  get('.sk-lines').scrollTop=editor.scrollTop
 }
 function paint(){
  const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const rx=/\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|\b(?:const|int|float|bool|void|if|else|unsigned|long|double|byte|Adafruit_SHT31)\b|\b(?:HIGH|LOW|OUTPUT|INPUT_PULLUP|INPUT|true|false|0x\w+|\d+\.?\d*)\b|\b\w+(?=\s*\()/g;
  let pos=0,out='';
  for(const m of editor.value.matchAll(rx)){
   const t=m[0],kind=t.startsWith('//')?'comment':t.startsWith('"')?'str':/^[A-Z0-9]/.test(t)?'num':editor.value.slice(m.index+t.length).trimStart().startsWith('(')?'fn':'type';
   out+=esc(editor.value.slice(pos,m.index))+'<span class="tok-'+kind+'">'+esc(t)+'</span>';pos=m.index+t.length
  }
  get('#skPaint').innerHTML=out+esc(editor.value.slice(pos))+'\n';
  get('.sk-lines').textContent=editor.value.split('\n').map((_,i)=>i+1).join('\n')+'\n';syncScroll()
 }
 function setCode(v){editor.value=v;paint()}
 function saveDraft(){backup=editor.value;get('#skUndo').hidden=false}
 function state(){
  if(incomplete)status(report,'warn');
  else status(editor.value===defaults?'Synced with wiring':'Edited · Run to apply')
 }
 function updateInputs(){
  const box=get('#skInputs');box.replaceChildren();
  for(const q of parts.filter(p=>!output(p))){
   const {c}=q;
   for(const key of c.key==='sht'?['val','hum']:['val']){
    const row=document.createElement('label'),title=document.createElement('span'),v=document.createElement('b');
    const field=c.key==='switch'?document.createElement('button'):document.createElement('input');
    title.textContent=({switch:'Float',sht:key==='val'?'Temp':'Humidity',adc:'Pressure'})[c.key]+' · '+q.gpio;
    const refresh=()=>{
     if(c.key==='switch'){field.textContent=c.val?'Closed':'Open';v.textContent=c.val?'LOW':'HIGH'}
     else {field.value=c[key];v.textContent=c[key]+(c.key==='sht'?key==='val'?' °C':' %':' bar')}
    };
    field.disabled=!!q.missing;
    if(c.key==='switch')field.onclick=()=>{c.val=+!c.val;refresh();lab.repaint()};
    else{
     field.type='range';field.min=0;field.max=c.key==='sht'&&key==='val'?55:100;
     field.oninput=()=>{c[key]=+field.value;refresh();lab.repaint()}
    }
    row.append(title,field,v);box.append(row);refresh()
   }
  }
  box.hidden=!box.childElementCount
 }
 function sync(){
  stop();
  parts=lab.parts();
  const t=template(parts),next=t.notes+t.body,key=parts.map(q=>q.key+q.c.slot).join('|');
  const wasEdited=editor.value!==defaults;
  if(wasEdited&&structure===key&&generated){
   let v=editor.value;
   if(generated.notes&&v.startsWith(generated.notes))v=v.slice(generated.notes.length);
   generated.decl.forEach((d,i)=>{if(d!==t.decl[i])v=v.replace(d,t.decl[i])});
   setCode(t.notes+v)
  }else{
   if(wasEdited)saveDraft();
   setCode(next)
  }
  structure=key;defaults=next;generated=t;
  incomplete=!parts.length||parts.some(q=>q.missing);
  report=parts.length?parts.filter(q=>q.missing).map(q=>q.title+' needs '+q.missing).join(' · '):'Choose a pin and connect a device first.';
  get('#skWatch').disabled=btn.disabled=incomplete;state();updateInputs();
  if(wasEdited&&!incomplete&&editor.value===defaults&&backup)status('Wiring updated · Previous edits saved')
 }
 function stop(){
  clearTimeout(timer);
  if(!running)return;
  running=false;btn.textContent='▶ Run';btn.classList.remove('stopping');launch.textContent='</> Code';
  lab.layout();
  for(const p of parts)if(output(p))p.c.val=0;
  lab.repaint();status('Stopped · Outputs off')
 }
 function run(){
  if(running){stop();return}
  if(incomplete){state();return}
  serial.textContent='';
  let pending='',dirty=false;
  function fail(e){
   stop();status(e.message,'error');
   if(drawer.hidden)lab.notify(e.message,'error');
   const num=/^Line (\d+)/.exec(e.message)?.[1];
   if(num){editor.scrollTop=Math.max(0,(num-3)*21);syncScroll()}
  }
  try{
   const machine=ArduinoLab.machine(editor.value,parts,{
    print:s=>{pending=(pending+s).slice(-3000)},
    write:(c,v)=>{if(c.val!==v){c.val=v;dirty=true}}
   });
   running=true;btn.textContent='■ Stop';btn.classList.add('stopping');launch.textContent='● Code';lab.layout();
   for(const q of parts)if(output(q)){q.c.val=0;dirty=true}
   status('Running · Local simulation','run');
   function tick(){
    try{
     let ms=machine.next().value;
     if(pending){serial.textContent=(serial.textContent+pending).slice(-3000);pending='';serial.scrollTop=serial.scrollHeight}
     if(dirty){dirty=false;lab.repaint()}
     timer=setTimeout(tick,Math.max(20,ms))
    }catch(e){fail(e)}
   }
   tick()
  }catch(e){fail(e)}
 }
 function hide(){
  drawer.hidden=true;root.classList.remove('code-open');
  lab.layout();root.querySelector('canvas').focus({preventScroll:true})
 }
 function open(){
  if(!drawer.hidden){hide();return}
  lab.clearPin();drawer.hidden=false;root.classList.add('code-open');lab.layout();updateInputs();paint();
  requestAnimationFrame(syncScroll)
 }
 function mount(){launch.hidden=false;if(!generated)sync()}
 function leave(){player.close();stop();if(!drawer.hidden)hide();launch.hidden=true}
 const board=PinTrace(lab,editor,err=>status(err.message,'error'));
 const player=SketchPlayer({stop,board});
 get('#skWatch').onclick=player.open;
 function walk(mode){
  if(mode==='climate'){
   setCode(defaults.replace('analogWrite(fanPin, 153);','float waterC = sht.readTemperature();\n  analogWrite(fanPin, waterC > 30 ? 230 : 64);')
    .replace('digitalWrite(valvePin, LOW);','int pressure = analogRead(analogPin);\n  digitalWrite(valvePin, pressure < 1900 ? HIGH : LOW);'));
   state()
  }
  player.open()
 }
 launch.onclick=open;get('#skClose').onclick=hide;btn.onclick=run;
 get('#skReset').onclick=()=>{stop();if(editor.value!==defaults)saveDraft();setCode(defaults);state()};
 get('#skUndo').onclick=()=>{stop();const current=editor.value;setCode(backup);backup=current;state()};
 get('#skHelp').onclick=()=>{const g=get('#skGuide');g.hidden=!g.hidden;get('#skHelp').setAttribute('aria-expanded',!g.hidden)};
 get('#skClear').onclick=()=>{serial.textContent=''};
 editor.oninput=()=>{stop();state();paint()};editor.onscroll=syncScroll;
 root.addEventListener('keydown',e=>{
  if(launch.hidden)return;
  if(e.key==='Escape'&&!drawer.hidden&&!lab.dragging()){
   e.preventDefault();e.stopPropagation();hide()
  }else if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){
   e.preventDefault();e.stopPropagation();run()
  }else if(e.target.tagName==='CANVAS'&&e.key.toLowerCase()==='c'){
   e.stopPropagation();open()
  }
 },true);
 return {sync,open,hide,mount,leave,walk,updateInputs,get visible(){return !drawer.hidden},get running(){return running},output}
}
