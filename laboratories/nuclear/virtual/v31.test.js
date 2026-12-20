import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve,correct,observed,deadAnalysis,acceptance,flowRates,calibration,signal} from './physics.js'
import {defaults,series} from './acquire.js'
import {geometryState,position} from './geometry.js'
const near=(a,b,e=1e-10)=>assert.ok(Math.abs(a-b)<e, a+' vs '+b)
test('V3 vertical versus V3.1 horizontal, seeded accepted and missed totals',()=>{
 const rows=JSON.parse(readFileSync(new URL('./v3-gates.json',import.meta.url)))
 assert.equal(rows.length,40)
 assert.deepEqual(series(5,defaults(5)).map(g=>[...g.row,g.lost]),rows)
})
test('Both horizontal carriers stay fixed through all four conditions',()=>{
 const p=defaults(5)
 for(let s of [-1,1])for(let state of ['Both','Sr 1','Sr 2','Background']){
 const q={...p,position:state},g=geometryState(5,q,s)
 assert.deepEqual(g.normal,[-1,0,0]);near(g.source[1],0)
 near(g.source[2],s*Math.sqrt(8))
 assert.deepEqual(position(5,q,s),position(5,p,s))
 }
})
for(let t of [.0001,.0004])test('Implicit two-source Jacobian at '+t+' seconds',()=>{
 const m=[355,255,605,5].map(v=>observed(v,t))
 const r=deadAnalysis(m.map(v=>[v-.1,v+.1]),1)
 near(r.tau,t)
 const diff=m.map((v,j)=>{
 const root=h=>resolve(m.map((x,k)=>x+(j===k?h:0))).tau
 return (root(.001)-root(-.001))/.002
 })
 diff.forEach((v,j)=>near(v,r.jac[j],1e-12))
 near(r.u,.1*Math.hypot(...diff),1e-12)
 assert.ok(Number.isNaN(deadAnalysis(m.map(v=>[v,v]),1).u))
})
test('Boundary roots and invalid inverse rates',()=>{
 near(resolve([23,33,53,3]).tau,0)
 for(let c of [33,54,NaN,Infinity])assert.equal(resolve([23,33,c,3]),null)
 for(let m of [-1,2500,2700])assert.ok(Number.isNaN(correct(m,.0004)))
})
test('Efficiency acceptance and counts conserved across rigid rotations',()=>{
 for(let angle of [0,35,65])for(let radius of [.4,.675,1.2])for(let iso of ['Sr-90','Na-22']){
 const p={...defaults(6),radius,angle,iso},q={...p,mount:'Upright'}
 assert.deepEqual(acceptance(6,p),acceptance(6,q))
 assert.deepEqual(flowRates(p),flowRates(q))
 const r=flowRates(q)
 near(r.incident,r.emitted*acceptance(6,q).g)
 near(r.rate,r.absolute*r.emitted)
 near(r.recorded+r.lost,r.rate+p.bg)
 near(r.signalRecorded,r.recorded*r.rate/r.input)
 }
})
test('Independent resolution uncertainty agrees with numerical derivatives',()=>{
 const x=[2.53,2.87,1.13,.08],s=[.003,.004,.002,.001],cov=5e-7
 const get=([a,b,v,w])=>calibration({mu:a,u:s[0]},{mu:b,u:s[1]}).energy({mu:v,width:w,u:s[2],uw:s[3],cov})
 const d=x.map((_,j)=>{
 const f=h=>get(x.map((v,k)=>v+(k===j?h:0))).res
 return (f(1e-6)-f(-1e-6))/2e-6
 })
 near(get(x).ur,Math.sqrt(d.reduce((a,v,j)=>a+(v*s[j])**2,0)+2*cov*d[2]*d[3]),1e-8)
})
test('Scope taps follow broken patch links without synthesizing downstream counts',()=>{
 for(let j=0;j<4;j++){
 const p=defaults(4);p.wires[j]=false
 const s=signal(p)
 assert.equal(s.counted,false)
 if(j<3)assert.equal(s.pulse(2.25)[4],0)
 if(j<2)assert.equal(s.peak,0)
 if(j===3)assert.equal(s.pulse(2.25)[4],1)
 }
})
