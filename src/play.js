const rakePoses=[[-3,4,-3,-15,38,-9,32,-0.3],[-4,5,-4,-17,37,-14,28,-0.65],[-6,6,-5,-19,35,-17,22,-1],[-6,7,-5,-20,31,-15,16,-1.17],[-3,6,-4,-17,27,-8,12,-1.06],[0,4,-2,-11,22,1,9,-0.76],[3,1,0,1,17,16,9,-0.52],[6,0,3,14,15,28,12,-0.28],[9,1,5,22,22,37,21,-0.06],[11,3,6,25,32,40,34,0.25],[12,5,7,22,41,37,46,0.55],[12,7,7,16,46,27,55,0.88],[11,8,7,9,49,15,60,1.11],[10,8,6,2,48,6,59,1.17],[9,7,5,-4,47,1,56,1.01],[8,6,4,-8,45,-3,53,0.78],[6,5,3,-10,44,-1,48,0.5],[4,4,2,-11,43,0,43,0.32],[2,3,1,-11,42,0,38,0.15],[1,1,0,-10,41,0,33,-0.1]]
const names={
 punch:'SERUM FIST',SPEED:'IMPACT DASH',FIRE:'FIRE BURST',ICE:'FREEZE RUSH',
 LASER:'SEARING SIGHT',SPIKE:'TIMBER SPIKE',ACID:'ACID HEAVE',BREATH:'STORM EXHALE',MICRO:'MICROWAVE BREATH',SWARM:'BUG SWARM',VOID:'BLACK HOLE',VENOM:'VENOM STRIKE',SHADOW:'SHADOW STRIKE',
 BOLT:'SHOCK FINGERS',METAL:'STEEL SPIKES',CLAW:'RAZOR SWIPE'
}
const colors={SHADOW:'#a6aaff',VENOM:'#ffee31',VOID:'#ba85ff',SWARM:'#ffce36',MICRO:'#ff538d',METAL:'#b8ddff',BREATH:'#64ffe2',CLAW:'#ff932d',ACID:'#9aff12',SPIKE:'#ffbc62',ICE:'#77deff',FIRE:'#ff812d',BOLT:'#c098ff',LASER:'#ff5270',SPEED:cyan}
const outfits=new Map()
const hoodieTones=new Map([
 [0x181a25,0],[0x161824,0],[0x171924,0],[0x252733,1],
 [0x454958,2],[0x343748,2],[0x353847,2],[0x414451,2],
 [0x515462,3],[0x9699a1,3],[0xb4b6b9,3]
])
// The atlas and effect masks use two samples per world unit. Vector art uses four.
// Keep the atlas coordinate system for all source rectangles and attachment points.
const cellW=224,cellH=152,artScale=2
function cellCanvas(scale=1){
 const img=document.createElement('canvas')
 img.width=cellW*scale;img.height=cellH*scale
 return img
}
function cropCell(img,sx,sy,sw,sh,...dest){
 const scale=img.width/cellW
 c.drawImage(img,sx*scale,sy*scale,sw*scale,sh*scale,...dest)
}
// Checkpoints restore the look of the current chapter. Rampage keeps its
// cumulative count as it alternates between lab and street.
function battleWear(){
 if(rampage)return Math.min(3,Math.floor(score/15))
 if(executiveFloor||boss?.chair)return 3
 if(inside||arrival)return 2
 return street||score>=10?1:0
}
// WALK_SOURCE
let heroStride=0,foeStride=3
const walkStep=phase=>Math.floor(phase*4)%48/4
function outfit(n,p,wear=battleWear(),running=false){
 const charging=n>=170&&n<206
 const flex=charging?Math.floor(16*charge+1e-8)/16:0
 const shake=flex===1?Math.round(2*Math.sin(time*64))*.28:0
 const key=[wear,p,n,flex,shake,running].join(':')
 if(outfits.has(key))return outfits.get(key)
 const cell=cellCanvas(artScale),ctx=cell.getContext('2d')
 const step=charging?(n-170)%12:n<12?n:0
 let tones={VENOM:[0x071b21,0x195444,0x92ce35,0xffee31],VOID:[0x090715,0x281950,0x8d44e6,0xdcbaff],SWARM:[0x0b0916,0x342633,0xe9a51b,0xffe672],MICRO:[0x29132e,0x721b48,0xff4376,0xffc558],METAL:[0x0e1627,0x30415b,0x91b4ce,0xe5fbff],BREATH:[0x072734,0x146273,0x6effdd,0xcaffff],CLAW:[0x191121,0x342031,0xff8522,0xffb542],ACID:[0x142518,0x38631d,0xa4ff17,0x55b621],SPIKE:[0x291820,0x784324,0x488348,0xf4a33a],ICE:[0x081f58,0x227cce,0x7feaff,0xe3ffff],FIRE:[0x230e22,0x9d162c,0xff4d11,0xffcb37],BOLT:[0x170932,0x523298,0x9766ff,0xffed55],LASER:[0x1e0e2a,0x921246,0xff254a,0x403559],SPEED:[0x071c37,0x13518c,0x21efd5,0xe4fffd]}[p]
 // Recolor paths before rasterization, including antialiased edge pixels.
 const palette=tones?new Map([...hoodieTones].map(([k,v])=>[k,tones[v]])):null
 cell.joints=walkPose(ctx,-1,step,flex,palette,0,wear,null,charging?step:n,p,0,0,0,shake,running)
 if(p==='SHADOW'){
  ctx.globalCompositeOperation='source-atop'
  ctx.fillStyle='#040311f4';ctx.fillRect(0,0,cell.width,cell.height)
  ctx.globalCompositeOperation='source-over'
 }
 // Limit cached four-sample poses on phones. A full walk loop has 48 steps.
 if(outfits.size>=56)outfits.delete(outfits.keys().next().value)
 outfits.set(key,cell);return cell
}
const glowMasks=new WeakMap()
// Reuse one small surface. Tint the visible face of the sprite without
// baking a moving light into the cached pose or covering the charge glow.
const lightLayer=document.createElement('canvas').getContext('2d')
lightLayer.canvas.width=400;lightLayer.canvas.height=352
const sceneLights=[]
function lightFighter(img,left,top){
 if(!sceneLights.length)return
 const tr=c.getTransform(),worldX=tr.e/2
 let total=0
 const g=lightLayer,w=img.width/artScale,h=img.height/artScale
 for(const lamp of sceneLights){
  const strength=lamp[3]*(1-Math.abs(worldX-lamp[0])/lamp[2])
  if(strength<.025)continue
  if(!total)g.clearRect(0,0,w,h)
  const dir=(lamp[0]-worldX)*Math.sign(tr.a)
  const mid=-left*2+Math.max(-62,Math.min(62,dir*2))
  const tint=g.createRadialGradient(mid,h*.11,0,mid,h*.11,h*.82)
  tint.addColorStop(0,lamp[1]);tint.addColorStop(1,lamp[1]+'00')
  g.globalAlpha=strength;g.fillStyle=tint;g.fillRect(0,0,w,h)
  total+=strength
 }
 if(!total)return
 g.globalAlpha=1;g.globalCompositeOperation='destination-in'
 g.drawImage(img,0,0,w,h);g.globalCompositeOperation='source-over'
 c.save();c.shadowBlur=0;c.globalCompositeOperation='screen'
 c.drawImage(g.canvas,0,0,w,h,left,top,w/2,h/2);c.restore()
}
function attackLighting(){
 const strike=boss?.phase==='strike'
 const move=strike?boss.move:kind
 if(!strike&&fin<=0&&fx<=0)return
 const t=strike?boss.age:fin>0?1.25-fin:.24-fx
 const col=colors[move]
 if(!col||move==='SHADOW'||move==='VOID')return
 const flash=move==='BOLT',ice=move==='ICE',fire=move==='FIRE'
 const strength=flash?.48+.52*Math.exp(-5*t):Math.min(1,t*9,Math.max(0,1-t)*(ice?3:1.5))
 const a=Math.min(232,victim),hue=fire?'#ff6617':ice?'#68eaff':flash?'#d4bcff':col
 sceneLights.push([a,hue,220,strength*.69])
 c.save();c.globalCompositeOperation='screen'
 if(flash)rect(0,0,240,352,'#ad98ff39')
 streetGlow(a,265,fire||flash?176:112,fire||flash?155:96,hue,strength*.62)
 streetGlow(60,285,75,85,hue,strength*.36)
 streetGlow(a,324,89,22,hue,strength*.78)
 if(ice||fire||flash){
  for(let j=0;j<35;j++){
   c.globalAlpha=strength*(.25+.5*grit[j])
   rect(a+grit[j+18]*94-53,318+grit[j+126]*24,3+grit[j+80]*16,1,hue)
  }
 }
 c.restore()
}
// Build a two-source-pixel edge from the current silhouette. The enemy
// tint buffer changes in place, so reuse the canvas, not the previous mask.
const rim=document.createElement('canvas').getContext('2d')
const bruteLayer=document.createElement('canvas').getContext('2d')
bruteLayer.canvas.width=400*artScale;bruteLayer.canvas.height=352*artScale
rim.canvas.width=404;rim.canvas.height=356
const neonEdge=rim.createLinearGradient(12,14,152,116)
neonEdge.addColorStop(0,'#ff6095');neonEdge.addColorStop(.5,'#ffe3ab');neonEdge.addColorStop(1,'#52cafa')
const labEdge=rim.createLinearGradient(65,0,65,148)
labEdge.addColorStop(0,'#edffff');labEdge.addColorStop(.58,'#91eaff');labEdge.addColorStop(1,'#77afda')
function fighterRim(img,left,top){
 const w=img.width/artScale+4,h=img.height/artScale+4
 rim.clearRect(0,0,w,h)
 rim.drawImage(img,0,2,w-4,h-4);rim.drawImage(img,4,2,w-4,h-4)
 rim.drawImage(img,2,0,w-4,h-4);rim.drawImage(img,2,4,w-4,h-4)
 rim.globalCompositeOperation='source-in'
 rim.fillStyle=!inside?neonEdge:executiveFloor?'#fff5dcbd':labEdge;rim.fillRect(0,0,w,h)
 rim.globalCompositeOperation='source-over'
 c.drawImage(rim.canvas,0,0,w,h,left-1,top-1,w/2,h/2)
}
function chargeAura(img,col){
 let mask=glowMasks.get(img)
 if(!mask){
  mask=cellCanvas()
  const m=mask.getContext('2d')
  m.drawImage(img,0,0,cellW,cellH);m.globalCompositeOperation='source-in'
  m.fillStyle=col;m.fillRect(0,0,mask.width,mask.height)
  glowMasks.set(img,mask)
 }
 const pulse=.5+.5*Math.sin(time*7)
 const strength=.74+.26*pulse
 c.save()
 c.globalAlpha=strength
 c.shadowColor=col;c.shadowBlur=16+8*pulse
 c.drawImage(mask,-40,-72,112,76)
 c.shadowBlur=6
 c.drawImage(mask,-40,-72,112,76)
 c.shadowBlur=0
 const r=1.2+pulse*.55
 for(let i=0;i<8;i++){
  let a=i*Math.PI/4
  c.drawImage(mask,-40+r*Math.cos(a),-72+r*Math.sin(a),112,76)
 }
 c.globalCompositeOperation='lighter'
 c.globalAlpha=strength*.38
 c.scale(1,.19);aura(0,0,33,col);c.restore()
 c.save()
 for(let i=0;i<14;i++){
  let t=(time*.96+i*.618)%1
  c.globalAlpha=strength*Math.sin(Math.PI*t)
  let x=(i%2?1:-1)*(17+9*Math.sin(i*35)+4*Math.cos(t*6+i))
  ribbon(i%3?col:white,1,x,-t*79,x+1,-t*79-3-i%4)
 }
 c.restore()
}
const serumBlue='#28bcff'
// Match the near knuckles of each frame in the 24-frame cross.
const crossKnuckles=[[-19,32],[-19,32],[-20,32],[-20,31],[-19,31],[-17,32],[-6,34],[11,32],[29,30],[46,28],[51,26],[53,24],[54,23],[54,23],[52,24],[47,26],[39,28],[31,30],[23,31],[18,31],[13,31],[9,31],[6,31],[4,30]]
function serumFist(x,y,strength){
 c.save()
 c.translate(x,y)
 c.globalAlpha*=strength
 c.shadowColor='#008cff';c.shadowBlur=5
 c.save();c.globalAlpha*=.38
 aura(0,0,11+charge*4,serumBlue)
 c.restore()
 c.lineJoin='round';c.lineCap='round'
 for(let i=0;i<2;i++){
  c.beginPath()
  for(let j=0;j<10;j++){
   const a=time*3+i*Math.PI+j*.28
   const r=6+charge+Math.sin(j*13.8+time*18+i)*1.35
   c.lineTo(Math.cos(a)*r,Math.sin(a)*r)
  }
  c.strokeStyle='#00cfff';c.lineWidth=2;c.stroke()
  c.save();c.shadowBlur=0
  c.strokeStyle='#ecffff';c.lineWidth=.85;c.stroke();c.restore()
 }
 c.restore()
}
function heroForm(n,x,activePower=power,spit=0,kneel=0,portrait=false){
 let change=pickup>0&&pickup<=1.15
 let bend=change?Math.min(1,(1.15-pickup)/.26,Math.max(0,(pickup-.24)/.34)):0
 if(change)n=bend>0?39+Math.ceil(8*bend):12
 if(kneel>0){bend=kneel;n=39+Math.ceil(8*bend)}
 let flex=n>=170,frame=n
 if(flex)n=(n-170)%12
 let p=fin||fx>0&&colors[kind]?kind:activePower
 if(change&&pickup>.59)p=''
 let hue=colors[change?drop:p]
 let tremble=bend*bend*Math.sin(time*83)*1.6
 let hx=6+(n===14?10:n===13?-3:0)+bend*13,hy=-63+(n===13?4:n===14?2:n<12?-1.5*Math.sin(n*Math.PI/6)**2:0)+bend*19
 c.save();c.translate(x+tremble,321)
 if(p==='SHADOW')shadeSmoke(0,-2,1)
 if(p==='CLAW')tigerTail(n,bend,flex?charge:0)
 if(change){
 let strength=Math.min(1,pickup*5,(1.15-pickup)*7)
 c.save();c.globalAlpha=strength
 aura(0,-30,57,hue)
 for(let i=0;i<22;i++){
 let k=(time*1.7+i*.618)%1,a=Math.cos(i*78)*32*(1-k*.5)
 ribbon(i%3?hue:white,1.4,a,-k*82,a+2,-k*82-3-i%6)}
 c.scale(1,.18);c.beginPath();c.arc(0,0,25+10*Math.sin(time*13),0,7);c.strokeStyle=hue;c.lineWidth=4;c.stroke();c.restore()
 }
 c.save();c.imageSmoothingEnabled=true
 let img=outfit(frame,p,portrait?0:battleWear(),!!approach&&!portrait)
 if(flex||n>=60&&n<=80){
  hx=img.joints.eye[0]-4
  hy=img.joints.eye[1]-9
 }
 fighterRim(img,-40,-72)
 if(hue&&!flex){c.shadowColor=hue;c.shadowBlur=change?22:5}
 // The aura signals a charged attack even before the target is in range.
 if(!portrait&&attackAvailable())chargeAura(img,hue||serumBlue)
 if(change){c.drawImage(img,-40,-72,112,76);c.shadowBlur=8}
 c.drawImage(img,-40,-72,112,76)
 if(!portrait&&p!=='SHADOW')lightFighter(img,-40,-72)
 c.restore()
 if(!p&&!change&&(n<=12||n>=60&&n<=80)){
  const {front,back}=img.joints
  if(back[0]-front[0]>7||flex)serumFist(...back,.72)
  serumFist(...front,1)
 }
 if(flex)glowingArm(...img.joints.front,colors[p]||serumBlue)
 if(p==='METAL'&&!change){
  const firing=fin>0||boss?.phase==='strike'||guardHit
  const wrist=firing?30:img.joints.front[0]
  const y=firing?-40:img.joints.front[1]
  const [sx,sy]=firing?[-6,-39]:img.joints.shoulder
  const [elbow,ey]=firing?[12,y+7]:img.joints.elbow
  limb(sx,sy,elbow,ey,10,'#526683')
  limb(elbow,ey,wrist,y,11,'#96adca')
  ribbon('#faffff',2,elbow-2,ey-4,wrist,y-4)
  for(let i=1;i<=3;i++)ribbon('#344766',1.5,wrist-i*3-2,y+i-3,wrist-i*3+2,y+i+5)
  disc(wrist,y,7,ink);disc(wrist,y,5,'#dff5ff')
  for(let j=-1;j<=1;j++)ribbon('#284867',1.6,wrist-1,y+j*3,wrist+5,y+j*3)
  if(held)aura(wrist+5,y,5+charge*11,cyan)
 }
 if(p==='SHADOW')shadeEyes(hx+4,hy+9)
 if(p==='VENOM')cobra(hx,hy,spit)
 if(p==='VOID'&&!change&&n<143){
  c.save()
  c.shadowColor='#aa55ff';c.shadowBlur=5
  ribbon('#f4dbff',1.5,hx+4,hy+9,hx+8,hy+10,hx+10,hy+8)
  for(let i=0;i<12;i++){
   const a=i*2.4+time*2.5,r=20+4*Math.sin(i+time*3)
   disc(Math.cos(a)*r,hy+24+Math.sin(a)*r*1.35,i%3?.6:1,i%3?colors.VOID:white)
  }
  c.restore()
 }
 if(p==='SWARM'&&!change&&n<143){
  for(let i=0;i<7;i++){
   const angle=time*(4+i*.27)+i*2.4
   drawBug(hx-5+Math.cos(angle)*(19+i),hy+8+Math.sin(angle*1.6)*18,.86,time,i)
  }
 }
 if(p==='MICRO'&&!change&&n<143){
  const r=5+charge*4+Math.sin(time*15)*.7
  c.save();c.globalAlpha=.77
  aura(hx+11,hy+13,r,colors.MICRO)
  for(let i=0;i<3;i++){
   c.beginPath();c.arc(hx+6,hy+13,r*.45+i*3,-.61,.61)
   c.strokeStyle=i===0?'#fff79f':colors.MICRO;c.lineWidth=1.2;c.stroke()
  }
  c.restore()
 }
 if(p==='BREATH'){
  const mouth=n>=143?23:hx+9,my=n>=143?-42:hy+15
  aura(mouth,my,held?14:7,colors.BREATH)
  if(n<143)for(let j=0;j<5;j++){
   const u=(time*1.8+j*.21)%1
   c.globalAlpha=1-u
   ribbon(colors.BREATH,1,mouth+u*12,my-j*.5,mouth+4+u*13,my-u*7-j)
  }
  c.globalAlpha=1
 }
 if(p==='CLAW')clawForm(flex?frame:n,hx,hy,img.joints.front)
 if(p==='ACID'&&n<143){
 let a=hx+9,b=hy+14
 aura(a,b,held?13:7,slime)
 ribbon(slime,2,a-5,b,a,b-1,a,b+3)
 for(let j=0;j<5;j++){
 let z=(time*1.7+j*.29)%1
 disc(a-6+Math.sin(j*22)*10,b-25*z,1+j%2,slime)}
 }
 if(p==='SPIKE'&&!change){
  const growth=flex?charge:fin?Math.max(0,1-(1.25-fin)*7):0
  spikeBranch(...img.joints.front,growth,flex?charge:0)
 }
 if(p==='FIRE'){
 aura(hx,hy-6,23,'#ff4a05')
 for(let k=0;k<3;k++){
 let h=1-k*.27
 c.save();c.translate(hx,hy+4);c.scale(1,h)
 c.fillStyle=['#ff310a','#ff9b00','#fff681'][k];c.beginPath();c.moveTo(-11,1)
 for(let j=0;j<5;j++){
 let a=-11+j*4.7,b=-15+Math.sin(time*14+j*23)*5-Math.sin(j*.9)*6
 c.quadraticCurveTo(a-4,-8,a-5+Math.cos(time*17+j)*3,b)
 c.quadraticCurveTo(a+2,b+6,a+5,-7)}
 c.lineTo(10,0);c.fill();c.restore()}
 for(let i=0;i<6;i++){let z=(time*2+i*.37)%1;rect(hx-15*z+Math.sin(i)*10,hy-10-23*z,2,2,gold)}
 }
 if(p==='ICE'){
 for(let j=-2;j<=2;j++){
 let a=hx+j*4
 ribbon('#52caff',0,a-4,hy+2,a-5,hy-14+Math.abs(j)*3,a+4,hy+1)
 ribbon('#efffff',0,a,hy,a-5,hy-14+Math.abs(j)*3,a+2,hy-3)}
 for(let i=0;i<8;i++){let a=Math.sin(i*25+time)*23,b=-78+((i*31+time*29)%77);ribbon(white,1,a-2,b,a+2,b);ribbon(white,1,a,b-2,a,b+2)}
 }
 if(p==='BOLT'){
 let seed=Math.floor(time*14)
 for(let s of [-1,1]){
 let a=s*14+4*Math.sin(seed+s),b=-30+bend*11
 arc(hx,hy-5,hx+s*15,hy+4,seed+s,.65);arc(hx+s*15,hy+4,a,b,seed+s,.65);arc(a,b,s*11,-4,seed+s*8,.75)
 }
 if(n===14)arc(3,-40,46,-42,seed)
 }
 if(p==='LASER'){
 const [eyeX,eyeY]=img.joints.eye
 aura(eyeX,eyeY,12,'#ff003b')
 ribbon(red,4,eyeX-4,eyeY,eyeX+6,eyeY);ribbon(white,1.5,eyeX,eyeY,eyeX+9,eyeY)}
 c.restore()
}


let fin=0
function elemental(p){return p==='ICE'||p==='FIRE'||p==='BOLT'}
function ribbon(color,width,...pts){
 c.beginPath();c.moveTo(pts[0],pts[1])
 for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
 if(!width){c.fillStyle=color;c.fill()}
 else{c.lineJoin=c.lineCap='round';c.strokeStyle=color;c.lineWidth=width;c.stroke()}
}
function aura(x,y,r,col){
 let g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(1,col+'00');rect(x-r,y-r,r*2,r*2,g)
}
function arc(a,b,u,v,seed,width=.8,forks=0){
 const dx=u-a,dy=v-b,L=Math.hypot(dx,dy)||1
 const rand=i=>Math.sin(seed*58.31+i*173.13)
 let count=Math.max(4,Math.ceil(L/6)),pts=[a,b]
 for(let i=1;i<count;i++){
  let f=i/count,offset=rand(i)*Math.min(6,L*.14)*Math.sin(Math.PI*f)**.55
  let x=a+dx*f-dy/L*offset,y=b+dy*f+dx/L*offset
  pts.push(x,y)
  if(forks&&i%4===2){
   let s=rand(i+5)>0?1:-1,r=9+6*rand(i+9)
   arc(x,y,x+(dx*.8-dy*s)*r/L,y+(dy*.8+dx*s)*r/L,seed+i,.48)
  }
 }
 pts.push(u,v)
 ribbon('#711cff42',width*7,...pts)
 ribbon('#9545ffad',width*3.6,...pts)
 ribbon('#7beaff',width*1.9,...pts)
 ribbon('#ffffff',width,...pts)
}
function corona(x,y,r,t){
 aura(x,y,r*2.3,'#992aff');aura(x,y,r*1.35,'#6dedff')
 for(let i=0;i<4;i++){
  let a=i*Math.PI/2+t*4,b=a+1.57
  arc(x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(b)*r,y+Math.sin(b)*r,i+Math.floor(t*17),.65)
 }
 disc(x,y,Math.round(r*.42),'#eaffff')
}
function glowingArm(x,y,col){
 let pulse=charge===1?.5+.5*Math.sin(time*10):0
 c.save()
 c.globalCompositeOperation='lighter'
 c.globalAlpha=.14+.24*charge+.09*pulse
 c.shadowColor=col;c.shadowBlur=10
 // Keep the hoodie fabric visible beneath the fist glow.
 c.globalAlpha*=.55
 aura(x,y,10+charge*9+pulse*3,col)
 c.restore()
 c.save()
 c.globalAlpha=.4+.6*charge
 for(let i=0;i<8;i++){
  let t=(time*1.6+i*.618)%1,a=i*2.4+time*2,r=8+t*9
  let u=x+Math.cos(a)*r,v=y+Math.sin(a)*r
  ribbon(i%2?col:white,1,u,v,u+1.2,v-1.8)
 }
 c.restore()
 if(power==='BOLT')lightningCharge(x+4,y)
}
function lightningCharge(x,y){
 let r=2+charge*5
 for(let i=0;i<9;i++){
  let a=i*2.4+time*3,z=(time*2+i*.38)%1,d=r+19*(1-z)
  ribbon(i%2?'#fff6ae':'#99ecff',1, x+Math.cos(a)*d,y+Math.sin(a)*d,x+Math.cos(a+.1)*(d+4),y+Math.sin(a+.1)*(d+4))
 }
 arc(-5,y+13,x,y,Math.floor(time*19),.9,1)
 corona(x,y,r,time)
}
function electrocute(t,rear=false){
 let seed=Math.floor(t*19)+(rear?13:0),fall=Math.max(0,(t-.91)/.34),pulse=Math.sin(t*7)**2
 let x=victim+Math.max(0,(rear?176:130)-victim)*(1-Math.exp(-t*24))+Math.sin(t*78)*1.35
 let lift=fall?0:Math.sin(Math.PI*t/.91)*7
 c.save()
 shadow(x)
 if(!fall){
  let tip=rear?x-pairGap:102
  if(!rear)aura(98,279,20,'#ab51ff')
  for(let i=-1;i<=1;i++){
   let y=279+i*5,end=tip-Math.abs(i)*2
   if(!rear)ribbon(ink,4,92,279+i*2,96,279+i*4,end,y)
   if(!rear)ribbon('#ffdd91',2.25,92,279+i*2,96,279+i*4,end,y)
   aura(end,y,6,'#aeffff');disc(end,y,1,'#ffffff')
   arc(end,y,x-6,282-lift+i*17,seed+13*i,i?.92:1.5,1)
  }
  for(let i of [-1,1]){
   let d=(x-99)*.52
   if(!rear)arc(101,279+i*5,101+d,279+i*(14+6*pulse),seed+i,.58,1)
   arc(x+i*7,313-lift,x+i*(27+9*pulse),322,seed+2*i,.9,1)
  }
 }
 c.translate(x,321-lift)
 for(let i=0;i<24;i++){
  let a=i*2.4,z=(i*.38+t*1.7)%1,r=16+z*34
  c.globalAlpha=(1-z)*(1-fall)
  ribbon(i%3?'#9beeff':'#fff484',1.3,Math.cos(a)*r,-36+Math.sin(a)*r,Math.cos(a)*(r+6),-36+Math.sin(a)*(r+6))
 }
 c.globalAlpha=1
 c.rotate(fall*fall*1.51+Math.sin(t*52)*.05*(1-fall))
 aura(0,-35,53,'#631dfd')
 if(!fall)for(let s of [-1,1]){
  arc(0,-68,s*23,-41,seed+s,.85,1)
  arc(s*23,-41,s*9,-5,seed+9*s,.78,1)
 }
 c.save();c.filter='brightness(.14)';sprite(cast[previous].walk,0,0,true);c.restore()
 if(!fall){
  for(let s of [-1,1])ribbon('#151128',7,0,-40,s*10,-41,s*17,-35,s*22,-48)
  c.globalAlpha=.7+.3*pulse
  bones()
  c.globalAlpha=1
  for(let i of [-1,1]){aura(-3+i*4,-55-i,4,'#6d31ff');disc(-3+i*4,-55-i,1,cyan)}
 }else{
  c.globalAlpha=Math.max(0,1-2*fall);bones()
  arc(0,-61,7,-12,seed,.7)
 }
 c.restore()
}
// Render once per power. All cue offsets are in seconds from the attack pose.
const powerClips=new Map()
function renderPower(key){
 const rate=32000,tau=Math.PI*2
 const size=Math.ceil(rate*({SPEED:.66,LASER:.68}[key]||1.42))
 const L=new Float32Array(size),R=new Float32Array(size)
 let seed=key.charCodeAt(0)+key.length*31
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 // Exponential pitch sweeps, resonant filtered noise and frequency modulation.
 function voice(t,d,lo,hi,g,attack=.004,pan=0,end=pan,q=0,fm=0,decay=2){
  let phase=0,z1=0,z2=0,f=lo,mul=(hi/lo)**(1/(rate*d)),a=Math.floor(t*rate),n=Math.ceil(d*rate)
  for(let j=0;j<n&&a+j<size;j++){
   let u=j/n,p=pan+(end-pan)*u,w=tau*f/rate,s
   if(q){
    const alpha=Math.sin(w)/(2*q),k=1/(1+alpha)
    const input=alpha*k*(rand()*2-1)
    s=input+z1
    z1=2*Math.cos(w)*k*s+z2
    z2=-input-(1-alpha)*k*s
   }else{
    phase+=w
    s=Math.sin(phase+fm*Math.sin(phase*2.017)*(1-u))
   }
   f*=mul
   const v=g*s*Math.min(1,j/(attack*rate))*Math.pow(1-u,decay)
   L[a+j]+=v*Math.sqrt(1-p);R[a+j]+=v*Math.sqrt(1+p)
  }
 }
 const air=(t,d,f,h,g,a=.003,p=0,r=p,q=.66)=>voice(t,d,f,h,g,a,p,r,q)
 function hit(t,level=1,p=.24){
  voice(t,.29,156,37,.36*level,.002,p,p,0,.36,4)
  air(t,.18,1000,115,.94*level,.002,p)
  air(t,.055,5200,820,.29*level,.001,p)
 }
 if(key==='SPEED'){
  air(0,.23,220,7300,1.1,.096,-.95,.95)
  voice(0,.22,2200,102,.13,.055,-.86,.95)
  hit(.093,1.1,.55)
  air(.14,.46,3600,145,.78,.034,.96,-.94)
  voice(.175,.37,380,46,.17,.02,.76,-.38)
 }else if(key==='LASER'){
  for(let s of [-1,1]){
   voice(0,.265,2100+s*100,132+s*5,.115,.003,s*.34,s*.15,0,1.6)
   voice(.07,.35,930+s*24,83,.064,.005,s*.4,.36)
  }
  air(.01,.22,7500,1500,.32,.025,-.2,.4)
  hit(.085,.8)
  voice(.13,.48,1300,85,.064,.008,.4,-.3,0,3)
 }else if(key==='ICE'){
  air(0,.39,650,7500,.5,.058,-.5,.45)
  voice(0,.31,450,1950,.083,.023,-.46,.36)
  hit(.24,.62)
  for(let j=0;j<9;j++){
   let f=780*1.14**j
   voice(.24+j*.046,.37,f,f*1.02,.078,.004,rand()-.5)
   air(.25+j*.046,.08,6600,2000,.17)
  }
  hit(.83,.91);air(.83,.38,7600,2700,.53)
  for(let j=0;j<32;j++){
   let f=1250+rand()*5150,t=.83+rand()**2*.4,p=rand()*1.7-.85
   voice(t,.06+rand()*.21,f,f*.95,.069,.001,p,p,0,.48)
  }
 }else if(key==='FIRE'){
  air(0,.45,240,2400,1.34,.073,-.6,.43)
  voice(.006,.35,74,199,.25,.052,-.34,.28,0,.65)
  hit(.24,1.4);air(.24,1.1,550,102,1.45,.04)
  voice(.245,.83,90,32,.24,.018,.14,.35,0,1)
  for(let j=0;j<44;j++)air(.26+rand()*.93,.026+rand()*.065,1300+rand()*5000,420,.06+rand()*.25,.001,rand()-.4)
 }else if(key==='BOLT'){
  hit(.015,.67)
  for(let j=0;j<17;j++){
   let t=.0526*j,p=rand()-.5
   let v=.68+.32*Math.cos(14*t)
   air(t,.084,3400+rand()*3700,360,.54*v,.001,p,-p)
   voice(t,.098,340+rand()*180,109,.139*v,.001,p,-p,0,4)
   voice(t,.083,130,119,.11,.003,p)
  }
  hit(.91,1.18);air(.915,.44,3300,108,.6)
 }else if(key==='METAL'){
  // A short ratchet before the three launches, then steel ringing on impact.
  air(0,.052,8400,1300,.68,.001,-.48)
  voice(.018,.079,610,165,.15,.001,-.48,-.28,0,2.2)
  for(let i=0;i<3;i++){
   const t=.06+i*.065
   const ring=[1568,1976,2349][i]
   voice(t+.15,.4,ring,ring*.989,.092,.001,.46,.23,0,.09,3)
   voice(t+.152,.15,ring*2.61,ring*2.59,.038,.001,.38)
   voice(t,.21,2850+i*420,790,.21,.002,-.58,.58,0,.23)
   air(t,.14,7700,950,.85,.002,-.6,.65)
   hit(t+.15,.86)
  }
  hit(.88,.85)
 }else if(key==='SHADOW'){
  // A low sweep beneath the street, then the grab and two tearing sounds.
  voice(0,.38,142,39,.3,.04,-.65,.68,0,1.2)
  air(0,.35,350,2800,.78,.11,-.7,.72,1.3)
  air(.2,.34,3200,420,.78,.06,.68,.38)
  hit(.46,.64,.4)
  for(const side of [-1,1]){
   air(.635,.25,6400,440,.91,.018,.32,side*.86)
   voice(.64,.2,390,64,.18,.006,.36,side*.73,0,3)
  }
  hit(.66,1.1);air(.89,.34,2600,190,.64,.035,.61,-.54)
  hit(1.09,.48)
 }else if(key==='VENOM'){
  air(0,.49,4900,8700,.55,.06,-.5,-.3,2)
  for(const t of [.115,.147]){
   air(t,.22,1550,5900,.76,.015,-.48,.52)
   voice(t,.15,660,135,.14,.004,-.45,.5,0,1.2)
  }
  air(.27,.28,3100,320,.83,.005,.4)
  for(let j=0;j<19;j++){
   const t=.31+j*.027,f=125+j*19+rand()*70
   voice(t,.082,f,f*2.35,.092,.01,.34,.38,0,.42)
  }
  voice(.44,.4,96,370,.16,.09,.32,.36,0,1.7)
  hit(.85,1.25)
  air(.85,.42,7200,465,.91,.001,.4)
  for(let i=0;i<20;i++)voice(.89+rand()*.35,.062,680+rand()*340,125,.077,.001,rand()-.45)
 }else if(key==='VOID'){
  // Jaw clicks, a rising suction sound, then a low gulp and a closing snap.
  for(const t of [.04,.114]){
   voice(t,.075,460,92,.19,.002,-.36,-.36,0,2)
   air(t,.05,4100,740,.41,.002,-.36)
  }
  // Each rush crosses from the enemy to Jack faster as the vortex closes.
  for(const [t,d,g] of [[.09,.52,.68],[.39,.44,.79],[.67,.34,.92]]){
   voice(t,d,290,2750,g,d*.55,.8,-.7,.86,0,.68)
   voice(t+d*.33,d*.67,1650,145,g*.94,d*.17,.35,-.65,1.35,0,.94)
   voice(t,d,96,52,.135,d*.47,.58,-.4,0,.5,.8)
  }
  voice(.84,.205,540,5200,.59,.144,.56,-.5,.72,0,.43)
  voice(.6,.45,330,45,.19,.16,.3,-.42,0,1.8)
  hit(1.015,.96,-.4)
  voice(1.03,.17,103,251,.14,.013,-.4,-.4,0,1.1)
  air(1.1,.064,3500,780,.43,.001,-.45)
 }else if(key==='SWARM'){
  air(0,.13,440,1390,.59,.034,-.44)
  // Detuned wingbeats sweep from Jack to the target.
  for(let i=0;i<16;i++){
   const t=.025*i,f=175+rand()*155
   voice(t,.65,f,f*(1.15+rand()*.7),.072,.085,-.55,.6,0,2.3,.8)
   voice(t,.58,2*f,1.7*f,.034,.08,-.45,.72,0,.7)
  }
  air(.06,.55,1850,610,.47,.04,-.55,.48)
  for(let i=0;i<31;i++){
   const t=.24+rand()*.49
   air(t,.048,4300,450,.51,.001,.36)
   voice(t,.055,220+rand()*180,68,.12,.001,.32)
  }
  // Separate the departing insects into a few audible flybys.
  for(let j=0;j<5;j++){
   const t=.69+j*.046,p=j%2?.85:-.84,f=340+j*43
   voice(t,.30,f*1.42,f*.55,.105,.044,.34,p,0,1.65,1.4)
   air(t,.24,2800,850,.17,.035,.34,p)
  }
  hit(.96,.68)
  for(let i=0;i<7;i++)voice(.99+i*.026,.09,820+rand()*600,350,.115,.002,.3,.5,0,.52)
 }else if(key==='MICRO'){
  // Two close oscillators beat together as the beam heats up.
  voice(.08,.68,565,1450,.092,.09,-.38,.44,0,.22,.75)
  voice(.08,.68,571,1466,.072,.09,-.38,.44,0,.22,.75)
  voice(0,.21,105,690,.24,.05,-.45,.1,0,.6)
  for(let j=0;j<8;j++){
   let t=.1+j*.067
   voice(t,.15,380+j*24,248,.16,.012,-.38,.52,0,1.2)
   voice(t,.11,810+j*37,590,.07,.006,-.32,.55)
  }
  air(.24,.92,5700,930,.45,.08,.32)
  for(let j=0;j<26;j++)air(.29+rand()*.72,.028,4200+rand()*2600,740,.46,.001,.3)
  for(let j=0;j<11;j++){
   const t=.56+rand()*.47,f=620+rand()*880
   voice(t,.038,f,f*2.15,.078,.001,.29,.43,0,.17)
   air(t,.06,7200,2500,.22,.001,.4)
  }
  hit(.99,.85)
 }else if(key==='BREATH'){
  // A deep pressure pulse underneath the wind, followed by the skull landing.
  voice(.09,.32,232,52,.21,.012,-.55,.47,0,.26)
  air(.2,.46,455,145,.76,.024,-.26,.62,2.3)
  for(const [t,g] of [[1.14,.19],[1.215,.09]]){
   voice(t,.092,408,268,g,.001,.35,.35,0,.8)
   voice(t,.078,1225,985,g*.64,.001,.35)
  }
  air(0,.14,540,1820,.55,.055,-.5)
  air(.1,.7,2150,250,.95,.07,-.62,.76)
  air(.13,.54,720,135,.93,.045,-.5,.5,1.4)
  voice(.11,.49,108,41,.2,.04,-.3,.4)
  for(let j=0;j<17;j++){
   const t=.83+rand()*.36
   voice(t,.083,620+rand()*710,352,.16,.001,.25,.4,0,.43)
   air(t,.047,4850,900,.37,.001,.32)
  }
 }else if(key==='SPIKE'){
  air(0,.27,400,4900,.76,.04,-.42,.35,1.65)
  voice(.02,.235,1060,380,.087,.032,-.4,.45)
  hit(.23,1.2)
  for(let [t,f] of [[.23,380],[.233,705],[.24,1370],[.32,320],[.365,625]]){
   voice(t,.13,f,f*.81,.13,.001,.3,.3,0,.31,4)
   air(t,.054,f*3,f,.76,.001,.28,.28,2)
  }
  hit(.855,.64);hit(.928,.35)
 }else if(key==='ACID'){
  air(.26,.21,980,315,.72,.006,.33)
  for(let j=0;j<6;j++){
   const t=.73+j*.076
   voice(t,.088,133+j*17,460+j*34,.092,.009,.31,.42,0,.44)
  }
  voice(0,.34,155,49,.19,.034,-.34,0,0,3)
  air(.11,.68,490,1940,.9,.048,-.48,.3)
  air(.265,1.1,6100,1650,.34,.064,.26)
  for(let j=0;j<40;j++){
   let t=.18+rand()*.98,f=125+rand()*rand()*590,p=rand()-.4
   voice(t,.035+rand()*.09,f,f*(1.6+rand()),.046+rand()*.067,.005,p)
  }
 }else if(key==='CLAW'){
  // Rough, overlapping low harmonics give the windup a growl.
  for(let h=1;h<=5;h++){
   voice(0,.19,83*h,142*h,.095/h,.028,-.33,.08,0,2.7)
   voice(.15,.37,142*h,56*h,.14/h,.025,.08,.38,0,3.1)
  }
  air(.05,.45,690,260,.41,.072,-.31,.28,2)
  voice(0,.4,116,69,.18,.044,-.21,.25,0,4)
  for(let j=0;j<3;j++){
   let t=.122+j*.053
   air(t,.23,6400,250,.87,.022,-.67,.72,1.2)
   voice(t,.22,1580+j*275,130,.079,.019,-.5,.6,0,.32)
  }
  hit(.265,1.33)
  air(.33,.42,1400,260,.52,.01,.35)
  hit(.93,.87)
 }
 // Short room reflections and a soft peak limit keep the layers together.
 const dryL=L.slice(),dryR=R.slice()
 for(let i=0;i<size;i++){
  let a=dryL[i],b=dryR[i]
  if(i>1013){a+=dryR[i-823]*.16;b+=dryL[i-1013]*.16}
  if(i>2621){a+=dryR[i-2621]*.09;b+=dryL[i-2377]*.09}
  const fade=Math.min(1,(size-i)/400)
  L[i]=.76*Math.tanh(a*1.42)*fade;R[i]=.76*Math.tanh(b*1.42)*fade
 }
 return {L,R,rate}
}
function powerSound(key){
 if(!ac)return
 if(!powerClips.has(key)){
  const {L,R,rate}=renderPower(key),buffer=ac.createBuffer(2,L.length,rate)
  buffer.copyToChannel(L,0);buffer.copyToChannel(R,1)
  powerClips.set(key,buffer)
 }
 const src=ac.createBufferSource()
 src.buffer=powerClips.get(key);src.connect(ac.destination);src.start()
}
function skull(){
 c.save();c.translate(-3,-55);c.rotate(-.14)
 c.lineJoin='round';c.lineCap='round'
 const ivory='#fffbed',shade='#afaabd',dark='#161323'
 // A continuous outline keeps the skull solid as it tumbles.
 c.beginPath();c.moveTo(-9,2)
 c.bezierCurveTo(-13,-5,-8,-11,0,-11)
 c.bezierCurveTo(8,-11,12,-5,9,2)
 for(const [x,y] of [[10,4],[7,6],[6,11],[3,13],[-4,13],[-7,10],[-7,6],[-10,4]])c.lineTo(x,y)
 c.closePath();c.strokeStyle=dark;c.lineWidth=2.2;c.stroke()
 c.shadowBlur=0;c.fillStyle=ivory;c.fill()
 ribbon(shade,0,3,-10,8,-8,10,-4,9,2,10,4,6,5,7,2,6,-6)
 ribbon(shade,0,-9,3,-5,5,0,5,6,4,7,9,3,12,-4,12,-6,8)
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  ribbon(dark,0,1,-1,6,-3,8,-1,7,2,4,3,1.5,2)
  ribbon(shade,.8,1,-2,6,-4,8,-3)
  ribbon(dark,0,6,5,9,4,7,7,5,8)
  c.restore()
 }
 ribbon(dark,0,0,2,2,5,.6,5.5,0,5,-1,5.5,-2,5)
 ribbon(dark,0,-5,6,5,6,5,10,3,11,-3,11,-5,10)
 for(let x=-3.6;x<=3.7;x+=1.8){
  ribbon(ivory,1.15,x,6,x,7.3)
  ribbon(ivory,1.15,x*.9,10.3,x*.9,11.2)
 }
 ribbon('#89859c',.7,-3,-10,-1,-7,-3,-6,-2,-4)
 c.restore()
}
function bones(){
 skull()
 const w='#fffdee'
 ribbon(w,3,-3,-43,1,-28,0,-20)
 for(let side of [-1,1]){
 let s=side
 ribbon(w,2.4,0,-40,s*10,-41,s*17,-35,s*22,-48)
 disc(17*s,-35,2,w)
 for(let j=-1;j<2;j++)ribbon(w,1.3,s*22,-48,s*(22+j*3),-53+Math.abs(j))
 for(let j=0;j<4;j++)ribbon(w,1.7,0,-38+j*3,s*(8-j*.6),-37+j*3,s*(7-j*.6),-35+j*3)
 ribbon(w,3,0,-22,s*6,-20,s*10,-12,s*8,-3,s*13,-2)
 disc(s*10,-12,2,w)
 }
}
function flame(x,y,r,t){
 c.save();c.translate(x,y);c.scale(r,r)
 for(let [col,k] of [['#ed2c14',1],['#ff9510',.76],['#fff483',.46]]){
 let a=Math.sin(t*20+x)*.6
 ribbon(col,0,-k,0,-k*.6,-k*1.7,-k*.3,-k*1.1,k*a,-k*2.9,k*.6,-k*1.2,k,-k*1.7,k*.85,0,0,k*.4)}
 c.restore()
}
function impactWave(x,y,col,t,r=34){
 if(t<0||t>=.3)return
 const u=t/.3,reach=4+r*(1-(1-u)**3)
 c.save();c.translate(x,y);c.globalCompositeOperation='lighter'
 c.globalAlpha=.72*(1-u)**2
 aura(0,0,reach+10,col)
 c.shadowColor=col;c.shadowBlur=6
 c.rotate(.24)
 for(let i=0;i<3;i++){
  c.beginPath();c.ellipse(0,0,reach*.56,reach,0,i*2.1+u,i*2.1+1.85+u)
  c.lineWidth=(1-u)*2+.35;c.strokeStyle=i===1?white:col;c.stroke()
 }
 c.shadowBlur=0;c.globalAlpha=1-u
 for(let i=0;i<15;i++){
  const a=i*2.4,dist=reach*(.45+i%5*.18),x=Math.cos(a)*dist,y=Math.sin(a)*dist
  ribbon(i%3?col:white,0,x,y,x*.73-1,y*.74,x*.74+1,y*.74+1)
 }
 c.restore()
}
function energyShot(x,y,ice,t){
 const col=ice?'#43ceff':'#ff6816'
 c.save();c.translate(x,y)
 c.globalCompositeOperation='lighter'
 c.globalAlpha=.68;aura(-3,0,27,col);c.globalAlpha=1
 for(let i=0;i<17;i++){
  const u=(i*.618+t*4)%1,h=(i%7-3)*3,s=Math.sin(i*9+t*37)*4
  c.globalAlpha=(1-u)*.9
  ribbon(i%3?col:white,0,2,h,-12-u*34,h+s,-6-u*16,h*.55)
 }
 c.globalAlpha=1;c.globalCompositeOperation='source-over'
 c.rotate(t*12)
 if(ice){
  for(let i=0;i<6;i++){
   c.rotate(Math.PI/3)
   ribbon('#238aff',0,0,-16,6,-4,0,4,-6,-4)
   ribbon('#a9fcff',0,0,-16,5,-4,0,3)
   ribbon(white,1,0,-13,0,0)
  }
 }else{
  for(let i=0;i<5;i++){
   c.rotate(Math.PI*.4)
   c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(-18,-11,6,-14)
   c.quadraticCurveTo(-3,-10,9,0);c.fillStyle=i%2?'#ff5024':'#ff9a18';c.fill()
  }
 }
 const core=c.createRadialGradient(0,0,2,0,0,10)
 core.addColorStop(0,'#fff');core.addColorStop(.6,ice?'#dcffff':'#fff893');core.addColorStop(1,col)
 c.fillStyle=core;c.beginPath();c.arc(0,0,10,0,Math.PI*2);c.fill()
 c.restore()
}
function eyeBeam(x,y,t){
 const [dx,dy]=outfit(12,'LASER').joints.eye
 const a0=50+dx,b0=321+dy
 c.save();c.lineCap='round'
 c.shadowBlur=10;c.shadowColor='#ff133b'
 for(const [w,col] of [[8,'#ff003570'],[4,'#ff1744'],[1.45,'#fff7ec']])ribbon(col,w,a0,b0,x,y)
 c.globalCompositeOperation='lighter'
 aura(a0,b0,14,'#ff1c41')
 for(let i=0;i<8;i++){
  const u=(i*.618+t*6)%1,a=a0+(x-a0)*u,b=b0+(y-b0)*u
  ribbon('#ff828e',.8,a,b-4+i%3*4,a+6,b-4+i%3*4)
 }
 c.restore()
}
function elementAttack(t,rear){
 let u=victim
 if(kind==='BOLT')return electrocute(t,rear)
 c.save()
 if(t<.24){
 if(!rear)energyShot(86+(u-86)*t/.24,280,kind==='ICE',t)
 else if(t>.16)energyShot(u-pairGap*(.24-t)/.08,280,kind==='ICE',t)
 }
 c.translate(u,321)
 let ice=kind==='ICE',fire=kind==='FIRE'
 if(t<.24&&(ice||fire))sprite(cast[previous].walk,0,0,true)
 else if(ice){
 if(t<.83){
 aura(0,-36,54,'#1aaaff')
 sprite(cast[previous].walk,0,0,true)
 let p=[-22,0,-26,-43,-17,-70,0,-79,17,-72,25,-40,21,0,-22,0]
 ribbon('#52ccffc4',0,...p);ribbon('#efffff',2,...p)
 ribbon('#e1ffffa0',0,-22,0,-16,-68,0,-78,-5,-29,17,-70,20,-52)
 ribbon('#2064cd80',0,21,0,0,-12,18,-55)
 if(t>.55)for(let i=0;i<7;i++){let a=i*2.4;ribbon(white,1.1,0,-35,Math.cos(a)*9,-35+Math.sin(a)*9,Math.cos(a+.35)*13,-35+Math.sin(a+.35)*13,Math.cos(a)*22,-35+Math.sin(a)*27)}
 }else{
 let d=t-.83
 for(let i=0;i<42;i++){
 let a=i*2.4,r=d*(65+i%8*32)
 c.save();c.translate(Math.cos(a)*r,Math.min(0,-36+Math.sin(a)*r+220*d*d));c.rotate(a+d*7)
 let h=4+i%10;ribbon(i%2?'#67dfff':'#3889df',0,-4,0,1,-h,5,3);ribbon(white,0,-4,0,1,-h,0,1);c.restore()}
 }
 }else if(fire){
 let d=Math.max(0,(t-.53)/.65),y=-73+73*d
 c.save();c.beginPath();c.rect(-30,y,60,75);c.clip();c.filter='brightness(0.12)';sprite(cast[previous].walk,0,0,true);c.restore()
 for(let i=0;i<88;i++){
 let z=(i*.618+t*.9)%1,a=Math.sin(i*46)*17+z*29,b=y-z*58
 rect(a,b,1+i%3,1+i%3,i%4?'#2a2030':'#ffb443')}
 if(t<1.12){
 aura(0,y+21,51,'#ff4200')
 for(let i=-3;i<=3;i++)flame(i*5,Math.min(-1,y+27+Math.cos(i*14+t*23)*9),10+Math.cos(i*7+t*15)*3,t)}
 for(let i=0;i<70*d;i++)rect(Math.sin(i*26)*20,-2-i%5,4,3,i%4?'#272030':'#625866')
 }
 c.restore()
}


