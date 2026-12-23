'use strict';
(()=>{
 // Preserve previously shared Class 1 lesson, component, pin and sketch links.
 function legacy(){
  if(!/^#lesson-[1-7](?:\/|$)/.test(location.hash))return false;
  location.replace('class1.html'+location.search+location.hash);
  return true
 }
 if(legacy())return;
 window.addEventListener('hashchange',legacy);
 const $=s=>document.querySelector(s);
 const make=(name,cls,text)=>{
  const el=document.createElement(name);el.className=cls;if(text)el.textContent=text;return el
 };
 const anchor=(href,text,cls='')=>{const a=make('a',cls,text);a.href=href;return a};
 const dialog=$('#outline');
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
 };
 const count=(n,word)=>n+' '+word+(n===1?'':'s');
 function show(c,num){
  dialog.dataset.theme=c.theme||'blue';
  $('#outline-label').textContent='Class '+num+' · '+count(c.lessons.length,'lesson');
  $('#outline-title').textContent=c.title;
  const body=$('#contents'),list=make('ol','lesson-list');
  c.lessons.forEach(([name,goal,hash],i)=>{
   const row=make('li',''),link=anchor(c.page+(hash||''),'','lesson');
   const text=make('span','');
   text.append(make('b','',name),make('small','',goal));
   link.append(make('span','number',String(i+1).padStart(2,'0')),text,make('span','arrow','→'));
   row.append(link);list.append(row)
  });
  body.replaceChildren(list);
  if(c.tip)body.prepend(make('p','tip',c.tip));
  if(c.labs?.length){
   const extra=make('details','labs'),links=make('div','links');
   c.labs.forEach(([name,url])=>links.append(anchor(url,name)));
   extra.append(make('summary','',count(c.labs.length,'optional trainer lab')),links);
   body.append(extra)
  }
  if(c.resources?.length){
   const links=make('div','links');
   c.resources.forEach(([name,url])=>links.append(anchor(url,name)));
   body.append(links)
  }
  dialog.showModal();dialog.scrollTop=0
 }
 const total=courseCatalog.reduce((n,c)=>n+c.lessons.length,0);
 $('#totals').textContent=courseCatalog.length+(courseCatalog.length===1?' class':' classes')+'  /  '+count(total,'core lesson');
 $('#suggestion').textContent='New to IoT? Open the Class 1 handbook first. Use “View lessons” to jump to a topic in either handbook.';
 $('#route').textContent=courseCatalog.map((c,i)=>(i+1)+'. '+c.title).join('   →   ');
 courseCatalog.forEach((c,i)=>{
  const n=i+1,t='Class '+n;
  const card=make('article','card'),art=anchor(c.page,'','cover'),body=make('div','body');
  card.dataset.theme=c.theme||'blue';
  art.setAttribute('aria-label','Open '+t+' detailed handbook · '+c.title);
  art.append(make('span','tag',t));
  if(c.art){
   const canvas=make('canvas','');canvas.dataset.model=c.art;canvas.setAttribute('aria-hidden','true');art.append(canvas)
  }else art.append(make('span','placeholder',String(n).padStart(2,'0')));
  const meta=make('div','meta');
  meta.append(make('span','',count(c.lessons.length,'lesson')));
  if(c.practical)meta.append(make('span','',c.practical));
  if(c.labs?.length)meta.append(make('span','',count(c.labs.length,'optional lab')));
  const actions=make('div','actions'),view=make('button','view','View lessons');
  view.setAttribute('aria-label','View lessons for '+t);view.setAttribute('aria-haspopup','dialog');
  view.onclick=()=>show(c,n);
  const start=anchor(c.page,'Open detailed handbook','start');
  start.setAttribute('aria-label','Open detailed handbook for '+t);
  start.append(make('span','arrow','→'));
  actions.append(start,view);
  body.append(meta,make('h2','',c.title),make('p','',c.summary),actions);
  card.append(art,body);$('#classes').append(card)
 })
})();
