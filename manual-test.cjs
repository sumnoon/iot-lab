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
  const start=async n=>{await page.goto(app+n+'/manual');await page.reload();await wait()};
  await start(8);
  assert.equal(await page.locator('[data-port]').count(),4);
  assert.ok(!await page.isVisible('#pinPanel'));
  await drag(port('SDA'),pin(14),/swapped/);await drag(pin(20),port('3V3'),/5 V/);
  await drag(port('GND'),pin(0),/Reversed/);await drag(pin(21),pin(1),/short/);
  await drag(port('SCL'),port('SDA'),/ESP32 pin/);
  await drag(port('SDA'),pin(34),/reserved/);await drag(port('SCL'),pin(4),/Sketch updated/);
  await drag(port('SCL'),pin(14),/Sketch updated/);await tap(port('SCL'));
  await drag(pin(0),port('3V3'),/Still needed/);
  await drag(port('GND'),pin(21),/Still needed/);
  // Click the 3D return wire at the midpoint of its arch, away from both sockets.
  const [gx,gy]=await point(port('GND')),[hx,hy]=await point(pin(21)),[rx]=await point(pin(43));
  const scale=(rx-hx)/(2*1.244*Math.cos(7*Math.PI/180));
  await page.mouse.click((gx+hx)/2,(gy+hy)/2-.75*(.79+3*.163)*Math.cos(67*Math.PI/180)*scale);
  await wait();assert.match(await text('#wireNotice'),/GND removed/);
  await drag(port('GND'),pin(21),/Still needed/);
  await drag(port('SDA'),pin(11),/Still needed/,true);
  await tap(pin(11));assert.equal(await page.locator('#liveIO').count(),0);
  assert.match(await text('#wireEditor summary'),/3 of 4/);
  await page.keyboard.press('Escape');await wait();
  await drag(pin(14),port('SCL'),/ready/);
  await drag(port('GND'),pin(43),/ready/);
  await drag(port('GND'),pin(3),/cannot serve/);
  await tap(pin(14));assert.match(await text('#liveIO'),/26 °C/);
  await click('#wireEditor summary');assert.equal(await page.inputValue('[data-lead="3"]'),'43');
  await page.selectOption('[data-lead="1"]','');await wait();assert.equal(await page.locator('#liveIO').count(),0);
  await page.selectOption('[data-lead="1"]','11');await wait();assert.match(await text('#wireNotice'),/swapped/);
  assert.equal(await page.inputValue('[data-lead="1"]'),'');
  await page.selectOption('[data-lead="1"]','14');await wait();assert.match(await text('#liveIO'),/26 °C/);
  await click('#hidePin');
  await tap(port('SCL'));assert.match(await text('#wireNotice'),/removed/);
  await tap(port('SCL'));await tap(pin(14));assert.match(await text('#wireNotice'),/ready/);
  console.log('Verified manual power, return, I²C, reverse drag, lead removal, re-routing and error recovery');
  await tap(pin(3));await click('#wireManual');
  await drag(port('LED+',2),pin(11),/another device/);
  await drag(port('LED+',2),pin(3),/GND/);
  await drag(pin(21),port('GND',2),/lit/);
  await tap(pin(3));await click('#switchIO');assert.match(await text('#liveIO'),/off/);
  await click('#hidePin');
  const canvas=page.locator('#objectOnly canvas');
  await canvas.press('ArrowRight');await wait();await tap(port('GND',2));
  await drag(port('GND',2),pin(42),/off/);
  await page.mouse.move(...await point(port('GND',2)));await page.mouse.down();await page.mouse.move(620,410);
  await page.keyboard.press('Escape');await page.mouse.up();await wait();assert.ok(await canvas.isVisible());
  await tap(pin(3));assert.match(await text('#liveIO'),/off/);
  console.log('Verified shared return, signal conflicts, rotated wiring, interrupted drag and output state');
  for(const [device,term,live] of [['switch','SW',/HIGH/],['adc','OUT',/1.50 V/],['fan','PWM',/60%/],['valve','IN',/closed/]]){
   await page.goto(app+4);await page.reload();await wait();await page.selectOption('#pinDevice',device);await click('#wireManual');
   if(device==='adc'){await drag(port(term),pin(7),/ADC1/);await drag(port('3V3'),pin(1),/Still needed/)}
   await drag(pin(3),port(term),/Still needed/);await drag(port('GND'),pin(22),live);
  }
  await page.setViewportSize({width:360,height:760});await start(8);
  for(const [name,i] of [['SDA',11],['SCL',14],['3V3',1],['GND',42]]){await tap(port(name));await tap(pin(i))}
  assert.match(await text('#wireNotice'),/ready/);
  await tap(pin(11));assert.match(await text('#liveIO'),/26 °C/);
  await page.keyboard.press('Escape');await wait();
  const touch=await page.context().newCDPSession(page);
  const [sx,sy]=await point(port('GND')),[ex,ey]=await point(pin(21));
  const send=(type,x,y)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  await send('touchStart',sx,sy);await send('touchMove',(sx+ex)/2,(sy+ey)/2);await send('touchMove',ex,ey);await send('touchEnd');await wait();
  assert.match(await text('#wireNotice'),/ready/);
  await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(key,...args){return key==='webgl2'?null:get.call(this,key,...args)}});
  await start(4);await drag(pin(3),port('LED+'),/GND/);await drag(port('GND'),pin(21),/lit/);
  console.log('Verified all six modules, touch controls and manual wiring without WebGL');
 }finally{await browser.close()}
 if(!process.exitCode)console.log('PASS • No uncaught exceptions, console errors, failed resources or network requests')
})().catch(fail)