let pools=[]
const slime='#9aff12',acidLight='#efff94'
function blob(x,y,w,h,col){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill()
}
function acidPool(x,t){
 if(t<.24)return
 let spread=Math.min(1,(t-.24)/.8),w=spread*32
 c.save();c.translate(x,322);c.globalAlpha=Math.min(1,Math.max(0,(3.8-t)/.9))
 c.scale(spread,spread)
 for(let [col,pad] of [['#143628',2],['#55bb08',1],[slime,0]]){
  blob(0,0,32+pad,6+pad,col);blob(-21,4,17+pad,3+pad,col);blob(19,-3,20+pad,3+pad,col)
  blob(12,5,10+pad,3+pad,col);blob(-37,-2,3+pad,1.2+pad,col)
 }
 blob(0,0,24,4,'#66d80c');blob(-20,4,11,1,acidLight);blob(17,-3,8,1,acidLight)
 for(let i=0;i<10;i++){
  let z=(t*1.35+i*.337)%1,a=Math.sin(i*73)*27,b=Math.cos(i*13)*3-9*z*z,r=1+2*z
  c.save();c.globalAlpha*=1-z**4
  blob(a,b,r,r,'#389f14');blob(a,b-.6,r*.8,r*.8,slime);blob(a-.6,b-1,r*.45,r*.35,white);c.restore()
 }
 for(let i=0;i<5;i++){
  let pts=[]
  for(let j=0;j<=9;j++){
   let y=j*4
   pts.push((i-2)*11+Math.sin(j*.82+t*6+i)*j*.6,-y-4)
  }
  let g=c.createLinearGradient(0,0,0,-39)
  g.addColorStop(0,'#d7ff8ad9');g.addColorStop(1,'#eeffe000')
  ribbon(g,2+i%3,...pts)
 }
 c.restore()
}
const melt=cellCanvas()
function vomitPose(t){
 if(t>=.84)return 12
 let depth=Math.min(1,t/.14,(.84-t)/.21)
 return 142+Math.max(1,Math.round(depth*(6.35+.65*Math.sin(t*29))))
}
function acidAttack(){
 let t=1.25-fin,x=victim,n=cast[previous].walk
 let d=Math.min(1,Math.max(0,(t-.27)/.72))
 acidPool(x,t)
 if(d<1){
  let m=melt.getContext('2d')
  m.clearRect(0,0,cellW,cellH)
  m.drawImage(enemyFrame(n,previousHair),0,0,cellW,cellH)
  m.globalCompositeOperation='source-atop'
  let tint=m.createLinearGradient(0,0,0,cellH)
  tint.addColorStop(0,slime);tint.addColorStop(1,'#339919')
  m.fillStyle=tint;m.globalAlpha=Math.min(.98,Math.max(0,(t-.27)*2.4))
  m.fillRect(0,0,cellW,cellH);m.globalAlpha=1;m.globalCompositeOperation='source-over'
  c.save();c.translate(x,321);c.scale(-1,1)
  for(let j=28;j<144;j+=2){
   let f=Math.max(0,1-d+Math.sin(j*.22)*.32*d*(1-d)*4)
   if(f>0)c.drawImage(melt,j,0,2,144,j/2-40,-72*f,1,72*f)
  }
  c.restore()
  if(t>.27)for(let i=0;i<13;i++){
   let z=(t*1.7+i*.71)%1,a=x+Math.sin(i*41)*13,b=320-(1-d)*(50+10*Math.sin(i))*(1-z*z)
   ribbon('#509616',3,a,b-7,a,b);ribbon(slime,1.7,a,b-7,a,b);disc(a,b,2,slime)
  }
 }
 if(t>.16&&t<.73){
  let front=Math.min(1,(t-.16)/.11),back=Math.max(0,(t-.62)/.11)
  let lean=(vomitPose(Math.min(t,.62))-142)/7,mx=66+8*lean,my=272+8*lean
  for(let layer=0;layer<3;layer++)for(let j=0;j<54;j++){
   let z=back+(front-back)*j/53,a=mx+(x-mx)*z,b=my-9*Math.sin(z*Math.PI)+z*(278-my+Math.sin(t*16)*6)
   let r=1.8+Math.min(1,z*7)*(2.6+Math.sin(j*.39-time*29)*1.2+Math.sin(t*30))
   if(!layer)blob(a,b,r+1,r+1,'#398312');else if(layer===1)blob(a,b,r,r,slime);else blob(a,b-1,1.4,1,acidLight)
  }
 }
 if(t>.27&&t<.98)for(let i=0;i<26;i++){
  let z=(t-.16+i*.047)%.54
  let a=x+z*(Math.sin(i*42)*83+19),b=271+14*d-z*(40+i%9*8)+z*z*380
  if(b<322){disc(a,b,1+i%3,slime);rect(a-1,b-1,1,1,white)}
 }
}

