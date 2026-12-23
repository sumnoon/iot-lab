const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const errors=[];
function fail(e){errors.push(String(e));process.exitCode=1;console.error(e)}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--disable-background-networking']});
 try{
 const ctx=await browser.newContext({viewport:{width:1430,height:990},offline:true});
 ctx.on('page',p=>{p.on('pageerror',fail);p.on('console',m=>{if(m.type()==='error')fail(m.text())})});
 ctx.on('request',r=>{if(/^https?:/.test(r.url()))fail('Unexpected URL '+r.url())});
 ctx.on('requestfailed',r=>fail('Failed '+r.url()));
 const p=await ctx.newPage(),base=pathToFileURL(path.join(__dirname,'trainer.html')).href;
 p.setDefaultTimeout(5500);
 const click=s=>p.locator(s).first().click(),text=s=>p.locator(s).first().innerText();
 const draw=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
 const angle=async n=>{await p.locator('#angle').evaluate((e,t)=>{e.value=t;e.dispatchEvent(new Event('input'))},n);await draw();assert.equal(await text('#degrees'),n+'°')};
 const go=async i=>{await click('[data-lab="'+i+'"]');await p.waitForFunction(i=>document.querySelector('#counter').textContent.startsWith(i+1+' /'),i);await draw()};
 const mode=async i=>{await click('[data-mode="'+i+'"]');await draw()};
 async function fits(){
  const over=await p.evaluate(()=>{
   const bad=[...document.querySelectorAll('body,.lab,.camera,#stage3,#tools,#result,main')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.id||el.tagName);
   const scene=document.querySelector('#scene').getBoundingClientRect();
   const labels=Array.from(document.querySelectorAll('.pin')).map(b=>b.getBoundingClientRect());
   for(let i=0;i<labels.length;i++){
    const a=labels[i];
    if(a.left<scene.left-1||a.right>scene.right+1)bad.push('outside tag '+i);
    for(const b of labels.slice(i+1))if(Math.min(a.right,b.right)>Math.max(a.left,b.left)&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top))bad.push('overlap '+i)
   }
   return bad
  });
  assert.deepEqual(over,[],(await text('h1'))+' '+p.viewportSize().width+' '+over)
 }
 async function pixels(){
  const val=await p.evaluate(()=>{
   const src=document.querySelector('canvas'),tmp=document.createElement('canvas');tmp.width=160;tmp.height=90;
   const c=tmp.getContext('2d');c.drawImage(src,0,0,160,90);
   const d=c.getImageData(0,0,160,90).data;
   let n=0,h=0;for(let i=0;i<d.length;i+=4){if(d[i+3]>30)n++;h=(h*31+d[i]+d[i+1]*3+d[i+2]*7)|0}
   return [n,h]
  });
  assert.ok(val[0]>75,'No model visible '+JSON.stringify(val));return val[1]
 }
 await p.goto(base);await draw();
 console.log('Renderer:',await p.evaluate(()=>document.querySelector('canvas').getContext('webgl2')?'WebGL2':'software'));
 if(process.argv.includes('--preview'))await p.screenshot({path:path.join(__dirname,'trainer-preview.png'),fullPage:true});
 for(let i=0;i<7;i++){
  await go(i);await fits();
  let seen=new Set();
  for(let a of [0,90,180,270,360]){await angle(a);await fits();seen.add(await pixels())}
  assert.ok(seen.size>=4,'Need four distinct views');
  await click('#right');assert.equal(await text('#degrees'),'15°');
  await click('#left');assert.equal(await text('#degrees'),'0°');
  await p.locator('#orbit').focus();for(let k=0;k<13;k++)await p.keyboard.press('ArrowDown');await draw();await pixels();
  await click('#reset');await click('#plus');await click('#minus');await click('#up');await click('#down');
  for(let j=0;j<await p.locator('.pin').count();j++){await click('[data-pin="'+j+'"]');assert.ok(await p.isVisible('#back'));await click('#back')}
  await click('.pin');await click('#full');assert.ok(await p.isVisible('#objectOnly canvas'));assert.equal(await p.inputValue('#objectOnly select'),'0');await p.keyboard.press('Escape');await click('#back');assert.ok(!await p.isVisible('#objectOnly'));
  await click('#showLabels');await draw();assert.ok(!await p.isVisible('.pin'));await click('#showLabels');
  const correct=[2,0,1,2,1,0,1][i];
  for(let j of [(correct+1)%3,(correct+2)%3,correct]){
   await click('[data-answer="'+j+'"]');assert.ok((await text('#feedback')).startsWith(j===correct?'Correct.':'Try again.'))
  }
  console.log('Orbit, labels, zoom and feedback:',await text('h1'))
 }
 assert.equal(await text('#score'),'7 of 7');
 await go(0);await click('#noise');assert.match(await text('#result'),/2.5 V − 1.5 V = 1.0 V/);
 await click('#reverse');assert.match(await text('#result'),/Node 2 to 1/);await click('#twist');await mode(1);assert.match(await text('#result'),/simultaneous/);await mode(2);assert.match(await text('#result'),/Single-ended/);
 await go(1);
 for(let i=0;i<3;i++){
  await mode(i);await p.selectOption('#addr','0');await click('#step');assert.match(await text('#result'),/meter 1/);
  await click('#step');assert.match(await text('#result'),[/25.6/,/Timeout/,/Collision/][i]);await click('#step');await click('#idle')
 }
 await go(2);await click('#explode');await mode(2);assert.match(await text('#result'),/no output-side supply/);await mode(0);assert.match(await text('#result'),/dark/);
 await go(3);await click('#high');await p.selectOption('#vision','1');assert.match(await text('#result'),/40 °C reaches the Vision/);await mode(1);assert.match(await text('#result'),/stale/);await mode(2);assert.match(await text('#result'),/Gateway receives/);
 await go(4);await click('#offline');for(let i of [0,1,2,3,4]){await mode(i);assert.match(await text('#result'),/Remote readings are unavailable/)}
 await go(5);await p.selectOption('#material','1');assert.match(await text('#result'),/LOW/);await mode(1);assert.match(await text('#result'),/HIGH/);
 await go(6);await p.selectOption('#stm','1');assert.match(await text('#pins'),/STM32/);await mode(1);assert.match(await text('#result'),/BACnet/);await mode(2);assert.match(await text('#result'),/unavailable/);
 console.log('All seven interactive scenarios verified');
 for(let width of [1024,768,390,320]){
  await p.setViewportSize({width,height:810});
  for(let i=0;i<7;i++){
   await go(i);await click('#reset');await draw();await fits();await angle(90);await fits();await angle(180);await fits()
  }
  console.log('Layout verified at',width)
 }
 await p.setViewportSize({width:1300,height:900});await go(0);await angle(0);
 await click('#spin');await p.waitForFunction(()=>document.querySelector('#degrees').value==='0°'&&document.querySelector('#spin').textContent==='Spin 360°',null,{timeout:20000});
 const r=await p.locator('#orbit').boundingBox();
 await p.mouse.move(r.x+125,r.y+118);await p.mouse.down();await p.mouse.move(r.x+254,r.y+182,{steps:6});await p.mouse.up();await draw();assert.notEqual(await text('#degrees'),'0°');
 console.log('Full spin and pointer drag verified');
 await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(key,...args){return key==='webgl2'?null:get.call(this,key,...args)}});
 await p.goto(base+'#datacenter');await draw();assert.match(await text('h1'),/Data-center/);
 for(let i=0;i<7;i++){await go(i);await pixels()}
 console.log('All seven models rendered with WebGL disabled');
 }finally{await browser.close()}
 assert.deepEqual(errors,[]);console.log('PASS • Trainer labs, no network requests or page errors')
})().catch(fail)
