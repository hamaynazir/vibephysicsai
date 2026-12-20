import {partsPanel,tracePanel,check,paper} from './workshop.js'
import {inventory} from './inventory.js'
import {renderStudy} from './investigations.js'
import {displayState,shortcuts} from './front.js'
import {bounds,normalize,choices,context,expectation,rangeOf,surveyPoint,surveyCSV} from './survey.js'
import {bench} from './bench.js'
import {plan,measure,series,defaults,schemas,parseCSV,sample} from './acquire.js'
import {analyze,scope,probes,f} from './analysis.js'
import {plot} from './plot.js'
import {lessons,guides} from './lessons.js'
import {tutor} from './tutor.js'
import {$,icon,btn,fill,seg,modal,close,toast,download,select,fields} from './ui.js'
import {renderToString} from '../../../vendor/katex.mjs'
const equipment=await (await fetch('equipment.json')).json()
let i=1,p,r,origin,data,free=false,view=0,tab=0,chart=0,table=0,peak=0,job,delay,prev='',last=0
import {notes,hints,predictions,symbols,questions,escapeText} from './learning.js'
import {calibration,random,fitSeeds,deadAnalysis,avg,sd,signal,voltage,efficiency,flowRates} from './physics.js'
import {insetGraphic} from './studio.js'
let track='Demonstration', responseNote='', reflection='',submitted=null,trialSummary='',trialRows=[],sequence=0
const practical=()=>track==='Practical', blind=()=>i===5&&practical()&&submitted===null
const snapshot=()=>({p,r,origin,track,responseNote,reflection,submitted,sequence,trialSummary,trialRows})
const saveState=()=>({...snapshot(),book:{...book,previous:null}})
function permit(){
 if(!r.length||origin==='Demo')return true
 if(!confirm('Start a new dataset? The current one will be kept in Notebook as the previous run.'))return false
 book.previous=structuredClone(snapshot())
 return true
}
function emptyRun(){
 r=[];origin='Simulation';submitted=null;trialSummary='';trialRows=[];sequence=0
 if(track==='Demonstration')track='Guided'
}
function restore(obj){
 ;({p,r,origin,track,responseNote,reflection,submitted,sequence,trialSummary,trialRows}=obj)
 p={...defaults(i),...p};book=obj.book||book;view=tab=chart=table=peak=0;controls();scene();update()
}
$('track').onchange=e=>{
 if(job||busy||!permit()){$('track').value=track;return}
 track=e.target.value;book={...newBook(),previous:book.previous}
 switchTo(i,true)
}
$('inset').onclick=()=>interact('inside')
function promptNote(key){
 let prediction=key===1
 modal(prediction?'Predict':'Interpret','<p>'+(prediction?predictions[i]:lesson().quiz[0])+'</p><textarea id="draft" aria-label="Student notes" maxlength="4000">'+escapeText(prediction?responseNote:reflection)+'</textarea><button class="main" id="keepNote">Add to notebook</button>')
 $('keepNote').onclick=()=>{if(prediction)responseNote=$('draft').value;else reflection=$('draft').value;close();update()}
}
function journey(){
 let current=job?2:!r.length?responseNote?2:1:tab===2?5:reflection?6:3
 $('journey').replaceChildren(...['Setup','Predict','Acquire','Analyze','Calculate','Interpret','Export'].map((name,k)=>{
 let b=btn('step'+k,'<span>'+((k===1&&responseNote||k===5&&reflection)?'✓':k+1)+'</span>'+name,()=>{
 if(k===0||k===2){let target=k===0?$('controls'):$('actions');target.scrollIntoView({block:'center'});target.querySelector('button:not(:disabled),input:not(:disabled),select:not(:disabled)')?.focus();return}
 if(k===1||k===5)return promptNote(k)
 if(k===6)return files()
 tab=k===3?0:2;update();$('results').scrollIntoView({block:'start'})
 },null,k===current?'current':'')
 return b
 }))
}
function trialStudy(){
 if(blind()||job||busy)return
 let values=[]
 for(let j=0;j<30;j++){
 let set=series(5,{...p,seed:(p.seed+100000+j*193)>>>0})
 let d=deadAnalysis(['Sr 1','Sr 2','Both','Background'].map(s=>set.filter(o=>o.row[0]===s).map(o=>o.row[1])),p.gate)
 if(d)values.push(d.tau*1e6)
 }
 trialRows=values.map((v,k)=>[k+1,v,v-p.tau])
 trialSummary=values.length+' / 30 valid simulations · true '+p.tau+' µs · mean '+f(avg(values))+' µs · bias '+f(avg(values)-p.tau)+' µs · SD '+f(sd(values))+' µs. Invalid roots are excluded.'
 update()
}
function graphFile(){
 const g=data.charts[chart],box=document.createElement('div')
 box.style.cssText='width:960px;height:460px;position:fixed;left:-1500px';box.id='saved';document.body.append(box);plot(box,g)
 let svg=box.querySelector('svg');box.remove()
 if(!svg)return toast('Acquire data first.')
 let legend=g.series.map((s,j)=>'<text x="'+(70+176*j)+'" y="490" fill="'+['#155fee','#028571','#dc6313','#9860e0','#da496e'][j]+'">'+escapeText(s.label)+'</text>').join('')
 download('experiment-'+i+'-plot.svg','<svg xmlns="http://www.w3.org/2000/svg" width="960" height="510"><rect width="100%" height="100%" fill="white"/><style>text{font:13px Arial;text-anchor:middle}text[text-anchor=end]{text-anchor:end}</style><text x="480" y="22">'+escapeText(g.title)+' · '+origin+'</text><g transform="translate(0 35)">'+svg.innerHTML+'</g>'+legend+'</svg>','image/svg+xml')
}
let book,busy
const newBook=()=>({sets:[],axis:'distance',serial:0,repeats:5})
const sessions={},stage=bench($('stage'),interact,moveSource),lesson=()=>lessons[i],key=()=> 'vibe.nuclear.v4.'+i
const level=()=>$('level').value
$('level').onchange=()=>{
 if(job||busy)return
 if(tab===6||level()==='Basic')tab=0
 document.body.dataset.level=level()
 controls();scene();update()
}
const views=()=>['Bench','Cutaway',i===4?'Scope':i===5?'Events':'Signal']
const law=()=>'<div class="law">'+renderToString(lesson().law,{output:'mathml',throwOnError:false})+'</div>'
function switchTo(j,reset=false){
 endSweep();stop();$('toast').hidden=true
 if(p)sessions[i]={...snapshot(),book}
 i=j
 if(reset||!sessions[i]){
  p=defaults(i);if(i===4)p.train='Periodic';origin='Demo';r=series(i,p);book=reset&&book?{...book,limits:null}:newBook()
  responseNote=reflection=trialSummary='';submitted=null;sequence=0;trialRows=[]
  if(track!=='Demonstration'){emptyRun();if(practical()&&i===5)p.tau=160+Math.floor(Math.random()*37)*10}
 }else ({p,r,origin,book,track,responseNote,reflection,submitted,sequence,trialSummary,trialRows}=sessions[i])
 if(i===4&&p.train==='Periodic'&&['distance','angle'].includes(book.axis)){book.axis='gain';book.limits=null}
 if(location.protocol!=='file:')history.replaceState(null,'','#'+i)
 if($('overhead'))$('overhead').textContent='Top view'
 stage.frame()
 view=tab=chart=table=peak=0
 seg('nav',lessons.slice(1).map(l=>l.short),i-1,k=>switchTo(k+1),[1,2,3,4,5,6])
 $('nav'+(i-1)).scrollIntoView({block:'nearest',inline:'nearest'})
 $('number').textContent='Experiment 0'+i+' / 06'
 document.querySelector('h1').textContent=lesson().title
 $('manual').href='../index.html#page='+parseInt(lesson().pages,10)
 controls();scene();update()
}
function readout(){
 if(view===2)return
 const v=displayState(i,p,r,!!job)
 if(blind()){v.q.blind=true;v.last=v.last?{row:v.last.row}:null}
 if(job?.liveCount!=null)v.n=job.liveCount
 v.elapsed=job?.elapsed??(v.last?p.gate:0)
 if(check(i,p).length){v.n=null;v.last=null}
 v.running=!!job&&!job.paused;v.acquired=r.length;stage.feed(v)
 if(!$('inset').hidden)$('inset').innerHTML=insetGraphic(i,v)
 if(view===1)$('live').textContent=[1,5,6].includes(i)?'Slow motion · electrons to wire, ions to wall':'Slow motion · light → photoelectrons → gain '+f(voltage(v.q.kv,v.q.threshold,i===2?v.q.amp:v.q.amplification).gain)+'×'
 if(job&&view===0)showGeometry(v.q)
 if(!job&&view===0&&i===4){
  const s=signal(p)
  if(!s.counted||s.saturated)$('live').textContent=data?.alert||'Check signal path and thresholds.'
 }
}
function scene(){
 const parts=[1,5,6].includes(i)?['Window','Gas volume','Anode wire','Cathode']:['NaI(Tl)','Photocathode','Dynodes','Anode']
 const actions=view===1?parts.map(name=>[name,name]):shortcuts(i,p).filter(a=>!blind()||a[1]!=='tune:tau')
 $('inset').hidden=view!==0||!stage.top||i!==3||p.mode!=='SCA'
 $('shortcuts').open=view===1
 document.querySelector('.scene').dataset.view=view;document.querySelector('.scene').dataset.experiment=i
 $('live').textContent=job?'Acquiring…':track==='Guided'?hints[i]:view===2?'Signal inspection':origin==='Demo'?'Simulated example · '+r.length+' records':origin+' · '+r.length+' records'
 $('station').replaceChildren(...actions.map(([title,name],j)=>btn('station'+j,title,()=>interact(name),j===0?'cube':'')))

 seg('views',views(),view,j=>{if(j!==view&&$('overhead'))$('overhead').textContent='Top view';view=j;scene();drawScreen()},['cube','inside','wave'])
 $('dragHint').hidden=!stage.top||view!==0||(i===4&&p.train==='Periodic')||(i===5?p.position==='Background':p.source!=='Source on')||origin==='Imported'||origin==='Manual example'
 $('screen').hidden=view!==2;$('stage').style.visibility=view===2?'hidden':'visible'
 if($('overhead')&&!view&&$('overhead').textContent!=='3D view')$('overhead').textContent=(i===1||i===6&&p.mount==='Upright')?'Front view':'Top view'
 if(view!==2){stage.set(i,p,views()[view]);readout()}
}
function tune(k){
 if(['time','scale','trigger'].includes(k)){interact('signal');$(k)?.focus();return}
 const input=$(k)
 if(!input)return
 const label=input.closest('label').cloneNode(true)
 const el=label.querySelector('input')
 el.id='dialValue'
 modal('Adjust '+input.closest('label').querySelector('span:not(.line)').textContent,'<div id="adjust"></div><div class="modalActions"><button class="outline" id="down">−</button><button class="outline" id="up">+</button><button class="main" id="apply">Apply</button></div>')
 $('adjust').append(label)
 const show=()=>{const out=label.querySelector('output');if(out)out.value=el.value+' '+el.dataset.unit}
 el.oninput=show
 $('down').onclick=()=>{el.stepDown();show()}
 $('up').onclick=()=>{el.stepUp();show()}
 $('apply').onclick=()=>{if(el.value&&el.reportValidity()){input.value=el.value;close();input.onchange()}}
 el.onkeydown=e=>{if(e.key==='Enter')$('apply').click()}
 el.focus()
}
function interact(name){
 if(name==='inside'&&job){view=1;scene();return}
 if(name==='STOP')return busy?endSweep():stop()
 if(busy||job)return
 const [cmd,k,arg]=name.split(':')
 if(view===1){
  const descriptions={
   'Window':'The thin entrance window lets some radiation reach the gas. Window losses depend on particle type and energy.',
   'Cathode':'The cylindrical outer electrode surrounds the gas. Positive ions move toward this wall.',
   'Gas volume':'Radiation can ionize the gas. Electrons accelerate toward the central wire and initiate an avalanche. The blue and orange markers illustrate charge motion.',
   'Anode wire':'The electric field is strongest near the wire. The avalanche generates a pulse. A GM tube counts events but provides little energy information.'+(i===1||blind()?'':' The simulated dead time is '+p.tau+' μs.'),
   'NaI(Tl)':'Energy deposited in thallium-doped sodium iodide produces a flash of light. The light yield is approximately proportional to deposited energy.',
   'Photocathode':'Some scintillation photons release electrons here. These photoelectrons enter the multiplication stages.',
   'PMT housing':'This cutaway shows one interaction in slow motion. Particle sizes and timing are illustrative.',
   'Dynodes':'Each stage releases secondary electrons. More bias increases multiplication.'+(i===2?' At '+Math.round(p.kv*1000)+' V the teaching model has relative gain '+f((p.kv/.9)**7,3)+'.':''),
   'Anode':'This electrode collects the multiplied electrons. The output charge feeds the next signal-processing stage.'
  }
  if(descriptions[name])return modal(name,'<p>'+descriptions[name]+'</p>')
 }

 const change=(key,val)=>{let e=$(key);e.value=val;e.onchange()}
 if(cmd==='inspect')return equipmentList(k)
 if(name==='paper')return paper(p)
 if(name==='START')return start('single')
 if(name==='AUTO')return start('auto')
 if(name==='distanceScan')return start('scan')
 if(name==='inside'||name==='signal'){view=name==='inside'?1:2;scene();drawScreen();return}
 if(cmd==='tune')return tune(k)
 if(cmd==='step'){
  let el=$(k)
  if(+arg>0)el.stepUp();else el.stepDown()
  el.onchange();return
 }
 if(name==='mode')return change('mode',p.mode==='SCA'?'MCA':'SCA')
 if(name==='probe'||name==='compare'){
  p[name]=probes[(probes.indexOf(p[name])+1)%probes.length];scene();update();return
 }
 if(name==='patch')return patch()
 if(name==='train')return change('train',p.train==='Periodic'?'Random':'Periodic')
 if(name==='Geometry')return $('overhead')?.click()
 if(cmd==='wire'||name==='power'){
  if(!permit())return
  if(name==='power')p.power=!p.power
  else p.wires[+k]=!p.wires[+k]
  emptyRun();controls();scene();update()
  toast('NIM power '+(p.power?'on':'off')+' · '+p.wires.filter(Boolean).length+'/4 leads connected')
  return
 }
 if(i===5&&(cmd==='sr'||name==='Sr 1'||name==='Sr 2'||name==='expose')){
  if(name==='expose')return change('position',p.position==='Background'?'Both':'Background')
  const s=cmd==='sr'?'Sr '+k:name
  return change('position',p.position==='Both'?(s==='Sr 1'?'Sr 2':'Sr 1'):p.position===s?'Background':p.position==='Background'?s:'Both')
 }
 if(name==='swap'||cmd==='isotope'){
  const iso=k||(p.iso==='Na-22'?(i===3?'Co-60':'Sr-90'):'Na-22')
  if(iso===p.iso)return interact('expose')
  return change('iso',iso)
 }
 if(['Source','Co-60','Na-22','Sr-90','β source','expose'].includes(name)){
  if(i===4)return interact('train')
  return change('source',p.source==='Source on'?'Background':'Source on')
 }
 if(name==='Distance rail')return $('surveyButton').click()
 if(!stage.top){if(view!==0){view=0;scene()}return equipmentList()}
 if(view!==0){view=0;scene()}
 if($('overhead'))$('overhead').textContent='Top view'
 $('inset').hidden=true;stage.frame(name);$('dragHint').hidden=true;toast(name+' · Use the reset view button to return')
}
function clear(){stop();emptyRun();controls();scene();update()}
function controls(){
 $('track').value=track;free=track==='Free'
 let opened=$('controls').querySelector('details')?.open
 $('controls').innerHTML=fields(i,p,free)
 $('controls').querySelector('details').open=!!opened
 if(blind())for(let k of ['tau','ref','r1','r2'])$(k)?.closest('label').remove()
 if(practical())$('example')?.remove()
 for(let e of $('controls').querySelectorAll('[data-key]')){
  e.oninput=()=>{if(e.type==='range')e.previousElementSibling.querySelector('output').value=e.value+' '+e.dataset.unit}
  e.onchange=()=>{
   if(job)return
   let k=e.dataset.key
   if(e.tagName==='INPUT'&&(!e.checkValidity()||!e.value)){e.value=p[k];return}
   let preserve=['mount','bins','position','blv'].includes(k)||k==='kv'&&i===2||k==='source'&&i!==1||k==='iso'&&i===3||k==='distance'&&i===6||['uA','decay','emission','activity','age','radius','tau'].includes(k)&&origin==='Imported'&&i===6
   if(!preserve&&!permit()){controls();return}
   if(k==='mount')stage.frame()
   if(k==='train'){book.axis=e.value==='Periodic'?'gain':'distance';book.limits=null;stage.frame()}
   if(k==='iso')p.source='Source on'
   p[k]=e.tagName==='INPUT'?+e.value:e.value
   if(k==='ref'){book.limits=null;if(i===2)p.kv=.9;else{p.tau=p.ref==='Manual'?400:100;p.bg=p.ref==='Manual'?.35:.25}}
   if(i===3&&['kv','amplification'].includes(k))p.centers=fitSeeds(p)
   if(['mode','train'].includes(k))p.unplugged=[]
   if(k==='mode'){chart=table=0;stage.frame()}
   if(k==='iso'){peak=0;book.limits=null}
   if(!preserve){
    if(origin==='Demo')r=series(i,p)
    else emptyRun()
   }
   controls();scene();update();$(k)?.focus({preventScroll:true})
  }
 }
 if($('patch'))$('patch').onclick=patch
 if($('example'))$('example').onclick=()=>{if(!permit())return;p.gate=10;r=sample();origin='Manual example';controls();scene();update()}
 actions()
}
function actions(){
 setupGeometry()
 let a=$('actions')
 document.querySelectorAll('#controls input,#controls select,#controls button,#speed,#level,#track,#reset,#station button').forEach(e=>e.disabled=!!job||!!busy)
 if(busy){a.replaceChildren(btn('cancelSweep','Stop scan',endSweep,null,'main'));return}
 let desc=['','Run 100 intervals','Scan voltage','Scan both spectra','Acquire 20 gates','Run two-source series','Run 10 pairs'][i]
 let auto=btn('run',desc,()=>start('auto'),'play','main')
 if(job){a.replaceChildren(...(job.kind==='replay'?[]:[btn('pause',job.paused?'Resume':'Pause',togglePause,null,'main')]),btn('stop','Stop acquisition',stop,null,'outline'));return}
 let single=btn('single',i===3&&p.mode==='MCA'?'Acquire MCA':'Single gate',()=>start('single'),null,'outline')
 let more=document.createElement('div');more.className='buttons';more.append(single,btn('again',i===6?'Scan distance':'New trial',()=>{if(i===6)start('scan');else{start('auto',true)}},null,'outline'))
 if(i===3&&p.mode==='MCA')single.remove()
 a.replaceChildren(...(free?[more,auto]:[auto,more]))
}
function stop(){
 if(!job)return
 clearInterval(delay)
 job=null;showGeometry(p);document.querySelector('progress').hidden=true;controls();scene();update()
}
function start(kind,newSeed=false){
 if(job||busy)return
 if(check(i,p).length)return toast('Check connections · '+check(i,p).join(', '))
 if(i===4&&(p.lower>=p.upper||!p.power||p.wires.includes(false)))return toast('Check power, patch links and discriminator limits.')
 if(origin!=='Simulation'||kind!=='single'){
  if(!permit())return
  const next=origin==='Simulation'?sequence+r.length:0
  emptyRun();sequence=next
 }
 if(newSeed){p.seed=p.seed%2147483647+1;sequence=0}
 if(r.length>=6000)return toast('Save and clear this run first.')
 if(tab===4||tab===5||tab===3||tab===6)tab=0
 const tasks=plan(i,p,kind),batch=i===3&&p.mode==='MCA'?256:1,total=tasks.length/batch
 let pos=0,base=performance.now(),speed=$('speed').value
 const period=speed==='fast'?(kind==='single'?1250:Math.max(5,4500/total)):p.gate*1000/Number(speed)
 job={kind,paused:false,base,period,total,pos};controls();scene();update()
 let bar=document.querySelector('progress');bar.hidden=false;bar.value=0
 delay=setInterval(()=>{
  if(job.paused)return
  let now=performance.now(),elapsed=now-job.base
  let count=Math.min(total,Math.floor(elapsed/period))
  while(pos<count){for(let k=0;k<batch;k++)r.push(measure(i,p,tasks[pos*batch+k],sequence+r.length));pos++}
  job.pos=pos;bar.value=Math.min(1,elapsed/(period*total))
  if(pos===total){stop();toast('Acquisition complete · '+r.length+(r.length===1?' record':' records'));return}
  const t=(elapsed/period-pos)*p.gate;job.elapsed=t
  if(i===1){
   if(job.active!==pos){job.active=pos;job.preview=measure(i,p,[],sequence+r.length,100000)}
   const stamps=job.preview.events
   let lo=0,hi=stamps.length
   while(lo<hi){let k=(lo+hi)>>1;if(stamps[k][0]<=t)lo=k+1;else hi=k}
   let n=lo
   job.liveCount=n<stamps.length||n===job.preview.row[0]?n:null
  }
  $('status').textContent='Running · '+pos+'/'+total
  const recent=r.at(-1)?.row
  const label=!recent||i===1?'':i===4?'Last gate':i===5?recent[0]:i===3?recent[0]+' · '+(batch===1?f(recent[1],2)+' V':'MCA')+' · '+recent[2]:recent[0]+(i===2?' kV · ':' cm · ')+recent[1]
  $('live').textContent=(label?'Last · '+label+' · '+recent.at(-1)+' counts | ':'')+(job.liveCount!=null?job.liveCount+' counts · ':'')+f(t,1)+' / '+p.gate+' s · '+(speed==='fast'?'accelerated':speed+'×')+' · '+pos+' complete'
  if(now-last>(i===1||i===6?65:160)){last=now;if(job.rendered!==pos){job.rendered=pos;update()}else if(i===1||i===6)readout()}
 },40)
}
function togglePause(){
 if(!job)return
 if(!job.paused)job.paused=performance.now()
 else{job.base+=performance.now()-job.paused;job.paused=false}
 $('status').textContent=job.paused?'Paused':'Running'
 $('pause').textContent=job.paused?'Resume':'Pause';readout()
}
function patch(){
 if(job)return
 modal('NIM signal patch panel','<p>Select an output and then a matching input. Click a connected input to unplug it. The monitor bus buffers selected taps for CH 1 and CH 2. The bus uses internal routing.</p><div class="patch"></div><div class="modalActions"><button id="power" class="outline"></button><button id="connect" class="soft">Connect all</button><button id="scope" class="main">View scope</button></div><p id="feedback"></p>')
 let pending=-1
 function wire(){
 let names=[p.train==='Periodic'?'Pulser':'PMT base','Preamp','Amplifier','SCA','Counter'],board=document.querySelector('.patch')
 board.replaceChildren(...p.wires.map((on,j)=>{
 let row=document.createElement('div');row.className='line'
 let left=btn('out'+j,names[j]+' OUT',()=>{pending=j;wire()},null,pending===j?'chosen':'')
 let right=btn('in'+j,names[j+1]+' IN',()=>{
 if((pending===-1&&on||pending===j)&&!permit())return
 if(pending===-1&&on)p.wires[j]=false
 else if(pending!==j){$('feedback').textContent='Incompatible connection. Choose the adjacent stage.';return}
 else p.wires[j]=true
 pending=-1;$('feedback').textContent='Signal path updated.';change()
 })
 let l=document.createElement('i');if(!on)l.className='open';row.append(left,l,right);return row
 }))
 $('power').textContent='Power '+(p.power?'on':'off')
 }
 function change(){emptyRun();wire();controls();scene();update()}
 $('power').onclick=()=>{if(!permit())return;p.power=!p.power;change()}
 $('connect').onclick=()=>{if(!permit())return;p.wires.fill(true);p.power=true;change()}
 $('scope').onclick=()=>{close();view=2;scene();drawScreen()}
 wire()
}
function drawScreen(){
 if(view!==2)return
 let el=$('screen')
 if(i===4){
 let s=scope(p)
 const chain=[p.train==='Periodic'?'Pulser':'Detector','Preamp','Unipolar','SCA','Scaler'].map((name,k)=>{
 let flow=p.power&&p.wires.slice(0,k).every(Boolean)&&(k<3||s.pass)
 return '<span style="--pos:'+k+'" class="'+(flow?'flow':'break')+'">'+name+'</span>'
 }).join('')
 const channels=probes.map(x=>x==='Detector'&&p.train==='Periodic'?'Pulser':x)
 el.innerHTML='<div class="scopeInputs">'+select('primary',channels,probes.indexOf(p.probe))+select('compare',channels,probes.indexOf(p.compare))+['time','scale','trigger','ca','cb'].map((k,j)=>'<label>'+['µs/div','V/div','Trig V','A µs','B µs'][j]+' <input type="number" step="any" min="'+[.1,.005,0,-p.time,-p.time][j]+'" max="'+[10,10,10,9*p.time,9*p.time][j]+'" id="'+k+'" value="'+p[k]+'"></label>').join('')+'</div><div class="chain" title="One model pulse in slow motion">'+chain+'</div><div class="chart" id="signalPlot"></div><div class="line">'+(s.found?'Triggered':'Free run')+' · Δt '+f(p.cb-p.ca)+' µs · ΔV '+f(s.dv,4)+' V · '+(s.counted?'Counted':'Blocked')+' · slow motion</div>'
 for(let e of el.querySelectorAll('select,input'))e.onchange=()=>{
 if(e.tagName==='SELECT')p[e.id==='primary'?'probe':'compare']=probes[e.value]
 else if(e.checkValidity()&&e.value)p[e.id]=+e.value
 p.ca=Math.min(9*p.time,Math.max(-p.time,p.ca));p.cb=Math.min(9*p.time,Math.max(-p.time,p.cb))
 update()}
 plot($('signalPlot'),s.g)
 el.querySelector('.line').append(btn('gridSave','Save grid',()=>paper(p),null,'soft'))
 }else{
 el.innerHTML='<canvas id="eventCanvas" width="900" height="270" style="width:100%;height:90%"></canvas><div id="eventText" class="line"></div>'
 }
}
function pulses(ms){
 requestAnimationFrame(pulses)
 if(view!==2||i===4||!$('eventCanvas')||document.hidden)return
 if(ms-(pulses.last||0)<33)return
 pulses.last=ms
 if(job?.paused)return
 let a=$('eventCanvas').getContext('2d'),q=displayState(i,p,r,!!job).last,ev=q?.events
 a.clearRect(0,0,900,270);a.strokeStyle='#d6e1f0';a.lineWidth=1
 for(let j=0;j<900;j+=30){a.beginPath();a.moveTo(j,0);a.lineTo(j,270);a.moveTo(0,j);a.lineTo(900,j);a.stroke()}
 if(job?.preview&&i===1){q=job.preview;ev=q.events.slice(0,job.liveCount??0)}
 let end=job?.preview&&i===1?p.gate:ev?.at(-1)?.[0]||p.gate
 let count=job?.preview&&i===1?job.liveCount:q?.row.at(-1)||0
 if(blind())ev=ev?.filter(v=>v[1])
 if(i===2||i===3){
  const v=displayState(i,p,r,!!job).q
  const level=i===2?voltage(v.kv,v.threshold,v.amp).gain:v.blv+(v.mode==='MCA'?1/64:v.window)/2
  const peak=level/4*135
  a.strokeStyle='#007e86';a.lineWidth=3;a.beginPath()
  for(let j=0;j<175;j++){let x=j/18;a.lineTo(14+j,136-peak*x*x*Math.exp(2-x)/4)}a.stroke()
  a.fillStyle='#193657';a.font='16px system-ui';a.fillText(i===2?'Relative pulse × '+f(level)+' · threshold '+v.threshold:'Window center '+f(level,3)+' V · example pulse',220,75)
  for(let limit of i===2?[v.threshold]:[v.blv,v.blv+(v.mode==='MCA'?1/64:v.window)]){
   a.fillStyle='#c95712';a.fillRect(8,136-limit/4*135,192,1.5)
  }
 }
 let t=job?.preview&&i===1?job.elapsed/p.gate:matchMedia('(prefers-reduced-motion: reduce)').matches?1:ms%6500/6500
 for(let [s,ok] of ev||[]){
 let x=s/end*885+2;a.strokeStyle=ok?'#1564ed':'#ed7229';a.lineWidth=2.8
 a.beginPath();a.moveTo(x,215);a.lineTo(x,ok?(i===2||i===3?153:52):178);a.lineTo(x+6,215);a.stroke()
 if(ok&&i>=5&&!blind()){a.fillStyle='#ff9d1b40';a.fillRect(x,40,p.tau/1e6/end*885,180)}
 }
  if(ev?.length){a.fillStyle='#133c70';a.fillRect(885*t,0,2,245)}
 a.fillStyle='#274460';a.font='16px system-ui'
 a.fillText('0',4,244);a.fillText(f(end*1000,2)+' ms',772,244)
 if(i>=5&&!blind())a.fillText('Dead-time bands · '+p.tau+' μs',300,244)
 $('eventText').textContent=!ev?.length?'No recorded arrivals for this selection.':i>=5&&!blind()?'Blue detected · orange missed · '+f(end*1000*t,2)+' ms of '+f(end*1000)+' ms':'Simulated arrival times · '+count+' counts in '+p.gate+' s · '+(job?.preview&&i===1?'live gate':'up to 65 arrivals shown')
}
requestAnimationFrame(pulses)
function tableHTML(t){
 return '<div class="scroll"><table><thead><tr>'+t.head.map(a=>'<th>'+a+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(row=>'<tr>'+t.head.map((_,j)=>'<td>'+(typeof row[j]==='string'?row[j]:f(row[j],5))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function update(){
 const missing=check(i,p),connection=$('connection'),monitor=i===4&&inventory(i,p).find(x=>['ch1','ch2','feed1'].includes(x.id)&&p.unplugged?.includes(x.id))
 connection.textContent=missing.length?'Open · '+missing[0]:monitor?'Open · '+monitor.name:'Connections'
 connection.classList.toggle('openLink',!!missing.length||!!monitor)
 $('reading').textContent=missing.length?'Acquisition blocked':practical()?'Practical':i===1?'Gate · '+p.gate+' s':i===2?'Bias · '+Math.round(p.kv*1000)+' V':i===3?p.mode+' · '+p.iso:i===4?p.probe+' / '+p.compare:i===5?'Recovery · '+p.tau+' µs':'Window · '+f(p.radius*10,2)+' mm radius'
 $('trace').disabled=!!missing.length||!!job||!!busy
 if(missing.length)$('live').textContent='Open link · '+missing.join(', ')+'. Previous records retained.'

 if(job&&job.kind==='replay')$('status').textContent='Replay · '+r.length
 if(!job)$('status').textContent=origin==='Demo'?'Simulated demo':origin==='Simulation'?(r.length?r.length+(r.length===1?' record':' records'):'Ready'):origin
 data=analyze(i,p,r,origin)
 readout()
 if(i===1&&r.length&&!practical()){
 const mean=avg(r.map(x=>x.row[0]))
 data.L.push(['Relative Poisson SD',mean>0?f(100/Math.sqrt(mean))+'%':'—'])
 }
 if(i===3)data.tables.push({name:'Raw gates',head:schemas[i],rows:r.map(q=>q.row)})
 if(trialRows.length&&i===5){data.tables.push({name:'Trial study',head:['Valid trial','Estimate µs','Error µs'],rows:trialRows});data.calc.push(trialSummary)}
 if(blind()){
  data.L=[['Recorded gates',r.length],['Target',40],['Estimate','Hidden']]
  data.charts=[{title:'Recorded counts',x:'Gate',y:'Counts',series:[{label:'Observed',points:r.map((q,j)=>[j+1,q.row[1]])}]}]
  data.tables[0].head.splice(4,1);data.tables[0].rows.forEach(a=>a.splice(4,1))
  data.calc=data.calc.slice(0,1);data.discussion='Use the four measured rates to estimate recovery. Enter your estimate in Analysis to compare.'
  if(tab===4||tab===6)tab=0
 }
 if(practical()&&!r.length){data.L=[];data.charts.forEach(g=>g.series=[]);data.tables.forEach(t=>t.rows=[])}
 journey()
 if(chart>=data.charts.length)chart=0;if(table>=data.tables.length)table=0
 seg('tabs',['Analysis','Measurements','Calculations','Theory','Scan & compare','Procedure'],tab,j=>{endSweep();tab=j;update()},['chart','table','calc','book','wave','guide'])
 if(blind()||level()==='Basic')$('tabs4').hidden=true
 if(level()==='Basic'){$('tabs1').hidden=true;$('tabs2').hidden=true}
 if(level()==='Advanced'&&!blind()){
  const study=btn('study','Investigate',()=>{if(job||busy)return;tab=6;update()},'',tab===6?'active':'')
  study.disabled=!!job||!!busy;$('tabs').append(study)
 }else if(tab===6)tab=0
 let spacer=document.createElement('span');spacer.className='spacer'
 $('tabs').append(spacer,btn('export','Export',files,'download'))
 const enlarged=$('results').classList.contains('expanded')
 $('tabs').append(btn('expand',enlarged?'Restore':'Enlarge',()=>{$('results').classList.toggle('expanded');update();$('expand').focus()},'','soft'))
 if(tab===6){renderStudy($('data'),i,p,r,data);if(view===2)drawScreen();return}
 if(tab===4){surveyView();if(view===2)drawScreen();return}
 if(!(i===4&&p.train==='Periodic')&&!practical()&&(origin==='Simulation'||origin==='Demo'))data.calc.unshift('Source geometry · '+p.distance+' cm at '+(i===5?'±':'')+p.angle+'°. The modeled window intercepts '+f(100*expectation(i,p).geometry,4)+'% of isotropic emission. '+detail())
 let metrics='<div class="metrics">'+data.L.map(([k,v])=>'<div><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div>'
 let grid='<div class="row"><h3>Measurements · '+origin+'</h3><div class="spacer"></div>'+select('tablePick',data.tables.map(t=>t.name),table)+'</div>'+tableHTML(data.tables[table])
 let pick=i===3&&chart===0
 let graph='<div class="row"><button class="soft" id="svgSave">Save SVG</button><div class="spacer"></div>'+select('plotPick',data.charts.map(q=>q.title),chart)+'</div><div id="plot" class="chart"></div>'+(pick?'<div class="line">'+select('peakPick',['Low peak','High peak'],peak)+' <label>Center V <input type="number" id="fitCenter" aria-label="Fit center in volts" min="0" max="4" step="any" value="'+f(p.centers[(p.iso==='Co-60'?0:2)+peak],4)+'"></label> <button id="fitReset" class="soft">Refit</button></div>':'')
 let secondary=data.charts[chart===0?1:0]
 let other=secondary?'<h3>'+secondary.title+'</h3><div id="other" class="chart"></div>':grid
 let study=i===5?blind()?'<div class="note">Estimate τ after 10 gates in each position. <input id="estimate" aria-label="Estimate in microseconds" type="number" min="0" step="any"> µs <button class="main" id="reveal">Check estimate</button></div>':'<div class="note"><button class="soft" id="trials">Test 30 series</button> '+(submitted===null?'':'Your estimate '+submitted+' µs · model '+p.tau+' µs. ')+trialSummary+'</div>':''
 if(i===3&&!job&&data.fits[0]&&data.fits[1]&&origin!=='Imported')study='<div class="pad"><button id="unknown" class="soft">Identify a simulated unknown</button></div>'
 if(i===6&&(!practical()||r.length)){
  const e=flowRates(p)
  study='<div class="rateFlow" aria-label="Model rates per second">'+[['Emitted',e.emitted],['At window',e.incident],['Signal before losses',e.rate],['Gross with background',e.input],['Missed',e.lost],['Registered gross',e.recorded]].map(([name,v])=>'<div><small>'+name+'</small><b>'+f(v,3)+'/s</b></div>').join('')+'</div><p class="caption31">Expected rates with source present · '+f(e.activity,1)+' Bq · losses include background. Measured efficiencies use paired gates.</p>'
 }
 if(i===2)study+='<p class="caption31">09101-00 · 600–1100 V catalogue range. Scan candidates depend on the simulated electronics.</p>'
 if(i===3)study+='<p class="caption31">'+(origin==='Imported'?'Imported counts · provenance unverified':'Synthetic counts')+' · evaluated line energies · R uncertainty in percentage points.</p>'
 if(i===5&&!blind())study+='<p class="caption31">Type B reference ≈ 100 µs · teaching preset 400 µs · active model '+p.tau+' µs. Only accepted events start dead time.</p>'
 let steps=lesson().steps.map(a=>'<li>'+a+'</li>').join('')
 let body=[
 '<div class="split"><section>'+graph+'</section><section>'+other+'</section></div>'+study+(i===3?'<section class="pad"><h3>Peak fits · '+origin+'</h3>'+tableHTML(data.tables[0])+'</section>':''),
 '<div class="pad">'+grid+'</div>',
 '<div class="pad">'+law()+'<p>'+symbols[i]+'</p><ol>'+data.calc.map(a=>'<li>'+a+'</li>').join('')+'</ol><h3>Discussion</h3><p>'+data.discussion+'</p></div>',
 '<div class="pad"><h3>'+lesson().goal+'</h3><p>'+lesson().theory+'</p>'+law()+'<p>'+symbols[i]+'</p><p>'+notes[i]+'</p><p>'+lesson().quiz[0]+'</p><details><summary>Check your answer</summary><p>'+lesson().quiz[1]+'</p></details><details><summary>Manual review · '+questions[i].length+' questions</summary><ol>'+questions[i].map(a=>'<li>'+a+'</li>').join('')+'</ol></details><a target="_blank" href="'+$('manual').href+'">Manual · pp. '+lesson().pages+'</a></div>', '',
 '<div class="pad"><h3>'+lesson().goal+'</h3><p>'+predictions[i]+'</p><ol>'+steps+'</ol><p>Use Single gate to accumulate independent observations. Automatic acquisition follows the complete sequence. Open Measurements for the raw records and Notebook for exports.</p><a target="_blank" href="'+$('manual').href+'">Original manual · pp. '+lesson().pages+'</a></div>'
 ][tab]
 $('data').innerHTML=(tab===3||tab===5?'':metrics+(data.alert&&!job?'<div class="warn">'+data.alert+'</div>':''))+body
 if($('unknown'))$('unknown').onclick=unknownSource
 if($('other'))plot($('other'),secondary)
 if($('svgSave'))$('svgSave').onclick=graphFile
 if($('trials'))$('trials').onclick=trialStudy
 if($('reveal'))$('reveal').onclick=()=>{
  let el=$('estimate')
  if(job||!el.value||!el.checkValidity()||['Sr 1','Sr 2','Both','Background'].some(k=>r.filter(o=>o.row[0]===k).length<10))return toast('Enter a nonnegative estimate after ten gates per position.')
  if(origin!=='Simulation')return toast('Use simulated gates for a known reference.')
  submitted=+el.value;controls();scene();update()
 }
 if($('tablePick'))$('tablePick').onchange=e=>{table=+e.target.value;update()}
 if($('plot')){
 $('plotPick').onchange=e=>{chart=+e.target.value;update()}
 if(pick){$('peakPick').onchange=e=>{peak=+e.target.value;update()};$('fitCenter').onchange=e=>{if(e.target.value&&e.target.checkValidity())p.centers[(p.iso==='Co-60'?0:2)+peak]=+e.target.value;update()};$('fitReset').onclick=()=>{p.centers=fitSeeds(p);update()}}
 plot($('plot'),data.charts[chart],pick?x=>{let k=(p.iso==='Co-60'?0:2)+peak;p.centers[k]=x;update();toast(data.fits[k]?'Fit center '+f(data.fits[k].mu,4)+' V':'Fit unresolved. Select the center or use Refit.')}:null)
 }
 if(view===2&&(!job||!$('screen').firstChild))drawScreen()
}
function unknownSource(){
 const cal=calibration(...data.fits)
 if(!cal)return toast('Select two valid cobalt peaks first.')
 const seed=(p.seed+700001+(book.challenge||0)*1087)>>>0
 book.challenge=(book.challenge||0)+1
 const rng=random(seed),iso=rng()<.5?'Na-22':'Co-60'
 const q={...p,seed,iso,centers:fitSeeds(p)}
 const all=series(3,q).filter(o=>o.row[0]===iso)
 const d=analyze(3,q,all,'Simulation'),fits=d.fits.filter(Boolean)
 const spectrum=d.charts[0];spectrum.series[0].label='Unknown'
 modal('Blind spectrum · simulated','<p>Independent run · seed '+seed+' · '+p.gate+' s. Use your cobalt calibration and compare the two candidate patterns.</p><div id="mystery" class="chart"></div><p>Resolved energies · '+(fits.map(k=>{let e=cal.energy(k);return f(e.y)+' ± '+f(e.u)+' keV'}).join(' and ')||'None. Check exposure and geometry.')+'</p><div class="modalActions" id="answers"></div><div class="note" id="evidence">A single feature is insufficient for unique identification.</div>')
 plot($('mystery'),spectrum)
 for(let candidate of ['Co-60','Na-22'])$('answers').append(btn('answer'+candidate,candidate,()=>{
 $('evidence').textContent=(iso===candidate?'Correct choice. ':'The simulated source was '+iso+'. ')+(iso==='Na-22'?'Look for annihilation near 511 keV and the 1274.537 keV nuclear transition.':'The reference lines are 1173.228 and 1332.492 keV.')+(fits.length<2?' The spectrum was under-resolved.':'')
 },null,'outline'))
 $('answers').append(btn('unknownCSV','Raw CSV',()=>download('simulated-unknown-'+seed+'.csv',['BLV_V,mode,counts',...all.map(o=>o.row.slice(1).join(','))].join('\n'),'text/csv'),null,'soft'))
}
function guide(){
 let l=lesson()
 modal('Experiment 0'+i+' · Guide','<h3>'+l.goal+'</h3><ol>'+l.steps.map(x=>'<li>'+x+'</li>').join('')+'</ol>'+law()+'<p>'+l.theory+'</p><div class="note">The demo is a seeded example. Drag the source in the bench view, or adjust distance and angle under the bench. Scan & compare records repeated gates separately. A new automatic run replaces the main measurements. Single gates accumulate after the first acquisition. Save before changing physical parameters. Time is accelerated.</div><a href="'+$('manual').href+'" target="_blank">Read original pages '+l.pages+'</a>')
}
function equipmentList(initial){
 if(typeof initial!=='string')initial=null
 partsPanel(i,p,equipment,name=>{if(view!==0){view=0;scene()}interact(name)},()=>{controls();scene();update()},referenceList,!!job||!!busy,practical(),initial)
}
$('trace').onclick=()=>tracePanel(i,p,r,practical())
$('connection').onclick=()=>{
 const items=inventory(i,p),open=items.find(x=>p.unplugged?.includes(x.id)||x.id==='bias'&&p.biasOff)
 const patch=i===4?(!p.power?'psu':['in','shape','disc','logic'][p.wires.indexOf(false)]):null
 equipmentList(open?.id||patch||items.find(x=>['bias','power','signal'].includes(x.shape))?.id)
}
function referenceList(){
 const ids=[null,[1,2,17,18,19],[4,0,6,8,11],p.mode==='SCA'?[9,0,4,5,6,7,8,11,12]:[3,0,4],[10,5,0,6,7,8,9,11],[15,1,2],[16,1,2,20]][i]
 const descriptions=[null,
 'P1314500 informs the supported magnetic board. The tube axis is horizontal on an upright magnetic board. The Type B tube faces the movable sample. Gate logging is a software extension. The manual specifies counting intervals and leaves the isotope unspecified.',
 'A Na-22 sample faces the NaI(Tl) crystal. The red supply readout is in volts. The separate scaler counts pulses above threshold. The manual scan covers 800–1000 V.',
 p.mode==='SCA'?'Co-60 and Na-22 share a NaI(Tl) detector. The manual uses a single-channel analyzer with a moving baseline. The PHYWE P2524215 setup uses an MCA. Choose Compare MCA to see that alternative.':'An optional MCA replaces the SCA rack. The separate monitor displays a 256-bin spectrum. The upper bias unit powers the PMT. Pulse shaping is included in the input model.',
 'Select a test pulser or detector under instrument settings. Detector pulses pass through the PMT base, preamplifier, amplifier and SCA to the scaler. Tap the rack label for an unobstructed view of the sockets. The test pulser bypasses source geometry.',
 'The GM tube lies horizontally on the two-source plate. Use Top view to inspect the offsets. A and B retain their coordinates across all four exposures. Compare each single source with both present and with background. The counter also shows simulated missed events.',
 'Choose Sr-90 or Na-22 on the tray. The manual window radius of 0.675 cm is an assumption independent of the PHYWE tube diameter. Rail is the horizontal default. Upright models a generic end-window stand, without a verified Type B mounting. Both fixtures use the same face-to-source distance. The upright frame is an illustrative laboratory stand.'][i]
 const link=(url,title)=>'<a target="_blank" rel="noopener" href="'+url+'">'+title+' ↗</a>'
 const entries=ids.map((id,j)=>{
  const e=equipment[id]
  return '<details '+(j?'':'open')+'><summary>'+e.name+' · '+(e.article||'Teaching model')+'</summary><p><strong>'+e.function+'</strong> · '+e.representedControls+(e.interfaces?' · '+e.interfaces:'')+'</p><p>'+(e.dimensions||'Dimensions unverified')+'. '+e.characteristics+'</p><p>'+e.model+'</p><p>'+e.verification+'</p>'+link(e.manufacturer?e.url:id===16?e.url:$('manual').href,e.manufacturer|| (id===16?'PHYWE comparison':'Lab manual'))+(e.photo?' · '+link(e.photo,id===15?'Two-source method · p. 11':'Setup or instrument reference'):'')+'</details>'
 }).join('')
 modal('Equipment · '+lesson().short,'<p class="note">Illustrative mounting · compressed distance scale. Use the distance and angle controls for physical values.</p><p>'+descriptions+'</p><p class="note">These original models use schematic dimensions and cable routes. The university equipment models have not been confirmed.</p>'+entries+'<p>'+link('equipment.json','Full database')+' · '+link($('manual').href,'Manual')+'</p>')
}
function files(){
 if(job||busy)return toast('Stop the acquisition before managing records.')
 let saved=[]
 try{saved=JSON.parse(localStorage.getItem(key())||'[]')}catch{}
 const list=()=>saved.map((s,k)=>'Run '+(saved.length-k)+' · '+s.origin+' · '+s.r.length+' rows · '+s.p.distance+' cm · '+s.p.angle+'°')
 modal('Lab notebook','<h3>'+lesson().title+' · '+r.length+' records</h3><p>'+origin+' · '+p.gate+' s gates · Seed '+p.seed+'</p><div id="savedList"></div><div class="modalActions" id="fileActions"></div><h3>Student measurements</h3><p>Import a raw CSV using the current settings and gate time. This replaces the displayed records. Save the current run first if needed.</p><div class="note">'+schemas[i].join(',')+'</div><p>Use the raw CSV export as a template. Modes are gross or background. Use a decimal point. No identifying information.</p><input id="csv" type="file" accept=".csv,text/csv"><p id="msg" role="status"></p>')
 function showList(){
  $('savedList').innerHTML=(responseNote?'<p>Prediction · '+escapeText(responseNote)+'</p>':'')+(reflection?'<p>Interpretation · '+escapeText(reflection)+'</p>':'')+(saved.length?'<div class="line">'+select('savePick',list(),0)+'<button class="soft" id="compareSaved">Compare</button></div><div id="comparison"></div>':'')
  if($('compareSaved'))$('compareSaved').onclick=()=>{
   let s=saved[+$('savePick').value]
   if(blind()||s.track==='Practical'&&i===5&&s.submitted===null)return $('msg').textContent='Finish the blind estimate in both runs first.'
   let old=analyze(i,s.p,s.r,s.origin)
   $('comparison').innerHTML=tableHTML({head:['Metric','Current','Saved'],rows:data.L.map(([k,x],j)=>[k,String(x),String(old.L[j]?.[1]??'—')])})
  }
 }
 showList()
 let name='lab-0'+i+'-'+origin.replace(/ /g,'-'),save=(suffix,rows)=>download(name+suffix+'.csv',rows.map(q=>q.map(x=>Number.isNaN(x)?'':x).join(',')).join('\n'),'text/csv')
 const report=(print=false)=>{let html='<!doctype html><meta charset="utf-8"><title>'+lesson().title+'</title><style>body{max-width:920px;margin:4% auto;font:16px/1.5 system-ui;color:#16315a}td,th{border:1px solid #ddd;text-align:right;padding:5px}table{border-collapse:collapse;font-size:12px}pre{white-space:pre-wrap}tr,svg,h3{break-inside:avoid}svg text{text-anchor:middle;font:11px Arial}text[text-anchor=end]{text-anchor:end}h1,h2,h3{color:#1455b9}table{width:100%}</style><header>Vibe Physics AI · Nuclear Virtual Lab · '+track+'</header><h1>'+lesson().title+'</h1>'+origin+' · '+r.length+' records · Manual pp. '+lesson().pages+'<p>'+lesson().goal+'</p>'+law()+'<p>'+symbols[i]+'</p><p>Prediction · '+escapeText(responseNote)+'</p><p>Interpretation · '+escapeText(reflection)+'</p><p>'+data.L.map(q=>q.join(' = ')).join(' · ')+'</p><strong>'+data.alert+'</strong><ol>'+data.calc.map(q=>'<li>'+q+'</li>').join('')+'</ol><p>'+data.discussion+'</p>'+data.charts.map((g,j)=>{let div=document.createElement('div');div.id='report'+j;div.style.cssText='width:800px;height:300px;position:absolute;left:-10000px';document.body.append(div);plot(div,g);let html='<h3>'+g.title+'</h3>'+g.series.map(a=>a.label).join(' / ')+(div.querySelector('svg')?.outerHTML||'');div.remove();return html}).join('')+'<h2>Settings</h2><pre>'+escapeText(JSON.stringify({...p,tau:blind()?'withheld':p.tau,streamStart:sequence},null,2))+'</pre>'+data.tables.map(t=>'<h3>'+t.name+'</h3>'+tableHTML(t)).join('')
 if(print){const frame=document.createElement('iframe');frame.style.cssText='position:fixed;left:-1500px;width:1000px;height:740px';frame.onload=()=>{frame.contentWindow.print();setTimeout(()=>frame.remove(),5000)};frame.srcdoc=html;document.body.append(frame)}
 else download(name+'.html',html,'text/html')
 }
 $('fileActions').replaceChildren(...[
 ['Save locally',()=>{try{
   let next=[structuredClone(saveState()),...saved]
   localStorage.setItem(key(),JSON.stringify(next));saved=next;showList();$('msg').textContent='Saved in this browser.'
 }catch{$('msg').textContent='Storage unavailable. Export CSV instead.'}}],
 ['Restore',()=>{let obj=saved[+$('savePick')?.value];if(!obj)return $('msg').textContent='No saved run here.';if(!permit())return;obj.book.previous=book.previous;close();restore(obj)}],
 ['Replay',()=>{if(!r.length)return;book.previous=structuredClone(snapshot());let a=r.slice(),j=0;close();r=[];job={kind:'replay'};actions();delay=setInterval(()=>{r.push(...a.slice(j,j+Math.ceil(a.length/34)));j=r.length;if(j>=a.length)stop();else update()},94)}],
 ['Raw CSV',()=>save('-raw',[schemas[i],...r.map(q=>q.row)])],
 ['Table CSV',()=>save('-analysis',[data.tables[table].head,...data.tables[table].rows])],
 ['Report HTML',()=>report()],['Clear records',()=>{if(permit()){close();clear()}}],['Print / PDF',()=>{close();report(true)} ]
 ].map(([l,fn],j)=>btn('file'+j,l,fn,null,j===5?'main':'outline')))
 if(book.previous)$('fileActions').append(btn('previousRun','Previous run',()=>{
  let prior=book.previous;book.previous=structuredClone(snapshot());close();restore(prior)
 },null,'outline'))
 if(book.sets.length&&!blind())$('fileActions').append(btn('exportSweeps','Scan CSV',()=>download('lab-0'+i+'-scans.csv',surveyCSV(i,book.sets),'text/csv'),null,'outline'))
 if(blind()){$('csv').disabled=true;$('msg').textContent='Use Free mode for imported rates. Practical mode uses a simulated hidden recovery time.'}
 $('csv').onchange=async e=>{try{let file=e.target.files[0];if(!file)return;if(file.size>1000000)throw Error('CSV exceeds 1 MB.');let rows=parseCSV(i,await file.text());if(!permit())return;emptyRun();r=rows;origin='Imported';close();controls();scene();update();toast('Imported student measurements')}catch(e){$('msg').textContent=e.message}}
}
async function help(){
 let t=tutor(i,p,data,r,origin,blind()?equipment.filter(e=>e.article!=='09005-00'):equipment)
 t.blocks.unshift(...inventory(i,p,equipment).map(x=>[x.name+' apparatus lead connection',x.name+' · '+x.role+'. '+x.link+'. '+x.ref+'.']))
 const faults=check(i,p)
 if(faults.length)t.blocks.unshift(['fault missing open setup troubleshoot power cable connection problem error invalid check','Open Connections and restore '+faults.join(', ')+'. Saved readings are from an earlier setup.'])
 if(practical())t.blocks.splice(0,t.blocks.length,...t.blocks.filter(([key])=>!/results current|uncertainty calculation|answer solution|manufacturer specs/.test(key)))
 if(practical())t.blocks.unshift(['results calculations answer solution values formula quiz hint',predictions[i]+' '+hints[i]])
 modal('Physics tutor','<p>'+lesson().title+' · '+origin+' · '+r.length+' records</p><div id="quick" class="modalActions"></div><textarea id="question" placeholder="Ask about this run…" aria-label="Your question"></textarea><div class="line"><span id="engine">Offline · local explanations and your measurements</span><button id="ask" class="main">Ask tutor</button></div><div class="answer" id="ans"></div><p>Answers use verified topics and the current calculation. Questions and measurements stay in this browser on the public site.</p>')
 let use=false
 function ask(q){let out=$('ans');out.textContent='Checking this run…';t.reply(q,use).then(s=>out.textContent=s)}
 $('quick').replaceChildren(...['Check setup','Calculations','Graph','Results','Quiz'].map((s,j)=>btn('quick'+j,s,()=>ask(s),null,'soft')))
 $('ask').onclick=()=>ask($('question').value);ask('Check setup')
 if(document.body.hasAttribute('data-local-server'))try{use=(await (await fetch('./tutor')).json()).available;if(use&&$('engine'))$('engine').textContent='Local AI · constrained retrieval'}catch{}
}
for(let [id,txt,ic,fn] of [['manual','Manual','book'],['files','Notebook','files',files],['guide','Lab guide','guide',guide],['reset','Reset experiment','reset',()=>{if(permit())switchTo(i,true)}],['tutor','Physics tutor','tutor',help],['equip','Equipment','info',equipmentList],['close','Close','close',close]])fill(id,txt,ic,fn)
if(stage.top){
 $('stage').title='Drag the source to position it. Drag elsewhere to orbit.'
 const topBtn=btn('overhead','Top view',()=>{if(view!==0){view=0;scene()}topBtn.textContent=stage.top()?'3D view':((i===1||i===6&&p.mount==='Upright')?'Front view':'Top view');$('inset').hidden=topBtn.textContent==='3D view'||i!==3||p.mode!=='SCA'},'cube')
 $('equip').after(topBtn)
}
for(let [ic,label,fn] of [['minus','Zoom out',()=>stage.zoom(1.15)],['plus','Zoom in',()=>stage.zoom(.86)],['home','Reset view',()=>{if($('overhead'))$('overhead').textContent='Top view';stage.frame();scene()}],['full','Full screen',()=>document.fullscreenElement?document.exitFullscreen():document.querySelector('.scene').requestFullscreen?.()]]){if(!stage.top&&ic!=='full')continue;let b=btn(ic,'',fn,ic,'icon');b.title=label;b.setAttribute('aria-label',label);document.querySelector('.tools').append(b)}
window.addEventListener('resize',()=>{if(data)update()})
function openExperiment(){
 const j=Math.max(1,Math.min(6,parseInt(location.hash.slice(1))||1))
 if(j!==i||!p)switchTo(j)
}
window.addEventListener('hashchange',openExperiment)
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog').open&&$('results').classList.contains('expanded'))$('expand').click()})
openExperiment()

// Geometry controls and independent comparison notebook
function setupGeometry(){
 const bar=$('geometryPanel'),limits=bounds(i)
 const field=(k,name,unit)=>{
  let [min,max,step]=limits[k]
  let attrs=' min="'+min+'" max="'+max+'" step="'+step+'" value="'+p[k]+'"'
  return '<div class="geometryField"><div class="line"><label for="'+k+'">'+name+'</label><span class="numeric"><input aria-label="'+name+' value" type="number" id="'+k+'N"'+attrs+'>'+unit+'</span></div><input type="range" id="'+k+'"'+attrs+'></div>'
 }
 bar.innerHTML=field('distance','Distance','cm')+field('angle',i===5?'Angle ±':'Angle','°')+'<div class="prediction"><small>Expected rate</small><b id="expectedRate"></b></div><button class="soft" id="surveyButton">'+icon('chart')+'Scan & compare</button>'
 for(let key of ['distance','angle']){
  const e=$(key),num=$(key+'N')
  e.oninput=()=>moveSource({...p,[key]:+e.value},false)
  e.onchange=()=>moveSource({...p,[key]:+e.value},true)
  num.onchange=()=>{
   if(!num.value||!num.checkValidity()){num.value=p[key];toast('Allowed range '+limits[key][0]+' to '+limits[key][1]);return}
   moveSource({...p,[key]:+num.value},true)
  }
  num.onkeydown=e=>{if(e.key==='Enter')num.blur()}
 }
 $('surveyButton').onclick=()=>{if(job||busy)return;tab=4;update();$('results').scrollIntoView({block:'nearest',behavior:'smooth'})}
 let periodic=i===4&&p.train==='Periodic'
 bar.classList.toggle('pulser',periodic)
 if(periodic){
  bar.querySelectorAll('.geometryField').forEach(q=>q.hidden=true)
  const b=btn('detectorLink','Use detector',()=>interact('train'),'','soft')
  b.disabled=!!job||!!busy;bar.prepend(b)
 }
 for(const e of bar.querySelectorAll('input'))e.disabled=!!job||!!busy||periodic
 $('surveyButton').disabled=!!job||!!busy
 if(periodic)bar.title='A periodic pulser bypasses source geometry.'
 else bar.title='Drag the source or edit the center distance and angle relative to the detector normal.'
 showGeometry(p)
}
function showGeometry(q){
 for(let k of ['distance','angle']){$(k).value=q[k];$(k+'N').value=q[k]}
 const a=expectation(i,q)
 $('expectedRate').closest('.prediction').hidden=practical();$('surveyButton').disabled=!!job||!!busy||blind()
 $('expectedRate').textContent=practical()?'':f(a.rate,a.rate<1?3:2)+' cps'
 $('expectedRate').title=practical()?'':context(i,q)+' · Window fraction '+f(a.geometry*100,4)+'% · '+f(a.rate*q.gate,2)+' counts per gate'
}
function moveSource(q,commit){
 const canMove=!busy&&!job&&!(i===4&&p.train==='Periodic')
 if(!q)return canMove&&origin!=='Imported'&&origin!=='Manual example'
 if(!canMove)return
 const pos=normalize(i,q),next={...p,...pos}
 showGeometry(next)
 stage.reposition(next)
 if(!commit||p.distance===pos.distance&&p.angle===pos.angle)return
 if(origin!=='Demo'&&r.length){
  if(origin==='Imported'||origin==='Manual example'){
   showGeometry(p);stage.reposition(p);toast('Reset to the simulation before moving an imported or manual dataset.');return
  }
  if(!permit()){showGeometry(p);stage.reposition(p);return}
 }
 p=next
 if(origin==='Demo')r=series(i,p)
 else emptyRun()
 controls();scene();update()
}
function defaultLimits(axis){
 let spec=choices(i,p).find(v=>v[0]===axis)
 let [,,,lo,hi,h]=spec
 if(axis==='distance')return [i===5?2:1,10,1]
 if(axis==='angle')return i===5?[25,65,5]:[0,60,10]
 if(axis==='gate')return [5,30,5]
 if(axis==='blv')return p.iso==='Co-60'?[2.3,3.1,.02]:[.8,1.4,.02]
 return [lo,hi,axis==='tau'?50:axis==='gain'?2:axis==='age'?5:axis==='rate'?1:h]
}
function surveyView(){
 const root=$('data'),specs=choices(i,p),axis=book.axis,selected=specs.findIndex(a=>a[0]===axis),spec=specs[selected]
 const [,,,lo,hi,h]=spec
 const limits=book.limits||defaultLimits(axis)
 const input=(key,title,x,min,max,step)=>'<label>'+title+'<input type="number" id="'+key+'" value="'+x+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>'
 root.innerHTML='<section class="pad survey"><div class="row"><h2>Scan & compare</h2><span class="spacer"></span><button id="scanCSV" class="outline">'+icon('download')+'CSV</button></div><p id="conditions">'+context(i,p)+' · '+p.distance+' cm · '+(i===5?'±':'')+p.angle+'° · '+p.gate+' s gates · Seed '+p.seed+'</p>'+
 '<div id="scanSettings"><label>Vary'+select('scanAxis',specs.map(q=>q[1]+' ('+q[2]+')'),selected)+'</label>'+
 input('from','From',limits[0],lo,hi,h)+input('until','To',limits[1],lo,hi,h)+input('increment','Step',limits[2],h,hi-lo,h)+input('repeats','Gates / point',book.repeats,2,25,1)+
 '<button class="main" id="runScan">'+icon('play')+'Run scan</button><button class="outline" id="takePoint">Record point</button></div>'+
 '<div id="scanStatus" role="status"></div><div class="split"><section><div class="row"><h3>Registered rate</h3><span class="spacer"></span><button id="removeScan">Remove series</button></div><div id="scanPlot" class="chart"></div></section><section id="scanTable"></section></div>'+
 '<p class="hint">Each point is an independent simulation of the selected gate. Error bars show the sample standard error in counts per second. The dashed line shows the selected series prediction. Up to three recent curves are overlaid. Click the graph to inspect a setting. CSV includes every repeat and all scan settings.</p></section>'
 $('scanAxis').onchange=e=>{book.axis=specs[e.target.value][0];book.limits=null;book.selected=null;surveyView()}
 for(let id of ['from','until','increment','repeats'])$(id).onchange=()=>{
  if($(id).checkValidity()&&$(id).value){
   book.limits=['from','until','increment'].map(k=>+$(k).value)
   book.repeats=+$('repeats').value
  }
 }
 $('runScan').onclick=()=>{if(busy){endSweep();return}beginSweep(false)}
 $('takePoint').onclick=()=>beginSweep(true)
 $('removeScan').onclick=()=>{book.sets=book.sets.filter(a=>a.id!==book.selected);book.selected=null;drawSurvey()}
 $('scanCSV').onclick=()=>download('lab-0'+i+'-scans.csv',surveyCSV(i,book.sets),'text/csv')
 drawSurvey()
}
function drawSurvey(){
 const spec=choices(i,p).find(v=>v[0]===book.axis)
 const sets=book.sets.filter(a=>a.axis===book.axis)
 const current=sets.find(a=>a.id===book.selected)||sets.at(-1)
 book.selected=current?.id
 const selected=sets.indexOf(current)
 for(let el of document.querySelectorAll('#scanSettings input,#scanAxis,#takePoint'))el.disabled=!!busy||!!job
 $('runScan').textContent=busy?'Stop scan':'Run scan'
 $('runScan').disabled=!!job
 $('removeScan').disabled=!current||!!busy
 $('scanCSV').disabled=!book.sets.length||!!busy
 if(!current){
  $('scanPlot').innerHTML='<div class="empty">Choose a range and run a scan, or record individual points by moving the source.</div>'
  $('scanTable').innerHTML='<h3>Setup</h3><p>Drag the orange source to reposition it. Use the overhead view for fine adjustments. The angle is measured from the window normal. The 3D rail compresses distance for visibility.</p><p>'+detail()+'</p>'
  return
 }
 let show=[current,...sets.filter(a=>a!==current).slice(-2).reverse()]
 const sorted=s=>s.points.slice().sort((a,b)=>a.value-b.value)
 let fixed=s=>s.axis==='distance'?' · '+(i===5?'±':'')+s.p.angle+'°':s.axis==='angle'?' · '+s.p.distance+' cm':''
 let lines=show.map(s=>({label:'Run '+s.id+fixed(s),type:'line',points:sorted(s).map(v=>[v.value,v.rate,v.u])}))
 lines.push({label:'Model '+current.id,type:'dash',points:sorted(current).map(v=>[v.value,v.expected])})
 plot($('scanPlot'),{title:'Comparison',x:spec[1]+' ('+spec[2]+')',y:'Rate (cps)',series:lines},busy?null:x=>{
  let v=current.points.reduce((a,b)=>Math.abs(a.value-x)<Math.abs(b.value-x)?a:b)
  if(!['distance','angle'].includes(book.axis)){$('scanStatus').textContent=spec[1]+' '+v.value+' '+spec[2]+' · '+f(v.rate)+' ± '+f(v.u)+' cps';return}
  moveSource({distance:v.d,angle:v.a},true)
 })
 const extra=book.axis==='angle'?['cm']:book.axis==='distance'?['°']:['cm','°']
 const coords=v=>book.axis==='angle'?[v.d]:book.axis==='distance'?[v.a]:[v.d,v.a]
 $('scanTable').innerHTML='<div class="line"><h3>Observations</h3>'+select('runPick',sets.map(a=>'Run '+a.id+' · '+a.points.length+' pt'),selected)+'</div><p class="hint">'+context(i,current.p)+' · '+current.points[0]?.counts.length+' gates per point</p>'+tableHTML({head:[spec[1]+' '+spec[2],...extra,'Mean N','cps','SE','Model'],rows:current.points.map(v=>[v.value,...coords(v),+v.mean.toFixed(3),+v.rate.toFixed(4),+v.u.toFixed(4),+v.expected.toFixed(4)])})
 $('runPick').disabled=!!busy
 $('runPick').onchange=e=>{book.selected=sets[e.target.value].id;drawSurvey()}
}
function detail(){
 if(i===5)return 'The sources are mirrored about the detector axis. Each single-source rate is referenced to 4 cm and 45°. Select Both, Sr 1, Sr 2 or Background before scanning.'
 if(i===6)return 'This scan displays the registered gate rate including background and dead time. Use the main experiment for corrected efficiency.'
 if(i===4)return 'Changing geometry affects random arrival rates. It leaves individual pulse amplitudes and the periodic test input unchanged.'
 if(i===3)return 'The scan uses the current isotope and a single SCA window or one MCA bin. The full spectroscopy run still measures both sources.'
 return 'Only the source contribution changes with geometry. Use Background to compare with the source removed.'
}
function beginSweep(single){
 if(busy||job)return
 if(check(i,p).length)return toast('Restore open links before scanning.')
 const axis=book.axis,spec=choices(i,p).find(v=>v[0]===axis)
 const message=s=>$('scanStatus').textContent=s
 if(i===4&&p.lower>=p.upper)return message('Correct the discriminator limits first.')
 if(i===4&&p.train==='Periodic'&&['distance','angle'].includes(axis))return message('Switch to Random for a source geometry scan. The periodic test input bypasses the source.')
 if(!single&&['from','until','increment'].some(k=>!$(k).value||!$(k).checkValidity()))return message('Choose valid limits and a positive step within the control range.')
 let values
 try{values=single?[p[axis]]:rangeOf(spec,...['from','until','increment'].map(k=>+$(k).value))}
 catch(e){return message(e.message)}
 const reps=+$('repeats').value
 if(!Number.isInteger(reps)||reps<2||reps>25)return message('Set 2 to 25 gates per point.')
 book.repeats=reps
 const signature=q=>JSON.stringify({...q,[axis]:null})
 let scan=single?book.sets.find(s=>s.id===book.selected&&s.single&&s.axis===axis&&s.points.length<101&&s.points[0]?.counts.length===reps&&signature(s.p)===signature(p)):null
 if(!scan){
  if(book.sets.length>=20)return message('Export the CSV and remove a series before adding another run.')
  scan={id:++book.serial,axis,p:structuredClone(p),points:[],single}
  book.sets.push(scan)
 }
 book.selected=scan.id
 let pos=0
 function step(){
  let v=surveyPoint(i,scan.p,axis,values[pos++],reps,scan.id,scan.points.length)
  scan.points.push(v)
  if(!single){
   let q={...p,[axis]:v.value}
   showGeometry(q);stage.reposition(q);stage.feed({q,n:v.counts.at(-1),records:v.counts.map(n=>({row:[n]}))})
  }
  message('Run '+scan.id+' · '+pos+' / '+values.length+' · '+v.value+' '+spec[2]+' · '+f(v.rate)+' ± '+f(v.u)+' cps')
  drawSurvey()
  if(pos===values.length){endSweep();return}
  busy.timer=setTimeout(step,Math.max(40,1900/values.length))
 }
 busy={};actions();step()
}
function endSweep(){
 if(!busy)return
 clearTimeout(busy.timer);busy=null;actions();showGeometry(p);stage.reposition(p);readout()
 if($('scanPlot'))drawSurvey()
}
