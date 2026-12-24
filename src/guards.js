// KOs before each solo encounter, ordered by lid, sign and crate.
const shieldSlots=[[],[2,7,12],[4,8,13]]
function shieldType(index=street,kos=score){
 return shieldSlots[index].indexOf(kos)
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

// Commit the outcome at the tap, before Jack closes the gap.
function guardUp(){
 return boss.phase==='walk'&&boss.braceLeft>0
}
// Fold during recoil, stay tucked through recovery, then spring out.
function guardPose(){
 if(!boss||finishing())return 0
 if(boss.phase==='strike'){
  if(boss.blocked)return 1-easeExit((boss.age-contact)/.35)
  return boss.hp>0?easeExit((boss.age-.36)/.30):0
 }
 if(guardUp())return 1
 if(boss.phase==='walk'&&boss.launch)return 1-easeExit((boss.age+(approach?.age||0))/.14)
 return 0
}
function bossContact(b){
 return b.chair?chairmanContact:b.rock||b.inferno?98:88
}
function guardBeat(b){
 return (b.goon?.24:b.swarm?.36:b.rock?.39:b.chair?.32:b.inferno?.28:.34)-(b.rage?.04:0)
}
