import test from 'node:test'
import assert from 'node:assert/strict'
import {defaults,series,plan} from './acquire.js'
import {exposure,eventWindow,prefix} from './playback.js'
import {signal,flowRates,observed} from './physics.js'
import {explain,names,chain,focusFor,photon,voltageSeries,expected} from './process.js'
import {displayState} from './front.js'
import {summary} from './process.js'
import {analyze} from './analysis.js'
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+' vs '+b)
for(let i=1;i<=6;i++)test('Bench '+i+' · stage map, matching gate and read-only summary',()=>{
 const p=defaults(i),r=series(i,p),v=displayState(i,p,r),keys=chain(i,p)
 assert.equal(keys.length,new Set(keys).size)
 for(const k of keys){assert.ok(names[k]);assert.equal(explain(k,i,p).length,2)}
 assert.equal(keys.includes('ion'),[1,5,6].includes(i))
 assert.equal(keys.includes('gain'),[2,3,4].includes(i))
 assert.equal(keys.includes('decay'),i===1)
 assert.equal(keys.includes('emission'),i===3||i===6)
 const json=JSON.stringify({p,r})
 const text=summary(i,v,r,false,analyze(i,p,r,'Demo').fits)
 assert.ok(!/NaN|undefined|Infinity/.test(text))
 assert.equal(JSON.stringify({p,r}),json)
 const active=exposure(i,p,plan(i,p,'single'),0)
 const last=active.at(p.gate)
 assert.equal(last.n,active.records[0].row.at(-1))
 if(i!==4){
  const w=eventWindow(last.last,p.gate)
  const a=prefix(w.events,w.end)
  assert.equal(a.n+a.lost,Math.min(65,last.n+(last.last.lost||0)))
  assert.ok(a.n<=last.n)
 }
})
test('Voltage · paired gate means, not subtraction of raw totals',()=>{
 const q=defaults(2)
 assert.deepEqual(voltageSeries({...q,gate:10},[[.86,'gross',130],[.86,'background',20],[.86,'gross',170]].map(row=>({row}))),[[.86,15,2,13]])
 assert.ok(expected(2,{...q,kv:.9}).src>expected(2,{...q,kv:.8}).src)
})
test('Spectroscopy · energy balance, recoil edge and half-open window',()=>{
 const q=defaults(3)
 for(const iso of ['Na-22','Co-60'])for(const n of [0,1]){
  const p={...q,iso},a=photon(p,n)
  near(a.energy,a.deposit)
  near(a.peak*470-18,a.energy)
  const b=photon(p,n,180)
  near(b.deposit,2*a.energy**2/(511+2*a.energy))
  for(const theta of [45,90,135,180]){
   const c=photon(p,n,theta)
   near(c.deposit+c.escape,c.energy)
   assert.ok(c.deposit>0&&c.deposit<=b.deposit+1e-9)
  }
  assert.equal(photon({...p,blv:a.peak},n).inside,true)
  assert.equal(photon({...p,blv:a.peak-.125,window:.125},n).inside,false)
  assert.equal(photon({...p,mode:'MCA'},n).channel,Math.floor(a.peak*64))
  assert.equal(photon({...p,mode:'MCA',amplification:8},n).channel,null)
 }
 near(photon(q,0,90).deposit,510.999**2/(511+510.999))
})
test('Electronics · no photon stages on pulser, separate SCA and scaler states',()=>{
 const q={...defaults(4),train:'Periodic'}
 assert.deepEqual(chain(4,q),['pulser','pre','shape','logic','output','scope'])
 assert.equal(focusFor('amp',chain(4,q)),'shape')
 const s=signal({...q,wires:[true,true,true,false]})
 assert.ok(s.pass&&!s.counted)
 assert.equal(s.pulse(2.1*q.shape+.1)[4],1)
 assert.ok(s.pulse(q.shape)[3]>0&&s.pulse(q.shape*3)[3]<0)
})
test('GM · nonextending losses and emitted to incident to pulse accounting',()=>{
 const q=defaults(5)
 for(const row of series(5,q)){
  let next=-1
  for(const [s,pass] of row.events){assert.equal(pass,s>=next);if(pass)next=s+q.tau/1e6}
 }
 const p=defaults(6),e=flowRates(p)
 near(e.incident,e.emitted*.5*(1-p.distance/Math.hypot(p.radius,p.distance)))
 near(e.absolute,e.rate/e.emitted)
 near(e.signalRecorded+observed(e.input,p.tau/1e6)*p.bg/e.input,e.recorded)
 assert.ok(e.incident>flowRates({...p,angle:60}).incident)
 assert.ok(e.incident>flowRates({...p,distance:p.distance*2}).incident)
})


import {artwork} from './processArt.js'

// Numerical assertions on the same captions painted by the browser.
// Browser tests separately verify that the canvas is visible and interactive.
function paintStage(i,key,p,r,options={}){
 const noop=()=>{}
 const g={setTransform:noop,fillRect:noop,beginPath:noop,roundRect:noop,fill:noop,
  moveTo:noop,lineTo:noop,stroke:noop,fillText:noop,arc:noop,setLineDash:noop}
 const c={width:1520,height:480,clientWidth:600,getContext:()=>g}
 const v={...displayState(i,p,r),elapsed:p.gate}
 return artwork(c,key,i,v,r,false,[],{theta:null,which:0,paths:true,labels:true,...options})(1)
}
test('SCA keeps the actual gate separate from a rejected example at another setting',()=>{
 const p={...defaults(3),iso:'Na-22',mode:'SCA',blv:1.12,window:.02}
 const r=[{row:[p.iso,.58,'gross',503]},{row:[p.iso,1.12,'gross',97]}]
 const window=paintStage(3,'window',p,r,{theta:90})
 assert.match(window,/selected gate · 97 gross counts/)
 assert.doesNotMatch(window,/503/)
 const curve=paintStage(3,'spectrum',p,r,{theta:90})
 assert.match(curve,/0.582 V example outside window/)
 assert.match(paintStage(3,'spectrum',p,r),/1.126 V example inside window/)
 assert.match(paintStage(3,'window',p,r.slice(0,1)),/no matching record/)
})
test('MCA reports the channel receiving the example and rejects overflow',()=>{
 const p={...defaults(3),iso:'Na-22',mode:'MCA',blv:1.125}
 const r=series(3,p,'single')
 assert.match(paintStage(3,'window',p,r,{theta:90}),new RegExp('channel 37 · '+r[37].row[3]+' gross counts'))
 assert.match(paintStage(3,'window',{...p,amplification:5},r),/exceeds the input range/)
})
test('A background exposure does not claim a measured source pulse',()=>{
 const q={...defaults(2),source:'Background'}
 assert.match(paintStage(2,'threshold',q,[]),/Background gate/)
 assert.match(paintStage(2,'flight',q,[]),/Insert a source/)
})
