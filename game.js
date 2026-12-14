const demo=Array.from({length:170},(_,i)=>'강하병 '+String(i+1).padStart(3,'0'))
let roster=[],race=[],startAt=null,audio,on=true,last=-1
const entry=document.getElementById('names')
const parse=()=>entry.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
edit.onclick=()=>{entry.value=roster.join('\n');config.hidden=false;menu.hidden=true;entry.oninput();entry.focus()}
entry.oninput=()=>{let len=parse().length;count.textContent=len+' / 200';save.disabled=len>200||len>0&&len<3;if(save.disabled)count.textContent='3~200명 입력'}
cancel.onclick=()=>{config.hidden=true;menu.hidden=false}
save.onclick=()=>{roster=parse();document.querySelector('#start span').textContent=roster.length?'강하 개시':'시연 시작';document.querySelector('#edit small').textContent=roster.length?roster.length+'명':'';cancel.onclick()}
function drawOrder(list){
 let a=list.slice(),v=new Uint32Array(1)
 for(let i=a.length;i>1;i--){
 let limit=4294967296-4294967296%i
 do crypto.getRandomValues(v);while(v[0]>=limit)
 let j=v[0]%i;[a[j],a[i-1]]=[a[i-1],a[j]]}
 return a
}
sound.onclick=()=>{
 on=!on
 sound.setAttribute('aria-pressed',String(on))
 if(!audio)return
 if(!on){audio.suspend();return}
 audio.resume()
 if(mix&&startAt!==null)cueMusic((performance.now()-startAt)/1000)
}
start.onclick=()=>{
 if(!audio&&window.AudioContext)audio=new AudioContext()
 if(!on&&audio)audio.suspend()
 if(on&&audio)audio.resume()
 menu.hidden=true
 seed=1+crypto.getRandomValues(new Uint32Array(1))[0]%2147483646
 const colors=drawOrder(fleet.map((_,i)=>i).slice(0,(roster.length||demo.length)))
 race=drawOrder(roster.length?roster:demo).map((name,i)=>({name,id:i,phase:rand()*6,color:colors[i]}))
 planLaunch()
 planFlight()
 planRadio()
 lastReport=""
 pendingFlight=upcomingCells();preparedThrough=0
 startMix()
 startAt=performance.now();last=-1
}
const shotButton=document.getElementById('exportShot')
shotButton.onclick=()=>{
 const a=document.createElement('a')
 a.download='DropRace-'+Date.now()+'.png'
 a.href=scene.toDataURL('image/png')
 a.click()
}
again.onclick=()=>{shotButton.hidden=true;stopMix();startAt=null;menu.hidden=false;again.hidden=true}
const warm='#ffbb49',ivory='#fff1cf'
function inkCenter(str,x,y,width,center=true,ctx=c){
 const m=ctx.measureText(str)
 const dx=center?(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)*.5*min(1,width/(m.width||1)):0
 const dy=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5
 return [Math.round((x+dx)*renderScale)/renderScale,Math.round((y+dy)*renderScale)/renderScale]
}
function txt(str,x,y,size=11,col=ivory,align='center',width=620,face='g'){
 c.font=size+'px arcade,'+face;c.textAlign=align;c.textBaseline='alphabetic'
  ;[x,y]=inkCenter(face==='vox'&&str.length===1?'M':str,x,y,width,align==='center')
 c.lineWidth=face==='g'?2.4:2;c.lineJoin='round';c.strokeStyle='#070a16';c.strokeText(str,x,y,width);c.fillStyle=col;c.fillText(str,x,y,width)}
