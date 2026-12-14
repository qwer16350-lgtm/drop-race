let cuts=[],flak=[],passes=[]
function planBroadcast(){
 cuts=[];passes=[]
 const used=new Set(),hz=flightHz
 // Record the faster pod first. Only count real vertical crossings nearby.
 for(let k=1;k<flight.length;k++){
  const a=flight[k-1].poses,b=flight[k].poses
  for(let i=0;i<b.length;i++)for(let j=0;j<i;j++){
   const dy=b[i].y-b[j].y,prev=a[i].y-a[j].y
   if(dy*prev>=0||abs(dy-prev)*hz<54)continue
   const gap=abs(b[i].x-b[j].x)
   if(gap>350)continue
   passes.push({k,at:10+k/hz,ids:dy>0?[i,j]:[j,i],gap})
  }
 }
 if(calm.matches)return
 const windows=[[20,'추월'],[34,'근접'],[48,'위기'],[63,'선두'],[72,'추월']]
 for(const [target,kind] of windows){
  let best=null,high=-Infinity
  function consider(k,ids,style){
   const t=10+k/hz,b=flight[k].poses
   if(t<target-2.3||t>target+2.3||t>74||t<(cuts.at(-1)?.at??0)+9.4) return
   if(ids.some((i,j)=>breakTime(i,race.length)<t+(style==='위기'&&!j?-.01:1.85)))return
   const a=b[ids[0]],d=b[ids[1]]
   const dx=abs(a.x-d.x),dy=abs(a.y-d.y)
   const lead=b.filter(p=>p.y>max(a.y,d.y)).length
   let score= -abs(t-target)*.6-dx/135-dy/80-ids.filter(i=>used.has(i)).length*4
   if(style==='선두')score-=lead*3
   if(style==='근접')score-=dx/50
   // Prefer duels that stay close on both sides of the pass.
   for(const offset of [-22,-11,11,22]){
    const ps=flight[k+offset].poses,p=ps[ids[0]],q=ps[ids[1]]
    if(p&&q)score-=abs(p.y-q.y)/170+abs(p.x-q.x)/450
   }
   if(score>high){
    high=score
    best={k,at:t,ids,style:style==='선두'&&lead?'추월':style}
   }
  }
  if(kind==='위기')for(let i=3;i<race.length;i++){
   const k=floor((breakTime(i,race.length)-10)*hz)
   if(abs(10+k/hz-target)>2.3)continue
   for(let j=0;j<i;j++)consider(k,[i,j],kind)
  }
  if(!best)for(const p of passes)consider(p.k,p.ids,kind==='위기'?'추월':kind)
  if(!best)continue
  const {k,ids}=best
  const path=[]
  for(let j=-80;j<=80;j++){
   const frame=flight[min(flight.length-1,k+j)]
   const points=ids.map(i=>frame.poses[i]||flight[k].poses[i])
   // Follow the overtaking hull. Leave room for its rival only at the crossing.
   const dt=j/hz
   const cross=smooth((dt+1.15)/1.02)*smooth((1.12-dt)/.99)
   const handoff=smooth((dt-(breakTime(ids[0],race.length)-best.at)-.06)/.75)
   const bias=(.93-.39*cross)*(1-handoff)+.08*handoff
   path.push({x:points[1].x+(points[0].x-points[1].x)*bias,
    y:points[1].y+(points[0].y-points[1].y)*bias})
  }
  // Smooth the target separately from the zoom. Frame the two subjects at
  // contact and allow them to run out of shot as the wide view returns.
  const track=[]
  for(let j=10;j<path.length-10;j++){
   let x=0,y=0
   for(let m=-10;m<=10;m++){
    const w=(11-abs(m))/121
    x+=w*path[j+m].x;y+=w*path[j+m].y
   }
   track.push({x,y})
  }
  let zoom=min(1.48,7/flight[k].view)
  for(let j=-10;j<=10;j++){
   const center=track[70+j]
   for(const id of ids){
    const p=flight[k+j].poses[id]
    if(p)zoom=min(zoom,262/(48+abs(p.x-center.x)),122/(49+abs(p.y-center.y)))
   }
  }
  best.zoom=max(zoom,min(1.6,1.35/flight[k].view))
  best.track=track
  best.rack=cuts.length!==4
  best.transfer=best.style==='근접'||best.style==='선두'
  cuts.push(best)
  ids.forEach(i=>used.add(i))
 }
}
function camera(t){
 const wide=overview(t)
 if(calm.matches)return wide
 const cut=cuts.find(b=>t>b.at-3.8&&t<b.at+4.2)
 if(!cut)return wide
 const dt=t-cut.at,u=smooth((dt+3.8)/1.8)*smooth((4.2-dt)/2.2)
 const k=70+dt*flightHz,i=floor(k),p=cut.track[i],q=cut.track[i+1]
 const lag=(cut.style==='추월'?1.65:.72)*u*smooth((-dt-.12)/.8)
 const x=p.x+(q.x-p.x)*(k-i-lag),y=p.y+(q.y-p.y)*(k-i-lag)
 const zoom=wide.zoom*(max(1,cut.zoom/wide.zoom)**u)
 // Interpolate in screen space so the pan does not whip at high magnification.
 const w=1-(1-u)*wide.zoom/zoom
 const [hero,rival]=cut.ids
 const subject=cut.transfer&&dt< -1.27?rival:t<breakTime(hero,race.length)?hero:rival
 return {zoom,x:wide.x+(x-wide.x)*w,y:wide.y+(y-wide.y)*w,cut,u,subject}
}
// Keep the foreground at display resolution. Only prefilter defocused backgrounds.
const lens=layer(scene.width,scene.height)
function syncResolution(){
 const density=scene.getBoundingClientRect().width*devicePixelRatio/640
 const target=max(2,min(matchMedia('(pointer:coarse)').matches?2:4,Math.ceil(density-.001)))
 if(target===renderScale)return
 renderScale=target
 scene.width=lens.canvas.width=640*target
 scene.height=lens.canvas.height=360*target
 c.scale(target,target);c.imageSmoothingEnabled=false
}
syncResolution()
new ResizeObserver(syncResolution).observe(scene)
window.addEventListener('resize',syncResolution)
const defocused=layer(640,360),softBackground=layer(640,360)
function soften(radius){
 if(radius<.12||calm.matches)return
 if(c.gl)return c.blur(radius)
 c.save()
 c.resetTransform()
 if(radius<1.05){
  lens.drawImage(scene,0,0)
  c.filter='blur('+(radius*renderScale/2).toFixed(2)+'px)'
  c.drawImage(lens.canvas,0,0)
 }else{
  softBackground.clearRect(0,0,640,360)
  softBackground.filter='blur('+sqrt(radius*radius*.25-.14).toFixed(2)+'px)'
  softBackground.drawImage(defocused.canvas,0,0)
  c.imageSmoothingEnabled=true
  c.drawImage(softBackground.canvas,0,0,scene.width,scene.height)
 }
 c.restore()
}
function focalPlane(t,cam){
 if(!cam.cut?.rack||calm.matches||cam.u<.9)return 0
 const dt=t-cam.cut.at+2.32
 if(dt<=0||dt>=1.45)return 0
 // Signed focus error. A small overshoot follows the first lock.
 // First acquisition, a shallow miss on the other side, then a short lock.
 const miss=smooth(dt/.32)*(1-smooth((dt-.32)/.4))
 const settle=smooth((dt-.78)/.27)*(1-smooth((dt-1.05)/.4))
 return miss-.55*settle
}
function backgroundRadius(t,cam){
 if(!cam.cut||calm.matches)return 0
 const dt=t-cam.cut.at
 return 3.6*smooth((dt+2.07)/.72)*smooth((cam.u-.26)/.72)
}
function subjectRadius(t,cam,focus){
 const age=t-breakTime(cam.cut.ids[0],race.length)
 if(age>=0)return backgroundRadius(t,cam)*(1-smooth((age-.16)/.46))
 const swap=cam.cut.transfer?1-smooth(abs(t-cam.cut.at+1.27)/.32):0
 return max(2.95*abs(focus),swap*backgroundRadius(t,cam))
}
 // Isolate the entire hull and its exhaust on transparent pixels. The lens
 // never blurs a composite containing both the subject and the city.
