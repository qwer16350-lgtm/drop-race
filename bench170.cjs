const {chromium}=require("playwright")
;(async()=>{
 const browser=await chromium.launch({channel:"chrome"})
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>{console.error(e);process.exitCode=1})
 await p.goto(require("url").pathToFileURL(__dirname+"/DropRace.html").href)
 await p.evaluate(()=>Promise.all([assetsReady,document.fonts.ready]))
 await p.click("#start")
 console.log(await p.evaluate(async()=>{
  seed=93083;race=demo.map((name,id)=>({id,name,phase:rand()*6,color:id}))
  if(race.length!==170)throw Error('Expected 170 participants')
  planFlight();planRadio();pendingFlight=upcomingCells();preparedThrough=0
  const stats=v=>{const a=v.slice().sort((x,y)=>x-y),n=a.length;return [n,+(1000*n/a.reduce((x,y)=>x+y)).toFixed(1),+a[floor(.95*n)].toFixed(1),a.filter(x=>x>25).length]}
  const intervals={},all=[]
  await new Promise(done=>{
   let prev=0
   startAt=performance.now();last=-1
   function sample(now){
    const t=(now-startAt)/1000
    const key=t<10?'intro':t>=79?'ground':camera(t).u>.05?'zoom':'wide'
    if(prev){(intervals[key]??=[]).push(now-prev);all.push(now-prev)}
    prev=now
    if(t<92)requestAnimationFrame(sample);else done()
   }
   requestAnimationFrame(sample)
  })
  return {audio:audio.state,size:scene.width,all:stats(all),...Object.fromEntries(Object.entries(intervals).map(([k,a])=>[k,stats(a)]))}
 }))
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})