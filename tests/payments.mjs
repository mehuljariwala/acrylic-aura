import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'
Object.assign(process.env,{RAZORPAY_KEY_ID:'rzp_test_mock',RAZORPAY_KEY_SECRET:'fake',RAZORPAY_WEBHOOK_SECRET:'mock'})
const {start,reconcile}=await import('../payments.mjs')
const db=new DatabaseSync(':memory:')
db.exec('CREATE TABLE orders(id TEXT PRIMARY KEY,data TEXT)')
const order={id:'local',total:249}
const payment={order_id:'order_123',id:'pay_abc',method:'upi',status:'authorized',amount:24900,currency:'INR'}
global.fetch=async(url,opts)=>({ok:true,json:()=>opts.body?{...JSON.parse(opts.body),id:payment.order_id}:{items:[payment]}})
const r=await start(order)
assert.equal(r.amount,24900)
db.prepare('INSERT INTO orders VALUES (?,?)').run(order.id,JSON.stringify(order))
const sign=(s,key)=>createHmac('sha256',key).update(s).digest('hex')
const verify=signature=>reconcile(db,'/verify',JSON.stringify({id:order.id,razorpay_order_id:r.order_id,razorpay_payment_id:payment.id,razorpay_signature:signature}))
await assert.rejects(verify('0'.repeat(64)))
assert.equal((await verify(sign('order_123|pay_abc','fake'))).status,'authorized')
const body=JSON.stringify({payload:{payment:{entity:payment}}})
const webhook=()=>reconcile(db,'/webhook',body,sign(body,'mock'))
await assert.rejects(reconcile(db,'/webhook',body,'bad'))
payment.status='captured'
payment.amount=1
assert.equal((await webhook()).status,'authorized')
payment.amount=24900
for(let i=0;i<2;i++)assert.equal((await webhook()).status,'captured')
payment.status='failed'
assert.equal((await webhook()).status,'captured')
payment.status='refunded';payment.amount_refunded=24900
assert.equal((await webhook()).status,'refunded')
assert.equal(db.prepare('SELECT count(*) n FROM orders').get().n,1)
console.log('Payment checks passed')
