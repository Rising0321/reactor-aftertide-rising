import * as T from '../vendor/three.module.js'
import {scene,U,camera,mat} from './render.js'
import {lights} from './city.js'
import {group,mesh,R,sphere,gold,rawGeo,blue} from './model.js'
import {TAU,PI,vec,cos,sin,land,vents,max,min,clamp,abs} from './land.js'
function softLight(){
 let cv=document.createElement('canvas');cv.width=cv.height=128
 let c=cv.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64)
 for(let [p,a] of [[0,1],[.07,.86],[.22,.34],[.55,.083],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,128,128)
 return new T.CanvasTexture(cv)
}
const bloom=softLight()
function halo(x,y,z,size,color){
 let m=new T.Sprite(new T.SpriteMaterial({map:bloom,color,opacity:.47,blending:T.AdditiveBlending,depthWrite:false}))
 m.scale.set(size,size,1);m.position.set(x,y,z);m.layers.set(1);scene.add(m);return m
}
// Sections run from the upper lip to the caudal peduncle.
const spine=[
 [0,.002,.004,.009],[.018,.029,.016,.005],[.07,.059,.039,0],
 [.17,.084,.070,.001],[.28,.092,.095,.003],[.37,.091,.105,.008],
 [.44,.085,.102,.012],[.57,.068,.086,.018],[.68,.048,.063,.015],
 [.79,.029,.046,.012],[.9,.013,.027,.008],[.963,.014,.016,.006],[1,.009,.005,.005]
]
function section(f){
 let k=1
 while(spine[k][0]<f&&k<spine.length-1)k++
 const a=spine[k-1],b=spine[k],t=(f-a[0])/(b[0]-a[0])
 return a.map((v,i)=>v+(b[i]-v)*t)
}
export function whalePosition(t,j=0){
 let a=(t-11)*.046+j*.417
 return vec(83*sin(a),62+6*sin(t*.29+1.2*j)+j*12,-25+49*cos(a))
}
function whale(seed){
 const g=group(scene),parts=[]
 function skin(p,uv,idx,colors){
  const geo=rawGeo(p,null,uv,idx,colors)
  const m=new T.Mesh(geo,mat);g.add(m)
  const pos=geo.attributes.position
  parts.push([pos,pos.array.slice()])
 }
 let p=[],uv=[],idx=[],cols=[],n=156,m=122
 for(let i=0;i<=m;i++){
  let f=i/m,[_,w,h,y]=section(f)
  for(let j=0;j<n;j++){
   let a=TAU*j/n,b=sin(a),c=cos(a),throat=(b<-.18&&f<.56)
   let r=1+(throat?.016*cos(a*47+5*f):.0)+.005*sin(f*93+a*5)
   let lip=-.12-.12*sin(f*17)
   let stripe=abs(b-lip)<.04&&f<.223
   p.push(.48-f,y+b*r*h,c*r*w)
   uv.push(f,j/n)
   let v=stripe?.032:throat?.46+.13*cos(a*47+5*f):.155+.058*b+.061*cos(a*8+sin(12*f))*sin(f*74+a*7)
   if(f>.56&&b<-.33)v+=.125
   cols.push(v*.87,v*.97,v,17)
   let l=i*n+j,rj=i*n+(j+1)%n
   if(i>0)idx.push(l-n,l,rj-n,rj-n,l,rj)
  }
 }
 skin(p,uv,idx,cols)
 function foil(profile,q,vertical=false){
  let p=[],idx=[],uv=[],c=[],n=20
  for(let i=0;i<profile.length;i++){
   let [x,y,z,w,h]=profile[i]
   for(let j=0;j<n;j++){
    let a=j*TAU/n,r=cos(a)*w
    p.push(x+r,y+(vertical?0:sin(a)*h),q*(z+(vertical?sin(a)*h:0)))
    uv.push(i/profile.length,j/n)
    let v=(j>n*.5?.44:.21)+.11*cos(i*22)
    c.push(v*.84,v*.92,v,17)
    let l=i*n+j,b=i*n+(j+1)%n
    if(i)idx.push(l-n,b-n,l,l,b-n,b)
   }
  }
  skin(p,uv,idx,c)
 }
 for(let q of [-1,1]){
  foil([[-.473,.006,.0,.045,.015],[-.493,.008,.029,.068,.013],[-.505,.009,.075,.064,.01],[-.523,.016,.116,.05,.008],[-.552,.024,.164,.035,.006],[-.583,.038,.205,.017,.003],[-.613,.051,.224,.001,.001]],q)
  foil([[.17,-.036,.062,.057,.022],[.15,-.051,.101,.048,.017],[.117,-.076,.14,.061,.014],[.064,-.104,.183,.055,.012],[.013,-.122,.22,.048,.009],[-.047,-.136,.25,.034,.008],[-.11,-.139,.283,.022,.004],[-.162,-.133,.297,.001,.001]],q)
  mesh(g,sphere,gold,4,.266,-.004,.088*q,.0038,.002,.0028)
  for(let j=0;j<45;j++){
   let f=R(.019,.19),[_,w,h,y]=section(f),a=R(.13,1.43)
   let v=R(.001,.004)
   mesh(g,sphere,0x474646,3,.48-f,y+h*sin(a),cos(a)*w*q,v,v*.66,v)
  }
 }
 foil([[-.189,.059,0,.071,.017],[-.202,.082,0,.048,.011],[-.221,.102,0,.025,.006],[-.251,.121,0,.013,.003],[-.275,.125,0,.002,.001]],1,true)
 g.scale.setScalar(seed?22:43)
 return (time,state)=>{
   g.visible=state.lit[4];if(!g.visible)return
   let t=time-(state.epoch??0),a=(t-11)*.046+seed*.417
   g.position.copy(whalePosition(t,seed))
   g.rotation.y=Math.atan2(49*sin(a),83*cos(a))
   g.rotation.z=cos(t*.29+seed*1.2)*.19
   g.rotation.x=sin(t*.347+seed)*.146
   for(let [attr,rest] of parts){
    for(let i=0;i<attr.count;i++){
     let x=rest[3*i],y=rest[3*i+1],w=max(0,.095-x)
     attr.setY(i,y+w*w*.46*sin(t*1.85+seed+4.3*x))
    }
    attr.needsUpdate=true
   }
 }
}

