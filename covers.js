'use strict';
// Draw each cover from its own lesson geometry. No handout imagery is loaded.
(()=>{
 const art={
  board:()=>[courseModel(3,{on:true}),-16,38],
  farm:()=>[FarmModels(0,{k:2,on:true}),14,24]
 };
 for(const canvas of document.querySelectorAll('canvas[data-model]')){
  const fn=art[canvas.dataset.model];if(!fn)continue;
  const [mesh,yaw,pitch]=fn(),a=yaw*rad,b=pitch*rad;
  const eye=[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)],right=[Math.cos(a),0,-Math.sin(a)],up=cross(eye,right);
  const extent=v=>mesh.hull.reduce((r,p)=>Math.max(r,Math.abs(dot(p,v))),0);
  const draw=makeRenderer(canvas),width=extent(right),height=extent(up);
  const render=()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return;
   const px=Math.min(2,1600/w);canvas.width=Math.round(w*px);canvas.height=Math.round(h*px);
   const k=Math.min(w*.9/width,h*.89/height);
   draw(mesh,{eye,right,up,scale:[k/w,k/h]})
  };
  new ResizeObserver(render).observe(canvas)
 }
})();
