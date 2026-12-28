if(process.env.DB!==':memory:')throw Error('Use an isolated database')
Object.assign(process.env,{RAZORPAY_KEY_ID:'rzp_live_mock',RAZORPAY_KEY_SECRET:'fake',RAZORPAY_WEBHOOK_SECRET:'mock'})
let order
global.fetch=async(url,opts)=>{
 if(opts.body)order={...JSON.parse(opts.body),id:'order_mock'}
 return {ok:true,json:()=>opts.body?order:{items:[{...order,id:'pay_mock',order_id:order.id,status:'captured',method:'upi'}]}}
}
