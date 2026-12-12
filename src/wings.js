import * as T from '../vendor/three.module.js'
import {vec,PI,TAU,clamp,sin,cos,lerp,smooth,rng} from './land.js'
import {group,rawGeo} from './model.js'
import {mat} from './render.js'

// Shoulder, elbow, raised wrist, then the sloping hand. Each tract has its own
// line of insertion and its own trailing contour. Z points back into the wind.
const path=points=>new T.CatmullRomCurve3(points.map(p=>vec(...p)),false,'catmullrom',.47)
const hand=path([
 [.03,.01,0],[.39,.09,-.05],[.68,.26,-.11],[.91,.59,-.13],[1.12,.85,-.14],
 [1.43,.83,-.1],[1.8,.72,-.05],[2.22,.51,.04],[2.68,.33,.22]
])
const mantle=path([
 [.015,.045,0],[.32,.2,-.075],[.59,.27,-.15],[.78,.57,-.22],[.78,.94,-.18],
 [.91,1.13,-.14],[1.3,1.1,-.12],[1.81,.94,-.06],[2.38,.64,.06]
])
const flight=path([
 [.45,-.45,.84],[.84,-.68,1.22],[1.34,-.8,1.57],[1.79,-.81,1.75],[2.36,-.98,1.93],
 [2.97,-1.23,2.14],[3.58,-1.17,1.9],[4.12,-.86,1.5],[4.49,-.34,.91]
])
const greater=path([
 [.32,-.32,.74],[.65,-.46,1.04],[1.04,-.42,1.28],[1.38,-.27,1.24],[1.84,-.26,1.32],
 [2.22,-.27,1.37],[2.67,-.29,1.27],[3.16,-.2,1.08],[3.8,-.11,.81]
])
const lesser=path([
 [.32,-.16,.54],[.66,-.18,.76],[.98,-.09,.85],[1.19,.07,.82],[1.52,.2,.78],
 [1.9,.27,.75],[2.36,.28,.71],[2.79,.23,.65],[3.29,.15,.55]
])
const leading=path([
 [.29,.008,.3],[.51,.05,.42],[.86,.088,.54],[1.06,.29,.53],[1.27,.54,.53],
 [1.61,.72,.49],[1.99,.71,.46],[2.45,.56,.4],[2.98,.35,.4]
])

// One continuous vaulted surface per feather. The calamus is narrow, both webs
// widen towards the middle, then separate at the ragged, swept tip. The inner
// web is wider, and each successive line has a different degree of curvature.
function vane(kind){
 const p=[],uv=[],ix=[],flying=kind===0
 const cols=[-1,-.88,-.47,-.12,-.051,0,.051,.12,.47,.88,1]
 const rows=flying?32:kind===1?21:13
 for(let j=0;j<=rows;j++){
  const v=j/rows,taper=clamp((v-(flying?.54:.6))/(flying?.46:.40))
  const width=(.09+.91*smooth(0,.29,v))*(1-.13*v)*Math.pow(1-.9999*taper*taper,flying?.72:.59)
  const bow=sin(PI*v)*(flying?.36:kind===1?.22:.13)
  for(let i=0;i<cols.length;i++){
   const u=cols[i],r=Math.abs(u)
   const blade=.5*u*width*(u<0?.78:1.22)
   const vault=(.028*(1-r)-.105*r*r+.025*Math.exp(-r*30))*width
   const twist=blade*(.41*v-.23)
   p.push(blade-bow*(1.2-.44*v),v+width*u*.035*smooth(.64,.98,v),vault+twist+.095*sin(PI*v))
   uv.push(u,v)
   if(i&&j){
    let k=j*cols.length+i
    ix.push(k-cols.length-1,k-cols.length,k-1,k-cols.length,k,k-1)
   }
  }
 }
 return rawGeo(p,null,uv,ix)
}
const vanes=[vane(0),vane(1),vane(2)]

