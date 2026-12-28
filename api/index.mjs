import {handle} from '../server.mjs'
export default function endpoint(req,res){
 const route=new URL(req.url,'http://localhost').searchParams.get('route')
 if(route)req.url='/'+route
 return handle(req,res)
}
