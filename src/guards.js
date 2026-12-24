// Schedule by encounter, then index by KOs so a double KO and two
// individual punches both land on the same next encounter.
let streetPlan=[]
function planStreet(){
 streetPlan=[]
 if(rampage||!street)return
 const pairs=street===2?5:0
 // Euclid: 5 unshielded, 10 shields. E. 9th: split the five solo slots
 // evenly over runs, keeping the last unshielded hunter for boss practice.
 const shields=street===1?10:Math.random()<.5?2:3
 const normal=hqThreshold-2*pairs-shields-1
 const deck=[...Array(normal).fill(''),...Array(shields).fill('shield'),...Array(pairs).fill('pair')]
 for(let i=deck.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[deck[i],deck[j]]=[deck[j],deck[i]]
 }
 let ko=0,prop=Math.floor(Math.random()*3)
 for(const kind of deck){
  streetPlan[ko]={kind,shield:kind==='shield'?prop++%3:-1}
  ko+=kind==='pair'?2:1
 }
}
function shieldType(){
 return streetPlan[score]?.shield??-1
}

function shieldArt(type){
 if(type===0){
  // Rolled rim, pressed ribs and handle of a galvanized trash lid.
  for(const [r,col] of [[17,ink],[15,'#e0f5fb'],[14,'#435371'],[12,'#a0b7c9'],[10,'#6c849e']])disc(0,0,r,col)
  for(let j=0;j<10;j++){
   c.rotate(Math.PI/5)
   ribbon('#354c68',2,0,-6,0,-11)
   ribbon('#d8ecf5',1,1,-6,1,-11)
  }
  rect(-7,-3,14,7,ink);rect(-6,-3,12,4,'#91a9bb')
  rect(-5,-3,10,1,white)
  ribbon('#64363a',1.5,-12,7,-10,9,-9,8)
  ribbon(white,1,-10,-6,-5,-11)
 }else if(type===1){
  for(const [r,col] of [[17,ink],[15,'#f9eed8'],[13,'#d5263b']]){
   const a=r*.42
   shape(col,-a,-r,a,-r,r,-a,r,a,a,r,-a,r,-r,a,-r,-a)
  }
  shape('#941c32',-12,6,13,-6,13,5,5,13,-5,13)
  hudLabel('STOP',0,4,10,white,25)
  for(const y of [-10,10]){disc(0,y,1,ink);rect(0,y,1,1,white)}
  ribbon('#ffe3b7',1,6,-7,11,-11)
 }else{
  rect(-16,-17,32,34,ink)
  for(let j=0;j<4;j++){
   const x=-14+j*7
   rect(x,-15,6,30,j%2?'#b76534':'#d78840')
   rect(x,-15,1,30,'#ffcb78')
   rect(x+3,-11+j*4,1,10,'#884125')
  }
  for(const [w,col] of [[8,ink],[6,'#a65728'],[3,'#e69a50']])ribbon(col,w,-12,13,12,-13)
  for(const y of [-14,11]){
   rect(-15,y,30,4,'#593548');rect(-15,y,30,1,'#98adbc')
   for(const x of [-12,10])rect(x,y+1,2,2,white)
  }
 }
}
function drawShield(a,y,type,t=0){
 const pieces=t>0?4:1
 for(let j=0;j<pieces;j++){
  const dx=j%2?1:-1,dy=j<2?-1:1
  c.save()
  c.translate(a-19+dx*t*(44+j*12),y+7+dy*t*66-90*t+430*t*t)
  c.rotate(-.14+dx*(j+3)*t)
  if(t>0){
   c.globalAlpha=1-easeExit((t-.3)/.12)
   c.beginPath();c.rect(0,0,dx*20,dy*20);c.clip()
  }
  shieldArt(type)
  c.restore()
 }
}

// Short embedded samples also work in the offline build.
const guardClips={}
function loadGuardCues(){
 for(const [key,data] of Object.entries({block:'GUARD_AUDIO_block',open:'GUARD_AUDIO_open'})){
  const bytes=Uint8Array.from(atob(data),ch=>ch.charCodeAt(0))
  ac.decodeAudioData(bytes.buffer,clip=>{guardClips[key]=clip})
 }
}
function guardCue(key){
 if(!ac||!guardClips[key])return
 const source=ac.createBufferSource(),gain=ac.createGain()
 source.buffer=guardClips[key]
 gain.gain.value=key==='block'?.85:.42
 source.connect(gain);gain.connect(ac.destination);source.start()
}

