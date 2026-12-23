'use strict';
const modbusLessons=[
{
 id:'farm',title:'From water to a dashboard',short:'The hydroponic farm',pages:'1–2',goal:'Follow one measurement from the roots of a plant to a farmer’s screen.',
 intro:'In hydroponics, roots grow in water with dissolved nutrients. Imagine you are looking after the plants. How would you find out whether the water is changing while you are away?',
 steps:[
 ['Measure',0,'Sample the water','Probes waiting','Look at the probes in the tank. Each one responds to a different property of the same water.','New sample · pH 6.20','The probe measures acidity. Other sensors can report temperature and how easily electricity travels through the solution.',[]],
 ['Ask',1,'Read the sensor','Controller ready','The ESP32 is a small computer. It must ask the instrument for its reading. Watch the path back from the tank.','ESP32 receives 6.20','The sensor answered a Modbus request. The controller now has a local copy. No Internet connection was needed.',[0,1]],
 ['Act',2,'Start circulation','Pump stopped','The plants need water to circulate. Follow the control signal to the pump module.','Circulation requested','The relay switches a separate power circuit. The blue outlet illustrates flow. In a real system, check the flow sensor to confirm the pump worked.',[1,2]],
 ['Report',3,'Simulate a low flow','Dashboard normal','A circulation command was sent, but what if water stops moving? Look for the alert on the screen.','Flow alert · inspect the pump','The controller sends a status update over Wi-Fi. A farmer can investigate a blockage or equipment fault. No real alert was sent.',[1,3]]
 ],
 why:[
 ['What do the probes tell us?','pH tells us how acidic or alkaline the water is. Electrical conductivity (EC) describes how easily current passes through it and can give a clue about dissolved nutrients. Temperature matters too. A level sensor tells you how much water remains. A flow sensor tells you whether water is moving. A full tank can still have zero flow.'],
 ['Who starts the conversation?','A protocol is an agreed set of rules for exchanging information. Here the ESP32 is the Modbus client. It asks a question. The sensor is the server and normally waits for a request before it replies. Repeating these questions is called polling.'],
 ['What can a controller change?','An actuator changes something physical. The diagram on page 1 shows circulation, nutrient dosing and pH control through a relay or driver. The command to run a pump and the evidence of flow are different readings. This simulation illustrates circulation only. It gives no chemical dosing instructions.'],
 ['Why are there two paths?','A local path reads the sensors and controls equipment. A second path uses HTTP over Wi-Fi to update a web service. That separation allows local control to continue during a remote outage if the controller is designed for it. Low level, missing flow, a temperature problem or an unexpected pH may need human attention. Figure 1 gives example alert limits for its scenario.']
 ],
 lab:'Trace a fault',check:['The reservoir is full and the pump was told to run. Which reading confirms water is moving?',['Reservoir level','Flow rate','Last pump command'],1,['A tank can be full while a pipe is blocked.','A flow sensor measures movement in the pipe.','A command records intent. The pump might still be stuck.']]
},
{
 id:'layers',title:'One question, two routes',short:'RTU and TCP layers',pages:'2–5',goal:'Separate the job of Modbus from the job of the cable or network.',
 intro:'Imagine sending the same note by two delivery services. The question stays the same. The address label, packaging and journey change. Here the question is “What is the pH?”',
 steps:[
 ['Request',0,'Ask for pH','Client ready','Start at the board. It needs a reading from a specific place inside the sensor.','Request prepared','The application chooses a read operation and a register. The upper green block stands for Modbus, the language of the request.',[0,1]],
 ['Serial',1,'Follow RTU','Three layers','Look at the bottom two blocks. One packages the request and the other carries its electrical signals.','RTU frame on RS-485','The board’s UART sends serial bits. A transceiver adapts the electrical signals to the pair of wires. The server receives the frame.',[0,1,2]],
 ['Network',1,'Switch to TCP','Modbus over serial','Keep the same request. Replace the serial route with an Ethernet network and count the blocks.','Five layers in this example','The Modbus question stays on top. TCP handles ordered delivery, IP addresses the destination and Ethernet carries data across the local link.',[0,1,2]],
 ['Reply',2,'Return pH','Sensor has the request','Now look at the server. It reads its stored value and prepares the reply. Which way will the data travel?','Client receives pH 6.2','The server answers the client. In the figure on page 3 the answer is 6.2. Later pages use other sample measurements.',[2,1,0]]
 ],
 why:[
 ['What does a layer do?','A layer is one job in communication. The OSI reference model gives seven names to these jobs. The model helps you locate a problem. A cable fault is a different question from requesting the wrong measurement. Real systems can combine several jobs.'],
 ['What do the three RTU blocks mean?','The green block is layer 7, the application. Count the pale squares on each block to find its layer number. The next block is layer 2. Modbus RTU puts bytes into a frame with a device address and a check value. At layer 1 RS-485 carries the signals. UART means universal asynchronous receiver/transmitter. This hardware sends and receives serial bits. A separate transceiver connects the logic signals to RS-485.'],
 ['Why does the TCP stack look taller?','Below Modbus, TCP provides a reliable, ordered stream of bytes while the connection works. IP helps route data to the right network address. Ethernet handles local frames over a physical link. A Wi-Fi network uses its own local link and radio. The simplified diagrams do not draw session and presentation as separate layers.'],
 ['What stays the same?','The function code states the operation. Its data says which register and how many. Together they make the protocol data unit (PDU). Adding the extra fields needed for the chosen route forms the complete application data unit (ADU). The word “server” here can mean a tiny sensor.']
 ],
 lab:'Explore the seven OSI layers',check:['Which part gives the instruction to read a register?',['The RS-485 pair','Modbus','An IP address'],1,['The pair carries electrical signals.','Modbus defines the operation. RTU and TCP can carry it differently.','An IP address identifies a network destination.']]
},
{
 id:'registers',title:'Find the right register',short:'Tables and addresses',pages:'5–9',goal:'Choose the data table, function and zero-based address for a reading.',
 intro:'Imagine four sets of numbered drawers. First choose the right set, then the drawer inside it. In these 3D examples the display shows the raw value in hexadecimal. The amber lights show its lowest eight bits.',
 steps:[
 ['Coil',0,'Request ON','Coil value 0 · off','A bit holds one of two states. Watch the relay arm close as you change the simulated pump command.','Coil value 1 · on','A coil can be read and, where permitted, written. Function 05 writes one coil. Function 01 reads coils.'],
 ['Status',1,'Raise water level','Switch reports 0','A level switch also has two states. Watch the orange float rise as you raise the water.','Switch reports 1','The switch reports sufficient water. Function 02 reads discrete inputs. A write command cannot make the water rise.'],
 ['Input',2,'Read temperature','Input register waiting','A temperature needs more than one bit. Look at the four spaces on this read-only display.','00 FA · 250 counts','FA means 15 × 16 + 10 = 250. With a scale of one tenth of a degree per count, this example gives 25.0 °C.'],
 ['Holding',3,'Read offset 1','Reference 40002','The pH instrument puts this measurement in its holding table. Ask for the second drawer.','02 71 · 625 counts','Function 03 reads offset 1. Multiply 625 by 0.01 for pH 6.25. This holding register is read-only on the example sensor.']
 ],
 why:[
 ['Two tables hold single bits','The first table holds coils, such as a relay command. The second holds discrete inputs, such as a level switch. A bit is a single zero or one. Both tables can have an offset 0. The function code tells the device which table you mean.'],
 ['Two tables hold numbers','A register holds 16 bits, which make two 8-bit bytes. An unsigned register can represent 0 through 65,535. Input registers are read-only. Holding registers may accept writes, but the device maker decides. The example pH instrument stores measurements in read-only holding registers.'],
 ['How do letters turn into numbers?','Hexadecimal counts from 0 to 9 and then A to F, which represent 10 to 15. A pair of hex digits represents a byte. In 00 FA the high byte is zero. In 02 71, the high byte contributes 2 × 256 and the low byte contributes 7 × 16 + 1. The total is 625. Larger values can occupy more than one register.'],
 ['What goes into the request?','The page 8 convention calls the first holding register 40001. Its offset is 0. Subtract 40001 from 40002 to obtain offset 1, written 00 01. The function code already identifies the table. Some tools expect the reference and convert it for you. Always check the manual and the software before subtracting.']
 ],
 lab:'Turn a drawer number into a request',check:['The manual calls pH holding register 40002. What goes into a zero-based read?',['03 and 00 01','04 and 00 01','03 and 00 02'],0,['03 selects holding registers and 00 01 is the second slot.','04 reads the input register table.','Offset 2 is the third slot in this numbering scheme.']]
},
{
 id:'rtu',title:'Build a serial request',short:'RTU frames and CRC',pages:'9–13',goal:'Build the eight-byte request, check it for accidental errors and recognise frame boundaries.',
 intro:'A frame is one complete message. Assemble the request for three readings from one instrument. The four displays isolate the fields we change. A zero display before selection is a placeholder. See the complete bytes in the experiment below.',
 steps:[
 ['Device',0,'Choose sensor 1','Device not selected','A cable can serve several sensors. The blank choice shows 00 until you pick a device. No request has been sent.','Device byte 01','The first byte names instrument 1. A different field tells that instrument which stored number to read.'],
 ['Function',1,'Choose read','Operation pending','The instrument puts its measurements in holding registers. Select the operation for that table.','Function byte 03','The function is read holding registers. The next two bytes will give the first offset, 00 00.'],
 ['Count',2,'Request three','Start 0000 · count 0001','The sensor stores temperature, pH and probe voltage next to each other. Ask for all three together.','Start 0000 · count 0003','Offsets 0, 1 and 2 are requested. The first 03 was a function. This 0003 is a quantity.'],
 ['Check',3,'Calculate CRC','Initial value FFFF','The sender processes the six bytes in order. Watch the check value change.','CB05 · sent as 05 CB','A cyclic redundancy check helps detect accidental changes. The low byte goes first in the RTU check field. Try every bit in the calculator below.']
 ],
 why:[
 ['Who can answer?','One client controls the standard serial bus. A single-device request uses a unique address from 1 to 247. Address 0 is reserved for broadcast writes, which get no replies. Addresses 248 to 255 are reserved. Earlier manuals may call the client “master” and the server “slave”.'],
 ['Read the frame from left to right','Address + PDU + CRC makes the RTU message. In this read, the PDU contains function 03, start offset 00 00 and count 00 03. The high byte comes first in those 16-bit fields. The two CRC bytes at the end follow the opposite order.'],
 ['When is a frame over?','On the serial link, idle time separates messages. At the lower rates in this example allow at least 3.5 character times between frames. A pause longer than 1.5 character times inside a frame makes it incomplete. Above 19,200 bit/s the guide cited on page 12 recommends 750 μs within a frame and 1.75 ms between frames.'],
 ['How does the check work?','Start with FFFF. XOR the next byte into the low eight bits. XOR gives 1 where two bits differ. Note the rightmost bit, shift right once, and if that bit was 1, XOR the shifted result with A001. Repeat eight times per byte. The receiver repeats this calculation to detect damage. CRC does not authenticate the sender.']
 ],
 lab:'Inspect the request one bit at a time',check:['After processing the six bytes the value is CB05. Which two bytes go on the cable?',['CB 05','05 CB','00 03'],1,['RTU transmits the low byte of its CRC first.','05 is the low byte. CB follows it.','00 03 is the quantity of registers in the request.']]
},
{
 id:'decode',title:'Decode the pH sensor',short:'Read a real example',pages:'13–15',goal:'Recover three measurements from the example SUP-PH8001 reply.',
 intro:'The board has received a row of bytes. Turn them into measurements with units. The selected display starts at zero. Load each field to see the value from the reply.',
 steps:[
 ['Count',0,'Load reply','01 03 …','The first two bytes repeat the address and the function. What does the following 06 count?','06 · six data bytes','A register holds two bytes. Three readings need six data bytes. The two trailing check bytes do not count as measurement data.'],
 ['Water',1,'Load temperature','Offset 0 · 00 00','Take the first two data bytes in order. The sensor uses tenths of a degree.','00 FA → 25.0 °C','FA represents 250. Multiplying by 0.1 °C per count gives 25.0 °C.'],
 ['pH',2,'Load pH','Offset 1 · 00 00','Read the next two bytes. Each count is one hundredth of a pH unit.','02 BC → pH 7.00','The first byte gives 2 × 256. BC adds 188. Divide the total of 700 by 100 to get 7.00.'],
 ['Voltage',3,'Load voltage','Offset 2 · 00 00','The last pair of data bytes is a voltage reading. Look at the units in the register map.','00 06 → 0.6 mV','Six counts at 0.1 millivolts each give 0.6 millivolts. B9 3F at the end is the check field.']
 ],
 why:[
 ['Match the instrument settings','The Class 2 example uses device 01 at 9600 bit/s with eight data bits, no parity and one stop bit, often written 8N1. Parity is an optional extra check bit. Both ends must agree on the format. Check the actual device and configuration before using these example settings.'],
 ['Three registers, one reply','The request starts at offset 0 and asks for three holding registers. In the successful reply, byte 3 gives the size of the data. Look for six data bytes and a matching CRC before interpreting the numbers. A missing or invalid reply is a failed reading, not a measurement of zero.'],
 ['Why are there different pH numbers?','The diagrams on pages 3, 5 and 9 illustrate pH 6.2. Page 7 uses 625 to teach scaling, giving 6.25. The complete reply on page 14 contains 700, giving 7.00. They are separate examples. Use the bytes of the message you actually have.'],
 ['Keep the units with the value','The voltage row on page 13 specifies 0.1 mV per count. On page 15 the letter V denotes the calculated quantity. The answer is 0.6 mV, equal to 0.0006 volts. A web dashboard should record the units and measurement time along with the reading.']
 ],
 lab:'Change the sample and decode it',check:['The second register is 02 BC. What should the dashboard show?',['pH 6.25','pH 700','pH 7.00'],2,['6.25 comes from a different example with 625 counts.','700 is the raw integer. Apply the scale of 0.01.','2 × 256 + 188 = 700. The instrument scale gives 7.00.']]
},
{
 id:'tcp',title:'Move the reading to TCP',short:'Modbus TCP and IoT',pages:'15–16',goal:'Compare the same read on two transports and match a TCP reply with its request.',
 intro:'The instrument can also be reached on a network. The Modbus question remains the same. The four displays are teaching aids for the connection, the request and its reply. They are not four consecutive message fields.',
 steps:[
 ['Connect',0,'Choose port 502','Example sensor · local IP','An IP address finds the device. A port identifies the service. Select the conventional Modbus TCP port.','01 F6 · port 502','502 in decimal is 01F6 in hexadecimal. The port belongs to the TCP connection and does not appear in the Modbus header. No connection is opened.'],
 ['Label',1,'Assign ID 17','New request','Imagine collecting a numbered ticket. The client chooses a transaction number so it can recognise the reply.','Transaction 00 11','The example ID is decimal 17. The server echoes these two bytes in the reply. A separate two-byte protocol field is zero for Modbus.'],
 ['Length',2,'Count remaining bytes','Length pending','Count one Unit ID byte and five PDU bytes. How many bytes follow the length field?','Length 00 06','Each lit block represents a byte. Count the Unit ID at the end of the seven-byte MBAP header. The five-byte read request follows it.'],
 ['Match',3,'Match the ticket','Request 0011 · reply 0012','This first reply belongs to another transaction. Find the answer to request 0011.','Reply 0011 matches','The returned ID matches the request. The client still needs to check the operation, response size and data before using a value.',[3,1]]
 ],
 why:[
 ['Where is the server?','Page 15 illustrates a local IP address and TCP port 502. TCP carries the bytes in order. IP gets them to a destination. A network can use Ethernet or Wi-Fi. A Modbus TCP sensor may be entirely local. It does not require an Internet connection.'],
 ['What is in the header?','The Modbus Application Protocol (MBAP) header has four fields. Transaction ID, protocol ID and length each take two bytes. Unit ID takes one. A gateway can use that last byte to select a serial device. A directly connected server may treat it differently. Check the device documentation.'],
 ['What changes between RTU and TCP?','For the same read, both keep function 03, start 0000 and quantity 0003. RTU adds its serial address and check bytes. TCP adds the MBAP header. Its length describes the rest of this message even if TCP delivers it in several chunks. There is no extra RTU CRC in the Modbus TCP message.'],
 ['How does a reading reach the web?','On the farm the board reads Modbus locally and can separately send a copy to a web service. The PDF illustrates HTTP. For a real deployment, use verified HTTPS for web uploads, protect credentials and restrict access to the industrial network. Ordinary Modbus TCP and CRC do not verify a user’s identity or encrypt measurements. This course never contacts a device or web service.']
 ],
 lab:'Compare the same request on both routes',check:['The register and count are unchanged. What stays identical on both routes?',['The complete frame','The function code and request data','The final two CRC bytes'],1,['The wrappers differ. Compare the highlighted fields above.','The PDU is the shared operation and data.','Only the RTU version appends those check bytes.']]
}
];
modbusLessons.forEach((lesson,i)=>{
 lesson.badge='Class 2';
 lesson.model=state=>FarmModels(i,state);
 lesson.steps=lesson.steps.map(([title,part,action,start,prompt,result,why,path=[]],k)=>({
  title,part,action,start,prompt,result,why,path,section:k,before:{k,on:false},after:{k,on:true}
 }))
});
