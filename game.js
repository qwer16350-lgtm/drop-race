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
sound.onclick=()=>{on=!on;sound.setAttribute('aria-pressed',String(on));if(audio)on?audio.resume():audio.suspend()}
start.onclick=()=>{
 if(!audio&&window.AudioContext)audio=new AudioContext()
 if(on&&audio)audio.resume()
 menu.hidden=true
 seed=1+crypto.getRandomValues(new Uint32Array(1))[0]%2147483646
 const colors=drawOrder(fleet.map((_,i)=>i).slice(0,(roster.length||demo.length)))
 race=drawOrder(roster.length?roster:demo).map((name,i)=>({name,id:i,phase:rand()*6,color:colors[i]}))
 launchOrder=drawOrder(race)
 planFlight()
 planRadio()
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
function inkCenter(str,x,y,width,center=true){
 const m=c.measureText(str)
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
 pod(573+8*drift,128+14*drift+sin(t)*2,.67,-.55,t,1)
 pod(352-9*drift,254-15*drift+sin(t*.77)*3,.47,-.55,t,2)
 const hx=451+sin(t*.51)*4,hy=179+cos(t*.68)*4
 pod(hx,hy,2.95,-.55,t,0,.65,.22,0,0,true)
 c.save();c.translate(Math.round(hx*2)/2,Math.round(hy*2)/2);c.rotate(-.55)
 rim(fx.hero,-91.45,-106.2,182.9,212.4,1,-.26+drift*.32,sunLight,.83)
 rim(fx.hero,-91.45,-106.2,182.9,212.4,-.8,-1,fireLight,.52)
 c.restore()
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
function intro(t){
 let z=smooth(t/10),x=480+142*z,y=222+171*z,r=132+400*z
 orbit(t,x,y,r)
 // One trajectory per entrant. The foreground passes are drawn from the same fleet.
 const count=launchOrder.length
 for(let k=count-1;k>=0;k--){
  const a=launchOrder[k],theta=2.399963*k+.24+.14*sin(a.phase)
  const depth=sqrt((k+.65)/count),spread=14+224*depth
  const pass=k<3&&!calm.matches?Math.exp(-(((t-2.1-k*2.4)/.95)**2)):0
  const travel=.06+.82*(t/10)**1.4+.065*sin(a.phase)
  const rush=calm.matches?0:sin(a.phase+t*.41)*(1-depth)*.28
  const dx=cos(theta)*spread,dy=sin(theta)*spread*.52
  const px=241+218*travel+dx*(1-.29*travel)+rush*138+pass*105*(t-2.1-k*2.4)
  const py=159+77*travel+dy*(1-.28*travel)+rush*96+pass*57*(t-2.1-k*2.4)
  const scale=(.081+.26*(1-depth)+.6/sqrt(count))*(1-.47*travel)+pass*1.48
  pod(px,py,scale,-.96+.33*travel+.12*cos(theta),t,a.color,.86,0,0,a.id)
 }
 gradeScene()
 box(0,0,640,28,'#03050c');box(0,332,640,28,'#03050c')
 openingRadio(t)
 c.globalAlpha=smooth((t-8.5)/1.5);box(0,0,640,360,ivory);c.globalAlpha=1}
function descent(t){
 let cam=camera(t)
 const focus=focalPlane(t,cam)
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
 skyRun(t,cam)
 let pack=formation(t,active,cam).filter(a=>abs(a.x-320)<325+50*a.s&&a.y>24-50*a.s&&a.y<365+215*a.s)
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
  soften(backgroundRadius(t,cam))
  subjectPass(subjectRadius(t,cam,focus),()=>drawHull(a))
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
 pod(a.x,a.y,a.s,a.bank+damage*sin(t*36)*.24,t,a.color,wake,heat,damage,a.id)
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
 const labels=pack.map(p=>({...p,x:(view.a*p.x+view.c*p.y+view.e)/renderScale,
  y:(view.b*p.x+view.d*p.y+view.f)/renderScale,s:p.s*Math.hypot(view.a,view.b)/renderScale}))
 const blasts=flashes.map(p=>({...p,x:(view.a*p.x+view.c*p.y+view.e)/renderScale,
  y:(view.b*p.x+view.d*p.y+view.f)/renderScale}))
 composition(labels,t,cam,blasts)
 instruments(t,cam,active)
 radio(t)
 if(t<11){c.globalAlpha=11-t;box(0,0,640,360,ivory);c.globalAlpha=1}}