function layout(side){
 const random=rng(1057+side),batches=[[],[],[]]
 function feather(kind,base,tip,chord,tier,u){
  const dir=tip.clone().sub(base),span=dir.length()
  if(span<.05)return
  const primary=kind===0?smooth(.38,1,u):0
  batches[kind].push({base,dir,span,chord,u,primary,tier,
   roll:random(-.09,.09)-.155, tone:random(.92,1.065),phase:random(0,TAU)})
 }
 // The long flight feathers form an overlapping fan. Tips are staggered more
 // than the roots, with a few overshooting the arc like the fingers of a hawk.
 for(let [tier,count,edge,width] of [[0,18,flight,.466],[1,20,greater,.378],[2,23,lesser,.298],[3,26,leading,.252]]){
  for(let i=0;i<count;i++){
   const u=clamp((i+random(-.14,.14))/(count-1))
   const root=hand.getPoint(u).lerp(mantle.getPoint(u),[0,.22,.57,.94][tier])
   const tip=edge.getPoint(u)
   const outside=smooth(.49,.91,u)
   const length=tier?random(.903,1.057):1.014+sin(i*1.812)*.051+random(-.019,.019)
   const relief=tier*.059
   root.y+=relief*.58
   root.z+=relief
   tip.lerp(root,1-length)
   tip.z+=relief*1.25
   tip.y+=.062*tier+random(-.036,.036)+(tier===0?outside*.076*cos(i*2.75):0)
   const size=width*lerp(.72,1.14,smooth(0,.78,u))*random(.936,1.074)
   feather(tier===0?0:tier===1?1:2,root,tip,size,tier,u)
  }
 }
 // Short, soft marginal feathers wrap the pronounced bend at the wrist.
 // The overlapping tufts also keep the front and top full at grazing angles.
 for(let [count,sideZ] of [[38,.23],[35,.047],[32,-.096]]){
  for(let i=0;i<count;i++){
   const u=clamp((i+random(-.34,.34))/(count-1)),s=smooth(.28,.69,u)
   const base=mantle.getPoint(u)
   const tip=leading.getPoint(clamp(u+random(-.016,.035)))
   base.add(vec(-.056,random(.02,.092),sideZ))
   tip.lerp(base,random(.35,.71))
   tip.x+=.122*s
   tip.y+=random(-.062,.029)
   tip.z=base.z+sideZ*.80+.156
   feather(2,base,tip,random(.126,.21),4,u)
  }
 }
 return batches
}

export function wing(parent,side){
 const mount=group(parent,.137*side,.385,.308),hinge=group(mount)
 const batches=layout(side).map((pattern,k)=>{
  const g=vanes[k].clone(),mesh=new T.InstancedMesh(g,mat,pattern.length)
  const data=pattern.flatMap(f=>[f.tone,f.tier,f.phase,16])
  g.setAttribute('pigment',new T.InstancedBufferAttribute(new Float32Array(data),4))
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.boundingSphere=new T.Sphere(vec(2,0,1),3.77)
  hinge.add(mesh)
  return {pattern,mesh}
 })
 mount.scale.x=side
 const m=new T.Matrix4(),x=vec(),y=vec(),z=vec(),up=vec(),scale=vec(),pivot=vec()
 let extension=0
 return function pose(dt,t,state,bank){
  const {fly,speed}=state
  if(!fly)extension=0
  extension=clamp(extension+dt*(fly>.44?1.37:-2.7))
  mount.visible=fly>.04||extension>.001
  if(!mount.visible)return
  const open=smooth(0,.93,extension),fold=1-open
  const pressure=clamp(state.v.y/13,-1,1),beat=sin(t*1.84+.048*side)
  // The wrist follows the shoulder. A rising air column loads the inner span
  // first, and the outer feathers trail the return stroke.
  const climb=smooth(.26,.91,pressure)
  const stroke=t*3.73
  const lift=.083*beat+.085*pressure+.021*cos(t*3.79)-.053*side*bank+.135*climb*sin(stroke)
  const flex=.047*sin(t*1.84-1.14)+.128*climb*sin(stroke-1.26)
  const flare=sin(PI*extension)
  mount.rotation.x=.127+fly*.53+.035*cos(t*1.38)+pressure*.035
  hinge.rotation.set(.12*fold,-1.32*fold,.59*flare+lift+.051,'ZYX')
  hinge.scale.setScalar((.086+.914*smooth(-.02,.72,extension))*smooth(0,.25,fly))
  const wind=.5+clamp(speed/16)
  for(let {pattern,mesh} of batches){
   for(let i=0;i<pattern.length;i++){
    const {base,dir,span,chord,u,primary,roll,phase,tier}=pattern[i]
    const spread=smooth(.05+.27*u,.73+.21*u,extension)
    const wrist=smooth(.43,.99,u)
    const response=(.03+.067*primary)*wind*sin(t*1.84-2.9*u)+.017*wind*sin(t*5+phase)+wrist*flex
    y.copy(dir)
    y.y+=span*(response+.06*primary*pressure+.095*flare)
    y.x*=.27+.73*spread
    y.z+=span*(1-spread)*.53
    y.normalize()
    up.set(0,.62+.19*primary-.066*tier,1)
    x.crossVectors(y,up).normalize()
    x.applyAxisAngle(y,roll+.055*sin(t*2.4-3*u)+.086*primary*side*bank)
    z.crossVectors(x,y)
    scale.set(chord*(.48+.52*spread),span*(.64+.36*spread),chord)
    pivot.copy(base)
    pivot.y+=wrist*flex*(base.x-1.15)
    m.makeBasis(x,y,z).scale(scale).setPosition(pivot)
    mesh.setMatrixAt(i,m)
   }
   mesh.instanceMatrix.needsUpdate=true
  }
 }
}
