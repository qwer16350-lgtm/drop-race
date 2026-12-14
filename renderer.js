// WebGL2 world renderer. World units are 640x360, the HUD stays at display density.
// Keep draw order across transparent sprites. A batch ends at blend/target changes.
const display=c
let gpu=null
function beginWorld(){
 if(!gpu)return
 gpu.begin()
 c=gpu
}
function disableGPU(error){
 console.warn('Using Canvas fallback',error)
 gpu=null;c=display
 scene.dataset.renderer='canvas'
}
class RaceGL{
 constructor(){
  const canvas=document.createElement('canvas')
  const gl=canvas.getContext('webgl2',{alpha:false,depth:false,stencil:false,antialias:false})
  if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<2048)throw Error('WebGL2 unavailable')
  this.canvas=canvas;this.gl=gl
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();disableGPU('context lost')})
  const program=(vert,frag)=>{
   const p=gl.createProgram()
   for(const [kind,code] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
    const shader=gl.createShader(kind)
    gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+code)
    gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(p,shader);gl.deleteShader(shader)
   }
   gl.linkProgram(p)
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
   return p
  }
  this.batch=program(`
   layout(location=0) in vec4 pos;
   layout(location=1) in vec4 bounds;
   layout(location=2) in vec4 tint;
   layout(location=3) in vec4 params;
   uniform vec2 size;
   out vec2 uv;
   flat out vec4 rect,col,fx;
   void main(){
    gl_Position=vec4(pos.xy/size*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
    uv=pos.zw;rect=bounds;col=tint;fx=params;
   }`,`
   uniform highp sampler2DArray atlas;
   in vec2 uv;
   flat in vec4 rect,col,fx;
   out vec4 outColor;
   vec4 tex(vec2 p){
    return texture(atlas,vec3((rect.xy+clamp(p,vec2(.5),rect.zw-.5))/2048.,fx.y));
   }
   vec4 tap(vec2 p){
    if(any(lessThan(p,vec2(0.)))||any(greaterThanEqual(p,rect.zw)))return vec4(0.);
    return tex(p);
   }
   void main(){
    int mode=int(fx.x);
    if(mode==0){outColor=col;return;}
    if(mode==6){outColor=col*max(0.,1.-length(uv));return;}
    vec4 v;
    if(mode==1)v=tex(uv);
    else if(mode==2)v=tex(floor(uv)+.5);
    else if(mode==8){
     vec2 normal=uv/rect.zw-.5;
     float f=.5+dot(normal,fx.zw);
     float a=mix(0.,.459,clamp((f-.36)/.34,0.,1.));
     a=mix(a,1.,clamp((f-.7)/.24,0.,1.));
     vec3 color=mix(col.rgb,vec3(1.,.984,.902),clamp((f-.94)/.06,0.,1.));
     outColor=vec4(color,1.)*(col.a*a*tex(uv).a);return;
    }
    else if(mode==3||mode==9){
     // Shutter samples stay inside this cell, including on a packed atlas.
     vec4 trail=vec4(0.);
     for(int i=0;i<20;i++){
      float u=(float(i)+.5)/20.;
      trail+=tap(uv+fx.zw*u)*(1.65-1.3*u);
     }
     // Preserve the pixel grid under magnification, with a narrow
     // transition at texel edges so the rotating sprite does not shimmer.
     vec2 footprint=clamp(fwidth(uv),vec2(.32),vec2(1.));
     vec2 center=floor(uv)+.5;
     vec4 body=tap(center+clamp((uv-center)/footprint,-.499,.499));
     v=mix(trail*.05,body,mode==9?.51:col.r);
     // Match Canvas destination-over. The moving hull blocks the sky.
     v+=body*(1.-v.a);
    }else if(mode==7){
     v=vec4(0.);
     for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++)
      v+=tap(uv+vec2(i,j)*fx.zw)*float((3-abs(i))*(3-abs(j)))/81.;
    }else{
     float u=mode==4?uv.x:length(uv);
     v=tex(vec2(clamp(u,0.,1.)*255.+.5,.5));
    }
    if((mode==9||mode<=2&&col.b>0.)&&v.a>0.){
     vec3 p=v.rgb/v.a;
     float mask=smoothstep(12./255.,54./255.,p.b-max(p.r,p.g));
     float base=min(p.r,min(p.g,p.b));
     v.rgb=mix(v.rgb,clamp(base+(p.b-base)*col.rgb,0.,1.)*v.a,mask);
    }
    outColor=v*col.a;
   }`)
  this.post=program(`
   out vec2 uv;
   void main(){
    uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    gl_Position=vec4(uv*2.-1.,0.,1.);
   }`,`
   uniform sampler2D source;
   uniform vec2 stepUV;
   uniform float closeUp;
   in vec2 uv;
   out vec4 result;
   void main(){
    vec4 v=texture(source,uv);
    if(closeUp<0.){
     // Separable Gaussian with bilinear paired taps.
     result=v*.227027+
      (texture(source,uv+stepUV*1.384615)+texture(source,uv-stepUV*1.384615))*.316216+
      (texture(source,uv+stepUV*3.230769)+texture(source,uv-stepUV*3.230769))*.070270;
     return;
    }
    vec3 a=v.rgb;
    vec3 hi=1.-2.*(1.-a)*(1.-a);
    a=mix(a,mix(2.*a*a,hi,step(vec3(.5),a)),.095);
    vec3 k=vec3(88.,131.,167.)/255.;
    vec3 d=mix(((16.*a-12.)*a+4.)*a,sqrt(a),step(vec3(.25),a));
    a+=.32*(2.*k-1.)*mix(a*(1.-a),d-a,step(vec3(.5),k));
    float r=clamp((length((uv-.5)*vec2(640.,360.))-105.)/265.,0.,1.);
    float edge=11.*min(r/.58,1.)+35.*max(0.,(r-.58)/.42);
    result=vec4(mix(a,vec3(6.,11.,26.)/255.,closeUp*edge/255.),1.);
   }`)
  this.size=gl.getUniformLocation(this.batch,'size')
  this.step=gl.getUniformLocation(this.post,'stepUV')
  this.close=gl.getUniformLocation(this.post,'closeUp')
  gl.useProgram(this.batch)
  gl.uniform1i(gl.getUniformLocation(this.batch,'atlas'),1)
  this.buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer)
  this.data=new Float32Array(16*6*4096)
  gl.bufferData(gl.ARRAY_BUFFER,this.data.byteLength,gl.STREAM_DRAW)
  for(let i=0;i<4;i++){
   gl.enableVertexAttribArray(i)
   gl.vertexAttribPointer(i,4,gl.FLOAT,false,64,i*16)
  }
  this.n=0
  this.stack=[];this.cache=new WeakMap();this.inks=new Map();this.ramps=new Map()
  this.pages=matchMedia('(pointer:coarse)').matches?4:5
  this.shelves=Array.from({length:this.pages},()=>({rows:[],top:0,version:0}))
  this.evict=0
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_2D_ARRAY,gl.createTexture())
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.RGBA8,2048,2048,this.pages)
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
  gl.activeTexture(gl.TEXTURE0)
  if(gl.getError())throw Error('atlas allocation')
  this.targets=[]
 }
 resize(){
  const gl=this.gl,w=scene.width,h=scene.height
  this.canvas.width=w;this.canvas.height=h
  for(const {texture,fb} of this.targets){gl.deleteTexture(texture);gl.deleteFramebuffer(fb)}
  this.targets=Array.from({length:3},()=>{
   const texture=gl.createTexture(),fb=gl.createFramebuffer()
   gl.bindTexture(gl.TEXTURE_2D,texture)
   gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h)
   for(let dir of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,dir,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0)
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('render target')
   return {texture,fb}
  })
  gl.viewport(0,0,w,h)
  gl.useProgram(this.batch);gl.uniform2f(this.size,w,h)
 }
 begin(){
  if(this.canvas.width!==scene.width||this.canvas.height!==scene.height)this.resize()
  this.state={m:new DOMMatrix().scaleSelf(renderScale),globalAlpha:1,globalCompositeOperation:'source-over',imageSmoothingEnabled:false,filter:'none',fillStyle:'#000000'}
  this.stack.length=0
  this.target(0)
 }
 target(id){
  this.flush()
  const g=this.gl
  g.bindFramebuffer(g.FRAMEBUFFER,this.targets[id].fb)
  g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)
  this.current=id
 }
 pass(from,to,x,y,grade=-1,over=false){
  const g=this.gl
  g.useProgram(this.post)
  g.bindFramebuffer(g.FRAMEBUFFER,this.targets[to]?.fb||null)
  g.bindTexture(g.TEXTURE_2D,this.targets[from].texture)
  if(over){g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)}
  else g.disable(g.BLEND)
  g.uniform2f(this.step,x/640,y/360);g.uniform1f(this.close,grade)
  g.drawArrays(g.TRIANGLES,0,3)
 }
 blur(radius,foreground=false){
  this.flush()
  const r=radius*.27
  this.pass(this.current,2,r,0)
  this.pass(2,0,0,r,-1,foreground)
  this.current=0
 }
 present(close){
  this.flush();this.pass(0,-1,0,0,close)
  display.drawImage(this.canvas,0,0,640,360)
  c=display
 }
 flush(){
  if(!this.n)return
  const g=this.gl
  g.useProgram(this.batch)
  g.enable(g.BLEND)
  g.blendFunc(g.ONE,this.screen?g.ONE_MINUS_SRC_COLOR:g.ONE_MINUS_SRC_ALPHA)
  g.bufferSubData(g.ARRAY_BUFFER,0,this.data,0,this.n)
  g.drawArrays(g.TRIANGLES,0,this.n/16)
  this.n=0
 }
 cell(src){
  const old=this.cache.get(src)
  if(old&&this.shelves[old.page].version===old.version)return old
  const w=src.width,h=src.height
  if(max(w,h)>2048)throw Error('Oversize sprite '+[w,h])
  const height=Math.ceil(h/8)*8
  let page,row
  for(let i=0;i<this.pages;i++){
   row=this.shelves[i].rows.find(r=>r.height===height&&r.x+w<=2048)
   if(row){page=i;break}
  }
  if(!row){
   page=this.shelves.findIndex(p=>p.top+height<=2048)
   if(page<0){
    this.flush()
    page=this.evict++%this.pages
    const p=this.shelves[page];p.rows=[];p.top=0;p.version++
   }
   const p=this.shelves[page]
   row={x:0,y:p.top,height};p.top+=height;p.rows.push(row)
  }
  const g=this.gl,x=row.x,y=row.y
  row.x+=w
  g.activeTexture(g.TEXTURE1)
  g.texSubImage3D(g.TEXTURE_2D_ARRAY,0,x,y,page,w,h,1,g.RGBA,g.UNSIGNED_BYTE,src)
  g.activeTexture(g.TEXTURE0)
  const cell={x,y,w,h,page,version:this.shelves[page].version}
  this.cache.set(src,cell)
  return cell
 }
 save(){this.stack.push(this.state);this.state={...this.state,m:DOMMatrix.fromMatrix(this.state.m)}}
 restore(){this.state=this.stack.pop()}
 getTransform(){return DOMMatrix.fromMatrix(this.state.m)}
 translate(x,y){this.state.m.translateSelf(x,y)}
 scale(x,y){this.state.m.scaleSelf(x,y)}
 rotate(a){this.state.m.rotateSelf(a*180/PI)}
 transform(...args){this.state.m.multiplySelf(new DOMMatrix(args))}
 ink(key){
  let rgba=this.inks.get(key)
  if(!rgba){
   const hex=key.slice(1)
   rgba=[0,2,4,6].map(i=>i>=hex.length?1:parseInt(hex.slice(i,i+2),16)/255)
   this.inks.set(key,rgba)
  }
  return rgba
 }
 setup(mode,cell,alpha,dx=0,dy=0,sharp=0){
  const screen=this.globalCompositeOperation==='screen'
  if(screen!==this.screen||this.n>this.data.length-8192)this.flush()
  this.screen=screen
  const col=this.tint??=new Float32Array(12)
  col[0]=cell?.x||0;col[1]=cell?.y||0;col[2]=cell?.w||1;col[3]=cell?.h||1
  col[4]=sharp;col[5]=col[6]=0;col[7]=sat(alpha)
  col[8]=mode;col[9]=cell?.page||0;col[10]=dx;col[11]=dy
 }
 vertex(x,y,u,v){
  const m=this.state.m,d=this.data,i=this.n
  d[i]=m.a*x+m.c*y+m.e;d[i+1]=m.b*x+m.d*y+m.f
  d[i+2]=u;d[i+3]=v;d.set(this.tint,i+4)
  this.n+=16
 }
 quad(x,y,w,h,u,v,U,V){
  this.vertex(x,y,u,v);this.vertex(x+w,y,U,v);this.vertex(x+w,y+h,U,V)
  const i=this.n
  this.data.copyWithin(i,i-48,i-32)
  this.data.copyWithin(i+16,i-16,i)
  this.n+=32;this.vertex(x,y+h,u,V)
 }
 rim(src,x,y,w,h,dir,color){
  const u=cos(dir*PI/4)*w,v=sin(dir*PI/4)*h,den=1.02*(u*u+v*v)
  this.setup(8,this.cell(relief(src)),this.globalAlpha,u*w/den,v*h/den)
  this.tint.set(this.ink(color).slice(0,3),4)
  this.quad(x,y,w,h,0,0,src.width,src.height)
 }
 paintHull(){
  if(!this.livery)return
  const [r,g,b]=this.ink(fleet[this.livery]),k=1/(125/255+.5*max(r,g,b))
  this.tint[4]=r*k;this.tint[5]=g*k;this.tint[6]=b*k
 }
 drawImage(src,x,y,w=src.width,h=src.height,X,Y,W,H){
  if(!this.globalAlpha||!w||!h)return
  const cell=this.cell(src)
  const blur=this.filter!=='none'?parseFloat(this.filter.slice(5))/renderScale:0
  this.setup(blur?7:this.imageSmoothingEnabled?1:2,cell,this.globalAlpha,blur*src.width/w,blur*src.height/h)
  this.paintHull()
  if(X!==undefined)this.quad(X,Y,W,H,x,y,x+w,y+h)
  else this.quad(x,y,w,h,0,0,cell.w,cell.h)
 }
 shutter(src,w,h,dx,dy){
  const cell=this.cell(src),kx=cell.w/w,ky=cell.h/h
  const l=max(0,dx),top=max(0,dy),r=max(0,-dx),bottom=max(0,-dy)
  this.setup(this.livery?9:3,cell,this.globalAlpha,dx*kx,dy*ky,.51+.05*smooth((h-90)/90))
  this.paintHull()
  this.quad(-w/2-l,-h/2-top,w+l+r,h+top+bottom,-l*kx,-top*ky,cell.w+r*kx,cell.h+bottom*ky)
 }
 createLinearGradient(x,y,X,Y){
  return {x,y,dx:X-x,dy:Y-y,stops:[],addColorStop(at,col){this.stops.push([at,col])}}
 }
 createRadialGradient(x,y,r,X,Y,R){
  return Object.assign(this.createLinearGradient(x,y,X,Y),{radius:R})
 }
 paint(col){
  if(typeof col==='string'){
   this.solid(col,0)
   return
  }
  const key=col.stops.join('|')
  let src=this.ramps.get(key)
  if(!src){
   const b=layer(256,1),g=b.createLinearGradient(0,0,256,0)
   for(const [at,color] of col.stops)g.addColorStop(at,color)
   b.fillStyle=g;b.fillRect(0,0,256,1)
   src=b.canvas;this.ramps.set(key,src)
  }
  this.setup(col.radius?5:4,this.cell(src),this.globalAlpha)
 }
 solid(col,mode){
  const [r,g,b,a]=this.ink(col),opacity=sat(this.globalAlpha)*a
  this.setup(mode,null,opacity)
  this.tint[4]=r*opacity;this.tint[5]=g*opacity;this.tint[6]=b*opacity
 }
 glow(x,y,r,col){
  this.solid(col,6)
  this.quad(x-r,y-r,2*r,2*r,-1,-1,1,1)
 }
 point(x,y){
  const g=this.fillStyle
  if(typeof g==='string')this.vertex(x,y,0,0)
  else if(g.radius)this.vertex(x,y,(x-g.x)/g.radius,(y-g.y)/g.radius)
  else this.vertex(x,y,((x-g.x)*g.dx+(y-g.y)*g.dy)/(g.dx**2+g.dy**2||1),0)
 }
 fillRect(x,y,w,h){
  this.paint(this.fillStyle)
  if(typeof this.fillStyle==='string')this.quad(x,y,w,h,0,0,1,1)
  else{
   this.point(x,y);this.point(x+w,y);this.point(x+w,y+h)
   this.point(x,y);this.point(x+w,y+h);this.point(x,y+h)
  }
 }
 beginPath(){this.path=[]}
 closePath(){}
 moveTo(x,y){this.lineTo(x,y)}
 lineTo(x,y){this.path.push(x,y)}
 quadraticCurveTo(cx,cy,x,y){
  const x0=this.path.at(-2),y0=this.path.at(-1)
  for(let j=1;j<=6;j++){
   const t=j/6,u=1-t
   this.lineTo(u*u*x0+2*u*t*cx+t*t*x,u*u*y0+2*u*t*cy+t*t*y)
  }
 }
 ellipse(x,y,w,h,angle,a,b){
  for(let j=0;j<=24;j++){
   const t=a+(b-a)*j/24
   this.lineTo(x+w*cos(t),y+h*sin(t))
  }
 }
 arc(x,y,r,a,b){this.ellipse(x,y,r,r,0,a,b)}
 fill(){
  const p=this.path
  this.paint(this.fillStyle)
  for(let i=2;i<p.length-2;i+=2){
   this.point(p[0],p[1]);this.point(p[i],p[i+1]);this.point(p[i+2],p[i+3])
  }
 }
 stroke(path){
  this.solid(this.strokeStyle,0)
  for(const [x,y,X,Y] of path.segments){
   const dx=X-x,dy=Y-y,s=this.lineWidth/(2*(Math.hypot(dx,dy)||1)),u=-dy*s,v=dx*s
   this.vertex(x-u,y-v,0,0);this.vertex(X-u,Y-v,0,0);this.vertex(X+u,Y+v,0,0)
   this.vertex(x-u,y-v,0,0);this.vertex(X+u,Y+v,0,0);this.vertex(x+u,y+v,0,0)
  }
 }
}
class BoltPath{
 constructor(){this.segments=[]}
 moveTo(x,y){this.x=x;this.y=y}
 lineTo(x,y){this.segments.push([this.x,this.y,x,y]);this.moveTo(x,y)}
}
for(const k of ['globalAlpha','globalCompositeOperation','imageSmoothingEnabled','fillStyle','filter']){
 Object.defineProperty(RaceGL.prototype,k,{get(){return this.state[k]},set(v){this.state[k]=v}})
}
scene.dataset.renderer='canvas'
if(!new URLSearchParams(location.search).has('canvas')){
 try{gpu=new RaceGL();scene.dataset.renderer='webgl2'}catch(e){disableGPU(e)}
}
