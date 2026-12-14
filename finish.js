function soldier(x,y,big,color=0,walk=0){
 if(big){
  const size=walk<1?.74+.26*walk:1
  const step=walk<1?floor(walk*8)%4:0
  c.drawImage(troops[color][step],Math.round(x-32*size),Math.round(y-72*size),Math.round(64*size),Math.round(72*size))
  return
 }
 const h=64
 shadow(x,y-1,16,3)
 c.drawImage(guards[color],x-20,y-h,40,h)
}

const dropSites=[320,138,502]
function platoon(x,u,id){
 const approach=smooth((u+1.24)/1.24)
 for(let row=0;row<3;row++){
  const count=6-row
  for(let j=0;j<count;j++){
   const n=id*31+j+row*6
   const px=x+(j-(count-1)/2)*(23+row*4)+table[n]*7-3
   const py=221+row*23+table[n+200]*6
   const scale=.66+row*.17+table[n+500]*.06
   const jump=(1-approach)*max(0,sin(u*8+n*1.76))*6
   c.save()
   const dash=calm.matches?0:smooth((u+.76)/.76)*(n%3===1?32:0)
   const shock=id&&u>-.52&&!calm.matches?sin(PI*(u+.52)/.52):0
   c.translate(Math.round(px+Math.sign(px-x)*dash+shock*(id===1?-13:13)),Math.round(py-jump-abs(sin(u*22))*dash*.13-shock*(n%3?4:19)))
   c.rotate(shock*(id===1?-.22:.22))
   if(dash>2)c.scale(-1,1)
   c.scale((px>x?-1:1)*scale,scale)
   if(n%4===0&&u<-.8&&!calm.matches){
    shadow(0,-1,16,3)
    c.drawImage(fx.waveguard[(floor(u/.09+n)+800)%8],-24,-68)
   }else soldier(0,0,false,table[n+33]>.68?1:0)
   c.restore()
  }
 }
 c.save()
 c.globalAlpha=.86*approach
 shadow(x,252,12+94*approach,3+31*approach)
 c.restore()
 if(u<-.22&&u>-.86){
  if(c.gl){
   if(!fx.surprised){
    const mark=layer(96,64)
    mark.scale(2,2);c=mark
    txt('?!',24,16,15,warm)
    fx.surprised=mark.canvas;c=gpu
   }
   c.drawImage(fx.surprised,x-16,138,48,32)
  }else txt('?!',x+8,154,15,warm)
 }
}
function crater(x,u,id){
 c.save()
 c.translate(x,252)
 const spread=smooth(u/.12)
 for(let n=0;n<21;n++){
  const k=n+id*113,a=k*2.4,r=46+spread*(43+table[k]*61)
  let px=cos(a)*33,py=sin(a)*10
  for(let j=1;j<=5;j++){
   const length=33+(r-33)*j/5,b=a+(table[510+k+j]-.5)*.27
   const X=length*cos(b),Y=length*sin(b)*.34
   const w=3.6-j*.62
   poly('#100e19',[px-w,py,px,py-w,X+w,Y,X,Y+w])
   if(j<4)poly('#a65b39',[px,py+w,X,Y,X,Y+1])
   px=X;py=Y
  }
 }
 shadow(0,0,77,18)
 shadow(0,0,65,14)
 for(let i=0;i<65;i++){
  const k=id*83+i,a=i*2.4,r=57+table[k]*24
  const X=cos(a)*r,Y=sin(a)*r*.22,w=2+table[k+74]*7
  poly('#171321',[X-w,Y+2,X,Y-w*.68,X+w,Y,X+2,Y+3])
  poly(i%5?'#674437':'#d77836',[X-w,Y,X,Y-w*.68,X+1,Y-w*.35])
 }
 c.restore()
}
function deckWave(x,u){
 if(u<0||u>.48||calm.matches)return
 const r=1-(1-u/.48)**3
 const radius=45+247*r
 const lift=9*(1-r*.85)
 for(let dy=-42;dy<76;dy+=3){
  const q=dy/(radius*.25)
  if(abs(q)>=1)continue
  const dx=radius*sqrt(1-q*q)
  for(const side of [-1,1]){
   for(let k=-3;k<=3;k++){
    const px=Math.round(x+side*(dx+k*8))
    const y=45+dy
    const shift=Math.round(lift*(1-abs(k)/4))
    if(!shift||px<0||px>632)continue
    c.drawImage(deck.canvas,px,y+shift,8,3,px,206+y,8,3)
   }
  }
 }
}
function touchdown(x,u,id){
 if(u<0||u>=2.15)return
 const frame=floor(u*30)
 c.save()
 c.translate(x,251)
 if(u<.48){
  c.globalAlpha=1-smooth(u/.48)
  glow(0,-6,155,'#ff8c37df')
  if(fx.shock[frame])c.drawImage(fx.shock[frame],-202,-87,404,132)
 }
 for(const side of [-1,1]){
  c.save()
  c.scale(side,1)
  c.globalAlpha=1-smooth((u-.6)/.62)
  const dust=fx.debris[frame-(side===1?1:0)]
  if(dust)c.drawImage(dust,-41,-139,219,173)
  // Secondary dust rolls along the deck after the fast pressure front.
  for(let i=0;i<10;i++){
   const k=id*41+i+(side+1)*8,v=u-table[k]*.17
   if(v<=0)continue
   const w=24+(38+61*table[k+32])*sqrt(v)
   const px=24+(50+147*table[k+61])*(1-Math.exp(-v*4))
   const py=12-v*(14+26*table[k+94])+sin(i*3)*11
   c.globalAlpha=.74*(1-smooth((v-.27)/1.62))
   c.drawImage(fx.puffs[(k+floor(v*13))%36],px-w/2,py-w*.62,w,w*.84)
  }
  c.restore()
 }
 for(let j=0;j<104;j++){
  const k=id*160+j,v=u-table[k+10]*.07
  if(v<0)continue
  const hot=j%3!==0
  const side=j%2?-1:1,speed=56+table[k+550]*335
  const end=.22+table[k+770]*(hot?.54:.92)
  const f=min(1,v/end),z=4*f*(1-f)*(11+table[k+201]*116)
  const px=side*(25+speed*v),py=(table[k+80]-.39)*v*71-z
  if(hot){
   if(v>end)continue
   c.globalAlpha=1-smooth(f)
   const tail=side*(2+speed*.018)
   poly(j%4?'#ffbb49':'#fff6b5',[px,py,px-tail,py+(1-2*f)*9,px+1,py+2])
  }else{
   const w=1.3+table[k+800]*4
   c.globalAlpha=1-smooth((v-end)/.19)
   if(v>end+.19)continue
   c.save();c.translate(px,py);c.rotate(v*(j%11+5))
   poly('#171422',[-w,0,-w*.4,-w,w,-w*.4,w*.6,w])
   poly('#a77550',[-w,0,-w*.4,-w,w,-w*.4,0,-w*.35])
   c.restore()
  }
 }
 c.restore()
}
// Props follow the impact clock, independent of the draw and render rate.
const scatterSites=[
 [[0,-76,31],[3,65,45],[4,-42,55],[5,82,-19],[1,81,10],[2,-60,-9],[5,-70,8]],
 [[0,52,48],[3,-89,7],[1,-63,38],[4,75,19],[5,-41,53],[2,57,-7],[5,-105,-14]],
 [[0,83,37],[1,-67,27],[4,44,54],[3,89,-6],[2,-48,44],[5,-79,-8],[0,61,12]]
]
function remnants(x,u,id,front){
 if(u<0)return
 if(!front){
  // Cuffs emerge from under the edges of the landing skirt.
  for(const side of [-1,1]){
   const hand=side===(id===1?1:-1)
   c.save()
   c.translate(x+side*(hand?54:44),hand?253:257)
   const size=hand?1.45:1.25
   c.scale(side*size,size)
   c.rotate(hand?.32:.54)
   c.drawImage(fx.remnants[hand?2:1],-12,-9)
   c.restore()
  }
 }
 scatterSites[id].forEach(([kind,dx,dy],i)=>{
  if((dy>0)!==front)return
  const n=3900+id*100+i
  const age=u-.02-table[n]*.07
  if(age<0)return
  const flightTime=.35+table[n+12]*.38
  const f=age/flightTime
  const arc=f<1?4*f*(1-f):f<1.34?(f-1)*(1.34-f)*4:0
  const h=arc*(32+table[n+23]*60)
  const travel=1-(1-sat(f/1.54))**2
  const start=Math.sign(dx)*31
  const px=Math.round(x+start+(dx-start)*travel)
  const py=Math.round(250+dy*travel)
  const angle=table[n+31]*1.55-.78+Math.sign(dx)*PI*2*(travel-1)
  const size=(kind===0?1.06:.88)+dy*.002
  c.save()
  c.globalAlpha=1-sat(h/95)*.85
  shadow(px,py+4,8*size,2.7*size)
  c.globalAlpha=1
  c.translate(px,py-Math.round(h))
  c.rotate(angle)
  c.scale(size*(table[n+40]>.5?1:-1),size)
  c.drawImage(fx.remnants[kind],-12,-9)
  c.restore()
 })
}
function finish(t){
 beginWorld()
 const ages=dropSites.map((_,i)=>t-82.5-i*.52)
 c.save()
 if(!calm.matches)ages.forEach((u,i)=>{
  if(u>=0&&u<.5)impactKick(u,2.25*(1-smooth(u/.5)),i===1?1:-1)
 })
 landingGround(t)
 dropSites.forEach((x,i)=>deckWave(x,ages[i]))
 dropSites.forEach((x,i)=>{
  const u=ages[i]
  if(u<0)platoon(x,u,i)
  else {crater(x,u,i);remnants(x,u,i,false)}
 })
 dropSites.forEach((x,i)=>{
  const u=ages[i],color=race[i].color
  deckLight(x,u,t)
  if(u<0){
   if(u<-.45)return
   const y=197+1340*u+720*u*u
   glow(x,246,110,'#ff782b'+Math.round(204*smooth((u+.34)/.34)).toString(16).padStart(2,'0'))
   if(u>-.24)glow(x,y+48,86,'#ff962175')
   pod(x,y,1.83,0,t,color,1,.22,0,color,false,{x:0,y:(1340+1440*u)/55})
   return
  }
  const y=196+9*Math.exp(-u*15)*sin(u*34)
  const open=smooth((u-1.08)/.64)
  floorShade(x,y+65,63,12,.85)
  c.drawImage(hangar[color][Math.round(8*open)],x-57,Math.round(y-66),114,132)
  const shell=hangar[color][Math.round(8*open)]
  rim(shell,x-57,Math.round(y-66),114,132,0,1,fireLight,.8*(1-smooth(u/.95)))
  for(const [j,v] of ages.entries()){
   if(i!==j&&v>-.25&&v<.7)rim(shell,x-57,Math.round(y-66),114,132,dropSites[j]-x,46,fireLight,.93*smooth((v+.25)/.25)*(1-smooth(v/.7)))
  }
  if(open>0){
   hatchBeam(x,open,u)
   c.save();c.globalCompositeOperation='screen';c.globalAlpha=open
   glow(x,221,54,'#ff9e4588')
   glint(x,192,45,fireLight,.66*(1-smooth((u-1.58)/.65)))
   c.restore()
  }
  if(open===1){
   const walk=sat((u-1.72)/1.06),feet=240+floor(57*walk)
   marineShadow(x,feet,walk)
   c.save();c.translate(x,feet);c.scale(1+walk*.24,1+walk*.24)
   soldier(0,0,true,color,walk)
   const size=.74+.26*walk
   rim(troops[color][floor(walk*8)%4],Math.round(-32*size),Math.round(-72*size),Math.round(64*size),Math.round(72*size),.35,-1,fireLight,.95-.37*walk)
   c.restore()
  }
 })
 dropSites.forEach((x,i)=>remnants(x,ages[i],i,true))
 dropSites.forEach((x,i)=>touchdown(x,ages[i],i))
 if(t>=83.65){
  const u=sat((t-83.65)/1.88),r=1-(1-u)**2
  const x=435-90*r,y=276+23*r
  shadow(x,y+6,10,3)
  c.save();c.translate(x,y-abs(sin(u*PI*4))*17*(1-u));c.rotate((1-r)*PI*5)
  c.drawImage(fx.remnants[0],-12,-9);c.restore()
 }
 c.restore()
 for(const u of ages)if(u>=0)impactLight(u,.47)
 gradeScene()
 if(t<90)dropSites.forEach((x,i)=>{
  const u=ages[i]
  if(u<.18)return
  plaque(x-74,83,148,23,'#070b15e8','#b98b52')
  nameText(race[i].name,x,94.5,11,ivory,135)
 })
 if(t<90)instruments(t,null,3)
 let line=t<80.45?'통신병  |  드디어 지원군이다!':t<81.7?'분대장  |  착륙 지점은 어디지?':t<82.17?'통신병  |  여깁니다.':'어…?'
 if(t>=82.5)line=t<85.45?'… 치지직 …':t<87.4?'도움을 요청한 자 누구인가?':t<88.05?'…':'\u2026\uc751\ub2f5\uc774 \uc5c6\ub2e4, \ud615\uc81c\uc5ec.'
 if(t<90){
  const parts=line.split('|')
  intercom(t,parts.length>1?parts[0].trim():t<85.45?'VOX':'CAPT.',true)
  const cue=[88.05,87.4,85.45,82.5,82.17,81.7,80.45,79].find(at=>t>=at)
  transmission(parts.at(-1).trim(),366,343,13,410,t-cue,36,.65)
 }
 if(t>=90){
 podium(t)
 for(let i=0;i<150;i++){
  const age=(t-90)%(6+i%5*.27),side=i%2?1:-1
  const x=320+side*(290-(50+i%31*11)*(1-Math.exp(-age*2)))+14*sin(i+t*3)
  const y=361-(310+i%57*2)*(1-Math.exp(-age*4))+55*age+7*cos(t*4+i)
  if((y<80&&abs(x-320)<117)||(y>=80&&y<293&&abs(x-320)<266))continue
  box(x,y,1+abs(sin(t*5+i))*3,i%7?4:10,[warm,'#7ae3fc','#fb5c46'][i%3])
 }
 again.hidden=false;shotButton.hidden=t<91.25}}
function render(t){const hide=t<10||t>=79;if(nameToggle.hidden!==hide)nameToggle.hidden=hide;if(t<10)intro(t);else if(t<79)descent(t);else finish(t)}
function frame(now){
 try{paintFrame(now)}catch(e){
  if(!gpu)throw e
  disableGPU(e);paintFrame(now)
 }
 requestAnimationFrame(frame)
}
function paintFrame(now){
 if(startAt===null)title(now/1000)
 else{let t=max(0,(now-startAt)/1000);render(t);score(t,frameCamera);if(t<79)prepareFlight(t)}
}
Promise.all([assetsReady,...['g','arcade','vox','formal','herald'].map(f=>document.fonts.load('14px '+f,'강하 Drop 123'))]).then(()=>requestAnimationFrame(frame))
