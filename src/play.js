import {L} from './lang.js'
import {route} from './route.js'
import {ground,land,block,solids,inside,stations,bells,hoops,motes,bridges,segment,logs,vents,vec,abs,min,max,hypot,lerp,clamp,atan2,sin,cos,PI,TAU,smooth} from './land.js'
import {camera,U} from './render.js'
import * as sound from './sound.js'
const key='aftertide.v1'
export const keys=new Set()
export const hasSave=()=>!!localStorage.getItem(key)
export const count=a=>a.filter(Boolean).length
const bit=n=>Array(n).fill(false)
export const s={p:vec(),v:vec(),face:0,yaw:0,pitch:-.06,fly:0,focus:0,speed:0,grounded:true,cam:5.36,charge:0,elapsed:0,complete:0,
 step:()=>sound.step(bridges.some(tr=>segment(s.p.x,s.p.z,tr)[0]<2.46)),notice:null}
export function save(){
 const {lit,pages,rings,souls,notes,goal,checkpoint,elapsed}=s
 localStorage.setItem(key,JSON.stringify({lit,pages,rings,souls,notes,goal,checkpoint,elapsed}))
}
export function load(fresh=false){
 Object.assign(s,{lit:bit(5),pages:bit(8),rings:bit(3),souls:bit(3),notes:0,goal:0,checkpoint:-1,elapsed:0,complete:0})
 try{if(!fresh)Object.assign(s,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
 s.complete=+s.lit[4]
 warp(s.checkpoint)
}
export function notify(label,title,line,life=4.4){s.notice={label,title,line,end:s.elapsed+life}}
export function warp(id){
 let [x,z]=id<0?[-4,83.5]:stations[id].home
 s.p.set(x,ground(x,z),z);s.v.set(0,0,0);s.grounded=true;s.speed=s.focus=s.fly=s.charge=s.face=s.yaw=0
 s.pitch=id<0?-.014:-.046;if(id<0)s.yaw=-.193;s.guide=9;s.lock=0;s.jump=0;s.safe=s.p.clone();s.coyote=.12;s.notice=null;s.last=null;s.blocked=false;s.wave=0
 s.camHeight=s.p.y;s.lastStep=s.p.clone()
}
export function footDist(x,z){return hypot(s.p.x-x,s.p.z-z)}
export function available(i){
 return i===0||s.lit[0]&&[false,s.notes===3,count(s.rings)===3,count(s.souls)===3,count(s.lit.slice(1,4))===3][i]
}
const tasks=()=>[L("Reveal the seal in the rock","照亮岩石上的印记"),L("Sound the chimes in order","让长厅的音栓依次共鸣"),L("Pass through the three rings","穿过东桥上的三道光环"),L("Gather the wisps","寻回鲸骨林中的浮光"),L("Ring the Meridian bell","让钟城重新鸣响")]
export function task(){
 const i=s.goal
 if(s.lit[4])return count(s.pages)===8?L("Archive complete · Free flight","档案已集齐 · 自由探索"):L("Recover the lost relics","飞往远岛，找回遗物")
 if(i===4&&!available(4))return L("Awaken the three island seals","唤醒三座岛上的岩印")
 return i>0&&i<4&&available(i)?L("Light the seal at ","点亮")+stations[i].name+L("","的岩印"):tasks()[i]
}
function nextGoal(){
 if(!s.lit[0])return 0
 if(count(s.lit)===1)return 1
 if(s.lit[4])return 4
 if(count(s.lit)===4)return 4
 return [1,2,3].filter(i=>!s.lit[i]).sort((a,b)=>footDist(stations[a].x,stations[a].z)-footDist(stations[b].x,stations[b].z))[0]
}
const dest=(x,y,z,name)=>({x,y,z,name})
function taskGoal(){
 let i=s.goal
 if(s.lit[4]){
   const l=logs.filter((v,j)=>!s.pages[j]).sort((a,b)=>footDist(a[0],a[1])-footDist(b[0],b[1]))[0]
   if(l)return dest(l[0],land(l[0],l[1])+1.2,l[1],L("Lost relic","漂流遗物"))
   return null
 }
 if(i===4&&!available(4)){s.goal=nextGoal();return taskGoal()}
 if(i===1&&s.notes<3)return dest(...bells.find(b=>b[3]===s.notes+1).slice(0,3),L("Chime ","音栓 ")+(s.notes+1))
 if(i===2&&count(s.rings)<3){
   let points=hoops.filter((h,j)=>!s.rings[j]).sort((a,b)=>footDist(a[0],a[2])-footDist(b[0],b[2]))
   return dest(...points[0],L("Light ring","穿过光环"))
 }
 if(i===3&&count(s.souls)<3){
  let [x,z]=motes.filter((h,j)=>!s.souls[j]).sort((a,b)=>footDist(...a)-footDist(...b))[0]
  return dest(x,land(x,z)+1.43,z,L("Wisp","浮光"))
 }
 let {x,y,z,name}=stations[i]
 return dest(x,y,z+1.6,name)
}
export function itinerary(){
 let obj=taskGoal()
 if(!obj||s.lit[4])return []
 return [...route(s.p,obj),obj]
}
export function target(){
 let obj=taskGoal()
 if(!obj||s.lit[4]||s.fly>.12||s.goal===0)return obj
 let inFront=s.p.z>obj.z+1.1&&!solids.some(b=>!inside(obj.x,obj.z,b,.2)&&Array.from({length:9},(_,i)=>(i+1)*.1).some(t=>inside(lerp(s.p.x,obj.x,t),lerp(s.p.z,obj.z,t),b,.05)))
 let mark=stations.some(a=>obj.name===a.name)
 if(footDist(obj.x,obj.z)<(mark?13.69:obj.name.startsWith(L('Chime','音'))?13.86:6.6)&&(!mark||inFront))return obj
 let stops=route(s.p,obj)
 let waypoint=stops.find(v=>footDist(v.x,v.z)>1.27)
 if(!waypoint)return obj
 return {...waypoint,name:L("To ","前往")+stations[s.goal].name,walking:true}
}
export function guide(){s.lock=.68;s.guide=9;s.notice=null}
function ang(a,b){return atan2(sin(a-b),cos(a-b))}
const damp=(a,b,h)=>a+ang(b,a)*h
export function moveView(x,y){
 s.yaw+=x;s.pitch=clamp(s.pitch-y,-1.22,1.18);s.lock=0
}
function turn(point,amt){
 if(!point)return
 let dx=point.x-s.p.x,dz=point.z-s.p.z,d=max(1.3,hypot(dx,dz))
 let yaw=atan2(dx,-dz)-(point.walking?0:Math.asin(clamp(lerp(.72,.58,s.focus)/d,0,.79)))
 s.yaw=damp(s.yaw,yaw,amt)
 s.pitch=lerp(s.pitch,point.walking?-.11:clamp(atan2(point.y-s.p.y-1.52,d),-.75,.68),amt)
}
export function getCam(){
 let {yaw,pitch,p,focus,fly}=s
 let forward=vec(sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch))
 let right=vec(cos(yaw),0,sin(yaw))
 let pivot=vec(p.x,s.camHeight+1.61,p.z).addScaledVector(right,lerp(.82,.58,focus)*(1-fly*.89))
 let length=lerp(s.cam,2.66,focus)+fly*2.19
 // Keep the boom on the player's side of solid walls.
 for(let i=.24;i<=length;i+=.26){
  let x=pivot.x-forward.x*i,z=pivot.z-forward.z*i,y=pivot.y-forward.y*i
  if(y<land(x,z)+.22||solids.some(b=>y>b.base&&y<b.top+.08&&inside(x,z,b,.2))){length=i-.22;break}
 }
 length=max(.1,length)
 camera.position.copy(pivot).addScaledVector(forward,-length)
 camera.position.y=max(.4,camera.position.y)
 camera.lookAt(pivot.clone().addScaledVector(forward,13))
 camera.fov=55-focus*8+fly*10+smooth(5,9,s.speed)*2;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 s.hide=length<1.09
 return forward
}
function nearby(){
 const list=stations.map((t,i)=>({...t,z:t.z+1.61,i,bell:false}))
 if(s.lit[0]&&s.notes<3)bells.forEach(([x,y,z,n])=>list.push({x,y,z,n,bell:true,i:1}))
 return list.filter(t=>!s.lit[t.i]&&(!t.bell||t.n>s.notes)&&footDist(t.x,t.z)<14&&(!t.bell?s.p.z>t.z+.59:true))
}
function candidate(){
 let best,score=-999
 for(let o of nearby()){
  let a=abs(ang(atan2(o.x-s.p.x,s.p.z-o.z),s.yaw))
  let priority=-a+(available(o.i)||o.bell?.21:0)+(o.n===s.notes+1?.15:0)
  if(a<.66&&priority>score){score=priority;best=o}
 }
 return best
}
function flash(x,y,z){
 s.wave=.1;U.origin.value.set(x,y,z);s.glint=.57;s.guide=6
}
export function collect(){
 if(s.page==null)return
 let i=s.page
 if(s.pages[i])return
 s.pages[i]=true;let [x,z,name,text]=logs[i]
 notify(L("RELIC   ","遗 物　 ")+count(s.pages)+' / 8',name(),text(),7.6)
 flash(x,land(x,z),z);sound.chord([329.6,440,659,987])
 s.page=null;save()
}
function events(){
 s.page=logs.findIndex(([x,z],j)=>!s.pages[j]&&footDist(x,z)<3.14&&abs(s.p.y-land(x,z))<3)
 if(s.page<0)s.page=null
 if(!s.lit[0])return
 for(let [j,h] of stations.entries()){
  if(!s.lit[j]&&j!==4&&(footDist(h.x,h.z)<16||j===1&&abs(s.p.x+74)<10&&abs(s.p.z-1)<19)&&j!==s.goal&&s.goal!==4){s.goal=j;s.guide=6}
 }
 hoops.forEach(([x,y,z],j)=>{
  if(!s.rings[j]&&abs(x-s.p.x)<1.31&&hypot(z-s.p.z,s.p.y+1.06-y)<2.2){
   s.rings[j]=true;s.goal=2
   flash(x,y,z);sound.chord([330,494,659].slice(0,count(s.rings)))
   if(count(s.rings)===3)notify(L("DAYBREAK","白 昼 塔"),L("A change in the wind","风弦已接通"),L("Follow the bridge to the lighthouse. Light the seal at its foot.","沿着桥到灯塔下，用灯照亮岩印。"))
   save()
  }
 })
 motes.forEach(([x,z],j)=>{
  if(!s.souls[j]&&footDist(x,z)<2.74&&abs(land(x,z)-s.p.y)<3.7){
   s.souls[j]=true;s.goal=3
   flash(x,s.p.y,z);sound.chord([523,659,784].slice(0,count(s.souls)))
   if(count(s.souls)===3)notify(L("WHALEFALL WOOD","鲸 落 林"),L("The wisps return","浮光已归巢"),L("Return to the great ribs and light the seal beneath them.","回到鲸骨下，照亮林中的岩印。"))
   save()
  }
 })
}
function activate(o){
 let {x,y,z,i,n,bell}=o
 s.blocked=true;s.charge=0
 if(bell){
  if(n===s.notes+1){
   s.notes++;sound.chord([220*n,330*n]);flash(x,y,z)
   notify(L("THE FOUNDRY  /  ","铸 潮 厂　 /　")+s.notes+' · 3',n===3?L("A heartbeat in the furnace","炉心重新跳动"):L(n===1?'First echo':'Second echo','第'+['','一','二'][n]+'声回响'),n===3?L("Light the seal at the far end of the hall.","照亮长厅尽头的岩印。"):L("Lower the lamp, then light the next chime.","松开灯键，再照亮下一枚音栓。"),2.6)
  }else{
   s.notes=0;sound.chord([185,130,92])
   notify(L("THE FOUNDRY","铸 潮 厂"),L("Broken harmony","和声中断"),L("Count the bands. Start with one, then two, then three.","数一数横纹。先照一条，再照两条，最后三条。"),4)
  }
 }else{
  s.lit[i]=true;s.checkpoint=i;flash(x,y,z);s.safe=s.p.clone()
  s.goal=nextGoal();sound.chord([110,220,329.63,493.88,659.25,880],.14,.19,4.13)
  let stories=[L("Hold Space to glide. Ride the spirals of wind to climb.","长按空格展开折翼，螺旋风柱能带你升空。"),L("The furnace hums like a heart beneath the sea.","炉膛里传出一声低鸣，像海底的心跳。"),L("The lighthouse turns skyward, tracing an invisible passage.","灯塔转向了天空，照着一条看不见的航线。"),L("The ribs sing in the wind. Something answers in the distance.","鲸骨在风中和鸣。远处，有什么东西回答了它。")]
  if(i===4){s.ending=0;s.notice=null}
  else notify(L("SEAL   /   ","岩 印　 /　 ")+stations[i].name.toUpperCase(),i===0?L("Wings acquired","获得折翼"):count(s.lit)===4?L("The Meridian calls","钟城在召唤"):stations[i].name+L(" awakened","已唤醒"),count(s.lit)===4?L("Cross the long bridge to the Meridian and light the last seal.","沿跨海长桥抵达钟城，照亮最后的岩印。"):stories[i],6)
 }
 save()
}
function scan(dt,forward){
 let o=nearby().filter(t=>available(t.i)||t.bell).map(t=>{
  let v=vec(t.x,t.y,t.z).sub(camera.position)
  let along=v.dot(forward)
  return {...t,d:along,miss:along>0?v.addScaledVector(forward,-along).length():999}
 }).sort((a,b)=>a.miss-b.miss)[0]
 if(o){
  for(let v of solids){
   if(inside(o.x,o.z,v,.28))continue
   for(let j=1;j<=10;j++){
    const f=j/11
    let y=lerp(s.p.y+1.46,o.y,f)
    if(y<v.top&&y>v.base&&inside(lerp(s.p.x,o.x,f),lerp(s.p.z,o.z,f),v)){o=null;break}
   }
   if(!o)break
  }
 }
 let valid=o&&o.miss<(o.bell?1.12:1.46)&&s.focus>.56&&!s.blocked
 U.beam.value.copy(camera.position).addScaledVector(forward,o?.d||12).sub(U.lamp.value).normalize()
 if(valid){
   if(s.last!==o.i+'_'+o.n)s.charge=0
   s.last=o.i+'_'+o.n
   s.charge+=dt/(o.bell?.71:1.48)
   if(s.charge>=1)activate(o)
 }else s.charge=max(0,s.charge-dt*2.4)
}
function tryAxis(axis,amount){
 let p=s.p,was=p[axis]
 p[axis]=clamp(p[axis]+amount,-178,178)
 if(land(p.x,p.z)>p.y+.53||solids.some(b=>p.y<b.top-.39&&p.y+1.48>b.base&&inside(p.x,p.z,b,.245)))p[axis]=was
}
export function jump(){s.jump=.15}
export function update(dt,t,avatar){
 s.elapsed+=dt
 let {p,v}=s,hold=keys.has('KeyF')||keys.has('Mouse')
 if(!hold)s.blocked=false
 s.focus=lerp(s.focus,hold?1:0,1-Math.exp(-12*dt))
 let dx=+keys.has('ArrowRight')-keys.has('ArrowLeft'),dy=+keys.has('ArrowDown')-keys.has('ArrowUp')
 if(dx||dy)moveView(dx*dt*1.7,dy*dt*1.21)
 if(s.lock>0||keys.has("KeyQ")){turn(target(),1-Math.exp(-10*dt));s.lock-=dt}
 else if(hold&&!s.blocked&&!dx&&!dy)turn(candidate(),1-Math.exp(-6.9*dt))
 let sx=+keys.has('KeyD')-keys.has('KeyA'),sz=+keys.has('KeyW')-keys.has('KeyS'),sprint=keys.has('ShiftLeft')||keys.has('ShiftRight')
 let jumpKey=keys.has('Space')
 if(s.grounded)s.coyote=.135
 else s.coyote-=dt
 if(s.jump>0&&s.coyote>0){
  s.grounded=false;s.coyote=0;s.jump=0;v.y=s.lit[0]?8.4:6.9;sound.note(116,.08,.3)
 }
 s.jump-=dt
 let updraft=vents.some(([x,z])=>footDist(x,z)<3.78&&p.y<max(land(x,z),0)+42)
 let gliding=jumpKey&&s.lit[0]&&!s.grounded&&(v.y<7.88||s.fly>.05)
 if(s.lit[4]&&jumpKey&&!s.grounded)gliding=true
 if(gliding&&s.fly<.03)sound.chord([164.81,329.63,440,659.25],.093,.127,5)
 s.fly=lerp(s.fly,gliding?1:0,1-Math.exp(-9*dt))
 let sp=hold?2.6:gliding?sprint?21:13:sprint?8.9:keys.has('KeyZ')?1.68:4.82
 if(gliding&&!updraft&&!sz&&!sx&&!s.lit[4])sz=1
 let aim=atan2(sx,sz)+s.yaw,f=1-Math.exp(-dt*(s.grounded?15:6.6))
 v.x=lerp(v.x,sx||sz?sp*sin(aim):0,f);v.z=lerp(v.z,sx||sz?-sp*cos(aim):0,f)
 s.speed=hypot(v.x,v.z)
 if(hold||sx||sz)s.face=damp(s.face,hold?s.yaw:aim,1-Math.exp(-16*dt))
 if(gliding){
  v.y=updraft?lerp(v.y,14,dt*4):s.lit[4]?lerp(v.y,p.y<115?10:0,dt*4):max(-1.42,v.y-15*dt)
 }else v.y=max(-38,v.y-20*dt)
 let old=p.clone()
 tryAxis('x',v.x*dt);tryAxis('z',v.z*dt)
 if(s.grounded){
  // The low rails keep a walking player on the deck. Jumping clears them.
  for(let b of bridges){
   let [d,y,u]=segment(old.x,old.z,b)
   let [to]=segment(p.x,p.z,b)
   if(u>.035&&u<.965&&d<=b[2]*.5&&to>b[2]*.5-.21&&to>d&&abs(old.y-y)<.17&&land(p.x,p.z)<y-.36){
    let a=atan2(b[1][2]-b[0][2],b[1][0]-b[0][0]),l=(p.x-old.x)*cos(a)+(p.z-old.z)*sin(a)
    p.x=old.x+l*cos(a);p.z=old.z+l*sin(a)
   }
  }
 }
 let h=ground(p.x,p.z,old.y)
 p.y+=v.y*dt
 if(p.y<=h+(s.grounded?.26:0)&&v.y<=0){
  if(!s.grounded&&v.y< -5)sound.step(true)
  s.grounded=true;p.y=h;v.y=0
  if(h>1&&s.safe.distanceTo(p)>3.7)s.safe.copy(p)
 }else s.grounded=false
 if(p.y<.29){
  p.copy(s.safe);v.set(0,0,0);s.grounded=true;s.camHeight=p.y
  s.glint=.84;sound.note(88,.23,1.62);notify(L("UNDERTOW","潮 汐 回 溯"),L("Back on shore","回到岸上"),L("Press R to return to your last seal at any time.","按 R 可随时返回上一个岩印。"),2.65)
 }
 s.camHeight=lerp(s.camHeight,p.y,1-Math.exp(-dt*(s.grounded?14:21)))
 let forward=getCam()
 avatar.root.visible=!s.hide
 avatar.update(dt,t,s)
 events();scan(dt,forward)
 s.guide-=dt
}
