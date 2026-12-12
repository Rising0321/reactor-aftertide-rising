import {L} from './lang.js'
import {solids,inside,ground,land,bridges,segment,stations,abs,clamp,min,max,hypot} from './land.js'
// One-metre samples on the walking surface. Each pursuit builds a reverse
// shortest-path tree so the player can wander off course without a new search.
const w=264,h=286,N=w*h,at=(x,z)=>Math.round(x)+132+(Math.round(z)+169)*w
const X=i=>i%w-132,Z=i=>Math.floor(i/w)-169
let Y=new Float32Array(N),W=new Float32Array(N),cost=new Float64Array(N),next=new Int32Array(N)
const dirs=[-1,1,w,-w,w-1,w+1,-w-1,-w+1]
export function samplePaths(){
 for(let i=0;i<N;i++){
  let x=X(i),z=Z(i),y=ground(x,z)
  if(y<.94||solids.some(b=>inside(x,z,b,.68)&&b.base<=y+1.48))continue
  let weight=1.21
  for(let b of bridges){
   let [d,sy]=segment(x,z,b)
   if(abs(y-sy)<.14&&d<b[2]*.5)weight=.89+.41*d*d
  }
  Y[i]=y;W[i]=weight
 }
}
let last=-1
function field(goal){
 if(last===goal)return
 last=goal
 cost.fill(Infinity);next.fill(-1)
 const heap=[]
 function push(k,v){
  let i=heap.length
  while(i){
   let j=(i-1)>>1
   if(heap[j][1]<=v)break
   heap[i]=heap[j];i=j
  }
  heap[i]=[k,v]
 }
 function pop(){
  let root=heap[0],a=heap.pop()
  if(heap.length){
   let i=0
   while(i*2+1<heap.length){
    let j=i*2+1
    if(j+1<heap.length&&heap[j+1][1]<heap[j][1])j++
    if(heap[j][1]>=a[1])break
    heap[i]=heap[j];i=j
   }
   heap[i]=a
  }
  return root
 }
 cost[goal]=0;push(goal,0)
 while(heap.length){
  let [i,d]=pop()
  if(cost[i]<d)continue
  for(let k=0;k<8;k++){
   let j=i+dirs[k]
   if(!W[j]||abs(X(j)-X(i))>1)continue
   let rise=abs(Y[j]-Y[i])
   if(rise>(k<4?.93:1.19))continue
   let updated=d+W[j]*(k<4?1:1.414)+rise*rise*6
   if(updated<cost[j]){next[j]=i;cost[j]=updated;push(j,updated)}
  }
 }
}
function nearest(x,z,filter){
 let best=-1,d=99
 for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
  let k=at(x+a,z+b)
  if(!W[k]||filter&&cost[k]===Infinity)continue
  let dist=(X(k)-x)**2+(Z(k)-z)**2
  if(dist<d){best=k;d=dist}
 }
 return best
}
function clear(a,b){
 let x=X(a),z=Z(a),dx=X(b)-x,dz=Z(b)-z,n=Math.ceil(hypot(dx,dz)*2)
 let old=a
 for(let j=1;j<=n;j++){
  let k=at(x+dx*j/n,z+dz*j/n)
  if(!W[k]||W[k]>1.56||abs(Y[k]-Y[old])>1.07)return false
  old=k
 }
 return true
}
export function route(p,goal){
 let isStone=stations.some(a=>goal.name===a.name)
 let dest=nearest(goal.x,goal.z+(isStone?4:goal.name.startsWith(L('Chime','音'))?2:0),false)
 if(dest<0)return []
 field(dest)
 let start=nearest(p.x,p.z,true)
 if(start<0)return []
 let result=[]
 for(let i=start;next[i]>=0&&result.length<100;){
   let j=next[i]
   for(let n=1;n<19&&next[j]>=0&&clear(i,next[j]);n++)j=next[j]
   result.push({x:X(j),z:Z(j),y:Y[j]+1.37});i=j
 }
 return result
}
