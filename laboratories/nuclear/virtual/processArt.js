import {tools,eventChart,timeline} from './timeline.js'
import {eventWindow} from './playback.js'
import {fmt as f,photon,onSource,voltageSeries,expected} from './process.js'
import {flowRates,signal,pulseScale,voltage,calibration} from './physics.js'
import {scope} from './analysis.js'

const blue='#155ed7',teal='#00796c',amber='#b85108',ink='#16375b',violet='#7347bf',pale='#dfeefa'
const u=x=>Math.max(0,Math.min(1,x))
const pi=Math.PI
// Build once per setting or reading. Playback never calls an acquisition routine.
export function artwork(c,k,i,v,records,practical,fits,opt){
 const q=v.q,gm=[1,5,6].includes(i),on=onSource(i,q)
 const a=i===3?photon(q,opt.which,opt.theta):null
 const live=!!v.running||!!v.bins
 const gate=eventWindow(v.last,v.elapsed||q.gate,q.blind)
 const legacy=['hist','spectrum','threshold','cone','logic','output'].includes(k)?timeline(c,i,q,v.bins||records,practical,a?.peak):null
 const curve=k==='curve'?voltageSeries(q,records):null
 const scopeData=k==='scope'?scope(q):null
 const s=i===4?signal(q):null
 const offline=q.offline&&i!==4
 const empty=(!on&&['flight','decay','emission','capture','efficiency'].includes(k))||(i===3&&!on&&['deposit','window'].includes(k))
 const E=i===6?flowRates(q):null
 if(c.height!==480)c.height=480
 return t=>{
  const {g,line,text,dot,glow,box,guide}=tools(c,240)
  const label=(...args)=>opt.labels&&text(...args)
  const path=(...args)=>opt.paths&&line(...args)
  const move=(x,y,X,Y,h,col=blue,r=5)=>dot(x+(X-x)*u(h),y+(Y-y)*u(h),r,col)
  const title=(l,r='',color=blue)=>{text(l,26,26,ink,19,'left',385);text(r,734,26,color,19,'right',325)}
  const bottom=(str,col=ink)=>text(str,380,215,col,18,'center',705)
  const message=str=>text(str,380,116,ink,23,'center',690)
  if(offline){message('Check power and connections on the bench');return 'Acquisition path unavailable'}
  if(empty){message('Source removed · background only');return 'Insert a source to explore its radiation'}
  if(k==='events'){
   if(q.blind){message('Recorded pulses only · '+(v.n??'—'));return 'Practical · recovery history hidden'}
   const now=eventChart(c,gate,(live?1:t)*gate.end,i!==1&&!q.blind?q.tau/1e6:0,!!q.blind)
   return gate.events.length?(gate.truncated?'First '+gate.events.length+' arrivals':'Stored arrivals')+' · '+now.n+' counted'+(q.blind||i===1?'':' · '+now.lost+' missed'):'No stored arrivals here · acquire a simulated gate'
  }
  if(i===4&&!s.enabled&&['flight','light','cathode','gain'].includes(k)){
   message('Detector signal unavailable')
   return 'Check bias, source and input power'
  }
  if(legacy){
   if((k==='logic'||k==='output')&&q.offline&&!s.enabled){message('Input unavailable · check the supply and lead');return 'No pulse at the input'}
   const progress=live&&['hist','spectrum'].includes(k)?(v.bins?Math.round(q.blv*64)/256:1):t
   const desc=legacy(k==='logic'?1:2,progress)
   if(k==='output')return s.counted?'Logic pulse reaches scaler':s.pass?'Logic pulse at SCA · counter lead open':'Peak rejected · no logic pulse'
   if(k==='spectrum'&&on&&a.peak<4&&!practical){
    const x=38+684*a.peak/4
    g.setLineDash([5,4]);line(x,49,x,189,violet,2.5);g.setLineDash([])
    return desc+(q.mode==='MCA'||!records.length?' · example '+f(a.peak,3)+' V':'')+' · violet marker'
   }
   if(k==='threshold'&&!on)return 'Background gate · pulse shown for threshold comparison only'
   return desc
  }
  if(k==='emission'){
   if(i===6){
    title(q.iso+' · '+q.age+' y elapsed',practical?'Source model':f(E.activity,1)+' Bq')
    const h=q.age/E.half,max=Math.max(h*1.05,3)
    line(46,185,397,185);line(46,56,46,185)
    for(let j=1;j<=160;j++){
     const y=n=>185-126*2**(-max*n/160)
     line(46+(j-1)*2.19,y(j-1),46+j*2.19,y(j),blue,2.7)
    }
    dot(46+350*h/max,185-126*2**(-h),6,amber)
    dot(566,119,15,amber)
    for(let j=0;j<12;j++){
     const b=pi*j/6,x=566+69*Math.cos(b),y=119+69*Math.sin(b)
     path(566,119,x,y,'#bed5ef',1)
     move(566,119,x,y,(t+j*.381)%1,blue,4)
    }
    label('Activity · 0 to '+f(max,1)+' half-lives',218,211,ink,18,'center')
    label('Emission directions',566,211,ink,18,'center')
    return practical?'Predict the emission rate from the source settings':'Yield '+f(E.yieldPer,4)+' per decay · '+f(E.emitted,2)+' emitted /s · sample rays'
   }
   const pair=q.iso==='Na-22'&&!opt.which
   title(q.iso+' · '+(pair?'Annihilation':'Nuclear transition'),f(a.energy,3)+' keV')
   if(pair){
    const h=u(t*2.5)
    if(h<1){
     move(258,117,380,117,h,amber,9);move(502,117,380,117,h,blue,9)
     label('e⁺',258,81,amber);label('e⁻',502,81,blue)
    }else{
     glow(380,117,25,teal)
     for(const dx of [-285,285]){
      path(380,117,380+dx,117,'#83aee3')
      move(380,117,380+dx,117,(t-.4)/.6,blue,7)
     }
    }
    bottom('Two opposite photons · about 511 keV each')
    return 'Positron branch · annihilation at rest'
   }
   const co=q.iso==='Co-60',levels=co?[60,119,184]:[60,184]
   levels.forEach((y,j)=>{line(97,y,361,y,ink,3);label(j===levels.length-1?'Ground':'Excited',83,y,ink,16,'right',76)})
   const start=co?opt.which:0
   path(235,levels[start],235,levels[start+1],amber,3)
   move(235,levels[start],235,levels[start+1],t*2,amber,7)
   if(t>.48){
    path(235,levels[start+1],678,84,'#86b2e8')
    move(235,levels[start+1],678,84,(t-.48)/.52,blue,7)
    label('γ',685,70,blue)
   }
   bottom(co?'Excited Ni-60 · selected cascade transition':'Excited Ne-22 · de-excitation')
   return 'Energy levels drawn schematically · follow the selected photon'
  }
  if(k==='decay'){
   // The first stored intervals show irregular detection, not known decay times.
   const times=gate.events.slice(0,10),end=times.at(-1)?.[0]||1
   title('Unstable nucleus','β⁻ emission',amber)
   for(let j=0;j<28;j++){
    const r=9*Math.sqrt(j),x=112+r*Math.cos(j*2.4),y=118+r*Math.sin(j*2.4)
    dot(x,y,10,j===0?(t<.22?blue:amber):j%2?blue:'#ef9c46')
   }
   path(112,118,298,70,'#8eacd4');move(112,118,298,70,(t-.22)*2,blue,6)
   if(t>.22){path(112,118,272,184,'#90afc9');move(112,118,272,184,(t-.22)*2,teal,4)}
   label('e⁻',309,65,blue);label('ν̄ₑ',279,182,teal)
   line(375,150,723,150)
   times.forEach(([time])=>{const x=375+348*time/end;if(time<=t*end)line(x,150,x,86,teal,3)})
   line(375+348*t,76,375+348*t,161,blue)
   text(times.length?'Detection times':'No timestamps',548,185,ink,18,'center')
   return 'Example β⁻ decay · separate strip shows up to 10 saved detections'
  }
  if(k==='flight'||k==='capture'){
   const iso=i===5?q.position:i===1?'Example β source':q.iso
   title(iso+' · '+q.distance+' cm',i===3?f(a.energy,3)+' keV':(i===5?(q.position==='Both'?'±':q.position==='Sr 1'?'−':'+'):'')+q.angle+'°')
   const d=Math.min(388,128+q.distance*22),ang=q.angle*pi/180
   const sy=119+75*Math.sin(ang),sx=485-d
   box(485,67,225,108,ink,19);box(494,75,207,92,pale,13)
   line(486,86,486,157,teal,6)
   label(gm?'GM window':'NaI(Tl)',603,99,ink,18,'center')
   for(const side of i===5?(q.position==='Both'?[-1,1]:q.position==='Sr 1'?[-1]:[1]):[1]){
    const y=119+side*(sy-119)
    dot(sx,y,16,'#f6debd');dot(sx,y,8,amber)
    // A missed example must clear the housing even at the closest, steepest setting.
    const miss=y>120?192:51
    path(sx,y,485,miss,'#dfa36e',2)
    move(sx,y,485,miss,t*1.22,amber)
    path(sx,y,545,122,'#739dda',2);move(sx,y,545,122,t*1.44,blue,6)
    if(t>.695&&(!E||E.intrinsic>0))glow(545,122,11+15*Math.sin(pi*u((t-.695)*3)),teal)
    if(k==='capture'&&E.intrinsic<1){
     path(sx,y,728,156,'#9173cb',2);move(sx,y,728,156,t,violet)
    }
   }
   bottom(k==='capture'?'Orange · miss'+(E.intrinsic<1?'      Violet · no response':'')+(E.intrinsic>0?'      Green · signal':''):'Orange · misses face       Blue · reaches face')
   return k==='capture'?'Possible outcomes · effective response '+(practical?'depends on settings':f(E.intrinsic*100,3)+'%'):'Illustrative paths · exposure geometry is shown on the bench'
  }
  if(['ion','avalanche','recovery'].includes(k)){
   const ion=k==='ion',rec=k==='recovery'
   title(ion?'Primary ion pairs':rec?'Quenching & recovery':'Charge multiplication',rec&&!q.blind?'τ = '+q.tau+' µs':'GM tube')
   box(66,51,626,134,ink,28);box(77,61,604,114,'#e1f1fa',20)
   line(68,80,68,155,teal,6);line(96,119,707,119,amber,4)
   label('Anode +',589,102,amber);label('Wall −',590,152,ink)
   if(ion){path(24,80,529,98,'#799fcb',2);move(24,80,529,98,t*1.25,violet,6)}
   for(let j=0;j<(ion?9:36);j++){
    const x=130+(ion?j*46:j*59%379),h=ion?-36+j*1.65:(j%2?1:-1)*(7+j*17%42)
    if(ion&&t<(x-24)/631)continue
    if(!ion&&!rec&&j>2+33*t*t)continue
    if(!rec)move(x,119+h,x,119,ion?t*.22:u(t*1.6-j*.015),blue,4)
    move(x+7,119+(rec?Math.sign(h)*7:h),x+7,h<0?65:171,rec?t:ion?.06:t*.22,amber,3.6)
   }
   if(!ion&&!rec&&t>.42)glow(308,119,Math.max(3,42*Math.sin(pi*(t-.42)/.58)),blue)
   bottom(rec?'Positive ions drift outward · sensitivity returns':'Blue · electrons       Orange · positive ions')
   return rec?'Illustrated ion drift · see Pulses for the modeled recovery intervals':'Gas cross-section · charge density exaggerated'
  }
  if(k==='deposit'){
   title('Incident '+f(a.energy,3)+' keV','Deposited '+f(a.deposit)+' keV',teal)
   box(212,53,332,135,ink,17);box(219,60,318,121,'#d5f0ff',13)
   const x=381,y=119
   path(38,y,x,y,'#8db4e3',2);move(38,y,x,y,t*2.5,blue,6)
   if(t>=.4){
    const h=(t-.4)/.6
    if(a.escape){
     const b=opt.theta*pi/180,X=x+183*Math.cos(b),Y=y-183*Math.sin(b)
     // Preserve the scatter angle. Extend the ray beyond the crystal edge.
     const span=Math.min(183,75/Math.max(1e-9,Math.abs(Math.sin(b))))
     g.save();g.beginPath();g.rect(0,38,760,163);g.clip()
     path(x,y,X,Y,violet,2);move(x,y,X,Y,h*span/183,violet);g.restore()
     label('γ′ escapes',580,92,violet)
    }
    glow(x,y,10+30*a.deposit/a.energy,teal)
    const recoil=a.escape?Math.atan2(a.escape*Math.sin(opt.theta*pi/180),a.energy-a.escape*Math.cos(opt.theta*pi/180)):.45
    move(x,y,x+64*Math.cos(recoil),y+64*Math.sin(recoil),h*2,amber)
    label('e⁻',461,154,amber)
   }
   label('NaI(Tl)',233,82,ink)
   bottom(a.escape?'Escaping photon  '+f(a.escape)+' keV':'Photoelectric example · all secondary energy retained',a.escape?violet:teal)
   return 'Example deposit → nominal '+f(a.peak,3)+' V pulse · before resolution broadening'
  }
  if(['light','cathode','gain'].includes(k)){
   const mult=i===4?1:i===3?pulseScale(q):voltage(q.kv,q.threshold,q.amp).gain
   const h=k==='light'?t*.32:k==='cathode'?.32+t*.18:.5+.5*t
   const n=i===3&&on?Math.max(1,Math.round(a.deposit/60)):16
   title(k==='light'?'Scintillation':k==='gain'?'Secondary emission':'Photoelectric conversion',i===4?'PMT':Math.round(1000*q.kv)+' V bias')
   box(34,51,684,132,ink,23);box(43,60,665,114,pale,16);box(44,60,188,114,'#b3e4f5',15)
   box(232,60,10,114,teal,2)
   for(let j=0;j<6;j++)box(293+j*64,111+35*(j%2?1:-1),34,11,violet,5)
   box(681,78,7,80,amber)
   if(h<.5){
    glow(99,115,22,teal)
    for(let j=0;j<n;j++){
     const y=72+(j*47)%92
     path(99,115,232,y,'#70c8ce',1)
     move(99,115,232,y,u(h/.32-j/n*.28),teal,3.6)
    }
   }
   if(h>=.32){
    const nodes=[[242,119],...Array.from({length:6},(_,j)=>[310+j*64,117+(j%2?35:-35)]),[681,117]]
    const phase=h<.5?(h-.32)/.18:1+(h-.5)*6
    for(let j=0;j<7;j++){
     const [x,y]=nodes[j],[X,Y]=nodes[j+1]
     path(x,y,X,Y,'#94b6df',1.7)
     if(phase>=j&&phase<=j+1)for(let b=0;b<Math.min(35,1+j*j*mult*n/18);b++)
      move(x,y,X,Y+Math.sin(b*17)*10,phase-j-b*.006,blue,3.6)
    }
    if(phase>6.6)glow(681,117,18,amber)
   }
   label('Crystal',114,210,teal,18,'center');label('Photocathode',268,210,teal,17,'center')
   label('Dynodes',487,210,violet,18,'center');label('Anode',680,210,amber,18,'center')
   return (on?'':'Background example · ')+(i===3&&on?f(a.deposit)+' keV · ':'')+(i===4?'Illustrated charge collection':k==='gain'?'Relative pulse scale '+f(mult,3):'Teal · light   /   Blue · electrons')
  }

  if(k==='window'){
   const m=q.mode==='MCA',high=q.blv+q.window
   const dest=m?(a.inside?'Channel '+a.channel:'Outside ADC'):(a.inside?'Inside window':'Outside window')
   title('Example peak '+f(a.peak,3)+' V',dest,a.inside?teal:amber)
   const x=b=>42+676*b/Math.max(4,a.peak*1.08,high)
   const mark=m?a.channel/64:q.blv
   guide()
   if(!m||a.inside)box(x(mark),53,Math.max(3,x(m?mark+1/64:high)-x(mark)),140,'#a0dfd3',1)
   for(let j=0;j<=4;j++)text(j+' V',x(j),215,ink,16,'center')
   line(x(a.peak),57,x(a.peak),192,blue,2)
   move(x(a.peak),57,x(a.peak),190,t,blue,6)
   // SCA observes only the selected window. Never substitute a different scan
   // point simply because the illustrative pulse would pass there.
   const row=m?(v.bins||records).findLast(({row:[iso,b,mode]})=>iso===q.iso&&mode==='gross'&&Math.round(b*64)===a.channel):v.last
   const setting=m?'256 simulated channels · 0 to <4 V':'Window '+f(q.blv,3)+' ≤ V < '+f(high,3)+' V'
   if(m&&!a.inside)return setting+' · example exceeds the input range'
   return setting+(row?' · '+(m?'recorded in channel '+a.channel:'selected gate')+' · '+row.row[3]+' gross counts':' · no matching record')
  }
  if(k==='calibrate'){
   const fit=!practical&&fits?.[(q.iso==='Na-22'?2:0)+opt.which],cal=fit&&calibration(...fits),point=cal?.energy(fit)
   const center=point?.y??a.energy,width=point?.fwhm??a.fwhm
   title(point?'Fitted peak':'Nominal full-energy peak',f(center)+' keV')
   guide()
   for(let j=0;j<400*t;j++){
    const h=128*Math.exp(-4*Math.log(2)*((j-200)/100)**2)
    line(80+j*1.5,192,80+j*1.5,192-h,blue,2)
   }
   line(305,128,455,128,amber,4)
   for(const x of [305,455])line(x,119,x,137,amber)
   label('½ maximum',475,115,amber)
   bottom('FWHM '+f(width)+' keV      ·      Resolution '+f(100*width/center)+'%')
   return 'Gaussian profile · horizontal axis spans ±2 FWHM around the peak'
  }
  if(k==='curve'){
   const min=Math.min(q.ref==='Manual'?.8:.6,q.kv,...curve.map(r=>r[0])),max=Math.max(q.ref==='Manual'?1:1.1,q.kv,...curve.map(r=>r[0]))
   const model=Array.from({length:81},(_,j)=>{const kv=min+(max-min)*j/80;return expected(2,{...q,kv,source:'Source on'}).src})
   const low=Math.min(0,...curve.map(r=>r[3]).filter(Number.isFinite)),high=Math.max(1,...model,...curve.flat().filter(Number.isFinite))
   const X=kv=>38+684*(kv-min)/(max-min),Y=n=>192-135*(n-low)/(high-low)
   title('Rate · '+f(low,1)+' to '+f(high,1)+' cps','Bias '+Math.round(q.kv*1000)+' V')
   guide()
   if(!practical)model.forEach((n,j)=>{if(j)line(38+(j-1)*8.55,Y(model[j-1]),38+j*8.55,Y(n),blue,2.5)})
   line(X(q.kv),52,X(q.kv),192,violet)
   for(const [kv,...ns] of curve.slice(0,Math.ceil((live?1:t)*curve.length)))ns.forEach((n,j)=>{if(Number.isFinite(n)&&(!practical||j<2))dot(X(kv),Y(n),4,[ink,amber,teal][j])})
   text(Math.round(min*1000)+' V',35,216);text(Math.round(max*1000)+' V',725,216,ink,18,'right')
   text('Gross',216,216,ink);text('BG',316,216,amber)
   if(!practical){text('Net',386,216,teal);text('Model net',468,216,blue)}
   return curve.length?'Recorded settings in voltage order · '+curve.length+' points':'Run a voltage scan to add measured points'
  }
  if(['pre','shape','pulser','scope'].includes(k)){
   const grid=k==='scope',channels=grid?scopeData.g.series.slice(0,2):null
   const duration=grid?10*q.time:k==='pulser'?1.5:7*q.shape
   const pre=k==='pre',amp=k==='shape'
   const traces=grid?channels.map(c=>c.label):amp?['Unipolar','Bipolar']:pre?[q.train==='Periodic'?'Pulser':'Detector','Preamp']:['Pulser']
   const top=grid?3*q.scale:amp?Math.max(.01,Math.min(5,s.raw*1.85)):q.pulse*.001*(pre?1.1:.48)
   const y=z=>122-68*Math.min(1,Math.max(-1,z/top))
   const val=(j,h)=>grid?channels[j].points[Math.round(h*1000)][1]:s.pulse(duration*h)[j+(amp?2:0)]
   title(traces[0]+'  ·  '+f(val(0,t)*1000,2)+' mV',traces.length===2?traces[1]+'  ·  '+f(val(1,t)*1000,2)+' mV':'Input waveform',violet)
   for(let j=0;j<=10;j++)line(40+68*j,53,40+68*j,191,'#d6e6f6',1)
   for(let j=-3;j<=3;j++)line(40,y(j*top/3),720,y(j*top/3),j?'#d6e6f6':'#8caecd',1.5)
   traces.forEach((_,j)=>{
    const color=j?violet:blue
    for(let l=1;l<=500;l++)line(40+1.36*(l-1),y(val(j,(l-1)/500)),40+1.36*l,y(val(j,l/500)),l<=t*500?color:color+'48',2.8)
    dot(40+t*680,y(val(j,t)),5,color)
   })
   bottom((grid?(scopeData.found?'Triggered':'Free run')+'  ·  '+f(q.scale,3)+' V/div':'±'+f(top*1000,2)+' mV')+'     ·     '+f(duration*t-(grid?q.time:0),3)+' µs     ·     '+f(duration)+' µs span')
   return !s.enabled?'Check signal source, power and patch leads':grid?'CH 1 blue · CH 2 violet · '+f(q.time)+' µs/div':amp?'Shaping '+q.shape+' µs · gain '+q.gain+'×':pre?'Blue input · violet preamp output':'Period '+q.period+' µs · '+f(1e6/q.period)+' Hz'
  }
  if(k==='loss'||k==='efficiency'){
   const loss=k==='loss'
   if(practical){message(loss?'Compare the four position rates':'Compare gross and background rates');return 'Practical · infer the efficiencies or losses from your data'}
   const n=v.n,lost=v.last?.lost
   if(loss&&(n==null||lost==null)){message('Acquire a matching simulated gate');return 'Loss totals require an arrival record'}
   const values=loss?[n+lost,n,lost]:[E.emitted,E.incident,E.rate,E.signalRecorded]
   const labels=loss?['Arrivals','Counted','Missed']:['Emitted','At window','Signal','Registered signal']
   const colors=[blue,violet,teal,amber]
   values.forEach((z,j)=>{
    const y=35+(loss?72:46)*j
    text(labels[j],22,y,colors[j],18,'left',183);box(218,y-10,324,20,pale,6)
    const w=324*z/Math.max(1e-16,values[0])*(loss&&live?1:u(2*t-.25*j))
    if(w>0)box(218,y-10,Math.max(.5,w),20,colors[j],6)
    text(loss?z:f(z,3)+' /s',735,y,ink,20,'right')
   })
   if(!loss)bottom('g '+f(E.g*100,4)+'%   ·   intrinsic '+f(E.intrinsic*100,3)+'%   ·   absolute '+f(E.absolute*100,4)+'%')
   return loss?q.position+' · '+f(v.elapsed,3)+' s · '+f((n+lost)/v.elapsed)+' incoming /s':'Expected signal rates · last row includes recovery losses'
  }
  message('Check the selected stage')
  return ''
 }
}
