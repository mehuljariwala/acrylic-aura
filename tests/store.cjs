const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
try{
p.setDefaultTimeout(3000)
p.on('pageerror',console.error)
await p.goto('http://localhost:4381')
const click=s=>p.locator(s).first().click(),fill=(n,v)=>p.locator('[name='+n+']').fill(v),submit=()=>click('dialog .cta')
await p.waitForSelector('.tag')
const data=await p.evaluate(()=>fetch('/shop').then(r=>r.json()))
assert.equal(data.products.length,95);assert.equal(data.reviews.length,0)
assert.equal(Object.keys(data.shoots).length,34)
for(const item of data.products){
 const shoot=data.shoots[item.id]
 await p.evaluate(id=>location.hash='product/'+id,item.id)
 await p.waitForFunction(name=>document.querySelector('.info h1')?.textContent===name,item.name)
 assert.equal(await p.getAttribute('#mainImage','src'),shoot?'old/'+shoot+'-card.jpg':item.photo.replace('pair','card').replace('old/p','old/hd-p'))
 if(item.photos)assert.equal(await p.locator('.thumbs img').count(),item.photos.length+1+(shoot?2:0)+(shoot==="p4765"?1:0))
 else assert.equal(await p.locator('.thumbs img[src*="wear"]').count(),1)
 assert((await p.locator('.info small').innerText())===(item.unit??'per pair'))
 const page=await p.evaluate(()=>({points:document.querySelectorAll('.points li').length,specs:document.querySelectorAll('dl>div').length,titles:[...document.querySelectorAll('#page h2')].map(h=>h.textContent),text:document.querySelector('#page').innerText}))
 assert(page.points>=3&&page.specs>=3,item.name)
 for(const t of ['About this item','Product description','Specifications','What’s in the box','Delivery','Returns','Care','Customer reviews','Questions and answers'])assert(page.titles.includes(t),item.name+': '+t)
 assert(!/undefined|NaN|\[object/.test(page.text),item.name)
 await p.evaluate(()=>Promise.all([...document.querySelectorAll('.product img')].map(i=>i.decode())))
}
// Check every imported zoom asset, including alternate views.
const urls=data.products.flatMap(p=>[p.photo,...p.photos||[]]).filter(s=>s.startsWith('old/')).map(s=>s.replace('old/','old/hd-'))
for(const src of urls)assert(await p.evaluate(async src=>{
 const img=new Image();img.src=src;await img.decode()
 return img.naturalWidth>=1200&&img.naturalHeight>=1500
},src),src)
// Every menu and footer link opens a real page, and every picture on it loads
const links=await p.evaluate(()=>[...new Set([...document.querySelectorAll('#links a,footer a')].map(a=>a.hash).filter(h=>h.length>1))])
assert(links.length>=11)
for(const hash of [...links,...['why-custom-acrylic-earrings-and-jewelry-sets-are-trending-a-complete-guide-by-acrylic-aura','how-to-style-acrylic-stud-earrings-daily','how-to-shop-style-and-love-your-acrylic-earrings-a-complete-manual'].map(s=>'#blog/'+s)]){
 await p.evaluate(h=>location.hash=h,hash)
 if(/^#(shop|looks)/.test(hash)){await p.waitForSelector(hash.startsWith('#shop')?'#grid .card':'#page .card');continue}
 await p.waitForSelector('.doc h1')
 await p.waitForFunction(()=>!document.querySelector('#page [role=status]'))
 await p.evaluate(()=>Promise.all([...document.querySelectorAll('.doc img')].map(i=>{i.loading='eager';return i.decode()})))
 const dead=await p.evaluate(async()=>{const doc=new DOMParser().parseFromString(await (await fetch('/pages.html')).text(),'text/html');return [...document.querySelectorAll('.doc a')].map(a=>a.getAttribute('href')).filter(h=>h.startsWith('#')&&h.length>1&&!/^#(shop|product)/.test(h)&&!doc.getElementById(h.slice(1).replace('/','-')))})
 assert.deepEqual(dead,[])
}
await p.goto('http://localhost:4381/')
for(let i=0;i<5;i++){
 const name=await p.locator('.tag').innerText()
 await click('#poster')
 await p.waitForSelector('.info')
 assert(name.includes(await p.locator('.info h1').innerText()))
 await click('[data-index="1"]')
 if(i===0)await p.screenshot({path:'/tmp/pdp-k.jpg'})
 await click('.logo');await click('[aria-label="Next look"]')
}
await click('[aria-label="Search"]');await fillQuery()
async function fillQuery(){await p.fill('#query','jhumka');await click('#found .card')}
await click('#buy .cta');await p.waitForSelector('[aria-invalid=true]')
await p.selectOption('[name=qty]','2');assert((await p.locator('#buy .cta').first().innerText()).includes('₹998'))
await fill('text','Asha');await click('#buy .now');await p.waitForSelector('text=Place test order');assert.equal(await p.locator('dialog .row').count(),2)
await click('text=Back to bag');await click('text=Remove');await click('text=Remove');await click('.close')
await p.selectOption('[name=qty]','1')
await fill('text','मीरा');await click('#buy .cta');await click('text=Edit pair');await p.fill('#editPersonal','Riya');await submit()
await fill('code','HELLO10');await submit()
await click('text=Guest checkout');await fill('name','Test');await fill('email','demo@example.org');await fill('address','Sample');await submit()
await p.waitForSelector('text=Order saved');await click('.close')
await click('[aria-label=Account]');await click('text=Create account');await fill('email','demo@example.org');await fill('password','fictional123');await submit()
await p.waitForSelector('text=My orders');await click('.close');await click('#write');await p.selectOption('[name=rating]','4');await fill('name','Riya');await fill('body','Automated test only');await submit();await p.waitForSelector('.review')
const review=await p.locator('#reviews').innerText()
assert(review.includes('4.0 out of 5')&&review.includes('Riya')&&review.includes('100%')&&!review.includes('Verified'))
await click('text=Studio admin');await fill('password',fs.readFileSync('.admin','utf8'));await click('.login .cta');await p.waitForSelector('.metrics');await click('[href="#admin/products"]')
await click('[aria-label="Move down"]');await p.waitForFunction(()=>document.querySelector('.drag').innerText.includes('Signature'))
await click('text=Bulk upload')
await p.setInputFiles('[name=csv]',{name:'items.csv',mimeType:'text/csv',buffer:Buffer.from('file,name,type,price,description,options,prompt\na.jpg,Test pair,Pop,299,Demo,Gold,')})
await p.setInputFiles('#files',{name:'a.jpg',mimeType:'image/jpeg',buffer:fs.readFileSync('public/look/pair00.jpg')})
await submit();await p.waitForSelector('text=Check import');await submit()
await p.waitForFunction(()=>document.querySelectorAll('.drag').length===96)
await click('[href="#admin/sales"]');await click('text=Record offline sale');await fill('amount','450');await submit();await p.waitForSelector('text=Void')
await click('[href="#admin/overview"]');await p.waitForSelector('.metrics');assert((await p.locator('.metrics').innerText()).includes('₹450'))
await p.screenshot({path:'/tmp/k-admin.jpg'})
await click('text=Sign out');await p.waitForSelector('.login')
for(const hash of ['#product/'+data.products[0].id,'#product/'+data.products.at(-1).id,'#contact','#blogs','#wholesale','']){
await p.evaluate(h=>location.hash=h,hash);await p.waitForTimeout(250)
for(const width of [320,390,768,1024,1440]){
await p.setViewportSize({width,height:840});await p.waitForTimeout(80)
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width,hash+' at '+width)
}}
await p.evaluate(async()=>{await Promise.all([...document.images].filter(i=>i.closest('main')).map(i=>{i.loading='eager';return i.decode()}))})
await p.screenshot({path:'/tmp/k-home.jpg',fullPage:true})
// Decoration: none with reduced motion, otherwise it plays, cleans up and obeys the pause button
assert.equal(await p.evaluate(()=>document.getAnimations().length),0)
await click('#grid .heart');assert.equal(await p.locator('.sparks').count(),0)
const lively=await b.newPage({viewport:{width:390,height:844}})
lively.setDefaultTimeout(3000)
lively.on('pageerror',e=>{console.error(e);process.exitCode=1})
await lively.goto('http://localhost:4381')
await lively.locator('#grid .heart').first().click()
await lively.waitForSelector('.sparks',{state:'attached'});await lively.waitForFunction(()=>!document.querySelector('.sparks'))
await lively.click('#pause')
const loops=await lively.evaluate(()=>document.getAnimations().filter(a=>a.effect.getTiming().iterations===Infinity).map(a=>a.playState))
assert(loops.length>5&&loops.every(s=>s==='paused'),'Pause must stop looping decoration')
console.log('PASS')
} catch(e){console.log(e.message,(await p.locator('dialog').innerText()).slice(0,160));process.exitCode=1}finally{await b.close()}
})()
