'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const live=process.argv.includes('--live'),soft=process.argv.includes('--software'),preview=process.argv.includes('--preview');
 const base=live?'https://sumnoon.github.io/iot-lab/':pathToFileURL(__dirname+path.sep).href,errors=[];
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:soft?['--disable-webgl']:[]});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:820},offline:!live,reducedMotion:soft?'reduce':'no-preference'});
  p.setDefaultTimeout(10000);
  p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});p.on('requestfailed',r=>errors.push(r.url()));
  await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base)||u.startsWith('data:'))return r.continue();errors.push(u);return r.abort()});
  const wait=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const click=s=>p.click('#tr-'+s),read=s=>p.innerText('#tr-'+s),badge=()=>p.innerText('.tr-value');
  const shot=async file=>{if(preview){await p.waitForTimeout(710);await p.mouse.move(1,1);await p.screenshot({path:path.join(__dirname,'c1-'+file+'.png')})}};
  const fits=async()=>{await wait();assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#player,.tr-bar,#tr-copy,.tr-nav,#tr-options:not([hidden])')].filter(b=>b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+2).map(b=>[b.className,b.id,b.scrollWidth,b.clientWidth,b.scrollHeight,b.clientHeight])),[])};
  const seek=async n=>{await p.locator('#tr-seek').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))},n);await wait()};
  const board='class1.html#lesson-4/object-1/sketch/';
  const open=async mode=>{await p.goto(base+'handbook.html#arduino');await p.click('.pin-demos [href="'+board+mode+'"]');await p.waitForSelector('#player[open]')};
  const verify=async()=>{
   const lines=(await p.inputValue('#skCode')).split('\n'),n=+(await p.getAttribute('#tr-seek','max'));
   for(let j=1;j<=n;j++){await seek(j);assert.equal(await read('code'),lines[+(await read('line')).split(' ')[1]-1].trim());assert.ok((await read('note')).length>15)}
  };
  await p.goto(base+'class1.html#lesson-4');
  const pop=p.waitForEvent('popup');
  await p.locator('.pin-demos a').first().click();
  const demo=await pop;demo.on('pageerror',e=>errors.push(String(e)));
  await demo.waitForSelector('#player[open]',{timeout:12000});assert.match(demo.url(),/sketch\/blink$/);await demo.close();
  await open('blink');await verify();await seek(4);assert.equal(await badge(),'LED on');await seek(5);assert.match(await read('bytes'),/500 ms/);
  await seek(6);assert.equal(await badge(),'LED off');assert.ok(!await p.isVisible('#tr-input'));
  await open('trace');await verify();await fits();await seek(6);assert.match(await badge(),/LOW/);await click('next');assert.match(await read('title'),/condition/);
  await click('next');assert.match(await read('title'),/4 sends HIGH/);await shot('led-lit');
  await click('input');await p.uncheck('#tr-switch-1-val');await click('rerun');assert.match(await badge(),/HIGH/);await click('next');await click('next');assert.equal(await badge(),'LED off');
  await click('wide');await p.waitForTimeout(540);await p.click('[data-component="slot1"]');assert.match(await read('title'),/switch/);await click('focus');
  await click('first');await p.selectOption('#tr-speed','2');await click('play');await p.waitForFunction(()=>+document.querySelector('#tr-seek').value>1);await click('play');assert.equal(await read('play'),'Play');
  await p.keyboard.press('Escape');assert.ok(await p.isVisible('#skCode'));assert.match(await p.innerText('#skInputs'),/Closed/);
  const code=await p.inputValue('#skCode');await p.fill('#skCode','// test\n'+code.replace('== LOW','== HIGH'));await p.click('#skWatch');await seek(8);assert.equal(await badge(),'LED off');await click('exit');
  const drag=async(a,b)=>{const rect=async s=>{let r=await p.locator(s).boundingBox();return [r.x+r.width/2,r.y+r.height/2]};await p.mouse.move(...await rect(a));await p.mouse.down();await p.mouse.move(...await rect(b),{steps:7});await p.mouse.up();await wait()};
  await drag('[data-port="0-LED+"]','[data-header="4"]');assert.match(await p.inputValue('#skCode'),/ledPin = 5/);await p.click('#skWatch');await seek(8);assert.match(await read('title'),/5 sends LOW/);
  await click('exit');const terminal=await p.locator('[data-port="0-GND"]').boundingBox();await p.mouse.click(terminal.x+terminal.width/2,terminal.y+terminal.height/2);await wait();assert.ok(await p.isDisabled('#skWatch'));
  console.log('Verified blink, switch, branch edits, playback controls, GPIO remap and incomplete circuit.');
  await open('climate');await verify();await seek(14);assert.match(await badge(),/26 °C/);await seek(17);assert.match(await badge(),/60%/);
  await seek(20);assert.match(await badge(),/25%/);await seek(22);assert.match(await badge(),/1861/);await seek(25);assert.match(await badge(),/open/);
  await click('input');await p.fill('#tr-sht-8-val','39');await p.fill('#tr-sht-8-hum','77');await p.fill('#tr-adc-5-val','88');await click('rerun');
  await seek(17);assert.match(await badge(),/77%/);await seek(20);assert.match(await badge(),/90%/);assert.match(await read('note'),/39 > 30/);await shot('fan');
  await seek(25);assert.match(await badge(),/closed/);await click('wide');await shot('system');
  const stage=await p.locator('#tr-stage').boundingBox();await p.mouse.move(stage.x+100,stage.y+160);await p.mouse.down();await p.mouse.move(stage.x+900,stage.y+220,{steps:7});await p.mouse.up();
  await click('in');await click('out');await click('focus');
  for(const [width,height] of [[960,660],[390,844],[320,568],[800,390],[1280,820]]){
   await p.setViewportSize({width,height});await seek(20);await fits();if(width===390)await shot('phone');
   await click('input');await fits();await click('input');await seek(25);await fits()
  }
  await click('exit');
  const climate=await p.inputValue('#skCode');
  await p.fill('#skCode',climate.replace('analogWrite(fanPin, waterC > 30 ? 230 : 64);','analogWrite(fanPin, map(analogRead(analogPin), 0, 4095, 0, 255));'));
  await p.click('#skWatch');await seek(20);assert.match(await badge(),/1861/);assert.match(await read('line'),/loop\(\)/);
  await click('wide');await p.click('[data-component="slot1"]');assert.equal(await read('code'),'0% duty');
  await click('next');assert.equal(await badge(),'45% duty');
  await click('exit');await p.fill('#skCode','void setup() {}\nvoid loop(){unsupported();}');await p.click('#skWatch');assert.ok(!await p.isVisible('#player'));assert.match(await p.innerText('#skInfo'),/Line 2/);
  assert.deepEqual(errors,[]);console.log('PASS · all six device types, changed sensor values, fan speed, valve position, invalid edits and mobile layouts with no page errors.')
 }catch(e){console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
