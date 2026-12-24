'use strict';
// Arduino-ESP32, classic ESP32-WROOM, ModbusMaster by Doc Walker.
// The browser interprets the supported subset locally.
const SensorSketch=(()=>{
 const example=`// ESP32-WROOM + 3.3 V auto-direction RS-485 interface
#include <ModbusMaster.h>
ModbusMaster node;
const int pumpPin = 25;
const float limitC = 24.0;

void setup() {
  Serial.begin(115200);
  Serial2.begin(9600, SERIAL_8N1, 16, 17);
  node.begin(1, Serial2);
  pinMode(pumpPin, OUTPUT);
  digitalWrite(pumpPin, LOW);
}

void loop() {
  uint8_t result = node.readHoldingRegisters(0, 3);
  if (result == 0) {
    float tempC = node.getResponseBuffer(0) / 10.0;
    float ph = node.getResponseBuffer(1) / 100.0;
    float mV = node.getResponseBuffer(2) / 10.0;
    Serial.print("Water C: ");
    Serial.println(tempC, 1);
    Serial.print("pH: ");
    Serial.println(ph, 2);
    Serial.print("mV: ");
    Serial.println(mV, 1);
    digitalWrite(pumpPin, tempC > limitC ? HIGH : LOW);
  } else {
    digitalWrite(pumpPin, LOW);
    Serial.print("Read failed, code ");
    Serial.println(result);
  }
  delay(2000);
}`;
 const notes=[
  ['#include','void setup','Prepare the tools','ModbusMaster supplies the instructions for talking to a sensor. The object named node remembers which device to ask. GPIO 25 is a signal to a simulated driver. The practice limit is 24 °C.'],
  ['void setup','void loop','Open two serial ports','setup() runs once. Serial sends text to your computer at 115200. Serial2 talks to the adapter at 9600 with 8 data bits, no parity and 1 stop bit. Pin 16 receives, pin 17 sends. The 1 in node.begin is the sensor ID.'],
  ['void loop','    float tempC','Ask for three numbers','loop() repeats. Function 03 asks for three holding registers beginning at offset 0. A result of 0 means the read succeeded. Any other result skips the measurements.'],
  ['    float tempC','    Serial.print','Turn counts into readings','The reply buffer starts at index 0. With a reply of 250, 625 and 6, divide by 10, 100 and 10 to get 25.0 °C, pH 6.25 and 0.6 mV. These scales belong to this example.'],
  ['    Serial.print','    digitalWrite','Read the monitor','print keeps writing on the same line. println ends it. The second argument controls decimal places. Change the pH string and run again to see your label.'],
  ['    digitalWrite',null,'Control and repeat','If the water is above limitC, HIGH requests circulation. Otherwise LOW turns it off. A failed read also sets LOW. delay(2000) waits two seconds before asking again. The monitor shows one pass or repeated readings.']
 ];
 function machine(source,exchange,print,trace){
  if(!/^\s*#include\s*<ModbusMaster\.h>/m.test(source))throw Error('Include the library with #include <ModbusMaster.h>.');
  let id,baud,monitor,buffer,pump=false,read;
  const part={key:'relay',gpio:25,c:{}};
  const engine=ArduinoLab.machine(source,[part],{
   trace,write(_,value){pump=!!value},
   print(text){if(!monitor)throw Error('Add Serial.begin(115200) in setup().');print(text)},
   modbus(name,args,fail){
    const [a,b,rx,tx]=args;
    switch(name){
     case 'Serial.begin':
      if(a!==115200)fail('This Serial Monitor is set to 115200. Match it in Serial.begin().');
      monitor=true;return 0;
     case 'Serial2.begin':
      if(rx!==16||tx!==17||b!=='8N1')fail('For this board use SERIAL_8N1, RX 16 and TX 17, in that order.');
      baud=a;return 0;
     case 'node.begin':
      if(!baud||b!=='Serial2')fail('Open Serial2 before node.begin(1, Serial2).');
      if(!Number.isInteger(a)||a<1||a>247)fail('Choose a device ID from 1 to 247.');
      id=a;return 0;
     case 'node.readHoldingRegisters':
      if(!id)fail('Call node.begin(1, Serial2) in setup().');
      if(read)fail('Use one read per loop in this simulator.');
      if(!Number.isInteger(a)||a<0||a>65535||!Number.isInteger(b)||b<1||b>3)fail('Choose an offset and a count of 1 to 3.');
      read=exchange(id,baud,a,b);buffer=read.raw?.slice(a,a+b);return read.error||0;
     case 'node.getResponseBuffer':
      if(!buffer||!Number.isInteger(a)||buffer[a]===undefined)fail('Read successfully first. Buffer positions start at 0 and must fit the requested count.');
      return buffer[a]
    }
   }
  });
  return ()=>{
   read=null;let wait=0;
   for(let j=0;j<64;j++){
    const {value}=engine.next();
    if(value===null){
     if(!read)throw Error('Add node.readHoldingRegisters(0, 3) inside loop().');
     return {...read,wait,pump}
    }
    wait+=value
   }
   throw Error('Too many delay calls in one pass.')
  }
 }
 return {example,notes,machine}
})();