const focalBuffer=layer(scene.width,scene.height)
function subjectPass(radius,pod,draw){
 if(radius<.12){draw();return}
 if(c.gl){c.target(1);draw();c.blur(radius,true);return}
 // Restrict both focus taps to a padded region including engine plume and sparks.
 const {x,y,s}=pod,d=renderScale
 const margin=34+s*132
 const l=max(0,floor((x-margin)*d)),top=max(0,floor((y-46-310*s)*d))
 const w=min(scene.width,Math.ceil((x+margin)*d))-l
 const h=min(scene.height,Math.ceil((y+margin)*d))-top
 if(w<=0||h<=0){draw();return}
 if(focalBuffer.canvas.width!==scene.width||focalBuffer.canvas.height!==scene.height){
  focalBuffer.canvas.width=scene.width;focalBuffer.canvas.height=scene.height
 }
 const rect=[l,top,w,h,l,top,w,h]
 const main=c
 lens.clearRect(l,top,w,h)
 lens.save()
 lens.setTransform(main.getTransform())
 lens.imageSmoothingEnabled=main.imageSmoothingEnabled
 c=lens
 try{draw()}finally{c=main;lens.restore()}
 focalBuffer.clearRect(l,top,w,h)
 focalBuffer.save()
 focalBuffer.globalCompositeOperation='lighter'
 const r=radius*d/2,high=Math.ceil(r),mix=r-high+1
 for(const [px,weight] of [[high-1,1-mix],[high,mix]]){
  if(weight<.001)continue
  focalBuffer.globalAlpha=weight
  focalBuffer.filter=px?'blur('+px+'px)':'none'
  focalBuffer.drawImage(lens.canvas,...rect)
 }
 focalBuffer.restore()
 c.save();c.resetTransform()
 c.drawImage(focalBuffer.canvas,...rect)
 c.restore()
}
// Interpolated hand positions, independent of render rate and lottery RNG.
function drift(t,seed){
 const i=floor(t),u=smooth(t-i)
 const sample=k=>sin(987.73*sin(k*37.63+seed))
 return sample(i)*(1-u)+sample(i+1)*u
}
function handheld(t,cam){
 if(calm.matches)return
 const gain=(.55+.45*(cam.u||0))*smooth((t-10)/1.5)*smooth((79-t)/.9)
 const dt=cam.cut?t-cam.cut.at:10
 const lag=smooth((dt+1.48)/.55)*smooth((.23-dt)/1.16)
 const dx=gain*(9*drift(t*2.1,3)+3.2*drift(t*4.8,7)+1.3*drift(t*10,2)+5*lag)
 const dy=gain*(6.4*drift(t*2.5,9)+3.2*drift(t*5.1,4)+1.1*drift(t*9,6)-4*lag)
 const recoil=cam.cut?.style==='위기'?smooth(dt/.13)*(1-smooth((dt-.13)/.57)):0
 const roll=gain*(.018*drift(t*1.85,1)+.006*drift(t*4,5))
 const scale=1+.13*gain
 c.translate(320+dx+recoil*13,180+dy-recoil*19)
 c.rotate(roll)
 c.scale(scale,scale)
 c.translate(-320,-180)
}
