'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const fail=e=>{console.error(e);process.exitCode=1};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--disable-background-networking']});
 try{
  const page=await browser.newPage({viewport:{width:1240,height:880},offline:true});
  page.setDefaultTimeout(5000);
  page.on('pageerror',fail);page.on('console',m=>{if(m.type()==='error')fail(m.text())});
  page.on('requestfailed',r=>fail(r.url()));page.on('request',r=>{if(/^https?:/.test(r.url()))fail(r.url())});
  const base=pathToFileURL(path.join(__dirname,'class1.html')).href;
  const url=file=>new URL(file,base).href;
  const click=async sel=>page.locator(sel).click();
  const ids=['architecture','sensors','actuators','arduino','http','mqtt','applications','rs485','modbus','opto','ignition','datacenter','proximity','network'];
  const fits=async()=>assert.deepEqual(await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('.study-work,.study-text,.study-tools,.inline-study,.study-flow')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.className)),[]);
  await page.goto(url('handbook.html'));
  for(let i=0;i<ids.length;i++){
   await click('#studyMenu a[href="#'+ids[i]+'"]');
   await page.waitForFunction(id=>location.hash==='#'+id&&document.querySelector('#studyMenu [aria-current]').hash===location.hash,ids[i]);
   assert.ok((await page.innerText('.study-text')).split(/\s+/).length>210);
   assert.equal(await page.locator('tbody tr').count()>=3,true);
   assert.ok(await page.locator('.study-flow span').count()>=4);
   assert.equal(await page.getAttribute('.study-tail .primary','href'),i<7?'class1.html#lesson-'+(i+1):'trainer.html#'+ids[i]);
   assert.ok(!await page.isVisible('#studyReason'));await click('.show-reason');assert.ok(await page.isVisible('#studyReason'));
   await fits();
   if(i===1&&process.argv.includes('--preview')){
    await page.evaluate(()=>window.scrollTo(0,0));await page.mouse.move(30,400);
    await page.screenshot({path:path.join(__dirname,'reader-preview.png')})
   }
  }
  for(const width of [320,390,768]){
   await page.setViewportSize({width,height:780});
   for(const id of ids){
    await page.selectOption('#studySelect',id);
    await page.waitForFunction(id=>document.querySelector('#studyMenu [aria-current]').hash==='#'+id,id);
    await fits()
   }
  }
  console.log('All 14 chapters, examples, answers, model links and phone layouts verified');
  for(let g=0;g<2;g++){
   await page.goto(url(g?'trainer.html':'class1.html'));
   for(let j=0;j<7;j++){
    const i=j+7*g;
    await click((g?'[data-lab="':'[data-i="')+j+'"]');
    await page.waitForFunction(id=>document.querySelector('.study-tools a')?.hash==='#'+id,ids[i]);
    await click('[data-walk="1"]');
    const before=await page.innerText('#fsExplain');
    await click('.open-reading');await fits();await click('.show-reason');assert.ok(await page.isVisible('#studyReason'));
    await click('.close-reading');assert.ok(!await page.isVisible('#studyBody'));assert.equal(before,await page.innerText('#fsExplain'));
    await click('.open-reading');await click('[data-walk="2"]');assert.ok(!await page.isVisible('#studyBody'));
   }
  }
  await page.goto(url('plan.html#lesson-3'));assert.equal(await page.getAttribute('.pl-next a','href'),'handbook.html#actuators');
  await page.goto(url('guide.html'));assert.equal(await page.locator('#matrix tr[id^=page-]').count(),19);
  console.log('All inline chapter links and state retention verified')
 }finally{await browser.close()}
 if(!process.exitCode)console.log('PASS • No page errors or external requests')
})().catch(fail)
