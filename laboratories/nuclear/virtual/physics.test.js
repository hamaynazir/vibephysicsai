import test from 'node:test'
import assert from 'node:assert/strict'
import * as M from './physics.js'
import {series,defaults,parseCSV,schemas} from './acquire.js'
import {analyze,scope} from './analysis.js'
const near=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b)
test('Poisson counts, independent gates and exact bin totals',()=>{
 let r=M.random(137),x=M.steps(20000,()=>M.poisson(63,r)),s=M.stats(x)
 near(s.m,63,.25);near(s.exp,Math.sqrt(63),.14)
 near(M.sum(s.hist.map(q=>q[2])),20000)
 near(M.mass(0,0),1);near(M.mass(1,0),0)
 assert.equal(M.poisson(0,r),0)
 near(M.stats(M.illustration).m,61.33)
})
test('all six protocols reproducible, empty data handled, raw CSV round trip',()=>{
 for(let i=1;i<=6;i++){
 let p=defaults(i),a=series(i,p)
 assert.equal(a.length,[0,100,42,660,20,40,20][i])
 assert.deepEqual(a,series(i,p))
 assert.notDeepEqual(a,series(i,{...p,seed:234}))
 let csv=[schemas[i],...a.map(o=>o.row)].map(q=>q.join(',')).join('\n')
 assert.deepEqual(parseCSV(i,csv).map(o=>o.row),a.map(o=>o.row))
 assert.ok(analyze(i,p,a,'Demo').tables.length)
 assert.doesNotThrow(()=>analyze(i,p,[],'Simulation'))
 }
 assert.throws(()=>parseCSV(1,'counts\n-2'))
 assert.throws(()=>parseCSV(2,'kV,mode,counts\n1,NaN,1'))
})
test('voltage uses pairs and equal-time uncertainty, excludes isolated spikes',()=>{
 let p=defaults(2),a=analyze(2,p,[{row:[.8,'gross',100]},{row:[.8,'background',10]}])
 assert.equal(a.tables[0].rows[0][3],9);near(a.tables[0].rows[0][4],Math.sqrt(110)/10)
 assert.equal(M.operating([[.8,100,0,10,1],[.81,500,0,50,2],[.82,100,0,10,1]]),undefined)
})
test('calibration slope, intercept, spectrum fits and peak width',()=>{
 let [a,b]=M.energies['Co-60'].map(e=>({mu:(e+18)/470,u:.001})),cal=M.calibration(a,b)
 near(cal.m,470);near(cal.c,-18);assert.equal(M.calibration(b,a),null)
 for(let mode of ['SCA','MCA']){
 let p={...defaults(3),mode},d=analyze(3,p,series(3,p)),fit=d.fits
 assert.ok(fit.every(Boolean));let c=M.calibration(...fit)
 near(c.energy(fit[2]).y,511,28);near(c.energy(fit[3]).y,1274.537,12)
 near(c.energy(fit[2]).fwhm,.07*Math.sqrt(511*662),10)
 }
 assert.equal(M.fit([[1,2],[2,3]],1),null)
})
test('SCA window, signal path and FWHM',()=>{
 let p=defaults(4),s=scope(p);near(s.peak,1.8);assert.ok(s.pass)
 near(s.width,3.395,.02);near(s.pulse(2)[3],0)
 assert.ok(!M.signal({...p,lower:s.peak}).pass)
 assert.ok(!M.signal({...p,wires:[true,false,true,true]}).counted)
 assert.ok(!M.signal({...p,power:false}).counted)
})
test('nonparalyzable event stream, inversion, two-source domains',()=>{
 let t=.0004,r=M.random(2),e=M.counter(540,t,300,r)
 near(e.n/300,M.observed(540,t),4)
 assert.ok(e.lost>0)
 near(M.correct(M.observed(763,t),t),763)
 for(let bg of [0,5,100]){
 let d=M.resolve([350+bg,250+bg,600+bg,bg].map(v=>M.observed(v,t)))
 near(d.tau,t);near(d.actual[2],600)
 if(!bg)near(d.second,t)
 }
 assert.equal(M.resolve([10,10,25,0]),null)
 assert.equal(M.resolve([100,40,90,1]),null)
 assert.ok(isNaN(M.correct(2500,t)))
})
test('disc solid angle, yield, half-life, saturation and low significance',()=>{
 near(M.geometry(0,1),.5);near(M.geometry(100,1),.000025,2e-9)
 let p={...defaults(6),age:28.5},s=M.efficiency(p)
 near(s.activity,37000);near(s.emitted,74000);near(s.rate/s.incident,.65)
 let a=M.estimate(p,3,[M.observed(s.rate+1,.0004)*10],[M.observed(1,.0004)*10])
 near(a.intr,.65);assert.ok(a.valid)
 assert.ok(!M.estimate(p,3,[5],[5]).valid)
 assert.ok(!M.estimate(p,3,[25000],[1]).valid)
})


