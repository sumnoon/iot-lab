'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
function fail(e){process.exitCode=1;console.error(e)}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--disable-background-networking']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:840},offline:true,hasTouch:true});
  page.setDefaultTimeout(5000);page.on('pageerror',fail);page.on('console',m=>{if(m.type()==='error')fail(m.text())});
  page.on('requestfailed',r=>fail(r.url()));page.on('request',r=>{if(/^https?:/.test(r.url()))fail(r.url())});
  const app=pathToFileURL(path.join(__dirname,'class1.html')).href+'#lesson-1/object-2/pin-';
  const wait=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  const click=async q=>{await page.locator(q).click();await wait()},text=q=>page.locator(q).innerText();
  const pin=i=>'[data-header="'+i+'"]',port=(n,slot=0)=>'[data-port="'+slot+'-'+n+'"]';
  const point=async selector=>{
   const box=await page.locator(selector).boundingBox();
   assert.ok(box,selector);return [box.x+box.width/2,box.y+box.height/2]
  };
  async function drag(a,b,pattern,preview=false){
   const from=await point(a),to=await point(b);
   await page.mouse.move(...from);await page.mouse.down();
   await page.mouse.move(...to,{steps:6});await wait();
   assert.equal(await page.locator('.wiring-now #wireGuides path[stroke-width="4"]').count(),1);
   if(preview&&process.argv.includes('--preview'))await page.locator('#objectOnly').screenshot({path:'manual-preview.png'});
   await page.mouse.up();await wait();assert.match(await text('#wireNotice'),pattern);
  }
  const tap=async q=>{await page.touchscreen.tap(...await point(q));await wait()};
  const start=async n=>{await page.goto(app+n);await page.reload();await wait()};

  const board=page.locator('#objectOnly canvas'),source=()=>page.inputValue('#skCode');
  const pinSelect=async id=>{await page.selectOption('#pinID',String(id));await wait()};
  const input=async (k,v)=>{await page.locator('#skInputs input').nth(k).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},v);await wait()};
  const edit=async v=>{await page.fill('#skCode',v);await wait()};
  const run=async()=>{await click('#skRun');assert.match(await text('#skInfo'),/Running/)};
  const see=async pattern=>{await page.waitForFunction(r=>new RegExp(r).test(document.querySelector('#skSerial').textContent),pattern.source)};
  const add=async(id,key)=>{await pinSelect(id);await page.selectOption('#pinDevice',key);await click('#wireAdd')};
  await page.goto(app.replace('pin-','sketch'));await wait();
  assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),'dark');
  assert.match(await source(),/ledPin = 4/);assert.match(await source(),/switchPin = 1/);
  assert.equal(await page.locator('#skPaint span').first().evaluate(e=>getComputedStyle(e).display),'inline');
  await run();await see(/Switch 0/);await page.mouse.move(80,350);
  if(process.argv.includes('--preview')){await page.waitForTimeout(1900);await page.locator('#objectOnly').screenshot({path:'sketch-preview.png'})}
  const lit=await board.screenshot();
  await click('#skInputs button');await see(/Switch 1/);await wait();assert.ok(!lit.equals(await board.screenshot()));
  await click('#skClose');await tap(pin(3));assert.match(await text('#liveIO'),/off/);
  await click('#editCode');const changed=(await source()).replace('== LOW','== HIGH').replace('delay(500)','delay(120)');
  await edit(changed);await run();await wait();await click('#skClose');await tap(pin(3));assert.match(await text('#liveIO'),/lit/);
  await click('#editCode');await drag(port('LED+'),pin(4),/Sketch updated/);
  assert.match(await source(),/ledPin = 5/);assert.match(await source(),/== HIGH/);
  assert.match(await text('#skRun'),/Run/);await run();
  await tap(port('GND'));assert.ok(await page.isDisabled('#skRun'));assert.match(await source(),/needs GND/);
  await drag(port('GND'),pin(21),/ready/);assert.match(await source(),/delay\(120\)/);
  await run();await page.keyboard.press('Escape');await wait();assert.ok(!await page.isVisible('#sketchPanel'));
  await board.press('c');await wait();assert.match(await text('#skInfo'),/Running/);
  await click('#skRun');await edit('void setup() {}\nvoid loop() { unsupported(); }');await click('#skRun');
  assert.match(await text('#skInfo'),/Line 2 .*Unsupported/);
  await edit('void setup() { pinMode(13, OUTPUT); }\nvoid loop() {}');await click('#skRun');
  assert.match(await text('#skInfo'),/GPIO 13/);
  await click('#skReset');assert.match(await source(),/ledPin = 5/);await click('#skUndo');assert.match(await source(),/13/);await click('#skReset');
  console.log('Verified 3D LED, live switch, pin remap, edited logic, stop on unplug, error lines, restore and hidden running');
  await start(8);await click('#wireAdd');await add(3,'fan');await add(4,'adc');await add(5,'valve');
  await click('#editCode');const base=await source();await run();await see(/Temp C 26/);await see(/ADC 1861/);
  await edit(base.replace('analogWrite(fanPin, 153);','analogWrite(fanPin, map(analogRead(analogPin), 0, 4095, 0, 255));').replace('digitalWrite(valvePin, LOW);','digitalWrite(valvePin, sht.readTemperature() > 30 ? HIGH : LOW);'));
  await run();await input(0,36);await input(1,75);await input(2,100);await see(/RH % 75/);await see(/ADC 3723/);await wait();
  await click('#skClose');await tap(pin(5));assert.match(await text('#liveIO'),/open/);
  await pinSelect(3);assert.match(await text('#liveIO'),/91%/);
  await click('#editCode');await input(0,21);await input(2,0);await see(/Temp C 21/);await wait();
  await click('#skClose');await tap(pin(5));assert.match(await text('#liveIO'),/closed/);
  await pinSelect(3);assert.match(await text('#liveIO'),/0%/);
  await click('#editCode');await click('#skRun');
  console.log('Verified simulated I²C, ADC, PWM fan and valve from live inputs');
  for(const [width,height] of [[1024,760],[768,920],[390,805],[320,660],[680,360]]){
   await page.setViewportSize({width,height});await wait();
   assert.ok(await page.locator('#sketchPanel').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'editor width '+width);
   assert.ok(await page.isVisible('#skRun'));assert.ok(await board.isVisible())
  }
  await page.setViewportSize({width:1150,height:800});
  await start(4);await click('#wireAdd');await click('#editCode');
  await edit((await source()).replaceAll('delay(500);','delay(160);').replace('digitalWrite(ledPin, HIGH);','Serial.println(millis()); digitalWrite(ledPin, HIGH);'));
  await page.locator('#skCode').press('Control+Enter');await see(/\d+\s+\d+/);
  await click('#skRun');const message=await text('#skSerial');await page.waitForTimeout(450);
  assert.equal(await text('#skSerial'),message);
  console.log('Verified responsive layout, timed loop, keyboard run and stop');
 }finally{await browser.close()}
 if(!process.exitCode)console.log('PASS • No page errors, console errors, failed resources or network traffic')
})().catch(fail)
