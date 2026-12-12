import * as T from '../vendor/three.module.js'
import {scene,pigment,mat} from './render.js'
import {box,rod,group,iron,bronze,ivory,item,cylinder,black,mesh,R,cube,gold,sphere} from './model.js'
import {land,PI,vec,TAU,sin,cos,logs} from './land.js'
import {ring,moving,lights} from './city.js'

// The telemetry dish, the engine carcass, the exposure gates and the bell
// stand on the four outer headlands. Each is visible from the flight path.
export function sculptures(){
 const x=-139,z=66,y=land(x,z)
 for(let q of [-1,1])for(let r of [-1,1]){
   rod([x+q*6,y-7,z+r*6],[x+q*1.1,y+14,z+r*1.1],.57,iron,3,true)
   rod([x+q*6,y-6,z+r*6],[x-q*1.1,y+14,z-r*1.1],.28,iron,3,true)
 }
 let g=group(scene,x,y+14,z)
 let profile=[]
 for(let i=0;i<=30;i++)profile.push(new T.Vector2(i*.52,i*i*.0078))
 mesh(g,new T.LatheGeometry(profile,72),0x756d60,0)
 for(let i=0;i<=8;i++){
   let r=(i+1)*1.74
   ring(g,0,r*r*.0289,0,r,.082,iron,3,72).rotation.x=PI/2
 }
 for(let k=0;k<40;k++){
  let arm=group(g);arm.rotation.y=k*TAU/40
  for(let j=0;j<4;j++){
   let p=1.7+j*3.86
   let beam=mesh(arm,cube,iron,3,p,p*p*.029-.18,0,4.14+Math.pow(p*.081,2),.21,.24)
   beam.rotation.z=Math.atan(.058*p)
  }
  if(k%10===0){
   let beam=mesh(arm,cube,iron,3,7,10.7,0,15.99,.16,.17)
   beam.rotation.z=-.55
  }
 }
 mesh(g,sphere,bronze,11,0,14.6,0,1.44,1.93,1.44)
 mesh(g,sphere,gold,4,0,15.97,0,.87,.87,.87)
 g.rotation.z=-.86;moving.push(t=>g.rotation.x=.4*sin(.21*t))
 const turbine=group(scene,65,land(65,105)+5.5,111)
 for(let j=0;j<16;j++){
  ring(turbine,0,0,-2.66+j*.68,7.53+j*.114,j%4?.082:.21,j%4?iron:bronze,3,68)
 }
 for(let j=0;j<43;j++){
  const b=group(turbine);b.rotation.z=j*TAU/43
  mesh(b,cube,iron,3,0,8.51,2.53,.159,.17,10.54).rotation.x=-.155
  if(j>5)mesh(b,cube,j%2?ivory:bronze,0,.37,5,3.38,.96,6.62,.21).rotation.set(.1,.62,.29)
 }
 turbine.rotation.y=.4;turbine.rotation.x=-.49;turbine.rotation.z=.25
 mesh(turbine,sphere,black,3,0,0,3.38,2.13,2.13,3.45)
 const gates=group(scene,111,land(111,-91),-91)
 for(let i=0;i<12;i++){
   let a=group(gates,0,0,-i*1.9)
   a.rotation.z=.047*i
   for(let q of [-1,1])mesh(a,cube,iron,3,q*7,7,0,.53,35,.69)
   mesh(a,cube,iron,3,0,24,0,14,.66,.62)
   mesh(a,cube,gold,4,0,23.61,0,14,.048,.15)
 }
 const bell=group(scene,0,land(0,-155)+10,-155)
 let lathe=[[.1,12],[1.9,11.5],[4.1,9.9],[4.5,9.42],[4.8,7],[5,4.6],[6,1.5],[7,0],[7.2,-.35],[7.1,-.6],[6.6,-.63],[6.48,-.23],[5.3,1.5],[4.5,4.7],[4.1,8.6],[.1,10.8]]
 mesh(bell,new T.LatheGeometry(lathe.map(a=>new T.Vector2(...a)),82),bronze,11)
 for(let y of [1.38,1.57,1.92,7.81,8.24])ring(bell,0,y,0,y<3?6.11:4.78,.084,black,3).rotation.x=PI/2
 moving.push(t=>bell.rotation.z=sin(t*.58)*.132)
 for(let q of [-1,1]){
  box(0,55,-155,20,1.46,2.7,black,3)
  cylinder(q*9.1,36,-155,1.41,39,iron)
  rod([0,55,-155],[q*.27,49,-155],.18,bronze)
 }
}