import {expectation,surveyPoint,rangeOf,choices,surveyCSV,normalize} from './survey.js'
test('Off-axis disc matches a direct surface integral and preserves mirror symmetry',()=>{
 for(const [d,r,a] of [[3,.675,0],[.5,.675,65],[4,.675,45],[3,1.9,-30],[.5,1.9,60]]){
  const rad=a*Math.PI/180,h=d*Math.cos(rad),b=d*Math.sin(rad)
  let direct=0
  for(let j=0;j<700;j++)for(let k=0;k<400;k++){
   let u=r*(j+.5)/700,phi=2*Math.PI*(k+.5)/400
   direct+=h*u*r/(2*700*400*(d*d+u*u-2*u*b*Math.cos(phi))**1.5)
  }
  near(M.aperture(d,r,a),direct,.000005)
  near(M.aperture(d,r,a),M.aperture(d,r,-a))
  near(M.aperture(d,r,0),M.geometry(d,r))
 }
 near(M.aperture(120,.675,60)/M.aperture(120,.675,0),.5,.0001)
})
test('Geometry changes source rates in six benches but never moves a line or scales background',()=>{
 for(let i=1;i<=6;i++){
  let p=defaults(i),far={...p,distance:10},off={...p,angle:65}
  assert.ok(expectation(i,p).rate>expectation(i,far).rate)
  assert.ok(expectation(i,p).rate>expectation(i,off).rate)
  if(i!==4){
   const blank=q=>expectation(i,{...q,position:'Background',source:'Background'}).rate
   near(blank(far),blank(off))
  }
  near(M.acceptance(i,p).relative,1)
 }
 let pulser={...defaults(4),train:'Periodic'}
 near(expectation(4,pulser).rate,expectation(4,{...pulser,distance:8,angle:50}).rate)
 let sp=defaults(3)
 let max=q=>M.steps(165,k=>[k,expectation(3,{...q,blv:(k+1)*.02}).rate]).sort((a,b)=>b[1]-a[1])[0][0]
 assert.equal(max(sp),max({...sp,angle:55,distance:5}))
})
test('Independent scan streams, uncertainty and all gate records exported',()=>{
 let p=defaults(1),sample=(s)=>surveyPoint(1,p,'distance',7,25,s,0)
 let a=sample(1)
 assert.deepEqual(a,sample(1));assert.notDeepEqual(a.counts,sample(2).counts)
 near(a.rate,M.avg(a.counts)/p.gate)
 near(a.u,M.sd(a.counts)/p.gate/5)
 assert.equal(surveyCSV(1,[{p,axis:'distance',id:1,points:[a]}]).split('\n').length,26)
 assert.throws(()=>surveyPoint(1,p,'angle',35,0,1,1))
})
test('Sweep bounds and manual reference geometry',()=>{
 assert.deepEqual(normalize(5,{distance:0,angle:3}),{distance:2,angle:25})
 assert.deepEqual(rangeOf(choices(1,defaults(1))[1],-60,60,30),[-60,-30,0,30,60])
 assert.throws(()=>rangeOf(choices(1,defaults(1))[1],-65,65,1))
 assert.throws(()=>rangeOf(choices(5,defaults(5))[0],.5,5,.5))
 near(M.efficiency(defaults(6)).g,M.geometry(3,.675))
})


import {displayState,shortcuts} from './front.js'
test('Front panels read the latest matching gate and follow the running scan',()=>{
 for(let i=1;i<=6;i++){
  const p=defaults(i),records=series(i,p)
  const selected=displayState(i,p,records)
  assert.ok(selected.last)
  assert.equal(selected.n,selected.last.row.at(-1))
  if([2,3,6].includes(i)){
   assert.equal(selected.last.row.at(-2),'gross')
   const bg=displayState(i,{...p,source:'Background'},records)
   assert.equal(bg.last.row.at(-2),'background')
   assert.equal(displayState(i,p,records,true).q.source,'Background')
  }
  if(i===5)assert.equal(selected.last.row[0],'Both')
  assert.equal(displayState(i,p,records,true).last,records.at(-1))
  assert.ok(shortcuts(i,p).length>=5)
 }
 const p=defaults(2)
 assert.equal(displayState(2,p,[{row:[.85,'gross',32]}]).n,undefined)
 assert.equal(displayState(2,p,[{row:[.90,'gross',0]}]).n,0)
})
test('MCA reads the selected bin and SCA retains the independent baseline',()=>{
 const p={...defaults(3),mode:'MCA'},r=series(3,p)
 for(let iso of ['Co-60','Na-22']){
  const {last}=displayState(3,{...p,iso},r)
  assert.deepEqual(last.row.slice(0,3),[iso,Math.floor(p.blv*64)/64,'gross'])
 }
 assert.equal(displayState(3,p,r,true).last,r.at(-1))
})
