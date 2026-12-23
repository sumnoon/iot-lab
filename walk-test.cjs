'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const software=process.argv.includes('--software'),preview=process.argv.includes('--preview');
const fail=e=>{console.error(e);process.exitCode=1};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--disable-background-networking',...(software?['--disable-webgl']:[])]});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900},offline:true,reducedMotion:software?'reduce':'no-preference'});
  page.on('pageerror',fail);
  page.on('console',m=>{if(m.type()==='error')fail(m.text())});
  page.on('requestfailed',r=>fail(r.url()));
  page.on('request',r=>{if(/^https?:/.test(r.url()))fail(r.url())});
  page.setDefaultTimeout(6500);
  const open=file=>page.goto(pathToFileURL(path.join(__dirname,file)).href);
  const click=s=>page.click(s),text=s=>page.innerText(s);
  const view=async()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const picture=async name=>{if(preview){await view();await page.mouse.move(4,4);await page.screenshot({path:path.join(__dirname,'walk-'+name+'.png')})}};
  await open('handbook.html');
  await page.click('#studyMenu a[href="#sensors"]');await page.waitForSelector('#studyMenu [href="#sensors"][aria-current]');
  await click('.walk-next');
  await click('.walk-badge rect');assert.match(await text('.walk-value'),/1.44 V/);
  await click('.walk-dot');assert.match(await text('.walk-value'),/0.96 V/);
  await click('.walk-try');await picture('preview');
  await page.setViewportSize({width:375,height:812});await picture('phone');
  await page.setViewportSize({width:1280,height:900});
  await view();
  const rect=await page.locator('.walk-stage canvas').boundingBox();
  const pin=await page.locator('.walk-dot').boundingBox();
  const x=pin.x+pin.width/2,y=pin.y+pin.height/2;
  const origin=await page.locator('.walk-line').getAttribute('d');
  await page.mouse.move(rect.x+40,rect.y+70);await page.mouse.down();
  await page.mouse.move(rect.x+125,rect.y+90,{steps:4});await page.mouse.up();await view();
  assert.notEqual(await page.locator('.walk-line').getAttribute('d'),origin);
  await click('.walk-camera [data-cam=reset]');await view();
  assert.ok(x>=rect.x&&x<=rect.x+rect.width&&y>=rect.y&&y<=rect.y+rect.height);
  await page.mouse.click(x-15,y+2);await view();
  assert.match(await text('.walk-value'),/0.96 V/);
  await click('.walk-more');assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('walk-related')),true);
  await click('[data-demonstrate="3"]');assert.equal(await text('.walk-count'),'Step 4 of 5');
  await click('.walk-back');assert.equal(await text('.walk-count'),'Step 3 of 5');
  await page.locator('.walk-stage canvas').press('Enter');assert.match(await text('.walk-value'),/60 bar/);
  await click('.walk-next');await click('.walk-next');await click('.walk-next');assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('study-work')),true);
  const ids=await page.evaluate(()=>chapters.map(c=>c.id));
  const verify=async i=>{
   const n=await page.locator('.study-flow button').count();
   assert.ok(n>=4);

   for(let j=0;j<n;j++){
    const result=await page.evaluate(async ([i,j])=>{
     const el=s=>document.querySelector('.walk-slot '+s),slot=document.querySelector('.walk-slot');
     const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));
     const s=walkSteps[i][j];
     el('.study-flow button:nth-child('+(j+1)+')').click();
     await frame();
     const canvas=el('canvas');
     const hash=()=>{const img=document.createElement('canvas');img.width=160;img.height=66;const c=img.getContext('2d');c.drawImage(canvas,0,0,160,66);return c.getImageData(0,0,160,66).data};
     const before=hash(),start=el('.walk-value').textContent,part=slot.dataset.part;
     el('.walk-try').click();await frame();
     const after=hash();
     const ok=el('.walk-value').textContent===s.result&&start===s.start&&el('.walk-note').textContent===s.why&&el('.walk-badge text').textContent===slot.dataset.part;
     const diff=after.reduce((sum,x,k)=>sum+(Math.abs(x-before[k])>3),0);
     const h=el('.walk-dot');
     const fits=[...slot.querySelectorAll('.study-flow, .walk-actions,button,.walk-stage')].every(a=>a.scrollWidth<=a.clientWidth+2);
     const visible=h.hasAttribute('cx')&&Number.isFinite(+h.getAttribute('cx'))&&Number.isFinite(+h.getAttribute('cy'));
     el('.walk-try').click();
     return {part,ok:!!part&&ok&&fits&&visible&&slot.dataset.phase==='before'&&el('.walk-value').textContent===s.start,diff,fits,visible}
    },[i,j]);
    if(!result.ok||result.diff<=5)fail(ids[i]+' '+j+' '+JSON.stringify(result))
   }
   const covered=await page.evaluate(i=>chapters[i].sections.every((_,j)=>walkSteps[i].some(s=>s.section===j)),i);
   assert.ok(covered);
   return n
  };
  let count=0;
  for(let i=0;i<ids.length;i++){
   await page.evaluate(id=>location.hash=id,ids[i]);
   await page.waitForFunction(id=>document.querySelector('#studyMenu [aria-current]').hash==='#'+id,ids[i]);
   count+=await verify(i)
  }
  console.log('Verified '+count+' 3D actions, component labels, visual changes, feedback and resets in the handbook');
  for(let g=0;g<2;g++){
   await open(g?'trainer.html':'class1.html');
   await page.setViewportSize({width:320,height:760});
   for(let j=0;j<7;j++){
    const i=j+7*g;
    await click((g?'[data-lab="':'[data-i="')+j+'"]');
    await page.waitForFunction(id=>document.querySelector('.study-tools a')?.hash==='#'+id,ids[i]);
    await click('[data-walk="1"]');
    const old=await text('#fsExplain');
    await click('.open-reading');
    await page.locator('.walk-slot').scrollIntoViewIfNeeded();
    await verify(i);
    await click('.close-reading');assert.equal(await text('#fsExplain'),old)
   }
  }
  console.log('Verified the same actions inside all 14 lessons at 320px and preserved the main experiment.');
 }finally{await browser.close()}
 if(!process.exitCode)console.log('PASS · No uncaught page errors, console errors, missing resources or network requests')
})().catch(fail)
