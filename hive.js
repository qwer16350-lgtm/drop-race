// Cached skyline plates. All architecture is built on the pixel grid.
function district(depth){
 const b=layer(960,600)
 const shade=['#593341','#321f32','#100f20'][depth],lit=['#85444b','#623143','#392435'][depth]
 const trim=['#a4584e','#9d4a3c','#804039'][depth]
 const r=(x,y,w,h,k=shade)=>box(x,y,w,h,k,b)
 const spire=(x,y,w,h,k)=>poly(k,[x,y-h,x+w,y,x-w,y],b)
 function tower(x,y,w,h){
  const l=x-w
  r(l,y,w*2,h);r(l,y,3,h,lit);r(l,y,w*2,2,trim)
  r(x+2,y,3,h,lit)
  for(let j=0;j<7;j++){
   let dy=y+j*32
   r(l-2,dy,w*2+4,4);r(l-2,dy,w*2,1,lit)
   for(let i=l+5;i<x+w-4;i+=6){
    r(i,dy+7,3,16,lit)
    spire(i+1,dy+7,2,4,lit)
    if(rand()<.52)r(i+1,dy+8,1,floor(rand()*10)+3,rand()<.5?'#ff8b41':'#d04b32')
   }
  }
  for(let j of [-1,1]){
   let xx=x+j*(w-1)
   r(xx-2,y-12,5,h+12);r(xx-2,y-12,1,h,lit)
   spire(xx,y-11,3,w+4,shade)
  }
  if(rand()<.67){
   spire(x,y,w-2,w*3,shade);spire(x-3,y,w/3,w*2,lit)
   r(x-1,y-w*3-14,2,24)
   r(x-1,y-w*3-14,2,2,'#ff4833')
   glow(x,y-w*3-14,7,'#ff46167a',b)
  }else{
   r(x-3,y-34,5,35);r(x-4,y-31,8,2,lit);r(x-3,y-34,5,2,hot)
  }
 }
 if(depth<2){
  for(let i=0;i<95;i++){
   let x=floor(rand()*960),y=165+floor(rand()*144)+depth*43
   tower(x,y,5+floor(rand()*9),480)
  }
  for(let x=0;x<960;x+=108)tower(x,120+floor(rand()*141)+depth*34,14+floor(rand()*10),550)
 }else{
  for(const x of [119,187,770,864]){
   tower(x,161+floor(rand()*100),24,540)
   for(let j=0;j<3;j++)for(let i=0;i<160;i++)
    r(x+i-80,245+j*9+sin(i/160*PI)*44,1,2)
  }
 }
 sites[depth]=architecture(b,depth)
 return b.canvas
}
const skyline=[0,1,2].map(district)
const streak=layer(640,360)
for(let i=0;i<120;i++){
 let x=rand()*640,y=rand()*360
 box(x,y,1,1+floor(rand()*9),'#ffc07880',streak)
}
function skyRun(t,cam){
 const q=sat((t-10)/69),entry=smooth((t-12)/34)
 const speed=calm.matches?.42:2
 const distance=speed*((t-10)*155+q*q*3800)
 let offset=624-floor(distance)%624
 c.drawImage(cloud.canvas,-80,-624+offset)
 c.drawImage(cloud.canvas,-80,offset)
 box(0,0,640,360,'#07132d68')
 c.globalAlpha=1-entry
 box(0,0,640,360,'#03182bb5')
 glow(458,293,293,'#4488b877')
 c.globalAlpha=1
 glow(320,355,340,'#ff53104a')
 atmosphere(t,cam)
 fogBanks(t,cam)
 const city=smooth((t-51)/28)
 distantFleet(t,city,cam)
 for(let j=0;j<3;j++){
  const z=1+.025*(cam.zoom-1)*(1+j)
  let y=360-(city*(388+j*21))+j*30
  if(j===2)spires(t,cam,false)
  cityLayer(j,320-480*z-Math.tanh(cam.x/460)*26*(j+1),y,z,t,(j===2?1:.86)*smooth((t-50-j*3)/13))
 }
 c.globalAlpha=1
 box(0,0,640,360,'#080e243d')
 spires(t,cam,true)
 warzone(t,cam)
 let dy=floor(distance*2.8)%360
 c.globalAlpha=.52
 c.drawImage(streak.canvas,0,-dy);c.drawImage(streak.canvas,0,360-dy)
 c.globalAlpha=1
 for(let i=0;i<52;i++){
  let x=(i*139+28*sin(i+t*.45)+640)%640,y=385-((i*51+distance*(2+i%7*.65))%430)
  const len=(10+i%5*6)*(1+q*.85)
  const edge=x<84||x>556
  box(x,y-len,edge?1.5:1,len,edge?'#ffd4957d':'#ffe6bc36')
  box(x,y,1,2,'#ffac68');glow(x,y,5,'#ff4f1b60')
 }
}

