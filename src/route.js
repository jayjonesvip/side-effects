// Street checkpoints share the campaign's revival inventory.
let street=0,crossing=0
const streetKey=()=> 'meridianStreetBest'+street
const streets=[
 {label:'E. 105TH ST',name:'Freezer Freddy',subject:'01   FREDDY KLINE',formula:'S9 CRYO',cryo:true,fluid:'#31cdff',glow:'#afffff',hp:3,body:streetBody,
  line:['Lady should’ve','stopped the car.'],reply:['You should’ve','let her go.']},
 {label:'EUCLID AVE',name:'Dragon Dan',subject:'02   DAN RUSSO',formula:'S9 INFERNO',inferno:true,fluid:'#ff6016',glow:'#ffce50',hp:4,body:streetBody,
  line:['You killed','Freddy.'],reply:['You’re next.']},
 {label:'E. 9TH ST',name:'Boneback',subject:'03   WADE HELLER',formula:'S9 BRUTE',hp:5,
  line:['It was supposed','to be a carjacking.'],reply:['Tell that to','my wife.']}
]
function nextStreet(){
 street++
 crossing=2.1
 boss=null;exitTime=null;score=scroll=routeProgress=best=0
 try{best=Math.min(hqThreshold,+localStorage[streetKey()]||0)}catch{}
 enemy=rollEnemy();hair=pickHair(enemy);x=245;foeStride=0
 parts=[];pools=[];streaks=[];kind=tactic='';held=false;charge=cool=0
 planStreet();planOpponent()
 sound(340,680,.52,'triangle')
}
function advanceCrossing(dt){
 crossing=Math.max(0,crossing-dt)
 heroStride=(heroStride+dt*9)%12
 scroll+=dt*31
}
function drawCrossing(){
 btn.hidden=fileButton.hidden=true
 city();shadow(50);heroForm(walkStep(heroStride),50)
 rect(0,0,240,42,ink);rect(0,347,240,133,ink)
 rect(14,84,212,75,ink);rect(14,84,212,3,cyan)
 hudLabel('CHECKPOINT   /   STREET 0'+(street+1),120,106,11,cyan,190)
 hudLabel(streets[street].label,120,133,24,white,192)
 hudLabel('15 HUNTERS   +   '+streets[street].name.toUpperCase(),120,150,10,gold,191)
 rect(0,0,240,480,'rgba(8,7,23,'+Math.max(0,1-(2.1-crossing)*3)+')')
}
function streetTag(){
 rect(61,39,86,16,ink)
 hudLabel('0'+(street+1)+'  /  '+streets[street].label,104,50,9,white,79)
}
const bossTalkTime=2.65,replyBeat=1.4
const bossExchanges={
 swarm:{line:['They volunteered.'],reply:['My family','didn’t.']},
 rock:{subject:'DR. GRAHAM HOLT',line:['I can rebuild','any bone.'],reply:['Start with','your jaw.']},
 goon:{subject:'EXECUTIVE SECURITY',line:['Private floor,','Mercer.'],reply:['I’m here','for Voss.']},
 chair:{subject:'CONRAD VOSS',line:['I gave you','a choice.'],reply:['You never','gave her one.']}
}
function bossCaption(){
 const slide=easeExit((entranceWalk-boss.enter)/.22)*easeExit(boss.dialogue/.14)
 if(!slide)return
 c.save()
 c.translate(10-156*(1-slide),44)
 c.rotate(-.022)
 const name=boss.name.toUpperCase()
 c.font='italic 900 15px Arial, sans-serif'
 const width=Math.min(145,Math.max(boss.goon?130:110,Math.ceil(c.measureText(name).width)+18))
 rect(2,3,width+2,43,ink)
 rect(-1,-1,width+2,43,ink)
 const yellow=c.createLinearGradient(0,0,0,41)
 yellow.addColorStop(0,'#ffed50');yellow.addColorStop(1,'#ffca13')
 c.fillStyle=yellow;c.fillRect(1,1,width-2,39)
 c.fillStyle='#a3490b55'
 for(let j=0;j<6;j++)for(let i=j;i<6;i++)c.fillRect(width-4-i*3,3+j*3,1,1)
 c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle=ink
 c.fillText(name,7,34,width-15)
 c.font='italic 900 9px Arial, sans-serif'
 c.fillText(boss.subject.replace(/^(\d+) +/,'$1 • '),8,14,width-20)
 c.restore()
}
function bossDialogue(){
 const elapsed=bossTalkTime-boss.dialogue
 speechBalloon(boss.line,elapsed,false)
 if(elapsed>=replyBeat)speechBalloon(boss.reply,elapsed-replyBeat,true)
}
function speechBalloon(lines,age,jack){
 const u=Math.min(1,age/.16),pop=1-.28*(1-u)**3+.055*Math.sin(Math.PI*u)
 const w=jack?60:75,h=lines.length===1?21:29
 const cx=jack?71:154,cy=jack?190:126
 c.save()
 c.translate(cx,cy)
 c.scale(jack?-pop:pop,pop)
 // Mirror only the ink contour so each tail points toward its speaker.
 c.beginPath()
 c.moveTo(.48*w,.89*h)
 c.quadraticCurveTo(.46*w,h+12,18,238-cy)
 c.quadraticCurveTo(.20*w,h+12,.19*w,h)
 c.bezierCurveTo(-.51*w,1.08*h,-w,.78*h,-w,0)
 c.bezierCurveTo(-w,-.75*h,-.55*w,-h,0,-h)
 c.bezierCurveTo(.66*w,-h,w,-.69*h,w,0)
 c.quadraticCurveTo(w,.65*h,.48*w,.89*h)
 c.closePath()
 c.lineJoin='round';c.lineWidth=2.2;c.strokeStyle=ink
 c.fillStyle='#fff6db';c.shadowColor='#100c21aa';c.shadowOffsetY=4
 c.fill();c.shadowColor='transparent';c.stroke()
 if(jack)c.scale(-1,1)
 c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
 c.font='italic 900 12px Arial, sans-serif'
 lines.forEach((s,i)=>c.fillText(s.toUpperCase(),0,(i-(lines.length-1)/2)*14+1,2*w-20))
 c.restore()
}
// Local figure primitives shared by the human and mutated subjects.
function streetBody(g,stride,recoil){
 drawSubject(g,stride,recoil,true)
}
function streetSuspect(step){
 paintBrute(step*Math.PI/6,0,1,drawSubject)
}
function drawSubject(g,stride,recoil,mutant){
 const ice=boss.cryo,edge='#100f24',skin=ice?'#ffc190':'#d98656',shadow=ice?'#bc6657':'#873938'
 const light=ice?'#d4ffff':'#fff085',mid=ice?'#54ddff':'#ff7a17',dark=ice?'#2574bc':'#b32112'
 const glaze=bossLight(g,-6,-49,32,ice?'#bafaff':'#ffa12c',ice?'#408acb':'#c13923',ice?'#163b79':'#66182c')
 const coat=ice?'#283d63':'#282338',trim=ice?'#567a9e':'#695169'
 const curl=mutant?guardPose():0
 const fatal=mutant&&finishing()
 const brace=fatal?easeExit(koTime/.27):0
 const swing=Math.sin(stride),bob=swing*swing*2,breath=Math.sin((finishing()?koTime:time)*4)
 const path=(col,d,w=1.4)=>{const p=new Path2D(d);g.fillStyle=col;g.fill(p);if(w){g.strokeStyle=edge;g.lineWidth=w;g.stroke(p)}}
 const line=(col,w,...a)=>{g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 const oval=(col,x,y,w,h,s=1.2)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=col;g.fill();if(s){g.strokeStyle=edge;g.lineWidth=s;g.stroke()}}
 const limb=(col,w,...a)=>{line(edge,w+3,...a);line(col,w,...a)}
 g.save();g.lineJoin=g.lineCap='round'
 if(mutant)g.scale(1.14,1.19)
 if(mutant&&!ice){
  const tip=-22+6*Math.sin((finishing()?koTime:time)*5)
  limb('#862039',8,6,-27,26,-11,45,-10,57,tip)
  line('#ff8033',2,12,-21,26,-8,43,-7,56,tip+1)
  for(let i=0;i<5;i++){
   g.save();g.translate(17+i*8,-21+Math.sin(i*.71)*6)
   path(mid,'M-3 1 L3 -7 L3 1Z',1);g.restore()
  }
 }
 for(const side of [1,-1]){
  const step=counterFoot(side,1.14)
  const f=side*(7+8*swing+brace*4+5*(step?1:curl))+(step?.offset??0)
  const lift=step?.lift??Math.max(0,side*Math.cos(stride))*5*Math.abs(swing)
  const k=f*.55-4-6*recoil-7*curl
  limb(side>0?'#202237':'#374469',10,side*4,-26-bob+10*curl,k,-16-lift,f,-5-lift)
  line('#62759a',1.5,k-3,-17-lift,f-3,-7-lift)
  line('#12172f',1.6,k-3,-13-lift,k+3,-15-lift,k+4,-18-lift)
  line('#586888',1.3,k-3,-18-lift,k+1,-17-lift)
  line('#1e1e38',2,k+3,-11-lift,f+3,-6-lift)
  g.save();g.translate(f,-lift)
  path('#222035','M-6 -8 L4 -8 L6 0 H-12 Q-14 -5 -6 -6 Z')
  path('#49425a','M-6 -7 H2 L0 -5 L-9 -4 Z',0)
  line('#c39a87',1.2,-11,-2,4,-2);line('#997779',.8,-5,-7,-2,-6)
  g.restore()
 }
 g.translate(5*curl,-25+11*curl);g.rotate(recoil*.32-.32*curl);g.translate(3*recoil,25-bob+breath*.7+4*recoil)
 function fist(x,y){
  g.save();g.translate(x,y)
  if(mutant&&ice){
   path('#2268b1','M-14 -7 L-8 -13 L-2 -10 L6 -15 L6 -9 L14 -11 L11 -3 L13 6 L6 12 L-10 10 L-15 3 Z',2)
   path('#72ecff','M-14 -6 L-8 -12 L1 -8 L8 -9 L4 3 L-7 8 L-14 2 Z',0)
   for(let i=0;i<3;i++){
    g.save();g.translate(i*5-10,i-5);path('#b8ffff','M-3 3 L-2 -5 L2 -4 L2 2 L0 5 Z',.75);g.restore()
   }
   path('#42a1e2','M-12 0 L-8 2 L-4 0 L1 2 L-6 7 Z M5 -5 L10 -8 L6 3 Z',0)
   path('#87edff','M-12 3 L-5 3 L0 0 L2 3 L-4 8 L-10 8 Z',1)
   line('#f3ffff',1.1,-10,4,-5,4,-1,2)
   for(let j=0;j<3;j++)line('#fffeff',1,-12+5*j,-8+j,-10+5*j,-9+j)
   path('#e0ffff','M-11 5 L0 3 L-3 7 L-7 12 Z M4 4 L12 -4 L8 6 L3 9 Z',0)
  }else{
   path(mutant?'#ae3025':skin,'M-7 -4 Q-2 -8 4 -5 L7 0 L4 6 L-4 6 L-7 3 Z')
   for(let i=-1;i<=1;i++){
    const k=i*3
    line(edge,3.4,-2,k,-6,k+1)
    line(mutant?'#ec6622':shadow,2,-2,k,-6,k+1)
    if(mutant)path('#ffe9ac','M-6 '+k+' l-5 4 l5 -1 Z',.65)
   }
   line(mutant?'#ffb639':skin,1.5,-4,-4,0,-5,3,-3)
  }
  g.restore()
 }
 const arm=mutant?(ice?dark:'#8e2530'):ice?coat:skin
 const farX=-22+brace*12+recoil*7-3*curl,farY=-39+swing*4+brace*8-6*recoil-13*curl
 limb(arm,10,-8,-43,-17-6*curl,-32-3*curl,farX,farY)
 fist(farX,farY)
 path(mutant?glaze:coat,'M-14 -46 Q-10 -56 7 -52 Q20 -51 15 -37 L12 -22 L-10 -22 Z',2)
 if(mutant){
  for(let j=0;j<3;j++){
   g.save();g.translate(-4,-45+j*7)
   path(mid,'M-8 -4 L4 -3 L8 -6 L4 1 L-2 4 L-7 2 Z',1)
   line(light,1,-6,-2,1,0,5,-2);g.restore()
  }
  for(let i=0;i<3;i++){
   g.save();g.translate(10+i*3,-48+i*5)
   path(mid,'M-4 1 L8 -12 L6 3 Z');line(light,1,0,-1,6,-9);g.restore()
  }
 }else{
  for(let j=0;j<4;j++)line(trim,1.5,-11,-46+j*6,2,-43+j*6,12,-46+j*6)
  line(edge,2,-4,-49,-4,-24)
 }
 if(ice){
  line('#ffc039',2.2,-11,-48,-5,-40,7,-49)
  for(let k=-2;k<=2;k++)oval('#fff0bc',-4+k*3,-40-Math.abs(k)*2,.7,.8,0)
 }
 g.save();g.translate(-5+2*curl,-58+breath*.5+6*curl);g.rotate(.21*recoil-.43*curl)
 if(mutant&&!ice){
  path('#952031','M-15 -3 L-10 -12 L1 -12 L16 -22 L11 -9 L21 -10 L12 0 L9 10 L-10 13 L-23 9 L-20 5 L-25 3 L-23 -3 Z',2)
  path('#fa6030','M-23 -2 L-14 -4 L-9 -10 L1 -8 L-1 -4 L-13 2 L-23 2 Z',0)
  path('#ffe190','M0 -9 L15 -21 L8 -9 Z M7 -5 L19 -9 L11 -1 Z')
  path(edge,'M-24 3 L-4 1 L-10 9 L-22 8 Z',0)
  for(let j=0;j<4;j++)line(white,1.5,-19+j*3,3,-18+j*3,5)
  path('#591731','M-12 -7 L-2 -10 L3 -9 L-5 -4 L-12 -4 Z M8 -8 L15 -8 L7 -3 L12 -3 L4 5 L0 4 Z',0)
  path('#ff9a37','M-23 -2 L-15 -3 L-12 -5 L-7 -4 L-16 -1 Z M2 -4 L10 -8 L6 -3 L0 0 Z',0)
  line('#ffcf67',1,-9,-11,-1,-12,5,-14)
  line(light,2.8,-12,-6,-5,-5);line(edge,1.4,-9,-7,-9,-5)
  for(let k=0;k<3;k++)line('#ff6026',1,3+k*2,2+k,6+k*2,k)
  const gape=finishing()?easeExit((koTime-.26)/.26)*(1-easeExit((koTime-1.48)/.25)):0
  if(gape){
   g.save();g.translate(-4,2);g.rotate(-gape*.49)
   path('#93202b','M-1 0 L-19 5 L-15 10 L-5 9 L3 2 Z')
   line('#ffbf47',2,-17,5,-6,4,-2,1)
   for(let j=0;j<3;j++)line(white,1.4,-14+j*4,5,-15+j*4,3)
   g.restore()
   oval('#ffb02c',-9,5,gape*5,gape*3,0)
  }else line('#ff8f39',2,-18,10,-9,10,0,4)
  oval('#ffec70',-21,0,1.3,1,0)
  path('#57162c','M-5 -2 L1 -4 L-2 1 L4 -1 L-4 6 Z',0)
  path('#ffbb47','M-5 -2 L0 -4 L-3 -1 Z M-2 1 L3 -1 L-3 3 Z',0)
  if(recoil>.25){
   line(edge,3,-12,-6,-5,-5)
   line(light,1,-12,-6,-8,-5,-3,-7)
   path('#ff5740','M-18 7 L-7 5 L-12 9 Z',0)
  }
 }else{
  path(mutant?'#83dbfa':skin,'M-12 -3 Q-13 -15 1 -14 Q14 -14 12 1 L8 9 L-3 12 L-13 9 L-12 4 L-16 2 Z',1.8)
  path(mutant?dark:shadow,'M-13 5 L-5 8 L5 3 L9 -4 L9 6 L-3 11 L-12 9 Z',0)
  if(!ice){
   path('#302032','M-14 -10 Q-2 -20 11 -14 Q16 -11 14 -4 L23 9 L12 6 L16 13 L6 7 L4 -6 Z')
   line('#976053',1.5,-8,-11,4,-13,11,-10)
   path('#351e2a','M-13 6 L-8 4 L-4 6 L5 1 L1 10 L-9 13 L-13 10 Z',0)
   line('#2f1b30',1.4,5,7,9,12,6,13,12,16)
  }else if(mutant){
   path(mid,'M-12 -7 L-12 -17 L-5 -13 L0 -23 L5 -13 L14 -19 L10 -3 L6 -8 Z')
   line(light,1.6,-4,-12,0,-20,2,-12)
   path(light,'M-13 8 L-8 15 L-6 11 L-3 17 L1 7 Z',1)
  }else{
   line('#ffe7c8',1.5,-10,-9,-5,-12,1,-12)
   for(let k=0;k<3;k++)line('#344061',1,5+4*Math.sin(k),10-4*Math.cos(k),5-4*Math.sin(k),10+4*Math.cos(k))
  }
  line(edge,3,-12,-4,-7,-2,0,-5);line(mutant?white:'#fffada',1.7,-11,-1,-5,-1)
  if(!mutant)line(edge,1.8,-10,-1,-10,0)
  else{
   line('#f3ffff',2,-11,-1,-5,-1)
   line('#1a6393',1,0,-4,-2,1,1,3,-3,6)
   line('#e0ffff',1,3,-6,2,-1,6,1)
   line('#3f6eb3',1.5,-15,2,-10,3)
  }
  path(mutant?'#3da5da':shadow,'M-4 0 L5 -3 L1 3 L-6 4 Z',0)
  line(mutant?'#deffff':'#ffd495',1,-6,2,0,1,3,-1)
  line(edge,1.8,-13,6,-6,5,-3,6)
  if(recoil>.25){
   line(edge,3,-12,-1,-5,-1)
   line(light,1,-13,-2,-9,-1,-4,-3)
   path(white,'M-13 6 L-5 5 L-6 8 L-12 8 Z',1)
  }
 }
 g.restore()
 const finishingNow=fatal
 const hit=finishingNow&&ice?easeExit((koTime-1.06)/.22)*(1-easeExit((koTime-1.46)/.42)):0
 const wind=finishingNow&&ice?easeExit((koTime-.53)/.48)*(1-hit):0
 const reach=finishingNow&&!ice?danGrip(koTime):0
 const fx=-7-4*swing+22*wind-26*hit-26*reach+7*recoil-(ice?8:13)*curl,fy=-34+3*swing+6*wind-5*hit-10*reach-6*recoil-19*curl
 // Rotate the shoulder into the strike. Bend the elbow below the wrist
 // using the projected lengths of the upper arm and forearm.
 const extension=hit+reach,sx=10-extension*7-5*curl,sy=-44+wind*3+2*curl
 const dx=fx-sx,dy=fy-sy,d=Math.hypot(dx,dy)
 const bend=Math.sqrt(Math.max(0,(14+extension*4.3)**2-d*d/4))
 const elbow=(sx+fx)*.5+dy/d*bend,ey=(sy+fy)*.5-dx/d*bend
 if(mutant){
  function muscle(ax,ay,bx,by,r){
   const len=Math.hypot(bx-ax,by-ay)
   g.save();g.translate(ax,ay);g.rotate(Math.atan2(by-ay,bx-ax));g.scale(len/16,r/7)
   const shade=bossLight(g,7,3,12,ice?'#79eaff':'#f47530',ice?'#357bc0':'#b63520',ice?'#132d67':'#5e1732')
   path(shade,'M-4 -3 Q0 -9 9 -6 L17 -4 Q22 1 16 5 L6 7 Q-4 7 -4 -3 Z',1.35)
   path(ice?'#15457d':'#7d1c27','M1 -4 L13 -4 L16 -1 L6 -2 Z',0)
   path(ice?'#70d7ff':'#ff843a','M1 4 L7 1 L15 2 L7 5 Z',0)
   line(ice?'#b3ffff':'#ffc473',1,1,5,7,5,13,3)
   line(ice?'#205288':'#861f24',1,9,-4,13,-2,16,-2)
   g.restore()
  }
  muscle(sx,sy,elbow,ey,7.4)
  muscle(elbow,ey,fx,fy,6.5)
 }else limb(arm,11,sx,sy,elbow,ey,fx,fy)
 if(mutant){
  for(let k=0;k<4;k++){
   let u=(k+.5)/4,ax=elbow+u*(fx-elbow),ay=ey+u*(fy-ey)

   line(ice?'#135497':'#7b202c',1.5,ax+1,ay-4,ax-1,ay,ax+1,ay+4)
   line(light,.85,ax+2,ay-4,ax,ay-1)
  }
  if(!ice){
   path('#9c2426','M5 -42 Q1 -48 8 -54 L18 -53 L23 -43 L16 -40 Z')
   line('#ff973a',1.7,6,-49,10,-52,17,-51)
   for(let j=0;j<3;j++)line('#ec5225',1.4,8+j*4,-47,11+j*4,-45)
  }
 }
 if(!ice&&!mutant)line('#391c32',2,9,-43,14,-41,10,-38,15,-36)
 fist(fx,fy)
 g.restore()
}
function frostBurst(a,y,t,blood){
 for(let j=0;j<72;j++){
  const u=j*2.4,s=2+j%5,px=a+Math.cos(u)*(13+t*(40+j%9*9)),py=y+(j%8-4)*7-t*(45+j%13*11)+t*t*161
  if(py>322)continue
  c.save();c.translate(px,py);c.rotate(u+t*(j%9-4)*3)
  shape(blood&&j%3===0?'#dd1936':j%2?'#69dfff':'#2f7bd1',-s,0,s,-s,2,s)
  ribbon(blood&&j%3===0?'#ff5d61':white,1,-s,0,s,-s);c.restore()
 }
}
function shatterFreddy(t){
 if(t<.5){
  drawBrute(x+Math.sin(76*t)*1.2,0,0)
  for(let j=0;j<t*18;j++){
   const a=x-22+j*5
   ribbon(white,1.4,a,251+j%3*15,a+6,275,a-4,283,a+5,308)
  }
 }else{impactWave(x,285,cyan,t-.5);frostBurst(x,279,t-.5,false)}
}
function elementWarning(t){
 const u=Math.min(1,t/boss.windup)
 if(boss.cryo){
  for(let j=0;j<11;j++){
   const a=x-12-j*4*u,h=(3+j*7%10)*u
   shape('#66cdff',a-5,322,a-2,322-h,a+3,322)
   line(a-4,321,a-2,322-h,white)
  }
  for(let i=0;i<8;i++)disc(x-24-(time*29+i*4)%32,254+Math.sin(i*3+time)*4,1,'#dcffff')
 }else{
  aura(x-9,272,14+7*u,'#ff7022')
  flame(x-34,259,3+u*2,time)
  if(x<130){
   for(let i=0;i<8;i++)flame(x-33-(130-x)*i/12,256+i*.6,2+i*.42,time+i*.01)
  }
  for(let i=0;i<9;i++)disc(x-35-(time*47+i*2)%20,256-i%4-3*Math.sin(time*9+i),1,gold)
 }
}
function nightSky(){
 const late=street===2
 wash(0,250,...(late?['#080b25','#162655','#375883','#aa7088']:['#211440','#503582','#d85d97','#ffaf71']))
 for(let i=0;i<58;i++)rect(grit[i]*239,36+grit[i+90]*115,1,1,'#fdfcffaa')
 streetGlow(171,117,46,44,late?'#cbefff':'#ff9678',.52)
 disc(171,117,late?15:23,late?'#deffff':'#ffd697')
 if(late)disc(177,114,13,'#263967')
 for(let i=0;i<18;i++)rect((grit[i]*320+time*2)%320-60,94+grit[i+44]*59,12+i*3,1+i%3,'#fd9cbe25')
}
function downtownTowers(){
 const late=street===2
 tiles(67,.24,(a,i)=>{
  const roof=100+Math.floor(grit[(i+100)%512]*72)
  rect(a,roof,44,181,late?'#121931':'#362449')
  rect(a+44,roof+8,12,161,late?'#202b49':'#5a335a')
  rect(a+6,roof-6,29,6,ink);rect(a+16,roof-18,1,17,ink)
  rect(a+16,roof-19,2,2,time%2>1?red:'#af374e')
  for(let k=0;k<5;k++)for(let j=0;j<14;j++){
   const lit=grit[(i*11+k*41+j*7+512)%512]
   rect(a+4+k*8,roof+5+j*8,5,5,lit>.78?'#ffcf86':late?lit>.46?'#547ca4':'#213354':'#855078')
  }
  rect(a,roof,44,2,late?'#598bc5':'#ff947d')
 })
 if(late){
  const a=108+Math.cos(scroll*.003)*34
  rect(a,90,49,172,'#141c37');rect(a+49,100,12,162,'#0d1124')
  shape('#23365c',a,90,a+49,79,a+61,100,a+49,112,a,114)
  for(let i=0;i<12;i++)rect(a+3,121+i*7,43,3,i%4?'#326384':'#67beda')
  insignia(a+24,101,.82,white)
  neonLetters('MORBIGEN',a+24,118,8,cyan,46)
 }
}
function cityFront(x,i,key){
 if(!['house','porch','hotel','plaza','tower','underpass','pier','warehouse','freight','powerhouse'].includes(key))return false
 c.save();c.translate(x,0)
 c.beginPath();c.rect(0,132,153,162);c.clip()
 const tint=i%2?'#ffce91':'#ff9874',night=street===2
 function windows(y,cols,rows,w,h,step,gap){
  for(let k=0;k<cols;k++)for(let j=0;j<rows;j++){
   const a=9+k*step,b=y+j*gap,lit=grit[(i*53+k*19+j+512)%512]>.46
   rect(a-2,b-2,w+4,h+4,ink);rect(a,b,w,h,lit?tint:night?'#375473':'#595778')
   rect(a+1,b+1,w-2,3,lit?'#fff2be':'#777294');rect(a+w/2,b,2,h,ink)
   rect(a,b+h*.47,w,2,ink);rect(a-3,b+h+1,w+6,2,night?'#457ba1':'#b78989')
   if(lit)streetGlow(a+w/2,b+h/2,w,h,'#ff924c',.16)
  }
 }
 if(key==='porch'){
  // A pair of narrow brick walk-ups facing the court.
  for(let k=0;k<2;k++){
   const a=4+k*74,y=168+8*k
   rect(a,y,70,293-y,k?'#774450':'#9e5748')
   for(let j=y;j<290;j+=5)rect(a,j,70,1,'#39143342')
   rect(a-3,y-5,76,9,ink);rect(a-2,y-5,74,2,'#ffc58c')
   for(let j=0;j<8;j++)rect(a+3+j*8,y+4,4,5,'#d18c6a')
   c.save();c.translate(a,0);windows(y+16,2,2,18,19,31,29);c.restore()
   rect(a+7,247,24,40,ink);rect(a+10,250,18,35,'#314562')
   rect(a+13,253,12,12,tint);rect(a+22,271,3,2,gold)
   rect(a+36,250,27,26,ink);rect(a+39,253,21,20,tint)
   for(let j=0;j<5;j++)rect(a+39,254+j*3,21,1,'#904345')
   rect(a-2,241,74,6,ink);rect(a-2,241,74,2,'#efaf8a')
   for(let u of [4,32,65])rect(a+u,247,3,44,'#ebbc99')
   for(let j=0;j<4;j++)rect(a+5-j,283+3*j,28+2*j,2,'#b58678')
   streetGlow(a+19,255,20,24,'#ff9944',.38)
  }
 }else if(key==='plaza'){
  // Jazz club with a fan-shaped neon crown and a scalloped canopy.
  rect(5,181,143,112,'#291c41')
  for(let j=0;j<6;j++){
   rect(14+j*10,174-j*6,125-j*20,13+j*6,'#54284b')
   rect(14+j*10,174-j*6,125-j*20,2,'#ff8498')
  }
  for(let j=-4;j<=4;j++)ribbon('#ffbe60',1.6,76,200,76+j*12,154+Math.abs(j)*7)
  rect(9,197,135,33,ink);neonLetters('EUCLID JAZZ',76,220,20,'#ff789d',125)
  for(let a of [11,104]){
   rect(a,242,38,43,'#972448')
   for(let j=0;j<6;j++)rect(a+j*6,242,3,43,'#5e2247')
   disc(a+19,263,11,ink);disc(a+19,263,4,'#ffb357')
  }
  for(let a of [53,77]){
   rect(a,241,23,49,'#683450');rect(a+3,245,17,31,'#ff9255')
   rect(a+9,253,3,27,ink)
  }
  shape('#b22d58',10,226,143,226,152,239,1,239)
  for(let j=0;j<15;j++){
   disc(6+j*10,238,5,'#ab2449');disc(6+j*10,238,2,'#fff7ae')
  }
  streetGlow(76,223,87,37,'#ff2777',.46)
 }else if(key==='warehouse'||key==='freight'||key==='powerhouse'){
  const plant=key==='powerhouse',cargo=key==='freight'
  const safety=cargo?'#ffa447':plant?'#ff6561':'#82eaff'
  if(plant)for(let a of [16,46]){
   rect(a,141,18,79,'#643948');rect(a+10,141,8,79,ink)
   for(let j=0;j<3;j++)rect(a,148+j*16,18,6,'#978598')
   rect(a-2,139,22,4,ink);rect(a+8,136,3,3,red)
  }
  const y=plant?210:cargo?197:175
  rect(0,y,153,293-y,cargo?'#643844':'#283956')
  rect(0,y-4,153,7,ink);rect(0,y-4,153,1,safety)
  for(let j=0;j<25;j++)rect(j*6,y+4,2,285-y,'#090e294f')
  if(!plant){windows(y+9,6,cargo?1:2,16,10,23,19)}
  rect(6,218,141,19,ink)
  hudLabel(plant?'POWER  /  03':cargo?'CUYAHOGA FREIGHT':'NORTH COAST ICE',76,232,12,safety,135)
  for(let a of [7,80]){
   rect(a,239,65,54,ink)
   for(let j=0;j<11;j++)rect(a+3,242+j*4,59,3,j<3?'#506783':'#34405b')
   rect(a+19,238,26,2,white);streetGlow(a+32,242,42,24,safety,.52)
   for(let u of [0,57]){
    rect(a+u,271,7,22,ink)
    for(let j=0;j<3;j++)ribbon('#edac41',3,a+u+1,275+j*7,a+u+6,272+j*7)
   }
  }
 }else if(!street){
  const wall='#8d4b47'
  rect(0,265,153,28,'#262137')
  rect(7,190,116,103,wall);rect(105,162,10,37,'#6e343a')
  for(let j=0;j<23;j++)rect(7,198+j*4,116,1,'#171d3644')
  shape('#251d37',0,195,52,153,92,153,132,195)
  for(let j=0;j<8;j++)rect(51-j*6,155+j*5,42+11*j,1,'#6f5261')
  shape(wall,9,194,43,163,78,194);ribbon('#f8bd94',3,4,195,43,161,81,195)
  disc(43,180,6,ink);disc(43,180,4,tint)
  c.save();c.translate(11,0);windows(200,3,2,20,22,35,45);c.restore()
  rect(43,239,28,49,ink);rect(46,242,22,45,'#763c42');rect(50,246,13,16,tint)
  rect(3,232,119,7,ink);rect(3,231,119,2,'#f9b688')
  for(let a of [9,37,75,115]){rect(a,239,5,50,'#f4be96');rect(a+3,239,3,50,'#997278')}
  for(let j=0;j<4;j++)rect(41-j*2,282+3*j,33+j*4,2,'#ad8891')
  for(let a of [8,76]){rect(a,268,37,3,'#ffc7a0');for(let j=0;j<7;j++)rect(a+j*5,271,2,16,'#ad8789')}
  for(let j=0;j<6;j++)disc(100+j*8,282+Math.sin(j*4)*4,10,j%2?'#182d37':'#275056')
  streetGlow(57,251,25,33,'#ff9344',.52)
 }else if(key==='pier'||key==='underpass'){
  rect(0,236,153,57,'#122441')
  for(let j=0;j<95;j++)rect(grit[j]*151,238+grit[j+80]*44,3+j%9,1,j%4?'#2d5371':'#d59173')
  for(let j=0;j<3;j++){
   let a=10+j*58
   rect(a,197,4,41,ink);ribbon(ink,3,a-10,205,a+25,188,a,196,a+14,237)
   rect(a+20,193,1,24,ink);disc(a+21,217,2,gold)
  }
  if(key==='underpass'){
   rect(0,153,153,50,'#2a2b47');rect(0,159,153,12,'#6b485d')
   for(let j=0;j<7;j++)ribbon(ink,4,j*24,197,j*24+12,170,j*24+24,197)
   for(let a of [6,115]){
    rect(a,201,30,92,'#37405b');rect(a+22,201,8,92,ink)
    for(let j=0;j<6;j++)line(a,266+j*4,a+22,253+j*4,j%2?ink:'#de9f3e',3)
   }
   rect(59,202,34,3,white);streetGlow(75,205,66,26,'#7fdfff',.5)
  }
  for(let j=0;j<12;j++)rect(j*14,259,3,36,ink)
  rect(0,259,153,4,ink);rect(0,259,153,1,'#9fbcdd');rect(0,279,153,2,ink)
 }else{
  const col=night?'#182641':'#71334c'
  const accent=night?'#66eeff':i%2?'#ffc250':'#ff73a8'
  rect(0,151,148,144,col)
  for(let a=0;a<148;a+=23)rect(a,154,4,132,'#17183575')
  windows(162,6,3,14,13,23,21)
  rect(0,147,149,8,ink);rect(0,148,148,2,accent)
  rect(0,225,149,65,ink)
  windows(246,4,1,25,38,34,0)
  rect(51,244,42,48,ink)
  for(let a of [54,73]){rect(a,246,17,42,'#305072');rect(a+3,247,7,39,'#6184a0');rect(a+7,264,2,11,gold)}
  rect(3,222,142,21,col);rect(3,222,142,2,accent);rect(3,242,142,2,accent)
  neonLetters(night?'LAKEFRONT  /  09':'HOTEL  •  ARCADE',83,237,12,accent,112)
  rect(4,151,24,94,ink);rect(5,152,2,92,accent)
  const sign=night?'PARK':'HOTEL'
  for(let j=0;j<sign.length;j++)neonLetters(sign[j],17,169+j*16,14,accent,17)
  for(let j=0;j<17;j++)rect(5+j*8,245,3,2,white)
  streetGlow(73,245,76,24,accent,.37)
 }
 c.restore();return true
}

