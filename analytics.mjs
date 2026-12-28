import {randomUUID} from 'node:crypto'
export async function setup(db){
 await db.exec(`
 CREATE TABLE IF NOT EXISTS visitors(id TEXT PRIMARY KEY,source TEXT,cart TEXT,saved TEXT,updated BIGINT);
 CREATE TABLE IF NOT EXISTS engagement(visitor TEXT,product TEXT,views INTEGER,adds INTEGER,PRIMARY KEY(visitor,product));
 CREATE TABLE IF NOT EXISTS sales(id TEXT PRIMARY KEY,product TEXT,qty INTEGER,amount INTEGER,source TEXT,created BIGINT);
 `)
 return async function run(path,b,shop,admin,check){
 const ids=new Set(shop.products.map(p=>p.id))
 if(path==='/activity'){
 if(admin)return {}
 check(/^[a-f0-9-]{36}$/.test(b.visitor)&&validList(b.cart)&&validList(b.saved))
 function validList(a){return Array.isArray(a)&&a.length<=500&&a.every(id=>ids.has(id))}
 const old=await db.prepare('SELECT cart FROM visitors WHERE id=?').get(b.visitor)
 const previous=JSON.parse(old?.cart||'[]')
 const source=String(b.source||'Direct').replace(/[^a-z0-9 ._-]/gi,'').slice(0,80)||'Direct'
 await db.prepare('INSERT INTO visitors VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET cart=excluded.cart,saved=excluded.saved,updated=excluded.updated').run(b.visitor,source,JSON.stringify(b.cart),JSON.stringify(b.saved),Date.now())
 for(const id of new Set([...b.cart,b.view])){
 if(!ids.has(id))continue
 const count=a=>a.filter(x=>x===id).length
 await db.prepare('INSERT INTO engagement VALUES(?,?,?,?) ON CONFLICT(visitor,product) DO UPDATE SET views=engagement.views+excluded.views,adds=engagement.adds+excluded.adds').run(b.visitor,id,Number(id===b.view),Math.max(0,count(b.cart)-count(previous)))
 }
 return {}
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
 return {
 traffic:await db.prepare('SELECT source,count(*) visitors FROM visitors GROUP BY source ORDER BY visitors DESC').all(),
 activity:await db.prepare('SELECT product,sum(views) views,sum(adds) adds,sum(case when views>0 then 1 else 0 end) viewers FROM engagement GROUP BY product').all(),
 carts:(await db.prepare('SELECT cart,saved FROM visitors WHERE updated>?').all(Date.now()-30*86400000)).map(v=>({cart:JSON.parse(v.cart),saved:JSON.parse(v.saved)})),
 sales:await db.prepare('SELECT * FROM sales ORDER BY created DESC').all()
 }
 }
}