const titleArt=[]
function logo(word,y,index){
 if(!titleArt[index]){
  const g=layer(460,149)
  g.font='210px arcade';g.textBaseline='alphabetic'
  const m=g.measureText(word)
  const h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
  const palette=index?['#fff0b3','#ffcb68','#ffb339','#e67923','#ffac3b']:['#ffffff','#edf5ff','#c7d6e6','#8193ab','#bcd0e4']
  const ink=g.createLinearGradient(0,0,0,h)
  for(const [i,k] of [0,.43,.48,.49,1].entries())ink.addColorStop(k,palette[i])
  g.translate(10,6)
  g.scale(440/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),125/h)
  const a=m.actualBoundingBoxLeft,b=m.actualBoundingBoxAscent
  g.lineJoin='bevel';g.lineWidth=10;g.strokeStyle='#080e1e'
  g.strokeText(word,a,b+11);g.strokeText(word,a,b)
  for(let j=11;j>=0;j--){
   g.fillStyle=j?(index?'#8b3619':'#394660'):ink
   g.fillText(word,a,b+j)
  }
  titleArt[index]=g.canvas
 }
 c.drawImage(titleArt[index],44,y,230,74.5)
}
const field=Array.from({length:67},(_,i)=>({x:rand(),y:rand(),s:rand(),i})).sort((a,b)=>a.s-b.s)
function title(t){
 beginWorld()
 const drift=calm.matches?0:sin(t*.095)
 c.save()
 c.imageSmoothingEnabled=true
 orbit(t,586-18*drift,442-24*drift,367+13*drift,drift)
 c.restore()
 if(!calm.matches)for(const a of field){
  const u=(a.y+t*(.13+a.s*.23))%1
  const x=290+a.x*575-238*u,y=383-u*410
  c.globalAlpha=.58*sin(PI*u)
  poly('#99d9ff99',[x,y,x+.65,y,x+3+a.s*7,y+5+a.s*12])
 }
 c.globalAlpha=1
 const shade=c.createLinearGradient(0,0,371,0)
 shade.addColorStop(0,'#030819af');shade.addColorStop(.67,'#05091b99');shade.addColorStop(1,'#03071700')
 box(0,0,371,360,shade)
 c.save()
 c.globalAlpha=.78
 for(const a of field.slice(0,23)){
  const u=(a.y+t*.044)%1
  pod(304+315*a.x+211*u,-20+436*u,.035+a.s*.21,-.48,t,a.i,.85)
 }
 c.restore()
 glow(363,148,83,'#72caff63')
 // All three pods share the same planetary light and warm engine bounce.
 function flyby(x,y,s,id,hero=false){
  pod(x,y,s,-.55,t,id,hero?.65:1,hero?.22:0,0,id,hero)
  const cel=hero?fx.hero:angles[0][0]
  c.save()
  c.translate(Math.round(x*2)/2,Math.round(y*2)/2)
  c.rotate(-.55);c.scale(s,s)
  rim(cel,-31,-36,62,72,1,-.26+drift*.32,sunLight,.58)
  rim(cel,-31,-36,62,72,-.8,-1,fireLight,.38)
  c.restore()
 }
 flyby(573+8*drift,128+14*drift+sin(t)*2,.67,1)
 flyby(352-9*drift,254-15*drift+sin(t*.77)*3,.47,2)
 const hx=451+sin(t*.51)*4,hy=179+cos(t*.68)*4
 flyby(hx,hy,2.95,0,true)
 glint(hx-52,hy-86,74,fireLight,.42+.09*sin(t*3))
 gradeScene()
 crest(159,30,106)
 for(const x of [50,220]){
  box(x,29,48,1,'#b58749')
  box(x+22,28,4,3,brass)
 }
 c.letterSpacing='3px'
 txt('COMPOUND',159,57,12,ivory)
 c.letterSpacing='0px'
 logo('DROP',72,0);logo('RACE',143,1)
 const veil=c.createLinearGradient(0,275,0,360)
 veil.addColorStop(0,'#03071200')
 veil.addColorStop(.49,'#030712e8')
 veil.addColorStop(1,'#030712fc')
 box(0,275,640,85,veil)
 for(const x of [49,327])box(x,311,264,1,'#77869760')
 poly('#8290a2',[316,311,320,308,324,311,320,314])
 c.save()
 c.font='10px vox';c.textAlign='center';c.textBaseline='middle'
 c.fillStyle='#c0c5cd'
 c.fillText('게임 시나리오와 관계없이 모든 참가자의 당첨 확률은 동일합니다.',320,326,510)
 c.font='8px vox'
 c.fillStyle='#959eaa'
 c.fillText('비공식 팬게임   ·   Warhammer 40,000 © Games Workshop Limited',320,344,510)
 c.restore()
}
let launchOrder=[]
function planLaunch(){
 planOpening(race.length)
 // Reserve the original fly-bys from the roster, independently of race rank.
 const order=drawOrder(race)
 const near=min(3,floor(order.length/2))
 const distant=order.length-near
 const lanes=Array.from({length:distant},(_,i)=>i<67?field[i]:{
  x:table[5000+i],y:table[6000+i],s:table[7000+i]
 })
 if(distant<67)for(let i=0;i<distant;i++)lanes[i]=field[floor((i+.5)*67/distant)]
 lanes.sort((a,b)=>a.s-b.s)
 launchOrder=order.map((pod,i)=>({pod,lane:lanes[i],pass:i-distant}))
}
function intro(t){
 beginWorld()
 let z=smooth(t/10),x=480+142*z,y=222+171*z,r=132+400*z
 orbit(t,x,y,r)
 for(const {pod:a,lane,pass} of launchOrder){
  if(lane){
   const u=(lane.x+t*(.084+.038*lane.s))%1
   const ax=435+(lane.s-.5)*86,ay=203+(lane.y-.5)*148
   const dx=530+(lane.s-.5)*114,dy=182-(lane.y-.5)*163
   const size=(.053+.38*lane.s*lane.s)*(1-u*.81)*(1+z*1.4)
   c.globalAlpha=1-smooth((u-.89)/.11)
   pod(ax-dx*(1-u)+z*(lane.y-.5)*300,ay-dy*(1-u)+z*105,size,-Math.atan2(dx,dy),t,a.color,1,0,0,a.id)
   c.globalAlpha=1
  }else{
   const u=(t-2.8-pass*1.42)/3.8
   if(u<=0||u>=1)continue
   const v=1-(1-u)**2
   pod(-140+640*v,-70+v*(268+52*pass),.13+3.4*(1-v)**1.6,-1.1+.08*pass,t,a.color,1,0,0,a.id)
  }
 }
 gradeScene()
 box(0,0,640,28,'#03050c');box(0,332,640,28,'#03050c')
 mobileReport(t,race.length)
 openingRadio(t)
 c.globalAlpha=smooth((t-8.5)/1.5);box(0,0,640,360,ivory);c.globalAlpha=1}
