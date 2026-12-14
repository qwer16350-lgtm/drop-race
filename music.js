// Original D minor march, 120 bpm. One persistent wind loop, short event voices.
let mix,wind,rumble,noiseSample,horns,strings,spaceIR,room,output,master,noiseOffset=0
function stopMix(){
 if(!mix)return
 wind.src.stop();rumble.src.stop()
 master.disconnect();room.disconnect();mix.disconnect();mix=null
}
function startMix(){
 if(!audio)return
 stopMix()
 mix=audio.createDynamicsCompressor()
 mix.threshold.value=-16;mix.ratio.value=4;mix.knee.value=14
 mix.attack.value=.004;mix.release.value=.18
 const clean=audio.createBiquadFilter()
 clean.type='highpass';clean.frequency.value=30;clean.Q.value=.65
 output=audio.createDynamicsCompressor()
 output.threshold.value=-5;output.knee.value=1;output.ratio.value=18
 output.attack.value=.001;output.release.value=.1
 master=audio.createGain();master.gain.value=.81
 mix.connect(clean).connect(output).connect(master).connect(audio.destination)
 // Short early reflections, with a separate decay on each side.
 if(!spaceIR){
  const rate=audio.sampleRate
  spaceIR=audio.createBuffer(2,Math.round(rate*.84),rate)
  for(let side=0;side<2;side++){
   const d=spaceIR.getChannelData(side)
   let low=0
   for(let i=Math.round(rate*(.018+.007*side));i<d.length;i++){
    low+=.24*(Math.random()*2-1-low)
    d[i]=low*Math.exp(-8*i/rate)
   }
  }
 }
 room=audio.createConvolver();room.buffer=spaceIR
 const wet=audio.createGain();wet.gain.value=.17
 room.connect(wet).connect(mix)
 if(!noiseSample){
  noiseSample=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate)
  const d=noiseSample.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  const wave=harmonics=>audio.createPeriodicWave(new Float32Array(harmonics.length),Float32Array.from(harmonics))
  horns=wave([0,1,.62,.44,.17,.21,.09,.07,.02])
  strings=wave([0,1,.21,.31,.08,.14,.05,.07,.05,.05,.03,.01])
 }
 function bed(key,freq,offset){
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
  src.buffer=samples.get(key)||audio.createBuffer(1,44100,44100);src.loop=true
  filter.type='bandpass';filter.Q.value=.84;filter.frequency.value=freq
  gain.gain.value=0
  src.connect(filter).connect(gain).connect(mix);src.start(audio.currentTime,offset)
  return {src,gain:gain.gain,freq:filter.frequency}
 }
 wind=bed('wind',940,0);rumble=bed('spaceEngineLow_000',105,1.21)
}
function voice(hz,duration,level,timbre='sine',end=hz,attack=.015,pan=0,sweep=false){
 const now=audio.currentTime,g=audio.createGain()
 let src,freq
 if(timbre==='air'){
  src=audio.createBufferSource();src.buffer=noiseSample
  const f=audio.createBiquadFilter();f.type='lowpass'
  src.connect(f).connect(g);freq=f.frequency
 }else{
  src=audio.createOscillator()
  if(typeof timbre==='string')src.type=timbre
  else src.setPeriodicWave(timbre)
  freq=src.frequency;src.connect(g)
 }
 freq.setValueAtTime(hz,now);freq.exponentialRampToValueAtTime(end,now+duration)
 g.gain.setValueAtTime(.0001,now)
 g.gain.linearRampToValueAtTime(level,now+attack)
 g.gain.exponentialRampToValueAtTime(.0001,now+duration)
 let bus=g
 if(pan){
  const p=audio.createStereoPanner()
  p.pan.setValueAtTime(pan,now)
  if(sweep)p.pan.linearRampToValueAtTime(-pan,now+duration)
  g.connect(p);bus=p
 }
 bus.connect(mix)
 if(duration>.45||timbre===horns||timbre===strings)bus.connect(room)
 if(timbre==='air'){
  noiseOffset=(noiseOffset+.3871)%1.2
  src.start(now,noiseOffset)
 }else src.start(now)
 src.stop(now+duration)
}
function score(t,view){
 if(!mix||!on||t-last>.4&&last>=0){last=t;return}
 const crossing=cue=>last<cue&&cue<=t
 const now=audio.currentTime,cam=t>=10&&t<79?(view??camera(t)):null
 const close=cam?.u||0
 const cloudRush=cam?cloudDepth(t):0
 for(const [at] of radioTrack)if(crossing(at)&&at<79){
  effect('computerNoise_000',.035,0,1,.13)
 }
 if(t>94){stopMix();return}
 for(let i=0;i<min(3,floor(race.length/2));i++){
  if(crossing(3.15+i*1.42)){
   effect('whoosh',.44,-.84,.84,1,true)
   effect('spaceEngineLarge_000',.097,-.6,1+i*.04,1.2,true)
  }
 }
 if(crossing(79)){
  voice(112,2.85,.085,strings,104,.42,-.18)
  voice(165,2.76,.054,horns,156,.44,.20)
 }
 for(const [j,at] of [84.12,84.59,85.06,85.44].entries())if(crossing(at))
  effect('impactMetal_light_00'+j%2,.19/(1+j*.6),.32,1.2-j*.08)
 for(const [j,at] of [90,90.43,90.86].entries())if(crossing(at)){
  const root=[147,196,294][j]
  voice(root,.94,.093,horns)
  voice(root*1.5,1.13,.067,strings)
  voice(146,.48,.18,'sine',44,.003)
 }
 wind.gain.setTargetAtTime(cam?.21+.12*t/79+.22*cloudRush:t>=79&&t<90?.14:0,now,.14)
 wind.freq.setTargetAtTime(510+t*12+close*650-420*cloudRush+860*smooth((t-19)/8)*(1-smooth((t-35)/6)),now,.12)
 rumble.gain.setTargetAtTime(cam?.056+.085*close:t>=79&&t<90?.024:0,now,.14)
 if(t<79&&floor(t*4)>floor(last*4)){
  const beat=floor(t*4),bar=floor(beat/16)%8
  const root=[73.42,73.42,58.27,65.41,73.42,87.31,58.27,55][bar]
  const third=[0,1,4,5].includes(bar)?1.18921:1.25992
  if(beat%16===0){
   voice(root,2.7,.106,strings,root,.21,-.22)
   voice(root*4.005,2.58,.023,strings,root*4,.38,.47)
   for(const ratio of [2,third*2,3])voice(root*ratio,2.65,.049,horns,root*ratio,.24,ratio===2?-.36:.28)
   voice(2700,1.6,.13,'air',180)
  }
  if(beat%2===0||t>50){
   const f=root*[2,3,4,3,2,3,third*2,3][beat%8]
   voice(f,.47,.048,strings,f,.045,beat%4?.26:-.26)
  }
  if(beat%4===0||beat%16===14){
   voice(128,.52,.24,'sine',35)
   voice(550,.32,.23,'air',74)
  }
  if(t>20&&beat%4===2){
   const f=root*[4,4.495,6,4*third][floor(beat/4)%4]
   voice(f,.95,.054,horns,f,.10)
  }
 }
 for(const cut of cuts)if(crossing(cut.at-.4))
  effect('whoosh',.48,.82,.78,1.1,true)
 if(cam){
  for(let k=eventStart(barrage,last);k<barrage.length;k++){
   const e=barrage[k]
   if(e.at>t)break
   if(!e.sound||!crossing(e.at))continue
   const pan=(e.x-320)/450
   if(e.z===2)effect('thunder',.12,pan,1.18,.68)
   else effect((e.heavy?'laserLarge_00':'laserSmall_00')+k%2,e.heavy?.085:.056,pan,.83+.08*(k%4))
  }
  for(let k=eventStart(contacts,last);k<contacts.length;k++){
   const e=contacts[k]
   if(e.at>t)break
   if(!crossing(e.at))continue
   const p=contactPose(e,e.at,cam)
   if(p.x<0||p.x>640||p.y<33||p.y>326)continue
   const level=(e.fatal?.20:.095)*(.34+min(1,p.s)),pan=(p.x-320)/470
   if(e.zone===2)effect('thunder',level,pan,1.06,1.3)
   else if(e.zone===1)effect('impactMetal_heavy_001',level,pan,.72)
   else effect('forceField_000',level*.53,pan,1.3,.47)
  }
  for(let i=3;i<race.length;i++){
   const at=breakTime(i,race.length)
   if(at<=last)break
   if(at>t)continue
   const a=position(race[i],at,cam)
   const volume=abs(a.x-320)<340&&abs(a.y-180)<180?.48+min(.8,a.s):.13
   const pan=max(-.84,min(.84,(a.x-320)/400))
   effect('explosionCrunch_00'+i%2,.18*volume,pan,.85+.065*(i%5))
   effect('lowFrequency_explosion_001',.15*volume,pan*.42,.95)
  }
  for(const e of flak)if(crossing(e.at-.25))effect('laserLarge_001',.14,.52*e.side,.67)
  for(const cue of [39.6,43.1,46.5,49])if(crossing(cue))effect('thunder',.39,0,.9,3)
 }
 for(const [i,cue] of [82.5,83.02,83.54].entries()){
  const pan=[0,-.54,.54][i]
  if(crossing(cue-.37))effect('whoosh',.55,pan,1.2)
  if(crossing(cue)){
   effect('lowFrequency_explosion_000',.64,pan*.5,.87)
   effect('impactPlate_heavy_001',.49,pan,.59)
   effect('explosionCrunch_000',.39,pan,.76+i*.06)
  }
  for(let j=0;j<6;j++)if(crossing(cue+.12+j*.092))
   effect('impactMetal_light_00'+j%2,.23/(1+j*.41),pan,.9+.11*j)
  if(crossing(cue+1.08))effect('doorOpen_000',.26,pan,.82)
  if(crossing(cue+1.72))effect('impactPlate_heavy_000',.37,pan,.8)
  for(let j=1;j<=4;j++)if(crossing(cue+1.72+1.06*j/4)){
   effect('footstep_concrete_00'+j%2,.23+.05*j,pan,.66)
   effect('impactMetal_heavy_00'+j%2,.16+.02*j,pan,.58)
  }
 }
 if(crossing(0))effect('thrusterFire_000',.27,0,.94,2.9)
 if(crossing(9.2))effect('thrusterFire_000',.32,0,1.16,1.86)
 if(crossing(90))effect('lowFrequency_explosion_001',.35)
 if(t>=90&&t<92&&floor(t*4)>floor(last*4)){
  const f=[294,370,440,587,440,587,740,880][floor(t*4)%8]
  voice(f,.84,.108,horns,f,.015,-.24);voice(f/2,.74,.08,strings,f/2,.015,.24)
  if(crossing(91.75))for(const ratio of [1,1.5,2,2.52])voice(146.83*ratio,1.95,.063,horns,146.83*ratio,.04,ratio<2?-.4:.4)
 }
 last=t
}
