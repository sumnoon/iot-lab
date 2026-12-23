'use strict';
const ModbusFrame=(()=>{
 const hex=(n,w=2)=>n.toString(16).padStart(w,'0').toUpperCase();
 const word=n=>[n>>8,n&255],bytes=a=>a.map(n=>hex(n)).join(' ');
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
 return {hex,word,bytes,calculation,checkBytes,frame}
})();
