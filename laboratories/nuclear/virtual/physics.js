import {geometryState} from './geometry.js'
// All time units are seconds unless the field explicitly says otherwise.
export const illustration=[21,60,70,62,33,85,69,54,82,76,81,31,40,50,25,82,42,51,89,77,77,27,33,43,35,52,63,53,64,76,65,34,44,55,39,58,32,60,56,72,73,45,29,67,46,52,47,65,55,65,77,52,65,76,54,64,79,58,65,99,76,46,57,67,45,65,54,67,58,78,76,59,65,80,75,66,88,56,67,77,87,56,67,87,54,65,57,84,54,65,87,56,64,75,52,65,54,89,64,78]
export const steps=(n,f)=>Array.from({length:n},(_,i)=>f(i))
export const sum=x=>x.reduce((a,b)=>a+b,0), avg=x=>x.length?sum(x)/x.length:NaN
export const sd=x=>{let u=avg(x);return x.length<2?NaN:Math.sqrt(sum(x.map(y=>(y-u)**2))/(x.length-1))}
export const W=2*Math.sqrt(2*Math.log(2)), sq=Math.sqrt
export function random(seed){
 let a=seed>>>0
 return ()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296}
}
// Product method, split independent Poisson variables to avoid underflow.
export function poisson(mu,r){
 if(!Number.isFinite(mu)||mu<0||mu>1e6)throw Error('Invalid Poisson mean')
 let n=0
 while(mu>0){let l=Math.exp(-Math.min(25,mu)),p=r();while(p>l){n++;p*=r()}mu-=25}
 return n
}
const logFact=[0]
export function mass(k,m){
 if(k<0||!Number.isInteger(k))return 0
 if(!Number.isFinite(m)||m<0)return NaN
 if(!m)return +(k===0)
 for(let i=logFact.length;i<=k;i++)logFact.push(logFact[i-1]+Math.log(i))
 return Math.exp(k*Math.log(m)-m-logFact[k])
}
// Central Garwood limits for a rate. Invert the smaller Poisson tails
// directly. Above 10,000 events use the Wilson-Hilferty chi-square quantiles.
export function rateInterval(n,seconds){
 if(!Number.isSafeInteger(n)||n<0||!(seconds>0&&Number.isFinite(seconds)))return null
 const bound=upper=>{
  if(!n)return upper?-Math.log(.025):0
  const k=upper?n+1:n
  if(n>10000)return k*(1-1/(9*k)+(upper?1:-1)*1.959963984540054/(3*sq(k)))**3
  let l=upper?n:0,h=upper?n+12*sq(n+1)+12:n
  for(let j=0;j<50;j++){
   const mu=(l+h)/2
   let term=mass(n,mu),p=term
   for(let a=n;term>1e-16&&(upper?a>0:true);){
    term*=upper?a--/mu:mu/++a
    p+=term
   }
   if(upper?p>.025:p<.025)l=mu;else h=mu
  }
  return (l+h)/2
 }
 return {lo:bound(false)/seconds,hi:bound(true)/seconds,approx:n>10000}
}
export const bell=(x,m,s)=>s>0?Math.exp(-0.5*((x-m)/s)**2)/(s*sq(2*Math.PI)):NaN
export function stats(x,bins=12){
 if(!Number.isInteger(bins)||bins<1||bins>1000||!x.every(k=>Number.isInteger(k)&&k>=0&&k<=100000))throw RangeError('Invalid counting data or histogram size')
 if(!x.length)return {m:NaN,s:NaN,exp:NaN,hist:[],obs:[]}
 const m=avg(x),s=sq(m),lo=Math.max(0,Math.floor(Math.min(...x,m-3*s))),w=Math.max(1,Math.ceil((Math.max(...x,m+3*s)-lo+1)/bins))
 const hist=steps(bins,i=>{let a=lo+i*w,b=a+w-1
 return [a,b,x.filter(k=>k>=a&&k<=b).length,x.length*sum(steps(w,j=>mass(a+j,m))),x.length*sum(steps(w*4,j=>bell(a-.5+(j+.5)/4,m,s)/4))]})
 return {m,s,variance:sd(x)**2,se:sd(x)/sq(x.length),exp:sd(x),hist,obs:x.map((v,i)=>[i+1,v,v-m,(v-m)**2,mass(v,m),bell(v,m,s)])}
}
export const observed=(n,t)=>Number.isFinite(n+t)&&n>=0&&t>=0?n/(1+n*t):NaN
export const correct=(m,t)=>m>=0&&t>=0&&m*t<1?m/(1-m*t):NaN
// Long-gate renewal variance, propagated through the inverse rate map.
export function correctedVariance(m,t,seconds){
 return seconds>0&&Number.isFinite(correct(m,t))?m/(seconds*(1-m*t)**2):NaN
}
export function counter(rate,t,gate,r,track){
 if(![rate,t,gate].every(Number.isFinite)||Math.min(rate,t,gate)<0)throw RangeError('Invalid rate, recovery or gate')
 if(!rate)return {n:0,lost:0,events:[]}
 let time=0,ready=0,n=0,lost=0,events=[]
 while((time+=-Math.log(Math.max(Number.MIN_VALUE,1-r()))/rate)<gate){
  let ok=time>=ready
  if(ok){n++;ready=time+t}else lost++
  if(track)track(time,ok)
  if(events.length<65)events.push([time,ok])
 }
 return {n,lost,events}
}
export function resolve([a,b,c,d]){
 if(![a,b,c,d].every(Number.isFinite))return null
 let x=a-d,y=b-d,z=c-d
 if(!(d>=0&&Math.min(x,y)>0&&z>Math.max(x,y)&&z<=x+y))return null
 let approx=(x+y-z)/(2*x*y),second=(x+y-z)/(x*y*(1+sq((z-x)*(z-y)/(x*y))))
 // Invert gross rates first, preserving shared background.
 let lo=0,hi=(1-1e-12)/c
 for(let i=0;i<70;i++){let t=(hi+lo)/2
 if(correct(a,t)+correct(b,t)-correct(c,t)-correct(d,t)>0)lo=t;else hi=t}
 let tau=z===x+y?0:(lo+hi)/2
 return {approx,second,tau,actual:[a,b,c].map(m=>correct(m,tau)-correct(d,tau))}
}
export function deadAnalysis(groups,gate){
 let m=groups.map(g=>avg(g)/gate),sol=resolve(m)
 if(!sol)return null
 const u=groups.map(g=>sd(g)/gate/sq(g.length))
 // Implicit differentiation of the gross-rate balance. Background enters once.
 const signs=[1,1,-1,-1],t=sol.tau
 const slope=sum(m.map((v,j)=>signs[j]*correct(v,t)**2))
 const jac=m.map((v,j)=>-signs[j]/((1-v*t)**2*slope))
 const valid=u.every(v=>Number.isFinite(v)&&v>0)&&Number.isFinite(slope)&&slope!==0
 return {...sol,m,jac,u:valid?Math.hypot(...jac.map((v,j)=>v*u[j])):NaN}
}
export function geometry(d,r){if(!(d>=0&&r>0&&Number.isFinite(d+r)))return NaN;return r*r/(2*Math.hypot(r,d)*(Math.hypot(r,d)+d))}
// Oriented solid angle of a circular face. The line integral on the rim
// follows from div[(x,y)/(L(L+h))] = h/L³ in the aperture plane.
const rim=steps(192,j=>Math.cos(2*Math.PI*j/192))
export function aperture(d,r,angle=0){
 if(!(d>0&&r>0&&Math.abs(angle)<90))return NaN
 if(!angle)return geometry(d,r)
 const a=angle*Math.PI/180,h=d*Math.cos(a),b=d*Math.sin(a)
 let total=0
 for(const c of rim){
  const L=sq(d*d+r*r-2*r*b*c)
  total+=(r*r-r*b*c)/(L*(L+h))
 }
 return total/(2*rim.length)
}
export function acceptance(i,p){
 const frame=geometryState(i,p),r=frame.radius
 const d=i===5?4:3, a=i===5?45:0
 const g=aperture(frame.distance,r,frame.angle)
 return {g,r,relative:g/aperture(d,r,a)}
}
export function transport(p,d,beta){
 const tr=(p.transmission??100)/100
 return tr*(beta?p.beta*Math.exp(-(p.atten??0)*d):p.gamma)
}
export function efficiency(p,d=p.distance){
 if(!['Sr-90','Na-22'].includes(p.iso)||!(p.age>=0&&p.activity>0&&d>0&&p.radius>0&&Math.abs(p.angle)<90))throw RangeError('Invalid source, age, activity or aperture')
 const beta=p.iso==='Sr-90',half=p.decay==='Manual'?(beta?28.5:2.6):(beta?28.91:2.6018)
 const activity=p.activity*2**(-p.age/half),yieldPer=p.emission==='Single'?1:beta?2:.99940+2*.89955
 const emitted=activity*yieldPer,g=aperture(d,p.radius,p.angle),incident=emitted*g,intrinsic=transport(p,d,beta)/100
 return {activity,half,yieldPer,emitted,g,small:p.radius**2*Math.cos((p.angle||0)*Math.PI/180)/(4*d*d),incident,intrinsic,rate:incident*intrinsic}
}
export function estimate(p,d,gross,bg){
 let model=efficiency(p,d),t=p.tau/1e6
 let a=avg(gross)/p.gate,b=avg(bg)/p.gate,net=correct(a,t)-correct(b,t)
 const uCount=sq(correctedVariance(a,t,p.gate*gross.length)+correctedVariance(b,t,p.gate*bg.length))
 const uRecovery=Math.abs(correct(a,t)**2-correct(b,t)**2)*(p.uTau||0)*1e-6
 const unc=Math.hypot(uCount,uRecovery)
 const G=(x,r,angle=p.angle)=>aperture(x,r,angle),h=Math.min(1e-5,d/3,p.radius/3)
 const ug=Math.hypot((G(d+h,p.radius)-G(d-h,p.radius))*(p.ud||0),
  (G(d,p.radius+h)-G(d,p.radius-h))*(p.ur||0),
  (G(d,p.radius,p.angle+h)-G(d,p.radius,p.angle-h))*(p.uAngle||0))/(2*h)
 const uSource=Math.hypot(p.uA/100,Math.LN2*(p.uAge||0)/model.half,
  Math.LN2*p.age*(p.uHalf||0)/model.half**2,(p.uYield||0)/100)
 const abs=net/model.emitted,intr=abs/model.g,valid=intr>=0&&intr<=1&&net>unc*2
 return {...model,a,b,net,unc,uCount,uRecovery,uSource,abs,intr,valid,ug,
  ui:Math.hypot(unc/model.incident,intr*uSource,intr*ug/model.g),
  ua:Math.hypot(unc/model.emitted,abs*uSource)}
}
export function voltage(v,threshold,amp=1){
 if(!(v>=.6&&v<=1.1&&amp>0&&threshold>=0&&Number.isFinite(v+amp+threshold)))throw RangeError('Invalid bias or discriminator setting')
 let gain=amp*(v/.9)**7,accept=1/(1+Math.exp((threshold-gain)*11)),noise=1.7+Math.exp((v-.963)*48)
 return {gain,noise,signal:125*accept,relative:Math.hypot(.065,.018/gain,.01*noise/5)}
}
export function operating(rows){
 // Three adjacent rates within 2 joint standard errors, high acceptance and low noise.
 const max=Math.max(...rows.map(q=>q[3]))
 let candidates=rows.filter(([v,n,b,y,u],i)=>{
 let l=rows[i-1],r=rows[i+1]
 return l&&r&&y>0&&y>=.9*max&&b<.06*n&&
 [l,r].every(q=>Math.abs(Math.abs(q[0]-v)-.01)<1e-7&&Math.abs(q[3]-y)<=2*Math.hypot(u,q[4]))})
 return candidates[Math.floor((candidates.length-1)/2)]?.[0]
}
export const energies={'Co-60':[1173.228,1332.492],'Na-22':[510.999,1274.537]}
export const slope=470,offset=-18
export const pulseScale=p=>(p.kv/.9)**7*(p.amplification??1)
export const fitSeeds=p=>Object.values(energies).flat().map(e=>(e-offset)*pulseScale(p)/slope)
// Symmetric 12-point Gauss-Legendre integration in energy. In particular,
// clip a window at E=0 before integrating, even when the center is negative.
const gl12=[
 [.1252334085114689,.2491470458134028],[.3678314989981802,.2334925365383548],
 [.5873179542866175,.2031674267230659],[.7699026741943047,.1600783285433462],
 [.9041172563704749,.1069393259953184],[.9815606342467192,.04717533638651183]
]
export function spectrum(iso,blv,width,res=7,scale=1){
 if(!Object.hasOwn(energies,iso)||!Number.isFinite(blv+width+res+scale)||blv<0||width<=0||res<=0||scale<=0)throw RangeError('Invalid spectrum settings')
 const lo=Math.max(0,slope*blv/scale+offset),hi=Math.max(0,slope*(blv+width)/scale+offset)
 const mid=(hi+lo)/2,h=(hi-lo)/2,bg=2.8*width
 let signal=0
 if(h>0)energies[iso].forEach((e,i)=>{
  const area=(iso==='Co-60'?[260,230]:[360,160])[i],sigma=res/100*sq(662*e)/W
  const edge=e*(1-1/(1+2*e/511))
  const density=E=>bell(E,e,sigma)+.85/edge*(.8+.6*(E/edge)**3)/(1+Math.exp((E-edge)/sigma))
  for(const [x,w] of gl12)signal+=area*h*w*(density(mid-h*x)+density(mid+h*x))
 })
 return {bg,signal}
}
// Local Gaussian with simultaneous linear continuum. Profile out linear parameters.
export function fit(points,center,span=.156){
 let rows=points.filter(([x])=>Math.abs(x-center)<=span)
 if(rows.length<8||new Set(rows.map(r=>r[0])).size<8||!rows.every(r=>Number.isFinite(r[1])))return null
 let x0=avg(rows.map(a=>a[0])),xx=sum(rows.map(([x])=>(x-x0)**2)),y0=avg(rows.map(a=>a[1]))
 if(!xx)return null
 let b=sum(rows.map(([x,y])=>(x-x0)*y))/xx,best=null
 function trial(mu,s){
  let g=rows.map(([x])=>Math.exp(-.5*((x-mu)/s)**2)),m=avg(g),h=sum(rows.map(([x],i)=>(x-x0)*g[i]))/xx
  let d=rows.map(([x],i)=>g[i]-m-h*(x-x0)),a=sum(rows.map(([,y],i)=>y*d[i]))/sum(d.map(k=>k*k))
  if(!(a>0))return
  let base=y0-a*m,tilt=b-a*h
  let err=sum(rows.map(([x,y],i)=>(y-base-tilt*(x-x0)-a*g[i])**2))
  if(!best||best.err>err)best={mu,s,a,base,tilt,x0,err}
 }
 for(let i=-10;i<=10;i++)for(let j=0;j<20;j++)trial(center+i*span*.045,.018+.0045*j)
 if(!best)return null
 for(let step of [.002,.0005,.0001]){let {mu,s}=best
 for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++)trial(mu+step*i,s+step*j)}
 let {mu,s,a,err}=best
 if(s<.015||s>.105||a<3*sq(err/(rows.length-5))||Math.abs(center-mu)>.53*span)return null
 const predict=x=>best.base+best.tilt*(x-x0)+a*Math.exp(-.5*((x-mu)/s)**2)
 // OLS influence matrix for [baseline, tilt, height, centroid, sigma].
 // Propagate independent gross + background noise through the local model.
 const jac=rows.map(([x])=>{
  const z=(x-mu)/s,g=Math.exp(-.5*z*z)
  return [1,x-x0,g,a*g*z/s,a*g*z*z/s]
 })
 const normal=steps(5,i=>[...steps(5,j=>sum(jac.map(row=>row[i]*row[j]))),...steps(5,j=>+(i===j))])
 for(let i=0;i<5;i++){
  let k=i
  for(let j=i+1;j<5;j++)if(Math.abs(normal[j][i])>Math.abs(normal[k][i]))k=j
  ;[normal[i],normal[k]]=[normal[k],normal[i]]
  let v=normal[i][i]
  if(!Number.isFinite(v)||Math.abs(v)<1e-12)return null
  normal[i]=normal[i].map(x=>x/v)
  for(let j=0;j<5;j++)if(i!==j){let c=normal[j][i];normal[j]=normal[j].map((x,h)=>x-c*normal[i][h])}
 }
 const influence=i=>jac.map(row=>sum(row.map((v,j)=>normal[i][j+5]*v)))
 const ic= influence(3),width=influence(4)
 const variance=rows.map((r,j)=>Number.isFinite(r[2])?Math.max(1,r[2]**2):Math.max(1,Math.abs(predict(r[0]))))
 const cov=(a,b)=>sum(a.map((v,j)=>v*b[j]*variance[j]))
 const u=sq(cov(ic,ic)),uw=W*sq(cov(width,width))
 if(!(u<span/3&&uw<2*W*s&&mu>rows[0][0]&&mu<rows.at(-1)[0]))return null
 // Keys are the actual shared observations, never the voltage alone.
 const influenceByRow=new Map(rows.map((r,j)=>[r,[ic[j],W*width[j],variance[j]]]))
 return {...best,u,width:W*s,uw,cov:W*cov(ic,width),influenceByRow,residuals:rows.map(([x,y])=>[x,y-predict(x)])}
}
export function calibration(a,b){
 if(!a||!b||!Number.isFinite(b.mu-a.mu)||b.mu-a.mu<.1)return null
 const [e,f]=energies['Co-60'],m=(f-e)/(b.mu-a.mu),c=e-m*a.mu
 const gap=b.mu-a.mu
 const cross=(first,second,idx=0)=>{
  if(!first.influenceByRow||!second.influenceByRow)return 0
  let v=0
  for(const [r,t] of first.influenceByRow){
   const other=second.influenceByRow.get(r)
   if(other)v+=t[idx]*other[0]*t[2]
  }
  return v
 }
 const ab=cross(a,b)
 const quadratic=(x,y)=>Math.max(0,(x*a.u)**2+(y*b.u)**2+2*x*y*ab)
 const um=m*sq(quadratic(1,-1))/gap,uc=m*sq(quadratic(b.mu,-a.mu))/gap
 return {m,c,um,uc,ab,energy:k=>{
  const z=(k.mu-a.mu)/gap,y=k.mu*m+c
  const anchor=k===a||k===b
  const u=anchor?0:m*sq(k.u**2+quadratic(1-z,z))
  const slopeCov=m/gap*(k===a?(k.cov||0)-cross(a,b,1):k===b?cross(b,a,1)-(k.cov||0):0)
  const uw=sq(Math.max(0,(k.width*um)**2+(m*k.uw)**2+2*m*k.width*slopeCov))
  const ratio=e/(f-e),D=y/m
  const varD=anchor?0:k.u**2+quadratic(1+ratio,-ratio)
  const ur=y<=0?NaN:anchor?100*uw/y:100/D*sq(Math.max(0,k.uw**2+(k.width/D)**2*varD-2*k.width*(k.cov||0)/D))
  return {y,u,uw,ur,fwhm:k.width*m,res:y>0?100*k.width*m/y:NaN,z}
 }}
}
export const links=['PMT → PRE','PRE → AMP','AMP → SCA','SCA → COUNT']
export function signal(p){
 const open=id=>p.unplugged?.includes(id)
 const enabled=p.power&&!open('feed0')&&(p.train==='Periodic'?!p.pulserOff&&!open('feed2'):!p.detectorOff&&!open('hvlead')&&p.source!=='Background')
 let on=i=>enabled&&p.wires.slice(0,i).every(Boolean),A=p.pulse*.001,raw=on(2)?p.gain*A:0,clip=x=>Math.max(-5,Math.min(5,x)),peak=clip(raw),pass=peak>p.lower&&peak<p.upper&&on(3)
 const pulse=t=>{
  if(t<0)return [0,0,0,0,0,0]
  let x=t/p.shape,g=x*x*Math.exp(2-x)/4
  return [on(0)?A*.4*Math.exp(-t/.23):0,on(1)?A*Math.exp(-t/20):0,clip(raw*g),clip(raw*g*(2-x)/.85),pass&&x>=2.1&&x<2.1+.8/p.shape?1:0,on(1)?A*Math.exp(-t/20)/(p.pad||10):0]
 }
 // Solve both crossings of half the displayed (possibly clipped) peak.
 const crossing=(lo,hi,rising)=>{
  for(let j=0;j<48;j++){
   const mid=(lo+hi)/2
   if((pulse(mid*p.shape)[2]<peak/2)===rising)lo=mid;else hi=mid
  }
  return (lo+hi)*p.shape/2
 }
 const width=peak>0?crossing(2,40,false)-crossing(0,2,true):0
 return {enabled,peak,raw,saturated:raw>5,pass,counted:pass&&on(4),pulse,width}
}


export function flowRates(p){
 const e=efficiency(p),t=p.tau/1e6,input=e.rate+p.bg,recorded=observed(input,t)
 return {...e,input,recorded,lost:input-recorded,signalRecorded:e.rate/(1+input*t),absolute:e.g*e.intrinsic}
}
