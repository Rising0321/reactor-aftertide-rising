module.exports=async(page,shot)=>{
 if(process.env.LANG_TEST==='zh')await page.click('#title .language')
 await page.click('#start');await page.waitForTimeout(250)
 const r=await page.evaluate(()=>{
  let {s,keys,update,avatar,guide,collect,target,ground,land}=dev,msgs=[]
  function run(n){for(let i=0;i<n;i++)update(1/60,s.elapsed,avatar)}
  function status(){return [Math.round(s.elapsed),s.goal,s.p.toArray().map(a=>a.toFixed(1)).join(','),target()?.name,s.lit.map(Number).join(''),s.notes,s.rings.map(Number).join(''),s.souls.map(Number).join('')].join(' / ')}
  function light(){keys.clear();run(22);guide();run(54);keys.add('KeyF');run(133);keys.clear();run(27)}
  let last=''
  for(let j=0;j<475&&!s.lit[4];j++){
   let o=target()
   let d=Math.hypot(s.p.x-o.x,s.p.z-o.z)
   if(!o.walking&&d<11.3&&!['浮光','穿过光环','Wisp','Light ring'].includes(o.name)){
    light()
    if(last===status())break
    msgs.push(status());last=status()
   }else{
    keys.add('KeyQ');keys.add('KeyW');run(24)
    if(j%20===0)msgs.push(status()+' '+JSON.stringify(target()))
   }
  }
  keys.clear();if(!s.lit.every(Boolean))throw Error('Incomplete route '+status());return msgs.slice(0,45)
 })
 console.log(r)
 await page.waitForTimeout(340);await shot('route')
}
