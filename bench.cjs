const {chromium}=require('playwright')
const fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'}),p=await b.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(__dirname+'/DropRace.html').href)
 await p.evaluate(()=>Promise.all([assetsReady,document.fonts.ready]))
 for(const n of [170,200]){
  await p.evaluate(n=>{
   roster=Array.from({length:n},(_,i)=>'강하병 '+String(i+1).padStart(3,'0'))
   seed=n*1123
  },n)
  await p.click('#start')
  console.log(n,await p.evaluate(async()=>{
   const frameTime=()=>new Promise(resolve=>requestAnimationFrame(resolve))
   const podium=race.slice(0,3).map(p=>p.name)
   const times=[]
   for(const t of [11.7,24.5,...cuts.slice(0,2).map(b=>b.at-2.24),...cuts.map(b=>b.at-.57),58,77]){
    startAt=performance.now()-t*1000
    let prev=await frameTime()
    for(let i=0;i<40;i++){
     const now=await frameTime()
     times.push(now-prev);prev=now
    }
   }
   const shots=cuts.map(cut=>{
    const {ids,at,k}=cut
    const a=flight[k-1].poses,b=flight[k].poses
    if(cut.style!=='위기'&&!(a[ids[0]].y<a[ids[1]].y&&b[ids[0]].y>=b[ids[1]].y))throw Error('bad pass')
    for(const i of ids){
     const {x,y}=position(race[i],at)
     if(x<25||x>615||y<50||y>318)throw Error('cut misses target')
    }
    return [cut.style,at.toFixed(2),cut.zoom.toFixed(2)]
   })
   if(podium.join()!=race.slice(0,3).map(a=>a.name).join())throw Error('rank')
   times.sort((a,b)=>a-b)
   return {shots,median:times[floor(times.length*.5)],p95:times[floor(times.length*.95)],audio:audio.state}
  }))
  await p.evaluate(()=>{startAt=performance.now()-90300})
  await p.click('#again')
 }
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.click('#start')
 if(await p.evaluate(()=>cuts.length))throw Error('motion')
 if(errors.length)throw Error(errors.join(', '))
 await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
