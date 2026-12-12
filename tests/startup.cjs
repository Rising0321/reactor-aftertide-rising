// Exercise the public build with and without the optional HD files.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const url=process.env.URL||'http://localhost:8768/'
fs.mkdirSync('.work',{recursive:true})
async function probe(scenario){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--no-first-run',...(scenario==='no-webgl'?['--disable-webgl']:[])]})
 try{
  const page=await browser.newPage({viewport:{width:1360,height:768}})
  const shot=file=>page.screenshot({path:'.work/'+file+'.jpg',quality:92})
  if(scenario==='restricted')await page.addInitScript(()=>{
   Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage disabled','SecurityError')}})
   const get=WebGL2RenderingContext.prototype.getExtension
   WebGL2RenderingContext.prototype.getExtension=function(name){
    return name.startsWith('EXT_color_buffer_')?null:get.call(this,name)
   }
  })
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  let packs=0,originals=0
  let release
  const wait=new Promise(resolve=>{release=resolve})
  await page.route('**/assets/*',async route=>{
   if(route.request().url().includes('/first-light-')){
    packs++
    if(scenario==='no-preview')return route.abort()
    if(scenario==='no-hd')await wait
   }else{
    originals++
    if(scenario==='no-hd')return route.abort()
   }
   return route.continue()
  })
  const started=Date.now()
  await page.goto(url,{waitUntil:'domcontentloaded'})
  if(scenario==='no-hd'){
   await page.locator('#boot').waitFor()
   assert.match(await page.locator('#boot').evaluate(n=>getComputedStyle(n).backgroundImage),/data:image\/webp/)
   await shot('arrival')
   release()
  }
  if(scenario==='no-webgl'){
   await page.locator('#retry').waitFor({timeout:9000})
   assert.match(await page.innerText('#loadingLabel'),/WebGL 2/)
   await shot(scenario)
  }else{
   await page.waitForFunction(()=>window.done>=3,null,{timeout:18000})
   console.log(scenario,'first frames after',Date.now()-started,'ms')
   assert.equal(await page.isVisible('#boot'),false)
   assert.equal(await page.isEnabled('#start'),true)
   await shot(scenario)
   await page.click('#start')
   await page.keyboard.down('w')
   await page.waitForTimeout(1350)
   await page.keyboard.up('w')
   await page.keyboard.down('f')
   await page.getByText('Wings acquired',{exact:true}).waitFor({timeout:4800})
   await page.keyboard.up('f')
   await shot(scenario+'-wings')
   assert.ok(originals>=13)
   assert.equal(await page.evaluate(()=>document.querySelector('#game canvas').getContext('webgl2').getError()),0)
  }
  assert.equal(packs,1)
  assert.deepEqual(errors,[])
  console.log('PASS',scenario,packs,'initial pack,',originals,'full assets')
 }finally{await browser.close()}
}
;(async()=>{for(const scenario of ['no-hd','no-preview','no-webgl','restricted'])await probe(scenario)})()
