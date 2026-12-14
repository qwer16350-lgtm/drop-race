const stormCues=[39.3,42.8,46.2,48.7]
function stormExposure(t){
 if(calm.matches)return
 for(const cue of stormCues){
  const age=t-cue
  if(age<0||age>=.36)continue
  const flash=.36*(1-smooth((age-.035)/.13))
  const echo=age<.109?0:.16*(1-smooth((age-.14)/.22))
  c.save()
  c.globalCompositeOperation='screen'
  c.globalAlpha=flash+echo
  box(0,0,640,360,'#ccdfff')
  c.restore()
 }
}
function atmosphere(t,cam){
 const blue=1-smooth((t-17)/9)
 const storm=smooth((t-34)/6)*(1-smooth((t-47)/6))
 c.save()
 if(blue){
  c.globalAlpha=blue
  orbit(t,320,1200-(t-10)*18,885)
  glow(320,360,400,'#5bbfff88')

 }
 if(storm){
  c.globalAlpha=storm
  box(0,0,640,360,'#081932cd')

  for(const cue of stormCues){
   const age=t-cue
   if(age<0||age>.45||calm.matches)continue
   const x=65+floor(cue*385)%510
   c.globalAlpha=storm*(1-age/.45)**2
   glow(x,140,263,'#96caffc0')
   c.globalAlpha=storm*.91
   arcStrike(x,-10,x+(cue<44?102:-102),380,floor(cue*125),2.2,age,true)
  }
 }
 c.restore()
}
// A continuous camera-space veil. No hull mask: haze crosses even the
// tracked pod, and exhaust light shines back through the front layer.
// Long banks with clear air between them. No cutout around the pods.
const cloudBanks=[[16.6,25.7],[30.4,38.3],[47.6,54.5],[58.5,63.6]]
function cloudDepth(t){
 return hazeWeight(t)*(.52+.13*sin(t*.87)+.09*sin(t*1.41+.6))
}
function fogSheet(seed,stretch){
 const w=384,h=512,b=layer(w,h),image=b.createImageData(w,h)
 function sample(x,y){
  const u=x/107+seed,v=y/stretch
  const twist=fb(u*.95,v*.8)
  return .79*fb(u+twist,v+twist*.84)+.21*fb(u*2.7,v*1.68+.47*twist)
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const p=(y*w+x)*4
  const f=smooth((y-376)/136)
  const d=sample(x,y)*(1-f)+(f?sample(x,y-h)*f:0)
  const brightness=smooth((d-.22)/.57)
  image.data[p]=184+brightness*67
  image.data[p+1]=197+brightness*56
  image.data[p+2]=219+brightness*36
  image.data[p+3]=255*smooth((d-.31)/.38)
 }
 b.putImageData(image,0,0)
 const tile=layer(w,h)
 tile.filter='blur(4px)'
 for(let j=-1;j<=1;j++)tile.drawImage(b.canvas,0,j*h)
 return tile.canvas
}
const hazePlanes=[fogSheet(22,86),fogSheet(76,45),fogSheet(137,26)]
function scrollFog(i,t,power){
 if(power<.004)return
 c.globalAlpha=sat(power)
 const h=[1340,1120,896][i]
 const step=calm.matches?18:[136,365,766][i]
 const y=-62-(t*step+i*297)%h
 const x=-137+44*sin(t*.53+i*2)
 c.drawImage(hazePlanes[i],x,y,918,h)
 c.drawImage(hazePlanes[i],x,y+h,918,h)
}
function hazeWeight(t){
 for(const [start,end] of cloudBanks){
  if(t>=start&&t<end)return smooth((t-start)/1.85)*smooth((end-t)/1.95)
 }
 return 0
}
function fogBanks(t,cam){
 const air=hazeWeight(t)
 if(!air)return
 const sun=smooth((t-16)/6)*(1-smooth((t-34)/5))
 c.save();c.imageSmoothingEnabled=true
 c.globalAlpha=air
 const x=524+34*sin(t*.37)-24*Math.tanh(cam.x/350)
 const g=c.createRadialGradient(x,113,0,x,113,520)
 g.addColorStop(0,'#f9fcff');g.addColorStop(.35,'#d5e2f6');g.addColorStop(.77,'#8e9dbd82');g.addColorStop(1,'#50668200')
 c.globalAlpha=air*(.17+.62*sun+.07*cloudDepth(t))
 box(-100,-75,840,510,g)
 scrollFog(0,t,air*(.16+.20*sun+.19*cloudDepth(t)))
 c.restore()
}
function frontClouds(t,cam,pack){
 const air=hazeWeight(t)
 if(!air)return
 const thick=cloudDepth(t)
 const sun=smooth((t-16)/6)*(1-smooth((t-34)/5))
 const gain=air*(calm.matches?.39:.65+.21*smooth((cam.zoom-.18)/.51))
 c.save();c.imageSmoothingEnabled=true
 const haze=c.createLinearGradient(-20,300,640,105)
 haze.addColorStop(0,'#a8b6d22a')
 haze.addColorStop(.6,'#d7e5ff96')
 haze.addColorStop(1,'#fbfdffec')
 c.globalAlpha=gain*(.11+.18*sun+.13*thick)
 box(-100,-75,840,510,haze)
 scrollFog(1,t,gain*(.13+.13*sun+.26*thick))
 scrollFog(2,t,gain*(.075+.085*sun+.27*thick))
 c.globalCompositeOperation='screen'
 for(const p of pack){
  if(p.s<.37||p.y<0||p.y>360||p.x<0||p.x>640)continue
  c.globalAlpha=gain*(.06+.12*thick+.09*sun)
  glow(p.x,p.y-31*p.s,67*p.s,'#ffae59d9')
 }
 c.restore()
}
// Share the burst position with the reflected light on passing hulls.
function flakPose(e,t,cam){
 const age=t-e.at
 return {x:320+(e.point.x-cam.x)*cam.zoom,
  y:193+(e.point.y-cam.y)*cam.zoom-wakeRise(e.at,age)}
}
function warzone(t,cam){
 crossfire(t,cam)
 for(const e of flak){
  const dt=t-e.at
  if(dt<-.48||dt>.39)continue
  const {x,y}=flakPose(e,t,cam)
  if(dt<0){
   const a=x-dt*254*e.side,b=y-dt*950
   lance(a+e.side*24,b+90,a,b,1.6,'#75ff66')
   glow(a,b,24,'#3dff67dc')
  }else{
   c.save();c.globalAlpha=1-sat(dt/.39)
   if(zoneAt(t)===1){entryBurst(x,y,dt,64+54*cam.zoom);c.restore();continue}
   ionBurst(x,y,dt,64+54*cam.zoom,3)
   glow(x,y,26+48*cam.zoom,'#65ff7a98')
   for(let i=0;i<9;i++){
    const dx=sin(i*11)*dt*99,dy=cos(i*11)*dt*99
    const streak=min(9,dt*55)
    box(x+dx,y+dy,1,streak,'#75ff668a')
    box(x+dx,y+dy,2,2,'#bcff7c')
   }
   c.restore()
  }
 }
}
function sparks(x,y,age,size,angle=-1.1){
 const cel=fx.spark[floor(age*36)]
 if(!cel)return
 c.save()
 c.translate(x,y);c.rotate(angle)
 c.globalCompositeOperation='screen'
 c.drawImage(cel,-size*.28,-size*.29,size,size*80/136)
 c.restore()
}
function incidents(t,cam,foreground=false){
 for(let j=eventStart(passes,t-.451);j<passes.length;j++){
  const p=passes[j],age=t-10-p.k/flightHz
  if(age<0)break
  if(age>.45||p.gap>71)continue
  if(Boolean(cam.cut&&p.ids.some(id=>cam.cut.ids.includes(id)))!==foreground)continue
  const [a,b]=p.ids.map(i=>flight[p.k].poses[i])
  const x=320+((a.x+b.x)/2-cam.x)*cam.zoom
  const y=193+(a.y-cam.y)*cam.zoom-age*(60+165*cam.zoom)
  const width=max(18,129*cam.zoom)
  sparks(x,y,age,width,-.63)
  sparks(x,y,age,width*.85,-2.36)
 }
}
function heatFX(a,t,heat,until,damage){
 const {x,y,s,id}=a
 if(s<.29||zoneAt(t)===1||a.hit?.zone===1)return
 if(a.hit?.zone===3&&until>0&&until<1.1){
  for(const [j,offset] of [.99,.68,.38].entries()){
   const age=offset-until
   if(age<0||age>.24)continue
   const dx=x+(j%2?17:-17)*s,dy=y+(j-1)*16*s
   ionBurst(dx,dy,age,39*s,3)
   c.drawImage(fx.puffs[floor(age*66)],dx-18*s,dy-(21+age*146)*s,36*s,42*s)
  }
 }
 if(damage&&until<1.4){
  const u=1.4-until
  sparks(x+19*s,y,u% .45,92*s)
  for(let i=0;i<3;i++){
   const v=u-i*.32
   if(v<0)continue
   box(x+(18+v*(35+13*i))*s,y-v*117*s,6*s,9*s,'#333345')
  }
  if(until<.17)glow(x,y,88*s,'#ffe4b3ec')
 }
}