// Both finishers use the defeat clock so a pause, skip or revival ends the whole shot.
function finishCamera(t){
 const u=easeExit(t/.44)*(1-easeExit((t-2.25)/.44))
 const kick=boss.cryo?Math.max(0,1-Math.abs(t-1.31)*6):danGrip(t)*.19
 c.translate(120-45*(1-u)+kick*Math.sin(t*113)*4,317+kick*Math.cos(t*96)*3)
 c.scale(1+.37*u,1+.37*u);c.translate(-75,-317)
}
function streetFatality(t){
 const ice=boss.cryo
 c.save()
 c.globalAlpha=.38*easeExit(t/.3)*(1-easeExit((t-2.23)/.46))
 rect(-50,0,350,348,ice?'#021433':'#200816');c.restore()
 if(ice)freezerFinish(t)
 else dragonFinish(t)
}
function crystal(x,y,h,w){
 shape('#146fc4',x-w,y,x-w*.76,y-h*.58,x+w*.3,y-h,x+w,y-h*.22,x+w*.66,y)
 shape('#64edff',x-w,y,x-w*.76,y-h*.58,x+w*.3,y-h,x,y-h*.25)
 ribbon('#e9ffff',.9,x-w,y,x-w*.76,y-h*.58,x+w*.3,y-h,x+w*.52,y-h*.61)
}
function freezerFinish(t){
 const freeze=easeExit((t-.09)/.69),age=t-1.27
 const wind=easeExit((t-.62)/.46)*(1-easeExit((t-1.06)/.21))
 const thrust=easeExit((t-1.06)/.21)*(1-easeExit((t-1.43)/.49))
 const a=90+6*wind-3*thrust+9*easeExit((t-1.59)/.6)
 shadow(a);shadow(48)
 streetGlow(48,321,45,10,'#49dfff',freeze*.68)
 if(age<0){
  // Reveal the frozen pose progressively from the soles to the face.
  const front=326-85*freeze,shake=Math.sin(72*t)*(1-freeze)
  c.save();c.translate(48+shake,321);c.rotate(-.09*easeExit(t/.27))
  c.drawImage(outfit(12,''),-40,-72,112,76)
  c.save();c.beginPath();c.rect(-37,front-321,74,90);c.clip()
  c.shadowBlur=7;c.shadowColor='#6afaff'
  c.drawImage(outfit(12,'ICE'),-40,-72,112,76);c.shadowBlur=0
  const shell=[-20,0,-17,-34,-20,-47,-10,-66,5,-72,21,-63,23,-50,30,-47,30,-34,18,-16,20,0]
  shape('#50caff70',...shell)
  ribbon('#d5ffff',1.25,...shell)
  shape('#ceffff80',-18,-45,-10,-65,4,-71,-8,-42,-13,-22)
  shape('#1777d699',-5,-5,18,-54,24,-34,14,-28)
  ribbon('#edffff',1,-17,-39,0,-68,-4,-56)
  ribbon('#bfffff',1,23,-50,19,-39,27,-45)
  ribbon('#bfffff',1,18,-45,11,-27,17,-17,6,-5)
  for(let i=0;i<6;i++)crystal(i*8-19,1,7+grit[i]*11,4)
  for(let j=0;j<7;j++)if(t>.79+j*.064){
   const theta=j*2.4,dx=Math.cos(theta),dy=Math.sin(theta)
   ribbon('#115690',1.6,4,-37,4+dx*8,-36+dy*9,dx*12,-38+dy*14,dx*17,-37+dy*24)
   ribbon('#f2ffff',.73,4,-38,4+dx*8,-37+dy*9,dx*12,-39+dy*14,dx*17,-38+dy*24)
  }
  c.restore();c.restore()
  if(freeze>0&&freeze<1){
   streetGlow(47,front,34,9,'#89ffff',.94)
   for(let j=0;j<22;j++)disc(28+grit[j]*40,front+Math.sin(t*23+j)*6,1,white)
  }
 }
 drawBrute(a,0,wind*.33)
 if(t<.64){
  for(let i=0;i<10;i++){
   const u=(t*2.5+i/10)%1
   crystal(80-u*43,322,Math.min(1,t*6)*(5+10*Math.sin(u*Math.PI)),3)
  }
 }
 if(age<0)return
 impactWave(49,278,'#c9ffff',age,54)
 fatalSpray(age,48,284,.82,-30)
 for(let j=0;j<66;j++){
  const h=249+grit[j]*65,dx=(grit[j+90]-.65)*182,dy=-36-grit[j+178]*115
  const size=1.4+grit[j+245]*5,ground=323-size*.54+j%5
  const land=(Math.sqrt(dy*dy+1160*(ground-h))-dy)/580
  const u=Math.min(age,land),bounce=Math.min(1,Math.max(0,(age-land)/.23))
  const px=30+grit[j+35]*36+dx*(u+bounce*.067),py=h+u*dy+290*u*u-7*Math.sin(bounce*Math.PI)
  if(px<0)continue
  c.save();c.translate(px,py);c.rotate(j+u*dx*.13+bounce)
  if(j%5===0){
   shape('#92132e',-size,1,1,-size,size,0,0,size)
   ribbon('#ff374d',1,-size,1,1,-size)
  }else crystal(0,size*.55,size*1.7,size*.72)
  c.restore()
 }
}

