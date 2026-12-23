'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const software=process.argv.includes('--software'),preview=process.argv.includes('--preview');
const fail=e=>{console.error(e);process.exitCode=1};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--disable-background-networking',...(software?['--disable-webgl']:[])]});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:920},offline:true,reducedMotion:'reduce'});
  p.on('pageerror',fail);p.on('console',m=>{if(m.type()==='error')fail(m.text())});
  p.on('requestfailed',r=>fail(r.url()));p.on('request',r=>{if(/^https?:/.test(r.url()))fail(r.url())});
  p.setDefaultTimeout(5500);
  const open=file=>p.goto(pathToFileURL(path.join(__dirname,file)).href);
  const click=s=>p.click(s),text=s=>p.innerText(s);
  const frame=async()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const pixels=()=>p.evaluate(()=>{const c=document.createElement('canvas');c.width=160;c.height=100;
   const ctx=c.getContext('2d');ctx.drawImage(document.querySelector('.walk-stage canvas'),0,0,160,100);
   return ctx.getImageData(0,0,160,100).data.reduce((h,v)=>Math.imul(h^v,16777619),0)
  });
  const picture=async name=>{if(preview){await frame();await p.mouse.move(4,4);await p.screenshot({path:path.join(__dirname,'class2-'+name+'.png')})}};
  const fits=async()=>assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.walk-slot,.study-flow,.c2-nav,.study-work,#reading,#bench,.walk-actions,.walk-stage')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.id||el.className||el.tagName)),[]);
  await open('class1.html');await click('.class-jump');await p.waitForSelector('#bench');
  await picture('preview');await click('#c2Map');assert.equal(await p.locator('#c2Outline a').count(),6);await p.keyboard.press('Escape');
  const ids=['farm','layers','registers','rtu','decode','tcp'];
  for(let i=0;i<6;i++){
   await click('#c2Menu [href="#'+ids[i]+'"]');
   await p.waitForFunction(id=>document.querySelector('#c2Menu [aria-current]').hash==='#'+id,ids[i]);
   await fits();
   if(i===2)await picture('tables');
   if(i===5)await picture('tcp');
   await click('.walk-enter');await p.waitForSelector('.walk-playing');
   if(i===0)await picture('tank');
   for(let j=0;j<4;j++){
    await frame();assert.match(await text('.walk-focus-heading span'),new RegExp('Class 2 · Step '+(j+1)));
    assert.ok(await p.evaluate(()=>{
     const c=document.createElement('canvas');c.width=c.height=100;
     const ctx=c.getContext('2d');ctx.drawImage(document.querySelector('.walk-stage canvas'),0,0,100,100);
     return ctx.getImageData(20,20,60,60).data.filter((n,k)=>k%4===3&&n>0).length>35
    }),'No visible part at '+ids[i]+j);
    const before=await text('.walk-value'),imageBefore=await pixels();
    await click('.walk-try');await frame();assert.notEqual(await text('.walk-value'),before);assert.notEqual(imageBefore,await pixels(),ids[i]+' still model at '+j);
    await click('.walk-try');assert.equal(await text('.walk-value'),before);
    await click('.walk-next')
   }
   await p.waitForSelector('.walk-playing',{state:'detached'});
   if(i===0){
    await click('#flow');assert.match(await text('#reading'),/Alert received/);await click('#uplink');assert.match(await text('#reading'),/No fresh update/)
   }else if(i===1){
    assert.equal(await p.locator('[data-layer]').count(),7);
    await click('[data-layer="2"]');assert.match(await text('#reading'),/Network/)
   }else if(i===2){
    assert.match(await text('#reading'),/40002/);assert.match(await text('#reading'),/03 00 01 00 01/);
    await p.selectOption('#tablePick','1');assert.match(await text('#reading'),/02 00 01 00 01/)
   }else if(i===3){
    for(const [j,v] of ['FFFF','807E','2140','F020','D8F1','8419','CB05'].entries()){
     await p.locator('#bit').fill(String(j*9));assert.ok((await text('#reading')).includes(v))
    }
    assert.match(await text('#reading'),/01 03 00 00 00 03 05 CB/);
    await p.selectOption('#baud','38400');assert.match(await text('#timing'),/0.750 ms.*1.750 ms/);
    await picture('crc')
   }else if(i===4){
    assert.match(await text('#reading'),/01 03 06 00 FA 02 BC 00 06 B9 3F/);
    await click('#sample');assert.match(await text('#reading'),/pH 6.25/);
    await click('#damage');assert.match(await text('#reading'),/Discard/);await click('#original');assert.match(await text('#reading'),/7.00/)
   }else{
    assert.match(await text('#reading'),/00 11 00 00 00 06 01 03 00 00 00 03/);
    await p.selectOption('#range','1');assert.match(await text('#reading'),/03 00 01 00 01/);await click('#mismatch');assert.match(await text('#pair'),/does not match/)
   }
   const n=[1,1,0,1,2,1][i];
   await click('#c2Choices button:nth-child('+((n+1)%3+1)+')');assert.match(await text('#c2Feedback'),/Try again/);
   await click('#c2Choices button:nth-child('+(n+1)+')');assert.match(await text('#c2Feedback'),/Correct/);
   await click('.walk-section button');await click('.walk-more');assert.ok(await p.evaluate(()=>document.activeElement.classList.contains('walk-section')));
   console.log('Verified '+ids[i])
  }
  assert.equal(await text('#c2Score'),'6 of 6 checks passed');
  for(const width of [925,768,390,320]){
   await p.setViewportSize({width,height:812});
   for(const id of ids){
    await p.selectOption('#c2Select',id);
    await p.waitForFunction(id=>document.querySelector('#c2Menu [aria-current]').hash==='#'+id,id);
    await frame();await fits();
    if(width===390&&id==='farm')await picture('phone');
    if(width===320){await click('.walk-enter');await p.waitForSelector('.walk-playing');await fits();await click('.walk-next');await click('.walk-exit')}
   }
  }
  console.log('24 full screen steps, six experiments and quizzes, mobile and desktop layouts');
 }finally{await browser.close()}
 if(!process.exitCode)console.log('PASS · No page errors or network activity')
})().catch(fail)
