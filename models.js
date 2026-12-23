'use strict';
// Purpose-built teaching models. Distances and signals are schematic.
const ink='1b304e', metal='a9bbd2', black='0e1b31', slate='425b79', white='edf4ff', blue='2569fa', cyan='33bdfa', orange='ff9124', red='eb4646', gold='e9b044', green='18bc88',teal='078479',pcb='046864',dim='69839b',ice='dce8f8';
let m;
function box(...a){m.box(...a)}
function rod(...a){m.rod(...a)}
function lamp(x,y,z,c,r=.064){m.ball([x,y,z],r,c)}
function label(x,y,z,name,desc,c=blue){if(m.groups.length && m.groups.at(-1).end===undefined)m.finish();m.label([x,y,z],name,desc,c)}
function screw(x,y,z,r=.085){
 rod([x,y-.03,z],[x,y+.025,z],r,metal);
 box(x,y+.029,z,r*1.55,.012,.022,slate)
}
function chassis(x,z,w,d,c=white){
 box(x,-.08,z,w,.25,d,ink,.085);box(x,.055,z,w,.17,d,c,.056);
 for(let a of [-1,1])for(let b of [-1,1]){
  screw(x+a*(w/2-.18),.15,z+b*(d/2-.18),.069);
  box(x+a*(w/2-.28),-.232,z+b*(d/2-.25),.32,.15,.26,black,.045)
 }
}
function fins(x,y,z,n,gap,w,h,d,c=slate){
 for(let i=0;i<n;i++)box(x+(i-(n-1)/2)*gap,y,z,w,h,d,c)
}
function chip(x,z,s=.7){
 box(x,.25,z,s,.19,s,black,.033);
 for(let b of [-1,1])fins(x,.2,z+b*s*.55,7,s/8,.038,.08,.15,metal);
 box(x,.349,z,s*.56,.02,s*.35,slate)
}
function ledrow(x,y,z,n,c=green){
 for(let i=0;i<n;i++)box(x+i*.13,y,z,.078,.069,.034,c,.01)
}
function port(x,y,z){
 box(x,y,z,.42,.34,.2,metal,.025);box(x,y,z+.105,.34,.24,.03,black);
 fins(x,y+.064,z+.13,6,.045,.018,.07,.02,gold)
}
function block(x,z,w=1.45,h=1.7,c=white,status=green){
 const y=.15+h/2;
 box(x,y,z,w,h,1.15,c,.08);box(x,y,z+.56,w*.87,h*.88,.13,ink,.04);
 box(x,y+h*.17,z+.64,w*.71,h*.34,.043,black,.02);
 box(x,y+h*.18,z+.667,w*.55,.058,.025,status);
 ledrow(x-w*.31,y-h*.1,z+.641,3,status);
 port(x+w*.16,y-h*.22,z+.66);
 fins(x,y+h/2,z,8,w*.095,.048,.025,.67,dim);
 box(x,y,z-.582,w*.78,h*.68,.08,slate,.025);
 for(let i=-2;i<=2;i++)box(x,y+i*.15,z-.629,w*.59,.06,.016,black)
}
function server(x,z,h=2.2,count=6,light=green,w=1.53){
 box(x,.15+h/2,z,w,h,1.32,ink,.062);
 for(let j=0;j<count;j++){
  let y=.22+(h-.15)*(j+.5)/count;
  box(x,y,z+.655,w-.12,(h-.15)/count-.035,.13,slate,.025);
  box(x-w*.1,y,z+.724,w*.56,.118,.025,black);
  ledrow(x+w*.26,y,z+.737,2,j===0?orange:light)
 }
 for(let side of [-1,1])for(let j=0;j<3;j++)box(x+side*w*.5,.51+j*.116,z,.03,.049,.82,black);
 fins(x,h+.152,z,10,.105,.047,.01,.61,slate);
 for(let j=0;j<2;j++)port(x-.31+j*.62,.62,z-.77);
 box(x,h*.7,z-.665,w*.74,.52,.075,slate,.025)
}
function screen(x,y,z,w,h,on=true,alert=false){
 box(x,y,z,w,h,.18,ink,.052);
 box(x,y,z+.094,w*.92,h*.86,.035,on?white:black,.012);
 if(on){
  box(x-w*.365,y,z+.12,w*.155,h*.84,.016,blue);
  for(let i=0;i<4;i++)box(x-w*.365,y+h*(.28-i*.15),z+.133,w*.085,.035,.01,white);
  for(let i=0;i<6;i++){
   const l=[.24,.39,.3,.41,.4,alert?.675:.45][i];
   box(x+w*(-.18+.102*i),y+h*(l*.5-.28),z+.127,w*.062,l*h,.02,alert&&i===5?red:i<3?teal:blue)
  }
 }
 box(x,y,z-.1,w*.32,h*.23,.06,slate,.025)
}
function wirePath(start,end,y,z,r,turns,color1,color2){
 for(let a=0;a<2;a++){
  let path=[];
  for(let i=0;i<=120;i++){
   let f=i/120,t=turns*f*TAU+a*Math.PI;
   let v=r+.127*Math.pow(Math.abs(f-.5)*2,20);
   path.push([start+(end-start)*f,y+Math.sin(t)*v,z+Math.cos(t)*v])
  }
  m.tube(path,.08,a?color2:color1)
 }
}
function pointer(x,y,z,dir,c){
 rod([x-dir*.32,y,z],[x+dir*.07,y,z],.046,c);
 for(let a of [-1,1])rod([x+dir*.03,y+.125*a,z],[x+dir*.21,y,z],.046,c)
}
function wiring(s){
 const dual=s.mode===1,single=s.mode===2;
 for(let sign of [-1,1]){
  m.begin();const x=sign*3.59;
  chassis(x,0,2.65,3.28,pcb);
  box(x,.25,0,1.75,.22,2.95,teal,.04);
  box(x+sign*.37,.74,0,1.19,.98,2.63,ice,.082);
  box(x+sign*.37,1.24,0,.99,.052,2.27,ink,.024);
  fins(x+sign*.37,1.281,-.45,7,.12,.056,.035,.86,slate);
  for(let i=0;i<3;i++)lamp(x+sign*.37+(i-1)*.24,1.29,.74,i===1?orange:green);
  port(x+sign*.37,.81,1.33);
  for(let a of (dual?[-.72,.72]:[0])){
   box(x-sign*.837,.74,a,1.01,.93,1.037,dual&&a>0?blue:teal,.06);
   for(let b of [-1,1]){
    let z=a+b*.263;
    rod([sign*2.23,.755,z],[sign*2.37,.755,z],.159,black);
    rod([sign*2.18,.755,z],[sign*2.275,.755,z],.115,gold);
    screw(x-sign*.856,1.21,z,.16);
    box(x-sign*.85,.56,z,.52,.13,.19,metal)
   }
  }
  label(x+sign*.36,1.28,0,sign<0?'Node 1':'Node 2',single?'In this simplified RS-232 direction, the receiver measures the signal relative to a common reference.':'A transceiver converts the controller’s logic signals to differential signalling on the cable. These terminals show signal paths only.',teal)
 }
 m.begin();if(single){
  for(let b of [-1,1])rod([-2.21,.755,b*.263],[2.21,.755,b*.263],.08,b===1?orange:slate)
 }else for(const z of (dual?[-.72,.72]:[0]))wirePath(-2.21,2.21,.755,z,.136,s.twist?4:0,orange,blue);
 const dir=s.reverse?-1:1;
 pointer(0,1.19,dual?-.72:0,dir,blue);
 if(dual)pointer(0,1.19,.72,-dir,teal);
 if(s.noise)for(let x of [-1.2,1.2]){
  for(let i=0;i<3;i++)m.tube(Array.from({length:19},(_,j)=>[x,(.27+i*.115)*Math.sin(j*Math.PI/18)+1.18,(.27+i*.115)*Math.cos(j*Math.PI/18)]),.023,'9b60e2',7)
 }
 label(0,.8,dual?.72:.16,single?'Signal + reference':dual?'Two pairs':'A / B pair',single?'One signal and a common reference illustrate a single direction. A complete RS-232 port may have additional conductors.':dual?'This example assigns one pair to each direction. The unidentified conductors in the spoken note cannot be assigned from the description alone.':'Orange and blue identify the two conductors for this illustration. Both carry one differential signal. The colors are illustrative and terminal naming varies.',orange)
}
function polling(s){
 const id=s.addr, phase=s.phase,conflict=s.fault===2&&phase===2,live=s.fault!==1;
 chassis(0,0,9.4,3.22,ice);
 for(let i=0;i<3;i++){
  m.begin();const x=(i-1)*3.35,active=phase===1?i===0:phase===2&&i>0&&live&&(i===id||conflict);
  box(x,.164,-.31,2.16,.054,1.83,active?(conflict?red:blue):metal,.026);
  block(x,-.4,1.75,i?1.65:2,i?white:blue,active?orange:green);
  rod([x,.31,.17],[x,.31,1.17],.062,ink);
  lamp(x,.31,1.12,active?orange:teal,.12);
  label(x,i?1.81:2.18,-.45,i?'Meter '+i:'Controller',!i?'The controller initiates a transaction and waits for the addressed meter or a timeout.':conflict?'Both devices are transmitting at the same time in this fault example. The controller cannot trust the reply.':i===id?'This meter recognises its address. In a normal exchange it responds after the request ends.':'This meter sees the shared signal, but its address does not match. It should stay silent.',active?orange:blue)
 }
 rod([-3.4,.31,1.13],[3.4,.31,1.13],.07,ink);
 if(phase===1||phase===2&&live){
  const to=phase===1||conflict?3.35:(id-1)*3.35;
  for(let x=-2.98;x<to-.14;x+=.36)lamp(x,.338,1.13,conflict?red:phase===1?cyan:green,.079);
  for(let i=0;i<(phase===1||conflict?2:id);i++)pointer(-1.68+i*3.35,.68,1.1,phase===1?1:-1,conflict?red:blue);
  if(conflict)for(let j of [-1,1])rod([-1.92,.47,1.1+j*.22],[-1.4,.95,1.1-j*.22],.068,red)
 }
}
function opto(s){
 const on=s.mode!==0,powered=s.mode!==2,g=s.explode?.85:0;
 for(let sign of [-1,1]){
  m.begin();const x=sign*(2.02+g);
  chassis(x,0,3.48,2.85,sign<0?pcb:'2852ab');
  for(let z of [-.83,.83]){
   box(x,.17,z,2.78,.046,.094,gold);box(x+sign*.37,.263,z,.63,.17,.26,white,.038);
   for(let offset of [-.28,.28])box(x+sign*.37+offset,.263,z,.12,.19,.27,metal,.018);
  }
  for(let z of [-.82,.82]){
   box(x+sign*1.08,.54,z,.659,.769,.656,ink,.053);
   screw(x+sign*1.08,.935,z,.174)
  }
  const core=x-sign*.755;
  box(core,.37,0,1.23,.41,2.13,ink,.063);
  for(let z of [-.78,.78]){
   box(core+sign*.67,.36,z,.33,.34,.205,metal,.028);
   box(core+sign*.83,.2,z,.26,.091,.21,metal,.015)
  }
  box(core,.91,0,.38,1.39,1.47,metal,.06);
  rod([core,.99,0],[core-sign*.263,.99,0],.502,ink,32);
  let face=core-sign*.35;
  if(sign<0)lamp(face,.99,0,on?'ff7925':'893f35',.358);
  else rod([face+.106,.99,0],[face-.107,.99,0],.377,on&&powered?cyan:slate,32);
  lamp(x+sign*1.1,.29,0,sign<0?(on?orange:dim):(on&&powered?green:dim),.134);
  label(core,1.63,0,sign<0?'Input LED':'Phototransistor',sign<0?'Current on the input side drives an LED. The visible orange rays represent light inside the package.':'Light can turn the phototransistor on. Its collector circuit needs an output-side supply and a load to produce a useful signal.',sign<0?orange:teal)
 }
 m.begin();if(on)for(let i=-1;i<=1;i++)m.tube([[-.58-g,1,i*.097],[.8+g,1,i*.243]],.036,orange);
 label(0,.94,0,'Isolation barrier','The insulating optical path transfers information while the two circuits remain electrically separate. The separated view exaggerates the spacing. It is a cutaway, not a wiring diagram.',blue)
}

