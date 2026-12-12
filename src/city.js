import * as T from '../vendor/three.module.js'
import {bridges,land,PI,TAU,vec,cos,sin,hypot,block,floors,stations,motes,logs,vents,hoops,bells,abs,max,min} from './land.js'
import {R,box,cylinder,cylGeo,sphere,rod,tubePath,item,rock,iron,bronze,ivory,roof,black,gold,blue,group,mesh,cube,boulder,rawGeo} from './model.js'
import {scene,mat,pigment,U} from './render.js'
const glass=0xe7b478, stone=0x938978
export const moving=[],landmarks=[],collectibles=[],lights=[],fans=[]
export function ring(parent,x,y,z,r,width,c,m=11,seg=96,arc=TAU){
 return mesh(parent,new T.TorusGeometry(r,width,6,seg,arc),c,m,x,y,z)
}
const warm=()=>R()<.56?[R(.97,1.55),R(.57,.98),R(.26,.48)]:[.25,.286,.29]
function meridian(){
 for(let sign of [-1,1]){
  // Breakwater and great slit. Each pier is built up in folded sheets.
  for(let j=0;j<14;j++){
   let t=j/13,h=88*Math.pow(1-t,.68)+17+R(-3,2.5),x=sign*(7.98+j*2.45),z=-124-j*1.75
   let body=R(.17,.3)
   box(x,6+h*.5,z,2.509,h,36,[body,body*.95,body*.83],0)
   block(x,z,2.45,36,5,h+6)
   for(let k=0;k<3;k++){
    let xx=x+sign*(k-1)*.74
    box(xx,6+h*.5,z+18.14,.24,h,.36,iron,3)
    if(k!==0)box(xx-sign*.136,6+h*.5,z+18.28,.04,h,.12,bronze,11)
   }
   for(let k=0;k<h/3.8;k++){
    let l=R()>.92?gold:0x292826
    box(x,k*3.63+6.08,z+18.14,2.14,.067,.24,l,Array.isArray(l)?4:3)
   }
   if(j%3===0){
    cylinder(x,h+9.22,z+16,.069,9.6,iron,3,6,.4)
    cylinder(x,h+14.2,z+16,.093,.33,gold,4,6)
   }
  }
  for(let j=0;j<32;j++){
   let z=-105-j*1.21,x=sign*6.36
   box(x,60,z,.81,88,.45,0x292824)
   box(x-.48*sign,58,z,.081,82,.13,j%6?bronze:gold,j%6?11:4)
  }
  for(let j=0;j<5;j++){
   let z=-101-j*4.85
   box(5.15*sign,29,z,.37,18,.72,iron)
   box(5.15*sign,38,z,.54,.125,.88,gold,4)
  }
 }
 for(let j=0;j<11;j++){
  let z=-104-j*2.58
  box(0,44,z,14,.74,.83,black)
  box(0,43.44,z,11,.08,.16,gold,4)
 }
 for(let i=0;i<2;i++){
   let x=i?1.4:-1.4
   box(x,32,-133,.17,72,.17,gold,4)
   box(x,21.996,-108,.091,.087,30,bronze,11)
 }
 let total=group(scene,0,72,-88)
 const orb=mesh(total,new T.SphereGeometry(1,96,72),0x060607,1,0,0,0,23.1,23.1,23.1)
 ring(total,0,0,3,23.44,.36,[3.15,2.84,2.38],4,200)
 ring(total,0,0,0,24.59,.041,gold,4,220)
 for(let j=0;j<3;j++){
   let g=group(total)
   let r=ring(g,0,0,0,25+j*3.89,.078,0xc9c0a0,11,192)
   moving.push(t=>{g.rotation.y=sin(t*.081+j)*1.54;g.rotation.x=cos(t*.16+j)*.91})
 }
 moving.push(t=>{total.position.y=72+sin(t*.28)*1.66})
 for(let j=0;j<64;j++){
   let a=R(0,TAU),r=R(35,84),w=R(.37,2.54)
   let x=sin(a)*r,y=R(68,132),z=-149+cos(a)*r*.66
   if(abs(x)<22&&y<102)continue
   rock(x,y,z,w*.72,w*R(.7,4.1),w*.59,0x656256)
 }
}
const cloth=new T.PlaneGeometry(1,1,14,6)
export function flag(x,y,z,sign=1,scale=1){
 let w=scale*3.2,h=scale*1.12
 box(x+sign*w*.52,y,z,w,.055,.057,bronze,11)
 item(cloth,x+sign*w*.5,y-h*.5,z,w,h,1,0xa93721,12,sign<0?PI:0)
 item(cloth,x+sign*w*.5,y-h*.82,z,w,.09,1,0xf5aa55,12,sign<0?PI:0)
}
export function post(x,y,z,s=1){
 cylinder(x,y+1.64*s,z,.088*s,3.28*s,iron,3,9,.65)
 for(let [h,r,b] of [[.24,.18,.48],[2.59,.18,.17],[3.17,.27,.12],[3.32,.108,.19]])cylinder(x,y+h*s,z,r*s,b*s,bronze,11)
 cylinder(x,y+2.875*s,z,.133*s,.49*s,gold,4,10)
 for(let q of [-1,1])box(x+q*.138*s,y+2.88*s,z,.036,.51*s,.04,iron,3)
 lights.push([x,y+2.91*s,z,1.26*s,0xffb559])
}
function rail([a,b,w],id){
 let p=vec(...a),v=vec(...b).sub(p),len=v.length(),n=Math.ceil(len/3),d=v.clone().normalize(),right=vec(-d.z,0,d.x).normalize(),u=vec().crossVectors(right,d)
 let q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,u,d.clone().negate()))
 const point=(x,y,t)=>p.clone().addScaledVector(v,t).addScaledVector(right,x).addScaledVector(u,y)
 let plank=(x,y,t,W,H,L,c,m=3)=>box(...point(x,y,t).toArray(),W,H,L,c,m,q)
 plank(0,-.52,.5,w,.96,len,stone,0)
 for(let i=0;i<n*4;i++){
  plank(0,-.028,(i+.5)/(n*4),w-.11,.075,len/(n*4)-.03,R()<.6?0x675344:0x827161,0)
 }
 for(let j of [-1,1]){
  plank(j*.84,.058,.5,.115,.116,len+.33,iron)
  plank(j*w*.485,.08,.5,.19,.21,len,iron)
  for(let h of [.48,.96])plank(j*w*.485,h,.5,.092,.076,len,bronze,11)
  for(let i=0;i<=n;i++){
   let t=i/n
   plank(j*w*.485,.48,t,.135,1.24,.14,iron)
   if(i%4===1)post(...point(j*w*.47,0,t).toArray(),.87)
   if(i%3===0){
    let pt=point(j*w*.37,0,t)
    cylinder(pt.x,pt.y/2-1,pt.z,.43,pt.y+2,stone,0,8,1.23)
    for(let k of [-1,1])rod([pt.x,pt.y-4.7,pt.z],point(j*w*.39,-.88,t+k*1.5/n).toArray(),.35,iron,3,true)
   }
  }
  plank(j*w*.48,-1,.5,.24,.44,len,iron)
 }
 if(id===4||id===1||id===2){
  let i=0,pts=[]
  for(;i<=n;i+=4){
   let f=point(-w*.51,0,i/n)
   cylinder(f.x,f.y+3.02,f.z,.1,6.46,iron)
   box(f.x,f.y+5.57,f.z,1.77,.13,.21,iron,3,q)
   if(i>0)pts.push(point(-w*.51,4.48,(i-2)/n).toArray())
   pts.push([f.x,f.y+5.92,f.z])

  }
  tubePath(pts,.034,black)
 }
}


