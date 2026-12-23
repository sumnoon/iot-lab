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
  await click('.c2-nav .project');await p.waitForSelector('[data-pin]');
  assert.match(p.url(),/#tester$/);assert.equal(await p.inputValue('#request'),'01 03 00 00 00 03 05 CB');
  await click('#send');assert.match(await text('#response'),/01 03 06 00 FA 02 BC 00 06 B9 3F/);await check(/6.25/);
  await p.fill('#ph','625');await click('#send');await check(/complete/);assert.match(await text('#dashboard'),/6.25/);
  await click('#next');await p.waitForSelector('#run');await click('#run');await check(/Missing/);
  await p.dragAndDrop(pin(0),pin(5));assert.match(await text('#message'),/rejected/);
  await p.dragAndDrop(pin(4),pin(0));await connect(1,5);
  await click(pin(2));await click(pin(7));assert.match(await text('#message'),/rejected/);
  await connect(2,6);await connect(3,7);assert.match(await text('#count'),/4 \/ 4/);
  await click('#undo');await click('#run');await check(/Missing B/);await connect(3,7);
  await click('#run');await check(/complete/);await shot('wiring');
  await click('#focus');assert.ok(await p.isVisible('#scene.full'));await click('#zoomIn');await click('#home');await p.keyboard.press('Escape');
  await click('#next');await frame();await click('#run');await check(/Pump on/);
  const source=await p.inputValue('#code');await p.fill('#code',source.replace('24','28'));await click('#run');await check(/Pump off.*complete/);
  await p.fill('#code','invalid');await click('#run');await check(/Line 1/);await click('#restore');await click('#next');await frame();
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
   await p.setViewportSize({width,height:844});await choose('esp32');await frame();await fits();
   for(let n=0;n<4;n++)await connect(n,n+4);
   assert.match(await text('#count'),/4 \/ 4/);await click('#run');await check(/complete/);
   if(width===390)await shot('phone');
   await choose('project');await fits();await click('#run');await fits();
  }
  assert.deepEqual(errors,[]);console.log('PASS · Six practice lessons, fault handling, 320px–1300px layouts and no uncaught page errors or unexpected requests.')
 }catch(e){console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