function danGrip(t){
 return easeExit((t-.03)/.2)*(1-easeExit((t-1.46)/.27))
}
function dragonFinish(t){
 const grip=danGrip(t),lift=easeExit((t-.2)/.27)*(1-easeExit((t-1.44)/.24))
 const heat=easeExit((t-.43)/.2)*(1-easeExit((t-1.33)/.33))
 const burn=easeExit((t-.65)/.76),front=237+burn*89
 const a=98+4*lift,px=50-5*lift,base=321-9*lift
 shadow(a);shadow(49)
 streetGlow(53,321,55,12,'#ff5114',.84*heat)
 drawBrute(a,0,0)
 // A top-down burn reveals the bones through the glowing seam.
 if(t<1.42){
  c.save();c.beginPath();c.rect(10,front,77,100);c.clip()
  caughtJack(px,base,t,lift,heat)
  c.restore()
 }
 if(t>.65){
  c.save();c.beginPath();c.rect(0,185,100,front-183);c.clip()
  c.translate(px,base)
  c.shadowColor=heat>.1?'#ff5a12':ink;c.shadowBlur=heat>.1?9:3
  if(t<1.91){
   c.rotate(-.067*lift+.035*Math.sin(t*26))
   bones()
  }else crumble(t-1.91)
  c.restore()
 }
 if(grip>.01){
  const hand=a-8-30*grip,y=280-11*grip
  for(let k=0;k<3;k++){
   const f=y+k*3
   ribbon(ink,4,hand,f,hand-7,f-1,hand-10,f+1)
   ribbon('#dc4324',2.4,hand,f,hand-7,f-1,hand-10,f+1)
   line(hand-9,f,hand-11,f+2,'#fff8bb')
  }
 }
 if(t>.24&&t<1.7){
  const mouth=a-23
  streetGlow(mouth,259,15+heat*7,12,'#ff6c0d',grip*.88)
  if(heat>0){
   c.save();c.globalAlpha=heat
   fireJet(mouth,259,t)
   for(let i=0;i<13;i++){
    const u=grit[i],y=Math.max(260,Math.min(front+4,base))-u*Math.max(0,front-263)
    const xx=px+Math.sin(21*i)*14
    const r=(3+grit[i+52]*6)*easeExit((t-.65)/.18),sway=Math.cos(t*29+i)*3
    shape('#ff4e13',xx-r*.6,y,xx-r*.4,y-r,xx+sway,y-r*2.7,xx+r*.62,y-r*.86,xx+r*.35,y)
    shape('#ffce48',xx-r*.41,y,xx+sway*.5,y-r*1.8,xx+r*.25,y)
   }
   streetGlow(px,Math.max(259,front),24,12,'#ff901a',.83)
   c.restore()
  }
 }
 for(let i=0;i<48;i++){
  const u=t-.52-grit[i]*.99
  if(u<=0||u>.95)continue
  const y=255+grit[i]*50-u*69,x=50+Math.sin(i*34)*13-u*(12+grit[i+61]*29)+Math.sin(u*6+i)*4
  c.save();c.globalAlpha=Math.sin(u/.95*Math.PI)
  if(i%3===0)blob(x,y,2+5*u,3+6*u,'#514358a3')
  else ribbon(i%2?'#ffb12c':'#ff5c20',1.4,x,y,x+2,y+3)
  c.restore()
 }
}