function dust(){
 let pos=[],uv=[]
 for(let [x,z] of vents){
   let y=max(land(x,z),.09)
   for(let i=0;i<71;i++){pos.push(x,y,z);uv.push(R(0,TAU),R(0,1))}
 }
 for(let i=0;i<2500;i++){pos.push(R(-124,124),R(0,46),R(-140,120));uv.push(9,R(0,1))}
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 U.wings={value:0}
 let mat=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`uniform float time,wings;varying vec4 tint;
 void main(){
 vec3 p=position;float k=uv.y;
 if(uv.x<8.){
 float a=uv.x+time*1.6,h=fract(k+time*.147);
 p+=vec3(cos(a)*(1.3+k),h*18.,sin(a)*(1.3+k));
 tint=vec4(.32,.85,.98,wings*(1.-h));
 }else{
 p+=vec3(sin(time*.45+k)*4.,cos(time+k*35.)*1.6,4.*k);
 tint=vec4(1.,.75,.31,.81+.19*sin(time*2.+k*17.));
 }
 vec4 mv=viewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp(132./-mv.z,1.,8.);
 }`,fragmentShader:`varying vec4 tint;void main(){
 float w=length(gl_PointCoord-.5)*2.;gl_FragColor=tint*max(0.,1.-w*w);
 }`})
 const obj=new T.Points(geo,mat);obj.layers.set(1);obj.frustumCulled=false;scene.add(obj)
}
export function effects(){
 let globes=lights.map(([x,y,z,r,c,parent])=>({obj:halo(x,y,z,r,c),p:vec(x,y,z),parent})),flash=halo(0,0,0,1.1,0xffdc85)
 let whales=[whale(0),whale(1)]
 dust()
 return(t,s)=>{
  U.wings.value=+s.lit[0]
  for(let {obj,p,parent} of globes){
   obj.visible=(!parent||parent.visible)&&p.distanceToSquared(camera.position)<30000
   if(obj.visible)obj.position.copy(p).addScaledVector(camera.position.clone().sub(p).normalize(),.28)
  }
  flash.position.copy(U.lamp.value).addScaledVector(U.beam.value,.11)
  flash.material.opacity=s.focus*1.08
  for(let w of whales)w(t,s)
 }
}