function rakeX(t,target=victim){
 let smooth=x=>x*x*(3-2*x)
 let lunge=smooth(Math.max(0,Math.min(1,(t-.09)/.15)))
 let recover=smooth(Math.max(0,Math.min(1,(t-.4)/.26)))
 return 50+(target-102)*lunge*(1-recover)-5*Math.sin(Math.PI*Math.min(1,t/.18))
}
function tigerTail(n,bend,coil=0){
 const pose=rakePoses[n-150],sway=Math.sin(time*4.6),lash=pose?Math.sin((n-150)*Math.PI/20):0
 c.save()
 c.translate(-7-5*coil,-27+12*bend+5*coil)
 c.lineCap='round'
 c.beginPath();c.moveTo(1,0)
 c.bezierCurveTo(-16,13,-24,6,-25,-3-sway*4)
 c.bezierCurveTo(-26,-14-sway*5,-33,-18+lash*14,-36,-11+sway*5+lash*15)
 for(const [col,w] of [[ink,6],['#e96b16',4],['#ffbc56',1.5]]){
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 c.lineCap='butt';c.setLineDash([2.4,5]);c.strokeStyle=ink;c.lineWidth=4.5;c.stroke()
 c.restore()
}
function tigerMask(x,y){
 c.save();c.translate(x,y)
 const orange='#ff8d1c',cream='#fff1c8'
 function patch(col,path,w=0){
  const shape=new Path2D(path)
  if(w){c.strokeStyle=ink;c.lineJoin='round';c.lineWidth=w;c.stroke(shape)}
  c.fillStyle=col;c.fill(shape)
 }
 // Rounded ears and white ear spots above the striped hood.
 patch(ink,'M2 0 Q8 -12 12 -7 Q15 -4 10 5Z')
 patch(cream,'M7 -2 Q11 -9 11 -3 L10 0Z')
 patch(orange,'M-11 8 Q-14 0 -6 -3 Q4 -6 10 1 L11 8 L14 11 L10 16 L4 18 L-6 14 L-12 16 L-10 11 L-15 12Z',3)
 patch('#c44a12','M-12 10 L-6 3 L-2 12 L5 16 L-6 14 L-11 16 L-9 10Z')
 patch(ink,'M-10 4 Q-19 -6 -12 -8 Q-7 -9 -4 0Z')
 patch(cream,'M-11 0 Q-15 -6 -11 -5 Q-8 -4 -8 -1Z')
 patch(ink,'M-6 -2 L-1 3 L-3 -3 M0 -4 L4 2 L4 -4 M6 -2 L7 2 L9 0 M-12 4 L-5 6 L-11 8 M-13 10 L-5 9 L-9 12Z')
 patch(cream,'M-7 7 L-2 9 L4 10 L9 9 L13 11 L10 15 L5 17 L-2 14 L-7 15 L-4 12 L-9 12Z')
 patch(ink,'M-6 2 L6 6 L10 3 L9 8 L5 11 L0 9Z')
 patch('#aaff54','M0 6 L7 7 Q4 11 0 6')
 ribbon(ink,1,4,7,4,8.6)
 ribbon(cream,1.2,-2,2,5,5)
 patch(ink,'M9 10 Q11 9 14 10 L11 13 L9 12Z')
 ribbon(ink,1,11,12,9,14,4,13)
 ribbon(white,0,5,13,8,14,6,17)
 for(let i=0;i<3;i++)ribbon(cream,.7,1,11+i,-9,8+i*3)
 c.restore()
}
function clawForm(n,hx,hy,hand){
 let pose=rakePoses[n-150]
 if(pose){hx+=pose[0];hy+=pose[1]}
 tigerMask(hx,hy)
 if(n<12||n>=170){
  const [fist,y]=hand
  disc(fist,y,5.6,ink);disc(fist,y,4.4,'#ed7815')
  for(let j=-1;j<=1;j++){
   const v=y+j*2.6
   ribbon(ink,0,fist-4,v-1,fist,v,fist-4,v+1)
   ribbon(ink,0,fist+1,v-1.7,fist+11,v+j-2,fist+2,v+2)
   ribbon('#ffedba',0,fist+2,v-1,fist+10,v+j-2,fist+3,v+1)
  }
 }
 if(pose){
 // Keep the slashing arm in front of the mask as it crosses the face.
 if(n>=154&&n<=159){
  c.save()
  const arm=new Path2D(),joints=[[pose[2]-6,-39],[pose[3],pose[4]-72],[pose[5],pose[6]-72]]
  for(let i=1;i<3;i++){
   const [x,y]=joints[i-1],[u,v]=joints[i],a=Math.atan2(v-y,u-x)
   arm.moveTo(x-5*Math.sin(a),y+5*Math.cos(a))
   arm.arc(x,y,5,a+Math.PI/2,a+Math.PI*1.5)
   arm.arc(u,v,5,a-Math.PI/2,a+Math.PI/2)
   arm.closePath()
  }
  c.clip(arm);c.drawImage(outfit(n,'CLAW'),-40,-72,112,76);c.restore()
 }
 c.save();c.translate(pose[5],pose[6]-72);c.rotate(pose[7]);c.scale(Math.min(1,(72-pose[6])/24+.03),1)
 for(let j=-1;j<=1;j++){
  let v=3*j
  c.beginPath();c.moveTo(3,v-1.6);c.quadraticCurveTo(14,v-5,23,v+2+j*3)
  c.quadraticCurveTo(13,v,3,v+1.8);c.closePath()
  c.strokeStyle=ink;c.lineWidth=1.8;c.stroke();c.fillStyle='#ffc44b';c.fill()
  ribbon(white,1,4,v-1,12,v-2,20,v+j*2)
 }
 c.restore()
 }
 if(n===13||n===14||n===12||n>=194){
 let u=n>=194?15:n===14?49:n===13?-3:19,v=n>=194?hy+21:n===14?-41:n===13?-28:-43
 for(let j=-1;j<=1;j++){
 let y=v+j*3
 ribbon(ink,0,u-1,y-2,u+16,y+j*2-4,u+9,y+1,u-1,y+2)
 ribbon('#ffe494',0,u,y-1,u+15,y+j*2-4,u+7,y+1)
 ribbon(white,.9,u,y-1,u+12,y+j*2-3)
 }
 }
}
function clawAttack(){
 let t=1.25-fin,d=t-.26,f=Math.min(1,Math.max(0,(d-.08)/.52))
 let tilt=f*f*1.54+.36*Math.sin(Math.min(1,Math.max(0,d)*11)*Math.PI)-.085*Math.sin(Math.max(0,d-.6)*28)*Math.exp(-Math.max(0,d-.6)*10)
 let a=victim+Math.min(32,196-victim)*Math.sqrt(Math.max(f,Math.min(.38,Math.max(0,d)*3))),b=287+22*f*f-6*Math.sin(f*Math.PI)
 let idx=previous
 let frame=f===0?cast[idx].walk:cast[idx].fall+Math.min(7,Math.floor(f*8))
 c.save()
 c.globalAlpha=Math.min(1,fin*7)
 shadow(a)
 if(d>.42)blob(victim-7,323,Math.min(25,48*(d-.42)),4,'#790d29')
 c.save();c.translate(a,b);c.rotate(tilt)
 sprite(frame,0,34,true)
 if(d>=0)for(let j=-1;j<=1;j++){
 let y=j*4
 ribbon('#470c20',3,-10,y+4,0,y,8,y-5)
 ribbon('#ee293a',1.4,-10,y+4,0,y,8,y-5)}
 c.restore()
 if(d>0){
 let z=Math.min(1,d/.57)
 for(let j=0;j<40;j++){
 let vx=125*Math.sin(j*72)-35,vy=85*Math.cos(j*23)-67
 let x=victim+vx*Math.min(d,.5),y=Math.min(322+j%4,286+vy*d+320*d*d)
 ribbon(j%3?'#99122e':'#fc3435',1+j%2,x,y,x+vx*.036,Math.min(324,y+(vy+640*d)*.033))
 }
 for(let j=0;j<3;j++){
 let pts=[]
 for(let k=0;k<=32;k++){
 let r=k/32*z
 let x=a-6+(victim-a)*r+Math.sin(16*r+j*3)*8*r-23*r+j*3
 let y=Math.min(322+Math.sin(r*22+j)*2,b+3+77*r*r+Math.cos(16*r+j*3)*8*r)
 pts.push(x,y)
 }
 ribbon('#470e24',5,...pts);ribbon(j%2?'#bc2741':'#d44856',3.2,...pts)
 ribbon('#ff9a86',.75,...pts)
 }
 if(d>.66){
 c.save();c.globalAlpha=Math.max(0,1-(d-.66)*3.2)
 for(let i=0;i<12;i++)blob(a+Math.cos(i*4)*(d-.66)*144,322-25*(d-.66)*Math.abs(Math.sin(i)),4,2,'#fec48d')
 c.restore()}
 }
 if(d>=0&&d<.18){
  let k=d/.18
  c.save();c.globalAlpha=1-k
  aura(victim,286,26,'#ffad26')
  for(let i=0;i<14;i++){
   let a=i*2.4,r=10+k*(i%4*8+21)
   ribbon(i%3?gold:white,1.5,victim+Math.cos(a)*r,286+Math.sin(a)*r,victim+Math.cos(a)*(r+9),286+Math.sin(a)*(r+9))
  }
  c.restore()
 }
 if(t>.15&&t<.49){
  let end=Math.min(12,Math.floor(t/.03)),start=Math.max(5,Math.floor((t-.13)/.03))
  c.globalAlpha=Math.min(1,(.49-t)*10)
  for(let j=-1;j<=1;j++){
   let pts=[]
   for(let k=start;k<=end;k++){
    let pose=rakePoses[k],angle=pose[7],r=(20+j*5)*Math.min(1,(72-pose[6])/24+.03)
    let u=rakeX(.03*k)+pose[5]+r*Math.cos(angle)-j*4*Math.sin(angle)
    let v=249+pose[6]+r*Math.sin(angle)+j*4*Math.cos(angle)
    pts.push(u,v)
   }
   if(pts.length<4)continue
   for(let [color,width] of [['#ff501490',6],['#ffad19',3.5],['#ffffdc',1.6]]){
    c.beginPath();c.moveTo(pts[0],pts[1])
    for(let k=2;k<pts.length-2;k+=2)c.quadraticCurveTo(pts[k],pts[k+1],(pts[k]+pts[k+2])/2,(pts[k+1]+pts[k+3])/2)
    c.lineTo(...pts.slice(-2));c.lineWidth=width;c.strokeStyle=color;c.stroke()
   }
  }
 }
 c.restore()
}

function spikeBranch(x,y,growth,coil=0){
 c.save();c.translate(x,y)
 const length=17+growth*13
 const kick=fin>0?Math.max(0,1-(1.25-fin)*6):0
 c.rotate(-.14-.15*kick+.53*coil)
 // A bark cuff forks into a living shoot and the sharpened point.
 ribbon('#261625',0,-8,0,-4,-6,5,-5,10,-3,length,-4,length+6,-2,length,2,8,3,2,6,-6,5)
 ribbon('#854326',0,-7,0,-3,-5,5,-4,10,-2,length,-3,length,1,8,2,2,5,-5,4)
 ribbon('#e2984d',0,-5,-1,-2,-4,5,-3,10,-1,length,-3,length,-1,7,1,2,-1)
 ribbon('#ffdf90',0,length-4,-2,length,-3,length+5,-2,length,1)
 ribbon('#4e241d',1,-4,2,1,1,5,3,10,1)
 for(const [col,w] of [['#321c20',3.4],['#ba7339',1.6]])
  ribbon(col,w,5,-1,10,-6,11,-10,15,-12)
 c.translate(14,-12);c.rotate(.14*Math.sin(time*7)+.35*kick)
 ribbon('#102e24',0,-1,1,2,-5,8,-7,14,-6,10,0,5,2)
 ribbon('#67bf39',0,0,0,3,-4,8,-6,12,-5,9,-1,5,1)
 ribbon('#d8ff73',0,0,0,3,-4,8,-6,12,-5,6,-3)
 ribbon('#296434',.8,0,0,9,-4)
 c.restore()
}
function stake(x,y,scale=1){
 c.save();c.translate(x,y);c.scale(scale,scale)
 ribbon('#371626',0,-43,-4,-13,-4,1,0,-13,4,-43,4)
 ribbon('#ad5429',0,-42,-3,-13,-3,0,0,-13,3,-42,3)
 ribbon('#ffcc79',0,-42,-3,-13,-3,0,0,-17,-1,-42,-1)
 ribbon('#ffeaaf',0,-13,-3,0,0,-14,1,-10,-1)
 ribbon('#632620',.8,-39,1,-26,0,-22,1,-14,1)
 for(let i=0;i<3;i++)ribbon('#452538',1.6,-39+i*3,-3,-37+i*3,3)
 c.restore()
}
const bloodTones=['#620c24','#9e0621','#c80b24','#e91b2c','#ff3938']
function bloodBurst(move,x,lag=0){
 // Angles follow the strike. Stagger emission so the spray follows through.
 function spray(count,delay,ox,y,angle,spread,speed,duration,venom=false){
  for(let i=0;i<count;i++){
   const a=angle+(Math.random()-.5)*spread,v=speed*(.26+.74*Math.random())
   const vy=v*Math.sin(a),floor=319+Math.random()*9
   const land=(Math.sqrt(vy*vy+620*2*(floor-y))-vy)/620
   const wait=lag+delay+duration*Math.random()
   parts.push({spray:true,x:x+ox,y,vx:v*Math.cos(a),vy,floor,land,age:-wait,
    s:i%8===0?2.4: .5+Math.random()*1.1,venom,color:venom?['#fff85f','#ffca09','#ffed13'][i%3]:bloodTones[i%5],life:wait+land+1.6})
  }
 }
 if(move==='SHADOW'){
  spray(38,.65,0,282,3.6,1.65,174,.07)
  spray(38,.65,0,282,-.55,1.65,177,.07)
  spray(21,.68,0,280,-1.57,1.4,128,.12)
 }else if(move==='VENOM'){
  spray(20,.27,-9,267,-1.45,3,94,.11,true)
  spray(57,.85,0,284,-1.56,5.8,230,.035)
  spray(68,.85,0,273,-1.56,5.4,197,.06,true)
 }else if(move==='SWARM'){
  for(let i=0;i<6;i++)spray(12,.26+i*.065,0,262+i*9,-1.6,4.1,95,.08)
 }else if(move==='METAL'){
  for(let j=0;j<3;j++){
   const t=.21+j*.065,y=272+j*10
   spray(18,t,-10,y,3.55,1.4,136,.035)
   spray(38,t+.024,9,y,-.27+j*.18,.84,323,.065)
  }
 }else if(move==='SPIKE'){
  const h=spikeHeight(previous)
  spray(52,.23,7,h,-.18,.74,312,.09)
  spray(26,.23,-9,h,3.65,1.4,145,.07)
  spray(16,.46,2,h+4,-.6,1.6,102,.29)
 }else if(move==='SPEED'){
  for(let j=0;j<4;j++)spray(23,.012*j,-12+j*7,270+j*9,-.16,.74,368,.035)
  spray(26,.12,0,284,3.38,.68,255,.05)
 }else if(move==='LASER'){
  spray(52,0,0,275,-1.45,2.48,278,.14)
  spray(44,.025,4,275,-.15,1.02,290,.18)
 }else if(move==='CLAW'){
  for(let j=0;j<3;j++)spray(28,.26+j*.036,-8+j*6,291-j*5,-1.03+j*.28,.58,239,.045)
  spray(28,.31,-5,288,3.6,1.35,167,.11)
 }
}
function drawBlood(a){
 if(a.age<0)return
 const t=Math.min(a.age,a.land),x=a.x+a.vx*t
 if(x<-18||x>258)return
 const y=a.y+a.vy*t+310*t*t
 if(a.age>=a.land){
  const d=a.age-a.land,s=a.s*Math.min(1,a.life*2)
  blob(x,a.floor,s*(1.5+Math.min(.9,d*9)),s*.64,a.venom?'#de9e05':'#790d26')
  if(s>1.4){
   blob(x-1,a.floor-.4,s,.45,a.venom?'#fff462':'#d92031')
   if(d<.2)for(const side of [-1,1])disc(x+side*d*41,a.floor-230*d*(.2-d),1,a.color)
  }
  return
 }
 const tail=Math.min(t,.028+a.s*.013)
 ribbon(a.color,a.s*1.55,x-a.vx*tail,y-(a.vy+620*t)*tail+310*tail*tail,x,y)
 if(a.s>1.3){
  blob(x,y,a.s,a.s,a.color)
  rect(x-1,y-1,1,.75,a.venom?'#fffde0':'#ff8580')
 }
}
function spikeHeight(idx){return idx===2?270:idx===5?271:idx===3?268:267}
function volley(t,target){
 for(let i=0;i<3;i++){
  const u=(t-.06-i*.065)/.15
  if(u<0)continue
  const dx=Math.max(8,target-83),dy=(i-1)*10
  const tip=83+dx*Math.min(1,u)+Math.max(0,u-1)*Math.max(dx,90)
  if(tip>287)continue
  c.save();c.translate(tip,282+dy*Math.min(u,1.32))
  c.rotate(Math.atan2(dy,Math.max(dx,28)))
  ribbon('#9cecffa6',1.6,-37,0,-10,0)
  shape(ink,-22,-3,-9,-3,2,0,-9,3,-22,3)
  shape('#6c8da4',-21,-2,-10,-2,0,0,-10,2,-21,2)
  shape(white,-21,-2,-10,-2,0,0,-21,0)
  rect(-19,-2,2,4,cyan)
  c.restore()
  if(u<.4)aura(84,281,13,white)
 }
}
function metalImpact(t,rear=false){
 const fall=Math.min(1,Math.max(0,(t-.43)/.46))
 const lean=Math.min(1,Math.max(0,(t-.21)*6))
 const a=victim+lean*5+16*fall,b=287+23*fall*fall
 shadow(a)
 if(fall>.7)blob(a+8,322,26*(fall-.7)/.3,3,'#85132b')
 c.save();c.translate(a,b);c.rotate(.16*lean+1.41*fall*fall)
 sprite(fall?cast[previous].fall+Math.floor(7*fall):cast[previous].walk,0,34,true)
 for(let j=0;j<3;j++){
  const age=t-.21-j*.065
  if(age<0)continue
  const y=-15+10*j
  ribbon('#700e27',4,-9,y,-3,y-1,7,y+1)
  disc(-7,y,2,'#ff3e42');disc(7,y,2.4,'#be0c29')
  if(age<.065)aura(9,y,11,'#ff5c51')
 }
 c.restore()
 if(!rear)volley(t,victim)
}
function gust(t,target){
 if(t<.09||t>.69)return
 const front=Math.min(1,(t-.09)/.15),back=Math.max(0,(t-.45)/.24)
 c.save()
 for(let i=-5;i<=5;i++){
  c.beginPath()
  for(let j=0;j<=18;j++){
   const u=back+(front-back)*j/18
   const y=278+u*(i*5+5+Math.sin(u*11-t*35+i)*3)
   c.lineTo(73+(target-73)*u,y)
  }
  c.globalAlpha=(1-back)*.17;c.strokeStyle=colors.BREATH;c.lineWidth=5;c.stroke()
  c.globalAlpha=(1-back)*.85;c.strokeStyle=i%2?white:colors.BREATH;c.lineWidth=.9;c.stroke()
 }
 for(let i=0;i<9;i++){
  const u=(t*4+i/9)%1
  if(u<back||u>front)continue
  c.beginPath();c.ellipse(73+(target-73)*u,278+6*u,2+u*5,3+25*u,0,0,Math.PI*2)
  c.strokeStyle=white;c.globalAlpha=.66*(1-u);c.stroke()
 }
 c.restore()
}
function crumble(t){
 // Each piece falls from its standing height, bounces once and settles.
 function piece(x,y,endX,floor,delay,spin,paint){
  const flight=Math.sqrt((floor-y)/700)
  const age=Math.max(0,t-delay),u=Math.min(1,age/flight)
  const bounce=Math.min(1,Math.max(0,(age-flight)/.09))
  c.save()
  c.translate(x+(endX-x)*u,y+(floor-y)*u*u-3*Math.sin(bounce*Math.PI))
  c.rotate(spin*(u+.1*bounce))
  paint()
  c.restore()
 }
 for(const s of [-1,1]){
  piece(s*7,-17,s*17,-3,0,s*1.3,()=>ribbon(white,3,-s,-5,s*3,5))
  piece(s*9,-7,s*23,-2,0,-s*1.6,()=>ribbon(white,3,s,-5,-s,4,s*4,5))
  piece(s*9,-39,s*14,-6,.03,s*2.6,()=>ribbon(white,2.5,-s*9,-1,s,-2,s*8,4))
  piece(s*19,-42,s*32,-3,.018,s*1.1,()=>ribbon(white,2.5,-s*2,7,s*3,-6,s*5,-9))
  for(let j=0;j<4;j++)piece(s*4,-37+j*3,s*(3+j*3),-9+j*2,.08-j*.012,s*(3+j*.2),
   ()=>ribbon(white,1.7,-4*s,-1,s*(4-j*.6),0,s*(3-j*.6),2))
 }
 piece(0,-31,0,-5,.03,1.5,()=>ribbon(white,3,-3,-12,1,3,0,11))
 piece(-3,-55,10,-13,.077,1.32,()=>{c.translate(3,55);skull()})
}
function shadeEyes(x,y){
 c.save();c.translate(x,y);c.shadowColor='#a1ceff';c.shadowBlur=7
 ribbon('#fff',0,-6,-2,1,0,-1,2,-4,1)
 ribbon('#fff',0,2,0,6,-2,5,1,3,2)
 c.restore()
}
function shadeSmoke(x,y,scale){
 c.save();c.translate(x,y);c.scale(scale,scale)
 for(let i=0;i<26;i++){
  const u=(time*.94+i*.618)%1
  const a=(i%2?1:-1)*(10+5*Math.sin(i*7+u*9))-u*11
  c.globalAlpha=.74*Math.sin(u*Math.PI)
  blob(a,-u*74,3+4*(1-u),9-5*u,i%4?'#07041b':'#464177')
 }
 c.restore()
}
function risingShade(t,a){
 const rise=voidEase((t-.21)/.23)*(1-voidEase((t-.88)/.22))
 const travel=voidEase(t/.28)*(1-voidEase((t-1)/.24))
 const end=50+(a-50)*travel
 c.save();c.lineCap='round'
 for(let i=0;i<5;i++){
  c.beginPath()
  for(let j=0;j<=28;j++){
   const u=j/28
   c.lineTo(50+u*(end-50),321+Math.sin(u*13+i-time*17)*2+i*.66)
  }
  c.lineWidth=i?2.5:6;c.strokeStyle=i?'#07051a':'#7369ac';c.stroke()
 }
 blob(end,321,19,4,'#08051d')
 if(rise>0){
  c.translate(a,321);c.scale(-1.22,1.34*rise)
  shadeSmoke(0,0,1.18)
  c.shadowColor='#9d8cff';c.shadowBlur=6
  c.drawImage(outfit(12,'SHADOW'),-40,-72,112,76)
  c.shadowBlur=0
  for(let i=-2;i<=2;i++){
   const dx=5*i
   ribbon('#060419',0,dx-6,-31,dx+6,-32,dx+9*Math.sin(time*11+i),-9,dx+5,1,dx-5,1)
  }
  shadeEyes(10,-54)
 }
 c.restore()
}
function shadeGrip(x,y,u,v,side){
 const elbow=(x+u)/2+side*5
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(elbow,y+side*21,u,v)
 c.lineCap='round';c.strokeStyle='#64588d';c.lineWidth=9;c.stroke()
 c.strokeStyle='#07051a';c.lineWidth=7.5;c.stroke()
 blob(u,v,6,5,'#07051a')
 for(let i=-1;i<=1;i++){
  const dx=4*i
  ribbon('#07051a',0,u+dx-2,v,u+dx+2,v,u+dx-1,v-8*side,u+dx-5,v-11*side)
  ribbon('#c2bcff',1,u+dx-1,v-7*side,u+dx-5,v-11*side)
 }
}
function shadowStrike(t,target,kill,rear=false){
 if(!rear)heroForm(t<.16||t>.96?12:14,50,'SHADOW')
 // Leave room for the apparition at the right edge of the playfield.
 const a=kill?target-Math.max(0,target-(rear?205:secondKO?152:176))*voidEase((t-.16)/.26):target
 const behind=Math.min(231,a+31)
 risingShade(t,behind)
 const lift=voidEase((t-.44)/.2),rip=voidEase((t-.65)/.21)
 const reach=Math.min(36,(a-65)*.55)
 const fall=voidEase((t-.84)/.27)
 if(kill){
  shadow(a)
  for(const side of [-1,1]){
   c.save()
   const turn=side*rip*(.45+1.05*fall)
   const y=side<0?285-10*lift-16*rip+48*fall:285-10*lift+8*rip+24*fall
   c.translate(a+side*rip*(side<0?reach:16),y)
   c.rotate(turn)
   c.beginPath();c.moveTo(-45,side*48);c.lineTo(-45,0)
   for(let i=-10;i<=10;i++)c.lineTo(i*4,i%2?2:-2)
   c.lineTo(45,0);c.lineTo(45,side*48);c.closePath();c.clip()
   sprite(cast[previous].walk,0,36,true)
   if(rip>0)for(let i=-2;i<=2;i++)ribbon('#b01035',3,i*4,-2,i*4,side*(4+2*Math.cos(i*7)))
   c.restore()
  }
 }
 const grab=voidEase((t-.31)/.15)*(1-voidEase((t-.79)/.14))
 if(grab>0){
  c.save();c.globalAlpha=grab
  for(const s of [-1,1]){
   const x=behind-8,y=273+s*6
   const hand=a+(kill?s*rip*(s<0?reach:16):0)
   shadeGrip(x,y,x+(hand-x)*grab,y+(285+s*(14+(s<0?16:8)*rip)-10*lift-y)*grab,s)
  }
  c.restore()
 }
 if(kill)impactWave(a,277,colors.SHADOW,t-.65,35)
}
function cobra(hx,hy,open){
 c.save();c.translate(hx,hy)
 function patch(color,d,width=0){
  const path=new Path2D(d)
  if(width){c.lineJoin='round';c.strokeStyle=ink;c.lineWidth=width;c.stroke(path)}
  c.fillStyle=color;c.fill(path)
 }
 // The hood stays planted at the collar as the snout lunges.
 c.save();c.scale(1+open*.13,1)
 patch('#24613b','M-3 21 Q-23 12 -20 -1 Q-16 -15 0 -9 Q13 -4 10 16 L6 22Z',3)
 patch('#8cbf30','M-17 9 Q-24 -7 -7 -9 L-1 -7 Q-18 -6 -17 9')
 patch('#0d2423','M-15 -2 Q-6 -8 -4 4 L-3 16 Q-15 12 -15 -2')
 blob(-10,3,4,5,'#ffdc24');blob(-9,3,2.3,3.6,ink)
 patch('#ffcf48','M-5 5 L9 4 L6 21 L-1 20Z',2)
 for(let i=0;i<4;i++)ribbon('#925725',1,-4+i,9+i*3,7,10+i*3)
 c.restore()
 c.translate(open*6,-open*3)
 patch('#31132b','M-4 3 L16 4 L14 13 L0 13Z',2)
 c.save();c.translate(0,6);c.rotate(.55*open)
 patch('#ebbd43','M-4 -2 Q1 7 16 1 Q15 8 2 7 L-4 4Z',2)
 if(!open){
  const reach=Math.max(0,Math.sin(time*8))*9
  if(reach>1){
   const tip=15+reach,y=3+Math.sin(time*28)*2
   ribbon('#fa3961',1.4,13,2,tip,y,tip+4,y-2)
   ribbon('#fa3961',1,tip,y,tip+4,y+2)
  }
 }
 c.restore()
 for(const x of [8,15]){
  const tip=10+open*6
  ribbon(ink,0,x-3,5,x+3,5,x,tip+1)
  ribbon(white,0,x-2,6,x+2,6,x,tip)
 }
 patch('#75b832','M-7 4 Q-10 -7 3 -7 Q9 -7 12 -3 L18 0 Q21 2 17 6 L5 6 L-3 9Z',2.4)
 patch('#bfea55','M-6 -1 Q-3 -9 8 -5 L15 0 L7 -2Z')
 patch('#123327','M-7 1 L6 4 L2 7 L-5 6Z')
 patch(ink,'M-4 -4 L9 0 Q4 8 -1 3Z')
 c.shadowColor='#ffcc00';c.shadowBlur=5
 patch('#fff22d','M0 -1 L7 1 Q2 6 0 -1')
 c.shadowBlur=0;ribbon(ink,1,3,0,3.5,3)
 blob(15,2,1.2,.8,ink)
 c.restore()
}
const poisoned=document.createElement('canvas')
poisoned.width=cellW;poisoned.height=cellH
function poisonEnemy(tint=poisoned){
 const g=tint.getContext('2d')
 g.clearRect(0,0,cellW,cellH)
 g.drawImage(enemyFrame(cast[previous].walk,previousHair),0,0,cellW,cellH)
 const frame=g.getImageData(0,0,cellW,cellH),d=frame.data
 for(let i=0;i<d.length;i+=4){
  const l=.36*d[i]+.54*d[i+1]+.1*d[i+2]
  d[i]=l*1.46;d[i+1]=l*1.32;d[i+2]=12+l*.08
 }
 g.putImageData(frame,0,0)
}
function venomShoes(a,id,palette){
 shadow(a)
 const img=enemyFrame(cast[id].walk,palette)
 for(const side of [-1,1]){
  c.save();c.translate(a+side*9,side===1?321:319);c.scale(-.86,1)
  cropCell(img,44,130,80,17,-19,-7,40,8.5)
  blob(-1,-7,5,1.6,ink);blob(-1,-7,3.3,.7,'#974124')
  c.restore()
 }
}
function venomVictim(t,a,tint=poisoned){
 if(t>=.85){
  venomShoes(a,previous,previousHair)
  impactWave(a,280,'#ffdf25',t-.85,43)
  return
 }
 shadow(a)
 const toxin=voidEase((t-.26)/.37),grab=voidEase((t-.29)/.15)
 const swell=voidEase((t-.44)/.41)*(1+.055*Math.sin(57*t))
 c.save();c.translate(a+toxin*1.1*Math.sin(t*85),321)
 c.scale(1+.6*swell,1+.11*swell)
 c.save();c.scale(-1,1)
 c.drawImage(enemyFrame(cast[previous].walk,previousHair),-40,-72,112,76)
 c.globalAlpha=toxin;c.drawImage(tint,-40,-72,112,76)
 c.restore()
 if(grab){
  for(const side of [-1,1]){
   const x=side*10,y=-27-grab*5
   limb(side*6,-37,x,y,5,'#473226')
   limb(x,y,-6+side*3,-32-grab*11,4.6,'#cb9828')
   blob(-6+side*3,-32-grab*11,3.8,3.2,'#ffe246')
  }
  c.save();c.beginPath();c.rect(-22,-55,45,40*toxin);c.clip()
  for(const s of [-1,1]){
   ribbon('#211425',1.15,-6,-52,-6+s*6,-48,-6+s*5,-44,s*5,-38,s*3,-34,s*6,-25)
   ribbon(ink,.8,s*5,-38,s*8,-35,s*9,-30)
   ribbon(ink,.8,-6+s*6,-48,-6+s*8,-51)
  }
  c.restore()
  const r=grab*(1.7+2*swell)
  for(const side of [-1,1]){
   const x=-9+side*3.6
   blob(x,-54,r+.6,r+.6,ink);blob(x,-54,r,r,white);blob(x-1,-54,1.1,1.1,'#8d1222')
  }
 }
 c.restore()
}
function venomStrike(t,target,kill,tint){
 const open=voidEase(t/.12)*(1-voidEase((t-.38)/.17))
 if(!tint)heroForm(12,50,'VENOM',open)
 if(kill)venomVictim(t,target,tint)
 if(t<.12||t>.54)return
 const head=Math.min(1,(t-.12)/.15),tail=Math.max(0,(t-.38)/.16)
 const hitY=kill?267:boss?.chair?244:boss?.rock?225:270
 for(const side of [-1,1]){
  const sx=67.5+open*6+side*3.5,sy=268+3*open
  c.save();c.beginPath()
  for(let j=0;j<=36;j++){
   const u=tail+(head-tail)*j/36
   const y=sy+(hitY-sy)*u+Math.sin(Math.PI*u)*(-8+side*5)+Math.sin(20*u-t*58)*.85+side*2*u
   c.lineTo(sx+(target-9-sx)*u,y)
  }
  c.lineCap='round';c.shadowColor='#ffad00';c.shadowBlur=5
  for(const [w,col] of [[3.6,'#e28c00'],[2.6,'#ffeb00'],[.9,'#ffffb2']]){
   c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  c.restore()
 }
}
function voidEase(u){
 u=Math.min(1,Math.max(0,u))
 return u*u*(3-2*u)
}
function swallow(t,target,mx,my){
 if(t>=1.01)return
 const lift=voidEase((t-.2)/.49),pull=voidEase((t-.3)/.71)
 c.save();c.globalAlpha=1-lift;shadow(target);c.restore()
 if(!lift){sprite(cast[previous].walk,target,321,true);return}
 // Each row follows the curve from the head to the feet. The leading
 // rows narrow and disappear first, while the boots still trail behind.
 const img=enemyFrame(cast[previous].walk,previousHair)
 function point(v){
  const draw=voidEase((t-.2-v*.37)/.44)
  const y=249+76*v
  const x=target+(mx-target)*draw+lift*(1-draw)*(v*15-5)
  const arc=Math.sin(draw*Math.PI)
  return [x,y+(my-y)*draw-arc*13-lift*(1-draw)*v*31,draw]
 }
 c.save()
 let [x,y,d]=point(0)
 for(let i=0;i<76;i++){
  const [u,v,next]=point((i+1)/76)
  const dx=u-x,dy=v-y,len=Math.hypot(dx,dy)
  if(len>.015&&d<.9999){
   const w=(1-d**1.7)*(1-.24*pull)
   c.save();c.translate(x,y);c.rotate(-Math.atan2(dx,dy));c.scale(-w,1)
   cropCell(img,0,i*2,cellW,2,-40,-.55,112,len+1.15)
   c.restore()
  }
  x=u;y=v;d=next
 }
 c.restore()
}
function blackHole(t,target,consume,rear=false){
 const open=voidEase(t/.2)*(1-voidEase((t-1.01)/.13))
 const n=open?143+Math.round(open*6):12
 const mx=66+9*open,my=272+12*open
 if(!rear)heroForm(n,50,'VOID')
 if(open&&!rear){
  c.save();c.translate(mx,my);c.scale(.72+.28*open,open)
  // Hinged lower jaw and two rows of teeth around the dark throat.
  c.lineJoin='round'
  const jaw=new Path2D('M-12 -8 Q-6 -9 3 -8 L5 -6 Q-4 -2 5 13 Q-3 18 -9 11 Z')
  c.strokeStyle=ink;c.lineWidth=3;c.stroke(jaw);c.fillStyle='#d98b65';c.fill(jaw)
  blob(-2,1,7,11,'#430d33')
  c.shadowColor='#953bff';c.shadowBlur=10
  blob(0,1,6,10,'#ba72ff')
  blob(0,1,5,9,'#05020d')
  c.shadowBlur=0
  for(let i=0;i<4;i++){
   const x=-7+i*3
   ribbon(white,0,x,-8,x+2.8,-8,x+1.6,i===0?-3:-5)
   ribbon('#ffe1c8',0,x,12,x+3,12,x+1,i===0?7:9)
  }
  c.restore()
 }
 if(consume)swallow(t,target,mx,my)
 if(!open)return
 c.save()
 const span=Math.max(24,target-mx+24)
 c.lineCap='round'
 for(let i=0;i<37;i++){
  const u=1-(t*(1.45+i%5*.13)+i*.618)%1
  const a=i*2.4+t*7
  c.globalAlpha=open*(1-u)*.92
  c.beginPath()
  for(let j=0;j<9;j++){
   const p=Math.min(1,u+j*.011),r=(5+36*p)*open
   c.lineTo(mx+span*p,my+r*Math.sin(a+p*4.3))
  }
  c.strokeStyle=i%4?'#b58aff':white;c.lineWidth=i%4?1:1.65;c.stroke()
 }
 c.globalAlpha=open
 for(let i=0;i<4;i++){
  const u=1-(t*3+i*.25)%1
  c.beginPath();c.ellipse(mx+u*u*span,my,4+u*7,9+u*28,.14,t*9+i,t*9+i+4.3)
  c.globalAlpha=open*(1-u)*.82;c.strokeStyle='#e1c6ff';c.lineWidth=1;c.stroke()
 }
 c.restore()
}
function drawBug(x,y,r,t,i){
 const wing=r*(1.5+Math.sin(t*108+i*13))
 blob(x-r,y-wing,r*1.4,r*.7,'#fff0adce')
 blob(x+r,y-wing*.8,r,r*.57,'#d3edffb0')
 blob(x,y,r*1.85,r*1.22,'#080610')
 rect(x+.42*r,y-.67*r,r,r*.78,'#ffbb18')
}
function bugFlight(t,target){
 const lean=(vomitPose(t)-142)/7
 const source=66+lean*8,eye=272+lean*8
 const descent=Math.max(0,Math.min(1,(t-.23)/.48))
 c.save()
 // Each insect keeps its own launch delay, orbit and escape direction.
 for(let i=0;i<132;i++){
  const age=t-.065-(i*73%132)*.0029
  if(age<=0)continue
  const flight=Math.min(1,age/(.15+.012*(i%9)))
  const scatter=Math.max(0,(t-.67-(i%13)*.011)/.36)
  const angle=i*2.4+t*(12+i%11)
  const radius=flight*(5+i%21)
  const x=source+(target-source)*flight+Math.cos(angle)*radius+Math.cos(i*19)*scatter*94
  const y=eye+(256+descent*56-eye)*flight+Math.sin(angle*1.38)*radius*.78
    +Math.sin(flight*Math.PI)*Math.sin(i*5+t*16)*18-scatter*(38+i%17*5)
  if(scatter>=1)continue
  c.globalAlpha=1-scatter
  drawBug(x,y,.72+(i%6)*.17,t,i)
 }
 c.restore()
}
function swarmImpact(t){
 const a=victim+Math.sin(t*86)*1.25*Math.max(0,1-Math.abs(t-.47)*3)
 const edge=Math.max(0,Math.min(1,(t-.23)/.48))
 shadow(a)
 // Reveal the skeleton behind the descending swarm.
 if(edge<1){
  c.save();c.beginPath();c.rect(a-44,245+edge*80,88,82);c.clip()
  sprite(cast[previous].walk,a,321,true)
  c.restore()
 }
 if(edge>0){
  c.save();c.beginPath();c.rect(a-46,245,92,edge*80);c.clip()
  c.translate(a,321);c.lineCap='round';c.shadowColor='#470716';c.shadowBlur=3
  if(t<.94){
   bones()
   c.shadowBlur=0
   for(let i=0;i<22;i++){
    const x=(i*17%15)-7,y=-41+i*13%21
    ribbon(i%2?'#8c0e27':'#df223c',1.4,x,y,x+.4,y+2+i%5)
   }
   for(const s of [-1,1]){
    ribbon('#a9132d',1.5,10*s,-41,14*s,-38,16*s,-33)
    ribbon('#a9132d',1.5,9*s,-13,9*s,-9)
   }
   ribbon('#a9132d',1.3,-6,-51,-5,-46,-5,-43)
  }else crumble((t-.94)*1.55)
  c.restore()
 }
 bugFlight(t,a)
}
function heatWave(t,target){
 if(t<.08||t>=.79)return
 const lean=(vomitPose(t)-142)/7,mx=66+8*lean,my=272+8*lean
 const span=Math.max(6,target-mx),front=Math.min(1,(t-.08)/.16),end=Math.max(0,(t-.61)/.18)
 c.save();c.lineCap='round';c.lineJoin='round'
 c.globalAlpha=Math.min(1,(.79-t)*9)
 aura(mx,my,10,colors.MICRO)
 for(let j=1;j>=0;j--){
  c.beginPath()
  for(let k=0;k<=84;k++){
   const u=end+(front-end)*k/84
   const wave=Math.sin(u*span*.185-t*38+j*.68)*Math.sin(Math.PI*u)**.65
   c.lineTo(mx+u*span,my+(281-my)*u+wave*(7+6*u))
  }
  c.shadowColor='#ff154c';c.shadowBlur=8
  c.strokeStyle=j?'#ff307899':'#ff7b24';c.lineWidth=j?4:3.6;c.stroke()
  if(!j){c.strokeStyle='#ffffba';c.lineWidth=1.55;c.stroke()}
 }
 if(!end)disc(mx,my,2,white)
 c.restore()
}
// Bake a browned copy once per victim, leaving the shared enemy sprite intact.
const roasted=document.createElement('canvas')
roasted.width=cellW;roasted.height=cellH
function brownEnemy(tint=roasted){
 const g=tint.getContext('2d')
 g.clearRect(0,0,cellW,cellH)
 g.drawImage(enemyFrame(cast[previous].walk,previousHair),0,0,cellW,cellH)
 const frame=g.getImageData(0,0,cellW,cellH),d=frame.data
 for(let i=0;i<d.length;i+=4){
  if(!d[i+3])continue
  const skin=d[i]>d[i+1]*1.11&&d[i+1]>d[i+2]*1.05
  const light=(d[i]*.35+d[i+1]*.5+d[i+2]*.15)*.0039
  const toast=Math.pow(light,.83)*(.91+.09*Math.sin(i*.73))
  d[i]=18+toast*(skin?174:131);d[i+1]=10+toast*76;d[i+2]=17+toast*11
 }
 g.putImageData(frame,0,0)
}
function microwaveImpact(t,tint=roasted){
 const heat=Math.max(0,Math.min(1,(t-.23)/.36))
 const fall=Math.max(0,Math.min(1,(t-.76)/.26))
 const tilt=.11*heat+1.42*fall*fall-.08*Math.max(0,1-Math.abs(t-1.065)/.045)
 const a=victim+heat*4+Math.sin(t*117)*heat*(1-fall)*1.4
 const ground=321-12*fall**3
 shadow(a+fall*23)
 c.save();c.translate(a,ground);c.rotate(tilt);c.scale(-1,1)
 if(heat<1)c.drawImage(enemyFrame(cast[previous].walk,previousHair),-40,-72,112,76)
 if(heat){
  c.globalAlpha=heat;c.shadowColor='#ff651b';c.shadowBlur=14*(1-fall)
  c.drawImage(tint,-40,-72,112,76)
 }
 c.restore()
 if(t>.23&&t<.79){
  c.save();c.globalAlpha=.46+.19*Math.sin(t*64)
  aura(a,281,31,'#ff7021');aura(a+3,266,17,'#ffde69');c.restore()
 }
 heatWave(t,a)
 c.save()
 for(let i=0;i<20;i++){
  const age=t-.33-i*.04
  if(age<0||age>.66)continue
  const h=30+(i*17)%35,drift=Math.sin(age*10+i)*5
  const x=a+h*Math.sin(tilt)+drift+age*10,y=ground-3-h*Math.cos(tilt)-age*56
  c.globalAlpha=.42*Math.sin(age/.66*Math.PI)
  blob(x,y,3+age*10,4+age*9,i%3?'#eadecb':'#544452')
 }
 c.restore()
}
function breathImpact(t){
 const strip=Math.min(1,Math.max(0,(t-.19)/.25))
 const a=victim+strip*8
 shadow(a)
 if(strip<1){
  c.save();c.beginPath();c.rect(a-32+64*strip,236,70,90);c.clip()
  sprite(cast[previous].walk,a,321,true)
  c.restore()
 }
 if(strip>0){
  c.save();c.translate(a,321)
  c.shadowColor=ink;c.shadowBlur=3
  c.lineCap='round'
  if(t<.82){
   c.beginPath();c.rect(-32,-80,64*strip,84);c.clip()
   c.rotate(.026*Math.sin(t*42));bones()
  }else{
   crumble(t-.82)
  }
  c.restore()
  for(let i=0;i<64;i++){
   const age=t-.2-(i%13)*.015
   if(age<0||age>.48)continue
   const x=a-14+(i%13)*2+age*(124+i%9*21),y=257+i*17%57+Math.sin(i*31)*age*94+age*age*145
   const col=['#b90e2f','#fa4555','#362337','#98112b','#f4b18c'][i%5]
   shape(col,x,y,x+3,y-2,x+7+i%6,y+Math.sin(i)*4,x+2,y+2)
  }
 }
 gust(t,a+35)
}
function spikeImpact(t,rear=false){
 let age=t-.23
 let center=victim+Math.min(9,Math.max(0,age*65))
 let fall=Math.min(1,Math.max(0,(age-.27)/.36))
 let stage=Math.floor(fall*fall*9),base=cast[previous].kneel
 let frame=stage?base+stage-1:cast[previous].walk
 let h=spikeHeight(previous)
 let hitY=h+stage*2.05,hitX=center-4-stage*1.05
 shadow(center)
 c.save();c.translate(center,321)
 c.rotate(age>0?.17*Math.sin(Math.min(1,age/.31)*Math.PI):0)
 sprite(frame,0,stage===9?Math.min(2,Math.max(0,2-(age-.63)*30)):0,true)
 c.restore()
 if(age>=0){
 let metal=false
 disc(hitX,hitY,3,metal?'#182330':'#690d29')
 disc(hitX,hitY,1,metal?cyan:'#fc3244')
 if(age<.085)aura(center+5,h,20,metal?'#79ffff':'#ffc180')
 for(let i=0;i<44;i++){
 let a=i*2.4,v=30+(i*73)%174,dx=(i%6?1:-.5)*v,dy=Math.sin(a)*90-45
 let u=victim+(i%6?6:-12)+dx*age,b=h+dy*age+210*age*age
 let color=metal?[cyan,gold,white][i%3]:['#8e102e','#cd122e','#ff4035','#680b23'][i%4]
 if(b<323)ribbon(color,.7+i%3*.7,u,b,u+dx*.029,b+(dy+420*age)*.029)
 else if(!metal)rect(u,322+i%3,2+i%4,1,color)
 }
 if(age>.63){
 let dust=(age-.63)/.39
 c.save();c.globalAlpha=Math.max(0,1-dust)
 for(let i=0;i<13;i++)disc(center+Math.cos(i*3)*dust*40,320-Math.abs(Math.sin(i*2))*dust*16,2+i%3,'#ffd59b')
 c.restore()}
 if(!metal&&age>.22)for(let j=0;j<5;j++){
 let d=((age-.22)*2+j*.23)%1
 rect(hitX+j-3,hitY+(323-hitY)*d*d,1.5,3,'#ba0a25')}
 }
 if(!rear&&t<.8){
 const launch=Math.min(94,victim-2)
 let tip=age<0?launch+(victim-launch)*t/.23:victim+age*340
 let y=h+(279-h)*Math.max(0,1-t/.23)
 c.save()
 if(age>-.04){
 c.beginPath();c.rect(0,230,center-11,70);c.rect(center+6,230,260,70);c.clip()}
 const scale=.4+.6*easeExit(t/.18)
 for(let i=-1;i<=1;i++)ribbon('#ffdd8a99',1,tip-54*scale,y+i*5,tip-19*scale,y+i*4)
 stake(tip,y,scale);c.restore()
 }
}
function remnants(t){
 c.save()
 if(kind==='FIRE'&&t>.34){
 for(let i=0;i<27;i++){
 let z=(t*1.3+i*.37)%1,x=victim+Math.sin(i*3)*16+z*11
 c.globalAlpha=(1-z)*.38;disc(x,270-46*z,Math.round(4+6*z),'#302336')
 c.globalAlpha=1-z;rect(x-6,293-69*z,1,3,i%2?gold:'#ff5922')}
 }
 if(kind==='ICE'&&t>.83){
 let z=(t-.83)/.42
 c.globalAlpha=1-z
 for(let i=0;i<16;i++)aura(victim+Math.sin(i*8)*z*34,314-z*Math.abs(Math.cos(i))*22,14,'#acfaff')
 }
 c.restore()
}

const rewardTiers=REWARD_TIERS
const rewards=rewardTiers.flatMap(([weight,keys],i)=>keys.map(key=>[key,i+1,weight/keys.length]))
const ceoTiers=rewardTiers.slice(3)
const rarity=Object.fromEntries(rewards.map(([key,rank])=>[key,rank]))
const maxPowerAttacks=4
const powerAttacks=key=>Math.min(maxPowerAttacks,rarity[key]+1)
function rollPower(tiers){
 let roll=Math.random()*tiers.reduce((sum,[weight])=>sum+weight,0)
 for(const [weight,keys] of tiers){
  if(roll<weight)return keys[Math.floor(roll/weight*keys.length)]
  roll-=weight
 }
}
const firstVialChance=.50,vialChance=.33
const continueLimit=3
let revivals=0
let firstVialPending=true,firstRedPending=true
function guaranteedRed(ko){
 return !rampage&&!inside&&!street&&firstRedPending&&ko===5
}
function rollVial(){
 // The knockout has already incremented the street counter.
 if(!rampage&&!inside&&!street&&score===1)return ''
 const guaranteed=guaranteedRed(score)
 if(!guaranteed&&Math.random()>=(firstVialPending?firstVialChance:vialChance))return ''
 firstVialPending=false
 firstRedPending=false
 return rollPower(rewardTiers)
}
function oddsPanel(){
 rect(9,42,222,424,ink);rect(9,42,222,3,gold)
 label('PAUSED',120,65,18,gold)
 function table(items,y,title,odds,perk){
  label(title,22,y,9,cyan,'left');label('RARITY',151,y,9,cyan);label(odds,202,y,9,cyan)
  items.forEach(([key,rank,weight],i)=>{
   const gap=perk?12:13,v=y+gap+i*gap
   if(i%2===0)rect(15,v-11,210,gap-1,'#27233e')
   label(perk?names[key]:key,22,v,9,perk?colors[key]:white,'left')
   label('★ '+rank+' / 5',151,v,9,tierColors[rank])
   label(Number(weight.toFixed(2))+'%',202,v,9,gold)
  })
 }
 if(rampage){
  hudLabel('RAMPAGE   /   WAVE '+wave(),120,114,16,red,194)
  hudLabel(score+' KOs    BEST '+best,120,139,12,gold,190)
  label(boss?'A block makes Jack stumble.':'One life. No checkpoints.',120,165,11)
  label('15 enemies, then a boss.',120,183,11)
  label(boss?boss.name+'  /  '+boss.hp+' hits left':(15-score%16)+' more before the boss',120,212,11,cyan)
 }else if(boss){
  hudLabel(boss.name.toUpperCase(),120,121,17,boss.glow,192)
  label(boss.hp+' / '+boss.maxHp+' HP. First hit is open.',120,143,10)
  label('Thump: guard. Tap on white + chime.',120,163,10)
  label('Silent rises can be fakes. Wait for white.',120,183,9)
  label('A block makes Jack stumble.',120,203,9)
 }else if(executiveFloor){
  hudLabel('EXECUTIVE FLOOR',120,119,17,gold,190)
  label('Beat all '+goonCount+' security guards.',120,147,10)
  label('Every other green guard blocks.',120,167,10)
  label('A block makes Jack stumble.',120,189,9)
  label('A silent rise is a fake. Tap on white.',120,209,9,gold)
 }else if(inside){
  hudLabel(currentLab().name,120,119,18,cyan,190)
  label(labFloor?'Black coats take two hits. Wait for white.':'Gold arrows mean their guard is up.',120,144,9)
  label('Defeat '+labGoal+' Lab Techs to face '+currentLab().boss+'.',120,177,10)
  label('Silent feints stay gold. Wait for the chime.',120,194,10)
  label('A block makes Jack stumble.',120,211,9,gold)
 }else{
  table([...foes].sort((a,b)=>a[1]-b[1]),81,'ENEMY','CHANCE',false)
  label('Tap on white. A block makes Jack stumble.',120,188,9,gold)
  label(street===1?'First opening breaks the shield. Next gets the KO.':street===2?'Two hits on white for shields. Powers clear pairs.':'Gold marks a guard. Wait for the chime.',120,201,9)
  hudLabel(streets[street].label+'   /   15 KOs   /   '+streets[street].name.toUpperCase(),120,215,10,white,202)
 }
 if(unstable){
  hudLabel('UNSTABLE',120,264,24,shiftColor,196)
  label('15 powers. Zero control.',120,285,12)
  label('Every 2–4 hits, Jack changes.',120,316,10)
  label('Tap when the button glows.',120,333,10)
  hudLabel(names[power]||'RANDOM START',120,373,15,colors[power]||cyan,198)
  label(continueLabel(),120,415,11,cyan)
  label('TAP ▶ TO RESUME',120,454,10,cyan)
  return
 }
 table(rewards,230,'POWER','PER VIAL',true)
 hudLabel(names.punch,22,423,10,serumBlue,79,'left')
 const opening=!rampage&&!inside&&!street&&!score
 const odds=guaranteedRed(score+1)?'Next KO  •  Red vial':'KO  •  '+Math.round(100*(firstVialPending?firstVialChance:vialChance))+'% '+(firstVialPending?'first vial':'vial chance')
 label(opening?'First KO  •  No drop':odds,218,423,9,white,'right')
 label(rampage?'2–4 attacks per red vial':continueLabel(),120,435,9,cyan)
 label('TAP ▶ TO RESUME',120,454,10,cyan)
}
function noiseBurst(from,to,d,level){
 if(!ac)return
 let buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*d),ac.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*level*(1-i/data.length)**2
 let src=ac.createBufferSource(),filter=ac.createBiquadFilter()
 src.buffer=buf;filter.type='bandpass';filter.Q.value=.85
 filter.frequency.setValueAtTime(from,ac.currentTime)
 filter.frequency.exponentialRampToValueAtTime(to,ac.currentTime+d)
 src.connect(filter);filter.connect(ac.destination);src.start()
}
const strikeTime=.72,contact=.225
const jabContact=.10,jabDuration=.49
let jabTime=0,jabTarget=0
function quickPunch(){
 cool=.34
 missTimer=fx=0
 noiseBurst(900,3800,.09,.14)
 // Even with a vial equipped, a partial charge is a physical punch.
 jabTarget=x<=punchReach?x:0
 jabTime=0.001
}
function advanceJab(dt){
 const before=jabTime
 jabTime+=dt
 if(jabTarget){
  if(before<jabContact&&jabTime>=jabContact){
   sound(185,65,.11,'triangle')
   noiseBurst(3300,560,.08,.32)
   freeze=.035
  }
  const t=Math.max(0,jabTime-jabContact)
  x=jabTarget+42*(1-Math.max(0,1-t/.31)**2)
 }
 if(jabTime>=jabDuration){jabTime=0;jabTarget=0}
}
function staggeredEnemy(){
 const t=Math.max(0,jabTime-jabContact)
 const step=Math.floor(t*16)%12
 drawHunter(step)
 if(t>0&&t<.30){
  c.save();c.globalAlpha=1-t/.30
  for(let i=0;i<5;i++){
   const a=x-10-i*4,y=320-i%3*2
   ribbon(white,1,a-12,y,a,y)
  }
  c.restore()
 }
}
function drawJab(){
 const t=jabTime-jabContact
 const reach=easeExit(jabTime/jabContact)*(1-easeExit(t/.20))
 const px=50+((jabTarget||108)-101)*reach
 const pose=t<0?6+Math.floor(4*reach):10+Math.floor(13*easeExit(t/.24))
 const [dx,dy]=crossKnuckles[pose]
 sprite(206+pose,px,321)
 serumFist(px+dx,249+dy,1)
 if(!jabTarget||t<0||t>.14)return
 c.save();c.globalAlpha=1-t/.14
 for(let i=0;i<9;i++){
  const a=i*2.4,r=7+65*t,u=Math.cos(a),v=Math.sin(a)
  ribbon(i%2?white:serumBlue,1.5,jabTarget+u*r,276+v*r,jabTarget+u*(r+7),276+v*(r+7))
 }
 c.restore()
}
let queuedVial='',missTimer=0
function stepPunch(last){
 let before=strikeTime-last,t=strikeTime-fin
 if(before<.14&&t>=.14)noiseBurst(700,5900,.16,.29)
 if(before<contact&&t>=contact){
  fin=strikeTime-contact-.001;freeze=.064
  noiseBurst(4200,500,.13,.7);sound(185,39,.32,'sine');sound(490,62,.09,'triangle')
 }
 if(before<.32&&t>=.32){noiseBurst(1300,260,.38,.21);sound(370,72,.38,'sine')}
 if(before<.62&&t>=.62){noiseBurst(550,130,.19,.42);sound(112,32,.26,'triangle')}
 if(!fin&&queuedVial){
  drop=queuedVial
  queuedVial='';pickup=1.75
  sound(880,1320,.18,'sine')
 }
}
function punchPosition(t,landed){
 let reach=landed?victim-101:10
 let ease=z=>z*z*(3-2*z)
 return 50+reach*ease(Math.max(0,Math.min(1,(t-.12)/.105)))*(1-ease(Math.min(1,Math.max(0,(t-.32)/.24))))
}
function punchFlight(t){
 let d=t-contact,k=Math.max(0,d),idx=previous
 let n=d<0?cast[idx].walk:cast[idx].fall+Math.min(7,Math.floor(k*23))
 let u=victim+315*k+116*k*k,h=285-419*k+1190*k*k
 let rot=4.3*k
 if(k>.395){let bounce=k-.395;h=305-89*bounce+760*bounce*bounce;rot=1.63-.12*Math.sin(bounce*28)}
 c.save()
 c.globalAlpha=Math.min(1,fin*14)
 if(d>0)for(let i=0;i<7;i++){
  let a=u-22-i*3,y=h-23+i*7
  ribbon(i%2?'#fff3ccaa':'#ffba4888',1,a-19,y+5-27*k,a,y)
 }
 shadow(u)
 c.translate(u,h);c.rotate(rot)
 const wind=d<0?easeExit((118-victim)/33):0
 sprite(n,0,36,true,1,previousHair,null,wind,d<0?1:0)
 if(d<0){
  c.translate(0,36-321)
  injector(0,0,-1,1,wind,idx)
 }
 c.restore()
}
function punchFlash(t){
 let d=t-contact
 if(d<-.075||d>.34)return
 impactWave(victim-6,278,serumBlue,d,41)
 c.save()
 if(d<.07){
  let end=punchPosition(t,true)+Math.min(51,12+560*(d+.075))
  for(let i=-2;i<=2;i++)ribbon(i%2?'#fffbe8':serumBlue,1.6,end-31,279+4*i,end,277+i*3)
 }
 if(d>=0){
  let q=d/.34
  c.globalAlpha=1-q
  if(d<.09){
   aura(victim-5,278,33,serumBlue)
   for(let i=0;i<12;i++){
    let a=i*.524,r=(i%2?18:30)*(1-d*6)
    ribbon(i%2?white:serumBlue,0,victim-11,271,victim-6+Math.cos(a)*r,278+Math.sin(a)*r,victim,285)
   }
   disc(victim-6,278,8,white)
  }
  for(let i=0;i<24;i++){
   let a=i*2.4,r=10+q*(35+i%7*6),x=victim-6+Math.cos(a)*r,y=278+Math.sin(a)*r+q*q*37
   ribbon(i%2?serumBlue:white,1+i%2,x,y,x+(1-q)*9*Math.cos(a),y+(1-q)*9*Math.sin(a))
  }
 }
 c.restore()
}

const cast=[
 {walk:15,fall:111,kneel:74,head:39},
 {walk:27,fall:119,kneel:83,head:110},
 {walk:48,fall:127,kneel:92,head:60},
 {walk:61,fall:135,kneel:101,head:73},
 {walk:230,fall:251,kneel:242,head:259},
 {walk:260,fall:281,kneel:272,head:289},
 {walk:290,fall:311,kneel:302,head:319}
]
cast.push({walk:380,kneel:392,fall:401,head:409})
// Virtual frame ranges for hunters whose entire pose set is drawn from paths.
for(const walk of [600,640])cast.push({walk,kneel:walk+12,fall:walk+21,head:walk+29,jab:walk+30})
const injectionFrame=id=>cast[id].jab??(id===7?410:320+id*6)
// The last field is the sprite ID, independent of the street roster's order.
const foes=[
 ['BRUISER',3,12,1],['PUNK',2,16,2],['PRISONER',1,27,4],
 ['ELDER',4,7,5],['ATHLETE',3,12,6],['CHEERLEADER',2,16,8],['CONSTRUCTION',3,10,9]
]
function rollEnemy(){
 let r=Math.random()*100
 for(const [,,chance,id] of foes)if((r-=chance)<0)return id
 return foes.at(-1)[3]
}
const hairColors=[
 ['21182e 574967','653627 ad6045','bd813b f5ca72','68617c cbc1cb','441f43 9d4663'],
 ['211421 4c334b','45232a 854431','35212a 745442','40354a 94829c','241b42 574e84'],
 ['ef1685 ff95ce 623452','24cbae 9effcc 16415d','ff4823 ffc245 7b2729','a159ff e7abff 362864','38a9ff a0faff 234589'],
 // Executive bob: base, shine, deep shadow and midtone.
 ['1756ef 62dfff 081969 1e37b5','261e34 635775 100e1c 191627','81432b d98752 36192a 552537',
  'edb347 fff0a1 844026 c47830','cb3d20 ff9954 56142c 90221f','c6c6dc fff9f2 56516d 8988a5',
  'e62282 ff99cd 650d45 a71a63','9143d9 e79dff 391659 592599','15b49f 88fff1 083449 096576',
  '58af36 d5ff70 163a2a 287238','a11938 ff5662 440e2b 741136','f08e65 ffdbb1 913658 bf5847'],
 ['382231','86452c','252034','ac6b37','5c4251'],
 ['b3c8dc fff6eb','9ba2bc d8e1f0','b8a081 f7e1b2','716e85 c2bcd1','a2989e ffe1d2'],
 ['42223a 935046','a7401d f38043','ba8038 ffe491','3b245f a26ce1','221831 594569'],
 ['d7ebf8 7292bc','8b969e 414856','ffe3a1 b77334','b991dd 674a83','ad5636 62312f'],
 ['b9712f ffd977','431f35 a34f5f','22182f 685783','b03522 ff8244','7440a3 e098f7'],
 ['482835','a24b2d','221c2a','595264','926337']
].map(row=>{
 const keys=row[0].split(' ').map(v=>parseInt(v,16))
 return row.map(entry=>new Map(entry.split(' ').map((v,i)=>[keys[i],parseInt(v,16)])))
})
// Main fabric, highlights, trim, pants and leg shadows.
const fabrics=[
 ['211f32','49547b','e83194','262842','191932'],
 ['922e37','e47256','ffc448','423047','2e1c36'],
 ['167371','63d5b3','ffd551','103f52','152336'],
 ['4640a3','9187f4','fa7394','32244a','231c39'],
 ['b56216','ffc95a','fff8cf','3b3943','29232c'],
 ['205599','72b8fa','a2fff4','1b3965','16233d']
]
const wardrobe={
 1:['211f32','49547b','','262842','191932'],
 2:['211f32','49547b','e83194 ed2d87','262842','191932'],
 3:['633761 663963','a96291 b46794','ed5192 f24575','593364','301932'],
 5:['357374 2b6665','61a9a1','ffbd16','242438','191932'],
 6:['ed337a ff3e88 ff4a94 da4382','ff8caa','','241635','30182e'],
 8:['c42550','ff6684','ffd34e','',''],
 9:['284765','5384ad','','244263','192b45']
}
function look(id,hairIndex,outfitIndex){
 const palette=new Map(hairColors[id][hairIndex])
 if(wardrobe[id]&&outfitIndex){
  wardrobe[id].forEach((group,j)=>{
   if(group)for(const v of group.split(' '))palette.set(parseInt(v,16),parseInt(fabrics[outfitIndex][j],16))
  })
 }
 return palette
}
function pickHair(id){
 return look(id,Math.floor(Math.random()*hairColors[id].length),wardrobe[id]?Math.floor(Math.random()*fabrics.length):0)
}
// Frame numbers also identify combat poses in the original, non-contiguous atlas.
// Resolve them once so every animation can use the same vector rig and palette.
const enemyPoses=new Map()
cast.forEach(({walk,kneel,fall,head},id)=>{
 for(const [first,count,offset] of [[walk,12,0],[kneel,9,12],[fall,8,21],[head,1,29],[injectionFrame(id),6,30]]){
  for(let i=0;i<count;i++)enemyPoses.set(first+i,[id,offset+i])
 }
})
const enemySurface=cellCanvas(artScale)
const enemyCtx=enemySurface.getContext('2d')
let lastEnemyPalette,lastEnemyPose
function enemyFrame(n,palette,idle=null,wind=0,alarm=0,brace=0){
 const [id,pose]=enemyPoses.get(Math.floor(n))
 const step=pose<12?pose+n-Math.floor(n):0
 const t=Math.min(1,Math.max(0,(jabTime-jabContact)/(jabDuration-jabContact)))
 const recoil=jabTarget&&palette===hair&&pose<12?Math.round(12*Math.sin(Math.PI*Math.sqrt(t)))/12:0
 const stepLeft=brace&&hunterGuard?.phase==='step'?hunterGuard.penalty:0
 const key=n+':'+idle+':'+recoil+':'+wind+':'+alarm+':'+brace+':'+stepLeft
 if(lastEnemyPalette!==palette||lastEnemyPose!==key){
  enemyCtx.clearRect(0,0,enemySurface.width,enemySurface.height)
  grips[n]=walkPose(enemyCtx,id,step,0,palette,pose,0,idle,null,'',recoil,wind,alarm,0,false,brace,stepLeft?hunterGuard:null)
  lastEnemyPalette=palette;lastEnemyPose=key
 }
 return enemySurface
}
let enemy=rollEnemy(),previous=enemy,koTime=0
let hair=pickHair(enemy),previousHair=hair
// Only one special behavior per Story opponent. Score counts completed KOs.
let tactic='',guardHit=null
const punchReach=126
// PAIR_SOURCE
const hunterTips={
 guardStart:'GOLD ARROWS  •  Wait for white + chime',
 preview:'The boss uses this opening beat',
 shieldTwice:'SHIELD  •  Two hits on white',
 disarmed:'SHIELD BROKEN  •  Wait for white again',
 pair:'PAIR  •  Two punches or one power',
 reply:'PARTNER  •  Watch for a second guard',
 feint:'FAKE  •  Silent rise? Keep waiting',
 elite:'BLACK COAT  •  Two hits on white',
 security:'Every other green guard blocks',
 blocked:'A block makes Jack stumble. Wait for white.'
}
let hunterTip='',hunterTipUntil=0
function showHunterTip(id){
 if(!hunterTips[id]||learnedPerks.has(id)||rampage)return
 hunterTip=id
 hunterTipUntil=time+2
 rememberPerk(id)
}
function drawHunterTip(){
 const left=hunterTipUntil-time
 if(!hunterTip||left<=0||state!=='run'||boss||crossing||arrival||rampage)return
 c.save()
 c.globalAlpha=Math.min(1,left*5)
 const accent=hunterTip==='pair'?gold:cyan
 // The first return to fists can coincide with a new hunter.
 const top=perkCard?98:340
 rect(11,top,218,23,ink)
 rect(11,top,3,23,accent)
 hudLabel(hunterTips[hunterTip],120,top+15,10,white,204)
 c.restore()
}
function planOpponent(){
 partner=null
 beginHunter(rampage?null:hunterPlan[score])
 if(tactic==='pair')partner=pairHunter()
 if(tactic==='elite'){
  for(const [base,color] of [[0xf4f7ff,0x242339],[0xf4f9ff,0x202137],[0xb3ccdc,0x48506a],[0xa0c5dc,0x555f7d],[0xa5cfdf,0x393951],[0x277d89,0xbf1b39]])hair.set(base,color)
 }
}
function drawHunter(step,idle=null){
 c.save()
 // Use the final stride to wind up without changing the contact deadline.
 const wind=idle!==null||training()||guardHit||finishing()||hunterClosed()?0:easeExit((118-x)/33)*(jabTarget?1-easeExit((jabTime-jabContact)/.09):1)
 const alarm=held&&!guardHit&&!jabTarget?Math.floor(charge*12+1e-8)/12:0
 const tuck=hunterPose()
 const walking=hunterGuard?.phase==='approach'&&x>206
 const brace=walking?.7*tuck:tuck
 sprite(cast[enemy].walk+step,x,321,true,1,hair,idle,wind,alarm,brace)
 const y=281-1.5*Math.sin(step*Math.PI/6)**2*(1-wind)+2*wind
 if(tactic==='elite'){
  const b=y-14
  c.save();c.translate(5*wind+6*alarm,-5*alarm)
  aura(x-9,b,10,'#ff2626')
  ribbon(ink,5,x-13,b,x-6,b+1,x,b-2)
  ribbon('#f2132a',2.6,x-13,b,x-6,b+1,x,b-2)
  ribbon('#ffedad',1,x-12,b,x-8,b+.5);c.restore()
 }
 injector(x,step,-1,1,wind)
 if(tactic==='shield')drawShield(x,y,hunterGuard.shield,tuck)
 if(hunterClosed()&&!finishing()){
  // A closed gold guard stays visible through a silent feint.
  for(const [color,width] of [[ink,4],[gold,2]]){
   ribbon(color,width,x-7,239,x,243,x+7,239)
   ribbon(color,width,x-7,234,x,238,x+7,234)
  }
 }
 c.restore()
}
// Finish the attack first. Only the last spent charge triggers recovery.
let spentPower='',downAge=-1
function spendCharge(){
 if(!uses||--uses)return
 if(unstable)return
 spentPower=power;power=''
 toastStart=-10
}
function visiblePower(){return power||(downAge<.36?spentPower:'')}
function advancePowerDown(dt){
 if(!spentPower||blockStumble||hunterGuard?.penalty||fin>0||fx>0||guardHit||boss?.phase==='strike')return false
 if(downAge<0){
  downAge=0
  music?.duck()
  sound(540,54,.52,'triangle');sound(238,36,.62,'sine')
  noiseBurst(4000,140,.48,.16)
 }
 const before=downAge
 downAge+=dt
 if(before<.30&&downAge>=.30){
  sound(110,31,.23,'triangle');noiseBurst(490,90,.17,.25)
 }
 if(before<.66&&downAge>=.66)sound(170,390,.15,'sine')
 if(downAge<.9)return true
 spentPower='';downAge=-1
 teachPerk('restored')
 return false
}
function drawPowerDown(){
 const t=downAge,bend=easeExit(t/.30)*(1-easeExit((t-.49)/.36))
 const tint=colors[spentPower],flash=Math.max(0,1-Math.abs(t-.36)/.17)
 c.save()
 c.globalAlpha=bend*.63
 aura(53,293,56,tint)
 c.restore()
 heroForm(12,50,visiblePower(),0,bend)
 c.save()
 c.globalAlpha=flash*.75
 aura(58,295,43,white)
 c.restore()
 // Shed the old serum in sparks, then relight Jack's fists.
 for(let j=0;j<24;j++){
  const u=(t-.12-(j%6)*.045)/.46
  if(u<=0||u>=1)continue
  const side=j%2?1:-1,dx=side*(14+j*13%38)
  const a=55+dx*u,y=268+j*11%39-22*u+57*u*u
  if(y<321)ribbon(j%4?tint:white,1.5*(1-u),a-dx*.09,y+2-10*u,a,y)
 }
 if(t>.30&&t<.62){
  const u=(t-.30)/.32
  c.save();c.globalAlpha=1-u;c.beginPath()
  c.ellipse(52,320,14+42*u,3+6*u,0,0,Math.PI*2)
  c.strokeStyle=tint;c.lineWidth=1.7;c.stroke();c.restore()
 }
 if(t>.59){
  const k=Math.sin(Math.PI*(t-.59)/.31)
  aura(62,286+18*bend,16*k,serumBlue)
 }
}
const stumbleDuration=.35
let blockStumble=null
function beginStumble(hit){
 blockStumble={age:0,run:followOffset,move:hit.move}
 x=hit.blockX
 followOffset=0
 cool=rechargeDuration
 hunterTip=''
 showMiss('BLOCKED!')
 guardCue('scuff')
}
function stumbleX(){
 const {age,run}=blockStumble
 const kick=easeExit(age/.14)*(1-easeExit((age-.14)/.21))
 return 50+run*(1-easeExit(age/.26))-12*kick
}
function drawStumble(){
 const {age,move}=blockStumble
 const px=stumbleX()
 if(age<.07){
  // Finish the strike's recovery frames before drawing the shuffle.
  c.save();c.translate(px-50,0)
  drawStaggerAttack(contact+age/.07*(.665-contact),move)
  c.restore()
 }else{
  heroForm(60+Math.round(20*(age-.07)/.28),px,move==='punch'?'':move)
 }
}
function guardImpact(blocked){
 victim=x
 guardHit={age:0,blocked,blockX:x+followOffset,move:power||'punch'}
 fx=0;kind=''
 if(power){powerSound(power);spendCharge()}
 else sound(85,240,.18,'triangle')
}
function advanceGuard(dt){
 const hit=guardHit,t=hit.age+=dt,d=t-contact
 if(d>=0&&d<dt){
  noiseBurst(7000,800,.22,.45);sound(hit.blocked?820:1600,135,.2,'triangle')
  if(hit.blocked){
   beginStumble(hit)
   hunterGuard.phase='step'
   hunterGuard.penalty=hunterGuard.distance
   guardHit=null
   return
  }
  freeze=.055
  if(tactic==='shield'){
   hit.shield=hunterGuard.shield
   // Reuse the shield's repeat beat and window, without restoring the prop.
   beginHunter({kind:'disarmed',beat:secondGuard,window:hunterGuard.window})
  }else beginHunter({kind:'second',beat:.65})
 }
 x=hit.blockX-followOffset
 if(!hit.blocked&&d>0)x+=(206-hit.blockX)*easeExit(d/.39)
 if(t>=.665)guardHit=null
}
function drawGuardHit(){
 const t=guardHit.age,r=guardHit.blocked?0:Math.sin(Math.PI*easeExit((t-contact)/.42))
 c.save();c.translate(x,321-7*r);c.rotate(.31*r);c.translate(-x,-321)
 drawHunter(walkStep(foeStride))
 c.restore()
 drawStaggerAttack(t,guardHit.move)
 if(guardHit.shield!==undefined)shieldFragments(guardHit.blockX-followOffset,guardHit.shield,t-contact)
}
const hqThreshold=15,labGoal=10,arrivalLength=3.8
// ROUTE_SOURCE
// GUARD_SOURCE
// SWARM_SOURCE
let labFloor=0
const labFloors=[
 {name:'CLINICAL RESEARCH',boss:'The Swarm',key:'clinicalBest'},
 {name:'TISSUE ENGINEERING',boss:'Bedrock',key:'tissueBest'}
]
const currentLab=()=>labFloors[labFloor]
const goonCount=15
let executiveFloor=false,goonDown=false,metScales=false
const goonPace=()=>76+27*score/(goonCount-1)
function nextGoon(){
 goonDown=false
 beginHunter(null)
 if(score>=goonCount){
  showOffer()
  sound(115,42,1.4,'sine')
 }else if(score===goonCount-1||score>0&&Math.random()<.5)meetBoss()
 else{
  boss=null;enemy=0;hair=pickHair(enemy);x=260
  beginHunter(nextGreen())
  foeStride=3;missTimer=0;toastStart=-10
 }
}
const stageName=()=>executiveFloor?'EXECUTIVE SECURITY':inside?'LAB TECHS':'BOUNTY HUNTERS'
const stageGoal=()=>executiveFloor?goonCount:inside?labGoal:hqThreshold
let inside=false,arrival=0,lastStaff=-1
let boss=null
function enterExecutiveFloor(){
 greenCount=0
 metScales=false
 executiveFloor=true;state='run';score=scroll=best=0
 try{best=Math.min(goonCount,Number(localStorage.goonBest)||0)}catch{}
 document.querySelector('#pause').hidden=false
 nextGoon()
}
// Every sixteenth Rampage KO is a boss. Derive the wave from the run total.
const wave=()=>1+Math.floor(score/16)
const bossWalkSpeed=76 // stage pixels per second, including counters and rage
function recordBest(){
 if(score<=best)return
 best=score
 try{localStorage[rampage?'rampageBest':executiveFloor?'goonBest':inside?currentLab().key:streetKey()]=best}catch{}
}
function nextWave(){
 score++;recordBest()
 inside=wave()%2===0
 boss=null;scroll=routeProgress=0;x=260
 parts=[];streaks=[];pools=[];kind='';held=false;charge=cool=0
 enemy=inside?7:rollEnemy();hair=inside?labStaff():pickHair(enemy)
 waveStart=time
 sound(320,940,.35,'triangle')
}
const entranceWalk=1.8,entranceDuration=entranceWalk+.6
function enterBoss(){
 if(!rampage&&(!boss.goon||!metScales)){
  const exchange=Object.keys(bossExchanges).find(key=>boss[key])
  if(exchange)Object.assign(boss,bossExchanges[exchange])
  if(boss.line)boss.dialogue=bossTalkTime
  if(boss.goon)metScales=true
 }
 boss.cinematic=rampage||!boss.goon||!!boss.dialogue
 if(!boss.cinematic){sound(127,46,.8,'sine');return}
 boss.enter=entranceDuration
 x=270
}
function entranceStep(){
 return walkStep(24*Math.max(0,1-boss.enter/entranceWalk))
}
function meetBoss(savedLook){
 beginHunter(null)
 const goon=rampage?wave()%4===3:executiveFloor,swarm=!rampage&&inside&&!goon&&!labFloor,rock=inside&&!goon&&!swarm
 const target=!rampage&&!inside?streets[street]:null
 const human=goon?0:inside?7:4,maxHp=goon?2:inside?4:target?.hp||3
 boss={phase:'intro',age:0,hp:maxHp,maxHp,rock,goon,human,stride:0,entry:{power,uses,scroll},
  name:goon?'Scales':rock?'Bedrock':'Boneback',glow:goon?'#ffab34':rock?'#e398ff':cyan,
  body:goon?lizardBody:rock?rockBody:bruteBody,look:savedLook??(inside?look(7,0,0):pickHair(human))}
 if(swarm){
  Object.assign(boss,{swarm,body:swarmBody,name:currentLab().boss,subject:'DR. ELIAS RUSK',formula:'S9 SWARM',glow:'#fff481',fluid:'#ffc600'})
  boss.look.rusk=true
 }
 if(target)Object.assign(boss,target)
 if(!unstable){held=false;charge=0}
 x=260;cool=missTimer=0;parts=[];streaks=[];pools=[];toastStart=-10
 if(rampage&&wave()%4===0)startChairman()
 else enterBoss()
}
const chairmanStart=188,chairmanScale=.8,chairmanContact=90
function bossPhase(phase){
 boss.enter=0
 boss.phase=phase;boss.age=0;boss.retryDelay=0
 if(phase==='walk'){
  boss.dialogue=0
  beginCadence(boss)
 }
}
function hitBoss(blocked){
 if(blocked)boss.blockFrom=Math.max(blockedTuck,guardPose())
 boss.blocked=blocked
 if(blocked)boss.blockX=x+followOffset // Stay planted while Jack steps back.
 victim=x;boss.move=power||'punch'
 bossPhase('strike')
 if(power){
  powerSound(power)
  spendCharge()
 }else sound(85,240,.18,'triangle')
 fx=0
}
function advanceBoss(dt){
 const b=boss
 if(b.dialogue>0&&!b.enter){b.dialogue=Math.max(0,b.dialogue-dt);return}
 if(b.enter){
  if(pickup)return
  b.enter=Math.max(0,b.enter-dt)
  const u=Math.max(0,1-b.enter/entranceWalk)
  x=270+((b.chair?chairmanStart:175)-270)*(u+.5*u*u*(1-u))
  // Continue directly into the injection after the extended walk.
  if(!b.enter&&!b.chair)b.age=.86
  return
 }
 // Give the Chairman a moment to settle on retry.
 if(b.retryDelay>0){
  const wait=Math.min(dt,b.retryDelay)
  b.retryDelay-=wait;dt-=wait
  if(!dt)return
 }
 if(b.goon){
  if(b.phase==='intro'&&!b.cinematic)dt*=score===0?1.28:1.85
  if(b.phase==='ash')dt*=2.4
 }
 if(b.phase==='walk'&&!jabTarget)advanceCadence(b,dt)
 else if(b.phase!=='walk')b.age+=dt
 const t=b.age
 const crossed=at=>t>=at&&t-dt<at
 if(b.phase==='intro'){
  x=b.chair?chairmanStart:175+85*(1-easeExit(t/.86))
  if(crossed(1.38)){noiseBurst(4100,920,.35,.2);sound(290,1040,.42)}
  if(crossed(1.9)){if(b.swarm)powerSound('SWARM');sound(76,32,.92,'sawtooth');noiseBurst(270,1400,.55,.26)}
  if(crossed(2.39)){noiseBurst(890,95,.6,.56);sound(120,30,.69,'triangle')}
  if(t>3.15)bossPhase('walk')
 }else if(b.phase==='strike'){
  if(crossed(contact)){
   if(b.blocked){
    beginStumble(b)
    noiseBurst(7200,1400,.19,.48);sound(1160,310,.18,'triangle')
    bossPhase('walk')
    return
   }
   freeze=.07
   if(b.hp<b.maxHp&&!learnedPerks.has('bossCadence2'))rememberPerk('bossCadence2')
   b.hp--
   // Telegraph rage during recoil, before the final approach begins.
   if(!rampage&&!b.goon&&b.hp===1){
    b.rage=true
    sound(125,48,.45,'sawtooth')
   }
   if(b.chair)for(let i=0;i<15;i++)b.debris.push({x:x-20,y:267-Math.random()*55,vx:Math.random()*170-80,vy:-45-Math.random()*110,r:2+Math.random()*3})
   noiseBurst(2700,240,.18,.5);sound(165,32,.28,'sine')
  }
  const landing=b.chair?chairmanStart:Math.max(166,Math.min(victim+54,202))
  if(!b.blocked)x=victim+(landing-victim)*(1-(1-Math.max(0,(t-contact)/.44))**3)
  if(t>=.665){
   x=landing
   if(b.hp)bossPhase('walk')
   else{
    bossPhase('ash');held=false;charge=0
    if(!rampage&&b.goon){score++;recordBest()}
    noiseBurst(1100,6800,1.55,.3);sound(320,60,1.45,'sine')
   }
  }
 }else if(b.phase==='ash'){
  if(b.cryo&&crossed(.5)){noiseBurst(7400,2200,.62,.37);sound(1680,620,.28,'triangle')}
  if(t>=2.05){
   if(rampage){nextWave();return}
   if(b.chair){finishEnding();return}
   if(b.goon)return nextGoon()
   if(b.rock||b.swarm){
    boss=null;state='office';officeTime=0
    sound(310,620,.38,'sine')
    return
   }
   if(street<2)return nextStreet()
   beginMeridian()
  }
 }
 if(b.chair)for(const p of b.debris){p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*500;p.r-=dt*4}
}
function walkBoss(b,dt){
  const contactX=bossContact(b)
  const pace=bossWalkSpeed,prior=b.stride
  x-=dt*pace
  b.stride+=dt*pace*(b.rock?.08:.115)
  if(inside)scroll+=dt*13
  if(Math.floor(prior/Math.PI)!==Math.floor(b.stride/Math.PI)){
   noiseBurst(260,80,.12,b.rock?.33:.16);sound(77,36,b.rock?.24:.14,'sine')
  }
  if(b.inferno&&x<130&&x+dt*pace>=130)noiseBurst(260,1450,.45,.18)
  if(x<=contactX+1e-8)beginDefeat()
}
// Draw in local coordinates with both feet on the baseline. The raised
// shoulder and dorsal spikes put the silhouette at Jack's standing height.
function bossLight(g,x,y,r,high,mid,low){
 const light=g.createRadialGradient(x,y,0,x,y,r)
 light.addColorStop(0,high);light.addColorStop(.55,mid);light.addColorStop(1,low)
 return light
}
function bruteBody(g,stride,recoil,growth=1){
 const curl=guardPose()
 const navy='#09215c',blue='#1568d8',lit='#48caff',edge='#acfaff',denim='#393257'
 const damage=boss.maxHp-boss.hp,pulse=.5+.5*Math.sin(time*6)
 function paint(fill,path,w=0){
  const p=new Path2D(path)
  if(w){g.lineWidth=w;g.strokeStyle=ink;g.stroke(p)}
  g.fillStyle=fill;g.fill(p)
 }
 g.save();g.lineJoin='round'
 const swing=Math.sin(stride)
 for(const side of [-1,1]){
  g.save()
  const step=counterFoot(side)
  const dx=side*(12+swing*6+5*(step?1:curl))+(step?.offset??0)
  const dy=step?.lift??Math.max(0,-side*Math.cos(stride))*4*(1-curl)
  g.translate(dx,-dy)
  g.rotate(-dx*.022-.17*recoil)
  paint(side<0?'#251e43':denim,'M-8 -29 L9 -29 8 -19 4 -15 6 -6 -6 -4 -9 -15 -12 -18Z',3)
  paint('#6e6688','M-9 -22L4 -18 -8 -18 -5 -15 -7 -9Z')
  paint('#19162e','M-8 -17L3 -15 -4 -13 3 -12 -5 -9Z')
  paint('#eb742c','M3 -20L6 -21 4 -14 6 -8 3 -10 1 -15Z')
  paint(navy,'M-6 -9L-2 -7 1 -11 6 -8 7 -2 -11 -2Z',2)
  paint('#9789a4','M-11 -18L-8 -22 0 -19 -6 -19 -9 -16Z')
  g.rotate(dx*.022+.17*recoil)
  paint(blue,'M5 -6Q7 -4 7 -1H-13Q-12 -10 5 -6Z',2.6)
  paint(navy,'M-10 -3L-5 -5 -2 -3 6 -4 6 -1H-11Z')
  paint(lit,'M-9 -6L-2 -8 3 -6 -3 -6 -5 -4Z')
  paint(edge,'M-10 -5L-15 0 -10 -1 -6 -4 -8 0 -4 -1 -2 -4 -3 -1 1 -1Z',.9)
  g.restore()
 }
 g.translate(10*curl,-24+10*curl);g.rotate(.31*recoil-.78*curl);g.translate(0,24+1.6*swing*swing+3*recoil)
 paint(denim,'M-13 -35L12 -35 14 -22 9 -20 -1 -22 -12 -19Z',3)
 paint('#171631','M-13 -31L12 -32 13 -27 -13 -26Z')
 paint('#b0b4cd','M-9 -31H-3V-27H-9Z')
 // The prison uniform tears away at the belt.
 paint('#d5421c','M-13 -32L-7 -30 -1 -32 11 -35 14 -24 9 -27 8 -21 3 -27 -1 -24 -4 -29 -12 -28Z',1.4)
 paint('#ff9e39','M-10 -31L-4 -29 6 -33 10 -29 6 -30 1 -28 -3 -28Z')
 paint('#eee1c2','M-10 -30H-5V-27H-10Z')
 // Far arm, massive trapezius, bare chest and segmented abdomen.
 g.save();g.translate(-swing*5,0);g.translate(-14,-45);g.rotate(1.62*curl);g.translate(14,45)
 paint(navy,'M-11 -49Q-27 -49 -27 -34L-34 -22 -32 -14 -24 -13 -21 -20 -12 -30Z',3)
 paint(blue,'M-25 -33L-30 -21 -23 -24 -19 -35Z')
 paint(lit,'M-25 -34L-29 -24 -27 -25 -22 -32ZM-33 -21L-29 -23 -25 -20Z')
 paint('#103d9e','M-34 -20L-30 -18 -25 -19 -24 -15 -31 -14Z')
 paint('#42b4fe','M-32 -20L-31 -16 -33 -17ZM-29 -19L-28 -16 -30 -16Z')
 paint(edge,'M-34 -19L-34 -12 -31 -16 -30 -11 -28 -16Z')
 g.restore()
 paint(blue,'M-19 -49Q-17 -64 1 -64Q19 -65 20 -50L11 -32 -8 -30Q-16 -34 -19 -49Z',3)
 paint(navy,'M-15 -40L-5 -42 3 -55 12 -47 11 -31 -9 -30Z')
 paint(lit,'M-14 -45L-2 -44 -7 -40 -14 -41ZM-12 -39L-6 -39 -8 -36 -12 -36ZM-10 -35L-6 -35 -6 -32 -9 -32Z')
 paint(blue,'M-5 -40L1 -43 -1 -37 -5 -36ZM-5 -35L0 -36 -2 -32 -6 -32Z')
 paint(edge,'M-3 -59L8 -61 15 -55 3 -58ZM-12 -39L-8 -39 -11 -38Z')
 function spike(x,y,angle,h){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(growth,growth)
  paint(navy,'M-5 1Q-2 -5 1 -'+h+'L5 1Q0 5 -5 1Z',2.4)
  paint(lit,'M-4 0L1 -'+h+' 3 -1 0 2Z')
  paint('#217ae6','M0 2L1 -'+h+' 4 0Z')
  paint(white,'M-4 0L1 -'+h+' -2 -1Z')
  g.globalAlpha=.4+.6*pulse
  paint(edge,'M-4 0L0 1 4 -1 1 3Z');g.restore()
 }
 spike(-6,-60,-.3,9);spike(2,-62,.26,10);spike(10,-60,.69,13);spike(16,-54,1.07,12)
 // Heavy brow, underbite and luminous eyes.
 g.save();g.translate(-18+5*curl,-51+recoil*3+5*curl);g.rotate(.35*recoil-.36*curl)
 paint(bossLight(g,-5,-9,19,lit,blue,navy),'M-11 -4Q-8 -13 4 -11Q15 -9 9 4Q6 14 -7 12Q-14 11 -10 3L-14 1Z',3)
 paint(navy,'M-11 -4L-6 -12 0 -9 9 -14 8 -7 13 -7 8 0Z',1.5)
 paint(lit,'M-13 -4L-6 -11 -2 -8 8 -13 4 -7 9 -7 4 -4 -6 -2Z')
 paint(edge,'M-11 -5L-6 -11 -4 -8 -6 -9ZM-3 -7L8 -13 2 -8Z')
 paint(blue,'M-9 -6L-5 -5 -1 -6 -6 -3Z')
 paint(navy,'M-2 0L10 -4 7 5 1 10 -7 11 -10 7 0 6Z')
 paint(ink,'M-12 -4L-6 -2 4 -5 0 1 -7 1 -8 3 -12 0Z')
 g.save();g.shadowColor='#ff9300';g.shadowBlur=3+3*pulse
 paint('#ffbc13','M-11 -3L-7 -1 -10 1ZM-6 -1L2 -4 -2 1Z')
 paint(white,'M-5 -1L0 -3 -2 0Z');g.restore()
 paint('#237fdc','M-9 0L-12 3 -6 3 -5 2Z')
 paint(ink,'M-11 2L-9 2 -9 3ZM-8 2L-6 2 -8 3Z')
 paint(ink,'M-11 5L-4 3 3 4 -1 8 -10 8Z')
 paint('#da3659','M-10 7L-6 5 0 6 -2 8Z')
 paint(white,'M-11 8Q-14 6 -13 1L-9 6 -7 5 -6 7 -4 5 -3 6 2 1Q2 7 -1 8Z',.75)
 paint('#8ebdef','M-13 2L-10 7 -12 6ZM1 3L0 7 -2 7Z')
 paint(edge,'M1 1L7 -2 3 2ZM3 3L8 1 4 4Z')
 paint(lit,'M-11 9L-2 9 -7 11Z')
 paint('#3254ab','M-1 2L6 -1 3 4 0 5Z')
 if(recoil>.33){
  paint(ink,'M-12 -4L-6 -1 4 -5 0 1 -9 2Z')
  paint('#ff9724','M-11 -2L-6 0 1 -2 -5 1Z')
  paint('#ffedb8','M-10 5L-3 4 1 5 -5 6Z')
 }
 if(damage>1)paint('#ff9b77','M4 -9L1 -5 3 -6 0 0 6 -7 4 -6Z')
 g.restore()
 // Near shoulder swings against the leading leg.
 if(finishing()){g.restore();return}
 g.translate(9-7*curl,-46);g.rotate(.26*swing-.16*recoil+1.34*curl)
 paint(bossLight(g,-3,-8,29,lit,blue,navy),'M-10 1Q-12 -12 0 -12Q14 -12 12 2Q12 7 9 9Q13 15 5 22L-2 30 -12 29 -14 22Q-12 15 -6 11Z',3.4)
 paint(navy,'M-9 -2L-4 2 6 0 0 5 -3 10 7 8 -2 15 -9 22 -4 24 3 22 -2 29 -12 28 -13 22 -6 10Z')
 paint(lit,'M-9 -4Q-6 -13 5 -10L9 -6 1 -7 -4 -4 -4 -1ZM1 17L8 10 7 16 -2 23Z')
 spike(8,-6,.98,10);spike(9,1,1.39,9);spike(7,13,1.19,7)
 paint(edge,'M-8 -6Q-4 -13 3 -10Q-3 -10 -8 -6ZM-3 -3L4 -6 1 -3ZM-6 16Q0 10 5 11L1 12Z')
 paint('#1743a1','M-5 0Q1 -4 6 -2Q2 2 -5 0Z')
 paint('#2376de','M0 5Q8 -1 10 2L7 7 1 9 5 5ZM-6 18L3 13 -2 20 -8 21Z')
 paint('#58edff','M-5 7L-1 3 4 3 0 4ZM-4 16L1 13 -3 18 -7 20Z')
 if(damage){
  paint('#620f42','M-8 -6L2 0 -2 -1 0 2 -6 -2 -4 -2ZM-7 0L-1 4 -4 4Z')
  paint('#ff5472','M-8 -6L-3 -2 -5 -2ZM-6 -1L-3 2 -5 1Z')
 }
 // Fold the wrist back into the forearm as the shoulder absorbs a hit.
 g.translate(-3,16);g.rotate(.1*swing+.44*recoil+.57*curl);g.translate(3,-16)
 paint(navy,'M-10 14L-3 13 0 24 -13 25Z',1.3)
 paint(blue,'M-9 15L-3 14 -2 22 -11 23Z')
 paint(lit,'M-9 16L-4 15 -8 21Z')
 paint(blue,'M-12 21L-3 23 0 28 -4 33 -13 32 -16 26Z',2.8)
 paint(lit,'M-13 25L-10 23 -4 25 -6 27Z')
 paint(navy,'M-15 26L-11 28 -9 26 -7 28 -4 26 0 28 -4 33 -13 32Z')
 for(let i=0;i<3;i++){
  g.save();g.translate(-13+i*4,28+(i===1?1:0))
  paint(lit,'M-2 -1L0 -2 2 0 0 2 -2 1Z')
  paint(edge,'M-2 1Q-3 5 -1 7L1 1Z',.9);g.restore()
 }
 g.restore()
}
function gorillaBody(g,stride,recoil){
 const curl=guardPose()
 const rose='#ed247f',light='#ff75b3',rim='#ffc5dc',wine='#8c1252',dark='#421239'
 const swing=Math.sin(stride),bob=3*swing*swing
 function fur(fill,path,w=0){
  const p=new Path2D(path)
  if(w){g.strokeStyle=ink;g.lineWidth=w;g.stroke(p)}
  g.fillStyle=fill;g.fill(p)
 }
 g.save();g.scale(chairmanScale,chairmanScale);g.lineJoin='round'
 // Bent hind legs, toes and torn pinstripe trousers.
 for(const side of [-1,1]){
  if(side===-1&&finishing()&&koTime>1.48&&koTime<2.21)continue
  const step=counterFoot(side,chairmanScale)
  const lift=step?.lift??Math.max(0,side*Math.cos(stride))*6*(1-curl)
  g.save();g.translate(13+side*(14+9*swing+6*(step?1:curl))+(step?.offset??0),-lift)
  const knee=-9-10*recoil-3*side*swing-14*curl
  fur(wine,`M-12 -55Q${knee-20} -37 ${knee} -26L-5 -11 -19 -5 -19 -1 9 -1 12 -33 19 -47Z`,4)
  fur(dark,`M${knee} -39l13 4 -9 2 8 2 -10 2Z`)
  fur(light,`M${knee-3} -39l8 -5 -4 5 7 2Z`)
  fur(rose,'M-9 -31L6 -34 2 -27 6 -28 2 -12 -4 -18Z')
  fur(dark,'M-18 -10Q3 -18 11 -8L10 -1H-24Q-25 -7 -18 -10Z',2)
  for(let i=0;i<4;i++){g.save();g.translate(-21+i*6,0);fur('#c84475','M0 -1Q-1 -8 3 -6Q5 -6 5 -1Z');g.restore()}
  g.restore()
 }
 g.translate(10*curl,-45+21*curl);g.rotate(.27*recoil-.36*curl);g.translate(0,45+bob+6*recoil)
 function fist(far){
  g.save()
  g.translate(far?-33+10*curl:25-15*curl,-91-8*curl);g.rotate((far?1:-1)*swing*.16-.19*recoil+(far?1.39:1.03)*curl)
  fur(bossLight(g,9,22,52,far?rose:light,far?wine:rose,dark),'M-18 4Q-28 17 -19 36Q-32 49 -25 68L-29 75 -17 70 -3 77Q24 57 16 22L22 6Z',4)
  fur(dark,'M-17 5L-8 21 -10 37 -18 41 -23 60 -23 42 -19 34Z')
  fur(wine,'M-10 35L10 26 3 37 11 34 -6 49 -13 63 -16 51Z')
  fur(light,'M7 19L16 25 18 41 12 52 13 43 6 47 12 35Z')
  fur(bossLight(g,0,-20,44,light,far?wine:rose,wine),'M-21 8Q-28 -19 -2 -26Q20 -28 26 -6Q28 9 24 11L28 19 16 15 14 21 3 15 -9 21Z',4)
  fur(light,'M-18 -7Q-4 -37 19 -14L23 0 15 -6 17 1 8 -8 -7 -10 -17 0Z')
  fur(rim,'M-9 -17Q6 -29 18 -13L8 -17 10 -14Z')
  fur(wine,'M-19 -6L-11 6 7 12 2 6 18 11 13 18 2 13 -9 17Z')
  fur(light,'M-12 25Q-3 33 6 26L2 31 8 28Q-2 39 -12 25ZM-13 58Q-11 45 1 40L-5 48 1 45Z')
  fur(wine,'M-11 -7Q-14 0 -6 3L-8 -2 -1 4Q-5 5 -11 2ZM8 -4Q17 2 19 8L13 5 14 8Z')
  g.translate(-8,39);g.rotate(.27*recoil+(far?-.06:.06)*swing+(far?-1.74:1.24)*curl);g.translate(8,-39)
  fur(wine,'M-23 48L-12 40 -13 47 4 39 0 62 -22 74 -29 65Z',2)
  fur(rose,'M-21 50L-6 45 -13 56 -4 52 -16 64 -22 62Z')
  fur(rim,'M-21 52L-15 48 -19 55 -16 54 -22 59Z')
  fur(dark,'M-25 61Q2 59 10 76Q11 88 4 88H-31Q-42 80 -25 61Z',4)
  for(let k=0;k<4;k++){
   g.save();g.translate(-31+9*k,78)
   fur('#ae376b','M-4 -4Q0 -10 4 -5Q7 1 4 8Q0 10 -4 8Z',2)
   fur('#68224f','M-3 1Q0 3 4 0L3 3 -3 3Z')
   fur('#f1809e','M-3 -3L0 -6 3 -4 -2 -2Z');g.restore()
  }
  fur(dark,'M-30 65L-19 68 -26 74 -37 75Z',2)
  g.restore()
 }
 if(!finishing())fist(true)
 fur(rose,'M-40 -97Q-27 -134 11 -128Q44 -124 44 -88L34 -53 14 -39 -11 -44 -32 -75Z',5)
 fur('#252039','M-12 -57L36 -65 41 -36 31 -42 24 -32 17 -41 6 -33 0 -40 -13 -37Z',3)
 fur('#645371','M3 -46L34 -54 21 -47 29 -46 12 -40Z')
 fur('#c04172','M-30 -93Q-16 -102 12 -98L16 -77 5 -56 -12 -54 -25 -73Z',3)
 fur('#f8809c','M-22 -75L-11 -72 -9 -65 1 -72 -1 -80 10 -85 -8 -76Z')
 fur(light,'M-14 -119Q9 -138 34 -112L21 -116 25 -109 1 -114 3 -109Z')
 // Remnants of the Chairman's collar and silk tie.
 fur(white,'M-33 -93L-15 -84 9 -99 -2 -74 -13 -81 -21 -74Z',2)
 fur('#be123f','M-17 -82L-9 -83 -11 -75 -22 -51 -28 -56 -17 -75Z',2)
 fur('#ffbd52','M-22 -69L-14 -66 -15 -63 -23 -66Z')
 fur('#ffd0bd','M-22 -69L-17 -67 -18 -66Z')
 fur(wine,'M10 -105L23 -94 18 -96 22 -88 12 -96ZM17 -83L28 -92 23 -82 26 -84 17 -73Z')
 g.save();g.translate(-25+6*curl,-111+19*curl);g.rotate(.34*recoil-.5*curl)
 fur(rose,'M-25 -3L-29 -13 -18 -25 -21 -30 -8 -28 6 -35 4 -29Q28 -27 29 -6L32 8 25 6 26 17 12 13 -8 24 -25 15Z',4)
 fur(light,'M-22 -15L-13 -24 1 -26 9 -22 19 -21 25 -9 16 -15 18 -10 5 -17 -14 -16Z')
 fur(rim,'M-17 -24L-5 -22 4 -29 3 -25 17 -21 -3 -19Z')
 fur('#fff4dc','M-22 -26L-8 -24 -4 -31 4 -34 1 -29 18 -24 -3 -23 -10 -20Z')
 fur(wine,'M7 -16L22 -10 13 -10 18 -6 3 -11ZM-23 -15L-16 -18 -7 -13 -18 -14Z')
 fur(dark,'M-23 -13L-9 -9 15 -14 13 1 7 14 -15 20 -30 10 -28 -4Z',2)
 fur('#ffdf53','M-23 -8L-16 -5 -21 -4ZM-9 -5L7 -9 1 -4 -6 -3Z')
 fur(white,'M-22 -7L-19 -6 -21 -5ZM-6 -5L2 -7 -2 -5Z')
 fur('#ce3975','M-14 -11L-9 -16 2 -15 -8 -13ZM-13 -7L-10 -10 2 -12 -7 -9Z')
 fur(light,'M10 -5Q6 5 3 5L9 4 5 8Q16 5 16 -6L12 0Z')
 fur(bossLight(g,-17,1,27,'#f58dac','#bf5384','#84335f'),'M-27 1Q-12 -7 4 2Q19 22 -1 25Q-30 29 -32 17Q-32 8 -27 1Z',3)
 fur(ink,'M-25 3L-21 1 -19 6ZM-16 6L-14 1 -9 3ZM-28 11Q-11 5 4 11L1 19 -22 19Z')
 fur('#fff3cc','M-26 10Q-26 16 -22 19L-20 10 -8 10 -6 20Q-2 17 -1 10ZM-19 18L-16 14 -12 18 -9 15 -6 18Z')
 fur('#7a2351','M-9 2Q-2 3 1 8L-5 5ZM-27 7Q-17 4 -14 7L-22 7Z')
 fur(light,'M-19 21L1 20 -7 23Z')
 fur('#ffb4bb','M-27 0L-21 -3 -14 -2 -22 -1ZM-29 16L-22 21 -29 20Z')
 if(recoil>.31){
  fur(dark,'M-24 -10L-14 -6 8 -11 4 -3 -22 -3Z')
  fur('#ff7f76','M-23 -8L-15 -5 -21 -5ZM-11 -5L6 -8 -4 -4Z')
  fur(ink,'M-20 12L-8 11 -10 18 -20 18Z')
  fur('#fa5371','M-20 17Q-16 13 -9 17L-11 19H-19Z')
 }
 g.restore()
 if(!finishing())fist(false)
 for(let i=0;i<5-boss.hp;i++){
  g.save();g.translate(...[[27,-92],[-16,-69],[18,-46],[-36,-115],[14,-107]][i])
  fur(dark,'M-9 -3L7 -9 0 -2 9 -4 -6 5 -1 0Z')
  fur(rim,'M-7 6L9 -4 6 0Z');g.restore()
 }
 g.restore()
}
function lizardBody(g,stride,recoil,growth=1){
 const curl=guardPose()
 const fire='#ff7317',rust='#bb3514',shade='#732033',sun='#ffbc37',bone='#fff2bc'
 const swing=Math.sin(stride),bob=2*swing*swing
 function paint(color,path,width=0){
  const p=new Path2D(path)
  if(width){g.strokeStyle=ink;g.lineWidth=width;g.stroke(p)}
  g.fillStyle=color;g.fill(p)
 }
 g.save();g.lineJoin='round'
 // Taper the tail to a moving tip, with the wave lagging behind the hips.
 function tail(){
 const top=[],bottom=[]
 for(let i=0;i<=20;i++){
  const u=i/20,r=8*(1-u)
  const a=4+(70*u*(1-curl)+curl*(32*Math.sin(u*5.6)-15*u))*growth
  const b=(-31+18*Math.sin(u*3.4)+u*9*Math.sin(time*5-u*6)+bob)*(1-curl)+curl*(-28+18*Math.sin(u*4.6)-13*u)
  top.push([a,b-r]);bottom.unshift([a,b+r])
 }
 const strip=(points)=>'M'+points.map(p=>p.join(' ')).join('L')+'Z'
 paint(rust,strip(top.concat(bottom)),3)
 paint(fire,strip(top.concat(bottom.map(([a,b],i)=>[a,b-i*.32]))))
 for(let i=2;i<18;i+=3){
  const [a,b]=top[i]
  paint(shade,strip([[a,b],[a+5,b],[a+2,b+8-i*.4]]))
  paint(sun,strip([[a,b],[a+1,b-6+i*.26],[a+5,b+1]]),1)
 }
 }
 if(!finishing()&&curl<.5)tail()
 for(const side of [-1,1]){
  const step=counterFoot(side)
  const dx=side*(10+swing*9+4*(step?1:curl))+(step?.offset??0)
  const lift=step?.lift??Math.max(0,-side*Math.cos(stride))*6*(1-curl)
  g.save();g.translate(dx,-lift);g.rotate(-dx*.026-.19*recoil)
  paint(side<0?shade:rust,'M-7 -33L9 -32 7 -20 -2 -16 3 -9 0 -4 -6 -4 -10 -16 -13 -20Z',3)
  paint(fire,'M-11 -20L2 -27 -5 -17 -2 -10 -7 -15Z')
  paint(sun,'M-11 -21L-7 -24 -4 -22 -8 -21 -9 -18Z')
  g.rotate(dx*.026+.19*recoil)
  paint(fire,'M-6 -9L2 -10 5 -2 -14 -2 -12 -5Z',3)
  paint(bone,'M-11 -6L-17 0 -10 -2 -6 -5 -9 0 -4 -2Z')
  g.restore()
 }
 g.save();g.translate(10*curl,-29+13*curl);g.rotate(.42*recoil-.54*curl);g.translate(0,29+bob+3*recoil)
 paint('#36203b','M-11 -38L10 -37 15 -27 9 -29 10 -24 0 -27 -6 -23 -12 -29Z',3)
 paint('#766075','M-9 -33L-6 -27 -8 -28ZM-4 -33L-1 -28 -3 -28ZM6 -33L7 -28 5 -29Z')
 paint('#f0ae51','M-7 -32H0V-29H-7Z')
 paint(rust,'M-9 -52L-22 -43 -34 -46 -32 -37 -20 -33 -8 -38Z',3)
 paint(bone,'M-33 -43L-38 -48 -36 -42 -39 -43 -33 -38Z')
 paint(fire,'M-15 -59Q1 -75 12 -57L14 -44 9 -33 -7 -32 -18 -48Z',3)
 paint(sun,'M-16 -54L-3 -50 -6 -43 0 -34 -8 -35 -16 -46Z')
 paint(rust,'M-12 -47L-4 -45 -11 -44ZM-10 -42L-4 -40 -9 -39Z')
 paint(bone,'M-17 -55L-9 -52 -8 -49 -14 -51ZM-12 -46L-6 -45 -10 -45Z')
 paint('#f7eed3','M-18 -59L-7 -55 6 -63 1 -54 -5 -55 -10 -50Z',1)
 paint('#c91a36','M-10 -55L-5 -56 -8 -51 -15 -41 -14 -47Z',1)
 paint(sun,'M-13 -49L-10 -48 -11 -46 -14 -47Z')
 for(let i=0;i<5;i++){
  g.save();g.translate(1+Math.sin(i*.48)*12,-64+i*6);g.rotate(.45+i*.24)
  paint('#e93b12','M-4 2L1 -9 3 1Z',2);paint(sun,'M-4 1L1 -9 -1 0Z');g.restore()
 }
 g.save();g.translate(-15+6*curl,-63+9*curl);g.rotate(.23*recoil-.29*curl)
 paint(bossLight(g,-8,-9,24,sun,fire,rust),'M-21 -1Q-20 -4 -12 -4Q-4 -20 14 -8Q13 3 2 11Q-23 14 -21 -1Z',3)
 paint(sun,'M-20 0L-12 -3 -7 -10 6 -12 -3 -7 -9 -1Z')
 paint(ink,'M-19 4L-7 5 6 0 -2 9 -16 8ZM-10 -5L4 -8 -2 -1 -8 -1ZM-18 1L-14 0 -15 2Z')
 paint('#d8ff24','M-8 -4L1 -6 -3 -2 -7 -2Z')
 paint(ink,'M-5 -5L-4 -2 -3 -5Z')
 paint(bone,'M-17 4L-15 8 -13 4 -11 7 -9 5 -5 7 -3 4 -2 7 1 4 -2 9 -16 9Z')
 paint(rust,'M4 -4L12 -7 7 -2 11 -2 4 3Z')
 paint(bone,'M-12 -4L-7 -10 1 -11 -5 -9ZM-19 0L-13 -2 -14 0Z')
 paint(shade,'M-19 5L-17 5 -16 7ZM2 -2L5 -4 4 -1ZM6 -8L10 -9 7 -6Z')
 paint(sun,'M-8 -9Q-4 -13 7 -10L-3 -9ZM-13 10L-3 10 0 14 -6 17 -4 13Z')
 paint(bone,'M-5 -6L-2 -6 -3 -4Z')
 paint(shade,'M-13 3L-10 1 -8 3ZM-6 2L-4 0 -2 1Z')
 paint(bone,'M5 -8L10 -8 6 -6ZM4 -2L8 -4 6 -1Z')
 if(recoil>.27){
  paint(shade,'M-10 -6L4 -8 0 0 -8 -1Z')
  paint(sun,'M-9 -5L-5 -4 1 -6 -4 -3Z')
  paint('#cc1e4c','M-14 6Q-9 11 -5 6L-8 11 -13 10Z')
 }
 g.restore()
 g.translate(6-4*curl,-51);g.rotate(.35*swing+.45*recoil+1.27*curl)
 paint(bossLight(g,-1,-5,21,sun,fire,rust),'M-8 -4Q3 -13 9 -3Q16 20 2 18L-10 12Q-22 16 -19 6Q-13 0 1 7Z',3)
 paint(rust,'M-5 -2L3 1 5 10 -9 6 -15 10 -9 11 2 16 8 12 7 5Z')
 paint(sun,'M-7 -4L1 -7 7 -3 1 -4 -4 0ZM-15 6L-8 4 0 8 -10 6Z')
 paint(shade,'M0 -4Q3 0 6 -4L4 1ZM4 1Q7 4 9 1L7 5ZM-12 7L-8 9 -11 11Z')
 paint(bone,'M-17 5L-24 8 -19 8 -24 12 -18 11 -21 16 -14 12Z',1.3)
 g.restore()
 if(!finishing()&&curl>=.5)tail()
 g.restore()
}
function rockBody(g,stride,recoil,growth=1){
 const curl=guardPose()
 const swing=Math.sin(stride),pulse=.5+.5*Math.sin(time*5)
 const damage=boss.maxHp-boss.hp
 const stone=['#342943','#695878','#a298b8','#eee0de']
 const shade=['#241c3d','#493c62','#786993','#b5a3c5']
 function poly(fill,pts,outline=0){
  g.beginPath();g.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
  g.closePath();g.fillStyle=fill;g.fill()
  if(outline){g.strokeStyle=ink;g.lineWidth=outline;g.stroke()}
 }
 function slab(x,y,w,h,tilt=0,p=stone){
  g.save();g.translate(x,y);g.rotate(tilt)
  const cut=.14*Math.sin(x*4+y+w)
  const outline=[-w,-h*.45,-w*.56,-h,w*.5,-h,w,h*(cut-.25),w*.74,h*.68,w*(cut-.1),h,-w*.88,h*.55]
  poly(bossLight(g,-w*.5,-h*.6,w*1.7,p[2],p[1],p[0]),outline)
  poly(p[0],[w*.5,-h,w,-h*.25,w*.74,h*.68,-w*.1,h,-w*.88,h*.55,w*.29,h*.11])
  poly(p[2],[-w,-h*.45,-w*.56,-h,w*.5,-h,w*.16,-h*.55,-w*.6,-h*.18,-w*.88,h*.55])
  poly(p[3],[-w,-h*.45,-w*.56,-h,w*.25,-h,-w*.43,-h*.82])
  if(w>10){
   poly(p[1],[w*.3,h*.08,w*.85,-h*.26,w*.48,h*.53,-w*.12,h*.78])
   poly(p[0],[-w*.87,h*.36,-w*.4,h*.23,-w*.2,h*.65,-w*.8,h*.52])
   poly(p[2],[w*.04,h*.51,w*.42,h*.24,w*.23,h*.46])
   for(let i=0;i<4;i++){
    const dx=w*(.5*Math.sin(x+i*29)-.1),dy=h*(.5*Math.sin(y+i*17)-.1)
    poly(i%2?p[3]:p[0],[dx-1,dy,dx+1,dy-1,dx,dy+1])
   }
   poly(p[0],[-w*.36,-h*.8,-w*.12,-h*.45,-w*.27,-h*.33,w*.12,h*.28,-w*.12,-h*.3,0,-h*.41])
   poly(p[3],[-w*.7,-h*.24,-w*.41,-h*.36,-w*.56,-h*.11])
   poly(p[1],[w*.55,h*.51,w*.75,h*.04,w*.76,h*.36])
  }
  g.lineJoin='round'
  poly('transparent',outline,1.8)
  g.restore()
 }
 function crystal(x,y,size,angle){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(size*growth,size*growth)
  poly('#532482',[-5,0,-4,-10,0,-16,5,-9,4,-1,0,3],1.8)
  poly('#c454ff',[-4,-10,0,-16,1,-8,0,2,-3,0])
  poly('#ffcbff',[-4,-10,0,-16,-2,-9,-2,-2])
  poly('#8427e5',[1,-8,4,-9,3,-2,0,2])
  poly('#ffdfff',[-4,-10,1,-8,4,-9,1,-7])
  g.restore()
 }
 function vein(pts){
  g.beginPath();g.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
  g.save();g.lineJoin='round';g.lineCap='round'
  g.strokeStyle='#301238';g.lineWidth=4;g.stroke()
  g.shadowColor='#d037ff';g.shadowBlur=5+pulse*5+damage
  g.strokeStyle='#a12aea';g.lineWidth=2.9;g.stroke()
  g.strokeStyle='#ffc8ff';g.lineWidth=.8+pulse*.6;g.stroke()
  g.restore()
 }
 function arm(side){
  const far=side<0,p=far?shade:stone
  g.save();g.translate(far?-29:26-9*curl,-98)
  g.rotate(side*(.08+.17*swing)-.18*recoil+(far?.35:1.10)*curl)
  slab(0,18,14,19,.1,p);slab(-4,33,12,12,0,p)
  g.save();g.translate(-4,33);g.rotate(.46*recoil+.12*side*swing+(far?1.97:1.37)*curl);g.translate(4,-33)
  slab(-9,47,15,18,.27,p);slab(-1,43,7,12,.12,p)
  slab(-14,62,16,12,.1,p)
  for(let j=0;j<4;j++)slab(-26+7*j,65+(j===0?-3:0),4,7,.15,p)
  slab(-26,55,6,7,.4,p)
  vein([-15,36,-10,44,-14,49,-10,54])
  if(damage>=2)vein([-10,44,-5,42,0,45,3,42])
  if(damage>=3)vein([-14,49,-21,52,-19,56,-23,60])
  g.restore()
  crystal(side*10,-10,.9,side*.6)
  crystal(side*15,-6,.74,side*1.1)
  crystal(side*3,-13,1.05,side*.22)
  slab(0,0,19,18,.1,p);slab(5,-8,13,10,.32,p)
  poly('#322340',[-15,0,-6,-6,-1,-4,9,-6,4,0,-6,4])
  poly('#ba76f4',[-10,0,-5,-4,2,-4,-6,1])
  poly('#efe6ff',[-2,-14,9,-15,15,-9,8,-12])
  vein([-9,-7,-3,-2,-7,4,-4,10])
  if(damage>=1)vein([-3,-2,4,2,10,1,15,6])
  // Frayed lab coat cuff, with a strip of the original staff badge.
  if(!far){
   poly('#827a9c',[-17,22,-12,19,-3,22,9,18,6,30,3,27,-1,33,-6,28,-13,32],1.6)
   poly('#e1edff',[-17,22,-13,20,-3,23,8,19,4,25,-1,24,-7,27,-13,24,-14,29])
   poly('#1192b7',[-11,23,-4,24,0,23,-2,26,-10,25])
  }
  g.restore()
 }
 g.save();g.lineJoin='round'
 for(const side of [-1,1]){
  const step=counterFoot(side)
  const foot=side*(17+8*swing+6*(step?1:curl))+(step?.offset??0)
  const rise=step?.lift??Math.max(0,-side*Math.cos(stride))*6*(1-curl)
  const p=side===1?stone:shade
  slab(side*13,-46+rise*.35+13*curl,14,18,-side*.34-.6*curl,p)
  slab(foot,-21-rise,12,16,-.09,p)
  slab(foot-5-recoil*8-7*curl,-33-rise+recoil*4+5*curl,11,9,.1-.24*recoil,p)
  slab(foot-5,-8-rise,17,8,0,p)
  for(let j=0;j<3;j++)slab(foot-17+7*j,-4-rise,4,4,-.1,p)
  vein([foot+3,-27-rise,foot-1,-21-rise,foot+4,-13-rise])
 }
 g.translate(10*curl,-54+26*curl);g.rotate(.18*recoil-.31*curl);g.translate(0,54+3*swing*swing+6*recoil)
 if(!finishing())arm(-1)
 slab(0,-60,22,14)
 slab(0,-85,27,26,0,shade)
 for(let j=0;j<2;j++)for(let side of [-1,1])slab(-6+side*9,-78+j*12,9,7,-side*.16)
 slab(-18,-98,16,15,.16);slab(8,-99,19,16,-.16)
 slab(3,-117,22,10,.12,shade)
 crystal(6,-121,.84,.46)
 crystal(14,-117,.72,.84)
 vein([-28,-105,-21,-98,-22,-93,-12,-89,-6,-80,-10,-73,-5,-65])
 vein([6,-108,1,-99,7,-94,3,-85])
 if(damage>1)vein([-10,-73,-15,-68,-13,-61,-18,-57])
 poly(ink,[-15,-102,-5,-109,4,-100,1,-91,-6,-84,-14,-94])
 g.save();g.translate(-5,-97);g.scale(1+.08*pulse,1+.08*pulse)
 g.shadowColor='#ed41ff';g.shadowBlur=9+pulse*6
 poly('#b339f7',[-8,-4,0,-9,7,-3,-1,10])
 poly('#7114a7',[0,-9,7,-3,1,-2,-1,10])
 poly('#ffe4ff',[-7,-4,0,-9,-3,-3,-1,8])
 poly(white,[-7,-4,0,-2,6,-3,0,0])
 g.restore()
 // The jaw juts forward below the split brow.
 g.save();g.translate(-11,-125+13*curl);g.rotate(.18*recoil-.4*curl)
 slab(0,0,17,18,.02);slab(-3,-12,13,6,-.06)
 poly('#433759',[-18,-9,-7,-6,12,-12,15,-7,-8,-1,-19,-5],1.5)
 poly('#ebe0ed',[-18,-9,-7,-6,12,-12,7,-9,-7,-4])
 poly(ink,[-17,-6,-9,-3,12,-7,9,6,-6,12,-17,7])
 g.shadowColor='#d42aff';g.shadowBlur=9
 poly('#ffafff',[-16,-3,-11,-1,-12,2,-16,1])
 poly('#fff2ff',[-7,0,7,-4,1,2,-5,3])
 g.shadowBlur=0
 if(recoil>.3){
  poly(ink,[-17,-4,-9,-1,9,-6,6,4,-13,3])
  poly('#fb74ff',[-17,-3,-10,0,6,-3,-9,2])
 }
 g.translate(0,3*recoil)
 slab(-5,12,13,7,-.08)
 poly('#3b2b4b',[-10,1,-6,3,-4,7,-12,7],1.3)
 poly('#b5a1c9',[-10,1,-8,3,-11,6])
 poly(ink,[-17,9,-10,6,2,6,6,4,3,11,-7,14,-15,12])
 poly('#e583ff',[-15,10,-10,8,2,8,-1,11,-8,12])
 for(let j=0;j<4;j++){
  const x=-14+j*4
  poly('#f7e0fc',[x,8,x+3,7,x+2,10])
  poly('#ad99be',[x+1,12,x+3,9,x+4,12])
 }
 poly('#483452',[3,2,15,-5,12,6,3,12,8,4])
 poly('#c2aedb',[6,1,14,-4,10,1])
 poly('#ecd6f9',[-15,13,-7,15,1,13,-6,17])
 vein([-3,-16,-7,-11,-4,-8,-7,-5])
 if(damage>2)vein([-7,-11,0,-13,5,-10,9,-12])
 g.restore()
 arm(1)
 g.restore()
}
function paintBrute(stride,recoil,growth=1,human=null){
 const g=bruteLayer
 g.setTransform(2*artScale,0,0,2*artScale,200*artScale,332*artScale)
 g.clearRect(-100,-166,200,176)
 if(human)human(g,stride,recoil,false)
 else boss.body(g,stride,recoil,growth)
 fighterRim(g.canvas,-100,-166)
 c.save();c.imageSmoothingEnabled=true
 c.drawImage(g.canvas,-100,-166,200,176);c.restore()
 lightFighter(g.canvas,-100,-166)
}
function drawBrute(a,stride,recoil,growth=1){
 c.save();c.translate(a,321);paintBrute(stride,recoil,growth);c.restore()
}
function ashCloud(t){
 if(boss.swarm)return drawBrute(x,0,0)
 if(boss.cryo)return shatterFreddy(t)
 if(!boss.ash){
  const cell=document.createElement('canvas')
  cell.width=boss.inferno?170:boss.chair?172:boss.goon?168:boss.rock?144:96;cell.height=boss.inferno?120:boss.goon?96:boss.rock||boss.chair?158:80
  const g=cell.getContext('2d')
  g.translate(cell.width/2,cell.height-2);boss.body(g,0,0)
  const pixels=g.getImageData(0,0,cell.width,cell.height).data
  boss.ash={cell,bits:[]}
  for(let j=0;j<cell.height;j+=2)for(let i=0;i<cell.width;i+=2){
   if(pixels[(j*cell.width+i)*4+3]<60)continue
   const seed=Math.random()
   boss.ash.bits.push({i,j,at:(1-j/cell.height)*.69+(1-i/cell.width)*.18+seed*.16,seed})
  }
 }
 c.save();c.translate(x-boss.ash.cell.width/2,323-boss.ash.cell.height)
 for(const {i,j,at,seed} of boss.ash.bits){
  const u=t-at
  if(u<-.1)c.drawImage(boss.ash.cell,i,j,2,2,i,j,2,2)
  else if(u<1.05){
   const k=Math.max(0,u)
   const px=i+k*(24+seed*43)+Math.sin(10*k+j)*k*12
   const py=j-k*(49+seed*51)-k*k*30+Math.cos(i+k*12)*k*8
   c.globalAlpha=Math.min(1,(1.05-k)*2)
   rect(px,py,k<.5?2:1,2,u<0?boss.glow:boss.inferno&&seed<.55?(seed<.28?'#ff5019':gold):seed<.4?'#181528':seed<.88?'#524e69':'#bcbaca')
   c.globalAlpha=1
  }
 }
 c.restore()
}
function bossIntro(t){
 const {rock,glow,goon,chair,swarm}=boss,coat=rock||swarm,fluid=boss.fluid|| (chair?'#ff1988':goon?'#ff6500':rock?'#a300ff':'#006fff')
 const lift=easeExit((t-.86)/.52),dose=easeExit((t-1.38)/.47)
 const burst=easeExit((t-1.87)/.65)
 c.save()
 if(t<2.24){
  const step=boss.enter?entranceStep():!chair&&t<.86?walkStep(t*12/.86):0
  c.translate(x+Math.sin(t*80)*dose*1.2,321)
  c.scale(1+burst*.29,1-burst*.16)
  const frame=cast[boss.human].walk+step
  if(boss.cryo||boss.inferno)streetSuspect(step)
  else sprite(frame,0,0,true,1,boss.look)
  // The Chairman's tailored sleeve is drawn separately, including during his walk.
  const [gx,gy]=chair?[13,-37+Math.sin(step*Math.PI/6)]:boss.cryo||boss.inferno?[12,-34]:grips[frame]
  const hx=-gx-(chair?7:11)*lift,hy=gy-(chair?6:11)*lift
  if(chair){
   const elbow=-32-8*lift
   ribbon(ink,10,4,-44,1,elbow,hx,hy+4)
   ribbon('#433d59',7,4,-44,1,elbow,hx,hy+4)
   ribbon('#93809b',1,6,-45,3,elbow-2,hx,hy+2)
   blob(hx+6,hy+4+lift,3,4,'#ffca61')
  }else if(lift>0){
   ribbon(ink,10,5,-45,4,-31,hx,hy)
   ribbon(boss.cryo?'#384b70':boss.inferno?'#ce795d':coat?'#f4f9ff':goon?'#30334f':'#ff771a',7,5,-45,4,-31,hx,hy)
   ribbon(coat||goon?'#707fa2':'#ffb645',1,6,-33,hx,hy-2)
  }
  c.save();c.translate(hx,hy);c.rotate(-.83+.66*lift)
  aura(0,0,18,fluid)
  rect(8,-1,7,2,white);rect(-15,-5,23,10,ink);rect(-13,-4,20,8,'#a8eaff')
  rect(-12,-3,18,6,'#183064');rect(-12+18*dose,-3,18*(1-dose),6,fluid)
  rect(-12+18*dose,-3,18*(1-dose),2,glow)
  rect(-22+18*dose,-1,10,2,white);rect(-22+18*dose,-4,2,8,white)
  for(let j=0;j<4;j++)rect(-10+j*4,1,1,2,white)
  c.restore()
  blob(hx+1,hy+4,5,4,ink);blob(hx+1,hy+4,4,3,'#fba475')
  c.restore();c.save()
 }
 if(t>=2.24){
  const rise=easeExit((t-2.24)/.61)
  c.translate(x,321)
  if(chair)c.scale(.48+.52*rise,.45+.55*rise)
  else c.scale(coat?.56+.44*rise:.72+.28*burst,coat?.4+.6*rise:.76+.24*burst)
  paintBrute(0,0,burst)
 }
 c.restore()
 if(t>1.4&&t<2.85){
  c.save();c.globalAlpha=Math.min(1,dose,(2.85-t)*2.5)
  const surge=chair?easeExit((t-2.24)/.61):0
  aura(x-4,278-36*surge,48+32*surge,fluid)
  for(let i=0;i<12;i++){
   let a=i*2.4,r=14+burst*27
   ribbon(i%2?glow:white,1.2,x+Math.cos(a)*r*.45,280+Math.sin(a)*r*.45,x+Math.cos(a+.19)*r*.77,280+Math.sin(a+.19)*r*.77,x+Math.cos(a)*r,280+Math.sin(a)*r)
  }
  const d=t-2.2
  if(d>0)for(let i=0;i<26;i++){
   const dx=Math.cos(i*2.4),dy=Math.sin(i*2.4)
   let u=x+dx*(12+d*97),v=278+dy*(12+d*85)+90*d*d
   const scrap=coat?'#ecfaff':goon||chair?(i%3?'#16152f':'#657099'):(i%3?'#ff7522':'#ffcb71')
   shape(scrap,u,v,u+dx*9,v+dy*7,u+4,v-4)
   if(!goon&&i%2){
    const tipX=u+dx*12,tipY=v+dy*12
    shape(chair||swarm?fluid:rock?'#8427e5':'#145bcc',u-dy*3,v+dx*3,tipX,tipY,u+dy*3,v-dx*3)
    shape(glow,u,v,tipX,tipY,u+dy*3,v-dx*3)
   }
  }
  c.restore()
 }
 if(!goon&&t>2.55&&t<3.14){
  const age=(t-2.55)/.59
  c.save();c.globalAlpha=(1-age)**2
  streetGlow(x,320,33+age*65,9,glow,.8)
  for(const side of [-1,1])for(let j=0;j<8;j++){
   const a=x+side*(10+age*(30+j*6)),y=320-4*age*(1-age)*(6+grit[j]*17)
   shape(j%2?glow:white,a,y,a+side*5,y+2,a+side*2,y-2)
  }
  c.restore()
 }
 if(t>.91&&t<2.28){
  const subject=boss.subject|| (chair?'CONRAD VOSS':goon?'EXECUTIVE SECURITY':rock?'DR. GRAHAM HOLT':'WADE HELLER')
  rect(54,151,132,34,ink)
  hudLabel(subject,120,164,10,white,121)
  hudLabel(boss.formula|| (chair?'S9 APEX':goon?'S9 REPTILE':rock?'S9 MINERAL':'S9 BRUTE'),120,179,10,glow,121)
 }
}
function drawStaggerAttack(t,move){
 const u=Math.min(1,t/contact),target=victim-15,col=colors[move]||serumBlue
 const a=78+(target-78)*u
 if(move==='punch'){
  const n=Math.min(23,Math.floor(t*40)),px=punchPosition(t,true)-10*easeExit(t/contact)*(1-easeExit((t-.32)/.24))
  sprite(206+n,px,321)
  serumFist(px+crossKnuckles[n][0],249+crossKnuckles[n][1],1)
 }else if(move==='METAL'){
  heroForm(0,50,move);volley(t,victim)
 }else if(move==='SHADOW'){
  shadowStrike(t*1.88,x,false)
 }else if(move==='VENOM'){
  venomStrike(t,x,false)
 }else if(move==='VOID'){
  blackHole(t*1.88,x,false)
 }else if(move==='SWARM'){
  heroForm(vomitPose(t),50,move);bugFlight(t*1.56,x)
 }else if(move==='MICRO'){
  heroForm(vomitPose(t),50,move);heatWave(t,x)
 }else if(move==='BREATH'){
  heroForm(vomitPose(t),50,move);gust(t,x+12)
 }else if(move==='CLAW'){
  heroForm(t<.60?150+Math.floor(t/.03):12,rakeX(t),move)
  if(t>.13&&t<.36)for(let i=-1;i<=1;i++)ribbon(col,2,target-22,298+i*6,target+15,266+i*6)
 }else if(move==='SPEED'){
  const reach=boss?.blocked||guardHit?.blocked||blockStumble?victim-101:victim-13
  const px=50+reach*Math.sin(Math.PI*Math.min(1,t/(2*contact)))
  for(let i=0;i<14;i++)ribbon(i%2?cyan:white,1,px-35-i%4*7,259+4*i,px,259+4*i)
  heroForm(Math.floor(t*32)%12,px)
 }else{
  heroForm(move==='SPIKE'?0:move==='ACID'?vomitPose(t):move==='LASER'||t>.43?12:14,50)
  if(t<.32){
   if(move==='SPIKE')stake(a+7,277,.72)
   else if(move==='BOLT')arc(96,279,x-14,278,Math.floor(35*t),2,2)
   else if(move==='LASER')eyeBeam(x-14,275,t)
   else if(move==='ACID')ribbon(col,5,71,277,a,285)
   else energyShot(a,279,move==='ICE',t)
  }
 }
 impactWave(target,278,col,t-contact)
 if(t>=contact&&t<contact+.19){
  c.save();c.globalAlpha=1-(t-contact)/.19
  aura(target,278,27,col)
  for(let i=0;i<14;i++){
   const dx=Math.cos(i*2.4),dy=Math.sin(i*2.4),r=8+(t-contact)*118
   ribbon(i%2?white:col,2,target+r*dx,278+r*dy,target+(r+8)*dx,278+(r+8)*dy)
  }
  c.restore()
 }
}
function drawBossFight(step){
 const {phase,age:t,hp,stride}=boss
 shadow(blockStumble?stumbleX():missedDash()?dashPosition(fx):50)
 if(phase!=='ash')shadow(x)
 if(phase==='walk'&&!guardUp()&&(boss.cryo||boss.inferno))elementWarning(t)
 if(phase==='intro'){bossIntro(t);if(boss.dialogue>0&&!boss.enter)bossDialogue()}
 else if(phase==='ash')ashCloud(t)
 else{
  const knock=phase==='strike'&&!boss.blocked?(t-contact)/.44:jabTarget?(jabTime-jabContact)/.39:0
  const recoil=Math.sin(Math.PI*Math.sqrt(Math.max(0,Math.min(1,knock))))
  if(boss.rage){
   c.save()
   aura(x,283,46,'#ff203e')
   for(let j=0;j<16;j++){
    const u=(j*.61+time*2.1)%1,v=x+Math.sin(j*31)*26
    ribbon('#ffaf64',1.4,v,315-67*u,v+1,309-67*u)
   }
   c.shadowBlur=10+6*Math.sin(30*time);c.shadowColor='#ff112e'
  }
  // Plant the feet at the nearest half-step without replaying earlier strides.
  const planted=Math.round(stride/Math.PI)*Math.PI
  const weight=counterStance()?1:guardPose()
  drawBrute(x,stride+(planted-stride)*weight,recoil*(jabTarget?.55:1))
  if(boss.rage)c.restore()
 }
 if(blockStumble)drawStumble()
 else if(approach)drawApproach()
 else if(downAge>=0)drawPowerDown()
 else if(phase==='strike')drawStaggerAttack(t,boss.move)
 else if(powerMiss()){drawSpeedLines();drawPowerMiss()}
 else if(jabTime&&jabTime<.34)drawJab()
 else if(missTimer>0&&!held)sprite(206+Math.min(23,Math.floor((.5-missTimer)*48)),50,321)
 else heroForm(held?170+step:phase==='walk'?step:0,50)
 if((phase!=='intro'||t>2.48)&&phase!=='ash'){
  const a=Math.round(Math.min(188,x)),y=boss.goon?197:boss.chair?168:boss.rock?139:boss.swarm?165:boss.inferno||boss.cryo?184:211,w=92/boss.maxHp
  rect(a-49,y,98,25,ink)
  hudLabel(boss.name.toUpperCase()+(boss.rage?' / RAGE':''),a,y+12,10,boss.rage?'#ff6262':white,90)
  for(let i=0;i<boss.maxHp;i++){
   rect(a-45+i*w,y+15,w-2,6,i<hp?(boss.chair?'#ec2280':boss.goon?'#fa531a':boss.rock?'#9936ee':boss.fluid||'#087ae5'):'#393450')
   if(i<hp)rect(a-45+i*w,y+15,w-2,2,boss.rage?red:boss.glow)
  }
 }
 if(boss.chair)for(const p of boss.debris)if(p.r>0&&p.y<322)shape('#ff3c99',p.x,p.y,p.x+p.r,p.y-p.r,p.x+2*p.r,p.y+1)
}
function labStaff(){
 const palette=pickHair(7)
 const style=lastStaff<0?Math.floor(Math.random()*4):(lastStaff+1+Math.floor(Math.random()*3))%4
 palette.staff=lastStaff=style
 if(Math.random()<.35){
  palette.set(0xd7ebf8,0x372139);palette.set(0x7292bc,0x935567)
 }
 return palette
}
function beginMeridian(retry=false,floor=retry?labFloor:0){
 labFloor=floor;beginHunter(null);guardHit=null
 if(retry)scroll=0
 boss=null;arrival=retry?0:.001;x=260;enemy=7;hair=labStaff()
 score=0;best=0
 planLab();planOpponent()
 try{best=Math.min(labGoal,Number(localStorage[currentLab().key])||0)}catch{}
 if(!retry)sound(75,155,.8,'triangle')
}
function enterHQ(dt){
 const prior=arrival
 arrival+=dt
 if(prior<1.57&&arrival>=1.57){sound(740,970,.15);noiseBurst(4400,350,.61,.14)}
 if(prior<3&&arrival>=3){sound(110,60,.55,'sine');scroll=0}
 if(arrival>=arrivalLength){
  inside=true;arrival=0;x=260
 }
}
const grips=[]
function injector(a,step,pose=-1,fill=1,wind=0,id=enemy){
 const u=Math.max(0,pose)/5
 c.save()
 let frame=pose<0?cast[id].walk+step:injectionFrame(id)+pose
 let [gx,gy]=grips[frame]
 c.translate(a-gx,321+gy)
 c.rotate(.84*(1-u)-.79*wind)
 c.scale(.82,.78)
 c.translate(-3,0)
 aura(-8,0,13,'#72ff50')
 rect(-18,-1,7,2,ink);rect(-18,-1,7,1,white)
 rect(-14,-3,3,6,'#bac4d9')
 rect(-12,-5,14,10,ink);rect(-11,-4,12,8,'#dafaea')
 rect(-10,-3,10,6,'#256658')
 rect(-10,-3,10*fill,6,'#43ed24');rect(-10,-2,10*fill,2,'#baff31')
 rect(-10,-4,9,1,white)
 for(let j=0;j<3;j++)rect(-9+j*3,1,1,2,ink)
 rect(0,-5,3,10,ink);rect(0,-4,1,7,'#a6bad6')
 rect(3,-1,1+fill*4,2,white);rect(4+fill*4,-3,2,6,ink)
 c.restore()
}
function beginDefeat(){
 blockStumble=null
 spentPower='';downAge=-1
 if(held)showMiss('TOO LATE')
 jabTime=jabTarget=0
 state='defeat';koTime=0;held=false;charge=0;fx=0;missTimer=0
 power='';uses=0
 toastStart=-10;streaks=[]
 if(boss){sound(125,43,.44,'sawtooth');return}
 noiseBurst(600,2900,.17,.26)
}
function finishing(){return state==='defeat'||state==='dead'}
function limb(x1,y1,x2,y2,w,color){
 c.save();c.lineCap='round'
 ribbon(ink,w+2.4,x1,y1,x2,y2)
 ribbon(color,w,x1,y1,x2,y2)
 c.restore()
}
function jackHead(a,y,angle=0){
 c.save();c.translate(a,y);c.rotate(angle)
 shapeClipHead()
 cropCell(outfit(12,''),64,0,54,60,-13,-14,27,30)
 c.restore()
}
function shapeClipHead(){
 c.beginPath()
 c.moveTo(-14,-14);c.lineTo(14,-14);c.lineTo(14,8);c.lineTo(3,15)
 c.lineTo(-8,9);c.lineTo(-11,4);c.closePath();c.clip()
}
function tornSleeve(a,y,angle,side){
 c.save();c.translate(a,y);c.rotate(angle)
 limb(0,0,0,12,8,'#2a2939');limb(0,12,side*5,22,7,'#232532')
 ribbon('#555566',1,-2,2,-2,11,side*5-2,20)
 blob(side*5,23,5,5,ink);blob(side*5,23,4,3.5,'#ffb586')
 c.restore()
}
// The hip stays hinged to the legs while the upper body pitches forward.
function fatalJack(a,y,lean,{kneel=0,head=true,arms=true,wound=false,stretch=0,collapse=0}={}){
 c.save();c.translate(a,y)
 for(let s of [-1,1]){
  if(kneel){
   // Plant both knees, then let the hips travel forward over them.
   const kx=s*6+(7-4*s)*kneel-12*collapse,ky=12+(316-y-12)*kneel
   const fx=s*10+(-9-6*s)*kneel-12*collapse,fy=318-y
   const denim=s<0?'#396591':'#254263'
   limb(s*2,0,kx,ky,9,denim)
   limb(kx,ky,fx,fy,7,denim)
   ribbon('#6f91ba',1.2,kx,ky-2,fx,fy-2)
   limb(fx-4,fy,fx+6-8*kneel,fy-7*kneel,5,'#282537')
   ribbon(white,1.3,fx-5,fy+2,fx+6-10*kneel,fy+2-8*kneel)
   continue
  }
  const knee=s*6+9*kneel,heel=s*10*(1-kneel)-7*kneel,base=24-16*kneel
  const denim=s<0?'#396591':'#254263'
  limb(2*s,0,knee,12-4*kneel,9,denim)
  limb(knee,12-4*kneel,heel,base,7,denim)
  limb(heel-3,base,heel+7,base,5,'#282537')
  ribbon(white,1.4,heel-4,base+2,heel+8,base+2)
 }
 c.rotate(lean)
 shape(ink,-13,2,-10,-17,-17,-24,-14,-30,-4,-31,12,-24,14,-14,11,3)
 shape('#252633',-11,0,-7,-17,-14,-24,-12,-28,1,-29,11,-21,9,0)
 ribbon('#545768',1.5,-12,-24,-10,-27,-3,-28)
 ribbon('#a3a4ad',1,3,-19,2,-11)
 if(battleWear()>=2){
  shape('#9a1a34',-13,-26,-5,-29,-1,-24,-7,-25,-9,-17)
  ribbon('#e24b42',1,-11,-25,-7,-26,-5,-23)
 }
 if(head)jackHead(6,-31)
 else{blob(3,-24,7,3,'#6f0d26');blob(4,-25,5,1.5,'#fa253c')}
 for(let side of [-1,1]){
  if(kneel){
   c.save();c.translate(side*8,-17);c.rotate(-lean)
   const floor=317-y+17*Math.cos(lean)-side*8*Math.sin(lean)
   const hang=side*5-8*collapse
   const elbowY=Math.min(12,floor-1)
   const elbowX=hang-Math.sqrt(Math.max(0,144-elbowY*elbowY))*.7
   const wristY=Math.min(floor,elbowY+11)
   const wristX=elbowX+Math.sqrt(Math.max(0,121-(wristY-elbowY)**2))+2
   limb(0,0,elbowX,elbowY,8,'#292939')
   limb(elbowX,elbowY,wristX,wristY,7,'#232532')
   ribbon('#555566',1.2,elbowX,elbowY-2,wristX,wristY-2)
   blob(wristX,wristY,5,4,ink);blob(wristX,wristY,4,3,'#f5ad7c')
   c.restore();continue
  }
  if(arms)tornSleeve(side*8,-17,-side*(.2+stretch)-lean*kneel*.25,side)
  else{blob(side*10,-17,4,5,'#890b27');ribbon('#fa283a',1.7,side*10,-18,side*8,-5)}
 }
 if(wound){blob(5,-16,6,5,'#8f0923');blob(6,-16,4,3,ink);ribbon('#cc1334',2,5,-13,4,-4,6,1)}
 c.restore()
}
function fatalSpray(t,a,y,force=1,bias=0){
 if(t<0)return
 for(let i=0;i<38;i++){
  const d=t-(i%6)*.018
  if(d<=0)continue
  const vx=(Math.sin(i*31)*87+bias)*force,vy=-(40+Math.cos(i*12)*78)*force
  const floor=319+i%7,land=(Math.sqrt(vy*vy+1060*(floor-y))-vy)/530
  const u=Math.min(land,d),px=a+vx*u,py=y+vy*u+265*u*u
  if(d>=land)blob(px,floor,1+i%4,.75,'#800b28')
  else ribbon(bloodTones[i%5],1+i%3,px,py,px-vx*.04,py-(vy+530*d)*.04)
 }
}
const heartBeats=[1.02,1.65,2.28]
function heartRip(t){
 const grab=easeExit((t-.1)/.24),rip=easeExit((t-.75)/.24),lift=easeExit((t-.98)/.53)
 const knee=Math.min(1,Math.max(0,(t-.98)/.36))**2
 const buckle=Math.sin(Math.min(1,Math.max(0,(t-1.34)/.23))*Math.PI)
 const fall=Math.min(1,Math.max(0,(t-1.45)/.58))**2
 const settle=Math.max(0,t-2.03),bounce=Math.sin(settle*27)*Math.exp(-settle*15)
 const a=98+20*rip+14*easeExit((t-1.5)/.6)
 shadow(a);drawBrute(a,0,.24*(1-grab))
 shadow(50+13*fall)
 const lean=-.12*grab-.15*rip+.52*knee+.13*buckle+1.09*fall-.12*bounce
 fatalJack(50-6*rip+12*fall,294+9*knee+2*buckle+5*fall,lean,{kneel:knee,collapse:fall,wound:t>.34,stretch:.5*(grab-rip)})
 const hand=86-31*grab+30*rip,hy=302-24*grab-27*lift
 const ex=a+6-22*grab+15*rip,ey=287-4*grab-13*lift
 limb(a+7,275,ex,ey,13,'#145dcb')
 blob(a+7,275,10,10,ink);blob(a+7,275,8,8,'#126ce5')
 shape('#50d9ff',a,273,a+6,268,a+14,271,a+6,270)
 limb(ex,ey,hand,hy,10,'#1684f1')
 ribbon('#74deff',2,ex,ey-4,hand,hy-4)
 blob(hand,hy,8,7,ink);blob(hand,hy,6,5,'#2076ed')
 fatalSpray(t-.34,56,278,.51)
 fatalSpray(t-.86,56,278,1.03,16)
 if(t>.79){
  c.save();c.translate(hand-3,hy-6)
  const pulse=d=>d>0&&d<.17?Math.sin(Math.PI*d/.17)**2:0
  let beat=0
  for(const at of heartBeats)beat+=pulse(t-at)+.68*pulse(t-at-.18)
  c.translate(0,-2*beat)
  c.scale(1.06+.32*beat,1.06+.4*beat)
  ribbon('#790b23',3,-2,-5,-3,-12,1,-10,2,-5)
  ribbon('#ce1734',2,3,-4,5,-10,8,-11)
  blob(0,-2,7,7,'#720521');blob(-1,-3,5,6,beat>.35?'#ff4351':'#ea1531')
  shape('#940b2e',-6,-1,6,-3,2,7)
  ribbon('#ff9d82',1.5,-4,-4,-2,-7,0,-6)
  c.restore()
  for(let i=0;i<3;i++){
   const d=((t-.79)*1.7+i*.33)%1
   rect(hand-6+i*3,hy+(319-hy)*d*d,1,4,'#bf1234')
  }
 }
 if(t>1.4)blob(71,322,24*easeExit((t-1.4)/.96),2,'#700d24')
}
function rockLink(ax,ay,bx,by,width){
 const len=Math.hypot(bx-ax,by-ay)
 c.save();c.translate(ax,ay);c.rotate(Math.atan2(by-ay,bx-ax))
 c.scale(len/40,width/12)
 shape(ink,-7,-8,6,-14,29,-13,44,-8,44,7,31,14,4,13,-7,7)
 shape('#716881',-4,-7,7,-12,28,-11,42,-7,42,6,30,12,5,11,-5,6)
 shape('#aaa1b9',-4,-7,7,-12,28,-11,40,-7,10,-6,5,-2)
 shape('#413c56',-4,6,12,3,29,7,42,1,42,6,30,12,5,11)
 ribbon('#3c304c',2,16,-11,19,-5,16,3,19,10)
 ribbon('#e398ff',1.5,17,-9,19,-5,16,2,24,1,28,5)
 c.restore()
}
function rockCrush(t){
 const rise=easeExit(t/.68),fall=Math.min(1,Math.max(0,(t-.86)/.29))**2,lift=easeExit((t-1.61)/.6)
 const a=98+19*rise
 const hand=a-23-44*rise*rise+19*lift,y=290-143*rise+150*fall-45*lift
 const size=1+1.62*easeExit((t-.44)/.42)-1.15*lift
 const crush=Math.min(1,Math.max(0,(150*fall-78)/72))
 // Solve for the elbow between two equal stone segments.
 const sx=a-25,sy=223,wx=hand+size*4,wy=y
 const dx=wx-sx,dy=wy-sy,len=Math.hypot(dx,dy)
 const bend=Math.sqrt(Math.max(0,43*43-len*len/4))
 const ex=sx+dx*.5+dy/len*bend,ey=sy+dy*.5-dx/len*bend
 const shake=Math.max(0,1-Math.abs(t-1.17)/.23)
 c.save();c.translate(Math.sin(t*132)*shake*4,Math.cos(t*98)*shake*4)
 shadow(a)
 rockLink(sx,sy,ex,ey,13)
 rockLink(ex,ey,wx,wy,11+size)
 drawBrute(a,0,0)
 shape(ink,sx-14,sy-10,sx-1,sy-16,sx+10,sy-8,sx+8,sy+9,sx-5,sy+15,sx-17,sy+5)
 shape('#625974',sx-12,sy-9,sx-1,sy-14,sx+8,sy-7,sx+6,sy+8,sx-5,sy+12,sx-15,sy+4)
 shape('#b4a8c2',sx-12,sy-9,sx-1,sy-14,sx+5,sy-9,sx-8,sy-5,sx-14,sy+3)
 if(t>1.09)blob(50,322,37*crush,5,'#8b0b2b')
 c.save();c.translate(50,321);c.scale(1+.7*crush,1-.94*crush)
 fatalJack(0,-27,-.18*rise);c.restore()
 if(t>1.12){
  const d=t-1.12
  for(let i=0;i<13;i++){
   const dx=Math.cos(i*4),dy=Math.sin(i*4),r=24+i%5*9
   ribbon(ink,1.4,50,320,50+dx*r*.65,320+dy*7,50+dx*r,320+dy*17)
   if(d<.55){
    const u=50+dx*(30+d*96),v=320-(110+i*5)*d+335*d*d
    if(v<324)shape('#4c465b',u,v,u+5,v-3,u+2,v+4)
   }
  }
  fatalSpray(d,50,316,1.15)
 }
 c.save();c.translate(hand,y);c.scale(size,size)
 shape(ink,-15,-5,-8,-13,10,-12,16,-4,14,9,-14,9)
 shape('#817890',-13,-4,-7,-11,9,-10,14,-3,12,7,-12,7)
 shape('#c3b4ce',-13,-4,-7,-11,8,-10,-5,-7)
 for(let i=-12;i<12;i+=6){
  rect(i,-2,5,9,'#443954');rect(i,-2,5,4,'#93879c')
 }
 ribbon('#e3a2ff',1,-6,-10,-2,-7,-4,-4,1,-1)
 c.restore();c.restore()
}
function tailCut(t){
 const wind=easeExit(t/.37),sweep=easeExit((t-.36)/.24),recover=easeExit((t-.75)/.55)
 const a=89+20*wind-6*sweep+19*recover,cut=t-.54
 const wobble=cut>0?.22*Math.sin(10*cut)*Math.exp(-cut*.55):0
 shadow(50);shadow(a)
 fatalJack(50,294,wobble,{head:cut<0,stretch:.22*Math.sin(t*8)})
 if(cut>=0){
  const u=Math.min(.69,cut),roll=Math.max(0,cut-.69)
  const hx=56-34*u-14*(1-Math.exp(-2.4*roll))
  const hy=263-92*u+225*u*u-10*Math.abs(Math.sin(13.6*roll))*Math.exp(-5*roll)
  fatalSpray(cut,53,269,.95,-15)
  fatalSpray(cut-.32,52,269,.7,3)
  jackHead(hx,hy,-u*5-2.5*(1-Math.exp(-3*roll)))
 }
 drawBrute(a,wind*2+sweep*4,wind*.36-sweep*.36)
 const angle=-2.86*sweep+2.96*recover+.26*wind
 const tipX=a+6+77*Math.cos(angle),tipY=289+26*Math.sin(angle)+8*Math.sin(t*6)*(1-sweep+recover)-13*sweep*(1-recover)
 const midX=a+11+39*Math.cos(angle*.92),midY=306-38*Math.sin(sweep*Math.PI)-31*sweep*(1-recover)
 if(t>.42&&t<.7){
  c.save();c.globalAlpha=Math.sin((t-.42)*Math.PI/.28)
  for(let j=0;j<3;j++)ribbon(j?gold:white,2,36,269+j*4,70,244+j*4,113,253+j*4)
  c.restore()
 }
 c.save();c.lineCap='round'
 for(let pass=0;pass<3;pass++)for(let i=0;i<=94;i++){
  const u=i/94,v=1-u,r=7*v+1
  const tx=(a+6)*v*v+2*midX*v*u+tipX*u*u,ty=289*v*v+2*midY*v*u+tipY*u*u
  if(pass===0)blob(tx,ty,r+1.4,r+1.4,ink)
  if(pass===1)blob(tx,ty,r,r,i%16<3?'#a23019':'#ff7113')
  if(pass===2)blob(tx,ty-r*.5,r*.58,r*.24,'#ffb939')
 }
 c.restore()
}
function brokenWindow(d){
 c.save();c.beginPath();c.rect(15,84,75,193);c.clip()
 c.translate(51,215)
 const phase=.72+.28*easeExit(d/.1)
 c.scale(phase,phase)
 const rim=[]
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16,r=i%2?28+(i*7)%16:20+(i*3)%9
  const dx=Math.cos(a),dy=Math.sin(a)*1.38
  rim.push(dx*r,dy*r)
  if(i%2){
   ribbon('#d2faff',.7,dx*r,dy*r,dx*47+3,dy*47,dx*66-4,dy*67)
   ribbon('#abeaff99',.6,dx*47+3,dy*47,dx*54+14,dy*58)
  }
  if(d<.8){
   const u=dx*(r+d*62),v=dy*(r+d*72)+140*d*d
   shape(i%2?'#addefa':'#fff8ed',u,v,u+6*dx,v+10*dy,u-3*dy,v+4*dx)
  }
 }
 shape('#160e3266',...rim)
 ribbon('#cef4ff',1,...rim,rim[0],rim[1])
 // After impact Jack is outside, falling behind the sill.
 if(d<.9){
  const k=(1-.98*easeExit((d+.3)/1.07))/phase
  c.translate(-12*d,-15*d+151*d*d);c.rotate(-1.5-4*d)
  c.scale(k,k);fatalJack(0,0,-.17,{arms:false})
 }
 c.restore()
}
function windowKick(t){
 const reach=easeExit(t/.4),lift=easeExit((t-.4)/.48),tear=easeExit((t-.96)/.17)
 const kick=easeExit((t-1.48)/.24),back=easeExit((t-1.82)/.39),fly=Math.max(0,t-1.72)
 const a=chairmanContact+23*reach+18*lift,px=50+17*lift-16*easeExit(fly/.3),py=294-16*lift-63*easeExit(fly/.3)
 shadow(a)
 // His right arm is on the far side, behind the kicking leg and torso.
 grabArm(-1)
 if(t>1.48&&t<2.21){
  const leg=kick-back,foot=a-8-65*leg,fy=311-34*leg
  limb(a,274,a-19-17*leg,284-21*leg,23,'#b41c61')
  limb(a-19-17*leg,284-21*leg,foot,fy,17,'#e82878')
  blob(foot,fy,12,9,ink);blob(foot,fy,10,7,'#95305c')
 }
 drawBrute(a,0,.18*(kick-back))
 if(t<2.02){
  const k=1-.98*easeExit(fly/1.07)
  c.save();c.translate(px,py);c.rotate(-5*fly)
  c.scale(k,k)
  fatalJack(0,0,-.17*lift,{arms:t<1.02,stretch:1.18*lift})
  c.restore()
 }
 if(t>1.02)for(const side of [-1,1])fatalSpray(t-1.02,67+side*10,260,.83,side*37)
 grabArm(1)
 function grabArm(side){
  const release=easeExit((t-1.22)/.42)
  const hx=(a+side*30)*(1-reach+release)+(px+side*(10+13*lift+20*tear))*(reach-release)
  const hy=301-26*reach-16*lift-24*tear+66*release
  const far=side<0
  const sx=a+(far?-33:25)*chairmanScale,sy=321-91*chairmanScale,ex=(sx+hx)/2+side*6,ey=(sy+hy)/2+24+9*side
  limb(sx,sy,ex,ey,28,far?'#861349':'#c41860');limb(ex,ey,hx,hy,23,far?'#ad1859':'#ef237d')
  blob(sx,sy,18,17,ink);blob(sx,sy,16,15,'#ed247f')
  shape('#ff94bd',sx-14,sy-5,sx-5,sy-14,sx+9,sy-11,sx+14,sy-5,sx,sy-9,sx+3,sy-4)
  shape('#901254',sx-14,sy,sx-6,sy+5,sx+12,sy+6,sx+4,sy+15,sx-9,sy+12)
  shape('#911344',ex-8,ey+6,ex-2,ey+16,ex,ey+10,ex+10,ey+12,ex+7,ey+4)
  ribbon('#ff8abc',3,ex,ey-8,hx,hy-7)
  if(t>=1.02){
   const d=Math.max(0,t-1.29),dropX=67+side*(6+19*tear+Math.min(6,d*18)),dropY=Math.min(317,261-24*tear+340*d*d)
   tornSleeve(dropX,dropY,-side*(1.38+Math.min(1,d*2)*.28),side)
   blob(dropX,dropY,4,4,'#b6102a')
  }
  blob(hx,hy,12,11,ink);blob(hx,hy,10,9,'#79194a')
  for(let j=-1;j<=1;j++)blob(hx+j*6,hy+3,2.6,5,'#cf5286')
 }
}
function fatalCues(t){
 const hit=at=>t<at&&koTime>=at
 const tear=()=>{noiseBurst(3100,220,.27,.55);sound(179,39,.17,'triangle')}
 const slam=()=>{noiseBurst(720,90,.38,.55);sound(132,26,.4,'sine')}
 if(boss.cryo||boss.inferno){
  if(boss.cryo){
   if(hit(.12))powerSound('ICE')
   for(const at of [.54,.74,.97])if(hit(at))noiseBurst(6600,1450,.1,.21)
   if(hit(1.07))noiseBurst(270,2400,.16,.33)
   if(hit(1.27)){slam();noiseBurst(7800,1700,.72,.45);sound(1780,390,.32,'triangle')}
   for(const at of [1.79,1.91,2.03])if(hit(at))sound(2100*at,780,.09,'sine')
  }else{
   if(hit(.2)){sound(105,45,.19,'sine');noiseBurst(830,125,.13,.28)}
   if(hit(.48)){powerSound('FIRE');noiseBurst(300,2300,1,.4)}
   if(hit(1.41))noiseBurst(1200,160,.38,.32)
   for(const at of [2.11,2.21,2.31])if(hit(at)){sound(410,110,.1,'triangle');noiseBurst(3100,440,.09,.18)}
  }
 }else if(boss.chair){
  if(hit(.39))slam()
  if(hit(1.02))tear()
  if(hit(1.72))slam()
  if(hit(2.02)){
   noiseBurst(7500,2200,.65,.54)
   for(let i=0;i<6;i++)sound(1940+i*484,820+i*260,.26+i*.06,'sine')
  }
 }else if(boss.swarm){
  if(hit(.05))powerSound('SWARM')
  if(hit(.52)||hit(.94))tear()
  if(hit(2.1))slam()
 }else if(boss.rock){
  if(hit(.32)){sound(54,235,.6,'triangle');noiseBurst(230,950,.63,.2)}
  if(hit(1.14)){slam();sound(75,22,.8,'triangle')}
 }else if(boss.goon){
  if(hit(.36))noiseBurst(850,7600,.21,.24)
  if(hit(.54))tear()
  if(hit(1.23)||hit(1.46))sound(133,39,.13,'triangle')
 }else{
  if(hit(.34)||hit(.86))tear()
  if(hit(1.34)||hit(2.03))slam()
  for(const at of heartBeats){
   if(hit(at))sound(116,43,.23,'sine')
   if(hit(at+.18))sound(155,61,.15,'sine')
  }
 }
 if(koTime>=(boss.chair?3.25:2.7)){
  finishDefeat()
 }
}
function advanceDefeat(dt){
 // Keep the boss choreography intact. The shorter street KO plays in 1.26s.
 if(!boss)dt*=1.6
 let t=koTime;koTime+=dt
 if(boss)return fatalCues(t)
 if(t<.19&&koTime>=.19){sound(1180,160,.22,'sawtooth');noiseBurst(2600,640,.41,.32)}
 for(let at of [.69,.98,1.24])if(t<at&&koTime>=at){noiseBurst(420,140,.17,.22);sound(128,56,.24,'triangle')}
 if(t<1.68&&koTime>=1.68){noiseBurst(790,100,.32,.52);sound(136,27,.39,'triangle')}
 if(koTime>=2.02)finishDefeat()
}
function finishDefeat(){
 cool=0
 state='dead'
 if(boss)sound(144,29,.62,'sawtooth')
 else sound(190,36,.68,'sawtooth')
}
function defeatScene(){
 if(boss){
  if(boss.cryo||boss.inferno)return streetFatality(koTime)
  if(boss.chair)return windowKick(koTime)
  if(boss.swarm)return swarmFatality(koTime)
  if(boss.rock)return rockCrush(koTime)
  if(boss.goon)return tailCut(koTime)
  return heartRip(koTime)
 }
 let t=koTime,clamp=v=>Math.min(1,Math.max(0,v))
 let jab=Math.round(5*clamp(Math.min(t/.18,(.72-t)/.19)))
 let a=81+11*clamp(t/.18)+37*clamp((t-.54)/.55)
 let j=Math.min(17,Math.floor(Math.max(0,t-.43)*16))
 let sway=clamp((t-.43)/.9),f=clamp((t-1.29)/.39),angle=f*f*1.59
 let bounce=Math.max(0,1-Math.abs(t-1.75)/.07)
 let px=50-17*sway+5*Math.sin(sway*11)-5*clamp((t-.22)/.18)+9*f
 let py=321-20*Math.pow(f,5)-bounce*3+4*clamp((t-1.68)/.14)
 shadow(a)
 const wind=t<.18?1-jab/5:0
 sprite(injectionFrame(enemy)+jab,a,321,true,1,hair,null,wind)
 shadow(px+32*f)
 c.save();c.translate(px,py);c.rotate(angle-.18*Math.sin(sway*11)*(1-f))
 if(t>.18&&t<1.57){c.shadowColor=boss?.glow||'#95fe28';c.shadowBlur=12+Math.sin(t*23)*6}
 sprite(t<.22?12:362+j,0,0)
 c.restore()
 injector(a,0,jab,1-clamp((t-.19)/.31),wind)
 if(t>.18&&t<.63){
  let d=(t-.18)/.45
  c.save();c.globalAlpha=1-d
  aura(58,280,19,boss?.glow||'#b7ff30')
  for(let k=0;k<11;k++)disc(58+Math.cos(k*4)*d*23,280+Math.sin(k*4)*d*19,1,boss?.glow||'#baff35')
  c.restore()
 }
 if(t>=1.68&&t<2.02){
  let d=(t-1.68)/.34
  c.save();c.globalAlpha=1-d
  for(let i=0;i<15;i++)blob(78+Math.cos(i*6.9)*d*48,321-Math.abs(Math.sin(i*3))*d*14,4,2,'#ebba96')
  c.restore()
 }
}

