// External CC0 files. Decode once so cues never fetch or decode mid-race.
const sampleFiles=[
 "sfx/finalBattle.mp3",
 "sfx/computerNoise_000.mp3",
 "sfx/doorOpen_000.mp3",
 "sfx/explosionCrunch_000.mp3",
 "sfx/explosionCrunch_001.mp3",
 "sfx/footstep_concrete_000.mp3",
 "sfx/footstep_concrete_001.mp3",
 "sfx/forceField_000.mp3",
 "sfx/impactMetal_heavy_000.mp3",
 "sfx/impactMetal_heavy_001.mp3",
 "sfx/impactMetal_light_000.mp3",
 "sfx/impactMetal_light_001.mp3",
 "sfx/impactPlate_heavy_000.mp3",
 "sfx/impactPlate_heavy_001.mp3",
 "sfx/laserLarge_000.mp3",
 "sfx/laserLarge_001.mp3",
 "sfx/laserSmall_000.mp3",
 "sfx/laserSmall_001.mp3",
 "sfx/lowFrequency_explosion_000.mp3",
 "sfx/lowFrequency_explosion_001.mp3",
 "sfx/spaceEngineLarge_000.mp3",
 "sfx/spaceEngineLow_000.mp3",
 "sfx/thrusterFire_000.mp3",
 "sfx/thunder.mp3",
 "sfx/whoosh.mp3",
 "sfx/wind.mp3"
]
const samples=new Map()
async function loadSounds(){
 if(!window.OfflineAudioContext)return
 const decoder=new OfflineAudioContext(2,1,44100)
 await Promise.all(sampleFiles.map(async path=>{
  try{
   const bytes=await (await fetch(path)).arrayBuffer()
   samples.set(path.split('/').pop().slice(0,-4),await decoder.decodeAudioData(bytes))
  }catch(e){console.warn('Audio unavailable',path,e)}
 }))
}
const soundReady=loadSounds()
const playing=new Map()
function effect(key,volume,pan=0,rate=1,duration=Infinity,travel=false){
 const buffer=samples.get(key)
 if(!mix||!buffer||!on)return
 const now=audio.currentTime
 const count=playing.get(key)||0
 if(count>=4)return
 const src=audio.createBufferSource(),gain=audio.createGain()
 src.buffer=buffer
 src.playbackRate.value=rate
 const len=Math.min(buffer.duration/rate,duration)
 const level=volume/Math.sqrt(1+count*.62)
 gain.gain.setValueAtTime(level,now)
 gain.gain.setValueAtTime(level,now+len*.8)
 gain.gain.linearRampToValueAtTime(0,now+len)
 src.connect(gain)
 let out=gain
 if(pan){
  const p=audio.createStereoPanner()
  p.pan.setValueAtTime(Math.max(-1,Math.min(1,pan)),now)
  if(travel)p.pan.linearRampToValueAtTime(-pan,now+len)
  gain.connect(p);out=p
 }
 out.connect(mix)
 if(len<1)out.connect(room)
 playing.set(key,count+1)
 src.onended=()=>playing.set(key,Math.max(0,playing.get(key)-1))
 src.start(now);src.stop(now+len)
}
