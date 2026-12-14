let c=scene.getContext('2d',{alpha:false})
const {sin,cos,sqrt,floor,PI,abs,min,max}=Math
let renderScale=2
c.scale(renderScale,renderScale);c.imageSmoothingEnabled=false
const sat=x=>min(1,max(0,x)),smooth=x=>sat(x)**2*(3-2*sat(x))
let seed=793
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function layer(w,h){let el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d')}
function box(x,y,w,h,col,b=c){b.fillStyle=col;b.fillRect(Math.round(x),Math.round(y),w,h)}
function poly(col,pts,b=c){b.fillStyle=col;b.beginPath();for(let i=0;i<pts.length;i+=2)b.lineTo(Math.round(pts[i]),Math.round(pts[i+1]));b.closePath();b.fill()}
function glow(x,y,r,color,b=c){if(b.gl)return b.glow(x,y,r,color);let g=b.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');box(x-r,y-r,2*r,2*r,g,b)}
const table=Array.from({length:65536},rand)
function n(x,y){let i=floor(x),j=floor(y),u=smooth(x-i),v=smooth(y-j),k=i+j*256
return (table[k&65535]*(1-u)+table[k+1&65535]*u)*(1-v)+(table[k+256&65535]*(1-u)+table[k+257&65535]*u)*v}
function fb(x,y){return .44*n(x,y)+.26*n(2*x,2*y)+.16*n(4*x,4*y)+.09*n(9*x,9*y)+.05*n(19*x,19*y)}
const sky=layer(800,460),planet=layer(760,760),cloud=layer(800,720)
function texture(){
let colors=['#030612','#060a19','#0a1024','#101933','#192343','#252956','#413765','#674064','#b36661']
for(let y=0;y<460;y++)for(let x=0;x<800;x++){
let f=fb(x/136,y/86+x/155),a=fb(x/85+f*2,y/45+f*3)
let v=(a-.32)*13-abs(y+x*.46-421)/62+(rand()-.5)*.65
box(x,y,1,1,colors[min(8,max(0,floor(v)))],sky)}
for(let i=0;i<1800;i++){
let x=rand()*800,y=rand()*460
if(i<40){glow(x,y,8,'#79cbff66',sky);box(x-2,y,5,1,'#a9daff',sky);box(x,y-2,1,5,'#a9daff',sky)}
box(x,y,1,1,['#465773','#fce6bd','#87afc7','#556381'][i%4],sky)}
const sea=['#080e22','#0b1731','#102448','#163665','#1b4980','#206099','#3480a7','#55b6ce','#98e7ee']
const land=['#0c1124','#121831','#172442','#213857','#355472','#527795','#7c9aa8','#99b8c8','#cddde2']
for(let y=-380;y<380;y++)for(let x=-380;x<380;x++){
let d=sqrt(x*x+y*y)/346,X=x+380,Y=y+380
if(d>1){if(d<1.09)box(X,Y,1,1,'rgba(52,167,255,'+(.54*(1-(d-1)/.09)**4)+')',planet);continue}
let z=sqrt(1-d*d),u=x/(62+z*40)+4,v=y/(62+z*40)+4,f=fb(u,v),w=fb(u*3+f*2,v*3+f)
let light=sat(.25-x/567-y/540-z*.33),rim=(1-z)**6
let a=fb(u*3+f*3,v*5+w+f*5),clouds=max(0,a-.52)*4
let val=light*5+rim*4+clouds*(2+light*4)+w*1.5+(rand()-.5)*.7
let col=(f+w*.18>.61||clouds>.24?land:sea)[min(8,max(0,floor(val)))]
if(light<.54&&abs(f+w*.18-.625)<.029&&w>.47&&rand()<.19)col=rand()<.25?'#ffdd85':'#c47446'
if(d>.989)col=d>.996?'#dcffff':'#71cfff'
box(X,Y,1,1,col,planet)}
for(let y=0;y<720;y++)for(let x=0;x<800;x++){
let f=fb(x/151,y/84),v=fb(x/96+f*2,y/60+f*2)
box(x,y,1,1,['#141528','#202138','#34304a','#544054','#805462','#b7685a','#ee915b','#ffcf83'][min(7,max(0,floor((v-.24)*13+rand()*.4)))],cloud)}
for(let i=0;i<96;i++){
cloud.globalAlpha=1-smooth(i/96)
cloud.drawImage(cloud.canvas,0,624+i,800,1,0,i,800,1)}
cloud.globalAlpha=1
}
texture()
const fleet=['#356fc7','#af3431','#2d907f','#9c709d','#b37c38','#657990']
// Separate hue, chroma and value so adjacent entries stay distinct.
for(let k=0;fleet.length<200;k++){
 const h=(k*2.291796+1.23)%6,s=[.64,.91,.43,.77][k%4],v=[228,198,247][k%3]
 const hex=[5,3,1].map(j=>Math.round(v*(1-s*max(0,min(1,(j+h)%6,4-(j+h)%6)))).toString(16).padStart(2,'0')).join('')
 if(!fleet.includes('#'+hex))fleet.push('#'+hex)
}
// Extend individual armour highlights into a tapered streak behind the hull.
const streakCache=new WeakMap()
function streakPlate(cel){
 if(streakCache.has(cel))return streakCache.get(cel)
 const {width:w,height:h}=cel,src=cel.getContext('2d').getImageData(0,0,w,h).data
 const b=layer(w,h*2),img=b.createImageData(w,h*2),p=img.data
 for(let x=0;x<w;x++){
  let start=h,end=0,total=0,r=0,g=0,blue=0,peak=0
  for(let y=0;y<h;y++){
   const i=(y*w+x)*4
   if(src[i+3]<100)continue
   const light=(src[i]+2*src[i+1]+src[i+2])/1020
   const weight=light*light+.02
   peak=max(peak,light)
   r+=src[i]*weight;g+=src[i+1]*weight;blue+=src[i+2]*weight
   total+=weight;start=min(start,y);end=y
  }
  if(!total)continue
  const span=h*(.65+.29*peak+.06*sin(x*5.1))
  const gain=(.78+.56*peak)/total
  for(let y=max(0,floor(h+start-span));y<h+end;y++){
   const k=4*(y*w+x),u=(h+start-y)/span
   p[k]=r*gain;p[k+1]=g*gain;p[k+2]=blue*gain
   p[k+3]=210*smooth(1-u)*smooth((h+end-y)/(h*.26))*(.24+.76*peak)
  }
 }
 b.putImageData(img,0,0)
 streakCache.set(cel,b.canvas)
 return b.canvas
}
function speedLines(cel,w,h,dx,dy){
 if(calm.matches||h<12)return
 const extent=min(1.48,.66+Math.hypot(dx,dy)*2.1/h)
 c.save()
 c.globalAlpha*=smooth((h-12)/18)*.77
 c.imageSmoothingEnabled=true
 c.transform(1,0,max(-.62,min(.62,dx/max(1,dy))),1,0,0)
 c.drawImage(streakPlate(cel),-w/2,-h*(extent+.5),w,h*(1+extent))
 c.restore()
}
// Integrate the moving hull in premultiplied alpha, before lights and HUD.
// Reuse a small surface for all close shots; distant pods take a short path.
const menuExposures=new WeakMap()
const shutterBuffer=layer(512,512),smallShutter=layer(192,192)
function shutter(cel,w,h,dx,dy,stationary=false){
 const distance=Math.hypot(dx,dy)
 if(distance<.45||calm.matches){
  c.drawImage(cel,-w/2,-h/2,w,h)
  return
 }
 const opacity=c.globalAlpha
 if(h<22||c===defocused||(h<48&&startAt!==null&&frameCamera?.cut&&frameCamera.u<.85)){
  const samples=min(h<22||c===defocused?6:10,Math.ceil(distance*1.6))
  for(let j=samples;j>0;j--){
   const u=j/(samples+.5)
   c.globalAlpha=opacity*.88*min(.76,(2.5-1.5*u)/samples)
   c.drawImage(cel,-w/2-dx*u,-h/2-dy*u,w,h)
  }
  c.globalAlpha=opacity*.47
  c.drawImage(cel,-w/2,-h/2,w,h)
  c.globalAlpha=opacity
  return
 }
 if(c.gl)return c.shutter(cel,w,h,dx,dy)
 const span=max(w+abs(dx),h+abs(dy))
 const b=span*renderScale<=188?smallShutter:shutterBuffer
 const scale=min(renderScale,508/span)
 const left=Math.ceil((w/2+max(0,dx))*scale)+1
 const top=Math.ceil((h/2+max(0,dy))*scale)+1
 const width=left+Math.ceil((w/2+max(0,-dx))*scale)+1
 const height=top+Math.ceil((h/2+max(0,-dy))*scale)+1
 const stamp=stationary&&menuExposures.get(cel)
 if(stamp&&stamp.scale===scale&&stamp.h===h){
  c.drawImage(stamp.image,-left/scale,-top/scale,width/scale,height/scale)
  return
 }
 b.clearRect(0,0,width,height)
 b.globalCompositeOperation='lighter'
 const samples=min(28,Math.ceil(distance*scale*.72)+1)
 const sharp=.51+.05*smooth((h-90)/90)
 for(let j=0;j<samples;j++){
  const u=(j+.5)/samples
  b.globalAlpha=(1-sharp)*(1.65-1.3*u)/samples
  b.drawImage(cel,left-(w/2+dx*u)*scale,top-(h/2+dy*u)*scale,w*scale,h*scale)
 }
 b.globalAlpha=sharp
 b.drawImage(cel,left-w*scale/2,top-h*scale/2,w*scale,h*scale)
 if(stationary){
  const copy=layer(width,height)
  copy.drawImage(b.canvas,0,0)
  menuExposures.set(cel,{image:copy.canvas,scale,h})
 }
 c.drawImage(b.canvas,0,0,width,height,-left/scale,-top/scale,width/scale,height/scale)
}
function pod(x,y,s,angle,t,i,trail=1,heat=0,damage=0,seed=i,portrait=false,motion=null){
 const h=72*s,phase=floor(t*30)+seed*13
 const len=(h*2.45+14)*trail,wide=max(5,h*(.46+.32*trail))
 const detail=smooth((h-13)/38)
 const step=floor(t*24+seed*7)%24
 const unit=h/66
 c.save()
 c.translate(Math.round(2*x)/2,Math.round(2*y)/2)
 c.rotate(angle)
 const alpha=c.globalAlpha
 const dx=motion?.x??0,dy=motion?.y??min(39,h*(portrait?.155:.28))
 const stage=damage>.69?2:damage>.22?1:0
 const cel=h>10?(portrait?fx.hero:angles[c.gl?0:i][stage*5+2+Math.round(max(-2,min(2,angle*13)))]):null
 if(c.gl&&!portrait)c.livery=i
 if(cel)speedLines(cel,62*s,h,dx,dy)
 if(c.gl)c.livery=0
 if(h>20)glow(0,-h*.5,h*.7,'#ff541e59')
 if(heat>0){
  const stretch=.53+.34*detail+.42*trail
  c.globalAlpha=alpha*heat*(.48+.52*detail)
  c.drawImage(fx.wake[step],-48*unit,unit*(32-194*stretch),96*unit,unit*(194*stretch+14))
  c.globalAlpha=alpha
 }
 const exhaust=fx.plumes[phase%36]
 c.drawImage(exhaust,-wide,-h*.44-len,wide*2,len*exhaust.height/112)
 if(heat>0&&detail>.05){
  c.globalAlpha=alpha*heat*.58*detail
  for(const side of [-1,1]){
   c.save()
   c.translate(side*h*.33,h*.31)
   c.rotate(-side*.075)
   const height=h*(.96+.44*trail)
   const cycle=(phase+side*4+20)%20
   c.drawImage(fx.sidePlumes[min(cycle,20-cycle)],-h*.38,-height,h*.76,height*130/94)
   c.restore()
  }
  c.globalAlpha=alpha
 }
 // The sheet carries the displacement, split and trailing sparks.
 const waveTime=(t+seed*.381)%(1.12+.11*(seed%5))
 const wave=heat>.15&&h>19&&!portrait&&!calm.matches?fx.wave[floor(waveTime*37)]:null
 if(h<27)c.imageSmoothingEnabled=true
 const near=smooth((h-10)/5)
 if(near<1){
  const v=max(5,h)
  c.globalAlpha=alpha*(1-near)
  shutter(fx.scouts[i],v*19/22,v,dx,dy)
 }
 c.globalAlpha=alpha*near
 if(near>0){
  if(c.gl&&!portrait)c.livery=i
  shutter(cel,62*s,h,dx,dy,motion===null&&startAt===null)
  if(c.gl)c.livery=0
  if(h>35&&!portrait){
   c.save();c.scale(s,s)
   const mark=['#caedff','#ffe698','#88fff2','#ffbedc','#fff7b4','#c5e7ff'][i%6]
   for(let j=0;j<3;j++)if((i+1)&(1<<j))box(-5+j*4,9,2,4,mark)

   c.restore()
  }
 }
 if(h>27){
  glow(0,-h*.48,h*.28,'#ff9e30a8')
  if(damage)glow(0,0,h*.7,'#ff4b1690')
 }
 if(heat>0){
  c.globalAlpha=alpha*heat*(.79+.21*detail)
  if(h>18)glow(0,h*.43,h*.72,'#ff6c18ca')
  c.drawImage(fx.shield[step],-48*unit,-48*unit,96*unit,96*unit)
  if(wave){
   c.globalAlpha=alpha*heat
   c.drawImage(wave,-80*unit,-99*unit,160*unit,160*unit)
  }
 }
 c.restore()
}
function orbit(t,x,y,r,drift=0){
c.drawImage(sky.canvas,-36-sin(t*.07)*28-12*drift,-30-19*drift)
glow(x-r*.74,y-r*.63,r*.67,'#50baff58')
c.drawImage(planet.canvas,Math.round(x-r*1.098),Math.round(y-r*1.098),Math.round(2.196*r),Math.round(2.196*r))}


function hullLight(a,t,heat,until,damage,cam,lights){
 const {x,y,s,id,color}=a
 if(s<.18)return
 const zone=a.hit?.zone
 const danger=smooth((.68-until)/.52)
 const electric=zone===2&&until<.19
 const vapor=zone===4&&until<.22
 const angle=a.bank+damage*sin(t*36)*.24
 const stage=damage>.69?2:damage>.22?1:0
 const cel=angles[0][stage*5+2+Math.round(max(-2,min(2,angle*13)))]
 const light=strongestLight(x,y,lights)
 if(!light&&s<=.27&&!electric&&!vapor)return
 c.save();c.translate(Math.round(x*2)/2,Math.round(y*2)/2);c.rotate(angle);c.scale(s,s)
 const skin=cel
 const cast=(dx,dy,tint,level)=>rim(skin,-31,-36,62,72,dx*cos(angle)+dy*sin(angle),dy*cos(angle)-dx*sin(angle),tint,level)
 if(s>.27){
  cast(-1,-.6,sunLight,.49*(1-smooth((t-13)/10)))
  cast(0,1,fireLight,max(heat*.92,zone===1?danger:0))
  cast(.3,-1,fireLight,.34+.48*a.boost)
  if(zone===0&&danger)cast(a.id%2?1:-1,0,ionLight,danger)
  if(vapor)cast(1,.5,ionLight,1)
 }
 if(light)cast(light.dx,light.dy,light.color,light.level)
 if(s>.52&&a.id===cam.subject)glint(0,-33,42,fireLight,.23+.45*a.boost)
 if(electric)arcStrike(-18,20,7,-28,id*77,1,.19-until,true)
 if(vapor){
  const u=1-until/.22
  for(let i=0;i<76;i++){
   const k=id*79+i,dx=table[k]*44-22,dy=table[k+190]*48-20
   box(dx*(1+u*1.7),dy-u*table[k+299]*47,2,2,i%3?'#47ffbc':'#daffe5')
  }
 }
 c.restore()
}
