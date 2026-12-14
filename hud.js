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
// Ground request, orbital reply, ground reaction. Pick once per launch.
const groundCalls=[
 [3,[
  ['적이 셋이다! 한 놈씩 맡아 줘!', '포드 #기 강하 중. 놈들 위치는?', '방금 셋 다 우리 뒤로 숨었다.'],
  ['지원군은 몇 기인가?', '총 #기다. 착륙 지점을 표시하라.', '김 상병, 박 일병, 나. 각자 한 기씩 피해.']]],
 [9,[
  ['살아남은 놈이 몇이나 되냐고?', '아니, 포드 #기 내릴 자리가 있냐고.', '아, 그럼 곧 다시 세야겠네.'],
  ['지원 바란다! 여긴 아주 좁다!', '확인. 포드 #기 일렬로 보낸다.', '일렬로 서 있는 건 우린데?']]],
 [19,[
  ['적이 우리 참호를 포위했다!', '포드 #기로 포위망을 뚫겠다.', '포위망은 바깥쪽이야! 바깥쪽!'],
  ['지원군 오면 밥부터 먹이자.', '포드 #기 강하 중. 식당 위치는?', '아니, 식당에 내리시진 말고.']]],
 [39,[
  ['네크론이 자꾸 일어난다!', '포드 #기 보낸다. 눌러 두겠다.', '우리도 엎드려 있는데 구분되지?'],
  ['착륙장에 빈자리가 좀 있다.', '좋다. 포드 #기 주차하겠다.', '야, 전차들 다 빼! 이중 주차도 빼!']]],
 [69,[
  ['아군 위치는 연막으로 표시했다!', '녹색 연막 확인. #기 전원 그쪽으로!', '녹색은 피하라는 뜻이었어!'],
  ['포드 몇 기나 보냈나?', '#기다. 지상에서 유도 바란다.', '유도봉 두 개로 이걸 다 하라고?']]],
 [99,[
  ['하늘에 점이 보인다. 저거 아군인가?', '그렇다. 포드 #기다.', '그럼 왜 적이 우릴 보고 웃지?'],
  ['우리 쪽은 엄폐물이 부족하다!', '포드 #기를 엄폐물로 써라.', '일단 그 엄폐물 피할 엄폐물 좀!']]],
 [149,[
  ['한 중대쯤 와 줬으면 좋겠다.', '포드 #기 강하 개시!', '한 포드에 한 명씩 타신 거죠?'],
  ['지원 요청서 한 장 보냈는데?', '포드 #기 출동. 요청서가 계속 온다.', '야! 팩스에 종이 걸린 거 빼!']]],
 [199,[
  ['여기는 제#연대! 지원 바란다!', '요청대로 포드 #기 사출했다.', '그건 우리 연대 번호라고!'],
  ['관제, 갑자기 해가 졌다.', '일몰 아니다. 포드 #기 강하 중이다.', '아까 그게 마지막 일출이었네.']]],
 [200,[
  ['관제, 보낼 수 있는 만큼만 보내 줘!', '정원 #기. 전 기체 사출 완료.', '아니, 보통은 몇 개 남겨 두잖아.'],
  ['지원 요청 버튼을 한 번 눌렀다.', '포드 #기 출격. 전량 주문 확인.', '잠깐, 수량 기본값이 왜 전체야?']]]
]
let openingLines=[]
function planOpening(n){
 const variants=groundCalls.find(([limit])=>n<=limit)[1]
 const lines=variants[crypto.getRandomValues(new Uint8Array(1))[0]%variants.length]
 openingLines=lines.map(line=>line.replace('#',n))
}
function openingRadio(t){
 const n=race.length
 const cue=t<3.6?0:t<6.65?1:2
 const at=[0,3.6,6.65][cue],end=[3.6,6.65,9.55][cue]
 const status=['지원 요청 수신','궤도 강하 개시','대기권 진입'][cue]
 const sender=cue===1?'강하 관제':'지상 통신'
 const age=t-at
 c.save()
 c.globalAlpha=calm.matches?1:smooth(age/.15)*smooth((end-t)/.23)
 const slide=calm.matches?0:6*(1-smooth(age/.32))
 transmission(status+'   /   '+n+'기',320,14-slide,11,400,age,41,.45)
 transmission(sender+'  |  '+openingLines[cue],320,346+slide,12,568,age,28,1.1)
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
const placements=new Map()
nameToggle.onclick=()=>{
 nameMode=(nameMode+1)%3
 nameToggle.dataset.mode=nameMode
 nameToggle.textContent=['이름 · 자동','이름 · 전체','이름 · 숨김'][nameMode]
 placements.clear()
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
// Names keep their pixel density, including the shadow, across camera moves.
const labelCache=new Map(),labelWidths=new Map()
function labelWidth(name,size){
 const key=size+'|'+name
 if(!labelWidths.has(key)){
  c.font=size+'px vox'
  labelWidths.set(key,min(84,Math.ceil((c.measureText(name).width+6)/2)*2))
 }
 return labelWidths.get(key)
}
function flightLabel(name,x,y,w,h,size){
 const key=[renderScale,w,h,size,name].join('|')
 let tile=labelCache.get(key)
 if(!tile){
  const b=layer((w+4)*renderScale,(h+4)*renderScale)
  b.scale(renderScale,renderScale)
  const corners=d=>[4,2+d,w,2+d,w+2-d,4,w+2-d,h,w,h+2-d,4,h+2-d,2+d,h,2+d,4]
  poly('#536e83ad',corners(0),b);poly('#060e1bca',corners(1),b)
  b.font=size+'px vox';b.textAlign='center';b.textBaseline='alphabetic'
  b.fillStyle='#eef4fc';b.shadowColor='#000';b.shadowBlur=renderScale;b.shadowOffsetY=.5*renderScale
  b.fillText(name,...inkCenter(name,2+w/2,2+h/2,w-4,true,b),w-4)
  tile=b.canvas
  labelCache.set(key,tile)
 }
 c.drawImage(tile,x-w/2-2,y-h/2-2,w+4,h+4)
}
// The active count is the index of the most recent loss. Derive the stack
// from the race clock so dropped frames and replays cannot duplicate rows.
const feedLimit=5,feedLife=3.25
function lossFeed(t,active){
 if(nameMode===2||active>=race.length)return
 const slide=calm.matches?0:1-smooth((t-breakTime(active,race.length))/.11)
 c.save()
 for(let row=0;row<feedLimit&&active+row<race.length;row++){
  const id=active+row,age=t-breakTime(id,race.length)
  if(age>=feedLife)break
  const remaining=min(feedLife-age,breakTime(id-feedLimit,race.length)-t)
  const enter=row?1:smooth(1-slide*3)
  const y=69+row*16-(row?Math.round(16*slide):0)
  c.globalAlpha=calm.matches?1:enter*smooth(remaining/.12)
  const x=509+Math.round(5*(1-enter))
  box(x,y-7,119,14,'#060c19d9')
  box(x,y-7,2,14,'#f56351')
  box(x+3,y-7,26,14,'#702629a8')
  nameText('격추',x+16,y,9,'#ff9c84',23)
  nameText(race[id].name,x+74,y,9,ivory,83)
 }
 c.restore()
}
// Keep the upper right rail clear and recover capacity at the lower edges.

const railSlots=[]
for(let j=0;j<21;j++)for(let i=0;i<14;i++){
 if(i>=11&&j<7)continue
 if(i>=5&&i<=8&&(j<15||i===6||i===7))continue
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
// A whole batch shares one clock. Reserve the closest batch for each duel.
let exposure=[]
function planExposure(){
 labelCache.clear();labelWidths.clear()
 placements.clear()
 exposure=Array.from({length:20},(_,i)=>({at:10.45+i*3.42,ids:[]}))
 for(const cut of cuts){
  const slot=exposure[Math.round((cut.at-12.05)/3.42)]
  slot.duel=true
  slot.ids=cut.ids.slice()
 }
 const wide=exposure.filter(b=>!b.duel)
 const pending=race.slice().reverse()
 const end=a=>breakTime(a.id,race.length)
 for(let i=0;i<wide.length;i++){
  const slot=wide[i]
  // Spread looming deadlines across all earlier wide shots.
  let quota=0
  for(let j=i;j<wide.length;j++){
   const deadline=wide[j+1]?.at+.85
   const due=deadline?pending.filter(a=>end(a)<=deadline).length:pending.length
   quota=max(quota,Math.ceil(due/(j-i+1)))
  }
  slot.ids=pending.splice(0,quota).map(a=>a.id)
  const extras=race.filter(a=>end(a)>slot.at+3.2&&!slot.ids.includes(a.id))
  extras.sort((a,b)=>sin(a.phase+slot.at)-sin(b.phase+slot.at))
  slot.ids.push(...extras.slice(0,max(0,7-slot.ids.length)).map(a=>a.id))
 }
}
function composition(pack,t,cam,blasts=[]){
 if(nameMode===2)return
 if(t<lastNames)placements.clear()
 lastNames=t
 const all=nameMode===1
 const visible=pack.filter(a=>a.x>=0&&a.x<=640&&a.y>=34&&a.y<=326)
 const count=visible.length
 const lock=cam.u>.52?cam.subject:-1
 const dense=all&&count>26
 if(dense)return rosterRails(visible,hoverPoint&&visible.find(a=>Math.hypot(a.x-hoverPoint.x,a.y-hoverPoint.y)<max(6,30*a.s)),lock)
 const occupied=blasts.filter(p=>p.age<.23&&p.y>34&&p.y<337&&p.x>0&&p.x<640)
  .map(p=>({x:p.x,y:p.y-10,w:min(108,34+p.s*80),h:min(96,42+p.s*68)}))
 if(!compactView.matches&&breakTime(race.length-1,race.length)<=t)occupied.push({x:570,y:101,w:128,h:80})
 const chosen=[]
 const slot=exposure.find(b=>t>=b.at&&t<b.at+3.2)
 if(!all&&!slot){placements.clear();return []}
 const opacity=all||calm.matches?1:smooth((t-slot.at)/.09)*smooth((slot.at+3.2-t)/.10)
 const pair=a=>all?cam.cut?.ids.includes(a.id)&&cam.u>.18:slot.duel
 const hover=all&&hoverPoint&&visible.find(a=>Math.hypot(a.x-hoverPoint.x,a.y-hoverPoint.y)<max(6,30*a.s))
 if(!all)for(const id of slot.ids){
  if(!visible.some(a=>a.id===id)){
   const pod=race[id],left=(placements.get(id)?.x??(id%2?0:640))<320
   visible.push({...pod,name:(breakTime(id,race.length)<=t?'× ':'… ')+pod.name,
    x:left?2:638,y:placements.get(id)?.y||180,s:0,parked:true})
  }
 }
 const priority=a=>a.parked?6:a.id===lock?5:pair(a)?4:a===hover?3:placements.has(a.id)?2:1
 const candidates=all?visible:visible.filter(a=>slot.ids.includes(a.id))
 candidates.sort((a,b)=>priority(b)-priority(a)||a.phase-b.phase)
 const next=new Map()
 for(const a of candidates){
  const main=pair(a)||a===hover
  const density=all?count:slot.ids.length
  const size=density>18?8:density>10?9:10
  const w=labelWidth(a.name,size)
  const h=size+4+size%2,edge=36*a.s+h/2+2
  const valid=(x,y)=>x>=w/2+1&&x<640-w/2&&y>=41+h/2&&y<=325-h/2&&
    !(y<61+h/2&&(x+w/2>509||cam.u>.58&&x-w/2<98))&&
    !occupied.some(b=>abs(b.x-x)<(w+b.w)/2+1&&abs(b.y-y)<(h+b.h)/2)
  const options=[[0,-edge],[0,edge],[-w/2-23*a.s-2,0],[w/2+23*a.s+2,0],
    [0,-edge-h],[0,edge+h],[-w/2,-edge],[w/2,-edge]]
  const prev=placements.get(a.id)?.index
  const order=main?[0,1,4,5,2,3]:[0,1,2,3,4,5,6,7]
  if(Number.isInteger(prev)&&prev>=0)order.unshift(prev)
  let spot
  if(a.parked){
   const last=placements.get(a.id)
   if(last&&valid(last.x,last.y))spot={...last,index:-1}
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
   if(index!==prev&&!all&&visible.some(b=>b!==a&&abs(b.x-x)<w/2+17*b.s&&abs(b.y-y)<h/2+28*b.s))continue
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
  const alpha=opacity*(a.parked?.72:main?1:.94)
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

const compactView=matchMedia('(orientation:portrait) and (max-width:1024px) and (min-height:520px)')
const readout=document.getElementById('readout')
const statusLine=readout.querySelector('header'),records=[...readout.querySelectorAll('div')]
let lastReport=''
function mobileReport(t,active){
 if(!compactView.matches)return
 const podium=t>=90
 let end=active
 if(!podium&&nameMode!==2){
  while(end<race.length&&end-active<feedLimit&&t-breakTime(end,race.length)<feedLife)end++
 }
 const key=[active,end,podium,nameMode,t<10,t>=79].join('/')
 if(lastReport===key)return
 lastReport=key
 statusLine.textContent=podium?'축하합니다!':t<10?'궤도 강하 개시':t>=79?'최종 착륙':nameMode===2?'강하 현황':'격추 기록'
 const counter=document.createElement('span')
 counter.textContent=podium?'TOP 3':'생존 '+active+' / '+race.length
 statusLine.append(counter)
 records.forEach((row,i)=>{
  const id=podium?i:active+i
  const show=podium?i<3:id<end
  row.hidden=!show
  if(!show)return
  row.firstElementChild.textContent=podium?(i+1)+'등':'격추'
  row.lastElementChild.textContent=race[id].name
 })
 readout.classList.toggle('winners',podium)
}
compactView.addEventListener('change',()=>{lastReport=''})
