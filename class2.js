'use strict';
(()=>{
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const hex=(n,w=2)=>n.toString(16).padStart(w,'0').toUpperCase();
 const word=n=>[n>>8,n&255],bytes=a=>a.map(n=>hex(n)).join(' ');
 const ask=[1,3,0,0,0,3];
 function calculation(data){
  let crc=0xffff;
  const log=[[crc,'Start with all sixteen bits set to 1.']];
  data.forEach((byte,j)=>{
   const old=crc;crc^=byte;
   log.push([crc,'Byte '+(j+1)+' · '+hex(old,4)+' XOR '+hex(byte,4)+' = '+hex(crc,4)]);
   for(let bit=1;bit<=8;bit++){
    const one=crc&1;crc>>>=1;
    const shift=hex(crc,4);
    if(one)crc^=0xa001;
    log.push([crc,'Byte '+(j+1)+' · bit '+bit+' · Last bit '+one+'. Shift right to '+shift+(one?', then XOR with A001.':'. Keep that result.')])
   }
  });
  return log
 }
 const checkBytes=data=>word(calculation(data).at(-1)[0]).reverse();
 const frame=a=>bytes([...a,...checkBytes(a)]);
 const field=(name,label,min,max,value)=>'<label>'+label+' <input id="'+name+'" type="range" min="'+min+'" max="'+max+'" value="'+value+'"></label>';
 const pad=(text,cls='')=>'<code class="c2-bytes '+cls+'">'+text+'</code>';
 const number=id=>Number($('#'+id).value);
 const labs=[
 ()=>{
  $('#bench').innerHTML='<p>The relay is requesting circulation. Change one condition and look at the evidence available to the controller and the farmer.</p><div class="c2-options"><button id="flow">Block flow</button><button id="uplink">Disconnect Wi-Fi</button></div><div id="reading" role="status"></div>';
  let flowing=true,online=true;
  function refresh(){
   $('#flow').textContent=flowing?'Block flow':'Restore flow';
   $('#uplink').textContent=online?'Disconnect Wi-Fi':'Reconnect Wi-Fi';
   $('#reading').innerHTML='<b>Local sensor · '+(flowing?'Flow detected':'No flow')+'</b><br>Remote display · '+(!online?'No fresh update':flowing?'Circulating':'Alert received')+'<p>'+(!flowing?'Check the pump and pipe. A command alone cannot confirm circulation.':'The flow switch confirms movement.')+(!online?' Local polling still runs. The display could be out of date.':'')+'</p>'
  }
  $('#flow').onclick=()=>{flowing=!flowing;refresh()};$('#uplink').onclick=()=>{online=!online;refresh()};refresh()
 },
 ()=>{
  const layers=['Physical','Data link','Network','Transport','Session','Presentation','Application'];
  const description=['Carries signals through a medium. Here it is a wire or a radio link.','Groups data into frames on the local link.','Uses addresses to route data to a destination.','Delivers bytes to an application. TCP keeps them in order.','Organises a conversation between applications.','Describes how data is represented. Examples include number formats and text encodings.','Defines the question, such as reading a holding register.'];
  const stacks=[['RS-485','RTU frame','','','','','Modbus'],['Ethernet cable','Ethernet','IP','TCP','','','Modbus']];
  $('#bench').innerHTML='<p>Choose a layer. A dash means that the handout combines or omits that separate layer in this example.</p><div class="layer-row"><b>OSI layer</b><b>Serial RTU</b><b>TCP/IP</b></div>'+layers.map((v,j)=>'<button class="layer-row" data-layer="'+j+'"><span>'+(j+1)+' · '+v+'</span><span>'+(stacks[0][j]||'—')+'</span><span>'+(stacks[1][j]||'—')+'</span></button>').reverse().join('')+'<div id="reading" role="status"></div>';
  all('[data-layer]').forEach(b=>b.onclick=()=>{
   const j=+b.dataset.layer;
   all('[data-layer]').forEach(a=>a.setAttribute('aria-pressed',a===b));
   $('#reading').textContent=layers[j]+' · '+description[j]
  });$('[data-layer="6"]').click()
 },
 ()=>{
  const tables=[['Coils',1,'01','05','0F'],['Discrete inputs',10001,'02'],['Input registers',30001,'04'],['Holding registers',40001,'03','06','10']];
  $('#bench').innerHTML='<p>Use the five-digit reference convention from page 8. Try slot 2 in each table. Function codes below are hexadecimal.</p><label>Table <select id="tablePick">'+tables.map(([t],j)=>'<option value="'+j+'" '+(j===3?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+field('slot','Slot number',1,8,2)+'<div id="reading" role="status"></div><p>05 and 06 write one coil or register. 0F and 10 write several. These codes describe the data model. They do not grant permission to change a measurement.</p>';
  function refresh(){
   const [t,first,fc,single,multi]=tables[number('tablePick')],n=number('slot')-1;
   $('#reading').innerHTML='<b>Slot '+(n+1)+' · reference '+String(first+n).padStart(5,'0')+' · offset '+n+'</b>'+pad(fc+' '+bytes(word(n))+' 00 01')+'Read one item using '+fc+'. The last pair is the quantity.'+'<p>'+(single?'Standard write functions for '+t.toLowerCase()+' are '+single+' and '+multi+'.':'This table is read-only.')+(first===40001&&n<3?' The PDF sensor uses this offset for '+['temperature','pH','probe voltage'][n]+'. This measurement is read-only.':' This is a generic example slot.')+'</p>'
  }
  $('#tablePick').onchange=$('#slot').oninput=refresh;refresh()
 },
 ()=>{
  const log=calculation(ask);
  $('#bench').innerHTML='<p>Follow pages 10–12. Each of six bytes takes one XOR and eight shifts. Drag the slider or advance one operation at a time.</p>'+pad(bytes(ask))+field('bit','Operation',0,log.length-1,0)+'<div class="c2-options"><button id="bitBack">← Back</button><button id="bitNext">Next operation</button><button id="bitLast">Final frame</button></div><div id="reading" role="status"></div><h3>How much silence?</h3><p>The example uses 8N1. One start bit, eight data bits and one stop bit make ten bits per character.</p><label>Line speed <select id="baud"><option>9600</option><option>19200</option><option>38400</option></select> bit/s</label><div id="timing" role="status"></div>';
  function refresh(){
   const n=number('bit'),[v,note]=log[n];
   $('#bitBack').disabled=!n;$('#bitNext').disabled=n===log.length-1;
   $('#reading').innerHTML='<b>Operation '+n+' / 54 · CRC '+hex(v,4)+'</b>'+pad(v.toString(2).padStart(16,'0').match(/.{4}/g).join(' ')) +note+(n===54?pad(frame(ask))+'Low byte 05 comes before high byte CB.':'');
  }
  $('#bit').oninput=refresh;
  for(const [id,inc] of [['bitBack',-1],['bitNext',1],['bitLast',54]])$('#'+id).onclick=()=>{$('#bit').value=number('bit')+inc;refresh()};
  $('#baud').onchange=()=>{
   const speed=number('baud'),slow=speed<=19200;
   $('#timing').textContent='Within a frame · at most '+(slow?(15000/speed).toFixed(3):'0.750')+' ms. Between frames · at least '+(slow?(35000/speed).toFixed(3):'1.750')+' ms. '+(slow?'Approximate values for ten bits per character.':'Fixed intervals recommended above 19,200 bit/s.')
  };refresh();$('#baud').onchange()
 },
 ()=>{
  $('#bench').innerHTML='<p>The original example starts at 700 counts. Slide to change pH only. The sender recalculates the last two bytes for every reading.</p>'+field('raw','Raw pH counts',0,1400,700)+'<div class="c2-options"><button id="sample">Try 625</button><button id="damage">Simulate a damaged byte</button><button id="original">Page 14 reply</button></div><div id="reading" role="status"></div>';
  let broken=false;
  function refresh(){
   const n=number('raw'),data=[1,3,6,0,250,...word(n),0,6],crc=checkBytes(data);
   if(broken)data[6]^=1;
   const valid=bytes(checkBytes(data))===bytes(crc);
   $('#damage').textContent=broken?'Restore byte':'Simulate a damaged byte';
   $('#reading').innerHTML=pad(bytes([...data,...crc]))+(valid?'<b>CRC matches · pH '+(n*.01).toFixed(2)+'</b><p>00 FA → 25.0 °C<br>'+bytes(word(n))+' → '+n+' × 0.01 = '+(n*.01).toFixed(2)+'<br>00 06 → 0.6 mV</p>':'<b>Discard this reading</b><p>Received '+bytes(crc)+'. The changed data now gives '+bytes(checkBytes(data))+'. Ask again before using this sample.</p>')
  }
  $('#raw').oninput=refresh;$('#sample').onclick=()=>{$('#raw').value=625;broken=false;refresh()};$('#original').onclick=()=>{$('#raw').value=700;broken=false;refresh()};$('#damage').onclick=()=>{broken=!broken;refresh()};refresh()
 },
 ()=>{
  $('#bench').innerHTML='<p>Pick an offset. Both requests ask for the same data. The blue section is the PDU. The TCP example uses an illustrative transaction ID and Unit ID.</p><label>Read <select id="range"><option value="0">All three registers</option><option value="1">Only pH</option><option value="2">Only probe voltage</option></select></label><div id="reading" role="status"></div><button id="mismatch">Try a different reply ID</button><p id="pair" role="status"></p>';
  let wrong=false;
  function refresh(){
   const offset=number('range'),pdu=[3,...word(offset),0,offset?1:3],crc=checkBytes([1,...pdu]);
   const common='<mark>'+bytes(pdu)+'</mark>';
   $('#reading').innerHTML='<b>RTU · address, PDU and CRC</b>'+pad('01 '+common+' '+bytes(crc))+'<b>TCP · MBAP header and PDU</b>'+pad('00 11 00 00 00 06 01 '+common)+'ID 0011 · protocol 0000 · length 0006 · unit 01. Each request still has a five-byte PDU.';
   $('#pair').textContent=wrong?'Reply 0012 does not match request 0011. Keep waiting for the correct transaction.':'Reply 0011 matches request 0011. Check the function and data next.';
   $('#mismatch').textContent=wrong?'Return the matching ID':'Try a different reply ID'
  }
  $('#range').onchange=refresh;$('#mismatch').onclick=()=>{wrong=!wrong;refresh()};refresh()
 }
];
 const links=modbusLessons.map((l,i)=>'<a href="#'+l.id+'"><span>0'+(i+1)+'</span><div><b>'+l.short+'</b><small>Pages '+l.pages+'</small></div></a>');
 $('#c2Menu').innerHTML=links.join('');
 $('#c2Select').innerHTML=modbusLessons.map((l,i)=>'<option value="'+l.id+'">'+(i+1)+' · '+l.short+'</option>').join('');
 $('#c2Select').onchange=e=>location.hash=e.target.value;
 $('#c2Outline').innerHTML=modbusLessons.map((l,i)=>'<a href="#'+l.id+'"><b>'+(i+1)+' · '+l.short+' · pp. '+l.pages+'</b><br>'+l.goal+'</a>').join('');
 $('#c2Map').onclick=()=>$('#c2Plan').showModal();
 $('#c2Plan button').onclick=()=>$('#c2Plan').close();
 all('#c2Outline a').forEach(a=>a.onclick=()=>$('#c2Plan').close());
 const correct=new Set();
 function draw(){
  const i=Math.max(0,modbusLessons.findIndex(l=>'#'+l.id===location.hash)),l=modbusLessons[i];
  const [question,options,right,reasons]=l.check;
  document.title=l.title+' · Class 2 · IoT Lab';
  $('#c2Select').value=l.id;
  all('#c2Menu a').forEach((a,j)=>{if(i===j)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  $('#c2Main').innerHTML=`<article class="study-text">
  <div class="study-meta"><b>Class 2 PDF · ${i+1} / 6</b><span>Pages ${l.pages}</span></div>
  <h1>${l.title}</h1><p class="study-lead">${l.intro}</p>
  <div class="walk-slot"></div>
  <div class="c2-detail"><h2>How it works</h2>
  ${l.why.map(([title,p],j)=>'<section class="walk-section"><h3><span>0'+(j+1)+'</span>'+title+'</h3><p>'+p+'</p><button>Show in 3D ↑</button></section>').join('')}</div>
  <div class="study-work"><small>Extra practice · local simulation</small><h2>${l.lab}</h2><div id="bench"></div></div>
  <section class="study-reflect"><h3>Quick check</h3><p>${question}</p><div id="c2Choices">${options.map(o=>'<button>'+o+'</button>').join('')}</div><p id="c2Feedback" role="status"></p></section>
  <div class="study-tail"><a href="${i?'#'+modbusLessons[i-1].id:'class1.html'}">${i?'← Previous':'← Class 1'}</a>
  ${i<5?'<a class="btn primary" href="#'+modbusLessons[i+1].id+'">'+modbusLessons[i+1].short+' →</a>':'<button id="c2Review">Review Class 2</button>'}</div>
  <p class="c2-foot">Teaching models based on pages ${l.pages} of the Class 2 notes. All readings and connections are simulated locally.</p></article>`;
  Walkthrough.mount($('#c2Main'),14+i,l);labs[i]();
  const choices=all('#c2Choices button');
  function choose(j){
   choices.forEach((b,k)=>b.setAttribute('aria-pressed',j===k));
   const pass=right===j;
   $('#c2Feedback').textContent=(pass?'Correct. ':'Try again. ')+reasons[j];
   $('#c2Feedback').className=pass?'pass':'retry';
   if(pass){
    correct.add(i);$('#c2Score').textContent=correct.size+' of 6 checks passed';$('.c2-mark progress').value=correct.size;
    all('#c2Menu a')[i].classList.add('passed')
   }
  }
  choices.forEach((b,j)=>b.onclick=()=>choose(j));
  if(correct.has(i))choose(right);
  if(i===5)$('#c2Review').onclick=()=>{const missed=modbusLessons.findIndex((_,j)=>!correct.has(j));if(missed>=0&&missed!==i)location.hash=modbusLessons[missed].id;else $('#c2Plan').showModal()};
  window.scrollTo(0,0)
 }
 draw();window.addEventListener('hashchange',draw)
})();
