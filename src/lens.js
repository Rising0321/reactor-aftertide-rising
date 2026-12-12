import {L} from './lang.js'
import {camera,U,renderer,draw} from './render.js'
import {vec,clamp,sin,cos} from './land.js'
import {el} from './chart.js'
import {keys} from './play.js'
let yaw,pitch,filter,avatar,prior
const films=()=>[L("DUNE","DUNE　沙金"),L("PLATINUM","PLATINUM　铂银"),L("CARBON","CARBON　炭印")]
function info(){
 el('film').textContent=films()[filter]+'　　 '+(Math.round(18/Math.tan(camera.fov*Math.PI/360)))+' mm'
}
export function enterLens(actor){
 avatar=actor
 let d=camera.getWorldDirection(vec())
 yaw=Math.atan2(d.x,-d.z)
 pitch=Math.asin(d.y)
 prior=[U.plate.value,avatar.root.visible]
 filter=U.plate.value>.5?0:1
 U.plate.value=1-filter
 el('lens').hidden=false;info()
}
export function leaveLens(){
 U.plate.value=prior[0];avatar.root.visible=prior[1]
 el('lens').hidden=true
}
export function lensKey(k){
 if(k==='KeyV')el('lens').hidden=!el('lens').hidden
 if(k==='KeyH')avatar.root.visible=!avatar.root.visible
 if(k==='KeyT'){filter=(filter+1)%3;U.plate.value=1-filter;info()}
 if(k==='Enter'){
  draw()
  let a=document.createElement('a')
  a.download='AFTERTIDE_'+Date.now()+'.png'
  a.href=renderer.domElement.toDataURL('image/png')
  a.click()
  el('film').textContent=L("CAPTURED   /   PNG","已拍摄　 /　 PNG")
  setTimeout(info,1600)
 }
}
export function lensTurn(dx,dy){yaw+=dx;pitch=clamp(pitch-dy,-1.55,1.55)}
export function zoom(n){camera.fov=clamp(camera.fov+n*.046,12,100);info()}
export function lensTick(dt){
 let speed=dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?27:4.5)
 const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
 lensTurn(dt*axis('ArrowRight','ArrowLeft'),dt*axis('ArrowDown','ArrowUp'))
 let front=vec(sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch)),right=vec(cos(yaw),0,sin(yaw))
 let p=camera.position
 p.addScaledVector(front,speed*axis('KeyW','KeyS')).addScaledVector(right,speed*axis('KeyD','KeyA'))
 p.y+=speed*axis('KeyE','KeyQ')
 p.y=clamp(p.y,.35,185);p.x=clamp(p.x,-190,190);p.z=clamp(p.z,-190,190)
 camera.lookAt(p.clone().add(front));camera.updateProjectionMatrix();draw()
}