// One row per fight. Fake indices count clean hits, starting at one.
// Loop the same pattern if a Rampage variant has more health.
const rhythms={
 cryo:    {beats:[.55,.55],         window:.60},
 inferno: {beats:[.35,.65,.35],     window:.54},
 brute:   {beats:[.60,.60,.30,.30], window:.50},
 swarm:   {beats:[.45,.55,.30],     window:.46,fakes:[2]},
 rock:    {beats:[.85,.35,.85],     window:.43,fakes:[3]},
 chair:   {beats:[.35,.75,.35,.60], window:.40,fakes:[2,4]},
 goon:    {beats:[.55],             window:.50}
}
const earlyTap=.08,secondGuard=.35,counterDistance=14,fakeDuration=.18
function rhythm(b){
 return rhythms[b.chair?'chair':b.goon?'goon':b.swarm?'swarm':b.rock?'rock':
  b.cryo?'cryo':b.inferno?'inferno':'brute']
}
function previewBeat(){
 // Keep the street rehearsal at its original duration.
 if(!inside&&street===0)return .45
 return (inside?(labFloor?rhythms.rock:rhythms.swarm):rhythm(streets[street])).beats[0]
}
function guardUp(){
 return boss.phase==='walk'&&boss.cadence!=='open'
}
// Grace applies to the input only. Neither the ring nor the sound fires early.
function blocksTap(){
 return guardUp()&&!(boss.cadence==='guard'&&boss.remaining<=earlyTap+1e-8)
}
function beginCadence(b){
 b.windup=.12
 b.cadence='recovery'
 b.stepLeft=b.blocked?counterDistance:0
 if(!b.blocked){
  const row=rhythm(b),damage=b.maxHp-b.hp
  const index=(damage-1)%row.beats.length
  b.beat=damage?row.beats[index]:0
  b.fake=!!row.fakes?.includes(index+1)
 }
 b.blocked=false
 if(!cool&&!spentPower)finishRecovery(b)
}
function finishRecovery(b){
 if(b.stepLeft)b.cadence='step'
 else if(b.beat)startGuard(b)
 else openGuard(b)
}
const blockedTuck=.75,foldDuration=.08
function startGuard(b,from=1){
 b.foldFrom=from
 b.cadence='guard'
 b.remaining=b.beat
 guardCue('block')
}
function openGuard(b){
 b.cadence='open'
 b.remaining=b.beat?rhythm(b).window:Infinity
 b.age=0
 guardCue('open')
}
// Carry fractional frames across boundaries so 30 and 60 Hz cover the
// same ground. Only open windows and the 14px penalty move the boss.
function advanceCadence(b,dt){
 if(b.cadence==='recovery'){
  if(!cool&&!spentPower)finishRecovery(b)
  return
 }
 if(b.cadence==='step'){
  const distance=Math.min(b.stepLeft,dt*bossWalkSpeed)
  walkBoss(b,distance/bossWalkSpeed)
  b.stepLeft-=distance
  if(b.stepLeft>1e-8||state!=='run')return
  dt-=distance/bossWalkSpeed
  startGuard(b,blockedTuck)
 }
 while(dt>1e-8&&state==='run'){
  const elapsed=Math.min(dt,b.remaining)
  if(b.cadence==='open'){
   walkBoss(b,elapsed)
   b.age+=elapsed
  }
  b.remaining-=elapsed
  dt-=elapsed
  if(b.remaining>1e-8||state!=='run')return
  if(b.cadence==='guard')openGuard(b)
  else{
   const from=guardPose()
   b.beat=secondGuard
   b.fake=false
   startGuard(b,from)
  }
 }
}
function guardPose(){
 if(!boss||finishing())return 0
 if(boss.phase==='strike'){
  if(boss.blocked)return boss.blockFrom+(blockedTuck-boss.blockFrom)*easeExit((boss.age-contact)/.16)
  return boss.hp>0?easeExit((boss.age-.36)/.30):0
 }
 if(boss.phase!=='walk')return 0
 if(boss.cadence==='guard'){
  const fold=easeExit((boss.beat-boss.remaining)/foldDuration)
  const tuck=boss.foldFrom+(1-boss.foldFrom)*fold
  const offset=boss.remaining-boss.beat/2
  const pose=boss.fake?tuck-.4*(1-easeExit(Math.abs(offset)*2/fakeDuration)):tuck
  return approach?.blocked?Math.max(blockedTuck,pose):pose
 }
 if(boss.stepLeft)return blockedTuck
 if(guardUp())return 1
 return boss.beat?1-easeExit((boss.age+(approach?.age||0))/.14):0
}
// Hold the stance through the end of the step. Only the upper body
// finishes folding when the repeated guard begins.
function counterStance(){
 return boss&&!finishing()&&(boss.blocked||boss.stepLeft||
  boss.phase==='walk'&&boss.cadence==='guard'&&boss.foldFrom===blockedTuck&&boss.beat-boss.remaining<foldDuration)
}
// Advance the front foot, then the rear. Cancel body translation on
// the planted side, accounting for each character's horizontal scale.
function counterFoot(side,scale=1){
 if(!counterStance())return null
 if(boss.cadence!=='step')return {offset:0,lift:0}
 const progress=1-boss.stepLeft/counterDistance
 const swing=Math.max(0,Math.min(1,2*progress-(side>0?1:0)))
 return {offset:counterDistance*(progress-easeExit(swing))/scale,lift:6*Math.sin(Math.PI*swing)}
}
function bossContact(b){
 return b.chair?chairmanContact:b.rock||b.inferno?98:88
}