function scada(s){
 const live=s.mode!==1,high=s.high,client=s.mode!==2;
 chassis(0,0,10.45,3.28,ice);
 for(let x of [-2.6,0,2.6]){
  const c=(x===0&&!live||x===2.6&&!client)?red:teal;
  rod([x-1.3,.21,.93],[x+1.3,.21,.93],.057,c);
  pointer(x,.62,.93,1,c)
 }
 m.begin();block(-3.96,-.15,1.53,1.73,white,high?orange:green);
 label(-3.96,1.86,0,'Field PLC','A programmable logic controller (PLC) reads a local process value. In this illustration it continues to operate even if the supervisory connection drops.');
 m.begin();block(-1.42,-.15,1.34,1.26,teal,live?green:orange);
 label(-1.42,1.43,-.1,'Edge','Ignition Edge is a lightweight field edition. This example puts it between a controller and the central site. Deployments vary.',teal);
 m.begin();server(1.24,-.12,2.19,7,live?green:orange);
 label(1.24,2.35,0,'Gateway','The Ignition Gateway runs central services and supplies data to clients. The generic IoT gateway on page 1 does not identify a software vendor.');
 m.begin();if(s.vision){
  box(3.92,.22,-.1,1.37,.16,.83,slate,.067);
  box(3.92,.69,-.27,.26,.87,.19,metal,.04);
  screen(3.92,1.49,-.16,2.07,1.275,client,high||!live);
  box(3.92,.23,.69,1.61,.118,.514,white,.043);
  for(let z of [.57,.695,.82])fins(3.92,.301,z,12,.12,.094,.041,.071,slate)
 }else{
  box(3.92,.239,0,1.36,.23,.76,slate,.053);
  screen(3.92,1.236,0,1.24,1.96,client,high||!live);
  lamp(3.92,.339,.11,metal,.046)
 }
 label(3.92,2.2,0,s.vision?'Vision':'Perspective',s.vision?'A Vision client runs on a desktop. The display here is a simplified process view.':'Perspective provides browser-based sessions on devices such as tablets. This is an illustrative display.',teal)
}
function fan(x,y,z,r,c){
 rod([x,y,z-.033],[x,y,z],r,black,36);
 for(let i=0;i<7;i++){
  let a=i*TAU/7;
  m.tube([.13,.44,.7].map((t,j)=>[x+r*t*Math.cos(a+j*.21),y+r*t*Math.sin(a+j*.21),z+.018]),r*.114,c,9)
 }
 lamp(x,y,z+.024,metal,r*.19)
}
function datacenter(s){
 const outage=s.mode===1||s.mode===2,gen=s.mode===2,warm=s.mode===3,alarm=s.mode===4;
 chassis(0,0,10,4.95,ice);
 for(let i=-4;i<=4;i++)box(i,.15,0,.012,.01,4.8,metal);
 for(let j=-2;j<=2;j++)box(0,.15,j,9.87,.01,.012,metal);
 // UPS with a bank of battery modules.
 m.begin();box(-3.79,.89,-.97,1.45,1.47,1.59,slate,.076);
 for(let j=0;j<3;j++){
  for(let i=0;i<2;i++){
   let x=-4.1+.63*i,y=.438+j*.469;
   box(x,y,-.14,.556,.383,.203,ink,.037);
   box(x,y,-.025,.392,.165,.042,outage&&!gen?orange:green,.012);
   for(let k of [-1,1])box(x+k*.17,y+.13,-.018,.069,.06,.055,metal)
  }
 }
 label(-3.8,1.64,-1,'Battery bank','An uninterruptible power supply (UPS) supplies the IT load from batteries during the transition to standby generation. Backup duration is finite.',orange);
 // Standby generator, outside the server room in the conceptual layout.
 m.begin();box(-2.885,.304,1.326,3.095,.29,1.338,ink,.079);
 box(-2.885,.975,1.326,2.947,1.15,1.233,gen?'ffc036':'e99b25',.092);
 fins(-3.643,.985,1.95,9,.098,.06,.819,.035,ink);
 box(-2.18,.985,1.95,1.133,.868,.048,slate,.06);
 fan(-2.18,.985,1.998,.382,gen?green:metal);
 rod([-3.55,1.475,1.12],[-3.55,1.91,1.12],.137,slate);
 label(-2.97,1.6,1.35,'Generator','A backup generator can take over after it is ready and the supply has transferred. This scenario compresses the timing and omits switching hardware.',orange);
 m.begin();for(let i=0;i<2;i++)server(-1.35+i*1.7,-.926,2.68,9,warm?orange:green,1.522);
 label(-.5,2.855,-1,'IT racks','Servers and storage equipment need power and cooling. The spoken note did not specify what type of storage was meant. These racks are illustrative.');
 m.begin();box(2.69,1.22,-.876,1.626,2.15,1.366,white,.072);
 for(let i=0;i<2;i++)fan(2.69,.749+i*.95,-.166,.444,warm?red:cyan);
 for(let i=0;i<3;i++){
  const z=.419+i*.47;
  rod([2.76,.204,z],[.16,.204,z],.066,warm?orange:cyan);
  pointer(1.4,.422,z,-1,warm?orange:blue)
 }
 label(2.7,2.313,-.8,'Cooling','Temperature monitoring can reveal cooling problems. Here, blue arrows show available cooling and amber marks a cooling fault.',cyan);
 m.begin();box(4.19,1.232,1.35,.2,2.17,.216,slate,.035);
 box(4.19,1.29,1.36,.768,.946,.38,red,.062);
 box(4.19,1.44,1.568,.56,.254,.05,alarm?orange:ice);
 ledrow(4.025,1.1,1.58,3,alarm?red:green);
 rod([4.19,2.209,1.35],[4.19,2.56,1.35],.239,alarm?red:metal);
 if(alarm)lamp(4.19,2.638,1.35,'ff4926',.256);
 label(4.19,2.65,1.35,'Fire panel','This model only monitors a reported alarm. Dedicated fire systems and approved site procedures remain independent.',red);
 box(-.69,.257,1.71,.966,.206,.64,slate,.043);
 for(let i=0;i<4;i++)box(-.98+i*.19,.383,1.71,.115,.064,.109+i*.093,s.offline?red:green);
 let col=outage?(gen?green:orange):blue;
 rod([-2.94,.207,gen?.945:-.87],[-2.94,.207,-.09],.068,col);
 rod([-2.94,.207,-.09],[.38,.207,-.09],.068,col)
}
function proximity(s){
 let detect=s.mode===0?s.material===0:s.material!==2;
 chassis(0,0,8.8,3,ice);
 for(let z of [-.665,.665])rod([-3.97,.438,z],[3.97,.438,z],.104,metal);
 m.begin();box(-2.53,.924,0,1.123,1.527,1.886,slate,.071);
 rod([-3.805,1.288,0],[-1.03,1.288,0],.544,metal,32);
 for(let j=0;j<7;j++)rod([-1.968+j*.13,1.288,0],[-1.914+j*.13,1.288,0],.58,ink,28);
 rod([-1.11,1.288,0],[-.89,1.288,0],.54,s.mode?teal:blue,32);
 lamp(-2.53,1.993,0,detect?green:red,.168);
 m.finish();m.begin();if(s.material!==2){
  box(.106,1.144,0,1.166,1.466,1.265,s.material?'f6ab33':'8197af',.078);
  if(!s.material)for(let z of [-.289,.289])screw(.106,1.887,z,.132)
 }
 for(let j=0;j<3;j++)m.tube(Array.from({length:33},(_,i)=>[-.84+j*.13,1.288+(.44-j*.078)*Math.cos(i*TAU/32),(.44-j*.078)*Math.sin(i*TAU/32)]),.028,detect?green:dim,7);
 m.finish();m.begin();block(2.944,0,1.71,1.742,white,detect?green:orange);
 label(-2.53,1.9,0,'Sensor','The sensing principle determines what the device can detect. A separate interface adapts its output for the controller.');
 label(.11,1.575,0,['Metal','Plastic','Clear'][s.material],'Target material, distance, geometry and calibration affect detection. This example assumes both targets lie in range for the capacitive device.',orange);
 label(2.95,1.9,0,'Digital input','After conditioning, the controller sees a HIGH or LOW state. Detection is mapped to HIGH in this illustration.',teal)
}
function network(s){
 const link=s.mode!==2,building=s.mode===1;
 chassis(0,0,9.7,3.2);
 m.begin();if(building){
  box(-3.388,.924,-.054,1.691,1.447,1.344,slate,.07);
  fan(-3.388,.927,.633,.566,cyan)
 }else{
  if(!s.stm)m.groups.at(-1).esp=true;
  box(-3.388,.27,0,1.894,.239,2.19,pcb,.048);
  box(-3.388,.624,0,1.052,.49,1.31,s.stm?black:metal,.056);
  for(let a of [-1,1])for(let i=0;i<8;i++)rod([-3.388+a*.786,.4,-.891+i*.25],[-3.388+a*.786,.7,-.891+i*.25],.043,gold);
  port(-3.388,.514,1.046)
 }
 m.finish();m.begin();block(0,-.246,1.85,1.593,ink,link?green:orange);
 m.finish();m.begin();screen(3.373,1.3,0,2.278,1.429,link);
 box(3.373,.375,-.083,.27,.51,.228,slate);
 box(3.373,.23,0,1.377,.154,.82,slate,.05);
 m.finish();for(let a of [-1,1]){
  rod([a*.8,.215,0],[a*3.388,.215,0],.065,link||a<0?teal:red);
  pointer(a*1.73,.679,0,1,link||a<0?blue:red)
 }
 label(-3.388,building?1.7:.91,0,building?'HVAC unit':s.stm?'STM32':'ESP32',building?'BACnet/IP can carry measurements and commands for building automation.':'An illustrative board with a suitable interface supplies measurements. STM32 is a family of microcontrollers. Networking capabilities depend on the board.',teal);
 label(0,1.76,0,building?'Building network':'Gateway','A gateway can collect local measurements and deliver them to a remote application. SNMP can monitor network equipment such as managed switches.');
 label(3.375,2.08,0,building?'Supervisor':'ThingsBoard',building?'An operator can observe building conditions here. Dedicated safety systems remain independent.':'The trainer mentioned ThingsBoard as a dashboard platform. The PDF’s worked API examples use ThingSpeak. No platform is contacted.',blue)
}
