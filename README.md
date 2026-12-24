# IoT Lab

[**Open the interactive website**](https://sumnoon.github.io/iot-lab/) · [Lesson plan](https://sumnoon.github.io/iot-lab/plan.html) · [Trainer labs](https://sumnoon.github.io/iot-lab/trainer.html)

Learn the Internet of Things by changing a room’s temperature, wiring a simulated ESP32 and running a small Arduino sketch. You only need a modern browser. All device and network activity is simulated locally.

![Interactive ESP32 with an LED, float switch and editable Arduino sketch](assets/preview.png)

## Course structure

[All classes](index.html) is the home page. Start with [the Class 1 handbook](handbook.html) for IoT foundations and continue to [the Class 2 handbook](class2.html) for Modbus. In either handbook, choose **Open practice** for the matching simulator. Use **Back to handbook** to return to that topic. The [Class 2 simulator](modbus.html) models a serial sensor and a local gateway. Its wiring and scenarios are teaching examples. There are 13 core lessons. The seven trainer labs in Class 1 are optional. The Class 1 handbook explains its seven core lessons and seven labs in depth. Class 2 has its own plan, six walkthroughs, practice and checks. Progress stays in the open lesson page.

### Class 1 · Step through your circuit

Open [Blink](https://sumnoon.github.io/iot-lab/class1.html#lesson-4/object-1/sketch/blink), [Float switch and LED](https://sumnoon.github.io/iot-lab/class1.html#lesson-4/object-1/sketch/trace) or [Temperature, pressure, fan and valve](https://sumnoon.github.io/iot-lab/class1.html#lesson-4/object-1/sketch/climate). In a custom circuit, complete the wiring, open **Code** and choose **Follow in 3D**. This stops live simulation and replays the current sketch from startup through one loop. Use **Experiment** to change input readings temporarily. Return to the editor to change the program. The examples use the Class 1 simulator’s ESP32-S3 pin layout and simplified components. The combined sensor exercise is a teaching addition.

### Class 2 · Watch the sketch run in 3D

[Open the wired example](https://sumnoon.github.io/iot-lab/modbus.html#control/trace) or choose **Follow this sketch in 3D** in the Class 2 editor. The player records the executed statements in setup and one pass through loop, including the active branch. Back, Next and the timeline replay those steps. Choose Experiment to try different readings, a bad reply or a blocked pipe without changing the lab. Exit to edit the sketch or use Keep polling for repeated reads. The motion is slowed down for teaching. The PowerHud computer represents the simulated sensor, and the pump and flow indicator illustrate separate hardware.

### Class 2 trainer practical
The trainer plans to use PowerHud Modbus Tester, real devices and programs in class. [Start the local practical](modbus.html#tester) to model that workflow. Rehearse the slave simulator menus, wire both sides of a 3.3 V automatic RS-485 adapter and [run the Arduino sketch](modbus.html#esp32). The [Arduino starter sketch](HydroponicReader/HydroponicReader.ino) uses ModbusMaster on a classic ESP32-WROOM with an automatic 3.3 V RS-485 adapter. See the classroom section at the bottom of the simulator before connecting hardware. The Class 1 interpreter models the supported subset locally and does not compile firmware or access a port. Save .ino for Arduino IDE. The TCP client and gateway belong to the exercise. The sketch itself reads RTU. The tester activity passes its sample pH to the wiring activity. Later tasks start with their own examples.

### Adding a class

1. Create the new detailed handbook page and give each lesson a stable hash route. Keep existing filenames and routes working.
2. Append an entry to the ordered list in [catalog.js](catalog.js). Include title, page, summary and a lessons array of triples containing the lesson name, learning goal and hash. For example, a lesson might use `["Water flow", "Read a flow meter.", "#flow"]`.
3. Optional fields include tip, theme, practical (a short activity count), labs and resources. Each lab or resource uses a label and a URL. Register an optional 3D cover in [covers.js](covers.js) and reference its key in art. Omitting art gives a numbered cover.
4. The home page computes class numbers, lesson counts, sequence and outlines from the catalog. Update any class-specific guidance and test the links with `node home-test.cjs`. Keep source handouts and private assets outside the public repository.

## Class 2 · Connecting Modbus devices to IoT platforms

[Start Class 2](https://sumnoon.github.io/iot-lab/class2.html). Follow water measurements through a simulated hydroponic farm. Six chapters cover the farm, OSI layers, register tables, RTU framing and timing, the SUP-PH8001 reply, and Modbus TCP. Each includes four full-screen 3D steps, a local experiment and a retryable check. Open **Lesson plan & sources** for the page map. The original handouts are kept outside the public repository.

## Class 1 · Follow a reading in 3D

Open [the handbook](https://sumnoon.github.io/iot-lab/handbook.html) or choose **Read the full explanation** inside any lesson. Each of the 14 chapters now has an interactive 3D demonstration. Across 62 steps, try the highlighted action, compare the result, then choose **Next**. Use **Reset step** to repeat. **Read why** jumps to the matching text and **Show in 3D** takes you back. These examples run separately from your lab wiring and code.

Select **Full screen** above the model to focus on one part at a time. Drag to rotate, pinch or scroll to zoom, and use **Whole model** to see the surrounding system. Choose **Back** or **Next** to move the camera to another step. Press **Esc** or use **×** to return to the lesson. If browser full screen is unavailable, the walkthrough fills the page.

## Read at your own pace

[Open the 14-chapter handbook](https://sumnoon.github.io/iot-lab/handbook.html). Each lesson and trainer lab also includes **Read the full explanation** beside the demonstration. Try the worked example and predict the answer before revealing the reasoning.

## Start here

1. [Cool a room](https://sumnoon.github.io/iot-lab/class1.html). Move the temperature past 30 °C and try disconnecting the simulated Internet.
2. Use the three numbered demonstrations in each topic, then choose **Your turn**. **Key words** explains unfamiliar terms. Each quick check gives feedback.
3. [Wire an SHT31 sensor](https://sumnoon.github.io/iot-lab/class1.html#lesson-1/object-2/pin-8/manual). Drag data, clock, power and ground leads to the board. Try disconnecting one.
4. [Run a switch and LED sketch](https://sumnoon.github.io/iot-lab/class1.html#lesson-1/object-2/sketch). Click **Run**, toggle the switch and change the condition in the editor.

## Explore

The seven core lessons cover architecture, sensor inputs, actuator outputs, ESP32 and Arduino, HTTP and HTTPS, MQTT and applications. Seven optional trainer labs explore RS-485, Modbus polling, optocouplers, Ignition SCADA, data centers, proximity sensors and network paths.

Drag to orbit, scroll or pinch to zoom and click a component to isolate it. Escape hides the editor or closes an isolated model. Press C on the isolated board to reopen the editor. Scores, connections and edits last until you reload the tab.

## Scope and sources

This independent study project follows the topics in BRAC University’s ITS 506 Week 1 handout, *Core IoT Foundations*, and related trainer notes. [Page notes and technical references](https://sumnoon.github.io/iot-lab/guide.html) distinguish the handout, supplementary practice and uncertain details. The handout and its photographs are excluded. The site uses original illustrations and generated models.

The wiring model represents a particular ESP32-S3-DevKitC-1 revision. The interpreter supports the Arduino subset described in the editor’s Help. Its timing and electrical behaviour are simplified. The models are teaching aids. Check board documentation and circuit protection before working with hardware.

HTTP and MQTT examples use fictional identifiers. The site never sends readings or contacts a live IoT service. The networking lessons distinguish classroom experiments from deployments that validate server identity and protect credentials.

## Run locally

Open `index.html` with the repository files together. No build step or login is required. You can also serve the folder with a static HTTP server. GitHub Pages publishes the root of `main`.

## Testing

The browser tests use Node.js, Playwright and Chromium. In an environment with these tools already available, set `CHROME_PATH` to an installed Chrome executable or use Playwright’s configured Chromium. Run each check from the project root.

```sh
node test.cjs
node beginner-test.cjs
node reader-test.cjs
node walk-test.cjs
node walk-test.cjs --software
node screen-test.cjs
node screen-test.cjs --software
node class2-test.cjs
node class2-test.cjs --software
node home-test.cjs
node home-test.cjs --software
node plan-test.cjs
node trainer-test.cjs
node pdf-3d-test.cjs
node wiring-test.cjs
node manual-test.cjs
node sketch-test.cjs
node pin-trace-test.cjs
node pin-trace-test.cjs --software
node trace-test.cjs
```

The tests exercise the lesson offline and fail on page errors, missing resources and unexpected web requests.
