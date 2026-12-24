'use strict';
// A board-specific supplement to the lesson. Header order follows Espressif's v1.1
// ESP32-S3-DevKitC-1 guide, component side up, USB at the bottom.
const PinLab=(()=>{
 const order=[['3V3','3V3','RST',4,5,6,7,15,16,17,18,8,3,46,9,10,11,12,13,14,'5V','GND'],
 ['GND',43,44,1,2,42,41,40,39,38,37,36,35,0,45,48,47,21,20,19,'GND','GND']];
 const extra={
  0:'The BOOT button uses this pin. Its state at reset affects boot mode.',
  3:'The chip samples this pin during startup for debug configuration.',
  4:'Pages 5–6 describe the LED on GPIO 4. The listing says 13. The lesson uses 4.',
  8:'Page 8 uses this pin for I²C data (SDA). GPIO 9 is the clock in that example.',
  9:'Page 8 uses this pin for I²C clock (SCL). GPIO 8 is the data line in that example.',
  13:'Listing 1 declares pin 13, but the wiring description uses 4. Match code and wiring.',
  15:'Can also connect to a 32 kHz crystal or provide UART0 flow control (RTS).',
  16:'Can also connect to a 32 kHz crystal or provide UART0 flow control (CTS).',
  17:'UART1 transmit can send serial data to a compatible receiver.',
  18:'UART1 receive can read serial data from a compatible transmitter.',
  19:'USB D−. The simulator keeps the native USB pair available for USB and debugging.',
  20:'USB D+. The simulator keeps the native USB pair available for USB and debugging.',
  21:'A general-purpose digital pin. A switch or a driver input can use this connection.',
  38:'The onboard RGB LED uses GPIO 38 on revision 1.1. The original revision uses 48.',
  43:'TX on the header. UART0 transmits through the USB-to-serial bridge.',
  44:'RX on the header. UART0 receives through the USB-to-serial bridge.',
  45:'A startup configuration pin associated with the flash supply setting.',
  46:'A startup configuration pin involved in boot selection.',
  47:'A digital pin with an alternate SPI clock function.',
  48:'A digital pin on this revision. Earlier boards can use it for the RGB LED.',
  '3V3':'The 3.3 V rail supplies compatible low-voltage circuits. It cannot read or switch a signal.',
  '5V':'The board’s 5 V power rail. Never apply 5 V directly to a GPIO. This lab keeps the rail unused.',
  RST:'The active-low EN input resets the chip. The simulator keeps it separate from device signals.',
  GND:'The common 0 V reference and return path. Connect the GND terminal of each module to any ground pin.'
 };
 const spi={9:'FSPI HD',10:'FSPI CS',11:'FSPI data',12:'FSPI clock',13:'FSPI Q',14:'FSPI WP',35:'FSPI data',36:'FSPI clock',37:'FSPI Q',38:'FSPI WP'};
 const jtag={39:'TCK · clock',40:'TDO · data out',41:'TDI · data in',42:'TMS · mode'};
 const pins=order.flatMap((list,side)=>list.map((n,r)=>{
  const digital=typeof n==='number',adc=n>=1&&n<=20?('ADC'+(n<=10?1:2)+' CH'+((n-1)%10)):null;
  const reserved=!digital?'Dedicated pin':[0,3,45,46].includes(n)?'Startup pin':[35,36,37].includes(n)?'Octal memory':[19,20].includes(n)?'USB pair':[43,44].includes(n)?'Serial console':n===38?'Onboard LED':null;
  const desc=extra[n]||(reserved==='Octal memory'?'GPIO 35–37 serve octal memory on this N16R8 model. Other variants can differ.':jtag[n]?'JTAG '+jtag[n]+'. This example assumes external JTAG is not in use.':adc?'Read a conditioned analogue voltage or configure this pin for digital input or output.':'Digital input or output.');
  const name=digital?'GPIO '+n:n==='RST'?'RST / EN':n==='GND'?'Ground':n==='5V'?'5 V':'3.3 V';
  let roles=[digital&&!reserved?'Digital I/O':null,adc,n>=1&&n<=14?'Touch '+n:null,spi[n],jtag[n]?'JTAG':null,n===43?'UART0 TX':n===44?'UART0 RX':n===17?'UART1 TX':n===18?'UART1 RX':null].filter(Boolean);
  return {id:side*22+r,n,x:side?1.244:-1.244,z:(r-10.5)*.242,ref:(side?'J3':'J1')+' · '+(r+1),name,roles,reserved,desc,
   silkscreen:n===43?'TX':n===44?'RX':n==='GND'?'G':n==='3V3'?'3V':n==='RST'?'EN':String(n)}
 }));
 const find=n=>pins.find(p=>p.n===n);
 const devices=[
  {key:'led',name:'LED',color:'f06437',initial:1,summary:'A 220 Ω resistor limits LED current. The cathode returns to GND.'},
  {key:'switch',name:'Float switch',color:'0c9b8c',initial:0,summary:'A dry contact closes to GND. An internal pull-up holds the open input HIGH.'},
  {key:'sht',name:'SHT31 · I²C',color:'2574eb',initial:26,summary:'A simulated 3.3 V breakout with bus pull-ups. The PDF uses SDA 8 and SCL 9.'},
  {key:'adc',name:'Analogue input',color:'a85de7',initial:50,summary:'A protected interface scales the example 0–10 V input to 0–3 V. Only the conditioned signal reaches the ADC.'},
  {key:'fan',name:'PWM fan',color:'167bc5',initial:60,summary:'GPIO controls a driver. A separate supply powers the fan. Duty cycle illustrates power, not calibrated speed.'},
  {key:'valve',name:'Solenoid valve',color:'da820f',initial:0,summary:'The GPIO controls a protected driver. A separate supply powers the coil. This example opens when energised.'}
 ];
 let sketch,circuits=[],selected=-1,device='led',clock=15,active=false,mesh,canvas,root,cam,ready=false,base;
 const attached=id=>circuits.find(c=>c.pin===id||c.scl===id);
 const spec=c=>devices.find(d=>d.key===c.key);
 const rail=c=>['sht','adc'].includes(c.key);
 function problem(pin,key,clk){
  if(pin.reserved)return pin.reserved+' · choose an available GPIO for a signal.';
  if(attached(pin.id))return 'This pin is already in use. Disconnect its device first.';
  if(key==='adc'&&!(pin.n>=1&&pin.n<=10))return 'This simulation uses ADC1 for analogue readings. Try GPIO 5 or 6.';
  if(key==='sht'&&(clk===pin.id||!pins[clk]||pins[clk].reserved||attached(clk)))return 'Choose a different unused GPIO for SCL.';
  if(circuits.length===4)return 'All four device positions are in use. Disconnect a device to make room.';
  return ''
 }
 function nextClock(){
  clock=[find(9),find(8),...pins].find(p=>!p.reserved&&selected!==p.id&&!attached(p.id))?.id??-1
 }
 // Low-profile silkscreen drawn as coplanar triangles on the PCB.
 const glyph={
  0:'75557',1:'26227',2:'71747',3:'71717',4:'55711',5:'74717',6:'74757',7:'71111',8:'75757',9:'75717',
  A:'25755',B:'65656',C:'74447',D:'65556',E:'74647',F:'74644',G:'74557',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57555',N:'57775',O:'75557',P:'75744',Q:'75573',R:'75655',S:'74717',T:'72222',U:'55557',V:'55552',W:'55575',X:'55255',Y:'55222',Z:'71247','-':'00700','.':'00002',' ':'00000'
 };
 function print(x,y,z,str,s,col='f3fbff'){
  let left=x-(str.length*4-1)*s/2;
  for(let a=0;a<str.length;a++)for(let r=0;r<5;r++){
   const mask=+(glyph[str[a]]||glyph[' '])[r];
   for(let k=0;k<3;k++)if(mask&(4>>k)){
    let u=left+(4*a+k)*s,v=z+(r-2.5)*s;
    m.quad([u,y,v],[u+s,y,v],[u+s,y,v+s],[u,y,v+s],rgb(col),[0,1,0])
   }
  }
 }
 function group(id,build){
  const start=m.data.length;build();m.groups.push({id,start,end:m.data.length})
 }
 function contact(x,z,c=gold,y=.162,r=.079){
  rod([x,y-.075,z],[x,y,z],r,c,12)
 }
 function board(){
  group(-2,()=>{
   box(0,0,0,2.78,.15,5.61,'07574f',.056);
   box(0,.081,-1.67,1.599,.095,2.497,black,.03);
   for(let i=0;i<10;i++){
    box((i-4.5)*.143,.138,-2.58,.049,.019,.456,gold);
    if(i<9)box((i-4)*.143,.14,-2.58+(-1)**i*.206,.178,.02,.047,gold)
   }
   box(0,.247,-1.396,1.492,.275,1.74,metal,.057);
   print(0,.389,-1.64,'ESP32-S3',.038,ink);
   print(0,.39,-1.258,'WROOM-1',.027,slate);
   for(let j=0;j<6;j++)for(let k=0;k<6;k++)if((j*k+j+k*k)%5<3)box(.31+j*.043,.39,-.972+k*.043,.038,.01,.039,slate);
   for(let a of [-1,1]){
    box(a*1.245,-.179,0,.196,.228,5.349,black,.015);
    for(let j=0;j<12;j++)box(a*.786,.139,-2.124+j*.145,.107,.079,.084,metal);
    for(let j=0;j<7;j++){
     let z=-.265+j*.234;
     box(a*.624,.122,z,.258,.089,.119,silver);
     box(a*.624,.129,z,.167,.098,.123,j%3?black:'cba573')
    }
    const x=a*.469;
    box(x,.184,1.701,.419,.214,.411,metal,.021);
    rod([x,.279,1.701],[x,.403,1.701],.147,black,20);
    print(x,.081,1.384,a<0?'BOOT':'RST',.028);
    box(x,.249,2.49,.733,.355,.725,silver,.048);
    box(x,.207,2.857,.602,.175,.024,black,.021);
    box(x,.194,2.876,.48,.056,.023,slate);
    print(x,.081,2.033,a<0?'UART':'USB',.024);
    for(let j=0;j<16;j++)box(a*.76,-.085,-2.15+j*.268,.347,.012,.018,'228575')
   }

   box(0,.16,.786,.654,.175,.673,black,.032);
   for(let z of [.413,1.164])fins(0,.115,z,7,.083,.048,.076,.125,silver);
   box(-.203,.166,-.056,.309,.17,.29,white,.033);
   box(-.203,.264,-.056,.186,.03,.186,'0ddfae',.013);
   lamp(.22,.136,-.065,'ff6343',.066);
   print(0,.079,.24,'DEVKITC-1',.024);
   print(0,.08,1.981,'V1.1',.017)
  });
  for(let p of pins)group(p.id,()=>{
   contact(p.x,p.z,metal,.129,.102);
   box(p.x,-.09,p.z,.102,.896,.102,gold,.012);
   print(Math.sign(p.x)*.963,.082,p.z,p.silkscreen,.028);
   box(p.x,-.33,p.z,.119,.081,.119,metal)
  })
 }
 const silver='d6e4ed';
 function wire(from,to,color,lift=.7){
  const a=new Array(3),b=new Array(3);
  for(let i=0;i<3;i++){a[i]=from[i];b[i]=to[i]}
  a[1]+=lift;b[1]+=lift;
  let points=Array.from({length:27},(_,i)=>{
   const t=i/26,u=1-t;
   return from.map((v,j)=>u*u*u*v+3*u*u*t*a[j]+3*u*t*t*b[j]+t*t*t*to[j])
  });
  m.tube(points,.035,color,8);
  if(m.leads)m.leads.push({from,to,points});
  for(let p of [from,to])box(p[0],p[1]+.067,p[2],.128,.216,.128,color,.015)
 }
 // Each terminal keeps its assigned function separate from the actual lead.
 const complete=c=>c.ports.every(t=>t.pin!==null);
 const remaining=c=>c.ports.filter(t=>t.pin===null);
 const expected=t=>typeof t.need==='number'?pins[t.need].name:t.need==='3V3'?'3.3 V':'GND';
 function terminals(c,auto){
  const signal={sht:'SDA',led:'LED+',switch:'SW',adc:'OUT',fan:'PWM',valve:'IN'}[c.key];
  let a=[[signal,c.pin,spec(c).color,c.pin]];
  if(c.scl!==null)a.push(['SCL',c.scl,'f8af2e',c.scl]);
  if(rail(c))a.push(['3V3','3V3',red,c.slot%2]);
  a.push(['GND','GND','7588a6',[21,22,42,43][c.slot]]);
  return a.map(([name,need,color,pin],i)=>({
   name,need,color,pin:auto?pin:null,
   at:[(c.slot%2?1:-1)*2.698,.277,(c.slot<2?-1.42:1.39)+(i-(a.length-1)*.5)*.398]
  }))
 }
 function addOn(c,index){
  const side=c.slot%2?1:-1,x=side*3.565,z=c.slot<2?-1.42:1.39,on=complete(c)&&c.val!==0;
  group(100+index,()=>{
   box(x,.042,z,2.149,.195,2.008,pcb,.065);
   for(let i of [-1,1])for(let j of [-1,1])screw(x+i*.927,.139,z+j*.864,.057);
   print(x,.147,z+.829,({led:'LED 220R',sht:'SHT31',adc:'ADC INPUT',switch:'SWITCH',fan:'PWM FAN',valve:'VALVE'})[c.key],.033);
   const xx=x+side*.175;
   if(c.key==='led'){
    for(let i of [-1,1])rod([xx+i*.135,.156,z-.213],[xx+i*.135,.669,z-.213],.031,silver);
    rod([xx,.526,z-.213],[xx,.633,z-.213],.344,on?'fa5224':'83303a');
    rod([xx,.628,z-.213],[xx,.906,z-.213],.285,on?'ff4321':'a42434');
    lamp(xx,.906,z-.213,on?'ff6836':'a63745',.285);
    if(on)for(let j=0;j<7;j++){let a=j*TAU/7;rod([xx+.401*Math.sin(a),.945,z-.213+.401*Math.cos(a)],[xx+.525*Math.sin(a),1.056,z-.213+.525*Math.cos(a)],.025,orange)}
    rod([xx-.615,.221,z+.404],[xx+.615,.221,z+.404],.027,metal);
    rod([xx-.378,.235,z+.404],[xx+.378,.235,z+.404],.118,'dda86d');
    [red,red,'783320',gold].forEach((a,i)=>rod([xx-.26+i*.148,.235,z+.404],[xx-.203+i*.148,.235,z+.404],.123,a))
   }else if(c.key==='sht'||c.key==='adc'){
    box(xx,.247,z-.189,1.026,.206,.851,ink,.032);
    if(c.key==='sht'){
     fins(xx,.356,z-.192,6,.139,.062,.028,.57,slate);
     print(xx,.153,z+.431,complete(c)?c.val+' C':'--',.051)
    }else{
     print(xx,.355,z-.182,complete(c)?(c.val*.03).toFixed(2)+' V':'--',.037,white);
     for(let j=0;j<10;j++)box(xx-.485+j*.105,.175,z+.419,.076,.071,.16,on&&j<c.val/10?'42edba':dim)
    }
   }else if(c.key==='switch'){
    rod([xx,.143,z],[xx,1.38,z],.074,silver);
    rod([xx,on?.87:.244,z],[xx,on?1.27:.644,z],.421,orange,26)
   }else{
    const q=x+side*.489;
    box(x-side*.422,.333,z-.017,.349,.395,1.21,ink,.047);
    for(let i=0;i<7;i++)box(x-side*.422,.557,z-.49+i*.156,.335,.084,.06,slate);
    box(x-side*.422,.299,z-.719,.376,.333,.253,blue,.02);
    print(x,.16,z-.802,'EXT',.029);
    if(c.key==='fan'){
     box(q,.335,z,.979,.346,1.285,ink,.079);
     rod([q,.502,z],[q,.569,z],.482,black,24);
     const start=m.data.length;
     for(let j=0;j<6;j++){
      let a=j*TAU/6;
      m.tube([.07,.24,.361].map((r,k)=>[q+r*Math.cos(a+.26*k),.627,z+r*Math.sin(a+.26*k)]),.066,on?cyan:dim,8)
     }
     if(on)m.motion.push({at:[q,0,z],axis:1,speed:c.val*.042,start,end:m.data.length});
     contact(q,z,silver,.724,.109)
    }else{
     rod([q,.481,z-.763],[q,.481,z+.763],.234,silver,20);
     box(q,.571,z,.714,.816,.704,slate,.055);
     rod([q,.959,z],[q,on?1.446:1.129,z],.254,on?green:metal);
     box(q,.621,z+.363,.341,.142,.05,on?green:orange)
    }
   }
   for(const t of c.ports){
    const [u,,v]=t.at;
    contact(u,v,t.color,.184,.143);
    contact(u,v,gold,.259,.096);
    contact(u,v,ink,.264,.055);
   }
  });
  c.ports.forEach((t,i)=>{
   if(t.pin===null)return;
   const p=pins[t.pin];
   group(200+10*index+i,()=>wire([p.x,.358,p.z],t.at,t.color,.79+i*.163+(Math.sign(p.x)!==side?.756:0)))
  })
 }

 const $=s=>root.querySelector(s);
 let panel,tip,locator,launch,projected=[],paintQueued=0,previous=-1;
function construct(list=circuits,spot=null){
  const old=m;
  try{
   if(!base){m=new Mesh();board();base=m}
   m=new Mesh();m.data=base.data.slice();m.groups=base.groups.slice();m.primitives=base.primitives.slice();m.motion=[];
   if(spot)m.leads=[];
   list.forEach(addOn);
   if(spot){
    const {x,z,w,d,pin}=spot;
    const accent='68ffde';
    for(const a of [-1,1])for(const b of [-1,1]){
     const u=x+a*w/2,v=z+b*d/2;
     box(u,.19,v-b*.195,.05,.058,.43,accent,.02);
     box(u-a*.195,.19,v,.43,.058,.05,accent,.02)
    }
    if(pin!=null){
     const p=pins[pin];
     const ring=Array.from({length:25},(_,j)=>[p.x+.16*Math.cos(j*TAU/24),.42,p.z+.16*Math.sin(j*TAU/24)]);
     m.tube(ring,.03,'ffe37e')
    }
   }
   for(let p of pins){
    const c=list.find(v=>v.pin===p.id||v.scl===p.id),chosen=spot?spot.pin:selected;
    if(p.id!==chosen&&!c?.ports.some(t=>t.pin===p.id))continue;
    const co=p.id===chosen?blue:spec(c).color;
    group(p.id,()=>{
     rod([p.x,.143,p.z],[p.x,.209,p.z],.115,co,16);
     if(p.id===chosen)rod([p.x,-.539,p.z],[p.x,-.471,p.z],.11,co,12)
    })
   }
   m.freeze();
   // Keep the view centred on the hardware when arching leads are added.
   const offset=m.center[1]-.22;
   m.center[1]=.22;
   for(const v of m.hull)v[1]+=offset;
   for(const a of m.motion)a.original=m.data.slice(a.start,a.end);
   return m
  }finally{m=old}
 }
 function rotateFans(mesh,elapsed){
    for(let item of mesh.motion){
     const ang=elapsed*.001*item.speed,cs=Math.cos(ang),sn=Math.sin(ang);
     for(let i=item.start;i<item.end;i+=9)for(let offset of [0,3]){
      const x0=offset?0:item.at[0],z0=offset?0:item.at[2],k=i+offset-item.start;
      const x=item.original[k]-x0,z=item.original[k+2]-z0;
      mesh.data[i+offset]=x0+x*cs-z*sn;mesh.data[i+offset+2]=z0+x*sn+z*cs
     }
    }
    mesh.changed=true
 }
 function refresh(reset=false){
  if(!active)return;
  if(paintQueued){cancelAnimationFrame(paintQueued);paintQueued=0}
  mesh=construct();
  const t0=performance.now();
  cam.animate=null;
  if(mesh.motion.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   cam.animate=t=>{
    rotateFans(mesh,t-t0)
   }
  }
  cam.set(mesh,reset?[7,67]:null)
 }
 // Screen-space guides follow the camera. Only committed connections become 3D geometry.
 let guides,notice,noticeTimer,held=null,armed=null,ends=[];
 function message(text,kind='info',duration=3400){
  clearTimeout(noticeTimer);notice.hidden=!text;notice.dataset.kind=kind;notice.textContent=text;
  root.classList.toggle('wire-feedback',!!text);
  if(text&&duration)noticeTimer=setTimeout(()=>message(''),duration)
 }
 function cancelLead(){
  held=armed=null;root.classList.remove('wiring-now');hideTip();message('');cam.refresh()
 }
 function hint(c){
  const missing=remaining(c);
  return missing.length?'Still needed · '+missing.map(t=>t.name+' → '+expected(t)).join('  /  '):spec(c).name+' ready · '+read(c)
 }
 function check(c,t,p){
  if(p.id===t.pin)return 'That wire is already connected.';
  if(p.n==='5V')return '5 V is unsuitable for this module. '+t.name+' needs '+expected(t)+'.';
  if(typeof t.need==='string'){
   if(p.n===t.need)return '';
   if(p.n==='GND'||p.n==='3V3')return 'Reversed supply. Connect '+t.name+' to '+expected(t)+'.';
   return p.name+' cannot serve as '+t.name+'. Use '+expected(t)+'.'
  }
  if(p.id===t.need)return '';
  if(p.n==='GND'||p.n==='3V3')return 'This is a power rail. '+t.name+' needs a signal on '+expected(t)+'.';
  if(p.reserved)return p.name+' is reserved here ('+p.reserved.toLowerCase()+'). Use '+expected(t)+'.';
  if(c.key==='sht'&&(p.id===c.pin||p.id===c.scl))return 'Data and clock are swapped. '+t.name+' belongs on '+expected(t)+'.';
  if(attached(p.id))return p.name+' is assigned to another device. Use '+expected(t)+'.';
  if(c.key==='adc'&&!(p.n>=1&&p.n<=10))return 'This exercise needs an ADC1 input. Use '+expected(t)+'.';
  return '' // An available, compatible GPIO may take over a signal.
 }
 function changeLead(c,t,p){
  cancelLead();
  const err=p&&check(c,t,p);
  if(err){message(err,'error',4700);return}
  const moving=p&&typeof t.need==='number'&&p.id!==t.need;
  if(moving){
   if(selected===t.need)selected=previous=p.id;
   if(c.pin===t.need)c.pin=p.id;else c.scl=p.id;
   t.need=p.id
  }
  t.pin=p?p.id:null;
  sketch.sync();renderPanel();refresh();
  message((p?t.name+' → '+p.name:t.name+' removed')+(moving?' · Sketch updated':'')+'  ·  '+hint(c),complete(c)?'good':'info',4400)
 }
 function endpoint(e){
  const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  let best=e.pointerType==='touch'?21:14,match=null;
  for(const a of ends){
   const d=Math.hypot(x-a.x,y-a.y);
   if(d<best){best=d;match=a.anchor||a}
  }
  return match
 }
 function label(a){return a.t?a.t.name:a.p.name}
 function pair(a,b){
  if(!b)return {err:'Drop on a gold terminal or ESP32 pin. The wiring is unchanged.'};
  if(a.p&&b.p){
   const rails=[a.p.n,b.p.n];
   const short=rails.includes('GND')&&rails.some(n=>n==='3V3'||n==='5V');
   return {err:short?'Supply to ground would create a short. Use the module terminals.':'Connect a board pin to a module terminal.'}
  }
  if(a.t&&b.t)return {err:'Connect a module terminal to an ESP32 pin.'};
  const {t,c}=a.t?a:b,p=a.p||b.p;
  return {t,c,p,err:check(c,t,p)}
 }
 function finishLead(a,b){
  const res=pair(a,b);
  cancelLead();
  if(res.err)message(res.err,'error',4600);
  else changeLead(res.c,res.t,res.p)
 }
 function tap(a){
  if(armed){
   if(a.t===armed.t){cancelLead();return}
   finishLead(armed,a);return
  }
  if(a.p){choose(a.p.id);return}
  if(a.t.pin!==null){changeLead(a.c,a.t,null);return}
  armed=a;
  message(a.t.name+' → '+expected(a.t)+' · Tap the board pin or drag a wire.','info',0);
  cam.refresh()
 }
 function grip(e){
  if(!active||!circuits.length)return;
  const a=endpoint(e);
  if(!a)return;
  const gesture={a};held=gesture;hideTip();
  function move(ev){
   if(held!==gesture)return;
   armed=null;message('');root.classList.add('wiring-now');
   const rect=canvas.getBoundingClientRect();
   gesture.pos=[ev.clientX-rect.left,ev.clientY-rect.top];
   gesture.b=endpoint(ev);
   cam.refresh()
  }
  return {move,cancel:cancelLead,end(ev,moved){
   if(held!==gesture)return;
   held=null;
   if(moved)finishLead(a,endpoint(ev));else tap(a)
  }}
 }
 function drawGuides(project,w,h,back){
  const front=!back;
  if(!circuits.length){guides.replaceChildren();guides.markup='';ends=[];return}
  // Aim at the post or its silkscreen number, even at high zoom.
  ends=pins.map(p=>({p,x:projected[p.id][0],y:projected[p.id][1]}));
  if(front)ends.push(...pins.map(p=>({p,x:projected[p.id+44][0],y:projected[p.id+44][1]})));
  const small=w<570;
  let svg=ends.slice(0,44).map(a=>'<circle data-header="'+a.p.id+'" cx="'+a.x+'" cy="'+a.y+'" r="4" fill="transparent"/>').join('');
  const ring=(x,y,color,r=10)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="white" stroke-width="5"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="'+color+'" stroke-width="2.5"/>';
  const badge=(x,y,txt,co,extra='')=>{
   const width=txt.length*7.3+13;
   x=clamp(x,width/2+2,w-width/2-2);y=clamp(y,11,h-11);
   return '<g transform="translate('+x+' '+y+')" '+extra+'><rect x="'+(-width/2)+'" y="-10" width="'+width+'" height="20" rx="6" fill="'+co+'"/><text text-anchor="middle" y="4" fill="white">'+txt+'</text></g>'
  };
  const source=held?.pos?held.a:armed;
  const labels=[];
  for(const c of circuits){
   const points=c.ports.map(t=>project(back?[t.at[0],-.065,t.at[2]]:t.at));
   const step=Math.hypot(points[1][0]-points[0][0],points[1][1]-points[0][1]);
   const [bx,by]=project([0,0,c.ports[0].at[2]]);
   c.ports.forEach((t,i)=>{
    const [x,y]=points[i],a={c,t,x,y};ends.push(a);
    const on=source?.t===t,open=t.pin===null;
    const hue=on?'#1c57e9':'#203c5c';
    const dist=small?5:8;
    svg+='<g data-port="'+c.slot+'-'+t.name+'" transform="translate('+x+' '+y+')"><circle r="'+dist+'" fill="transparent"/>'+(open||on?ring(0,0,hue,Math.max(3,Math.min(step*.37,dist))):'')+'</g>';
    if((open||on||source?.p)&&step>1){
     const sign=bx>x?1:-1;
     const offset=Math.max(0,(small?21:23)-Math.abs(points[1][1]-points[0][1]));
     const dy=(i-(points.length-1)/2)*offset*(points[1][1]>=points[0][1]?1:-1);
     const lx=x+sign*(small?30:36),ly=y+dy;
     svg+='<path d="M'+x+' '+y+' L'+lx+' '+ly+'" stroke="'+hue+'" stroke-width="1.5"/>';
     svg+=badge(lx,ly,t.name,hue);labels.push({x:lx,y:ly,anchor:a})
    }
   })
  }
  ends.push(...labels);
  if(source?.t){
   for(const a of ends.slice(0,44))if(!check(source.c,source.t,a.p))
    svg+=ring(a.x,a.y,'#0b9984',small?6:10)
  }
  if(held?.pos){
   const {a,b,pos}=held,[x,y]=b?[b.x,b.y]:pos;
   const co=!b?'#205ce6':pair(a,b).err?'#cf402e':'#008573';
   const lift=Math.min(72,Math.hypot(x-a.x,y-a.y)*.25);
   const d='M'+a.x+' '+a.y+' C'+a.x+' '+(a.y-lift)+' '+x+' '+(y-lift)+' '+x+' '+y;
   svg+='<path d="'+d+'" stroke="white" stroke-width="8" fill="none"/><path d="'+d+'" stroke="'+co+'" stroke-width="4" fill="none"/>';
   svg+=ring(a.x,a.y,co,7)+ring(x,y,co,8)+badge(x,y-32,label(a)+(b?' → '+label(b):''),co)
  }
  if(guides.markup!==svg){guides.innerHTML=svg;guides.markup=svg}
 }
 function overlay(obj,project,w,h){
  const back=cam.angles[1]<0;
  projected=pins.map(p=>project([p.x,back?-.54:.36,p.z]));
  if(!back)projected.push(...pins.map(p=>project([Math.sign(p.x)*.963,.082,p.z])));
  drawGuides(project,w,h,back);
  if(selected!==-1){
   const [x,y]=projected[selected];
   locator.style.transform='translate('+x+'px,'+y+'px)';
   locator.hidden=x<0||y<0||x>w||y>h
  }else locator.hidden=true
 }
 function nearest(e){
  const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  let best=e.pointerType==='touch'?17:12,id=-1;
  projected.forEach(([u,v],i)=>{
   const dist=Math.hypot(u-x,v-y);
   if(dist<best){best=dist;id=i%44}
  });
  return id
 }
 function over(e){
  if(!active||e.buttons||e.pointerType==='touch')return hideTip();
  const a=endpoint(e);
  const p=a?.p||pins[nearest(e)];
  if(!a?.t&&!p)return hideTip();
  canvas.style.cursor='pointer';tip.hidden=false;
  tip.textContent=a?.t?a.t.name+(a.t.pin===null?' · Drag to '+expected(a.t):' · Tap to unplug'):p.name+' · '+p.ref;
  tip.style.left=clamp(e.clientX,85,innerWidth-85)+'px';tip.style.top=Math.max(e.clientY-43,8)+'px'
 }
 function hideTip(){if(tip){tip.hidden=true;canvas.style.cursor=''}}
 function read(c){
  if(c.key==='adc')return (c.val*.1).toFixed(1)+' V input → '+(c.val*.03).toFixed(2)+' V at ADC';
  if(c.key==='sht')return c.val+' °C · '+c.hum+'% RH';
  if(c.key==='switch')return c.val?'Closed · LOW':'Open · HIGH';
  if(c.key==='fan')return c.val+'% duty cycle';
  if(c.key==='valve')return c.val?'Energised · open':'Off · closed';
  return c.val?'HIGH · lit':'LOW · off'
 }
 function adjust(c){
  const range=(field,title,low,high)=>'<label class="wire-range">'+title+'<input type="range" data-adjust="'+field+'" min="'+low+'" max="'+high+'" value="'+c[field]+'"></label>';
  if(c.key==='sht')return range('val','Temperature',0,55)+range('hum','Humidity',0,100);
  if(c.key==='adc'||c.key==='fan')return range('val',c.key==='adc'?'Pressure (bar)':'PWM',0,100);
  return '<button id="switchIO" class="wire-go">'+(c.key==='switch'?(c.val?'Open switch':'Close switch'):c.key==='valve'?(c.val?'Close valve':'Open valve'):c.val?'Turn LED off':'Turn LED on')+'</button>'
 }
 function links(c){
  const gp=pins[c.pin].n;
  const a=[[spec(c).color,(c.key==='sht'?'SDA':c.key==='led'?'LED via 220 Ω':c.key==='adc'?'ADC input':c.key==='switch'?'Contact':'Driver input')+' · GPIO '+gp]];
  if(c.scl!=null)a.push(['f8af2e','SCL · GPIO '+pins[c.scl].n]);
  if(rail(c))a.push([red,'3.3 V']);
  a.push(['7588a6','GND']);
  return '<div class="wire-list">'+a.map(([co,s])=>'<span><i style="background:#'+co+'"></i>'+s+'</span>').join('')+'</div>'
 }
 function wireEditor(c){
  const count=c.ports.length-remaining(c).length;
  const rows=c.ports.map((t,i)=>{
   const options=pins.map(p=>'<option value="'+p.id+'" '+(t.pin===p.id?'selected':'')+'>'+p.name+' · '+p.ref+'</option>').join('');
   return '<label><b>'+t.name+'</b><select aria-label="'+t.name+' connection" data-lead="'+i+'"><option value="">Unplugged</option>'+options+'</select></label>'
  }).join('');
  return '<details id="wireEditor" '+(!complete(c)||$('#wireEditor')?.open?'open':'')+'><summary>Wires · '+count+' of '+c.ports.length+'</summary>'+rows+'<p>Drag a lead in 3D or choose its board pin above. Click a wire to unplug it.</p></details>'
 }
 function renderPanel(){
  panel.hidden=selected===-1;root.classList.toggle('pin-open',selected>=0||sketch?.visible);
  launch.setAttribute('aria-expanded',selected!==-1);
  if(selected===-1){panel.replaceChildren();return}
  const p=pins[selected],c=attached(selected),d=c?spec(c):devices.find(d=>d.key===device);
  const refs=pins.map(q=>'<option value="'+q.id+'" '+(q.id===selected?'selected':'')+'>'+q.name+' · '+q.ref+(attached(q.id)?' • in use':'')+'</option>').join('');
  let html='<div class="wire-title"><div><b>ESP32-S3-DevKitC-1</b><small>v1.1 · N16R8 · Wiring simulation</small></div><button id="hidePin" aria-label="Close pin details">'+Studio.svg(Studio.path.close)+'</button></div>'+
   '<select id="pinID" aria-label="Selected header pin">'+refs+'</select>'+
   '<p class="pin-roles">'+[p.reserved,...p.roles].filter(Boolean).join(' · ')+'</p><p>'+p.desc+'</p>';
  if(p.reserved){
   const example=p.n==='GND'||p.n==='3V3'||p.n==='5V'||p.n==='RST'?'Pick a GPIO to place a device. Drag a wire from a terminal to its matching pin.':'Reserved in this exercise. Select another GPIO for the device signal.';
   html+='<p class="wire-warn">'+example+'</p><button class="wire-go" id="freePin">Find a free GPIO</button>'
  }else if(c){
   const controls=complete(c)?'<output id="liveIO" aria-live="polite">'+read(c)+'</output>'+(sketch.running&&sketch.output(c)?'<p>Controlled by the running sketch.</p>':adjust(c))+links(c):'<p class="wire-warn">'+hint(c)+'</p>';
   html+='<div class="wire-section"><strong>'+d.name+'</strong>'+controls+wireEditor(c)+'<p>'+d.summary+'</p><button class="wire-remove" id="removeOne">Remove device</button></div>'
  }else{
   html+='<div class="wire-section"><label class="pin-pick">Connect a device<select id="pinDevice">'+devices.map(o=>'<option value="'+o.key+'" '+(o.key===device?'selected':'')+'>'+o.name+'</option>').join('')+'</select></label>';
   if(device==='sht'){
    html+='<label class="pin-pick">Clock pin (SCL)<select id="clockPin">'+pins.filter(q=>!q.reserved&&q.id!==selected&&!attached(q.id)).map(q=>'<option value="'+q.id+'" '+(clock===q.id?'selected':'')+'>'+q.name+'</option>').join('')+'</select></label>'
   }
   const issue=problem(p,device,clock);
   html+='<p>'+d.summary+'</p>'+links({pin:selected,key:device,scl:device==='sht'?clock:null})+(issue?'<p class="wire-warn" role="status">'+issue+'</p>':'')+'<button class="wire-go" id="wireManual" '+(issue?'disabled':'')+'>Wire by hand</button><button class="wire-auto" id="wireAdd" '+(issue?'disabled':'')+'>Auto-wire to '+p.name+'</button></div>'
  }
  if(circuits.length){
   html+='<div class="wire-chips">'+circuits.map((c,i)=>'<button title="Inspect '+spec(c).name+'" data-circuit="'+i+'" aria-pressed="'+(attached(selected)===c)+'">'+pins[c.pin].n+' · '+spec(c).name+'</button>').join('')+'</div>'
  }
  panel.innerHTML=html+'<button id="editCode"> &lt;/&gt; Arduino code</button>';
 }
 function choose(id){
  if(!active)return;
  if(id>=0&&sketch.visible)sketch.hide();
  cam.stopSpin();cancelLead();selected=id;
  if(id!==-1){
   panel.scrollTop=0;previous=id;nextClock();
   if(!attached(id)&&pins[id].n===8)device='sht';
   else if(!attached(id)&&pins[id].n===4)device='led'
  }
  renderPanel();refresh()
 }
 function operate(c){
  if(sketch.running&&sketch.output(c)){message('The sketch controls this output. Stop it to change the device manually.');return}
  if(!complete(c)){message(hint(c));return}
  if(c.key==='fan'||c.key==='adc')c.val=c.val>=100?0:Math.min(c.val+20,100);
  else if(c.key==='sht')c.val=c.val>=55?15:c.val+1;
  else c.val=+!c.val;
  if(sketch.visible)sketch.updateInputs();
  renderPanel();refresh()
 }
 function linkDevice(manual=false){
  let pin=pins[selected];
  if(problem(pin,device,clock))return;
  const slot=(pin.x<0?[0,2,1,3]:[1,3,0,2]).find(n=>!circuits.some(c=>c.slot===n));
  const type=devices.find(d=>d.key===device);
  const c={slot,pin:selected,scl:device==='sht'?clock:null,key:device,val:type.initial,hum:60};
  c.ports=terminals(c,!manual);circuits.push(c);sketch.sync();
  if(manual){
   choose(-1);canvas.focus({preventScroll:true});
   message('Drag between the gold contacts and board pins. Tap a terminal for a hint.', 'info',5300)
  }else{renderPanel();refresh()}
  cam.command('reset')
 }
 function init(){
  const el=(tag,id,cls='')=>{let e=document.createElement(tag);e.id=id;e.className=cls;root.append(e);return e};
  guides=document.createElementNS('http://www.w3.org/2000/svg','svg');
  guides.id='wireGuides';guides.setAttribute('aria-hidden','true');root.append(guides);
  notice=el('div','wireNotice');notice.hidden=true;notice.setAttribute('role','status');
  panel=el('section','pinPanel');panel.hidden=true;panel.setAttribute('aria-label','Pin details and simulated wiring');
  tip=el('div','pinTip');tip.hidden=true;
  locator=el('div','pinMark');locator.hidden=true;
  launch=el('button','pinPick','float');launch.textContent='Pins & wiring';launch.hidden=true;launch.setAttribute('aria-controls','pinPanel');
  sketch=sketchEditor(root,{
   construct,rotateFans,pins,spec,
   parts:()=>circuits.map(c=>({c,key:c.key,title:spec(c).name,gpio:pins[c.pin].n,clock:pins[c.scl]?.n,
    missing:remaining(c).map(t=>t.name).join(', ')})),
   layout:()=>{renderPanel();cam.refresh()},clearPin:()=>choose(-1),notify:message,dragging:()=>held||armed,
   repaint:()=>{
    if(!active)return;
    const c=attached(selected);
    if(c&&sketch.output(c)&&$('#liveIO'))$('#liveIO').textContent=read(c);
    if(!paintQueued)paintQueued=requestAnimationFrame(()=>{paintQueued=0;refresh()})
   }
  });
  launch.onclick=()=>choose(selected<0?(previous>=0?previous:3):-1);
  panel.onchange=e=>{
   const t=e.target;
   if(t.hasAttribute('data-lead')){
    const c=attached(selected),i=t.dataset.lead,port=c.ports[i];
    changeLead(c,port,t.value===''?null:pins[+t.value]);
    const input=$('[data-lead="'+i+'"]');input.value=port.pin??'';input.focus({preventScroll:true});return
   }
   if(t.id==='pinID')choose(+t.value);
   if(t.id==='pinDevice'){device=t.value;nextClock();renderPanel();$('#pinDevice').focus({preventScroll:true})}
   if(t.id==='clockPin'){clock=+t.value;renderPanel();$('#clockPin').focus({preventScroll:true})}
  };
  panel.oninput=e=>{
   const field=e.target.dataset.adjust;if(!field)return;
   const c=attached(selected);c[field]=+e.target.value;$('#liveIO').textContent=read(c);
   if(!paintQueued)paintQueued=requestAnimationFrame(()=>{paintQueued=0;refresh()})
  };
  panel.onclick=e=>{
   const el=e.target.closest('button');if(!el)return;
   const c=attached(selected);
   if(el.id==='editCode')sketch.open();
   if(el.id==='wireManual')linkDevice(true);
   if(el.id==='wireAdd')linkDevice();
   if(el.id==='switchIO'&&c)operate(c);
   if(el.id==='freePin')choose([find(4),...pins].find(p=>!p.reserved&&!attached(p.id)).id);
   if(el.id==='removeOne'&&c){cancelLead();circuits=circuits.filter(q=>q!==c);sketch.sync();nextClock();renderPanel();refresh();cam.command('reset')}
   if(el.id==='hidePin'){choose(-1);canvas.focus({preventScroll:true})}
   if(el.hasAttribute('data-circuit'))choose(circuits[+el.dataset.circuit].pin)
  };
  canvas.addEventListener('pointermove',over);
  canvas.addEventListener('pointerleave',hideTip);
  canvas.addEventListener('pointerdown',hideTip);
  canvas.addEventListener('keydown',e=>{
   if(!active)return;
   if(e.key.toLowerCase()==='i')launch.click();
   if(e.key==='Enter'&&selected>=0){
    e.stopPropagation();let c=attached(selected);if(c)operate(c);else if(!pins[selected].reserved)linkDevice(true)
   }
  });
  root.addEventListener('keydown',e=>{
   if(active&&e.key==='Escape'&&(held||armed)){
    e.preventDefault();e.stopPropagation();cancelLead()
   }
  },true);
  root.addEventListener('cancel',e=>{if(active&&(held||armed)){e.preventDefault();cancelLead();return}if(active&&selected>=0){e.preventDefault();choose(-1);canvas.focus({preventScroll:true})}});
  ready=true
 }
 function mount(dialog,camera,keep=false){
  root=dialog;cam=camera;canvas=root.querySelector('canvas');
  if(!ready)init();
  active=true;root.classList.add('pin-board');launch.hidden=false;sketch.mount();
  canvas.setAttribute('aria-label','ESP32-S3. Select a pin or press I to open the pin picker. Drag between a header pin and a module terminal to wire. Drag empty space to rotate.');
  cam.overlay=overlay;cam.onGrip=grip;cam.animate=null;renderPanel();refresh(!keep)
 }
 function leave(){
  if(!active)return;
  sketch.leave();cancelLead();guides.replaceChildren();guides.markup='';ends=[];
  active=false;selected=-1;cam.onGrip=null;cam.overlay=null;cam.animate=null;projected=[];hideTip();
  panel.hidden=locator.hidden=launch.hidden=true;
  root.classList.remove('pin-board','pin-open');panel.replaceChildren();canvas.setAttribute('aria-label','Drag to orbit, pinch or scroll to zoom, Shift drag to pan. Escape closes.')
 }
 function select(id,e){
  if(!active)return false;
  if(armed){cancelLead();return true}
  if(id>=200){
   const c=circuits[Math.floor((id-200)/10)];
   if(c)changeLead(c,c.ports[id%10],null)
  }else if(id>=100){
   const c=circuits[id-100];
   if(c){if(attached(selected)===c||sketch.visible||sketch.running&&!sketch.output(c))operate(c);else choose(c.pin)}
  }else{
   const idx=id>=0?id:nearest(e);
   if(idx>=0)choose(idx);else if(selected!==-1)choose(-1)
  }
  return true
 }
 function example(mode){
  if(!active)return;
  if(!circuits.length){
   if(mode==='climate'){
    for(const [gpio,key] of [[8,'sht'],[1,'fan'],[5,'adc'],[2,'valve']]){
     choose(find(gpio).id);device=key;nextClock();linkDevice()
    }
   }else{
    choose(find(4).id);device='led';linkDevice();
    if(mode!=='blink'){choose(find(1).id);device='switch';linkDevice();circuits.at(-1).val=1}
   }
  }
  sketch.open();if(mode)sketch.walk(mode)
 }
 return {mount,leave,select,example,place(){if(active&&selected>=0)linkDevice(true)},forExplode(){return {groups:[{start:0,end:base.data.length}],data:base.data,primitives:base.primitives}},get active(){return active},openPin(n){if(active)choose(find(n)?.id??3)}}
})();
