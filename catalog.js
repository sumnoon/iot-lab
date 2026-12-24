'use strict';
// One entry per class, in teaching order. The homepage builds the cards and outlines
// from these entries. "labs", "resources", "art" and "theme" are optional.
const courseCatalog=[
 {
  title:'IoT foundations',page:'handbook.html',art:'board',theme:'blue',
  summary:'See how sensors, controllers and actuators work together. Wire an ESP32, run Arduino code and send simulated readings with HTTP, HTTPS and MQTT.',
  tip:'Choose a handbook lesson. Follow the 3D steps, then choose Open practice to try the simulator.',
  lessons:[
   ['IoT architecture','Follow a temperature reading from a room to the cloud.','#architecture'],
   ['Sensor inputs','Turn voltage, current and pulses into measurements.','#sensors'],
   ['Actuator outputs','Control a fan or valve through a protected interface.','#actuators'],
   ['ESP32 and Arduino','Read a sketch, explore pins and switch an LED.','#arduino'],
   ['HTTP and HTTPS','Send a request and learn how the device checks server identity.','#http'],
   ['MQTT messaging','Publish a reading and choose who receives it.','#mqtt'],
   ['IoT applications','Compare a fish pond and a compressed-air system.','#applications']
  ],
  labs:[
   ['RS-485 wiring','handbook.html#rs485'],['Modbus polling','handbook.html#modbus'],
   ['Optocouplers','handbook.html#opto'],['Ignition SCADA','handbook.html#ignition'],
   ['Data-center automation','handbook.html#datacenter'],['Proximity sensors','handbook.html#proximity'],
   ['Network paths','handbook.html#network']
  ],
  resources:[['Lesson plan','plan.html'],['Source notes','guide.html']]
 },
 {
  title:'Modbus and IoT',page:'class2.html',art:'farm',theme:'green',practical:'4 trainer activities',
  summary:'Follow a pH reading from a hydroponic farm to a dashboard. Compare Modbus RTU and TCP, then program a simulated ESP32 to control a pump.',
  tip:'Open a handbook chapter or try the four-part trainer practical below.',
  resources:[['PowerHud & Arduino · 4 steps','modbus.html#tester']],
  lessons:[
   ['The hydroponic farm','Trace the path from a sensor to a pump and a screen.','#farm'],
   ['RTU and TCP layers','Compare how a serial cable and a network carry the same question.','#layers'],
   ['Tables and addresses','Choose a function and find the right register.','#registers'],
   ['RTU frames and CRC','Build a request and check it for transmission errors.','#rtu'],
   ['Decode a pH sensor','Convert reply bytes to temperature, pH and voltage.','#decode'],
   ['Modbus TCP and IoT','Match a response to the request that started it.','#tcp']
  ]
 }
];
