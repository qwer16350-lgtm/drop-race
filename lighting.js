// Light positions are sampled once per frame, in the same space as the hulls.
const fireLight='#ff913e',ionLight='#64ff9b',stormLight='#9ecaff',sunLight='#83dcff'
function flightLights(t,cam,flashes){
 const list=[]
 function add(x,y,r,color,power){
  if(power<.02||x< -r||y< -r||x>640+r||y>360+r)return
  list.push({x,y,r,color,power:power*(calm.matches?.37:1)})
 }
 for(const f of flashes)add(f.x,f.y,82+132*f.s,f.hit?.zone===4?ionLight:fireLight,1.35*(1-smooth(f.age/.39)))
 for(const e of flak){
  const age=t-e.at
  if(age<0||age>.33)continue
  const p=flakPose(e,t,cam)
  add(p.x,p.y,104,ionLight,1-smooth(age/.33))
 }
 for(let eventIndex=eventStart(barrage,t-.41);eventIndex<barrage.length;eventIndex++){
   const e=barrage[eventIndex]
  const dt=t-e.at
  if(dt<-.41)break
  if(dt< -e.lead||dt>.39||calm.matches&&!e.heavy)continue
  const u=1+dt/e.lead
  if(e.z===2){
   if(dt>=0)add(e.x,e.y,179,stormLight,boltPower(dt,e.heavy))
  }else if(dt>=0&&!e.through){
   add(e.x,e.y-wakeRise(e.at,dt),110,zoneAt(t)===1?fireLight:ionLight,e.depth*(1-smooth(dt/.32)))
  }else{
   const beam=(e.z===4||e.z===0)&&e.heavy
   const src=e.z===4?spireTip(e.side,t,e.at,cam):{x:e.sx,y:e.sy}
   const power=e.depth*(e.heavy?1:.68)*(1-smooth(dt/(beam?.1:.28)))
   add(src.x+(e.x-src.x)*u,src.y+(e.y-src.y)*u,112,ionLight,power)
   if(e.z===4&&beam)add(src.x,src.y,158,ionLight,power)
  }
 }
 for(let eventIndex=eventStart(contacts,t-.41);eventIndex<contacts.length;eventIndex++){
   const e=contacts[eventIndex]
  const dt=t-e.at
  if(dt<-.38)break
  if(dt<0||dt>.21||e.zone===1&&e.fatal)continue
  const p=contactPose(e,t,cam)
  add(p.x,p.y,91+p.s*55,e.zone===2?stormLight:e.zone===1?fireLight:ionLight,(e.fatal?1.2:.74)*(1-smooth(dt/.21)))
 }
 if(!calm.matches)for(const cue of stormCues){
  const age=t-cue
  if(age>=0&&age<.27)add(65+floor(cue*385)%510,88,610,stormLight,1.4*boltPower(age,true))
 }
 return list
}
function strongestLight(x,y,lights){
 let source=null,level=.035
 for(const l of lights){
  const dx=l.x-x,dy=l.y-y
  if(abs(dx)>=l.r||abs(dy)>=l.r)continue
  const v=l.power*smooth(1-sqrt(dx*dx+dy*dy)/l.r)
  if(v>level){level=v;source=l}
 }
 return source&&{dx:source.x-x,dy:source.y-y,color:source.color,level:min(1,level)}
}

