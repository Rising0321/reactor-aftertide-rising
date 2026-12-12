import * as T from '../vendor/three.module.js'
import {R,box,rod,rock,group,mesh,iron,bronze,ivory,black,gold,cube,sphere,item,cylinder} from './model.js'
import {block,land,PI,TAU,sin,cos,vec,abs} from './land.js'
import {scene} from './render.js'
const scans=[]
export async function loadRock(source){
 const response=await fetch(source||'assets/quarry.bin')
 if(!response.ok)throw Error('Could not load rock geometry ('+response.status+')')
 const bytes=await response.arrayBuffer()
 const next=[]
 let offset=0
 for(let j=0;j<3;j++){
  let head=new Uint32Array(bytes.slice(offset,offset+8));offset+=8
  let [n,m]=head
  const data=new Int16Array(bytes,offset,n*8)
  const g=new T.BufferGeometry(), ib=new T.InterleavedBuffer(data,8)
  g.setAttribute('position',new T.InterleavedBufferAttribute(ib,3,0,true))
  g.setAttribute('normal',new T.InterleavedBufferAttribute(ib,3,3,true))
  g.setAttribute('uv',new T.InterleavedBufferAttribute(ib,2,6,true))
  g.setIndex(new T.BufferAttribute(new Uint16Array(bytes,offset+n*16,m),1))
  offset+=m*2+n*16
  next.push(g)
 }
 if(offset!==bytes.byteLength)throw Error('Incomplete rock geometry')
 // Each instanced batch has its own pigment buffer but shares its source index.
 // Replace the mesh only after all three HD scans decoded successfully.
 if(scans.length)scene.traverse(obj=>{
  if(!obj.isInstancedMesh)return
  const old=obj.geometry
  const j=scans.findIndex(scan=>scan.index===old.index)
  if(j<0)return
  const geo=new T.BufferGeometry()
  geo.setIndex(next[j].index)
  for(const [name,attribute] of Object.entries(next[j].attributes))geo.setAttribute(name,attribute)
  geo.setAttribute('pigment',old.attributes.pigment)
  obj.geometry=geo
  obj.computeBoundingSphere()
  old.dispose()
 })
 scans.splice(0,scans.length,...next)
}
function face(i,x,y,z,w,h,d,turn=0,roll=0,tilt=0,c=0x8e8b82){
 item(scans[i],x,y,z,w,h,d,c,i===2?1:i+14,turn,roll,tilt)
}
export function cave(){
 // Roof falls away from the torch. The north-eastern slit opens onto the sea.
 face(1,-18.6,18.8,77.8,12,9.4,5.6,1.28,.09,-.12)
 face(1,15.2,19.2,77,13.2,9.8,6.7,-1.57,.0,-.18)
 face(0,-10.67,22.2,69.4,10.9,5.6,5.4,.18,-.16)
 face(0,-10.3,15.7,71.8,2.27,3,2.17,1.52,.42,-.06)
 face(0,-13.9,17.4,80,3.85,4.35,4.5,.47,-.55,.27)
 face(0,6.63,16.4,72.4,3.2,4.9,4.6,1.13,.32,-.22)
 face(0,-1.5,25.3,81,10.8,4.38,9.7,.42,.05,.19)
 face(2,-12,19.7,91,9,8,6,1.62)
 face(2,9,18.5,90,8,7,4.2,-1.31,.0,.06)
 for(let j=0;j<22;j++){
  let x=j%2?7.02+R(0,4):-13.8-R(0,3.5),z=R(64,92),y=land(x,z)
  face(2,x,y+R(-.88,1.8),z,R(1.4,4.6),R(1.3,3.2),R(1,3.1),R(0,TAU),R(-.62,.62))
 }
 for(let j=0;j<1100;j++){
   let x=R(-11.8,4.4),z=R(66.3,88.2),h=land(x,z)
   let size=R(.027,.29)*(x< -7||x>3.3||z<71.3&&x< -2.9?2.45:.74)
   rock(x,h-size*.27,z,size,size*R(.44,.91),size*.83,0x9c9a90)
 }
}
export function ravine(){
 for(let [x,z,y,w,h,d,a] of [[-51,-123,9,19,25,15,.3],[43,-122,10,20,34,19,-.36],[-36,-107,5,15,18,13,.19],[29,-113,8,18,25,9,.19],[-19,-117,9,16,17,13,-.4],[31,-142,11,27,45,16,.2],[-97,-14,6,17,19,21,.62],[93,-18,3,22,14,17,.61]]){
  face(2,x,y,z,w,h,d,a)
 }
 for(let k=0;k<44;k++){
  let a=R(0,TAU),r=R(202,290)
  face(2,sin(a)*r,4,cos(a)*r,R(12,48),R(12,82),R(7,26),a+PI,R(-.13,.13))
 }
}
