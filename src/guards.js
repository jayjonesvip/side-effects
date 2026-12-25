// Plans are indexed by KOs, so punching twice and a double KO stay in sync.
let hunterPlan=[],hunterGuard=null,greenCount=0
function shuffled(items){
 for(let i=items.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[items[i],items[j]]=[items[j],items[i]]
 }
 return items
}
function planStreet(){
 hunterPlan=[]
 if(rampage)return
 hunterPlan[hqThreshold-1]={kind:'preview',beat:rhythm(streets[street]).beats[0]}
 if(!street){
  for(const ko of [7,11])hunterPlan[ko]={kind:'brace',beat:.45}
  return
 }
 const pairs=street===2?5:0
 const shields=street===1?10:Math.random()<.5?2:3
 const plain=hqThreshold-2*pairs-shields-2
 const deck=shuffled([...Array(plain).fill(''),...Array(shields).fill('shield'),...Array(pairs).fill('pair')])
 const replies=pairs?pairReplies():[]
 let ko=1,prop=Math.floor(Math.random()*3),shieldIndex=0
 for(const kind of deck){
  if(kind==='pair')hunterPlan[ko]={kind,reply:replies.pop()}
  if(kind==='shield'){
   const beat=street===1?(shieldIndex++%2?.70:.50):.60
   hunterPlan[ko]={kind,beat,shield:prop++%3,window:.60}
  }
  ko+=kind==='pair'?2:1
 }
}
function planLab(){
 const fake={kind:'feint',beat:labFloor?.55:.60,fake:true}
 const special=labFloor?{kind:'elite',beat:.35}:{kind:'brace',beat:.40}
 const deck=shuffled([fake,fake,special,special,labFloor?special:fake])
 const preview={kind:'preview',beat:(labFloor?rhythms.rock:rhythms.swarm).beats[0]}
 // Four plain techs anchor four groups. Each group has at most two
 // guards and the final slot is always the upcoming boss's preview.
 hunterPlan=[]
 for(const count of shuffled([1,1,2,2])){
  hunterPlan.push(null)
  for(let i=0;i<count;i++)hunterPlan.push(deck.pop()||preview)
 }
}
function nextGreen(){
 greenCount++
 if(greenCount%2)return null
 return greenCount%4?{kind:'brace',beat:.35}:{kind:'feint',beat:.55,fake:true}
}
function beginHunter(spec){
 hunterGuard=null
 tactic=spec?.kind||''
 if(!spec?.beat)return
 // Sprite IDs are independent of roster order.
 const adjustment=inside||tactic==='preview'||tactic==='disarmed'?0:({1:.10,6:-.10,9:.10}[enemy]??0)
 hunterGuard={...spec,beat:spec.beat+adjustment,phase:'approach',remaining:0,
  distance:tactic==='reply'?20:inside?32:street?28:24}
}
function needsFirstHit(){
 return tactic==='shield'||tactic==='elite'
}
function hunterClosed(){
 return !!hunterGuard&&hunterGuard.phase!=='open'
}
function hunterBlocksTap(){
 return hunterClosed()&&!(hunterGuard.phase==='hold'&&hunterGuard.remaining<=earlyTap+1e-8)
}
function holdHunter(h){
 h.phase='hold';h.remaining=h.beat
 guardCue('block')
}
function hunterPose(){
 const h=hunterGuard
 if(!h)return 0
 if(h.phase==='open')return 1-easeExit(h.age/.14)
 if(h.phase==='hold'&&h.fake){
  return .6+.4*easeExit(Math.abs(h.remaining-h.beat/2)*2/fakeDuration)
 }
 return 1
}
// Return ground travel only. Cooldown, pickup and attack animations never
// consume a beat. Step onto the next mark before repeating a blocked beat.
function hunterTravel(dt,v){
 const h=hunterGuard
 if(!h)return dt*v
 if(h.phase==='step'){
  const distance=Math.min(h.penalty,dt*v)
  h.penalty-=distance
  if(h.penalty<=1e-8){h.penalty=0;h.phase='approach'}
  return distance
 }
 if(h.phase==='approach'&&x>206)return Math.min(dt*v,x-206)
 if(cool>0||spentPower||approach)return 0
 if(h.phase==='approach'){
  holdHunter(h)
  return 0
 }
 if(h.phase==='hold'){
  h.remaining-=dt
  if(h.remaining<=1e-8){
   h.phase='open';h.age=0
   guardCue('open')
  }
  return 0
 }
 const elapsed=h.window?Math.min(dt,h.window-h.age):dt
 h.age+=elapsed
 if(h.window&&h.age>=h.window-1e-8&&x-v*elapsed>81){
  h.beat=secondGuard
  holdHunter(h)
 }
 return v*elapsed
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
function drawShield(a,y,type,raised){
 c.save()
 c.translate(a-12-7*raised,y+25-23*raised)
 c.rotate(-1.3+1.16*raised)
 c.scale(.83+.17*raised,.44+.56*raised)
 shieldArt(type)
 c.restore()
}

// Split the hunter's actual prop into tumbling pieces at impact.
function shieldFragments(a,type,age){
 const u=age/.42
 if(u<0||u>=1)return
 for(const side of [-1,1])for(const row of [-1,1]){
  c.save()
  c.globalAlpha=1-easeExit((u-.55)/.45)
  c.translate(a-12+side*29*u,301-(row<0?74:38)*u+95*u*u)
  c.rotate(-1.3+side*(row+4)*u)
  c.scale(.83,.44+.35*u)
  c.beginPath();c.rect(0,0,side*19,row*19);c.clip()
  shieldArt(type)
  c.restore()
 }
}

// Short embedded samples also work in the offline build.
const guardClips={}
function loadGuardCues(){
 for(const [key,data] of Object.entries({block:'GUARD_AUDIO_block',open:'GUARD_AUDIO_open',scuff:'GUARD_AUDIO_scuff'})){
  const bytes=Uint8Array.from(atob(data),ch=>ch.charCodeAt(0))
  ac.decodeAudioData(bytes.buffer,clip=>{guardClips[key]=clip})
 }
}
function guardCue(key){
 if(!ac||!guardClips[key])return
 const source=ac.createBufferSource(),gain=ac.createGain()
 source.buffer=guardClips[key]
 gain.gain.value=key==='block'?.85:key==='scuff'?.53:.42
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
const earlyTap=.08,secondGuard=.35,counterDistance=20,fakeDuration=.18
function rhythm(b){
 return rhythms[b.chair?'chair':b.goon?'goon':b.swarm?'swarm':b.rock?'rock':
  b.cryo?'cryo':b.inferno?'inferno':'brute']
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
 b.cadence=b.blocked?'step':'recovery'
 b.counter=!!b.blocked
 b.stepLeft=b.counter?counterDistance:0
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
 if(b.beat)startGuard(b,b.counter?blockedTuck:1)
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
// same ground. Only open windows and the 20px penalty move the boss.
function advanceCadence(b,dt){
 if(b.cadence==='recovery'){
  if(!cool&&!spentPower)finishRecovery(b)
  return
 }
 if(b.cadence==='step'){
  const distance=Math.min(b.stepLeft,dt*bossWalkSpeed)
  walkBoss(b,distance/bossWalkSpeed)
  b.stepLeft-=distance
  if(b.stepLeft<=1e-8){b.stepLeft=0;b.cadence='recovery'}
  return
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
 if(boss.counter&&boss.cadence==='recovery'||boss.stepLeft)return blockedTuck
 if(guardUp())return 1
 return boss.beat?1-easeExit((boss.age+(approach?.age||0))/.14):0
}
// Hold the stance through the end of the step. Only the upper body
// finishes folding when the repeated guard begins.
function counterStance(){
 return boss&&!finishing()&&(boss.blocked||boss.stepLeft||boss.counter&&boss.cadence==='recovery'||
  boss.phase==='walk'&&boss.cadence==='guard'&&boss.foldFrom===blockedTuck&&boss.beat-boss.remaining<foldDuration)
}
// Advance the front foot, then the rear. Cancel body translation on
// the planted side, accounting for each character's horizontal scale.
function counterFoot(side,scale=1){
 if(!counterStance())return null
 if(boss.cadence!=='step')return {offset:0,lift:0}
 return penaltyFoot(side,counterDistance,boss.stepLeft,scale)
}
function penaltyFoot(side,distance,left,scale=1){
 const progress=1-left/distance
 const swing=Math.max(0,Math.min(1,2*progress-(side>0?1:0)))
 return {offset:distance*(progress-easeExit(swing))/scale,lift:6*Math.sin(Math.PI*swing)}
}
function bossContact(b){
 return b.chair?chairmanContact:b.rock||b.inferno?98:88
}
