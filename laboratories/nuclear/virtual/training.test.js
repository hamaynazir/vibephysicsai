import test from 'node:test'
import assert from 'node:assert/strict'
import {protocol} from './training.js'
import {defaults,plan} from './acquire.js'

for(let i=1;i<=6;i++)test('Visual procedure '+i+' · manual order and complete gate coverage',()=>{
 const p=defaults(i),steps=protocol(i),runs=[]
 if(i===4)p.train='Periodic'
 for(const s of steps){
  if(s.value!==undefined&&s.id in p)p[s.id]=s.value
  // The existing holder selector exposes the new source when the isotope changes.
  if(s.id==='iso')p.source='Source on'
  if(!s.batch)continue
  const {from,count,reset}=s.batch
  if(reset||!runs.length)runs.push([])
  const rows=runs.at(-1)
  assert.equal(from,rows.length)
  const part=plan(i,p,'auto').slice(from,from+count)
  assert.equal(p.gate,10)
  assert.equal(part.length,count)
  if(i===2||i===6)assert.ok(part.every(t=>t[1]===(p.source==='Source on'?'gross':'background')))
  if(i===3){
   assert.equal(p.mode,'SCA')
   assert.equal(p.kv,.9)
   assert.equal(p.blv,.02)
   assert.equal(p.distance,3)
   assert.ok(part.every(t=>t[0]===p.iso))
   assert.equal(part[0][1],.02)
   assert.equal(count,165)
   assert.ok(part.every(t=>t[2]===(p.source==='Source on'?'gross':'background')))
  }
  if(i===4)assert.deepEqual([p.period,p.time,p.cb-p.ca],[40,10,40])
  if(i===5){
   assert.ok(part.every(t=>t[0]===p.position))
   assert.deepEqual([p.angle,p.distance,p.tau],[45,4,400])
  }
  if(i===6)assert.deepEqual([p.iso,p.distance,p.radius,p.mount],[runs.length===1?'Sr-90':'Na-22',3,.675,'Rail'])
  rows.push(...part)
 }
 assert.equal(runs.length,i===6?2:1)
 for(const rows of runs)assert.deepEqual(rows,plan(i,p,'auto'))
})

import {operationRig} from './operation.js'
import {Scene,Group,PerspectiveCamera} from '../../../vendor/three.module.js'

function rehearsal(){
 const scene=new Scene(),objects=new Group(),camera=new PerspectiveCamera(28,1,.1,100)
 const host={clientWidth:600,clientHeight:600,dataset:{},getBoundingClientRect:()=>({left:0,top:0,width:600,height:600})}
 scene.add(objects)
 const rig=operationRig(scene,objects,camera,host,(point,eye)=>{
  camera.position.copy(eye);camera.lookAt(point);camera.updateMatrixWorld()
 },()=>{})
 function component(name,meta){
  const o=new Group();o.name=name;Object.assign(o.userData,meta);objects.add(o);return o
 }
 return {rig,component,host,scene}
}

test('The patch sequence closes the signal path before recording',()=>{
 for(const [i,expected] of [[3,[2]],[4,[1,2]]]){
  const steps=protocol(i)
  assert.deepEqual(steps.slice(0,steps.findIndex(s=>s.batch)).filter(s=>s.patch).map(s=>s.patch),expected)
 }
})
test('A switch depresses and returns when replay interrupts it',()=>{
 const {rig,component,host,scene}=rehearsal()
 const key=component('gmBias',{key:true})
 assert.ok(rig.aim(1,{},protocol(1)[0]))
 rig.animate(.5);rig.update()
 assert.ok(key.position.z<0&&key.scale.y<1)
 rig.reset();assert.equal(key.position.z,0);assert.equal(key.scale.y,1)
 assert.equal(host.dataset.operation,undefined)
 rig.dispose();assert.equal(scene.children.length,1)
})
test('Dial travel bridges discrete voltage setpoints',()=>{
 const {rig,component}=rehearsal()
 const dial=component('tune:kv',{angle:v=>2.25-4.5*(v-.89)/.02})
 dial.rotation.z=2.25
 assert.ok(rig.aim(3,{},protocol(3).find(s=>s.id==='kv')))
 rig.animate(.5);assert.ok(Math.abs(dial.rotation.z-1.125)<1e-8)
 rig.animate(1);assert.ok(Math.abs(dial.rotation.z)<1e-8)
 rig.dispose()
})
test('Patch leads rise, seat on the panel and return to their saved position on reset',()=>{
 for(const i of [3,4])for(const step of protocol(i).filter(s=>s.patch)){
  const {rig,component}=rehearsal()
  const lead=component('test',{patch:step.patch,mid:.25})
  lead.position.set(0,-.14,.53)
  assert.ok(rig.aim(i,{},step))
  rig.animate(.5);assert.ok(lead.position.y===0&&Math.abs(lead.position.z-.265)<1e-8)
  rig.animate(1);assert.equal(lead.position.length(),0)
  rig.reset();assert.deepEqual(lead.position.toArray(),[0,-.14,.53])
  rig.dispose()
 }
})
test('A paused or replayed transfer leaves both horizontal holders fixed',()=>{
 const {rig,component}=rehearsal()
 const holders=[-1,1].map(side=>component('holder',{shoe:side}))
 const disc=component('Sr 1',{stored:'Sr 1'})
 disc.position.set(1,.47,2)
 const start=disc.position.clone()
 assert.ok(rig.aim(5,{position:'Background',angle:45,distance:4},protocol(5).find(s=>s.id==='position')))
 rig.animate(.5);assert.ok(disc.position.y>1.43)
 assert.ok(holders.every(o=>o.position.length()===0))
 rig.reset();assert.ok(disc.position.equals(start))
 rig.dispose()
})

test('Spectroscopy removes each source before its matched background',()=>{
 const series=protocol(3).filter(s=>s.batch||s.id==='source'||s.id==='iso')
 assert.deepEqual(series.map(s=>s.batch?.from??s.value),[0,'Background',165,'Co-60',330,'Background',495])
})
test('Electronics probes each output before connecting the next stage',()=>{
 const order=protocol(4).filter(s=>s.patch||s.id==='primary'||s.id==='compare')
 assert.deepEqual(order.slice(0,6).map(s=>s.patch??s.value),['Attenuated PRE','Preamp',1,'Unipolar','Bipolar',2])
})
test('Every procedure keeps a prompt and reason for each action',()=>{
 for(const i of [1,2,3,4,5,6]){
  const steps=protocol(i)
  assert.equal(steps.length,[0,8,10,18,21,14,14][i])
  for(const s of steps)assert.ok(s.title&&s.text&&s.why)
 }
})
