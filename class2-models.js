'use strict';
// Original teaching models. The board and field wiring are schematic.
const FarmModels=(()=>{
 const mint='51ecc2',ocean='2077db',sun='ffba50',violet='9b85fe';
 function part(name,desc,x,y,z,draw){
  m.begin();draw();label(x,y,z,name,desc)
 }
 function trace(x1,x2,z,c){
  m.tube([[x1,.28,z],[x2,.28,z]],.044,c);
  pointer((x1+x2)/2,.41,z,Math.sign(x2-x1),c)
 }
 function board(x,on){
  chassis(x,0,1.59,2.64,pcb);
  for(const dir of [-1,1])for(let k=0;k<10;k++)rod([x+dir*.65,-.24,k*.244-1.11],[x+dir*.65,.29,k*.244-1.11],.05,gold,8);
  chip(x,.32,.65);box(x,.26,-.54,.94,.22,.76,metal,.04);
  fins(x,.38,-.54,5,.12,.048,.02,.42,slate);
  port(x,.25,1.17);lamp(x-.46,.22,.82,on?mint:dim,.087)
 }
 function farm(k,on,system){
  const alert=system?system.alert:k===3&&on,water=system?system.valid:k===0&&on;
  const pump=system?system.pump:k===2&&on;
  part('Nutrient tank','The probes measure acidity, conductivity and temperature. The plants take up dissolved nutrients.',-3.67,1.45,0,()=>{
   chassis(-3.65,0,3.18,2.85,slate);
   box(-3.65,.6,0,2.99,.91,2.58,'1379b1',.11);
   box(-3.65,1.08,0,3.08,.12,2.65,cyan,.05);
   for(let j=0;j<2;j++){
    const z=-.84+j*.79;
    rod([-5.04,1.42,z],[-2.32,1.42,z],.255,ice);
    for(let a=0;a<3;a++){
     const x=-4.57+a*.91;
     rod([x,1.5,z],[x,1.78,z],.184,ink);
     for(let t=0;t<5;t++){
      const angle=TAU*t/5;
      m.tube([[x,1.74,z],[x+.25*Math.cos(angle),1.97,z+.25*Math.sin(angle)],[x+.31*Math.cos(angle),2.1+.08*(t%2),z+.31*Math.sin(angle)]],.103,t%2?'61c965':'119761',8)
     }
    }
   }
   for(let n=0;n<3;n++){
    let x=-4.38+.72*n;
    rod([x,.37,1.305],[x,1.51,1.305],.067,metal);
    rod([x,1.27,1.305],[x,1.63,1.305],.145,[teal,orange,blue][n]);
    lamp(x,1.66,1.305,water||alert?sun:dim,.091)
   }
   box(-3.65,.72,1.296,2.47,.085,.046,water?sun:mint)
  });
  part('ESP32 controller','This small computer asks the sensor for a reading and decides what to do locally.',-.99,.43,0,()=>board(-.99,on));
  part('Circulation pump','A relay lets a small control signal switch a separate power circuit. The wheel illustrates a running pump.',1.33,1,.4,()=>{
   chassis(1.33,0,1.96,2.43,slate);block(1.33,-.62,1.47,.88,teal,(system?pump:on)?green:dim);
   rod([1.33,1,.06],[1.33,1,.83],.73,ocean,32);
   fan(1.33,1,.838,.65,pump?mint:metal);
   m.tube([[1.33,1.5,.58],[1.33,1.99,.58],[2.1,1.99,.58]],.16,metal);
   lamp(2.1,1.99,.58,(system?system.flow:pump)?cyan:ink,.156)
  });
  part('Web dashboard','A remote display shows a copy of the readings. A broken link can leave it out of date.',4.11,1.37,0,()=>{
   box(4.11,.14,0,1.61,.19,1.01,slate,.05);box(4.11,.62,0,.29,.91,.23,metal);
   screen(4.11,1.49,0,2.37,1.62,system?system.valid:true,alert);lamp(5.11,2.11,.152,alert?red:mint,.106)
  });
  trace(-2.14,-1.72,0,water?mint:blue);trace(-.25,.48,0,pump?mint:dim);
  m.tube([[-.95,.22,-1.18],[-.95,.35,-1.68],[4.12,.35,-1.68],[4.12,.7,0]],.042,alert?orange:teal)
 }
 function stack(k,on){
  const tcp=k===2?on:k===3,live=k===3&&on,levels=tcp?[1,2,3,4,7]:[1,2,7];
  part('ESP32 client','The client starts the exchange. UART is the board’s serial hardware interface.',-3.53,.37,0,()=>board(-3.53,k===0&&on||live));
  part(tcp?'TCP/IP stack':'RTU stack','The top block is Modbus. The lower blocks represent the jobs required to deliver its message.',0,1.47,0,()=>{
   chassis(0,0,3.18,2.04,ink);
   levels.forEach((layer,j)=>{
    const y=.44+j*.55,active=k===0?layer===7:k===1?layer<7:true;
    box(0,y,0,2.77,.423,1.62,layer===7?teal:[ocean,'7263c5','ac6b35','186c9b'][layer-1],.073);
    box(0,y,.818,2.52,.265,.048,ink,.021);
    for(let n=0;n<7;n++)box(-1+n*.217,y,.855,.142,.108,.06,n<layer?ice:slate);
    lamp(.99,y,.85,active&&on?mint:dim,.089)
   })
  });
  part('Sensor server','The sensor answers a reading request. The register meaning stays the same across both routes.',3.53,1.43,0,()=>{
   chassis(3.53,0,1.85,2,slate);block(3.53,0,1.51,1.92,white,live?mint:dim);
   if(tcp)port(3.53,1.84,.66);else for(let j of [-1,1])screw(3.53+j*.29,2.09,.28,.124)
  });
  if(!tcp)wirePath(-2.93,2.78,.38,1.214,.107,5,orange,blue);
  else trace(-2.86,2.83,1.22,live?mint:blue);
  pointer(-2.15,.76,1.21,live?-1:1,on?mint:dim)
 }
 // Each hexadecimal numeral uses seven physical segments.
 function digit(x,y,z,n,c){
  const segments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg','abcefg','cdefg','adef','bcdeg','adefg','aefg'];
  [[0,2],[1,1],[1,-1],[0,-2],[-1,-1],[-1,1],[0,0]].forEach(([dx,dy],i)=>{
   box(x+dx*.101,y+dy*.119,z,dx?.037:.182,dx?.201:.036,.028,segments[n].includes('abcdefg'[i])?c:'243651')
  })
 }
 function module(x,w,value,size,color,lit,lower=false){
  const y=lower?.69:1.09;
  chassis(x,0,w+.12,1.86,slate);
  box(x,y,0,w,1.13,1.32,color,.074);
  box(x,y,.669,w-.15,.823,.061,black,.02);
  for(let n=0;n<size;n++)digit(x+(n-(size-1)/2)*.342,y,.723,value>>((size-n-1)*4)&15,lit?mint:ice);
  for(let j=0;j<8;j++)box(x+(j-3.5)*.098,y+.58,0,.063,.067,.48,(value>>(7-j))&1?sun:ink);
  lamp(x+w*.36,y+.59,.48,lit?mint:dim,.066);
  if(!lower)box(x,.35,0,w*.66,.39,.93,ink,.04)
 }
 // Give each register a physical source. The number below it is the device value.
 function instrument(x,j,lit){
  if(j===0){
   box(x,2.04,0,1.69,.62,.86,slate,.07);
   const inner=lit?mint:orange;
   for(let d of [-1,1]){
    rod([x+d*.51,2.29,0],[x+d*.51,2.55,0],.14,gold);
    screw(x+d*.51,2.56,0,.116)
   }
   rod([x-.53,2.63,0],[x+.53,lit?2.63:3.02,0],.073,inner);
   lamp(x,2.03,.44,inner,.1)
  }else if(j===1){
   rod([x,1.70,0],[x,3.08,0],.088,metal);
   const y=lit?2.76:2.03;
   rod([x,y-.16,0],[x,y+.16,0],.51,orange,28);
   rod([x,3,0],[x,3.1,0],.3,slate)
  }else if(j===2){
   rod([x,1.7,0],[x,2.42,0],.114,metal);
   rod([x,2.52,-.22],[x,2.52,.21],.61,slate,32);
   rod([x,2.52,.21],[x,2.52,.25],.53,white,32);
   for(let r=0;r<=6;r++){
    const a=r*Math.PI/6;
    lamp(x+.435*Math.cos(a),2.52+.435*Math.sin(a),.27,ink,.026)
   }
   rod([x,2.52,.29],[x+(lit?.12:-.39),lit?2.9:2.52,.29],.039,red)
  }else{
   box(x,2.03,0,1.64,.59,1.04,'1379b1',.09);
   box(x,2.32,0,1.6,.04,1,cyan);
   rod([x,2.03,0],[x,3.19,0],.138,metal);
   rod([x,2.8,0],[x,3.26,0],.218,teal);
   lamp(x,3.29,0,lit?mint:dim,.103)
  }
 }
 function endpoint(x,j,lit){
  if(j===0){
   box(x,2.01,0,1.73,.63,1.12,pcb,.07);
   for(let z of [-.45,.45])port(x+z,2.01,.585);
   m.tube([[x-.45,2,.7],[x-.45,2,1.12],[x-.98,2,1.36],[x-1.31,2,.97],[x-1.31,2,-.7]],.082,lit?mint:blue)
  }else if(j===3){
   for(let r=0;r<3;r++){
    const y=1.96+.355*r;
    box(x,y,0,1.77,.322,1.12,slate,.03);
    box(x-.285,y,.571,.91,.15,.038,ink);
    ledrow(x+.32,y,.59,3,lit?mint:orange)
   }
  }else{
   for(let q=0;q<(j===1?2:6);q++){
    const slot=j===1?(q-.5)*.73:(q-2.5)*.298;
    box(x+slot,2.11,-.05,j===1?.645:.236,.76,.67,lit?teal:slate,.04);
    lamp(x+slot,2.29,.29,lit?mint:dim,.056)
   }
  }
 }
 function stations(items,k,on,addon){
  items.forEach(([name,help,raw,size=4],j)=>{
   const x=(j-1.5)*2.6,lit=j===k&&on;
   part(name,help,x,addon?2.31:lit?1.29:1.69,addon?.04:.14,()=>{
    module(x,2.09,raw,size,[ocean,teal,violet,'bc6827'][j],lit,!addon&&lit);
    if(addon)addon(x,j,lit)
   })
  });
  if(!addon)box(0,-.23,0,10.34,.16,2.01,ink,.06);
  if(addon===endpoint){
   m.tube([[-3.9,.32,-.88],[-3.9,.32,-1.4],[3.9,.32,-1.4],[3.9,.32,-.88]],.08,on?mint:dim);
   for(let j=0;j<3;j++)pointer((j-1)*2.6,.58,0,k===3?-1:1,on?mint:dim)
  }
 }
 const tables=(k,on)=>stations([
  ['Coil','One bit requests a state, such as running a pump.',+(k===0&&on),1],
  ['Discrete input','The switch reports a physical state. A read does not change it.',+(k===1&&on),1],
  ['Input register','This example uses tenths of a degree. FA in hexadecimal is 250.',k===2&&on?250:0],
  ['Holding register','This sensor reports pH here. Its measurement is read-only.',k===3&&on?625:0]
 ],k,on,instrument);
 const rtu=(k,on)=>stations([
  ['Device address','The first byte selects a device on the serial bus.',k===0&&!on?0:1,2],
  ['Function code','03 asks for holding registers.',k===1&&!on?0:3,2],
  ['Quantity','The start offset is 0000. This field counts the registers to read.',k===2&&!on?1:3],
  ['CRC value','The display shows the computed number. RTU sends its low byte first.',k===3&&on?0xcb05:0xffff]
 ],k,on);
 const reply=(k,on)=>stations([
  ['Data byte count','Each register contains two bytes. Three registers give six bytes.',k===0&&!on?0:6,2],
  ['Water temperature','Offset 0. Multiply the unsigned reading by 0.1 °C.',k===1&&!on?0:250],
  ['Water pH','Offset 1. One count is 0.01 pH in this example.',k===2&&!on?0:700],
  ['Probe voltage','Offset 2. The example reports tenths of a millivolt.',k===3&&!on?0:6]
 ],k,on);
 const tcp=(k,on)=>stations([
  ['TCP port','01F6 in hexadecimal equals port 502. The port belongs to the connection, outside the Modbus message.',k===0&&!on?0:502],
  ['Transaction ID','The client chooses a number. A matching response returns the same number.',k===1&&!on?0:17],
  ['Length','Count bytes after this field, starting with the Unit ID.',k===2&&!on?0:6],
  ['Reply ID','The reply must match the outstanding request. These numbers are a practice example.',k===3&&on?17:18]
 ],k,on,endpoint);
 return (lesson,{k,on,system})=>{
  const saved=m;
  try{m=new Mesh();[farm,stack,tables,rtu,reply,tcp][lesson](k,on,system);m.freeze();return m}
  finally{m=saved}
 }
})();
