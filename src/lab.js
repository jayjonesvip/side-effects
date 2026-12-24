// Each room owns a window, a numbered airlock and the lights reflected below it.
const labRooms=[
 ['SERUM-9','#39e7ff'],['RESEARCH','#65ffd1'],['COLD STORAGE','#ffa056'],
 ['DIAGNOSTICS','#6acbff'],['SUBJECT 04','#d492ff'],['QUARANTINE','#ff5764'],
 ['RECOVERY','#57ffe6'],['IMAGING','#6cdcff'],['CONTAINMENT','#ff4158']

]
const containment=()=>!rampage&&labFloor===1
function bayRoom(i){
 const slot=(i%6+6)%6
 return rampage?slot:(labFloor?[8,4,5,8,0,4]:[6,3,7,1,6,2])[slot]
}
function treatmentRoom(scan){
 rect(0,5,90,54,'#427b92')
 for(let j=0;j<10;j++)rect(j*10,5,2,53,'#699bad')
 if(scan){
  for(const [r,color] of [[26,labSteel],[24,labIce],[19,'#8caec9'],[16,cyan],[14,labDark]])disc(61,33,r,color)
  rect(46,31,30,1,'#ff5d69')
 }else{
  ribbon(labIce,2,70,57,70,10,82,10)
  rect(76,11,7,13,labIce);rect(77,15,5,8,'#fd4163')
  ribbon('#dbfaff',1,79,24,79,34,72,38,49,39)
  labStatus(55,12,'#7affee')
 }
 labMonitor(6,11,26,15,'#6affbc')
 for(const x of [20,54]){
  rect(x,46,4,13,labSteel);disc(x+2,59,4,labDark);disc(x+2,59,2,labIce)
 }
 rect(8,43,60,6,labDark);rect(10,44,56,2,labIce)
 shape(labIce,10,42,11,35,25,32,33,42)
 blob(22,34,6,5,'#c88470');blob(19,33,4,5,labDark)
 shape('#8bedee',21,39,33,32,43,34,65,39,66,44,26,44)
 shape('#41aab9',28,43,36,35,34,41,54,39,62,44)
 ribbon(labIce,2,26,44,26,39,56,39,56,44)
}
const labSteel='#345273',labDark='#0a1a31',labIce='#ddfcff'
function labStatus(x,y,color,w=8){
 rect(x-1,y-1,w+2,4,labDark);rect(x,y,w,2,color)
 streetGlow(x+w/2,y+1,w+6,7,color,.48)
}
function labMonitor(x,y,w,h,color){
 rect(x-2,y-2,w+4,h+4,labSteel);rect(x-1,y-1,w+2,h+2,labDark)
 for(let j=2;j<h;j+=4)rect(x,y+j,w,1,'#143952')
 rect(x+1,y+1,w*.5,1,color);rect(x+w-4,y+1,3,1,'#ffffff')
 const scan=(time*15)%w
 for(let j=0;j<w;j++){
  const n=(j+Math.floor(time*10))%16
  const rise=n===6?-4:n===7?3:n===9?-1:0
  rect(x+j,y+h*.54+rise,1,n===6?5:n===7?4:1,color)
 }
 rect(x+scan,y+2,1,h-3,'#efffff59')
 for(let j=0;j<3;j++)rect(x+j*4,y+h-2,3,1,j===0?'#ff5874':color)
}
function labSpecimen(x,y,col,rock){
 const dark='#0c2139',edge=rock?'#885fb3':'#38799a'
 c.save();c.translate(x,y+1.4*Math.sin(time*2))
 // A breathing mask and two leads hold the subject in suspension.
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  ribbon(dark,1,2,-8,8,-13,10,-22)
  ribbon(dark,3.6,2,6,4,12,3,18,5,19)
  ribbon(edge,1,3,6,5,12,4,17)
  ribbon(dark,rock?6:4,4,-4,8,0,9,6,11,8)
  ribbon(edge,1,5,-5,9,-1,10,5)
  if(rock)shape(edge,4,-7,9,-11,9,-7,13,-6,11,-2,7,-3)
  c.restore()
 }
 shape(dark,-7,-5,-3,-8,3,-8,7,-5,4,4,5,7,0,9,-5,7,-4,4)
 shape(edge,-6,-5,-1,-6,-1,-2,-5,-3)
 shape(edge,1,-6,6,-5,5,-3,1,-2)
 disc(0,-11,4,dark);rect(-3,-10,6,3,labSteel)
 rect(-2,-12,4,1,col);rect(-2,3,4,1,edge)
 c.restore()
}
function labTank(x,col,rock,empty=false){
 for(let j=-1;j<=1;j++)rect(x+j*10,0,3,67,labSteel)
 rect(x-18,7,36,58,labDark)
 rect(x-16,10,32,51,col+'8e')
 streetGlow(x,35,20,33,col,.68)
 if(empty){
  // Open restraint jaws face the vacant center of the tank.
  for(const side of [-1,1])for(const y of [26,47]){
   c.save();c.translate(x,y);c.scale(side,1)
   rect(9,-2,5,4,labDark);rect(10,-1,4,1,labSteel)
   for(const d of [-1,1]){
    line(10,0,7,d*4,labDark,3);line(7,d*4,4,d*4,labDark,3)
    line(10,0,7,d*4,labIce);line(7,d*4,4,d*4,labIce)
   }
   rect(10,0,2,1,'#ff694a');c.restore()
  }
 }else labSpecimen(x,34,col,rock)
 for(let b=0;b<16;b++){
  const by=58-(time*(7+b%4)+b*17)%46
  rect(x-13+b*11%27,by,1,b%4?1:2,'#edffffab')
 }
 rect(x-15,12,2,47,'#edffffbd');rect(x+14,12,1,47,labIce)
 for(const y of [5,59]){
  rect(x-20,y,40,6,labDark);rect(x-18,y+1,36,2,labSteel)
  labStatus(x-16,y+3,col,32)
 }
}
function labResearcher(x,y,flip,walking=false){
 c.save();c.translate(x,y);c.scale(flip,1)
 const bob=Math.sin(time*2+x)
 if(walking){
  const stride=Math.sin(time*8)
  for(const side of [-1,1]){
   const foot=side*(3+stride*6),lift=Math.max(0,side*Math.cos(time*8))*3
   ribbon(labDark,4,side*3,21,foot*.55+2,31-lift,foot,40-lift)
   rect(foot-2,39-lift,7,3,labDark)
  }
  c.translate(0,-Math.abs(stride))
 }
 disc(0,bob,5,'#152237');rect(-3,bob,8,6,'#da957c')
 rect(0,1+bob,6,2,labDark);rect(3,1+bob,3,1,cyan)
 shape('#8db2c9',-6,9,0,5,4,7,7,26,-9,26)
 shape(labIce,-3,7,1,6,4,9,6,25,-3,25)
 ribbon(labSteel,5,-3,10,-1,19,9,16+bob*2)
 ribbon('#aecbd9',3,-3,10,-1,18,9,15+bob*2)
 if(walking){
  rect(5,12,8,11,labDark);rect(6,13,6,8,'#4ba5bc')
  rect(7,14,4,1,cyan);rect(7,16,3,1,cyan)
  rect(1,11,2,4,'#ff6666')
 }
 c.restore()
}
function labInterior(room,col){
 rect(0,0,90,68,'#122a43')
 for(let j=0;j<7;j++){
  rect(3+j*14,0,2,68,'#20445f')
  rect(4+j*14,8,11,1,'#448192')
 }
 rect(0,59,90,10,'#386379')
 rect(6,2,78,2,labIce)
 streetGlow(45,5,55,24,col,.28)
 if(room===6||room===7)return treatmentRoom(room===7)
 if(room===8){labTank(22,col,false);labTank(68,'#b76cff',true);return}
 if(room===0||room===4){
  labTank(room?57:31,col,room===4,room===4&&!rampage&&!unstable)
  const x=room?4:56
  labMonitor(x,14,27,19,col)
  for(let j=0;j<5;j++){
   rect(x,37+j*4,27,2,labDark)
   rect(x,37+j*4,5+Math.sin(j+time)*4+j*3,1,col)
  }
 }else if(room===1){
  labMonitor(10,12,25,15,col);labMonitor(52,12,28,16,cyan)
  labResearcher(18+Math.sin(time)*3,31,1);labResearcher(71,30,-1)
  rect(0,52,90,16,'#1d3c59');rect(0,51,90,2,labIce)
  for(let j=0;j<6;j++){
   rect(32+j*4,43,3,8,labIce);rect(32+j*4,45,3,5,j%3?col:'#ff5370')
  }
 }else if(room===2){
  for(let j=0;j<3;j++){
   const x=5+j*28,tint=['#ff324c','#45ffd1','#ff91d7'][j]
   rect(x,9,23,50,labDark);rect(x+2,13,19,42,'#38546e')
   rect(x+3,14,1,40,labIce);rect(x+20,14,1,40,labIce)
   for(const y of [10,56])labStatus(x+2,y,tint,19)
   streetGlow(x+11,34,14,23,tint,.5)
   serumGlass(x+11,34+Math.sin(time*2+j)*2,tint,.76)
  }
 }else if(room===3){
  rect(5,9,43,52,labDark)
  c.save();c.translate(26,34);c.scale(.9,1.08)
  disc(0,-16,4,labIce);rect(-2,-10,4,20,'#74bce0')
  for(let j=0;j<5;j++)ribbon(labIce,1,-6,-8+j*2,0,-6+j*2,6,-8+j*2)
  for(const side of [-1,1]){
   ribbon(labIce,1.5,side*3,-9,side*8,-8,side*12,6)
   ribbon(labIce,2,0,4,side*4,6,side*6,21)
  }
  c.restore()
  const y=10+Math.abs(Math.sin(time*.9))*49
  rect(5,y,43,1,cyan);streetGlow(26,y,26,6,cyan,.7)
  labMonitor(53,12,30,20,col);labMonitor(53,37,30,20,'#82fcca')
 }else{
  labTank(43,col,false)
  for(let j=0;j<7;j++){
   const angle=j*.89
   ribbon('#e3ffffad',.7,35,31,35+Math.cos(angle)*10,31+Math.sin(angle)*12,35+Math.cos(angle+.25)*24,31+Math.sin(angle+.25)*26)
  }
  for(let j=0;j<30;j++)disc(59+grit[j]*27,59-grit[j+52]*23,1+grit[j+10]*1.5,'#720f2c')
  for(let j=0;j<5;j++)rect(65+j*4,47+j%3,2,8+j*2,'#710e2b')
 }
}

