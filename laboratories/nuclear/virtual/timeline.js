import {voltage,signal,pulseScale,flowRates,stats,energies} from './physics.js'
import {eventWindow,prefix} from './playback.js'
import {displayState} from './front.js'
const ink='#122f53',blue='#1666dd',teal='#008774',amber='#bb510c',grid='#c8daee',purple='#7654dc'
const fmt=(x,n=2)=>Number.isFinite(x)?String(+x.toFixed(n)):'—'
const clamp=x=>Math.max(0,Math.min(1,x))
export function cutawayText(i,p,t){
 if(p.offline)return 'Circuit open · signal unavailable'
 if(i===4&&p.train==='Periodic')return 'Test pulser bypasses the detector · switch to Random for the PMT'
 if([1,5,6].includes(i))return t<.24?'Ionization in the fill gas':t<.57?'Electrons avalanche toward the anode':t<.84?'Positive ions drift toward the cathode':'Discharge quenched · sensitivity returns'
 return t<.24?'Scintillation light in NaI(Tl)':t<.35?'Photocathode releases electrons':t<.89?'Electron multiplication at the dynodes':'Charge collected at the anode'
}
export function tools(c,H){
 const g=c.getContext('2d')
 g.setTransform(c.width/760,0,0,c.height/H,0,0)
 g.fillStyle='#f6faff';g.fillRect(0,0,760,H)
 const line=(x,y,u,v,col=grid,w=2)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 const text=(s,x,y,col=ink,size=18,align='left',max=700)=>{g.fillStyle=col;g.font='600 '+(c.clientWidth<490?Math.max(21,size):size)+'px system-ui';g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y,max)}
 const dot=(x,y,r,col=blue)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 const glow=(x,y,r,col)=>{let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,col);f.addColorStop(1,col+'00');dot(x,y,r,f);dot(x,y,4,'white')}
 const box=(x,y,w,h,col,rad=8)=>{g.beginPath();g.roundRect(x,y,w,h,rad);g.fillStyle=col;g.fill()}
 const guide=(y=192)=>{for(let j=0;j<5;j++)line(38,y-32*j,722,y-32*j,'#deebf9',1);line(38,y,722,y)}
 return {g,line,text,dot,glow,box,guide}
}
// Coordinates are relative to the first event's gate start, in simulated seconds.
export function eventChart(c,window,time,tau,hide=false,i=0,q){
 const analog=i===2||i===3
 const h=analog?318:240
 if(c.height!==2*h)c.height=2*h
 const {g,line,text,box,dot}=tools(c,h)
 if(analog){
  // These instruments count crossings. Individual analog pulse heights are
  // not measured, so the overlay illustrates the setting, never a fitted event.
  const lo=i===2?q.threshold:q.blv,hi=i===2?0:lo+(q.mode==='MCA'?1/64:q.window)
  const amp=i===2?voltage(q.kv,q.threshold,q.amp).gain:(lo+hi)/2
  const y=a=>72-59*a/Math.max(amp,hi,lo,.001)
  line(32,72,313,72)
  if(hi)box(32,y(hi),281,Math.max(1.5,y(lo)-y(hi)),'#f8ded0',0)
  for(const v of hi?[lo,hi]:[lo])line(32,y(v),313,y(v),amber,1.6)
  g.beginPath()
  for(let j=0;j<=280;j++){
   const t=j/28
   g.lineTo(32+j,y(amp*t*t*Math.exp(2-t)/4))
  }
  g.strokeStyle=blue;g.lineWidth=3;g.stroke()
  text(i===2?'Example peak  '+fmt(amp,3)+' relative':'Example pulse  '+fmt(amp,3)+' V',346,28,blue,19)
  text(i===2?'Threshold  '+lo:q.mode+'  '+fmt(lo,4)+' – '+fmt(hi,4)+' V',346,57,amber,18)
  g.translate(0,78)
 }
 const {events,end,truncated}=window
 const axis=end||1,x=s=>36+688*clamp(s/axis),now=prefix(events,time)
 const active=!hide&&time-now.acceptedAt<tau
 text('Accepted  '+now.n,35,27,teal,20)
 if((tau||events.some(e=>!e[1]))&&!hide)text('Missed  '+now.lost,245,27,amber,20)
 text(truncated?'Early events':'Gate time',724,27,ink,18,'right')
 for(let j=0;j<=8;j++)line(36+86*j,58,36+86*j,184,'#deebf9',1)
 line(36,181,724,181)
 for(const [s,ok] of events){
  if(s>time)break
  const u=x(s)
  if(ok&&tau&&!hide)box(u,56,Math.max(.6,x(s+tau)-u),125,'#f7ae513d',0)
  line(u,180,u,ok?83:150,ok?teal:amber,2.6)
  dot(u,ok?83:150,3.2,ok?teal:amber)
 }
 line(x(time),52,x(time),188,blue,2.5)
 text('0',36,211)
 text(fmt(time*1000,3)+' ms',380,211,blue,20,'center')
 text(fmt(end*1000,3)+' ms',724,211,ink,18,'right')
 if(tau&&!hide)text(active?'Recovering':'Ready',444,27,active?amber:teal,18,'center')
 if(!events.length)text('No timed events',380,118,ink,23,'center')
 return now
}
export function timeline(c,i,p,r,practical,examplePeak=null){
 const v=displayState(i,p,r),gate=v.last
 const timed=eventWindow(gate,p.gate,i===5&&practical)
 const e=i===6?flowRates(p):null,s=i===4?signal(p):null
 const hist=i===1&&r.length?stats(r.map(x=>x.row[0]),p.bins):null
 const selected=i===3?r.filter(({row:[iso,,mode]})=>iso===p.iso&&mode===(p.source==='Source on'?'gross':'background')):[]
 const mca=i===3&&p.mode==='MCA'
 const batch=mca?selected.slice(-256):selected
 const simultaneous=mca&&batch.length===256&&batch.every((b,j)=>b.frames&&b.row[1]===j/64)
 const spectrum=batch.map(x=>x.row)
 const heights=new Map()
 for(const [,b,,n] of spectrum)heights.set(b,n)
 const maxHeight=Math.max(1,...heights.values())
 return (k,t)=>{
  if((i===1&&k===1)||(i===5&&k!==2)){
   eventChart(c,timed,timed.end*t,i===5&&k&&!practical?p.tau/1e6:0,practical)
   return timed.events.length?'Simulated timestamps · '+(timed.truncated?'first '+timed.events.length+' arrivals':'complete gate'):'No matching timestamps · acquire a simulated gate'
  }
  const {g,line,text,dot,glow,box,guide}=tools(c,240)
  const x=38+684*t
  const reveal=(fn,col,limit=t)=>{
   g.beginPath();g.strokeStyle=col;g.lineWidth=3.2
   for(let j=0;j<=Math.floor(420*limit);j++)g.lineTo(38+j*684/420,fn(j/420))
   g.stroke()
  }
  if(i===1&&k===2){
   if(!hist){text('Run a series to build the histogram',380,115,ink,24,'center');return 'Waiting for completed gates'}
   const n=Math.floor(t*r.length),counts=hist.hist.map(()=>0)
   for(let j=0;j<n;j++){
    const b=hist.hist.findIndex(([lo,hi])=>r[j].row[0]>=lo&&r[j].row[0]<=hi)
    if(b>=0)counts[b]++
   }
   const normal=hist.m>=20,dy=130/Math.max(1,...hist.hist.flatMap(a=>a.slice(2,normal?5:4))),w=684/counts.length
   guide()
   counts.forEach((v,j)=>{if(v)box(40+w*j,192-dy*v,w-4,v*dy,'#65a5f6',3)})
   for(const col of normal?[3,4]:[3])if(!practical)hist.hist.forEach((h,j)=>{
    if(j)line(38+w*(j-.5),192-hist.hist[j-1][col]*dy*n/r.length,38+w*(j+.5),192-h[col]*dy*n/r.length,col===3?teal:amber,3)
   })
   text('Gates  '+n+' / '+r.length,38,29,blue,20)
   if(!practical){text('Poisson',409,29,teal);if(normal)text('Gaussian',566,29,amber)}
   text(hist.hist[0][0],38,215);text('Counts per gate',380,215,ink,18,'center');text(hist.hist.at(-1)[1],722,215,ink,18,'right')
   return 'Completed gates in order · fixed bins'+(practical?'':' and final fitted mean')
  }
  if(i===4){
   const idx=[1,2,4][k],duration=Math.max(7*p.shape,2.1*p.shape+1),peak=[p.pulse*.001,Math.max(s.peak,p.upper),1][k]
   const y=a=>192-128*a/peak
   guide()
   if(k===1)for(const v of [p.lower,p.upper]){line(38,y(v),722,y(v),amber,1.8);text(fmt(v)+' V',715,y(v)-10,amber,15,'right')}
   const fn=u=>y(s.pulse(u*duration)[idx])
   reveal(fn,'#c6dafa',1);reveal(fn,blue)
   dot(x,fn(t),6,blue)
   text(['PRE output','Shaper · limits','Logic output'][k],38,26,ink,20)
   text(fmt(s.pulse(t*duration)[idx]*1000,1)+' mV',375,26,blue,20,'center')
   text(s.counted?'Accepted':s.pass?'Lead open':'Vetoed',720,26,s.counted?teal:amber,20,'right')
   text('0',38,217);text(fmt(duration)+' μs',720,217,ink,18,'right')
   return 'Same input pulse · '+fmt(t*duration,3)+' μs after arrival · independent vertical scales'
  }
  if(i===2&&k===2){
   const a=voltage(p.kv,p.threshold,p.amp),gain=a.gain,top=Math.max(gain,p.threshold)*1.25
   const y=v=>192-130*v/top,fn=u=>y(gain*(u*8)**2*Math.exp(2-u*8)/4)
   guide();line(38,y(p.threshold),722,y(p.threshold),amber)
   text('Threshold '+p.threshold,718,y(p.threshold)-13,amber,18,'right')
   reveal(fn,blue);dot(x,fn(t),5)
   text('Relative peak '+fmt(gain),38,27,blue,20)
   text('Noise '+fmt(a.noise)+' cps',720,27,amber,19,'right')
   text('Illustrative pulse shape',380,217,ink,18,'center')
   return 'Model response · '+fmt(a.signal/125*100,1)+'% signal acceptance at '+Math.round(p.kv*1000)+' V'
  }
  if(i===3&&k===2){
   guide()
   const n=mca?spectrum.length:Math.floor(t*spectrum.length)
   const rows=new Map()
   const frame=Math.floor(128*t)
   for(let j=0;j<n;j++){const [,b,,v]=spectrum[j];rows.set(b,simultaneous?batch[j].frames[frame]:v)}
   const X=b=>38+684*b/4
   for(const [b,value] of rows){
    const h=126*value/maxHeight
    if(h)box(X(b),192-h,mca?2.5:3.2,h,teal,0)
   }
   const mark=simultaneous?Math.floor(p.blv*64)/64:mca?Math.min(255,Math.floor(t*256))/64:spectrum[n-1]?.[1]??p.blv
   line(X(mark),53,X(mark),193,amber,2)
   text(p.iso+' · '+p.mode,38,28,ink,20)
   text(p.source==='Background'?'Background':'Gross counts',722,28,teal,18,'right')
   text('0 V',38,216);text('4 V',722,216,ink,18,'right')
   text((mca?(simultaneous?'Selected channel ':'Channel ')+Math.floor(mark*64):'BLV '+fmt(mark)+' V')+' · '+(rows.get(mark)??'—')+' counts',380,216,blue,19,'center',485)
   if(!spectrum.length)return 'Acquire a spectrum for the selected exposure'
   if(simultaneous)return '256 channels acquired simultaneously · '+fmt(p.gate*frame/128,3)+' / '+p.gate+' s · '+[...rows.values()].reduce((a,b)=>a+b,0)+' counts'
   if(mca)return 'Channel inspection · no common timestamp history'
   const peak=examplePeak??(energies[p.iso][1]+18)*pulseScale(p)/470
   const pass=peak>=mark&&peak<mark+p.window
   return 'Scan replay · '+n+' of '+spectrum.length+' gates'+(n&&!practical&&p.source==='Source on'?' · '+fmt(peak,3)+(examplePeak==null?' V peak center ':' V example ')+(pass?'inside':'outside')+' window':'')
  }
  if(i===5){
   const a=gate?.row.at(-1),b=gate?.lost
   if(a==null||b==null||practical){text(practical?'Compare the four gate rates':'Acquire a timed gate',380,116,ink,25,'center');return 'Recovery model · '+p.position}
   const total=Math.max(1,a+b)
   for(const [j,name,val,color] of [[0,'Incoming',a+b,blue],[1,'Accepted',a,teal],[2,'Missed',b,amber]]){
    const y=47+j*71
    text(name,26,y,color,20);box(168,y-12,416,24,'#e2edf9')
    if(val*t)box(168,y-12,416*t*val/total,24,color)
    text(val,720,y,ink,22,'right')
   }
   return 'Whole gate · '+p.position+' · '+fmt(a/p.gate)+' cps observed · bar reveal'
  }
  if(i===6){
   const a=p.angle*Math.PI/180,d=Math.min(288,111/Math.max(.01,Math.abs(Math.sin(a))),92*p.distance/p.radius)
   const sx=335-d*Math.cos(a),sy=120-d*Math.sin(a),radius=d*p.radius/p.distance
   const on=p.source==='Source on'
   if(on){
    g.beginPath();g.moveTo(sx,sy);g.lineTo(335,120-radius);g.lineTo(335,120+radius);g.fillStyle='#358df331';g.fill()
    for(let j=-3;j<=3;j++){
     const phase=(t+j/7+1)%1,dy=120+radius*j/3
     line(sx,sy,335,dy,'#8ab5e5',1)
     dot(sx+(335-sx)*phase,sy+(dy-sy)*phase,3.8,blue)
    }
    dot(sx,sy,9,amber)
   }
   line(335,120-radius,335,120+radius,teal,8)
   text(on?p.iso+' · '+p.distance+' cm · '+p.angle+'°':'Source removed',26,218,ink,17)
   const levels=[['Emitted',e.emitted],['At window',e.incident],['Before losses',e.rate]]
   for(let j=0;j<=k;j++){
    const y=38+j*70
    text(levels[j][0],390,y,j===k?blue:ink,18)
    if(!practical)text(on?fmt(levels[j][1],1)+' /s':'—',722,y+25,teal,20,'right')
   }
   return 'Source model · selected rays only · '+(on&&!practical?fmt(e.g*100,3)+'% geometric acceptance':'background counted separately')
  }
  // Detector close-up. Particle paths and density are explanatory only.
  const gm=i===1
  box(64,47,630,130,'#24415f',25);box(74,57,610,110,'#e5f1fe',18)
  if(gm){
   line(83,112,678,112,amber,4)
   for(let j=0;j<23;j++){
    const u=clamp((t-j*.009)*1.45),a=j*2.4
    const dx=250+73*Math.cos(a)
    dot(dx,112+Math.sin(a)*46*(1-u),4,blue)
    dot(dx,112+Math.sign(Math.sin(a))*(9+39*u),3.6,amber)
   }
   if(t>.42)glow(249,112,43*Math.sin(Math.PI*(t-.42)/.58)+1,'#079bec')
   text('Electrons → wire',104,209,blue);text('Positive ions → wall',440,209,amber)
  }else{
   box(77,59,151,106,'#c6defb',12);box(229,57,8,110,teal,3)
   const gain=i===2?voltage(p.kv,p.threshold,p.amp).gain:pulseScale(p)
   for(let j=0;j<8;j++)box(256+j*54,j%2?74:144,30,9,purple,4)
   if(!k){
    line(29,112,139,112,amber,3);glow(29+110*clamp(t*3),112,18,'#e88716')
    for(let j=0;j<18&&t>.31;j++){
     const u=clamp((t-.31)*1.52)
     dot(139+u*91,112+Math.sin(j*2.7)*u*47,3.5,blue)
    }
    if(t>.31)glow(139,112,Math.max(2,50*(1-t)),'#2581fa')
   }else{
    for(let j=0;j<Math.min(50,1+Math.floor(gain*t*t*42));j++){
     const u=clamp(t-j*.002)
     dot(234+u*442,112+28*Math.sin(Math.PI*(u*442-10)/54)+6*Math.sin(j*8),3.4,blue)
    }
    text('Relative gain '+fmt(gain,3),718,22,blue,18,'right')
   }
   text('Crystal',114,207,blue);text('Photocathode',212,207,teal,17);text('Dynodes',502,207,purple)
  }
  return gm?'Illustration · avalanche and ion drift':p.source==='Background'?'Illustration · background interaction':i===3?'Illustrative full absorption · '+energies[p.iso][1]+' keV':'Illustration · light to charge'
 }
}
