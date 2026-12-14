const gold='#ffbd43',hot='#ff5931'
const hangar=[],models=[],troops=[],guards=[]
// Cache a hard silhouette and a rim facing the burning skyline.
function finishCel(src,figure=false,flightHull=false){
 const {width:w,height:h}=src,b=layer(w,h)
 b.drawImage(src,0,0)
 const pixels=b.getImageData(0,0,w,h),out=pixels.data,base=out.slice()
 const solid=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&base[4*(x+y*w)+3]>=114
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(x+y*w)
  if(!solid(x,y)){
   out[i+3]=0
   if(figure&&(solid(x+1,y)||solid(x-1,y)||solid(x,y-1)||solid(x,y+1)))out.set([8,8,17,255],i)
   continue
  }
  out[i+3]=flightHull?Math.round(255*smooth((base[i+3]-113)/102)):255
  const rim=!solid(x,y-1)||!solid(x-1,y)
  for(let j=0;j<3;j++){
   // Flying hulls get their rim from the scene lights.
   if(flightHull){
    const tone=(base[i+j]-90)*1.045+90
    out[i+j]=Math.round((rim?tone*.94+[5,7,10][j]:tone)/8)*8
    continue
   }
   const tone=(base[i+j]-90)*1.14+90
   out[i+j]=rim?tone*.8+[figure?104:63,figure?60:36,24][j]:Math.round(tone/8)*8
  }
 }
 b.putImageData(pixels,0,0)
 return b.canvas
}
async function readStrip(url,count){
 const image=new Image()
 image.src=url
 await image.decode()
 const w=image.width/count,h=image.height
 return Array.from({length:count},(_,i)=>{
  const b=layer(w,h)
  b.drawImage(image,i*w,0,w,h,0,0,w,h)
  return b.canvas
 })
}
const paintBases=new WeakMap()
function livery(src,index){
 if(!index)return src
 const rgb=[1,3,5].map(i=>parseInt(fleet[index].slice(i,i+2),16))
 const ctx=layer(src.width,src.height)
 if(!paintBases.has(src)){
  ctx.drawImage(src,0,0)
  paintBases.set(src,ctx.getImageData(0,0,src.width,src.height).data)
 }
 const pixels=ctx.createImageData(src.width,src.height),p=pixels.data
 p.set(paintBases.get(src))
 const peak=max(...rgb)
 for(let i=0;i<p.length;i+=4){
  // Tint only the chromatic blue component for team variants. Preserve shading.
  const blue=p[i+2],chroma=blue-max(p[i],p[i+1])
  if(!p[i+3]||chroma<12)continue
  const amount=smooth((chroma-12)/42)
  const neutral=min(p[i],p[i+1])
  for(let j=0;j<3;j++){
   const tinted=neutral+(blue-neutral)*rgb[j]/(125+.5*peak)
   p[i+j]+=amount*(tinted-p[i+j])
  }
 }
 ctx.putImageData(pixels,0,0)
 return ctx.canvas
}
const fx={},angles=[]
// Re-light the existing PixelFX explosion cels once, retaining alpha and
// separating the bright plasma core from the cooler smoke in the same frame.
function ionCel(src,blue){
 const g=layer(110,100)
 g.drawImage(src,0,0,110,100)
 const image=g.getImageData(0,0,110,100),p=image.data
 for(let i=0;i<p.length;i+=4){
  if(!p[i+3])continue
  const f=(p[i]*.48+p[i+1]*.42+p[i+2]*.10)/255
  const core=smooth((f-.52)/.44)
  p[i]=24*f+230*core
  p[i+1]=blue?182*f+73*core:330*f
  p[i+2]=blue?365*f:128*f+127*core
  p[i+3]*=.35+.65*smooth(f*3)
 }
 g.putImageData(image,0,0)
 return g.canvas
}
// Extract a soft-edged smoke puff without the exhaust flame.
function smokePuff(frame){
 const b=layer(68,76)
 b.drawImage(frame,0,49,68,76,0,0,68,76)
 const mask=b.createLinearGradient(0,0,0,76)
 for(const [at,color] of [[0,'transparent'],[.22,'black'],[.72,'black'],[1,'transparent']])mask.addColorStop(at,color)
 b.globalCompositeOperation='destination-in'
 b.fillStyle=mask
 b.fillRect(0,0,68,76)
 return b.canvas
}
// PixelFX fireballs include a bloom cut flush at the nozzle. Separate the
// hot centre from that matte, then reconstruct the halo on a padded sheet.
function enginePlume(src){
 const {width:w,height:h}=src
 const out=layer(w*2,h+36)
 const img=src.getContext('2d').getImageData(0,0,w,h),p=img.data
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(x+y*w),v=y/h,d=abs((x+.5)/w*2-1)
  const edge=smooth((1-d)/.26)
  const hot=smooth((p[i+1]-112)/120)*(1-smooth((d-.2)/.36))
  const fade=smooth((1-v)/.29)
  p[i+3]*=edge*smooth((1-v)/.044)*(fade+(1-fade)*hot)
 }
 out.putImageData(img,w/2,0)
 out.globalCompositeOperation='destination-over'
 out.translate(w,h-7)
 out.scale(w*.97,41)
 const light=out.createRadialGradient(0,0,0,0,0,1)
 for(const [stop,col] of [[0,'#fffac9ff'],[.14,'#ffdf78f5'],[.32,'#ffac3ec4'],[.55,'#ff73186c'],[.8,'#ff4c151b'],[1,'#ff491500']])light.addColorStop(stop,col)
 out.fillStyle=light;out.fillRect(-1,-1,2,2)
 return out.canvas
}
const assetsReady=Promise.all([
 readStrip('fx/spark-up.png',16),readStrip('fx/wave-up.png',24),
 readStrip('fx/fireball-up.png',36),readStrip('fx/meteor-up.png',11),readStrip('fx/rocket-up.png',36),
 readStrip('fx/airburst-up.png',19),readStrip('fx/burst-up.png',36),readStrip('fx/debris-up.png',36),readStrip('fx/shock-up.png',30),
 readStrip('fx/shield-up.png',24),readStrip('fx/wake-up.png',24),
 readStrip('art/flight.png',15),readStrip('art/pod.png',9),readStrip('art/marine.png',4),readStrip('art/infantry.png',2),readStrip('art/spire.png',12),readStrip('art/hero.png',1),readStrip('art/remnants.png',6),readStrip('art/crest.png',3),readStrip('art/scout.png',6),readStrip('art/waveguard.png',8),readStrip('art/fleet.png',2),soundReady
]).then(([spark,wave,jet,plasma,smoke,airburst,burst,debris,shock,shield,wake,frames,capsules,marines,infantry,spire,[hero],remnants,crests,scouts,waving,ships])=>{
 fx.ships=ships
 fx.waveguard=waving.map(src=>finishCel(src,true))
 fx.hero=finishCel(hero,false,true)
 Object.assign(fx,{plumes:jet.map(enginePlume),sidePlumes:plasma.map(enginePlume),scouts,crests,spark,wave,airburst,remnants,spire,jet,plasma,smoke,puffs:smoke.map(smokePuff),burst,debris,shock,shield,wake})
 fx.ion=burst.slice(0,24).map(src=>ionCel(src,false))
 fx.volt=burst.slice(0,24).map(src=>ionCel(src,true))
 // Cache only poses seen on screen, sharing prepared source pixels.
 const palette=(sheet,figure=false)=>{
  const originals=sheet.map(src=>finishCel(src,figure,sheet===frames))
  return i=>{
   const out=[]
   originals.forEach((src,k)=>Object.defineProperty(out,k,{configurable:true,get(){
    const value=livery(src,i)
    Object.defineProperty(out,k,{value})
    return value
   }}))
   return out
  }
 }
 const bank=palette(frames),land=palette(capsules),walk=palette(marines,true)
 for(let i=0;i<fleet.length;i++){
  angles.push(bank(i));hangar.push(land(i));troops.push(walk(i))
  if(i>=6)scouts.push(livery(scouts[0],i))
 }
 models.push(hangar[0][0])
 guards.push(...infantry.map(src=>finishCel(src,true)))
})
