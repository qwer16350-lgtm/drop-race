// Relative to a freely falling observer, in world units (a pod is 72 high).
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const flightHz=15
let flight=[]
function stall(a,t){
 if(a.phase<2.4||a.phase>=3.6)return 0
 const age=t-19-(a.phase-2.4)*32
 return smooth(age/.5)*(1-smooth((age-1.2)/.55))
}
function planFlight(){
 const count=race.length,scale=Math.sqrt(count/170)
 const scatter=()=>rand()+rand()+rand()-1.5
 const slope=rand()<.5?-.22:.22
 const pods=race.map(a=>{
  const x=scatter()*(415+1270*scale)
  return {x,y:slope*x+scatter()*(150+360*scale),vx:0,vy:0,boost:0,
   end:breakTime(a.id,count),next:0,phase:a.phase}
 })
 flight=[]
 flak=[]
 for(let i=0;i<21;i++){
  const at=50.5+i*.72
  flak.push({at,side:rand()<.5?-1:1,point:{x:(rand()-.5)*720,y:(rand()-.5)*400}})
 }
 const blasts=pods.slice(3).map((p,j)=>({at:p.end,id:j+3}))
 for(let k=0;k<=69*flightHz;k++){
  const t=10+k/flightHz
  let n=count
  while(n>3&&pods[n-1].end<t-1/flightHz)n--
  const density=sqrt(n/170),pace=(114+329*density)*(calm.matches?.55:1)
  const finish=smooth((t-76)/3)
  const danger=flak.filter(e=>t>=e.at-.46&&t<e.at+.28)
  for(const e of blasts)if(t>=e.at&&t<e.at+.55)danger.push({point:pods[e.id]})
  for(let i=0;i<n;i++){
   const p=pods[i]
   if(t>=p.next){
    p.start=k===0?t-rand()*2:t
    p.next=p.start+2.1+rand()*3.7
    p.burn=.65+rand()*1.15
    p.power=.65+rand()*.55
    p.steer=rand()-.5
    p.coast=.25+rand()*.72
   }
   const u=(t-p.start)/p.burn
   const fault=stall(race[i],t)
   const thrust=(p.power*smooth(u*4)*(1-smooth((u-.62)/.38))+stall(race[i],t-1.65)*.86)*(1-fault)
   p.boost=min(1,thrust)
   // Drag limits runaway gaps without assigning a destination to any pod.
   const type=floor(p.phase*5/6)
   const drive=[1.32,.68,1,.75+.64*smooth((t-39)/20),1.14][type]
   let vx=p.steer*(164+392*density)+36*sin(t+p.phase)-.079*p.x
   if(type===2)vx+=125*sin(4*t+p.phase)
   if(type===4)vx+=92*cos(t*2+p.phase)
   for(const e of danger){
    const dx=p.x-e.point.x,dy=p.y-e.point.y
    vx+=Math.sign(dx||1)*254*smooth(1-Math.hypot(dx,dy)/240)
   }
   const surge=type===3?.45*smooth((t-48)/13):0
   const vy=pace*(drive*(2.55*thrust-p.coast+.22*sin(t*1.6+p.phase))+surge)-.29*p.y
   p.vx+=(vx-p.vx)*.13
   p.vy+=(vy-p.vy)*.19
   p.x+=p.vx/flightHz
   p.y+=p.vy/flightHz
  }
  if(finish){
   const landing=[0,-182,182]
   for(let i=0;i<3;i++){
    const p=pods[i]
    const weight=1-(1-finish)/max(.00001,1-smooth((t-76-1/flightHz)/3))
    p.x+=(landing[i]-p.x)*weight
    p.y+=((1-i)*135-p.y)*weight
   }
  }
  // Deflect close passes laterally. No fixed lanes or return to launch order.
  for(let pass=0;pass<2;pass++)for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
   const a=pods[i],b=pods[j],dy=abs(a.y-b.y),dx=a.x-b.x
   const width=117+16*sin(i*4+j*2)-42*max(0,cos(i*7+j*3))**8
   if(dy>=146||abs(dx)>=width)continue
   const push=(dx<0?-1:1)*.46*(width-abs(dx))*smooth((146-dy)/42)
   a.x+=push;b.x-=push
  }
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
  const poses=[]
  for(let i=0;i<n;i++){
   const p=pods[i],{x,y}=p
   const f=i<3?finish:0
   poses.push({x,y,boost:p.boost,bank:-.16*Math.tanh(p.vx/96)*(1-f)})
   left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y)
  }
  flight.push({poses,left,right,top,bottom,cx:(left+right)/2,cy:(top+bottom)/2})
 }
 // Look ahead before a burst and hold framing after a breakup.
 const last=flight.length-1
 function average(i,key,r){
  let sum=0
  for(let j=i-r;j<=i+r;j++)sum+=flight[max(0,min(last,j))][key]
  return sum/(2*r+1)
 }
 flight.forEach((a,i)=>{
  const r=calm.matches?36:18
  a.x=average(i,'cx',r);a.y=average(i,'cy',r)
  a.span=max(.70,(max(a.right-a.x,a.x-a.left)+46)/294,
   (a.y-a.top+46)/142,(a.bottom-a.y+46)/115)
 })
 const decay=calm.matches?.994:.987
 for(let i=1;i<=last;i++)flight[i].span=max(flight[i].span,flight[i-1].span*decay)
 for(let i=last-1;i>=0;i--)flight[i].span=max(flight[i].span,flight[i+1].span*decay)
 flight.forEach((a,i)=>a.view=average(i,'span',7)*1.055)
 planThreats()
 planBroadcast()
 planExposure()
}
function overview(t){
 const k=max(0,min(flight.length-1,(t-10)*flightHz)),i=floor(k),u=k-i
 const a=flight[i],b=flight[min(i+1,flight.length-1)]
 return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,zoom:1/(a.view+(b.view-a.view)*u)}
}
function position(a,t,cam=camera(t),pointOnly=false){
 const k=max(0,min(flight.length-1,(t-10)*flightHz)),i=floor(k),u=k-i
 const p=flight[i].poses[a.id],q=flight[i+1]?.poses[a.id]??p
 const x=320+(p.x+(q.x-p.x)*u-cam.x)*cam.zoom
 const y=193+(p.y+(q.y-p.y)*u-cam.y)*cam.zoom
 if(pointOnly)return {x,y}
 return {...a,x,y,s:cam.zoom,
  boost:p.boost+(q.boost-p.boost)*u,bank:p.bank+(q.bank-p.bank)*u}
}
function formation(t,active,cam=camera(t)){
 return race.slice(0,active).map(a=>position(a,t,cam))
}
