'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const software=process.argv.includes('--software'),preview=process.argv.includes('--preview');
const fail=e=>{console.error(e);process.exitCode=1};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--disable-background-networking',...(software?['--disable-webgl']:[])]});
 try{
  const p=await browser.newPage({viewport:{width:1250,height:820},offline:true,reducedMotion:software?'reduce':'no-preference'});
  p.on('pageerror',fail);p.on('console',m=>{if(m.type()==='error')fail(m.text())});
  p.on('requestfailed',r=>fail(r.url()));p.on('request',r=>{if(/^https?:/.test(r.url()))fail(r.url())});
  p.setDefaultTimeout(5500);
  const open=(file,id='')=>p.goto(pathToFileURL(path.join(__dirname,file)).href+id);
  const click=s=>p.click('.walk-'+s),text=s=>p.innerText('.walk-'+s);
  const frame=async()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const picture=async name=>{if(preview){await p.mouse.move(4,4);await p.waitForTimeout(650);await p.screenshot({path:path.join(__dirname,'screen-'+name+'.png')})}};
  await open('handbook.html','#sensors');
  await click('next');await click('enter');
  await p.waitForSelector('.walk-playing');
  await frame();await picture('resistor');
  console.log('Native mode',await p.evaluate(()=>!!document.fullscreenElement));
  assert.ok(await p.evaluate(()=>!document.fullscreenEnabled||document.fullscreenElement===document.querySelector('.walk-playing')));
  await p.keyboard.press('ArrowRight');assert.match(await text('count').catch(()=>''),/Step 3/);await p.keyboard.press('ArrowLeft');
  await click('try');assert.match(await text('value'),/1.44 V/);
  await picture('wide');await click('wide');await picture('focus');
  await click('exit');await p.waitForSelector('.walk-playing',{state:'detached'});
  assert.match(await text('value'),/1.44 V/);
  await p.addInitScript(()=>Object.defineProperty(document,'fullscreenEnabled',{value:false}));
  await open('trainer.html','#datacenter');await p.click('.open-reading');
  await click('enter');await click('next');await picture('battery');
  await p.setViewportSize({width:375,height:800});await picture('mobile');
  await p.keyboard.press('Escape');await p.waitForSelector('.walk-playing',{state:'detached'});
  await p.click('.close-reading');
  await open('class1.html','#lesson-4');await p.click('.open-reading');await click('enter');await click('next');await picture('led');
  await p.setViewportSize({width:820,height:375});await picture('landscape');await click('exit');
  console.log('Exit, fallback and inline views tested');
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.setViewportSize(software?{width:320,height:640}:{width:1050,height:720});
  await open('handbook.html');
  const ids=await p.evaluate(()=>chapters.map(c=>c.id));
  let total=0;
  for(const id of ids){
   await p.evaluate(id=>location.hash=id,id);
   await p.waitForFunction(id=>document.querySelector('#studyMenu [aria-current]').hash==='#'+id,id);
   await click('enter');await frame();
   const count=await p.locator('.study-flow button').count();
   for(let k=0;k<count;k++){
    const state=await p.evaluate(async k=>{
     const get=s=>document.querySelector('.walk-'+s);
     const view=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
     const player=get('playing'),stage=get('stage'),canvas=stage.querySelector('canvas');
     const fits=()=>['exit','wide','actions','try','back','next','status'].every(n=>{
      const el=get(n),b=el.getBoundingClientRect();
      return b.x>=-1&&b.right<=innerWidth+1&&b.y>=-1&&b.bottom<=innerHeight+1&&b.height>0&&el.scrollWidth<=el.clientWidth+2
     });
     const bounds=player.getBoundingClientRect(),width=innerWidth,height=innerHeight;
     const full=bounds.width>=width-1&&bounds.height>=height-1&&!get('head').offsetHeight&&!get('camera').offsetHeight&&!get('tip').offsetHeight&&!document.querySelector('.study-flow').offsetHeight;
     const c=document.createElement('canvas');c.width=140;c.height=100;const ctx=c.getContext('2d');
     ctx.drawImage(canvas,0,0,140,100);
     const rgba=ctx.getImageData(0,0,140,100).data;
     let pixels=0,middle=0;
     for(let n=3;n<rgba.length;n+=4)if(rgba[n]>80){
      pixels++;
      const x=(n>>2)%140,y=Math.floor(n/560);if(x>28&&x<112&&y>18&&y<82)middle++
     }
     const selected=player.dataset.part;
     const ok=fits()&&full&&!player.classList.contains('walk-wide-view')&&selected===get('focus-heading').querySelector('strong').textContent;
     get('try').click();await view();
     const result=player.dataset.phase==='after'&&fits();
     return {ok,result,pixels,middle,selected,full}
    },k);
    assert.ok(state.ok&&state.result&&state.middle>12,id+' step '+k+' '+JSON.stringify(state));total++;
    if(k<count-1){await p.evaluate(()=>document.querySelector('.walk-next').click());await frame()}
   }
   await click('next');await p.waitForSelector('.walk-playing',{state:'detached'});
   assert.ok(await p.evaluate(()=>document.activeElement.classList.contains('study-work')))
  }
  console.log('Verified '+total+' focused components, visible controls, action results and completion across all chapters');
 }finally{await browser.close()}
 if(!process.exitCode)console.log('PASS · No page errors or network activity')
})().catch(fail)
