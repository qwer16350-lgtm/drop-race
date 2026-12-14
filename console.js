const brass='#daa65d',steel='#96b8cb',cyan='#8de1ec',oil='#090e18'
const distanceToGround=t=>Math.ceil(115000*(max(0,82.5-t)/72.5)**1.65)
function plaque(x,y,w,h,col,border,cut=5){
 const corners=(d)=>[x+cut,y+d,x+w-cut,y+d,x+w-d,y+cut,x+w-d,y+h-cut,x+w-cut,y+h-d,x+cut,y+h-d,x+d,y+h-cut,x+d,y+cut]
 poly(border,corners(0));poly(col,corners(1))
}
function crest(x,y,width,medal=0){
 const height=width*34/128
 c.save()
 c.imageSmoothingEnabled=width*renderScale<128
 c.drawImage(fx.crests[medal],x-width/2,y-height/2,width,height)
 c.restore()
}
function bolt(x,y){
 box(x-1,y-1,3,4,'#02050c');box(x-1,y-1,3,2,'#535364');box(x-1,y-1,2,1,'#b8af97')
}
function strip(y,h){
 box(0,y,640,h,'#070b13')
 box(0,y+2,640,h-4,'#131b28')
 box(0,y+3,640,h*.38,'#1b2534')
 for(const h1 of [y+1,y+h-2])box(0,h1,640,1,'#62606a')
 for(const x of [6,633])for(const yy of [y+6,y+h-7])bolt(x,yy)
}
function instruments(t,cam,active){
 if(compactView.matches)mobileReport(t,active)
 else lossFeed(t,active)
 const m=distanceToGround(t)
 const j=t<79?zoneAt(t):t<83.54?5:6
 strip(0,34)
 c.drawImage(models[0],15,4,22,26)
 txt('생존',44,17,11,steel,'left')
 txt(String(active),86,17,14,ivory,'center',31)
 if(t<79){
  const accent=nameToggle.matches(':hover,:focus-visible')?ivory:nameMode===1?warm:steel
  plaque(105,7,82,20,'#112031',accent,4)
  nameText(nameToggle.textContent,146,17,9,accent,75)
 }
 for(const side of [-1,1]){
  c.save()
  c.translate(320,0);c.scale(side,1)
  if(side>0||t>=79)for(let i=0;i<14;i++){
   const x=105+i*6
   box(x,13,4,10,oil)
   box(x,14,4,7,i<Math.ceil(14*m/115000)?brass:'#303e51')
  }
  for(let i=0;i<3;i++)poly('#77634b',[94+i*5,9,97+i*5,9,89+i*5,26,86+i*5,26])
  c.restore()
 }
 poly('#a67e4d',[222,0,418,0,399,39,241,39])
 poly('#090e17',[224,0,416,0,398,37,242,37])
 box(242,36,156,1,brass)
 const accent=m===0?cyan:m<=1000?'#ff8045':warm
 const value=m.toLocaleString('en-US')
 c.font='17px arcade,g'
 const length=min(84,c.measureText(value).width)
 const left=320-(length+66)/2
 txt('지표까지',left,18,11,steel,'left')
 txt(value,left+52+length/2,18,17,accent,'center',length)
 txt('m',left+length+61,18,10,ivory)
 txt(zones[j]?.name??(j===5?'최종 착륙':'착륙 완료'),551,17,12,ivory,'center',96)
 if(j<5){
  plaque(509,41,119,18,'#061113e6','#355956')
  txt(zones[j].cause,568.5,50,10,zones[j].color,'center',111)
 }
 for(let i=0;i<3;i++)poly(i<=floor(j/2)?warm:'#65594b',[604,8+i*7,612,12+i*7,620,8+i*7,620,11+i*7,612,15+i*7,604,11+i*7])
 if(cam?.u>.58){
  plaque(12,44,86,18,oil,brass)
  box(18,50,5,5,'#ff513b')
  txt('CAM '+(cuts.indexOf(cam.cut)+1),28,53,10,warm,'left')
  txt(cam.cut.style,78,53,10)
 }
}
function intercom(t,label,live){
 strip(326,34)
 plaque(13,328,32,30,'#080f1d','#917452',3)
 if(t<82.5&&t>=79)c.drawImage(guards[1],6,0,28,28,16,330,26,26)
 else c.drawImage(troops[0][0],18,0,28,28,16,330,26,26)
 for(let i=0;i<8;i++)box(16,331+i*3,26,1,'#00071742')
 txt(label,74,343,10,brass,'center',48)
 for(let i=0;i<9;i++){
  const h=live?2+floor(abs(sin(t*9+i*3.7)*cos(t*5+i))*13):2
  box(103+i*3,343-h/2,2,h,live?cyan:'#485569')
 }
 box(136,333,1,20,'#526072')
}
function podium(t){
 mobileReport(t,3)
 box(0,0,640,360,'#050b18db')
 for(let i=0;i<15;i++){
  const a=i*.42+t*.045
  poly('#ac722014',[320,216,320+510*sin(a),216+510*cos(a),320+510*sin(a+.16),216+510*cos(a+.16)])
 }
 glow(320,150,195,'#f6941e4b')
 crest(320,20,88)
 txt('축하합니다!',320,53,25,ivory)
 for(let side of [-1,1]){
  box(320+side*155-57,53,114,1,brass)
  box(320+side*95-2,51,5,5,brass)
 }
 for(let i=0;i<3;i++){
  const x=[320,141,499][i],y=[167,189,202][i]
  const reveal=calm.matches?1:smooth((t-90-(2-i)*.43)/.37)
  if(reveal===0)continue
  c.save();c.globalAlpha=reveal;c.translate(0,(1-reveal)*48)
  const metal=[warm,'#bcd6ef','#ed9562'][i]
  const col=['#392417','#19293a','#332025'][i]
  glow(x,y-32,70,metal+'69')
  c.save()
  if(i===0){
   c.save();c.globalAlpha*=.74
   crest(x,y-49,152*reveal)
   c.restore()
  }
  const beat=calm.matches?0:max(0,sin((t-90)*4-i*1.5))**4
  c.translate(x,y-beat*(i===0?8:2));c.rotate(i===1?-.045*beat:i===2?.045*beat:0)
  c.scale(i?1.12:1.22,i?1.12:1.22)
  soldier(0,0,true,race[i].color)
  c.restore()
  plaque(x-84,y,168,289-y,col,metal,8)
  plaque(x-79,y+5,158,279-y,oil,'#575152')
  for(let side of [-1,1]){
   bolt(x+side*73,y+13);bolt(x+side*73,275)
   for(let k=0;k<3;k++)box(x+side*(40+6*k)-2,y+16,4,9-k*2,metal)
  }
  txt((i+1)+'등',x,y+21,17,metal)
  nameText(race[i].name+'님',x,(y+292)/2,15,ivory,143)
  crest(x,271,52,i)
  c.restore()
 }
}
