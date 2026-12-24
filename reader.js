'use strict';
const StudyGuide=(()=>{
 const $=(s,node=document)=>node.querySelector(s);
 const badge=i=>i<7?'PDF topic '+(i+1):'Trainer lab '+(i-6);
 const lesson=i=>i<7?'class1.html#lesson-'+(i+1):'trainer.html#'+chapters[i].id;
 const book=i=>'handbook.html#'+chapters[i].id;
 const number=i=>String(i+1).padStart(2,'0');
 function demos(standalone=false){
  const examples=[['blink','Blink an LED'],['trace','Switch and LED'],['climate','Sensors, fan and valve']];
  const target=standalone?'':' target="_blank" rel="noopener"';
  const links=examples.map(([id,title])=>`<a href="class1.html#lesson-4/object-1/sketch/${id}"${target}>${title}${standalone?'':' ↗'}</a>`).join('');
  return '<div class="pin-demos"><strong>Follow the code in 3D</strong>'+links+'<small>Practice simulations · Blink follows the PDF wiring on GPIO 4. The other two examples extend the lesson.</small></div>'
 }
 function article(i,standalone){
  const c=chapters[i], [caption,cols,rows]=c.worked;
  return `<article class="study-text ${i>6?'study-trainer':''}">
  <div class="study-meta"><b>${badge(i)}</b> <span>${i>6?'Related ':''}PDF p${c.pages.length===1?'':'p'}. ${c.pages}</span>${standalone?'<a class="practice-link" href="'+lesson(i)+'">Open practice →</a>':''}</div>
  ${standalone?'<h1>'+c.title+'</h1>':''}
  <p class="study-lead">${c.lead}</p>
  ${i===3?demos(standalone):''}
  <div class="walk-slot"></div>
  ${c.sections.map(([title,...paragraphs],j)=>`<section class="walk-section"><h3><span>${number(j)}</span> ${title}</h3><button data-demonstrate="${j}">Show in 3D ↑</button>${paragraphs.map(p=>'<p>'+p+'</p>').join('')}</section>`).join('')}
  <div class="study-work"><small>Worked example</small><table><caption>${caption}</caption><thead><tr>${cols.map(v=>'<th scope="col">'+v+'</th>').join('')}</tr></thead>
  <tbody>${rows.map(row=>'<tr>'+row.map((v,k)=>k?'<td data-key="'+cols[k]+'">'+v+'</td>':'<th scope="row">'+v+'</th>').join('')+'</tr>').join('')}</tbody></table></div>
  <section class="study-reflect"><h3>Check your reasoning</h3><p>${c.check[0]}</p>
  <button class="show-reason" aria-expanded="false" aria-controls="studyReason">Show the explanation</button>
  <p id="studyReason" hidden>${c.check[1]}</p></section>
  <div class="study-tail">${standalone?'<a class="btn primary" href="'+lesson(i)+'">Open practice →</a>':'<button class="close-reading">Back to the demonstration ↑</button>'}
  <a href="guide.html#page-${parseInt(c.pages)}" target="_blank" rel="noopener">Source notes ↗</a></div>
  </article>`
 }
 function bind(where,i){
  Walkthrough.mount(where,i);
  const button=$('.show-reason',where),reason=$('#studyReason',where);
  button.onclick=()=>{
   reason.hidden=!reason.hidden;
   button.setAttribute('aria-expanded',!reason.hidden);
   button.textContent=reason.hidden?'Show the explanation':'Hide the explanation';
   if(!reason.hidden)reason.scrollIntoView({block:'nearest'})
  }
 }
 function mount(where,i){
  const wrap=document.createElement('div');
  wrap.className='inline-study';
  wrap.innerHTML=`<div class="study-tools"><button aria-expanded="false" aria-controls="studyBody" class="open-reading"><svg width="18" height="18" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14"/></svg><span>Read the full explanation</span></button><a href="${book(i)}" target="_blank" rel="noopener">Detailed handbook ↗</a></div><div id="studyBody" hidden></div>`;
  where.append(wrap);
  const origin=$('.pdf-origin,.origin');
  if(origin){
   let back=$('.back-book',origin);
   if(!back){back=document.createElement('a');back.className='back-book';back.textContent='← Back to handbook';origin.prepend(back)}
   back.href=book(i)
  }
  const body=$('#studyBody',wrap),toggle=$('.open-reading',wrap);
  function show(on){
   if(on&&!body.firstElementChild){
    body.innerHTML=article(i,false);bind(body,i);
    $('.close-reading',body).onclick=()=>{show(false);$('.fs-steps button').focus({preventScroll:true});where.scrollIntoView({block:'start'})}
   }
   body.hidden=!on;toggle.setAttribute('aria-expanded',on);
   $('span',toggle).textContent=on?'Close the explanation':'Read the full explanation';
   if(!on)Walkthrough.pause();
   if(on)wrap.scrollIntoView({block:'start'})
  }
  toggle.onclick=()=>show(body.hidden);
  $('.fs-steps',where).addEventListener('click',e=>{if(e.target.closest('button'))show(false)},true)
 }
 function start(){
  const host=$('#handbook'),menu=$('#studyMenu');
  const option=(i,c)=>'<a href="#'+c.id+'"><span>'+number(i%7)+'</span>'+c.title+'</a>';
  menu.innerHTML=chapters.map((c,i)=>(i%7===0?'<h2>'+(i?'Optional trainer labs':'Class 1 lessons')+'</h2>':'')+option(i,c)).join('');
  const select=$('#studySelect');
  chapters.forEach((c,i)=>select.add(new Option(badge(i)+' · '+c.title,c.id)));
  select.onchange=()=>location.hash=select.value;
  function draw(){
   const i=Math.max(0,chapters.findIndex(c=>'#'+c.id===location.hash));
   select.selectedIndex=i;document.title=chapters[i].title+' · Class 1 handbook';
   $('#bookPlan').href='plan.html#'+(i<7?'lesson-'+(i+1):chapters[i].id);
   for(const [j,a] of [...menu.querySelectorAll('a')].entries()){
    if(i===j)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
   }
   host.innerHTML=article(i,true)+'<div class="study-neighbors">'+
    (i?'<a href="#'+chapters[i-1].id+'">← '+chapters[i-1].title+'</a>':'<a href="plan.html">Lesson plan</a>')+
    (i===6?'<a href="#rs485">Optional trainer labs</a><a href="class2.html">Class 2 handbook →</a>':i+1<chapters.length?'<a href="#'+chapters[i+1].id+'">'+chapters[i+1].title+' →</a>':'<a href="index.html">All classes →</a>')+'</div>';
   bind(host,i);window.scrollTo(0,0);
  }
  draw();window.addEventListener('hashchange',draw)
 }
 if($('#handbook'))start();
 return {mount,book,demos}
})();
