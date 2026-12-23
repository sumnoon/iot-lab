'use strict';
const courseModel=(()=>{
 const silver='c4d3e3',bright='1aedb6',water='1598cf';
 function part(name,desc,p,fn,c=blue){m.begin();fn();m.finish();label(...p,name,desc,c)}
 function spinGroup(at,axis,speed,fn){
  const start=m.data.length;fn();
  if(speed)m.motion.push({at,axis,speed,start,end:m.data.length})
 }
 function stand(x,w=2.15,d=2.3,highlight=false,z=0){
  const base=m.data.length;box(x,-.13,z,w,.226,d,highlight?blue:slate,.08);
  box(x,-.004,z,w-.018,.135,d-.018,highlight?'bcdbff':ice,.064);
  if(m.groups.at(-1)?.start===base)m.groups.at(-1).start=m.data.length
 }
 function path(x,x2,y=.38,z=0,c=blue,dir=1){
  const a=Math.min(x,x2),b=Math.max(x,x2);
  for(let i=a;i<b-.03;i+=.21)rod([i,y,z],[Math.min(i+.126,b),y,z],.031,c,8);
  pointer((a+b)/2,y,z,dir,c)
 }
 function gauge(x,y,z,r,pct){
  rod([x,y,z-.22],[x,y,z],r,slate,36);
  rod([x,y,z],[x,y,z+.05],r*.9,white,36);
  const point=(t,l)=>[x+r*l*Math.cos(t),y+r*l*Math.sin(t),z+.064];
  for(let j=0;j<=10;j++){
   let a=(210-j*24)*rad;rod(point(a,.65),point(a,.792),r*.027,j>8?red:ink,7)
  }
  const a=(210-pct*2.4)*rad;
  rod([x,y,z+.08],point(a,.625),r*.045,red);lamp(x,y,z+.088,ink,r*.109)
 }
 function probe(x,v=25.6,z=0){
  rod([x,.06,z],[x,1.5,z],.115,silver);
  rod([x,.52,z],[x,.94,z],.254,dim,6);
  for(let j=0;j<4;j++)rod([x,.35+j*.072,z],[x,.392+j*.072,z],.174,metal);
  rod([x,1.585,z-.465],[x,1.585,z+.325],.72,blue,48);
  rod([x,1.585,z-.514],[x,1.585,z-.451],.586,ink,36);
  rod([x+.52,1.59,z],[x+.95,1.59,z],.21,slate,8);
  rod([x+.91,1.59,z],[x+1.065,1.59,z],.148,metal);
  rod([x,1.585,z+.29],[x,1.585,z+.45],.751,'207ee4',48);
  gauge(x,1.585,z+.57,.622,v)
 }
 function esp(x,z=0,on=true,y=.415){
  m.groups.at(-1).esp=true;
  box(x,y,z,1.75,.145,2.65,pcb,.075);
  for(let s of [-1,1]){
   box(x+.744*s,y-.151,z,.185,.165,2.45,ink,.019);
   for(let j=0;j<13;j++){
    let k=z+(j-6)*.188;
    box(x+s*.744,y-.084,k,.069,.667,.069,gold);
    rod([x+s*.744,y+.067,k],[x+s*.744,y+.138,k],.071,silver,10);
    box(x+s*.593,y+.076,k,.16,.008,.019,'4ec79c')
   }
   box(x+s*.5,y+.146,z+.957,.25,.145,.275,metal,.014);
   rod([x+s*.5,y+.214,z+.957],[x+s*.5,y+.26,z+.957],.108,black)
  }
  box(x,y+.155,z-.556,1.125,.166,1.426,ink,.026);
  box(x,y+.313,z-.428,1.034,.19,.932,silver,.045);
  for(let i=0;i<8;i++){
   box(x+(i-3.5)*.12,y+.245,z-1.105,.044,.018,.218,gold);
   if(i<7)box(x+(i-3)*.12,y+.245,z-1.105+.088*(-1)**i,.156,.02,.042,gold)
  }
  for(let j=0;j<3;j++)box(x-.168+j*.166,y+.412,z-.42,.105,.018,.176+j*.09,dim);
  box(x,y+.165,z+.433,.549,.16,.465,black,.021);
  for(let sign of [-1,1]){
   fins(x,y+.132,z+.433+sign*.258,7,.069,.03,.072,.113,silver);
   for(let i=0;i<3;i++)box(x+sign*.457,y+.137,z+.234+i*.18,.163,.113,.08,sign>0?slate:i===1&&on?orange:silver)
  }
  box(x,y+.227,z+1.162,.492,.286,.506,silver,.05);
  box(x,y+.226,z+1.417,.398,.176,.025,black,.031);
  box(x,y+.226,z+1.436,.29,.041,.018,metal)
 }
 function gateway(x,z=0,h=0){
  box(x,h+.5,z,2.08,.89,1.55,ink,.122);
  fins(x,h+.975,z,14,.133,.076,.101,1.3,slate);
  for(let s of [-1,1]){
   let xx=x+s*.849;
   rod([xx,h+.92,z-.545],[xx,h+1.18,z-.545],.123,gold);
   rod([xx,h+1.15,z-.545],[xx,h+2.124,z-.545],.085,ink);
   lamp(xx,h+2.125,z-.545,ink,.085);
   for(let j=0;j<7;j++)box(x+s*1.041,h+.52,z+(j-3)*.147,.024,.391,.075,black)
  }
  port(x+.112,h+.487,z+.785);port(x+.697,h+.487,z+.785);
  ledrow(x-.813,h+.487,z+.782,3,bright)
 }
 function cloud(x,z=0,n=3){
  for(let i=0;i<3;i++){
   let y=.256+i*.318;
   box(x,y,z,2.015,.325,1.38,[ink,blue,'4e9efb'][i],.089);
   box(x,y,z+.673,1.771,.22,.097,slate,.036);
   ledrow(x-.74,y,z+.733,3,i<n?bright:metal);
   fins(x+.412,y,z+.732,7,.09,.035,.102,.021,metal)
  }
  box(x,1.442,z,1.623,.69,.641,white,.158);
  for(let [dx,y,r] of [[-.652,1.539,.432],[-.092,1.816,.646],[.581,1.599,.5]])rod([x+dx,y,z-.325],[x+dx,y,z+.325],r,white,48);
  for(let i=0;i<3;i++)box(x+(i-1)*.254,1.513+i*.077,z+.36,.155,.315+i*.154,.092,blue,.028)
 }
 function display(x,y=1.14,z=0,on=true,alert=false){
  box(x,.166,z,1.38,.14,.86,slate,.049);
  box(x,.527,z-.064,.278,.674,.194,metal,.033);
  screen(x,y,z,2.153,1.376,on,alert)
 }
 function resistor(x,y,z,load=false){
  rod([x-.91,y,z],[x+.91,y,z],.044,metal);
  rod([x-.575,y,z],[x+.575,y,z],.182,'eac485',28);
  for(let side of [-1,1])rod([x+side*.474,y,z],[x+side*.632,y,z],.21,'e7bd7b',28);
  (load?[red,red,'874924',gold]:['874924',red,'874924',gold]).forEach((color,i)=>{
   let p=x+[-.393,-.186,.016,.349][i];rod([p,y,z],[p+.077,y,z],.19,color,24)
  })
 }
 function arch(s){
  const {direct,index}=s,xs=direct?[-3.65,0,3.65]:[-4.87,-1.68,1.56,4.78];
  const names=direct?['Sensor','ESP32','Cloud platform']:['Temperature sensor','Microcontroller','IoT gateway','Cloud platform'];
  const fns=direct?[probe,esp,cloud]:[probe,esp,gateway,cloud];
  xs.forEach((x,i)=>{
   const b=fns[i]===esp;
   part(names[i],'',[x,b?.83:fns[i]===gateway?.963:1.59,b?-.3:0],()=>{
    stand(x,b?2.12:2.38,b?2.998:1.966,index===i);
    if(!i&&s.temperature!=null)probe(x,s.temperature);else fns[i](x)
   },index===i?blue:teal);
   if(i)path(xs[i-1]+1.08,x-1.08,.596,0,index===i-1?blue:dim)
  })
 }
 function conditioning(i,v){
  stand(0,2.42,2.185);
  box(0,.239,0,2.2,.162,1.8,pcb,.051);
  for(let side of [-1,1]){
   box(.894*side,.341,0,.087,.055,1.276,gold);
   for(let b of [-1,1])screw(.894*side,.351,.531*b,.108)
  }
  if(i<2){
   let zs=i?[.378,-.378]:[0];
   for(let z of zs){
    resistor(0,.815,z);
    for(let a of [-.905,.905])rod([a,.353,z],[a,.815,z],.044,metal)
   }
  }else{
   box(0,.525,0,1.06,.345,1.21,ink,.026);
   for(let a of [-1,1])for(let j=0;j<5;j++)box(.562*a,.453,(j-2)*.202,.269,.133,.096,silver)
  }
  for(let j=0;j<10;j++)box((j-4.5)*.157,.364,.723,.112,.064,.152,j<v/10?bright:slate)
 }
 function sensors(s){
  const {i,v}=s;
  if(i===4){
   part('ESP32 UART','The serial port exchanges logic-level data with the transceiver.',[-3.54,.71,0],()=>{stand(-3.54,2.1,3);esp(-3.54)});
   part('RS-485 interface','A transceiver adapts the UART signals to RS-485. Modbus RTU supplies the message rules.',[0,.67,0],()=>conditioning(4,100),teal);
   part('Instrument','Meters and drives can share an industrial serial bus. The polling exercise below is a trainer extension.',[3.55,1.8,0],()=>{stand(3.55);block(3.55,0)});
   path(-2.62,-1.18);path(1.19,2.715);return
  }
  if(i===5){
   part('SHT31','The sensor library reads temperature and relative humidity. This example uses I²C address 0x44.',[-3.22,.55,0],()=>{
    stand(-3.22);box(-3.22,.274,0,1.78,.195,1.85,teal,.065);
    box(-3.22,.522,-.14,.955,.36,.941,black,.055);fins(-3.22,.715,-.14,5,.136,.051,.035,.51,dim);
    for(let j=0;j<4;j++)screw(-3.22+.352*(j-1.5),.378,.683)
   },teal);
   part('SDA and SCL','SDA carries data and SCL supplies the clock. The page 8 example uses GPIO 8 and 9 respectively. Power and ground are omitted here.',[0,.98,0],()=>{
    for(let n of [-1,1])m.tube([[-2.46,.384,.34*n],[-1.95,1,.34*n],[1.95,1,.34*n],[2.466,.56,.34*n]],.07,n>0?blue:orange)
   });
   part('ESP32-S3','Wire.begin(8, 9) starts the I²C bus. Other chips may share the same two lines if their addresses differ.',[3.22,.72,0],()=>{stand(3.22,2.1,3);esp(3.22)});if(s.sample)packet([[-2.06,1.03,.34],[2.06,1.03,.34]],orange);return
  }
  const n=i===2?v*100:i===3?v*10:v;
  part(['Temperature','Pressure','Float switch','Flow meter'][i],['The transmitter maps 0–100 °C to 4–20 mA. The minimum reading is 4 mA.','Over the example range, 0–100 bar corresponds to 0–10 V.','A switch reports two states. The position of the float changes as the level changes.','Pulse rate varies with flow. The pulses per unit volume depend on the instrument.'][i],[-3.55,1.585,0],()=>{
   stand(-3.55);
   if(i===2){
    box(-3.55,.175,0,1.8,.218,1.77,blue,.04);
    rod([-3.55,.112,0],[-3.55,2.056,0],.101,metal);
    rod([-3.55,.36+.99*v,0],[-3.55,.88+.99*v,0],.53,orange,32);
    lamp(-3.55,2.031,0,v?green:slate,.159)
   }else{
    probe(-3.55,n);
    if(i===3)rod([-4.644,.45,0],[-2.48,.45,0],.351,teal)
   }
  });
  part(['120 Ω resistor','Voltage divider','Input interface','Pulse input'][i],['Multiplying current in amperes by 120 Ω gives 0.48–2.40 V across this resistor. The reading still needs appropriate input protection.','Scale the voltage before the ESP32 ADC. This example represents a divider and protection stage, without prescribing component values.','The interface matches the sensor output to safe logic levels. Never connect a 24 V industrial signal directly to GPIO.','Match the signal levels before counting pulses. The bars indicate the example pulse rate.'][i],[0,.79,0],()=>conditioning(i,n),teal);
  part(i<2?'ESP32 ADC':'ESP32 GPIO',i<2?'The analogue-to-digital converter produces a digital reading from a conditioned voltage. analogReadMilliVolts() provides an estimate in millivolts.':'The digital input sees logic states. Software can read a state or count transitions.',[3.52,.813,0],()=>{stand(3.52,2.1,3);esp(3.52,0,v>0)});
  path(-2.48,-1.2);path(1.21,2.61,.38,0,n?teal:dim)
 }

 function valve(x,f){
  for(let sign of [-1,1]){
   rod([x+sign*.22,.59,0],[x+sign*1.23,.59,0],.287,metal,24);
   rod([x+sign*.89,.59,0],[x+sign*1.072,.59,0],.447,teal,24)
  }
  box(x,.61,0,1.18,.98,.61,teal,.077);
  box(x,.621,.319,.939,.613,.051,'12445e',.022);
  box(x,.361+.261*f,.351,.934,.53*f+.01,.048,cyan);
  rod([x,.931,0],[x,1.671,0],.108,silver);
  box(x,.651+.573*f,.417,.407,.586,.136,gold,.042);
  rod([x,1.515,0],[x,2.028,0],.46,ink,24);lamp(x,2.045,0,f?green:dim,.096)
 }
 function motor(x,on){
  box(x,.24,0,1.82,.24,1.312,slate,.067);
  rod([x,.976,-.72],[x,.976,.656],.742,blue,32);
  for(let j=0;j<12;j++){
   const a=j*TAU/12;rod([x+.746*Math.sin(a),.976+.746*Math.cos(a),-.61],[x+.746*Math.sin(a),.976+.746*Math.cos(a),.558],.049,'478bff',8)
  }
  rod([x,.976,.609],[x,.976,.811],.665,silver,32);
  rod([x,.976,.812],[x,.976,.981],.305,ink);
  rod([x,.976,.962],[x,.976,1.24],.149,metal);
  spinGroup([x,.976,0],2,on*3,()=>box(x,.976,1.258,.254,.042,.035,orange));
  box(x,1.799,0,.712,.286,.746,ink,.045)
 }
 function actuators({i,v,showDuty}){
  const f=i===1||i===4?v:v/100;
  part('Controller','The controller generates a logic signal or a reference. The power for a motor or coil comes from a suitable external circuit.',[-3.637,.79,0],()=>{stand(-3.637,2.15,3);esp(-3.637,0,!!v)});
  part(['PWM driver','Coil driver','VFD','Current output','Smart drive'][i],['The driver switches the fan supply. Duty cycle changes the average power. The spinning blades illustrate the trend, not a calibrated speed.','The transistor or relay stage switches a separate supply for the coil.','A variable frequency drive interprets an analogue command as a motor speed reference.','An analogue output stage produces a 4–20 mA position reference.','A smart drive receives a network command and can report status.'][i],[0,1.49,0],()=>{
   stand(0,2.03,2.145);
   if(i===2||i===4)block(0,-.112,1.612,1.89,white,f?green:orange);
   else{
    box(0,.244,0,1.77,.193,1.781,pcb,.053);
    for(let x of [-.57,.57]){box(x,.615,.597,.524,.543,.502,blue,.053);screw(x,.896,.597,.131)}
    box(0,.778,-.235,1.43,.93,.849,ink,.044);
    fins(0,1.331,-.235,9,.153,.067,.318,.771,slate);
    lamp(0,.422,.564,f?bright:dim,.084);
    if(showDuty)for(let j=0;j<4;j++)box((j-1.5)*.33,1.08,.207,.26,.149,.044,j<4*f?bright:slate,.015)
   }
  },teal);
  part(['Fan','Solenoid valve','Motor','Valve position','Motor'][i],['Wider HIGH pulses leave the fan powered longer each cycle. Move the duty cycle toward zero to stop the illustrative rotor.','In this example, energising the coil opens the valve. The gate moves to reveal the flow path.','Speed depends on the drive settings and the load. The shaft marker illustrates motion.','The example maps 4 mA to closed and 20 mA to open. Try the midpoint.','The simulation assumes the drive acknowledges each command.'][i],[3.644,1.26,.6],()=>{
   const x=3.644;stand(x,2.58,2.45);
   if(i===0){
    box(x,1.27,0,2.316,2.285,.562,ink,.132);
    rod([x,1.27,.261],[x,1.27,.334],1.037,black,48);
    for(let a of [-1,1])for(let b of [-1,1])rod([x+.931*a,1.27+.912*b,.26],[x+.931*a,1.27+.912*b,.315],.083,silver);
    spinGroup([x,1.27,0],2,f*3.4,()=>fan(x,1.27,.365,.972,f?cyan:slate))
   }else if(i===1||i===3)valve(x,f);else motor(x,f)
  });
  path(-2.659,-1.041,.488,0,f?blue:dim);path(1.02,2.402,.488,0,f?teal:dim)
 }
 function arduino({on,closed}){
  chassis(0,0,8.4,3.72,ice);
  part('ESP32-S3','setup() configures the pin once. loop() repeats HIGH and LOW with a 500 ms delay after each change. The board model is schematic.',[-2.835,.946,-.265],()=>esp(-2.835,0,on,.606));
  part('GPIO 4','The text and explanation use GPIO 4. The listing declares 13. This corrected demonstration uses 4 throughout. Pin locations are illustrative.',[-2.08,.901,-.56],()=>{
   m.tube([[-2.09,.68,-.564],[-2.09,1.14,-.564],[-1.64,1.14,-.564],[-1.439,.767,-.564],[-.914,.767,-.564]],.059,on?orange:red);
   lamp(-2.09,.9,-.564,gold,.103)
  },orange);
  part('Series resistor','The resistor limits LED current. The PDF specifies 220–330 Ω. The example bands represent 220 Ω.',[0,.765,-.565],()=>resistor(0,.766,-.564,true),teal);
  part(on?'LED on':'LED off','A HIGH output lights the LED in this circuit. The cathode connects to GND. The lit and unlit states last half a second each.',[2.444,1.732,.124],()=>{
   m.tube([[.892,.767,-.564],[2.444,.765,-.564],[2.444,.757,-.121],[2.444,1.127,-.121]],.055,silver);
   rod([2.444,.978,.13],[2.444,1.143,.13],.515,on?'ff9c14':'92273b',32);
   rod([2.444,1.126,.13],[2.444,1.682,.13],.44,on?'ff5613':'9c2131',36);
   lamp(2.444,1.67,.13,on?'ff6124':'a52c42',.441);
   if(on)for(let j=0;j<7;j++){
    const t=TAU*j/7;rod([2.444+.643*Math.cos(t),1.612,.13+.643*Math.sin(t)],[2.444+.924*Math.cos(t),1.777,.13+.924*Math.sin(t)],.037,orange)
   }
  },red);
  part('GND','The cathode returns to ground to complete the LED circuit.',[.352,.563,.951],()=>{
   m.tube([[2.444,1.085,.391],[2.444,.511,.391],[2.444,.511,.95],[-1.556,.511,.95],[-1.824,.997,.95],[-2.09,.997,.95],[-2.09,.679,.95]],.057,black)
  },slate);
  if(closed!=null)switchDemo(closed)
 }
 function switchDemo(closed){
  part('Input switch','The input has a pull-up. Closing the switch connects it to ground.',[-.8,.925,.27],()=>{
   box(-.8,.53,.23,1.25,.17,.61,slate,.044);
   for(let x of [-1.22,-.38])rod([x,.55,.23],[x,.76,.23],.095,gold);
   rod([-1.22,.79,.23],[-.38,closed?.79:1.23,.23],.075,orange);
   m.tube([[-2.08,.67,.24],[-1.22,.67,.24]],.042,blue);
   m.tube([[-.38,.67,.24],[-.38,.51,.95]],.042,black)
  })
 }
 function networkClient(x){
  part('ESP32-S3','The ESP32-S3 uses Wi-Fi to communicate with a remote service. This simulation sends no traffic.',[x,.883,0],()=>{stand(x,2.14,3);esp(x)})
 }
 function http({mode,sent,secure,entries}){
  networkClient(-3.946);
  part(secure?'Verified TLS':'Lab TLS',secure?'With certificate and hostname checks enabled, the client verifies the server identity. Keep API keys and passwords private.':'The class example calls setInsecure(). Traffic is encrypted, but the server certificate is not verified. This is for experimentation only.',[0,1.35,0],()=>{
   stand(0,1.97,1.54);
   const c=secure?teal:orange;
   box(0,.768,0,1.557,1.193,.59,c,.134);
   const arch=Array.from({length:23},(_,j)=>[.48*Math.cos(Math.PI*j/22),1.587+.48*Math.sin(Math.PI*j/22),0]);
   m.tube([[.48,1.22,0],...arch,[-.48,1.22,0]],.115,silver);
   if(secure)m.tube([[-.371,.784,.321],[-.082,.504,.321],[.442,1.027,.321]],.071,white);
   else {box(0,.896,.312,.125,.488,.035,ink);lamp(0,.45,.317,ink,.082)}
  },secure?teal:orange);
  part('ThingSpeak','The simulated channel holds '+entries+' entries. Writing adds a value to Field 1. Reading returns stored measurements in JSON format.',[3.867,1.606,0],()=>{stand(3.867,2.408,2);cloud(3.867,0,entries)});
  for(let side of [-1,1]){
   path(side*1.022,side*2.795,1.043,-.316,blue,1);
   path(side*1.022,side*2.795,.494,.324,sent?teal:dim,-1)
  }
  if(sent)packet([[-2.97,1.051,-.31],[2.984,1.051,-.31],[2.984,.49,.332],[-2.97,.49,.332]],blue)
 }
 function packet(track,c){
  const from=m.data.length;
  box(0,0,0,.312,.241,.179,c,.036);box(0,0,.093,.195,.052,.012,white);
  m.motion.push({from,start:from,end:m.data.length,track})
 }
 function mqtt({idx,subs,sent,secure}){
  networkClient(-4.127);
  part('MQTT broker','The broker uses the topic to choose subscribers. It forwards the payload only to subscribers with a matching subscription.',[-.681,1.67,0],()=>{stand(-.681);gateway(-.681);box(-.681,1.096,.182,.653,.119,.613,secure?teal:orange,.051);if(secure)m.tube([[-.899,1.18,.16],[-.75,1.18,.334],[-.484,1.18,.018]],.042,white);else box(-.681,1.18,.18,.077,.043,.352,ink)},teal);
  const col=j=>subs[j]?(sent?green:blue):dim;
  part('Cloud server',subs[0]?'The server subscribes to the selected topic. Publishing now sends a copy to this server.':'The server has no subscription to this topic and will not receive this message.',[3.479,1.919,-1.123],()=>{
   stand(3.479,2.25,1.911,false,-1.13);server(3.479,-1.13,1.945,5,col(0))
  },col(0));
  part('Monitoring PC',subs[1]?'The PC listens for this topic. The other topic has an independent subscription.':'The PC is not subscribed to this topic. Tick its checkbox to receive the next message.',[3.479,1.556,1.13],()=>{
   stand(3.479,2.25,1.816,false,1.126);display(3.479,1.145,1.126,subs[1],!!idx)
  },col(1));
  path(-3.13,-1.695,.615,0,sent?teal:blue);
  if(sent)packet([[-3.13,.614,0],[-1.712,.614,0]],orange);
  for(let j of [0,1]){
   const z=j?1.122:-1.122;
   m.tube([[.324,.61,0],[.801,.61,0],[1.416,.61,z],[2.493,.61,z]],.039,col(j));
   if(subs[j])pointer(1.962,.61,z,1,col(j));
   if(sent&&subs[j])packet([[.33,.61,0],[.801,.61,0],[1.416,.61,z],[2.493,.61,z]],orange)
  }
 }

 function applications({plant,online,alarm}){
  chassis(-1.452,0,7.156,4.019,plant?ice:'589d7e');
  if(!plant){
   box(-2.345,.228,0,4.742,.22,3.571,water,.164);
   for(let k=0;k<26;k++){
    let x=-4.421+(k*37%41)*.103,z=-1.529+(k*71%39)*.081;
    box(x,.351,z,.128+k%3*.062,.012,.028,'74e3fa')
   }
   part('Oxygen probe','Dissolved oxygen can fall quickly at night. The probe feeds a measurement to a local controller.',[-4.056,1.473,0],()=>{
    rod([-4.06,.313,0],[-4.06,1.634,0],.114,silver);
    rod([-4.06,.364,0],[-4.06,.665,0],.19,gold);
    box(-4.06,1.596,0,.776,.644,.597,white,.092);
    box(-4.06,1.636,.308,.546,.275,.022,ink);
    box(-4.06,1.636,.322,alarm?.127:.401,.107,.025,alarm?orange:green)
   });
   part('Aerator','When oxygen falls below the set point, the local controller calls for aeration. A command alone cannot confirm that the motor is running.',[-1.97,1.14,0],()=>{
    for(let b of [-1,1]){
     rod([-3.17,.475,.899*b],[-.763,.475,.899*b],.144,orange);
     box(-1.969,.689,.899*b,2.348,.164,.181,ink,.053);
     box(-1.969,.758,.672*b,.331,.255,.633,slate,.047)
    }
    rod([-3.05,1.008,0],[-.86,1.008,0],.077,silver);
    box(-1.97,1.037,0,.762,.659,.901,blue,.085);
    spinGroup([0,1.008,0],0,alarm?2:0,()=>{
     for(let x of [-2.722,-1.222]){
      rod([x-.1,1.008,0],[x+.1,1.008,0],.25,ink);
      for(let j=0;j<8;j++){
       const a=j*TAU/8,y=1.008+.595*Math.cos(a),z=.595*Math.sin(a);
       rod([x,1.008,0],[x,y,z],.065,metal);
       rod([x-.21,y,z],[x+.21,y,z],.099,cyan)
      }
     }
    });
    if(alarm)for(let i=0;i<25;i++)lamp(-3.086+(i*37%23)*.097,.465+(i*9%13)*.031,1.22+(i%4)*.115,white,.03+i%5*.011)
   },teal)
  }else{
   part('Compressor','The compressor supplies a shared air network. Energy, flow and operating status help identify changes in demand.',[-3.628,1.6,0],()=>{
    box(-3.637,.936,0,2.154,1.555,1.82,slate,.084);
    box(-3.637,1.666,0,2.194,.238,1.853,blue,.061);
    fan(-3.989,.926,.948,.511,metal);
    box(-3.076,1.099,.933,.621,.496,.041,ink,.025);
    ledrow(-3.238,1.087,.971,3,alarm?orange:green);
    fins(-3.637,1.794,0,10,.165,.075,.047,1.276,ink)
   });
   part('Receiver tank','Compare flow and pressure. High air demand may reflect a leak or a change in production. Check other readings before drawing a conclusion.',[-1.184,1.942,0],()=>{
    for(let s of [-1,1])box(-1.18+s*.399,.384,0,.19,.51,.232,slate);
    rod([-1.18,.786,0],[-1.18,2.027,0],.655,'299bb7',36);
    for(let y of [.786,2.027])lamp(-1.18,y,0,'299bb7',.659);
    m.tube([[-2.685,.685,0],[-2.216,.685,0],[-2.216,1.293,0],[-1.51,1.293,0]],.105,metal);
    gauge(-1.18,1.471,.866,.398,alarm?39:65)
   },teal)
  }
  part('Local control',plant?'The compressor controller regulates pressure locally even if the Internet connection fails.':'Aeration is a critical on-site decision. The local controller can still act when remote monitoring is unavailable.',[1.131,1.75,0],()=>block(1.131,0,1.348,1.651,white,alarm?orange:bright));
  part(online?'Dashboard':'Offline',online?'The dashboard receives live equipment status and readings. Compare this with the same event during an outage.':'There are no fresh readings over this link. Local control still operates.',[4.018,1.493,0],()=>{stand(4.018,2.498,1.935);display(4.018,1.136,0,online,alarm)},online?teal:red);
  if(online)path(1.885,3.119,.879,0,teal);else for(let i of [-1,1])rod([2.27,.867+i*.205,0],[2.724,.867-i*.205,0],.062,red)
 }
 return (chapter,state)=>{
  m=new Mesh();m.motion=[];
  [arch,sensors,actuators,arduino,http,mqtt,applications][chapter](state);
  m.freeze();
  for(const item of m.motion)item.original=m.data.slice(item.start,item.end);
  return m
 }
})();
function animateCourse(mesh,elapsed){
 for(let a of mesh.motion){
  let p;
  if(a.track){
   let n=a.track.length-1,t=Math.min(n-.0001,elapsed/1750*n),j=Math.floor(t);
   p=plus(a.track[j],times(minus(a.track[j+1],a.track[j]),t-j))
  }
  let i=(a.axis+1)%3,j=(a.axis+2)%3,t=elapsed*.001*a.speed,c=Math.cos(t),s=Math.sin(t);
  for(let k=a.start;k<a.end;k+=9){
   const b=k-a.start;
   if(p){for(let z=0;z<3;z++)mesh.data[k+z]=a.original[b+z]+p[z];continue}
   for(let u of [0,3]){
    let x=a.original[b+i+u]-(u?0:a.at[i]),y=a.original[b+j+u]-(u?0:a.at[j]);
    mesh.data[k+i+u]=x*c-y*s+(u?0:a.at[i]);mesh.data[k+j+u]=x*s+y*c+(u?0:a.at[j])
   }
  }
 }
 mesh.changed=true
}
