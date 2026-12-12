import * as T from '../vendor/three.module.js'
import {rng,vec,noise,clamp,PI,sin,cos,TAU} from './land.js'
import {scene,mat,pigment,paint} from './render.js'
export const R=rng(144), cube=new T.BoxGeometry(1,1,1), sphere=new T.SphereGeometry(1,16,12)
const cyls=new Map()
export function cylGeo(n=12,t=1,b=1){
 const key=[n,t,b].join(',')
 if(!cyls.has(key))cyls.set(key,new T.CylinderGeometry(t,b,1,n))
 return cyls.get(key)
}
export function group(parent=scene,x=0,y=0,z=0){
 let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
export function mesh(parent,geo,color,mode,x=0,y=0,z=0,sx=1,sy=1,sz=1){
 let m=new T.Mesh(pigment(geo.clone(),color,mode),mat)
 m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m
}
const dummy=new T.Object3D(), up=vec(0,1,0)
const batches=new Map()
export function item(geo,x,y,z,w,h,d,c,m=0,ry=0,rz=0,rx=0){
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
 if(ry?.isQuaternion)dummy.quaternion.copy(ry)
 else dummy.rotation.set(rx,ry,rz,'YXZ')
 dummy.updateMatrix()
 const key=geo.id+'|'+Math.floor(x/96)+'|'+Math.floor(z/96)
 let batch=batches.get(key)
 if(!batch)batches.set(key,batch={geo,matrices:[],data:[]})
 batch.matrices.push(...dummy.matrix.elements);batch.data.push(...paint(c),m)
}
export function flush(){
 for(let {geo,matrices,data} of batches.values()){
  let g=new T.BufferGeometry();g.index=geo.index; for(let [k,v] of Object.entries(geo.attributes))g.setAttribute(k,v)
  let m=new T.InstancedMesh(g,mat,data.length/4)
  m.instanceMatrix.array.set(matrices);g.setAttribute('pigment',new T.InstancedBufferAttribute(new Float32Array(data),4))
  m.computeBoundingSphere();scene.add(m)
 }
 batches.clear()
}
export function box(x,y,z,w,h,d,c,m=0,ry=0,rz=0,rx=0){item(cube,x,y,z,w,h,d,c,m,ry,rz,rx)}
export function cylinder(x,y,z,r,h,c,m=3,n=12,t=1,ry=0,rz=0,rx=0){item(cylGeo(n,t),x,y,z,r,h,r,c,m,ry,rz,rx)}
export function rod(a,b,r,c,m=3,square=false){
 let u=vec(...a),v=vec(...b),mid=u.clone().lerp(v,.5),q=new T.Quaternion().setFromUnitVectors(up,v.clone().sub(u).normalize())
 item(square?cube:cylGeo(7),mid.x,mid.y,mid.z,r,v.distanceTo(u),r,c,m,q)
}
export function tubePath(points,r,c,m=3){
 let curve=new T.CatmullRomCurve3(points.map(a=>vec(...a)))
 let geo=new T.TubeGeometry(curve,points.length*4,r,6,false)
 const obj=new T.Mesh(pigment(geo,c,m),mat);scene.add(obj);return obj
}
export function boulder(seed,detail=5,face=false){
 let geo=new T.IcosahedronGeometry(1,detail),pos=geo.attributes.position
 let f=v=>Math.sign(v)*Math.pow(Math.abs(v),.63)
 for(let i=0;i<pos.count;i++){
  let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  let a=1+.18*noise(x*2+z+seed,y*2+z*2)+.08*noise(z*4+y*3,x*5+seed)+.04*noise(x*9+seed,y*12+z*4)
  let front=face&&z>.62
  pos.setXYZ(i,f(x)*a+y*.12,f(y)*a-x*.18,f(z)*(front?1+.13*(a-1):a))
 }
 geo.computeVertexNormals()
 return geo
}
const rocks=[boulder(1,4),boulder(5,3),boulder(184,5),boulder(26,2),boulder(98,1)]
export function rock(x,y,z,w,h,d,c=0x9da1a3,a=R(0,TAU),tilt=R(-.32,.32),idx=w>2?Math.floor(R(0,3)):w>.6?3:4){
 item(rocks[idx],x,y,z,w,h,d,c,1,a,tilt)
}
export function rawGeo(p,n,uv,idx,cols){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(cols)g.setAttribute('pigment',new T.Float32BufferAttribute(cols,4))
 g.setIndex(idx)
 if(n)g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 else g.computeVertexNormals()
 return g
}
export function addGeo(g){let m=new T.Mesh(g,mat);scene.add(m);return m}
export const iron=0x3b4144,bronze=0xa87744,ivory=0xc3b49a,roof=0x703b30,gold=[1.88,1.24,.51],blue=[.44,1.39,1.72],black=0x212731
