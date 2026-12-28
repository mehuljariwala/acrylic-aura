const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const {products}=await import('../catalog.mjs')
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const tab=await browser.newPage({viewport:{width:900,height:900}})
 for(const p of products){
 const key=p.photo.match(/pair(\d\d)/)[1]
 await tab.goto(pathToFileURL(path.join(__dirname,'card.html')).href+'?pair='+key+'#'+key)
 await tab.evaluate(()=>document.images[0].decode())
 await tab.screenshot({path:path.join(__dirname,'../public/look/card'+key+'.jpg'),quality:92})
 }
 }finally{await browser.close()}
})()
