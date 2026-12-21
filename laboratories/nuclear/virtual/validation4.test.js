import test from 'node:test'
import assert from 'node:assert/strict'
import * as M from './physics.js'
import {defaults,series,parseCSV,plan,measure} from './acquire.js'
import {analyze,scope} from './analysis.js'
import {investigate,heldOut,al,transmission,recovery} from './investigations.js'
import {surveyPoint} from './survey.js'
const near=(a,b,e=1e-10)=>assert.ok(Math.abs(a-b)<=e,a+' vs '+b)
test('Statistics · empty, one and low-count gates',()=>{
 const p=defaults(1)
 near(M.rateInterval(0,100).hi,-Math.log(.025)/100)
 near(M.rateInterval(1,1).lo,-Math.log(.975))
 assert.equal(M.rateInterval(10001,1).approx,true)
 assert.equal(M.rateInterval(-1,2),null)
 assert.throws(()=>M.stats([-1,1]))
 assert.throws(()=>M.stats([1,2],0))
 const a=analyze(1,p,[{row:[0]}],'Simulation')
 assert.match(a.calc[1],/single gate/)
 assert.doesNotMatch(a.calc.join(' '),/NaN|Infinity|0 \/ 0/)
})
test('Statistics · conditional dispersion at one event is defined for every replicate',()=>{
 const p=defaults(1),g=investigate(1,p,[{row:[1]},{row:[0]},{row:[0]}],{},10)
 assert.match(g.result,/p ≈ 1 /)
 for(const [,v] of g.series[0].points)near(v,1)
})
test('Voltage · repeated pairs, missing neighbors, units and bounds',()=>{
 const a=analyze(2,defaults(2),[90,91,92].flatMap(v=>['gross','background'].map(k=>({row:[v/100,k,k==='gross'?100:3]}))),'Imported')
 assert.equal(a.L[1][1],'0.91 kV')
 assert.match(a.discussion,/imported scan/)
 near(a.tables[0].rows[1][4],Math.sqrt(103)/10)
 assert.equal(M.operating([.9,.901,.902].map(v=>[v,99,3,96,10])),undefined)
 for(const v of [.599,1.101,900])assert.throws(()=>M.voltage(v,.65))
})
test('Spectroscopy · conservation when crossing the zero-energy threshold',()=>{
 const cut=18/470
 near(M.spectrum('Na-22',.01,.02).signal,0)
 const full=M.spectrum('Na-22',.02,.02)
 near(full.signal,M.spectrum('Na-22',cut,.04-cut).signal)
 near(full.bg,.056)
 for(const iso of ['Co-60','Na-22'])for(const v of [.02,.6,1.1,2.5,2.84]){
  const a=M.spectrum(iso,v,.08)
  const parts=M.steps(4,k=>M.spectrum(iso,v+.02*k,.02))
  near(a.signal,M.sum(parts.map(q=>q.signal)),1e-8)
 }
})
test('Spectroscopy · no repeated assignment or negative resolution',()=>{
 const p={...defaults(3),centers:[2.53,2.53,1.13,1.13]},d=analyze(3,p,series(3,p),'Simulation')
 assert.ok(d.fits.every(q=>!q))
 assert.match(d.alert,/overlap/)
 const c=M.calibration({mu:2,u:.001},{mu:2.15,u:.001})
 assert.ok(Number.isNaN(c.energy({mu:0,width:.035,uw:.001,u:.002}).res))
})
test('Spectroscopy · correlated cobalt anchors propagate by signed derivatives',()=>{
 const row=[1,2,3]
 const a={mu:2.5,u:.003,influenceByRow:new Map([[row,[.001,.0001,1]]])}
 const b={mu:2.85,u:.004,influenceByRow:new Map([[row,[.002,.0001,1]]])}
 const c=M.calibration(a,b),d=c.energy({mu:1.1,width:.08,u:.002,uw:.001})
 near(c.ab,.000002)
 near(c.um,c.m/.35*Math.sqrt(.003**2+.004**2-2*c.ab))
 near(d.u,c.m*Math.sqrt(.002**2+25*.003**2+16*.004**2-40*c.ab))
 assert.equal(heldOut([a,b,a,b]),null)
})
test('Spectroscopy · weighted inverse fit holds out sodium independently',()=>{
 const fits=Object.values(M.energies).flat().map((e,j)=>({mu:(e+18)/470,u:.001*(j+1)}))
 near(heldOut(fits).delta,0)
 fits[3].mu+=.01
 near(heldOut(fits).delta,4.7)
 assert.ok(heldOut(fits).u>470*.004)
})
test('Electronics · periodic pretrigger tail, clipping, logic and frequency',()=>{
 const p={...defaults(4),train:'Periodic',period:40,probe:'Preamp',trigger:0,ca:-1,cb:0}
 near(scope(p).va,.060*Math.exp(-39/20))
 near(measure(4,p,[],0).row[2],250000)
 const s=M.signal({...p,gain:80,pulse:120,shape:3})
 assert.equal(s.peak,5);assert.equal(s.counted,false)
 near(M.signal(p).width,3.394680671,2e-6)
 assert.equal(M.signal({...p,upper:1.8,lower:.01,pulse:100,gain:18}).pass,false)
})
test('Electronics · both pile-up limits and full slow-shaper trace',()=>{
 const p={...defaults(4),shape:3}
 const g=investigate(4,p,[],{},20,0)
 assert.equal(g.series[0].points.at(-1)[0],50)
 assert.deepEqual(g.series.slice(-2).map(q=>q.label),['LLD','ULD'])
 assert.match(investigate(4,{...p,detectorOff:true,lower:0},[],{},2,100).result,/Blocked/)
})
test('Recovery · zero flux, invalid rates and saturation',()=>{
 assert.equal(recovery(0,1,1,1).a,0)
 assert.throws(()=>recovery(-1,1,1,1))
 assert.ok(Number.isNaN(M.observed(-1,.001)))
 assert.ok(Number.isNaN(M.correctedVariance(2500,.0004,10)))
 near(M.correctedVariance(1000,.0004,10),100/.36)
})
test('Efficiency · optional uncertainty terms preserve point estimates',()=>{
 const p=defaults(6),sample=q=>M.estimate({...p,angle:30,...q},3,[4500,4400],[2,5])
 const a=sample({})
 for(const k of ['uAge','uHalf','uYield','uAngle','uTau','ur','ud']){
  const b=sample({[k]:.02})
  near(a.abs,b.abs);near(a.intr,b.intr)
  assert.ok(b.ui>a.ui,k)
  if(['uAngle','ur','ud'].includes(k))near(b.ua,a.ua)
 }
 near(M.efficiency({...p,age:0,iso:'Na-22'}).yieldPer,2.7985)
 assert.throws(()=>M.efficiency({...p,iso:'invalid'}))
 assert.ok(Number.isNaN(M.geometry(-1,2)))
 assert.equal(al.length,12);near(transmission(al[1][1],1),Math.exp(-.1378))
 assert.ok(Number.isNaN(transmission(1,-1)))
})
test('Efficiency · zero background is accompanied by an upper bound',()=>{
 const d=analyze(6,defaults(6),[{row:[3,'gross',3000]},{row:[3,'background',0]}],'Imported')
 assert.match(d.calc.join(' '),/0.299573 cps/)
 assert.match(d.discussion,/unverified/)
})
test('Imports · reject malformed numeric fields and misaligned MCA edges',()=>{
 for(const x of ['0x10','-1','NaN','1e309','1.5'])assert.throws(()=>parseCSV(1,'counts\n'+x))
 const p={...defaults(3),mode:'MCA'}
 const header='isotope,BLV_V,mode,counts\nNa-22,'
 for(const v of ['4','1.123'])assert.throws(()=>parseCSV(3,header+v+',gross,3',p))
 assert.equal(parseCSV(3,header+'1.125,gross,3',p)[0].row[1],1.125)
})
for(let i=1;i<=6;i++)test('Station '+i+' · every default graph, table and scan',()=>{
 const p=defaults(i),r=series(i,p)
 const a=analyze(i,p,r,'Demo')
 assert.ok(a.charts.length&&a.tables.length)
 for(const g of a.charts){
  assert.ok(g.title&&g.x&&g.y)
  for(const s of g.series)for(const point of s.points){
   assert.ok(point.every(Number.isFinite),g.title)
   if(point.length===3)assert.ok(point[2]>=0)
  }
 }
 for(const t of a.tables)for(const row of t.rows)assert.ok(row.length<=t.head.length,t.name)
 assert.doesNotMatch(a.calc.join(' '),/undefined|Infinity|NaN/)
 const z=surveyPoint(i,p,'gate',20,5,15,0)
 near(z.rate,M.avg(z.counts)/20)
 near(z.u,M.sd(z.counts)/Math.sqrt(5)/20)
 assert.equal(r.length,plan(i,p).length)
})
import {fields} from './ui.js'
import {choices,surveyCSV,atSetting} from './survey.js'
test('Spectroscopy · numerical scans use integer MCA channels with consistent edges',()=>{
 const p={...defaults(3),mode:'MCA'}
 assert.equal(choices(3,p)[2][0],'channel')
 for(const j of [0,71,176,255]){
  const v=surveyPoint(3,p,'channel',j,3,1,j)
  near(v.expected,M.spectrum('Na-22',j/64,1/64).bg+M.spectrum('Na-22',j/64,1/64).signal)
  const file=surveyCSV(3,[{id:1,axis:'channel',points:[v],p}])
  assert.ok(file.includes('""blv"":'+j/64))
 }
 assert.throws(()=>atSetting(p,'channel',256))
})
test('All editable acquisition fields · one-at-a-time numerical endpoints',()=>{
 let trials=0
 for(let i=1;i<=6;i++)for(const mode of (i===3?['SCA','MCA']:i===4?['Periodic','Random']:i===2?['Manual','PHYWE']:['Manual'])){
  const p=defaults(i)
  if(i===3){p.mode=mode;p.channel=71}
  else if(i===4)p.train=mode
  else p.ref=mode
  for(const [el] of fields(i,p,false).matchAll(/<input [^>]+>/g)){
   const key=el.match(/data-key="([^"]+)"/)[1]
   for(const limit of ['min','max']){
    const val=Number(el.match(new RegExp(limit+'="([^"]+)"'))[1])
    const q=atSetting(p,key,val)
    assert.ok(Number.isFinite(val))
    const tasks=plan(i,q,'single')
    const r=measure(i,q,tasks[0],0)
    assert.ok(Number.isInteger(r.row.at(-1))&&r.row.at(-1)>=0)
    const a=analyze(i,q,[r],'Simulation')
    assert.doesNotMatch(a.calc.join(' '),/NaN|Infinity|undefined/)
    trials++
   }
  }
 }
 console.log('Acquisition endpoints evaluated',trials)
 assert.ok(trials>=130)
})
