import {player} from './playback.js'
import {timeline} from './timeline.js'
import {describePart,explainIn,inspectionSet} from './inspection.js'
import {inventory,openLinks} from './inventory.js'
import {drawPart} from './parts.js'
import {modal,close,$,btn,download} from './ui.js'
import {scope,f} from './analysis.js'
import {flowRates,voltage,signal,energies,pulseScale,avg} from './physics.js'
import {response} from './acquire.js'
import {taskFor} from './survey.js'
const leads=['power','data','signal','bias']
const patches=['in','shape','disc','logic']
const disconnected=(x,i,p)=>i===4&&patches.includes(x.id)?!p.wires[patches.indexOf(x.id)]:p.unplugged?.includes(x.id)
export function check(i,p){
 let missing=openLinks(i,p).filter(x=>i!==4||!['ch1','ch2','feed1'].includes(x.id)).map(x=>x.name)
 if(i===3&&p.mode==='SCA'&&!p.power)missing.push('NIM power')
 if(i===4&&p.train==='Periodic'&&p.pulserOff)missing.push('Pulser power')
 if(i===4&&p.train!=='Periodic'&&p.detectorOff)missing.push('Detector bias')
 if(i===4){if(!p.power)missing.push('NIM power');p.wires.forEach((v,k)=>{if(!v)missing.push(['Input','Preamp output','Amplifier output','Logic output'][k])})}
 return missing
}
export function partsPanel(i,p,db,act,rebuild,references,locked,practical,initial,inspect={}){
 const reading=!!inspect.reading
 const set=reading?inspectionSet(i,p,db):inventory(i,p,db)
 let selected=set.some(x=>x.id===initial)?initial:set[0].id,yaw=-.42,tilt=.31,zoom=1
 modal(reading?'Equipment inspector':'Apparatus · '+(i===3?p.mode:i===4?(p.train==='Periodic'?'Test pulser':'Detector input'):'Station '+i),
 '<div id="partsGrid"><div id="partList"></div><section><select id="partSelect" aria-label="Select component"></select><div class="partStage"><canvas id="solid" width="720" height="340" aria-label="Rotatable illustrative component"></canvas><div id="partTools"></div></div><div id="partInfo"></div><div class="modalActions" id="partActions"></div></section></div><div class="modalActions" id="resources"></div>')
 const grid=$('partsGrid')
 const dlg=grid.closest('dialog')
 if(reading){
  grid.classList.add('inspectOnly')
  const d=document.createElement('details')
  d.className='partScience'
  d.innerHTML='<summary>Inspect model</summary>'
  const panel=grid.querySelector('.partStage')
  d.append(panel);$('partInfo').after(d)
  grid.querySelector('section').prepend($('partSelect'))
  $('resources').hidden=true
 }
 const draw=()=>drawPart($('solid'),set.find(x=>x.id===selected),yaw,tilt,zoom)
 const action=(id,title,fn)=>btn(id,title,fn,null,'soft')
 const choose=id=>{
  selected=id;let x=set.find(v=>v.id===id)
  $('partSelect').value=id
  for(let el of $('partList').children)el.setAttribute('aria-pressed',el.id==='part-'+id)
  draw()
  const lead=leads.includes(x.shape),on=!disconnected(x,i,p)
  const info=describePart(i,p,x,db,initial===id?inspect.control:'')
  explainIn($('partInfo'),x,info,practical)
  if(reading&&id!==initial)inspect.clear?.()
  if(reading)dlg.scrollTop=0
  let controls=$('partActions');controls.replaceChildren()
  if(inspect.physics)controls.append(action('inspectPhysics','Follow the physics',()=>inspect.physics(id)))
  if(reading){
   if(inspect.cut&&['tube','pmt','crystal','socket'].includes(id))controls.append(action('inspectCut','Cutaway',inspect.cut))
   if(inspect.trace)controls.append(action('inspectTrace','Follow signal',inspect.trace))
   if(inspect.tutor)controls.append(action('inspectTutor','Ask tutor',()=>inspect.tutor(x,info)))
   if(inspect.replay)controls.append(action('inspectReplay','Replay step',inspect.replay))
   return
  }
  if(lead||id==='bias'){
   const bias=id==='bias'
   const toggle=action('toggleLead',bias?p.biasOff?'Enable 500 V':'Disable 500 V':on?'Disconnect':'Reconnect',()=>{
    if(i===4&&patches.includes(id)){close();act('wire:'+patches.indexOf(id));return}
    if(bias)p.biasOff=!p.biasOff
    else p.unplugged=on?[...p.unplugged||[],id]:p.unplugged.filter(k=>k!==id)
    rebuild();choose(id)
   })
   toggle.disabled=locked;controls.append(toggle)
  }else if(x.action){
   const dial=x.action.startsWith('tune:')?$(x.action.slice(5)):null
   const title=dial?'Adjust · '+dial.value+' '+(dial.dataset.unit||''):null
   let b=action('operate',title||({paper:'Save scope grid',distance:'Adjust distance',inside:'See inside',START:'Single gate',AUTO:'Acquire',signal:'View signal',expose:'Move source',pulser:p.pulserOff?'Enable pulser':'Disable pulser',detectorBias:p.detectorOff?'Enable bias':'Disable bias',power:p.power?'Switch NIM off':'Switch NIM on',patch:'Patch panel'})[x.action]||'Operate',()=>{
    close()
    if(x.action==='paper')return paper(p)
    if(x.action==='distance'){let d=$('distanceN');d?.focus();d?.select();return}
    act(x.action)
   })
   b.disabled=locked;controls.append(b)
  }
  if(lead||id==='bias')controls.append(document.createTextNode(biasText(x,p,on)))
  if(!practical&&!locked){
   let value=({timer:p.gate+' s',watch:p.gate+' s gate',scale:p.distance+' cm · '+p.angle+'°',scope:p.scale+' V/div · '+p.time+' µs/div',mca:'256 bins · '+p.gate+' s',crystal:p.iso+' · '+p.distance+' cm',tube:p.distance+' cm · '+p.angle+'°',pmt:i===4?'Detector bias '+(p.power&&!p.detectorOff&&!p.unplugged?.some(x=>x==='feed0'||x==='hvlead')?'on':'off'):Math.round(p.kv*1000)+' V',tap:'Choose Attenuated PRE on the scope'})[id]
   if(value&&!['timer','scale'].includes(id))controls.append(document.createTextNode(value))
  }
  for(const q of set){let e=$('part-'+q.id);e.classList.toggle('off',!!disconnected(q,i,p)||q.id==='bias'&&!!p.biasOff)}
 }
 function biasText(x,p,on){return x.id==='bias'?(p.biasOff?'Off':'500 V reference'):on?'Connected':'Open circuit'}
 for(let x of set){$('partSelect').add(new Option(reading?x.name.replace(' · simulated source',''):x.name,x.id));$('partList').append(action('part-'+x.id,x.name+(x.qty>1?' × '+x.qty:''),()=>choose(x.id)))}
 $('partSelect').onchange=e=>choose(e.target.value)
 $('partTools').append(action('flat','2D',()=>{yaw=tilt=0;zoom=1;draw()}),action('isoView','3D',()=>{yaw=-.42;tilt=.31;zoom=1;draw()}),action('turn','Rotate',()=>{yaw+=.5;draw()}),action('closer','Zoom',()=>{zoom=zoom===1?1.4:1;draw()}))
 const c=$('solid');c.onpointerdown=e=>c.setPointerCapture(e.pointerId)
 c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId)){yaw+=e.movementX*.015;tilt=Math.max(-1.45,Math.min(1.45,tilt+e.movementY*.015));draw()}}
 $('resources').append(action('references','Reference notes',()=>{close();references()}),action('listFile','Save inventory',()=>download('station-'+i+'.json',JSON.stringify(set,null,2),'application/json')))
 const route=action('leadPanel','Connections',()=>{close();act('sockets')})
 route.disabled=locked;$('resources').append(route)
 if(i===4||i===3){let b=action('swapBench',i===3?(p.mode==='MCA'?'Use SCA':'Use MCA'):(p.train==='Periodic'?'Use detector':'Use pulser'),()=>{close();act(i===3?'mode':'train')});b.disabled=locked;$('resources').append(b)}
 choose(selected);if(!reading)$('part-'+selected)?.scrollIntoView({block:'nearest'})
}
export function paper(p){
 const s=scope(p),strokes=s.g.series.slice(0,2).map((q,j)=>'<polyline clip-path="url(#frame)" fill="none" stroke="'+(j?'#b25b16':'#0960a3')+'" stroke-width="2" points="'+q.points.map(([x,y])=>[70+80*(1+x/p.time),310-80*y/p.scale].join(',')).join(' ')+'"/>').join('')
 let lines='';for(let i=0;i<=50;i++)lines+='<path stroke="'+(i%5?'#dce7ef':'#9cb7c8')+'" d="M'+(70+i*16)+' 70v480'+(i<=30?' M70 '+(70+i*16)+'h800':'')+'"/>'
 download('oscilloscope.svg','<svg xmlns="http://www.w3.org/2000/svg" width="940" height="630"><defs><clipPath id="frame"><rect x="70" y="70" width="800" height="480"/></clipPath></defs><rect width="100%" height="100%" fill="white"/><g font-family="Arial" font-size="17" fill="#193855"><text x="70" y="39">Simulated traces · '+p.time+' µs/div · '+p.scale+' V/div · CH1 blue '+s.g.series[0].label+' · CH2 amber '+s.g.series[1].label+'</text>'+lines+strokes+'<text x="70" y="590">Zero volts at midline · time zero at first interior division · '+(s.found?'triggered':'free run')+'</text></g></svg>','image/svg+xml')
}
export function stepsFor(i,p,records){
 const v=response(i,p,taskFor(i,p)),T=p.gate
 if(i===1){let n=v.input*T;return [['Arrivals','λ = R × t',f(v.input)+' cps × '+T+' s gives '+f(n)+' expected counts.'],['Gate','N ~ Poisson(λ)',records.length?'Latest completed gate recorded '+records.at(-1).row[0]+' counts.':'Start a gate to record a sample.'],['Spread','σ / λ = 1 / √λ',n?f(100/Math.sqrt(n))+'% expected relative spread. Quadrupling exposure halves it.':'Undefined at zero expectation.']]}
 if(i===2){let a=voltage(p.kv,p.threshold,p.amp);return [['PMT','G ∝ V⁷',f(p.kv*1000)+' V gives '+f(a.gain,3)+'× combined gain in this model.'],['Discriminator','G versus threshold','At '+p.threshold+' relative threshold, '+f(100*a.signal/125)+'% of the reference response passes.'],['Scaler','C = (N − B) / t',f(a.noise)+' cps background. Compare paired gates and check the uncertainty before choosing a stable region.']]}
 if(i===3){let e=energies[p.iso][1],u=(e+18)*pulseScale(p)/470;return [['Scintillator','E → light',p.iso+' · '+e+' keV full absorption. Single-scatter Compton edge '+f(e*(1-1/(1+2*e/511)))+' keV.'],['PMT','Light → charge → V',f(u,3)+' V expected peak center in the synthetic response.'],[p.mode,p.mode==='MCA'?'Bin = floor(64 V)':'BLV ≤ V < BLV + ΔV',p.mode==='MCA'?(u>=4?'Peak center above full scale. Reduce gain.':'The '+e+' keV reference peak is centered in bin '+Math.floor(u*64)+'. The orange marker shows the inspected channel. All 256 bins share one gate.'):'A center at '+f(u,3)+' V is '+(u>=p.blv&&u<p.blv+p.window?'inside':'outside')+' this window. Finite peak width spreads the counts.']]}
 if(i===4){let s=signal(p);return [['Preamp','Q → V',f(s.pulse(0)[1]*1000)+' mV at the preamp output.'],['Shaper','Vₚ = G × Vᵢ',f(s.peak)+' V unipolar peak'+(s.saturated?' after clipping.':'.')],['Analyzer','LLD < Vₚ < ULD',(s.counted?'The scaler receives a logic pulse.':'Check the window and signal path.')+' '+(p.train==='Periodic'?f(1000/p.period)+' kHz input.':'Random arrivals have no fixed period.')]]}
 if(i===5){const row=records.findLast(x=>x.row[0]===p.position);return [['Incoming','n = Σ nᵢ + b',p.position+' · '+f(v.input)+' cps expected for the selected sources and background.'],['Recovery','m = n / (1 + nτ)',p.tau+' µs blind interval. '+f(v.registered)+' cps expected after losses.'],['Correction','n = m / (1 − mτ)',row?.lost!=null?row.row[1]+' accepted and '+row.lost+' missed in the last matching gate.':'Use gross rates and correct background separately.']]}
 const a=flowRates(p)
 return [['Emission','S = A₀ 2^(−t/T½) Y',f(a.activity)+' Bq × '+f(a.yieldPer,4)+' gives '+f(a.emitted)+' quanta/s for the source.'],['Window','G = Ω / 4π',f(a.g*100,3)+'% intercept the aperture. '+f(a.incident)+' quanta/s before transmission losses with source inserted.'],['Response','εabs = G × εint',f(a.intrinsic*100)+(p.atten||p.transmission<100?'% effective intrinsic → ':'% intrinsic → ')+f(a.absolute*100,4)+'% absolute before count losses. '+f(v.registered)+' cps expected with current exposure.']]
}
export function tracePanel(i,p,r,practical,origin){
 const steps=stepsFor(i,p,r)
 if(i===2){
  const a=voltage(p.kv,p.threshold,p.amp)
  steps[0]=['Scintillation','Energy → light','A deposition in NaI(Tl) creates a light flash. The photocathode converts a fraction of the photons to electrons.']
  steps[1]=['Gain','G = A × (V / 900 V)⁷',Math.round(p.kv*1000)+' V and amplifier gain '+p.amp+' give '+f(a.gain,3)+'× relative gain in this model.']
  steps[2]=['Threshold','R = Rₛ + Rᵦ','Relative threshold '+p.threshold+' · '+f(a.noise)+' cps background. The example shows a reference pulse. Acceptance is statistical.']
 }
 if(i===3&&p.mode==='SCA')steps[2][2]='The orange marker follows each recorded lower threshold. The analyzer accepts a window '+f(p.window,3)+' V wide. Peak width spreads events across the scan.'
 if(i===3&&p.source==='Background')steps.forEach((s,j)=>s[2]=['Background events can deposit energy in the crystal while the source is removed.','The PMT and amplifier still process these events.','Compare equal exposure times before subtracting the background.'][j])
 if(i===6&&p.source==='Background')steps.forEach(s=>s[2]='The source is removed. The counter measures background only. Insert the source to examine the signal.')
 const hints=['','How does a longer gate affect relative spread?','Compare the signal peak with the discriminator setting.','Which calibration anchors determine the voltage scale?','Where does the pulse become a logic signal?','Compare the four measured rates. Which include background?','Which fraction of the emitted radiation reaches the window?']
 modal('Follow the signal','<div id="pathway"></div><canvas id="timeline" width="1520" height="480" role="img"></canvas><div id="filmInfo"></div><div id="pathKeys"></div><div class="pathText" aria-live="polite"><strong></strong><p></p></div><p class="note" id="filmSource"></p>')
 $('filmSource').textContent='Explanatory playback · '+({Imported:'imported rows',Demo:'simulated demo',Simulation:'simulation', 'Manual example':'manual example'}[origin]||'simulation')+' · paths and playback speed are illustrative.'
 const paint=timeline($('timeline'),i,p,r,practical)
 const path=$('pathway'),ex=document.querySelector('.pathText')
 let active=-1,term=-1
 const stops=[1/3,2/3]
 const buttons=steps.map(([title],j)=>btn('beat'+j,title,()=>transport.seek((j+.64)/3),null,'soft'))
 path.append(...buttons)
 function frame(u,playing){
  const k=Math.min(2,Math.floor(u*3)),t=u*3-k
  if(k!==active){
   active=k;term=-1
   buttons.forEach((b,j)=>{b.className=j===k?'main':'soft';b.setAttribute('aria-pressed',j===k)})
   const eq=ex.querySelector('strong')
   eq.replaceChildren()
   // Keep grouped denominators and units together. Only physical terms light up.
   const terms=steps[k][1].match(/\([^)]*\)⁷?|[^ ]+/gu)
   for(const word of terms){
    const span=document.createElement('span');span.textContent=word
    eq.append(span,' ')
   }
   ex.querySelector('p').textContent=practical?hints[i]:steps[k][2]
   $('timeline').setAttribute('aria-label',steps[k][0]+' · '+ex.querySelector('p').textContent)
   if(playing&&!matchMedia('(prefers-reduced-motion: reduce)').matches)$('timeline').animate([{opacity:.35,transform:'translateY(5px) scale(.98)'},{opacity:1,transform:'none'}],{duration:320})
  }
  const spans=Array.from(ex.querySelector('strong').children).filter(s=>!['=','/','+','×','≤','<','→','~','∝'].includes(s.textContent))
  const j=Math.min(spans.length-1,Math.floor(t*spans.length))
  if(term!==j){term=j;Array.from(spans).forEach((s,l)=>s.classList.toggle('lit',l===j))}
  const caption=paint(k,t)
  if($('filmInfo').textContent!==caption)$('filmInfo').textContent=caption
 }
 const transport=player($('pathKeys'),{seconds:15,start:matchMedia('(prefers-reduced-motion: reduce)').matches?.2:0,paint:frame,id:'autoBeat',steps:stops})
 const back=$('pathKeys').querySelector('[data-back]'),next=$('pathKeys').querySelector('[data-next]')
 back.id='prevBeat';next.id='nextBeat'
 back.onclick=()=>transport.seek((Math.max(0,active-1)+.64)/3)
 next.onclick=()=>transport.seek(active===2?1:(active+1.64)/3)
 document.querySelector('dialog').addEventListener('close',()=>transport.dispose(),{once:true})
}
