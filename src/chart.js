import {L} from './lang.js'
import {stations,land,vents,logs,bridges,hypot,PI,TAU,cos,sin} from './land.js'
export const el=id=>document.getElementById(id)
let drawn=false
const X=x=>512+x*2.78,Z=z=>512+(z+22)*2.78
function base(){
 const c=document.createElement('canvas');c.width=c.height=1024
 let a=c.getContext('2d')
 a.fillStyle='#16282e';a.fillRect(0,0,1024,1024)
 for(let j=0;j<512;j++){
   let z=(j*2-512)/2.78-22
   for(let i=0;i<512;i++){
     let x=(i*2-512)/2.78,h=land(x,z)
     if(h< -7)continue
     let v=40+Math.floor(h*.16)*9
     a.fillStyle=h<0?(h<-3?'#1d3033':'#273f43'):h<1.6?'#b1ab8a':'rgb('+v+','+(v+29)+','+(v+26)+')'
     a.fillRect(i*2,j*2,2,2)
   }
 }
 a.strokeStyle='#dfdabc3b';a.lineWidth=1
 for(let i=0;i<=1024;i+=64){a.beginPath();a.moveTo(i,0);a.lineTo(i,1024);a.moveTo(0,i);a.lineTo(1024,i);a.stroke()}
 for(let i=0;i<2;i++){
  a.strokeStyle=i?'#bdac8f':'#121e21';a.lineWidth=i?3:9
  for(let [u,v] of bridges){a.beginPath();a.moveTo(X(u[0]),Z(u[2]));a.lineTo(X(v[0]),Z(v[2]));a.stroke()}
 }
 a.textAlign='center';a.fillStyle='#ded4b4';a.font='22px Georgia';a.fillText('N',936,44)
 a.beginPath();a.moveTo(936,55);a.lineTo(928,97);a.lineTo(936,88);a.lineTo(944,97);a.fill()
 a.strokeStyle='#ddc8a8';a.lineWidth=2;a.strokeRect(16,16,992,992)
 a.font='17px Helvetica';a.fillText('50 M',118,967);a.fillRect(48,980,139,3)
 a.font='italic 21px Georgia';a.fillStyle='#9bb4b9';a.fillText(L("Strait of Echoes","回声海峡"),270,616);a.fillText(L("The Outer Shoals","远浅滩"),851,784)
 drawn=c
}
export function chart(s,choose,waypoints){
 base()
 let c=document.querySelector('#chart canvas').getContext('2d')
 c.drawImage(drawn,0,0)
 if(waypoints.length){
  c.save();c.strokeStyle='#ffdf9b';c.lineWidth=3;c.setLineDash([7,6]);c.beginPath();c.moveTo(X(s.p.x),Z(s.p.z))
  for(let v of waypoints)c.lineTo(X(v.x),Z(v.z))
  c.stroke();c.restore()
 }
 c.textAlign='center';c.font='33px Helvetica'
 logs.forEach(([x,z],i)=>{
  c.fillStyle=s.pages[i]?'#93a599':'#ffdc85';c.fillText(s.pages[i]?'·':'✦',X(x),Z(z)+9)
 })
 c.fillStyle='#a1d8e0'
 if(s.lit[0])for(let [x,z] of vents)c.fillText('◎',X(x),Z(z)+10)
 const put=(e,x,z)=>{e.style.left=X(x)/10.24+'%';e.style.top=Z(z)/10.24+'%'}
 put(el('you'),s.p.x,s.p.z)
 el('you').style.transform='translate(-50%,-68%) rotate('+s.yaw+'rad)'
 el('places').replaceChildren();el('locations').replaceChildren()
 let i=s.goal
 el('station').textContent=stations[i].name
 el('description').textContent=s.lit[4]?L("The whales are home. Hold Space to climb and search the outer islands for relics.","鲸群已经归来。按住空格自由升空，去远岛找找剩下的遗物。"):stations[i].info
 stations.forEach(({name,x,z},j)=>{
  for(let list of [false,true]){
    let b=document.createElement('button')
    b.innerHTML=(s.lit[j]?'◆　':'◇　')+name
    if(list)b.innerHTML+='<small>'+(s.lit[j]?L("Travel","传送"):j===i?L("Tracking","追踪中"):s.lit[0]?L("Track","设为目标"):L("Dormant","未唤醒"))+'</small>'
    else put(b,x,z)
    if(i===j)b.className='active'
    b.onclick=()=>choose(j)
    el(list?'locations':'places').append(b)
  }
 })
 el('journalBtn').textContent=L("Relics   ","翻阅遗物　 ")+s.pages.filter(Boolean).length+' / '+logs.length+'　→'
 el('records').innerHTML=logs.map(([x,z,name,text],i)=>'<article>0'+(i+1)+'　'+(s.pages[i]?name()+'<p>'+text()+'</p>':L("Unrecovered","未拾取"))+'</article>').join('')
}
