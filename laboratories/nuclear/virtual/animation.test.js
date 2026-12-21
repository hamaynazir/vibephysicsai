import test from 'node:test'
import assert from 'node:assert/strict'
import {defaults,plan,measure} from './acquire.js'
import {exposure,eventWindow,prefix} from './playback.js'
for(const [i,options] of [[1,{}],[2,{}],[3,{}],[3,{mode:'MCA'}],[4,{}],[4,{train:'Periodic'}],[4,{train:'Periodic',lower:2}],[5,{}],[5,{tau:100}],[6,{}],[6,{source:'Background'}]]){
 test('Station '+i+' · preview agrees with saved acquisition '+JSON.stringify(options),()=>{
  const p={...defaults(i),...options},snapshot=structuredClone(p)
  const tasks=plan(i,p,'single'),index=734
  const x=exposure(i,p,tasks,index),expected=tasks.map((task,k)=>measure(i,p,task,index+k))
  const channel=tasks.length>1?Math.floor(p.blv*64):0
  assert.deepEqual(x.records,expected)
  let before=x.at(0)
  assert.equal(before.n,0)
  for(let k=1;k<=43;k++){
   const a=x.at(p.gate*k/43)
   assert.ok(a.n>=before.n)
   assert.ok(a.n<=expected[channel].row.at(-1))
   assert.equal(a.n,a.last.row.at(-1))
   if(a.bins)a.bins.forEach((b,j)=>assert.ok(b.row.at(-1)>=before.bins[j].row.at(-1)))
   if(a.last.events){
    const all=a.last.events,counts=prefix(all,a.elapsed)
    assert.ok(counts.n<=a.n)
    if(all.length<65)assert.equal(counts.n,a.n)
    if(i>=5)assert.ok(counts.lost<=a.last.lost)
   }
   before=a
  }
  assert.equal(before.n,expected[channel].row.at(-1))
  assert.equal(before.last.lost,expected[channel].lost)
  if(before.bins)assert.deepEqual(before.bins.map(x=>x.row),expected.map(x=>x.row))
  assert.deepEqual(x.at(0).n,0)
  assert.deepEqual(x.records,expected)
  assert.deepEqual(snapshot,p)
 })
}
test('Missed events do not extend the recovery interval',()=>{
 const arrivals=[[.0001,true],[.0002,false],[.00039,false],[.00051,true]]
 const r={events:arrivals,row:['Both',2],lost:2}
 assert.deepEqual(prefix(arrivals,.00041),{n:1,lost:2,acceptedAt:.0001})
 assert.deepEqual(prefix(arrivals,.00051),{n:2,lost:2,acceptedAt:.00051})
 assert.equal(eventWindow(r,1).end,1)
 assert.equal(eventWindow(r,1,true).events.length,2)
 assert.equal(eventWindow({...r,lost:8},1).end,.00051)
})
test('Imported and zero gates do not create timestamps',()=>{
 assert.deepEqual(eventWindow({row:[73]},1).events,[])
 const p={...defaults(1),source:'Background',bg:0}
 const g=exposure(1,p,[[]],0)
 assert.deepEqual(g.at(p.gate).last,{row:[0],events:[]})
})
test('Scan preview uses actual task settings and exposure',()=>{
 for(let i of [2,3,5,6]){
  const p=defaults(i),tasks=plan(i,p,i===6?'scan':'auto')
  const task=tasks.at(-1),x=exposure(i,p,[task],tasks.length-1).at(p.gate)
  assert.equal(x.q[({2:'kv',3:'iso',5:'position',6:'distance'})[i]],task[0])
  if(i!==5)assert.equal(x.q.source,'Background')
  if(i===3)assert.equal(x.q.blv,task[1])
 }
})
test('MCA replay shares the live acquisition clock at all 129 frame boundaries',()=>{
 const p={...defaults(3),mode:'MCA'}
 const x=exposure(3,p,plan(3,p,'single'),125)
 for(let j=0;j<=128;j++){
  const v=x.at(p.gate*j/128)
  for(let k=0;k<256;k++)assert.equal(v.bins[k].row[3],x.records[k].frames[j])
 }
 assert.ok(!JSON.stringify(x.records).includes('"frames"'))
})