// Bake edge and metal response from pixel silhouettes. Black seams stay dark.
const reliefCache=new WeakMap()
function relief(cel){
 if(reliefCache.has(cel))return reliefCache.get(cel)
 const {width:w,height:h}=cel,b=layer(w,h)
 b.drawImage(cel,0,0)
 const pixels=b.getImageData(0,0,w,h),data=pixels.data,src=data.slice()
 for(let i=0;i<data.length;i+=4){
  if(!src[i+3])continue
  const value=(src[i]+src[i+1]*2+src[i+2])/1020
  const edge=!src[i-5]||!src[i+11]||!src[i-8*w+3]||!src[i+8*w+3]
  data[i+3]=src[i+3]*(edge?1:.06+.91*smooth(value*1.7))
 }
 b.putImageData(pixels,0,0)
 reliefCache.set(cel,b.canvas)
 return b.canvas
}
// Keep only a bounded set of lit cells. Interpolate neighbouring directions
// when a bright source travels around a close-up hull.
const litCells=new Map()
function litCell(cel,dir,color){
 let variants=litCells.get(cel)
 if(!variants){
  variants=new Map();litCells.set(cel,variants)
 }
 const key=dir+color
 if(variants.has(key))return variants.get(key)
 const W=cel.width,H=cel.height
 const b=layer(W,H),u=cos(dir*PI/4)*W*.51,v=sin(dir*PI/4)*H*.51
 const g=b.createLinearGradient(W/2-u,H/2-v,W/2+u,H/2+v)
 g.addColorStop(0,color+'00');g.addColorStop(.36,color+'00')
 g.addColorStop(.7,color+'75');g.addColorStop(.94,color);g.addColorStop(1,'#fffbe6')
 b.fillStyle=g;b.fillRect(0,0,W,H)
 b.globalCompositeOperation='destination-in';b.drawImage(relief(cel),0,0)
 variants.set(key,b.canvas)
 if(variants.size>10)variants.delete(variants.keys().next().value)
 return b.canvas
}
function rim(cel,x,y,w,h,dx,dy,color,intensity){
 if(intensity<.025)return
 const d=8+Math.atan2(dy,dx)*4/PI,index=floor(d),mix=d-index
 c.save();c.globalCompositeOperation='screen'
 const strength=c.globalAlpha*sat(intensity)
 if(mix<.965){
  c.globalAlpha=strength*(1-mix)
  if(c.gl)c.rim(cel,x,y,w,h,index%8,color)
  else c.drawImage(litCell(cel,index%8,color),x,y,w,h)
 }
 if(mix>.035){
  c.globalAlpha=strength*mix
  if(c.gl)c.rim(cel,x,y,w,h,(index+1)%8,color)
  else c.drawImage(litCell(cel,(index+1)%8,color),x,y,w,h)
 }
 c.restore()
}
const fogColors=new WeakMap()
function scatterSmoke(cel,x,y,size,lights){
 const l=strongestLight(x,y,lights)
 if(!l||l.level<.1)return
 if(!fogColors.has(cel))fogColors.set(cel,new Map())
 const cache=fogColors.get(cel)
 if(!cache.has(l.color)){
  const b=layer(cel.width,cel.height)
  b.drawImage(cel,0,0);b.globalCompositeOperation='source-in'
  box(0,0,cel.width,cel.height,l.color,b)
  cache.set(l.color,b.canvas)
 }
 c.save();c.globalAlpha*=l.level*.85;c.globalCompositeOperation='screen'
 c.drawImage(cache.get(l.color),Math.round(x-size/2),Math.round(y-size/2),size,size)
 c.restore()
}
function glint(x,y,length,color,power){
 if(power<.04)return
 c.save();c.translate(x,y);c.globalCompositeOperation='screen'
 c.globalAlpha*=sat(power)
 for(const [r,h] of [[length,1.1],[length*.42,3.5]]){
  const g=c.createLinearGradient(-r,0,r,0)
  g.addColorStop(0,color+'00');g.addColorStop(.43,color+'9a')
  g.addColorStop(.5,'#fffceb');g.addColorStop(.57,color+'9a');g.addColorStop(1,color+'00')
  c.fillStyle=g;c.beginPath();c.moveTo(-r,0);c.lineTo(0,-h);c.lineTo(r,0);c.lineTo(0,h);c.fill()
 }
 c.restore()
}
function deckLight(x,u,t){
 if(u<-.45)return
 const impact=smooth((u+.45)/.45)*(1-smooth(u/.88))
 const hatch=smooth((u-1.08)/.64)*(.77+.06*sin(t*6+x))
 const level=max(impact,hatch)
 if(!level)return
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=level
 c.translate(x,251);c.scale(1,.36)
 glow(0,0,123,impact>hatch?'#ff8535ce':'#ffaa486f')
 c.restore()
 c.save();c.globalCompositeOperation='screen'
 for(let j=0;j<38;j++){
  const k=j*17+x
  const y=258+j*1.75,w=(5+table[k]*42)*(1-j/44)
  c.globalAlpha=level*(1-j/38)*(.14+.46*table[k+86])
  box(x-w/2+(table[k+51]-.5)*36,y,w,1,'#ffb458')
 }
 c.restore()
}

function hazeLight(lights){
 c.save()
 c.globalCompositeOperation='screen'
 for(const l of lights){
  if(l.power<.49)continue
  c.globalAlpha=.15*l.power
  glow(l.x,l.y,min(154,l.r*.78),l.color)
 }
 c.restore()
}
function hatchBeam(x,open,u){
 const gain=open*(1-.38*smooth((u-1.8)/1.6))
 c.save();c.globalCompositeOperation='screen'
 c.translate(x,0)
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  const g=c.createLinearGradient(0,185,0,283)
  g.addColorStop(0,'#ffdf9173');g.addColorStop(.45,'#ffa23535');g.addColorStop(1,'#ff722000')
  c.globalAlpha=gain
  poly(g,[1,194,12,194,51,283,7,283])
  poly(g,[13,196,15,196,69,279,61,279])
  for(let j=0;j<12;j++){
   const k=x+j*33+(side+1)*19
   const f=(table[k]+u*(.23+table[k+8]*.26))%1
   c.globalAlpha=gain*sin(PI*f)*.78
   box(8+table[k+1]*34+sin(u*2+j)*3,259-64*f,1,1.5,'#ffda84')
  }
  c.restore()
 }
 c.restore()
}

// Full resolution scene pass before instrumentation and captions.
let vignette
function gradeScene(close=0){
 if(c.gl)return c.present(close)
 c.save()
 c.globalCompositeOperation='overlay'
 c.globalAlpha=.095
 c.drawImage(scene,0,0,640,360)
 c.globalCompositeOperation='soft-light'
 c.globalAlpha=.32
 box(0,0,640,360,'#5883a7')
 if(close>0){
  if(!vignette||vignette.canvas.width!==scene.width){
   vignette=layer(scene.width,scene.height)
   vignette.scale(renderScale,renderScale)
   const edge=vignette.createRadialGradient(320,180,105,320,180,370)
   edge.addColorStop(0,'#060b1a00');edge.addColorStop(.58,'#060b1a0b');edge.addColorStop(1,'#060b1a2e')
   box(0,0,640,360,edge,vignette)
  }
  c.globalCompositeOperation='source-over';c.globalAlpha=close
  c.drawImage(vignette.canvas,0,0,640,360)
 }
 c.restore()
}
