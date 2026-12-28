import {validateSections} from './heatmaps.mjs'
const week=7*86400000
const actions=new Set(['Page','Scroll','Resume','Resize','Click','Product','Add to bag','Buy now','Save','Image','Navigation','Filter','Sort','Next look','Previous look','Open bag','Search','Details','Offer','Back','Shop','Look','Menu','Reviews','Button','Section','Heading','Price','Category','Logo','Footer'])
const number=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
export async function replay(db,path,b,admin,check){
 const since=Date.now()-week
 if(path==='/playback'){
 check(admin&&typeof b.visitor==='string'&&Number.isSafeInteger(b.start)&&Number.isSafeInteger(b.end)&&b.end>=b.start&&b.end-b.start<=31*86400000,'Admin only')
 const rows=await db.prepare('SELECT at,data FROM replays WHERE visitor=? AND at>=? AND at<=? ORDER BY at,seq LIMIT 500').all(b.visitor,Math.max(since,b.start),b.end)
 return rows.flatMap(r=>JSON.parse(r.data).map(e=>({...e,time:Number(r.at)+e.ms}))).sort((a,b)=>a.time-b.time)
 }
 check(!admin&&b.consent===true&&typeof b.visitor==='string'&&number(b.at,Date.now())&&b.at>since&&number(b.seq,300)&&Array.isArray(b.events)&&b.events.length>0&&b.events.length<=20)
 const row=await db.prepare('SELECT page FROM journey WHERE visitor=? AND at=?').get(b.visitor,b.at)
 check(row?.page&&row.page!=='Order')
 const events=b.events.map(({ms,w,h,y,total,x,cy,action,boxes,sections})=>{
 check(number(ms,86400000)&&ms<=Date.now()-b.at+30000&&number(w,16000)&&w&&number(h,16000)&&h&&number(y,2000000)&&number(total,2000000)&&total>=h&&number(x,w)&&number(cy,h)&&actions.has(action))
 check(Array.isArray(boxes)&&boxes.length<=48)
 const layout=boxes.map(([name,l,t,width,height,img])=>{
 check(actions.has(name)&&[l,t,width,height].every(v=>Number.isInteger(v)&&Math.abs(v)<2000000))
 return [name,l,t,width,height,typeof img==='string'&&/^(?:old\/|look\/)?[a-zA-Z0-9_-]{1,48}\.(jpg|png)$/.test(img)?img:'']
 })
 return {ms,w,h,y,total,x,cy,action,boxes:layout,sections:validateSections(sections,check),page:row.page}
 })
 const data=JSON.stringify(events)
 check(data.length<=55000)
 await db.prepare('INSERT INTO replays VALUES(?,?,?,?) ON CONFLICT(visitor,at,seq) DO NOTHING').run(b.visitor,b.at,b.seq,data)
 await db.prepare('DELETE FROM replays WHERE at<?').run(since)
 return {}
}
