import {read,write} from './storage.js'
export let chinese=read('aftertide.lang')==='zh'
export const L=(english,zh)=>chinese?zh:english
export function localize(toggle=false){
 if(toggle){
  chinese=!chinese
  write('aftertide.lang',chinese?'zh':'en')
 }
 document.documentElement.lang=L('en','zh-CN')
 document.title=L('AFTERTIDE | Far Shore','余潮　／　远岸档案')
 for(let node of document.querySelectorAll('[data-en]')){
  node.dataset.zh??=node.innerHTML
  node.innerHTML=L(node.dataset.en,node.dataset.zh)
 }
 for(let btn of document.querySelectorAll('.language')){
  btn.textContent=L('EN　/　中文','中文　/　EN')
  btn.setAttribute('aria-label',L('Switch to Chinese','切换为英语'))
 }
}
