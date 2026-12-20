import {timeline} from './timeline.js'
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
 if(i===4){if(!p.power)missing.push('NIM power');p.wires.forEach((v,k)=>{if(!v)missing.push(['Input','Preamp output','Amplifier output','Logic output'][k])})}
 return missing
}
export function partsPanel(i,p,db,act,rebuild,references,locked,practical,initial){
 const set=inventory(i,p,db)
 let selected=set.some(x=>x.id===initial)?initial:set[0].id,yaw=-.42,tilt=.31,zoom=1
 modal('Apparatus · '+(i===3?p.mode:i===4?(p.train==='Periodic'?'Test pulser':'Detector input'):'Station '+i),
 '<div id="partsGrid"><div id="partList"></div><section><select id="partSelect" aria-label="Select component"></select><div class="partStage"><canvas id="solid" width="720" height="340" aria-label="Rotatable illustrative component"></canvas><div id="partTools"></div></div><div id="partInfo"></div><div class="modalActions" id="partActions"></div></section></div><div class="modalActions" id="resources"></div>')
 const draw=()=>drawPart($('solid'),set.find(x=>x.id===selected),yaw,tilt,zoom)
 const action=(id,title,fn)=>btn(id,title,fn,null,'soft')
 const choose=id=>{
  selected=id;let x=set.find(v=>v.id===id)
  $('partSelect').value=id
  for(let el of $('partList').children)el.setAttribute('aria-pressed',el.id==='part-'+id)
  draw()
  const lead=leads.includes(x.shape),on=!disconnected(x,i,p)
  $('partInfo').innerHTML='<h3>'+x.name+' × '+x.qty+'</h3><p>'+x.role+'.</p><p class="route">'+x.link+'</p><p>'+x.axis+' · '+x.dimensions+'</p><p class="note">'+(x.article?'PHYWE '+x.article+' reference · representative model':'Teaching model · exact identity unresolved')+'<br>'+(x.url?'<a href="'+x.url+'" target="_blank" rel="noopener">'+(x.url.includes('www.phywe.com')?'Catalogue':x.ref)+' ↗</a>':x.ref)+'</p>'
  let controls=$('partActions');controls.replaceChildren()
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
   let b=action('operate',title||({paper:'Save scope grid',distance:'Adjust distance',inside:'See inside',START:'Single gate',AUTO:'Acquire',signal:'View signal',expose:'Move source',power:p.power?'Switch NIM off':'Switch NIM on',patch:'Patch panel'})[x.action]||'Operate',()=>{
    close()
    if(x.action==='paper')return paper(p)
    if(x.action==='distance'){let d=$('distanceN');d?.focus();d?.select();return}
    act(x.action)
   })
   b.disabled=locked;controls.append(b)
  }
  if(lead||id==='bias')controls.append(document.createTextNode(biasText(x,p,on)))
  if(!practical&&!locked){
   let value=({timer:p.gate+' s',watch:p.gate+' s gate',scale:p.distance+' cm · '+p.angle+'°',scope:p.scale+' V/div · '+p.time+' µs/div',mca:'256 bins · '+p.gate+' s',crystal:p.iso+' · '+p.distance+' cm',tube:p.distance+' cm · '+p.angle+'°',pmt:i===4?'Shared supply '+(p.power?'on':'off'):Math.round(p.kv*1000)+' V',tap:'Choose Attenuated PRE on the scope'})[id]
   if(value&&!['timer','scale'].includes(id))controls.append(document.createTextNode(value))
  }
  for(const q of set){let e=$('part-'+q.id);e.classList.toggle('off',!!disconnected(q,i,p)||q.id==='bias'&&!!p.biasOff)}
 }
 function biasText(x,p,on){return x.id==='bias'?(p.biasOff?'Off':'500 V reference'):on?'Connected':'Open circuit'}
 for(let x of set){$('partSelect').add(new Option(x.name,x.id));$('partList').append(action('part-'+x.id,x.name+(x.qty>1?' × '+x.qty:''),()=>choose(x.id)))}
 $('partSelect').onchange=e=>choose(e.target.value)
 $('partTools').append(action('flat','2D',()=>{yaw=tilt=0;zoom=1;draw()}),action('isoView','3D',()=>{yaw=-.42;tilt=.31;zoom=1;draw()}),action('turn','Rotate',()=>{yaw+=.5;draw()}),action('closer','Zoom',()=>{zoom=zoom===1?1.4:1;draw()}))
 const c=$('solid');c.onpointerdown=e=>c.setPointerCapture(e.pointerId)
 c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId)){yaw+=e.movementX*.015;tilt=Math.max(-1.45,Math.min(1.45,tilt+e.movementY*.015));draw()}}
 $('resources').append(action('references','Reference notes',()=>{close();references()}),action('listFile','Save inventory',()=>download('station-'+i+'.json',JSON.stringify(set,null,2),'application/json')))
 if(i===4||i===3){let b=action('swapBench',i===3?(p.mode==='MCA'?'Use SCA':'Use MCA'):(p.train==='Periodic'?'Use detector':'Use pulser'),()=>{close();act(i===3?'mode':'train')});b.disabled=locked;$('resources').append(b)}
 choose(selected);$('part-'+selected)?.scrollIntoView({block:'nearest'})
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
 if(i===3){let e=energies[p.iso][1],u=(e+18)*pulseScale(p)/470;return [['Scintillator','E → light',p.iso+' · '+e+' keV full absorption. Single-scatter Compton edge '+f(e*(1-1/(1+2*e/511)))+' keV.'],['PMT','Light → charge → V',f(u,3)+' V expected peak center in the synthetic response.'],[p.mode,p.mode==='MCA'?'Bin = floor(64 V)':'BLV ≤ V < BLV + ΔV',p.mode==='MCA'?(u>=4?'Peak center above full scale. Reduce gain.':'Zero-based bin '+Math.floor(u*64)+' of 256. All bins share one gate.'):'A center at '+f(u,3)+' V is '+(u>=p.blv&&u<p.blv+p.window?'inside':'outside')+' this window. Finite peak width spreads the counts.']]}
 if(i===4){let s=signal(p);return [['Preamp','Q → V',f(s.pulse(0)[1]*1000)+' mV at the preamp output.'],['Shaper','Vₚ = G × Vᵢ',f(s.peak)+' V unipolar peak'+(s.saturated?' after clipping.':'.')],['Analyzer','LLD < Vₚ < ULD',(s.counted?'The scaler receives a logic pulse.':'Check the window and signal path.')+' '+(p.train==='Periodic'?f(1000/p.period)+' kHz input.':'Random arrivals have no fixed period.')]]}
 if(i===5){const row=records.findLast(x=>x.row[0]===p.position);return [['Incoming','n = n₁ + n₂ + b',p.position+' · '+f(v.input)+' cps expected for the selected sources and background.'],['Recovery','m = n / (1 + nτ)',p.tau+' µs blind interval. '+f(v.registered)+' cps expected after losses.'],['Correction','n = m / (1 − mτ)',row?.lost!=null?row.row[1]+' accepted and '+row.lost+' missed in the last matching gate.':'Use gross rates and correct background separately.']]}
 const a=flowRates(p)
 return [['Emission','S = A₀ 2^(−t/T½) Y',f(a.activity)+' Bq × '+f(a.yieldPer,4)+' gives '+f(a.emitted)+' quanta/s for the source.'],['Window','G = Ω / 4π',f(a.g*100,3)+'% intercept the aperture. '+f(a.incident)+' quanta/s before transmission losses with source inserted.'],['Response','εabs = G × εint',f(a.intrinsic*100)+(p.atten||p.transmission<100?'% effective intrinsic → ':'% intrinsic → ')+f(a.absolute*100,4)+'% absolute before count losses. '+f(v.registered)+' cps expected with current exposure.']]
}
export function tracePanel(i,p,r,practical){
 const steps=stepsFor(i,p,r)
 const hints=['','Which changes faster with exposure, the mean or the standard deviation?','Check the background at each voltage before choosing a plateau.','Use the cobalt peak separation. Check the sign of the calibration slope.','Follow one pulse. Where does the analog signal become logic?','Convert all four mean counts to rates. Which measurements include background?','Distinguish the quanta emitted from the quanta reaching the window.']
 modal('Follow the signal','<div id="pathway"></div><canvas id="timeline" width="720" height="215" aria-label="Signal sequence" style="width:100%;background:#f7fbff;border-radius:12px"></canvas><div class="pathText" aria-live="polite"></div><div class="modalActions" id="pathKeys"></div><p class="note">Explanatory steps · timing is illustrative. '+(practical?'Practical hints only.':'Predictions use the teaching model.')+'</p>')
 let k=0,timer,frame
 const paint=timeline($("timeline"),i,p,r,practical)
 const path=$('pathway'),ex=document.querySelector('.pathText')
 function render(){
 cancelAnimationFrame(frame)
 const t0=performance.now()
 function tick(t){let u=Math.min(1,Math.max(0,(t-t0)/1950));paint(k,u);if(u<1)frame=requestAnimationFrame(tick)}
 if(timer&&!matchMedia('(prefers-reduced-motion: reduce)').matches)tick(t0);else paint(k,1)
 path.replaceChildren(...steps.map(([name],j)=>btn('beat'+j,name,()=>{pause();k=j;render()},null,j===k?'main':'soft')))
 ex.innerHTML='<strong>'+steps[k][1]+'</strong><p>'+(practical?hints[i]:steps[k][2])+'</p>'
 $('prevBeat').disabled=k===0;$('nextBeat').disabled=k===2
 }
 function pause(){clearInterval(timer);cancelAnimationFrame(frame);timer=null;paint(k,1);$('autoBeat').textContent='Play'}
 $('pathKeys').append(btn('prevBeat','Previous',()=>{pause();k--;render()}),btn('autoBeat','Play',()=>{if(timer)return pause();if(k===2)k=0;$('autoBeat').textContent='Pause';timer=setInterval(()=>{if(k>=2)return pause();k++;render()},2500);render()}),btn('nextBeat','Next',()=>{pause();k++;render()}))
 document.querySelector('dialog').addEventListener('close',()=>{clearInterval(timer);cancelAnimationFrame(frame)},{once:true});render()
}

