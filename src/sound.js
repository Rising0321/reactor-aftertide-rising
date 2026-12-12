import {read,write} from './storage.js'
// All sound is synthesised locally. No audio plays until the first gesture.
let ctx,out,space,noise,wind,sea,glide,hum,drone,next=0,index=0
let enabled=read('aftertide.sound')!=='0'
export function on(){return enabled}
function gain(vol,dest=out){
 let g=ctx.createGain();g.gain.value=vol;g.connect(dest);return g
}
function rush(f,vol,type='lowpass'){
 let src=ctx.createBufferSource();src.buffer=noise;src.loop=true
 let filter=ctx.createBiquadFilter();filter.type=type;filter.frequency.value=f;filter.Q.value=.55
 let g=gain(vol);src.connect(filter).connect(g);src.start(0,Math.random()*3)
 return g.gain
}
function osc(f,wave,g){
 let o=ctx.createOscillator();o.type=wave;o.frequency.value=f;o.connect(g)
 return o
}
export function start(){
 if(ctx){ctx.resume();return}
 ctx=new AudioContext()
 let limit=ctx.createDynamicsCompressor();limit.connect(ctx.destination)
 out=gain(enabled?.47:0,limit)
 const hz=ctx.sampleRate
 noise=ctx.createBuffer(1,hz*5,hz)
 let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 space=ctx.createConvolver();space.buffer=ctx.createBuffer(2,hz*3,hz)
 for(let c=0;c<2;c++){
  let data=space.buffer.getChannelData(c)
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,3.8)
 }
 space.connect(gain(.32))
 wind=rush(365,.12);sea=rush(1300,.054,'bandpass');glide=rush(1950,0)
 hum=gain(0);osc(164.8,'sine',hum).start();osc(165.7,'sine',hum).start()
 drone=gain(.024);osc(55,'sine',drone).start();osc(82.407,'sine',drone).start()
 chord([220,329.63,493.88,659.25],.087,.4,4)
}
export function toggle(){enabled=!enabled;write('aftertide.sound',+enabled);if(ctx)out.gain.setTargetAtTime(enabled?.47:0,ctx.currentTime,.09)}
export function note(f,v=.12,d=2,delay=0,attack=.018){
 if(!ctx)return
 let t=ctx.currentTime+delay,g=gain(0)
 g.connect(space)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.00003,t+attack+d)
 for(let mult of [1,2.002,3.005]){
  let oscNode=osc(f*mult,'sine',gain(1/(mult*mult),g))
  oscNode.start(t);oscNode.stop(t+attack+d+.02)
 }
}
export function chord(fs,v=.12,step=.14,d=2.8){fs.forEach((f,i)=>note(f,v,d,step*i))}
export function step(hard=false){
 if(!ctx)return
 let t=ctx.currentTime,g=gain(.105),n=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
 n.buffer=noise;filter.frequency.value=hard?510:1620;filter.Q.value=.4
 n.connect(filter).connect(g);n.start(t,Math.random()*4);n.stop(t+.22)
 g.gain.exponentialRampToValueAtTime(.00001,t+.21)
 note(hard?113:76,.108,.13)
}
export function mix(t,s,paused){
 if(!ctx)return
 let a=ctx.currentTime
 wind.setTargetAtTime(.131+.044*Math.sin(t*.84)+s.speed*.004,a,.15)
 sea.setTargetAtTime((.031+.016*Math.sin(t*.64))/(1+Math.abs(s.p.y)*.08),a,.17)
 glide.setTargetAtTime(s.fly*.107,a,.175)
 hum.gain.setTargetAtTime(s.focus*(.021+.045*s.charge),a,.07)
 if(!paused&&a>next){
  let phrases=[[110,164.81,220,329.63,369.99],[98,146.83,196,293.66,493.88],[82.4,123.47,196,293.66,369.99],[73.42,110,220,277.18,329.63]]
  let line=phrases[Math.floor(index/6)%4]
  let slot=index%6
  if(slot===0)for(let j=0;j<3;j++)note(line[j],.044,8.6,j*.26,1.25)
  else if(slot!==4)note(line[[0,3,4,2,0,3][slot]]*(s.lit[4]?2:1),.046,4,.1,.24)
  index++;next=a+(s.lit[4]?1.65:2.31)
 }
}
