import {avg,sd,random,poisson,steps,observed,voltage,signal,energies,pulseScale,acceptance,efficiency,W,bell} from './physics.js'
import {plot} from './plot.js'
import {f} from './analysis.js'
import {download} from './ui.js'

export const studies=[null,['Counting fluctuations','Comparison gate','s',1,60,1,20],['Gain stability','Bias drift','V',0,20,1,5],['Lines and overlap','Extra broadening','%',0,15,.5,2],['Pulse processing','Second pulse delay','µs',.1,20,.1,2],['Recovery models','Input rate','cps',50,10000,50,2500],['Transmission','Al mass thickness','g/cm²',0,10,.1,1]]
export const paralyzable=(n,t)=>n*Math.exp(-n*t)
export function recovery(n,t,T,seed){
 const rand=random(seed)
 let now=0,next=0,end=0,a=0,b=0,events=[]
 while((now+=-Math.log(Math.max(1e-16,1-rand()))/n)<T){
  let ok=now>=next,other=now>=end
  if(ok){a++;next=now+t}
  if(other)b++
  end=now+t
  if(events.length<25)events.push([now,ok,other])
 }
 return {a,b,events}
}
export function regression(points){
 const x=avg(points.map(q=>q[0])),y=avg(points.map(q=>q[1]))
 const m=points.reduce((s,[u,v])=>s+(u-x)*(v-y),0)/points.reduce((s,[u])=>s+(u-x)**2,0)
 return {m,c:y-m*x}
}
const al=[[.1,.1704],[.2,.1223],[.3,.1042],[.4,.09276],[.5,.08445],[.6,.07802],[.8,.06841],[1,.06146],[1.25,.05496],[1.5,.05006],[2,.04324]]
export function transmission(mu,m){return Math.exp(-mu*m)}
export function investigate(i,p,records,data,z,aux=0){
 let note='',result='',series=[],x,y,title=studies[i][0]
 const add=(label,points,type='line')=>series.push({label,points,type})
 const rand=random(p.seed^0x4daa10),T=p.gate
 if(i===1){
  const counts=records.map(r=>r.row[0]),m=avg(counts),ratio=sd(counts)**2/m
  if(!Number.isFinite(ratio))return {message:'Collect at least two gates with a positive mean.'}
  // Parametric bootstrap of the index of dispersion. Estimate mean afresh in every replicate.
  const k=Math.min(100,counts.length),sample=counts.slice(-k),mu=avg(sample)
  if(!mu)return {message:'The last gates contain no counts.'}
  const statistic=Math.abs(sd(sample)**2/mu-1)
  const sims=steps(199,()=>{let a=steps(k,()=>poisson(mu,rand));return avg(a)?sd(a)**2/avg(a):0})
  const prob=(1+sims.filter(v=>Math.abs(v-1)>=statistic).length)/200
  x='Trial';y='Variance / mean'
  add('Poisson trials',sims.map((v,j)=>[j+1,v]),'dot');add('Observed subset',[[1,sd(sample)**2/mu],[199,sd(sample)**2/mu]],'dash')
  result='All gates · variance / mean '+f(ratio,3)+'   |   Bootstrap p ≈ '+f(prob,3)+'   |   Expected relative SD '+f(100/Math.sqrt(m),2)+'% → '+f(100/Math.sqrt(m*z/T),2)+'%'
  note='Two-sided dispersion check using the last '+k+' gates and 199 seeded Poisson samples. This probes excess or deficient variance only. The comparison uses a constant rate at '+z+' s.'
 }else if(i===2){
  let a=voltage(p.kv,p.threshold,p.amp),g=acceptance(i,p).relative,s=p.source==='Source on'?a.signal*g:0
  x='Bias (V)';y='Relative gain'
  const points=steps(101,j=>600+j*5)
  add('Nominal',points.map(v=>[v,voltage(v/1000,p.threshold,p.amp).gain]))
  add('Drifted',points.filter(v=>v+z<=1100).map(v=>[v,voltage((v+z)/1000,p.threshold,p.amp).gain]),'dash')
  result='Paired-gate SNR '+f(s*Math.sqrt(T/(s+2*a.noise)))+'   |   Gain sensitivity ≈ '+f(700*z/(1000*p.kv))+'%   |   FWHM / E '+f(100*a.relative)+'%'
  note='Educational model G ∝ V⁷. A small bias drift gives ΔG/G ≈ 7ΔV/V. Net-count SNR uses independent equal-time gates. Adjust threshold or linear gain and repeat the scan. No manufacturer response curve is implied.'
 }else if(i===3){
  const ref=Object.values(energies).flat(),a=data.fits.map((v,j)=>v&&[v.mu,ref[j]])
  let cal='Acquire both spectra to fit three lines and test the fourth.'
  if(a.every(Boolean)){
   const {m,c}=regression(a.slice(0,3)),delta=m*a[3][0]+c-a[3][1]
   cal='3-point OLS · '+f(m,3)+' keV/V, intercept '+f(c)+' keV   |   Held-out Na residual '+f(delta)+' keV   |   Gain systematic ±'+f(Math.abs(m*a[3][0])*aux/100)+' keV'
  }
  const res=e=>Math.hypot(p.res*Math.sqrt(662*e),z*e)/100
  const lines=[59.54,510.999,661.657,1173.228,1274.537,1332.492]
  x='Energy (keV)';y='Relative spectral density'
  const xs=steps(751,j=>j*2)
  const peaks=e=>xs.map(E=>[E,bell(E,e,res(e)/W)])
  add('Am-241',peaks(lines[0]));add('Cs-137',peaks(lines[2]))
  add('Co + Na',xs.map(E=>[E,ref.reduce((s,e)=>s+bell(E,e,res(e)/W),0)]))
  result=cal
  note='Equal-area line study with evaluated energies, synthetic widths and no continuum here. The main spectrum includes a modeled Compton continuum. Separation of the 1274.5 and 1332.5 keV lines is '+f(57.955/res(1303))+' mean FWHM. Gain drift is applied after calibration. The held-out line is independent of the three fitted centroids only under the simulation assumptions.'
 }else if(i===4){
  const s=signal(p),dt=.04,noise=aux/1000
  const rows=steps(801,j=>{let t=j*dt,u=s.pulse(t)[2]+s.pulse(t-z)[2];return [t,Math.max(-5,Math.min(5,u+noise*Math.sqrt(-2*Math.log(Math.max(rand(),1e-12)))*Math.cos(2*Math.PI*rand())))]})
  const smooth=rows.map(([t],j)=>[t,avg(rows.slice(Math.max(0,j-8),j+1).map(q=>q[1]))])
  x='Time (µs)';y='Amplitude (V)';add('Two pulses + noise',rows);add('9-sample mean',smooth);add('LLD',[[0,p.lower],[32,p.lower]],'dash')
  const peak=Math.max(...smooth.map(q=>q[1]))
  result='Filtered peak '+f(peak,3)+' V   |   '+(p.power&&p.wires.every(Boolean)&&peak>p.lower&&peak<p.upper?'Inside window':'Blocked')+'   |   Isolated FWHM '+f(s.width)+' µs'
  note='Two test pulses, sampled every 40 ns. Change delay, noise and the main discriminator limits. The mean filter reduces white noise but can broaden pulses. Delay, shaped width and train period are independent. The main scaler assumes isolated pulses.'
 }else if(i===5){
  const t=p.tau*1e-6,a=recovery(z,t,2,p.seed)
  x='Input (cps)';y='Recorded (cps)'
  const xs=steps(201,j=>j*50)
  add('Nonparalyzable',xs.map(n=>[n,observed(n,t)]));add('Paralyzable',xs.map(n=>[n,paralyzable(n,t)]))
  add('2 s simulation',[[z,a.a/2],[z,a.b/2]],'dot')
  result='Same arrivals · '+f(a.a/2)+' vs '+f(a.b/2)+' cps   |   Nonparalyzable limit '+f(1/t,1)+' cps'
  note='In an extending counter every arrival restarts recovery. In the main two-source experiment only accepted events do. The extending curve turns over at 1/τ. The usual two-source inversion assumes non-extending recovery.'
 }else{
  const e=efficiency(p)
  x='Photon energy (MeV)';y='Fraction (%)'
  add('Uncollided',al.map(([E,mu])=>[E,100*transmission(mu,z)]))
  add('Interaction in Al',al.map(([E,mu])=>[E,100*(1-transmission(mu,z))]))
  add('Slab intrinsic',al.map(([E,mu])=>[E,aux*(1-transmission(mu,z))]),'dash')
  result='At 0.5 MeV · '+f(100*transmission(.08445,z))+'% transmitted · '+f(aux*(1-transmission(.08445,z)))+'% intrinsic   |   Window fraction '+f(100*e.g,4)+'%   |   Far-field error '+f(100*(e.small/e.g-1))+'%'
  note='NIST aluminum coefficients, narrow photon beam, no buildup. An ideal slab registers the selected fraction of interacting photons. This is a hypothetical converter with constant collection probability, independent of the GM settings. The separate β model uses an effective attenuation coefficient, not this photon table. Measured distance runs use the finite aperture.'
 }
 return {title,x,y,series,result,note}
}
export function renderStudy(root,i,p,records,data){
 const [title,label,unit,lo,hi,step,value]=studies[i]
 const slider=(id,name,unit,lo,hi,step,value)=>'<label class="studyField">'+name+' <output></output><input aria-label="'+name+'" type="range" id="'+id+'" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+value+'" data-unit="'+unit+'"></label>'
 root.innerHTML='<section class="pad"><div class="row"><h3>'+title+'</h3><span class="spacer"></span><button class="soft" id="saveStudy">Study CSV</button></div>'+slider('variable',label,unit,lo,hi,step,value)+(i===3?slider('aux','Gain drift','%',0,3,.1,.5):i===4?slider('aux','Noise RMS','mV',0,300,5,60):i===6?slider('aux','Collection after interaction','%',0,100,1,50):'')+'<p id="outcome"></p><div id="studyPlot" class="chart"></div><p id="scopeNote"></p></section>'
 function draw(){
  for(let e of root.querySelectorAll('input'))e.previousElementSibling.value=e.value+' '+e.dataset.unit
  const g=investigate(i,p,records,data,+root.querySelector('#variable').value,+(root.querySelector('#aux')?.value||0))
  document.getElementById('outcome').textContent=g.message||g.result
  document.getElementById('scopeNote').textContent=g.note||''
  const el=document.getElementById('studyPlot'),save=document.getElementById('saveStudy')
  save.disabled=!!g.message
  if(g.message){el.hidden=true;return}
  plot(el,g)
  save.onclick=()=>download('investigation-'+i+'.csv',['series,'+g.x+','+g.y,...g.series.flatMap(s=>s.points.map(a=>s.label+','+a.join(',')))].join('\n'),'text/csv')
 }
 root.oninput=e=>{if(e.target.matches('.studyField input'))draw()}
 draw()
}
