// Keep wall wear and wet pavement anchored to their respective parallax layers.
const grit=Array.from({length:512},(_,i)=>Math.abs(Math.sin(i*26.36+77.2)*4721)%1)
const halos=new Map()
function streetGlow(x,y,w,h,color,strength){
 if(x+w<0||x-w>240)return
 let stamp=halos.get(color)
 if(!stamp){
  stamp=document.createElement('canvas');stamp.width=stamp.height=128
  const g=stamp.getContext('2d'),fill=g.createRadialGradient(64,64,0,64,64,64)
  fill.addColorStop(0,color);fill.addColorStop(1,color+'00')
  g.fillStyle=fill;g.fillRect(0,0,128,128);halos.set(color,stamp)
 }
 const alpha=c.globalAlpha
 c.globalAlpha=alpha*strength
 c.drawImage(stamp,x-w,y-h,2*w,2*h)
 c.globalAlpha=alpha
}
function eveningSky(){
 streetGlow(139,134,84,60,'#ffb447',.76)
 disc(139,134,30,'#fff5b1')
 for(let k=0;k<6;k++)rect(107,135+4*k,63,.5+k*.36,'#ff9f6a')
 for(let i=0;i<28;i++){
  const xx=(grit[i]*320+time*1.3)%320-40
  rect(xx,99+grit[i+56]*39,8+grit[i+48]*37,.6+i%3*.45,'#ffd6914b')
 }
 for(let i=0;i<5;i++){
  const bx=(time*7+88)%340-34+i*9,by=120-i*2+Math.sin(i*7+time*.45)*4
  const dy=2*Math.sin(time*7+i)
  line(bx-2,by-dy,bx,by,'#50294a');line(bx,by,bx+2,by-dy*.7,'#50294a')
 }
}
function neonLetters(name,x,y,size,color,width){
 c.save()
 const flicker=(time+name.length*1.73)%7
 if(flicker<.07||flicker>.14&&flicker<.24)c.globalAlpha=.32
 c.shadowColor=color;c.shadowBlur=8
 hudLabel(name,x,y,size,color,width)
 c.shadowBlur=0;c.globalAlpha*=.42;hudLabel(name,x,y,size,'#fff2df',width)
 c.restore()
}
const wetStrip=document.createElement('canvas')
wetStrip.width=480;wetStrip.height=180
const wetCtx=wetStrip.getContext('2d')
function wetReflection(y,height){
 // Copy only the strip above the sidewalk, before drawing any fighters.
 wetCtx.drawImage(canvas,0,y*2-180,480,180,0,0,480,180)
 c.save()
 for(let i=0;i<height;i++){
  c.globalAlpha=.12+grit[i]*.27
  c.drawImage(wetStrip,0,176-i*3.45,480,4,Math.sin(i*4+time)*1.8,y+i,240,1)
 }
 c.restore()
}
function shopWeather(a,roof,y,i){
 for(let j=0;j<55;j++){
  const k=j+blockIndex(i)*7
  rect(a+grit[k]*147,roof+4+grit[k+221]*(y-roof-6),1+grit[k+240]*3,1,j%3?'#130c2a35':'#ffd0a02c')
 }
 for(let v=roof+6,j=0;v<y-2;v+=4,j++){
  for(let u of [3,37,71,105,139]){
   rect(a+u,v,8,1,'#160e266e');rect(a+u+(j%2?3:7),v,1,3,'#180e2750')
   rect(a+u,v+1,6,1,'#ff976737')
  }
 }
 if(y-roof>30)for(let j=0;j<4;j++){
  const u=a+12+j*34
  rect(u,roof+10,22,3,'#180f2780')
  for(let k=0;k<4;k++)rect(u,roof+11+2*k,21,1,'#1d172941')
 }
 rect(a,y-3,151,3,'#110d24');rect(a+1,y-3,149,1,'#ff966a')
}
function streetPosters(i){
 if(i%3===0&&![0,5,11,17,21].includes(blockIndex(i))){
  rect(147,218,5,74,'#110f24');rect(147,218,1,74,'#965777')
  for(let v=225;v<292;v+=20)rect(146,v,7,2,'#54324c')
  for(const [dx,dy,rot,col] of [[141,253,-.12,'#cbb7a2'],[143,261,.14,'#ffb057']]){
   c.save();c.translate(dx,dy);c.rotate(rot);rect(0,0,9,15,col)
   rect(1,1,7,2,ink);disc(5,7,3,ink);rect(1,11,7,1,ink);rect(2,13,5,1,ink);c.restore()
  }
 }
}
const duskShade=c.createLinearGradient(0,85,0,343)
for(const [at,color] of [[0,'#31145100'],[.25,'#ff655008'],[.48,'#2313341c'],[.78,'#110d2570'],[1,'#16173fb0']])duskShade.addColorStop(at,color)
function streetLife(){
 // Scurry along the storefronts, behind the fighters' walking lane.
 tiles(488,1,a=>{
  const distance=a+197
  if(distance< -24||distance>265)return
  const dash=Math.max(0,Math.min(1,(145-distance)/105))
  const step=Math.sin(time*(dash?32:5))
  const x=distance-85*dash*dash,y=299-3*dash
  c.save();c.translate(x,y)
  blob(0,0,10,1.5,'#21132a88')
  ribbon('#462535',1,5,-3,11,-1,16,-2+step,19,-1)
  c.translate(0,dash?-Math.abs(step):0)
  shape(ink,-10,-2,-6,-6,0,-8,6,-7,9,-3,5,0,-5,0)
  blob(1,-4,6,3,'#503949')
  shape('#987069',-8,-3,-5,-6,3,-7,6,-5,-1,-5,-4,-3)
  disc(-3,-6,2,ink);disc(-3,-6,1,'#ce8376')
  rect(-7,-4,1,1,'#ffce7c')
  rect(-5-step*2,-1,3,2,ink);rect(3+step*2,-1,3,2,ink)
  c.restore()
 })
 const wind=time*3.2+scroll*.035
 const px=271-(time*38+scroll*.57)%480
 if(px< -20||px>260)return
 c.save();c.translate(px,338-12*Math.sin(wind)**2);c.rotate(.39*Math.cos(wind))
 c.scale(1,.72+.28*Math.cos(wind*2))
 shape('#947885',-9,-3,1,-4,9,-2,6,5,-7,4)
 shape('#e1c7b5',-9,-4,0,-5,-1,3,-8,4)
 shape('#bcaaa3',0,-5,8,-2,6,5,-1,3)
 rect(-7,-3,6,2,'#643746');rect(-6,0,4,2,'#95757a')
 for(let j=0;j<3;j++)rect(1,j*2-2,5,1,'#70616b')
 c.restore()
}
function streetLighting(){
 rect(0,85,240,258,duskShade)
 const lights=[]
 tiles(153,.78,(a,i)=>{
  if(a+153<0||a>=240)return
  const hospitalBlock=i===0&&exitTime!==null&&(!rampage||wave()===1)
  const key=address(i),shop=localShops[key]
  if(hospitalBlock){
   streetGlow(a+77,210,72,21,'#ff334e',.3)
   lights.push([a+37,'#29dbff'],[a+109,'#ff3456'])
  }else if(shop||typeof key==='number'){
   const style=shop?shop[3]:key,y=shops[style][3],w=shop?153-shop[4]:153
   const hue=shop?shop[2]:style===3?'#ff338a':style===7?'#21fcff':shops[style][2]
   c.save();c.translate(a,0);c.scale(w/153,1)
   streetPosters(i)
   rect(4,y+23,144,1,hue)
   for(const u of [8,89]){
    streetGlow(u+27,261,32,25,hue,.16)
    for(let k=0;k<6;k++)rect(u+2+k*8,y+35,1,12+grit[k]*17,'#ffeeb31a')
    rect(u,282,54,1,hue+'8a')
   }
   rect(2,288,148,1,hue+'8c')
   c.restore()
   streetGlow(a+w*.5,y+13,w*.6,25,hue,.24)
   lights.push([a+w*.22,hue],[a+w*.78,hue])
   if(w<153)lights.push([a+147,'#ff993b'])
  }else{
   const color=key==='cinema'||key==='plaza'?'#ff506b':key==='hotel'?'#ff83b9':
    key==='powerhouse'?'#ff6561':key==='freight'?'#ffa447':key==='warehouse'?'#82eaff':
    key==='court'||key==='house'||key==='porch'?'#ffba61':'#669eff'
   streetGlow(a+76,232,80,45,color,.14)
   lights.push([a+46,color],[a+115,color])
  }
 })
 tiles(306,.78,(a,i)=>{
  const lamp=a+136
  if(lamp< -45||lamp>285||i===0&&exitTime!==null)return
  const key=address(i*2)
  if(key==='court'||key==='bridge'||key==='pier'||key==='underpass'||localShops[key]?.[4]>14)return
  rect(lamp-2,232,4,9,ink);rect(lamp-6,237,12,4,ink)
  rect(lamp-4,240,8,2,'#ffefb0')
  streetGlow(lamp,244,23,22,'#ffac4a',.65)
  shape('#ffd89122',lamp-4,242,lamp+4,242,lamp+39,303,lamp-39,303)
  streetGlow(lamp,303,50,18,'#ffb24c',.5)
  sceneLights.push([lamp,'#ffbb60',50,.55])
 })
 wetReflection(294,48)
 for(const [x,color] of lights){
  if(x< -36||x>276)continue
  sceneLights.push([x,color,48,.37])
  streetGlow(x,296,43,10,color,.24)
  streetGlow(x,320,38,27,color,.24)
  const shine=color+'52'
  for(let k=0;k<55;k++){
   rect(x+grit[k+5]*43-26,296+grit[k+14]*45,grit[k+88]*13+.5,1,k%4?shine:'#ffedc875')
  }
 }
 tiles(61,1,(a,i)=>{
  if(a< -62||a>240)return
  for(let k=0;k<34;k++)rect(a+grit[k]*60,295+grit[k+11]*46,2,1,k%2?'#05092183':'#ffd6c548')
  if(i%3===1)for(let k=0;k<13;k++){
   const u=(time*.48+k/13)%1
   streetGlow(a+20+u*14+Math.sin(time*3+u*7)*5,332-u*50,5+u*11,6+u*10,'#bed7ff',.16*(1-u))
  }
 })
 streetLife()
}
