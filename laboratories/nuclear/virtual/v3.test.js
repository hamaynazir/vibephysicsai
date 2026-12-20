import test from 'node:test'
import assert from 'node:assert/strict'
import {geometryState,position,dragGeometry} from './geometry.js'
import {acceptance,aperture,voltage,observed,signal,efficiency,random} from './physics.js'
import {defaults,series,response} from './acquire.js'
import {analyze} from './analysis.js'
import {studies,investigate,regression,paralyzable,recovery,transmission} from './investigations.js'
const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t,a+' != '+b)
for(let i=1;i<=6;i++){
 test('Frame '+i+' — transform, angle, window and inverse drag',()=>{
  for(let angle of i===5?[25,45,65]:[-65,-30,0,40,65])for(let distance of [i===5?2:.5,3,10,15]){
   let p={...defaults(i),distance,angle}
   for(let side of i===5?[-1,1]:[1]){
    const v=geometryState(i,p,side),d=dragGeometry(i,position(i,p,side),side)
    near(d.distance,distance);near(d.angle,angle)
    near(Math.hypot(...v.source),distance)
    const turn=([x,y,z])=>[-z,x,-y],u=turn(v.source),w=turn(v.normal)
    const a=Math.acos(Math.max(-1,Math.min(1,u.reduce((n,x,k)=>n+x*w[k],0)/distance)))*180/Math.PI
    near(a,angle<0?-angle:angle,1e-5)
    near(aperture(distance,v.radius,a),acceptance(i,p).g)
   }
   if(i===5){
    const a=position(i,p,-1),b=position(i,p,1)
    assert.ok(b[2]-a[2]>.75&&a[1]===1.432)
    assert.deepEqual(a,position(i,{...p,position:'Sr 1'},-1))
    assert.deepEqual(b,position(i,{...p,position:'Sr 2'},1))
   }
  }
 })
 test('Study '+i+' — deterministic finite data and parameter dependence',()=>{
  const p=defaults(i),r=series(i,p),d=analyze(i,p,r,'Demo')
  const run=v=>investigate(i,p,r,d,v,1)
  const g=run(studies[i][6])
  assert.deepEqual(g,run(studies[i][6]))
  assert.notDeepEqual(g,run(studies[i][3]))
  for(const s of g.series)assert.ok(s.points.every(a=>a.every(Number.isFinite)))
  assert.doesNotMatch(g.result,/NaN|Infinity|undefined/)
 })
}
test('Sensitivity and zero signal at threshold',()=>{
 const p=defaults(2),rate=amp=>response(2,{...p,amp},[.9,'gross']).registered
 assert.ok(rate(.5)<rate(1)&&rate(1)<rate(2));near(voltage(.9,.65,2).gain,2)
})
test('Synthetic calibration and held-out point',()=>{
 const {m,c}=regression([[1,452],[2,922],[3,1392]])
 near(m,470);near(c,-18);near(4*m+c,1862)
})
test('Extending and non-extending dead time, common arrival streams',()=>{
 const n=2500,t=.0004,s=recovery(n,t,100,77)
 near(s.a/100,observed(n,t),12);near(s.b/100,paralyzable(n,t),12)
 near(paralyzable(n,t),n/Math.E)
 assert.ok(paralyzable(n*2,t)<paralyzable(n,t))
 near(recovery(n,0,1,13).a,recovery(n,0,1,13).b)
})
test('Photon attenuation and zero window',()=>{
 near(transmission(.08445,0),1);near(transmission(.08445,Math.log(2)/.08445),.5)
 near(efficiency({...defaults(6),transmission:0}).rate,0)
})
test('Pulser rate is independent of shaped width',()=>{
 const p={...defaults(4),train:'Periodic'},q={...p,shape:2}
 near(response(4,p,[]).registered,response(4,q,[]).registered)
 near(signal(q).width,2*signal(p).width)
})

test('Efficiency keeps the same rates in upright and rail configurations',()=>{
 for(const angle of [-50,0,25,65])for(const distance of [.5,4,15]){
  const p={...defaults(6),angle,distance},q={...p,mount:'Upright'}
  near(efficiency(p).rate,efficiency(q).rate)
  const {source,normal}=geometryState(6,q)
  near(source[1],-distance*Math.cos(angle*Math.PI/180))
  near(normal[1],-1)
  const back=dragGeometry(7,position(6,q))
  near(back.angle,angle);near(back.distance,distance)
 }
})

test('Slab response conserves probability and limits collection to interactions',()=>{
 const study=c=>investigate(6,defaults(6),[],{},1,c).series
 for(const c of [0,50,100]){
  const [pass,hit,count]=study(c)
  for(const [j,[E,T]] of pass.points.entries()){
   near(T+hit.points[j][1],100)
   near(count.points[j][1],c*(1-T/100))
   if(E===.5)near(T,100*Math.exp(-.08445))
  }
 }
})

test('Magnet footprint stays on grid at all distance and angle settings',()=>{
 for(let j=5;j<=150;j++)for(let angle=-65;angle<=65;angle++){
  const [x,y]=position(1,{distance:j/10,angle})
  assert.ok(Math.abs(x+2.348)+.2<5.51/2)
  assert.ok(Math.abs(y-2.74)+.2<5.03/2)
 }
})
