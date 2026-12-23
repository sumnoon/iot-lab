'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const failures=[];
function fail(e){failures.push(String(e));console.error(e);process.exitCode=1}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--disable-background-networking']});
 try{
  const page=await browser.newPage({viewport:{width:1270,height:830},offline:true});
  page.setDefaultTimeout(6000);page.on('pageerror',fail);page.on('console',m=>{if(m.type()==='error')fail(m.text())});
  page.on('requestfailed',r=>fail(r.url()));page.on('request',r=>{if(/^https?:/.test(r.url()))fail(r.url())});
  const app=pathToFileURL(path.join(__dirname,'class1.html')).href;
  await page.goto(app+'#lesson-1/object-2');
  const el=s=>page.locator(s).first(), click=s=>el(s).click(), wait=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))));
  const go=async i=>{await click('[data-i="'+i+'"]');await wait()};
  const mode=async i=>{await click('#mode [data-value="'+i+'"]');await wait()};
  const angle=async (sel,n)=>{await el(sel+' .azimuth').evaluate((e,n)=>{e.value=n;e.dispatchEvent(new Event('input'))},n);await wait();assert.equal(await el(sel+' .az-value').innerText(),n+'°')};
  const scene='#pdfScene',focus='#objectOnly',active='#objectOnly[open]';
  async function sample(s){
   const v=await el(s+' canvas').evaluate(src=>{
    const tmp=document.createElement('canvas');tmp.width=120;tmp.height=80;
    const c=tmp.getContext('2d');c.drawImage(src,0,0,120,80);
    const data=c.getImageData(0,0,120,80).data;
    let hash=0,n=0;for(let i=0;i<data.length;i+=4){if(data[i+3]>60)n++;hash=(hash*31+data[i]*5+data[i+1]*3+data[i+2])|0}return [hash,n]
   });
   assert.ok(v[1]>12,'Empty rendering '+s+' '+await el('h1').innerText());return v[0]
  }
  const esc=async()=>{if(await page.isVisible('#pinPanel')){await page.keyboard.press('Escape');assert.ok(!await page.isVisible('#pinPanel'));assert.ok(await page.isVisible(active))}await page.keyboard.press('Escape');await wait();assert.ok(!await page.isVisible(active))};
  async function select(id){await page.selectOption('#objectOnly select',{value:''+id});await wait();await sample(focus)}
  const selected=async()=>page.inputValue('#objectOnly select');
  await wait();assert.equal(await selected(),'1');await sample(focus);
  if(process.argv.includes('--preview'))await el(focus).screenshot({path:path.join(__dirname,'board-preview.png')});
  await esc();
  for(let i=0;i<7;i++){
   await go(i);let seen=new Set();for(let a of [0,90,180,270,360]){await angle(scene,a);seen.add(await sample(scene))}
   assert.ok(seen.size>=4,'Distinct quarter turns');
   await click(scene+' [data-cam=reset]');await click('#pdfLabels');assert.ok(!await page.isVisible('.pdf-pin'));await click('#pdfLabels');
   for(let j=0;j<await page.locator('.pdf-pin').count();j++){
    await click('.pdf-pin[data-object="'+j+'"]');await wait();
    assert.equal(await el('.pdf-pin[data-object="'+j+'"]').getAttribute('aria-pressed'),'true')
   }
   await click('#focusModel');await wait();assert.ok(await page.isVisible(active));assert.notEqual(await selected(),'-1');
   const n=await page.locator('#objectOnly option').count();
   for(let j=0;j<n-1;j++)await select(j);
   await angle(focus,360);await page.keyboard.press('ArrowUp');await page.keyboard.press('ArrowLeft');
   await el(focus+' canvas').focus();await page.keyboard.press('e');await wait();assert.equal(await el('[data-cam=expand]').getAttribute('aria-pressed'),'true');
   await page.keyboard.press('e');await page.keyboard.press('Home');await wait();
   await esc();
   console.log('Verified',await el('h1').innerText(),n-1,'isolated models')
  }
  await go(0);
  // The introductory fan exercise comes before this model. Aim only after the scene is visible.
  const sensor=el('.pdf-pins [data-anchor="0"]');
  const before=await sensor.boundingBox();
  await el('.pdf-stage').scrollIntoViewIfNeeded();await wait();
  let p=await sensor.boundingBox();
  console.log('Sensor y before and after scrolling',Math.round(before.y),Math.round(p.y));
  assert.ok(p.y>=0&&p.y+p.height<=page.viewportSize().height);
  await page.mouse.click(p.x+p.width/2+10,p.y+p.height/2);await wait();
  assert.equal(await selected(),'0');assert.ok(await page.isVisible(active));await page.waitForTimeout(2000);
  assert.equal(await el('#objectOnly .deck').evaluate(e=>getComputedStyle(e).opacity),'0');
  if(process.argv.includes('--preview'))await el(focus).screenshot({path:path.join(__dirname,'component-preview.png')});
  let snap=await sample(focus);await page.mouse.move(402,303);await page.mouse.down();await page.mouse.move(683,433,{steps:5});await page.mouse.up();await wait();
  assert.notEqual(await sample(focus),snap);await page.mouse.wheel(0,-120);await wait();await esc();
  for(let i of [1,2,4,5,6]){
   await go(i);
   for(let j=0;j<await page.locator('#mode button').count();j++){
    await mode(j);await sample(scene);await click('#focusModel');await wait();await sample(focus);
    await el(focus+' canvas').focus();await page.keyboard.press('Enter');await wait();await sample(focus);await esc();
   }
  }
  await go(3);await click('#focusModel');await wait();
  await el(focus+' canvas').focus();await page.keyboard.press('Enter');await wait();assert.equal(await el('#state').innerText(),'LED on');await esc();
  await go(4);await click('#verified');await wait();assert.match(await el('.pdf-pins').innerText(),/Verified TLS/);
  console.log('Verified geometric selection, auto-hide, pointer orbit, isolated actions and LED/TLS synchronization');
  for(let width of [820,390,320]){
   await page.setViewportSize({width,height:830});
   for(let i=0;i<7;i++){
    await go(i);await angle(scene,90);
    const issues=await page.evaluate(()=>{
     const tags=Array.from(document.querySelectorAll('.pdf-pin'),b=>b.getBoundingClientRect());
     return tags.filter((t,i)=>t.x<0||t.right>innerWidth||tags.slice(i+1).some(b=>Math.min(t.right,b.right)-Math.max(t.left,b.left)>1&&Math.min(t.bottom,b.bottom)-Math.max(t.top,b.top)>1)).length
    });assert.equal(issues,0,'Tag overlap '+width+' section '+i)
   }
  }
  await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(key,...args){return key==='webgl2'?null:get.call(this,key,...args)}});
  await page.goto(app);await page.reload();for(let i=0;i<7;i++){await go(i);await sample(scene)}
  await click('#focusModel');await wait();await sample(focus);await esc();console.log('Verified mobile layout and software renderer')
 }finally{await browser.close()}
 assert.deepEqual(failures,[]);console.log('PASS • No page exceptions, failed resources or network traffic.')
})().catch(fail)
