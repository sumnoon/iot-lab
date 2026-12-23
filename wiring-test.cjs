'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const failures=[];
function fail(e){failures.push(String(e));process.exitCode=1;console.error(e)}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--disable-background-networking']});
 try{
  const page=await browser.newPage({viewport:{width:1390,height:950},offline:true});
  page.setDefaultTimeout(5000);page.on('pageerror',fail);page.on('console',m=>{if(m.type()==='error')fail(m.text())});
  page.on('requestfailed',r=>fail(r.url()));page.on('request',r=>{if(/^https?:/.test(r.url()))fail(r.url())});
  const app=pathToFileURL(path.join(__dirname,'class1.html')).href;
  const wait=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  const click=async q=>{await page.locator(q).click();await wait()},text=q=>page.locator(q).innerText();
  const pick=async (q,n)=>{await page.selectOption(q,String(n));await wait()};
  const pin=async n=>{await pick('#pinID',n);assert.equal(await page.inputValue('#pinID'),String(n))};
  const range=async (q,n)=>{await page.locator(q).evaluate((e,n)=>{e.value=n;e.dispatchEvent(new Event('input',{bubbles:true}))},n);await wait()};
  const close=async()=>{await page.keyboard.press('Escape');await wait()};
  async function fits(){
   const errors=await page.evaluate(()=>[...document.querySelectorAll('#pinPanel,#objectOnly,#pinPanel select,#pinPanel button,#pinPanel label')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.id||e.tagName));
   assert.deepEqual(errors,[])
  }
  await page.goto(app+'#lesson-1/object-2/pin-4');await wait();
  assert.equal(await page.inputValue('#pinID'),'3');assert.equal(await page.locator('#pinID option').count(),44);
  const actual=await page.locator('#pinID option').allTextContents();
  const header=['3.3 V','3.3 V','RST / EN',4,5,6,7,15,16,17,18,8,3,46,9,10,11,12,13,14,'5 V','Ground','Ground',43,44,1,2,42,41,40,39,38,37,36,35,0,45,48,47,21,20,19,'Ground','Ground'];
  for(let i=0;i<44;i++){
   const expected=(typeof header[i]==='number'?'GPIO ':'')+header[i]+' · J'+(i<22?'1':'3')+' · '+(i%22+1);
   assert.equal(actual[i],expected);
  }
  async function hit(i){
   await pin(i);const r=await page.locator('#pinMark').boundingBox();
   const other=i===3?5:3;await pin(other);
   await page.mouse.click(r.x+r.width/2,r.y+r.height/2);await wait();
   assert.equal(await page.inputValue('#pinID'),String(i),'Expected pin '+actual[i]);assert.ok((await text('#pinPanel p:nth-of-type(2)')).length>20)
  }
  for(let i=0;i<44;i++)await hit(i);
  console.log('44 front contacts selected by pointer and matched to the header table');
  await range('#objectOnly .azimuth',183);
  for(let j=0;j<17;j++)await page.locator('#objectOnly canvas').press('ArrowDown');
  await wait();for(let i of [0,3,15,21,22,33,41,43])await hit(i);
  console.log('Reverse-side contacts verified');
  await page.locator('#objectOnly canvas').press('Home');await wait();
  for(let i of [0,2,12,13,20,21,23,31,32,33,34,35,36,40,41]){
   await pin(i);assert.equal(await page.locator('#wireAdd').count(),0);assert.ok(await page.isVisible('.wire-warn'))
  }
  await pin(7);await pick('#pinDevice','adc');assert.ok(await page.isDisabled('#wireAdd'));
  await pin(3);await pick('#pinDevice','led');await click('#wireAdd');assert.match(await text('#liveIO'),/lit/);
  await click('#switchIO');assert.match(await text('#liveIO'),/off/);await click('#switchIO');
  await pin(11);await pick('#pinDevice','sht');assert.equal(await page.inputValue('#clockPin'),'14');
  assert.equal(await page.locator('#clockPin option[value="3"],#clockPin option[value="11"]').count(),0);
  await click('#wireAdd');await range('[data-adjust=val]',32);await range('[data-adjust=hum]',73);assert.match(await text('#liveIO'),/32 °C · 73%/);
  await pin(14);assert.match(await text('.wire-list'),/SDA · GPIO 8.*SCL · GPIO 9/s);
  await pin(25);await pick('#pinDevice','fan');await click('#wireAdd');await range('[data-adjust=val]',82);assert.match(await text('#liveIO'),/82%/);
  await fits();
  // In the reset three-device layout the LED is in the upper-left socket.
  await page.mouse.click(190,288);await wait();assert.equal(await page.inputValue('#pinID'),'3');
  await page.mouse.click(190,288);await wait();assert.match(await text('#liveIO'),/off/);
  await page.mouse.click(190,288);await wait();assert.match(await text('#liveIO'),/lit/);
  await pin(25);await page.mouse.move(40,450);
  if(process.argv.includes('--preview')){await page.waitForTimeout(2200);await page.locator('#objectOnly').screenshot({path:path.join(__dirname,'wiring-preview.png')})}
  await pin(4);await pick('#pinDevice','adc');await click('#wireAdd');await range('[data-adjust=val]',100);assert.match(await text('#liveIO'),/3.00 V/);
  await pin(5);assert.ok(await page.isDisabled('#wireAdd'));assert.match(await text('.wire-warn'),/four/);
  await pin(14);await click('#removeOne');await pin(11);assert.ok(await page.isVisible('#wireAdd'));
  await pick('#pinDevice','valve');await click('#wireAdd');assert.match(await text('#liveIO'),/closed/);
  await click('#switchIO');assert.match(await text('#liveIO'),/open/);await click('#switchIO');assert.match(await text('#liveIO'),/closed/);
  await click('#removeOne');await pick('#pinDevice','switch');await click('#wireAdd');await click('#switchIO');assert.match(await text('#liveIO'),/LOW/);
  await close();assert.ok(!await page.isVisible('#pinPanel'));assert.ok(await page.isVisible('#objectOnly'));
  const stage=page.locator('#objectOnly canvas');
  await stage.press('e');await wait();assert.equal(await page.getAttribute('#objectOnly [data-cam=expand]','aria-pressed'),'true');
  await stage.press('e');await wait();await stage.press('i');await wait();assert.equal(await page.locator('.wire-chips button').count(),4);
  await close();await close();
  await click('[data-i="3"]');await click('#wirePins');assert.equal(await page.locator('.wire-chips button').count(),4);
  console.log('Verified six device types, conflicts, pin reservations, multi-device wiring and session state');
  for(let width of [1024,768,390,320]){await page.setViewportSize({width,height:812});await pin(11);await fits();await pin(3);await fits()}
  await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(key,...args){return key==='webgl2'?null:get.call(this,key,...args)}});
  await page.goto(app);await page.reload();await wait();await click('#wirePins');assert.ok(await page.isVisible('#wireAdd'));await click('#wireAdd');assert.match(await text('#liveIO'),/lit/);
  console.log('Mobile layout and rendering without WebGL verified')
 }finally{await browser.close()}
 assert.deepEqual(failures,[]);console.log('PASS • No page errors, failed resources or network requests')
})().catch(fail)
