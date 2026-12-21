import test from 'node:test'
import assert from 'node:assert/strict'
import {defaults,plan,series,response} from './acquire.js'
import {routes,connect} from './connections.js'
import {check} from './workshop.js'
import {scope,analyze} from './analysis.js'
import {displayState} from './front.js'
import {signal} from './physics.js'

for(const [i,extra,n] of [[1,{},2],[2,{},6],[3,{},8],[3,{mode:'MCA'},6],[4,{},9],[4,{train:'Periodic'},9],[5,{},2],[6,{},2],[6,{mount:'Upright'},2]]){
 test('Station '+i+' '+JSON.stringify(extra)+' • independent endpoint restoration',()=>{
  const p={...defaults(i),...extra}
  const set=routes(i,p)
  assert.equal(set.length,n)
  assert.equal(new Set(set.map(x=>x.from)).size,n)
  assert.equal(new Set(set.map(x=>x.to)).size,n)
  for(const x of set){
   assert.ok(x.from&&x.to&&!x.from.includes('NaN'))
   connect(p,x,false)
   const optional=i===4&&['ch1','ch2','feed1'].includes(x.id)
   assert.equal(check(i,p).length,optional?0:1,x.id)
   assert.deepEqual(routes(i,p).filter(y=>!y.connected).map(y=>y.id),[x.id])
   if(i===4)assert.equal(signal(p).counted,optional,x.id)
   connect(p,x,true)
   assert.deepEqual(check(i,p),[])
  }
 })
}
test('Monitor and upstream stages remain independent',()=>{
 const p=defaults(4)
 const peak=(id,j)=>Math.max(...scope({...p,unplugged:[id]}).g.series[j].points.map(([,y])=>y))
 assert.equal(peak('ch1',0),0);assert.ok(peak('ch1',1)>0)
 assert.ok(peak('ch2',0)>0);assert.equal(peak('ch2',1),0)
 assert.equal(peak('feed1',0),0);assert.equal(peak('feed1',1),0)
 p.wires[3]=false
 assert.ok(Math.abs(signal(p).peak-1.8)<1e-10)
 assert.equal(signal(p).counted,false)
})
test('Detector and periodic pulse supply switches isolate only the selected input',()=>{
 const p=defaults(4)
 p.detectorOff=true
 assert.equal(response(4,p,[]).input,0)
 p.train='Periodic'
 assert.equal(response(4,p,[]).registered,20000)
 p.pulserOff=true
 assert.equal(response(4,p,[]).input,0)
 p.train='Random';p.detectorOff=false;p.source='Background'
 assert.equal(response(4,p,[]).input,0)
})
test('Single MCA gates select the requested isotope, exposure and channel',()=>{
 const p={...defaults(3),mode:'MCA',iso:'Co-60',blv:255/64}
 const gross=series(3,p,'single')
 assert.equal(gross.length,256)
 assert.equal(plan(3,p,'auto').length,1024)
 assert.equal(displayState(3,p,gross).n,gross[255].row[3])
 p.source='Background'
 assert.equal(displayState(3,p,gross).n,undefined)
 const bg=series(3,p,'single')
 assert.ok(bg.every(({row})=>row[0]==='Co-60'&&row[2]==='background'))
 assert.equal(analyze(3,p,[...gross,...bg],'Simulation').charts[0].series[0].points.length,256)
})
