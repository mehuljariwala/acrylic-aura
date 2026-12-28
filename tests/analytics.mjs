import {report} from '../analytics.mjs'
import assert from 'node:assert/strict'
const now=Date.parse('2026-01-02T01:05:00+05:30')
const event=(minutes,visitor,page)=>({visitor,page,at:now-minutes*60000,device:'Mobile',source:'Instagram'})
const rows=[event(1441,'x','Home'),event(66,'a','Home'),{...event(65,'a','Product'),product:'one',started:1}, {...event(4,'a',''),added:1},{...event(3,'a',''),checkout:1},{...event(1,'b','Shop'),started:1,firstseen:1}]
const today=report(rows,1,now)
assert.deepEqual(today.current,{visitors:2,sessions:2,pages:2,product:1,added:1,checkout:1,first:1})
assert.equal(today.prior.visitors,1)
assert.equal(today.recent,2)
assert.equal(today.series.length,24)
assert.equal(today.series[0].pages,1)
assert.equal(today.sources[0].visitors,2)
assert.equal(report(rows,7,now).current.visitors,3)
assert.equal(report([],90,now).series.length,90)
console.log('Analytics PASS')
