// Jack's original AniCraft cross keys: torso shift, dip, hip shift, elbow X/Y.
// The fist shares its coordinates with the hit VFX in play.js.
const crossJoints=[[-1,1,-1,-8,42],[-4,2,-3,-13,41],[-7,3,-5,-19,39],
 [-9,4,-6,-24,36],[-10,5,-6,-26,34],[-10,5,-6,-25,36],[-6,4,-3,-18,39],
 [0,3,0,-5,38],[6,2,4,14,34],[11,1,7,27,30],[14,1,8,31,28],[16,2,9,33,27],
 [17,3,10,34,27],[17,3,10,34,27],[16,4,9,33,28],[14,5,8,29,32],[12,5,7,22,36],
 [10,5,6,14,39],[8,4,5,6,41],[6,3,4,0,42],[4,2,3,-4,42],[2,2,2,-6,42],[1,1,1,-7,42],[0,0,0,-8,42]]
// Continuous walk poses from the original AniCraft character paths. One cycle = 12 phase units.
function walkPose(g,id,step,flex=0,palette=null,pose=0,wear=0,idle=null,frame=null,powerKey="",recoil=0,wind=0,alarm=0,shake=0,running=false,brace=0,guardStep=null){
const ink='100f24',navy='262842',blue='49547b',gold='ffbd16',light='fff7dd',red='f22f42',wine='931838',skin='ffbc84',tan='bc5a41',metal='b4cde0',cyan='50faff'

let ox=0,oy=0,grip
const hero=id<0,suit=id===0||id>=4,bruiser=id===1,punk=id===2,woman=id===3
const prisoner=id===4,elder=id===5,athlete=id===6,scientist=id===7,staff=palette?.staff||0
// Idle keeps both soles at walk phase zero while the guard and shoulders move.
const resting=idle!==null,angle=resting?idle:step*Math.PI/6
const rise=resting?0:Math.sin(angle),swing=resting?.48+.22*Math.sin(angle-.6):Math.cos(angle)
let hip=40+(resting?1.25*Math.sin(angle/2):0)
const cheer=id===8,worker=id===9,team='c42550',trim='ffd34e',vest='ff721e'
const fitted=id!==3,chair=id===0&&palette?.chair
const elite=scientist&&palette?.has(0xf4f7ff)
const badge=elite?'ff5c6f':['39daff','48ebae','ffb637','ba96ff'][staff]
let headLayer=false
// Keep shoes planted as the torso rises. Hair and face share a chin pivot.
const bodyY=v=>fitted?70+(v-70)*1.106:v
const kneel=pose>=12&&pose<21?(pose-11)/9:0,fall=pose>=21&&pose<29?(pose-20)/8:0
const jab=pose>=30?(pose-30)/5:0,headOnly=pose===29
let y=9+(resting?.25-1.15*Math.sin(angle):0)-(cheer?2.3:1.5)*rise*rise+(punk?3:elder?4:woman||bruiser?1:0)+18*kneel
let x=hip+(hero||punk||elder?4:bruiser?2:1)+jab*6+kneel*5
const scale=g.canvas.width/cellW,detail=scale>1
const joints=hero?{}:null
const cross=hero&&crossJoints[frame-206],strike=cross||hero&&rakePoses[frame-150]
const bow=hero&&frame>=40&&frame<48?(frame-39)/8:0
const retch=hero&&frame>=143&&frame<150?(frame-142)/7:0
// Frames 60–80 are an upright guard recoil, separate from the defeat fall.
const shuffle=hero&&frame>=60&&frame<=80?(frame-60)/20:-1
const flail=shuffle<0?0:Math.sin(Math.PI*(.08+.92*Math.sqrt(shuffle)))
const stumble=hero&&frame>=362?frame-362:-1,drop=Math.min(1,Math.max(0,stumble/12))
const hit=hero&&frame===14
const hurt=recoil||fall||stumble>=0,ko=headOnly||fall>.67||kneel>.85||stumble>=12
// Keep world-space attachment coordinates independent of the fitted torso.
const localY=v=>70+(v-70)/1.106
// The first five punch keys continue the loaded guard. Keep the original
// stride widths (strike[2]) and impact keys independent of the torso turn.
const loaded=cross&&frame<211?1:0
const coil=flex||loaded
if(strike&&!loaded){x+=strike[0];y+=strike[1];hip+=strike[2]}
if(coil){
 hip-=6*coil
 x+=(-10+shake)*coil
 y+=(5+1.5*rise*rise+.36*shake)*coil
}
if(running){x+=8;y+=4-3*rise*rise}
if(alarm)x-=4.5*alarm
if(hit){x+=10;hip+=5;y+=2}
if(flail){x-=6*flail;hip-=2*flail;y+=2*flail}
if(bow){x+=7*bow;y+=15*bow}
if(retch){x+=8*retch;y+=5*retch;hip-=3*retch}
if(stumble>=0){
 x+=Math.sin(stumble*1.15)*4*(1-drop)-4+drop*9
 y+=drop*5;hip+=Math.sin(stumble*.9)*3
 if(stumble>11){const settle=(stumble-11)/6;hip+=9*settle;x-=3*settle}
}
if(wind){hip-=2*wind;x-=5*wind;y+=(2+1.5*rise*rise)*wind}
if(brace){hip-=4*brace;x+=2*brace;y+=9*brace}
if(jab){hip+=jab*3;y+=jab*2}
if(recoil){x-=8*recoil;hip-=3*recoil;y+=3*recoil}
if(detail&&fall){x-=5*fall;y+=2*fall}
function color(hex){
 if(powerKey==='ICE'&&['bc735e','f2b48e','ffd1a9','bb7058','f3b18a','ffdbad','ffbc84'].includes(hex))
  hex=['bc735e','bb7058'].includes(hex)?'454958':'9699a1'
 const tint=palette?.get(parseInt(hex,16))
 return '#'+(tint===undefined?hex:tint.toString(16).padStart(6,'0'))
}
function path(fill,d,w=0){
 const p=new Path2D(d)
 if(fitted&&headLayer){
  g.setTransform(1.6*scale,0,0,1.6*scale,ox*2*scale,(2*bodyY(oy+18)-28.8)*scale)
  if(detail){
   g.translate(0,16);g.rotate(-.15*flail+.58*bow+.36*kneel-.36*recoil-.33*fall+(stumble>=0?-.28+.45*drop:0));g.translate(0,-16)
  }
 }else g.setTransform(2*scale,0,0,(fitted?2.212:2)*scale,ox*2*scale,bodyY(oy)*2*scale)
 g.fillStyle=color(fill);g.fill(p)
 if(w){g.lineWidth=w;g.strokeStyle='#100f24';g.stroke(p)}
}
g.save();g.lineJoin='round';g.lineCap='round'
function rod(color,x,y,u,v,w){
let t=Math.atan2(v-y,u-x),h=w/2,a=Math.sin(t)*h,b=-Math.cos(t)*h
path(color,`M${x+a} ${y+b} L${u+a} ${v+b} Q${u+a-b*2} ${v+b+a*2} ${u-a} ${v-b} L${x-a} ${y-b} Q${x-a+b*2} ${y-b-a*2} ${x+a} ${y+b} Z`)}
function sleeve(color,x,y,u,v,r,s){
 let a=Math.atan2(v-y,u-x),dx=Math.cos(a),dy=Math.sin(a)
 function point(px,py,t,w){return (px+t*dx-w*dy).toFixed(2)+' '+(py+t*dy+w*dx).toFixed(2)}
 let A=(t,w)=>point(x,y,t*r,w*r),B=(t,w)=>point(u,v,t*s,w*s)
 path(color,'M'+A(0,-1)+' Q'+A(.85,-1.12)+' '+B(0,-1)+' C'+B(1.32,-1)+' '+B(1.32,1)+' '+B(0,1)+' Q'+A(.84,1.05)+' '+A(0,1)+' C'+A(-1.32,1)+' '+A(-1.32,-1)+' '+A(0,-1)+' Z')
}

// Flat shadow and highlight planes travel with each limb.
function planes(ax,ay,ex,ey,r,shade,lit){
 const a=Math.atan2(ey-ay,ex-ax),u=Math.sin(a),v=-Math.cos(a)
 const side=Math.abs(v)>.35?Math.sign(v):Math.sign(u)||1
 const nx=u*r*side,ny=v*r*side
 const d=(s,t)=>[ax+(ex-ax)*s+nx*t,ay+(ey-ay)*s+ny*t].join(' ')
 path(shade,'M'+d(0,.72)+' Q'+d(.6,1)+' '+d(1,.67)+' L'+d(1,.17)+' L'+d(.36,.3)+' L'+d(.56,-.1)+' Z')
 path(lit,'M'+d(.04,-.66)+' Q'+d(.36,-1.07)+' '+d(.88,-.63)+' L'+d(.3,-.46)+' Z')
}
function leg(side){
 // Plant the shoe at a constant ground speed, then ease it forward on the return.
 const cycle=(step/6+(side<0?1:0))%2
 const u=Math.max(0,cycle-1)
 const lift=Math.sin(u*Math.PI)
 let foot=40+(cycle<=1?7-14*cycle:-7+14*u*u*(3-2*u))-kneel*10
 let up=4.5*lift*lift+fall*(side===1?10:3)
 let knee=hip+(foot-hip)*.52+2.6+up*.83+kneel*14+fall*4
 let ky=55-up*.64-.7*rise*rise+11*kneel
 if(running){
  foot=40+(foot-40)*1.85-4*lift
  up=10*lift+2*rise*rise
  knee=hip+(foot-hip)*.58+3+9*lift
  ky=56-up*.72
 }
if(hero&&frame>=12&&!flex){
 const reach=strike?Math.abs(strike[2]):0
 foot=40+side*(12+reach);up=0
 knee=hip+(foot-hip)*.52+3+(strike?strike[1]*(side>0?1.3:.55):0)
 ky=55+(strike?strike[1]*.4:0)
 if(bow){ky+=bow*(side<0?11:-2);knee+=bow*(side<0?-1:9);foot+=bow*(side<0?-7:5)}
 if(stumble>=0){
  foot=40+side*(9*(1-drop)*Math.cos(stumble*.92)+2)
  up=Math.max(0,side*Math.sin(stumble*.92))*6*(1-drop)
  knee=hip+side*4+5+up*.6;ky=55-up
  if(stumble>11){foot+=11*(stumble-11)/6;knee+=3*(stumble-11)/6}
 }
}
if(shuffle>=0){
 const phase=Math.min(1,Math.max(0,shuffle*2-(side>0?1:0)))
 up=6*Math.sin(phase*Math.PI)
 foot=40+side*(12-5*shuffle)-4*Math.sin(phase*Math.PI)
 knee=hip+(foot-hip)*.53+4+up*.7;ky=55-up*.7
}
if(flex){
 knee+=flex*(side>0?7:4)
 ky+=flex*2.3
}
if(brace){
 up*=1-brace;foot+=(40+side*10-foot)*brace
 knee+=(hip+side*7+10-knee)*brace;ky+=(56-ky)*brace
}
if(guardStep){
 // The sprite faces left in world space, so reverse the local X offset.
 const plant=penaltyFoot(-side,guardStep.distance,guardStep.penalty)
 foot-=plant.offset;up=plant.lift
 knee-=plant.offset*.55;ky-=up*.7
}
if(wind){up*=1-wind;foot+=(40+side*10-foot)*wind;knee+=(hip+side*6+5-knee)*wind;ky+=(57-ky)*wind}
if(jab){knee+=jab*(side>0?6:2);foot+=side*4*jab;ky+=jab*2}
if(recoil){knee+=recoil*(side>0?7:3);foot=foot*(1-recoil)+(40+side*11)*recoil;up*=1-recoil}
if(detail&&fall){knee+=side*fall*5;foot-=side*fall*6}
ox=0;oy=0
let col=hero?(side===1?'234363':'386594'):prisoner?(side===1?'bb3b17':'ff7016'):athlete?'241635':woman?(side===1?'301932':'593364'):side===1?'191932':suit?'242438':navy
if(cheer)col=side===1?'503758':'755276'
if(worker)col=side===1?'192b45':'244263'
for(let k of [0,1]){
rod(k?col:ink,hip+side*3,y+36,knee,ky,k?9:11)
rod(k?col:ink,knee,ky,foot,67-up,k?7:9)}
if(detail){
 const shade=hero?'1c3352':prisoner?'a63616':athlete?'30182e':woman?'301932':worker?'192b45':'14152a'
 const lit=hero?'7297b8':prisoner?'ffb04c':athlete?'da4382':woman?'b46794':worker?'5384ad':cheer?'a57985':blue
 planes(hip+side*3,y+36,knee,ky,4.5,shade,lit)
 planes(knee,ky,foot,67-up,3.4,shade,lit)
}else rod(hero?'7297b8':prisoner?'ffad49':athlete?'da4382':bruiser?blue:side===1?navy:blue,knee-2,ky,foot-2,65-up,1.6)
if(fitted&&!cheer){
 rod(hero?'19283c':ink,knee-2,ky-1,knee+3,ky+1,1.6)
 rod(hero?'7798b0':prisoner?'ffb86a':'67466b',knee-2,ky+1,knee+2,ky+2,.8)
 rod(hero?'5f7791':prisoner?'d84423':'4c4867',hip+side*3-2,y+37,knee-2,ky-3,.7)
}
if(wear>=2&&(side<0||wear===3)){
 ox=knee;oy=ky
 path('182035','M-5 -3 L3 -4 L1 -2 L5 0 L-2 3 L-4 1 Z')
 path('b57662','M-3 -2 L2 -3 L0 -1 L3 0 L-2 1 Z')
 path('bdcde0','M-5 -3 L2 -4 L-2 -2 Z M-4 1 L3 0 L0 2 L-2 4 L-2 2 Z')
}
ox=foot;oy=67-up
if(id===0){
 path('171424','M-5 -6 H2 L5 -2 Q12 -1 11 3 L-6 4 Z',1.2)
 path('49415c','M-4 -5 H1 L4 -2 L-3 0 Z M5 -1 Q10 -1 10 1 H6 Z')
 rod('ab7862',-4,2,10,2,.9)
 return
}
if(scientist){
 path('18223a','M-5 -6 L2 -6 L5 -2 Q11 -1 10 4 L-5 4 Z',1.25)
 path('3c5677','M-4 -4 L2 -4 L4 -1 L-4 1 Z')
 rod('b7dceb',-4,2,9,2,1.5);rod(badge,-3,-3,0,-3,1.2)
 return
}
if(cheer){
 rod(light,0,0,(knee-foot)*.8,(ky-oy)*.8,6.7)
 for(const f of [.52,.71])rod(team,(knee-foot)*f-3,(ky-oy)*f,(knee-foot)*f+3,(ky-oy)*f,1.3)
 path(light,'M-5 -4 L2 -4 Q4 -1 9 0 L10 4 L-5 4 Z',1.3)
 path(team,'M-4 -3 L-1 0 L6 -1 L0 2 L-4 1 Z M-5 3 L10 2 L10 4 L-5 4 Z')
 return
}
if(worker){
 path('98502a','M-6 -8 L4 -8 L5 -3 Q12 -2 11 4 L-6 4 Z',1.4)
 path('e8a549','M-5 -7 L4 -7 L4 -5 L-5 -5 Z M2 -2 Q11 -3 10 1 L4 0 Z')
 rod(ink,-5,3,10,3,2.5);rod(light,0,-4,3,-4,1)
 return
}
if(hero){rod('7297b8',-2,-7,2,-6,1);rod('162e53',-3,-5,3,-5,1.8)}
path(hero?'212435':bruiser?blue:ink,'M-5 -4 L2 -4 Q4 -1 9 0 L10 4 L-5 4 Z',1.3)
path(hero?light:bruiser?gold:blue,'M-5 2 L9 1 L10 3 L-5 4 Z')
if(athlete){path('ff4a94','M-5 -4 L3 -4 L9 2 L-5 3 Z');path(light,'M-5 2 L9 1 L10 4 L-5 4 Z')}
if(woman){path('25142e','M-4 -3 L2 -3 L10 3 L-5 3 Z');path('f24575','M-5 3 L9 2 L10 4 L-5 4 Z')}
if(punk){
path(ink,'M-6 -9 L4 -8 L4 -2 L9 0 L10 4 L-6 4 Z')
path('965276','M-5 -7 L3 -7 L3 -5 L-5 -5 Z');path(metal,'M-4 -4 L3 -4 L3 -3 L-4 -3 Z')
path('ed2d87','M-5 2 L9 1 L10 3 L-5 4 Z')
ox=knee;oy=ky;path(skin,'M-4 -1 L4 -3 L1 0 L4 1 L-2 2 Z',.7)}
if(detail&&(hero||prisoner||bruiser||elder)){
 path(hero?'3d475c':'393c5e','M-4 -3 L2 -3 L4 -1 L-2 0 L-4 1 Z')
 rod('8189a3',0,-3,1,-1,.7);rod('8189a3',2,-3,3,-1,.7)
}
if(hero)path('bbc4ca','M-3 -1 L1 0 L6 -1 L0 1 Z')
}
function arm(side){
let near=side<0,ax=x+side*6,ay=y+22,ex=ax-side*swing*6-2,ey=ay+10,fx=ex+7,fy=ey+(hero?-5:6)
if(punk){ey-=1;fy=ey-6;fx+=1}

if(bruiser){ax+=side*5;ex+=side*7;ey+=1;fy-=4;fx+=side*6}

if(running){
 const pump=-side*swing
 ex=ax-4+pump*10;ey=ay+10-3*pump*pump
 fx=ex+9;fy=ey-6-pump*5
}
if(hero&&frame>=12&&!flex){
 ex=ax+side*4;fx=ex+6;fy=ay-1
 if(hit){ex=near?x+15:x-9;ey=ay;fx=near?x+35:x-13;fy=ay-2}
 if(strike){
  if(near){
   ax+=Math.max(0,strike[0])*(cross?.64:.63)
   ex=40+strike[3];ey=localY(strike[4])
   const hand=cross?crossKnuckles[frame-206]:strike.slice(5)
   fx=40+hand[0];fy=localY(hand[1])
   if(cross){
    // Rotate from the rib cage. The elbow leads on recovery while the
    // knuckles stay on the authored impact and glow keys.
    const turn=Math.max(0,Math.min(1,(hand[0]-7)/45))
    ay-=3*turn
    const midX=(ax+fx)/2,midY=(ay+fy)/2
    const bend=1-turn
    ex=midX-8*bend
    ey=midY+1.1+9*bend
   }
  }else{
   const back=Math.min(11,Math.max(0,strike[0]))
   if(cross){
    // Far shoulder rolls behind the chest, bringing the guard back to the jaw.
    const turn=back/11
    ax-=13*turn;ex=ax+3-12*turn;ey=ay+10
    fx=ax+8-11*turn;fy=ay-1+turn*5
   }else{ex-=back*2.4;fx-=back*3;fy+=back*.73}
  }
 }
 if(retch){ex-=8*retch;fy+=11*retch;fx-=(near?6:12)*retch}
 if(bow){ex+=bow*(near?-1:0);ey+=bow*(near?2:-1);fx+=bow*(near?10:2);fy+=bow*(near?4:15)}
 if(flail){
  ex+=(ax+side*10-ex)*flail;ey+=(ay+(near?5:2)-ey)*flail
  fx+=(ax+side*(near?18:16)-fx)*flail;fy+=(ay+(near?1:-7)-fy)*flail
 }
 if(stumble>=0){
  ex=ax+side*(9-6*drop);ey=ay+11
  fx=ex+side*5*(1-drop)+Math.sin(stumble)*3;fy=ey+10
  if(stumble>11){ex=43+side*4;fx=46+side*6;fy=53}
 }
}
if(coil){
 // Draw the near elbow back as the far fist comes up to guard the chin.
 const blend=(a,b)=>a+(b-a)*coil
 if(near){
  ax-=1.5*coil;ay+=coil
  ex=blend(ex,x-18);ey=blend(ey,y+30)
  fx=blend(fx,x-13+shake);fy=blend(fy,y+22-shake)
  if(loaded){
   fx=40+crossKnuckles[frame-206][0];fy=localY(crossKnuckles[frame-206][1])
  }
 }else{
  ax+=coil;ay-=2*coil
  ex=blend(ex,x+11);ey=blend(ey,y+30)
  fx=blend(fx,x+16);fy=blend(fy,y+19)
 }
}

if(!hero){
 const carry=near

 let upper=bruiser?11.8:10.1,lower=bruiser?11.4:10.6
 ax=x+side*(bruiser?8.4:5.6);ay=y+21.2
 if(worker)ax+=side*2
 if(carry){
  fx=x+(bruiser?6:7)+swing*1.2
  fy=ay+(athlete?9:7.6)+rise*.9+(resting?1.4+.9*Math.cos(angle):0)
  if(jab){fx+=9*jab;fy-=11*jab}

 }else if(!near){
  ex=ax+2-swing*3;ey=ay+9;fx=ex+5;fy=ey+5
 }
 if(recoil){
  fx+=recoil*(near?3:6)
  fy+=recoil*(near?6:-11)
 }
 if(fall){fx+=(ax+side*14-fx)*fall;fy+=(ay-10-fy)*fall}
 let dx=fx-ax,dy=fy-ay,d=Math.hypot(dx,dy)||1
 let len=Math.min(upper+lower-.24,Math.max(7.8,d))
 dx/=d;dy/=d;fx=ax+len*dx;fy=ay+len*dy
 let along=(upper*upper-lower*lower+len*len)/(2*len)
 let out=Math.sqrt(Math.max(0,upper*upper-along*along))
 let sign=carry?1:((ex-ax)*(-dy)+(ey-ay)*dx>0?1:-1)
 ex=ax+along*dx-sign*dy*out;ey=ay+along*dy+sign*dx*out
 if(wind){
  // Cock the vial beside the shoulder and tuck the free arm in front.
  const mix=(a,b)=>a+(b-a)*wind
  ax=mix(ax,x+(carry?-7:6));ay-=wind*(carry?1:0)
  ex=mix(ex,ax+(carry?-10:5));ey=mix(ey,ay+(carry?5:9))
  fx=mix(fx,ax+(carry?-3:11));fy=mix(fy,ay+(carry?3:1))
 }
 if(alarm){
  ay-=4.2*alarm
  ax+=side*1.3*alarm
  ey-=2*alarm
  ex+=side*2*alarm
  // Keep the needle below the mouth even when the hunter cocks the wrist.
  fy+=(carry?2+wind*3:-5)*alarm
  fx+=(carry?1:3)*alarm
 }
 if(brace){
  // Cover the jaw with the free forearm and tuck the injector under it.
  ax+=(x+(carry?-6:3)-ax)*brace
  ay-=2*brace
  ex+=(ax+(carry?4:10)-ex)*brace
  ey+=(ay+(carry?10:4)-ey)*brace
  fx+=(ax+(carry?13:12)-fx)*brace
  fy+=(ay+(carry?4:-7)-fy)*brace
 }
 if(carry)grip=[fx-40,bodyY(fy)-72]
 ox=oy=0
 let base=scientist?'f4f9ff':prisoner?'ff771a':elder?'357374':athlete||punk?skin:woman?'663963':bruiser?'a95737':navy
 let lightSide=scientist?'b3ccdc':prisoner?'ffb645':elder?'61a9a1':athlete||punk?'ffe0aa':woman?'a96291':bruiser?'dd8355':blue
 let shoulder=bruiser?5.8:athlete||woman?3.55:4.15,elbow=shoulder*.75,wrist=bruiser?3.35:2.55
 if(cheer){base='fff2dc';lightSide='ffffff';shoulder=3.7}
 if(worker){base='284765';lightSide='5384ad';shoulder=5}
 for(let pad of [1.15,0]){
  sleeve(pad?ink:base,ax,ay,ex,ey,shoulder+pad,elbow+pad)
  sleeve(pad?ink:base,ex,ey,fx,fy,elbow+.18+pad,wrist+pad)
 }
 if(detail){
  const shade=scientist?'819bb8':prisoner?'ae381a':bruiser?'73352b':elder?'194048':cheer?'c2acb6':athlete||punk?tan:woman?'301932':worker?'192b45':'14152a'
  const shine=scientist?'ffffff':lightSide
  planes(ax,ay,ex,ey,elbow,shade,shine)
  planes(ex,ey,fx,fy,wrist,shade,shine)
  rod(prisoner?'8c2b1c':shade,ex-2,ey+1,ex+1,ey-1,1.1)
  if(bruiser&&near){
   rod('54263a',ax-2,ay,ax+2,ay-1,1)
   rod('54263a',ax+2,ay-1,ax,ay+3,1)
   rod('54263a',ax,ay+3,ax+3,ay+2,1)
  }
 }
 sleeve(lightSide,ax-shoulder*.42,ay-1,ax*.25+ex*.75-elbow*.42,ay*.25+ey*.75,shoulder*.27,.44)
 sleeve(lightSide,ex,ey-1.55,ex*.4+fx*.6,ey*.4+fy*.6-1.45,.76,.38)
 let bx=(fx-ex)/lower,by=(fy-ey)/lower
 function cuff(f,w,color,r){let q=fx-f*bx,z=fy-f*by;rod(color,q-w*by,z+w*bx,q+w*by,z-w*bx,r)}
 if(id===0){
  rod('756480',ax+1,ay-2,ex+1,ey-2,.65)
  rod('a78881',ax-2,ay-3,ax+1,ay-3,1.1)
  cuff(4.7,2.35,light,1.9);cuff(6,2.7,'bc7132',2)
  rod('ffe99a',fx-6*bx,fy-6*by,fx-6*bx+.35,fy-6*by,2.8)
 }
 if(scientist){
  cuff(5,2.45,ink,3.2);cuff(5.6,2.4,badge,1.4)
  rod(ink,ax-2,ay+2,ax+2,ay+2,3.2)
  rod(badge,ax-1.5,ay+2,ax+1.5,ay+2,1.4)
  if(elite)rod(badge,ax-2,ay+5,ax+2,ay+5,1.2)
  ox=fx;oy=fy
  path('194479','M-4 -2 Q-3 -5 1 -4 L4 -3 Q6 1 3 4 L-2 4 L-4 2 Z',1.15)
  path('57cbec','M-3 -2 L0 -4 L4 -2 L3 0 L0 2 L-3 0 Z')
  rod('b9f8ff',0,-3,2,-2,1)
  return
 }
 if(cheer){cuff(5,2.5,team,3);cuff(5,2.6,trim,.9);rod(team,ax-2,ay,ax,ay+2,2)}
 if(worker){
  cuff(5,2.6,ink,3);cuff(5.5,2.5,vest,1.5)
  rod(vest,ax-3,ay+4,ax+2,ay+4,3)
  rod(light,ax-3,ay+4,ax+2,ay+4,1)
  if(near){
   ox=x-41;oy=y-9
   path(vest,'M28 30 Q28 22 35 23 L40 35 L36 40 L34 30 Z',.85)
   path('f4ff64','M31 25 L34 24 L39 36 L37 39 Z')
  }
 }
 if(bruiser||punk||athlete){cuff(5,2.4,ink,2.9);cuff(5.6,2.6,bruiser?gold:athlete?'ff3e88':metal,1)}
 if(punk){
  ox=ax;oy=ay
  path(ink,'M-5 1 L-4 -4 L0 -6 L4 -4 L5 1 Z',1)
  for(let i of [-3,0,3]){ox=ax+i;path(metal,'M-1 -4 L0 -8 L1 -4 Z',.55)}
 }
 ox=fx;oy=fy
 path(bruiser?'77331f':tan,'M-4 -2 Q-3 -5 1 -4 L4 -3 Q6 1 3 4 L-2 4 L-4 2 Z',1.15)
 path(bruiser?'bc6946':skin,'M-3 -2 Q-2 -4 2 -3 L4 -2 L3 1 L0 2 L-3 1 Z')
 path(bruiser?'ed9961':light,'M-2 -2 L0 -3 L3 -2 Z')
 path(ink,'M0 0 L4 -1 L3 1 L-1 2 Z')
 return
}

joints[near?'front':'back']=[fx-40,bodyY(fy)-72]
if(near){
 joints.shoulder=[ax-40,bodyY(ay)-72]
 joints.elbow=[ex-40,bodyY(ey)-72]
}
ox=oy=0
for(let pad of [1.2,0]){
 let fabric=pad?'090a15':near?'252733':'161824'
 sleeve(fabric,ax,ay,ex,ey,5.2+pad,4+pad)
 sleeve(fabric,ex,ey,fx,fy,4.5+pad,3.4+pad)
}
planes(ax,ay,ex,ey,4.5,'161824','515462')
planes(ex,ey,fx,fy,3.8,'161824','515462')
if(near&&(cross||flex)){
 ox=ax;oy=ay
 path('252733','M-5 1 Q-6 -6 0 -6 Q5 -6 6 0 L3 3 L-4 4 Z')
 path('414451','M-5 0 Q-4 -7 3 -4 L-1 -3 Z')
 path('161824','M-4 1 L0 3 L4 1 L2 4 L-2 4 Z')
 ox=oy=0
}
rod('10121e',ex-2,ey+1,ex+1,ey-1,1)
if(coil) sleeve(near?'515462':'343748',ex+1,ey+2,fx,fy+2,1,.6)
sleeve(near?'515462':'343748',ax-2,ay-2,ex-2,ey-1,1.3,.5)
if(near&&wear){
 ox=ax*.65+ex*.35;oy=ay*.65+ey*.35
 path('0a0a1c','M-4 -2 L4 -4 L2 -2 L4 0 L-3 3 L-1 1 Z')
 path('e08d6c','M-3 -1 L3 -3 L1 -1 L3 0 L-2 1 Z')
 path('a8a2b3','M-4 -2 L3 -4 L-2 -2 L-4 0 Z M-3 2 L3 0 L-2 3 Z')
 if(wear>=2){
  path('bc2232','M-2 -1 L1 -2 L0 3 L-2 7 L-1 2 Z M2 0 L3 1 L2 4 Z')
  rod('89112d',-2,-2,1,-2,1.5)
 }
 if(wear===3){
  ox=ex;oy=ey
  path('100d22','M-4 -3 L4 -4 L2 -2 L4 1 L-3 4 Z')
  path('b95041','M-3 -2 L2 -3 L0 -1 L3 1 L-2 2 Z')
  path('d6b6ad','M-4 -3 L2 -4 L-3 -1 Z M-3 2 L3 1 L-1 3 L-2 5 Z')
 }
 ox=oy=0
}
let len=Math.hypot(fx-ex,fy-ey)||1,dx=(fx-ex)/len,dy=(fy-ey)/len
rod('10121e',fx-4*dx-3*dy,fy-4*dy+3*dx,fx-4*dx+3*dy,fy-4*dy-3*dx,3.4)
ox=fx;oy=fy
path('bb7058','M-5 -3 L-1 -5 L5 -4 L6 -1 L5 4 L1 5 L-5 3 Z',1.25)
path('f3b18a','M-4 -2 L-1 -4 L4 -3 L5 -1 L4 1 L0 1 L-3 3 Z')
path('ffdbad','M-3 -2 L-1 -4 L4 -3 L0 -2 Z')
path('713f42','M-1 1 L5 0 L4 2 L0 2 Z M2 -3 L3 -3 L2 -1 Z')
}

if(!headOnly){leg(1);leg(-1);arm(1)}
headLayer=true
if(cheer){
 ox=x;oy=y
 for(const side of [1,-1]){
  ox=x+(side===1?1:-8);oy=y+side*swing+(side===1?8:0)
  path('b9712f','M-1 1 Q-10 -9 -15 1 Q-16 10 -21 11 Q-11 15 -9 5 Q-7 2 1 6 Z',1.2)
  path('ffd977','M-14 3 Q-13 -5 -4 0 Q-12 -1 -12 6 L-17 10 Z')
 }
}
if(athlete){ox=x;oy=y;path('42223a','M-10 2 Q-22 -8 -23 6 Q-24 18 -31 19 Q-14 23 -14 8 L-7 7 Z',1.2);path('935046','M-19 3 Q-22 18 -28 18 L-21 16 Z')}
if(woman){ox=x;oy=y;path('1e37b5','M-8 4 L4 4 L7 22 L-14 22 L-10 15 Z',1.2)}
headLayer=false
ox=x;oy=y
if(hero){
path('171924','M-2 13 Q-12 8 -17 16 Q-20 21 -14 26 L-4 24 L5 17 Z',1.5)
path('454958','M-16 17 Q-13 10 -6 14 L-12 15 L-17 21 Z')
path('080b15','M-16 20 L-8 15 L2 18 L-10 24 Z')}
let h=hip-x
if(!headOnly){
path(hero?'181a25':bruiser?ink:'17172b',`M-5 14 Q-14 17 -11 25 L${h-11} 38 L${h+10} 39 L11 23 Q11 16 5 15 Z`,1.6)
if(hero){
path('252733','M-9 17 L6 16 L10 22 L9 28 L'+(h+8)+' 35 L'+(h-8)+' 35 L-8 23 Z')
path('0f111a','M-10 16 L2 20 L8 17 L5 23 L-1 24 Z')
path('414451','M-9 16 L0 20 L-2 22 Z')
path('161824','M-9 21 L0 26 L-3 28 L6 31 L-7 34 Z')
path('515462','M3 21 L8 18 L9 23 L8 21 Z M-14 16 Q-10 11 -4 14 L-10 14 Z')

path('11131f','M'+(h-10)+' 34 L'+(h+9)+' 34 L'+(h+9)+' 38 L'+(h-10)+' 38 Z')
path('353847','M'+(h-5)+' 33 L'+(h-1)+' 29 L'+(h+6)+' 29 L'+(h+8)+' 33 Z')
}else if(cheer){
 path(team,'M-11 19 L-5 15 L6 15 L11 18 L9 31 L-10 31 Z',1)
 path(light,'M-8 17 L2 23 L10 17 L10 21 L2 27 L-9 21 Z M-11 29 L9 29 L9 32 L-11 32 Z')
 path(trim,'M-6 16 L3 20 L8 16 L3 23 Z M6 24 L9 22 L9 26 L6 27 Z')
 ox=hip;oy=y+rise*.65
 path(team,'M-11 32 L9 32 L15 44 Q0 47 -17 44 Z',1.2)
 for(let i=-2;i<=2;i++){
  ox=hip+i*5
  path('ff6684','M0 33 L2 43 L-2 43 Z')
  path(ink,'M0 34 L-2 44 L-3 44 Z')
 }
 ox=hip
 path(light,'M-15 41 Q0 44 13 41 L14 43 Q0 46 -16 43 Z')
}else if(worker){
 path('284765','M-11 17 L9 17 L11 36 L-13 36 Z')
 path(vest,'M-12 16 L-6 14 L2 31 L6 15 L12 17 L14 36 L-14 36 Z',1.3)
 path('efef51','M-10 16 L-7 16 L-4 34 L-8 34 Z M7 16 L10 17 L11 34 L8 34 Z M-13 28 H13 V32 H-13 Z')
 path(light,'M-13 29 H13 V31 H-13 Z M-9 17 L-8 17 L-6 28 L-7 28 Z M8 17 L9 17 L10 28 L9 28 Z')
 ox=hip
 rod(ink,-13,36,11,36,5)
 path('b16c31','M-16 35 H-6 V44 H-15 Z M7 35 H13 V41 H7 Z',1)
 path('e4ab5a','M-15 36 H-7 V38 H-15 Z M7 36 H12 V38 H7 Z')
 path(metal,'M0 34 H5 V38 H0 Z M-13 28 H-9 V35 H-13 Z M-16 26 H-6 V30 H-16 Z',.75)
}else if(scientist){
 const tail=-17+2*swing,hem=43+rise*1.5
 path('f4f7ff',`M-11 18 L-4 14 L8 15 L12 22 L10 32 L13 44 L2 44 L0 39 L-2 44 L${tail} ${hem} L-10 32 Z`,1.3)
path('277d89','M-4 16 L7 15 L4 29 Z')
path('a0c5dc','M-7 16 L-3 16 L4 30 L-7 22 L-4 21 Z M7 16 L10 20 L5 29 Z')
path(ink,'M6 25 L10 25 L10 31 L6 31 Z')
path('fb4665','M7 22 L8 22 L8 27 L7 27 Z')
path('a0c5dc',`M${tail+1} ${hem-1} L-4 36 L-7 41 L-1 40 L-3 43 Z`)
path('a0c5dc','M8 33 L10 42 L6 39 Z M-10 33 L0 31 L-6 35 Z')
rod('536d88',2,29,1,42,.8)
rod(badge,3,42,11,42,1.4)
rod(ink,5,32,10,32,1)
for(let j=0;j<3;j++)rod('45617b',3,31+j*3,3.5,31+j*3,1)
ox+=swing
path('182336','M-8 31 H-2 V39 H-8 Z',.7)
path(badge,'M-7 32 H-3 V34 H-7 Z')
path('d9faff','M-7 35 H-5 V38 H-7 Z M-4 35 H-3 V37 H-4 Z')
}else if(prisoner){
path('ff721b','M-11 19 L-6 15 L9 16 L10 36 L-11 37 Z')
if(detail){
 path('ab391b','M-10 22 L-1 25 L-7 27 L0 32 L-10 32 Z')
 path('ffb645','M6 17 L9 18 L9 23 L6 20 L4 21 Z M5 29 H10 L7 30 Z')
}
path(light,'M-4 16 L7 16 L3 23 Z')
path('9d3018','M-9 16 L-3 15 L3 24 L-5 20 Z M3 23 L4 36 L2 36 Z')
path(ink,'M5 24 L10 24 L10 28 L5 28 Z');path(light,'M6 25 L9 25 L9 26 L6 26 Z')
path('953912','M-11 32 L10 32 L10 34 L-11 34 Z')
}else if(elder){
path('2b6665','M-8 16 L10 18 L8 36 L-12 38 Z');path(gold,'M-7 18 L4 30 L3 36 L1 30 Z')
path(ink,'M-12 33 L7 32 L7 35 L-12 36 Z')
}else if(athlete){
path(skin,'M-8 25 L9 25 L7 35 L-8 35 Z')
path(tan,'M-7 28 L2 29 L-5 30 Z M3 27 L4 34 L2 30 Z M4 30 L8 28 L7 31 Z')
path('ed337a','M-8 16 L-4 15 L2 19 L6 15 L10 17 L11 26 L-9 26 Z',1)
path('ff8caa','M-6 17 L1 21 L7 17 L2 24 Z')
path('30182e','M-10 34 L8 33 L9 39 L-11 39 Z')
}else if(punk){
path('e83194','M-4 17 L6 18 L5 34 L-5 34 Z')
path('211f32','M-11 16 L-1 18 L1 34 L-13 34 Z')
path(blue,'M-10 14 L0 19 L-3 30 L-7 22 L-4 22 Z')
path(metal,'M-13 34 L7 34 L7 36 L-13 36 Z');path(ink,'M0 33 L5 33 L5 37 L0 37 Z')
path(light,'M2 21 L6 21 L3 25 L6 25 L1 31 L3 26 L1 26 Z')
}else if(woman){
path('633761','M-10 15 L6 16 L10 24 L6 31 L9 38 L-12 38 L-7 31 Z',1)
path(light,'M-4 16 L6 16 L5 29 Z')
path('b46794','M-7 16 L-1 18 L5 31 L-7 22 L-4 21 Z')
path(gold,'M1 30 L3 30 L3 32 L1 32 Z')
path('ed5192','M2 17 L6 17 L5 21 L1 20 Z')
}else if(id===0){
 path(chair?'47364b':'2b2a42','M-10 20 L-4 15 L7 15 L11 21 L9 37 L3 35 L1 38 L-10 37 Z')
 for(let j=-8;j<10;j+=3)rod('675770',j,21,j-1,36,.5)
 path(light,'M-5 16 L8 16 L4 30 Z')
 path(chair?'a30c3b':'e23424','M0 17 H5 L4 20 L6 26 L4 30 L2 26 L2 20 Z')
 path('ffd674','M2 22 H5 V23 H2 Z M3 31 H5 V33 H3 Z M3 35 H5 V36 H3 Z')
 path('121122','M-6 15 L-10 20 L-6 21 L-8 23 L4 32 Z M8 16 L11 21 L9 22 L11 24 L4 32 Z')
 path('80718a','M-6 15 L-9 20 L-6 20 L-7 23 L3 30 L-5 22 L-4 20 L-7 19 Z M8 16 L10 20 L5 28 Z')
 path(light,'M7 26 L10 24 L10 26 Z')
 path(gold,'M-5 22 L-4 19 L-3 21 L-2 19 L-1 22 Z')
}else if(suit){
path(light,'M-5 15 L6 15 L4 30 Z');path(red,'M0 17 L4 17 L3 20 L5 26 L3 30 L1 21 Z')
path(blue,'M-6 15 L-9 21 L-5 21 L-7 24 L4 33 Z')
path(navy,'M7 16 L10 21 L7 22 L9 24 L4 33 Z')
path(gold,'M2 30 L4 30 L4 32 L2 32 Z');path(light,'M6 24 L10 23 L9 25 Z')
}else{
path('703325','M-12 16 L12 16 L16 23 L10 36 L-9 36 Z',1)
path('b55c39','M-8 18 L1 18 L2 25 Q-7 29 -10 23 Z M3 18 L11 18 L13 24 Q9 27 3 25 Z')
for(let j=0;j<3;j++){oy=y+j*3;path('ba6942','M-3 27 L1 26 L1 29 L-3 29 Z M3 26 L8 27 L7 29 L3 29 Z')}
oy=y
path('211f32','M-15 16 L-6 14 L-4 35 L-14 37 Z M9 15 L15 17 L14 35 L9 36 Z',1)
path(blue,'M-12 15 L-6 14 L-5 26 L-11 21 L-9 20 Z M9 16 L14 18 L10 25 Z')
path(gold,'M-5 16 L2 21 L9 16 L3 23 L1 23 Z M-2 36 L5 36 L5 39 L-2 39 Z')
}

}
headLayer=true
ox=x+2+(resting?.55*Math.sin(angle-.8):0)-2*alarm;oy=y-alarm
if(hero)joints.eye=[ox+4-40,bodyY(oy+18)-.8*(18-9.5)-72]
if(bruiser){
path('a85638','M-10 4 L9 4 L10 10 L12 12 L9 13 L8 17 L-4 18 L-10 10 Z',1.3)
path('211421','M-6 10 L1 14 L9 13 L9 17 L5 19 L-2 18 Z')
path('211421','M-10 13 Q-17 14 -16 8 Q-22 5 -17 0 Q-18 -5 -12 -5 Q-8 -10 -4 -7 Q1 -11 5 -7 Q11 -9 12 -4 Q18 -1 13 4 Q11 8 7 6 Q0 8 -4 6 L-5 11 Z',1.2)
path('4c334b','M-16 3 Q-14 -3 -10 -2 Q-8 -7 -4 -4 Q1 -8 4 -4 Q9 -5 10 -2 Q6 -3 3 0 Q-4 -2 -7 1 Q-12 0 -16 3 Z')
path(light,'M2 9 L9 10 L4 12 Z M3 15 L8 14 L6 15 Z')
path(ink,'M0 7 L10 9 L7 11 L5 10 Z')
path('c97646','M-5 10 Q-10 8 -7 13 L-4 13 Z')
path(gold,'M-8 12 L-5 12 L-6 15 L-8 14 Z')
}else{
path(tan,'M-8 6 Q-6 -2 6 1 L9 6 L9 9 L12 12 L10 13 L9 17 L4 18 L-6 15 Z',1.3)
path(skin,'M-2 5 L8 5 L8 10 L11 12 L8 12 L8 16 L3 16 L-1 13 Z')
path(ink,'M4 14 L9 13 L8 14.5 Z')
if(hero){
path('bc735e','M-10 5 Q-6 -5 7 -2 L10 3 L10 9 L12 12 L10 13 L9 18 L3 20 L-6 16 L-10 13 Z',1.1)
path('f2b48e','M-4 2 L6 0 L9 4 L9 10 L11 11 L8 12 L8 16 L1 15 L-4 11 Z')
path('ffd1a9','M1 2 L7 1 L9 6 L6 5 L3 6 Z')
path('211e26','M-10 10 Q-13 3 -8 -2 L-13 -3 L-5 -4 L-8 -6 L-1 -5 L-3 -7 Q5 -6 8 -3 L7 -5 Q12 -2 10 3 L7 0 L1 1 L-4 2 L-6 9 Z',1)
path('47414a','M-10 2 Q-9 -2 -3 -2 L-6 -4 Q0 -4 5 -2 Q-2 -2 -5 0 Z')
path('574345','M-10 8 L-8 3 L-6 4 L-6 11 L-3 14 L1 15 L3 17 L7 17 L10 14 L9 19 L4 21 L-4 18 L-8 14 Z')
path('332934','M-3 15 L2 17 L4 19 L10 17 L7 20 L3 20 Z')
path('a35c47','M-4 7 L4 9 L1 12 L-3 13 Z M7 8 L9 10 L8 13 L6 12 Z')
path('ffdcaa','M-2 2 L4 1 L7 3 L1 3 Z M7 11 L9 10 L10 12 L8 12 Z')
path('72616a','M-9 1 Q-5 -4 2 -3 L-3 -2 L-6 0 Z M-9 6 L-6 3 L-7 8 Z')
path('352430','M-5 12 Q0 17 4 16 L9 16 L8 19 L3 20 L-3 17 Z')
path('705452','M-4 13 L-2 13 L1 16 L-3 15 Z')
}else if(scientist){
if(staff===1||staff===3){
 if(staff===1){
 path('d7ebf8','M-10 7 Q-31 9 -23 21 Q-17 28 -24 30 Q-10 31 -14 17 Q-17 12 -7 12 Z',1.3)
 path('7292bc','M-19 11 Q-24 16 -18 22 L-18 16 Z')
 path('277d89','M-14 5 L-10 4 L-9 12 L-14 12 Z',1)
 }else{
 path('d7ebf8','M-11 8 Q-14 -3 -3 -6 Q10 -7 11 5 L-4 6 L-3 21 L-14 23 Z',1.2)
 }
 path('d7ebf8','M-10 14 Q-17 -3 -1 -5 Q11 -7 11 5 L7 3 L3 6 L4 2 L-5 10 L-6 13 Z',1.2)
 path('7292bc','M-10 5 Q-8 -4 5 -3 L-3 0 L-7 8 Z')
 path(ink,'M-6 7 L1 8 L5 8 L12 6 L11 11 L7 12 L4 9 L-6 9 Z')
 path('88e5ff','M5 9 L10 8 L9 10 L7 11 Z')
 path('d3155b','M3 14 L10 13 L7 16 Z')
 path(gold,'M-7 12 L-4 12 L-5 17 L-7 16 Z',.5)
}else{
if(palette?.rusk){
 path('171526','M-10 14 Q-19 -3 -6 -5 Q9 -9 12 -1 Q13 4 6 3 Q-3 0 -5 13 Z',1.3)
 path('504766','M-12 3 Q-9 -6 7 -3 Q-5 -2 -12 3 M-10 7 Q-8 0 0 0 Q-7 3 -10 7')
}else if(staff===2){
 path('d7ebf8','M-9 12 Q-16 -5 -2 -4 L9 -6 L7 -3 L12 -4 Q11 3 5 3 L-3 2 L-5 12 Z',1.3)
 path('7292bc','M-9 5 Q-10 -1 2 -2 L-6 2 L-6 6 Z')
 path('d7ebf8','M-6 12 L3 16 L10 14 L9 19 L3 21 L-5 17 Z',1)
}else{
path('d7ebf8','M-10 14 L-15 10 L-12 7 L-18 2 L-12 2 L-14 -5 L-6 -2 L-4 -7 L1 -3 L8 -6 L7 -2 L13 -3 L10 4 L3 2 L-4 7 L-5 13 Z',1.3)
path('7292bc','M-14 3 L-7 5 L-10 -2 L-4 2 L-5 10 Z')
}
path(ink,'M-6 8 L12 6 L12 8 L-6 10 Z')
path('88e5ff','M-3 5 L4 5 L4 11 L1 13 L-3 11 Z M6 5 L12 5 L13 10 L11 12 L6 11 Z',1.25)
path(light,'M-2 6 L2 6 L-2 10 Z M7 6 L11 6 L7 10 Z')
path(ink,'M3 14 L10 13 L7 15 Z M3 16 L8 16 L5 20 Z')
}
}else if(prisoner){
path('382231','M-10 10 Q-14 -5 7 -2 L11 3 L-1 4 L-4 10 Z',detail?1:0)
if(detail){
 path('725161','M-10 4 Q-9 -2 6 0 L8 2 Q1 0 -7 3 L-9 7 Z')
 path('ffdc99','M1 4 L7 4 L9 7 L4 6 Z M7 11 L9 10 L11 12 L8 12 Z')
 path('a3442e','M-4 6 L2 7 L2 11 L-3 13 Z')
 path(ink,'M-4 10 L3 15 L9 14 L9 18 L2 19 L-4 15 Z')
}else{
 path(ink,'M0 6 L10 8 L8 11 L4 11 Z M-4 11 L3 15 L8 15 L9 18 L1 19 Z')
 path(light,'M2 9 L6 9 L4 11 Z')
}
}else if(elder){
path('b3c8dc','M-8 15 Q-16 13 -12 4 L-7 0 L-1 3 L-4 11 Z',1)
path('fff6eb','M-5 11 L3 13 L10 11 Q13 21 5 33 L3 29 L-1 32 L-6 19 Z',1.1)
path('b3c8dc','M-4 15 L3 25 L3 29 L-3 23 Z M6 17 L9 15 L6 27 Z')
path(ink,'M0 7 L11 6 L10 10 L4 11 Z M1 14 L8 14 L5 16 Z')
path('fff6eb','M0 4 L10 5 L9 7 L1 6 Z')
}else if(cheer){
 path('b9712f','M-12 12 Q-17 -3 -3 -4 Q10 -6 12 5 L5 2 L-3 11 L-6 16 Z',1.3)
 path('ffd977','M-11 7 Q-11 -4 6 -2 Q-6 0 -9 9 Z M-5 5 L4 0 L0 5 Z')
 path(team,'M-11 0 L-19 -6 L-20 2 L-13 3 L-8 8 L-6 0 Z',1)
 rod(trim,-13,1,-12,2,3)
 path(ink,'M-1 6 L10 8 L7 11 L3 11 L0 9 L-3 8 Z')
 path(light,'M2 8 L7 9 L5 11 Z')
 path('cb174f','M2 14 L10 13 L7 16 Z');rod(trim,-6,13,-6,15,2)
}else if(worker){
 path('482835','M-11 3 L-4 4 L-2 13 L3 16 L7 16 L10 13 L10 18 L4 21 L-5 17 L-10 11 Z')
 path('482835','M0 15 Q3 11 9 13 L10 15 L5 14 Z')
 path(ink,'M-8 7 H11 L10 11 L3 12 L0 9 L-8 9 Z')
 path('70dbff','M2 8 H10 L7 10 H4 Z');rod(light,5,8,7,8,1)
 path('ffbc18','M-14 5 Q-14 -7 -2 -7 Q10 -7 12 4 L17 5 L16 7 L-15 6 Z',1.5)
 path('eb6914','M-14 3 L12 3 L16 6 L-14 5 Z M-7 -5 L-4 -6 L-4 2 L-7 2 Z')
 path('fff8a0','M-3 -6 Q7 -6 10 2 L5 2 L3 -3 L-3 -4 Z M-13 3 H12 V4 H-13 Z')
}else if(athlete){
path('42223a','M-12 8 Q-14 -5 5 -3 L11 1 L10 6 L6 3 L-4 10 L-6 15 Z',1)
path('ed337a','M-11 1 L-9 -2 L-6 -2 L-9 5 Z')
path(ink,'M0 7 L10 9 L7 12 L4 11 Z');path(light,'M3 9 L6 10 L4 11 Z')
path('d7276b','M3 14 L10 13 L6 16 Z')
}else if(woman){
path('1756ef','M-12 20 L-11 4 Q-10 -7 3 -5 Q12 -5 11 6 L8 4 L-3 10 L-3 19 L-8 16 Z',1.3)
path('62dfff','M-10 5 Q-8 -5 5 -3 L-4 1 L-6 13 L-7 4 Z')
path('081969','M-10 16 L-9 8 L-5 17 Z')
path(ink,'M1 7 L9 6 L7 7 Z M0 8 L9 9 L7 12 L3 11 Z')
path(light,'M3 9 L6 10 L4 11 Z')
path('d3155b','M3 14 L10 13 L7 16 Z')
}else if(punk){
path('623452','M-9 10 Q-14 -3 6 0 L9 5 L-1 6 L-4 12 Z')
path('ef1685','M-10 8 L-16 4 L-12 3 L-17 -3 L-9 -2 L-12 -8 L-4 -5 L-4 -10 L3 -6 L6 -9 L9 -4 L15 -5 L10 4 L5 3 L-3 1 Z',1.3)
path('ff95ce','M-10 -1 L-5 0 L-8 -5 L1 -1 L-2 -7 L5 -2 L10 -3 L8 1 L-1 0 Z')
path(light,'M2 8 L9 10 L5 12 Z',.7);path(ink,'M0 6 L10 9 L7 11 L5 10 Z')
path(light,'M3 14 L8 13 L9 15 L4 16 Z',.6)
path(ink,'M-6 15 L5 18 L4 20 L-6 18 Z')
path(gold,'M-8 11 L-5 12 L-6 16 L-9 15 Z',.7)
}else if(chair){
 path('ce765b','M-8 4 L7 1 L10 8 L9 9 L12 12 L10 13 L9 18 L3 19 L-6 14 Z',1)
 path('ffbd86','M1 4 H8 L9 10 L11 12 L6 12 L2 16 L-3 11 Z M3 16 H9 L8 18 H5 Z')
 path('87839b','M-8 14 L-12 5 L-16 2 L-10 2 L-14 -4 L-6 -2 L-8 -7 L2 -4 Q13 -6 11 4 L2 3 L-4 7 L-5 14 Z',1.3)
 path('fff5da','M-13 -3 L-1 0 L-5 -5 L5 -3 Q10 -3 10 2 L5 0 L-3 2 Z M-11 4 L-3 3 L-8 8 Z')
 path(ink,'M-1 5 L9 8 L7 11 L2 10 L5 9 Z M4 14 L10 13 L9 15 Z')
 path('fff6da','M3 8 H8 L7 9 H5 Z')
 path('804139','M-1 11 L4 12 L1 14 Z M1 4 L7 5 L5 6 Z')
 path(skin,'M-5 9 Q-10 7 -7 12 L-4 14 Z',.7)
}else{
path('21182e','M-9 13 L-12 4 L-15 0 L-8 0 L-11 -4 Q0 -7 12 -2 L10 4 L0 4 L-4 10 Z',1)
path('574967','M-9 4 Q-7 -3 8 0 L-4 2 Z')
path(ink,'M-6 7 L12 6 L10 11 L3 12 L0 9 L-6 9 Z')
path(blue,'M2 8 L10 7 L7 9 L4 10 Z');path(light,'M6 8 L10 7 L8 8.5 Z')}
if(id===0&&!chair){
path(metal,'M-8 6 Q-4 5 -4 12 L-7 14 L-8 11 Z',.8)
path(cyan,'M-7 8 L-5 8 L-5 11 L-7 11 Z')
path('65414e','M-2 13 L3 15 L9 15 L8 18 L3 18 Z')
path('574967','M-10 -3 Q0 -5 10 0 L3 -1 L-5 1 Z M-10 2 L-3 3 L-7 5 Z')
path(ink,'M-7 6 L12 5 L10 11 L5 12 L0 10 L-1 8 L-7 8 Z')
path('365184','M1 7 L10 6 L8 10 L4 10 Z')
path('9beaff','M3 7 L8 6 L5 10 Z M8 9 L10 6 L9 9 Z')
rod('efae65',-6,6,10,5,.8)
rod('8a869e',-8,10,-8,15,1.4);rod('8a869e',-8,15,-5,18,1.2)}
path(skin,'M-4 10 Q-8 7 -7 12 L-4 14 Z',.7)
}
if(detail){
 const clench=flex||strike||hit||jab||kneel||wind>.35
 const glasses=scientist||worker||id===0&&!chair
 if(!hero&&!prisoner){
  if(!glasses)path(bruiser?'d77b49':'ffdaac','M0 11 L5 12 L1 13 Z M9 10 L11 12 L9 12 Z')
  if(bruiser)path('4c334b','M-12 -2 Q-7 -9 -3 -5 Q2 -9 6 -5 L1 -5 L-5 -3 Z')
  if(punk)path('ffe3f7','M-9 -2 L-5 0 L1 -2 L-5 2 Z')
  if(athlete)path('935046','M-9 4 Q-4 -3 5 0 L0 1 L-7 6 Z')
  if(elder)path('fff6eb','M-4 13 L1 18 L0 24 Z M4 18 L9 15 L6 20 Z')
  if(worker)path('fff7ab','M-10 1 Q-10 -4 -7 -4 L-8 1 Z')
 }

 path('8c473c','M-5 10 Q-8 8 -6 12 L-4 12 Z')
 if(alarm&&!hurt&&!ko){
  const r=alarm
  const lip=14.2+6*r
  path(ink,`M1 15 Q4 12 9 14 Q12 ${lip+1} 7 ${lip+1} Q1 ${lip} 1 15Z`,.8)
  if(r>.4){
   path('ff6778',`M3 ${lip-1} Q5 ${lip-3} 8 ${lip} Q6 ${lip+1} 3 ${lip-1}Z`)
   path(light,'M3 14 L8 14 L7 15 L4 15 Z')
  }
  if(r===1){
   const dx=bruiser||cheer||scientist?-21:-16
   ox+=dx;oy-=2
   path('21beff','M0 -3 Q-6 4 -4 8 C-2 13 5 10 4 5 Q3 2 0 -3Z',1.3)
   path('edffff','M0 -1 Q-5 6 -2 8 L-1 5Z M1 7 L3 6 L2 9Z')
   ox-=dx;oy+=2
  }
 }
 if(glasses){
  if(hurt||ko)path('f3ffff','M3 7 L7 9 L5 10 L9 12 L7 10 L9 9 Z')
  else path('f3ffff','M5 8 L8 7 L5 10 Z')
  if(ko)path(ink,'M2 15 Q6 13 9 15 L7 18 L4 17 Z')
  else if(hurt||clench&&!alarm){
   path(ink,'M1 14 L10 13 L8 17 L3 17 Z')
   path(light,'M3 15 L9 14 L8 15.5 L4 16 Z')
  }
 }else if(ko){
  path(ink,'M-1 9 Q3 12 8 9 Q6 14 -1 10 Z')
  path(ink,'M3 15 Q6 13 9 15 L8 17 L4 17 Z')
 }else if(hurt){
  path(ink,'M-1 6 L8 9 L1 12 L3 10 L-1 10 L4 9 Z')
  path(ink,'M2 15 Q6 11 10 14 L9 18 L4 18 Z')
  path('d74b44','M4 17 L8 16 L8 17 Z')
 }else{
  path(light,'M0 8 L8 8 L7 11 Q3 13 0 8 Z',.85)
  path(hero?'245381':'502239','M4 8 H8 L7 11 L5 12 L4 10 Z')
  path('ffffff','M5 9 H6.5 V10.4 H5 Z')
  if(alarm){
   // Keep the profile eye intact and lift just the inner brow.
   path(ink,`M-1 6 Q4 ${5-alarm} 9 ${8-4*alarm} L7 ${9-3*alarm} L1 8 Z`)
  }else path(ink,clench?'M-2 4 L4 6 L9 9 L5 9 L0 7 Z':'M-1 6 Q4 5 9 8 L7 9 L1 8 Z')
  if(retch){
   path(ink,'M3 13 L10 13 L10 19 L5 18 Z')
   path('e24c49','M4 16 L9 17 L9 18 L6 18 Z')
  }else if(clench&&!alarm){
   path(ink,'M1 15 Q6 12 10 13 L9 16 L3 17 Z')
   path(light,'M3 15 L9 14 L8 15.5 L4 16 Z')
  }else if(!alarm)path(athlete||woman||cheer?'b7194a':'37232b','M1 15 L6 13 L10 14 L6 14.5 L3 16 Z')
 }
 if(wear&&powerKey!=='ICE'&&powerKey!=='VENOM'&&powerKey!=='SHADOW'){
  path('95243a','M-3 9 L2 12 L-2 11 L1 14 Z')
  if(wear>=2)path('aa2031','M-3 4 L4 4 L2 5 L1 8 L0 5 Z M7 16 L8 19 L6 18 Z')
  if(wear===3)path('ed3737','M6 6 L8 4 L7 8 Z M2 12 L6 12 L4 14 Z')
 }
}
if(woman)path(gold,'M-7 12 L-4 12 L-5 17 L-7 16 Z',.5)

headLayer=false
if(fitted&&!headOnly){
 ox=x;oy=y
 path('100f24','M-8 16 L-4 17 L3 19 L9 17 L6 20 L-3 19 Z')
 if(hero){
  path('565368','M-15 16 L-9 13 L-3 16 L-9 15 Z M5 27 L10 23 L7 30 Z M-5 36 L3 33 L7 34 Z')
  rod('9692ac',1+5*coil,21,1+h*coil,36,.7)
  if(coil){
   rod('454958',-6,21,2+coil*4,25,1.7*coil)
   rod('161824',-4,31,6,27,2*coil)
  }
  path('c94c42','M'+(h-9)+' 34 h2.4 v3.5 h-2.4 Z')
  path('9699a1','M-16 17 Q-12 11 -6 13 Q-12 13 -16 19 Z')
  if(wear>=2)path('861c39','M-12 17 L-8 13 L-3 16 L-6 16 L-6 21 L-8 16 Z')
  rod('ffe6b7',5+2*coil,19,6+swing+2*coil,28,1)
  rod('e8d0ff',-2+4*coil,19,-1+rise+3*coil,27,.8)
  if(wear===3){
   path('9c1b32','M-9 30 L-5 34 L-3 32 L3 38 L-7 37 Z M3 21 L7 20 L5 29 Z')
   path('c6b2b3','M-10 34 L-6 37 L-4 35 L-1 39 L-7 38 L-9 40 Z')
  }
 }else if(punk||bruiser){
  rod('9b89a1',-4,18,2,24,1);rod('ccc4c4',2,24,7,19,1)
  rod('fff69a',2,24,2,26,1.7)
 }else if(athlete||cheer){
  rod(light,7,19,9,20,.8);rod(light,6,20,8,21,.8)
 }else if(prisoner){
  path('a63318','M-7 24 L3 27 L-4 26 Z M-4 32 L9 30 L4 32 Z')
  rod('ffbc7a',3,22,3,31,.8)
  if(detail){
   path('ffe1b3','M5 24 H10 V27 H5 Z')
   for(let k=0;k<3;k++)rod(ink,6+k*1.3,24.5,6+k*1.3,26,.6)
  }
 }else if(elder){
  rod('7ac6b4',-9,25,-10,32,1);rod('daa963',4,29,4,31,1.5)
 }
}
// The Chairman's near arm is animated with the pink syringe.
if(!headOnly&&!chair)arm(-1)
g.restore();return joints||grip
}
