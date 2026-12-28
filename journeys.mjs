const minute=60000
export function geo(headers){
 const country=headers['x-vercel-ip-country']||''
 let city=''
 try{city=decodeURIComponent(headers['x-vercel-ip-city']||'').trim().slice(0,80)}catch{}
 const coord=(name,max)=>{
 const v=headers['x-vercel-ip-'+name]
 return city&&v&&Math.abs(Number(v))<=max?Math.round(Number(v)*10)/10:null
 }
 return {country:/^[A-Z]{2}$/.test(country)?country:'',city,lat:coord('latitude',90),lng:coord('longitude',180)}
}
export function journeys(events,now,since,filter=null){
 const sessions=new Map(),locations=new Map(),people=new Map()
 for(const e of events){
 const at=Number(e.at)
 let s=sessions.get(e.visitor)
 if(!s||at-s.last>=30*minute){
 const {city,country,lat,lng}=JSON.parse(e.place)
 const point={city,country,lat,lng}
 const key=JSON.stringify([country,city])
 if(locations.has(key)&&locations.get(key).lat==null&&lat!=null)Object.assign(locations.get(key),point)
 if(!locations.has(key))locations.set(key,{...point,visits:[]})
 s={stage:0,products:[],last:at}
 sessions.set(e.visitor,s)
 locations.get(key).visits.push(s)
 }
 s.last=at
 if(filter)s.latest=e
 if(e.product){s.products.push(e.product);s.view=e.product}
 if(e.page||e.stage>=3)s.current=e.product||null
 s.stage=Math.max(s.stage,e.stage)
 if(e.paid)s.paid=true
 }
 const grouped=[...locations.values()].map(({visits,...point})=>{
 const out={...point,sessions:0,active:0,open:0,paid:0,exits:[0,0,0,0,0],items:{}}
 for(const s of visits){
 if(s.last<since)continue
 if(filter&&filter.country===point.country&&(filter.city===undefined||filter.city===point.city)){
 const e=s.latest,meta=JSON.parse(e.place)
 if(!people.has(e.visitor)||people.get(e.visitor).last<s.last){
 people.set(e.visitor,{id:e.visitor,last:s.last,city:point.city,country:point.country,source:meta.source||e.source,action:meta.action||e.page||'Visit',product:meta.item||e.product})
 }
 }
 out.sessions++
 const active=s.last>=now-5*minute
 const ended=!s.paid&&s.last<=now-30*minute
 if(active)out.active++
 if(s.paid)out.paid++
 else if(ended)out.exits[s.stage]++
 else out.open++
 for(const id of s.products){
 const item=out.items[id]??={views:0,active:0,exits:0}
 item.views++
 }
 if(active&&s.current)out.items[s.current].active++
 if(ended&&s.view)out.items[s.view].exits++
 }
 return out
 }).filter(r=>r.sessions).sort((a,b)=>b.active-a.active||b.sessions-a.sessions)
 return filter?[...people.values()].sort((a,b)=>b.last-a.last):grouped
}
export async function journeyReport(db,hours){
 const now=Date.now(),since=now-hours*3600000
 const paid=db.postgres?"o.data::jsonb->>'status'='captured' AND o.data::jsonb->>'mode'='live'":"json_extract(o.data,'$.status')='captured' AND json_extract(o.data,'$.mode')='live'"
 const events=await db.prepare(`SELECT j.*,CASE WHEN ${paid} THEN 1 ELSE 0 END paid FROM journey j LEFT JOIN orders o ON o.id=j.receipt WHERE j.at>=? ORDER BY j.at`).all(since-30*minute)
 return {now,locations:journeys(events,now,since)}
}

