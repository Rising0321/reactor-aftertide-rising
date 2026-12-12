module.exports=async(page,shot)=>{
 await page.click('#start')
 await page.evaluate(()=>{let {s,warp}=dev;s.lit.fill(true);s.goal=4;warp(4);s.ending=1.76})
 await page.waitForTimeout(640);await shot('final1')
 await page.evaluate(()=>dev.s.ending=7.5)
 await page.waitForTimeout(250);await shot('final2')
 await page.evaluate(()=>dev.s.ending=12)
 await page.waitForTimeout(430);await shot('final3')
}
