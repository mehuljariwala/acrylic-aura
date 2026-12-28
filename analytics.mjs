import {randomUUID} from 'node:crypto'
export async function setup(db){
 await db.exec(`
 CREATE TABLE IF NOT EXISTS replays(visitor TEXT,at BIGINT,seq INTEGER,data TEXT,PRIMARY KEY(visitor,at,seq));
 CREATE INDEX IF NOT EXISTS replay_time ON replays(at);
 CREATE TABLE IF NOT EXISTS journey(visitor TEXT,at BIGINT,place TEXT,page TEXT,product TEXT,stage INTEGER,receipt TEXT);
 CREATE INDEX IF NOT EXISTS journey_time ON journey(at);
 CREATE INDEX IF NOT EXISTS journey_by_visitor ON journey(visitor,at);
 CREATE TABLE IF NOT EXISTS dwell(visitor TEXT,at BIGINT,seconds INTEGER,seen BIGINT,PRIMARY KEY(visitor,at));
 CREATE TABLE IF NOT EXISTS shop_events(visitor TEXT,at BIGINT,page TEXT,device TEXT,product TEXT,started INTEGER,firstseen INTEGER,added INTEGER,checkout INTEGER);
 CREATE INDEX IF NOT EXISTS events_time ON shop_events(at);
 CREATE TABLE IF NOT EXISTS visitors(id TEXT PRIMARY KEY,source TEXT,cart TEXT,saved TEXT,updated BIGINT);
 CREATE TABLE IF NOT EXISTS engagement(visitor TEXT,product TEXT,views INTEGER,adds INTEGER,PRIMARY KEY(visitor,product));
 CREATE TABLE IF NOT EXISTS sales(id TEXT PRIMARY KEY,product TEXT,qty INTEGER,amount INTEGER,source TEXT,created BIGINT);
 `)
 return async function run(path,b,shop,admin,check,place){
 const ids=new Set(shop.products.map(p=>p.id))
 if(path==='/activity'){
 if(admin)return {}
 check(/^[a-f0-9-]{36}$/.test(b.visitor)&&validList(b.cart)&&validList(b.saved))
 function validList(a){return Array.isArray(a)&&a.length<=500&&a.every(id=>ids.has(id))}
 const old=await db.prepare('SELECT cart,saved,updated FROM visitors WHERE id=?').get(b.visitor)
 const previous=JSON.parse(old?.cart||'[]')
 const source=String(b.source||'Direct').replace(/[^a-z0-9 ._-]/gi,'').slice(0,80)||'Direct'
 await db.prepare('INSERT INTO visitors VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET cart=excluded.cart,saved=excluded.saved,updated=excluded.updated').run(b.visitor,source,JSON.stringify(b.cart),JSON.stringify(b.saved),Date.now())
 const page=['Home','Product','Shop','Lookbook','Search','Blog','About','Contact','Wholesale','FAQ','Policies','Saved'].includes(b.page)?b.page:''
 const added=b.cart.some(id=>b.cart.filter(v=>v===id).length>previous.filter(v=>v===id).length)
 const started=!old||Date.now()-Number(old.updated)>=1800000
 const before=JSON.parse(old?.saved||'[]')
 const change=(a,b)=>a.find(id=>a.filter(x=>x===id).length>b.filter(x=>x===id).length)
 const addedId=change(b.cart,previous),removedId=change(previous,b.cart),savedId=change(b.saved,before),lostId=change(before,b.saved)
 const action=b.checkout?'Checkout':added?'Added to bag':removedId?'Removed from bag':savedId?'Saved':lostId?'Unsaved':b.bag?'Opened bag':page
 const item=addedId||removedId||savedId||lostId
 const device=['Mobile','Tablet','Desktop'].includes(b.device)?b.device:'Unknown'
 const at=Date.now()
 if(action||started){
 const stage=b.checkout?3:added?2:ids.has(b.view)?1:0
 await db.prepare('INSERT INTO journey VALUES(?,?,?,?,?,?,?)').run(b.visitor,at,JSON.stringify({...place,action,item,device,source}),page,ids.has(b.view)?b.view:null,stage,null)
 if(Math.random()<0.01){
 await db.prepare('DELETE FROM journey WHERE at<?').run(at-31*86400000)
 await db.prepare('DELETE FROM dwell WHERE at<?').run(at-31*86400000)
 }
 if(page||added||b.checkout||started)await db.prepare('INSERT INTO shop_events VALUES(?,?,?,?,?,?,?,?,?)').run(b.visitor,Date.now(),page,device,ids.has(b.view)?b.view:null,+started,+!old,+added,+!!b.checkout)
 }
 for(const id of new Set([...b.cart,b.view])){
 if(!ids.has(id))continue
 const count=a=>a.filter(x=>x===id).length
 await db.prepare('INSERT INTO engagement VALUES(?,?,?,?) ON CONFLICT(visitor,product) DO UPDATE SET views=engagement.views+excluded.views,adds=engagement.adds+excluded.adds').run(b.visitor,id,Number(id===b.view),Math.max(0,count(b.cart)-count(previous)))
 }
 return {at:action||started?at:null}
 }
 check(admin,'Admin only')
 if(path==='/sale'){
 check(ids.has(b.product)&&Number.isInteger(b.qty)&&b.qty>0&&b.qty<=10000&&Number.isSafeInteger(b.amount)&&b.amount>0&&typeof b.source==='string'&&b.source.trim()&&b.source.length<=60)
 await db.prepare('INSERT INTO sales VALUES(?,?,?,?,?,?)').run(randomUUID(),b.product,b.qty,b.amount,b.source,Date.now())
 return {}
 }
 if(path==='/void'){
 await db.prepare('DELETE FROM sales WHERE id=?').run(b.id)
 return {}
 }
 const days=[1,7,30,90].includes(b.days)?b.days:7
 const now=Date.now()
 const history=await db.prepare('SELECT e.*,v.source FROM shop_events e JOIN visitors v ON e.visitor=v.id WHERE e.at>=? AND e.at<=? ORDER BY e.at').all(now-(days*2+1)*day,now)
 return {
 insights:report(history,days,now),
 traffic:await db.prepare('SELECT source,count(*) visitors FROM visitors GROUP BY source ORDER BY visitors DESC').all(),
 activity:await db.prepare('SELECT product,sum(views) views,sum(adds) adds,sum(case when views>0 then 1 else 0 end) viewers FROM engagement GROUP BY product').all(),
 carts:(await db.prepare('SELECT cart,saved FROM visitors WHERE updated>?').all(Date.now()-30*86400000)).map(v=>({cart:JSON.parse(v.cart),saved:JSON.parse(v.saved)})),
 sales:await db.prepare('SELECT * FROM sales ORDER BY created DESC').all()
 }
 }
}

