// One looping atlas for the whole district. Lower samples feed the rising plume.
const fireFrames=Array.from({length:48},(_,i)=>{
 const g=layer(48,104),u=i/48
 const fire=['#bc34128a','#f53a0dce','#ff6a16','#ffad23','#ffe068','#fff6bf']
 const smoke=['#17132127','#231c3080','#211d30c0','#3d303efa','#60414b','#995044']
 for(let y=0;y<104;y++){
  const h=max(0,(87-y)/87)
  for(let x=0;x<48;x++){
   const noise=(sx,sy)=>n(sx,sy+u*6)*(1-smooth(u))+n(sx,sy+(u-1)*6)*smooth(u)
   const w=noise(x/11,y/13)
   const f=noise(x/6+w,y/7+w*2)
   const d=abs(x-16-14*h*h-9*(w-.5))/(11+11*h)
   // Let the fire taper into staggered, charred seams below the window.
   const root=87+11*(1-d)+7*(noise(x/3,6)-.5)+3*sin(x*1.72)
   const fade=smooth((root-y)/9)
   if(!fade)continue
   g.globalAlpha=fade
   const v=.6*w+.4*f-d*.58
   const heat=.65*f+.35*w+.3-1.26*h-d*.64-max(0,y-84)*.044
   const k=floor((v-.02-.56*smooth((h-.58)/.42))*8)
   if(k>=0)box(x,y,1,1,smoke[min(5,k+floor(3*(1-h)**6))],g)
   if(heat>.2&&h<.6)box(x,y,1,1,fire[min(5,floor((heat-.2)*8))],g)
  }
 }
 return g.canvas
})
// Points below are in the same local coordinates as the masonry.
function burn(x,y,s,phase,t){
 if(x<-80||x>710||y<0)return
 const f=floor(t*16+phase)%48
 glow(x,y-6*s,46*s,'#ff4b0ca6')
 c.drawImage(fireFrames[f],floor(x-16*s),floor(y-87*s),48*s,104*s)
 c.drawImage(fireFrames[(f+17)%48],floor(x-10*s),floor(y-46*s),24*s,57*s)
 glow(x,y,17*s,f%7<4?'#ff9f2184':'#ff63117a')
 for(let i=0;i<7;i++){
  const age=(t*(.43+i*.048)+phase+i*.382)%1
  box(x+(i*2-6+age*age*16+sin(i+age*6)*3)*s,y-age*59*s,1,age<.3?2:1,age<.42?'#fff497':'#ff7928aa')
 }
}
function architecture(b,depth){
 const sites=[]
 const r=(x,y,w,h,col)=>box(x,y,w,h,col,b)
 const ink=['#492c41','#21182e','#0a0d1b'][depth]
 const rim=['#b75746','#894039','#5e3241'][depth]
 const plate=['#753746','#45253a','#221a2c'][depth]
 function lancet(x,y,w,h){
  for(let i=-w;i<=w;i++){
   const z=abs(i)*2
   r(x+i,y+z,1,h-z,ink)
   if(abs(i)<w-1&&i&&i%4)r(x+i,y+z+3,1,h-z-6,i%2?'#cd5730':'#ffad51')
  }
  r(x-w,y+h*.6,2*w,2,plate)
 }
 function needle(x,y,h,w){
  for(let j=0;j<h;j++){
   const a=floor(w*(j/h)**1.6)
   r(x-a,y-h+j,2*a+1,1,ink)
   if(a>1)r(x-a+1,y-h+j,1,1,rim)
   if(j%13===0)r(x-a-2,y-h+j,2*a+5,2,ink)
  }
  r(x,y-h-9,1,14,ink);r(x-2,y-h-4,5,1,ink)
  r(x,y-h-9,1,2,'#ff8a3d')
 }
 function basilica(x,y,w){
  r(x-w,y,w*2,430,ink)
  needle(x,y,w*2,w-2)
  r(x-w+4,y+3,w*2-8,420,plate)
  for(let side of [-1,1]){
   const dx=x+side*(w-3)
   r(dx-4,y-8,9,420,ink);r(dx-3,y-8,1,420,rim)
   needle(dx,y-8,w*1.4,6)
   const pier=dx+side*41
   r(pier-4,y+66,9,420,ink);r(pier-3,y+66,1,420,rim)
   needle(pier,y+66,29,5)
   for(let j=0;j<7;j++)r(dx-6,y+14+34*j,13,3,ink)
   for(let j=0;j<3;j++){
    const yy=y+54+j*64
    for(let i=0;i<42;i++){
     const h=floor((i/42)**.62*26)
     r(dx+i*side,yy+h,2,6,ink);r(dx+i*side,yy+h,2,1,rim)
    }
   }
  }
  for(let j=0;j<3;j++){
   const dy=y+2+j*95
   for(let i=-1;i<=1;i++)lancet(x+i*10,dy+36+abs(i)*6,4,51-abs(i)*6)
   r(x-w-3,dy+90,w*2+6,5,ink);r(x-w-3,dy+90,w*2+6,1,rim)
   const cy=dy+18
   for(let v=-15;v<=15;v++)for(let u=-15;u<=15;u++){
    const d=Math.hypot(u,v)
    if(d>15)continue
    const k=cos(8*Math.atan2(v,u))
    r(x+u,cy+v,1,1,d>14?rim:d<2?'#fffaba':d>12||abs(d-6)<1||k<-.55?ink:k>.4?'#ffb345':'#b83c2a')
   }
   glow(x,cy,23,'#ff5b1a57',b)
  }
 }
 if(depth===0){
  const data=b.getImageData(0,0,960,600).data
  for(let i=0;i<8;i++){
   const x=114+i*104
   let y=90
   while(y<310&&!data[4*(y*960+x)+3])y++
   sites.push([x,y+13,.48+i%3*.13])
  }
 }else if(depth===1){
  basilica(349,164,26);basilica(694,191,26)
  sites.push([339,238,1.05],[699,258,1.2],[677,267,.61],[349,329,1.44])
 }else{
  basilica(202,128,32);basilica(759,144,31)
  sites.push([208,203,.87],[754,318,1.43])
 }
 return sites
}
const sites=[]
function cityLayer(j,x,y,z,t,opacity){
 if(opacity<=0)return
 c.save()
 c.translate(Math.round(x),Math.round(y));c.scale(z,z)
 c.globalAlpha=opacity
 c.drawImage(skyline[j],0,0)
 if(!calm.matches){
  const flash=sin(t*5.1+j*9)*.5+.5
  for(const [i,[dx,dy,s]] of sites[j].entries()){
   if(i%2===0)glow(dx,dy-18,66*s,'#ff632640')
   const u=(t*.29+i*.36)%1
   c.save();c.globalAlpha*=.34*sin(PI*u)
   c.drawImage(fx.puffs[floor(t*9+i*7)%36],dx-39+u*46,dy-55-u*118,67+43*u,88+37*u)
   c.restore()
   if(flash>.7&&j===1)glow(dx+7,dy+8,34,'#ffab4b48')
  }
 }
 for(const [i,[dx,dy,s]] of sites[j].entries())burn(dx,dy,s,i*13+j*9,t)
 c.restore()
}
