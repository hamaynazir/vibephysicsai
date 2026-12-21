import {rateInterval,sd,transport,sum,avg,steps,stats,voltage,operating,signal,deadAnalysis,estimate,observed,fit,calibration,energies,W,sq,efficiency} from './physics.js'
export const f=(v,k=2)=>Number.isFinite(v)?Number(v.toFixed(k)).toLocaleString('en-US',{maximumFractionDigits:k,useGrouping:false}):'—'
const seq=(label,points,type='line')=>({label,points,type})
const graph=(title,x,y,...series)=>({title,x,y,series})
const tbl=(name,head,rows)=>({name,head:head.split('|'),rows})
function group(rows,col){
 let map=new Map()
 for(let row of rows){let a=row[col];if(!map.has(a))map.set(a,[]);map.get(a).push(row)}
 return Array.from(map).sort(([a],[b])=>a-b)
}
function pair(rows,key,gate){
 let a=rows.filter(q=>q[key]==='gross').map(q=>q.at(-1)),b=rows.filter(q=>q[key]==='background').map(q=>q.at(-1))
 return [avg(a),avg(b),(avg(a)-avg(b))/gate,Math.sqrt(avg(a)/a.length+avg(b)/b.length)/gate]
}
export const probes=['Detector','Preamp','Unipolar','Bipolar','Logic','Attenuated PRE']
export function scope(p){
 let s=signal(p),j=probes.indexOf(p.probe),k=probes.indexOf(p.compare),delay=0,found=false
 const muted=id=>p.unplugged?.some(x=>x===id||x==='feed1')
 const ch1=muted('ch1'),ch2=muted('ch2')
 for(let n=0;n<2000&&!ch1;n++){let t=n*.005*p.shape;if(s.pulse(t)[j]>0&&s.pulse(t)[j]>=p.trigger){delay=t;found=true;break}}
 const channel=(t,i)=>s.pulse(p.train==='Periodic'?(t<0?t+p.period:t%p.period):t)[i]
 let value=(t,i)=>ch1?0:channel(t+delay,i),data=steps(1001,h=>{let t=(h/100-1)*p.time;return [t,value(t,j),ch2?0:channel(t+delay,k)]})
 const title=name=>name==='Detector'&&p.train==='Periodic'?'Pulser':name
 let g=graph('Oscilloscope',found?'Time from trigger (µs)':'Free run (µs)','Voltage (V)',seq(ch1?'CH1 open':title(p.probe),data.map(a=>a.slice(0,2))),seq(ch2?'CH2 open':title(p.compare),data.map(([x,,y])=>[x,y])))
 g.range=[-3*p.scale,3*p.scale];g.cursors=[p.ca,p.cb];g.xrange=[-p.time,9*p.time]
 if(j===2||k===2)for(let [a,b] of [['LLD',p.lower],['ULD',p.upper]])g.series.push(seq(a,[[-p.time,b],[9*p.time,b]],'dash'))
 return {g,found,delay,dv:value(p.cb,j)-value(p.ca,j),va:value(p.ca,j),vb:value(p.cb,j),...s}
}
export function analyze(i,p,records,origin){
 let r=records.map(q=>q.row),n=r.length,T=p.gate,L=[],charts=[],tables=[],calc=[],discussion='',alert='',fits=[]
 const tab=(...args)=>tables.push(tbl(...args)),add=(...args)=>charts.push(graph(...args))
 const sim=origin==='Simulation'||origin==='Demo'
 if(i===1){
 let x=r.map(q=>q[0]),s=stats(x,p.bins),{m,exp,hist}=s,interval=rateInterval(sum(x),n*T)
 L=[['Mean count',f(m)],['Sample SD',f(exp,3)],['Poisson SD',f(s.s,3)],['Gaussian FWHM',m>=20?f(W*s.s):'—'],['Mean rate',f(m/T,3)+' cps'],['u(mean)',f(s.se,3)]]
 add('Count distribution','Counts per '+T+' s','Frequency',...['Observed','Poisson','Gaussian'].map((t,j)=>seq(t,hist.map(h=>[(h[0]+h[1])/2,h[j+2]]),['bar','line','dash'][j])))
 if(m<20){charts[0].series.pop();for(let row of hist)row[4]=NaN;for(let row of s.obs)row[5]=NaN}
 add('Counting uncertainty','Gate (s)','Relative SD (%)',seq('Poisson',m>0?steps(120,k=>[k+1,100/sq((k+1)*m/T)]):[]))
 add('Observation trace','Interval','Counts',seq('Recorded',x.map((v,j)=>[j+1,v])))
 tab('Observations','No.|Counts|ΔN|ΔN²|P(N)|W(N)',s.obs)
 tab('Frequency','From|To incl.|Observed|Poisson|Gaussian',hist)
 calc=['Mean = '+sum(x)+' / '+n+' = '+f(m)+' counts. Divide by '+T+' s to obtain '+f(m/T,3)+' cps.',
 'Variance = '+f(s.variance,4)+' counts². Sample s = √('+f(sum(s.obs.map(q=>q[3])))+' / '+(n-1)+') = '+f(exp,4)+'. Standard error s/√n = '+f(exp/sq(n),4)+' counts.',
 'Poisson σ = √'+f(m)+' = '+f(s.s,4)+'. Gaussian FWHM ≈ 2.35482σ = '+(m>=20?f(W*s.s)+' counts.':'outside our approximation range.')]
 if(interval){
  const limits=f(interval.lo,5)+' to '+f(interval.hi,5)+' cps'
  L.push(['Poisson 95% interval',limits])
  calc.push((interval.approx?'Approximate chi-square':'Central Garwood')+' interval for the stationary gross rate from '+sum(x)+' counts in '+n*T+' s is '+limits+'. It assumes independent Poisson gates.')
  if(n===1)calc[1]='A single gate cannot estimate sample variance or its standard error.'
  if(m===0)calc[2]='No counts. A zero fitted mean does not imply a zero upper rate limit.'
 }
 discussion=(m<20?'The fitted mean is small. Use Poisson probabilities, particularly in the tails.':'At this mean the normal curve can approximate central bins. Check the tails against the exact Poisson probabilities.')+' The variance-to-mean ratio is '+f(exp**2/m)+'. A stationary Poisson model predicts roughly one. W is a density. The plot integrates it across bin edges.'
 if(origin==='Manual example')discussion+=' Manual Table 2 is an illustration. Its half-open decade counts differ from printed Table 3. All statistics here use the 100 individual entries.'
 }else if(i===2){
 let q=group(r,0).map(([v,rows])=>[v,...pair(rows,1,T)]),ok=q.filter(a=>isFinite(a[3])),op=operating(ok),model=voltage(p.kv,p.threshold,p.amp)
 L=[['Paired settings',ok.length],['Scan candidate',op?f(op)+' kV':'—'],['Model gain',f(model.gain)+'×'],['Model noise',f(model.noise)+' cps']]
 add('Voltage response','Bias (kV)','Rate (cps)',seq('Net ± 1σ',ok.map(([x,,,y,u])=>[x,y,u])),seq('Gross',q.map(a=>[a[0],a[1]/T])),seq('Background',q.map(a=>[a[0],a[2]/T])))
 add('Illustrative peak width','Bias (kV)','FWHM / E (%)',seq('Model',q.map(([v])=>[v,100*voltage(v,p.threshold,p.amp).relative])))
 tab('Voltage scan','kV|Mean gross N|Mean BG N|Net cps|u (cps)',q);tab('Gates','kV|Mode|Counts',r)
 let a=ok.find(x=>x[0]===p.kv)||ok[0]
 const scans=group(r,0).map(([v,rows])=>[v,rows.filter(x=>x[1]==='gross'),rows.filter(x=>x[1]==='background')])
 const repeats=Math.min(...scans.map(([,a,b])=>Math.min(a.length,b.length)))
 if(scans.length>=3&&repeats>=2&&isFinite(repeats)){
 const points=Array.from({length:repeats},(_,j)=>operating(scans.map(([v,a,b])=>[v,...pair([a[j],b[j]],1,T)])))
 const valid=points.filter(Number.isFinite)
 tab('Repeated candidates','Pass|Bias (kV)',points.map((v,j)=>[j+1,v??'Unresolved']))
 L.push(['Resolved scans',valid.length+' / '+repeats],['Candidate SD',valid.length>1?f(sd(valid)*1000,1)+' V':'—'])
 }
 calc=[a?'At '+a[0]+' kV, ('+f(a[1])+' − '+f(a[2])+') / '+T+' = '+f(a[3])+' cps. Combined standard uncertainty = '+f(a[4])+' cps.':'Pair a source and background gate at the same voltage.',
 'Keep points at ≥90% of the maximum net rate with background below 6% of gross. Both adjacent settings at ±10 V must agree within two combined standard errors. Use the middle qualifying setting.']
 discussion='The 09101-00 reference range is 600–1100 V. '+(sim?'The simulated scan':'The imported scan')+' gives a candidate of '+(op?f(op)+' kV':'unresolved')+'. This heuristic tests threshold acceptance and noise. Verify peak width and stability independently. Voltage changes dynode gain, while BLV selects pulse heights. A spike alone cannot establish a stable bias.'
 }else if(i===3){
 let w=p.mode==='SCA'?p.window:1/64,sets=['Co-60','Na-22'].map(s=>group(r.filter(a=>a[0]===s),1).map(([b,rows])=>[b+w/2,...pair(rows,2,1),b]))
 let xy=sets.map(x=>x.filter(q=>isFinite(q[3])).map(a=>[a[0],a[3],a[4]]))
 fits=p.centers.map((x,j)=>fit(xy[j>>1],x))
 // A repeated or reversed fit cannot identify two separate peaks.
 for(const j of [0,2])if(fits[j]&&fits[j+1]&&fits[j+1].mu-fits[j].mu<.1){
  fits[j]=fits[j+1]=null
  alert='Peak assignments overlap or are reversed. Refit the two distinct lines.'
 }
 let cal=calibration(...fits),a=fits[2]&&cal?.energy(fits[2]),b=fits[3]&&cal?.energy(fits[3])
 L=[['Slope',f(cal?.m)+' keV/V'],['Intercept',f(cal?.c)+' keV'],['Na low',f(a?.y)+' keV'],['Na high',f(b?.y)+' keV'],['High R',f(b?.res)+'%']]
 let j=p.iso==='Co-60'?0:1
 add(p.mode+' spectrum','Window center (V)','Net counts / '+T+' s',seq(p.iso,xy[j]),...fits.slice(j*2,j*2+2).map((q,k)=>seq('Fit '+(k+1),q?steps(71,t=>{let x=q.mu+(t-35)*.004;return [x,q.base+q.tilt*(x-q.x0)+q.a*Math.exp(-.5*((x-q.mu)/q.s)**2)]}):[])))
 if(!xy[j].length){
  charts[0].y='Counts / '+T+' s'
  charts[0].series=['Gross','Background'].map((name,k)=>seq(name,sets[j].map(a=>[a[0],a[1+k]]).filter(a=>Number.isFinite(a[1])),'dot'))
 }
 add('Energy calibration','Pulse height (V)','Energy (keV)',seq('E = mV + b',cal?[[Math.max(0,-cal.c/cal.m),Math.max(0,cal.c)],[4,4*cal.m+cal.c]]:[]),seq('Co anchors',fits.slice(0,2).map((v,k)=>[v?.mu,energies['Co-60'][k]]),'dot'),seq('Na estimates',[[fits[2]?.mu,a?.y],[fits[3]?.mu,b?.y]],'dot'))
 add('Local fit residuals','Window center (V)','Net − fit (counts)',...fits.slice(j*2,j*2+2).map((v,k)=>seq('Peak '+(k+1),v?.residuals||[],'dot')))
 const ref=Object.values(energies).flat()
 const comparison=fits.map((v,k)=>{let z=v&&cal?.energy(v);return [['Co low','Co high','Na low','Na high'][k],ref[k],z?.y,z?.y-ref[k],k<2?'Anchor':z?(z.z<0||z.z>1?'Extrapolation':'Interpolation'):'—']})
 add('Energy differences','Reference (keV)','Estimated − reference (keV)',seq('Co anchors',comparison.slice(0,2).map(a=>[a[1],a[3]]),'dot'),seq('Na test',comparison.slice(2).map((r,k)=>[r[1],r[3],[a,b][k]?.u]),'dot'))
 let fitRows=fits.map((q,k)=>{let v=q&&cal?.energy(q);return [['Co low','Co high','Na low','Na high'][k],q?.mu,q?.u,q?.width,v?.y,k>1?v?.u:null,v?.fwhm,v?.res,v?.uw,v?.ur]})
 tab('Peak fits','Peak|V|u V|Width V|keV|u keV|FWHM keV|R %|u width keV|u R (pp)',fitRows)
 const uncertainty=new Map(xy[j].map(([x,y,u])=>[x,u]))
 const standardized=fits.slice(j*2,j*2+2).map((fit,k)=>seq('Peak '+(k+1),fit?.residuals.map(([x,r])=>[x,r/Math.max(1,uncertainty.get(x))])||[],'dot'))
 add('Noise-scaled residuals','Pulse height (V)','Residual / u',...standardized)
 tab('Calibration check','Peak|Ref keV|Fit keV|Δ keV|Role',comparison)
 for(let k of [j,1-j])tab(k?'Na-22':'Co-60','BLV|Center V|Gross|BG|Net|u',sets[k].map(([x,h,d,y,u,bl])=>[bl,x,h,d,y,u]))
 calc=[cal?'m = (1332.492 − 1173.228) / ('+f(fits[1].mu,5)+' − '+f(fits[0].mu,5)+') = '+f(cal.m)+' ± '+f(cal.um)+' keV/V. b = 1173.228 − mV₁ = '+f(cal.c)+' ± '+f(cal.uc)+' keV.':'Fit two separated, ascending cobalt peaks. A failed fit is left blank.',
 ...[a,b].map((v,k)=>v?'Na '+(k+1)+'. E = m × '+f(fits[k+2].mu,5)+' + b = '+f(v.y)+' ± '+f(v.u)+' keV. FWHM = '+f(v.fwhm)+' ± '+f(v.uw)+' keV. R = '+f(v.res)+' ± '+f(v.ur)+'%.':'Obtain matched gross and background readings around the sodium peak.')]
 discussion=(sim?'Simulated gate counts. ':'Imported counts with unverified provenance. ')+'Reference energies are evaluated values. Residuals divide by the estimated net count uncertainty with a one-count floor in the scaled view. The 511 keV feature follows positron annihilation. The 1274.537 keV photon comes from excited neon-22. Partial energy deposition produces a Compton continuum. Two anchors give zero residual by construction. The independent low peak extrapolates below them. With z = (V−V₁)/(V₂−V₁), u(E) = |m| √[u(V)² + (1−z)²u₁² + z²u₂² + 2z(1−z)cov(V₁,V₂)]. Large |z| amplifies anchor errors. Local Gaussian fits include a linear continuum. Shared cobalt fit bins contribute covariance. Widths include the finite window. Fit errors use a local linear approximation. Uncertainties use counting noise with a one-count floor. Drift, unresolved structure and model bias are excluded.'
 if(!alert&&p.mode==='SCA'&&w>.06)alert='Wide windows broaden peaks. Use a narrower window to estimate detector resolution.'
 else if(!alert&&(!a||!b))alert='Incomplete spectrum or unresolved fit. Check the selected centers and paired gates.'
 else if(a&&b&&(Math.abs(a.y-511)>Math.max(3*a.u,20)||Math.abs(b.y-1274.537)>Math.max(3*b.u,20)))alert='Peak positions do not support a reliable Na-22 match. Recheck anchors.'
 }else if(i===4){
 let s=scope(p)
 L=[['Peak',f(s.peak,3)+' V'],['Window',s.pass?'Accepted':'Rejected'],['Uni FWHM',s.peak?f(s.width,3)+' µs':'—'],['Δt',f(p.cb-p.ca)+' µs'],['ΔV',f(s.dv,3)+' V']]
 charts.push(s.g)
 if(!sim)alert='Scope and window indicators model the current controls. Imported gate records are listed separately.'
 if(n&&sim&&p.train==='Random'&&s.counted){
  const total=sum(r.map(q=>q[2]))
  L.push(['Rate ± u',f(total/(n*T))+' ± '+f(sq(total)/(n*T))+' cps'])
 }
 tab('Gates','Peak V|Accepted|Counts',r);tab('Trace','µs|'+p.probe+' V|'+p.compare+' V',s.g.series[0].points.filter((a,j)=>j%5===0).map(([t,v],j)=>[t,v,s.g.series[1].points[j*5][1]]))
 calc=['Preamp '+p.pulse+' mV × '+p.gain+' / 1000 = '+f(p.pulse*p.gain/1000)+' V when connected. Require '+p.lower+' V < peak < '+p.upper+' V.',
 'Cursor A = '+f(s.va,4)+' V. B = '+f(s.vb,4)+' V. B − A = '+f(s.dv,4)+' V.',
 'Mean recorded gate rate = '+f(avg(r.map(q=>q[2]))/T)+' cps. '+(p.train==='Periodic'?'Pulser frequency = 10⁶ / '+p.period+' = '+f(1e6/p.period)+' Hz.':'Random pulses have no fixed period. Counting uncertainty for an accepted Poisson train is approximately √N per gate.')]
 discussion='The periodic display restarts a pulse each cycle without tail pile-up. Random mode illustrates one pulse. Integration produces a long preamp tail. Shaping creates a unipolar peak or a bipolar zero crossing. The SCA uses the unipolar peak and outputs a standard logic pulse. Width is not period. Model trace resolution is '+f(.01*p.time,4)+' µs per sample.'
 if(!s.enabled||p.wires.includes(false))alert='No complete signal path. Check the source, power and cable connections.'
 else if(p.lower>=p.upper)alert='Invalid discriminator window. Set LLD below ULD.'
 else if(s.saturated)alert='The shaper clips at the simulated 5 V rail. Reduce gain or input amplitude.'
 else if(!s.pass)alert='The pulse is outside the discriminator window. The scaler receives no logic pulse.'
 else if(!s.found)alert='No trigger on the primary trace. Showing the free-running pulse.'
 }else if(i===5){
 let keys=['Sr 1','Sr 2','Both','Background'],groups=keys.map(k=>r.filter(q=>q[0]===k).map(q=>q[1])),d=deadAnalysis(groups,T)
 L=[['Eq. 1',f(d?.approx*1e6)+' µs'],['Eq. 2',f(d?.second*1e6)+' µs'],['Gross inversion',f(d?.tau*1e6)+' µs'],['Standard u',f(d?.u*1e6)+' µs']]
 let t=p.tau/1e6
 add('Count losses','True rate (cps)','Rate (cps)',seq('Observed model',steps(101,k=>[k*20,observed(k*20,t)])),seq('Lost',steps(101,k=>[k*20,k*20-observed(k*20,t)])),seq('Ideal',[[0,0],[2000,2000]],'dash'))
 let events=records.findLast(q=>q.row[0]===p.position)?.events||[]
 if(events.length)add('Event record','Arrival (ms)','Registered',...['Missed','Detected'].map((s,j)=>seq(s,events.filter(a=>+a[1]===j).map(a=>[a[0]*1000,j]),'dot')))
 tab('Rates','Position|Mean N|Gross cps|Net cps|Corrected net cps|Gross SE cps',groups.map((a,j)=>[keys[j],avg(a),avg(a)/T,(avg(a)-avg(groups[3]))/T,d?.actual[j],a.length>1?sq(sum(a.map(x=>(x-avg(a))**2))/(a.length*(a.length-1)))/T:NaN]))
 tab('Gates','Trial|Sr 1|Sr 2|Both|BG',steps(Math.max(...groups.map(g=>g.length)),j=>[j+1,...groups.map(g=>g[j])]))
 calc=['Use means divided by '+T+' s. Subtract the shared background once from each gross rate. Let x, y and z be the two singles and the combined net rate.',
 'T₁ = (x + y − z)/(2xy) = '+f(d?.approx*1e6)+' µs. T₂ = [1 − √((z−x)(z−y)/(xy))]/z = '+f(d?.second*1e6)+' µs.',
 'Solve F(a)+F(b)−F(c)−F(background)=0 for gross rates, with F(m)=m/(1−mτ). τ = '+f(d?.tau*1e6)+' ± '+f(d?.u*1e6)+' µs. Propagate the four independent repeat standard errors through the implicit rate balance. A constant sample cannot establish its uncertainty.']
 if(d)calc.push('Net rates x, y, z = '+d.m.slice(0,3).map(v=>f(v-d.m[3],3)).join(', ')+' cps. Reconstructed rates after correction = '+d.actual.map(v=>f(v,3)).join(', ')+' cps. The two corrected singles sum to the corrected combined rate.')
 discussion='Equation 1 assumes small losses. Equation 2 is exact for a non-extending dead time with negligible background. Gross inversion accounts for background losses. The loss curve uses the selected model τ, independent of the inferred value. Event records display up to 65 arrivals. A missed arrival does not restart recovery.'
 if(!d)alert='No supported estimate. Require four groups, positive net singles and max(x,y) < z ≤ x+y.'
 else if(!isFinite(d.u)||d.u*2>=d.tau)alert='Dead time is poorly constrained. Collect additional repeats.'
 }else{
 let q=group(r,0).map(([d,g])=>[d,estimate(p,d,...['gross','background'].map(m=>g.filter(q=>q[1]===m).map(q=>q[2])))]),a=q.find(([d])=>d===p.distance)?.[1]||efficiency(p)
 L=[['Activity',f(a.activity,1)+' Bq'],['Geometric',f(a.g*100,3)+'%'],['Absolute',a.valid?f(a.abs*100,4)+'%':'—'],[(p.atten||p.transmission<100)?'Effective intrinsic':'Intrinsic',a.valid?f(a.intr*100)+'%':'—']]
 add('Absolute efficiency','Distance (cm)','Efficiency (%)',seq('β model',steps(146,k=>[.5+k/10,efficiency(p,.5+k/10).g*transport(p,.5+k/10,true)])),seq('γ model',steps(146,k=>[.5+k/10,efficiency(p,.5+k/10).g*transport(p,.5+k/10,false)])),seq('Estimate',q.filter(([,z])=>z.valid).map(([d,z])=>[d,z.abs*100,z.ua*100]),'dot'))
 add('Efficiency components','Distance (cm)','Efficiency (%)',...['Geometric','Absolute',(p.atten||p.transmission<100)?'Effective intrinsic':'Intrinsic'].map((label,j)=>seq(label,steps(146,k=>{let d=.5+k/10,e=efficiency(p,d);return [d,100*[e.g,e.g*e.intrinsic,e.intrinsic][j]]}))))
 add('Window geometry','Distance (cm)','Fraction (%)',...['Circular window','Far field'].map((s,j)=>seq(s,steps(146,k=>{let d=.5+k/10;return [d,100*efficiency(p,d)[j?'small':'g']]}))))
 tab('Efficiency','cm|Gross cps|BG cps|Net cps|u cps|G %|Abs %|Int %|u int (pp)|u abs (pp)',q.map(([d,z])=>[d,z.a,z.b,z.net,z.unc,z.g*100,...(z.valid?[z.abs*100,z.intr*100,z.ui*100,z.ua*100]:[])]))
 tab('Gates','cm|Mode|Counts',r)
 calc=['A = '+p.activity+' × 2^(−'+p.age+' / '+a.half+') = '+f(a.activity)+' Bq. Emitted = '+f(a.yieldPer,4)+' × A = '+f(a.emitted)+' quanta/s.',
 'Disc fraction G = '+f(a.g,6)+' ± '+f(a.ug,6)+'. Far field ≈ '+f(a.small,6)+'. Incident = '+f(a.incident)+' s⁻¹. F(m) = m/(1−mτ). F('+f(a.a,3)+') − F('+f(a.b,3)+') = '+f(a.net,4)+' ± '+f(a.unc,4)+' cps.',
 a.valid?'Absolute = net/emitted = '+f(a.abs*100,4)+' ± '+f(a.ua*100,4)+'%. '+((p.atten||p.transmission<100)?'Effective intrinsic includes transmission losses. ':'')+'Intrinsic = net/incident = '+f(a.intr*100)+' ± '+f(a.ui*100)+'%.':'Require a positive net rate exceeding two standard errors and an intrinsic estimate ≤ 1.']
 discussion='Full yield assumes Sr-90/Y-90 equilibrium or Na-22 nuclear and annihilation photons. Single yield is the manual simplification. Off-axis acceptance uses the solid angle of the window. Beta losses use effective exponential attenuation and a window factor. Age strongly affects sodium statistics. Uncertainties use a long-gate non-extending renewal model for counting, common recovery time, source strength, half-life, age, yield and geometry. Set the uncertainty inputs for this source. Zero means treated as fixed. First-order propagation can fail at small counts or near saturation.'
 if(Number.isFinite(a.unc)){
  calc.push('Standard uncertainties · counting '+f(a.uCount,5)+' cps, shared recovery '+f(a.uRecovery,5)+' cps, relative emitted rate '+f(100*a.uSource,4)+'%, aperture '+f(a.ug,7)+'. Geometry affects intrinsic efficiency only.')
  if(a.b===0){
   const exposure=q.length?r.filter(v=>v[0]===p.distance&&v[1]==='background').length*T:0
   if(exposure)calc.push('Zero background counts. With a ready detector the one-sided 95% upper limit on the incident background is '+f(-Math.log(.05)/exposure,6)+' cps. The plug-in background variance is zero and understates uncertainty here.')
  }
  if(Math.min(a.a,a.b)*T<5)discussion+=' Low counts per gate. Check the total background exposure and avoid interpreting the plug-in error as a confidence interval.'
 }
 if(!a.valid)alert='Efficiency unresolved at this setting. Check paired counts, exposure, activity and saturation.'
 }
 if(!n&&i!==4){
  alert='';calc=['Acquire a measurement to substitute observed values.']
  if(i===1)charts[0].series=[]
 }
 if(i===3&&fits.some((v,j)=>v&&j%2===1&&fits[j-1]&&v.mu<=fits[j-1].mu))alert='Peak centers must increase. Refit both peaks.'
 if(origin==='Imported'&&n){
  for(const g of charts){
   const model=i===4||i===5||i===2&&g===charts[1]||i===6&&g!==charts[0]||i===1&&g===charts[1]
   if(model)g.title+=' · model'
  }
  const source='Imported rows have unverified origin. Curves, pulse traces and expectations calculated from the controls are simulated.'
  discussion=source+' '+discussion
 }
 return {L,charts,tables,calc,discussion,alert,fits}
}
