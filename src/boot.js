// Keep the opening still visible until the first real frame is drawn.
const boot=document.getElementById('boot')
const label=document.getElementById('loadingLabel')
const line=boot.querySelector('i')
const retry=document.getElementById('retry')
const pack=document.getElementById('first-light')
let zh=false
try{zh=localStorage.getItem('aftertide.lang')==='zh'}catch{}
const L=(en,cn)=>zh?cn:en
if(zh){
 document.documentElement.lang='zh-CN'
 for(const node of boot.querySelectorAll('[data-zh]'))node.textContent=node.dataset.zh
}
retry.onclick=()=>location.reload()
function progress(value,text){
 line.style.width=value+'%'
 label.textContent=text
}
function problem(error){
 console.error(error)
 boot.hidden=false
 boot.classList.add('failed')
 retry.hidden=false
 const gpu=/webgl|shader|graphics context/i.test(String(error))
 label.textContent=gpu?
  L('WebGL 2 is unavailable. Enable graphics acceleration in a desktop browser and reload.','WebGL 2 不可用。请在桌面浏览器开启图形加速后重试。'):
  L('Some files could not be loaded. Check your connection and try again.','部分文件未能加载，请检查网络后重试。')
}
function firstLight(){
 if(!pack)return Promise.resolve(null)
 return new Promise(resolve=>{
  const req=new XMLHttpRequest()
  const fallback=()=>{
   progress(12,L('Loading the full landscape…','正在载入完整场景…'))
   resolve(null)
  }
  req.open('GET',pack.href)
  req.responseType='json'
  req.timeout=18000
  req.onprogress=e=>{
   const pct=Math.min(100,Math.floor(100*e.loaded/(e.lengthComputable?e.total:Number(pack.dataset.bytes))))
   progress(5+pct*.78,L('Loading the islands','正在载入群岛')+'　'+pct+'%')
  }
  req.onerror=req.onabort=req.ontimeout=fallback
  req.onload=()=>req.status===200&&req.response?.quarry&&req.response?.symbol?resolve(req.response):fallback()
  req.send()
 })
}
async function start(){
 progress(5,L('Loading the islands…','正在载入群岛…'))
 const timeout=setTimeout(()=>{retry.hidden=false},20000)
 const [game,preview]=await Promise.all([import('./game.js'),firstLight()])
 if(preview||window.IMAGES)progress(87,L('Building the landscape…','正在构建地貌…'))
 await game.main(preview||window.IMAGES,problem)
 clearTimeout(timeout)
 progress(98,L('Lighting the shore…','正在点亮海岸…'))
 requestAnimationFrame(()=>{
  if(boot.classList.contains('failed'))return
  boot.hidden=true
  if(preview)requestAnimationFrame(game.refine)
 })
}
start().catch(problem)
