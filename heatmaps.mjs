const labels=['Header','Hero','Benefits','Collections','New arrivals','Shop grid','Personalisation','Best sellers','Under ₹300','Brand & testimonials','Lookbook','Our story','Footer','Gallery','Product & purchase','Description & specs','Packaging','Delivery & care','FAQs','Ratings & reviews','Related products']
export function validateSections(input,check){
 if(input===undefined)return []
 check(Array.isArray(input)&&input.length<=labels.length)
 return input.map(row=>{
 check(Array.isArray(row)&&row.length===5&&row.every(n=>Number.isInteger(n)&&n>=0&&n<=10000)&&row[0]<labels.length)
 return row
 })
}
export function aggregate(rows,device){
 const depth=Array(20).fill(0),heat=new Map(),actions=new Map(),sections=new Map()
 let views=0,clicks=0,measured=0
 for(const frames of rows){
 const events=frames.filter(e=>!device||device===(e.w<700?'Mobile':e.w<1024?'Tablet':'Desktop'))
 if(!events.length)continue
 views++
 let bottom=0
 const observed=new Map()
 for(const e of events){
 bottom=Math.max(bottom,Math.min(1,(e.y+e.h)/e.total))
 const clicked=!['Page','Scroll','Resume','Resize'].includes(e.action)
 const x=e.x/e.w,y=(e.y+e.cy)/e.total
 if(clicked){
 clicks++
 const key=Math.min(31,Math.floor(x*32))+32*Math.min(79,Math.floor(y*80))
 heat.set(key,(heat.get(key)||0)+1)
 actions.set(e.action,(actions.get(e.action)||0)+1)
 }
 for(const [id,l,t,w,h] of e.sections||[]){
 const hit=clicked&&x*10000>=l&&x*10000<l+w&&y*10000>=t&&y*10000<t+h
 const visible=Math.min(t+h,10000*(e.y+e.h)/e.total)-Math.max(t,10000*e.y/e.total)
 const s=observed.get(id)||{seen:false,clicks:0}
 s.seen ||= hit||visible>=.25*Math.min(h,10000*e.h/e.total)
 if(hit)s.clicks++
 Object.assign(s,{l,t,w,h})
 observed.set(id,s)
 }
 }
 for(let i=0;i<20;i++)if(bottom>=(i+1)/20)depth[i]++
 if(observed.size)measured++
 for(const [id,s] of observed){
 const a=sections.get(id)||{name:labels[id],samples:0,seen:0,clicked:0,clicks:0,l:0,t:0,w:0,h:0}
 a.samples++;a.seen+=+s.seen;a.clicked+=+(s.clicks>0);a.clicks+=s.clicks
 for(const k of ['l','t','w','h'])a[k]+=s[k]
 sections.set(id,a)
 }
 }
 return {views,clicks,measured,depth,heat:[...heat],actions:[...actions].sort((a,b)=>b[1]-a[1]),sections:[...sections.values()].sort((a,b)=>a.t/a.samples-b.t/b.samples)}
}
export async function heatmap(db,b){
 const since=Date.now()-([1,24,72,168].includes(b.hours)?b.hours:24)*3600000
 const page=b.page==='Product'?'Product':'Home'
 const product=page==='Product'&&typeof b.product==='string'&&b.product?b.product:null
 const args=[since,page]
 if(product)args.push(product)
 const rows=await db.prepare(`SELECT r.visitor,r.at,r.data FROM replays r WHERE r.at>=? AND EXISTS
 (SELECT 1 FROM journey j WHERE j.visitor=r.visitor AND j.at=r.at AND j.page=? ${product?'AND j.product=?':''})
 ORDER BY r.at DESC,r.visitor,r.seq LIMIT 4001`).all(...args)
 const truncated=rows.length>4000
 const grouped=new Map()
 for(const row of rows.slice(0,4000)){
 const key=row.visitor+':'+row.at
 if(!grouped.has(key))grouped.set(key,[])
 grouped.get(key).push(...JSON.parse(row.data))
 }
 if(truncated)grouped.delete([...grouped.keys()].at(-1))
 return {...aggregate(grouped.values(),b.device),truncated}
}
