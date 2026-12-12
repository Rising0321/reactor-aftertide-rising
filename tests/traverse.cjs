module.exports=async(page,shot)=>{
 await page.click('#start');await page.waitForTimeout(340)
 let result=await page.evaluate(()=>{
  let {s,keys,update,avatar,guide,collect,target,ground,land}=dev, msgs=[]
  function run(n){for(let i=0;i<n;i++)update(1/60,s.elapsed,avatar)}
  function point(){return s.p.toArray().map(a=>+a.toFixed(2))}
  function step(x,z){
   let n=0
   keys.add('KeyW');keys.add('ShiftLeft')
   while(Math.hypot(x-s.p.x,z-s.p.z)>.42&&n++<1200){
    s.yaw=Math.atan2(x-s.p.x,s.p.z-z);run(1)
   }
   keys.clear();run(42)
   if(n>1200)throw Error('blocked on '+x+','+z+' at '+point()+' ground='+ground(s.p.x,s.p.z)+' target='+JSON.stringify(target()))
   msgs.push('cross '+x+' '+z+' '+s.rings.join('.')+' '+s.souls.join('.'))
  }
  function light(){
   guide();run(53);keys.add('KeyF');run(139);keys.clear();run(37)
   msgs.push('light: '+point()+' '+s.lit.join('.')+' n='+s.notes+' goal='+JSON.stringify(target()))
  }
  try{
   step(-4,77);light()
   step(0,73);step(0,55);step(0,14)
   step(-56,14);step(-63,22);step(-74,22);step(-74,8)
   light();light();light();step(-74,2);light()
   step(-74,23);step(-61,23);step(-56,14);step(0,14)
   step(68,14);step(82,16);light()
   step(68,14);step(0,14);step(-55,14);step(-61,10);step(-61,-20);step(-69,-20);step(-69,-67)
   step(-68,-72);step(-89,-80);step(-85,-77);step(-70,-77);step(-66,-93);step(-69,-81);step(-76,-81);light()
   step(-66,-89);step(-17,-107);step(0,-101);step(0,-111);light()
  }catch(e){msgs.push(e.message)}
  return [msgs,point(),s.elapsed]
 })
 console.log(result)
 await page.waitForTimeout(630);await shot('journey')
}