function foundry(){
 const X=-74
 box(X,6.74,1,20,.79,36,0x8d8273)
 floors.push({x:X,z:1,w:10,d:18,top:7.135})
 for(let j of [-1,1]){
  let x=X+j*10
  block(x,1,.48,36,4,20)
  box(x,7.78,1,.61,1.6,36,stone)
  for(let i=0;i<=9;i++){
   let z=-17+4*i
   box(x,13,z,.53,12,.41,iron,3)
   box(x+j*.04,8,z,.88,2,.81,stone)
   box(x,18.7,z,.88,.24,.82,bronze,11)
   for(let k=0;k<2;k++)rod([x-j*.21,14+k*2,z],[x-j*(4.1+k*2),18.4,z],.14,iron,3,true)
   rod([x,19,z],[X,23.28,z],.2,iron,3,true)
   rod([x,18.57,z],[X,18.57,z],.18,iron,3,true)
   for(let u=1;u<5;u++){
     let xx=x-j*u*2
     rod([xx,18.59,z],[xx,19+u*.855,z],.048,bronze)
     rod([xx,18.59,z],[xx+2*j,18.15+u*.855,z],.048,iron)
   }
   if(i===9)break
   for(let k=0;k<4;k++){
     let h=9.73+k*2.34
     box(x,h,z+2,.115,2.31,3.94,R()<.29?[.97,.65,.32]:[.212,.32,.37],5)
     for(let s=1;s<=4;s++)box(x,h,z+s*.8,.192,2.35,.061,bronze,3)
     box(x,h,z+2,.17,.064,4,iron,3)
     box(x,h+1.17,z+2,.27,.14,4,iron,3)
   }
   if(i%3===1){
     cylinder(x-j*.98,13,z,.16,11,bronze,11)
     for(let k=0;k<8;k++)cylinder(x-j*.98,8.16+k*1.35,z,.25,.14,iron)
   }
  }
  box(X+j*5,21.28,1,11.22,.21,37,0x46545a,3,0,-j*.4)
  for(let i=0;i<63;i++)box(X+j*5,21.43,-17+i*.586,11.34,.11,.089,bronze,3,0,-j*.4)
  for(let k=0;k<3;k++){
   cylinder(x+j*.7,8.4+k*.47,1,.17,37,k===1?bronze:iron,3,10,1,0,0,PI/2)
  }
  for(let i=0;i<10;i++){
    let z=18.91-i*3.93
    let s=X+j*5.4
    cylinder(s,17.23,z,.034,2.6,iron)
    cylinder(s,15.91,z,.53,.42,bronze,11,12,.28)
    cylinder(s,15.65,z,.27,.22,gold,4)
    lights.push([s,15.56,z,2,0xffaa56])
  }
  for(let side of [-1,1]){
    let z=1+18*side
    block(X+j*6.8,z,6.4,.51,6,19)
    box(X+j*6.8,12.9,z,6.5,11.7,.52,iron,3)
    for(let k=0;k<5;k++){
     let s=X+j*(4.16+k*1.23)
     box(s,13.2,z,1,8.7,.68,warm(),5)
     for(let t=0;t<7;t++)box(s,9.47+t*1.27,z,1,.083,.75,iron,3)
    }
    box(X+j*3.49,12,z,.47,10,.86,bronze,11)
    rod([X+3.6*j,14,z],[X+1.2*j,16.8,z],.27,iron,3,true)
    box(X,17.56,z,7,2.15,.69,iron,3)
    for(let k=0;k<5;k++)box(X,16.58+k*.45,z,7,.088,.83,bronze,11)
  }
  for(let k=0;k<3;k++){
    let z=-4+k*8
    cylinder(X+j*7.35,9.2,z,1.09,4,0x936749,11,16)
    item(sphere,X+j*7.35,11.2,z,1.095,.78,1.095,iron,3)
    for(let k=0;k<6;k++)cylinder(X+j*7.35,7.4+k*.69,z,1.176,.11,iron)
    block(X+j*7.35,z,2.2,2.2,6,11.89,true)
  }
 }
 for(let i=0;i<4;i++){
  let h=26+R(3,16),z=12-10*i
  cylinder(-89,h*.5+6,z,2.45,h,0x874d37,0,16,.62)
  block(-89,z,5,5,1,h+6,true)
  for(let k=0;k<9;k++)cylinder(-89,6+h*(1-k/12),z,1.74+k*.087,.41,k%2?iron:stone)
  cylinder(-89,h+5.6,z,1.69,2.7,iron)
  cylinder(-89,h+7,z,.88,.15,gold,4)
 }
 for(let q of [-1,1]){
   const turbine=group(scene,X+q*6.8,13.5,19.6)
   ring(turbine,0,0,0,2.77,.25,iron)
   ring(turbine,0,0,0,2.42,.085,bronze)
   for(let j=0;j<12;j++){
     let a=j*PI/6
     mesh(turbine,cube,iron,3,1.27*cos(a),1.27*sin(a),0,2.5,.44,.16).rotation.set(.45,.0,a,'ZXY')
   }
   mesh(turbine,sphere,bronze,11,0,0,0,.65,.65,.48)
   moving.push(t=>turbine.rotation.z=t*q*.65)
 }
}
function beacon(){
 let x=94,z=8
 for(let j=0;j<5;j++){
  let r=6-j*.6,h=9+j*7.6
  cylinder(x,h+3.8,z,r,7.6,j%2?0x9a4737:ivory,0,24,(r-.6)/r)
  cylinder(x,h,z,r+.4,.59,iron,3,24)
  for(let i=0;i<12;i++){
   let a=i*PI/6
   box(x+sin(a)*(r-.34),h+4,z+cos(a)*(r-.34),.83,2,.23,iron,3,a)
   box(x+sin(a)*(r-.22),h+4,z+cos(a)*(r-.22),.44,1.64,.18,gold,4,a)
  }
 }
 block(x,z,10.78,10.78,3,47,true)
 cylinder(x,47,z,5.28,.63,iron,3,32)
 cylinder(x,49,z,2.72,3.4,gold,4,24)
 for(let j=0;j<18;j++){
  let a=j*TAU/18
  cylinder(x+sin(a)*2.83,49,z+cos(a)*2.83,.14,3.6,iron)
  cylinder(x+sin(a)*5,47.85,z+cos(a)*5,.061,1.48,iron)
 }
 let r=ring(scene,x,48.51,z,5.01,.084,bronze);r.rotation.x=PI/2
 cylinder(x,51,z,3.53,.57,iron,3,24)
 cylinder(x,53.54,z,3.44,4.8,roof,10,12,.01)
 cylinder(x,56.82,z,.12,4.5,iron)
 lights.push([x,49,z,17,0xffbe64])
 for(let i=0;i<3;i++){
  let x=71+i*7,z=i%2?24:-1,y=land(x,z)
  cylinder(x,y+8,z,.48,16,ivory,0,12,.46)
  block(x,z,.95,.95,y,y+16,true)
  let g=group(scene,x,y+16,z+.53)
  for(let j=0;j<3;j++){
    let b=group(g);b.rotation.z=j*TAU/3
    mesh(b,cube,ivory,0,.32,3.48,0,.59,5.17,.18).rotation.set(0,.38,-.17)
    mesh(b,cube,roof,10,.67,5.6,0,.64,.87,.2).rotation.set(0,.38,-.17)
    mesh(b,cylGeo(),iron,3,0,.63,0,.085,1.5,.085)
  }
  mesh(g,sphere,bronze,11,0,0,0,.6,.6,.63)
  moving.push(t=>g.rotation.z=t*(.42+i*.17))
 }
}
function ruins(){
 for(let i=0;i<14;i++){
  let a=i*TAU/14,x=-76+sin(a)*16,z=-83+cos(a)*16,y=land(x,z),h=R(9,18)
  if(cos(a)>.73)continue
  cylinder(x,y+h*.5-1,z,1.1,h+2,ivory,0,8,.85)
  block(x,z,2.05,2.05,y-1,h+y,true)
  for(let dh of [0,1,h-.7,h])cylinder(x,y+dh,z,1.32,.61,stone,0,8)
  for(let k=0;k<6;k++)cylinder(x,y+h*.5+R(-2,2),z,1.18,.12,bronze,11,8)
 }
 for(let j=0;j<8;j++){
  let x=-78+R(-.3,.3),z=-93+j*2.94,r=R(6,8.37)
  let bone=ring(scene,x,13,z,r,.32,ivory,0,35,PI)
  bone.scale.y=1.45;bone.rotation.y=R(-.22,.22);bone.rotation.z=R(-.08,.08)
 }
 for(let [x,z] of [[111,-91],[-131,71],[65,105]]){
  let y=land(x,z)
  for(let j of [-1,1]){
   box(x+4*j,y+3,z,1.6,12,1.6,ivory)
   for(let t of [0,8,9])box(x+4*j,y+t,z,1.94,.51,2,bronze,11)
  }
  box(x,y+10,z,11,1.4,2,ivory)
  flag(x-4,y+11,z,1,2)
 }
}


