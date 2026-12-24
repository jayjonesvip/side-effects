// Run after node src/build.cjs with playwright-core and Chrome installed.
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
  const rows=await page.evaluate(simulate)
  console.table(rows)
 }finally{await browser.close()}
}

function simulate(){
 function check(ok,message){if(!ok)throw Error(message)}
 function setup(i,move){
  state='run';boss=null;exitTime=null
  inside=i>=3;executiveFloor=i>=5;labFloor=i===4?1:0;street=Math.min(2,i)
  score=executiveFloor?goonCount-1:stageGoal()
  kind=drop=spentPower=perkCard=''
  guardHit=approach=null
  fin=pickup=cool=freeze=fx=followOffset=0
  if(i===6){outcome=1;startChairman()}else meetBoss()
  x=boss.chair?chairmanStart:175
  power=move;uses=move?4:0
  bossPhase('walk')
 }
 // The opener is free. Take two blocks on every subsequent guard.
 function recoverTwice(i,fps,move){
  setup(i,move)
  const tag=[boss.name,fps,move].join(' ')
  let blocks=0,ready=0,elapsed=0
  for(let frame=0;frame<fps*60;frame++){
   check(state==='run',tag+' two blocks lost')
   if(!boss.hp){
    check(blocks===2*(boss.maxHp-1),tag+' missing blocks')
    return
   }
   const damage=boss.maxHp-boss.hp
   if(blockStumble){
    check(blockStumble.age<.35&&meterCharge()===0&&cool===rechargeDuration,tag+' charge leaked')
    const before=[blockStumble.age,x,uses,cool,boss.hp,boss.phase,boss.cadence].join()
    start();release()
    check(!approach&&before===[blockStumble.age,x,uses,cool,boss.hp,boss.phase,boss.cadence].join(),tag+' tap changed recoil')
   }else if(attackAvailable()&&guardUp()&&blocks<damage*2&&boss.beat-boss.remaining>=.10){
    start();release()
   }else if(tapReady()){
    if(ready++>=fps*.30){start();release();ready=0}
   }else ready=0
   const previous=blockStumble
   update(1/fps)
   if(!previous&&blockStumble){
    check(blocks<damage*2&&boss.cadence==='step',tag+' unexpected stumble')
    elapsed=0;blocks++
   }
   if(previous){
    elapsed+=1/fps
    check(!!blockStumble===(elapsed<.35-1e-8),tag+' wrong duration')
    if(!blockStumble)check(Math.abs(meterCharge()*rechargeDuration-(elapsed-.35))<1e-7,tag+' recharge restart')
   }
  }
  throw Error(tag+' two blocks timeout')
 }
 function slowTaps(i){
  // Seeded random phase and independent uniform +/-15% interval jitter.
  let seed=20261222,wins=0
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(let run=0;run<400;run++){
   setup(i,'')
   let next=random()*.5
   for(let frame=0;state==='run'&&boss.hp&&frame<60*55;frame++){
    if(frame/60>=next){
     start();release()
     next+=.5*(.85+.30*random())
    }
    update(1/60)
   }
   check(!boss.hp||state==='defeat',boss.name+' slow tap timeout')
   if(!boss.hp)wins++
  }
  return wins
 }
 function fight(i,fps,move,mode,at){
  setup(i,move)
  const tag=[boss.name,fps,move||'fist',mode,at].join(' ')
  let elapsed=0,skip=false,blocked=false,stepX=null,stepped=false
  let folding=false,partial=false,lifted=0
  for(let frame=0;frame<fps*55;frame++){
   if(state!=='run'||!boss.hp){
    check(mode==='mash'?state==='defeat':!boss.hp,tag)
    if(mode==='block')check(blocked&&stepped&&stepX===null&&lifted===3,tag+' step')
    if(mode==='miss')check(skip&&partial&&!folding,tag+' miss')
    return
   }
   const hit=boss.maxHp-boss.hp
   const cadence=boss.phase==='walk'?boss.cadence:''
   if(cadence==='step'&&stepX===null)stepX=x
   if(stepX!==null&&cadence==='guard'){
    check(Math.abs(stepX-x-20)<1e-6,tag+' penalty')
    stepX=null;stepped=true
   }
   let press=mode==='mash'&&frame%(fps/5)===0
   if(mode!=='mash'){
    if(mode==='block'&&hit===at&&!blocked&&cadence==='guard'&&boss.beat-boss.remaining>=.1){
     press=true;blocked=true
    }
    const skipOpening=mode==='miss'&&hit===at&&!skip
    if(!tapReady()||skipOpening)elapsed=0
    else if(elapsed++>=.25*fps)press=true
   }
   if(press){start();release()}
   if(mode==='clean')check(!blockStumble,tag+' clean stumble')
   const pose=guardPose()
   if(blocked&&!stepped)check(pose>=.70,tag+' exposed after block '+pose)
   if(folding){
    if(pose>0&&pose<1)partial=true
    if(pose===1){check(partial,tag+' instant tuck');folding=false}
   }
   if(cadence==='step'){
    for(const side of [-1,1]){
     const scale=boss.chair?chairmanScale:boss.cryo||boss.inferno?1.14:1
     const foot=counterFoot(side,scale)
     if(foot.lift>.01)lifted|=side<0?1:2
     else check(Math.abs(x+foot.offset*scale-(stepX-(side<0&&boss.stepLeft<10?20:0)))<1e-6,tag+' sliding foot')
    }
   }
   const before=x
   update(1/fps)
   if(mode==='miss'&&hit===at&&cadence==='open'&&boss.phase==='walk'&&boss.cadence==='guard'){
    check(boss.beat===.35,tag+' repeat')
    check(pose<1&&guardPose()<1&&!tapReady()&&blocksTap(),tag+' fold start')
    folding=true;skip=true
   }
   if(cadence==='guard'&&!approach&&boss.phase==='walk'&&boss.cadence==='guard')check(x===before,tag+' guard drift')
  }
  throw Error('Timeout '+tag)
 }
 let previous=Infinity
 const rows=[]
 for(const i of [0,1,2,3,4,6,5]){
  setup(i,'')
  const hp=boss.hp,row={boss:boss.name,window:rhythm(boss).window,clean:0,miss:0,block:0,twice:0,mashLoss:0}
  boss.cadence='guard'
  boss.remaining=.08
  check(!blocksTap()&&!tapReady(),boss.name+' silent grace')
  boss.remaining=.081
  check(blocksTap(),boss.name+' grace limit')
  if(!boss.goon){
   check(row.window<previous,boss.name+' window progression')
   previous=row.window
  }
  for(const fps of [30,60])for(const move of ['','LASER']){
   recoverTwice(i,fps,move);row.twice++
   fight(i,fps,move,'clean');row.clean++
   fight(i,fps,move,'mash');row.mashLoss++
   for(let hit=1;hit<hp;hit++){
    fight(i,fps,move,'miss',hit);row.miss++
    fight(i,fps,move,'block',hit);row.block++
   }
  }
  if(i===0||i===5){
   const wins=slowTaps(i)
   check(wins<(i===0?40:100),row.boss+' slow tap wins '+wins+'/400')
   row.slowWins=wins+'/400'
  }
  rows.push(row)
 }
 return rows
}
main().catch(error=>{console.error(error);process.exitCode=1})
