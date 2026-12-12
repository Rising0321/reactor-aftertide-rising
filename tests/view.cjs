const {chromium}=require('playwright')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--no-first-run']})
try{
const page=await browser.newPage({viewport:{width:+process.env.W||1360,height:+process.env.H||768}})
page.on('console',m=>console.log(m.text().slice(0,3600)))
page.on('pageerror',m=>console.log('ERROR',m.message,m.stack))
const t=Date.now()
await page.goto(process.env.URL||'http://127.0.0.1:8767/')
console.log('gpu',await page.evaluate(()=>{let gl=document.querySelector('canvas').getContext('webgl2');return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}))
await page.waitForFunction(()=>window.done>2,null,{timeout:65000})
console.log('ready',Date.now()-t)
let output=process.argv[2]||'init'
async function shot(name){await page.screenshot({path:'.work/'+name+'.jpg',quality:95,timeout:30000})}
await shot(output)
console.log(await page.evaluate(()=>window.dev?.renderer.info.render))
let start=await page.evaluate(()=>window.done)
const before=Date.now()
await page.waitForTimeout(1200)
console.log('fps',((await page.evaluate(()=>window.done)-start)*1000/(Date.now()-before)).toFixed(2))
if(process.argv[3])await require('../'+process.argv[3])(page,shot)
}finally{await browser.close()}
})()
