// Advance the game's render clock at a fixed rate and feed it keyboard and
// mouse input. Capture the composited view, including the in-game UI.
const {chromium}=require('playwright'), fs=require('fs')
const fps=+process.env.FPS||30, seconds=+process.env.LENGTH||36, record=!!process.env.RECORD
const width=record?1920:960,height=width*9/16
const dir='.work/'+(record?'frames':'blocking');fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist','--no-first-run','--disable-background-timer-throttling']})
 try{
 const page=await browser.newPage({viewport:{width,height}})
 page.on('console',m=>console.log(m.text().slice(0,1200)));page.on('pageerror',err=>console.log('ERROR',err.stack))
 await page.addInitScript(length=>{
  window.framesQ=[]
  const r=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=fn=>fn.name==='frame'?framesQ.push(fn):r(fn)
  // Render the same Web Audio graph at the frame clock so encoding speed
  // cannot change pitch or the timing of the player's footsteps.
  window.simTime=0
  window.AudioContext=class {
    constructor(){
     const ctx=new OfflineAudioContext(2,48000*length,48000)
     window.movieSound=ctx
     return new Proxy(ctx,{get(obj,k){
      if(k==='currentTime')return window.simTime
      if(k==='resume')return ()=>Promise.resolve()
      let v=obj[k];return typeof v==='function'?v.bind(obj):v
     }})
    }
  }
  window.advance=(i,fps)=>{
   let t=i/fps;window.simTime=t
   let trigger=(name,code)=>window.dispatchEvent(new KeyboardEvent(name,{code,cancelable:true}))
   let at=(sec,name,code)=>{if(i===Math.round(sec*fps))trigger(name,code)}
   function hold(key,from,to){at(from,'keydown',key);at(to,'keyup',key)}
   let game=dev.s
   function smooth(a,b,x=t){let u=Math.min(1,Math.max(0,(x-a)/(b-a)));return u*u*(3-2*u)}
   function look(a,b,x,y){
     let r=smooth(a,b)-smooth(a,b,t-1/fps)
     if(r>0)window.dispatchEvent(new MouseEvent('mousemove',{movementX:0,movementY:0}))
     if(r>0)dev.turnInput(x*r,-y*r)
   }
   function dolly(a,b,distance){
     let delta=distance*(smooth(a,b)-smooth(a,b,t-1/fps))
     if(delta)window.dispatchEvent(new WheelEvent('wheel',{deltaY:delta/.007}))
   }
   if(i===0){dev.sound.start()}
   at(4.2,'keydown','Enter')
   hold('KeyW',5.38,9.5);hold('KeyZ',5.31,9.57)
   look(4.26,6.81,.319,.104)
   look(6.81,9.41,-.523,-.237)
   look(9.55,10.32,.14,.18)
   hold('KeyF',10.54,14.21)
   look(14.42,16.52,1.032,-.102)
   hold('KeyW',16.1,20.82)
   look(16.97,18.18,-.664,.021)
   look(18.3,19.62,-.064,.071)
   at(17.2,'keydown','KeyV')
   hold('Space',20.04,length+.4)
   // Rise beside the outer feathers, then draw back as the islands come into view.
   look(20.2,22.83,-.368,-.344)
   look(22.83,25.75,.642,.124)
   dolly(20.63,22.5,-.88)
   dolly(22.95,26.9,1.19)
   dolly(29.2,32.3,-1.21)
   dolly(32.3,35.7,2.2)
   hold('KeyW',24.21,length+.25)
   look(25.75,28.86,.643,.002)
   look(28.86,34.67,-.79,.095)
   look(34.67,36,-.292,.007)
   framesQ.shift()((i+1)*1000/fps)
   if(i%fps===0)return [t,game.p.toArray().map(f=>+f.toFixed(2)),+game.yaw.toFixed(2),+game.pitch.toFixed(2),game.charge.toFixed(2),game.lit[0],game.fly.toFixed(1),dev.mode]
  }
 },seconds)
 await page.goto('http://127.0.0.1:8767')
 await page.waitForFunction(()=>window.dev&&window.framesQ.length,null,{polling:120,timeout:30000})
 await page.evaluate(()=>document.fonts.ready)
 let cdp=await page.context().newCDPSession(page)
 const start=Date.now()
 for(let i=0;i<fps*seconds;i++){
  let r=await page.evaluate(([i,fps])=>advance(i,fps),[i,fps])
  if(r)console.log(JSON.stringify(r),((Date.now()-start)/1000).toFixed(1))
  if(record||i%fps===0){
   let result=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:record?97:91,fromSurface:true,optimizeForSpeed:true})
   fs.writeFileSync(dir+'/'+String(record?i:i/fps).padStart(5,'0')+'.jpg',Buffer.from(result.data,'base64'))
  }
 }
 let size=await page.evaluate(async()=>{
   let b=await movieSound.startRendering()
   let l=b.getChannelData(0),r=b.getChannelData(1),a=new Int16Array(b.length*2)
   for(let i=0;i<b.length;i++){
    a[2*i]=32767*Math.max(-1,Math.min(1,l[i]));a[2*i+1]=32767*Math.max(-1,Math.min(1,r[i]))
   }
   window.wave=new Uint8Array(a.buffer);return wave.length
 })
 let file=fs.openSync(dir+'/sound.pcm','w')
 for(let i=0;i<size;i+=262144){
  let b=await page.evaluate(i=>{let s='';for(let a=i;a<Math.min(i+262144,wave.length);a+=32768)s+=String.fromCharCode(...wave.subarray(a,a+32768));return btoa(s)},i)
  fs.writeSync(file,Buffer.from(b,'base64'))
 }
 fs.closeSync(file)
 console.log('Recorded',fps*seconds,seconds,'s')
 }finally{await browser.close()}
})()
