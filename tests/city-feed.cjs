const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const origin='http://localhost:4384'
 const {products}=await (await fetch(origin+'/shop')).json()
 const seed=async(city,lat,index)=>{
 const r=await fetch(origin+'/activity',{method:'POST',headers:{origin,'Content-Type':'application/json','x-vercel-ip-country':'IN','x-vercel-ip-city':city,'x-vercel-ip-latitude':lat,'x-vercel-ip-longitude':'72.83'},body:JSON.stringify({visitor:crypto.randomUUID(),source:'Campaign'+index,page:'Product',view:products[index].id,cart:[],saved:[]})})
 assert.equal(r.status,200)
 }
 await seed('Surat','21.1',0);await seed('Surat','21.3',1);await seed('Mumbai','19.1',2)
 const p=await browser.newPage()
 p.setDefaultTimeout(5000)
 await p.goto(origin+'/#admin/map')
 await p.fill('.login input',fs.readFileSync('.admin','utf8'))
 await p.click('.login button')
 await p.locator('.geoPin').last().click();await p.click('.cityChoice:has-text("Surat")')
 await p.waitForSelector('#trail ol')
 assert.equal(await p.locator('#people button').count(),2)
 for(const i of [0,1]){
 await p.locator('#people button').filter({hasText:'Campaign'+i}).click()
 await p.waitForSelector('#trail ol')
 assert((await p.innerText('#trail')).includes(products[i].name))
 }
 await p.setViewportSize({width:390,height:840})
 await p.selectOption('[aria-label="Map time range"]','1')
 await p.waitForSelector('#feedStatus:has-text("last 1h")')
 await p.selectOption('[aria-label="Location"]',JSON.stringify(['IN','Mumbai']))
 await p.waitForSelector('#trail ol')
 assert.equal(await p.locator('#people button').count(),1)
 assert((await p.innerText('#trail')).includes('Campaign2'))
 assert.equal(await p.evaluate(()=>document.body.scrollWidth),390)
 await p.click('.geoHead button')
 assert.equal(await p.locator('#people').count(),0)
 console.log('City feed PASS')
 }finally{await browser.close()}
})()
