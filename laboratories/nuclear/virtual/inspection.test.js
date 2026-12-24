import test from 'node:test'
import assert from 'node:assert/strict'
import {defaults} from './acquire.js'
import {shortcuts} from './front.js'
import {equipment} from './reference.js'
import {describePart,inspectionSet,selection} from './inspection.js'
const variants=[[1,{}],[2,{}],[3,{}],[3,{mode:'MCA'}],[4,{train:'Random'}],[4,{train:'Periodic'}],[5,{}],[6,{}],[6,{mount:'Upright'}]]
for(const [i,patch] of variants)test('Inspectable components and controls · '+i+' '+JSON.stringify(patch),()=>{
 const p={...defaults(i),...patch},before=structuredClone(p)
 const set=inspectionSet(i,p,equipment)
 assert.equal(set.length,new Set(set.map(x=>x.id)).size)
 for(const x of set){
  const d=describePart(i,p,x,equipment)
  for(const field of ['purpose','principle','inside','usage','safety','context','model'])assert.ok(d[field]?.length>8,x.id+' '+field)
  assert.doesNotMatch(JSON.stringify(d),/undefined|NaN/)
  assert.ok(d.links.length&&d.links.every(([label,url])=>label&&/^(https:\/\/|\.\.\/assets\/manual.pdf#)/.test(url)),x.id)
  assert.equal(selection(i,p,'inspect:'+x.id).id,x.id)
  if(x.article)assert.ok(d.model.includes(x.article))
 }
 for(const [,key] of shortcuts(i,p)){
  const q=selection(i,p,key)
  assert.ok(q&&set.some(x=>x.id===q.id),key)
 }
 assert.deepEqual(p,before)
})
test('Isotope properties use the DDEP endpoint and photon tables',()=>{
 const cases=[[3,'sample0','2.6029','546.44','1274.537','511'],[3,'sample1','5.2711','317.32','1173.228','1332.492'],[5,'sample0','28.80','545.9','2278.7'],[6,'sample0','28.80','545.9','2278.7'],[6,'sample1','2.6029','1274.537']]
 for(const [i,id,...values] of cases){
  const p=defaults(i),x=inspectionSet(i,p,equipment).find(q=>q.id===id)
  const d=describePart(i,p,x,equipment)
  assert.ok(d.links.some(([,url])=>url.includes('lnhb.fr/nuclides/'+x.name.split(' ')[0]+'_tables.pdf')))
  for(const v of values)assert.ok((d.facts+d.principle).includes(v),v)
  assert.doesNotMatch(JSON.stringify(d),/74000|74,000/)
 }
 const p=defaults(1),d=describePart(1,p,inspectionSet(1,p,equipment)[0],equipment)
 assert.match(d.facts,/unspecified/)
 assert.doesNotMatch(JSON.stringify(d),/Na-22|Co-60|Sr-90/)
})
test('Panel controls, connector paths, internal structures and isotope swaps resolve separately',()=>{
 for(const [i,key,id] of [[4,'cursor:ca','scope'],[4,'tune:gain','amp'],[4,'tune:lower','window'],[4,'tune:upper','window'],[4,'wire:0','in'],[4,'wire:1','shape'],[4,'wire:2','disc'],[4,'wire:3','logic'],[3,'Photocathode','pmt'],[3,'NaI(Tl)','crystal'],[2,'step:kv:-1','hv'],[5,'sr:1','sample0'],[5,'sr:2','sample1'],[1,'Window','tube'],[6,'Source','sample0'],[6,'swap','sample1']]){
  assert.equal(selection(i,defaults(i),key).id,id)
 }
 assert.equal(selection(3,{...defaults(3),mode:'MCA'},'START').id,'mca')
 assert.equal(selection(6,{...defaults(6),iso:'Na-22'},'Source').id,'sample1')
})
