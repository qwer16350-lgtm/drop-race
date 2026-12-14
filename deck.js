const deck=layer(640,135)
function engrave(){
 const rect=(x,y,w,h,col)=>box(x,y,w,h,col,deck)
 const edge='#14111c'
 const project=(u,v)=>Math.round(320+u*(1+v*.009))
 for(let v=0;v<135;v++){
  const row=floor(Math.log(1+v*.009)*10)
  for(let i=-5;i<5;i++){
   const l=project(i*73,v),r=project((i+1)*73,v)
   rect(l,v,r-l,1,row%2?'#282332':'#24202d')
   rect(l,v,1+v*.012,1,edge);rect(l+2+v*.012,v,1,1,'#463441')
   if(i===-4||i===2){
    rect(l+5,v,r-l-10,1,'#14121d')
    if(v%4)rect(l+5,v,r-l-10,1,'#342731')
    if(v%4===1)rect(l+5,v,r-l-10,1,'#694337')
   }
  }
 }
 for(let j=0;j<9;j++){
  const y=(Math.exp(j/10)-1)/.009
  rect(0,y,640,2,edge);rect(0,y+2,640,1,'#533946')
  for(let i=-4;i<=4;i++){
   const x=project(73*i,y)
   for(let s of [-1,1]){
    rect(x+s*8,y+5,3,3,edge);rect(x+s*8,y+5,2,1,'#856253')
   }
  }
 }
 for(let i=0;i<1800;i++)rect(table[i]*640,table[i+92]*135,table[i+17]*6,1,i%4?'#110e1844':'#b08c7136')
 for(const x of [138,320,502]){
  for(let j=0;j<160;j++){
   if(j%40>32)continue
   const a=j*PI/80
   rect(x+72*cos(a),43+18*sin(a),3,2,'#a3713d')
  }
 }
 for(let j=0;j<2;j++){
  const x=j?574:39
  for(let i=0;i<115;i++){
   const y=table[i]*115
   rect(x+(table[6+i]-.5)*(34+y*.57),y,table[i+42]*18,1,'#ed662650')
  }
 }
}
engrave()
function landingGround(t){
 c.drawImage(cloud.canvas,0,-130)
 glow(320,156,242,'#ff8532bc')
 for(let i=0;i<3;i++)cityLayer(i,-160,-73+i*17,1,t,1)
 c.drawImage(deck.canvas,0,206)
 box(0,194,640,14,'#100f1b');box(0,194,640,2,'#77443e')
 for(let x=0;x<640;x+=32){
  for(let j=0;j<3;j++)poly('#b06b32',[x+4+j*9,197,x+8+j*9,197,x+3+j*9,204,x-1+j*9,204])
 }
 for(let i=0;i<=7;i++){
  const x=5+i*90
  box(x-7,191,14,21,oil);box(x-6,192,12,2,'#63515a')
  box(x-4,196,8,4,'#ffe787')
  glow(x,198,19,'#ff611bb5')
 }
 for(const x of [48,593])glow(x,212,82+6*sin(t*7+x),'#ff68243e')
 for(let i=0;i<48;i++){
  const v=(i*73+t*(19+i%31))%195
  const x=(i*163+v*.2+9*cos(t+i))%640
  box(x,213-v,1,2,i%3?'#ffa33c':'#ffec9c')
 }
}
function shadow(x,y,w,h){
 c.fillStyle='#040611cf'
 c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fill()
}

// Contact occlusion and the shadow projected from the lit hatch.
const contactMask=layer(128,32)
contactMask.scale(1,.25)
const densityRamp=contactMask.createRadialGradient(64,64,0,64,64,64)
densityRamp.addColorStop(0,'#020214')
densityRamp.addColorStop(.47,'#030412c9')
densityRamp.addColorStop(1,'#06041300')
box(0,0,128,128,densityRamp,contactMask)
function floorShade(x,y,w,h,strength){
 c.save()
 c.globalAlpha*=strength
 c.drawImage(contactMask.canvas,x-w,y-h,w*2,h*2)
 c.restore()
}
const shadowSteps=[]
function shadowStep(step){
 const b=layer(80,88),soft=layer(80,88)
 b.drawImage(troops[0][step],8,8)
 b.globalCompositeOperation='source-in'
 const fade=b.createLinearGradient(0,8,0,80)
 fade.addColorStop(0,'#05051b52')
 fade.addColorStop(.52,'#060515ba')
 fade.addColorStop(1,'#02030ef0')
 box(0,0,80,88,fade,b)
 soft.filter='blur(1.65px)'
 soft.drawImage(b.canvas,0,0)
 soft.filter='none'
 soft.globalAlpha=.53
 soft.drawImage(b.canvas,0,0)
 return soft.canvas
}
function marineShadow(x,y,walk){
 const step=floor(walk*8)%4
 const size=(1+.24*walk)*(.74+.26*walk)
 const cast=shadowSteps[step]??=shadowStep(step)
 c.save()
 c.translate(x,y-1)
 c.scale(size,size)
 c.save()
 c.imageSmoothingEnabled=true
 c.globalAlpha=.76+.18*walk
 // A flipped silhouette fans out from the two boots along the deck.
 c.transform(1,0,(320-x)/900,-.26-.09*walk,0,0)
 c.drawImage(cast,-40,-78)
 c.restore()
 floorShade(0,0,30,5,.53)
 for(const side of [-1,1]){
  const lifted=step===(side===1?1:3)
  floorShade(side*13,lifted?-4:0,lifted?12:10,lifted?4:2.9,lifted?.39:1)
 }
 c.restore()
}
