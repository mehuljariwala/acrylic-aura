import assert from 'node:assert/strict'
import {aggregate} from '../heatmaps.mjs'
const e={w:390,h:500,y:0,total:2000,x:50,cy:50,action:'Page',sections:[[1,0,0,10000,2500],[12,0,7500,10000,2500]]}
const tap={...e,action:'Shop'}
const d=aggregate([[e,tap,tap,{...e,y:1500,action:'Scroll'}],[e],[{...e,w:1500}]],'Mobile')
assert.equal(d.views,2)
assert.equal(d.clicks,2)
assert.equal(d.depth[19],1)
assert.equal(d.depth[4],2)
assert.equal(d.sections[0].clicked,1)
assert.equal(d.sections[0].seen,2)
assert.equal(d.sections[1].seen,1)
assert.equal(d.sections[1].clicked,0)
console.log('Heatmap aggregation PASS')
