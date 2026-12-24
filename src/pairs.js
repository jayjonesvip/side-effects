const pairGap=46
let partner=null,secondKO=null,survivor=false
function pairReplies(){
 return shuffled([true,true,false,false,Math.random()<.5])
}
function pairHunter(){
 const pool=foes.filter(row=>row[3]!==enemy)
 const id=pool[Math.floor(Math.random()*pool.length)][3]
 return {id,palette:pickHair(id),reply:hunterPlan[score].reply}
}
function drawPartner(a,id,palette,step,flinch=0){
 shadow(a)
 c.save()
 c.translate(a,321)
 c.rotate(.18*flinch)
 c.translate(-a,-321)
 sprite(cast[id].walk+step,a,321,true,1,palette,null,0,flinch)
 injector(a,step,-1,1,0,id)
 c.restore()
 if(flinch>.25){
  c.save();c.globalAlpha=flinch
  for(let i=-1;i<=1;i++)ribbon(gold,2,a+5+i*6,247,a+6+i*10,239+2*Math.abs(i))
  c.restore()
 }
}
function drawSurvivor(t){
 const reaction=easeExit((t-contact)/.13)*(1-easeExit((t-.47)/.25))
 const from=victim+pairGap
 const a=from+(x-from)*easeExit((t-contact)/.34)
 drawPartner(a,enemy,hair,0,Math.round(reaction*8)/8)
}
// The single-target effects use the struck hunter's sprite and palette.
// Scope them to the second target for one pass, leaving Jack and the HUD alone.
function withSecondHunter(paint){
 const first=victim,id=previous,palette=previousHair
 try{
  victim=secondKO.x;previous=secondKO.id;previousHair=secondKO.palette
  paint()
 }finally{
  victim=first;previous=id;previousHair=palette
 }
}
function prepareSecondHunter(){
 withSecondHunter(()=>{
  if(kind==='VENOM'||kind==='MICRO'){
   secondKO.tint=cellCanvas()
   if(kind==='VENOM')poisonEnemy(secondKO.tint)
   else brownEnemy(secondKO.tint)
  }
  bloodBurst(kind,victim,secondKO.delay)
  if(kind==='LASER'||kind==='SPEED')scatterHunter()
 })
}
function scatterHunter(){
 for(let i=0;i<90;i++){
  parts.push({hair:previousHair,face:cast[previous].head,head:i===0,chunk:i<7,
   x:victim+Math.random()*14-7,y:278+Math.random()*28,vx:Math.random()*215-75,
   vy:-Math.random()*206-10,s:5+Math.random()*6,color:['#960d2d','#c30c24','#ff283e','#6e0d27'][i%4],
   life:2.8,gore:true})
 }
}
function drawFatality(t,rear=false){
 const target=rear?secondKO:null
 if(kind==='METAL')metalImpact(t,rear)
 else if(kind==='BREATH')breathImpact(t)
 else if(kind==='MICRO')microwaveImpact(t,target?.tint)
 else if(kind==='SWARM')swarmImpact(t)
 else if(kind==='CLAW')clawAttack()
 else if(kind==='ACID')acidAttack()
 else if(kind==='SPIKE')spikeImpact(t,rear)
 else if(kind==='VENOM')venomStrike(t,victim,true,target?.tint)
 else if(kind==='SHADOW')shadowStrike(t,victim,true,rear)
 else if(kind==='VOID')blackHole(t,victim,true,rear)
 else{elementAttack(t,rear);remnants(t)}
 if(!['SWARM','VOID','VENOM','SHADOW'].includes(kind)){
  impactWave(victim,280,colors[kind],t-impactDelay(kind),kind==='METAL'?19:31)
  if(kind==='ICE')impactWave(victim,281,cyan,t-.83,48)
 }
}
function drawDoubleHit(t){
 const age=Math.max(0,t-secondKO.delay)
 withSecondHunter(()=>drawFatality(age,true))
}
