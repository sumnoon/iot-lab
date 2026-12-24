'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const live=process.argv.includes('--live'),soft=process.argv.includes('--software'),preview=process.argv.includes('--preview');
 const base=live?'https://sumnoon.github.io/iot-lab/':pathToFileURL(__dirname+path.sep).href,errors=[];
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:soft?['--disable-webgl']:[]});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:830},offline:!live,reducedMotion:soft?'reduce':'no-preference'});
  p.setDefaultTimeout(10000);
  p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});p.on('requestfailed',r=>errors.push(r.url()));
  await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base)||u.startsWith('data:'))return r.continue();errors.push(u);return r.abort()});
  const click=s=>p.click('#tr-'+s),read=s=>p.innerText('#tr-'+s),attr=s=>p.getAttribute('#player','data-'+s);
  const shot=async file=>{if(preview){await p.waitForTimeout(750);await p.mouse.move(1,1);await p.screenshot({path:path.join(__dirname,'trace-'+file+'.png')})}};
  const seek=async n=>p.locator('#tr-seek').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))},n);
  const fits=async()=>assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#player,.tr-bar,#tr-copy,.tr-nav,#tr-options:not([hidden])')].filter(b=>b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+2).map(b=>[b.className,b.id,b.scrollWidth,b.scrollHeight,b.clientHeight])),[]);
  const open=async hash=>{await p.goto(base+'modbus.html#'+hash);await p.waitForSelector('#player[open]')};
  await open('control/trace');await fits();
  assert.match(await read('count'),/1 \/ 24/);
  const code=await p.inputValue('#code'),lines=code.split('\n');
  for(let j=1;j<=24;j++){
   await seek(j);const line=+(await read('line')).split(' ')[1];
   assert.equal(await read('code'),lines[line-1].trim());assert.ok(line<28||line===33);
   if(j===9){assert.equal(await attr('route'),'ask');assert.match(await read('bytes'),/01 03 00 00 00 03 05 CB/)}
   if(j===10){assert.equal(await attr('route'),'answer');assert.match(await read('bytes'),/02 BC/);await shot('return')}
   if(j===14)assert.match(await read('note'),/700/);
   if(j===22){assert.match(await read('note'),/25 > 24 is true/);assert.equal(await attr('pump'),'off')}
   if(j===23){assert.equal(await attr('flow'),'true');await shot('flow')}
   if(j===24)assert.match(await read('note'),/2000/)
  }
  await click('back');await click('wide');await p.waitForTimeout(540);
  await p.click('[data-component="bus"]');assert.equal(await read('line'),'Inspect');await click('focus');await click('in');await click('out');
  const stage=await p.locator('#tr-stage').boundingBox();
  await p.mouse.move(stage.x+110,stage.y+stage.height*.6);await p.mouse.down();await p.mouse.move(stage.x+910,stage.y+stage.height*.8,{steps:5});await p.mouse.up();
  await click('first');await p.selectOption('#tr-speed','2');await click('play');
  await p.waitForFunction(()=>document.querySelector('#tr-seek').value!=='1');await click('play');assert.equal(await read('play'),'Play');
  await click('input');await p.fill('#tr-ph','625');await p.check('#tr-block');await click('rerun');await click('next');
  assert.match(await read('bytes'),/02 71/);await seek(14);assert.match(await read('note'),/6\.25/);
  await seek(23);assert.equal(await attr('pump'),'on');assert.equal(await attr('flow'),'false');assert.match(await read('title'),/blocked/);
  await click('input');await p.check('#tr-fault');await click('rerun');await click('next');
  assert.equal(await attr('route'),'reject');await click('next');assert.match(await read('title'),/Skip/);
  await click('next');assert.equal(await read('line'),'Line 29');await seek(999);
  assert.equal(await attr('pump'),'off');assert.equal(await read('line'),'Line 33');
  await p.keyboard.press('Escape');assert.equal(await p.isVisible('#player'),false);assert.equal(await p.inputValue('#ph'),'700');
  assert.equal(await p.isChecked('#fault'),false);assert.equal(await p.innerText('#serial'),'');
  await p.fill('#code','// extra comment\n'+code.replace('24.0','28.0'));await p.click('#watch');await seek(22);
  assert.equal(await read('line'),'Line 28');assert.match(await read('note'),/25 > 28 is false/);await click('next');assert.equal(await attr('flow'),'false');
  await click('exit');await p.fill('#code','broken');await p.click('#watch');assert.match(await p.innerText('#runNote'),/ModbusMaster/);
  await p.click('#restore');await p.click('#traceDemo');
  for(const [width,height] of [[960,660],[390,844],[320,568],[800,390],[1280,820]]){
   await p.setViewportSize({width,height});await seek(10);await fits();if(width===390)await shot('phone');
   await click('input');await fits();await click('input');await seek(23);await fits()
  }
  await click('exit');await open('esp32/trace');await seek(9);assert.equal(await attr('route'),'broken');await click('exit');
  await open('project/trace');await seek(9);assert.match(await read('note'),/gateway/);await click('input');await p.check('#tr-fault');await click('rerun');await click('next');
  assert.match(await read('note'),/transaction ID/);await click('exit');
  assert.deepEqual(errors,[]);console.log('PASS · live execution order, edits, printed data, autoplay, 3D inspection, errors, pump and flow, phone and landscape. No page errors or unexpected requests.')
 }catch(e){console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
