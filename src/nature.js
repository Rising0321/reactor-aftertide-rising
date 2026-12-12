import * as T from '../vendor/three.module.js'
import {vec,rng,fb,noise,PI,TAU,land,pathDist,islands,block,stations,sin,cos,abs,clamp,smooth,hypot,max,min} from './land.js'
import {R,rawGeo,addGeo,rock,rod,item,box,cylinder,sphere,iron,bronze,ivory} from './model.js'
import {scene,U} from './render.js'
function mountains(){
 for(let j=0;j<2;j++){
 let pos=[],uv=[],idx=[],col=[],n=820,m=46
 for(let k=0;k<=m;k++){
  for(let i=0;i<=n;i++){
    let a=TAU*i/n, r=215+j*196+k*4.7+27*noise(6*cos(a),6*sin(a)),x=r*sin(a),z=r*cos(a)
    let peak=1.1+.57*fb(sin(a)*6+19*j,cos(a)*6)
    let y=(peak*(j?72:36)+22*fb(.018*x,.018*z)+8*fb(x*.085,z*.085)-15*abs(noise(x*.036,z*.036)))*sin(PI*k/m)-9
    if(!j&&abs(a-PI)<.55)y*=.52
    pos.push(x,y,z);uv.push(i/n,k/m);col.push(1,1,1,8)
    let h=pos.length/3-1
    if(k*i>0)idx.push(h,h-1,h-n-1,h-1,h-n-2,h-n-1)
  }
 }
 let g=rawGeo(pos,null,uv,idx,col);if(g.attributes.normal.getY(10000)<0)g.attributes.normal.array.forEach((v,i,a)=>a[i]=-v)
 addGeo(g)
 }
}
function blades(count,flower=false){
 let p=[],uv=[],idx=[],n=[]
 for(let k=0;k<count;k++){
   let a=R(0,TAU),b=R(.0,.34),x=b*cos(a),z=b*sin(a),dx=.025*sin(a),dz=-.025*cos(a)
   let h=R(.24,.57),l=b*R(.25,1)
   let i=p.length/3
   for(let j=0;j<=2;j++){
    let t=j*.5,f=j===2?.06:1-t*.52
    for(let sign of [-1,1]){
     p.push(x+l*cos(a)*t*t+sign*f*dx,h*t,z+l*sin(a)*t*t+sign*f*dz)
     n.push(cos(a),1,sin(a));uv.push(0,t)
    }
   }
   idx.push(i,i+1,i+2,i+2,i+1,i+3,i+2,i+3,i+4,i+4,i+3,i+5)
 }
 return rawGeo(p,n,uv,idx)
}
function scatter(){
 const tuft=blades(9),spike=blades(4)
 for(let [cx,cz,w,d,y] of islands){
  let cap=(cz>55&&cx<25&&cx>-26)?4.3:1.6
  for(let i=0;i<w*d*cap;i++){
   let x=cx+R(-w,w),z=cz+R(-d,d),h=land(x,z)
   if(h<-.7||abs(x+5)<10&&abs(z-77)<13)continue
   let path=pathDist(x,z)
   if((abs(x+74)<11&&abs(z-1)<18)||(abs(x)<10&&abs(z+121)<18))continue
   if(stations.some(s=>hypot(s.x-x,s.z-z)<3.2))continue
   let slope=max(abs(land(x+.65,z)-h),abs(land(x,z+.65)-h))
   if(h<1.4||slope>1.05){
     if(R()<.25&&path>1.5){
       let s=R(.53,2.35)
       rock(abs(x)<6&&abs(z-62)<8?x+Math.sign(x)*4:x,h-.69,z,s,s*R(1,2.2),s*.74)
     }
     continue
   }
   let g=fb(x*.28,z*.28)
   if(R()<.16){
     let s=R(.04,.56)*(path<.24?.25:1)
     rock(x,h-.028,z,s,s*R(.22,.75),s*.77,0x929395);continue
   }
   if(path<R(-.3,1.45)||g<-.66)continue
   let s=R(.48,1.4)*(1+.35*g),forest=cz< -40&&cx< -60
   const c=forest?[.30,.46,.37]:[R(.59,.79)+g*.093,R(.43,.56)+g*.12,R(.19,.29)]
   item(tuft,x,h-.095,z,s,s,s,c,6,R(0,TAU))
   if(g>.37&&R()<.46)item(spike,x+.07,h-.1,z,.6,s*1.54,.7,forest?0x82baae:0xf5d299,6,R(0,TAU))
  }
 }
 for(let i=0;i<1950;i++){
   let x=R(-190,190),z=R(-205,174)
   if(land(x,z)>-8||pathDist(x,z)<6||noise(x*.037,z*.037)<.41)continue
   let w=R(.73,5.6)
   rock(x,-1,z,w,w*R(.37,1.75),w*.72,0x7b8892)
 }
}
export function terrain(){
 mountains()
 for(let j=-5;j<4;j++)for(let i=-4;i<4;i++){
  let pos=[],uv=[],idx=[],col=[],n=92,high=-9
  for(let k=0;k<=n;k++)for(let l=0;l<=n;l++){
   const x=(i+l/n)*42,z=(j+k/n)*42,y=land(x,z)
   high=max(y,high)
   let d=y>-7?pathDist(x,z):18
   const t=smooth(1.5,-.7,d+.49*noise(x*1.25,z*1.25))
   pos.push(x,y,z);uv.push(x,z);col.push(t,.7,.64,2)
   let a=pos.length/3-1
   if(k*l&&max(y,pos[(a-1)*3+1],pos[(a-n-2)*3+1],pos[(a-n-1)*3+1])>-3)
    idx.push(a,a-n-1,a-1,a-1,a-n-1,a-n-2)
  }
  if(high>-3)addGeo(rawGeo(pos,null,uv,idx,col))
 }
 scatter()
}
const fir=new T.PlaneGeometry(1,1)
export function grove(){
 for(let i=0;i<570;i++){
  const [cx,cz,w]=i%282<115?[-78,-84,32]:i%282<167?[0,-125,43]:i%282<208?[84,10,28]:i%282<245?[-16,94,21]:[-86,4,32]
  let x=cx+R(-w,w),z=cz+R(-w,w),y=land(x,z)
  if(abs(x+4)<15&&abs(z-74)<14||y<3||pathDist(x,z)<2.4||stations.some(s=>hypot(s.x-x,s.z-z)<5.5)||abs(x+74)<12&&abs(z-1)<20||abs(x)<22&&cz<0)continue
  let s=R(4,14)
  if(cx===-16&&x>-9)continue
  let a=R(0,TAU),c=[R(.16,.24),R(.26,.37),R(.23,.29)]
  cylinder(x,y+s*.29-.5,z,s*.011,s*.65,0x554634,0,6,.41)
  for(let k=0;k<3;k++)item(fir,x,y+s*.54,z,s*.56,s,s*.56,c,13,a+k*PI/3)
 }
}
export function birds(){
 let pts=[],attrs=[]
 for(let i=0;i<73;i++){
  let j=i%3,center=[[-31,22,25],[54,32,-28],[-22,45,-110]][j]
  for(let q of [-1,1]){
   for(let a of [[0,0,-.29],[q*.33,.055,.04],[0,-.01,.17],[q*.33,.055,.04],[q*.82,.134,.16],[q*.25,.06,.14]]){
    pts.push(...a);attrs.push(...center,i)
   }
  }
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('flock',new T.Float32BufferAttribute(attrs,4))
 let obj=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:`
 attribute vec4 flock;uniform float time;varying float a;
 void main(){
  float id=flock.w,t=time*.134+id*8.,r=17.+sin(id*46.)*11.;
  vec3 p=position;
  p.y+=sin(time*4.4+id)*abs(p.x)*.38;
  p.xz=mat2(cos(t),sin(t),-sin(t),cos(t))*vec2(p.x+r,p.z);
  p+=flock.xyz+vec3(0.,sin(id)*5.+2.*sin(t*2.),0.);
  a=distance(cameraPosition,p)*.002;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,fragmentShader:`varying float a;void main(){gl_FragColor=vec4(vec3(.13,.16,.2)+a,1.);}`}))
 obj.frustumCulled=false;obj.layers.set(1);scene.add(obj)
}