function carvings(){
 stations.forEach(({x,y,z},i)=>{
  let marker=boulder(i+9,21,true)
  item(marker,x,y-.37,z,3.41,3.41,1.64,0xb2aea9,i+20)
  block(x,z,6.89,3.67,y-4,y+2.85)
  if(i===0){
   block(x-5,z+2.48,3.21,5.5,y-4,y+3.8)
  }
  for(let q of [-1,1]){
   let bx=x+q*3.27
   for(let s=0;s<8;s++)rock(bx+R(-.59,.59),y-2.3,z+R(-1,1.81),R(.25,.61),R(.46,1.62),R(.44,1.23))
   if(i===0)continue
   cylinder(bx,y,z+1.45,.092,5.91,bronze,11)
   for(let k=0;k<3;k++)cylinder(bx,y+2.3+k*.29,z+1.45,.149,.088,gold,4)

  }
  let g=group(scene,x,y,z+1.65)
  ring(g,0,0,.035,1.59,.023,gold,4,72)
  for(let k=0;k<12;k++){
    let a=k*PI/6
    mesh(g,cube,gold,4,1.71*sin(a),1.71*cos(a),0,.038,k%3?.116:.351,.072).rotation.z=-a
  }
  landmarks.push(g)
  moving.push((t,state)=>{
   g.visible=!!state.lit[i];g.rotation.z=t*.074
   U.sites.value[i].w=g.visible?.71:.018+.021*sin(t*2)
  })
 })
}
function tasks(){
 for(let i=0;i<3;i++){
  let [x,y,z,n]=bells[i]
  cylinder(x,7.67,z,.43,1.21,iron)
  cylinder(x,8.27,z,.64,.26,bronze,11)
  cylinder(x,y,z,.65,1.75,0xaa6739,11,14,.65)
  for(let k=0;k<n;k++)cylinder(x,y+(k-(n-1)/2)*.31,z,.648,.128,gold,4,16)
  block(x,z,1.3,1.3,7,10,true)
  let o=mesh(scene,sphere,blue,4,x,y+1,z,.28,.28,.28)
  let e=ring(scene,x,y,z,1.12,.04,blue,4)
  ;[x,y,z]=hoops[i]
  let g=group(scene,x,y,z);g.rotation.y=PI/2
  ring(g,0,0,0,2.18,.093,bronze)
  ring(g,0,0,0,2.06,.036,gold,4)
  for(let j=0;j<4;j++){
   let a=j*PI/2
   mesh(g,cube,gold,4,2.18*sin(a),2.18*cos(a),0,.23,.23,.23).rotation.z=PI/4
  }
  let [mx,mz]=motes[i],my=land(mx,mz)
  let spirit=group(scene,mx,my+1.42,mz)
  mesh(spirit,new T.OctahedronGeometry(.37,0),blue,4).scale.y=1.7
  ring(spirit,0,0,0,.68,.027,blue,4)
  lights.push([mx,my+1.4,mz,3.12,0x4aeaff,spirit])
  moving.push((t,state)=>{
   o.visible=state.notes>=n;e.visible=!o.visible
   g.visible=!state.rings[i];g.rotation.z=t*.54
   spirit.rotation.y=t;spirit.position.y=my+1.42+.22*sin(t*1.72);spirit.visible=!state.souls[i]
  })
 }
 logs.forEach(([x,z],i)=>{
  let y=land(x,z),g=group(scene,x,y,z)
  for(let k of [-1,1])mesh(g,cube,bronze,11,k*.24,.65,0,.072,1.39,.072)
  let gem=mesh(g,new T.OctahedronGeometry(.24),gold,4,0,1.08,0)
  ring(g,0,1.07,0,.47,.021,gold,4,40)
  moving.push((t,state)=>{g.visible=!state.pages[i];gem.rotation.y=t*2;g.rotation.y=t*.58})
  collectibles.push(g);lights.push([x,y+1.07,z,2.68,0xffc069,g])
 })
 for(let [x,z] of vents){
   let y=max(land(x,z),.08),g=group(scene,x,y+.18,z)
   for(let j=0;j<3;j++){
    let r=ring(g,0,0,0,2.5,.015,blue,4,34,PI*1.44)
    r.rotation.x=-PI/2
    moving.push((t,state)=>{
     g.visible=!!state.lit[0]
     let p=(t*.49+j/3)%1
     r.position.y=p*2.37;r.rotation.z=t*.73+j*TAU/3
     r.scale.setScalar(2.45*p*(1-p)+.44)
    })
   }
 }
}
function roads(){
 for(let [x,z,s] of [[-3.8,57,-1],[-5,18,-1],[4,9,1],[-64,20,-1],[-66,11,1],[78,18,1],[-76,-74,1],[4,-103,1],[-4,-103,-1]]){
  let y=land(x,z)
  cylinder(x,y+2,z,.12,5.36,0x644830)

  box(x,y+2.88,z,1.26,.29,.16,bronze,11)
  post(x+.46*s,y,z,.69)
 }
 for(let x of [-1,1])for(let k=0;k<5;k++){
  let z=-104-k*3.8
  post(x*4.46,22,z,1.37)
 }
}
export function city(){meridian();bridges.forEach(rail);foundry();beacon();ruins();carvings();roads();tasks()}
