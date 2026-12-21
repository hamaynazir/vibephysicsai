import {steps,avg,sd,acceptance} from './physics.js'
import {measure,response} from './acquire.js'

// A scan takes independent gates with all controls except one held fixed.
// The seed space is separate from the main manual acquisition sequence.
export const bounds=i=>({distance:[i===5?2:.5,15,.1],angle:[i===5?25:-65,65,1]})
export function normalize(i,q){
 const limit=(k,x)=>{let [lo,hi,h]=bounds(i)[k];return +((Math.round(Math.max(lo,Math.min(hi,x))/h)*h).toFixed(2))}
 return {distance:limit('distance',q.distance),angle:limit('angle',q.angle)}
}
export function choices(i,p){
 const extra=[null,['rate','Source rate','cps',0,20,.1],['kv','PMT bias','kV',p.ref==='Manual'?.8:.6,p.ref==='Manual'?1:1.1,.01],
 p.mode==='MCA'?['channel','MCA channel','bin',0,255,1]:['blv','Baseline','V',.02,3.3,.02],['gain','Amplifier gain','×',1,80,1],['tau','Dead time','µs',10,800,10],['age','Elapsed years','y',0,60,.01]][i]
 return [['distance','Distance','cm',...bounds(i).distance],['angle','Angle','°',...bounds(i).angle],extra,['gate','Gate time','s',1,60,1]]
}
export function taskFor(i,p){
 const exposure=p.source==='Source on'?'gross':'background'
 switch(i){
  case 2:return [p.kv,exposure]
  case 3:return [p.iso,p.mode==='SCA'?p.blv:Math.floor(p.blv*64)/64,exposure]
  case 5:return [p.position]
  case 6:return [p.distance,exposure]
  default:return []
 }
}
export function context(i,p){
 const e=p.source==='Source on'?'':'Background only'
 switch(i){
  case 1:return e||'β source · '+p.rate+' cps at 3 cm'
  case 2:return (e||p.iso)+' · '+p.kv+' kV'
  case 3:return (e||p.iso)+' · '+(p.mode==='SCA'?'BLV '+p.blv+' V · '+p.window+' V window':'MCA bin '+(Math.floor(p.blv*64))+' (0–255)')
  case 4:return (p.train==='Periodic'?'Test pulser':'Co-60')+' · gain '+p.gain+'×'
  case 5:return p.position+' · '+p.tau+' µs'
  case 6:return (e||p.iso)+' · '+p.age+' y'
 }
}
export function expectation(i,p){
 const v=response(i,p,taskFor(i,p))
 const geom=acceptance(i,p)
 return {rate:v.registered,geometry:geom.g,input:v.input}
}
export function rangeOf(spec,start,stop,step){
 const [,,,lo,hi,h]=spec
 const valid=x=>Number.isFinite(x)&&Math.abs(x/h-Math.round(x/h))<1e-7
 if(![start,stop,step].every(valid)||start<lo-1e-7||stop>hi+1e-7||start>=stop||step<h-1e-7||step>stop-start+1e-7)
  throw Error('Choose increasing limits within '+lo+' to '+hi+' and a step in multiples of '+h+'.')
 const n=Math.floor((stop-start)/step+1e-7)+1
 if(n>101)throw Error('Choose up to 101 points by increasing the step.')
 return steps(n,j=>+(start+j*step).toFixed(5))
}
export function atSetting(settings,axis,value){
 const p={...settings,[axis]:value}
 if(axis==='channel'){
  if(!Number.isInteger(value)||value<0||value>255)throw RangeError('Invalid MCA channel')
  p.blv=value/64
 }
 return p
}
export function surveyPoint(i,settings,axis,value,repeats,serial,point){
 const p=atSetting(settings,axis,value)
 if(!Number.isInteger(repeats)||repeats<2||repeats>25)throw Error('Choose 2 to 25 gates per point.')
 const task=taskFor(i,p),index=1000000+serial*4096+point*32
 const counts=steps(repeats,j=>measure(i,p,task,index+j).row.at(-1))
 return {value,counts,rate:avg(counts)/p.gate,u:sd(counts)/p.gate/Math.sqrt(repeats),mean:avg(counts),expected:expectation(i,p).rate,
   d:p.distance,a:p.angle,t:p.gate,index,seed:p.seed}
}
export function surveyCSV(i,sets){
 const header=['experiment','scan','origin','axis','value','distance_cm','angle_deg','gate_s','repeat','counts','cps','mean_cps','se_cps','expected_cps','seed','stream_index','configuration']
 const data=[header.join(',')]
 for(const scan of sets)for(const v of scan.points){
  let config=JSON.stringify(atSetting(scan.p,scan.axis,v.value)).replaceAll('"','""')
  v.counts.forEach((n,j)=>data.push([i,scan.id,'simulation',scan.axis,v.value,v.d,v.a,v.t,j+1,n,n/v.t,v.rate,v.u,v.expected,v.seed,v.index+j,'"'+config+'"'].join(',')))
 }
 return data.join('\n')
}