function labBay(a,i){
 if(a+182<0||a>240)return
 const room=bayRoom(i),[title,col]=labRooms[room]
 const alert=room===5||containment()
 const lamp=alert?'#ff364b':col
 const pulse=alert?.45+.45*Math.sin(time*4):.4
 c.save();c.translate(a,0)
 c.save();c.beginPath();c.rect(0,134,182,158);c.clip()
 wash(134,158,'#60819b','#dbf0f5','#afcadc','#56758d')
 c.restore()
 for(let x=0;x<182;x+=46){
  rect(x,140,1,146,'#57778e');rect(x+1,140,1,146,labIce)
  for(let y of [149,254,279])rect(x+4,y,2,2,'#667f98')
 }
 rect(0,135,182,6,labDark);rect(0,142,182,2,labIce)
 rect(0,235,182,11,'#377394');rect(0,248,182,2,labIce)
 rect(0,263,182,6,labSteel);rect(0,264,182,2,labIce)
 for(let j=0;j<2;j++){
  const x=10+j*46
  rect(x,270,35,14,'#547085')
  for(let v=272;v<283;v+=3)rect(x+2,v,31,1,'#243f5a')
 }
 rect(4,166,98,82,labSteel);rect(6,168,94,77,labDark)
 c.save();c.translate(8,172);c.beginPath();c.rect(0,0,90,68);c.clip()
 labInterior(room,col)
 if(room===0||room===3||room===4){
  const pass=(time*26+i*39)%350
  if(pass<120)labResearcher(room===3?105-pass:pass-15,22,room===3?-1:1,true)
 }
 shape('#e2ffff21',0,0,29,0,6,68,0,68)
 shape('#e2ffff19',35,0,41,0,18,68,12,68)
 rect(1,0,1,68,labIce);rect(87,0,1,68,'#a4d3ea')
 c.restore()
 rect(4,245,98,2,labIce);rect(5,250,95,3,'#45647b')
 rect(4,151,74,14,labDark);rect(5,152,2,12,col)
 hudLabel(title,43,161,8,labIce,66)
 // Recessed ceiling camera tracks Jack as the wall moves past him.
 rect(84,143,14,3,labSteel);rect(89,146,4,6,labSteel)
 c.save();c.translate(91,153);c.rotate(Math.atan2(111,a+91-50)-Math.PI/2)
 rect(-6,-3,12,10,labDark);rect(-5,-2,10,4,'#d3e4ee')
 disc(0,5,2,'#ff3c51');streetGlow(0,5,7,7,'#ff394b',.6)
 c.restore()
 // Interlocking doors with inset windows, badge reader and floor track.
 c.save();c.translate(109,0)
 rect(-2,160,72,131,'#557389');rect(0,162,68,129,labDark)
 rect(3,165,62,17,'#153951')
 hudLabel('LAB '+String((i+101)%100).padStart(2,'0'),34,177,10,labIce,56)
 for(let j=0;j<2;j++){
  const x=3+j*32
  rect(x,184,30,103,'#89a8bb');rect(x+2,185,26,98,'#cfe4ef')
  rect(x+3,186,1,95,labIce);rect(x+4,212,22,45,'#b3cddd')
  rect(x+4,191,22,35,labSteel);rect(x+5,192,20,31,'#173752')
  rect(x+6,193,18,2,col);rect(x+7,212,16,1,'#478096')
  shape('#a1ffff33',x+6,196,x+19,196,x+6,217)
  rect(x,234,30,11,'#35708e');rect(x,235,30,1,labIce)
  const dir=j?-1:1,m=x+15
  for(let k=-1;k<=1;k+=2)ribbon('#94d0dd',1,m+4*k-2*dir,237,m+4*k+dir,240,m+4*k-2*dir,243)
  rect(x+6,252,18,1,'#84a0b2')
  for(let k=0;k<7;k++)rect(x+6+k*2,254,1,2+k%3,'#8eabbd')
  rect(x+3,269,24,15,'#7d9bae');rect(x+4,270,22,1,labIce)
  for(let k=0;k<4;k++)rect(x+7+5*k,275,2,5,labSteel)
 }
 labStatus(20,159,lamp,28)
 streetGlow(34,160,46,25,lamp,pulse)
 rect(-7,225,10,19,labDark);rect(-6,227,8,4,lamp)
 for(let j=0;j<3;j++)rect(-5,234+j*2,6,1,labIce)
 insignia(34,150,.49,'#244d71')
 c.restore()
 rect(0,286,182,6,labDark);rect(0,287,182,1,'#b7dcf0')
 for(let x of [8,110]){
  rect(x,289,42,1,lamp);streetGlow(x+22,290,36,6,lamp,.53)
 }
 if(containment()){
  // Keep the light from the tanks visible through the observation glass.
  c.save();c.beginPath();c.rect(0,134,182,158);c.rect(8,172,90,68);c.clip('evenodd')
  rect(0,134,182,158,'#160c33a6');c.restore()
  for(const y of [143,256,279]){
   rect(0,y,103,5,labDark);rect(0,y,103,1,'#876689')
  }
  for(const y of [183,265]){
   rect(111,y,64,6,labDark)
   for(let k=112;k<170;k+=8)shape('#ffab39',k,y+5,k+4,y,k+8,y,k+4,y+5)
  }
  for(const x of [109,174])rect(x,192,1,68,'#ff6074')
  labStatus(129,159,lamp,28)
  streetGlow(143,160,52,29,lamp,pulse)
  hudLabel(title,43,161,8,labIce,66)
  streetGlow(52,206,50,42,col,.33)
 }
 if(alert)streetGlow(143,168,78,110,lamp,pulse*.41)
 sceneLights.push([a+54,col,64,.26],[a+143,alert?lamp:'#c2faff',63,alert?.52*pulse:.3])
 c.restore()
}