// Tiny windows and deck ribs merge at distance. Bake focus only once.
const flotilla=[]
function cruiser(depth){
 const b=layer(200,74),ink='#191e32',steel='#464056',rim='#967177'
 const rect=(x,y,w,h,color)=>box(x,y,w,h,color,b)
 const shape=(col,...xy)=>poly(col,xy,b)
 for(let i=0;i<3;i++){
  const y=34+i*6
  glow(21,y,16,'#ff7c4cac',b)
  shape('#ff905995',0,y,28,y-2,28,y+2)
  rect(21,y-2,22,5,ink);rect(20,y-1,4,3,'#ffdb9c')
 }
 shape(ink,26,30,65,30,76,34,132,33,157,27,185,35,171,49,102,49,87,56,48,50,30,45)
 shape(steel,29,30,56,23,70,32,134,32,149,28,138,39,35,39)
 shape('#685161',145,30,157,26,186,35,157,37,146,44)
 shape(ink,157,37,186,35,168,44,154,48)
 rect(156,27,4,18,rim);rect(161,37,13,1,'#e59762')
 for(const [x,h,w] of [[38,13,7],[51,23,6],[61,18,10],[76,10,5],[98,8,4],[126,13,5]]){
  rect(x,34-h,w,h,ink);rect(x+1,34-h,2,h-3,steel)
  rect(x-2,36-h,w+4,3,ink);rect(x-1,36-h,w+2,1,rim)
  rect(x+2,27-h,1,8,ink);rect(x+2,26-h,1,1,'#ffa567')
 }
 for(let j=0;j<14;j++){
  const x=41+j*8
  rect(x,37,6,10,ink);rect(x,36,6,1,rim)
  rect(x+1,39,2,7,steel);rect(x+2,49,2,2+j%3,ink)
  for(let k=0;k<3;k++)if((j+k)%4)rect(x+3+k*2,41+(j%2),1,2,'#ffd48a')
  if(j%3===0){rect(x,30,5,4,ink);rect(x+4,31,6,1,ink)}
 }
 rect(64,57,1,8,ink);rect(90,53,2,7,ink)
 glow(54,15,6,'#fa5544ad',b)
 const out=layer(200,74)
 out.filter='blur('+(0.55+depth*.52)+'px)'
 out.drawImage(b.canvas,0,0)
 return out.canvas
}
function distantFleet(t,city,cam){
 if(city<=0)return
 c.save();c.imageSmoothingEnabled=true
 for(let i=2;i>=0;i--){
  const scale=.93-i*.2
  const x=126+i*204+(t-65)*(i===1?-1.5:1.9)-Math.tanh(cam.x/450)*18*scale
  const y=288-i*48-city*(218-i*42)
  c.globalAlpha=(.95-i*.14)*smooth(city*3.7)
  c.drawImage(flotilla[i]??=cruiser(i),x-100*scale,y-37*scale,200*scale,74*scale)
 }
 c.restore()
}
// Fast foreground parallax confined to the edges, leaving the duel clear.
function foregroundRush(t,cam){
 if(calm.matches)return
 if(cam.cut&&cam.cut.style==='추월'){
  const u=(t-cam.cut.at+1.52)/.54
  if(u>0&&u<1){
   const id=cam.cut.ids[1]
   c.save();c.filter='blur('+3*renderScale+'px)'
   c.globalAlpha=.76*sin(PI*u)
   c.drawImage(angles[race[id].color][2],-153+122*u,410-u*786,254,294)
   c.restore()
  }
 }
 for(const [i,at] of [63,68.7,74.4,77.9].entries()){
  const u=(t-at)/.77
  if(u<0||u>1)continue
  c.save();c.translate(i%2?640:0,390-u*690);c.scale(i%2?-1:1,1)
  for(let j=0;j<5;j++){
   const y=j*55
   poly('#0b0c18',[0,y,62,y+48,62,y+57,0,y+10])
   box(0,y,66,6,'#171627');box(0,y,66,1,'#a05037')
  }
  box(53,0,11,276,'#141321');box(63,0,2,276,'#5c3632')
  glow(58,4,20,'#ff3417ad');box(56,2,5,4,'#ff936c')
  c.restore()
 }
}
