'use strict';
// The diagrams and worked examples are teaching additions. Page numbers refer to the course handout.
const chapters=[
{
 id:'architecture',title:'IoT architecture',pages:'1',
 lead:'How does a thermometer in one room become a graph on a phone somewhere else? Follow one reading and ask what each device adds.',
 flow:['Air at 28 °C','Sensor signal','Controller reads 28','Gateway forwards it','Dashboard plots it'],
 sections:[
 ['Start with a measurement','Put an ordinary thermometer beside a window. It can tell someone standing next to it how warm the room is. To see that temperature from another building, you need a way to measure it, turn the measurement into data and carry that data to a screen. The Internet of Things (IoT) connects physical objects to services that can use their data. The arrangement of parts and their connections is the system’s architecture.',
 'A <b>sensor</b> responds to a physical change. A temperature sensor might change an electrical property as the air warms. A transmitter turns that change into a signal another device can read. A <b>microcontroller</b> is a small computer that follows a program. Here it reads the signal and calculates a temperature.'],
 ['Give the number a meaning','Suppose two rooms both report 28. Someone looking at a screen needs to know which room, which unit and when the measurement was made. A useful record might say <code>Room A · 28 °C · 10:05</code>. Recording the time lets a dashboard distinguish a fresh value from one received an hour ago.',
 'The controller can use the number immediately. In the room exercise it checks whether the temperature has reached 30 °C. The decision happens beside the fan. Sending a copy of the reading to a phone is a separate task.'],
 ['Choose a route','In the gateway view, several local devices can report to a <b>gateway</b>. This computer can collect readings, translate message formats and forward them through one network connection. A remote server stores or processes them. A dashboard displays the results as numbers or graphs.',
 'In the direct Wi-Fi view, the sensor and a network-capable controller share a device. It contacts the service without a separate industrial gateway. It still needs a network connection, usually through a Wi-Fi access point and router.'],
 ['Read the labels between the parts','The electrical signal <b>4–20 mA</b> represents one measurement. <b>RS-485</b> describes how equipment sends electrical signals over wires. <b>HTTP</b> and <b>MQTT</b> define ways programs exchange messages. They answer different questions about the same journey. The following lessons explain each one.']
 ],
 worked:['Three readings from the same room',['Time','Reading','Local fan rule'],[['10:00','28 °C','Off'],['10:05','30 °C','On'],['10:10','32 °C, Internet down','On, phone has no fresh update']]],
 check:['The phone still shows 30 °C at 10:10. Is the room definitely at 30 °C?','No. The last report came at 10:05. Check the measurement time and the connection before interpreting the number. A frozen display cannot tell you whether the fan is running.']
},
{
 id:'sensors',title:'Sensor inputs',pages:'2, 6–8',
 lead:'A controller cannot feel heat or see a passing bottle. A sensor gives it a signal. The first question is what that signal represents.',
 flow:['Physical quantity','Sensor','Electrical interface','Number or state'],
 sections:[
 ['Choose the kind of answer you need','A fridge door switch answers a yes-or-no question. A thermometer answers “how much?” A water meter might produce a pulse for each small volume that passes. The controller must know which kind of answer to expect.',
 'A <b>digital input</b> recognises two electrical states, HIGH and LOW. Their meaning depends on the circuit. In the proximity example HIGH means detected. In the float switch exercise a closed contact gives LOW. An <b>analogue input</b> measures a changing voltage. An analogue-to-digital converter (ADC) turns that voltage into a number.'],
 ['Understand volts, amps and resistance','Voltage is the electrical difference between two points, measured in volts (V). Current is the flow of charge, measured in amps (A). A milliamp (mA) is one thousandth of an amp. Resistance, in ohms (Ω), describes how strongly a component opposes current. Across a resistor the voltage equals current in amps times resistance in ohms.',
 'In the class example, a transmitter represents 0–100 °C with 4–20 mA. The span is <code>20 − 4 = 16 mA</code>. At 25 °C, a quarter of the way up, the transmitter sends <code>4 + 0.25 × 16 = 8 mA</code>. Across 120 Ω this produces <code>0.008 × 120 = 0.96 V</code>. Always include the starting 4 mA.'],
 ['Match the interface to the board','In the pressure example 0–10 V represents 0–100 bar. A reading of 6 V means 60 bar at the transmitter. A suitable interface must scale and protect the signal before the ESP32 measures it. The sensor’s voltage range and the board’s allowed range are different specifications. A measuring resistor alone cannot handle every fault.',
 'A 24 V industrial switch can still have only two states. That does not make its output suitable for a low-voltage pin. An interface must account for the sensor’s output type, voltage and current path.'],
 ['Count events or ask for data','A <b>pulse</b> is a brief change of state. If the receiver counts 12 pulses in two seconds, the rate is 6 pulses per second, or 6 Hz. If a hypothetical meter produces 3 pulses per litre, the measured flow is 2 litres per second. The conversion factor comes from the meter.',
 'A digital sensor can instead send a complete message. On an I²C bus the controller selects a sensor by its address. SDA carries data and SCL keeps time. The SHT31 example uses address 0x44 and reports temperature and relative humidity. A serial industrial meter can use a longer wired link such as RS-485 with Modbus messages.']
 ],
 worked:['The 120 Ω example',['Temperature','Current','Voltage'],[['0 °C','4 mA','0.48 V'],['25 °C','8 mA','0.96 V'],['50 °C','12 mA','1.44 V'],['100 °C','20 mA','2.40 V']]],
 check:['The ADC measures 1.92 V across 120 Ω. What temperature does that represent?','Divide 1.92 by 120 to get 0.016 A, or 16 mA. Subtract the starting 4 mA, then divide by the 16 mA span. The result is 0.75, so the temperature is 75 °C.']
},
{
 id:'actuators',title:'Actuator outputs',pages:'3, 6–7',
 lead:'A sensor reports what happened. An actuator changes something physical. A fan motor, a valve and a pump all need energy to do that work.',
 flow:['Controller decides','Small command','Driver switches power','Motor or valve moves'],
 sections:[
 ['Separate the command from the power','Think of pressing a lift button. Your finger requests a journey. The lift motor gets its energy elsewhere. Similarly, an ESP32 output can request that a fan run. A driver takes that small command and controls current from a suitable supply to the motor.',
 'A <b>load</b> is the device using the power. A driver may contain a transistor, a MOSFET or a relay. All can be used as controlled switches in appropriate circuits. Their ratings, protection and switching behaviour must suit the actual load.'],
 ['Compare switching with variable control','A solenoid is a coil that creates a magnetic field when current flows. The field moves a metal part, which can open or close a valve. The simulated valve opens when energised. Other valves can behave differently.',
 'A fan may need a range of speeds. <b>Pulse-width modulation</b> (PWM) varies how much of each repeating interval is on. The fraction of time on is called the duty cycle. A longer on-time can deliver more average power. The motor, driver and load determine the resulting speed.'],
 ['Read a requested setting','In the analogue examples a separate output circuit produces a command for industrial equipment. On a drive configured for a linear 0–10 V range, a 6 V reference requests 60% of its configured range. A variable frequency drive (VFD) controls a motor using its own power electronics.',
 'For a valve configured for 4–20 mA, a 60% request is <code>4 + 0.60 × 16 = 13.6 mA</code>. A networked drive can also receive a digital RUN request through Modbus. Feedback from a position or speed sensor tells you whether anything actually moved.'],
 ['Know why protection matters','A coil stores energy while current flows. Turning it off can cause a voltage spike. A driver for an inductive load needs appropriate suppression. Isolation can keep control and load circuits electrically separate. The optocoupler lab shows how light can carry the instruction between them.']
 ],
 worked:['A repeating 20 ms interval',['Duty cycle','Time on','Time off'],[['25%','5 ms','15 ms'],['50%','10 ms','10 ms'],['75%','15 ms','5 ms']]],
 check:['The screen says “75%”. Is the fan definitely turning at 75% of its maximum speed?','The number here describes on-time. A stalled fan could receive that command and still be stationary. An independent speed reading would tell you what happened.']
},
{
 id:'arduino',title:'ESP32 and Arduino',pages:'4–8',
 lead:'Start with one light and one switch. Learn to read the program as a sequence of decisions, then change one instruction and predict its effect.',
 flow:['Read a pin','Test a condition','Set an output','Wait and repeat'],
 sections:[
 ['Meet the hardware','The ESP32-S3 is a microcontroller with processing, memory and communication features. A development board adds connectors, power circuitry and rows of metal contacts called pins. GPIO means general-purpose input/output. A GPIO can read a signal or send a command, subject to the capabilities of that pin.',
 '3V3 supplies 3.3 volts. GND provides a reference and a return path for current. In the wiring simulator a component terminal is the other end of a connection. A signal wire tells the device what to do. The circuit also needs the right power and return paths.'],
 ['Read the blink sketch in order','Arduino calls a program a <b>sketch</b>. The line <code>const int ledPin = 4;</code> gives a fixed whole number a name. Each time you see ledPin, think “GPIO 4”. A semicolon ends a statement. Curly braces group the instructions belonging to a function.',
 '<code>setup()</code> runs once after startup or reset. <code>pinMode(ledPin, OUTPUT)</code> configures the pin to send a signal. Then <code>loop()</code> repeats. In the example HIGH lights the LED and LOW turns it off. <code>delay(500)</code> pauses the sketch for 500 milliseconds, half a second.'],
 ['Make the light respond to a switch','An input needs a defined state when the switch is open. INPUT_PULLUP enables a weak internal connection to the positive supply. When the switch is open, the pin reads HIGH. Closing the contact to ground pulls the pin LOW.',
 'The expression <code>digitalRead(switchPin) == LOW</code> asks whether the switch is closed. The double equals sign compares values. The if branch runs when the answer is yes. The else branch runs otherwise. Replace LOW in the comparison with HIGH and run again to reverse the response.'],
 ['See what the program sees','A serial monitor displays text sent by the sketch. A printed 0 can represent LOW and 1 can represent HIGH. On a physical board the selected board type and USB port determine which device the programming tools use. Both ends of a physical serial link must agree on the signalling rate.',
 'The PDF wiring text uses GPIO 4, while Listing 1 declares 13. The guided example uses 4. The external LED module includes a current-limiting resistor and a ground return. The extra editor runs a limited Arduino subset locally. It cannot check a physical circuit or upload firmware.']
 ],
 worked:['One complete blink',['Elapsed time','Instruction','LED'],[['0 ms','Write HIGH','On'],['0–500 ms','Wait','On'],['500 ms','Write LOW','Off'],['500–1,000 ms','Wait','Off'],['1,000 ms','Repeat loop','On again']]],
 check:['What happens if you change only the first delay to 250 ms?','The light stays on for 250 ms and off for 500 ms. One cycle takes 750 ms. To keep equal on and off times while doubling the original blink rate, change both delays to 250 ms.']
},
{
 id:'http',title:'HTTP and HTTPS',pages:'3–4, 8–12',
 lead:'Imagine writing a reading in a shared notebook and asking to see the last two entries. A web service can do both jobs for a connected device.',
 flow:['Client','Request','Server operation','Response','Client checks result'],
 sections:[
 ['Identify who asks and who replies','A <b>client</b> starts a request. A <b>server</b> receives it, performs an operation and sends a response. In the lesson, the board is the client. The simulated server stores readings. HTTP is the set of rules those programs use to exchange requests and responses.',
 'An application programming interface (API) describes which operations are available, what inputs they expect and what comes back. A service might accept a temperature in Field 1 and return a record number. A different operation asks for saved readings.'],
 ['Read a web address in pieces','Consider <code>https://telemetry.example/room?results=2</code>. This fictional address starts with the scheme, https. The host name identifies the service. The path /room chooses a resource. The question mark starts a query. Here results=2 asks for two records. An ampersand separates additional parameters.',
 'In a typical connection, Wi-Fi provides network access. DNS looks up a network address for the host. In the class example TCP carries an ordered stream of bytes to a service on port 443. A successful connection tells you a service is reachable. The device still has to establish the identity of the server.'],
 ['Check two different kinds of success','A response has a status and a body. A status of 200 means the HTTP request succeeded. The body carries the service’s result. In a write operation, the returned number can identify the saved entry. In a read operation, JSON uses field names and values to organise the records.',
 'Try saving 28 and then requesting two results. Look for 28 as a field value. If the write response contained 3, that was the entry number. Mixing the record number with the temperature would produce a misleading dashboard.'],
 ['Separate encryption from identity','HTTPS carries HTTP over TLS. Encryption helps keep the contents private. Certificate and hostname checks help the client establish that it reached the intended service. A trusted certificate authority helps the client validate the server certificate.',
 'The PDF uses <code>setInsecure()</code> for an experiment. That skips certificate verification. In deployment, validate the server identity and protect credentials. An API key can grant access to a service. Keep real keys out of published examples. The lesson sends no network requests to the service.']
 ],
 worked:['An illustrative notebook with two earlier entries',['Action','Returned value','Meaning'],[['Write 28','3','Third entry saved'],['Read latest two','25, 28','Stored values'],['Check the status','200','HTTP success']]],
 check:['An HTTPS request returns 200 after certificate checking was disabled. What do you know?','A server responded successfully. The client skipped an essential check of which server answered. Restore certificate and hostname validation before relying on the data.']
},
{
 id:'mqtt',title:'MQTT messaging',pages:'4, 12–17',
 lead:'One weather station can feed several screens. How does the sender know which screens want temperature and which want humidity?',
 flow:['Publisher','Topic and payload','Broker','Matching subscribers'],
 sections:[
 ['Follow a message','Imagine subscribing to the sports section of a newspaper. The publisher produces stories, a distribution service handles delivery, and readers choose the sections they want. MQTT works in a similar way for device messages.',
 'The <b>publisher</b> sends a message to a <b>broker</b>, the central service. The <b>topic</b> is a name such as <code>factory/temperature</code>. The <b>payload</b> is the content, such as 25.6. A <b>subscriber</b> tells the broker which topics it wants. The publisher does not have to keep a list of those subscribers.'],
 ['Change one subscription','Begin with the cloud server and the monitoring computer both following temperature and humidity. Remove the computer from temperature. Publish the same temperature again. The value is unchanged, but its recipient list changes.',
 'Now publish humidity. The computer still follows that topic. This tells you the broker routes by matching the topic against subscriptions. Changing the payload from 25 to 30 by itself does not change the subscription match.'],
 ['Understand the program behind the model','One device can send and receive. In the course example the board publishes a measurement for one field and subscribes to updates for another. A callback is a function the program runs when a message arrives. It can print the received value on a serial monitor.',
 'The example updates a counter each second and publishes periodically. The MQTT client also needs opportunities to process incoming traffic and maintain its connection. The buttons in the lesson let you advance those events without waiting through the full interval.'],
 ['Decide when to use it','HTTP suits an explicit question such as “give me the last two readings”. MQTT lets a screen register interest and receive later updates. A broker forwarding messages and a database keeping a measurement history are separate jobs.',
 'The class experiment uses unencrypted MQTT on port 1883. A login alone leaves the messages readable in transit. In real deployments use TLS with server identity checks, private credentials and appropriate permissions for publishing and subscribing.']
 ],
 worked:['After the computer leaves temperature',['Message','Cloud server','Computer'],[['Temperature 25.6','Receives','No match'],['Humidity 60%','Receives','Receives'],['Temperature 30','Receives','No match']]],
 check:['The computer receives humidity but misses temperature. What should you check first?','Check the temperature subscription and the exact topic used by the publisher. The humidity delivery is evidence that the computer can reach the broker. It does not establish that the temperature topic matches.']
},
{
 id:'applications',title:'IoT applications',pages:'17–19',
 lead:'A dashboard can report that fish need oxygen. The urgent question is which part of the system can act in time when the Internet connection fails.',
 flow:['Measure','Compare with a target','Act on site','Measure again'],
 sections:[
 ['Close the loop at the pond','Dissolved oxygen is oxygen present in water that fish can use. A sensor reports it to a controller. The controller compares the measured value with a chosen target, called a <b>set point</b>. If the reading is low in this example, the controller requests aeration.',
 'An aerator mixes water and air. Taking another measurement after it runs lets the controller observe whether conditions are improving. This repeated pattern of measuring, deciding, acting and measuring again is a feedback loop.'],
 ['Separate a command from its result','A command to start the aerator tells you what the controller requested. It cannot prove that the motor turned or that oxygen rose. A motor status signal, a fresh oxygen reading and the time of the reading help distinguish a working system from a failed device or an old measurement.',
 'In the model the rule runs on the controller beside the pond. Disconnecting the Internet removes the remote screen’s fresh readings. It leaves the local measurement and control path available. The example assumes site power and local equipment still work.'],
 ['Transfer the idea to a compressor','A compressor supplies pressurised air to machines. Pressure tells you how strongly the air pushes. Flow tells you how much air the machines are using over time. The site regulates pressure locally. A remote dashboard can compare demand across periods or sites.',
 'Suppose air use rises during an otherwise identical shift. A leak is one possible explanation. Extra production, a different operating schedule or a measurement problem can also change the number. Compare a like-for-like period and other signals before drawing conclusions.'],
 ['Design your own explanation','For each site, draw two paths. The first takes a measurement to a decision and an actuator. The second sends a copy of the reading to a dashboard. Cross out the Internet connection. Follow each path again and describe exactly what stops and what continues.']
 ],
 worked:['Test the two paths',['Situation','Local behaviour','Remote view'],[['Pond above target','Aerator off in model','Fresh reading'],['Pond low, offline','Start aeration','No new update'],['Compressor offline','Regulate pressure','No new demand data']]],
 check:['The dashboard still shows normal oxygen, but the last update was an hour ago. What is missing?','A current site measurement. Distinguish an old value from a live reading, then check whether the controller and aerator have current status information.']
},
{
 id:'rs485',title:'RS-485 wiring',pages:'7',
 lead:'An industrial meter may be far from its controller and close to motors. Learn how a pair of wires carries one signal and why electrical interference matters.',
 flow:['Controller bits','Transceiver','A/B pair','Receiver compares','Meter bits'],
 sections:[
 ['Send one bit after another','Digital messages are represented by bits, individual zeros and ones. Serial communication sends those bits in sequence. Sender and receiver must agree on timing and how to recognise each group of bits.',
 'A UART is a circuit that converts between data in a controller and a timed sequence of bits. The RS-485 transceiver converts between the controller’s logic signals and the electrical signals on the cable. A board pin and an industrial bus terminal have different electrical jobs.'],
 ['Compare two voltages','Imagine standing on two steps of a staircase. If the entire staircase rises, the distance between the steps stays the same. In the differential example the receiver looks at the difference between A and B. The two wires together convey one signal.',
 'In the first example A is at 2 V and B is at 1 V, so A minus B equals 1 V. Add 0.5 V to both and their difference is still 1 V. The numbers illustrate the principle. They are not a wiring standard for interpreting a particular device’s A/B labels.'],
 ['Why twist the wires?','A nearby motor may disturb both wires. Twisting helps the two conductors experience similar interference over the route. The receiver can reject much of the shared disturbance. If one wire picks up more noise or the receiver’s allowed range is exceeded, the result can still be wrong.',
 'RS-232 uses a signal measured against a common reference in this comparison. That is a different electrical interface. Matching the message format alone cannot make the two interfaces interchangeable.'],
 ['Take turns or use separate paths','One shared pair commonly carries traffic in either direction at different times. That is half duplex. A two-pair arrangement can provide separate directions for full-duplex communication. The spoken notes mentioned four conductors including A/B. Their remaining functions were unclear. Check the device documentation before identifying those wires.']
 ],
 worked:['An idealised voltage comparison',['Case','A and B','A minus B'],[['Original','2.0 V, 1.0 V','1.0 V'],['Equal noise','2.5 V, 1.5 V','1.0 V'],['Unequal noise','2.5 V, 1.2 V','1.3 V']]],
 check:['Do the letters A and B mean one wire transmits and the other receives?','Both conductors carry one differential signal. On a shared pair, devices take turns driving the same two wires.']
},
{
 id:'modbus',title:'Modbus polling',pages:'1, 4, 7',
 lead:'Two meters share the same cable. They both hear a question, but only one should answer. What makes that possible?',
 flow:['Choose address','Send request','Release pair','Receive reply','Check result'],
 sections:[
 ['Separate the cable from the conversation','Imagine taking attendance. Everyone can hear the teacher call a name. The person named answers and the rest stay silent. The wire pair is like the shared room. Modbus RTU provides the rules for asking and answering.',
 'RS-485 describes electrical signalling. Modbus RTU describes how to organise a message and interpret it. A working electrical connection is only the first requirement. The devices also need matching serial settings and an agreed message format.'],
 ['Read one transaction','The controller chooses a meter by its address, a number that identifies it on the bus. A typical read request includes the address, an operation, a starting location and the number of values wanted. A register is a numbered location holding a value or part of one.',
 'The controller finishes transmitting and releases the shared pair. Each device checks the request. In this addressed example only the selected meter replies. The controller checks the reply before using it and allows a quiet interval before another transaction. Repeating this process for several devices is polling.'],
 ['Understand a reading','A register containing 256 might represent 25.6 °C if the device manual specifies tenths of a degree. Another meter could use different units or a different layout. Reading the correct address and understanding its scale are separate skills.',
 'A frame is a complete message. Modbus RTU includes a check value called a CRC to detect transmission errors. A valid check cannot tell you whether you selected the correct register or interpreted its units correctly.'],
 ['Compare two faults','A timeout means an expected response did not arrive before the waiting period ended. A collision means transmitters competed on the line. The second problem can also leave the controller without a usable reply. The lab separates the two so you can see the mechanisms. Older notes may call the controller master and the addressed device slave.']
 ],
 worked:['One poll of meter 2',['Phase','Controller','Meters'],[['Request','Asks address 2','Both listen'],['Response','Listens','Only 2 answers'],['Complete','Checks the reading','Return to idle']]],
 check:['Meter 2 reported 27.1 °C last minute. Its next poll times out. Should the dashboard display 0 °C?','No measurement arrived. Mark the value missing or stale. If the last reading remains visible, keep its time and quality visible too.']
},
{
 id:'opto',title:'Optocouplers',pages:'3, 7',
 lead:'Picture a flashlight aimed at a light detector. You can signal across a gap even when no metal wire joins the two circuits.',
 flow:['Input current','LED emits light','Insulating gap','Detector responds','Output current'],
 sections:[
 ['Identify the two circuits','An optocoupler puts a light source and a light-sensitive component in a package. The input side contains a light-emitting diode (LED). The output side in this example contains a phototransistor, a device whose ability to conduct current changes when light reaches it.',
 'Select Separate the two sides. Trace the input path back to its own supply. Now do the same on the output side. The insulating material between them allows an optical signal to cross while keeping the conducting paths separate. This is electrical isolation.'],
 ['Follow the change from OFF to ON','With the input LED off, the detector in this simplified model does not conduct. When the input circuit provides current, the LED emits light. The detector responds, allowing current to flow through a complete, powered output circuit.',
 'The drawing makes the light visible to help you follow the signal. In a real package, the light can be invisible to your eyes. The current available at the detector depends on the part and operating conditions.'],
 ['Explain why the second supply matters','Remove output power in the lab. The light can still reach the phototransistor. A conducting path alone cannot deliver useful current to the load without an energy source. Think of opening a tap connected to an empty tank.',
 'An optocoupler can pass a command to another circuit. A motor or solenoid may still need a suitable driver and protection. A complete isolation design also depends on the supplies and every other connection between the two sides.']
 ],
 worked:['Separate signal from power',['Input LED','Output supply','Model result'],[['Off','Present','Detector inactive'],['On','Present','Current can flow'],['On','Absent','Light present, no load current']]],
 check:['The input LED is on but the output does nothing. What is a useful first question?','Is there an output supply and a complete output path? Seeing the input change only tells you about one side of the device.']
},
{
 id:'ignition',title:'Ignition SCADA',pages:'1–2',
 lead:'When a factory temperature graph stops changing, the process might be steady, the site link might be down or just one screen might be offline.',
 flow:['Temperature sensor','Site PLC','Ignition Edge','Central Gateway','Operator display'],
 sections:[
 ['What operators need to see','SCADA stands for supervisory control and data acquisition. Data acquisition means collecting readings. Supervision means people can observe a process and, where authorised, send commands. Ignition is one platform used to build these systems.',
 'Think of a tank whose temperature is checked every few seconds. A programmable logic controller (PLC) reads the instrument and can run local control rules. A named data item in the supervisory system, often called a tag, makes the temperature available to displays and other services.'],
 ['Follow one possible arrangement','In this lab, Ignition Edge is installed near the field equipment. It forwards data toward a central Ignition Gateway. The Gateway runs shared services that can supply multiple user displays. The course PDF’s generic IoT gateway is a broader concept. The product names and arrangement here are trainer additions.',
 'Perspective can show a view in a browser session. Vision provides a desktop client. A client receives information for the operator. Changing from one display type to the other does not change the physical sensor.'],
 ['Locate a break in the chain','Start connected and raise the field temperature from 25 °C to 40 °C. Confirm the change reaches the central display. Now select Client offline. The Gateway can keep receiving current data even when a particular screen cannot show it.',
 'Select Site link lost and change the temperature again. The field controller can see the new value. The central system retains an old value in this model. That reading is stale. A system may buffer readings for later delivery if configured to do so. This example makes no assumption about automatic recovery.'],
 ['Read a display critically','A number, a measurement time and a data-quality indication belong together. A green-looking number from yesterday cannot establish today’s process condition. Compare field and Gateway timestamps, then check whether other clients see fresh data.']
 ],
 worked:['Raise the field temperature from 25 to 40 °C',['Scenario','Gateway','Operator display'],[['Connected','40 °C','40 °C'],['Client offline','40 °C','Unavailable'],['Site link lost before rise','Old 25 °C','Stale reading']]],
 check:['Another operator still sees fresh values while your display is offline. Where would you look first?','Start with your display session and its connection to the Gateway. Fresh readings elsewhere suggest the field-to-Gateway path is working.']
},
{
 id:'datacenter',title:'Data-center automation',pages:'17–19',
 lead:'A data center has to keep computers powered, remove heat and report faults. Each job has its own equipment and timing.',
 flow:['Grid supply','Battery backup','Generator ready','Continued operation'],
 sections:[
 ['Understand the normal site','A server is a computer that provides a service to other machines. Racks organise servers and networking equipment. Storage equipment holds data. These machines consume electricity and release heat, so the site also needs cooling.',
 'The grid is the normal public electricity supply. A UPS, or uninterruptible power supply, can use stored energy to support selected loads when that supply is interrupted. A battery bank is a group of batteries used together. This kind of energy storage serves a different purpose from storage of computer files.'],
 ['Follow a power interruption','Imagine a brief gap between grid failure and the availability of a standby generator. The computers need energy throughout that gap. In the example the UPS draws on batteries as soon as grid supply is lost. The generator needs time to start and reach suitable operating conditions.',
 'Generator ready represents a completed transfer in this lab. The generator now supplies the protected loads. The battery interval is finite. Actual runtime depends on equipment, load, battery condition and the parts of the site connected to the backup system.'],
 ['Separate cooling from power','A powered server is still producing heat. If cooling fails, temperatures can rise while electrical readings look normal. Look at Cooling fault and identify the affected racks. Useful monitoring combines temperature, equipment status and the age of each measurement.',
 'A remote dashboard can bring power, cooling and alarm indications together. A dedicated fire alarm system has its own protection functions. The Fire alert view only illustrates reporting. It provides no instructions for operating a real emergency system.']
 ],
 worked:['What changed, and what still works?',['Event','Immediate observation','Question to ask'],[['Grid loss','UPS uses batteries','Is backup available?'],['Generator ready','Transfer completed','Which loads are supported?'],['Cooling fault','Heat may rise','Are temperatures changing?'],['Remote link lost','No new dashboard data','What is the local status?']]],
 check:['The generator is running. Does that prove the entire site is healthy?','It only explains one part of the power path. Check the transfer status, supported loads, cooling, alarm indications and freshness of the data separately.']
},
{
 id:'proximity',title:'Proximity sensors',pages:'2, 6',
 lead:'A conveyor carries bottles past a counting station. A sensor must tell the controller when a bottle is nearby without touching it.',
 flow:['Target approaches','Field changes','Threshold crossed','Output switches'],
 sections:[
 ['Start with the object','The <b>target</b> is the object the sensor should detect. A proximity sensor responds when a suitable target comes close enough. In the lab the position stays fixed and the material changes. Keeping the distance fixed helps you tell whether the material made the difference.',
 'The electrical output here has two states. HIGH means detected and LOW means clear. Other sensors may be wired or configured differently. The physical sensing principle and the electrical output type are separate choices.'],
 ['Why metal changes an inductive sensor','An inductive sensor creates a changing electromagnetic field near its face. When a suitable metal target enters that field, currents are induced in the target. These currents change the behaviour of the sensor’s internal circuit. The sensor detects that change and switches its output.',
 'A metal cap can trigger this detector. A plastic bottle without a metal feature generally will not trigger the same inductive sensor. The actual sensing distance also depends on the metal, size and shape.'],
 ['Why a capacitive sensor can see plastic','Capacitance describes the ability to store electric charge for a given voltage. A capacitive sensor produces an electric field near its face. Nearby materials change the effective capacitance. Its electronics compare the change with a threshold, the level needed to switch the output.',
 'The example is set to detect both metal and plastic. A real setup can also respond to moisture, material behind the target or a nearby surface. Calibration adjusts the response for the intended object and surroundings.'],
 ['Count bottles instead of counting seconds','A bottle may stay in front of a sensor for several repeated program scans. Counting every HIGH reading would count one bottle many times. A common approach counts transitions from clear to detected. The sensor must also see a gap before the next object arrives.']
 ],
 worked:['Same distance, different materials',['Target','Inductive','Capacitive in this lab'],[['Metal','Detected','Detected'],['Plastic','Clear','Detected'],['No target','Clear','Clear']]],
 check:['The readings are LOW, HIGH, HIGH, LOW, HIGH, LOW. How many arrivals do you see?','Two. The first pair of HIGH readings is one continuous detection. A second arrival occurs after the signal returns to LOW.']
},
{
 id:'network',title:'Network paths',pages:'1–4, 8–12',
 lead:'A device might talk to a meter beside it, a controller in the same building and a dashboard far away. Each conversation has a different purpose.',
 flow:['Measurement','Local equipment','Gateway','Remote service','Dashboard'],
 sections:[
 ['Draw the boundary first','A local network connects equipment within a site. A remote destination requires a route beyond that site. The Internet is one possible route. A protocol describes how programs or devices exchange information. Its name alone does not tell you where the other device is.',
 'For example, a controller can poll a local meter using Modbus RTU over an RS-485 pair. A gateway can forward the reading over HTTPS to a dashboard service. A server in the same building could also use HTTPS. Loss of the remote link need not interrupt the local poll.'],
 ['Compare hardware with software','ESP32 and STM32 are families of microcontrollers. Both can collect data from sensors when the board, interface and program are suitable. The available pins and communication hardware vary by model. Changing the board in the lab keeps its job the same so you can compare the route.',
 'Sending measurements elsewhere is called telemetry. A service can store readings and turn them into a chart. The class examples use ThingSpeak. The trainer also discussed ThingsBoard. All exchanges in this lesson are local simulations.'],
 ['Recognise the conversations inside a building','BACnet/IP allows building devices to exchange information over an IP network. A building management system might read a room temperature and the operating state of an air handler. SNMP is commonly used to monitor network equipment. It might tell you whether a switch port is up or how much traffic it carries.',
 'Those observations answer different questions. An unavailable room reading could mean a sensor problem, a controller problem or a network problem. Check whether other rooms on the same connection still report fresh data.'],
 ['Separate delivery, application and diagnostics','An IP address helps data reach a network destination. TCP carries an ordered stream of bytes. Application protocols such as HTTP and MQTT give those bytes a meaning. A working TCP connection alone cannot establish that a temperature reading is correct or that a server is trusted.',
 'ICMP supports network feedback and diagnostics. Excessive traffic can reduce availability. Monitoring unusual traffic and applying appropriate protective limits are defensive measures. The outage switch here simply removes the simulated link. It generates no traffic.']
 ],
 worked:['Pick a source of evidence',['Question','Useful source','What to observe'],[['Is the room warm?','Building controller','Temperature and time'],['Is the network path up?','Network monitoring','Port status and counters'],['Is the remote view fresh?','Dashboard service','Last received time']]],
 check:['The local meter changes but the remote chart is frozen. Has the sensor failed?','The changing local value suggests the sensor is still reporting. Compare the gateway’s latest reading, the remote connection and the service timestamp to find the first place where fresh data stops.']
}
];
