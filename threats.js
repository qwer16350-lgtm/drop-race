// Timelines are sorted. Seek directly to the first event still in range.
function eventStart(list,at){
 let i=0,j=list.length
 while(i<j){
  const k=(i+j)>>>1
  if(list[k].at<at)i=k+1
  else j=k
 }
 return i
}
// Altitude boundaries share the HUD's descent curve. Each loss has a
// damaging contact and a final impact, both sampled on the actual flight.
const zones=[
 {name:'열권 강하',cause:'행성 방위 주포',report:'네크론 주포 직격! 기체 신호 소실!',color:'#79ff52'},
 {name:'대기권 돌파',cause:'열 차폐판 파손',report:'차폐판이 뚫렸다! 기체가 불타고 있다!',color:'#ff983d'},
 {name:'폭풍 전선',cause:'폭풍 낙뢰',report:'낙뢰 직격! 추진부가 날아갔다!',color:'#91cdff'},
 {name:'대공포화 지대',cause:'네크론 대공포',report:'네크론 대공포에 맞았다! 흩어져라!',color:'#b4ff57'},
 {name:'하이브 시티',cause:'가우스 첨탑',report:'첨탑에서 가우스 광선! 한 기를 잃었다!',color:'#42ffb3'}
]
const thermosphereEntryEnd=82.5-72.5*(85000/115000)**(1/1.65)
function zoneAt(t){
 return t<thermosphereEntryEnd?0:t<38?1:t<50?2:t<65?3:4
}
let contacts=[],barrage=[]
function planThreats(){
 contacts=[]
 for(const a of race){
  const end=breakTime(a.id,race.length)
  a.hit=null
  if(!Number.isFinite(end))continue
  const final=end-.18
  const first=max(10.94,end-smokeLead+.42*(1+sin(a.phase*4)))
  const side=sin(a.phase*9)>0?1:-1
  a.hit={first,final,zone:zoneAt(final)}
  for(const at of [first,final]){
   const zone=zoneAt(at),fatal=at===final
   contacts.push({at,id:a.id,side,zone,fatal,lead:[.32,.33,.14,.38,.28][zone]})
  }
 }
 contacts.sort((a,b)=>a.at-b.at)
 planBarrage()
}
// Independent salvos on several depth planes. No pod IDs or flight paths.
function planBarrage(){
 barrage=[]
 for(let time=10.58;time<78.86;){
  const z=zoneAt(time),storm=z===2,city=z===4
  const count=[7,8,4,10,5][z]+floor(rand()*3)
  const side=rand()<.5?-1:1
  const base=35+rand()*570,drift=(rand()-.5)*330
  for(let i=0;i<count;i++){
   const at=time+i*(.025+.028*rand())
   if(at>=79)continue
   const spread=(i-count/2)*(storm?96:27)+rand()*54
   const x=(base+spread+640)%640
   const y=storm?115+rand()*280:58+rand()*234
   const sx=city?0:x+drift+rand()*88-44
   const sy=city?365:storm?16:365
   const depth=.45+rand()*.55
   barrage.push({at,z,x,y,sx,sy,depth,side,seed:floor(rand()*9999),
    lead:storm?.07+rand()*.08:city?.12+rand()*.13:.18+rand()*.22,
    near:i===1||i===4,through:!storm&&rand()<.64,heavy:i===0,sound:i===0&&rand()<.52})
  }
  time+=[.34,.34,.29,.33,.4][z]*(.7+rand()*.68)
 }
 barrage.sort((a,b)=>a.at-b.at)
}
// Start after the circular ignition frames. Use the actual PixelFX cels
// for every atmospheric contact, including stray shells.
function entryBurst(x,y,age,w){
 const cel=fx.burst[6+floor(age*62)]
 if(!cel)return
 c.drawImage(cel,x-w*.5,y-w*.68,w,w*.91)
}
function ionBurst(x,y,age,w,zone){
 const i=floor(age*62)
 const frame=(zone===2?fx.volt:fx.ion)[i]
 if(!frame)return
 c.drawImage(frame,x-w*.5,y-w*.68,w,w*.91)
 if(age<.26){
  sparks(x,y,age,w*.91,-.53)
  sparks(x,y,age,w*.74,-2.7)
 }
}
function crossfire(t,cam,near=false){
 c.save()
 for(let eventIndex=eventStart(barrage,t-.41);eventIndex<barrage.length;eventIndex++){
   const e=barrage[eventIndex]
  const dt=t-e.at
  if(dt<-.41)break
  if(e.near!==near||dt< -e.lead||dt>.39||calm.matches&&!e.heavy)continue
  const {z,depth,heavy,side}=e
  const color=z===4?'#31ffc1':z===0?'#87ff50':'#67ff79'
  const strength=depth*(heavy?1.5:near?1.34:.82)
  c.globalAlpha=(calm.matches?.33:near?.87:.76)*depth
  const u=1+dt/e.lead
  if(z===2){
   if(dt<0||dt>.27)continue
   arcStrike(e.sx,-8,e.x,e.y,e.seed,strength,dt,heavy)
   continue
  }
  const tip=z===4?spireTip(side,t,e.at,cam):e
  const ax=z===4?tip.x:e.sx,ay=z===4?tip.y:e.sy
  const dx=e.x-ax,dy=e.y-ay
  const beam=(z===0||z===4)&&heavy
  if(dt<0||e.through){
   const headX=ax+dx*u,headY=ay+dy*u
   const tail=max(0,u-(beam?1.16:.22+depth*.23))
   if(beam&&dt>.1)continue
   if(dt>0)c.globalAlpha*=1-smooth(dt/(beam?.1:.28))
   const w=strength*(beam?1.75:1)
   lance(ax+dx*tail,ay+dy*tail,headX,headY,w,color)
   const tip=u-(u-tail)*.26
   lance(ax+dx*tip,ay+dy*tip,headX,headY,w*1.23,'#caffb7')
   if(near){
    for(let k=1;k<=3;k++){
     const f=tail+(u-tail)*k*.22
     box(ax+dx*f+sin(e.seed+k)*5,ay+dy*f,1,3,'#bbff78')
    }
   }
   glow(headX,headY,14*strength,color+'af')
   if(beam&&z===4)glow(ax,ay,34,'#67ff9eb5')
  }else{
   const y=e.y-wakeRise(e.at,dt)
   if(y<0)continue
   c.globalAlpha*=1-smooth(dt/.39)
   if(zoneAt(t)===1){entryBurst(e.x,y,dt,46+strength*64);continue}
   ionBurst(e.x,y,dt,30+strength*58,z)
   glow(e.x,y,29*strength,color+'ac')
  }
 }
 c.restore()
}
function damageAt(a,t){
 if(!a.hit||t<a.hit.first)return 0
 const {first,final}=a.hit
 return t<final?.31+.34*sat((t-first)/(final-first)):.78+.22*sat((t-final)/.18)
}
// Assign a volley to a physical tower once, even across a fly-by.
function towerIndex(side,at){
 return max(0,min(2,Math.round((at-66.7-side*.64)/5.8)))
}
function towerPose(side,t,i,cam){
 const d=t-(66.7+side*.64+i*5.8)
 const scale=(.82+.085*d+.004*d*d)*(1+.065*(cam.zoom-1))
 const x=320+side*(186+18*d+28*cos(i*4+side)+6*max(0,d-1)**2)-
  Math.tanh(cam.x/460)*47*scale
 return {x:Math.round(x),y:Math.round(184-42*d-1.9*d*d),scale,d}
}
function spireTip(side,t,at,cam){
 return towerPose(side,t,towerIndex(side,at),cam)
}
function spires(t,cam,near){
 if(t<60||t>=79)return
 for(const side of [-1,1])for(let i=2;i>=0;i--){
  const {x,y,scale,d}=towerPose(side,t,i,cam)
  if(d< -6||d>10)continue
  const alpha=smooth((d+6)/3.5)*smooth((10-d)/2.8)
  const front=smooth((d+3.9)/1.5)
  const opacity=alpha*(near?front:1-front)
  if(opacity<.005)continue
  let energy=0
  function pulse(dt){
   energy=max(energy,smooth((dt+.22)/.22)*smooth((.18-dt)/.13))
  }
  for(let k=eventStart(contacts,t-.19);k<contacts.length;k++){
   const e=contacts[k]
   if(e.at>t+.5)break
   if(e.zone===4&&e.side===side&&towerIndex(side,e.at)===i)pulse(t-e.at+.45*e.lead)
  }
  for(let k=eventStart(barrage,t-.19);k<barrage.length;k++){
   const e=barrage[k]
   if(e.at>t+.5)break
   if(e.z===4&&e.heavy&&e.side===side&&towerIndex(side,e.at)===i)pulse(t-e.at+e.lead)
  }
  const frame=energy>.08?8+floor(energy*3.99):floor(t*10+side*2)%8
  c.save()
  c.globalAlpha=opacity
  c.translate(x,y)
  c.scale(-side*scale,scale)
  const sprite=fx.spire[frame]
  // Carry the shaft down into the city, even after its crown leaves frame.
  c.drawImage(sprite,0,0,124,192,-62,-47,124,192)
  for(let bottom=145;bottom<(380-y)/scale;bottom+=176){
   c.save()
   c.translate(0,bottom+88)
   c.scale(1,-1)
   c.drawImage(sprite,0,104,124,88,-62,0,124,88)
   c.restore()
   c.drawImage(sprite,0,104,124,88,-62,bottom+88,124,88)
  }
  const power=calm.matches?.18:energy
  glow(0,0,23+power*36,'#04ff788a')
  if(power>.1){
   c.save()
   c.globalAlpha*=power
   for(let i=0;i<9;i++){
    const a=i*2.4+side*t*2,r=11+((i*7-t*76)%19+19)%19
    box(cos(a)*r,sin(a)*r,1,2,'#caff9f')
   }
   glint(0,0,85,ionLight,.92)
   glow(0,0,10,'#ffffffed')
   c.restore()
  }
  c.restore()
 }
}
function lance(x,y,X,Y,width,color){
 const r=Math.hypot(X-x,Y-y)
 if(r<.2)return
 c.save()
 c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x))
 for(const [w,tint,opacity] of [[width*3.6,color,'33'],[width*1.55,color,'91'],[width*.77,color,'ff'],[max(.26,width*.27),'#f6ffde','ff']]){
  const g=c.createLinearGradient(0,0,r,0)
  g.addColorStop(0,tint+'00')
  g.addColorStop(.26,tint+Math.round(parseInt(opacity,16)*.18).toString(16).padStart(2,'0'))
  g.addColorStop(.92,tint+opacity)
  c.fillStyle=g;c.beginPath();c.moveTo(0,0)
  c.quadraticCurveTo(r*.5,-w*.26,r,-w)
  c.arc(r,0,w,-PI/2,PI/2)
  c.quadraticCurveTo(r*.5,w*.26,0,0);c.fill()
 }
 c.restore()
}
// The complete channel appears on impact. A return stroke reuses its path.
function boltPower(age,major){
 if(age<0||age>=.27)return 0
 const first=1-smooth((age-.035)/.089)
 const echo=major&&!calm.matches&&age>=.109?.77*(1-smooth((age-.129)/.14)):0
 return max(first,echo,.17*(1-age/.27))
}
function arcStrike(x,y,X,Y,seed,width,age,major){
 const power=boltPower(age,major)
 if(!power)return
 c.save()
 c.globalAlpha*=power
 let state=(seed+1)|0
 function noise(){
  state=(Math.imul(state,1664525)+1013904223)|0
  return (state>>>0)/2147483648-1
 }
 const Path=c.gl?BoltPath:Path2D
 const core=new Path(),forks=new Path(),tips=new Path()
 function split(path,a,b,u,v,depth,amp,branch){
  if(!depth){path.lineTo(u,v);return}
  const dx=u-a,dy=v-b,len=Math.hypot(dx,dy)||1,k=noise()*amp
  const mx=(a+u)/2+dy*k/len,my=(b+v)/2-dx*k/len
  split(path,a,b,mx,my,depth-1,amp*.55,branch)
  if(branch<2&&depth===3&&(major||noise()>.1)){
   const p=branch?tips:forks
   const side=noise()<0?-1:1
   const reach=(branch?15:49)*(1+noise()*.6)
   p.moveTo(mx,my)
   split(p,mx,my,mx+side*reach,my+reach*(.8+noise()*.9),branch?2:3,reach*.28,branch+1)
  }
  split(path,mx,my,u,v,depth-1,amp*.55,branch)
 }
 core.moveTo(x,y)
 split(core,x,y,X,Y,major?6:5,min(56,Math.hypot(X-x,Y-y)*.23),0)
 c.lineJoin='round'
 function ink(path,w,color){c.lineWidth=w;c.strokeStyle=color;c.stroke(path)}
 const w=max(.65,width)*(major?1.25:.82)
 if(major){
  glow(x,45,146,'#658dff83')
  glow(X,Y,74,'#85c5ffab')
  ink(core,w*15,'#485dff20')
  ink(tips,.75,'#96caffaf')
 }
 ink(forks,w*2,'#737aff51')
 ink(forks,max(.55,w*.52),'#bddfff')
 ink(core,w*7,'#5265ff46')
 ink(core,w*3.1,'#6aaeffba')
 ink(core,w*1.65,'#aff5ff')
 ink(core,max(.65,w*.87),'#ffffff')
 glow(X,Y,10*w,'#efffffdf')
 c.restore()
}
function contactPose(e,t,cam){
 const a=race[e.id],end=breakTime(e.id,race.length)
 const p=position(a,min(t,end),cam)
 p.y-=wakeRise(end,t-end)
 return p
}
function contactFX(t,cam,foreground=false){
 c.save()
 for(let eventIndex=eventStart(contacts,t-.41);eventIndex<contacts.length;eventIndex++){
   const e=contacts[eventIndex]
  const dt=t-e.at
  if(dt<-.4)break
  if(dt< -e.lead||dt>.29)continue
  if(Boolean(cam.cut?.ids.includes(e.id))!==foreground)continue
  // Fire at the intercept point, never follow the pod in mid-flight.
  const {x,y,s}=contactPose(e,max(t,e.at),cam)
  if(x< -48||x>688||y< -45||y>375)continue
  const {id,side,fatal}=e
  // The initial shield breach is a green hit. Only the final burn is thermal.
  const zone=e.zone===1&&!fatal?0:e.zone
  const p=sat(1+dt/e.lead),color=zones[zone].color
  const size=(fatal?1:.56)*(.68+min(s,1.2))
  const origin=zone===4?spireTip(side,t,e.at,cam):{x:x+side*(70+id%7*17),y:zone===2?23:365}
  const dx=x-origin.x,dy=y-origin.y
  c.globalAlpha=(calm.matches?.55:1)*(fatal?1:.69)*(1-smooth(dt/.29))
  if(zone===2){
   if(dt<0)continue
   const hit=contactPose(e,e.at,cam)
   arcStrike(hit.x+side*(70+id%7*17),-8,hit.x,hit.y,id*127+floor(e.at*30),1.45*size,dt,true)
  }else if(zone===1&&fatal){
   // Only show the failing shield here. wreck() owns the entire detonation.
   if(t>=breakTime(id,race.length))continue
   // Attached plasma only until breakup. No procedural blast or fragments.
   const w=100*s
   c.globalAlpha*=smooth(p)
   for(const side of [-1,1]){
    c.drawImage(fx.plasma[(floor(t*26)+id)%11],x+side*w*.19-w*.11,y-w*.24,w*.22,w*.56)
   }
   continue
  }else if(dt<.09){
   const beam=e.zone===0||zone===4
   const u=beam?sat((p-.55)/.45):p
   const tail=beam?0:max(0,u-.23)
   const headX=origin.x+dx*u,headY=origin.y+dy*u
   const width=(beam?2.3:1.6)*size
   if(beam&&p<.55)glow(origin.x,origin.y,36*p,'#3aff82c9')
   else{
    lance(origin.x+dx*tail,origin.y+dy*tail,headX,headY,width,color)
    glow(headX,headY,18*size,color+'c5')
   }
  }
  if(dt>=0){
   if(e.zone===1||zoneAt(t)===1){
    entryBurst(x,y,dt,68*size)
    continue
   }
   const r=size*(5+dt*104)
   ionBurst(x,y,dt,(fatal?91:61)*size,zone)
   glow(x,y,36*size,color+'cd')
   for(let i=0;i<10;i++){
    const a=i*2.4+id
    box(x+r*cos(a),y+r*sin(a)-dt*48,1+size,1+size,i%3?color:'#fffde0')
   }
  }
 }
 c.restore()
}