let frameCamera
function descent(t){
 beginWorld()
 let cam=camera(t)
 frameCamera=cam
 const focus=focalPlane(t,cam)
 const earlier=max(10,t-1/48),previousCam=camera(earlier)
 c.save()
 // Lens breathing belongs to the filmed view, including its label anchors.
 if(focus){
  c.translate(320,193)
  c.scale(1+.005*focus,1+.005*focus)
  c.translate(-320,-193)
 }
 handheld(t,cam)
 if(cam.cut&&cam.u>.18)c.imageSmoothingEnabled=true
 let active=race.length
 while(active>3&&breakTime(active-1,race.length)<=t)active--
 const blast=closeBlast(t,active)
 if(blast)impactKick(blast.age,blast.power,blast.x<320?1:-1)
 let pack=formation(t,active,cam).filter(a=>abs(a.x-320)<325+50*a.s&&a.y>24-50*a.s&&a.y<365+215*a.s)
 const blur=backgroundRadius(t,cam)
 const main=c
 // Only route the background to the native pixel grid if the subject will be drawn.
 if(!c.gl&&blur>=1.05&&pack.some(a=>a.id===cam.subject)){
  const m=main.getTransform()
  c=defocused
  c.save()
  c.resetTransform()
  c.clearRect(0,0,640,360)
  c.setTransform(m.a/renderScale,m.b/renderScale,m.c/renderScale,m.d/renderScale,m.e/renderScale,m.f/renderScale)
  c.imageSmoothingEnabled=true
 }
 skyRun(t,cam)
 const featured=a=>a.id===cam.subject?2:cam.cut?.ids.includes(a.id)?1:0
 pack.sort((a,b)=>featured(a)-featured(b)||a.y-b.y)
 const {flashes,visible}=wrecks(t,active,cam)
 const lights=flightLights(t,cam,flashes)
 hazeLight(lights)
 smokeTrails(t,cam,lights)
 for(const {p,age} of visible)wreck(p,age)
 let dimmed=false
 function backgroundEffects(){
  incidents(t,cam)
  contactFX(t,cam)
 }
 for(let a of pack){
 if(!dimmed&&featured(a)){
  // Keep the full race moving underneath the featured pair.
  dimmed=true
  backgroundEffects()
  c.save()
  c.globalAlpha=cam.u*(cam.cut.style==='위기'?.17:.24)
  box(0,0,640,360,'#02071a')
  c.restore()
  crossfire(t,cam,true)
 }
 if(a.id===cam.subject){
  if(c!==main){c.restore();c=main}
  soften(blur)
  subjectPass(subjectRadius(t,cam,focus),a,()=>drawHull(a))
 }else drawHull(a)
 }
 function drawHull(a){
 let until=breakTime(a.id,race.length)-t
 let damage=damageAt(a,t)
 const stumble=stall(a,t)
 const wake=(min(.56,.29+.17*a.s)+.44*a.boost-damage*.17)*(1-.88*stumble)
 if(a.boost>.12){
  c.save()
  c.globalAlpha=.7*a.boost
  glow(a.x,a.y-29*a.s,12+30*a.s,'#ffbe56dc')
  for(const side of [-1,1]){
   const x=a.x+side*32*a.s
   const len=(22+55*a.s)*a.boost
   poly('#ffe4a4a8',[x,a.y+14*a.s,x+side*1.5,a.y,x+a.bank*len,a.y-len])
  }
  c.restore()
 }
 const entry=t+1.65*sin(a.phase*3)+.8*a.boost
 const heat=smooth((entry-17)/7)*(1-smooth((entry-34)/6))
 if(stumble>.1){
  c.save();c.globalAlpha=.83*stumble
  c.drawImage(fx.puffs[floor(t*18+a.id)%36],a.x-25*a.s,a.y-100*a.s,50*a.s,75*a.s)
  c.restore()
 }
 const angle=a.bank+damage*sin(t*36)*.24
 const past=position(a,earlier,previousCam,true)
 const vx=a.x-past.x,vy=a.y-past.y
 const fall=a.s*(18+11*a.boost+5*heat)*(1-.65*stumble)
 const dx=vx*cos(angle)+vy*sin(angle)
 const dy=max(fall*.68,fall+vy*cos(angle)-vx*sin(angle))
 const shutterScale=min(1,(1+min(32,25*a.s))/Math.hypot(dx,dy))
 pod(a.x,a.y,a.s,angle,t,a.color,wake,heat,damage,a.id,false,{x:dx*shutterScale,y:dy*shutterScale})
 hullLight(a,t,heat,until,damage,cam,lights)
 heatFX(a,t,heat,until,damage)
 }
 // A featured hull stays on the subject plane through its breakup.
 if(cam.cut)for(const id of cam.cut.ids){
  const at=breakTime(id,race.length),age=t-at
  if(age<0||age>1.35)continue
  const p=position(race[id],at,cam)
  p.y-=wakeRise(at,age)
  wreck(p,age)
 }
 if(!dimmed){
  backgroundEffects()
  crossfire(t,cam,true)
 }
 foregroundRush(t,cam)
 if(cam.cut){
  incidents(t,cam,true)
  contactFX(t,cam,true)
 }
 frontClouds(t,cam,pack)
 // Keep label anchors on the filmed hulls, but render all type in screen space.
 const view=c.getTransform()
 c.restore()
 stormExposure(t)
 if(blast)impactLight(blast.age,blast.power*.46)
 gradeScene(cam.u)
 const labelScale=Math.hypot(view.a,view.b)/renderScale
 for(const p of pack){
  const {x,y}=p
  p.x=(view.a*x+view.c*y+view.e)/renderScale
  p.y=(view.b*x+view.d*y+view.f)/renderScale
  p.s*=labelScale
 }
 const blasts=flashes.map(p=>({...p,x:(view.a*p.x+view.c*p.y+view.e)/renderScale,
  y:(view.b*p.x+view.d*p.y+view.f)/renderScale}))
 composition(pack,t,cam,blasts)
 instruments(t,cam,active)
 radio(t)
 if(t<11){c.globalAlpha=11-t;box(0,0,640,360,ivory);c.globalAlpha=1}}

