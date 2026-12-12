import {L} from './lang.js'
import * as T from '../vendor/three.module.js'
export const {sin,cos,atan2,hypot,sqrt,min,max,abs,PI,floor,exp}=Math, TAU=PI*2
export const vec=(...a)=>new T.Vector3(...a), clamp=(a,l=0,h=1)=>min(h,max(l,a)), lerp=(a,b,t)=>a+(b-a)*t
export function smooth(a,b,x){let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export function rng(seed){return (a=0,b=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*(seed/4294967296)}}
let rand=rng(123)
const table=Float32Array.from({length:65536},()=>rand(-1,1))
export function noise(x,z){
 let a=floor(x),b=floor(z),u=smooth(0,1,x-a),v=smooth(0,1,z-b)
 let i=a+257*b
 return lerp(lerp(table[i&65535],table[(i+1)&65535],u),lerp(table[(i+257)&65535],table[(i+258)&65535],u),v)
}
export function fb(x,z){return noise(x,z)+.45*noise(x*2.13+5,z*2.13)+.22*noise(x*4.33,z*4.33)+.11*noise(x*9.12,z*9.12)}
// x,z, horizontal radii, elevation, relief
export const islands=[
 [0,88,32,39,17,5],[-17,99,19,28,22,6],[3,64,24,24,12,3],
 [0,16,22,22,7,2],[-72,7,33,45,7,2],[-92,3,24,36,14,8],
 [82,14,38,34,11,6],[100,4,21,23,19,7],[64,-4,15,23,12,3],
 [-78,-83,39,39,13,5],[-98,-99,27,32,23,10],
 [0,-122,49,47,22,6],[23,-141,38,45,32,12],[-26,-136,28,38,29,14],
 [111,-91,20,19,11,4],[-131,71,23,20,10,4],[65,105,17,21,6,3],
 [134,69,10,13,16,6],[-58,108,9,10,12,3], [-119,-25,10,16,14,4]
]
// Endpoints of the raised rail tracks, in x,y,z order.
export const bridges=[
 [[0,11.8,55],[0,7.15,22],5], [[-4,7.15,14],[-56,7.15,14],5],
 [[5,7.15,14],[68,11.15,14],4.6],[[-69,7.15,-18],[-69,13.15,-67],4.4],
 [[0,7.15,8],[0,22.15,-99],6], [[-66,13.15,-89],[-17,22.15,-107],4],
 [[72,11.15,1],[22,22.15,-99],4]]
export const paths=[
 [[0,18.7,99],[-2,14.1,75],3],[[-2,14.1,75],[0,11.7,55],3],
 [[0,7,23],[0,7,7],7],[[-54,7,14],[-74,7,14],6],[[-69,7,14],[-69,7,-19],6],
 [[68,11,14],[88,11,14],6],[[72,11,14],[72,11,0],4],
 [[-69,13,-67],[-76,13,-83],5],[[-76,13,-83],[-66,13,-89],5],
 [[-17,22,-107],[21,22,-101],6],[[0,22,-98],[0,22,-124],8]]
export function segment(x,z,[a,b,w]){
 const dx=b[0]-a[0],dz=b[2]-a[2],t=clamp(((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz))
 return [hypot(x-a[0]-dx*t,z-a[2]-dz*t),lerp(a[1],b[1],t),t]
}
const pads=[[-6,69,13.35,6],[0,94,18,5],[-74,1,7,17],[83,12,11,10],[-76,-83,13,15],[0,-119,22,19],[0,16,7,9]]
export function land(x,z){
 let h=-9
 const n=fb(x*.081,z*.081),grain=fb(x*.51,z*.51)
 for(let [cx,cz,w,d,y,s] of islands){
  if(abs(x-cx)>w*1.5||abs(z-cz)>d*1.5) continue
  let r=hypot((x-cx)/w,(z-cz)/d)+n*.115+grain*.031
  let val=y+s*fb(x*.054+16,z*.054)-smooth(.58,1.13,r)*(y+11)
  h=max(h,val)
 }
 if(h<=-9) return -9
 for(let [px,pz,y,r] of pads)h=lerp(h,y,smooth(r+5,r,hypot(x-px,z-pz)))
 for(let track of paths){
  let [dist,y]=segment(x,z,track)
  h=lerp(h,y,smooth(track[2]+4,track[2]*.67,dist))
 }
 for(let track of bridges){
  let [dist,y]=segment(x,z,track)
  const close=Math.min(hypot(track[0][0]-x,track[0][2]-z),hypot(track[1][0]-x,track[1][2]-z))
  if(h>y-.12||close<7.6)h=lerp(h,y-.15,smooth(track[2]+3,track[2]*.68,dist)*(h>y-.12?1:smooth(7.6,3.,close)))
 }
 return h+.12*grain+.032*noise(x*4,z*4)
}
export function pathDist(x,z){let d=999;for(let track of paths)d=min(d,segment(x,z,track)[0]-track[2]*.42)
 for(let track of bridges)d=min(d,segment(x,z,track)[0]-track[2]*.51)
 return d}
export const solids=[],floors=[]
export function block(x,z,w,d,base,top,round=false){
 const b={x,z,w:w/2,d:d/2,base,top,round}
 solids.push(b);return b
}
export function inside(x,z,b,margin=0){
 const dx=abs(x-b.x),dz=abs(z-b.z)
 if(dx>b.w+margin||dz>b.d+margin)return false
 return !b.round||((dx/(b.w+margin))**2+(dz/(b.d+margin))**2<1)
}
export function ground(x,z,y=1e4){
 let h=land(x,z)
 for(let tr of bridges){
  let [d,sy]=segment(x,z,tr)
  if(d<=tr[2]/2+.15&&y>=sy-1.42)h=max(h,sy)
 }
 for(let b of [...floors,...solids])if(y>=b.top-.44&&b.top>h&&inside(x,z,b,.08))h=b.top
 return h
}
export const stations=[
 {get name(){return L("First Light","拾光岬")},x:-6,z:69,y:15.7,home:[-4,75],get info(){return L("Look under the overhanging rock. Use your lamp to reveal the buried seal.","有一枚印记，藏在崖下那块悬空的石头里。")}},
 {get name(){return L("The Foundry","铸潮厂")},x:-74,z:-10,y:9.55,home:[-74,10],get info(){return L("Count the bands on the three chimes in the glass hall. Light them from fewest to most.","在玻璃长厅中，按从少到多的顺序照亮三枚音栓。")}},
 {get name(){return L("Daybreak","白昼塔")},x:83,z:8,y:13.6,home:[81,20],get info(){return L("Cross the eastern bridge through all three rings of light.","顺着桥走向岛心，穿过三道光环。")}},
 {get name(){return L("Whalefall Wood","鲸落林")},x:-76,z:-89,y:15.45,home:[-76,-75],get info(){return L("Find three wisps beneath the ribs. Walk close to draw them in.","寻回林间的三颗浮光。靠近它们，它们就会跟你走。")}},
 {get name(){return L("The Meridian","天穹钟城")},x:0,z:-120,y:24.65,home:[0,-109],get info(){return L("Bring the three echoes together at the stone in the heart of the Meridian.","让三道钟声在城中的岩印上汇合。")}}
]
export const bells=[[-79,9.2,-3,2],[-75.85,9.2,-5,3],[-69,9.2,-3,1]]
export const hoops=[[25,10.45,14],[43,11.55,14],[61,12.8,14]]
export const motes=[[-89,-80],[-68,-72],[-66,-93]]
export const vents=[[-1,49],[7,20],[61,20],[94,-6],[-56,-7],[-82,-70],[5,-77],[-19,-111],[61,91],[-121,68],[109,-83],[-75,-40]]
export const logs=[
 [11,92,()=>L("An Old Camera","旧相机"),()=>L("One exposure left. Father lined us up by the water, then spent the whole time looking at the sky.","镜头里还剩一张底片。爸爸让我们站到海边，自己却一直在看天。")],
 [-88,24,()=>L("Shift Log","交班簿"),()=>L("For three nights the glassworks burned. We melted the hands of the tower clock in the last furnace and cast a pair of wings for every child.","玻璃房烧了三夜，最后一炉熔掉的是钟楼的指针。我们用它给每个孩子铸了一副翼。")],
 [100,22,()=>L("Anemometer","风速计"),()=>L("Southwesterly. Strong enough to carry one boot across the strait. The other is up to you.","风向，西南。风力，足够把一只靴子送到对岸。另一只得自己想办法。")],
 [-93,-102,()=>L("A Rib Fragment","一截肋骨"),()=>L("The rings of the trees and the bones of the ear bear the same little marks. Year after year, someone counted how many verses the sea had left.","树轮和耳骨上都有相同的刻痕。有人在年复一年地数着，海里的歌还剩几句。")],
 [111,-91,()=>L("Letter to Tomorrow","给明天的信"),()=>L("If you see me on the other side, hold up your light. I will take it for a newborn star.","如果你在对面看到了我，就把灯举起来。我会以为那是一颗新的恒星。")],
 [-131,71,()=>L("Weather Telegram","气象电报"),()=>L("The strangest thing today was a twenty-metre whale easing its head out of the clouds. The second strangest was getting your reply.","今天最不可思议的事，是一头二十米长的鲸鱼从云里探出了头。第二件是我收到了你的回信。")],
 [65,105,()=>L("Flight Recorder","黑匣子"),()=>L("At the end of the recording, under the flutter of wings, someone laughs.","录音的末尾，除了翅膀抖动的声响，还有人笑了一下。")],
 [0,-155,()=>L("The Silent Bell","无字钟"),()=>L("I left a bell without a clapper. When you come back, listen for me. Does it ring?","我留了一口没有舌头的钟。等你回来的那天，替我听听，它会不会响。")]
]
