import {read,write} from './storage.js'
import {L} from './lang.js'
import {localize} from './lang.js'
import {sculptures} from './offshore.js'
import {enterLens,leaveLens,lensTick,lensTurn,lensKey,zoom} from './lens.js'
import {samplePaths} from './route.js'
import {loadRock,cave,ravine} from './quarry.js'
import {scene,camera,renderer,U,setup,resize,draw,refineTextures} from './render.js'
import {terrain,grove,birds} from './nature.js'
import {flush} from './model.js'
import {city,moving} from './city.js'
import {effects,whalePosition} from './effects.js'
import {explorer} from './player.js'
import {vec,land,ground,stations,vents,logs,PI,TAU,sin,cos,hypot,abs,clamp,smooth,max,min,lerp,atan2} from './land.js'
import {itinerary,s,keys,warp,save,load,notify,count,hasSave,guide,moveView,footDist,task,target,available,collect,getCam,jump,update} from './play.js'
import {chart,el} from './chart.js'
import * as sound from './sound.js'

const canvas=renderer.domElement
const ui=(id,show)=>{el(id).hidden=!show}
const say=(id,text)=>{if(el(id).textContent!==text)el(id).textContent=text}
let mode='title',ready=false,quiet=false,avatar,fx,time=0,prev=0,drag=false,loaded=false,ended=false
const qualityNames=()=>[L("Performance","流畅"),L("Balanced","均衡"),L("Ultra","精细")]
let quality=Number(read('aftertide.quality')??1)
function resolution(){
 resize([.68,1,1.38][quality]);say('quality',L("Graphics   /   ","画质　 /　 ")+qualityNames()[quality])
}
function audio(){
 say('audio',sound.on()?L("Sound on","声音　开"):L("Sound off","声音　关"))
 say('music',sound.on()?L("Sound   /   On","声音　 /　 开"):L("Sound   /   Off","声音　 /　 关"))
}
function display(m){
 if(mode==='lens'&&m!=='lens')leaveLens()
 mode=m;keys.clear();drag=false
 ui('title',m==='title');ui('hud',m==='game'&&!quiet);ui('overlay',['map','book','menu','confirm'].includes(m))
 ui('chapter',m==='ending')
 for(let id of ['map','book','menu','confirm'])ui(id,id===m)
 if(m==='map'||m==='book')chart(s,choose,itinerary())
 if(m==='title'){ui('fresh',hasSave());say('start',hasSave()?L("Continue","继续探索"):L("Begin","开始探索"))}
 document.body.style.cursor=(m==='game'||m==='lens')&&document.pointerLockElement?'none':'auto'
 if(document.pointerLockElement&&m!=='game'&&m!=='lens')document.exitPointerLock()
}
function lock(){if(!document.pointerLockElement)try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}}
function resume(){sound.start();display('game');lock()}
function pause(){if(mode==='game'||mode==='lens'){save();display('menu')}}
function choose(i){
 if(s.lit[i]){
  warp(i);s.checkpoint=i
  notify(L("ECHO PASSAGE","跨 海 回 响"),stations[i].name,L("You have returned to a lit seal.","已抵达唤醒过的岩印。"),2.4)
 }else if(s.lit[0]){
  if(i===4&&!available(i)){
   say('description',L("Awaken the seals at the Foundry, Daybreak and Whalefall Wood first.","还需要唤醒铸潮厂、白昼塔和鲸落林中的全部岩印。"));return
  }
  s.goal=i;guide()
 }else if(i!==0){say('description',L("Reveal the first seal at First Light.","先回到拾光岬，举灯照亮第一道印记。"));return}
 save();resume()
}
function begin(fresh=false){
 if(!ready)return
 load(fresh);s.glint=.35;s.ending=null;ended=false;s.page=null;loaded=true;quiet=false
 if(fresh)save()
 resume()
}
function title(){
 load(true);loaded=false;avatar.root.visible=true;s.glint=0;s.ending=null
 display('title')
}
function recover(){
 warp(s.checkpoint);s.glint=.55
 notify(L("RETURN","返 航"),s.checkpoint>=0?stations[s.checkpoint].name:L("Cape camp","海岬营地"),L("Back on solid ground.","已回到安全位置。"),2.7)
}
function toggleFull(){
 if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{})
 else document.exitFullscreen()
}
document.querySelectorAll('.language').forEach(button=>button.onclick=()=>{
 localize(true);audio();resolution();s.notice=null
 if(ready)display(mode)
})
el('start').onclick=()=>begin()
el('reset').onclick=()=>begin(true)
el('fresh').onclick=()=>display('confirm')
el('cancel').onclick=()=>display('title')
el('resume').onclick=resume
el('atlas').onclick=el('backmap').onclick=()=>display('map')
el('journalBtn').onclick=()=>display('book')
el('rescue').onclick=()=>{recover();resume()}
el('home').onclick=()=>{save();title()}
el('quality').onclick=()=>{quality=(quality+1)%3;write('aftertide.quality',quality);resolution()}
el('full').onclick=el('fs').onclick=toggleFull
el('audio').onclick=el('music').onclick=()=>{sound.toggle();audio()}
el('skip').onclick=()=>finish()
document.querySelectorAll('.back').forEach(b=>b.onclick=resume)
window.addEventListener('keydown',e=>{
 if(!ready||e.altKey||e.metaKey||e.ctrlKey)return
 const k=e.code
 if(k==='Space'||k.startsWith('Arrow')||k==='Enter')e.preventDefault()
 if(e.repeat)return
 if(mode==='title'){if(k==='Enter'||k==='Space')begin();return}
 if(mode==='confirm'){if(k==='Escape')display('title');return}
 if(mode==='ending'){if(k==='Enter'||k==='Escape')finish();return}
 if(mode==='lens'){
  if(k==='KeyC'||k==='Escape'){resume();return}
  lensKey(k);keys.add(k);return
 }
 if(k==='KeyM'||k==='Tab'){
  e.preventDefault()
  if(mode==='map')resume()
  else display('map')
  return
 }
 if(mode!=='game'){
  if(k==='Escape'||k==='Enter')resume()
  return
 }
 if(k==='Escape'||k==='KeyP'){pause();return}
 if(k==='KeyC'){display('lens');enterLens(avatar);sound.note(524,.07,.48);return}
 if(k==='KeyV'){quiet=!quiet;ui('hud',!quiet)}
 if(k==='KeyR')recover()
 if(k==='KeyQ'){guide();sound.note(587,.047,1.08)}
 if(k==='KeyE')collect()
 if(k==='Space')jump()
 if(k==='KeyB'){sound.toggle();audio()}
 keys.add(k)
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{keys.clear();pause()})
window.addEventListener('contextmenu',e=>e.preventDefault())
window.addEventListener('pointerdown',e=>{
 if(mode!=='game'&&mode!=='lens'||e.target!==canvas&&document.pointerLockElement!==canvas)return
 if(e.button===2)drag=true
 if(e.button===0){keys.add('Mouse');lock()}
})
window.addEventListener('pointerup',e=>{if(e.button===0)keys.delete('Mouse');if(e.button===2)drag=false})
window.addEventListener('mousemove',e=>{
 if(mode==='lens'&&(drag||document.pointerLockElement===canvas)){lensTurn(e.movementX*.0017,e.movementY*.0017);return}
 if(mode==='game'&&(drag||document.pointerLockElement===canvas)){
  let m=lerp(.00237,.00154,s.focus)
  if(abs(e.movementX)+abs(e.movementY)<950)moveView(e.movementX*m,e.movementY*m)
 }
})
window.addEventListener('wheel',e=>{if(mode==='lens')zoom(e.deltaY);if(mode==='game')s.cam=clamp(s.cam+e.deltaY*.007,2.45,10.75)})
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&(mode==='game'||mode==='lens'))pause()})
window.addEventListener('resize',resolution)
window.addEventListener('pagehide',()=>{if(loaded)save()})
function hud(){
 if(quiet)return
 const id=s.goal,obj=target()
 let dist=obj?footDist(obj.x,obj.z):0
 say('stage',s.lit[4]?L("HOMECOMING   /   ","鲸群归航　 /　 ")+count(s.pages)+' · 8':'0'+(id+1)+'　 /　 '+stations[id].name)
 say('task',task())
 const n=id===1?s.notes:id===2?count(s.rings):id===3?count(s.souls):count(s.lit)
 let m=id>=1&&id<=3?3:5
 let bar=el('progress')
 if(bar.dataset.stage!==n+'/'+m){
  bar.innerHTML=Array.from({length:m},(_,j)=>'<i class="'+(j<n?'lit':'')+'"></i>').join('')
  bar.dataset.stage=n+'/'+m
 }
 let a=(Math.round(s.yaw*180/PI)%360+360)%360
 say('navi',['N','NE','E','SE','S','SW','W','NW'][Math.round(a/45)%8]+'   '+('00'+a).slice(-3)+'°　 /　 '+Math.round(s.p.y)+' M')
 ui('reticle',s.focus>.06)
 el('charge').setAttribute('stroke-dashoffset',132*(1-clamp(s.charge)))
 let hint=''
 if(s.page!=null)hint=L("[E] Recover relic","[E] 拾取漂流遗物")
 else if(s.charge>.015)hint=L("Hold steady   ","保持照射　 ")+Math.round(s.charge*100)+' %'
 else if(s.focus>.3)hint=s.blocked?L("Release the lamp","松开灯键"):L("Sweep the stone with your lamp","移动光斑，寻找印记")
 else if(!s.lit[0])hint=dist<13?L("Hold [F] or left click to illuminate the seal","长按 [F] 或鼠标左键照射岩印"):L("[WASD] Move    Mouse to look    [F] Lamp","[WASD] 移动　 鼠标转向　 [F] 举灯")
 else if(vents.some(([x,z])=>footDist(x,z)<4.75)&&!s.fly)hint=L("Hold [Space] to ride the updraft","长按 [空格]　乘风升空")
 else if(s.fly>.42)hint=s.lit[4]?L("Release Space to descend    [Shift] Boost","松开空格下降　 [Shift] 加速"):L("Release Space to fold wings    [Shift] Boost","松开空格收翼　 [Shift] 加速")
 else if(id===1&&!available(1)&&dist<17&&!obj?.walking)hint=L("Hold [F] on each chime, fewest bands first","按横纹由少到多的顺序，长按 [F] 照射音栓")
 else if(id===3&&!available(3)&&dist<15&&!obj?.walking)hint=L("Walk up to a wisp to collect it","走近浮光，将它收回")
 else if(available(id)&&!s.lit[id]&&dist<14&&!obj?.walking)hint=L("Aim at the seal and hold [F] or left click","对准岩印，长按 [F] 或鼠标左键")
 else if(s.lit[4]&&s.guide>0)hint=L("Hold [Space] to ascend    [V] Hide HUD","长按 [空格] 升空　 [V] 隐藏界面")
 else if(s.elapsed<50||s.guide>0)hint=L("[Space] Jump or hold to glide    [M] Chart","[空格] 跳跃，长按滑翔　 [M] 选择目的地")
 if(s.notice&&s.notice.end>s.elapsed&&s.notice.title===L("Wings acquired","获得折翼"))hint=''
 if(el('tip').dataset.msg!==hint){
  el('tip').dataset.msg=hint;el('tip').innerHTML=hint.replace(/\[([^\]]+)\]/g,'<kbd>$1</kbd>')
 }
 let visible=obj&&s.focus<.25&&(s.guide>0||!s.lit[0]||keys.has("KeyQ")||dist<32)
 ui('marker',visible)
 if(visible){
  let p=vec(obj.x,obj.y+.8,obj.z).project(camera)
  let x=p.x,y=p.y
  if(p.z>1){x=sin(atan2(obj.x-s.p.x,s.p.z-obj.z)-s.yaw)>0?1:-1;y=0}
  let marker=el('marker')
  marker.style.left=clamp(50+50*x,9,91)+'%';marker.style.top=clamp(50-50*y,22,77)+'%'
  say('target',obj.name+(obj.walking?'':'　'+Math.ceil(dist)+' m'))
 }
 let toast=el('toast'),v=s.notice
 toast.style.opacity=v?clamp((v.end-s.elapsed)*1.9):0
 if(v&&v.end>s.elapsed){
  let words=[v.label,v.title,v.line]
  ;[...toast.children].forEach((n,k)=>{if(n.textContent!==words[k])n.textContent=words[k]})
 }
}
function opening(){
 const a=sin(time*.138),b=cos(time*.254)
 s.p.set(-5.58,land(-5.58,74.07),74.07);s.p.y-=.048
 camera.position.set(-1.24+.17*a,15.18+.07*b,76.27+.31*a)
 camera.lookAt(-5.86,15.12,73.47)
 camera.fov=max(33.7,52/camera.aspect);camera.updateProjectionMatrix()
 s.focus=.86+.135*sin(time*1.48+.35);s.face=-.18+.044*sin(time);s.pitch=.196
 avatar.update(0,time,s)
 U.beam.value.copy(vec(-6+.25*sin(.7*time),15.72+.192*sin(time),70.61)).sub(U.lamp.value).normalize()
}
function finale(dt){
 if(mode!=='ending'){s.epoch=time;display('ending');sound.chord([110,164.8,220,293.66,329.63,493.88,587.33,880],.11,.7,5)}
 s.ending+=dt
 let t=s.ending
 s.focus=max(0,s.focus-dt);s.complete=smooth(0,4,t)
 let elms=el('chapter').children
 elms[0].textContent=L("AFTERTIDE   /   EPILOGUE","AFTERTIDE　 /　 终 章")
 elms[1].textContent=t<6?L("The sixth bell","海上的第六声钟"):L("Homecoming","鲸群归航")
 elms[2].textContent=t<6?L("The sound crosses the bridge. The mountains answer.","声音越过长桥，群山替它回答。"):L("Free flight unlocked   ·   Hold Space to ascend","折翼已解放　 ·　 长按空格，自由飞行")
 let a=(t-11)*.046
 camera.fov=52;camera.updateProjectionMatrix()
 if(t<6){
  camera.position.set(-58+t*4,28+t*3.,8+t*1.3)
  camera.lookAt(0,55,-101)
 }else{
  let whale=whalePosition(t)
  camera.position.copy(whale).add(vec(44*sin(a)+24,10-t*1.39,47*cos(a)+6))
  camera.lookAt(whale.add(vec(0,-3,0)))
 }
 U.flash.value=max(1-smooth(0,1.5,t),1-smooth(0,.8,abs(t-6)))
 if(t>=14)finish()
}
function finish(){
 ended=true;s.ending=null;s.complete=1;s.focus=0;s.glint=.73;s.yaw=PI;s.pitch=.02;s.face=PI;s.guide=10
 notify(L("AFTERTIDE   /   FREE FLIGHT","AFTERTIDE　 /　 余 潮"),L("Homecoming","鲸群归航"),L("Hold Space to fly. Check your chart for lost relics.","长按空格自由飞行。海图上还有未探索的遗物。"),6.5)
 save();resume()
}
function frame(now){
 const dt=clamp((now-prev)/1000,0,.058)
 prev=now
 if(mode==='lens'){lensTick(dt);requestAnimationFrame(frame);return}
 if(['map','menu','book','confirm'].includes(mode)){
  requestAnimationFrame(frame);return
 }
 time+=dt
 if(mode==='title')opening()
 else if(mode==='game'){
  for(let n=Math.ceil(dt/.01667),i=0;i<n;i++)update(dt/n,time,avatar)
  hud()
 }
 U.flash.value=s.glint||0;s.glint=max(0,(s.glint||0)-dt*.98)
 if(s.ending!==null&&loaded)finale(dt)
 U.plate.value=mode==='title'?1:lerp(U.plate.value,max(s.focus,1-smooth(28,92,footDist(-4,78)),s.complete*.66),1-Math.exp(-dt*1.1));U.time.value=time;U.focus.value=s.focus;U.ending.value=s.complete
 if(s.wave>0)s.wave+=dt*26
 if(s.wave>72)s.wave=0
 U.pulse.value=s.wave||0
 for(let f of moving)f(time,s)
 fx(time,s);sound.mix(time,s,mode==='title')
 draw();window.done=(window.done||0)+1
 requestAnimationFrame(frame)
}
export async function main(images,onFailure){
 canvas.addEventListener('webglcontextlost',()=>onFailure(Error('WebGL context lost')))
 renderer.debug.onShaderError=(gl,program,vertex,fragment)=>{
  onFailure(Error('Shader compilation failed: '+[gl.getProgramInfoLog(program),gl.getShaderInfoLog(vertex),gl.getShaderInfoLog(fragment)].join(' ')))
 }
 localize();audio()
 await Promise.all([setup(images),loadRock(images?.quarry)])
 terrain();grove();birds();city();cave();ravine();sculptures();flush();samplePaths()
 avatar=explorer();fx=effects()
 camera.layers.enable(1)
 resolution();title()
 if(location.hostname==='127.0.0.1')window.dev={turnInput:moveView,sound,draw,resolution,s,scene,renderer,camera,U,land,ground,vec,warp,keys,update,avatar,target,begin,guide,save,available,collect,get mode(){return mode}}
 ready=true;el('start').disabled=false
 requestAnimationFrame(frame)
}

export function refine(){
 if(navigator.connection?.saveData)return
 loadRock().catch(()=>console.warn('Keeping the initial rock geometry'))
 refineTextures()
}
