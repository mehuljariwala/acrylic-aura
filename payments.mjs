import {createHmac,timingSafeEqual} from 'node:crypto'
const {RAZORPAY_KEY_ID:key,RAZORPAY_KEY_SECRET:secret,RAZORPAY_WEBHOOK_SECRET:hook}=process.env
export const mode=!key&&!secret?'demo':key&&secret&&hook&&/^rzp_(test|live)_/.test(key)?key.split('_')[1]:'unavailable'
function requireTrue(ok){if(!ok)throw Error('Unable to verify payment. Check status before retrying.')}
function verify(data,sig,password){
 requireTrue(password&&typeof sig==='string'&&/^[a-f0-9]{64}$/.test(sig))
 requireTrue(timingSafeEqual(createHmac('sha256',password).update(data).digest(),Buffer.from(sig,'hex')))
}
async function request(path,data){
 const res=await fetch('https://api.razorpay.com/v1/'+path,{method:data?'POST':'GET',headers:{Authorization:'Basic '+Buffer.from(key+':'+secret).toString('base64'),'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(12000)})
 requireTrue(res.ok)
 return res.json()
}
export async function start(order){
 requireTrue(['live','test'].includes(mode)&&order.total>0)
 const amount=order.total*100
 const r=await request('orders',{amount,currency:'INR',receipt:order.id})
 requireTrue(/^order_[a-zA-Z0-9]+$/.test(r.id)&&r.amount===amount&&r.currency==='INR')
 Object.assign(order,{gateway:r.id,mode,status:'pending'})
 return {key,amount,order_id:r.id}
}
export async function reconcile(db,path,body,sig){
 requireTrue(mode==='test'||mode==='live')
 if(path==='/webhook')verify(body,sig,hook)
 const b=JSON.parse(body)
 let gateway=b.razorpay_order_id
 if(path==='/webhook'){
 gateway=b.payload?.payment?.entity?.order_id||b.payload?.order?.entity?.id
 if(!gateway&&b.payload?.refund?.entity?.payment_id){
 const pid=b.payload.refund.entity.payment_id
 requireTrue(/^pay_[a-zA-Z0-9]+$/.test(pid))
 gateway=(await request('payments/'+pid)).order_id
 }
 }
 const read=async()=>JSON.parse((await db.prepare(db.postgres?"SELECT data FROM orders WHERE data::jsonb->>'gateway'=?":"SELECT data FROM orders WHERE json_extract(data,'$.gateway')=?").get(gateway||''))?.data||'null')
 const order=await read()
 if(!order&&path==='/webhook')return {}
 requireTrue(order&&order.mode===mode)
 if(path==='/verify'){
 requireTrue(order.id===b.id)
 verify(order.gateway+'|'+b.razorpay_payment_id,b.razorpay_signature,secret)
 }else if(path==='/status')requireTrue(order.id===b.id)
 const {items}=await request('orders/'+order.gateway+'/payments')
 const payments=items.filter(p=>p.order_id===gateway&&p.amount===order.total*100&&p.currency==='INR')
 const payment=['refunded','captured','authorized','failed'].map(s=>payments.find(p=>p.status===s)).find(Boolean)
 for(let attempt=0;attempt<4;attempt++){
 const latest=await read(),previous=JSON.stringify(latest)
 if(payment){
 const ranks=['pending','failed','authorized','captured','refunded']
 const refunded=payment.amount_refunded||0
 requireTrue(Number.isInteger(refunded)&&refunded>=0&&refunded<=payment.amount)
 if(ranks.indexOf(payment.status)>=ranks.indexOf(latest.status)&&refunded>=(latest.refunded||0)){
 Object.assign(latest,{status:payment.status,payment:payment.id,method:payment.method,refunded})
 if(!(await db.prepare('UPDATE orders SET data=? WHERE id=? AND data=?').run(JSON.stringify(latest),order.id,previous)).changes)continue
 }
 }
 return {status:latest.status,total:latest.total,id:latest.id}
}
 throw Error("Concurrent payment update. Recheck status.")
}
