const {chromium}=require('playwright')
;(async()=>{const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{const p=await browser.newPage({viewport:{width:450,height:560}});p.on('pageerror',e=>console.log(e.message.slice(0,150)))
await p.goto(require('url').pathToFileURL(require('path').resolve('Watch.html')).href);await p.waitForFunction(()=>window.sample!==undefined,null,{timeout:6000})
for(const [i,t] of [0,1.25,2,1].entries()){
if(i===3)await p.click('#gear')
const info=await p.evaluate(t=>window.sample(t),t);if(!i)console.log(info)
await p.locator('canvas').screenshot({path:'test'+i+'.png'})
}}finally{await browser.close()}})()
