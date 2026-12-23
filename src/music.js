// One bar for the entrance, then four bars of minor-key pursuit at 100 BPM.
function bossScore(ctx){
 const rate=24000,buf=ctx.createBuffer(1,Math.round((entranceDuration+9.6)*rate),rate)
 const data=buf.getChannelData(0),tau=2*Math.PI
 const notes=[0,0,7,1,0,0,10,7,0,0,7,1,0,6,5,1]
 for(let i=0;i<data.length;i++){
  const t=i/rate-entranceDuration
  const rise=Math.min(1,Math.max(0,(t+entranceWalk)/entranceWalk))
  const phase=t*tau*73.416
  const step=Math.floor(t/.3),d=t-step*.3
  const key=notes[(step+32)%16],p=tau*d*146.832*2**(key/12)
  const thump=Math.sin(tau*(52*d+2.2*(1-Math.exp(-35*d))))*Math.exp(-14*d)
  const bass=.24*Math.sin(phase)+.12*Math.sin(2*phase)+.09*Math.sin(1.5*phase)
  const strings=.09*(Math.sin(4*phase)+Math.sin(phase*(4.03+.02*rise)))
  const pluck=(Math.sin(p)+.4*Math.sin(2*p)+.2*Math.sin(3*p))*Math.exp(-11*d)
  const accent=step%2===0?.45:t>=0&&step%8===7?.22:0
  const edge=Math.min(1,d*180,(.3-d)*100)
  data[i]=Math.tanh((bass*rise+strings*rise**2+
   edge*(accent*thump+(t>=0?.24:.12*rise)*pluck))*1.4)*Math.min(1,(9.6-t)*25)
 }
 return buf
}
function createScore(ctx){
 const streetLength=32*60/94,labLength=32*60/128
 const mix=ctx.createGain()
 mix.connect(ctx.destination)
 const cues={}
 let playing=null,paused=null
 // Split the original continuous mix on the downbeats, after MP3 priming.
 const ready=fetch('RUST_BELT_AUDIO').then(response=>{
  if(!response.ok)throw Error('Music HTTP '+response.status)
  return response.arrayBuffer()
 }).then(bytes=>ctx.decodeAudioData(bytes)).then(track=>{
  const rate=track.sampleRate,pcm=track.getChannelData(0)
  const onset=pcm.findIndex(v=>Math.abs(v)>.012)/rate
  function cut(start,duration){
   const length=Math.round(duration*rate),first=Math.round((onset+start)*rate)
   const buf=ctx.createBuffer(2,length,rate)
   for(let i=0;i<2;i++){
    const data=buf.getChannelData(i)
    data.set(track.getChannelData(i).subarray(first,first+length))
    // Keep the kick transient and soften the loop boundary.
    const edge=Math.round(rate*.004)
    for(let j=0;j<edge;j++){
     data[j]*=Math.min(1,j*5/edge)
     data[length-1-j]*=j/edge
    }
   }
   return buf
  }
  cues.street=cut(0,streetLength)
  cues.doors=cut(streetLength,2)
  cues.lab=cut(streetLength+2,labLength)
 }).catch(err=>console.warn('Music unavailable',err))
 function stop(keep){
  if(!keep)paused=null
  if(!playing)return
  const {src,gain,scene,started}=playing,t=ctx.currentTime
  const elapsed=t-started,loop=src.loopStart
  if(keep)paused={scene,offset:elapsed<loop?elapsed:loop+(elapsed-loop)%(src.buffer.duration-loop)}
  gain.gain.cancelScheduledValues(t)
  gain.gain.setTargetAtTime(0,t,.02)
  src.stop(t+.12)
  playing=null
 }
 function sync(){
  if(state!=='run'||document.hidden){
   stop(state==='paused'||(state==='run'&&document.hidden))
   return
  }
  const showdown=boss?.cinematic&&boss.phase!=='ash'&&!(boss.enter&&pickup)
  const scene=showdown?'boss':inside||arrival>=3.57?'lab':arrival>=1.57?'doors':'street'
  if(showdown&&!cues.boss)cues.boss=bossScore(ctx)
  if(!cues[scene]||playing?.scene===scene)return
  const offset=scene==='doors'?arrival-1.57:paused?.scene===scene?paused.offset:
   showdown?entranceDuration-boss.enter:0
  stop(false)
  const src=ctx.createBufferSource(),gain=ctx.createGain(),t=ctx.currentTime
  src.buffer=cues[scene];src.loop=scene!=='doors'
  if(showdown)src.loopStart=entranceDuration
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime({street:.024,doors:.055,lab:.023,boss:.033}[scene],t+(scene==='doors' ? .025 : .24))
  src.connect(gain);gain.connect(mix);src.start(t,offset)
  playing={scene,src,gain,started:t-offset}
 }
 function duck(){
  const t=ctx.currentTime
  mix.gain.cancelScheduledValues(t)
  mix.gain.setTargetAtTime(.42,t,.014)
  mix.gain.setTargetAtTime(1,t+.32,.21)
 }
 return {sync,duck,ready}
}

