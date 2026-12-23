const powerFile=document.querySelector('#powerFile')
const field=id=>powerFile.querySelector('#'+id)
const powerNotes={
 SPEED:'Dash through a nearby enemy. Wait until they’re close or you’ll spend a charge on an empty dash.',
 FIRE:'Launch a fireball that burns a hunter down to ash.',
 ICE:'Freeze your target solid, then shatter the ice.',
 LASER:'Cut through the target with a beam from Jack’s eyes.',
 SPIKE:'Grow a wooden spike from Jack’s arm and launch it across the street.',
 ACID:'Dissolve a nearby enemy in a pool of steaming green acid.',
 BREATH:'Strip an enemy down to the bones with a blast of wind.',
 VENOM:'Transform into a cobra and fire twin streams of venom.',
 MICRO:'Send a wave of heat through a nearby target until they’re cooked.',
 BOLT:'Fire a bolt of lightning from Jack’s fingertips.',
 METAL:'Turn Jack’s arm to steel and fire three spikes in a single attack.',
 CLAW:'Lunge forward and rake the target with three tiger claws.',
 SWARM:'Release a swarm of insects that devour the target from head to toe.',
 VOID:'Open a vortex in Jack’s mouth and pull the target in headfirst.',
 SHADOW:'Send Jack’s shadow along the ground to rise behind the target and tear them apart.'
}
const knownPowers=new Set()
const portraits=new Map()
let firstDiscovery=false
function readDiscoveries(){
 try{
  const keys=JSON.parse(localStorage.getItem('sideEffectsPowers')||'[]')
  if(Array.isArray(keys))for(const key of keys)if(Object.hasOwn(rarity,key))knownPowers.add(key)
 }catch{}
}
function discoverPower(key){
 readDiscoveries()
 firstDiscovery=!knownPowers.has(key)
 if(!firstDiscovery)return
 knownPowers.add(key)
 try{localStorage.setItem('sideEffectsPowers',JSON.stringify([...knownPowers]))}catch{}
}
// Reuse the powered hero renderer for portraits while the game is stopped.
function portrait(key){
 if(!portraits.has(key)){
  const tile=document.createElement('canvas')
  tile.width=240;tile.height=162
  c.save();c.setTransform(3,0,0,3,0,-699);c.clearRect(0,233,80,54)
  heroForm(12,34,key,0,0,true)
  c.restore()
  tile.getContext('2d').drawImage(canvas,0,0,240,162,0,0,240,162)
  portraits.set(key,tile.toDataURL())
 }
 const img=new Image()
 img.alt='';img.src=portraits.get(key)
 return img
}
function showPower(card,key,rank,weight){
 const details=field('powerDetail')
 field('powerList').hidden=true;details.hidden=false
 field('powerHeading').textContent=names[key]
 details.style.setProperty('--tier',tierColors[rank])
 details.style.setProperty('--glow',colors[key])
 field('powerTier').textContent=tierNames[rank]+'   '+'★'.repeat(rank)
 field('powerPortrait').replaceChildren(portrait(key))
 const stats=field('powerStats')
 stats.replaceChildren()
 const reach=range(key)
 for(const [value,title] of [[powerAttacks(key),'ATTACKS'],[Number(weight.toFixed(2))+'%','PER VIAL'],[reach===240?'FULL':reach===196?'LUNGE':'CLOSE','RANGE']]){
  const item=document.createElement('div'),num=document.createElement('strong')
  num.textContent=value;item.append(num,title);stats.append(item)
 }
 field('powerDescription').textContent=powerNotes[key]
 field('powerBack').onclick=()=>{
  details.hidden=true;field('powerList').hidden=false
  field('powerHeading').textContent='POWER COLLECTION'
  card.focus()
 }
 field('powerBack').focus();powerFile.scrollTop=0
}
function openPowers(){
 readDiscoveries()
 field('powerList').hidden=false;field('powerDetail').hidden=true
 field('powerHeading').textContent='POWER COLLECTION'
 field('powerTotal').textContent=knownPowers.size+' / '+rewards.length
 field('powerHint').textContent=knownPowers.size===rewards.length?'UNSTABLE MODE UNLOCKED':knownPowers.size?'Find all 15 to unlock Unstable':'Collect red vials to reveal powers'
 const bar=field('powerBar'),grid=field('powerGrid')
 bar.replaceChildren();grid.replaceChildren()
 rewards.forEach(([key,rank,weight],index)=>{
  const pip=document.createElement('i')
  if(index<knownPowers.size)pip.className='found'
  bar.append(pip)
  const card=document.createElement('button'),found=knownPowers.has(key)
  card.className='powerCard';card.disabled=!found
  card.style.setProperty('--tier',tierColors[rank])
  card.style.setProperty('--glow',colors[key])
  const title=document.createElement('b'),stars=document.createElement('span'),number=document.createElement('em')
  title.textContent=found?names[key]:'UNDISCOVERED'
  if(title.textContent.length>13)title.className='long'
  number.textContent=String(index+1).padStart(2,'0')
  stars.textContent='★'.repeat(rank)
  card.append(portrait(found?key:''),number,stars,title)
  card.onclick=()=>showPower(card,key,rank,weight)
  grid.append(card)
 })
 const launch=!caseFile.open&&knownPowers.size===rewards.length&&!unstable
 field('powerPlay').textContent=caseFile.open?'BACK TO JACK’S FILE':launch?'PLAY UNSTABLE':unstable?'BACK TO UNSTABLE':'PLAY STORY'
 field('powerPlay').onclick=()=>launch?location.href='play.html?mode=unstable':powerFile.close()
 powerFile.showModal();powerFile.scrollTop=0
}
function prepareCollection(){
 document.querySelector('#openPowers').onclick=openPowers
 field('closePowers').onclick=()=>powerFile.close()
 powerFile.oncancel=e=>{
  if(!field('powerDetail').hidden){e.preventDefault();field('powerBack').click()}
 }
 if(new URLSearchParams(location.search).has('collection')&&state==='ready')openPowers()
}
