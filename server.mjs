import {heatmap} from './heatmaps.mjs'
import {replay} from './replay.mjs'
import {geo,journeyReport,visitorFeed} from './journeys.mjs'
import {connect} from './postgres.mjs'
import {mode as gatewayMode,start,reconcile} from './payments.mjs'
import {setup} from './analytics.mjs'
import {products} from './catalog.mjs'
import {products as oldSite} from './old-site.mjs'
import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,scryptSync,randomUUID} from 'node:crypto'
import {readFileSync,existsSync,writeFileSync} from 'node:fs'
const hosted=Boolean(process.env.VERCEL)
const persistent=Boolean(process.env.DATABASE_URL)
const mode=hosted&&!persistent&&gatewayMode!=='demo'?'unavailable':gatewayMode
const db=persistent?await connect(process.env.DATABASE_URL,[...products,...oldSite]):new DatabaseSync(hosted?':memory:':process.env.DB||'shop.sqlite')
if(!persistent)db.exec('CREATE TABLE IF NOT EXISTS shop(data TEXT); CREATE TABLE IF NOT EXISTS users(email TEXT PRIMARY KEY,hash TEXT); CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,owner TEXT,data TEXT)')
const shoots=Object.fromEntries(oldSite.flatMap(p=>{
 const key=p.photo.split('/')[1].split('-')[0]
 return ['portrait'].every(kind=>existsSync('public/old/'+key+'-'+kind+'.jpg'))?[[p.id,key]]:[]
}))
const analytics=await setup(db)
await db.exec('CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,account TEXT,expires BIGINT)')
if(!persistent){
const get=()=>JSON.parse(db.prepare('SELECT data FROM shop').get()?.data||'null')
if(get()?.rev===1 && get().products.length===17 && get().products[0].photo==='15.jpg'){
 db.prepare('UPDATE shop SET data=?').run(JSON.stringify({...get(),products,rev:2}))
}
db.exec('CREATE TABLE IF NOT EXISTS reviews(product TEXT,owner TEXT,rating INTEGER,body TEXT,PRIMARY KEY(product,owner))')
if(!get()){
 db.prepare('INSERT INTO shop VALUES (?)').run(JSON.stringify({products,code:'HELLO10',discount:10,rev:1}))
}
const step=db.prepare('PRAGMA user_version').get().user_version
if(step<1){
 const shop=get()
 db.prepare('UPDATE shop SET data=?').run(JSON.stringify({...shop,products:[...shop.products,...oldSite],rev:shop.rev+1}))
}
if(step<2){
 // Fuller descriptions, only where the original one-liner was never edited in Studio
 const shop=get()
 for(const p of shop.products){
 const seed=products.find(s=>s.id===p.id)
 if(seed?.description.split('\n')[0]===p.description)p.description=seed.description
 }
 db.prepare('UPDATE shop SET data=?').run(JSON.stringify({...shop,rev:shop.rev+1}))
 db.exec('ALTER TABLE reviews ADD COLUMN name TEXT; ALTER TABLE reviews ADD COLUMN created INTEGER; PRAGMA user_version=2')
}
}
const get=async()=>JSON.parse((await db.prepare('SELECT data FROM shop').get()).data)
if(!hosted&&!existsSync('.admin'))writeFileSync('.admin',randomBytes(16).toString('hex'),{mode:0o600})
const secret=hosted?process.env.ADMIN_KEY:readFileSync('.admin','utf8').trim()
function check(ok,message='Check your details'){if(!ok)throw Error(message)}
const valid=(v,n=200)=>typeof v==='string'&&v.trim()&&v.length<=n
const port=Number(process.env.PORT||4380)
export async function handle(req,res){
 try{

 const path=req.url.split('?')[0]
 res.setHeader('Cache-Control','no-store')
 if(/^\/(?:look\/(?:campaign|(?:pair|wear|c|style|angle|card)\d{2})|[1-9]|hero|1[0-7])\.jpg$/.test(path)){
 res.setHeader('Content-Type','image/jpeg')
 res.setHeader('Cache-Control','public,max-age=3600')
 return res.end(readFileSync('public'+path))
 }
 if(/^\/old\/[\w-]+\.(?:jpg|png)$/.test(path)&&existsSync('public'+path)){
 res.setHeader('Content-Type',path.endsWith('png')?'image/png':'image/jpeg')
 res.setHeader('Cache-Control','public,max-age=3600')
 return res.end(readFileSync('public'+path))
 }
 if(path==='/world.svg'){res.setHeader('Content-Type','image/svg+xml');return res.end(readFileSync('public/world.svg'))}
 if(path==='/outfit.woff2'){res.setHeader('Content-Type','font/woff2');return res.end(readFileSync('public'+path))}
 if(['/', '/pages.html','/app.js','/studio.js','/style.css'].includes(path)){
 res.setHeader('Content-Type',({'/':'text/html','/pages.html':'text/html','/studio.js':'text/javascript','/app.js':'text/javascript','/style.css':'text/css'})[path])
 return res.end(readFileSync('public'+(path==='/'?'/index.html':path)))
 }
 res.setHeader('Content-Type','application/json')
 const send=x=>res.end(JSON.stringify(x))
 const key=req.headers.cookie?.match(/(?:^|; )sid=([^;]+)/)?.[1],user=key?(await db.prepare('SELECT account FROM sessions WHERE token=? AND expires>?').get(key,Date.now()))?.account:null
 const admin=user==='admin'
 if(path==='/banner')return send(publicBanner(await get()))
 if(path==='/shop'){
 const catalog=await get()
 const verified=persistent?"EXISTS(SELECT 1 FROM orders o,jsonb_array_elements(o.data::jsonb->'items') i WHERE o.owner=reviews.owner AND o.data::jsonb->>'status'='captured' AND o.data::jsonb->>'mode'='live' AND i->>'id'=reviews.product)":"EXISTS(SELECT 1 FROM orders o,json_each(o.data,'$.items') i WHERE o.owner=reviews.owner AND json_extract(o.data,'$.status')='captured' AND json_extract(o.data,'$.mode')='live' AND json_extract(i.value,'$.id')=reviews.product)"
 const reviews=await db.prepare(`SELECT product,rating,body,name,created,${verified} verified FROM reviews ORDER BY created DESC`).all()
 const orders=!user?[]:(await db.prepare('SELECT data FROM orders WHERE owner=? OR ?=1 ORDER BY rowid DESC').all(user,+admin)).map(r=>JSON.parse(r.data))
 return send({...catalog,shoots,banner:admin?catalog.banner:publicBanner(catalog),paymentMode:mode,reviews,user,orders})
 }
 check(req.method==='POST'&&(path==='/webhook'||(req.headers.origin===(process.env.PUBLIC_ORIGIN||(hosted?'https://'+req.headers.host:'http://localhost:'+port))&&req.headers['content-type']==='application/json')))
 let body=''
 req.setEncoding('utf8')
 for await(const chunk of req){body+=chunk;check(body.length<48000000,'Catalog too large')}
 if(['/verify','/webhook','/status'].includes(path)){
 check(mode==='live'||mode==='test','Payments unavailable')
 return send(await reconcile(db,path,body,req.headers['x-razorpay-signature']))
 }
 const b=JSON.parse(body)
 if(path==='/record'||path==='/playback')return send(await replay(db,path,b,admin,check))
 if(path==='/heatmap'){check(admin,'Admin only');return send(await heatmap(db,b))}
 if(path==='/feed'){
 check(admin,'Admin only')
 return send(await visitorFeed(db,b))
 }
 if(path==='/dwell'){
 const {visitor,at,seconds}=b,now=Date.now()
 check(!admin&&typeof visitor==='string'&&Number.isSafeInteger(at)&&at>now-86400000&&Number.isInteger(seconds)&&seconds>=0&&seconds<=(now-at)/1000+10)
 await db.prepare(`INSERT INTO dwell(visitor,at,seconds,seen)
 SELECT visitor,at,?,? FROM journey WHERE visitor=? AND at=?
 ON CONFLICT(visitor,at) DO UPDATE SET seconds=excluded.seconds,seen=excluded.seen WHERE dwell.seconds<excluded.seconds`).run(seconds,now,visitor,at)
 return send({})
 }
 const shop=await get(),previous=JSON.stringify(shop)
 if(path==='/map'){
 check(admin,'Admin only')
 return send(await journeyReport(db,[1,24,168,720].includes(b.hours)?b.hours:24))
 }
 if(['/stats','/activity','/sale','/void'].includes(path))return send(await analytics(path,b,shop,admin,check,geo(req.headers)))
 if(path==='/logout'){await db.prepare('DELETE FROM sessions WHERE token=? OR expires<=?').run(key||'',Date.now());return send({})}
 if(path==='/login'){
 check(typeof b.email==='string'&&typeof b.password==='string'&&b.password.length<=200)
 const email=b.email.trim().toLowerCase()
 if(email==='admin')check(secret&&b.password===secret,'Invalid studio key')
 else{
 check(/^\S+@\S+\.\S+$/.test(email)&&valid(b.password)&&b.password.length>=8,'Enter email and at least 8 password characters')
 const row=await db.prepare('SELECT hash FROM users WHERE email=?').get(email)
 const salt=row?.hash.split('.')[0]||randomUUID()
 const hash=salt+'.'+scryptSync(b.password,salt,32).toString('hex')
 if(b.register){check(!row,'Account exists');await db.prepare('INSERT INTO users VALUES (?,?)').run(email,hash)}
 else check(row?.hash===hash,'Incorrect sign-in details')
 }
 const token=randomUUID()
 await db.prepare('DELETE FROM sessions WHERE token=? OR expires<=?').run(key||'',Date.now());await db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(token,email,Date.now()+86400000)
 res.setHeader('Set-Cookie','sid='+token+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400'+(hosted?'; Secure':''))
 return send({})
 }
 check(b.rev===shop.rev,'Catalog changed. Reload to review the latest prices.')
 if(path==='/banner-save'){
 check(admin,'Admin only')
 const config=b.banner
 check(config.version===(shop.banner?.version??0),'Banner changed. Reload before editing.')
 check(Number.isFinite(config.seconds)&&config.seconds>=2&&config.seconds<=30&&Number.isFinite(config.speed)&&config.speed>=0.1&&config.speed<=2,'Invalid animation timing')
 check(Array.isArray(config.groups)&&config.groups.length<=50)
 const groups=config.groups.map(g=>{
 check(valid(g.name,60)&&typeof g.active==='boolean'&&Array.isArray(g.slides)&&g.slides.length<=200,'Check campaign details')
 const slides=g.slides.map(({id,view})=>{
 const p=shop.products.find(p=>p.id===id)
 check(p&&validView(p,view),'Select an available product image')
 return {id,view}
 })
 return {name:g.name.trim(),active:g.active,slides}
 })
 shop.banner={version:config.version+1,seconds:config.seconds,speed:config.speed,groups}
 check((await db.prepare('UPDATE shop SET data=? WHERE data=?').run(JSON.stringify(shop),previous)).changes===1,'Catalog changed. Reload before saving.')
 return send(shop.banner)
 }
 if(path==='/review'){
 check(user&&!admin&&shop.products.some(p=>p.id===b.id)&&valid(b.body,600)&&valid(b.name,40)&&[1,2,3,4,5].includes(b.rating),'Check your review')
 await db.prepare('INSERT INTO reviews(product,owner,rating,body,name,created) VALUES (?,?,?,?,?,?) ON CONFLICT(product,owner) DO UPDATE SET rating=excluded.rating,body=excluded.body,name=excluded.name,created=excluded.created').run(b.id,user,b.rating,b.body.trim(),b.name.trim(),Date.now())
 return send({})
 }
 if(path==='/save'){
 check(admin,'Studio access required')
 check(Array.isArray(b.products)&&new Set(b.products.map(p=>p.id)).size===b.products.length)
 for(const p of b.products)check(/^[a-f0-9-]{36}$/.test(p.id)&&typeof p.prompt==="string"&&p.prompt.length<=60&&valid(p.name,80)&&valid(p.description,4000)&&['Names','Wedding','Words','Pop','Studio','Candy','Earrings','Personalised'].includes(p.type)&&Number.isSafeInteger(p.price)&&p.price>0&&p.price<=1000000&&valid(p.options)&&p.options.split(',').every(s=>s.trim())&&typeof p.photo==='string'&&/^(?:look\/pair\d{2}\.jpg|old\/[\w-]+\.jpg|(?:[1-9]|1[0-7])\.jpg|data:image\/jpeg;base64,[A-Za-z0-9+/=]+)$/.test(p.photo),'Check product fields and finishes')
 for(const p of b.products)check((!p.model||/^look\/wear\d\d\.jpg$/.test(p.model))&&(!p.reference||/^\d{1,2}\.jpg$/.test(p.reference))&&(!p.unit||valid(p.unit,20))&&(!p.photos||Array.isArray(p.photos)&&p.photos.length<=8&&p.photos.every(s=>/^old\/[\w-]+\.jpg$/.test(s))))
 check(/^[A-Z0-9-]{1,25}$/.test(b.code)&&Number.isInteger(b.discount)&&b.discount>=0&&b.discount<=100,'Check offer details')
 const banner=shop.banner
 if(banner)for(const group of banner.groups){
 group.slides=group.slides.filter(s=>b.products.some(p=>p.id===s.id&&validView(p,s.view)))
 }
 check((await db.prepare('UPDATE shop SET data=? WHERE data=?').run(JSON.stringify({banner,products:b.products,code:b.code,discount:b.discount,rev:b.rev+1}),previous)).changes===1,'Catalog changed. Reload before saving.')
 return send({})
 }
 check(path==='/order'&&!admin&&valid(b.email)&&/^\S+@\S+\.\S+$/.test(b.email)&&valid(b.address,500)&&valid(b.name)&&b.items.length>0&&b.items.length<=100)
 check(!b.coupon||b.coupon===shop.code&&shop.discount,'Invalid coupon')
 const items=b.items.map(i=>{
 const p=shop.products.find(x=>x.id===i.id)
 check(p&&p.options.split(',').map(x=>x.trim()).includes(i.finish),'Review your bag')
 check(!p.prompt||valid(i.text,60),"Check personalisation")
 return {text:p.prompt?i.text.trim():"",id:p.id,name:p.name,finish:i.finish,price:p.price}
 })
 const total=Math.round(items.reduce((s,i)=>s+i.price,0)*(100-(b.coupon?shop.discount:0))/100)
 const id=randomUUID()
 const order={id,items,total,email:b.email,address:b.address,name:b.name,coupon:b.coupon,date:new Date(),mode,status:'demo'}
 check(mode!=='unavailable','Checkout configuration incomplete')
 const checkout=mode==='demo'?{}:total===0?{free:true}:await start(order)
 if(checkout.free)order.status='free'
 await db.prepare('INSERT INTO orders(id,owner,data) VALUES (?,?,?)').run(id,user||null,JSON.stringify(order))
 if(typeof b.visitor==='string'&&/^[a-f0-9-]{36}$/.test(b.visitor)){
 try{await db.prepare('INSERT INTO journey VALUES(?,?,?,?,?,?,?)').run(b.visitor,Date.now(),JSON.stringify(geo(req.headers)),'Order',null,4,id)}
 catch{console.error('Order analytics unavailable')}
 }
 send({id,total,...checkout})
 }catch(e){if(e.code&&hosted){res.writeHead(503);return res.end(JSON.stringify({error:'Service unavailable. Please try again.'}))}res.writeHead(400);res.end(JSON.stringify({error:e.message}))}
}
if(!hosted)createServer(handle).listen(port,'127.0.0.1',()=>console.log('http://localhost:'+port))

function validView(p,view){
 if(shoots[p.id]&&['angle','card'].includes(view)&&oldSite.some(x=>x.id===p.id&&x.photo===p.photo))return true
 const key=p.photo.match(/^look\/pair(\d\d)\.jpg$/)?.[1]
 return view==='pair'||Boolean(view==='model'&&p.model)||Boolean(key&&(['angle','style','card'].includes(view)||view==='styled'&&['55','20','32','56','01'].includes(key)))
}
function publicBanner(shop){
 const config=shop.banner
 if(!config)return null
 return {...config,groups:config.groups.filter(g=>g.active).map(g=>({active:true,slides:g.slides}))}
}
