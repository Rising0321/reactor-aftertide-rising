// Keep a visible fallback if the browser cannot even initialise the WebGL renderer.
const boot = document.getElementById('boot')
import('./game.js').then(() => boot.remove()).catch(error => {
  console.error(error)
  boot.textContent = 'AFTERTIDE\nUnable to start. Check your connection and reload in a desktop browser with WebGL 2 and graphics acceleration enabled.\n启动失败。请检查网络，在支持 WebGL 2 的桌面浏览器中开启图形加速并刷新。'
})
