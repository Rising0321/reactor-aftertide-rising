module.exports=async(page,shot)=>{
 await page.click('#start')
 await page.waitForTimeout(280)
 await page.keyboard.press('v')
 for(let [name,x,z,yaw,pitch,cam,yy] of [['end',0,56,0,.116],['arc',0,13,0,.24],['factory',-74,16,0,.03],['east',77,23,-.52,.04],['edge',-57,6,-.26,.15],['pine',-76,-74,0,.16],['wing',0,20,0,-.18,7,56],['peak',-22,-68,.26,.18]]){
  await page.evaluate(([x,z,yaw,pitch,cam,yy])=>{
   let {s,ground}=dev
   s.p.set(x,yy||ground(x,z),z);s.camHeight=s.p.y;s.face=s.yaw=yaw;s.pitch=pitch;s.cam=cam||5.5;s.lit[0]=true
   if(yy){dev.keys.add('Space');s.grounded=false;s.v.y=1}
   else dev.keys.clear()
  },[x,z,yaw,pitch,cam,yy])
  await page.waitForTimeout(630);await shot('art-'+name)
 }
}
