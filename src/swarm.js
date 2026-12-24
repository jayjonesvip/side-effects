// Rusk's beetles orbit articulated anchors. Recoil throws them off the
// skeleton and the same insects settle back onto it as the punch ends.
function swarmBody(g,stride,recoil){
 const t=time,ash=boss.phase==='ash'?boss.age:0
 const spread=easeExit(ash/1.48),step=Math.sin(stride),bob=2*Math.cos(stride*2)
 const lean=recoil*13,top=-80+bob+recoil*5,black='#090818',shell='#302743'
 const curl=guardPose()
 const nests=[]
 function oval(x,y,w,h,color,a=0){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fill()
 }
 function plate(color,...p){
  g.fillStyle=color;g.beginPath();g.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  g.closePath();g.fill()
 }
 function segment(x,y,u,v,r){
  g.lineCap='round'
  for(const [d,w,color] of [[0,r,black],[-1,r*.72,shell],[-2,r*.48,'#171329']]){
   g.strokeStyle=color;g.lineWidth=w*2;g.beginPath();g.moveTo(x,y+d);g.lineTo(u,v+d);g.stroke()
  }
  for(let j=0;j<4;j++)nests.push([x+(u-x)*j/4,y+(v-y)*j/4,r])
 }
 g.save()
 function contract(){
  g.globalAlpha=(1-easeExit(ash/.53))*(1-curl)
  g.translate(0,-33*curl);g.scale(1-.6*curl,1-.6*curl)
 }
 const stepping=counterFoot(-1)
 if(!stepping)contract()
 for(const s of [-1,1]){
  const walk=counterFoot(s)
  // The swarm contracts towards its core. Keep the stepping legs on the floor.
  const foot=14*s+step*9*s+(walk?.offset??0),lift=walk?.lift??Math.max(0,s*Math.cos(stride))*7
  const knee=foot*.86-9,ky=-26-lift
  segment(10*s,-43+bob,knee,ky,10)
  segment(knee,ky,foot,-8-lift,7)
  oval(foot-4,-5-lift,13,5,black)
  plate('#765c48',foot-16,-3-lift,foot-7,-9-lift,foot-10,-4-lift)
 }
 if(stepping)contract()
 segment(1,-46+bob,lean,top+9,18)
 segment(lean-18,top,lean+20,top+1,15)
 for(const s of [-1,1]){
  const ax=lean+s*23,el=s*35-step*s*7,hand=el-11+recoil*13
  const ey=top+21+s*step*4,hy=ey+21+s*5
  segment(ax,top,el,ey,11)
  segment(el,ey,hand,hy,9)
  oval(hand,hy,10,9,black)
  for(let j=0;j<3;j++){
   const a=hand-9+j*6
   plate(black,a,hy-3,a+5,hy,a+3,hy+10,a-4,hy+14,a,hy+7)
   plate('#ffc53b',a+1,hy+6,a+2,hy+10,a-3,hy+13)
  }
 }
 g.save();g.translate(lean,top)
 // Remnants of the white coat, lanyard and cracked ID.
 plate('#89a4c4',13,-11,27,-11,36,1,31,0,32,9,24,2,15,8,10,31,5,22)
 plate('#f1fcff',14,-9,27,-10,32,-1,22,-4,18,3,8,18)
 plate('#bacfe6',-24,-12,-32,-5,-34,6,-29,2,-26,10,-19,-6)
 plate('#edb534',-18,6,-11,23,11,2,-11,19)
 plate('#e3feff',-15,20,-6,22,-8,29,-17,26)
 plate('#237899',-15,21,-12,22,-13,25,-16,24)
 g.restore();g.restore()
 if(curl){
  g.save();g.globalAlpha=curl
  oval(0,-32,32,31,black);oval(-4,-37,26,22,shell)
  for(let j=0;j<3;j++){
   g.strokeStyle=j===1?'#ffc230':'#906120';g.lineWidth=1.4
   g.beginPath();g.ellipse(0,-32,33,10,t*3+j*2,0,Math.PI*1.4);g.stroke()
  }
  g.restore()
 }
 for(let i=0;i<205;i++){
  const [a,b,r]=nests[i%nests.length],angle=i*17.73+t*(i%2?2:-2)
  const fly=i%8===0?9+7*Math.sin(i+t*5):0
  const d=r*(.3+(i*71%83)/99)+fly+recoil*(i%4?i%13:39)+spread*(29+i%54)
  const orbit=t*(2+i%4)+i*2.4,radius=Math.sqrt(i/205)*33+2*Math.sin(9*t+i)
  const u=(a+Math.cos(angle)*d)*(1-curl)+curl*radius*Math.cos(orbit)
  const v=(b+Math.sin(angle)*d-spread*65)*(1-curl)+curl*(-33+radius*Math.sin(orbit))
  const k=(1-easeExit((ash-.55-i%9*.06)/.65))*(1.3+i%4*.31)
  if(!k)continue
  if(fly||ash||recoil>.3){
   const w=k*(1.2+.6*Math.sin(t*69+i))
   oval(u-k,v-k,w,k*.61,'#ffefbbbc',.56)
   oval(u+k,v-k,w,k*.61,'#e0ecffad',-.56)
  }
  oval(u,v,k*1.38,k,black,angle)
  oval(u-.6,v-.53,k*.88,k*.37,i%5?'#4f415c':'#ec9f19',angle)
  if(i%3===0)oval(u-k*.7,v,.55,.55,'#fff177')
 }
 g.save();g.globalAlpha=(1-curl)*(1-easeExit(ash/.69));g.translate(0,57*curl)
 g.translate(lean-10,top-11);g.rotate(.09-recoil*.43)
 oval(0,0,18,18,black)
 plate(shell,-16,-7,-11,-16,1,-19,14,-13,17,-6,9,-10,0,-6,-6,-12)
 for(const s of [-1,1]){
  g.save();g.scale(s,1)
  plate(black,6,-13,10,-25,22,-29,13,-23,10,-12)
  oval(21,-29,2,2,'#ffbc22')
  plate('#735660',6,7,15,5,12,17,3,22,8,14)
  plate('#ffe8ab',10,12,12,16,3,22)
  g.shadowColor='#ff8b00';g.shadowBlur=17
  oval(8,-2,7,4.7,'#ffb000',-.53)
  g.shadowBlur=0
  oval(7,-2,5,3,'#fff977',-.53)
  oval(9,-4,2,1.5,'#fff',-.53)
  for(let j=0;j<3;j++)oval(4+j*4,5-j,1.2,1.2,'#ffbb00')
  g.restore()
 }
 g.restore()
}

function swarmFatality(t){
 const edge=241+86*easeExit((t-.37)/.86),a=50+Math.sin(t*79)*1.3*(t<1.2)
 shadow(50);shadow(110);drawBrute(110,0,.38*Math.sin(Math.min(1,t/.7)*Math.PI))
 blob(50,321,30*easeExit(t/1.5),4,'#8d0927')
 c.save();c.beginPath();c.rect(16,edge,68,329-edge);c.clip()
 sprite(12,a,321);c.restore()
 c.save();c.beginPath();c.rect(12,230,76,edge-230);c.clip()
 c.translate(a,321);c.lineCap='round'
 if(t<1.87)bones()
 else crumble(t-1.87)
 c.restore()
 for(let i=0;i<118;i++){
  const age=t-i%23*.013
  if(age<0||age>1.62)continue
  const u=easeExit(age/.32)-easeExit((age-1.06)/.56)
  const v=age*21+i*17
  const px=107-57*u+Math.cos(v)*(9+i%15),py=258+(edge-270)*u+Math.sin(v)*13
  drawBug(px,py,1+i%4*.28,t,i)
  if(u>.8&&i%3===0)ribbon(i%2?'#a00929':'#f63249',1.6,px,py,px-5,py+6)
 }
}