let state='ready',score=0,x=194,charge=0,held=false,power='',uses=0,fx=0,kind='',victim=0,parts=[],cool=0,drop='',pickup=0,best=0,freeze=0
let showTutorial=true,lessonSuccess=0
function training(){return !street&&showTutorial&&!rampage&&!unstable&&!inside&&!score&&!boss}
let missText='',missLeft=0
function showMiss(reason){
 missText=reason;missLeft=training()?1.5:.8
}
function completeLesson(){
 showTutorial=false
 lessonSuccess=1.5
 try{localStorage.rushAttackLearned='1'}catch{}
}
function drawCoach(ready){
 let title='TAP TO ATTACK',detail='Wait for the white glow',accent=cyan
 if(approach){
  title='CLOSING IN!';detail='Jack runs into striking distance'
 }else if(lessonSuccess>0){
  title='NICE HIT!';detail='The button recharges on its own';accent=gold
 }else if(ready){
  title='TAP NOW!';detail='Jack closes the gap for you';accent='#80ffad'
 }else if(missLeft>0){
  title=missText;detail='Wait for the glow, then tap';accent='#ff8673'
 }
 rect(23,333,194,43,ink)
 rect(23,333,194,2,accent)
 hudLabel(title,120,352,15,accent,168)
 label(detail,120,368,10)
}
const fileButton=document.querySelector('#file'),caseFile=document.querySelector('#caseFile')
const chairLook=look(0,3,0)
chairLook.chair=true
const issue=document.querySelector('#issue'),choice=document.querySelector('#choice')
const endingPages=ENDING_PAGES
const titles=['THE PRICE OF PEACE','NEVER TRUST A SUIT','NO SIDE EFFECTS','THE CONSTANT']
const summaries=[
 'Jack trades the footage for ten million dollars. Voss puts away the pink vial and gives him the gold antidote, S9 Reversal. Candice wakes up. As the family reunites, the news announces Morbigen is expanding human trials.',
 'Voss took the footage. Jack took his keys. Jack finds a refrigerator full of S9 Reversal, the gold antidote. Candice wakes up and asks if he won. He answers, “You’re here.”',
 'Jack finds S9 Reversal in Voss’s safe and uploads the dock footage of Dr. Elias Rusk handing out red vials. The FBI raids Morbigen. Jack shares pizza with Candice and the kids at the hospital.',
 'The last dose was never meant to wear off. Jack collapses. Project Continuum reports 100% compatibility and zero mutation. A Morbigen tech injects pink S9 Apex into Candice’s IV. She wakes with glowing pink eyes and asks where Jack is. Beneath Morbigen, he floats in a containment tank marked Subject 04 — The Constant.'
]
let outcome=-1,discovered=0
try{discovered=Number(localStorage.meridianEndings)&15}catch{}
const params=new URLSearchParams(location.search)
const requestedMode=params.get('mode')
const chairmanPractice=requestedMode==='chairman'
const mode=discovered?requestedMode:null
const rampage=mode==='rampage'
// Practice and unlocked ending replays have no campaign inventory.
let offerReplay=mode==='offer'
const checkpointRun=()=>!rampage&&!chairmanPractice&&!offerReplay
function continueLabel(){
 if(!checkpointRun())return 'Unlimited retries'
 return revivals===1?'1 checkpoint continue left':revivals+' checkpoint continues left'
}
const unstable=requestedMode==='unstable'&&hasFullCollection()
function hasFullCollection(){
 try{
  const saved=JSON.parse(localStorage.sideEffectsPowers)
  return Array.isArray(saved)&&rewards.every(([key])=>saved.includes(key))
 }catch{return false}
}
const shiftColor='#e6a1ff'
let shiftStart=-10,lastShift=''
function shiftPower(){
 const pool=rewards.filter(([key])=>key!==lastShift)
 power=lastShift=pool[Math.floor(Math.random()*pool.length)][0]
 uses=2+Math.floor(Math.random()*(maxPowerAttacks-1))
 shiftStart=time
 sound(115,860,.22,'triangle');sound(1470,550,.26,'sine')
 noiseBurst(3400,180,.18,.12)
}
function unstableRewards(){
 if(fin||fx>0||guardHit||boss?.phase==='strike'||pickup)return
 if(!uses&&power)shiftPower()
}
const learnedPerks=new Set()
if(!params.has('tutorial')){
 try{
  const saved=localStorage.getItem('sideEffectsLessons')
  // Players with a collection already know the red and blue controls.
  if(saved===null&&JSON.parse(localStorage.sideEffectsPowers||'[]').length){
   learnedPerks.add('power');learnedPerks.add('restored')
  }else if(saved)for(const id of JSON.parse(saved))learnedPerks.add(id)
 }catch{}
}
let perkCard='',perkTime=0
function rememberPerk(id){
 learnedPerks.add(id)
 if(params.has('tutorial'))return
 try{localStorage.sideEffectsLessons=JSON.stringify([...learnedPerks])}catch{}
}
function teachPerk(id){
 if(learnedPerks.has(id)||unstable||rampage||chairmanPractice||mode==='offer'||state!=='run')return
 perkCard=id
 if(id==='power'){
  missLeft=0
  perkTime=2.8
 }else{
  perkTime=1.6
  rememberPerk(id)
 }
}
function drawPerkCard(){
 const unlock=perkCard==='power'
 const accent=unlock?'#ff6476':cyan
 rect(16,333,208,43,ink)
 rect(16,333,208,2,accent)
 hudLabel(unlock?'YOUR BUTTON IS NOW RED':'SERUM FIST RESTORED',120,352,13,accent,196)
 label(unlock?'Tap on the glow to use your power.':'Back to your blue button.',120,368,10)
}
let waveStart=-10
function collectionLabel(){
 return 'ENDINGS DISCOVERED   '+titles.filter((_,i)=>discovered&(1<<i)).length+' / 4'
}
function openIssue(i,archive){
 document.querySelector('#unlocks').hidden=archive
 document.querySelector('#issueTitle').textContent=titles[i]
 document.querySelector('#issueCount').textContent=collectionLabel()
 const img=document.querySelector('#comic')
 img.src=endingPages[i];img.alt=summaries[i]
 document.querySelector('#again').hidden=archive
 document.querySelector('#returnFile').textContent=archive?'BACK TO JACK’S FILE':'NEW GAME'
 issue.showModal();issue.scrollTop=0
}
function fillShelf(){
 document.querySelector('#collection').textContent=collectionLabel()
 const shelf=document.querySelector('#shelf')
 shelf.replaceChildren()
 titles.forEach((title,i)=>{
  const card=document.createElement('button'),caption=document.createElement('span')
  card.disabled=!(discovered&(1<<i))
  caption.textContent=card.disabled?'0'+(i+1)+' / LOCKED':title
  if(!card.disabled)card.style.backgroundImage='url('+endingPages[i]+')'
  card.append(caption);shelf.append(card)
  card.onclick=()=>openIssue(i,true)
 })
}
function finishEnding(){
 if(chairmanPractice){
  state='ready';boss=null;held=false;power=kind=drop=''
  charge=cool=uses=pickup=fx=0;toastStart=-10
  sound(392,784,.55,'sine')
  return
 }
 revivals=0
 state='ending';boss=null;held=false;btn.hidden=true
 document.querySelector('#pause').hidden=true
 discovered|=1<<outcome
 try{localStorage.meridianEndings=discovered}catch{}
 sound(392,784,.55,'sine')
 openIssue(outcome,false)
}
function showOffer(retry=false){
 if(retry)offerReplay=true
 boss=null;state='executive';officeTime=retry?2.8:0
 held=false;charge=uses=fx=pickup=fin=freeze=cool=missTimer=0
 power=drop=kind='';toastStart=-10;outcome=-1
 btn.hidden=fileButton.hidden=document.querySelector('#pause').hidden=true
}
function decide(accept){
 if(state!=='executive'||officeTime<2.6)return
 enableAudio()
 outcome=(accept?0:2)+(Math.random()<.5?0:1)
 if(!accept&&!unstable)drop=rollPower(ceoTiers)
 choice.hidden=true;state='decision';officeTime=0
 sound(accept?390:180,accept?620:860,.35,'triangle')
}
function startChairman(){
 if(unstable&&!power)shiftPower()
 state='run';x=chairmanStart;victim=127
 boss={chair:true,human:0,look:chairLook,phase:'intro',age:0,hp:5,maxHp:5,stride:0,name:'The Chairman',glow:'#ff9cca',body:gorillaBody,debris:[],entry:{power,uses,scroll}}
 if(outcome>=2&&!unstable)pickup=1.75
 enterBoss()
}
document.querySelector('#accept').onclick=()=>decide(true)
document.querySelector('#refuse').onclick=()=>decide(false)
document.querySelector('#again').onclick=()=>{issue.close();showOffer(true)}
document.querySelector('#returnFile').onclick=()=>{if(state==='ending')location.href=unstable?'play.html?mode=unstable':'play.html';else issue.close()}
issue.oncancel=e=>{if(state==='ending'){e.preventDefault();issue.close();showOffer(true)}}
fileButton.onclick=()=>{
 if(state==='ready'||state==='dead'){fillShelf();caseFile.showModal();caseFile.scrollTop=0}
}
// Positions are local KO distances. Never draw the next street's signs
// during the previous street's boss or checkpoint transition.
const streetBoards=[
 [
  [0,'A BETTER TOMORROW','Starting with you.',cyan],
  [4,'SECOND CHANCES','We believe in you.',gold],
  [7,'LIFE WITHOUT LIMITS','Your potential is waiting.',cyan],
  [10,'WANTED','Mercer has the footage',gold],
  [13,'$1,000,000','Jack Mercer • Alive','#ff7784']
 ],
 [
  [0,'HE’LL ATTACK FIRST','Protect yourself!',gold],
  [4,'PROTECT YOURSELF','Mercer strikes first.',gold],
  [8,'SHIELDS UP','Stop his first strike.',cyan,'shield'],
  [12,'IMPROVISE','Even a lid can save you.',gold,'shield']
 ],
 [
  [0,'SAFETY IN NUMBERS','Never face Mercer alone.',gold],
  [4,'BRING A FRIEND','Split the reward.',cyan],
  [8,'GOING SOLO?','Bring a shield.',gold,'shield'],
  [12,'HQ LOCKDOWN','Mercer is closing in',cyan]
 ]
]
// Rampage uses the original continuous route.
const [east105,euclid,east9]=streetBoards
const rampageBoards=[east105[0],east105[1],east105[2],east105[3],euclid[0],east105[4],
 euclid[1],east9[0],east9[1],east9[3]].map((board,i)=>[[0,3,5,7,10,13,17,20,24,27][i],...board.slice(1)])
