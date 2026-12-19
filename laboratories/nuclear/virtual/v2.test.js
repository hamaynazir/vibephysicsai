import test from 'node:test'
import assert from 'node:assert/strict'
import * as P from './physics.js'
import {defaults,series,measure,plan,response} from './acquire.js'
import {analyze,scope} from './analysis.js'
import {taskFor} from './survey.js'
const near=(x,y,t=1e-9)=>assert.ok(Math.abs(x-y)<t,x+' expected '+y+' ± '+t)
test('1 • conditional timestamps and independent seeded counts',()=>{
 const p=defaults(1),n=12000
 const gates=P.steps(n,j=>measure(1,p,[],j)),x=gates.map(a=>a.row[0]),mean=P.avg(x)
 near(mean,64.5,.25);near(P.sd(x)**2,64.5,2.5)
 near(P.avg(x.slice(1).map((v,k)=>(v-mean)*(x[k]-mean)))/64.5,0,.038)
 near(P.avg(gates.map(g=>g.events[0][0])),1/6.45,.006)
 for(const {events,row} of gates.slice(0,100)){
  assert.equal(events.length,Math.min(row[0],65))
  assert.ok(events.every(([t],j)=>t>=0&&t<10&&(!j||t>events[j-1][0])))
 }
})
test('1 • zero, one sample, low mean, manual rebin and sample SE',()=>{
 const z=analyze(1,defaults(1),[{row:[0]}],'Imported')
 assert.equal(z.charts[0].series.length,2)
 assert.equal(P.stats([0,0,0]).variance,0);assert.ok(Number.isNaN(P.stats([2]).se))
 near(P.stats([2,3,4]).se,1/Math.sqrt(3))
 assert.deepEqual(P.steps(8,j=>P.illustration.filter(v=>Math.floor(v/10)===j+2).length),[4,7,9,25,25,17,12,1])
})
test('2 • paired repeats include the actual exposures and missing pairs stay missing',()=>{
 const p={...defaults(2),cycles:3},s=series(2,p)
 assert.equal(s.length,126)
 const rows=analyze(2,p,s,'Demo').tables[0].rows
 assert.equal(rows.length,21)
 for(let [v,a,b,c,u] of rows){near(c,(a-b)/10);near(u,Math.sqrt((a+b)/3)/10)}
 const missing=analyze(2,p,s.slice(0,20),'Demo')
 assert.equal(missing.L[0][1],0)
 assert.equal(P.operating([[.87,10,9,1,1],[.88,10,9,1,1],[.89,10,9,1,1]]),undefined)
})
test('3 • extrapolation inflates uncertainty and cobalt residuals vanish',()=>{
 let a={mu:2.5,u:.004,width:.15,uw:.002},b={...a,mu:2.84}
 const c=P.calibration(a,b)
 near(c.energy(a).y,1173.228);near(c.energy(b).y,1332.492)
 near(c.energy(a).u,0)
 assert.ok(c.energy({...a,mu:1.12}).u>c.energy({...a,mu:2.65}).u*3)
 const eps=1e-5
 let derivative=(k,v)=>(P.calibration({...a,mu:a.mu+k*eps},{...b,mu:b.mu+v*eps}).c-c.c)/eps
 near(c.uc,.004*Math.hypot(derivative(1,0),derivative(0,1)),.001)
 assert.equal(P.calibration(a,{mu:NaN}),null)
})
test('3 • both modes, multiple gains, residuals, and reproducible noisy fit scatter',()=>{
 for(let mode of ['SCA','MCA'])for(let amplification of [.95,1,1.05]){
  let p={...defaults(3),amplification,mode};p.centers=P.fitSeeds(p)
  const d=analyze(3,p,series(3,p),'Demo')
  assert.ok(d.fits.every(q=>q&&q.uw>0&&q.u>0&&q.residuals.length>=8))
  const c=P.calibration(...d.fits);near(c.m,470/amplification,18)
  near(c.energy(d.fits[2]).y,510.999,23)
  near(c.energy(d.fits[3]).y,1274.537,9)
 }
 let x=[]
 for(let seed=301;seed<325;seed++){
  const p={...defaults(3),seed},d=analyze(3,p,series(3,p),'Demo')
  let c=P.calibration(...d.fits);if(c&&d.fits[2])x.push(c.energy(d.fits[2]).y)
 }
 console.log('Na low, valid / 24, mean, SD',x.length,P.avg(x),P.sd(x))
 assert.ok(x.length>=22);near(P.avg(x),510.999,9);assert.ok(P.sd(x)>0)
})
test('4 • saturation, clipped width, dead cable, trigger and pulse train',()=>{
 let p={...defaults(4),pulse:120,gain:80,upper:6,train:'Periodic'}
 let s=scope(p);near(s.peak,5);assert.ok(s.saturated&&s.width>3.39)
 near(measure(4,p,[],0).row[2],200000)
 assert.equal(scope({...p,trigger:6}).found,false)
 for(let j=0;j<4;j++){
  let q={...p,wires:p.wires.map((v,k)=>k!==j)}
  assert.equal(measure(4,q,[],0).row[2],0)
 }
})
test('5 • first 65 arrival decisions and estimator bias across seeds',()=>{
 const p=defaults(5),d=[]
 for(let seed=0;seed<100;seed++){
  let set=series(5,{...p,seed})
  let a=P.deadAnalysis(['Sr 1','Sr 2','Both','Background'].map(s=>set.filter(g=>g.row[0]===s).map(g=>g.row[1])),p.gate)
  if(a)d.push(a.tau*1e6)
  let ready=0
  for(let [s,ok] of set[20].events){assert.equal(s>=ready,ok);if(ok)ready=s+.0004}
 }
 console.log('Dead time valid / 100, mean, SD in µs',d.length,P.avg(d),P.sd(d))
 assert.equal(d.length,100);near(P.avg(d),400,7)
 assert.ok(Number.isNaN(P.correct(21,-.01)))
 assert.throws(()=>P.counter(-1,0,10,P.random(1)))
})
test('6 • transmission, evaluated yields, independent uncertainties and real limits',()=>{
 let p={...defaults(6),decay:'Evaluated',age:28.91}
 let e=P.efficiency(p);near(e.activity,37000)
 near(P.efficiency({...p,iso:'Na-22',age:2.6018}).emitted,37000*(.9994+2*.89955))
 near(P.efficiency({...p,atten:.1,transmission:50}).rate,e.rate*.5*Math.exp(-.3))
 let a=P.estimate(p,3,[5400,5401],[3,4]),b=P.estimate({...p,uTau:10,ud:.05,ur:.01},3,[5400,5401],[3,4])
 assert.ok(b.ui>a.ui&&b.ua>a.ua&&b.ug>0)
 let d=analyze(6,{...p,distance:7},series(6,p),'Simulation')
 assert.equal(d.L[2][1],'—')
})
test('All six • acquisition plans are frame independent and benchmarks preserve order',()=>{
 for(let i=1;i<=6;i++){
  let p=defaults(i),tasks=plan(i,p,'auto'),r=series(i,p)
  let partial=tasks.slice(0,5).map((task,k)=>measure(i,p,task,k))
  assert.deepEqual(partial,r.slice(0,5))
  assert.ok(response(i,p,taskFor(i,p)).registered>=0)
 }
})
