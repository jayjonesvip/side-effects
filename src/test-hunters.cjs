// Build first. Requires playwright-core and Chrome. Run with node src/test-hunters.cjs.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')

async function main(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:320,height:640},isMobile:true,hasTouch:true})
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0
   window.AudioContext=undefined
  })
  await page.goto(pathToFileURL(path.resolve(__dirname,'../play.html')).href)
  await page.waitForFunction(()=>loading.hidden,null,{polling:30,timeout:5000})
  let failures=0
  const runs=100,fixed=process.argv.includes('--fixed')
  for(let stage=0;stage<6;stage++){
   const result=await page.evaluate(simulate,{stage,runs,fixed})
   console.table(result.rows)
   if(result.sample)console.log(result.sample)
   failures+=result.failures
  }
  if(failures)throw Error(failures+' timing checks failed')
 }finally{await browser.close()}
}

function simulate({stage,runs,fixed}){
 let seed=7821+stage
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 showTutorial=false
 // Optional isolated loadouts. No game settings are changed outside this page.
 if(fixed)rollVial=()=>''
 const rows=[]
 let failures=0,sample
 const coverage={pairs:0,doubles:0,pickups:0,powerDowns:0}
 function verifyPlan(){
  if(tactic||partner||boss)throw Error('Expected plain opener')
  if(executiveFloor)return
  const count=kind=>hunterPlan.filter(spec=>spec?.kind===kind).length
  if(hunterPlan[stageGoal()-1]?.kind!=='preview')throw Error('Missing boss preview')
  if(stage===0&&(!hunterPlan[7]||!hunterPlan[11]||count('brace')!==2))throw Error('First street slots')
  if(stage===1){
   const shields=hunterPlan.filter(spec=>spec?.kind==='shield')
   if(shields.length!==10||shields.some((h,i)=>h.beat!==(i%2?.70:.50)))throw Error('Euclid alternation')
  }
  if(stage===2){
   const pairs=hunterPlan.filter(spec=>spec?.kind==='pair')
   if(pairs.length!==5||!pairs.some(p=>p.reply)||!pairs.some(p=>!p.reply))throw Error('Pair mix')
  }
  if(inside){
   if(count('feint')!==(labFloor?2:3)||count(labFloor?'elite':'brace')!==(labFloor?3:2))throw Error('Lab mix')
   let streak=0
   for(const spec of hunterPlan){
    streak=spec?streak+1:0
    if(streak>2)throw Error('More than two guards in a row')
   }
  }
 }
 function run(fps,move,delay,early,rate){
  inside=stage>=3;labFloor=stage===4?1:0;executiveFloor=stage===5
  street=Math.min(2,stage)
  exitTime=null;crossing=arrival=0;goonDown=false
  downAge=-1;spentPower=perkCard='';starting=false
  retryStage()
  verifyPlan()
  x=stage===0?194:inside?260:245
  power=move;uses=move?(fixed?100:4):0
  // Start with the chosen weapon, then play through actual drops and expiry.
  let next=rate?Math.random()/rate:0,frames=0,attempts=0,last=null
  let broken=0,shieldKOs=0
  for(let frame=0;frame<fps*200;frame++){
   if(state==='defeat')return false
   if(executiveFloor?state==='executive':!!boss){
    if(score!==stageGoal())throw Error('bad KO count '+score)
    if((stage===1||stage===2)&&(broken!==hunterPlan.filter(h=>h?.kind==='shield').length||shieldKOs!==broken))throw Error('Shield skipped an opening')
    return true
   }
   if(last!==hunterGuard){last=hunterGuard;attempts=0}
   let press=false
   if(rate){
    if(frame/fps>=next){press=true;next+=1/rate}
   }else if(hunterGuard&&attempts<early&&attackAvailable()&&hunterGuard.phase==='hold'&&hunterGuard.beat-hunterGuard.remaining>=.1){
    attempts++;press=true
   }else if(tapReady()){
    if(frames++>=delay*fps){press=true;frames=0}
   }else frames=0
   const recoil=blockStumble,age=recoil?.age
   if(recoil){
    if(!rate&&!early)throw Error('Stumble on a clean hit')
    if(attackAvailable()||meterCharge()!==0||cool!==rechargeDuration)throw Error('Stumble recharged early')
    if(early){
     const charges=uses
     start();release()
     if(blockStumble!==recoil||age!==recoil.age||uses!==charges||approach)throw Error('Tap changed stumble')
    }
   }
   const before=score,wasPickup=pickup,wasDown=downAge
   const priorTactic=tactic,closed=hunterBlocksTap()
   if(press){start();release()}
   update(1/fps)
   if(recoil&&state==='run'&&!!blockStumble!==(age+1/fps<.35-1e-8))throw Error('Wrong stumble duration')
   if(priorTactic==='shield'){
    if(score!==before)throw Error('Shield hit awarded a KO')
    if(tactic==='disarmed'){
     if(closed||!guardHit||guardHit.blocked||!hunterClosed())throw Error('Invalid shield break')
     broken++
    }
   }
   if(priorTactic==='disarmed'&&score!==before){
    if(closed||score!==before+1)throw Error('Invalid shield KO')
    shieldKOs++
   }
   if(score-before===2)coverage.doubles++
   if(score-before===1&&survivor)coverage.pairs++
   if(!wasPickup&&pickup)coverage.pickups++
   if(wasDown<0&&downAge>=0)coverage.powerDowns++
  }
  throw Error('Stuck '+[stage,state,score,tactic,hunterGuard?.phase,boss?.phase,x,cool,power,spentPower])
 }
 for(const fps of [30,60])for(const move of ['','LASER']){
  const row={stage:stage+1,fps,start:move||'fist'}
  for(const [mode,delay,early,rate] of [['fast',.25,0,0],['normal',.35,0,0],['early',.35,1,0],['twice',.30,2,0],['mash3',0,0,3],['mash5',0,0,5]]){
   let wins=0
   for(let i=0;i<runs;i++){
    if(run(fps,move,delay,early,rate))wins++
    else if(!rate&&!sample)sample={mode,fps,move,score,tactic,phase:hunterGuard?.phase,x,cool,power,boss:boss?.name}
   }
   row[mode]=wins
   if(rate?wins>=runs*.1:wins!==runs)failures++
  }
  rows.push(row)
 }
 if(stage===2&&(!coverage.pairs||!coverage.doubles))throw Error('Missing pair coverage')
 if(!fixed&&stage!==5&&(!coverage.pickups||!coverage.powerDowns))throw Error('Missing vial coverage')
 return {rows,failures,sample}
}
main().catch(error=>{console.error(error);process.exitCode=1})
