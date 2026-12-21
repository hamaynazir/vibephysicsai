import {pulseScale,acceptance,observed,random,poisson,steps,counter,efficiency,voltage,spectrum,signal,illustration} from './physics.js'
export const defaults=i=>({pad:10,unplugged:[],biasOff:false,mount:'Rail',amp:1,amplification:1,cycles:1,transmission:100,atten:0,uTau:0,uAge:0,uHalf:0,uYield:0,uAngle:0,ud:0,ur:0,angle:i===5?45:0,seed:2027,gate:10,bg:i===1?.45:.35,ref:'Manual',source:'Source on',rate:6, bins:12,kv:.9,threshold:.65,iso:i===6?'Sr-90':i===4?'Co-60':'Na-22',blv:1.12,window:.02,res:7,mode:'SCA',centers:[2.53,2.87,1.13,2.75],pulse:60,gain:30,shape:1,lower:.6,upper:2.5,power:true,wires:[true,true,true,true],probe:'Unipolar',compare:'Bipolar',time:1,scale:1,trigger:.2,ca:1,cb:3,train:'Random',period:50,position:'Both',r1:340,r2:300,tau:400,distance:i===5?4:3,radius:.675,activity:74000,age:22.29,beta:65,gamma:1.5,decay:'Manual',emission:'Full yield',uA:2})
export const schemas=[null,['counts'],['kV','mode','counts'],['isotope','BLV_V','mode','counts'],['peak_V','accepted','counts'],['position','counts'],['distance_cm','mode','counts']]
export function plan(i,p,kind){
 let both=['gross','background'],one=kind==='single',mode=p.source==='Source on'?'gross':'background'
 if(i===1)return steps(one?1:100,()=>[])
 if(i===2)return one?[[p.kv,mode]]:steps(p.cycles||1,()=>both.flatMap(m=>steps(p.ref==='Manual'?21:51,j=>[(j+(p.ref==='Manual'?80:60))/100,m]))).flat()
 if(i===3&&one&&p.mode==='MCA')return steps(256,j=>[p.iso,j/64,mode])
 if(i===3)return one&&p.mode==='SCA'?[[p.iso,p.blv,mode]]:['Na-22','Co-60'].flatMap(s=>both.flatMap(m=>steps(p.mode==='SCA'?165:256,j=>[s,p.mode==='SCA'?(j+1)/50:j/64,m])))
 if(i===4)return steps(one?1:20,()=>[])
 if(i===5)return one?[[p.position]]:['Sr 1','Sr 2','Both','Background'].flatMap(s=>steps(10,()=>[s]))
 return one?[[p.distance,mode]]:(kind==='scan'?[...new Set([1,2,3,4,5,6,8,10,15,p.distance])].sort((a,b)=>a-b):[p.distance]).flatMap(d=>both.flatMap(m=>steps(10,()=>[d,m])))
}
// Expected rates at a single instrument setting. Background does not
// scale with source geometry. Only accepted pulses reach the scaler.
export function response(i,p,task){
 const [a,b,c]=task,geo=acceptance(i,p)
 let bg=p.bg,src=0
 if(i===1)src=p.source==='Source on'?p.rate*geo.relative:0
 if(i===2){
  const v=voltage(a,p.threshold,p.amp)
  bg=v.noise;src=b==='gross'?v.signal*geo.relative:0
 }
 if(i===3){
  const v=spectrum(a,b,p.mode==='SCA'?p.window:1/64,p.res,pulseScale(p))
  bg=v.bg;src=c==='gross'?v.signal*geo.relative:0
 }
 if(i===4){
  const s=signal(p),rate=!s.enabled?0:p.train==='Random'?120*geo.relative:1e6/p.period
  return {src:s.counted?rate:0,bg:0,input:rate,registered:s.counted?rate:0,signal:s}
 }
 if(i===5)src=((a==='Both'||a==='Sr 1'?p.r1:0)+(a==='Both'||a==='Sr 2'?p.r2:0))*geo.relative
 if(i===6)src=b==='gross'?efficiency(p,a).rate:0
 return {src,bg,input:src+bg,registered:i>=5?observed(src+bg,p.tau/1e6):src+bg}
}
export function measure(i,p,task,index,eventLimit=65,track){
 const r=random(p.seed+Math.imul(index,2654435761)),T=p.gate,pick=x=>poisson(x*T,r)
 const {src,bg,input,signal:s}=response(i,p,task)
 if(i<=3){
  let n=i===1?pick(src)+pick(bg):pick(input)
  // Conditional on N, ordered uniform arrival times. Generate only the first 65 order statistics.
  let clock=random((p.seed+Math.imul(index,2654435761))^0xd9c0a15b),s=0
  const events=steps(Math.min(n,eventLimit),j=>[s+=(T-s)*(-Math.expm1(Math.log1p(-clock())/(n-j))),true])
  const result={row:[...task,n],events}
  // Keep a compact common time base for all 256 channels on this bench.
  // Transient playback data must not increase the size of saved notebooks.
  const frames=i===3&&p.mode==='MCA'?new Uint32Array(129):null
  if(track||frames){
   const accept=time=>{
    track?.(time,true)
    if(frames)frames[Math.min(128,1+Math.floor(time/T*128))]++
   }
   for(const [time] of events)accept(time)
   for(let j=events.length;j<n;j++){
    s+=(T-s)*(-Math.expm1(Math.log1p(-clock())/(n-j)))
    accept(s)
   }
   if(frames){
    for(let j=1;j<=128;j++)frames[j]+=frames[j-1]
    Object.defineProperty(result,'frames',{value:frames})
   }
  }
  return result
 }
 if(i===4){let n=p.train==='Random'?pick(input):Math.floor(T*input)
 return {row:[s.peak,+s.pass,s.counted?n:0],input:n}}
 const e=counter(input,p.tau/1e6,T,r,track)
 return {row:[...task,e.n],lost:e.lost,events:e.events}
}
export function series(i,p,k='auto'){
 return plan(i,p,k).map((task,j)=>measure(i,p,task,j))
}
export const sample=()=>illustration.map(n=>({row:[n]}))
export function parseCSV(i,s,p=null){
 let [header,...lines]=s.replace(/^\uFEFF/,'').trim().split(/\r?\n/)
 if(header.trim()!==schemas[i].join(',')||!lines.length||lines.length>6000)throw Error('Use the exact raw CSV header and 1–6000 records.')
 return lines.map((l,j)=>{
 let row=l.split(',').map((v,k)=>{
 let key=schemas[i][k],allowed={mode:['gross','background'],isotope:['Na-22','Co-60'],position:['Sr 1','Sr 2','Both','Background']}[key]
 if(allowed?.includes(v))return v
 if(!/^(?:[0-9]+(?:[.][0-9]*)?|[.][0-9]+)(?:[Ee][+-]?[0-9]+)?$/.test(v.trim()))throw Error('Invalid '+key+' on line '+(j+2))
 let n=Number(v)
 if(!v.trim()||allowed||!Number.isFinite(n)||n<0||n>1e7||key==='counts'&&(!Number.isInteger(n)||i===1&&n>100000)||key==='kV'&&(n<.6||n>1.1)||key==='BLV_V'&&n>=4||key==='distance_cm'&&(!n||n>200)||key==='accepted'&&![0,1].includes(n))throw Error('Invalid '+key+' on line '+(j+2))
 return n})
 if(row.length!==schemas[i].length)throw Error('Column count on line '+(j+2))
 if(i===3&&p){
  const lower=row[1]
  if(p.mode==='MCA'&&Math.abs(lower*64-Math.round(lower*64))>1e-7)throw Error('MCA lower edges must equal channel / 64 volts, line '+(j+2))
  if(p.mode==='SCA'&&lower+p.window>4+1e-10)throw Error('SCA window exceeds full scale, line '+(j+2))
 }
 return {row}
 })
}



