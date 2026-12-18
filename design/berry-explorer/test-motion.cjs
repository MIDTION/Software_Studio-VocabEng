const {chromium}=require('playwright')
;(async()=>{const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:560,height:780}})
p.on('pageerror',e=>console.log(e.message.slice(0,150)))
await p.goto(require('url').pathToFileURL(require('path').resolve('Motion.html')).href)
await p.waitForFunction(()=>window.sample!==undefined,null,{timeout:9000})
for(let i=0;i<8;i++){
 await p.selectOption('select',String(i))
 await p.evaluate(t=>window.sample(t),[0,1,1,.96,.97,1,1.32,1][i])
 await p.locator('canvas').screenshot({path:'pose'+i+'.png'})
}
}finally{await browser.close()}})()