let routeProgress=0
function routeSigns(){
 const signs=rampage?rampageBoards:streetBoards[street]
 signs.forEach((board,i)=>{
  const at=board[0],gap=((signs[i+1]?.[0]??Infinity)-at)*62
  meridianBoard(Math.round(56+(at-routeProgress)*62),board,i,gap)
 })
}
function signPost(x,top,width){
 // Run behind the foreground all the way to the sidewalk, including open blocks.
 const height=294-top
 rect(x,top,width,height,ink)
 rect(x+1,top,1,height,'#715374')
}
function meridianBoard(x,board,i,gap){
 // A rooftop direction sign sits between successive Morbigen ads.
 const sign=x+210
 if(i%2===1&&gap>318&&sign<240&&sign> -93){
  for(let u of [9,81])signPost(sign+u,137,3)
  rect(sign-2,110,96,31,ink);rect(sign,112,92,27,white)
  rect(sign+1,113,90,25,'#106251')
  label('DOWNTOWN',sign+39,123,7)
  hudLabel('MORBIGEN HQ',sign+39,134,9,white,70)
  rect(sign+76,124,10,3,white)
  for(let j=0;j<5;j++)rect(sign+80+j,120+j,2,11-2*j,white)
 }
 if(x>240||x< -128)return
 const [,headline,copy,accent,icon]=board
 for(const a of [15,107])signPost(x+a,141,5)
 c.save();c.translate(x,98)
 for(let a of [15,107]){
  rect(a-4,-3,12,4,ink);rect(a-3,-2,10,1,accent)
 }
 line(18,46,108,79,ink,2);line(108,46,18,79,ink,2)
 rect(0,0,128,46,ink);rect(2,2,124,42,accent);rect(3,3,122,40,'#1b1933')
 rect(3,3,29,40,'#343051')
 rect(32,3,93,11,accent)
 hudLabel('MORBIGEN',78,12,9,ink,88)
 hudLabel(headline,78,28,13,white,88)
 c.font='bold 7px Arial';c.fillStyle=accent;c.fillText(copy,78,39,87)
 if(icon==='shield'){
  c.save();c.translate(17.5,23);c.scale(.73,.73)
  shieldArt(headline==='SHIELDS UP'?1:0)
  c.restore()
 }else if(headline==='SAFETY IN NUMBERS'||headline==='BRING A FRIEND'){
  for(const a of [12,23]){
   disc(a,18,4,accent);rect(a-4,24,9,10,accent);rect(a-1,30,3,4,'#343051')
  }
 }else if(['WANTED','$1,000,000','HQ LOCKDOWN','HE’LL ATTACK FIRST','PROTECT YOURSELF'].includes(headline)){
  c.save();c.beginPath();c.rect(3,3,29,40);c.clip()
  cropCell(outfit(12,'',0),55,0,60,82,2,4,32,44);c.restore()
  for(let j=7;j<43;j+=4)rect(3,j,29,1,'#100f2633')
 }else{
  c.save();c.translate(17,23);c.rotate(.31)
  rect(-8,-10,16,24,ink);rect(-6,-9,12,21,'#ade2ec')
  rect(-5,-5,10,16,'#ff2345');rect(-3,-4,2,12,white)
  rect(-5,-14,10,5,ink);rect(-4,-13,8,2,white)
  rect(-6,-1,12,7,white);hudLabel('9',0,5,7,ink,10)
  c.restore()
 }
 c.restore()
}
try{best=Math.min(hqThreshold,+localStorage[streetKey()]||0);showTutorial=localStorage.rushAttackLearned!=='1'}catch{}
if(params.has('tutorial'))showTutorial=true
if(unstable){
 document.title='Unstable | Side Effects'
 document.querySelector('#refuse').textContent='REFUSE THE OFFER'
}
if(rampage){
 best=0
 try{best=Number(localStorage.rampageBest)||0}catch{}
 document.title='Rampage | Side Effects'
}
// AMBIENCE_SOURCE
// MUSIC_SOURCE
let ac,ambience,music
function syncAmbience(){
 music?.sync()
 if(!ambience)return
 const live=state==='run'&&!document.hidden
 ambience.switchTo(live?(inside||boss?.goon||arrival>=2.7?'lab':'street'):'')
 ambience.tick()
}
document.addEventListener('visibilitychange',syncAmbience)
function sound(f,to,d,type='square'){
if(!ac)return
let a=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime
a.type=type;a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(to,t+d)
g.gain.value=.055;g.gain.exponentialRampToValueAtTime(.0001,t+d)
a.connect(g);g.connect(ac.destination);a.start();a.stop(t+d)}
function speed(){
 if(rampage)return Math.min(5,2.2+score*.035)
 if(inside)return Math.min(3.55,3.25+(score+labFloor*labGoal)*.01)
 // Keep the opening pace, then ease the climb to 2.6x at Morbigen.
 const total=street*hqThreshold+score
 return total<=20?1+total*.05:2+(total-20)*.024
}
function range(key=power){
 if(elemental(key)||key==='LASER'||key==='SPIKE'||key==='METAL'||key==='SWARM'||key==='VOID'||key==='VENOM'||key==='SHADOW')return 240 // right edge of the playfield
 if(key==='SPEED'||key==='ACID'||key==='BREATH'||key==='MICRO')return 168
 if(key==='CLAW')return 196
 return punchReach
}
let exitTime=0
const exitDuration=1.38
function easeExit(t){
 const u=Math.max(0,Math.min(1,t))
 return u*u*(3-2*u)
}
function doorGap(){
 return Math.round(34*easeExit(exitTime/.42)*(1-easeExit((exitTime-1.18)/.53)))
}
function retryBoss(){
 const {chair,look,entry}=boss
 state='run';held=false
 power=entry.power;uses=entry.uses;scroll=entry.scroll
 if(unstable)lastShift=power
 heroStride=charge=cool=pickup=koTime=fx=fin=freeze=missTimer=0
 kind=missedPower=queuedVial=''
 parts=[];streaks=[];pools=[];toastStart=-10
 // Keep the chosen ending branch and red vial, even on repeated retries.
 if(chair)startChairman()
 else meetBoss(look)
}
function retryStage(){
 partner=secondKO=null;survivor=false
 approach=null;followOffset=0
 hunterTip=''
 beginHunter(null);guardHit=null
 heroStride=0;foeStride=3
 if(!inside||rampage)streetOffset=(streetOffset+7)%shopSlots.length
 if(rampage){inside=false;waveStart=-10}
 scroll=routeProgress=score=uses=pickup=missTimer=koTime=fx=fin=freeze=cool=charge=0
 held=false;boss=null;toastStart=-10;firstVialPending=firstRedPending=true
 parts=[];streaks=[];pools=[];power=kind=drop=queuedVial=''
 if(unstable)shiftPower()
 lastStaff=-1
 state='run'
 if(inside){
  if(executiveFloor)enterExecutiveFloor()
  else beginMeridian(true)
  document.querySelector('#pause').hidden=false
 }else{
  enemy=rollEnemy();hair=pickHair(enemy)
  planStreet();planOpponent()
 }
}
function newCampaign(){
 street=labFloor=0
 inside=executiveFloor=goonDown=false
 arrival=crossing=officeTime=0
 outcome=-1;lastShift=missedPower=spentPower='';downAge=-1
 retryStage()
 try{best=Math.min(hqThreshold,+localStorage[streetKey()]||0)}catch{}
 revivals=continueLimit
 x=194;exitTime=0;foeStride=0
}
function enableAudio(){
 try{if(!ac){ac=new AudioContext();loadGuardCues()}ac.resume();ambience??=createAmbience(ac);music??=createScore(ac)}catch{}
}
let starting=false
function start(){
if(!loading.hidden||starting||crossing>0)return
// Consume the skip press. Its matching release must never throw a jab.
if(state==='defeat'){finishDefeat();return}
if(['office','executive','decision','ending'].includes(state))return
if(state==='paused'||arrival||powerFile.open||caseFile.open)return
if(state==='run'&&!attackAvailable())return
enableAudio()
// Start, skip and continue presses never attack.
if(state==='run'){
 if(perkCard==='power'){
  rememberPerk('power')
  perkCard='';toastStart=-10
 }
 if(hunterTip==='guardBreak')hunterTip=''
 if(training())missLeft=0
 engage()
 return
}
if(state!=='ready'&&state!=='dead')return
starting=true
if(state==='ready'&&chairmanPractice){
 outcome=2
 drop=rollPower(ceoTiers)
 startChairman()
 return
}
if(state==='dead'){
 missLeft=0
 if(checkpointRun()){
  if(!revivals){
   newCampaign()
   syncAmbience()
   return
  }
  // Spend only on the continue press. Skipping a fatality never costs a vial.
  revivals--
 }
 if(boss&&!rampage)retryBoss()
 else retryStage()
 // Resume at the encounter, without repeating entrances or transformations.
 exitTime=null
 if(boss){
  x=boss.chair?chairmanStart:175
  if(boss.chair&&pickup){pickup=0;power=drop;uses=powerAttacks(drop);toastStart=time}
  bossPhase('walk')
  if(boss.chair)boss.retryDelay=.35
 }else{
  x=executiveFloor?172:inside?199:146
 }
}else if(state==='ready'){
 revivals=checkpointRun()?continueLimit:0
 boss=null
 firstVialPending=firstRedPending=true
 foeStride=0
 if(unstable)shiftPower()
 exitTime=0
 noiseBurst(1150,4200,.52,.066)
}
state='run';syncAmbience()
}
function attackAvailable(){
 if(blockStumble)return false
 if(!boss&&(hunterGuard?.penalty||goonDown||x>(partner?180:240)))return false
 if(approach||cool>0||crossing||(!inside&&!boss&&exitTime!==null&&exitTime<exitDuration))return false
 return state==='run'&&!starting&&!arrival&&!fin&&!pickup&&!guardHit&&!spentPower&&(!unstable||uses>0)&&
  (!boss||boss.phase==='walk'&&boss.cadence!=='step'&&boss.cadence!=='recovery')
}
const rechargeTimes={fist:.85,short:.80,mid:.90,long:1}
const bossRechargeTimes={fist:.65,short:.60,mid:.75,long:.90}
// First contact, in seconds from the start of each regular attack animation.
function impactDelay(move){
 switch(move){
  case '':return contact
  case 'SPEED':case 'LASER':return 0
  case 'BOLT':return .08
  case 'METAL':return .21
  case 'CLAW':return .26
  case 'ACID':return .27
  case 'SHADOW':return .65
  default:return .24
 }
}
let rechargeDuration=rechargeTimes.fist
// Offscreen spawns cannot be targeted.
let approach=null,followOffset=0,followStart=0,followAge=0
function tapReady(){
 return attackAvailable()&&(boss?!guardUp():!hunterClosed())
}
function engage(){
 const reach=range()
 // Resolve at the tap. Running to the target cannot change the verdict.
 const blocked=boss?blocksTap():hunterBlocksTap()
 if(reach===240||power==='SPEED'||x<=reach){tapAttack(blocked);return}
 const target=!power?(boss?114:101):power==='CLAW'?116:140
 if(x<=target){tapAttack(blocked);return}
 const distance=x-target
 approach={from:x,target,distance,blocked,age:0,duration:.15+.2*distance/139}
 noiseBurst(560,2600,.13,.11)
}
function advanceApproach(dt){
 const a=approach
 a.age+=dt
 const u=Math.min(1,a.age/a.duration),travel=a.distance*u*(1.4-.4*u)
 const planted=boss||a.blocked||needsFirstHit()
 const offset=planted?travel:Math.min(57,a.distance*.52)*travel/a.distance
 const prev=x
 x=a.from-travel
 // Split the travel between Jack and the tracking camera.
 if(!planted)scroll+=prev-x+followOffset-offset
 followOffset=offset
 advanceParticles(dt,dt>0?(prev-x)/(.61*dt):0)
 heroStride=travel*12/64
 foeStride=(foeStride+dt*13)%12
 if(u>=1){
  approach=null;heroStride=0;x=a.target
  followStart=followOffset;followAge=0
  tapAttack(a.blocked)
 }
}
function drawApproach(){
 const u=approach.age/approach.duration
 const lift=power==='CLAW'?18*Math.sin(Math.PI*u):0
 c.save();c.translate(0,-lift)
 for(let i=0;i<7;i++){
  const p=(u*2+i*.63)%1,y=271+i*6
  ribbon(i%3?'#e2fcff9c':colors[power]||serumBlue,1,34-p*24,y+2,40-p*15,y)
 }
 heroForm(walkStep(heroStride),50)
 c.restore()
 for(let i=0;i<9;i++){
  const k=(i*.72+u*2)%1
  blob(38-k*41,319-k*(4+i%4*3),4-3*k,2-k,'#eee4ce88')
 }
}
function release(){starting=false}
function tapAttack(blocked=false){
 const reach=range()
 const rates=boss?bossRechargeTimes:rechargeTimes
 rechargeDuration=!power?rates.fist:reach===240?rates.long:reach===196?rates.mid:rates.short
 cool=rechargeDuration
 fx=.24;kind='miss';missedPower=''
if(!power)sound(280,45,.15,'sawtooth')
music?.duck()
missTimer=0
missLeft=0
if(training())completeLesson()
if(boss){cool+=contact;hitBoss(blocked);return}
// The automatic run and windup don't consume recovery time.
if(blocked||needsFirstHit()){cool+=contact;guardImpact(blocked);return}
cool+=impactDelay(power)
victim=x;previous=enemy;previousHair=hair;kind=power||'punch'
survivor=!!partner&&!power
secondKO=partner&&power?{...partner,x:victim+pairGap,delay:kind==='SPIKE'?pairGap/340:kind==='METAL'?.075:elemental(kind)?.08:0}:null
score+=secondKO?2:1
if(kind==='MICRO')brownEnemy()
if(kind==='VENOM')poisonEnemy()
ambience?.duck()
recordBest()
if(kind==='punch'){
 fin=strikeTime;fx=0;freeze=0;queuedVial=executiveFloor||survivor?'':rollVial()
 sound(85,240,.18,'triangle')
}else{
freeze=.07
powerSound(kind)
bloodBurst(kind,victim)
if(secondKO)prepareSecondHunter()
if(kind==='CLAW'||kind==='ACID'||kind==='SPIKE'||kind==='METAL'||kind==='BREATH'||kind==='MICRO'||kind==='SWARM'||kind==='VOID'||kind==='VENOM'||kind==='SHADOW'||elemental(kind)){
 fin=1.25;freeze=0
}else{
 scatterHunter()
}
}
if(survivor){
 enemy=partner.id;hair=partner.palette
 beginHunter(partner.reply?{kind:'reply',beat:.55}:null)
 partner=null;foeStride=0
 // Leave a short follow-up window after the fist has recharged.
 x=Math.max(148,victim+pairGap+6)
 return
}
if(power)spendCharge()
x=260
if(executiveFloor){beginHunter(null);goonDown=true;return}
if(inside){enemy=7;hair=labStaff()}
else{enemy=rollEnemy();hair=pickHair(enemy)}
planOpponent()
}
let beforePause='ready';function pause(){if(crossing>0||!['ready','run','paused'].includes(state))return
if(state==='paused')state=beforePause
else{beforePause=state;state='paused';held=false;charge=0}
syncAmbience()}
let btn=document.querySelector('#attack')
const checkpointAction=document.querySelector('#checkpointAction')
checkpointAction.onclick=()=>{
 if(state!=='dead'||!checkpointRun()||starting)return
 start()
 release()
 checkpointAction.hidden=true
}
const cue=document.querySelector('#cue')
let vialTint=0
function meterCharge(){
 return approach||blockStumble?0:Math.max(0,1-Math.max(0,cool)/rechargeDuration)
}
function drawChargeMeters(){
 const charge=meterCharge()
 const mix=(blue,red)=>Math.round(blue+(red-blue)*vialTint)
 const hue=(a=1)=>'rgba('+mix(44,255)+','+mix(187,45)+','+mix(255,66)+','+a+')'
 const pulse=charge>=1?.5+.5*Math.sin(time*7):0
 c.save()
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const x=120+side*(39+i*12),lit=charge*5>=i+1
  c.shadowBlur=lit?6+pulse*8:0;c.shadowColor=hue()
  const fill=c.createLinearGradient(0,407,0,421)
  fill.addColorStop(0,lit?'#ffffff':hue(.66))
  fill.addColorStop(.24,lit?hue():hue(.34))
  fill.addColorStop(1,lit?hue():hue(.19))
  c.beginPath()
  for(const [u,v] of [[-2,-7],[7,-7],[2,7],[-7,7]])c.lineTo(x+side*u,414+v)
  c.closePath();c.fillStyle=fill;c.fill()
  c.shadowBlur=0;c.lineWidth=.65;c.strokeStyle=lit?'#ffffffbe':hue(.7);c.stroke()
 }
 c.restore()
}
btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);start()}
btn.onpointerup=release;btn.onpointercancel=release
document.querySelector('#pause').onclick=pause
onkeydown=e=>{if(!loading.hidden||e.repeat||powerFile.open||caseFile.open||issue.open||state==='executive')return;if(e.code==='Space'){e.preventDefault();start()}if(e.code==='KeyP'||e.code==='Escape')pause()}
onkeyup=e=>{if(e.code==='Space')release()}
onblur=()=>{starting=false;if(state==='run')pause()}
oncontextmenu=e=>e.preventDefault()
let streaks=[],emission=0
let missedPower=''
function powerMiss(){return kind==='miss'&&fx>0&&missedPower}
function missedDash(){return powerMiss()==='SPEED'}
function dashPosition(t){return 50+(missedDash()?72:(secondKO?.x??victim)-12)*Math.sin(Math.PI*t/.24)}
function drawPowerMiss(){
 const u=1-fx/.24
 if(missedPower==='MICRO'){heroForm(vomitPose(u*.84),50,missedPower);heatWave(u*.84,145)}
 else if(missedPower==='BREATH'){heroForm(vomitPose(u*.84),50,missedPower);gust(u*.74,128)}
 else if(missedDash())heroForm(14,dashPosition(fx),missedPower)
 else if(missedPower==='CLAW'){
  const t=u*.66,px=rakeX(t,174)
  heroForm(t<.60?150+Math.floor(t/.03):12,px,missedPower)
  if(t>.13&&t<.36)for(let i=-1;i<=1;i++)ribbon(colors.CLAW,2,px+22,298+i*6,px+59,266+i*6)
 }else{
  heroForm(vomitPose(u*.84),50,missedPower)
  for(let i=0;i<32;i++){
   const z=u*1.7-i*.022
   if(z<0||z>1)continue
   const a=72+62*z,b=278-29*z+71*z*z+Math.sin(i)*2
   disc(a,b,3,slime);disc(a,b-1,1,acidLight)
  }
 }
}
function updateSpeedLines(dt){
 for(const s of streaks){s.age+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt}
 streaks=streaks.filter(s=>s.age<s.life&&s.x>-5&&s.x<245)
 let dash=kind==='SPEED'&&fx>0||missedDash()
 if(state!=='run'||(!dash&&power!=='SPEED')){emission=0;return}
 let rate=dash?245:held?70:44
 emission+=dt*rate
 while(emission>=1){
  emission--
  let age=emission/rate,t=Math.min(.24,fx+age)
  let x=dash?dashPosition(t):50
  let y=287+(Math.random()-.5)*(dash?80:57)
  let vx=-(dash?220+Math.random()*230:85+Math.random()*90)
  let vy=(y-287)*(dash?1.05:.22)
  streaks.push({x:x-6+Math.random()*11+vx*age,y:y+vy*age,vx,vy,age,
   life:dash?.2+Math.random()*.13:.23+Math.random()*.18,
   length:dash?30+Math.random()*65:9+Math.random()*19,
   width:(dash?1.2:.7)+Math.random()*.85,
   color:[cyan,'#bfffff','#00cdff','#f6ffff'][Math.floor(Math.random()*4)]})
 }
}
function drawSpeedLines(){
 c.save()
 for(const s of streaks){
  let t=s.age/s.life,len=s.length*Math.min(1,t*6)*(1-t*.72)
  let x=s.x-len,y=s.y+len*s.vy/Math.abs(s.vx)
  let fade=c.createLinearGradient(x,y,s.x,s.y)
  fade.addColorStop(0,s.color+'00');fade.addColorStop(.76,s.color);fade.addColorStop(1,'#f0ffff')
  c.globalAlpha=Math.min(1,t*9)*(1-t*t)
  ribbon(fade,s.width,x,y,s.x,s.y)
 }
 c.restore()
}
function update(dt){
 vialTint=Math.max(0,Math.min(1,vialTint+(visiblePower()?dt:-dt)/.18))
// Preserve the full reaction window even if the start or retry press is long.
if(state==='paused'||starting)return
if(perkCard&&(state!=='run'||(perkTime-=dt)<=0))perkCard=''
lessonSuccess=Math.max(0,lessonSuccess-dt)
missLeft=Math.max(0,missLeft-dt)
if(state==='defeat'){advanceDefeat(dt);return}
if(freeze>0){freeze-=dt;return}
time+=dt;fx-=dt;missTimer=Math.max(0,missTimer-dt)
let rechargeDt=dt
if(blockStumble){
 blockStumble.age+=dt
 rechargeDt=Math.max(0,blockStumble.age-stumbleDuration)
 if(blockStumble.age>=stumbleDuration-1e-8)blockStumble=null
}
cool=cool>rechargeDt+1e-8?cool-rechargeDt:0
if(state==='ending')return
if(state==='executive'){officeTime+=dt;return}
if(state==='decision'){
 officeTime+=dt
 if(officeTime>=3.4){
  if(outcome===0)finishEnding()
  else startChairman()
 }
 return
}
if(state==='office'){
 const last=officeTime
 officeTime+=dt
 if(last<.94&&officeTime>=.94){
  sound(600,1120,.18,'sine');noiseBurst(700,2200,1.2,.15)
 }
 if(officeTime>=3.45){
  if(labFloor)enterExecutiveFloor()
  else{state='run';beginMeridian(true,1)}
 }
 return
}
if(crossing>0){advanceCrossing(dt);return}
if(arrival){enterHQ(dt);return}
if(state==='run'&&exitTime!==null&&exitTime<1.8)exitTime+=dt
// Keep the street and its signs anchored while a boss closes the distance.
if(!inside&&!boss&&state==='run'){
 const spawn=score?260:194
  // Even an immediate ranged KO covers a full encounter on the route.
  const target=score+Math.max(0,Math.min(1,(spawn-x)/Math.max(64,spawn-range())))
  routeProgress+=Math.min(Math.max(0,target-routeProgress),dt*speed()*.62)
}
if(approach){advanceApproach(dt);return}
if(followOffset>0&&!boss?.blocked&&!guardHit?.blocked){
 // Hold the framing through contact, then settle as Jack recovers.
 followAge+=dt
 const next=followStart*(1-easeExit((followAge-.13)/.43))
 if(!boss&&!guardHit)scroll+=followOffset-next
 followOffset=next
}
if(fin>0){
let last=fin;fin=Math.max(0,fin-dt)
if(kind==='punch')stepPunch(last)
if(kind==='ACID'&&!fin)pools.push({x:victim+scroll,born:time-1.25})
if(kind==='VENOM'&&!fin)pools.push({x:victim+scroll,born:time,id:previous,palette:previousHair})
if(!fin){
 if(secondKO&&kind==='ACID')pools.push({x:secondKO.x+scroll,born:time-1.25})
 if(secondKO&&kind==='VENOM')pools.push({x:secondKO.x+scroll,born:time,id:secondKO.id,palette:secondKO.palette})
 secondKO=null;survivor=false
}
if(kind==='CLAW'&&last>.99&&fin<=.99){fin=.979;freeze=.048}

}
if(!fin&&fx<=0)secondKO=null
if(jabTime)advanceJab(dt)
const recovering=advancePowerDown(dt)
if(unstable)unstableRewards()
if(!recovering&&goonDown&&fin<=0&&fx<=0){nextGoon();return}
// At the Rampage speed cap, a new target can cross the screen in one
// laser cooldown. Keep it offstage through the brief beam or dash.
const rampageRecovery=rampage&&!boss&&fx>0&&(kind==='LASER'||kind==='SPEED')
let moving=fin<=0&&state==='run'&&pickup<=0&&!jabTarget,v=moving?(executiveFloor?goonPace():35*speed()):0
if(recovering){advanceParticles(dt,0);return}
if(pickup>0){
let last=pickup;pickup=Math.max(0,pickup-dt)
if(last>1.5&&pickup<=1.5)sound(470,1350,.37,'sine')
{
 if(last>.59&&pickup<=.59){
  power=drop
  if(!chairmanPractice)discoverPower(power)
  uses=powerAttacks(power);toastStart=time
  sound(140,45,.4,'sawtooth');sound(420,840,.35)
 }
 if(last>.46&&pickup<=.46)sound(630,1260,.25)
 if(last>.31&&pickup<=.31)sound(840,1100+rarity[drop]*240,.36)
 if(!pickup&&!chairmanPractice){
  if(firstDiscovery){sound(1047,1047,.52,'sine');sound(1568,2093,.45,'triangle')}
  teachPerk('power')
  if(perkCard==='power')return
 }
}
}
updateSpeedLines(dt)
if(guardHit){advanceGuard(dt);return}
if(boss){
 if(state==='run'){
  if(boss.phase==='walk'&&!guardUp()&&!jabTarget)heroStride=(heroStride+dt*7)%12
  advanceBoss(dt)
 }
 return
}
if(state==='run'&&(rampage?score%16===15:score===stageGoal())&&fin<=0&&pickup<=0&&fx<=0){
 meetBoss()
 return
}
if(moving&&!(training()&&x<=105)){
 if(tactic&&x<=(partner?204:240)){
  const tip=executiveFloor?'security':tactic==='shield'?'shieldTwice':tactic==='brace'?'guardStart':tactic
  if(!missLeft&&hunterGuard?.penalty)showHunterTip('blocked')
  else showHunterTip(tip)
 }
 const travel=rampageRecovery?0:hunterTravel(dt,v)
 if(!travel&&!rampageRecovery){advanceParticles(dt,0);return}
// Follow ground travel at walking speed, limiting cadence as encounters accelerate.
const prevFoot=Math.floor(heroStride/6)
heroStride=(heroStride+dt*Math.min(15,v*.61*6/14))%12
foeStride=(foeStride+dt*Math.min(16,7+v*.39*6/28))%12
if(Math.floor(heroStride/6)!==prevFoot)noiseBurst(380,140,.09,.1)
scroll+=dt*v*.61+(kind==='SPEED'&&fx>0?dt*490:0)
x-=travel
if(training())x=Math.max(105,x)
else if(x<=81)beginDefeat()}
advanceParticles(dt,v)
}
function advanceParticles(dt,v){
for(let a of parts){
 a.life-=dt
 if(a.spray){a.age+=dt;a.x-=v*.61*dt;continue}
 a.x+=(a.vx-v*.61)*dt;a.y+=a.vy*dt;a.vy+=460*dt
if(a.y>323){a.y=323;a.vy=0;a.vx=0}}
parts=parts.filter(a=>a.life>0)
}
function sprite(n,a,y,flip=false,scale=1,palette=previousHair,idle=null,wind=0,alarm=0,brace=0){
c.save();c.translate(a,y);c.scale(flip?-scale:scale,scale)
const img=flip?enemyFrame(n,palette,idle,wind,alarm,brace):outfit(n,'')
c.imageSmoothingEnabled=true;fighterRim(img,-40,-72)
c.drawImage(img,-40,-72,112,76);lightFighter(img,-40,-72);c.restore()}
function shadow(a){
 if(!inside){
  streetGlow(a-12,324,38,5,'#160d2c',.67)
  streetGlow(a,321,35,6,'#08051b',.92)
 }else if(!executiveFloor){
  streetGlow(a,321,34,6,'#071c38',.95)
  streetGlow(a,323,22,3,'#19395e',.78)
 }else for(let j=-3;j<=3;j++)rect(a-22+j*j,321+j,44-j*j*2,1,'#34576f88')
}
function bolt(a,y,col){for(let j=0;j<6;j++){rect(a-j*.7,y+j,6,1,col);rect(a+2-j*.9,y+j+5,5,1,col)}}
function revivalIcon(x,y,size){
 c.save();c.translate(x,y);c.scale(size,size)
 serumGlass(0,0,'#13d6d3')
 rect(-1,0,2,8,white);rect(-4,3,8,2,white)
 c.restore()
}
function checkpointPanel(){
 const active=revivals>0,accent=active?cyan:red
 const location=boss?boss.name.toUpperCase():executiveFloor?'EXECUTIVE FLOOR':inside?currentLab().name:streets[street].label
 rect(0,0,240,480,'#09091b80')
 rect(12,57,216,157,ink);rect(12,57,216,3,accent)
 hudLabel(active?(boss?'DEAD':'KNOCKED OUT!'):'GAME OVER',120,95,28,white,194)
 hudLabel(active?'S9 REVIVAL AVAILABLE':'SERUM DEPLETED',120,115,12,accent,192)
 for(let i=0;i<continueLimit;i++){
  c.save();if(i>=revivals)c.globalAlpha=.2
  revivalIcon(96+i*24,136,.85);c.restore()
 }
 label(active?'Checkpoint  /  '+location:'Back to the hospital.',120,166,11,white)
 rect(21,176,198,27,active?cyan:gold)
 hudLabel(active?'USE 1 VIAL  •  CONTINUE':'PRESS FOR NEW RUN',120,194,12,ink,186)
}
function revivalHud(){
 rect(10,440,49,23,ink)
 for(let i=0;i<continueLimit;i++){
  c.save();if(i>=revivals)c.globalAlpha=.19
  revivalIcon(19+i*15,451,.71);c.restore()
 }
}
function vial(){
let t=(1.75-pickup)/.6,fly=Math.max(0,(t-.57)/.43)
let a=victim+(114-victim)*Math.min(1,t*3)-61*fly*fly
let y=280-94*Math.sin(Math.min(1,t*2.4)*Math.PI/2)+101*fly*fly
c.save();c.translate(Math.round(a),Math.round(y))
c.globalAlpha=.18;disc(0,0,28,red);disc(0,0,21,gold);c.globalAlpha=1
for(let i=0;i<7;i++){
let angle=i*6.28/7+t*2,r=23+4*Math.sin(i+t*15),u=r*Math.cos(angle),v=r*Math.sin(angle)
rect(u-2,v,5,1,white);rect(u,v-2,1,5,gold)}
c.rotate(Math.min(1,t*2.5)*Math.PI*2-.22+fly*.55)
let s=1.5-.65*fly;c.scale(s,s)
rect(-5,-13,10,11,ink);rect(-8,-6,16,16,ink);rect(-6,10,12,2,ink)
rect(-3,-9,6,7,'#bfefff');rect(-6,-4,12,13,white);rect(-5,9,10,1,'#8bb7de')
rect(-5,-2,10,10,'#ab0932');rect(-5,-2,10,7,'#f71333');rect(-5,-2,10,1,'#ff8877')
rect(-4,-12,8,3,'#bd5c27');rect(-4,-12,8,1,gold);rect(-4,-6,8,1,white)
rect(-5,-3,2,7,white);rect(2,1,2,2,'#ff9587');rect(0,5,1,1,white)
c.restore()}
let toastStart=-10
const tierNames=['','COMMON','UNCOMMON','RARE','EPIC','LEGENDARY']
const tierColors=['','#fff4d9','#75f197','#59cfff','#dd91ff','#ffcc39']
function rarityToast(){
 const t=time-toastStart,rank=rarity[drop],accent=tierColors[rank]
 const fade=Math.min(1,t/.16,(1.8-t)/.25)
 c.save()
 c.globalAlpha=fade
 const unlock=perkCard==='power'||(pickup>0&&!learnedPerks.has('power')&&!rampage&&!chairmanPractice&&mode!=='offer')
 c.translate(120,unlock?96:Math.round(67-17*(1-fade)**2))
 if(unlock){
  rect(-90,-45,180,24,ink)
  hudLabel('NEW POWER UNLOCKED!',0,-28,14,gold,170)
 }
 rect(-90,-21,180,46,ink)
 rect(-88,-19,176,42,accent)
 rect(-87,-18,174,40,'#1c1935')
 rect(-86,-17,172,18,'#2b2546')
 hudLabel(names[drop]+(uses?(unlock?'   '+uses+' ATTACKS':'  ×'+uses):''),0,-4,12,white,164)
 hudLabel(tierNames[rank],-8,15,10,accent,74,'right')
 const reach=range(drop),level=reach===240?3:reach===196?2:1
 const rangeText=['','SHORT RANGE','MID RANGE','LONG RANGE'][level]
 const left=firstDiscovery?-90:-49
 rect(left,24,firstDiscovery?180:98,18,ink)
 for(let i=0;i<3;i++)rect(left+6+i*4,34-2*i,3,4+2*i,i<level?accent:'#514963')
 hudLabel(rangeText,left+56,36,10,white,72)
 if(firstDiscovery){
  rect(6,28,1,10,'#514963')
  hudLabel((unlock?'COLLECTED ':'NEW POWER! ')+knownPowers.size+'/'+rewards.length,48,36,9,gold,75)
  if(knownPowers.size===rewards.length){
   rect(-90,42,180,19,shiftColor)
   hudLabel('UNSTABLE MODE UNLOCKED',0,55,11,ink,171)
  }
 }
 for(let i=0;i<5;i++){
  let size=5.6+(i<rank?2*Math.max(0,1-Math.abs(t-.16-i*.06)*10):0)
  c.beginPath()
  for(let j=0;j<10;j++){
   let a=j*Math.PI/5-Math.PI/2,r=j%2?size*.5:size
   c.lineTo(6+14*i+r*Math.cos(a),11+r*Math.sin(a))
  }
  c.closePath();c.fillStyle=i<rank?accent:'#544e70';c.fill()
 }
 c.restore()
}
function unstableHud(){
 const age=time-shiftStart,col=colors[power],flash=Math.max(0,1-age/.55)
 if(flash&&(exitTime===null||exitTime>=1.8)){
  c.save()
  c.globalAlpha=flash
  for(let i=0;i<22;i++){
   const angle=i*2.4,r=20+(1-flash)*(27+i%4*8),dx=Math.cos(angle),dy=Math.sin(angle)
   line(50+r*dx,285+r*dy,50+(r+14*flash)*dx,285+(r+14*flash)*dy,i%3?col:white,2)
  }
  c.restore()
 }
 const expanded=age<1.45,y=expanded?63:49
 c.save()
 c.translate(120,y)
 if(expanded){
  c.transform(1,0,-.14,1,0,0)
  rect(-62,-19,124,19,shiftColor)
  hudLabel('UNSTABLE',0,-5,13,ink,105)
 }
 rect(-88,0,176,37,ink)
 rect(-88,0,3,37,col);rect(85,0,3,37,col)
 for(let i=0;i<3;i++){
  rect(-79+i*5,6,3,6,col)
  rect(66+i*5,25,3,6,shiftColor)
 }
 hudLabel(names[power],0,16,15+flash*3,col,126)
 hudLabel(range()===240?'LONG RANGE':range()===196?'MID RANGE':'SHORT RANGE',0,30,10,white,128)
 c.restore()
}
function surge(){
let t=1-pickup/.59,col=colors[power]
c.save()
c.globalAlpha=Math.min(1,pickup*6)
for(let j=0;j<21;j++){
let a=j*2.4,r=22+130*t*t+(j%4)*6
line(50+Math.cos(a)*r,287+Math.sin(a)*r,50+Math.cos(a)*(r+34),287+Math.sin(a)*(r+34),j%3?col:white,2)}
c.translate(120,166);c.transform(1,-.075,-.18,1,0,0)
let scale=Math.min(1,t*9)+.035*Math.sin(Math.min(1,t*5)*Math.PI)
c.scale(scale,scale)
rect(-107,-20,214,41,col);rect(-113,-17,226,35,ink)
rect(-45,-31,90,14,gold);hudLabel('POWER UP',0,-20,11,ink,82)
hudLabel(names[power],0,10,26,col,212)

c.restore()}
const mirror=document.createElement('canvas')
mirror.width=480;mirror.height=146
const reflection=mirror.getContext('2d')
const depthFade=reflection.createLinearGradient(0,0,0,146)
depthFade.addColorStop(0,'#0000');depthFade.addColorStop(.7,'#0009');depthFade.addColorStop(1,'#000')
function reflectFighters(){
 reflection.globalCompositeOperation='copy'
 reflection.drawImage(canvas,0,496,480,146,0,0,480,146)
 reflection.globalCompositeOperation='destination-in'
 reflection.fillStyle=depthFade;reflection.fillRect(0,0,480,146)
 c.save();c.translate(0,322);c.scale(1,-.65);c.globalAlpha=.36
 c.drawImage(mirror,0,-73,240,73)
 c.restore()
}
function arrivalScene(){
 const t=arrival
 if(t<3){
  headquarters(t)
  const u=Math.min(1,t/2.65),a=32+88*u
  c.save();c.translate(a,321-18*Math.max(0,(t-1.6)/1.05))
  const scale=1-.31*u
  c.scale(scale,scale);c.translate(-a,-321)
  c.globalAlpha=Math.min(1,Math.max(0,(2.8-t)*4))
  shadow(a);heroForm(walkStep(t*10),a);c.restore()
 }else{
  corridor();heroForm(walkStep(t*10),50);reflectFighters()
 }
 c.save();c.globalAlpha=t<3?Math.max(0,(t-2.56)/.44):Math.max(0,1-(t-3)/.8)
 rect(0,0,240,480,'#edffff');c.restore()
}
// OFFICE_SOURCE
function serumGlass(a,y,col,scale=1){
 c.save();c.translate(a,y);c.scale(scale,scale)
 aura(0,0,23,col)
 rect(-7,-12,14,25,ink);rect(-6,-11,12,23,white);rect(-5,-10,10,21,'#4d2245')
 rect(-5,-6,10,17,col);rect(-4,-6,8,1,white);rect(-4,-9,2,17,'#ffffff95')
 for(let j=0;j<3;j++){
  const rise=(time*6+j*5)%15
  rect(j,9-rise,1,1,'#fff6eaaa')
 }
 rect(-6,-16,12,6,ink);rect(-5,-15,10,3,'#c7c0ca');rect(-4,-15,3,3,white)
 c.restore()
}
function executiveReveal(){
 const choosing=state==='executive',t=officeTime,zoom=choosing?.75+.25*easeExit(t/2.8):1
 choice.hidden=!choosing||t<2.6
 if(choosing&&t<1.25){
  penthouse();shadow(50);heroForm(0,50)
  if(!unstable)serumGlass(123,310-24*Math.sin(Math.PI*t/1.25),'#fd1438',.75)
  hudLabel('“WAIT, MR. MERCER.”',120,124,16,white,211)
  c.save();c.globalAlpha=easeExit((t-.84)/.41);rect(0,0,240,480,ink);c.restore()
  return
 }
 penthouse()
 c.save();c.translate(120,284);c.scale(zoom,zoom);c.translate(-120,-284)
 // High-backed leather chair and pinstripe suit.
 shape(ink,57,254,57,143,72,120,168,120,183,143,183,254)
 shape('#e2a968',60,254,60,144,74,123,166,123,180,144,180,254)
 shape('#421e31',62,254,62,145,75,125,165,125,178,145,178,254)
 for(let j=0;j<6;j++)for(let i=0;i<5;i++){
  const a=80+i*20+(j%2)*10,y=148+j*15
  shape('#642938',a-10,y,a,y-14,a+9,y,a,y+12)
  shape('#311527',a-10,y,a,y+8,a+9,y,a,y+14)
  disc(a-10,y,2,'#301524');disc(a-10,y-1,1,'#be8154')
 }
 shape(ink,22,299,33,239,87,215,153,215,207,239,218,299)
 shape('#39334b',27,298,36,242,90,219,150,219,203,242,213,298)
 shape('#f7e4cb',86,219,120,209,154,219,120,298)
 shape('#b9989c',88,219,116,231,105,248,98,237,107,242,108,235)
 shape('#b9989c',152,219,124,231,135,248,142,237,133,242,132,235)
 shape('#851b38',108,239,132,239,125,252,133,292,107,292,115,252)
 shape('#da2841',110,240,128,240,117,245,116,250)
 shape('#ce2742',116,253,121,255,116,280,110,280)
 rect(112,266,16,3,'#edb24e');rect(113,266,9,1,white)
 for(let s of [-1,1]){
  c.save();c.translate(120,0);c.scale(s,1)
  shape('#161528',5,295,32,213,56,238,39,241,54,250)
  ribbon('#8c7080',1,33,217,52,237,37,240)
  ribbon('#d49875',1,59,234,80,243,89,265)
  shape('#524159',39,244,51,250,21,276,46,250)
  for(let j=0;j<4;j++)ribbon('#504761',1,61+j*6,243+j*2,57+j*6,290)
  c.restore()
 }
 insignia(161,247,.43,gold)
 // Silver swept-back hair, deep-set eyes, sharp cheekbones.
 shape(ink,77,173,72,152,91,130,136,125,161,139,163,170,155,203,134,232,106,232,83,206)
 shape('#aa5748',83,166,98,149,141,145,155,164,150,203,130,228,107,228,88,203)
 shape('#ea9467',84,165,99,151,129,150,119,173,125,195,112,199,109,209,120,212,113,225,90,201)
 shape('#ffe1b5',84,163,103,151,133,150,96,157,87,174)
 shape('#9291a6',82,182,76,153,66,145,90,146,75,137,116,138,140,128,135,135,159,140,156,179,144,154,97,156,87,164)
 shape(white,75,148,110,149,146,137,127,146,91,154)
 shape('#dbd7d8',78,137,116,139,108,134,135,131,120,138,130,138,109,145)
 shape('#56536c',74,150,90,155,84,163,82,175,80,157)
 shape('#656079',142,150,156,144,159,165,153,152,155,172)
 ribbon('#f1debc',1,145,141,154,143,158,155)
 ribbon('#b96452',1,98,162,116,166,138,162)
 ribbon('#944b46',1,104,167,118,169,132,166)
 shape('#7b3d42',148,185,131,193,139,197,141,206,146,196)
 shape('#ffd097',90,187,107,193,98,196,100,204)
 shape('#75353c',114,224,132,219,143,208,131,226,109,227)
 shape(ink,86,168,113,175,118,182,93,180,105,187,88,182)
 shape(ink,121,182,126,175,151,167,146,182,133,186,141,179)
 const blink=(t+.75)%4.1<.13
 for(const u of [102,135]){
  if(!blink){
   rect(u-5,178,10,3,white);rect(u-2,178,5,3,'#4f8e9e');rect(u,178,2,3,ink)
   rect(u-1,178,1,1,white)
  }
  ribbon('#853f40',1,u-7,185,u,188,u+6,186)
 }
 shape('#5c2934',119,179,126,197,113,197,120,193)
 ribbon(ink,2,104,209,111,206,130,207,136,205)
 ribbon('#6d3540',2,110,214,123,214)
 ribbon('#ffb779',1,108,211,119,210,129,211)
 shape('#f8ae75',117,182,118,194,112,196)
 shape('#804042',113,199,124,199,119,202)
 ribbon('#8d4842',1,110,197,104,202,102,210)
 ribbon('#6d3540',1,128,197,135,200,139,207)
 rect(0,284,240,48,'#1d1225');rect(0,284,240,4,'#dfa368')
 rect(59,278,122,23,ink);rect(61,280,118,19,'#dca55d')
 rect(62,281,116,1,'#ffecad');rect(62,297,116,2,'#946044')
 shape('#ffeaaa66',87,281,104,281,94,297,77,297)
 hudLabel('THE CHAIRMAN',120,294,12,ink,111)
 c.restore()
 rect(0,303,240,177,'#100d20')
 rect(0,303,240,2,gold)
 // Open attaché case and the CEO's pink vial.
 rect(11,250,62,32,ink);rect(14,253,56,25,'#706176')
 rect(32,245,21,6,ink);rect(35,247,15,3,'#b08b60')
 rect(16,255,52,12,'#332339')
 insignia(42,260,.42,'#c28d60')
 rect(8,270,68,15,ink);rect(9,283,66,2,'#aba3ae')
 for(let i=0;i<3;i++){
  rect(12+i*20,265,18,14,'#529876');rect(12+i*20,265,18,4,'#adf0a0')
  rect(18+i*20,265,5,14,'#ffe48f')
  for(let j=0;j<3;j++)rect(12+i*20,271+3*j,18,1,'#b4e799')
  rect(18+i*20,269,5,10,'#deb255')
  rect(16+i*20,281,5,4,'#ffc764')
 }
 if(!choosing&&outcome<2){
  const u=easeExit(t/.8)
  c.save();c.translate(80+43*u,395-134*u);c.rotate(-.24)
  rect(-13,-22,26,44,ink);rect(-11,-19,22,35,'#334061')
  if(t<1.4||!outcome)shape(white,-5,-10,6,-3,-5,4)
  else hudLabel('ERASED',0,0,6,red,21)
  c.restore()
 }
 streetGlow(183,278,35,12,'#ff2284',.45+.12*Math.sin(t*4))
 serumGlass(190,258,'#ff2693',1.42)
 rect(11,82,218,19,'#100d2080')
 hudLabel('CONRAD VOSS',120,96,19,white,207)
 if(choosing){
  rect(7,6,226,69,'#08091af2')
  rect(7,6,3,69,gold)
  hudLabel('VOSS',17,18,9,gold,33,'left')
  label('“You think I put a million dollars',53,18,9,white,'left')
  label('on your head because of a video?”',53,29,9,white,'left')
  hudLabel('JACK',17,43,9,cyan,33,'left')
  label('“Then why?”',53,43,9,white,'left')
  hudLabel('VOSS',17,57,9,gold,33,'left')
  label('“Because you’re the only one',53,57,9,white,'left')
  label('who changes back.”',53,68,9,white,'left')
  hudLabel('“$10 million and a cure for Candice.',120,325,11,white,218)
  hudLabel('Give me the footage. Let me live.”',120,343,11,white,216)
  if(unstable)hudLabel('UNSTABLE  /  REFUSE AND FIGHT',120,368,11,shiftColor,210)
  else{
   serumGlass(43,364,'#ff1933',.68)
   hudLabel('RED VIAL  •  EPIC OR LEGENDARY',132,368,11,gold,152)
  }
  c.save();c.globalAlpha=1-easeExit((t-1.25)/.65);rect(0,0,240,480,ink);c.restore()
 }else{
  const lines=[
   ['“We have a deal.”','Jack hands over his phone.'],
   ['“There’s just one problem, Jack.”','“This one’s for me.”'],
   ['“You should’ve left my family alone.”',unstable?'Jack clenches his fists.':'Jack reaches for the red vial.'],
   ['“Exactly as predicted.”','JACK MERCER  /  TRIAL COMPLETE']
  ][outcome]
  hudLabel(lines[0],120,348,12,white,213)
  if(t>1.28)hudLabel(lines[1],120,371,11,gold,213)
  if(outcome===3&&t>1.28)hudLabel('COMPATIBILITY  100%',120,399,12,cyan,187)
  c.save();c.globalAlpha=easeExit((t-3)/.4);rect(0,0,240,480,ink);c.restore()
 }
}
let officeTime=0
function officeScene(){
 const t=officeTime,open=easeExit((t-1)/1.42),walk=easeExit((t-.4)/2.6)
 corridor()
 const left=Math.round(255-192*easeExit(t/1.13))
 c.save();c.translate(left,0)
 rect(-8,132,148,161,'#0b1729');rect(-5,136,142,156,'#403858')
 rect(-3,138,138,152,'#14233c')
 rect(0,141,132,2,'#f3ca86')
 insignia(66,156,.72,gold)
 hudLabel(labFloor?'VOSS • OFFICE':'TISSUE ENG.',66,181,16,white,116)
 rect(6,187,120,103,'#b4875e')
 rect(9,190,114,100,'#201c34')
 c.save();c.beginPath();c.rect(11,192,110,98);c.clip()
 if(!labFloor){
  rect(10,192,112,98,'#1c1532');c.save();c.translate(16,198);c.scale(1.12,1.35);labTank(24,'#ff5674',false);labTank(65,'#bf83ff',true);c.restore()
 }else{
 wash(192,98,'#352352','#cf637d','#ffce88')
 disc(77,232,16,'#ffeab2')
 for(let i=0;i<12;i++){
  const h=18+(i*23)%36,u=10+i*10
  rect(u,280-h,10,h,'#3d2952')
  for(let j=0;j<h-3;j+=5)rect(u+2,281-h+j,4,1,'#ffc385')
 }
 for(let u of [34,64,94])rect(u,190,3,96,'#281c35')
 rect(10,277,115,14,'#773946');rect(10,277,115,2,'#ffd899')
 }
 for(let side of [-1,1]){
  const u=66+(side<0?-55:0)+side*55*open
  rect(u,192,55,98,'#232338');rect(u+3,195,49,91,'#393049')
  rect(u+7,195,1,91,'#71576a');rect(u+47,195,1,91,'#71576a')
  rect(u+(side<0?50:2),194,3,94,'#e9bd77')
 }
 c.restore()
 rect(8,289,116,3,'#ffdb8b')
 rect(-7,224,10,18,ink);rect(-5,227,6,8,t>.94?cyan:red)
 c.restore()
 c.save();c.translate(0,292);c.scale(1,-.59);c.globalAlpha=.44
 c.drawImage(canvas,2*(left-8),264,296,320,left-8,-160,148,160);c.restore()
 const px=50+45*walk
 shadow(px);heroForm(t>.5&&t<2.95?walkStep((t-.5)*10):0,px)
 reflectFighters()
 rect(25,36,190,51,ink)
 hudLabel('MORBIGEN   /   '+score+' LAB TECHS',120,54,11,gold,170)
 hudLabel(t<.94?'SCANNING':'ACCESS GRANTED',120,76,17,cyan,173)
 c.save();c.globalAlpha=easeExit((t-2.88)/.57);rect(0,0,240,480,ink);c.restore()
 btn.hidden=true
 fileButton.hidden=true;document.querySelector('#pause').hidden=true
}
// Shade the scenery at fighting height, before actors, effects and HUD.
const fightShade=c.createLinearGradient(0,142,0,356)
fightShade.addColorStop(0,'#10132c00')
fightShade.addColorStop(.53,'#10132c44')
fightShade.addColorStop(.76,'#10132c44')
fightShade.addColorStop(1,'#10132c00')
function draw(){
 const showCheckpoint=state==='dead'&&checkpointRun()
 if(checkpointAction.hidden===showCheckpoint){
  checkpointAction.hidden=!showCheckpoint
  if(showCheckpoint)checkpointAction.setAttribute('aria-label',revivals?'Use 1 vial to continue':'Press for new run')
 }
 sceneLights.length=0
 if(state==='ending')return
 if(state==='executive'||state==='decision'){executiveReveal();return}
 if(state==='office'){officeScene();return}
 if(crossing>0){drawCrossing();return}

 if(arrival){
  btn.hidden=true;fileButton.hidden=true
  arrivalScene()
  rect(205,10,26,25,ink)
  if(state==='paused'){oddsPanel();for(let j=0;j<6;j++)rect(214+j,17+j,1,12-j*2,white)}
  else for(let j of [213,220])rect(j,17,4,11,white)
  return
 }
let boxing=kind==='punch'&&fin>0,whiff=missTimer>0&&!held
let swingTime=boxing?strikeTime-fin:(.5-missTimer)*1.2
c.save()
if(finishing()&&(boss?.cryo||boss?.inferno))finishCamera(koTime)
if(freeze>0)c.translate(Math.round(Math.random()*5-2),Math.round(Math.random()*4-2))
if(executiveFloor||boss?.chair||boss?.goon)penthouse()
else if(inside)corridor()
else city()
rect(0,142,240,214,fightShade)
if(fin&&kind==='BOLT'){c.save();c.globalAlpha=.42*Math.min(1,fin*4,(1.25-fin)*10);rect(0,0,240,330,'#100732');c.restore()}
attackLighting()
if(pickup>0){c.save();c.globalAlpha=Math.min(.52,pickup*2,(1.75-pickup)*2);rect(0,0,240,330,ink);c.restore()}
let step=walkStep(heroStride),bob=0
let hit=fx>0||fin>.34&&kind==="BOLT",zip=hit&&kind==='SPEED',laser=hit&&kind==='LASER',px=zip||missedDash()?dashPosition(fx):50
let tiger=fin>0&&kind==='CLAW',phase=1.25-fin
if(tiger){
 px=rakeX(phase)
 if(phase>.12&&phase<.28){
  c.save()
  for(let i=3;i>0;i--){
   let at=Math.max(0,phase-i*.024)
   c.globalAlpha=.08*(4-i);sprite(150+Math.floor(at/.03),rakeX(at),321)
  }
  c.restore()
 }
}
if(boxing||whiff)px=punchPosition(swingTime,boxing)
pools=pools.filter(pool=>time-pool.born<3.8)
for(let pool of pools){
 if(pool.id!==undefined)venomShoes(pool.x-scroll,pool.id,pool.palette)
 else acidPool(pool.x-scroll,time-pool.born)
}
c.save();c.translate(followOffset,0)
let down=state==='defeat'||state==='dead'
if(down)defeatScene()
else if(boss)drawBossFight(step)
else{
const leaving=exitTime!==null&&exitTime<exitDuration&&!score&&!inside
if(!fin)shadow(x)
if(survivor&&boxing)drawSurvivor(swingTime)
if(!leaving)shadow(blockStumble?stumbleX():px)
if(jabTarget)staggeredEnemy()
else if(!fin&&!pickup&&!guardHit){
 const waiting=state==='ready'||(state==='paused'&&beforePause==='ready')||(training()&&x<=105)
 if(partner)drawPartner(x+pairGap,partner.id,partner.palette,walkStep(foeStride+5))
 if(waiting)drawHunter(0,Math.floor(time*24)*Math.PI/30)
 else drawHunter(walkStep(foeStride))
}
if(boxing)punchFlight(swingTime)
drawSpeedLines()
if(leaving){
 const door=46-Math.round(scroll*.78)
 const u=easeExit((exitTime-.26)/(exitDuration-.26)),size=.65+.35*u
 c.save()
 if(exitTime<.42){
  c.beginPath();c.rect(door-doorGap(),220,doorGap()*2,76);c.clip()
 }
 c.translate(door+(50-door)*u,289+32*u)
 c.scale(size,size);c.translate(-50,-321)
 c.globalAlpha=.73+.27*u
 shadow(50)
}
if(blockStumble)drawStumble()
else if(approach)drawApproach()
else if(downAge>=0)drawPowerDown()
else if(guardHit)drawGuardHit()
else if(jabTime&&jabTime<.34)drawJab()
else if(powerMiss())drawPowerMiss()
else if(boxing||whiff){
 const pose=Math.min(23,Math.floor(swingTime*40+.001))
 sprite(206+pose,px,321)
 const [dx,dy]=crossKnuckles[pose]
 serumFist(px+dx,249+dy,1)
}
else if(fin&&['SHADOW','VENOM','VOID'].includes(kind)){
 if(secondKO)drawDoubleHit(phase)
 drawFatality(phase)
}
else if(fin&&(kind==='BREATH'||kind==='MICRO'||kind==='SWARM'))heroForm(vomitPose(phase),px)
else if(fin&&(kind==='SPIKE'||kind==='METAL'))heroForm(0,px)
else heroForm(tiger?(phase<.60?150+Math.floor(phase/.03):12):fin&&kind==='ACID'?vomitPose(phase):laser?12:hit?14:fin||pickup?12:held?170+step:state==='run'||leaving?step:12,px+(hit&&!laser&&!zip&&!fin?13:0))
if(leaving)c.restore()
if(laser)eyeBeam(240,278,.24-fx)
if(boxing)punchFlash(swingTime)
else if(fin&&!['SHADOW','VENOM','VOID'].includes(kind)){
 if(secondKO)drawDoubleHit(phase)
 drawFatality(phase)
}
if((zip||laser)&&fx>0){
 if(secondKO)impactWave(secondKO.x,laser?273:282,colors[kind],.24-fx)
 impactWave(victim,laser?273:282,colors[kind],.24-fx)
 let t=(.24-fx)/.24
 for(let j=0;j<19;j++){
 let a=j*2.4,r=t*(20+j*2)
 ribbon(laser?'#ff6783':'#ffb38b',1,victim+Math.cos(a)*r,281+Math.sin(a)*r,victim+Math.cos(a)*(r+6),281+Math.sin(a)*(r+6))}
}
if(hit&&!fin&&kind!=='miss'){
for(let i=0;i<14;i++){let t=i*.45,r=(i%2?26:16)*fx/.24;line(victim,283,victim+Math.cos(t)*r,283+Math.sin(t)*r,laser?red:gold,3)}
disc(victim,283,Math.floor(12*fx/.24),white)}
for(let a of parts){
if(a.spray){drawBlood(a);continue}
let s=Math.round(a.s)
if(a.head){c.save();c.translate(a.x,a.y-7);c.rotate((2.8-a.life)*10);cropCell(enemyFrame(a.face,a.hair),36,0,86,62,-17,-15,34,31);rect(-5,9,11,3,'#af0b21');c.restore()}else if(a.chunk){rect(a.x-1,a.y-1,s+2,s+1,ink);rect(a.x,a.y,s,s-2,a.gore?'#76112a':'#586380');rect(a.x+1,a.y,s-2,2,a.gore?'#ff4351':cyan);rect(a.x+s-1,a.y+2,3,2,white)}
else if(a.gore&&a.y<323)line(a.x,a.y,a.x-a.vx*.045,a.y-a.vy*.045,a.color,s);else rect(a.x,a.y,a.y===323?s*2:s,a.y===323?2:s,a.color)}
}

c.restore()
if(inside||boss?.goon)reflectFighters()
if(pickup>1.15)vial()
else if(pickup>0&&pickup<=.59)surge()
c.restore()
const introducingBoss=state==='run'&&boss?.phase==='intro'&&boss.dialogue>0&&!pickup
if(state==='run'&&boss?.enter&&!pickup){
 if(introducingBoss)bossCaption()
 btn.classList.remove('in-range')
 btn.hidden=fileButton.hidden=true
 document.querySelector('#pause').hidden=false
 rect(206,10,25,25,ink)
 for(const i of [213,220])rect(i,17,4,11,white)
 return
}
if(introducingBoss)bossCaption()
else if(unstable&&state==='run'&&power)unstableHud()
else if(rampage&&state==='run'&&(!score||time-waveStart<1.3)&&!boss){
 rect(16,47,208,35,ink);rect(16,47,3,35,red)
 hudLabel('WAVE '+wave()+'   /   '+(inside?'MORBIGEN':'CLEVELAND'),120,62,13,gold,196)
 label('15 enemies, then a boss. One life.',120,76,10)
}else if(state==='run'&&time-toastStart<1.8)rarityToast()
else if(!rampage&&state==='run'&&boss?.chair&&boss.phase==='intro'){
 rect(14,47,212,36,ink)
 hudLabel('THE CHAIRMAN',120,62,13,'#ff90cc',195)
  hudLabel(outcome===1?names.punch+'  /  5 HITS':names[drop]+'  /  '+powerAttacks(drop)+' CHARGES',120,76,10,gold,194)
}
else if(state==='run'&&executiveFloor&&!score&&(!boss||boss.phase==='intro')){
 rect(16,47,208,35,ink)
 hudLabel('EXECUTIVE FLOOR',120,62,12,gold,190)
 label(goonCount+' guards. Green 1 hit • Orange 2.',120,75,9)
}
else if(state==='run'&&!executiveFloor&&!score&&!power&&!fin&&!pickup){
 rect(13,57,214,37,ink);rect(13,57,3,37,gold)
 label(inside?'Defeat '+labGoal+' Lab Techs.':street?'Clear the street. Face '+streets[street].name+'.':'Candice is fighting for her life.',120,71,10)
 hudLabel(inside?currentLab().name:'GET TO MORBIGEN HQ',120,87,12,gold,196)
}
else if(state==='run'&&pickup<=0){
 const p=fin?kind:visiblePower()||'punch'
 rect(37,58,166,21,ink)
 hudLabel(names[p]+(fin||!uses||p==='punch'?'':'  ×'+uses),120,72,12,colors[p]||serumBlue,156)
}
fileButton.hidden=state!=='ready'&&state!=='dead'
if(state==='ready'){
 c.save();c.translate(36,21);c.scale(.7,.7);logo();c.restore()
 rect(103,10,95,25,ink)
 hudLabel(unstable?'UNSTABLE':chairmanPractice?'PRACTICE':rampage?'RAMPAGE':'CLEVELAND, OH',150,26,10,unstable?shiftColor:rampage?red:white,87)
 if(unstable){
  rect(25,125,190,40,ink);rect(25,125,190,2,shiftColor)
  hudLabel('15 POWERS. ZERO CONTROL.',120,142,12,shiftColor,177)
  label('Power changes every 2–4 hits.',120,157,10)
 }
 if(chairmanPractice){
  rect(24,145,192,39,ink)
  hudLabel(outcome===2?'CHAIRMAN DOWN!':'THE CHAIRMAN',120,163,16,gold,180)
  label('Practice only. Progress won’t save.',120,177,9)
 }
 if(rampage){
  rect(28,330,184,18,ink)
  hudLabel('ONE LIFE   /   BEST '+best+' KOs',120,343,11,gold,176)
 }
 rect(205,10,26,25,ink)
}else if(rampage&&state!=='dead'){
 rect(9,10,189,25,ink);rect(9,10,3,25,red);rect(205,10,26,25,ink)
 hudLabel('WAVE '+wave(),18,26,11,gold,54,'left')
 hudLabel((score-(boxing&&swingTime<contact?1:0))+' KOs',103,26,12,white,57)
 hudLabel('BEST '+best,191,26,10,cyan,54,'right')
}else if(state!=='dead'){
const labHud=inside&&!executiveFloor
for(let [a,w] of [[9,labHud?77:130],[144,54],[205,26]]){rect(a,10,w,25,ink);rect(a+2,12,w-4,1,'#565072')}
const count=score-(boxing&&swingTime<contact?1:0)
if(boss?.chair){
 hudLabel('FINAL FIGHT',15,26,11,gold,77,'left')
 hudLabel('VOSS',134,27,12,'#ff90cc',36,'right')
}else{
 hudLabel(stageName(),labHud?14:15,26,10,gold,labHud?44:81,'left')
 hudLabel(count+'/'+stageGoal(),labHud?83:135,27,12,white,labHud?23:34,'right')
}
if(executiveFloor)hudLabel(boss?.chair?boss.hp+'/5 HP':boss?.goon?'2 HITS':'1 HIT',171,27,11,boss?.chair?gold:boss?.goon?boss.glow:'#97f863',46)
else{bolt(156,17,gold);hudLabel(speed().toFixed(1)+'×',178,27,12,white,39)}
if(labHud){
 rect(89,10,52,25,ink)
 hudLabel('FLOOR 0'+(labFloor+1),115,21,8,white,48)
 hudLabel(labFloor?'TISSUE':'CLINIC',115,31,10,cyan,45)
}
}
if(state==='paused'){for(let i=0;i<6;i++)rect(214+i,17+i,1,12-i*2,white)}
else if(state!=='dead')for(let i of [213,220])rect(i,17,4,11,white)
document.querySelector('#pause').hidden=state==='dead'
btn.hidden=state==='paused'
const locked=state==='run'&&!attackAvailable()
btn.classList.toggle('pressed',locked&&cool>rechargeDuration-.11)
btn.classList.toggle('recharging',locked)
btn.setAttribute('aria-disabled',String(locked))
btn.classList.toggle('vial',!!visiblePower())
btn.classList.toggle('discover',state==='run'&&perkCard==='power'&&!locked)
btn.classList.toggle('last',!unstable&&!!power&&uses===1)
const readyToHit=tapReady()
btn.classList.toggle('in-range',readyToHit)
const lesson=training()&&state==='run'&&!starting
const coaching=lesson||(state==='run'&&lessonSuccess>0)
const hint=lesson&&readyToHit?'TAP':''
if(cue.textContent!==hint)cue.textContent=hint
const skipping=state==='defeat'
const retryAction=checkpointRun()?(revivals?'Use one S9 Revival to continue from checkpoint':'New run from hospital'):'Retry'
const action=locked?'Recovering':readyToHit?'Tap to attack':(skipping?'Skip animation':state==='dead'?retryAction:state==='ready'?'Press to start':'Tap to attack')
if(btn.getAttribute('aria-label')!==action)btn.setAttribute('aria-label',action)
if(state==='paused'){oddsPanel();return}
if(!rampage&&!chairmanPractice&&state==='run'){
 if(checkpointRun())revivalHud()
 if(!inside&&!boss&&!pickup&&!fin&&!unstable&&time-toastStart>2.8&&!perkCard)streetTag()
}
if(state==='dead'&&rampage){
 rect(0,0,240,480,'#10091666');rect(14,58,212,130,ink);rect(14,58,212,3,red)
 hudLabel('RAMPAGE OVER',120,89,21,red,192)
 hudLabel(score+' KOs',120,121,26,white,193)
 hudLabel('WAVE '+wave()+'    /    BEST '+best,120,143,12,gold,193)
 hudLabel('PRESS TO RETRY',120,171,12,cyan,192)
}else if(state==='dead'&&checkpointRun()){
 checkpointPanel()
}else if(state==='dead'&&boss){
 rect(0,0,240,480,'#12041466');rect(15,48,210,115,ink)
 rect(15,48,210,3,red)
 hudLabel('DEAD',120,91,37,red,184)
 hudLabel(boss.name.toUpperCase(),120,111,14,white,182)
 hudLabel(stageName()+'  '+score+'/'+stageGoal(),120,129,11,boss.glow,187)
 hudLabel('PRESS TO RETRY THIS FIGHT',120,151,11,gold,192)
}
if(state==='ready'){
 c.save()
 c.shadowColor='#008bff'
 c.shadowBlur=12+6*Math.sin(time*3)
 hudLabel('PRESS TO START',120,366,17,'#62deff',195)
 c.shadowColor='#41eaff';c.shadowBlur=4
 hudLabel('PRESS TO START',120,366,17,'#efffff',195)
 c.restore()
}else if(skipping){
 rect(66,366,108,17,ink)
 hudLabel('PRESS TO SKIP',120,378,10,gold,99)
}
if(!coaching&&!missLeft)drawHunterTip()
if(state==='run'&&boss&&guardUp()&&!missLeft&&!perkCard&&!learnedPerks.has('bossCadence2')){
 rect(16,340,208,23,ink)
 hudLabel('Wait for white + chime. Ignore fakes.',120,355,10,cyan,194)
}
if(coaching)drawCoach(readyToHit)
else if(perkCard&&state==='run'&&!missLeft)drawPerkCard()
else if(!readyToHit&&missLeft>0&&(state==='run'||state==='defeat')){
 c.save();c.globalAlpha=Math.min(1,missLeft*5)
 const y=337+Math.round(4*Math.max(0,missLeft*8-5.4))
 rect(62,y,116,21,ink)
 hudLabel(missText,120,y+15,13,gold,108)
 c.restore()
}
drawChargeMeters()
}
let prev=0
function frame(t){if(powerFile.open){prev=t;requestAnimationFrame(frame);return}update(Math.min(.05,(t-prev)/1000));prev=t;syncAmbience();draw();requestAnimationFrame(frame)}
if(chairmanPractice){
 inside=executiveFloor=true;score=goonCount;exitTime=null
 enemy=0;hair=pickHair(enemy)
}else if(mode==='offer'){
 inside=executiveFloor=true;score=goonCount;exitTime=null
 showOffer()
}
// COLLECTION_SOURCE
typeReady.then(()=>{
 prepareCollection();draw()
 bar.value=100;loading.hidden=true
 document.querySelector('main').inert=false
 requestAnimationFrame(frame)
}).catch(error=>{
 console.error(error)
 loading.querySelector('label').textContent='COULD NOT LOAD GAME'
 loading.querySelector('a').hidden=false
})
</script></body></html>




















