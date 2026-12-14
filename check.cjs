const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{
for(const name of ['marine','infantry','pod','flight','spire','hero','remnants','crest','scout','waveguard','fleet']){
 const src=fs.readFileSync('art/'+name+'.aseprite')
 const frames=src.readUInt16LE(6),width=src.readUInt16LE(8),height=src.readUInt16LE(10)
 let pos=128
 for(let f=0;f<frames;f++){
  const end=pos+src.readUInt32LE(pos)
  pos+=16
  let pixels
  while(pos<end){
   const next=pos+src.readUInt32LE(pos)
   if(src.readUInt16LE(pos+4)===0x2005)pixels=require('zlib').inflateSync(src.subarray(pos+26,next))
   pos=next
  }
  const expected=await require('sharp')('art/'+name+'.png').extract({width,height,left:f*width,top:0}).ensureAlpha().raw().toBuffer()
  if(!expected.equals(pixels))throw Error(name+' frame '+f)
 }
 console.log(name,frames,width,height)
}
let b=await chromium.launch({channel:'chrome'}),p=await b.newPage()
let errors=[]
p.on('pageerror',err=>errors.push(err.message))
await p.goto(require('url').pathToFileURL(__dirname+'/DropRace.html').href)
await p.evaluate(()=>Promise.all([assetsReady,document.fonts.ready]))
await p.evaluate(()=>{
 if(samples.size!==26||!(samples.get('finalBattle')?.duration>93))throw Error('sample decoding '+samples.size)
 for(const f of [...fx.plumes,...fx.sidePlumes]){
  const {width:w,height:h}=f
  const pixels=f.getContext('2d').getImageData(0,h-1,w,1).data
  if(pixels.some((v,i)=>i%4===3&&v!==0))throw Error('clipped exhaust')
 }
 for(const [key,n,w,h] of [['spark',16,136,80],['wave',24,160,160],['jet',36,48,112],['smoke',36,68,226],['plasma',11,42,94],
 ['shield',24,96,96],['wake',24,96,208],
 ['airburst',19,300,191],['burst',36,220,200],['debris',36,260,200],['shock',30,176,80]]){
  if(fx[key].length!==n||fx[key].some(f=>f.width!==w||f.height!==h))throw Error(key)
 }
})
await p.click('#edit')
await p.fill('textarea',Array.from({length:170},(_,i)=>'강하병 '+String(i+1).padStart(3,'0')).join('\n'))
await p.click('#save')
await p.click('#start')
await p.evaluate(()=>{if(new Set(race.map(p=>fleet[p.color])).size!==170)throw Error('duplicate paints');seed=170*1123;planFlight();planRadio()})
await p.evaluate(()=>{
 const saved=contacts, draw=c.drawImage
 const thermal=contacts.find(e=>e.zone===1&&e.fatal)
 if(!thermal)throw Error('missing thermal contact')
 const end=breakTime(thermal.id,race.length)
 const cam=overview(end)
 const images=[]
 try{
  contacts=[thermal]
  c.drawImage=function(src,...args){images.push(src);draw.call(this,src,...args)}
  for(const dt of [0,.04,.19])contactFX(thermal.at+dt,cam)
  if(images.some(src=>fx.burst.includes(src)||fx.ion.includes(src)))throw Error('duplicate shield blast')
  wreck(position(race[thermal.id],end,cam),.055)
  if(!images.some(src=>fx.airburst.includes(src))||!images.includes(fx.burst[8]))throw Error('missing PixelFX thermal breakup')
  images.length=0
  const nonfatal={...thermal,fatal:false}
  contacts=[nonfatal]
  contactFX(thermal.at+.04,cam)
  if(!images.includes(fx.burst[8])||images.some(src=>fx.ion.includes(src)))throw Error('legacy thermal contact')
  images.length=0
  const stray=barrage.find(b=>b.z===1&&!b.through&&b.y>70)
  crossfire(stray.at+.04,overview(stray.at+.04),stray.near)
  if(!images.includes(fx.burst[8]))throw Error('missing PixelFX stray shell')
 }finally{contacts=saved;c.drawImage=draw}
})
const shots=await p.evaluate(()=>cuts.map(b=>[b.style,b.at,b.zoom]))
console.log(shots)
for(let t of [...shots.map(a=>a[1]),...[-2.75,-2,-1.2,-.72].map(dt=>+(shots[0][1]+dt).toFixed(3)),-1,1,3.45,6,12,22,25,38,48,58,65,75,77.7,81,82.7,83.35,83.9,85,88,91]){
let out=await p.evaluate(t=>{t<0?title(1):render(t);return scene.toDataURL().split(',')[1]},t)
fs.writeFileSync('sample'+t+'.png',Buffer.from(out,'base64'))}
console.log(await p.evaluate(()=>{
 if(distanceToGround(10)!==115000||distanceToGround(82.499)!==1||distanceToGround(82.5)!==0||distanceToGround(88)!==0)throw Error('landing distance')
 const original=c.fillText,drawn=[]
 c.fillText=function(value,...args){drawn.push(value);original.call(this,value,...args)}
 render(12)
 c.fillText=original
 if(!drawn.includes('CAPT.')||!drawn.includes(distanceToGround(12).toLocaleString('en-US'))||!drawn.includes('강'))throw Error('missing telemetry or radio')
 for(const font of ['arcade','g','vox','formal','herald'])if(!document.fonts.check('11px '+font,'ABC강하'))throw Error(font)
 for(let n=3;n<=200;n++){
  planOpening(n)
  if(openingLines.length!==3||!openingLines[1].includes(n+'기')||openingLines.join('').includes('#'))throw Error('radio count '+n)
 }
 for(let len of [3,4,10,170,200]){
  race=Array.from({length:len},(_,id)=>({...race[id%race.length],id,phase:rand()*6}))
  planLaunch()
  const originalPod=pod
  try{
   const launched=new Set()
   for(const t of [0,2.1,4.5,6.2,6.9,9]){
    const ids=[]
    pod=(...args)=>ids.push(args[9])
    intro(t)
    ids.forEach(id=>launched.add(id))
    if(ids.length>len||new Set(ids).size!==ids.length)throw Error('intro count')
   }
   if(launched.size!==len)throw Error('launch roster')
  }finally{pod=originalPod}
  planFlight()
  planRadio()
  const oldNameText=nameText
  try{
   const rows=[]
   nameText=(name,x)=>{if(x>550)rows.push(name)}
   for(let i=len-1;i>=3;i--){
    rows.length=0
    const t=breakTime(i,len)+.1
    lossFeed(t,i)
    const expected=race.slice(i,i+5).filter(a=>t-breakTime(a.id,len)<3.25)
    if(rows.length!==expected.length||rows.some((v,j)=>v!==expected[j].name))throw Error('loss order '+[len,i])
   }
   rows.length=0
   lossFeed(81,3)
   if(rows.length)throw Error('loss timeout')
  }finally{nameText=oldNameText}
  if(len===200){
   if(new Set(fx.scouts.map(src=>src.toDataURL())).size!==200)throw Error('miniature palette')
   const runs=new Map()
   for(let tick=100;tick<790;tick++){
    const t=tick/10,cam=camera(t)
    const frame=formation(t,race.filter(a=>breakTime(a.id,len)>t).length,cam)
    const ids=new Set(composition(frame,t,cam).map(item=>item.a.id))
    const expected=exposure.find(b=>t>=b.at&&t<b.at+3.2)?.ids||[]
    if(expected.length!==ids.size||expected.some(id=>!ids.has(id)))throw Error('batch timing '+t)
    for(const id of ids)if(!runs.has(id))runs.set(id,tick)
    for(const [id,first] of runs)if(!ids.has(id)){
     if(tick-first<30)throw Error('short name hold '+[id,first,tick])
     runs.delete(id)
    }
   }
   nameToggle.click()
   const scheduled=new Set(exposure.flatMap(b=>b.ids.filter(id=>breakTime(id,len)>b.at+.8)))
   if(scheduled.size!==len)throw Error('automatic exposure '+scheduled.size)
   const world=overview(10),labels=composition(formation(10,len,world),10,world)
   if(labels.length!==200||new Set(labels.map(a=>a.slot)).size!==200)throw Error('label capacity')
   nameToggle.click();nameToggle.click()
  }
  for(let z=0;z<5;z++){
   const field=barrage.filter(e=>e.z===z)
   if(field.length<75||field.some(e=>'id' in e))throw Error('untargeted fire '+z)
   if(z!==2&&(!field.some(e=>e.through)||!field.some(e=>!e.through)))throw Error('volley mix')
  }
  if(fx.ion.length!==24||fx.volt.length!==24)throw Error('impact atlas')
  for(const e of flak){
   const cam=overview(e.at)
   const y=flakPose(e,e.at,cam).y
   if(y!==flakPose(e,e.at-.01,cam).y||y-flakPose(e,e.at+.25,cam).y<75)throw Error('flak drift')
  }
  for(const e of barrage.filter(e=>e.z===4)){
   const tip=t=>spireTip(e.side,t,e.at,camera(t))
   if(tip(e.at-.1).y<=tip(e.at).y||tip(e.at).y>328)throw Error('tower tracking')
  }
  if(boltPower(-.001,true)!==0||boltPower(0,true)!==1||boltPower(.29,true)!==0)throw Error('bolt timing')
  for(const cut of cuts){
   const focus=focalPlane(cut.at,camera(cut.at))
   const peak=cut.at-2
   if(cut.rack&&!calm.matches&&focalPlane(peak,camera(peak))<.99)throw Error('missing focus pull')
   for(let i=-228;i<252;i++){
    const t=cut.at+i/60,cam=camera(t)
    if((cam.u<.9||i>=-51)&&focalPlane(t,cam)!==0)throw Error('focus outside arrival')
   }
   if(!calm.matches&&cut.rack){
    const settle=cut.at-1.27
    if(lens.canvas.width!==scene.width||lens.canvas.height!==scene.height||focalPlane(settle,camera(settle))>-.5)throw Error('focus recovery')
   }
   if(cut.transfer&&camera(cut.at-1.4).subject!==cut.ids[1])throw Error('rival not framed')
   if(focus!==0)throw Error('focus at impact')
   const lock=cut.at-.82,cam=camera(lock)
   if(cam.subject!==cut.ids[0]||backgroundRadius(lock,cam)<3||abs(focalPlane(lock,cam))>.12)throw Error('subject not isolated')
   const pod=position(race[cam.subject],lock,cam)
   if(pod.x<20||pod.x>620||pod.y<38||pod.y>322)throw Error('subject off camera '+JSON.stringify([pod.x,pod.y]))
  }
  if(contacts.length!==2*(len-3)||race.slice(0,3).some(p=>p.hit))throw Error('contact count')
  if(len>=170&&new Set(contacts.filter(e=>e.fatal).map(e=>e.zone)).size!==5)throw Error('zones')
  let close=0
  for(let i=3;i<len;i++){
   const at=breakTime(i,len),cam=camera(at)
   const blast=closeBlast(at+.001,i)
   if(blast&&blast.age<.01){
    if(!cam.cut||cam.zoom<.66)throw Error('distant camera kick')
    close++
   }
  }
  console.log(len,'near blasts',close)
  for(const e of contacts){
   const a=race[e.id],end=breakTime(e.id,len)
   if(!a.hit||e.at>=end||damageAt(a,a.hit.first-.001)!==0||damageAt(a,end-.01)<.7)throw Error('damage timeline')
   const cam=camera(e.at),impact=contactPose(e,e.at,cam),pod=position(a,e.at,cam)
   if(!(Math.hypot(impact.x-pod.x,impact.y-pod.y)<.001))throw Error('miss')
  }
  for(let tick=0;tick<=69*30;tick++){
   const t=10+tick/30,cam=overview(t)
   for(const pod of race){
    if(breakTime(pod.id,len)<t)break
    const {x,y,s}=position(pod,t,cam)
    if(!(x-36*s>=0&&x+36*s<=640&&y-40*s>=33&&y+40*s<=360))throw Error('clipped '+[len,t,pod.id,x,y])
   }
  }
  if(race.filter(a=>breakTime(a.id,len)>79).length!==3)throw Error('podium')
  for(let i=3;i<len;i++){
   const t=breakTime(i,len),a=position(race[i],t,overview(t))
   if(wakeRise(t,0)!==0||wakeRise(t,.25)<(calm.matches?75:160))throw Error('breakup drag')
   if(a.x<0||a.x>640||a.y<33||a.y>360)throw Error('offscreen '+[len,i,a.x,a.y])
  }
  for(let t=0;t<=90;t+=.5)render(t)
 }
 return {ok:true,untargeted:zones.map((z,i)=>barrage.filter(e=>e.z===i).length)}
}))
if(errors.length)throw Error(errors.join('\n'))
await b.close()})().catch(e=>{console.log(e);process.exit(1)})