function caughtJack(px,base,t,lift,heat){
 // The jacket collar carries Jack's weight. One knee rises as the other
 // leg trails, and his near hand pulls at the wrist until the burn reaches it.
 c.save();c.translate(px,base)
 const flinch=lift*Math.sin(t*12),pull=easeExit((t-.13)/.26)
 for(const side of [1,-1]){
  const back=side===1
  const kx=side*5+lift*(back?8:3)+flinch*2,ky=-16-lift*(back?6:0)
  const fx=side*8-8*lift+flinch,fy=-5-(back?6:0)*lift
  const denim=back?'#254264':'#3f6997'
  limb(side*4,-27,kx,ky,9,denim)
  limb(kx,ky,fx,fy,8,denim)
  ribbon('#759fc6',1.3,side*4-3,-25,kx-3,ky-1,fx-3,fy-1)
  ribbon('#253455',1.6,kx-3,ky+1,kx+2,ky-1,kx+4,ky)
  ribbon('#8dacca',.8,kx-2,ky-2,kx+1,ky-3)
  c.save();c.translate(fx,fy);c.rotate(lift*(back?.46:.81))
  shape(ink,-5,-4,4,-5,6,-2,12,0,12,5,-5,5)
  ribbon('#585772',2,-2,-2,3,-2,6,1)
  ribbon(white,1.65,-4,3,10,3)
  line(1,-3,3,-1,white);c.restore()
 }
 c.translate(-lift*2,-27);c.rotate(-.14*lift+.036*heat*Math.sin(48*t))
 const hand=(a,y)=>{
  blob(a,y,4.8,4.4,ink);blob(a,y,3.8,3.3,'#e79762')
  for(let j=-1;j<=1;j++)ribbon('#ffc494',1.1,a-2,y+j*1.6,a+1,y+j*1.6)
  ribbon('#aa5240',1,a+1,y+2,a+3,y)
 }
 limb(7,-18,13,-9,8,'#1f2133')
 limb(13,-9,19,-16-pull*4,7,'#34374d');hand(19,-16-pull*4)
 shape(ink,-13,1,-12,-15,-18,-23,-14,-30,1,-31,16,-25,13,-10,11,3,-6,4)
 shape('#262939',-11,-1,-10,-17,-15,-23,-11,-27,0,-26,14,-24,10,0)
 shape('#404556',-12,-2,-7,-8,5,-5,-4,-5,9,-1)
 ribbon('#585f76',1.2,-11,0,4,1,10,0)
 ribbon('#0d1127',2,-12,3,8,3)
 ribbon('#989ca6',.9,7,-21,8,-11)
 shape('#494d63',-16,-24,-13,-29,-1,-29,7,-22,-8,-17)
 ribbon(ink,1.4,-15,-23,-8,-19,1,-21)
 jackHead(4,-31,-.32*pull)
 const ex=-9+6*pull,ey=-7-3*pull,wx=1+8*pull,wy=-12-10*pull
 limb(-7,-18,ex,ey,9,'#292e41');limb(ex,ey,wx,wy,8,'#303448')
 ribbon('#5d637a',1.3,-10,-20,ex-3,ey,ex,ey+2,wx-2,wy+1)
 ribbon(ink,1.7,ex-1,ey-1,ex+2,ey+1)
 ribbon('#141627',3,wx-3,wy+1,wx+1,wy+4)
 hand(wx+1,wy)
 c.restore()
}
function fireJet(x,y,t){
 for(let j=0;j<4;j++){
  const pts=[],w=[14,11,7,3][j]
  for(const side of [1,-1])for(let k=0;k<=24;k++){
   const u=side===1?k/24:1-k/24
   const wave=Math.sin(17*u-41*t)+.6*Math.cos(38*u-59*t+side)
   const taper=Math.sin(Math.PI*u)**.55
   const radius=2*(1-u)+w*taper*(.22+u)*(1+.31*wave)
   pts.push(x-u*(58-j*7),y+u*3+side*radius+u*3*Math.sin(8*u-30*t))
  }
  shape(['#bc1918','#ff4c13','#ffab07','#fffbd3'][j],...pts)
 }
 for(let j=0;j<23;j++){
  const u=(grit[j]+t*2.15)%1,h=grit[j+100]*2-1
  const px=x-u*57,py=y+u*(h*23+3)
  ribbon(j%3?gold:'#ff4d12',1.9-u,px,py,px+5,py-h*2)
 }
}
