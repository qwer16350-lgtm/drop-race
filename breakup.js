// Inverse of the field reduction curve. The podium never enters the wreck pass.
const schedules=new Map()
function breakTime(id,total){
 if(id<3)return Infinity
 let times=schedules.get(total)
 if(!times){times=new Float64Array(total);schedules.set(total,times)}
 return times[id]||(times[id]=11.5+66*(1-((id-3)/(total-3))**(1/2.2)))
}
const smokeLead=3.2,smokeLife=1.5,smokeRate=18
const emissions=new WeakMap()
// A broken hull loses descent speed to drag. The camera keeps falling.
// Integrate in screen units so the wide shot also reads at race speed.
function wakeRise(at,age){
 if(age<=0)return 0
 const speed=calm.matches?405:820+230*sat((at-10)/69)
 return speed*(age-.052*(1-Math.exp(-age/.08)))
}
// Sample at fixed times so seeking or a slow frame never stretches the whole plume.
function emission(a,at,n){
 let history=emissions.get(a)
 if(!history||history.at!==at||history.calm!==calm.matches){
  history={at,calm:calm.matches,points:[]}
  emissions.set(a,history)
 }
 if(history.points[n])return history.points[n]
 const time=at-n/smokeRate,cam=overview(time)
 const pose=position(a,time,cam)
 const side=a.id%2?1:-1
 // Store the vent's position in formation coordinates, independent of pod roll.
 return history.points[n]={
  x:(pose.x-320+side*14*pose.s)/cam.zoom+cam.x,
  y:(pose.y-193-18*pose.s)/cam.zoom+cam.y,
  size:pose.s/cam.zoom,time
 }
}
function smokeTrails(t,cam,lights){
 c.save()
 for(let i=3;i<race.length;i++){
  const at=breakTime(i,race.length),until=at-t
  if(until>smokeLead)continue
  if(until < -smokeLife)break
  const post=max(0,-until)
  const rise=wakeRise(at,post)
  const delay=at-race[i].hit.first
  const last=floor(min(delay,until+smokeLife,at-10)*smokeRate)
  for(let n=last;n>=max(0,Math.ceil(until*smokeRate));n--){
   const p=emission(race[i],at,n)
   const age=t-p.time,life=age/smokeLife
   const wind=age*(6*sin(i*4+p.time*2)+4*cos(p.time*4))
   const x=320+(p.x-cam.x+wind)*cam.zoom
   const drift=155+80*p.size*cam.zoom
   const y=193+(p.y-cam.y-age*age*12)*cam.zoom-(age-post)*drift-rise
   const size=(11+24*p.size)*(1+life*1.45)*cam.zoom
   if(y+size<33||x+size<0||x-size>640)continue
   const density=smooth((delay-n/smokeRate)/.24)
   c.globalAlpha=.76*density*(1-smooth((life-.24)/.76))
   const puff=fx.puffs[(i*7+n*5+floor(age*12))%36]
   c.drawImage(puff,Math.round(x-size/2),Math.round(y-size/2),size,size)
   if(size>6)scatterSmoke(puff,x,y,size,lights)
  }
 }
 c.restore()
}
function wreck(a,age){
 const {x,y,s,id,color}=a
 if(a.hit?.zone===4){
  c.save();c.globalAlpha=1-smooth(age/.48)
  ionBurst(x,y,age,155*(s+.24),4)
  for(let i=0;i<90;i++){
   const k=i+id*101,r=(16+age*203)*(.3+table[k])*s
   box(x+cos(i*2.4)*r,y+sin(i*2.4)*r,1+s,1+s,i%4?'#5affbf':'#defff7')
  }
  c.restore();return
 }
 const thermal=a.hit?.zone===1
 const k=(thermal?.24:.17)+s,rad=k*38
 c.save()
 c.translate(Math.round(x),Math.round(y))
 c.globalAlpha=1-smooth((age-.45)/.9)
 // Eject small torn pieces behind the fire, never rectangular slices of a hull.
 const spread=1-Math.exp(-age*9)
 if(!thermal&&age>.015)for(let i=0;i<12;i++){
  const d=i*2.4+id,speed=k*(41+table[id*13+i]*62)
  const dx=cos(d)*speed*spread,dy=sin(d)*spread*speed+age*(i-5)*23
  c.save()
  c.translate(dx,dy);c.rotate(age*(i%2?6:-8)+i)
  const r=s*(2+table[id*11+i]*5)
  glow(0,0,9*k,'#ff592598')
  poly('#201e29',[-r,-r*.5,r,-r*.8,r*.6,r*.32,-r*.3,r])
  poly(i%2?fleet[color]:gold,[-r,-r*.5,r,-r*.8,r*.3,0])
  c.restore()
 }
 const frame=fx.burst[(thermal?6:0)+floor(age*54)]
 if(frame){
  const scale=.86*k
  if(!thermal)glow(0,0,rad*2.2,'#ff511b99')
  // Stagger the lobes around the detonation point, not a flat ground plane.
  for(let i=0;i<3;i++){
   const f=thermal?3+floor(age*54):floor((age-.014*i)*68)
   if(f<0||f>=fx.airburst.length)continue
   c.save()
   c.rotate(id*1.72+i*2.094)
   const z=k*(.72+.09*i)
   c.globalAlpha*=1-smooth((f-11)/7)
   c.drawImage(fx.airburst[f],-150*z,-174*z,300*z,191*z)
   c.restore()
  }
  c.drawImage(frame,-110*scale,-150*scale,220*scale,200*scale)
  if(!thermal&&age<.16)glow(0,0,rad*1.32*(1-age/.16),'#fff4b4ed')
 }
 c.restore()
}
// Sample the lens at breakup. Zooming into an old wreck cannot trigger a kick.
function closeBlast(t,active){
 if(calm.matches)return null
 let best=null
 for(let i=active;i<race.length;i++){
  const at=breakTime(i,race.length),age=t-at
  if(age>.32)break
  if(age<0)continue
  const lens=camera(at)
  if(!lens.cut||lens.u<.64||lens.zoom<.66)continue
  const p=position(race[i],at,lens)
  if(p.x<30||p.x>610||p.y<50||p.y>310)continue
  const power=(.5+.5*smooth((p.s-.66)/.62))*(1-smooth(age/.32))
  if(!best||power>best.power)best={age,power,x:p.x}
 }
 return best
}
function impactKick(age,power,side){
 const dx=power*(2.8*side*cos(age*76)+1.4*sin(age*125))
 const dy=power*(5.2*cos(age*65)+1.4*sin(age*132))
 c.translate(320+dx,180+dy)
 c.scale(1+power*.04,1+power*.04)
 c.translate(-320,-180)
}
function impactLight(age,power){
 if(age>=.16||calm.matches)return
 c.save()
 c.globalCompositeOperation='screen'
 c.globalAlpha=power*(1-smooth((age-.022)/.138))
 box(0,0,640,360,'#ffdda2')
 c.restore()
}
function wrecks(t,active,cam){
 const flashes=[],visible=[]
 for(let i=active;i<race.length;i++){
  let at=breakTime(i,race.length)
  if(t-at>1.35)break
  const a=race[i]

  const p=position(a,at,cam)
  const age=t-at
  p.y-=wakeRise(at,age)
  if(!cam.cut?.ids.includes(i)&&abs(p.x-320)<540&&abs(p.y-180)<420)visible.push({p,age})
  if(age<.45)flashes.push({...p,age})
 }
 return {flashes,visible}
}