// Spread lazy sprite tinting and trail generation across the approach to
// each cut. Only prepare cells that enter the shot in the planned flight.
function* upcomingCells(){
 const seen=new Set()
 for(let frame=80;frame<632;frame++){
  const t=frame/8,cam=camera(t),s=cam.zoom
  if(s*72<=10)continue
  yield t
  for(const a of race){
   if(breakTime(a.id,race.length)<=t)break
   const p=position(a,t,cam)
   if(abs(p.x-320)>=325+50*s||p.y<=24-50*s||p.y>=365+215*s)continue
   const d=damageAt(a,t),angle=p.bank+d*sin(t*36)*.24
   const index=(d>.69?10:d>.22?5:0)+2+Math.round(max(-2,min(2,angle*13)))
   const streak=s*72>=12&&!calm.matches
   const key=(gpu?0:a.color)*32+index*2+Number(streak)
   if(seen.has(key))continue
   seen.add(key)
   const cel=angles[gpu?0:a.color][index]
   if(gpu)gpu.cell(cel)
   if(streak){const plate=streakPlate(cel);if(gpu)gpu.cell(plate)}
   yield t
  }
 }
}
let pendingFlight,preparedThrough
function prepareFlight(t){
 if(!pendingFlight||preparedThrough>t+10)return
 const deadline=performance.now()+.85
 do{
  const next=pendingFlight.next()
  if(next.done){pendingFlight=null;return}
  preparedThrough=next.value
 }while(preparedThrough<=t+10&&performance.now()<deadline)
}
