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
 if(!m)return +(k===0)
 for(let i=logFact.length;i<=k;i++)logFact.push(logFact[i-1]+Math.log(i))
 return Math.exp(k*Math.log(m)-m-logFact[k])
}
export const bell=(x,m,s)=>s>0?Math.exp(-0.5*((x-m)/s)**2)/(s*sq(2*Math.PI)):NaN
export function stats(x,bins=12){
 const m=avg(x),s=sq(m),lo=Math.max(0,Math.floor(Math.min(...x,m-3*s))),w=Math.max(1,Math.ceil((Math.max(...x,m+3*s)-lo+1)/bins))
 const hist=steps(bins,i=>{let a=lo+i*w,b=a+w-1
 return [a,b,x.filter(k=>k>=a&&k<=b).length,x.length*sum(steps(w,j=>mass(a+j,m))),x.length*sum(steps(w*4,j=>bell(a-.5+(j+.5)/4,m,s)/4))]})
 return {m,s,exp:sd(x),hist,obs:x.map((v,i)=>[i+1,v,v-m,(v-m)**2,mass(v,m),bell(v,m,s)])}
}
export const observed=(n,t)=>n/(1+n*t),correct=(m,t)=>m>=0&&m*t<1?m/(1-m*t):NaN
export function counter(rate,t,gate,r){
 let time=0,ready=0,n=0,lost=0,events=[]
 while((time+=-Math.log(1-r())/rate)<gate){
  let ok=time>=ready
  if(ok){n++;ready=time+t}else lost++
  if(events.length<65)events.push([time,ok])
 }
 return {n,lost,events}
}
export function resolve([a,b,c,d]){
 let x=a-d,y=b-d,z=c-d
 if(!(d>=0&&Math.min(x,y)>0&&z>Math.max(x,y)&&z<=x+y))return null
 let approx=(x+y-z)/(2*x*y),second=(x+y-z)/(x*y*(1+sq((z-x)*(z-y)/(x*y))))
 // Invert gross rates first, preserving shared background.
 let lo=0,hi=(1-1e-12)/c
 for(let i=0;i<70;i++){let t=(hi+lo)/2
 if(correct(a,t)+correct(b,t)-correct(c,t)-correct(d,t)>0)lo=t;else hi=t}
 let tau=(lo+hi)/2
 return {approx,second,tau,actual:[a,b,c].map(m=>correct(m,tau)-correct(d,tau))}
}
export function deadAnalysis(groups,gate){
 let m=groups.map(g=>avg(g)/gate),sol=resolve(m)
 if(!sol)return null
 const u=groups.map(g=>sd(g)/gate/sq(g.length))
 let variances=m.map((v,j)=>{
  let h=Math.max(1e-8,v*1e-5),p=m.slice(),q=m.slice();p[j]+=h;q[j]-=h
  let plus=resolve(p),minus=resolve(q)
  if(!u[j])return u[j]
  return ((plus&&minus?(plus.tau-minus.tau)/(2*h):NaN)*u[j])**2
 })
 return {...sol,m,u:sq(sum(variances))}
}
export function geometry(d,r){return r*r/(2*Math.hypot(r,d)*(Math.hypot(r,d)+d))}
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
 const r=[1,5,6].includes(i)?p.radius:1.9
 const d=i===5?4:3, a=i===5?45:0
 const g=aperture(p.distance,r,p.angle)
 return {g,r,relative:g/aperture(d,r,a)}
}
export function efficiency(p,d=p.distance){
 const beta=p.iso==='Sr-90',half=p.decay==='Manual'?(beta?28.5:2.6):(beta?28.79:2.602)
 const activity=p.activity*2**(-p.age/half),yieldPer=p.emission==='Single'?1:beta?2:.9994+2*.903
 const emitted=activity*yieldPer,g=aperture(d,p.radius,p.angle),incident=emitted*g,intrinsic=beta?p.beta/100:p.gamma/100
 return {activity,half,yieldPer,emitted,g,small:p.radius**2*Math.cos((p.angle||0)*Math.PI/180)/(4*d*d),incident,intrinsic,rate:incident*intrinsic}
}
export function estimate(p,d,gross,bg){
 let model=efficiency(p,d),t=p.tau/1e6
 let a=avg(gross)/p.gate,b=avg(bg)/p.gate,net=correct(a,t)-correct(b,t)
 let unc=Math.hypot(sq(a/(p.gate*gross.length))/(1-a*t)**2,sq(b/(p.gate*bg.length))/(1-b*t)**2)
 let abs=net/model.emitted,intr=abs/model.g,valid=intr>=0&&intr<=1&&net>unc*2
 return {...model,a,b,net,unc,abs,intr,valid,ui:Math.hypot(unc/model.incident,intr*p.uA/100),ua:Math.hypot(unc/model.emitted,abs*p.uA/100)}
}
export function voltage(v,threshold){
 let gain=(v/.9)**7,accept=1/(1+Math.exp((threshold-gain)*11)),noise=1.7+Math.exp((v-.963)*48)
 return {gain,noise,signal:125*accept,relative:Math.hypot(.065,.018/gain,.01*noise/5)}
}
export function operating(rows){
 // Three adjacent rates within 2 joint standard errors, high acceptance and low noise.
 let candidates=rows.filter(([v,n,b,y,u],i)=>{
 let l=rows[i-1],r=rows[i+1]
 return l&&r&&y>0&&y>=.9*Math.max(...rows.map(q=>q[3]))&&b<.06*n&&
 [l,r].every(q=>Math.abs(q[0]-v)<.0101&&Math.abs(q[3]-y)<=2*Math.hypot(u,q[4]))})
 return candidates[Math.floor((candidates.length-1)/2)]?.[0]
}
export const energies={'Co-60':[1173.228,1332.492],'Na-22':[510.999,1274.537]}
export const slope=470,offset=-18
export function spectrum(iso,blv,width,res=7){
 let bg=2.8*width,signal=0
 for(let j=0;j<8;j++){
  let E=slope*(blv+width*(j+.5)/8)+offset
  if(E<0)continue
  energies[iso].forEach((e,i)=>{
   let area=(iso==='Co-60'?[260,230]:[360,160])[i],sigma=res/100*sq(662*e)/W
   let edge=e*(1-1/(1+2*e/511))
   signal+=area*(bell(E,e,sigma)+.85/edge*(.8+.6*(E/edge)**3)/(1+Math.exp((E-edge)/sigma)))*width*slope/8
  })
 }
 return {bg,signal}
}
// Local Gaussian with simultaneous linear continuum. Profile out linear parameters.
export function fit(points,center,span=.156){
 let rows=points.filter(([x])=>Math.abs(x-center)<=span)
 if(rows.length<8)return null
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
 if(s<.015||s>.105||a<3*sq(err/(rows.length-4))||Math.abs(center-mu)>.53*span)return null
 let spacing=(rows.at(-1)[0]-rows[0][0])/(rows.length-1),area=a*sq(2*Math.PI)*s/spacing
 return {...best,u:s/sq(area),width:W*s,uw:W*s/sq(2*area)}
}
export function calibration(a,b){
 if(!a||!b||b.mu-a.mu<.1)return null
 const [e,f]=energies['Co-60'],m=(f-e)/(b.mu-a.mu),c=e-m*a.mu
 return {m,c,um:m*Math.hypot(a.u,b.u)/(b.mu-a.mu),energy:k=>{
 let z=(k.mu-a.mu)/(b.mu-a.mu),y=k.mu*m+c
 return {y,u:m*Math.hypot(k.u,(1-z)*a.u,z*b.u),fwhm:k.width*m,res:100*k.width*m/y}
 }}
}
export const links=['PMT → PRE','PRE → AMP','AMP → SCA','SCA → COUNT']
export function signal(p){
 let on=i=>p.power&&p.wires.slice(0,i).every(Boolean),A=p.pulse*.001,peak=on(2)?p.gain*A:0,pass=peak>p.lower&&peak<p.upper&&on(3)
 const pulse=t=>{
  if(t<0)return [0,0,0,0,0]
  let x=t/p.shape,g=x*x*Math.exp(2-x)/4
  return [on(0)?A*.4*Math.exp(-t/.23):0,on(1)?A*Math.exp(-t/20):0,peak*g,peak*g*(2-x)/.85,pass&&x>=2.1&&x<2.1+.8/p.shape?1:0]
 }
 let width=0
 for(let i=0;i<1000;i++)if(peak>0&&pulse(i*.01*p.shape)[2]>=peak/2)width+=.01*p.shape
 return {peak,pass,counted:pass&&on(4),pulse,width}
}

