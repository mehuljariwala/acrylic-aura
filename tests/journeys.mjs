import assert from 'node:assert/strict'
import {geo,journeys} from '../journeys.mjs'
const here=geo({'x-vercel-ip-country':'IN','x-vercel-ip-city':'New%20Delhi','x-vercel-ip-latitude':'28.615','x-vercel-ip-longitude':'77.21'})
assert.deepEqual(here,{city:'New Delhi',country:'IN',lat:28.6,lng:77.2})
const now=Date.now()
function visit(visitor,min,stage,paid=false){
 return {at:now-min*60000,visitor,stage,paid,place:JSON.stringify(here),product:stage===1?'pair':null,page:stage===1?'Product':''}
}
const [result]=journeys([visit('one',80,1),visit('one',70,2),visit('two',60,3),visit('three',50,4,true),visit('one',2,1)],now,0)
assert.equal(result.active,1)
assert.equal(result.sessions,4)
assert.deepEqual(result.exits,[0,0,1,1,0])
assert.equal(result.paid,1)
assert.deepEqual(result.items.pair,{views:2,active:1,exits:1})
console.log('Journeys PASS')
const {visitorSessions}=await import('../journeys.mjs')
const timeline=visitorSessions([
 {at:now-7200000,place:'{}',page:'Product',stage:1,product:'A'},
 {at:now-7100000,place:'{}',stage:2},
 {at:now-50000,place:'{}',page:'Product',stage:1,seconds:12},
 {at:now-20000,place:'{}',receipt:'order',stage:4,mode:'live',status:'captured'}
],now)
assert.equal(timeline.length,2)
assert.equal(timeline[1].state,'Dropped off')
assert.equal(timeline[1].measured,false)
assert.equal(timeline[1].furthest,'Bag')
assert.equal(timeline[0].state,'Purchased')
assert.equal(timeline[0].seconds,12)
const local={country:'IN',city:'New Delhi'}
const other={...visit('one',1,1),place:JSON.stringify({...here,city:'Mumbai'})}
const visits=[visit('one',80,1),visit('one',45,1),{...visit('two',25,1),place:JSON.stringify({...here,lat:28.7})},other]
assert.equal(journeys(visits,now,0).length,2)
assert.deepEqual(journeys(visits,now,0,local).map(x=>x.id),['two','one'])
assert.deepEqual(journeys(visits,now,now-30*60000,local).map(x=>x.id),['two'])
assert.equal(journeys(visits,now,0,{...local,country:'US'}).length,0)
