// Continuous walk poses from the original AniCraft character paths. One cycle = 12 phase units.
function walkPose(g,id,step,flex=0,palette=null){
const ink='100f24',navy='262842',blue='49547b',gold='ffbd16',light='fff7dd',red='f22f42',wine='931838',skin='ffbc84',tan='bc5a41',metal='b4cde0',cyan='50faff'

let ox=0,oy=0,grip
const hero=id<0,suit=id===0||id>=4,bruiser=id===1,punk=id===2,woman=id===3
const prisoner=id===4,elder=id===5,athlete=id===6,scientist=id===7,staff=palette?.staff||0
const angle=step*Math.PI/6,rise=Math.sin(angle),swing=Math.cos(angle),hip=40
const y=9-1.5*rise*rise+(punk?3:elder?4:woman||bruiser?1:0)
const x=hip+(hero||punk||elder?4:bruiser?2:1)
function color(hex){
 const tint=palette?.get(parseInt(hex,16))
 return '#'+(tint===undefined?hex:tint.toString(16).padStart(6,'0'))
}
function path(fill,d,w=0){
 const p=new Path2D(d)
 g.setTransform(2,0,0,2,ox*2,oy*2)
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

function leg(side){
 // Plant the shoe at a constant ground speed, then ease it forward on the return.
 const cycle=(step/6+(side<0?1:0))%2
 const u=Math.max(0,cycle-1)
 const lift=Math.sin(u*Math.PI)
 const foot=hip+(cycle<=1?7-14*cycle:-7+14*u*u*(3-2*u))
 const up=4.5*lift*lift
 const knee=hip+(foot-hip)*.52+2.6+up*.83
 const ky=55-up*.64-.7*rise*rise
ox=0;oy=0
let col=hero?(side===1?'234363':'386594'):prisoner?(side===1?'bb3b17':'ff7016'):athlete?'241635':woman?(side===1?'301932':'593364'):side===1?'191932':suit?'242438':navy
for(let k of [0,1]){
rod(k?col:ink,hip+side*3,y+36,knee,ky,k?9:11)
rod(k?col:ink,knee,ky,foot,67-up,k?7:9)}
rod(hero?'7297b8':prisoner?'ffad49':athlete?'da4382':bruiser?blue:side===1?navy:blue,knee-2,ky,foot-2,65-up,1.6)
ox=foot;oy=67-up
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
if(hero)path('bbc4ca','M-3 -1 L1 0 L6 -1 L0 1 Z')
}
function arm(side){
let near=side<0,ax=x+side*6,ay=y+22,ex=ax-side*swing*6-2,ey=ay+10,fx=ex+7,fy=ey+(hero?-5:6)
if(punk){ey-=1;fy=ey-6;fx+=1}

if(bruiser){ax+=side*5;ex+=side*7;ey+=1;fy-=4;fx+=side*6}

if(flex&&near){
 ex+=(-5+40-ex)*flex;ey+=(y+34-ey)*flex
 fx+=(51-fx)*flex;fy+=(y+21-fy)*flex
}else if(flex){
 // Keep the guard clear of the torso as the walking cycle swings back.
 ex=x+11-swing*1.25;ey=y+33
 fx=ex+6;fy=y+24+rise
}

if(!hero){
 const carry=near

 let upper=bruiser?11.8:10.1,lower=bruiser?11.4:10.6
 ax=x+side*(bruiser?8.4:5.6);ay=y+21.2
 if(carry){
  fx=x+(bruiser?6:7)+swing*1.2
  fy=ay+(athlete?9:7.6)+rise*.9

 }else if(!near){
  ex=ax+2-swing*3;ey=ay+9;fx=ex+5;fy=ey+5
 }
 let dx=fx-ax,dy=fy-ay,d=Math.hypot(dx,dy)||1
 let len=Math.min(upper+lower-.24,Math.max(7.8,d))
 dx/=d;dy/=d;fx=ax+len*dx;fy=ay+len*dy
 let along=(upper*upper-lower*lower+len*len)/(2*len)
 let out=Math.sqrt(Math.max(0,upper*upper-along*along))
 let sign=carry?1:((ex-ax)*(-dy)+(ey-ay)*dx>0?1:-1)
 ex=ax+along*dx-sign*dy*out;ey=ay+along*dy+sign*dx*out
 if(carry)grip=[fx-40,fy-72]
 ox=oy=0
 let base=scientist?'f4f9ff':prisoner?'ff771a':elder?'357374':athlete||punk?skin:woman?'663963':bruiser?'a95737':navy
 let lightSide=scientist?'b3ccdc':prisoner?'ffb645':elder?'61a9a1':athlete||punk?'ffe0aa':woman?'a96291':bruiser?'dd8355':blue
 let shoulder=bruiser?5.8:athlete||woman?3.55:4.15,elbow=shoulder*.75,wrist=bruiser?3.35:2.55
 for(let pad of [1.15,0]){
  sleeve(pad?ink:base,ax,ay,ex,ey,shoulder+pad,elbow+pad)
  sleeve(pad?ink:base,ex,ey,fx,fy,elbow+.18+pad,wrist+pad)
 }
 sleeve(lightSide,ax-shoulder*.42,ay-1,ax*.25+ex*.75-elbow*.42,ay*.25+ey*.75,shoulder*.27,.44)
 sleeve(lightSide,ex,ey-1.55,ex*.4+fx*.6,ey*.4+fy*.6-1.45,.76,.38)
 let bx=(fx-ex)/lower,by=(fy-ey)/lower
 function cuff(f,w,color,r){let q=fx-f*bx,z=fy-f*by;rod(color,q-w*by,z+w*bx,q+w*by,z-w*bx,r)}
 if(id===0){cuff(4.7,2.35,light,1.9);cuff(5.7,2,gold,.9)}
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

ox=oy=0
for(let pad of [1.2,0]){
 let fabric=pad?'090a15':near?'252733':'161824'
 sleeve(fabric,ax,ay,ex,ey,5.2+pad,4+pad)
 sleeve(fabric,ex,ey,fx,fy,4.5+pad,3.4+pad)
}
if(flex) sleeve(near?'515462':'343748',ex+1,ey+2,fx,fy+2,1,.6)
sleeve(near?'515462':'343748',ax-2,ay-2,ex-2,ey-1,1.3,.5)
let len=Math.hypot(fx-ex,fy-ey)||1,dx=(fx-ex)/len,dy=(fy-ey)/len
rod('10121e',fx-4*dx-3*dy,fy-4*dy+3*dx,fx-4*dx+3*dy,fy-4*dy-3*dx,3.4)
ox=fx;oy=fy
path('bb7058','M-5 -3 L-1 -5 L5 -4 L6 -1 L5 4 L1 5 L-5 3 Z',1.25)
path('f3b18a','M-4 -2 L-1 -4 L4 -3 L5 -1 L4 1 L0 1 L-3 3 Z')
path('ffdbad','M-3 -2 L-1 -4 L4 -3 L0 -2 Z')
path('713f42','M-1 1 L5 0 L4 2 L0 2 Z M2 -3 L3 -3 L2 -1 Z')
}

leg(1);leg(-1);arm(1)
if(athlete){ox=x;oy=y;path('42223a','M-10 2 Q-22 -8 -23 6 Q-24 18 -31 19 Q-14 23 -14 8 L-7 7 Z',1.2);path('935046','M-19 3 Q-22 18 -28 18 L-21 16 Z')}
if(woman){ox=x;oy=y;path('1e37b5','M-8 4 L4 4 L7 22 L-14 22 L-10 15 Z',1.2)}
ox=x;oy=y
if(hero){
path('171924','M-2 13 Q-12 8 -17 16 Q-20 21 -14 26 L-4 24 L5 17 Z',1.5)
path('454958','M-16 17 Q-13 10 -6 14 L-12 15 L-17 21 Z')
path('080b15','M-16 20 L-8 15 L2 18 L-10 24 Z')}
let h=hip-x
path(hero?'181a25':bruiser?ink:'17172b',`M-5 14 Q-14 17 -11 25 L${h-11} 38 L${h+10} 39 L11 23 Q11 16 5 15 Z`,1.6)
if(hero){
path('252733','M-9 17 L6 16 L10 22 L9 28 L'+(h+8)+' 35 L'+(h-8)+' 35 L-8 23 Z')
path('0f111a','M-10 16 L2 20 L8 17 L5 23 L-1 24 Z')
path('414451','M-9 16 L0 20 L-2 22 Z')
path('11131f','M'+(h-10)+' 34 L'+(h+9)+' 34 L'+(h+9)+' 38 L'+(h-10)+' 38 Z')
path('353847','M'+(h-5)+' 33 L'+(h-1)+' 29 L'+(h+6)+' 29 L'+(h+8)+' 33 Z')
rod('9699a1',0,21,-1+rise,29,.85);rod('b4b6b9',6,20,5+rise,27,.85)
}else if(scientist){
path('f4f7ff','M-11 18 L-4 14 L8 15 L12 22 L10 32 L13 44 L2 44 L0 39 L-2 44 L-16 44 L-10 32 Z',1.3)
path('277d89','M-4 16 L7 15 L4 29 Z')
path('a0c5dc','M-7 16 L-3 16 L4 30 L-7 22 L-4 21 Z M7 16 L10 20 L5 29 Z')
path(ink,'M6 25 L10 25 L10 31 L6 31 Z')
path('fb4665','M7 22 L8 22 L8 27 L7 27 Z')
path('a5cfdf','M-14 42 L1 40 L-2 44 L-15 44 Z')
}else if(prisoner){
path('ff721b','M-11 19 L-6 15 L9 16 L10 36 L-11 37 Z')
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

ox=x+2;oy=y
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
path('864d43','M-4 8 L2 9 L3 12 L0 13 Z')
path(light,'M0 8 L8 9 L6 12 L2 11 Z',.55)
path('245381','M4 8 L7 9 L6 12 L4 11 Z')
path('a0ebff','M5 9 L6 9 L6 10 L5 10 Z')
path('37242b','M-1 6 L4 7 L8 9 L5 9 L0 8 Z')
path('b06a53','M8 9 L9 12 L7 13 L10 13 L11 12 Z')
path('553939','M1 15 L4 13 L9 13 L10 15 L5 14 Z')
path('613535','M3 15 L9 15 L7 16 L4 16 Z')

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
if(staff===2){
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
path('382231','M-10 10 Q-14 -5 7 -2 L11 3 L-1 4 L-4 10 Z')
path(ink,'M0 6 L10 8 L8 11 L4 11 Z M-4 11 L3 15 L8 15 L9 18 L1 19 Z')
path(light,'M2 9 L6 9 L4 11 Z')
}else if(elder){
path('b3c8dc','M-8 15 Q-16 13 -12 4 L-7 0 L-1 3 L-4 11 Z',1)
path('fff6eb','M-5 11 L3 13 L10 11 Q13 21 5 33 L3 29 L-1 32 L-6 19 Z',1.1)
path('b3c8dc','M-4 15 L3 25 L3 29 L-3 23 Z M6 17 L9 15 L6 27 Z')
path(ink,'M0 7 L11 6 L10 10 L4 11 Z M1 14 L8 14 L5 16 Z')
path('fff6eb','M0 4 L10 5 L9 7 L1 6 Z')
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
}else{
path('21182e','M-8 13 Q-16 -3 0 -3 L12 -1 L9 5 L0 4 L-3 10 Z')
path('574967','M-9 4 Q-7 -3 8 0 L-4 2 Z')
path(ink,'M-6 7 L12 6 L10 11 L3 12 L0 9 L-6 9 Z')
path(blue,'M2 8 L10 7 L7 9 L4 10 Z');path(light,'M6 8 L10 7 L8 8.5 Z')}
if(id===0){
path(metal,'M-8 6 Q-4 5 -4 12 L-7 14 L-8 11 Z',.8)
path(cyan,'M-7 8 L-5 8 L-5 11 L-7 11 Z')
path('65414e','M-2 13 L3 15 L9 15 L8 18 L3 18 Z')
path('9beaff','M3 7 L8 7 L5 9 Z')}
path(skin,'M-4 10 Q-8 7 -7 12 L-4 14 Z',.7)
}
if(woman)path(gold,'M-7 12 L-4 12 L-5 17 L-7 16 Z',.5)

arm(-1);g.restore();return grip
}
