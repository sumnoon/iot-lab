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

  const url=file=>new URL(file,app).href;
  const fits=async()=>assert.equal(await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('.plan,#planDialog,#plTopic,header')].every(e=>e.scrollWidth<=e.clientWidth+1)),true);
  await page.goto(url('plan.html'));await wait();
  if(process.argv.includes('--preview'))await page.screenshot({path:'plan-preview.png',fullPage:true});
  const routes=[];
  for(let g=0;g<2;g++){
   await click('[data-set="'+g+'"]');
   for(let i=0;i<7;i++){
    await click('[data-unit="'+i+'"]');await fits();
    assert.equal(await page.locator('#plTopic li').count(),3);
    await click('.pl-reveal summary');assert.ok(await page.isVisible('.pl-reveal p'));
    const route=await page.getAttribute('.pl-go','href');
    routes.push([route,await text('#plTopic h2')]);
    assert.equal(page.url().split('#')[1],route.split('#')[1])
   }
  }
  assert.equal(new Set(routes.map(r=>r[0])).size,14);
  await click('[data-related] >> nth=0');assert.match(await text('.pl-origin'),/PDF lesson/);
  for(const width of [920,801,768,390,320]){
   await page.setViewportSize({width,height:780});await fits();
   if(width<=800){await page.selectOption('#plSelect','3');await fits();assert.equal(await page.locator('.pl-extra a').count(),2)}
  }
  await page.setViewportSize({width:1250,height:830});
  for(const [route,name] of routes){
   await page.goto(url(route));await page.reload();await wait();assert.equal(await text('h1'),name);
   await click('#planLink');assert.equal(await text('#plTopic h2'),name);
   await click('.pl-go');assert.ok(!await page.isVisible('#planDialog'))
  }
  console.log('Verified all 14 routes, topic actions, review answers, related practice and responsive plan');
  for(const g of [0,1]){
   await page.goto(url(g?'trainer.html':'class1.html'));await page.reload();await wait();
   await click(g?'[data-answer="2"]':'[data-choice="1"]');
   await click('#planLink');assert.match(await text('#plScore'),/1 of 7/);
   assert.equal(await page.locator('[aria-label=Passed]').count()>=1,true);
   await click('[data-unit="2"]');await click('.pl-go');await wait();
   assert.equal(await text('h1'),routes[g*7+2][1]);assert.equal(await text('#score'),'1 of 7');
   for(const width of [1280,970,768,550,390,320]){
    await page.setViewportSize({width,height:810});await wait();await fits();
    await click('#planLink');await fits();assert.equal(await text('#plTopic h2'),routes[g*7+2][1]);await page.keyboard.press('Escape');await wait();
   }
   await page.setViewportSize({width:1280,height:840})
  }
  await page.goto(app+'#lesson-2');await wait();
  await page.locator('#level').evaluate(e=>{e.value=73;e.dispatchEvent(new Event('input'))});
  await click('#planLink');await click('.pl-go');assert.equal(await page.inputValue('#level'),'73');
  console.log('Verified PDF and trainer progress, resume with live input, modal Escape and headers through 320 px');
 }finally{await browser.close()}
 if(!process.exitCode)console.log('PASS • No page errors, console errors, failed resources or network requests')
})().catch(fail)
