import test from 'node:test'
import assert from 'node:assert/strict'
import {inventory,openLinks} from './inventory.js'
import {model} from './parts.js'
import {scope,analyze} from './analysis.js'
import {defaults,series,measure,plan} from './acquire.js'
import {stats,avg,sd,voltage,aperture,calibration,signal,efficiency,resolve,observed} from './physics.js'
const near=(x,y,tol=1e-9)=>assert.ok(Math.abs(x-y)<tol,x+' vs '+y)
for(let i=1;i<=6;i++)test('V4 '+i+' • apparatus, finite meshes, inactive wiring',()=>{
 for(let mode of i===3?[{}, {mode:'MCA'}]:i===4?[{},{train:'Periodic'}]:i===6?[{}, {mount:'Upright'}]:[{}]){
 const p={...defaults(i),...mode},all=inventory(i,p),ids=all.map(x=>x.id)
 assert.equal(ids.length,new Set(ids).size)
 for(let item of all){
 assert.ok(item.name&&item.role&&item.link&&item.axis&&item.ref&&item.qty>0)
 let solid=model(item)
 assert.ok(solid.length>3)
 for(let [,face] of solid)assert.ok(face.length>=3&&face.flat().every(Number.isFinite))
 if(['bias','data','power','signal'].includes(item.shape))assert.deepEqual(openLinks(i,{...p,unplugged:[item.id]}).map(x=>x.id),[item.id])
 }
 if(i===3)assert.equal(ids.includes('window'),!ids.includes('mca'))
 if(i===4)assert.equal(ids.includes('pulser'),!ids.includes('crystal'))
 if(i===5)assert.equal(all.find(x=>x.id==='holder').qty,2)
 if(i===6)assert.ok(['watch','forceps','scale','post','holder','clamp'].every(x=>ids.includes(x)))
 }
})
test('1 • 16000 seeded gates, quadrupling time halves fractional scatter',()=>{
 const p=defaults(1),cv=T=>{
 let y=Array.from({length:8000},(_,j)=>measure(1,{...p,gate:T},[],j,0).row[0])
 near(avg(y),6.45*T,.6)
 return sd(y)/avg(y)}
 near(cv(40)/cv(10),.5,.018)
 near(stats([2,4,6]).se,2/Math.sqrt(3))
})
test('2 • candidate repeatability uses paired trials and reports dispersion in volts',()=>{
 const p={...defaults(2),cycles:5},record=series(2,p),a=analyze(2,p,record,'Simulation')
 const v=voltage(.9,.65)
 near(v.gain,1);near(v.signal,125/(1+Math.exp(-3.85)))
 let xs=a.tables.find(x=>x.name==='Repeated candidates').rows.map(q=>q[1]).filter(Number.isFinite)
 assert.ok(xs.length>=2)
 let variance=xs.reduce((s,x)=>s+x*x,0)-xs.reduce((s,x)=>s+x,0)**2/xs.length
 near(parseFloat(a.L.find(q=>q[0]==='Candidate SD')[1]),1000*Math.sqrt(variance/(xs.length-1)),.051)
 console.log('V4 scan candidates kV',xs)
})
test('3 • blind affine reference and independent SCA/MCA grid lengths',()=>{
 const p=defaults(3),f=calibration({mu:2.4,u:.001},{mu:2.7,u:.002})
 near(f.m,530.88);near(f.c,-100.884)
 assert.equal(plan(3,p).length,660)
 assert.equal(plan(3,{...p,mode:'MCA'}).length,1024)
})
test('4 • attenuated probe, isolated monitor sockets, periodic pulse alignment',()=>{
 let p={...defaults(4),train:'Periodic',time:10,period:40,probe:'Attenuated PRE',pad:20,trigger:.001}
 near(signal(p).pulse(0)[5],.003)
 let {g}=scope(p)
 near(g.series[0].points[100][1],g.series[0].points[500][1])
 for(let id of ['ch1','ch2','feed1']){
 let q={...p,unplugged:[id]},s=scope(q)
 assert.equal(s.g.series[0].points.some(x=>x[1]!==0),id==='ch2')
 assert.equal(s.g.series[1].points.some(x=>x[1]!==0),id==='ch1')
 assert.equal(measure(4,p,[],0).row[2],measure(4,q,[],0).row[2])
 }
})
test('5 • renewal stream accounting and background-inclusive inversion',()=>{
 for(const tau of [.0001,.0004]){
 const p={...defaults(5),tau:tau*1e6},m=[347,307,647,7].map(n=>1/(1/n+tau))
 near(resolve(m).tau,tau,1e-12)
 for(const gate of series(5,p)){
 let last=-Infinity
 for(let [t,ok] of gate.events){assert.equal(ok,t-last>=tau);if(ok)last=t}
 assert.ok(gate.lost>=0)
 }
 }
 near(observed(640,.0004),509.5541401273885)
})
test('6 • independent ring quadrature and exact decay at one half-life',()=>{
 const p={...defaults(6),age:28.5},a=efficiency(p),d=3,h=.675/20000
 let g=0
 for(let j=0;j<20000;j++){let r=(j+.5)*h;g+=d*r*h/(2*Math.pow(r*r+d*d,1.5))}
 near(g,aperture(d,.675),1e-11);near(a.activity,37000);near(a.rate,74000*g*.65,.00001)
})
