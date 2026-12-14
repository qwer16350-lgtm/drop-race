const radioLines=[
 [11,'네크론 행성 방위 주포가 우릴 겨눈다. 분산 강하!'],
 [16,'녹색 광선이 보이면 이미 늦었다. 계속 움직여라!'],
 [23,'가우스 사격이다! 열 차폐판을 지켜라!'],
 [28,'선두에 전한다. 지원 임무다. 경주가 아니다!'],
 [33,'차폐판에 틈이 나면 열기가 파고든다!'],
 [38,'폭풍 전선 진입. 낙뢰에 대비하라!'],
 [43,'번개를 맞은 형제는 손을 들어라. 아, 안 보이는군.'],
 [50,'네크론 대공포가 일제히 불을 뿜는다!'],
 [55,'녹색 포화 사이로 돌파하라. 지상이 가깝다!'],
 [60,'지상군이 착륙 좌표를 보냈다.'],
 [65,'도시 양쪽에 네크론 가우스 첨탑이 있다!'],
 [70,'첨탑이 충전 중이다. 마지막까지 방심하지 마라!'],
 [75,'잠깐. 저 아래 움직이는 점들, 아군인가?']
]
let radioTrack=[]
function planRadio(){
 radioTrack=[]
 for(const cut of cuts){
  const crisis=cut.style==='위기'
  const start=crisis?breakTime(cut.ids[0],race.length):cut.at
  const line=crisis?zones[race[cut.ids[0]].hit.zone].report:
   cut.style==='선두'?'선두가 바뀐다! 저 속도를 보라!':
   cut.style==='근접'?'간격을 벌려라! 장갑이 닿겠어!':'추월 확인! 저 속도는 교범에 없는데…'
  radioTrack.push([start,line])
 }
 for(const cue of radioLines){
  const priority=[11,23,38,50,65].includes(cue[0])
  if(priority)radioTrack=radioTrack.filter(r=>abs(r[0]-cue[0])>2.6||zones.some(z=>z.report===r[1]))
  if(radioTrack.every(r=>abs(r[0]-cue[0])>2.6))radioTrack.push(cue)
 }
 if(race.length>3){
  const final=breakTime(3,race.length)
  radioTrack=radioTrack.filter(r=>r[0]<=final-2.6)
  radioTrack.push([final,'첨탑 직격! 남은 기체는 세 기다!'])
 }
 radioTrack.sort((a,b)=>a[0]-b[0])
}
// Keep particles and punctuation neutral. Match longer callsigns first.
const radioInks=[
 ['#91ff76','네크론','가우스','행성 방위 주포','주포','녹색 광선','녹색 포화','대공포','첨탑','광선'],
 ['#ffac54','열 차폐판','차폐판','열기','불타고','추진부'],
 ['#9eceff','폭풍 전선','낙뢰','번개'],
 ['#ff7970','직격','신호 소실','뚫렸다','방어선','응답이 없다','충전 중'],
 ['#76e9ed','지상 통신','지상군','지원군','지원 요청','지원 바란다','아군','착륙 좌표','형제','여깁니다','도움'],
 ['#ffda73','궤도 강하','강하 관제','전 기체','전원','사출','분산 강하','선두','추월','돌파','세 기','강하 개시']
]
const inkMap=new Map(radioInks.flatMap(([ink,...words])=>words.map(word=>[word,ink])))
const radioKeyword=new RegExp('[0-9]+ ?기|'+[...inkMap.keys()].sort((a,b)=>b.length-a.length).join('|'),'g')
function transmission(line,x,y,size,width,age,speed=31,wave=1){
 const ink=[]
 for(const m of line.matchAll(radioKeyword)){
  for(let i=m.index;i<m.index+m[0].length;i++)ink[i]=inkMap.get(m[0])||'#ffda73'
 }
 const chars=Array.from(line)
 const weights=chars.map(ch=>ch===' '?.54:/[0-9.,!?|]/.test(ch)?.68:1)
 const total=weights.reduce((a,b)=>a+b,0)
 const pitch=min(size+1,width/total)
 let left=x-total*pitch/2
 for(let i=0;i<chars.length;i++){
  const dt=age-i/speed
  if(dt<0&&!calm.matches)break
  const step=weights[i]*pitch
  const dy=calm.matches?0:wave*sin(age*6-i*.48)+2*(1-smooth(dt/.09))
  if(chars[i]!==' ')txt(chars[i],left+step/2,y+dy,size,ink[i]||ivory,'center',step+1,'vox')
  left+=step
 }
}
function openingRadio(t){
 const n=race.length
 const calls=[
  ['네크론이 방어선을 뚫었다! 지원 바란다!', '지원 요청 수신. 전 기체 사출!', '잠깐, 전 기체라고?'],
  ['가우스 포화다! 지원군은 어디 있나?', '착륙 좌표 확인. 전원 강하 개시!', '여기 바로 위가 착륙 좌표인데…'],
  ['방어선이 무너진다! 한 분대만 보내 줘!', '한 분대? 이미 '+n+'기 사출했다.', '우리가 서 있는 곳은 피해서 내려와!']
 ]
 const variation=floor(race[0].phase/2)%calls.length
 const cue=t<3.6?0:t<6.65?1:2
 const at=[0,3.6,6.65][cue],end=[3.6,6.65,9.55][cue]
 const status=['지원 요청 수신','궤도 강하 개시','대기권 진입'][cue]
 const sender=cue===1?'강하 관제':'지상 통신'
 const age=t-at
 c.save()
 c.globalAlpha=calm.matches?1:smooth(age/.15)*smooth((end-t)/.23)
 const slide=calm.matches?0:6*(1-smooth(age/.32))
 transmission(status+'   /   '+n+'기',320,14-slide,11,400,age,41,.45)
 transmission(sender+'  |  '+calls[variation][cue],320,346+slide,12,568,age,28,1.1)
 c.restore()
}
function radio(t){
 const [at,line]=radioTrack.filter(r=>t>=r[0]).at(-1)||[0,'']
 const live=!!line&&t-at<=4.65
 intercom(t,'CAPT.',live)
 if(!live)return
 transmission(line,366,343,11,440,t-at,31,1.15)
}
const nameToggle=document.getElementById('nameMode')
let nameMode=0,lastNames=-1,hoverPoint=null
const placements=new Map(),heldNames=new Map()
nameToggle.onclick=()=>{
 nameMode=(nameMode+1)%3
 nameToggle.dataset.mode=nameMode
 nameToggle.textContent=['이름 · 자동','이름 · 전체','이름 · 숨김'][nameMode]
 placements.clear();heldNames.clear()
}
window.addEventListener('keydown',e=>{
 if(e.code==='KeyN'&&!e.repeat&&!nameToggle.hidden&&!e.ctrlKey&&!e.metaKey&&!e.altKey)nameToggle.click()
})
scene.addEventListener('pointermove',e=>{
 const r=scene.getBoundingClientRect()
 hoverPoint={x:(e.clientX-r.left)*640/r.width,y:(e.clientY-r.top)*360/r.height}
})
scene.addEventListener('pointerleave',()=>hoverPoint=null)
function nameText(name,x,y,size,col,width){
 c.save()
 c.font=size+'px vox'
 c.textAlign='center';c.textBaseline='alphabetic'
 c.fillStyle=col
 c.shadowColor='#000';c.shadowBlur=renderScale;c.shadowOffsetY=.5*renderScale
 c.fillText(name,...inkCenter(name,x,y,width),width)
 c.restore()
}
function flightLabel(name,x,y,w,h,size){
 plaque(x-w/2,y-h/2,w,h,'#060e1bca','#536e83ad',2)
 nameText(name,x,y,size,'#eef4fc',w-4)
}
// Stable side rails keep the middle four columns clear at maximum capacity.
const railSlots=[]
for(let j=0;j<21;j++)for(let i=0;i<14;i++){
 if(i>=5&&i<=8)continue
 railSlots.push({x:27+i*45,y:Math.round(68+j*12.4)})
}
function rosterRails(visible,hover,lock){
 const free=new Set(railSlots)
 const entries=[]
 for(const a of visible){
  const old=placements.get(a.id)
  if(old&&free.delete(old))entries.push({a,slot:old})
 }
 const assigned=new Set(entries.map(e=>e.a))
 for(const a of visible){
  if(assigned.has(a))continue
  let slot,score=Infinity
  for(const p of free){
   const d=(a.x-p.x)**2+(a.y-p.y)**2
   if(d<score){score=d;slot=p}
  }
  free.delete(slot);entries.push({a,slot})
 }
 placements.clear()
 const over=hoverPoint&&entries.find(({slot:p})=>abs(hoverPoint.x-p.x)<22&&abs(hoverPoint.y-p.y)<6)
 const target=over?.a||hover||visible.find(a=>a.id===lock)
 c.save()
 for(const {a,slot} of entries){
  placements.set(a.id,slot)
  const {x,y}=slot
  const high=a===target
  c.globalAlpha=high?1:target?.51:.83
  flightLabel(a.name,x,y,42,10,7)
 }
 if(target){
  const p=placements.get(target.id)
  c.globalAlpha=.94;c.strokeStyle=cyan;c.lineWidth=.75
  c.beginPath();c.moveTo(p.x,p.y+5);c.lineTo(target.x,target.y);c.stroke()
  c.beginPath();c.arc(target.x,target.y,max(7,target.s*34),0,PI*2);c.stroke()
 }
 c.restore()
 return entries
}
// Give each pod a readable wide shot before its deadline. Camera cuts
// reserve both hero names. Scheduling never consumes lottery RNG.
let exposure=[]
function planExposure(){
 exposure=[];heldNames.clear();placements.clear()
 const remaining=race.map(a=>({id:a.id,end:breakTime(a.id,race.length),jitter:sin(a.phase*37)*5}))
 for(let at=10.35;at<78;){
  const cut=cuts.find(b=>at>b.at-2.85&&at<b.at+3.1)
  if(cut){at=cut.at+3.1;continue}
  const nextCut=cuts.find(b=>b.at>at)
  let next=at+3.4
  if(nextCut&&next>nextCut.at-2.85)next=max(next,nextCut.at+3.1)
  remaining.sort((a,b)=>Number(a.end>next+1.5)-Number(b.end>next+1.5)||
    (a.end+a.jitter)-(b.end+b.jitter)||a.jitter-b.jitter)
  const urgent=remaining.filter(a=>a.end<=next+1.5).length
  const windows=nextCut?max(1,floor((nextCut.at-2.85-at)/3.4)):1
  const due=nextCut?remaining.filter(a=>a.end<nextCut.at+4.65).length:0
  const ids=remaining.splice(0,max(15,urgent,Math.ceil(due/windows))).map(a=>a.id)
  if(ids.length<15){
   const others=race.filter(a=>!ids.includes(a.id)&&breakTime(a.id,race.length)>at+3.4)
   others.sort((a,b)=>sin(a.phase+at)-sin(b.phase+at))
   ids.push(...others.slice(0,15-ids.length).map(a=>a.id))
  }
  exposure.push({at,ids})
  at=next
 }
}
function composition(pack,t,cam,blasts=[]){
 if(nameMode===2)return
 if(t<lastNames){placements.clear();heldNames.clear()}
 for(const [id,until] of heldNames)if(t>=until)heldNames.delete(id)
 lastNames=t
 const all=nameMode===1
 const visible=pack.filter(a=>a.x>=0&&a.x<=640&&a.y>=34&&a.y<=326)
 const count=visible.length
 const lock=cam.u>.52?cam.subject:-1
 const dense=all&&count>26
 if(dense)return rosterRails(visible,hoverPoint&&visible.find(a=>Math.hypot(a.x-hoverPoint.x,a.y-hoverPoint.y)<max(6,30*a.s)),lock)
 const occupied=blasts.filter(p=>p.age<.23&&p.y>34&&p.y<337&&p.x>0&&p.x<640)
  .map(p=>({x:p.x,y:p.y-10,w:min(108,34+p.s*80),h:min(96,42+p.s*68)}))
 const chosen=[]
 const slot=exposure.find(b=>t>=b.at&&t<b.at+3.4)
 const pair=a=>cam.cut?.ids.includes(a.id)&&cam.u>.18
 const hover=hoverPoint&&visible.find(a=>Math.hypot(a.x-hoverPoint.x,a.y-hoverPoint.y)<max(6,30*a.s))
 // Park a still-held label at the edge when a close-up loses its pod.
 if(!all)for(const id of heldNames.keys()){
  if(!visible.some(a=>a.id===id)){
   const pod=race[id],left=placements.get(id)?.x<320
   visible.push({...pod,name:(breakTime(id,race.length)<=t?'× ':'… ')+pod.name,
    x:left?2:638,y:placements.get(id)?.y||180,s:0,parked:true})
  }
 }
 const priority=a=>heldNames.has(a.id)?6:a.id===lock?5:pair(a)?4:a===hover?3:placements.has(a.id)?2:1
 visible.sort((a,b)=>priority(b)-priority(a)||a.phase-b.phase)
 const next=new Map()
 for(const a of visible){
  const main=pair(a)||a===hover
  const rotating=!all&&count>16
  const pinned=heldNames.has(a.id)
  if(!pinned&&!main&&rotating&&!slot?.ids.includes(a.id))continue
  if(!pinned&&!main&&!all&&lock!==-1)continue
  const size=count>36?8:count>12?9:10
  c.font=size+'px vox'
  const w=min(84,Math.ceil((c.measureText(a.name).width+6)/2)*2)
  const h=size+4+size%2,edge=36*a.s+h/2+2
  const valid=(x,y)=>x>=w/2+1&&x<640-w/2&&y>=41+h/2&&y<=325-h/2&&
    !(y<61+h/2&&(x+w/2>509||cam.u>.58&&x-w/2<98))&&
    !occupied.some(b=>abs(b.x-x)<(w+b.w)/2+1&&abs(b.y-y)<(h+b.h)/2)
  const options=[[0,-edge],[0,edge],[-w/2-23*a.s-2,0],[w/2+23*a.s+2,0],
    [0,-edge-h],[0,edge+h],[-w/2,-edge],[w/2,-edge]]
  const prev=placements.get(a.id)?.index
  const order=main?[0,1,4,5,2,3]:[0,1,2,3,4,5,6,7]
  if(!main&&Number.isInteger(prev)&&prev>=0)order.unshift(prev)
  let spot
  if(a.parked){
   const x=a.x<320?w/2+3:637-w/2
   for(let delta=0;delta<290&&!spot;delta+=h+1)for(const sign of [-1,1]){
    const y=Math.round(max(70,min(314,a.y))+sign*delta)
    if(valid(x,y)){spot={x,y,index:-1};break}
   }
  }
  for(const index of order){
   if(spot)break
   const [dx,dy]=options[index],x=Math.round(max(w/2+2,min(638-w/2,a.x+dx))),y=Math.round(a.y+dy)
   if(!valid(x,y))continue
   if(!all&&visible.some(b=>b!==a&&abs(b.x-x)<w/2+17*b.s&&abs(b.y-y)<h/2+28*b.s))continue
   spot={x,y,index};break
  }
  if(!spot&&!all){
   for(const index of order){
    const [dx,dy]=options[index],x=Math.round(a.x+dx),y=Math.round(a.y+dy)
    if(valid(x,y)){spot={x,y,index};break}
   }
  }
  if(!spot){
   // Search outwards for a free lane when a dense pack overlaps.
   for(let ring=0;ring<=54&&!spot;ring++){
    for(let i=-ring;i<=ring&&!spot;i++){
     const dy=ring-abs(i)
     for(const sign of [-1,1]){
      const x=Math.round(a.x+i*(w+2)*.55),y=Math.round(a.y+sign*dy*h)
      if(valid(x,y)){spot={x,y,index:-1};break}
     }
    }
   }
  }
  if(!spot)continue
  const {x,y,index}=spot
  next.set(a.id,spot)
  if(!all&&!pinned)heldNames.set(a.id,max(t+3.1,slot?.ids.includes(a.id)?slot.at+3.4:0))
  const alpha=main?1:a.parked?.83:.94
  const item={x,y,w,h,a,size,alpha,main}
  occupied.push(item);chosen.push(item)
 }
 placements.clear()
 for(const [id,v] of next)placements.set(id,v)
 c.save()
 for(const {a,x,y,h,alpha,main} of chosen){
  if(a.parked||abs(a.x-x)<4&&abs(a.y-y)<38*a.s+h)continue
  c.globalAlpha=alpha*(main?.84:.48)
  c.strokeStyle='#a9cce2';c.lineWidth=.6
  c.beginPath();c.moveTo(x,y);c.lineTo(a.x,a.y);c.stroke()
 }
 for(const {x,y,w,h,a,size,alpha} of chosen){
  c.globalAlpha=alpha
  flightLabel(a.name,x,y,w,h,size)
 }
 c.restore()
 return chosen
}
