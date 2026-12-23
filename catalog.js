'use strict';
// One entry per class, in teaching order. The homepage builds the cards and outlines
// from these entries. "labs", "resources", "art" and "theme" are optional.
const courseCatalog=[
 {
  title:'IoT foundations',page:'class1.html',art:'board',theme:'blue',
  summary:'See how sensors, controllers and actuators work together. Wire an ESP32, run Arduino code and send simulated readings with HTTP, HTTPS and MQTT.',
  tip:'New here? Open lesson 1 and warm the room to start the fan. Choose “Read the full explanation” for the 3D walkthrough.',
  lessons:[
   ['IoT architecture','Follow a temperature reading from a room to the cloud.','#lesson-1'],
   ['Sensor inputs','Turn voltage, current and pulses into measurements.','#lesson-2'],
   ['Actuator outputs','Control a fan or valve through a protected interface.','#lesson-3'],
   ['ESP32 and Arduino','Read a sketch, explore pins and switch an LED.','#lesson-4'],
   ['HTTP and HTTPS','Send a request and learn how the device checks server identity.','#lesson-5'],
   ['MQTT messaging','Publish a reading and choose who receives it.','#lesson-6'],
   ['IoT applications','Compare a fish pond and a compressed-air system.','#lesson-7']
  ],
  labs:[
   ['RS-485 wiring','trainer.html#rs485'],['Modbus polling','trainer.html#modbus'],
   ['Optocouplers','trainer.html#opto'],['Ignition SCADA','trainer.html#ignition'],
   ['Data-center automation','trainer.html#datacenter'],['Proximity sensors','trainer.html#proximity'],
   ['Network paths','trainer.html#network']
  ],
  resources:[['Lesson plan','plan.html'],['Detailed handbook','handbook.html'],['Source notes','guide.html']]
 },
 {
  title:'Modbus and IoT',page:'class2.html',art:'farm',theme:'green',
  summary:'Follow a pH reading from a hydroponic farm to a dashboard. Read registers, check messages for errors and compare Modbus RTU with Modbus TCP.',
  tip:'Start with the farm. Use Next for each 3D step, then finish the experiment and quick check below the model.',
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
