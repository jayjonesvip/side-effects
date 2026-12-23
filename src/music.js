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
  if(keep)paused={scene,offset:(t-started)%src.buffer.duration}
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
  const scene=inside||arrival>=3.57?'lab':arrival>=1.57?'doors':'street'
  if(!cues[scene]||playing?.scene===scene)return
  const offset=scene==='doors'?arrival-1.57:paused?.scene===scene?paused.offset:0
  stop(false)
  const src=ctx.createBufferSource(),gain=ctx.createGain(),t=ctx.currentTime
  src.buffer=cues[scene];src.loop=scene!=='doors'
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime({street:.024,doors:.055,lab:.023}[scene],t+(scene==='doors' ? .025 : .24))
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

