'use strict';
// Y is up. Geometry, lighting and the camera stay local to the browser.
const TAU = Math.PI*2, rad=TAU/360;
const plus=(a,b)=>a.map((v,i)=>v+b[i]), minus=(a,b)=>a.map((v,i)=>v-b[i]),
 times=(a,s)=>a.map(v=>v*s), unit=a=>times(a,1/(Math.hypot(...a)||1)),
 cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],
 dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const palette=new Map();
function rgb(c){
 if(!palette.has(c))palette.set(c,[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255));
 return palette.get(c)
}
class Mesh{
 constructor(){this.data=[];this.labels=[];this.bounds=[];this.groups=[];this.primitives=[]}
 begin(){this.groups.push({start:this.data.length,id:this.groups.length})}
 finish(){this.groups.at(-1).end=this.data.length}
 label(pos,name,help,accent){this.labels.push({pos,name,help,accent})}
 v(p,n,c){this.data.push(...p,...n,...c)}
 tri(a,b,c,color,n){
  const normal=n||unit(cross(minus(b,a),minus(c,a)));
  this.v(a,normal,color);this.v(b,normal,color);this.v(c,normal,color)
 }
 quad(a,b,c,d,color,n){
  this.tri(a,b,c,color,n);this.tri(a,c,d,color,n)
 }
 // A rounded cuboid made from six stitched face grids.
 box(x,y,z,w,h,d,color,r=0){
  this.primitives.push(this.data.length);
  const mid=[x,y,z],s=[w/2,h/2,d/2],c=rgb(color);
  r=Math.min(r,...s.map(v=>v*.92));
  for(let i=0;i<3;i++)for(let sign of [-1,1]){
   let j=(i+1)%3,k=(i+2)%3;
   const grid=t=>r?[ -s[t],-s[t]+r,s[t]-r,s[t] ]:[-s[t],s[t]];
   let rows=grid(j).map(a=>grid(k).map(b=>{
    let p=[];p[i]=s[i]*sign;p[j]=a;p[k]=b;
    let q=p.map((v,t)=>clamp(v,-s[t]+r,s[t]-r));
    let n=unit(minus(p,q));if(!r)n[i]=sign;
    return [plus(mid,plus(q,times(n,r))),n]
   }));
   for(let u=1;u<rows.length;u++)for(let v=1;v<rows.length;v++){
    let a=rows[u-1][v-1],b=rows[u][v-1],e=rows[u][v],f=rows[u-1][v];
    for(let pt of [a,b,e,a,e,f])this.v(pt[0],pt[1],c)
   }
  }
 }
 tube(points,r,color,count=12){
  this.primitives.push(this.data.length);
  let c=rgb(color),prev,tangent,normal;
  points.forEach((p,i)=>{
   tangent=unit(minus(points[Math.min(points.length-1,i+1)],points[Math.max(0,i-1)]));
   if(!i)normal=unit(cross(tangent,Math.abs(tangent[1])>.9?[1,0,0]:[0,1,0]));
   const binormal=unit(cross(tangent,normal));normal=unit(cross(binormal,tangent));
   const ring=Array.from({length:count},(_,j)=>{
    let a=j*TAU/count,n=plus(times(normal,Math.cos(a)),times(binormal,Math.sin(a)));
    return [plus(p,times(n,r)),n]
   });
   for(let j=0;j<count;j++){
    let t=(j+1)%count;
    if(prev)for(let el of [prev[j],prev[t],ring[t],prev[j],ring[t],ring[j]])this.v(el[0],el[1],c);
    if(!i||i===points.length-1)this.tri(p,ring[j][0],ring[t][0],c,times(tangent,i?1:-1))
   }
   prev=ring
  })
 }
 rod(a,b,r,c,n=16){this.tube([a,b],r,c,n)}
 ball(p,r,color){
  this.primitives.push(this.data.length);
  const c=rgb(color),vec=(i,j)=>[Math.cos(i)*Math.cos(j),Math.sin(i),Math.cos(i)*Math.sin(j)];
  for(let i=0;i<8;i++)for(let j=0;j<12;j++){
   let a=(i-4)*TAU/16,b=j*TAU/12,h=TAU/16,k=TAU/12;
   for(let n of [vec(a,b),vec(a+h,b),vec(a+h,b+k),vec(a,b),vec(a+h,b+k),vec(a,b+k)])this.v(plus(p,times(n,r)),n,c)
  }
 }
 freeze(){
  this.data=new Float32Array(this.data);
  const low=[Infinity,Infinity,Infinity],high=times(low,-1);
  for(let i=0;i<this.data.length;i+=9)for(let j=0;j<3;j++){
   low[j]=Math.min(low[j],this.data[i+j]);high[j]=Math.max(high[j],this.data[i+j])
  }
  this.center=times(plus(low,high),.5);
  this.hull=[];
  const seen=new Set();
  for(let i=0;i<this.data.length;i+=9){
   const p=[this.data[i],this.data[i+1],this.data[i+2]],key=p.map(n=>Math.round(n*45)).join(',');
   if(!seen.has(key)){seen.add(key);this.hull.push(minus(p,this.center))}
  }
 }
}
function makeRenderer(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
 if(!gl)return rasterizer(canvas);
 function shader(kind,source){
  let sh=gl.createShader(kind);gl.shaderSource(sh,'#version 300 es\n'+source);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  return sh
 }
 const program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec3 color;
 uniform vec3 right,up,eye,center,target;
 uniform vec2 scale;
 uniform bool depthPass;
 out vec3 n,base,shadowCoord;
 void main(){
  vec3 p=pos-center;
  vec3 light=normalize(vec3(-.52,1.,.48));
  vec3 lx=normalize(cross(vec3(0.,1.,0.),light));
  vec3 ly=cross(light,lx);
  vec3 coord=vec3(dot(p,lx),dot(p,ly),-dot(p,light))*.13;
  shadowCoord=coord*.5+.5;p=pos-target;n=normal;base=color;
  gl_Position=depthPass?vec4(coord,1.):vec4(dot(p,right)*scale.x,dot(p,up)*scale.y,-dot(p,eye)*.09,1.);
 }`));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 in vec3 n,base,shadowCoord;
 uniform vec3 eye;
 uniform highp sampler2DShadow shadows;
 uniform bool depthPass;
 out vec4 pixel;
 void main(){
  if(depthPass){pixel=vec4(1.);return;}
  vec3 N=normalize(n),L=normalize(vec3(-.52,1.,.48));
  float diff=max(0.,dot(N,L)),lit=0.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
   lit+=texture(shadows,shadowCoord+vec3(float(x)*.0013,float(y)*.0013,-.0015-.001*(1.-diff)))/9.;
  }
  float gloss=pow(max(dot(N,normalize(L+eye)),0.),26.)*.27;
  float rim=pow(1.-max(0.,dot(N,eye)),3.)*.07;
  vec3 fill=vec3(.63,.69,.78)+.11*N.y+.12*max(0.,dot(N,normalize(vec3(1.,.3,.2))));
  vec3 color=base*(fill+vec3(.39,.34,.28)*diff*lit)+gloss*lit+rim*vec3(.6,.8,1.);
  pixel=vec4(color,1.);
 }`));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 const u={};for(let k of ['right','up','eye','center','target','scale','depthPass'])u[k]=gl.getUniformLocation(program,k);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
 const tex=gl.createTexture(),fbo=gl.createFramebuffer();
 gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,1536,1536,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 for(let [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 let cache;
 return (mesh,view)=>{
  let draw=()=>{gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,mesh.data.length/9)};
  if(cache!==mesh||mesh.changed){
   mesh.changed=false;
   gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.STATIC_DRAW);gl.uniform3fv(u.center,mesh.center);
   gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,1536,1536);
   gl.uniform1i(u.depthPass,1);draw();gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,tex);
   cache=mesh
  }
  gl.uniform3fv(u.target,view.center||mesh.center);
  gl.uniform1i(u.depthPass,0);gl.viewport(0,0,canvas.width,canvas.height);
  for(let k of ['eye','right','up'])gl.uniform3fv(u[k],view[k]);
  gl.uniform2fv(u.scale,view.scale);draw()
 }
}
// If hardware acceleration is unavailable, rasterize the same triangles with a depth buffer.
function rasterizer(canvas){
 const ctx=canvas.getContext('2d');
 return (mesh,v)=>{
  let w=canvas.width,h=canvas.height,im=ctx.createImageData(w,h),buf=new Float32Array(w*h).fill(-Infinity);
  const a=mesh.data,light=unit([-.52,1,.48]),p=[[],[],[]];
  for(let i=0;i<a.length;i+=27){
   for(let k=0;k<3;k++){
    let j=i+k*9,mid=v.center||mesh.center,q=[a[j]-mid[0],a[j+1]-mid[1],a[j+2]-mid[2]];
    p[k][0]=(1+dot(q,v.right)*v.scale[0])*w*.5;p[k][1]=(1-dot(q,v.up)*v.scale[1])*h*.5;p[k][2]=dot(q,v.eye)
   }
   const [[x,y,z],[X,Y,Z],[s,t,r]]=p,det=(X-x)*(t-y)-(Y-y)*(s-x);
   if(Math.abs(det)<.0001)continue;
   const x0=Math.max(0,Math.floor(Math.min(x,X,s))),x1=Math.min(w-1,Math.ceil(Math.max(x,X,s))),y0=Math.max(0,Math.floor(Math.min(y,Y,t))),y1=Math.min(h-1,Math.ceil(Math.max(y,Y,t)));
   let L=(.71+.34*Math.max(0,dot(light,[a[i+3],a[i+4],a[i+5]]))+.08*a[i+4])*255;
   for(let b=y0;b<=y1;b++)for(let c=x0;c<=x1;c++){
    let m=((c-x)*(t-y)-(b-y)*(s-x))/det,n=((b-y)*(X-x)-(c-x)*(Y-y))/det;
    if(m<-.00001||n<-.00001||m+n>1.00001)continue;
    let depth=z+(Z-z)*m+(r-z)*n,j=b*w+c;if(depth<=buf[j])continue;buf[j]=depth;
    for(let l=0;l<3;l++)im.data[4*j+l]=a[i+6+l]*L;im.data[4*j+3]=255
   }
  }
  ctx.putImageData(im,0,0)
 }
}