// A browser may have several independent sessions in the retention window.
export function visitorSessions(rows,now){
 const sessions=[]
 for(const row of rows){
 const meta=JSON.parse(row.place),at=Number(row.at)
 let s=sessions.at(-1)
 if(!s||at-s.last>=30*minute){
 s={start:at,last:at,source:meta.source||row.source,city:meta.city,country:meta.country,device:meta.device,events:[],seconds:0,measured:false,stage:0}
 sessions.push(s)
 }
 const seconds=row.seconds==null?null:Number(row.seconds)
 if(seconds!==null){s.measured=true;s.seconds+=seconds}
 s.last=Math.max(s.last,at,Number(row.seen||0))
 const action=meta.action||row.page||['Visit','Product','Added to bag','Checkout','Order submitted'][row.stage]
 const event={at,action,seconds,product:meta.item||row.product}
 if(row.receipt){
 if(row.mode==='live'&&row.status==='captured'){s.paid=true;event.action='Payment captured'}
 else if(row.mode!=='live'){s.test=true;event.action='Test order'}
 else event.action='Payment · '+row.status
 }
 if(Number(row.recorded))s.recorded=true
 s.events.push(event)
 s.stage=Math.max(s.stage,row.stage)
 s.state=s.paid?'Purchased':s.test?'Test order':now-s.last>=30*minute?'Dropped off':now-s.last<5*minute?'Active':'Idle'
 s.furthest=['Browsing','Product view','Bag','Checkout','Order submitted'][s.stage]
 }
 return sessions.reverse()
}
export async function visitorFeed(db,b){
 const now=Date.now(),since=now-30*86400000
 const limit=Math.min(500,Math.max(30,Number.isInteger(b.limit)?b.limit:30))
 let list
 if(b.location){
 const sinceMap=now-([1,24,168,720].includes(b.hours)?b.hours:24)*3600000
 const events=await db.prepare('SELECT j.*,v.source FROM journey j JOIN visitors v ON j.visitor=v.id WHERE j.at>=? ORDER BY j.at').all(sinceMap-30*minute)
 list=journeys(events,now,sinceMap,b.location)
 }else{
 const visitors=await db.prepare(`SELECT j.visitor,j.at,j.page,j.stage,j.product,j.place,v.source,t.seen FROM journey j
 JOIN (SELECT visitor,max(at) latest FROM journey WHERE at>=? GROUP BY visitor) x ON x.visitor=j.visitor AND x.latest=j.at
 JOIN visitors v ON j.visitor=v.id LEFT JOIN dwell t ON t.visitor=j.visitor AND t.at=j.at
 ORDER BY coalesce(t.seen,j.at) DESC LIMIT ?`).all(since,limit+1)
 list=[...new Map(visitors.map(r=>{
 const meta=JSON.parse(r.place)
 return [r.visitor,{id:r.visitor,last:Number(r.seen||r.at),city:meta.city,country:meta.country,source:meta.source||r.source,action:meta.action||r.page||'Visit',product:meta.item||r.product}]
 })).values()]
 }
 const selected=(!b.location||list.some(r=>r.id===b.id))&&typeof b.id==='string'&&/^[a-f0-9-]{36}$/.test(b.id)?b.id:list[0]?.id
 const status=db.postgres?"o.data::jsonb->>'status' status,o.data::jsonb->>'mode' mode":"json_extract(o.data,'$.status') status,json_extract(o.data,'$.mode') mode"
 const rows=!selected?[]:await db.prepare(`SELECT j.*,v.source,t.seconds,t.seen,CASE WHEN EXISTS(SELECT 1 FROM replays r WHERE r.visitor=j.visitor AND r.at=j.at AND r.at>=?) THEN 1 ELSE 0 END recorded,${status} FROM journey j
 JOIN visitors v ON v.id=j.visitor LEFT JOIN dwell t ON t.visitor=j.visitor AND t.at=j.at
 LEFT JOIN orders o ON o.id=j.receipt WHERE j.visitor=? AND j.at>=? ORDER BY j.at`).all(now-7*86400000,selected,since)
 return {now,list:b.location?list:list.slice(0,limit),more:!b.location&&list.length>limit,selected,sessions:visitorSessions(rows,now)}
}
