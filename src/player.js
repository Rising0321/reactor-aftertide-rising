import * as T from '../vendor/three.module.js'
import {PI,TAU,vec,clamp,lerp,noise,sin,cos,abs,max,min,smooth} from './land.js'
import {group,sphere,cylGeo,cube,mesh,iron,bronze,black,ivory,blue,gold,rawGeo} from './model.js'
import {scene,mat,U,pigment} from './render.js'
const jacket=0x514e44,bright=0x646054,pants=0x444039,rubber=0x292827,leather=0x393731,white=0x837e6d
// Undulating fold ridges from the points where the garment is cinched.
function fabric(parent,color,profile,folds=.034,seed=0){
 let p=[],uv=[],idx=[],n=72,m=(profile.length-1)*7
 for(let j=0;j<=m;j++){
  const u=Math.min(profile.length-2,Math.floor(j/7)),f=j/7-u
  const section=([y,r,d=r,z=0])=>[y,r,d,z]
  const a0=section(profile[u]),a1=section(profile[u+1])
  const [y,rx,rz,z]=a0.map((x,k)=>lerp(x,a1[k],f))
  for(let i=0;i<n;i++){
   let a=TAU*i/n,ca=cos(a),sa=sin(a),b=sin(2*a+seed+y*3)
   let wave=y*51+3.3*b+2.4*sin(3*a+2*y)+.64*noise(ca*8+seed,sa*8+y*28)
   let ridge=Math.pow(abs(sin(wave*.5)),7)
   let wrinkle=(.7+noise(y*14+sa*3,ca*4)*.55)*ridge
   let amp=(sin(a*9+y*9)*.46+noise(4*sa+seed,18*y+ca*7)*1.54-1.76*wrinkle+.355*sin(a*15+y*39)+.4*noise(23*sa,34*y+ca*31))
   let r=1+folds*amp
   p.push(rx*sa*r,y+folds*.21*sin(3*a+8*y),z+rz*ca*r);uv.push(i/n,j/m)
   if(j>0){
     let l=j*n+i,r=j*n+(i+1)%n
     idx.push(l-n,r-n,l,r-n,r,l)
   }
  }
 }
 return mesh(parent,rawGeo(p,null,uv,idx),color,7)
}
const ball=(p,x,y,z,w,h,d,c,m=7)=>mesh(p,sphere,c,m,x,y,z,w,h,d)
const plate=(p,x,y,z,w,h,d,c,m=7)=>mesh(p,cube,c,m,x,y,z,w,h,d)
const tube=(p,x,y,z,r,h,c,m=3)=>mesh(p,cylGeo(14),c,m,x,y,z,r,h,r)
function line(p,coords,size,c,m=7){
 let curve=new T.CatmullRomCurve3(coords.map(pt=>vec(...pt)))
 return mesh(p,new T.TubeGeometry(curve,coords.length*3,size,7,false),c,m)
}
function wing(parent,q){
 let g=group(parent,q*.132, .37,.295)
 const joints=[[0,0,0],[.79,.49,.09],[1.67,.68,.26],[2.59,.45,.69],[3.24,.21,1.18],[3.64,-.08,1.56]]
 let tips=[[.11,-.22,.74],[.63,-.65,1.33],[1.41,-.44,1.69],[2.19,-.58,1.87],[2.95,-.48,1.99],[3.64,-.08,1.56]]
 let left=arr=>arr.map(([x,y,z])=>[x*q,y,z])
 const s=left(joints),t=left(tips)
 for(let k=0;k<5;k++){
  let row=[...s[k],...s[k+1],...t[k],...t[k+1]]
  let geo=rawGeo(row,null,[0,0,1,0,0,1,1,1],[0,1,2,2,1,3])
  mesh(g,geo,k%2?0xada07a:0x736854,7)
  line(g,[s[k],t[k]],.034,iron,3)
  line(g,[s[k],t[k+1]],.018,black,3)
  if(k===4)ball(g,...s[k+1],.076,.076,.076,gold,4)
  line(g,[s[k],s[k+1]],.045,bronze,11)
  line(g,[t[k],t[k+1]],.021,gold,4)
  ball(g,...s[k],.071,.071,.071,bronze,11)
  let at=(j,f)=>s[j].map((p,l)=>lerp(p,t[j][l],f))
  for(let a of [.13,.19,.77])line(g,[at(k,a),at(k+1,a)],.012,leather)
 }
 return g
}
export function explorer(){
 let root=group(scene),body=group(root,0,.91,0),trunk=group(body)
 fabric(trunk,jacket,[[-.173,.238,.163],[-.145,.246,.18],[-.041,.218,.167],[.05,.202,.155],[.085,.2,.163],[.165,.219,.174],[.27,.233,.178],[.354,.251,.185],[.422,.227,.151],[.46,.169,.152]],.067)
 fabric(trunk,leather,[[-.001,.221,.173],[.064,.224,.171]],.014)
 fabric(trunk,leather,[[-.145,.25,.19],[-.116,.247,.185]],.02)
 const head=group(trunk,0,.425,-.045)
 head.scale.set(.809,.866,.902)
 fabric(head,bright,[[-.043,.241,.205,.045],[.001,.232,.226,.05],[.05,.198,.225,.067],[.101,.194,.205,.048],[.142,.183,.22,.048],[.18,.176,.206,.031],[.25,.177,.209,.023],[.295,.156,.174,.016],[.347,.129,.144,.011],[.375,.089,.098,.005],[.397,.057,.043],[.406,.006,.004]],.061,8)
 fabric(head,jacket,[[.222,.192,.242,.006],[.241,.198,.259,.01],[.268,.172,.235,.015],[.304,.167,.212,.023]],.047,12)
 ball(head,0,.163,-.105,.163,.182,.138,rubber)
 ball(head,0,.188,-.189,.153,.089,.091,0x97937e,11)
 ball(head,0,.188,-.196,.138,.077,.092,[.047,.056,.061],5)
 ball(head,0,.114,-.211,.081,.08,.07,rubber)
 for(let j=0;j<7;j++)tube(head,0,.063-j*.004,-.24-j*.011,.059-j*.002,.012,j%2?iron:ivory).rotation.x=PI/2-.32
 for(let k of [-1,1]){
  line(head,[[k*.032,.298,.181],[k*.062,.395,.021],[k*.071,.371,-.104],[k*.084,.281,-.19]],.004,leather)
  line(head,[[k*.13,.23,-.17],[k*.145,.126,-.154],[k*.106,.073,-.105],[k*.079,.032,-.132]],.013,rubber)
 }
 let pack=group(trunk,0,.213,.206)
 pack.rotation.x=-.094
 fabric(pack,0x484637,[[-.243,.075,.059,.031],[-.226,.159,.114,.032],[-.166,.171,.131,.045],[-.124,.173,.125,.04],[-.027,.174,.151,.049],[.044,.153,.163,.053],[.111,.175,.157,.049],[.157,.171,.147,.039],[.234,.171,.146,.045],[.269,.141,.122,.041],[.292,.058,.051,.025],[.297,.0,.0]],.038,5)
 fabric(pack,0x393930,[[.081,.175,.167,.054],[.122,.182,.183,.053],[.202,.19,.171,.044],[.251,.174,.147,.043],[.287,.137,.107,.045],[.306,.07,.06,.029],[.31,.002,.001]],.05,16)
 for(let k=0;k<4;k++){
  let y=-.165+.069*k
  line(pack,[[-.135,y,.159],[-.042,y+.001,.199],[.032,y,.207],[.145,y,.142]],.008,leather)
 }
 const limbs=[]
 for(let q of [-1,1]){
  let x=q*.17
  line(trunk,[[q*.126,.032,-.146],[q*.168,.274,-.138],[q*.164,.425,-.098],[q*.132,.465,.031],[q*.142,.36,.185]],.032,rubber)
  plate(trunk,q*.19,.041,-.099,.087,.117,.108,leather)
  line(pack,[[q*.115,-.238,.054],[q*.112,-.182,.153],[q*.115,-.044,.186],[q*.115,.127,.211],[q*.113,.201,.196],[q*.098,.269,.144],[q*.079,.294,.05]],.015,rubber)
  plate(pack,q*.11,.12,.218,.043,.05,.016,0x777363,11)
  plate(pack,q*.11,.12,.229,.029,.033,.012,black)
  fabric(group(pack,q*.173,-.015,.069),leather,[[-.17,.01],[-.14,.051],[-.06,.059],[.061,.046],[.122,.064],[.14,.045],[.152,0]],.042,q)
  line(trunk,[[q*.143,.453,-.125],[q*.159,.41,-.189],[q*.196,.26,-.132],[q*.195,.179,.035],[q*.202,.17,.265]],.015,leather)
  ball(head,q*.157,.132,-.09,.036,.041,.039,iron,3)
  const hip=group(body,q*.11,-.065,0),shin=group(hip,0,-.402,0),foot=group(shin,0,-.361,0)
  fabric(hip,pants,[[-.407,.088],[-.325,.103],[-.285,.093],[-.205,.113],[-.127,.119],[-.061,.123],[.048,.109]],.059,q)
  plate(hip,q*.093,-.203,0,.057,.151,.142,0x49443c)
  ball(shin,0,-.027,-.049,.091,.106,.079,rubber)
  fabric(shin,pants,[[-.348,.072],[-.274,.082],[-.242,.093],[-.163,.097],[-.097,.083],[-.061,.089],[0,.091]],.055)
  tube(shin,0,-.239,.0,.093,.035,leather)
  tube(shin,0,-.292,.0,.084,.108,rubber)
  ball(foot,0,.011,-.042,.087,.092,.153,leather)
  plate(foot,0,-.045,-.042,.169,.063,.276,rubber)
  let shoulder=group(trunk,q*.215,.363,.0),arm=group(shoulder,0,-.3,0)
  ball(shoulder,0,0,0,.102,.102,.108,jacket)
  fabric(shoulder,jacket,[[-.31,.078],[-.253,.086],[-.17,.088],[-.102,.096],[-.033,.113],[.024,.096]],.053)
  fabric(shoulder,jacket,[[-.195,.092],[-.15,.102],[-.068,.103],[.044,.083],[.068,.063],[.093,.002]],.074,q)
  fabric(arm,jacket,[[-.281,.064],[-.233,.077],[-.164,.073],[-.129,.082],[-.071,.086],[.015,.077]],.057)
  ball(arm,0,-.316,.011,.057,.076,.055,rubber)
  for(let finger=0;finger<4;finger++){
   let digit=ball(arm,-.009,-.349,-.044+finger*.029,.038,.048,.018,rubber)
   digit.rotation.z=.31*q
  }
  ball(arm,-q*.045,-.32,.041,.029,.043,.033,leather)
  tube(arm,0,-.248,0,.076,.054,leather)
  const sail=wing(trunk,q)
  limbs.push({hip,shin,foot,shoulder,arm,sail,q})
 }
 // The torch's lens is carried by the right hand throughout the raise.
 const holder=group(limbs[1].arm,.008,-.339,0)
 tube(holder,0,0,.0,.036,.233,bronze,11)
 tube(holder,0,-.113,.0,.043,.078,rubber)
 let light=tube(holder,0,-.157,0,.041,.016,gold,4)
 let gait=0,last=0,bank=0,previous=0
 return {root,update(dt,t,s){
  let {p,face,speed,fly,focus,grounded}=s
  let amount=clamp(speed/3.08),fast=clamp((speed-3.2)/4.8)
  gait+=dt*(6.9+fast*4.72)*clamp(speed/.51)
  let run=amount*Number(grounded),air=1-Number(grounded)
  root.position.copy(p);root.rotation.y=-face
  body.position.y=.919+abs(sin(gait))*.041*run-.024*run+.007*sin(t*2)
  trunk.rotation.x=-run*.135-.127-focus*.074-fly*.53
  trunk.rotation.y=.093*sin(gait)*run+.171*focus
  head.rotation.y=-trunk.rotation.y;head.rotation.x=-.18*sin(t*.93)*.19+fly*.34+focus*s.pitch*.49
  pack.rotation.x=sin(gait*2)*.049*run
  bank=lerp(bank,clamp(Math.atan2(sin(face-previous),cos(face-previous))/max(dt,.001),-1,1),1-Math.exp(-dt*4))
  previous=face
  trunk.rotation.z=-focus*.057+sin(gait)*.025*run-.58*bank*fly
  for(let {q,hip,shin,foot,shoulder,arm,sail} of limbs){
   let stride=q*sin(gait),back=max(0,-q*cos(gait))
   hip.rotation.z=q*(.113-.086*run);hip.rotation.x=.111+.145*q*(1.-run)+run*(stride*(.53+.28*fast)+.19)+air*(.19+q*.31-fly*.81)
   shin.rotation.x=-.222-run*(back*(.64+.62*fast)+.05)-air*(.59+.14*q)
   foot.rotation.x=-hip.rotation.x-shin.rotation.x-.32*back*run-fly
   let raised=q===1?focus:0
   shoulder.rotation.z=q*(.136+run*.09+.10*raised+fly*1.04)
   shoulder.rotation.x=lerp(.03-stride*.64*run-.37*run,1.05+s.pitch*.55,raised)
   arm.rotation.x=lerp(.254+run*.67,1.36+s.pitch*.43,raised)
   sail.visible=fly>.05
   sail.scale.setScalar(max(.001,fly))
   sail.rotation.x=.63+.08*cos(t*1.3);sail.rotation.z=q*(.117*sin(t*2.5)-.082)
  }
  holder.rotation.x=-.78*focus+.13;light.visible=focus>.01
  U.hero.value.copy(p);light.getWorldPosition(U.lamp.value)
  let step=Math.floor(gait/PI)
  if(last!==step&&run>.45)s.step?.()
  last=step
 }}
}
