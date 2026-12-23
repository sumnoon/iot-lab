'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const preview=process.argv.includes('--preview'),soft=process.argv.includes('--software');
const fail=e=>{console.error(e);process.exitCode=1};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--disable-background-networking',...(soft?['--disable-webgl']:[])]});
 try{
  const p=await browser.newPage({viewport:{width:1340,height:970},offline:true});
  p.on('pageerror',fail);p.on('console',m=>{if(m.type()==='error')fail(m.text())});
  p.on('requestfailed',r=>fail(r.url()));p.on('request',r=>{if(/^https?:/.test(r.url()))fail(r.url())});
  p.setDefaultTimeout(8000);
  const open=file=>p.goto(new URL(file,pathToFileURL(path.join(__dirname,'index.html'))).href);
  const click=s=>p.click(s),text=s=>p.innerText(s);
  const frame=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const picture=async name=>{if(preview){await frame();await p.mouse.move(4,4);await p.screenshot({path:path.join(__dirname,'home-'+name+'.png')})}};
  const fits=async()=>assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('header,.actions,.card,dialog[open],.lesson')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.className||el.tagName)),[]);
  await open('index.html');await frame();await picture('desktop');
  const [classCount,lessonCount]=await p.evaluate(()=>[courseCatalog.length,courseCatalog.reduce((n,c)=>n+c.lessons.length,0)]);
  assert.ok(classCount>=2&&lessonCount>=13);
  assert.equal(await text('#totals'),classCount+' classes  /  '+lessonCount+' core lessons');
  assert.ok(await p.evaluate(()=>[...document.querySelectorAll('canvas')].every(c=>{const b=document.createElement('canvas'),ctx=b.getContext('2d');ctx.drawImage(c,0,0,200,100);return ctx.getImageData(0,0,200,100).data.some(x=>x>0)})));
  await click('.view');await picture('outline');assert.equal(await p.locator('.lesson').count(),7);
  await click('summary');assert.equal(await p.locator('.labs a').count(),7);await click('a[href="handbook.html#modbus"]');await click('.practice-link');await p.waitForSelector('#orbit');assert.match(await text('h1'),/Modbus/);await click('.home-link');
  await click('.view');await click('a[href="handbook.html#arduino"]');await click('.practice-link');await p.waitForSelector('#firstSteps');assert.match(await text('h1'),/ESP32/);await click('.home-link');
  await click('.card:nth-child(2) .view');assert.equal(await p.locator('.lesson').count(),6);await click('a[href="class2.html#decode"]');await p.waitForSelector('#damage');await click('.home-link');
  await click('.guide-link');assert.match(p.url(),/#structure$/);await click('.return');
  assert.equal(await p.getByRole('link',{name:/^Open detailed handbook for Class/}).count(),classCount);
  await click('.start');await p.waitForSelector('#handbook .walk-slot');assert.match(await text('.book-header'),/Class 1 · Detailed handbook/);
  await click('.practice-link');await p.waitForSelector('#fsTemp');await click('.back-book');await p.waitForSelector('#handbook');assert.match(p.url(),/#architecture$/);await click('.home-link');
  await click('.card:nth-child(2) .start');await p.waitForSelector('#flow');assert.match(await text('.book-header'),/Class 2 · Detailed handbook/);await click('.home-link');
  await open('index.html#lesson-1/object-2/sketch');await p.waitForSelector('#skCode');assert.match(p.url(),/class1.html#lesson-1\/object-2\/sketch/);
  await open('index.html#lesson-1/object-2/pin-8/manual');await p.waitForSelector('#objectOnly[open]');assert.match(p.url(),/class1.html#lesson-1\/object-2\/pin-8\/manual/);
  await open('index.html');
  for(const width of [950,760,720,390,320]){
   await p.setViewportSize({width,height:844});await frame();await fits();
   if(width===390){await p.evaluate(()=>scrollTo(0,0));await picture('phone')}
   for(let i of [1,2]){
    await click('.card:nth-child('+i+') .view');await fits();await p.keyboard.press('Escape');await p.waitForSelector('dialog[open]',{state:'hidden'})
   }
  }
  for(const file of ['class1.html','class2.html','guide.html','trainer.html','handbook.html','plan.html']){
   await open(file);await frame();await fits();await click('a[href="index.html"]');await p.waitForSelector('.card')
  }
  // Simulate a new entry in memory only. It should need no layout or count changes.
  await p.evaluate(async()=>{
   courseCatalog.push({title:'Sample class',page:'sample.html',summary:'Example',lessons:[['Example','One topic.','#one']]});
   document.querySelector('#classes').replaceChildren();
   await new Promise(resolve=>{const script=document.createElement('script');script.src='home.js';script.onload=resolve;document.head.append(script)})
  });
  await fits();assert.equal(await p.locator('.card').count(),classCount+1);assert.equal(await text('#totals'),(classCount+1)+' classes  /  '+(lessonCount+1)+' core lessons');
  await click('.card:last-child .view');assert.equal(await p.getAttribute('.lesson','href'),'sample.html#one');
  console.log('Verified all class links, lesson lists, labs, legacy deep links, home navigation and widths through 320px')
 }finally{await browser.close()}
 if(!process.exitCode)console.log('PASS · No uncaught errors, console errors or network requests')
})().catch(fail)
