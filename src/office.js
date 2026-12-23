// Lake Erie at dusk, behind the executive floor's west windows.
function officeView(){
 wash(72,171,'#29204e','#8c4071','#fc7766','#ffc775')
 const sun=88-scroll*.009
 streetGlow(sun,165,96,89,'#ff9037',.82)
 disc(Math.round(sun),165,24,'#fff1ac')
 for(let i=0;i<5;i++)rect(sun-25,168+i*5,52,1+i*.5,'#ff935c')
 for(let i=0;i<36;i++){
  const a=(grit[i]*360+time*(1+i%3))%360-65,y=96+grit[i+75]*88
  rect(a,y,10+grit[i+36]*44,1+i%3,'#ffaea557')
  rect(a+8,y+3,15,1,'#ffd1806b')
 }
 wash(199,82,'#e68277','#763b61','#331d49')
 for(let j=0;j<40;j++)rect(sun+Math.sin(j*52+time*.6)*(8+j*.52)-6,199+j*.79,4+j%12,1,'#ffd98488')
 for(const row of [0,1])tiles(row?26:14,row?.073:.028,(a,i)=>{
  const n=(i+512)%512,h=grit[n]*(row?65:29),y=(row?259:238)-h
  const w=row?25:13,wall=row?'#2a1e40':'#874063'
  rect(a,y,w,280-y,wall);rect(a+2,y-4,w-7,5,wall)
  rect(a,y,4,280-y,row?'#472647':'#ad5260')
  rect(a,y,w,1,'#ffac6e')
  if(row&&i%3===1){
   rect(a+12,y-26,1,26,wall)
   rect(a+12,y-26,2,2,Math.sin(time*4)>0?'#ffded6':red)
  }
  for(let k=0;k<10&&y+k*6<275;k++)for(let j=0;j<(row?4:2);j++){
   const lit=grit[(n*11+j*7+13*k)%512]
   if(lit>.35)rect(a+3+j*5,y+3+k*6,3,2,lit>.8?'#ffc174':'#d77b7a88')
  }
 })
 // Terminal Tower's stepped crown and illuminated cupola.
 tiles(292,.049,(u)=>{
  const a=u+157
  rect(a,111,1,33,ink);rect(a,111,2,2,'#ff6b55')
  shape('#352342',a-6,147,a,126,a+6,147)
  for(const [y,w,h] of [[143,5,12],[155,8,15],[170,11,51],[221,16,50]]){
   rect(a-w,y,w*2,h,'#38243e');rect(a-w,y,3,h,'#925161')
   rect(a-w-1,y,w*2+2,2,'#ffb270')
   for(let k=3;k<2*w-1;k+=4)rect(a-w+k,y+4,2,h-6,y<170?'#ffda82':'#895170')
   for(let j=10;j<h;j+=7)rect(a-w,y+j,w*2,2,'#402543')
  }
  streetGlow(a,151,20,21,'#ffb05c',.38)
 })
 wash(211,73,'#30132a00','#1c142eeb')
 const flight=(time*27+scroll*.026)%534
 if(flight<314){
  c.save();c.translate(276-flight,137+Math.sin(time*.8)*6)
  const dark='#221934'
  shape(dark,-16,2,-10,-4,2,-5,8,-1,23,-3,26,-9,29,-9,27,0,9,3,2,7,-12,7)
  shape('#e39581',-14,2,-9,-3,-5,-3,-7,2)
  rect(-4,-3,5,5,'#935374');rect(-2,-8,2,5,dark)
  const blade=20*Math.cos(time*39)
  rect(-2-Math.abs(blade),-8,2*Math.abs(blade)+1,1,dark)
  rect(-21,-8,40,1,'#29193262')
  for(const a of [-8,2])rect(a,6,2,4,dark)
  rect(-13,9,20,1,dark)
  if(Math.sin(time*6)>.2){
   rect(25,-8,2,2,'#ff4854');streetGlow(26,-7,8,8,'#ff3857',.85)
  }
  shape('#ffe2a522',-14,5,-11,6,-30,88,-63,88)
  rect(-14,5,3,2,white)
  c.restore()
 }
}
function officePier(a){
 sceneLights.push([a,'#ffb458',78,.43])
 rect(a-15,76,30,215,ink)
 for(let i=-13;i<=13;i++)rect(a+i,82,1,202,['#432032','#562938','#382032','#43202b'][Math.abs(i)%4])
 for(const s of [-1,1]){
  rect(a+s*12,82,1,204,'#de9457')
  rect(a+s*9,82,1,204,'#995236')
  shape('#ffad4c32',a-3,152,a+3,152,a+9,152+s*54,a-9,152+s*54)
 }
 rect(a-6,127,13,49,ink);rect(a-5,128,11,47,'#b97545')
 for(let j=-1;j<=1;j++){
  const h=19-Math.abs(j)*6
  rect(a+j*4-1,151-h,3,h*2,'#fff3be')
 }
 streetGlow(a,151,25,52,'#ffb342',.53)
 insignia(a,211,.53,'#df995c')
 for(const y of [84,90,272,282])rect(a-15,y,30,2,'#c98d59')
}
function officeBar(a){
 sceneLights.push([a+53,'#ffbb72',65,.4])
 rect(a,256,68,34,ink);rect(a+2,260,64,25,'#5a2d3b')
 for(let i=0;i<3;i++){
  const left=a+3+i*21
  rect(left,261,20,23,'#311c2e');rect(left+6,265,8,1,'#d59352')
  rect(left+1,262,1,21,'#774047')
 }
 rect(a-2,256,72,2,'#df9962')
 // Cut crystal decanter, tumblers and a shaded brass lamp.
 for(const j of [0,1,2]){
  const x=a+6+j*10,h=j?8:15
  rect(x,256-h,8,h,'#e4deff87');rect(x+1,251,6,4,'#ae5424')
  rect(x+1,257-h,1,h-2,'#ffe6b8')
 }
 rect(a+8,236,4,6,'#fff1c6');rect(a+7,235,6,3,'#ca9164')
 rect(a+52,225,2,31,'#c78956');rect(a+46,254,14,2,'#ffc984')
 shape('#441b2f',a+37,237,a+44,220,a+62,220,a+69,237)
 rect(a+37,236,32,2,'#ffd380')
 streetGlow(a+53,241,28,24,'#ffac47',.54)
}
function officePalm(a){
 for(let i=-4;i<=4;i++){
  const x=a+i*6,y=218+Math.abs(i)*7+grit[i+10]*8
  shape('#18323d',a-2,271,x-3,y+11,x,y,x+4,y+14,a+1,271)
  shape('#356054',a,262,x,y,x+4,y+12)
  ribbon('#aa9662',.7,a,268,x,y+3)
 }
 shape(ink,a-15,261,a+15,261,a+10,291,a-10,291)
 shape('#724248',a-12,263,a+12,263,a+8,288,a-8,288)
 rect(a-14,262,28,3,'#dda364');rect(a-9,285,18,2,'#dda364')
 shape('#ae6d53',a-10,265,a-5,265,a-3,284,a-7,284)
}
function penthouse(){
 officeView()
 if(boss?.chair&&finishing()&&koTime>=2.02)brokenWindow(koTime-2.02)
 const fixed=boss?.chair||state==='executive'||state==='decision'
 const rate=fixed?0:.57
 tiles(88,rate,(u,i)=>{
  // Leave a clear pane for the Chairman's window finisher.
  const a=u+(fixed?-2:17)
  rect(a,78,6,211,ink);rect(a+1,82,1,201,'#c7896a')
  shape('#ffdad415',a+6,84,a+46,84,a+6,180)
  shape('#ffeded12',a+51,84,a+58,84,a+6,209,a+6,192)
  if(i%3===0)officePier(a+3)
 })
 wash(0,78,'#170f22','#452331','#201528')
 tiles(24,rate,u=>{rect(u,43,18,26,'#2c1929');rect(u+1,44,1,24,'#69333a')})
 for(const y of [40,44,69,75,279,287,291]){
  rect(0,y,240,4,ink);rect(0,y,240,1,'#dd9b62')
 }
 rect(0,76,240,2,'#ffe2a5')
 wash(77,21,'#ffb55155','#ff982900')
 tiles(528,rate,u=>{
  officeBar(u+(fixed?96:118))
  officePalm(u+341)
  officePalm(u+483)
 })
 wash(293,187,'#634055','#25172e','#100d20')
 c.save();c.translate(0,293);c.scale(1,-.59);c.globalAlpha=.36
 c.drawImage(canvas,0,0,480,586,0,-293,240,293);c.restore()
 tiles(64,.75,u=>{
  line(u,293,u+(u-120)*1.1,397,'#ebb77a66')
  shape('#ffffff10',u,306,u+11,309,u+20,308,u+33,315,u+20,310,u+11,311)
 })
 for(const y of [295,302,337,341,372])rect(0,y,240,1,'#ffbd7999')
 tiles(28,.75,u=>shape('#e9a868',u,339,u+5,337,u+10,339,u+5,341))
 wash(345,135,'#150d2300','#0d0a21','#0b0816')
}
