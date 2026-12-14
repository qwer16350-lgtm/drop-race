// Run against the local build or a deployed URL. Headless mobile Chromium.
const {chromium}=require('playwright')
const url=process.argv[2]||require('url').pathToFileURL(__dirname+'/DropRace.html').href
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3})
  p.setDefaultTimeout(12000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.text().includes('Using Canvas fallback'))errors.push(m.text())})
  await p.goto(url)
  await p.evaluate(()=>Promise.all([assetsReady,document.fonts.ready]))
  async function layout(w,h,step,shot=false){
   await p.setViewportSize({width:w,height:h})
   await p.waitForTimeout(180)
   const issue=await p.evaluate(()=>{
    const rect=scene.getBoundingClientRect()
    const inside=r=>r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1
    if(document.documentElement.scrollWidth>innerWidth+1)return 'overflow'
    if(config.hidden&&(!inside(rect)||Math.abs(rect.width/rect.height-16/9)>.015))return JSON.stringify(rect)
    for(const el of document.querySelectorAll('button,textarea')){
     const r=el.getBoundingClientRect()
     if(!r.width)continue
     if(!inside(r)||r.height<23||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))return el.id+' '+JSON.stringify(r)
    }
   })
   if(step.startsWith('play')){
    const single=await p.evaluate(()=>{
     const label=nameText
     let drawn=0
     try{
      nameText=(text,...args)=>{if(text==='격추')drawn++;label(text,...args)}
      render(17)
     }finally{nameText=label}
     const below=readout.offsetHeight>0&&records.some(row=>!row.hidden)
     return compactView.matches?below&&drawn===0:!below&&drawn>0
    })
    if(!single)errors.push([w,h,'duplicate or missing feed'])
   }
   if(shot)await p.screenshot({path:'sample-mobile-'+step+'.png',scale:'css'})
   if(issue)errors.push([w,h,step,issue])
  }
  const sizes=[[320,568],[360,800],[390,844],[844,390],[667,375],[915,412],[768,1024]]
  for(const [w,h] of sizes)await layout(w,h,'menu'+w,w===390||w===844)
  await p.tap('#edit')
  await p.fill('#names',Array.from({length:200},(_,i)=>'Pilot '+i).join('\n'))
  for(const [w,h] of [...sizes,[390,370]])await layout(w,h,'input'+w,w===360)
  await p.tap('#save')
  await layout(390,844,'roster',true)
  await p.tap('#start')
  await p.evaluate(()=>{startAt=performance.now()-16200})
  await p.waitForSelector('#nameMode')
  await p.tap('#nameMode')
  for(const [w,h] of sizes)await layout(w,h,'play'+w,w===390||w===844)
  await p.tap('#sound')
  if(await p.evaluate(()=>on||race.length!==200||nameMode!==1))errors.push('controls')
  await p.evaluate(()=>{startAt=performance.now()-93000})
  await p.waitForSelector('#again')
  for(const [w,h] of sizes)await layout(w,h,'results'+w,w===390||w===844)
  const [download]=await Promise.all([p.waitForEvent('download'),p.tap('#exportShot')])
  if(!download.suggestedFilename().endsWith('.png')||await download.failure())errors.push('save')
  if(!await p.evaluate(()=>[...document.querySelectorAll('#readout div:not([hidden]) span')].map(e=>e.textContent).join()===race.slice(0,3).map(a=>a.name).join()))errors.push('results')
  await p.tap('#again')
  await p.waitForSelector('#start')
  const status=await p.evaluate(()=>({engine:scene.dataset.renderer,glError:gpu?.gl.getError(),evictions:gpu?.evict}))
  console.log(status,errors)
  if(errors.length||status.glError||status.engine!=='webgl2')process.exitCode=1
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
