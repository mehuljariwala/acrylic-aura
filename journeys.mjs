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
export function journeys(events,now,since){
 const sessions=new Map(),locations=new Map()
 for(const e of events){
 const at=Number(e.at)
 let s=sessions.get(e.visitor)
 if(!s||at-s.last>=30*minute){
 const point=JSON.parse(e.place)
 const key=JSON.stringify([point.country,point.city,point.lat,point.lng])
 if(!locations.has(key))locations.set(key,{...point,visits:[]})
 s={stage:0,products:[],last:at}
 sessions.set(e.visitor,s)
 locations.get(key).visits.push(s)
 }
 s.last=at
 if(e.product){s.products.push(e.product);s.view=e.product}
 if(e.page||e.stage>=3)s.current=e.product||null
 s.stage=Math.max(s.stage,e.stage)
 if(e.paid)s.paid=true
 }
 return [...locations.values()].map(({visits,...point})=>{
 const out={...point,sessions:0,active:0,open:0,paid:0,exits:[0,0,0,0,0],items:{}}
 for(const s of visits){
 if(s.last<since)continue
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
}
export async function journeyReport(db,hours){
 const now=Date.now(),since=now-hours*3600000
 const paid=db.postgres?"o.data::jsonb->>'status'='captured' AND o.data::jsonb->>'mode'='live'":"json_extract(o.data,'$.status')='captured' AND json_extract(o.data,'$.mode')='live'"
 const events=await db.prepare(`SELECT j.*,CASE WHEN ${paid} THEN 1 ELSE 0 END paid FROM journey j LEFT JOIN orders o ON o.id=j.receipt WHERE j.at>=? ORDER BY j.at`).all(since-30*minute)
 return {now,locations:journeys(events,now,since)}
}