const day=86400000,offset=19800000
export function report(events,days,now=Date.now()){
 const start=Math.floor((now+offset)/day)*day-offset-(days-1)*day
 const previous=start-days*day
 const unique=list=>new Set(list.map(e=>e.visitor)).size
 const current=events.filter(e=>e.at>=start)
 const prior=events.filter(e=>e.at>=previous&&e.at<start&&e.at<=now-days*day)
 const pages=list=>list.filter(e=>e.page)
 const summarize=list=>({
  visitors:unique(list),sessions:list.filter(e=>e.started).length,pages:pages(list).length,
  product:unique(list.filter(e=>e.product)),added:unique(list.filter(e=>e.added)),
  checkout:unique(list.filter(e=>e.checkout)),first:unique(list.filter(e=>e.firstseen))
 })
 function group(field,list=current){
  const buckets=new Map()
  for(const e of list){
   if(!buckets.has(e[field]))buckets.set(e[field],[])
   buckets.get(e[field]).push(e)
  }
  return [...buckets].map(([label,items])=>({label,...summarize(items)})).sort((a,b)=>b.visitors-a.visitors)
 }
 const step=days===1?3600000:day
 const bins=Array.from({length:days===1?24:days},()=>[])
 for(const e of current)bins[Math.floor((e.at-start)/step)]?.push(e)
 return {start,now,days,current:summarize(current),prior:summarize(prior),
  recent:unique(events.filter(e=>e.at>=now-300000)),
  series:bins.map((list,i)=>({time:start+i*step,...summarize(list)})),
  sources:group('source'),devices:group('device'),pages:group('page',pages(current)),
  products:group('product',current.filter(e=>e.product))}
}
