// Background mix. Separate random stream so sound choices never affect drops.
function createAmbience(ctx){
 let seed=(Math.random()*4294967296)>>>0
 function random(a=0,b=1){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  return a+(b-a)*seed/4294967296
 }
 const pick=list=>list[Math.floor(random(0,list.length))]
 const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=random(-1,1)
 const sets={street:['dog','horn','crowd','alarm','traffic','freighter'],lab:['monitor','vent','glass','scanner','door','coolant']}
 const output=ctx.createGain()
 output.connect(ctx.destination)
 let zone='',bus,next=0,queue=[],last='',nodes=new Set()
 function source(node,start,len,vol,attack,release,pan,endPan=pan,filter=null){
  const gain=ctx.createGain(),lr=ctx.createStereoPanner()
  const stop=start+len
  gain.gain.setValueAtTime(0,start)
  gain.gain.linearRampToValueAtTime(vol,start+attack)
  if(Number.isFinite(stop)){
   gain.gain.setValueAtTime(vol,Math.max(start+attack,stop-release))
   gain.gain.exponentialRampToValueAtTime(.00001,stop)
   lr.pan.setValueAtTime(pan,start);lr.pan.linearRampToValueAtTime(endPan,stop)
  }else lr.pan.value=pan
  if(filter){node.connect(filter);filter.connect(gain)}else node.connect(gain)
  gain.connect(lr);lr.connect(bus)
  const group=nodes
  group.add(node);node.onended=()=>group.delete(node)
  if(node.buffer===noise)node.start(start,random(0,2.9))
  else node.start(start)
  if(Number.isFinite(stop))node.stop(stop)
 }
 function tone(t,d,f,to,vol,pan,attack=.012,release=.09,wave='sine',end=pan){
  const o=ctx.createOscillator()
  o.type=wave;o.frequency.setValueAtTime(f,t)
  if(isFinite(d))o.frequency.exponentialRampToValueAtTime(to,t+d)
  source(o,t,d,vol,attack,release,pan,end)
 }
 function air(t,d,f,to,vol,p,q=.7,attack=.02,tail=.4,end=p){
  const n=ctx.createBufferSource(),b=ctx.createBiquadFilter()
  n.buffer=noise;n.loop=true;b.type='bandpass';b.Q.value=q
  b.frequency.setValueAtTime(f,t)
  if(isFinite(d))b.frequency.exponentialRampToValueAtTime(to,t+d)
  source(n,t,d,vol,attack,tail,p,end,b)
 }
 // Resonant vocal tracts driven by irregular glottal pulses. No spoken words.
 function voice(t,d,pitch,pan,vol,bark){
  const rate=16000,buf=ctx.createBuffer(1,Math.ceil(d*rate),rate),data=buf.getChannelData(0)
  const vowels=[[650,1150],[360,2050],[540,1470],[390,930],[740,1690]]
  let phase=0,amp=1,breath=0,peak=.001,v=0,a=0,b=0,h=0,k=0
  let pitchEnd=random(.75,1.16),form=pick(vowels),f1=form[0],f2=form[1],syllable=0,period=1
  for(let j=0;j<data.length;j++){
   const u=j/data.length,s=j/rate
   if(j>=syllable){
    form=pick(vowels);period=Math.floor(random(.095,.245)*rate)
    syllable=j+period;amp=random(.4,1)
   }
   const part=1-(syllable-j)/period
   const f=bark?pitch*(.72+.72*Math.exp(-((u-.21)**2)/.035)-.25*u):pitch*(1+(pitchEnd-1)*u+.093*Math.sin(26*s)+.045*Math.sin(11*s))
   phase+=f/rate
   if(phase>=1){phase-=random(bark?.78:.975,bark?1.22:1.025);v=random(.6,1)}
   breath=.63*breath+random(-1,1)
   const excitation=v+breath*(bark?.23:.04)
   v*=.68
   f1+=.006*((bark?855-480*u:form[0])-f1);f2+=.006*((bark?1450-590*u:form[1])-f2)
   let z=excitation+1.915*Math.cos(6.283*f1/rate)*a-.918*b
   b=a;a=z
   z=excitation+1.89*Math.cos(6.283*f2/rate)*h-.894*k
   k=h;h=z
   const env=bark?Math.min(1,u*14)*(1-u)**1.6:Math.sin(Math.PI*u)**.6*amp*(.18+.82*Math.sin(Math.PI*part))
   data[j]=(a*.52+h)*env;peak=Math.max(peak,Math.abs(data[j]))
  }
  const n=ctx.createBufferSource();n.buffer=buf
  source(n,t,d,vol/peak,.004,.035,pan)
 }
 function bed(t){
  if(zone==='street'){
   air(t,Infinity,106,136,.092,-.38)
   air(t,Infinity,320,320,.039,.48)
   air(t,Infinity,1340,1340,.011,-.2)
   tone(t,Infinity,82,82,.007,.24)
  }else{
   air(t,Infinity,190,190,.056,-.4)
   air(t,Infinity,780,780,.016,.45)
   for(const f of [59.9,120,120.5,240,960])tone(t,Infinity,f,f,f>300?.0016:.0045,random(-.6,.6))
  }
 }
 function event(key,t){
  const p=random(-.76,.76),level=random(.76,1.1)
  if(key==='dog'){
   const pitch=random(205,320),gap=random(.31,.54)
   for(let j=0;j<pick([2,2,3]);j++)voice(t+j*gap,random(.23,.38),pitch*random(.9,1.1),p,.115*level,true)
  }else if(key==='crowd'){
   for(let j=0;j<8;j++)voice(t+random(0,1.55),random(.85,2.3),random(92,226),random(-.8,.8),.093*level,false)
   air(t,3.7,1650,710,.015,p,1.5,.8,1.5)
  }else if(key==='traffic'){
   air(t,4.6,340,1550,.118,-.85,.65,1.9,2.5,.88)
   air(t,4.8,260,84,.25,-.87,.9,1.8,2.8,.81)
   tone(t,4.3,170,75,.027,-.86,1.7,2.5,'triangle',.85)
  }else if(key==='horn'||key==='freighter'){
   const ship=key==='freighter',base=ship?random(94,111):random(340,412)
   const times=ship?[0]:pick([[0],[0,.27]])
   for(const offset of times){
    const len=ship?3.1:offset?random(.38,.7):random(.17,.26)
    for(const ratio of ship?[1,1.498,2,3]:[1,1.245,2,2.49,3]){
     let hz=base*ratio
     tone(t+offset,len,hz*1.012,hz*.99,level*(ship?.026:.028)/ratio,p,ship?.44:.019,ship?1.1:.087,'triangle')
    }
   }
  }else if(key==='alarm'){
   const base=random(680,870)
   for(let j=0;j<7;j++)tone(t+j*.33,.32,base,base*1.47,level*.019*Math.sin((j+1)*Math.PI/8),p,.03,.11,'triangle')
  }else if(key==='monitor'){
   for(let j=0;j<3;j++)tone(t+j*.87,.165,972,968,.019,p,.009,.1)
  }else if(key==='vent'){
   air(t,2.4,2950,460,.073,p,1.25,.23,1.7)
   tone(t,1.8,315,123,.009,p,.16,1.15)
  }else if(key==='glass'){
   for(let j of [0,.15,.54]){
    let f=random(1320,2180)
    for(let r of [1,1.58,2.38])tone(t+j,.62,f*r,f*r,.018/r,p,.002,.61)
   }
  }else if(key==='scanner'){
   tone(t,.23,776,776,.016,p)
   tone(t+.16,.38,1164,1164,.014,p,.01,.29)
  }else if(key==='door'){
   air(t,.16,880,150,.19,p)
   air(t+.12,1.32,620,2240,.084,p,1,.23,.6)
   tone(t+.13,1.28,185,405,.013,p,.15,.36)
   tone(t+1.17,.28,117,54,.046,p,.005,.249)
   air(t+1.17,.2,720,145,.22,p)
  }else if(key==='coolant'){
   for(let j=0;j<13;j++){
    const f=random(180,520)
    tone(t+random(0,2),.165,f,f*1.65,.022,p,.008,.135)
   }
  }
 }
 function hold(param,t){
  if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(t)
  else{const value=param.value;param.cancelScheduledValues(t);param.setValueAtTime(value,t)}
 }
 function switchTo(name,t=ctx.currentTime){
  if(zone===name)return
  const fade=name ? .52 : .09
  if(bus){
   hold(bus.gain,t);bus.gain.linearRampToValueAtTime(0,t+fade)
   for(const n of nodes)n.stop(t+fade+.01)
  }
  nodes=new Set();zone=name;queue=[];last=''
  if(!name)return
  bus=ctx.createGain()
  bus.gain.setValueAtTime(0,t);bus.gain.linearRampToValueAtTime(1,t+.55)
  bus.connect(output)
  // Short reflected tails give sounds distance without masking punches.
  const echo=ctx.createDelay(),falloff=ctx.createGain(),filter=ctx.createBiquadFilter()
  echo.delayTime.value=name==='lab'?.067:.139;falloff.gain.value=name==='lab'?.28:.21
  filter.frequency.value=name==='lab'?3150:1800
  bus.connect(echo);echo.connect(filter);filter.connect(falloff);falloff.connect(output)
  bed(t);next=t+random(.55,1.8)
 }
 function tick(){
  if(!zone||ctx.currentTime<next)return
  if(!queue.length){
   queue=sets[zone].slice()
   for(let i=queue.length-1;i>0;i--){
    let j=Math.floor(random(0,i+1));[queue[i],queue[j]]=[queue[j],queue[i]]
   }
   if(queue.at(-1)===last)queue.unshift(queue.pop())
  }
  last=queue.pop();event(last,ctx.currentTime+.02)
  next=ctx.currentTime+random(3.5,6.9)
 }
 function duck(){
  const t=ctx.currentTime
  hold(output.gain,t)
  output.gain.linearRampToValueAtTime(.48,t+.045)
  output.gain.linearRampToValueAtTime(1,t+.94)
 }
 return {switchTo,tick,duck,event,sets}
}
