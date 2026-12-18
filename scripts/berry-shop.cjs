const fs=require('node:fs'),ts=require('typescript'),{chromium}=require('playwright')
const dir='frontend/public/images/closet'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try {
 const page=await browser.newPage({viewport:{width:480,height:480},reducedMotion:'reduce'})
 page.on('pageerror',console.error)
 await page.route('http://berry.test/**',route=>{
  const p=new URL(route.request().url()).pathname
  if(p==='/')return route.fulfill({contentType:'text/html',body:'<style>body{margin:0}canvas{width:480px;height:480px}</style><script type="importmap">{"imports":{"three":"/build/three.module.js","three/addons/":"/examples/jsm/"}}</script><canvas></canvas>'})
  if(p.endsWith('.glb'))return route.fulfill({path:'frontend/public'+p})
  if(['/berry-scene','/dress','/costumes'].includes(p))return route.fulfill({contentType:'text/javascript',body:ts.transpile(fs.readFileSync('frontend/src/features/learning'+p+'.ts','utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext})})
  return route.fulfill({path:'node_modules/three'+p,contentType:'text/javascript'})
 })
 await page.goto('http://berry.test/')
 await page.evaluate(async()=>{window.show=await (await import('/berry-scene')).mountBerry(document.querySelector('canvas'),new AbortController().signal)})
 for(let i=0;i<11;i++){
  await page.evaluate(i=>window.show(i,'Idle'),i)
  await page.screenshot({path:dir+'/'+i+'.png',omitBackground:true})
 }
 } finally{await browser.close()}
})()
