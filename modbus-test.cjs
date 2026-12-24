'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const live=process.argv.includes('--live'),preview=process.argv.includes('--preview'),soft=process.argv.includes('--software');
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:soft?['--disable-webgl']:[]});
 const base=live?'https://sumnoon.github.io/iot-lab/':pathToFileURL(__dirname+path.sep).href,errors=[];
 try{
  const p=await browser.newPage({viewport:{width:1300,height:940},offline:!live});
  p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  p.on('requestfailed',r=>errors.push(r.url()));p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  await p.route('**/*',route=>{const u=route.request().url();if(u.startsWith(base)||u.startsWith('data:'))return route.continue();errors.push(u);return route.abort()});
  p.setDefaultTimeout(7500);
  const click=s=>p.click(s),text=s=>p.innerText(s),sel=(id,v)=>p.selectOption('#'+id,v),check=async re=>assert.match(await text('#status'),re);
  const frame=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const shot=async name=>{if(preview){await p.evaluate(()=>scrollTo(0,0));await frame();await p.screenshot({path:path.join(__dirname,'practice-'+name+'.png')})}};
  const fits=async()=>assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('header,main,.control,.trace,.desk,#tools')].filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>x.className||x.tagName)),[]);
  const choose=async id=>{await sel('mission',id);await p.waitForFunction(id=>location.hash==='#'+id,id);await frame()};
  const pin=n=>'[data-pin="'+n+'"]',connect=async(a,b)=>{await click(pin(a));await click(pin(b))};
  await p.goto(base+'class2.html');await click('#c2Map');assert.equal(await p.locator('.practical a').count(),4);await p.keyboard.press('Escape');
  for(const id of ['farm','layers','registers','rtu','decode','tcp']){
   await click('#c2Menu a[href="#'+id+'"]');await p.waitForSelector('.practice-link[href="modbus.html#'+id+'"]')
  }
  await click('.practice-link');await p.waitForSelector('#back[href="class2.html#tcp"]');await click('#back');await p.waitForSelector('#mismatch');
  await click('.c2-nav .project');await p.waitForSelector('#poller');
  assert.match(p.url(),/#tester$/);assert.equal(await p.inputValue('#request'),'01 03 00 00 00 03 05 CB');
  await click('#poller');assert.match(await text('#hint'),/server/);await click('#slave');
  await sel('transport','Serial');await sel('framing','RTU');await sel('port','COM3');await click('#apply');assert.match(await text('#hint'),/COM7/);
  await sel('port','COM7');await click('#apply');await sel('baud','19200');await click('#apply');assert.match(await text('#hint'),/9600/);
  for(const [k,v] of Object.entries({baud:'9600',bits:'8',parity:'None',stops:'1',address:'1'}))await sel(k,v);
  await click('#apply');await sel('table','Coils (0x)');assert.match(await text('#hint'),/4x/);
  await sel('table','Holding Registers (4x)');await p.fill('#raw0','250');await p.fill('#raw1','6.25');await p.fill('#raw2','6');await click('#apply');assert.match(await text('#hint'),/625/);
  await p.fill('#raw1','625');await click('#apply');await check(/complete/);await shot('powerhud');
  await click('#next');await p.waitForSelector('#run');await click('#run');await check(/Missing/);
  await p.dragAndDrop(pin(0),pin(5));assert.match(await text('#message'),/rejected/);
  await p.dragAndDrop(pin(4),pin(0));await connect(1,5);
  await click(pin(2));await click(pin(7));assert.match(await text('#message'),/rejected/);
  await connect(2,6);await connect(3,7);assert.match(await text('#count'),/4 \/ 4/);
  await click('#undo');await click('#run');await check(/Missing 16/);await connect(3,7);
  await click('#continueWire');await connect(0,4);await connect(1,5);await click('#continueWire');
  await click('#run');await check(/complete/);await shot('connection');
  assert.match(await text('#serial'),/Water C: 25.0\s+pH: 6.25\s+mV: 0.6/);
  const initial=await p.inputValue('#code');assert.match(initial,/void setup/);
  assert.equal(require('fs').readFileSync(path.join(__dirname,'HydroponicReader','HydroponicReader.ino'),'utf8').replace(/\r\n/g,'\n').trim(),initial);
  for(let n=0;n<5;n++){await click('#later');assert.ok(await p.evaluate(()=>document.querySelector('#code').selectionEnd>document.querySelector('#code').selectionStart))}
  await click('#repeat');await click('#predict .choices button');assert.match(await text('#result'),/Try again/);await click('#predict .choices button:nth-child(2)');assert.match(await text('#result'),/Correct/);await p.waitForFunction(()=>document.querySelector('#serial').textContent.includes('pH: 7.00'));await click('#repeat');
  assert.match(await text('#response'),/01 03 06 00 FA 02 BC 00 06 B9 3F/);
  for(const [target,value,expect] of [['node.begin(1','node.begin(2',/device 1/],['9600','19200',/9600/],['16, 17','17, 16',/RX 16/],['(0, 3)','(0, 1)',/Buffer/],['limitC = 24.0;','limitC = 24.0',/Line/]]){
   await p.fill('#code',initial.replace(target,value));await click('#run');await check(expect)
  }
  await p.fill('#code',initial.replace('100.0','10.0'));await click('#run');assert.match(await text('#serial'),/pH: 70.00/);
  await click('#restore');await click('#fault');await click('#run');await check(/CRC failed/);assert.match(await text('#serial'),/failed, code 227/);
  await click('#fault');await click('#run');
  const download=p.waitForEvent('download');await click('#download');const file=await download;assert.equal(file.suggestedFilename(),'HydroponicReader.ino');
  assert.equal(require('fs').readFileSync(await file.path(),'utf8').trim(),initial);
  if(preview){await p.fill('#ph','625');await click('#run');await click('#later');await click('#later');await click('#later');await p.locator('#editor').evaluate(el=>el.scrollIntoView());await frame();await p.screenshot({path:path.join(__dirname,'practice-sketch.png')})}
  await click('#focus');assert.ok(await p.isVisible('#scene.full'));await click('#zoomIn');await click('#home');await p.keyboard.press('Escape');
  await click('#next');await frame();await click('#run');await check(/Pump on/);
  const source=await p.inputValue('#code');await p.fill('#code',source.replace('24','28'));await click('#run');await check(/Pump off.*complete/);
  await p.fill('#code','invalid');await click('#run');await check(/ModbusMaster/);await click('#restore');await click('#next');await frame();
  await click('#run');await check(/TCP ID matched.*Flow confirmed/);await click('#block');await click('#run');await check(/no flow/);await shot('farm');
  await click('#block');await click('#run');await check(/complete/);
  console.log('All four trainer activities, wire feedback, RTU examples, interpreted rules, blocked flow and recovery verified.');
  await choose('farm');await click('#send');await click('#block');await click('#send');await check(/complete/);
  await choose('layers');await click('#send');await sel('mode','tcp');await click('#send');await check(/complete/);
  await choose('registers');await sel('offset','3');await click('#send');await check(/offsets/);assert.match(await text('#response'),/83 02/);
  await sel('offset','1');await click('#send');await check(/complete/);
  await choose('rtu');await sel('unit','2');await click('#send');await check(/device 1/);await sel('unit','1');await sel('rate','19200');await click('#send');await check(/9600/);
  await sel('rate','9600');await p.fill('#request','01 03 00 00 00 03 00 00');await click('#send');await check(/Request CRC/);
  await click('#build');await click('#fault');await click('#send');await check(/CRC failed/);await click('#fault');await click('#send');await check(/complete/);
  await choose('decode');await p.fill('#ph','625');await click('#send');await check(/complete/);
  await choose('tcp');await click('#fault');await click('#send');await check(/transaction ID/);await click('#fault');await click('#send');await check(/complete/);
  assert.match(await text('#response'),/00 11 00 00 00 09 01 03 06/);
  for(const width of [960,768,390,320]){
   await p.setViewportSize({width,height:844});await choose('tester');await click('#slave');await fits();await choose('esp32');await frame();await fits();
   for(let n=0;n<4;n++)await connect(n,n+4);
   assert.match(await text('#count'),/4 \/ 4/);await click('#pair');await connect(0,4);await connect(1,5);await click('#run');await check(/complete/);
   if(width===390)await shot('phone');
   await choose('project');await fits();await click('#run');await fits();
  }
  assert.deepEqual(errors,[]);console.log('PASS · Six practice lessons, fault handling, 320px–1300px layouts and no uncaught page errors or unexpected requests.')
 }catch(e){console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
