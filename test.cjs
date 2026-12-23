const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const {chromium}=require('playwright');
const failures=[];
const fail=e=>{failures.push(String(e));process.exitCode=1;console.error(e)};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--disable-background-networking','--no-first-run']});
 try{
 const ctx=await browser.newContext({viewport:{width:1440,height:990},offline:true});
 ctx.on('page',p=>{
   p.on('pageerror',fail);
   p.on('console',m=>{if(m.type()==='error')fail(m.text())});
 });
 ctx.on('request',r=>{if(/^https?:/.test(r.url()))fail('Unexpected request: '+r.url())});
 ctx.on('requestfailed',r=>fail('Failed resource '+r.url()));
 const page=await ctx.newPage();
 page.setDefaultTimeout(4000);
 const app=pathToFileURL(path.join(__dirname,'class1.html')).href;
 const click=s=>page.locator(s).first().click(), txt=s=>page.locator(s).first().innerText();
 const go=i=>click('nav button:nth-child('+(i+1)+')');
 const mode=(i,selector='#mode')=>click(selector+' button:nth-child('+(i+1)+')');
 async function level(n,s='#level'){await page.locator(s).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},n)}
 async function fits(){
  const result=await page.evaluate(async()=>{
   await Promise.all(Array.from(document.images,im=>im.decode()));
   return [document.documentElement.scrollWidth-innerWidth,...Array.from(document.querySelectorAll('.lab,.quiz,.warning,details,main,table,.route,.stage,pre')).map(e=>e.scrollWidth-e.clientWidth)]
  });assert.ok(result.every(n=>n<3),'Overflow: '+result)
 }
 await page.goto(app);
 if(process.argv.includes('--verify-error-handler')){
   await page.evaluate(()=>{setTimeout(()=>{throw new Error('Intentional failure to verify pageerror handling')},0)});
   await page.waitForTimeout(150);assert.ok(failures.some(e=>e.includes('Intentional failure')));return
 }
 assert.equal(await page.locator('nav button').count(),7);
 await fits();
 if(process.argv.includes('--preview'))await page.screenshot({path:path.join(__dirname,'preview.png'),fullPage:true});
 await mode(1);assert.equal(await page.locator('.device').count(),3);
 await click('.device:nth-of-type(2)');assert.match(await txt('.copy'),/Wi-Fi/);
 await mode(0);await click('#play');assert.match(await txt('#play'),/Pause/);
 await page.waitForFunction(()=>document.querySelector('.copy').textContent.includes('Process the signal'));
 await click('#play');await click('#view');
 for(const model of ['board','sensor','gateway','cloud']){
  await page.selectOption('#model',model);
  for(let i=0;i<24;i++){
   await level(i,'#angle');await page.locator('#spin').evaluate(e=>e.decode());
   assert.ok((await page.locator('#spin').getAttribute('src')).endsWith(model+i+'.png'))
  }
 }
 await click('#cw');assert.equal(await page.inputValue('#angle'),'0');await page.keyboard.press('Escape');
 console.log('Verified both routes and 96 model views');
 await go(1);assert.match(await txt('#signal'),/1.44/);
 for(let [v,t] of [[0,'0.48'],[100,'2.40']]){await level(v);assert.ok((await txt('#signal')).includes(t))}
 await mode(1);await level(100);assert.match(await txt('#signal'),/10.0 V/);
 await mode(2);await level(0);assert.match(await txt('#signal'),/LOW/);
 await mode(3);await level(9);assert.match(await txt('#math'),/9 Hz/);
 await mode(4);for(let i of [1,2]){await click('#poll'+i);assert.ok(await page.isDisabled('#poll'+(3-i)));await page.waitForFunction(()=>document.querySelector('#log').textContent.includes('Bus free'));assert.match(await txt('#log'),new RegExp('Meter '+i))}
 await go(2);
 for(let [i,v,t] of [[0,65,'65% on'],[1,0,'de-energised'],[2,40,'4.0 V'],[3,50,'12.00 mA'],[4,0,'Stopped']]){await mode(i);await level(v);assert.ok((await txt('#result')).includes(t))}
 await go(3);assert.match(await txt('.warning'),/ledPin = 13/);assert.match(await txt('#code'),/ledPin = 4/);
 for(let expected of ['pinMode','HIGH','delay','LOW','delay','HIGH']){await click('#step');assert.ok((await txt('.lit')).includes(expected))}
 await click('#run');await page.waitForTimeout(550);await click('#run');await click('#reset');assert.match(await txt('#state'),/off/);
 console.log('Verified conversions, serial polling, actuator outputs and Arduino steps');
 await go(4);await level(36.2,'#param');await click('#send');assert.match(await txt('#response'),/Entry ID\s+3/);
 await mode(1);await page.selectOption('#param','2');await click('#send');assert.match(await txt('#response'),/25.*36.2/);
 await go(5);await click('#sub1');await click('#publish');assert.doesNotMatch(await txt('#delivered'),/PC/);
 await mode(1);await click('#publish');assert.match(await txt('#delivered'),/PC/);
 await mode(0);await click('#sub0');await click('#publish');assert.match(await txt('#delivered'),/No matching/);
 await click('summary');await click('#advance');await click('#advance');assert.match(await txt('#serial'),/110/);await click('#receive');assert.match(await txt('#serial'),/25/);
 await go(6);await mode(1,'#network');await mode(1,'#eventMode');assert.match(await txt('#local'),/starts/);assert.match(await txt('#remote'),/Offline/);
 await mode(1);await mode(1,'#eventMode');assert.match(await txt('#local'),/continues/);assert.match(await txt('#remote'),/Offline/);await mode(0,'#network');assert.match(await txt('#remote'),/leaks/);
 console.log('Verified local HTTP, MQTT, outages and recovery');
 for(let [i,correct] of [1,0,2,1,2,0,1].entries()){
  await go(i);
  for(let j of [(correct+1)%3,(correct+2)%3,correct]){
   await click('[data-choice="'+j+'"]');assert.ok((await txt('#feedback')).startsWith(correct===j?'Correct.':'Try again.'))
  }
 }
 assert.equal(await txt('#score'),'7 of 7');await click('#continue');assert.match(await txt('dialog'),/seven checks passed/);await click('#stay');
 await click('#restart');await click('#cancel');assert.equal(await txt('#score'),'7 of 7');await click('#restart');await click('#clear');assert.equal(await txt('#score'),'0 of 7');
 console.log('Verified all 21 choices, progress and reset');
 for(let width of [1280,960,768,390,320]){
  await page.setViewportSize({width,height:840});
  for(let i=0;i<7;i++){
   await go(i);await page.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await fits();
   let n=await page.locator('#mode button').count();
   for(let j=0;j<n;j++){await mode(j);await fits()}
  }
  console.log('Verified width',width)
 }
 await click('#guide');
 const guide=ctx.pages().find(t=>t!==page)||await ctx.waitForEvent('page',{timeout:3000});
 await guide.waitForURL('**/guide.html');await guide.waitForLoadState();assert.equal(await guide.locator('#matrix tbody tr').count(),19);
 for(let i=1;i<=19;i++)assert.equal(await guide.locator('#matrix tbody tr').nth(i-1).getAttribute('id'),'page-'+i);
 await guide.close();
 await page.goto(new URL('guide.html',app).href);await fits();await page.setViewportSize({width:1280,height:840});await fits();

 for(let i=1;i<=7;i++){
  await page.goto(app+'#lesson-'+i);await page.reload();
  assert.equal(await txt('#counter'),i+' / 7')
 }
 console.log('Verified guide, 19 page references and 7 chapter links');
 }finally{await browser.close()}
 assert.deepEqual(failures,[]);console.log('PASS • No uncaught errors, console errors, failed resources or network requests.')
})().catch(fail);
