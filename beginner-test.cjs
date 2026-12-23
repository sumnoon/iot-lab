'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
function fail(e){process.exitCode=1;console.error(e)}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--disable-background-networking']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:840},offline:true,hasTouch:true});
  page.setDefaultTimeout(5000);page.on('pageerror',fail);page.on('console',m=>{if(m.type()==='error')fail(m.text())});
  page.on('requestfailed',r=>fail(r.url()));page.on('request',r=>{if(/^https?:/.test(r.url()))fail(r.url())});
  const app=pathToFileURL(path.join(__dirname,'class1.html')).href;
  const wait=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  const click=async q=>{await page.locator(q).click();await wait()},text=q=>page.locator(q).innerText();

  const range=async (q,n)=>{await page.locator(q).evaluate((e,n)=>{e.value=n;e.dispatchEvent(new Event('input',{bubbles:true}))},n);await wait()};
  const mode=(i,id='mode')=>click('#'+id+' button:nth-child('+(i+1)+')');
  const checkFit=async()=>assert.deepEqual(await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('#firstSteps,.fs-warm,.fs-loop,.fs-walk,.fs-steps,.fs-task,#fsWords,.first-code')].filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>x.id||x.className)),[]);
  const demos=[
   ['.detail .copy',[/Sense temperature/,/Process the signal/,/Store and display/]],
   ['#math',[/0.48 V/,/2.40 V/,/1.44 V/]],
   ['#result',[/25% on/,/75% on/,/de-energised/]],
   ['#state',[/off/,/on/,/off/]],
   ['#lab',[/Entry ID/,/field1.*28/s,/Deployment model/]],
   ['#delivered',[/Monitoring PC/,/Received by Cloud server$/,/Monitoring PC/]],
   ['#lab',[/above the set point/,/No fresh readings/,/starts the aerator/]],
   ['#result',[/2.0 V/,/2.5 V/,/Full-duplex/]],
   ['#result',[/Read request/,/Reply · meter 2/,/Timeout/]],
   ['#result',[/LED dark/,/Light crosses/,/supply off/]],
   ['#result',[/25 °C/,/40 °C/,/screen offline/]],
   ['#result',[/Grid supply/,/Battery bridge/,/Generator online/]],
   ['#result',[/Detected/,/Clear/,/Detected/]],
   ['#result',[/Local measurements/,/BACnet/,/Remote view unavailable/]]
  ];
  const actions=[
    ()=>mode(1),()=>range('#level',75),()=>range('#level',1),
    async()=>{await click('#run');await click('#run')},()=>click('#verified'),
    async()=>{await mode(0);for(const id of ['#sub0','#sub1'])if(await page.isChecked(id))await click(id);await click('#publish')},
    async()=>{await mode(1);await mode(1,'network');await mode(1,'eventMode')},
    ()=>mode(2),async()=>{await mode(2);await click('#step');await click('#step')},
    async()=>{await mode(1);await click('#explode')},async()=>{await mode(1);await click('#high')},
    ()=>mode(3),()=>page.selectOption('#material','2'),async()=>{await mode(0);await page.selectOption('#stm','1')}
  ];
  const step=j=>click('[data-walk="'+j+'"]');
  const preview=process.argv.includes('--preview');
  for(let g=0;g<2;g++){
   await page.goto(g?new URL('trainer.html',app).href:app);await wait();
   if(!g){
    await range('#fsTemp',29);assert.match(await text('#fsFan'),/off/);await range('#fsTemp',30);assert.match(await text('#fsFan'),/on/);
    await click('#fsLink');await range('#fsTemp',24);assert.match(await text('#fsFan'),/off/);await range('#fsTemp',34);
    assert.match(await text('#fsFan'),/on/);assert.match(await text('#fsPhone'),/offline/);await click('#fsLink');assert.match(await text('#fsPhone'),/34/);
    if(preview){await page.mouse.move(8,380);await page.screenshot({path:'beginner-preview.png'})}
   }
   for(let i=0;i<7;i++){
    const k=i+g*7;
    await click(g?'[data-lab="'+i+'"]':'[data-i="'+i+'"]');
    await page.waitForFunction(t=>document.querySelector('h1').textContent===t,['IoT architecture','Sensor inputs','Actuator outputs','ESP32 & Arduino','HTTP & HTTPS','MQTT messaging','IoT applications','RS-485 wiring','Modbus polling','Optocouplers','Ignition SCADA','Data-center automation','Proximity sensors','Network paths'][k]);
    await click('#fsTerms');assert.ok(await page.isVisible('#fsWords'));await checkFit();await click('#fsTerms');
    for(let j=0;j<3;j++){
     await step(j);assert.equal(await page.getAttribute('[data-walk="'+j+'"]','aria-pressed'),'true');
     assert.match(await text(demos[k][0]),demos[k][1][j]);assert.ok((await text('#fsExplain')).length>55)
    }
    if(preview&&k===8){await page.locator('.fs-walk').evaluate(e=>e.scrollIntoView());await page.mouse.move(8,400);await page.screenshot({path:'beginner-trainer-preview.png'})}
    await step(3);assert.equal(await page.locator('.fs-success').count(),0);await checkFit();
    if(k===1){
     await range('#level',65);assert.match(await text('.fs-task'),/toward 75/);
     assert.equal(await page.locator('.fs-success').count(),0)
    }
    await actions[k]();await wait();assert.equal(await page.locator('.fs-success').count(),1,'challenge '+k);await click('.fs-success button');
    assert.match(await text('#score'),/0 of 7/);
    await page.setViewportSize({width:320,height:750});await click('#fsTerms');await checkFit();
    if(preview&&k===0){await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'beginner-phone-preview.png'})}
    await page.setViewportSize({width:1280,height:840});
    console.log('Passed walkthrough and practice • '+await text('h1'))
   }
  }
 }finally{await browser.close()}
 if(!process.exitCode)console.log('PASS • 42 model changes, 14 challenges, mobile glossary and first experiment. No page errors or network requests.')
})().catch(fail)
