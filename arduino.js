'use strict';
// Offline teaching interpreter. Only parsed statements and explicit device operations run.
// No evaluation of browser JavaScript, hardware access, files or network.
const ArduinoLab=(()=>{
 const arities=new Map(Object.entries({
  pinMode:2,digitalWrite:2,digitalRead:1,analogRead:1,analogWrite:2,delay:1,millis:0,
  'Serial.begin':1,'Serial.print':1,'Serial.println':1,'Wire.begin':2,
  map:5,constrain:3,min:2,max:2,abs:1,round:1,int:1,float:1
 }));
 const constants={HIGH:1,LOW:0,OUTPUT:2,INPUT:1,INPUT_PULLUP:5,true:1,false:0};
 const types=['int','long','bool','float','double','byte','uint8_t','uint16_t','uint32_t','Adafruit_SHT31'];
 const prec=new Map(['||','&&','== !=','< > <= >=','+ -','* / %'].flatMap((s,i)=>s.split(' ').map(x=>[x,i+1])));
 function error(line,msg){throw new Error('Line '+line+' · '+msg)}
 function parse(text,rtu){
  if(text.length>16000)error(1,'Use a short sketch under 16,000 characters.');
  const tokens=[],rx=/\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|#include[ \t]*[<"](?:Wire|Adafruit_SHT31|ModbusMaster)\.h[>"]|"(?:\\.|[^"\\\n])*"|0[xX][\da-fA-F]+|\d+(?:\.\d*)?|\.\d+|[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?|==|!=|>=|<=|&&|\|\||\+\+|--|\+=|-=|\*=|\/=|./g;
  let line=1;
  for(const match of text.matchAll(rx)){
   const s=match[0];
   if(!/^(?:\s|\/\/|\/\*|#include)/.test(s))tokens.push({s,line});
   line+=s.split('\n').length-1
  }
  tokens.push({s:'',line});let i=0;
  const cur=()=>tokens[i],at=x=>cur().s===x,take=x=>at(x)?tokens[i++]:null;
  const bad=msg=>error(cur().line,msg);
  const need=x=>take(x)||bad('Expected “'+x+'” near '+(cur().s||'the end')+'.');
  const ident=()=>/^[A-Za-z_]\w*$/.test(cur().s)?tokens[i++].s:bad('Expected a name.');
  function expression(min=0){
   const {s,line}=cur();let node;
   if(take('(')){node=expression();need(')')}
   else if(take('!')||take('-')||take('+'))node={kind:'unary',s,line,arg:expression(7)};
   else if(s.startsWith('"')){
    i++;let value;try{value=JSON.parse(s)}catch{error(line,'Invalid string literal.')}
    node={kind:'literal',value,line}
   }else if(s&&Number.isFinite(+s)){i++;node={kind:'literal',line,value:+s}}
   else if(/^[A-Za-z_]/.test(s)){
    i++;
    if(take('(')){
     const args=[];if(!at(')'))do{args.push(expression())}while(take(','));
     need(')');
     const busCall=rtu&&({'Serial2.begin':4,'node.begin':2,'node.readHoldingRegisters':2,'node.getResponseBuffer':1})[s];
     const n=(busCall||arities.get(s))??(/\.(readTemperature|readHumidity)$/.test(s)?0:/\.begin$/.test(s)?1:null);
     if(n===null)error(line,'Unsupported call “'+s+'”. See the command list.');
     if(args.length!==n&&!(s==='Serial.println'&&!args.length)&&!(rtu&&/^Serial\.print(ln)?$/.test(s)&&args.length===2))error(line,s+' takes '+n+' argument(s).');
     node={kind:'call',s,line,args}
    }else node={kind:'var',s,line}
   }else bad('Expected an expression near '+(s||'the end')+'.');
   while(prec.get(cur().s)>min){
    const op=tokens[i++];node={kind:'binary',...op,left:node,right:expression(prec.get(op.s))}
   }
   if(!min&&take('?')){const yes=expression();need(':');node={kind:'ternary',cond:node,yes,no:expression(),line}}
   return node
  }
  function declaration(){
   const line=cur().line,fixed=!!take('const'),unsigned=!!take('unsigned');
   if(!types.includes(cur().s)&&!(rtu&&at('ModbusMaster')))bad('Unsupported type. Try int, float or bool.');
   const type=tokens[i++].s,name=ident(),value=take('=')?expression():null;
   if(fixed&&!value)bad('A constant needs a value.');
   need(';');return {kind:'decl',type,name,value,line,fixed,unsigned}
  }
  function block(){
   need('{');const list=[];
   while(!take('}')){if(!cur().s)bad('Missing closing brace.');list.push(statement())}
   return {kind:'block',list}
  }
  function statement(){
   const {s,line}=cur();
   if(at('{'))return block();
   if(take('if')){
    need('(');const cond=expression();need(')');
    const yes=statement(),no=take('else')?statement():null;
    return {kind:'if',line,cond,yes,no}
   }
   if(at('unsigned')||at('const')||types.includes(s))return declaration();
   if(['while','for','do','switch','return'].includes(s))bad('“'+s+'” is outside this simulator. Use loop() and if/else.');
   if(['=','+=','-=','*=','/=','++','--'].includes(tokens[i+1]?.s)){
    const name=ident(),op=tokens[i++].s;
    const value=['++','--'].includes(op)?{kind:'literal',value:1,line}:expression();
    need(';');return {kind:'set',name,line,op,value}
   }
   const value=expression();if(value.kind!=='call')error(line,'Expected a function call or assignment.');
   need(';');return {kind:'expr',value,line}
  }
  const program={globals:[]};
  while(cur().s){
   if(take('void')){
    const name=ident();if(!['setup','loop'].includes(name)||program[name])bad('Define setup() and loop() once each.');
    need('(');need(')');program[name]=block()
   }else program.globals.push(declaration())
  }
  if(!program.setup||!program.loop)bad('Both void setup() and void loop() are required.');
  return program
 }
 function machine(source,parts,io){
  const prog=parse(source,!!io.modbus),modes=new Map(),sensors=new Map(),start=performance.now();
  const scopes=[new Map(Object.entries(constants).map(([key,value])=>[key,{fixed:true,value}]))];
  if(io.modbus){
   scopes[0].set('Serial2',{fixed:true,value:'Serial2'});
   scopes[0].set('SERIAL_8N1',{fixed:true,value:'8N1'})
  }
  const lookup=(name,l)=>{
   for(let i=scopes.length-1;i>=0;i--)if(scopes[i].has(name))return scopes[i].get(name);
   error(l,'Unknown name “'+name+'”.')
  };
  function convert(d,x){
   if(!Number.isFinite(x))error(d.line,'Expected a finite number.');
   if(d.type==='bool')return +!!x;
   if(['float','double'].includes(d.type))return x;
   if(['byte','uint8_t'].includes(d.type))return x&255;
   return Math.trunc(x)
  }
  function binary(op,a,b,l){
   if((op==='/'||op==='%')&&b===0)error(l,'Division by zero.');
   switch(op){
    case '+':{const x=a+b;if(typeof x==='string'&&x.length>2048)error(l,'Text is too long.');return x}case '-':return a-b;case '*':return a*b;case '/':return a/b;case '%':return a%b;
    case '==':return +(a===b);case '!=':return +(a!==b);case '>':return +(a>b);case '<':return +(a<b);
    case '>=':return +(a>=b);case '<=':return +(a<=b)
   }
  }
  let bus=null;
  function call(name,args,l){
   const [p,v,a,b,c]=args,fail=m=>error(l,m);
   if(io.modbus){
    if(name==='Serial.begin'||name==='Serial2.begin'||name.startsWith('node.')){
     if(name.startsWith('node.')&&lookup('node',l).type!=='ModbusMaster')fail('Declare ModbusMaster node before setup().');
     return io.modbus(name,args,fail)
    }
    if((name==='Serial.print'||name==='Serial.println')&&args.length===2){
     if(!Number.isFinite(p)||!Number.isInteger(v)||v<0||v>6)fail('Use 0 to 6 decimal places.');
     io.print(p.toFixed(v)+(name==='Serial.println'?'\n':''));return 0
    }
   }
   if(name==='Serial.begin')return 0;
   if(name==='Serial.print'||name==='Serial.println'){io.print(String(p??'')+(name==='Serial.println'?'\n':''));return 0}
   if(name==='millis')return io.now?io.now():Math.floor(performance.now()-start);
   if(name==='map'){if(v===a)fail('map needs a nonzero input range.');return Math.trunc((p-v)*(c-b)/(a-v))+b}
   if(name==='constrain')return Math.min(a,Math.max(v,p));
   if(['min','max','abs','round'].includes(name))return Math[name](...args);
   if(name==='int'||name==='float')return name==='int'?Math.trunc(p):Number(p);
   if(name==='Wire.begin'){
    bus=parts.find(q=>q.key==='sht'&&q.gpio===p&&q.clock===v);
    if(!bus)fail('Check SDA and SCL against the SHT31 wiring.');return 1
   }
   if(name.includes('.')){
    const [obj,method]=name.split('.');
    if(lookup(obj,l).type!=='Adafruit_SHT31')fail('Expected an SHT31 object.');
    if(method==='begin'){
     if(!bus||p!==0x44)fail('Use Wire.begin(SDA, SCL) then begin(0x44) for this sensor.');
     sensors.set(obj,bus);return 1
    }
    const part=sensors.get(obj);if(!part)fail('Initialise '+obj+' before reading it.');
    return method==='readTemperature'?part.c.val:part.c.hum
   }
   if(name==='delay')fail('Use delay as a separate statement.');
   const part=parts.find(q=>q.gpio===p);
   if(!part)fail('GPIO '+p+' has no matching signal. Check the wiring.');
   const {key}=part;
   if(name==='pinMode'){
    const allowed=key==='switch'?[5]:key==='adc'?[1]:key==='sht'?[]:[2];
    if(!allowed.includes(v))fail('GPIO '+p+' needs '+(key==='switch'?'INPUT_PULLUP':key==='adc'?'INPUT':key==='sht'?'Wire.begin()':'OUTPUT')+'.');
    modes.set(p,v);return 0
   }
   if(name==='digitalRead'&&key==='switch'&&modes.get(p)===5)return +!part.c.val;
   if(name==='analogRead'&&key==='adc')return Math.round(part.c.val*.03/3.3*4095);
   if(['digitalWrite','analogWrite'].includes(name)){
    if(modes.get(p)!==2)fail('Configure GPIO '+p+' as OUTPUT before writing.');
    const pwm=name==='analogWrite';
    if(pwm&&key!=='fan')fail('PWM is available on the fan driver in this lab.');
    if(!Number.isFinite(v)||v<0||v>(pwm?255:1)||(!pwm&&v!==0&&v!==1))fail(pwm?'Use PWM from 0 to 255.':'Write HIGH or LOW.');
    io.write(part.c,key==='fan'?Math.round(v*100/(pwm?255:1)):v);return 0
   }
   fail('Check the input type and pinMode for GPIO '+p+'.')
  }

  let calls,comparisons,phase='Start';
  function calc(n){
   switch(n.kind){
    case 'literal':return n.value;
    case 'var':return lookup(n.s,n.line).value;
    case 'unary':{let a=calc(n.arg);return n.s==='!'?+!a:n.s==='-'?-a:+a}
    case 'ternary':return calc(n.cond)?calc(n.yes):calc(n.no);
    case 'binary':{
     const a=calc(n.left);
     if(n.s==='&&')return +(!!a&&!!calc(n.right));
     if(n.s==='||')return +(!!a||!!calc(n.right));
     const b=calc(n.right),value=binary(n.s,a,b,n.line);
     if(comparisons&&['>','>=','<','<=','==','!='].includes(n.s))comparisons.push({a,b,op:n.s,value});
     return value
    }
    case 'call':{
     const args=n.args.map(calc),value=call(n.s,args,n.line);
     calls?.push({name:n.s,args,value});return value
    }
   }
  }
  // Optional instrumentation runs after evaluation, including only the branch actually taken.
  function* execute(n){
   if(n.kind==='block'){
    scopes.push(new Map());for(const item of n.list)yield* execute(item);scopes.pop();return
   }
   if(io.trace){calls=[];comparisons=[]}
   const emit=value=>io.trace?.({line:n.line,phase,kind:n.kind,isDelay:n.kind==='expr'&&n.value.s==='delay',name:n.name,type:n.type,value,calls,comparisons});
   if(n.kind==='if'){
    const test=!!calc(n.cond);emit(test);
    const branch=test?n.yes:n.no;if(branch)yield* execute(branch)
   }else if(n.kind==='decl'){
    const top=scopes.at(-1);if(top.has(n.name))error(n.line,'Duplicate name '+n.name+'.');
    top.set(n.name,{...n,value:n.value?convert(n,calc(n.value)):0});emit(top.get(n.name).value)
   }else if(n.kind==='set'){
    const d=lookup(n.name,n.line);if(d.fixed)error(n.line,n.name+' is constant.');
    const v=calc(n.value);d.value=convert(d,n.op==='='?v:binary(n.op[0],d.value,v,n.line));emit(d.value)
   }else if(n.value.s==='delay'){
    const ms=calc(n.value.args[0]);
    if(!Number.isFinite(ms)||ms<0||ms>60000)error(n.line,'Use a delay between 0 and 60000 ms.');
    emit(ms);yield ms
   }else emit(calc(n.value))
  }
  return (function*(){
   for(const d of prog.globals)yield* execute(d);
   phase='setup()';yield* execute(prog.setup);
   phase='loop()';
   while(true){yield* execute(prog.loop);yield io.modbus||io.trace?null:0}
  })()
 }
 return {machine}
})();
