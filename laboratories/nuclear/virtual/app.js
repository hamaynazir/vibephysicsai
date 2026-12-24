import {explore} from './explore.js'
import {selection} from './inspection.js'
import {sockets} from './connections.js'
import {exposure,player,eventWindow} from './playback.js'
import {eventChart,cutawayText} from './timeline.js'
import {partsPanel,tracePanel,check,paper} from './workshop.js'
import {inventory} from './inventory.js'
import {renderStudy} from './investigations.js'
import {displayState,shortcuts} from './front.js'
import {atSetting,bounds,normalize,choices,context,expectation,rangeOf,surveyPoint,surveyCSV} from './survey.js'
import {fallback} from './schematic.js'
import {plan,measure,series,defaults,schemas,parseCSV,sample} from './acquire.js'
import {analyze,scope,probes,f} from './analysis.js'
import {plot} from './plot.js'
import {lessons,guides} from './lessons.js'
import {tutor} from './tutor.js'
import {$,icon,btn,fill,seg,modal,close,toast,download,select,fields} from './ui.js'
import {equipment,laws} from './reference.js'
let explorer=null,previousPhysicsView=0
let i=1,p,r,origin,data,free=false,view=0,tab=0,chart=0,table=0,peak=0,job,delay,prev='',last=0
import {notes,hints,predictions,symbols,questions,escapeText} from './learning.js'
import {calibration,random,fitSeeds,deadAnalysis,avg,sd,signal,voltage,efficiency,flowRates} from './physics.js'
import {insetGraphic} from './studio.js'
let track='Demonstration', responseNote='', reflection='',submitted=null,trialSummary='',trialRows=[],sequence=0
const practical=()=>track==='Practical', blind=()=>i===5&&practical()&&submitted===null
const snapshot=()=>({p,r,origin,track,responseNote,reflection,submitted,sequence,trialSummary,trialRows})
const saveState=()=>({...snapshot(),book:{...book,tutorQuestion:'',previous:null}})
// Keep previous datasets in this tab, by experiment. Restoring never
// overwrites a student's newer measurements without a way back.
const historyByStation=new Map()
function archive(){
 if(lessonRun)return
 if(book.previous){
  const earlier=historyByStation.get(i)||[]
  earlier.push(book.previous)
  historyByStation.set(i,earlier)
 }
 book.previous=structuredClone(snapshot())
}
function permit(destructive=false,changingMode=false){
 if((!r.length||origin==='Demo')&&(!(destructive||changingMode)||!responseNote&&!reflection))return true
 if(destructive&&!confirm('Replace the current records? You can recover this run in Notebook.'))return false
 archive()
 return true
}
function previousRun(index=-1){
 if(job||busy)return
 const older=historyByStation.get(i)||[]
 const prior=index<0?book.previous:older.splice(index,1)[0]
 if(!prior)return
 if(index>=0&&book.previous)older.push(book.previous)
 book.previous=structuredClone(snapshot())
 restore(prior);toast('Restored the previous dataset.')
}
function emptyRun(){
 r=[];origin='Simulation';submitted=null;trialSummary='';trialRows=[];sequence=0
 if(track==='Demonstration')track='Guided'
}
function restore(obj){
 ;({p,r,origin,track,responseNote,reflection,submitted,sequence,trialSummary,trialRows}=obj)
 p={...defaults(i),...p};book=obj.book||book;view=tab=chart=peak=0;table=-1;controls();scene();update()
}
$('track').onchange=e=>{
 if(job||busy||!permit(false,true)){$('track').value=track;return}
 track=e.target.value;book={...newBook(),previous:book.previous}
 switchTo(i,true)
}
$('inset').onclick=()=>interact('inside')
// Workspace sections share one experiment state. Changing a page is never a run.
const goTo=(id)=>{
 const el=$(id)
 if(id!=='results')$('results').classList.remove('expanded')
 el.focus({preventScroll:true})
 el.scrollIntoView({block:'start'})
}
function page(j,jump=false){
 if((job||busy)&&[4,6,7,8,9].includes(j))return toast('Finish or stop acquisition first.')
 if(busy&&j!==4)endSweep()
 tab=j
 update()
 if(jump)goTo('results')
 else{
  const id=j===6?'study':j===9?'export':'tabs'+j
  $(id)?.focus({preventScroll:true})
 }
}
$('goBench').onclick=()=>goTo('apparatus')
$('goAcquire').onclick=()=>goTo('acquisition')
$('goResults').onclick=()=>page(0,true)
const files=()=>page(7,true),help=()=>page(8,true),guide=()=>page(5,true)
const instructions=[
 '',
 'Select a source and set the counting interval.',
 'Choose the bias range and set the threshold.',
 'Choose the analyzer and isotope, then scan both spectra.',
 'Check the input, amplifier gain and discriminator window.',
 'Check both source positions before running the four configurations.',
 'Choose the isotope and check distance, angle and source age.'
]
const interpretations=[
 '',
 'How close was your sample standard deviation to the Poisson prediction? Cite your measured mean and spread.',
 'Which voltage would you choose? Compare the rates and noise at two neighboring settings.',
 'How well does the cobalt calibration predict the sodium peaks? Discuss one source of uncertainty.',
 'Which pulses reached the scaler? Use the scope trace and your analyzer limits to explain the result.',
 'How does the rate with both sources compare with the two individual rates after accounting for background?',
 'How did the detected fraction change with geometry? Explain the difference between absolute and intrinsic efficiency.'
]
function journey(){
 const bar=$('journey')
 bar.replaceChildren()
 const locked=!!job||!!busy
 for(const k of ['files','tutor'])$(k).disabled=locked
 for(const [id,j] of [['files',7],['tutor',8],['guide',5]])$(id).setAttribute('aria-pressed',tab===j)
 if(locked)return
 const missing=check(i,p)
 if(missing.length){
  bar.append(btn('fixLink','Check connections',()=>$('connection').click(),'','soft'))
  return
 }
 if(view===0){
  $('live').textContent=origin==='Demo'?'Example data · Run to collect your own.':
   !r.length?instructions[i]:origin==='Imported'?'Imported · '+r.length+' records':
   i===3&&p.mode==='MCA'?r.length+' channel rows · '+p.gate+' s per exposure':
   i===4&&!signal(p).counted?'Scaler blocked · Check the input and limits.':
   r.length+' '+(r.length===1?'gate':'gates')+' · '+p.gate+' s each'
 }
 if(track==='Guided'||practical()||r.length&&origin!=='Demo'){
  if(!r.length)bar.append(btn('step1',responseNote?'Edit prediction':'Write prediction',()=>openNotes(true)))
  else{
   const next=tab===1?[0,'View graphs']:tab===2?[7,'Interpret results']:tab===0&&track==='Guided'?[1,'View measurements']:[0,'View graphs']
   bar.append(btn('reviewRun',next[1],()=>page(next[0],true)))
  }
 }
 if(book.previous&&origin!=='Demo')bar.append(btn('recover','Undo replacement',()=>previousRun()))
}
function openNotes(predict){
 files()
 const target=$(predict?'draft':'reflection')
 if(target){target.focus();target.scrollIntoView({block:'center'})}
}
function buildTabs(){
 if(tab===6&&(level()!=='Advanced'||blind()))tab=0
 if(tab===4&&(level()==='Basic'||blind()))tab=0
 const nav=$('tabs')
 seg('tabs',['Graphs','Measurements','Calculations','Theory','Investigations','Procedure'],tab,j=>page(j),['chart','table','calc','book','wave','guide'])
 if(tab===6){$('tabs4').classList.add('active');$('tabs4').setAttribute('aria-pressed','true')}
 nav.insertBefore($('tabs1'),$('tabs0'))
 nav.insertBefore($('tabs5'),$('tabs4'))
 $('tabs4').hidden=blind()||level()==='Basic'
 $('tabs4').disabled=!!job
 const spacer=document.createElement('span');spacer.className='spacer'
 const ex=btn('export','Export',()=>page(9),'download',tab===9?'active':'')
 ex.disabled=!!job||!!busy;ex.setAttribute('aria-pressed',tab===9)
 const enlarged=$('results').classList.contains('expanded')
 const expand=btn('expand',enlarged?'Restore':'Enlarge',()=>{
  $('results').classList.toggle('expanded')
  update();$('expand').focus()
 },'','soft')
 expand.setAttribute('aria-expanded',String(enlarged))
 nav.append(spacer,ex,expand)
 $('data').dataset.panel=['graphs','measurements','calculations','theory','investigations','procedure','study','notebook','tutor','export'][tab]
}
function investigations(){
 const bar=document.createElement('div')
 bar.className='investNav'
 bar.append(btn('compareMode','Scan & compare',()=>page(4),'wave',tab===4?'soft':''))
 const models=btn('study','Advanced models',()=>{
  if(busy||job)return
  if(level()!=='Advanced'){$('level').value='Advanced';document.body.dataset.level='Advanced'}
  page(6)
 },'',tab===6?'soft':'')
 models.title='Open the Advanced level for this experiment'
 bar.append(models)
 $('data').prepend(bar)
}
function procedure(){
 const panel=$('data')
 const steps=[...lesson().steps]
 if(i===3&&p.mode==='MCA'){
  steps[0]='Check the isotope, bias and selected MCA channel. Each exposure records 256 channels simultaneously.'
  steps[1]='Scan both isotopes with source and background, or append a single MCA exposure.'
 }
 if(i===2&&p.ref!=='Manual'){
  steps[0]='Inspect the detector and choose a threshold for this reference range.'
  steps[1]='Collect the paired voltage scan and check the source and background rates.'
 }
 if(i===6&&p.iso==='Na-22'){
  steps[1]='Acquire ten paired gates for Na-22 and inspect the distance scan.'
  steps[2]='Repeat with Sr-90. Compare the disc and far-field estimates.'
 }
 if(blind())steps[2]='Use the four measured rates to estimate recovery time. Enter your estimate under Graphs.'
 const rows=[
  [steps[0],'Check setup',()=>goTo('apparatus')],
  [predictions[i],responseNote?'Edit prediction':'Write prediction',()=>openNotes(true)],
  [steps[1],'Acquisition',()=>goTo('acquisition')],
  ['Check the recorded gates and the exposure conditions.','Measurements',()=>page(1)],
  [steps[2],'Graphs',()=>page(0)],
  ['Review the calculation and its assumptions.','Calculations',()=>page(2)],
  [interpretations[i],reflection?'Edit interpretation':'Interpret',()=>openNotes(false)],
  ['Keep a copy of this run or download the data and report.','Export',()=>page(9)]
 ]
 panel.innerHTML='<section class="pad procedure"><h2>'+lesson().goal+'</h2><ol></ol><p>Single exposures append to simulated data. A full series starts a new dataset. Example data are replaced on your first acquisition.</p><a target="_blank" href="'+$('manual').href+'">Original manual · pp. '+lesson().pages+'</a></section>'
 const launch=document.createElement('div')
 launch.className='courseLaunch'
 if(practical())launch.textContent='Switch out of Practical mode to rehearse the procedure without revealing assessment results.'
 else if(lessonRun)launch.append(btn('courseReturn','Return to step',()=>locateStep()))
 else{
  launch.append(btn('watchProcedure','Watch Demonstration',()=>beginCourse(true),'play','main'),btn('tryProcedure','Interactive Step-by-Step Procedure',()=>beginCourse(false),'guide','soft'))
  for(const b of launch.children)b.disabled=!!job||!!busy
  const tip=document.createElement('p')
  tip.textContent='Tap the gold mark, press Enter on the bench or choose Controls. Timing is accelerated. Exit restores your run. Handle sources and high voltage only under instructor supervision.'
  launch.append(tip)
 }
 panel.querySelector('h2').after(launch)
 const list=panel.querySelector('ol')
 rows.forEach(([text,label,fn],j)=>{
  const row=document.createElement('li'),desc=document.createElement('span')
  desc.textContent=text
  const button=btn('procedure'+j,label,fn,null,'soft')
  button.disabled=(!!job||!!busy)&&[1,6,7].includes(j)
  row.append(desc,button);list.append(row)
 })
}
function workspace(title){
 $('data').innerHTML='<section class="pad workspace"><div class="row"><h2>'+title+'</h2><span class="spacer"></span><button id="backBench" class="soft">Back to apparatus</button></div><p class="context"></p><div id="workspaceBody"></div></section>'
 $('data').querySelector('.context').textContent=lesson().title+' · '+origin+' · '+r.length+(r.length===1?' record':' records')+' · '+p.gate+' s gate time'
 $('backBench').onclick=()=>goTo('apparatus')
 return $('workspaceBody')
}

function trialStudy(){
 if(blind()||job||busy)return
 let values=[];trialRows=[]
 for(let j=0;j<30;j++){
 let set=series(5,{...p,seed:(p.seed+100000+j*193)>>>0})
 let d=deadAnalysis(['Sr 1','Sr 2','Both','Background'].map(s=>set.filter(o=>o.row[0]===s).map(o=>o.row[1])),p.gate)
 if(d)values.push(d.tau*1e6)
 trialRows.push([j+1,d?d.tau*1e6:'Unresolved',d?d.tau*1e6-p.tau:null,(p.seed+100000+j*193)>>>0])
 }

 trialSummary=values.length+' / 30 valid simulations · true '+p.tau+' µs · mean '+f(avg(values))+' µs · bias '+f(avg(values)-p.tau)+' µs · SD '+f(sd(values))+' µs. Unresolved roots are listed but excluded from the summary.'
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
const host=$('stage')
let stage=fallback(host,interact,moveSource),lastPhase=0
const sessions={},lesson=()=>lessons[i],key=()=> 'vibe.nuclear.v5.'+i
const level=()=>$('level').value
$('level').onchange=()=>{
 if(job||busy)return
 if(tab===6||level()==='Basic'&&tab===4)tab=0
 document.body.dataset.level=level()
 controls();scene();update()
}
const views=()=>['Bench','Cutaway',i===4?'Scope':i===5?'Events':'Signal']
const law=()=>'<div class="law">'+laws[i]+'</div>'
function switchTo(j,reset=false){
 closePhysics()
 stopReading(false)
 if(lessonRun)endCourse(false)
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
 view=tab=chart=peak=0;table=-1
 seg('nav',lessons.slice(1).map(l=>l.short),i-1,k=>switchTo(k+1),[1,2,3,4,5,6])
 $('nav'+(i-1)).scrollIntoView({block:'nearest',inline:'nearest'})
 $('number').textContent='Experiment 0'+i+' / 06'
 document.querySelector('h1').textContent=lesson().title
 $('manual').href='../index.html#page='+parseInt(lesson().pages,10)
 controls();scene();update()
}
function currentReading(){
 const live=job?.current
 if(!live)return displayState(i,p,r,!!job)
 return {...live,q:{...live.q},records:live.bins||r}
}
function readout(){
 if(view===2)return
 const v=currentReading()
 if(blind()){v.q.blind=true;v.last=v.last?{row:v.last.row}:null}
 
 v.elapsed=job?.current?.elapsed??(v.last?p.gate:0)
 if(check(i,p).length){v.n=null;v.last=null;v.records=[];v.q.offline=true}
 v.running=!!job&&!job.paused;v.acquired=r.length
 if(view===0&&job?.current&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  // Group detector updates on the display clock. The illustrated flight time
  // does not set the measured timestamps or the physical recovery interval.
  const count=v.bins?v.bins.reduce((a,b)=>a+b.row.at(-1),0):v.n||0
  const lost=v.last?.lost||0,now=performance.now()
  if(job.stamp!==r.length){
   job.stamp=r.length;job.recent=[];job.previous=0;job.loss=0;job.slot=0
  }
  job.recent=job.recent.filter(e=>now-e.start<190)
  if(!v.running)job.recent=[]
  else if(count+lost>job.previous+job.loss){
   job.recent.push({start:now,lost:lost>job.loss,slot:job.slot++})
  }
  job.previous=count;job.loss=lost;v.flashes=job.recent
 }
 stage.feed(v)
 explorer?.feed(v,r,origin,practical(),data?.fits)
 if(!$('inset').hidden)$('inset').innerHTML=insetGraphic(i,v)
 if(!job&&view===1&&!v.q.offline)$('live').textContent=[1,5,6].includes(i)?'Slow motion · electrons to wire, ions to wall':'Slow motion · light → photoelectrons → gain '+f(voltage(v.q.kv,v.q.threshold,i===2?v.q.amp:v.q.amplification).gain)+'×'
 if(job&&view===0)showGeometry(v.q)
 if(!job&&view===0&&i===4&&!check(i,p).length){
  const s=signal(p)
  if(!s.counted||s.saturated)$('live').textContent=data?.alert||'Check signal path and thresholds.'
 }
}
function closePhysics(restore=false){
 if(!explorer)return
 explorer.dispose();explorer=null
 $('followPhysics')?.setAttribute('aria-pressed','false')
 $('views0')?.classList.add('active')
 $('views0')?.setAttribute('aria-pressed','true')
 if(restore&&previousPhysicsView){view=previousPhysicsView;scene();drawScreen()}
}
function startPhysics(part){
 if(busy)return toast('Finish the investigation to follow the physics.')
 if(lessonRun?.animating&&!lessonRun.watch&&!lessonRun.replay)return toast('Finish this operation to follow the physics.')
 if(lessonRun&&(lessonRun.watch||lessonRun.replay)&&!lessonRun.paused)pauseCourse()
 if(!explorer)previousPhysicsView=view
 if(view!==0){part??=view===1?'inside':i===4?'scope':'signal';view=0;scene();drawScreen()}
 if(explorer){if(part)explorer.select(part);return}
 explorer=explore(i,part??currentStep()?.id,{
  route:()=>stage.route?.(),issue:()=>check(i,p)[0],
  close:()=>{closePhysics(true);$('followPhysics').focus({preventScroll:true})},
  tutor:(name,text)=>{
   partHelp={name,text:name+'\n'+text,physics:true}
   if(lessonRun&&!lessonRun.hint&&!job)courseHint()
   else help()
   partHelp=null
  }
 })
 $('followPhysics').setAttribute('aria-pressed','true')
 $('views0').classList.remove('active')
 $('views0').setAttribute('aria-pressed','false')
 readout()
 if(lessonRun)showApparatus(false)
 else $('apparatus').scrollIntoView({block:'start',behavior:'instant'})
}
function scene(){
 if(view!==0)closePhysics()
 $('inspectPart').hidden=view===2
 if(lessonRun&&!lessonRun.loading)queueMicrotask(refreshCourse)
 const parts=[1,5,6].includes(i)?['Window','Gas volume','Anode wire','Cathode']:['NaI(Tl)','Photocathode','Dynodes','Anode']
 const actions=view===1?parts.map(name=>[name,name]):shortcuts(i,p).filter(a=>!blind()||a[1]!=='tune:tau')
 $('inset').hidden=view!==0||!stage.top||i!==3||p.mode!=='SCA'
 if(view===1||document.querySelector('.scene').dataset.view==='1')$('shortcuts').open=view===1
 if(view===0){
  if([1,5,6].includes(i))actions.push([p.biasOff?'Enable bias':'Disable bias','gmBias'])
  if(i===3&&p.mode==='SCA')actions.push([p.power?'NIM off':'NIM on','power'])
  if(i===4)actions.push(['Scope settings','signal'],['Attenuation','tune:pad'])
  actions.push(['Patch cables','sockets'],['Reset counts','zero'])
 }
 document.querySelector('.scene').dataset.view=view;document.querySelector('.scene').dataset.experiment=i
 $('live').textContent=job?'Acquiring…':track==='Guided'?hints[i]:view===2?'Signal inspection':origin==='Demo'?'Simulated example · '+r.length+' records':origin+' · '+r.length+' records'
 $('station').replaceChildren(...actions.map(([title,name],j)=>btn('station'+j,title,()=>reading?showReading({key:name}):interact(name),j===0?'cube':'')))

 seg('views',views(),explorer?-1:view,j=>{closePhysics();if(j!==view&&$('overhead'))$('overhead').textContent='Top view';view=j;scene();drawScreen()},['cube','inside','wave'])
 const follow=btn('followPhysics','<span>Follow the </span>Physics',()=>explorer?closePhysics(true):startPhysics(),'wave')
 follow.title='Follow the physics';follow.setAttribute('aria-label',follow.title)
 follow.setAttribute('aria-pressed',!!explorer);$('views').append(follow)
 $('dragHint').hidden=!stage.top||view!==0||(i===4&&p.train==='Periodic')||(i===5?p.position==='Background':p.source!=='Source on')||origin==='Imported'||origin==='Manual example'
 $('screen').hidden=view!==2;$('stage').style.visibility=view===2?'hidden':'visible'
 if($('overhead')&&!view&&$('overhead').textContent!=='3D view')$('overhead').textContent=(i===1||i===6&&p.mount==='Upright')?'Front view':'Top view'
 if(view!==2){stage.set(i,p,views()[view]);readout();configureMotion()}
}
// Dragging previews the setpoint, release uses the same transaction as keyboard input.
function beginDial(k){
 const spec={scale:[.005,10,.005,'V/div'],time:[.1,10,.1,'µs/div'],trigger:[0,10,.01,'V']}[k]
 const el=$(k)
 if(!spec&&(!el||el.disabled||el.type!=='range'))return
 const [min,max,step,unit]=spec||[+el.min,+el.max,+el.step,el.dataset.unit]
 const value=p[k],station=i,original=p,old=$('reading').textContent
 let candidate=value
 return (dy,end,cancel)=>{
  if(station!==i||original!==p||job||busy||view!==0)return
  if(!end){
   const n=Math.round(dy/(spec&&k==='scale'?2:4))
   const inc=spec&&k==='scale'&&Math.abs(n)>8?Math.sign(n)*(8+10*(Math.abs(n)-8)):n
   candidate=+Math.max(min,Math.min(max,value+inc*step)).toFixed(5)
   $('reading').textContent='Set '+k+' · '+candidate+' '+unit
   const q={...p,[k]:candidate}
   stage.feed({q,records:[],n:null,running:false,elapsed:0})
   return
  }
  $('reading').textContent=old
  if(cancel||candidate===value){readout();return}
  if(spec){
   p[k]=candidate;clampCursors();scene();update()
  }else{
   el.value=candidate;el.onchange()
   if(p[k]!==candidate)readout()
  }
 }
}
function clampCursors(){
 for(const key of ['ca','cb'])p[key]=Math.min(9*p.time,Math.max(-p.time,p[key]))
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
 if(name==='operateCourse'){
  if(lessonRun&&!lessonRun.watch&&!job&&!lessonRun.done&&!lessonRun.hint&&!lessonRun.replay&&!lessonRun.animating){
   clearTimeout(lessonRun.timer);performOperation(false)
  }
  return
 }
 if(name==='inside'&&job){view=1;scene();return}
 if(name==='STOP')return busy?endSweep():job?stop():toast('Acquisition is stopped.')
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
 if(cmd==='dial')return beginDial(k)
 if(cmd==='inspect')return equipmentList(k)
 if(name==='sockets')return sockets(i,p,refreshCircuit,equipmentList,false)
 if(name==='zero'){if(permit(true))clear();return}
 if(name==='polarity'){p.probe=p.probe==='Unipolar'?'Bipolar':'Unipolar';scene();update();return}
 if(['gmBias','detectorBias','pulser','power'].includes(name)){
  const field={gmBias:'biasOff',detectorBias:'detectorOff',pulser:'pulserOff',power:'power'}[name]
  p[field]=!p[field];refreshCircuit();return
 }
 if(name==='paper')return paper(p)
 if(name==='START')return start('single')
 if(name==='AUTO')return start('auto')
 if(name==='distanceScan')return start('scan')
 if(name==='inside'||name==='signal'){view=name==='inside'?1:2;scene();drawScreen();return}
 if(cmd==='tune')return tune(k)
 if(cmd==='step'){
  let el=$(k),previous=el.value
  if(+arg>0)el.stepUp();else el.stepDown()
  if(previous===el.value)return toast('Setting at limit · '+el.value+' '+el.dataset.unit)
  el.onchange();return
 }
 if(name==='mode')return change('mode',p.mode==='SCA'?'MCA':'SCA')
 if(name==='probe'||name==='compare'){
  p[name]=probes[(probes.indexOf(p[name])+1)%probes.length];scene();update();return
 }
 if(name==='patch')return patch()
 if(name==='train')return change('train',p.train==='Periodic'?'Random':'Periodic')
 if(name==='Geometry')return $('overhead')?.click()
 if(cmd==='wire'){
  p.wires[+k]=!p.wires[+k]
  refreshCircuit()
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
  if(i===4&&p.train==='Periodic')return interact('train')
  return change('source',p.source==='Source on'?'Background':'Source on')
 }
 if(name==='Distance rail')return level()==='Basic'?$('distance').focus():$('surveyButton').click()
 if(!stage.top){if(view!==0){view=0;scene()}return equipmentList()}
 if(view!==0){view=0;scene()}
 if($('overhead'))$('overhead').textContent='Top view'
 $('inset').hidden=true;stage.frame(name);$('dragHint').hidden=true;toast(name+' · Use the reset view button to return')
}
function clear(){stop();emptyRun();controls();scene();update()}
let settingsStation=0
function controls(){
 $('track').value=track;free=track==='Free'
 let opened=$('controls').querySelector('details')?.open
 $('essential').innerHTML=fields(i,p,free)
 const settings=$('essential').querySelector('details')
 $('advancedSlot').replaceChildren(settings)
 settings.open=!!opened&&settingsStation===i
 settingsStation=i
 if(blind())for(let k of ['tau','ref','r1','r2'])$(k)?.closest('label').remove()
 if(practical())$('example')?.remove()
 for(let e of $('controls').querySelectorAll('[data-key]')){
  e.oninput=()=>{if(e.type==='range')e.previousElementSibling.querySelector('output').value=e.value+' '+e.dataset.unit}
  e.onchange=()=>{
   if(job||busy)return
   let k=e.dataset.key
   if(e.tagName==='INPUT'&&(!e.checkValidity()||!e.value)){e.value=p[k];return}
   let preserve=['pad','mount','bins','position','blv','channel','uAngle','uAge','uHalf','uYield','uA','ur','ud','uTau'].includes(k)||k==='kv'&&i===2||k==='source'&&i!==1&&i!==4||k==='iso'&&i===3||k==='distance'&&i===6||['uA','decay','emission','activity','age','radius','tau'].includes(k)&&origin==='Imported'&&i===6
   if((e.tagName==='INPUT'?+e.value:e.value)===p[k])return
   if(!preserve&&!permit()){controls();return}
   if(k==='mount')stage.frame()
   if(k==='train'){p.source='Source on';if(e.value==='Periodic')p.pulserOff=false;book.axis=e.value==='Periodic'?'gain':'distance';book.limits=null;stage.frame()}
   if(k==='iso')p.source='Source on'
   p[k]=e.tagName==='INPUT'?+e.value:e.value
   if(k==='channel')p.blv=p.channel/64
   if(k==='ref'){book.limits=null;if(i===2)p.kv=.9;else{p.tau=p.ref==='Manual'?400:100;p.bg=p.ref==='Manual'?.35:.25}}
   if(i===3&&['kv','amplification'].includes(k))p.centers=fitSeeds(p)
   if(['mode','train'].includes(k)){
    const ids=inventory(i,p).map(x=>x.id)
    p.unplugged=p.unplugged.filter(id=>ids.includes(id)&&!(k==='mode'&&id.startsWith('feed')))
   }
   if(k==='mode'){
    if(p.mode==='MCA'){p.scaBaseline=p.blv;p.channel??=Math.floor(p.blv*64);p.blv=p.channel/64}
    else p.blv=p.scaBaseline??1.12
    chart=0;table=-1;stage.frame()}
   if(k==='iso'){peak=0;book.limits=null}
   if(!preserve){
    if(origin==='Demo')r=check(i,p).length?[]:series(i,p)
    else emptyRun()
   }
   controls();scene();update();$(k)?.focus({preventScroll:true})
  }
 }
 if($('patch'))$('patch').onclick=patch
 if($('example'))$('example').onclick=()=>{if(!permit(true))return;p.gate=10;r=sample();origin='Manual example';controls();scene();update()}
 actions()
}
function actions(){
 setupGeometry()
 let a=$('actions')
 document.querySelectorAll('#controls input,#controls select,#controls button,#speed,#level,#track,#reset,#station button').forEach(e=>e.disabled=!!job||!!busy)
 if(busy){a.replaceChildren(btn('cancelSweep','Stop scan',endSweep,null,'main'));return}
 let desc=['','Run 100 intervals','Scan voltage','Scan both spectra','Acquire 20 gates','Run two-source series','Run 10 pairs'][i]
 if(currentStep()?.batch)desc=currentStep().title
 let auto=btn('run',desc,()=>start('auto'),'play','main')
 if(job){a.replaceChildren(...(job.kind==='replay'?[]:[btn('pause',job.paused?'Resume':'Pause',togglePause,null,'main')]),btn('stop','Stop acquisition',stop,null,'outline'));return}
 let single=btn('single',i===3&&p.mode==='MCA'?'Acquire MCA':'Single gate',()=>start('single'),null,'outline')
 let more=document.createElement('div');more.className='buttons';more.append(single,btn('again',i===6?'Scan distance':'New trial',()=>{if(i===6)start('scan');else{start('auto',true)}},null,'outline'))
 if(i===3&&p.mode==='MCA')single.textContent='One MCA exposure'
 single.title='Append one exposure at the current settings'
 auto.title='Collect a complete new series'
 more.lastChild.title=i===6?'Measure paired gates at several distances':'Repeat the full experiment with a new random seed'
 if(lessonRun){
  auto.disabled=!currentStep().batch
  a.replaceChildren(auto)
  return
 }
 a.replaceChildren(...(free?[more,auto]:[auto,more]))
}
function stop(){
 if(!job)return
 const restoreFocus=$('actions').contains(document.activeElement)
 clearInterval(delay)
 if(job.kind==='replay')r=job.full
 job=null;showGeometry(p);document.querySelector('progress').hidden=true;controls();scene();update()
 if(restoreFocus)$('run')?.focus({preventScroll:true})
 if(lessonRun&&!lessonRun.loading){
  refreshCourse()
  if(lessonRun.done)scheduleStep()
  else if(lessonRun.watch||lessonRun.replay){lessonRun.paused=true;refreshCourse()}
 }
}
function start(kind,newSeed=false){
 if(job||busy)return
 if(check(i,p).length)return toast('Check connections · '+check(i,p).join(', '))
 if(i===4&&(p.lower>=p.upper||!p.power||p.wires.includes(false)))return toast('Check power, patch links and discriminator limits.')
 const block=currentStep()?.batch
 if(lessonRun){
  if(!block||lessonRun.done)return
  const saved=lessonRun.states[lessonRun.n]
  if(!validSetup())return toast('Use Replay to restore this step before counting.')
  r=block.reset?[]:structuredClone(saved.r)
  if(r.length!==block.from){toast('Restore the setup with Replay.');return}
  lessonRun.fired=true;kind='auto';newSeed=false
 }else if(origin!=='Simulation'||kind!=='single'){
  if(!permit())return
  const next=origin==='Simulation'?sequence+r.length:0
  emptyRun();sequence=next
 }
 if(newSeed){p.seed=p.seed%2147483647+1;sequence=0}
 if(r.length+(i===3&&p.mode==='MCA'?256:1)>6000)return toast('Save and clear this run first.')
 if(tab!==1)tab=0
 const fullPlan=plan(i,p,kind)
 const tasks=block?fullPlan.slice(block.from,block.from+block.count):fullPlan,batch=i===3&&p.mode==='MCA'?256:1,total=tasks.length/batch
 let pos=0,base=performance.now(),speed=$('speed').value
 const period=block?Math.max(6,3200/total):speed==='fast'?(kind==='single'?1250:Math.max(5,4500/total)):p.gate*1000/Number(speed)
 const prepare=()=>exposure(i,p,tasks.slice(pos*batch,(pos+1)*batch),sequence+r.length)
 const restoreFocus=$('actions').contains(document.activeElement)
 const first=prepare()
 job={kind,paused:false,base,period,total,pos,active:first,current:first.at(0)}
 controls();scene();update();if(view===2)drawScreen();job.base=performance.now()
 if(lessonRun){refreshCourse();locateStep()}
 if(restoreFocus)$('pause')?.focus({preventScroll:true})
 let bar=document.querySelector('progress');bar.hidden=false;bar.value=0
 delay=setInterval(()=>{
  if(job.paused)return
  let now=performance.now(),elapsed=now-job.base
  let count=Math.min(total,Math.floor(elapsed/period))
  while(pos<count){
   if(job.active){r.push(...job.active.records);job.active=null}
   else for(let k=0;k<batch;k++)r.push(measure(i,p,tasks[pos*batch+k],sequence+r.length))
   pos++
  }
  job.pos=pos;if(lessonRun)$('coachStatus').textContent=pos+' / '+total+' gates';bar.value=Math.min(1,elapsed/(period*total))
  if(pos===total){stop();toast('Acquisition complete · '+r.length+(r.length===1?' record':' records'));return}
  const t=(elapsed/period-pos)*p.gate;job.elapsed=t
  job.active??=prepare()
  job.current=job.active.at(t)
  job.liveCount=job.current.n
  $('status').textContent='Running · '+pos+'/'+total
  const recent=job.current.last.row
  const label=!recent||i===1?'':i===4?'Scaler':i===5?recent[0]:i===3?recent[0]+' · '+(batch===1?f(recent[1],2)+' V':'MCA')+' · '+recent[2]:recent[0]+(i===2?' kV · ':' cm · ')+recent[1]
  $('live').textContent=(label?label+' · ':'')+(job.liveCount!=null?job.liveCount+' counts · ':'')+f(job.current.elapsed,2)+' / '+p.gate+' s · '+(speed==='fast'?'accelerated':speed+'×')+' · '+pos+' complete'
  if(job.rendered!==pos&&now-last>95){last=now;job.rendered=pos;update()}
  else readout()
  if(view===2&&i!==4)drawLiveEvents()
 },40)
}
function togglePause(){
 if(!job)return
 if(!job.paused)job.paused=performance.now()
 else{job.base+=performance.now()-job.paused;job.paused=false}
 if(lessonRun){lessonRun.paused=!!job.paused;refreshCourse()}
 motion?.freeze(!!job.paused)
 $('status').textContent=job.paused?'Paused':'Running'
 $('pause').textContent=job.paused?'Resume':'Pause';readout();if(view===2&&i!==4)drawLiveEvents()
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
 
 if(pending===-1&&on)p.wires[j]=false
 else if(pending!==j){$('feedback').textContent='Incompatible connection. Choose the adjacent stage.';return}
 else p.wires[j]=true
 pending=-1;$('feedback').textContent='Signal path updated.';change()
 })
 let l=document.createElement('i');if(!on)l.className='open';row.append(left,l,right);return row
 }))
 $('power').textContent='Power '+(p.power?'on':'off')
 }
 function change(){wire();refreshCircuit()}
 $('power').onclick=()=>{p.power=!p.power;change()}
 $('connect').onclick=()=>{p.wires.fill(true);p.power=true;change()}
 $('scope').onclick=()=>{close();view=2;scene();drawScreen()}
 wire()
}
function drawScreen(){
 if(view!==2)return
 let el=$('screen')
 if(i===4){
 let s=scope(p)
 const chain=[p.train==='Periodic'?'Pulser':'Detector','Preamp','Unipolar','SCA','Scaler'].map((name,k)=>{
 let flow=s.enabled&&p.wires.slice(0,k).every(Boolean)&&(k<3||s.pass)
 return '<span style="--pos:'+k+'" class="'+(flow?'flow':'break')+'">'+name+'</span>'
 }).join('')
 const channels=probes.map(x=>x==='Detector'&&p.train==='Periodic'?'Pulser':x)
 el.innerHTML='<div class="scopeInputs">'+select('primary',channels,probes.indexOf(p.probe))+select('compare',channels,probes.indexOf(p.compare))+['time','scale','trigger','ca','cb'].map((k,j)=>'<label>'+['µs/div','V/div','Trig V','A µs','B µs'][j]+' <input type="number" step="any" min="'+[.1,.005,0,-p.time,-p.time][j]+'" max="'+[10,10,10,9*p.time,9*p.time][j]+'" id="'+k+'" value="'+p[k]+'"></label>').join('')+'</div><div class="chain" title="One model pulse in slow motion">'+chain+'</div><div class="chart" id="signalPlot"></div><div class="line">'+(s.found?'Triggered':'Free run')+' · Δt '+f(p.cb-p.ca)+' µs · ΔV '+f(s.dv,4)+' V · '+(s.counted?'Counted':'Blocked')+' · slow motion</div>'
 for(let e of el.querySelectorAll('select,input'))e.onchange=()=>{
 if(e.tagName==='SELECT')p[e.id==='primary'?'probe':'compare']=probes[e.value]
 else if(e.checkValidity()&&e.value)p[e.id]=+e.value
 clampCursors()
 update()}
 plot($('signalPlot'),s.g)
 const svg=$('signalPlot').querySelector('svg')
 if(svg){
  svg.style.touchAction='none';svg.style.cursor='ew-resize'
  svg.setAttribute('aria-label','Drag the nearest time cursor or edit A and B above')
  const pos=e=>{
   const x=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()).x
   return +((10*Math.max(0,Math.min(1,(x-56)/(svg.viewBox.baseVal.width-75)))-1)*p.time).toFixed(5)
  }
  let cursor
  svg.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary)return
   const x=pos(e)
   cursor=Math.abs(x-p.ca)<=Math.abs(x-p.cb)?'ca':'cb'
   if(p.ca===p.cb&&x>p.ca)cursor='cb'
   svg.setPointerCapture(e.pointerId)
  }
  svg.addEventListener('pointermove',e=>{
   if(!cursor)return
   const value=pos(e),paths=svg.querySelectorAll('[data-cursor]')
   $(cursor).value=value
   paths[cursor==='ca'?0:1]?.setAttribute('transform','translate('+((value-p[cursor])/(10*p.time)*(svg.viewBox.baseVal.width-75))+' 0)')
  })
  svg.onpointerup=e=>{if(cursor){p[cursor]=pos(e);cursor=null;clampCursors();update()}}
  svg.onpointercancel=()=>{cursor=null;drawScreen()}
 }
 el.querySelector('.line').append(btn('gridSave','Save grid',()=>paper(p),null,'soft'))
 }else{
 el.innerHTML='<canvas id="eventCanvas" width="1520" height="480" role="img" aria-label="Simulated arrivals over time"></canvas><div id="eventText"></div>'
 }
 configureMotion()
}
let motion=null,modeKey=''
function resetMotion(){
 motion?.dispose();motion=null
 $('motion').hidden=true
 $('motion').replaceChildren()
}
function configureMotion(){
 
 const key=i+'-'+view
 if(modeKey!==key&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  $(view===2?'screen':'stage').animate([{opacity:.45,transform:'scale(1.035)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'})
 }
 modeKey=key
 resetMotion()
 if(!view)return
 const host=$('motion')
 host.hidden=false
 host.innerHTML='<div id="motionLabel"></div><div id="motionControls"></div>'
 const label=$('motionLabel')
 const caption=(s)=>{if(label.textContent!==s)label.textContent=s}
 if(view===1){
  if(check(i,p).length||i===4&&p.train==='Periodic'){
   caption(cutawayText(i,{...p,offline:!!check(i,p).length},0));stage.phase(lastPhase=0);return
  }
  motion=player($('motionControls'),{seconds:6,loop:true,steps:[1,5,6].includes(i)?[.24,.57,.84]:[.24,.35,.89],paint(t){
   stage.phase(lastPhase=t)
   caption('Slow motion · '+cutawayText(i,p,t))
  }})
  return
 }
 if(i===4){
  const s=scope(p),svg=$('signalPlot')?.querySelector('svg')
  if(!svg||p.unplugged.includes('feed1')){caption('Scope offline');return}
  const cursor=document.createElementNS('http://www.w3.org/2000/svg','line')
  for(const [k,v] of Object.entries({y1:13,y2:svg.viewBox.baseVal.height-42,stroke:'#185cbb','stroke-width':2,'pointer-events':'none'}))cursor.setAttribute(k,v)
  svg.append(cursor)
  const elements=$('screen').querySelectorAll('.chain span')
  motion=player($('motionControls'),{seconds:8,steps:[.1,.3,.5,.7,.9],paint(t){
   const index=Math.round(1000*t),[time,val]=s.g.series[0].points[index]
   const x=56+t*(svg.viewBox.baseVal.width-75)
   cursor.setAttribute('x1',x);cursor.setAttribute('x2',x)
   const elapsed=time+s.delay,cycle=p.train==='Periodic'?(elapsed<0?elapsed+p.period:elapsed%p.period):elapsed
   const pulse=s.pulse(cycle)
   const levels=[pulse[0],pulse[1],pulse[2],pulse[4],s.counted?pulse[4]:0]
   elements.forEach((el,j)=>el.classList.toggle('lit',el.classList.contains('flow')&&levels[j]>[.001,.001,.001,0,0][j]))
   const channel=(j,v)=>s.g.series[j].label.includes('open')?'open':f(v,3)+' V'
   caption('Model sweep · '+f(time,3)+' μs · CH1 '+channel(0,val)+' · CH2 '+channel(1,s.g.series[1].points[index][1]))
  }})
  return
 }
 if(check(i,p).length){caption('Signal unavailable · check connections');return}
 if(job&&job.kind!=='replay'){caption('Acquisition clock · simulated gate time');drawLiveEvents();return}
 const v=currentReading(),w=eventWindow(v.last,p.gate,blind())
 const tau=i>=5&&!blind()?p.tau/1e6:0
 if(!w.events.length){
  eventChart($('eventCanvas'),w,0,tau,blind(),i,v.q)
  $('eventText').textContent=gateLabel(v.q)+(v.n!=null?' · '+v.n+' counts in '+p.gate+' s':'')
  caption(v.last?.events?'Empty gate · zero recorded events':'No matching event timestamps · run a gate')
  return
 }
 const steps=w.events.map(([s])=>s/w.end).filter(t=>t>0&&t<1)
 motion=player($('motionControls'),{seconds:8,steps,paint(t){
  eventChart($('eventCanvas'),w,w.end*t,tau,blind(),i,v.q)
  const detail=tau?' · amber bands '+p.tau+' μs':''
  caption('Event replay · '+(w.truncated?'first '+w.events.length+' arrivals':'full gate')+detail)
  $('eventText').textContent=gateLabel(v.q)+' · '+v.n+' counts in '+p.gate+' s'
 }})
}
function gateLabel(q){
 if(i===2)return Math.round(q.kv*1000)+' V · threshold '+q.threshold+' · '+q.source
 if(i===3)return q.iso+' · '+(q.mode==='MCA'?'Channel '+Math.floor(q.blv*64):'Window '+f(q.blv,3)+'–'+f(q.blv+q.window,3)+' V')+' · '+q.source
 if(i===5)return q.position
 return (i===6?q.iso+' · ':'')+q.distance+' cm · '+q.source
}
function drawLiveEvents(){
 if(!job?.current||!$('eventCanvas'))return
 const v=job.current,tau=i>=5&&!blind()?p.tau/1e6:0
 const w=eventWindow(v.last,p.gate,blind())
 eventChart($('eventCanvas'),w,Math.min(w.end,v.elapsed),tau,blind(),i,v.q)
 $('eventText').textContent=gateLabel(v.q)+' · '+v.n+' counts · '+f(v.elapsed,2)+' / '+p.gate+' s'
 $('motionLabel').textContent=(job.paused?'Paused':'Live gate')+' · '+(w.truncated?'first '+w.events.length+' timestamps shown':'simulated time')+(tau?' · recovery '+p.tau+' μs':'')
}

function tableHTML(t){
 return '<div class="scroll"><table><thead><tr>'+t.head.map(a=>'<th>'+a+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(row=>'<tr>'+t.head.map((_,j)=>'<td>'+(typeof row[j]==='string'?row[j]:f(row[j],5))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function update(){
 if(lessonRun&&!lessonRun.loading&&!job)queueMicrotask(refreshCourse)
 const missing=check(i,p),connection=$('connection'),monitor=i===4&&inventory(i,p).find(x=>['ch1','ch2','feed1'].includes(x.id)&&p.unplugged?.includes(x.id))
 connection.textContent=missing.length?'Open · '+missing[0]:monitor?'Open · '+monitor.name:'Connections'
 connection.classList.toggle('openLink',!!missing.length||!!monitor)
 $('reading').textContent=missing.length?'Acquisition blocked':practical()?'Practical':i===1?'Gate · '+p.gate+' s':i===2?'Bias · '+Math.round(p.kv*1000)+' V':i===3?p.mode+' · '+p.iso:i===4?p.probe+' / '+p.compare:i===5?'Recovery · '+p.tau+' µs':'Window · '+f(p.radius*10,2)+' mm radius'
 $('trace').disabled=!!missing.length||!!job||!!busy
 if(missing.length)$('live').textContent='Open link · '+missing.join(', ')+'. Previous records retained.'

 if(job&&job.kind==='replay')$('status').textContent='Replay · '+r.length
 if(!job)$('status').textContent=missing.length?(r.length?'Offline · saved data':'Offline'):origin==='Demo'?'Simulated demo':origin==='Simulation'?(r.length?r.length+(r.length===1?' record':' records'):'Ready'):origin
 data=analyze(i,p,r,origin)
 readout()
 if(i===1&&r.length&&!practical()){
 const mean=avg(r.map(x=>x.row[0]))
 data.L.push(['Relative Poisson SD',mean>0?f(100/Math.sqrt(mean))+'%':'—'])
 }
 if(i===3)data.tables.push({name:'Raw gates',head:schemas[i],rows:r.map(q=>q.row)})
 if(trialRows.length&&i===5){data.tables.push({name:'Trial study',head:['Trial','Estimate µs','Error µs','Seed'],rows:trialRows});data.calc.push(trialSummary)}
 if(blind()){
  data.L=[['Recorded gates',r.length],['Target',40],['Estimate','Hidden']]
  data.charts=[{title:'Recorded counts',x:'Gate',y:'Counts',series:[{label:'Observed',points:r.map((q,j)=>[j+1,q.row[1]])}]}]
  data.tables[0].head.splice(4,1);data.tables[0].rows.forEach(a=>a.splice(4,1))
  data.calc=data.calc.slice(0,1);data.discussion='Use the four measured rates to estimate recovery. Enter your estimate under Graphs to compare.'
  if(tab===4||tab===6)tab=0
 }
 if(practical()&&!r.length){data.L=[];data.charts.forEach(g=>g.series=[]);data.tables.forEach(t=>t.rows=[])}
 journey()
 if(chart>=data.charts.length)chart=0
 if(table<0||table>=data.tables.length)table=Math.max(0,data.tables.findIndex(t=>['Gates','Raw gates','Observations'].includes(t.name)))
 buildTabs()
 if(tab>=4){
  if(tab===4||tab===6){
   if(tab===6)renderStudy($('data'),i,p,r,data)
   else surveyView()
   investigations()
  }else if(tab===5)procedure()
  else if(tab===8)renderTutor()
  else renderFiles(tab===9)
  if(view===2&&!job)drawScreen()
  return
 }
 if(!(i===4&&p.train==='Periodic')&&!practical()&&(origin==='Simulation'||origin==='Demo'))data.calc.unshift('Source geometry · '+p.distance+' cm at '+(i===5?'±':'')+p.angle+'°. The modeled window intercepts '+f(100*expectation(i,p).geometry,4)+'% of isotropic emission. '+detail())
 let metrics='<div class="metrics">'+data.L.map(([k,v])=>'<div><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div>'
 let grid=tab!==1?'':'<div class="row"><h3>Measurements · '+origin+'</h3><div class="spacer"></div>'+select('tablePick',data.tables.map(t=>t.name),table)+'</div>'+tableHTML(data.tables[table])
 let pick=i===3&&chart===0
 let graph=tab!==0?'':'<div class="row"><button class="soft" id="svgSave">Save SVG</button><div class="spacer"></div>'+select('plotPick',data.charts.map(q=>q.title),chart)+'</div><div id="plot" class="chart"></div>'+(pick?'<div class="line">'+select('peakPick',['Low peak','High peak'],peak)+' <label>Center V <input type="number" id="fitCenter" aria-label="Fit center in volts" min="0" max="4" step="any" value="'+f(p.centers[(p.iso==='Co-60'?0:2)+peak],4)+'"></label> <button id="fitReset" class="soft">Refit</button></div>':'')
 let secondary=data.charts[chart===0?1:0]
 let other=tab===0&&secondary?'<section><h3>'+secondary.title+'</h3><div id="other" class="chart"></div></section>':''
 let study=i===5?blind()?'<div class="note">Estimate τ after 10 gates in each position. <input id="estimate" aria-label="Estimate in microseconds" type="number" min="0" step="any"> µs <button class="main" id="reveal">Check estimate</button></div>':'<div class="note"><button class="soft" id="trials">Test 30 series</button> '+(submitted===null?'':'Your estimate '+submitted+' µs · model '+p.tau+' µs. ')+trialSummary+'</div>':''
 if(i===3&&!job&&data.fits[0]&&data.fits[1]&&origin!=='Imported')study='<div class="pad"><button id="unknown" class="soft">Identify a simulated unknown</button></div>'
 if(i===6&&(!practical()||r.length)){
  const e=flowRates(p)
  study='<div class="rateFlow" aria-label="Model rates per second">'+[['Emitted',e.emitted],['At window',e.incident],['Signal before losses',e.rate],['Gross with background',e.input],['Missed',e.lost],['Registered gross',e.recorded]].map(([name,v])=>'<div><small>'+name+'</small><b>'+f(v,3)+'/s</b></div>').join('')+'</div><p class="caption31">Expected rates with source present · '+f(e.activity,1)+' Bq · losses include background. Measured efficiencies use paired gates.</p>'
 }
 if(i===2)study+='<p class="caption31">09101-00 · 600–1100 V catalogue range. Scan candidates depend on the simulated electronics.</p>'
 if(i===3)study+='<p class="caption31">'+(origin==='Imported'?'Imported counts · provenance unverified':'Synthetic counts')+' · evaluated line energies · R uncertainty in percentage points.</p>'
 if(i===5&&!blind())study+='<p class="caption31">Type B reference ≈ 100 µs · teaching preset 400 µs · active model '+p.tau+' µs. Only accepted events start dead time.</p>'

 let body=[
 '<div class="'+(secondary?'split':'graphSolo')+'"><section>'+graph+'</section>'+other+'</div>'+study+(i===3?'<div class="pad"><button id="fitTable" class="soft">Review peak fits</button></div>':''),
 '<div class="pad">'+grid+'</div>',
 '<div class="pad">'+law()+'<p>'+symbols[i]+'</p><ol>'+data.calc.map(a=>'<li>'+a+'</li>').join('')+'</ol><h3>Discussion</h3><p>'+data.discussion+'</p></div>',
 '<div class="pad"><h3>'+lesson().goal+'</h3><p>'+lesson().theory+'</p>'+law()+'<p>'+symbols[i]+'</p><p>'+notes[i]+'</p><p>'+lesson().quiz[0]+'</p><details><summary>Check your answer</summary><p>'+lesson().quiz[1]+'</p></details><details><summary>Manual review · '+questions[i].length+' questions</summary><ol>'+questions[i].map(a=>'<li>'+a+'</li>').join('')+'</ol></details><a target="_blank" href="'+$('manual').href+'">Manual · pp. '+lesson().pages+'</a></div>'
 ][tab]
 $('data').innerHTML=(tab===3||tab===5?'':metrics+(data.alert&&!job?'<div class="warn">'+data.alert+'</div>':''))+body
 if(!job&&tab<=2&&(track==='Guided'||!r.length)){
  const cue=document.createElement('div');cue.className='nextAction'
  const target=tab===1?[0,'View graphs']:tab===0?[2,'Check calculations']:[7,'Interpret results']
  const guidance=[
   '',
   'Compare the measured spread with the Poisson prediction.',
   'Check the count rate and noise at neighboring voltages.',
   'Inspect peak positions and widths before interpreting the calibration.',
   'Compare the shaped pulse with the analyzer limits.',
   'Compare all four positions using equal gate times.',
   'Compare source and background counts at the same distance.'
  ]
  const text=document.createElement('span')
  text.textContent=!r.length?'No measurements yet. '+instructions[i]:tab===1?'Check your recorded values before comparing the graphs.':tab===0?guidance[i]:'Check the units, then explain your result in the notebook.'
  cue.append(text,btn('nextAction',r.length?target[1]:'Go to acquisition',()=>!r.length?goTo('acquisition'):tab===2?openNotes(false):page(target[0],true),'','soft'))
  $('data').prepend(cue)
 }
 if($('unknown'))$('unknown').onclick=unknownSource
 if($('fitTable'))$('fitTable').onclick=()=>{table=0;page(1,true)}
 if($('other'))plot($('other'),secondary)
 if($('svgSave'))$('svgSave').onclick=graphFile
 if($('trials'))$('trials').onclick=trialStudy
 if($('reveal'))$('reveal').onclick=()=>{
  let el=$('estimate')
  if(job||!el.value||!el.checkValidity()||['Sr 1','Sr 2','Both','Background'].some(k=>r.filter(o=>o.row[0]===k).length<10))return toast('Enter a nonnegative estimate after ten gates per position.')
  if(origin!=='Simulation')return toast('Use simulated gates for a known reference.')
  submitted=+el.value;controls();scene();update()
 }
 if($('tablePick'))$('tablePick').onchange=e=>{table=+e.target.value;update();$('tablePick')?.focus({preventScroll:true})}
 if($('plot')){
 $('plotPick').onchange=e=>{chart=+e.target.value;update();$('plotPick')?.focus({preventScroll:true})}
 if(pick){$('peakPick').onchange=e=>{peak=+e.target.value;update()};$('fitCenter').onchange=e=>{if(e.target.value&&e.target.checkValidity())p.centers[(p.iso==='Co-60'?0:2)+peak]=+e.target.value;update()};$('fitReset').onclick=()=>{p.centers=fitSeeds(p);update()}}
 plot($('plot'),data.charts[chart],pick?x=>{let k=(p.iso==='Co-60'?0:2)+peak;p.centers[k]=x;update();toast(data.fits[k]?'Fit center '+f(data.fits[k].mu,4)+' V':'Fit unresolved. Select the center or use Refit.')}:null)
 }
 if(view===2&&(!job||job.kind==='replay'||!$('screen').firstChild))drawScreen()
}
function unknownSource(){
 const cal=calibration(...data.fits)
 if(!cal)return toast('Select two valid cobalt peaks first.')
 const seed=(p.seed+700001+(book.challenge||0)*1087)>>>0
 book.challenge=(book.challenge||0)+1
 const rng=random(seed^0x1872a91f),iso=rng()<.5?'Na-22':'Co-60'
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

function refreshCircuit(){
 if(origin==='Demo'&&!check(i,p).length)r=series(i,p)
 controls();scene();update()
}
// Inspection intercepts only the apparatus. The existing inventory remains the keyboard alternative.
let reading=null,partHelp=null,downAt=null
const inspectButton=$('inspectPart'),spot=$('spot'),sceneBox=host.closest('.scene'),dialogBox=document.querySelector('dialog')
sceneBox.append(spot)
function stopReading(resume=true){
 if(!reading)return
 const old=reading
 reading=null;downAt=null
 if(old.surface)old.surface.title=old.tip
 delete host.dataset.inspect
 inspectButton.setAttribute('aria-pressed','false')
 inspectButton.textContent='Inspect'
 inspectButton.title='Inspect a part without operating it'
 spot.hidden=true
 if(old.cut&&view===1&&resume){view=old.view;scene();drawScreen();$('shortcuts').open=old.tools}
 if(resume&&old.watch&&old.course===lessonRun&&lessonRun.paused&&!lessonRun.hint)pauseCourse()
 else if(resume&&old.running&&job===old.job&&job?.paused)togglePause()
}
inspectButton.onclick=()=>{
 if(reading)return stopReading()
 const c=lessonRun
 if(busy||c?.animating&&!c.watch&&!c.replay)return toast('Finish this operation before inspecting.')
 const watch=c&&(c.watch||c.replay)&&!c.paused&&!c.finished
 reading={watch,course:c,job,running:job&&!job.paused,view,tools:$('shortcuts').open}
 if(watch)pauseCourse()
 else if(reading.running)togglePause()
 host.dataset.inspect='true'
 const surface=host.querySelector('canvas:not(.previousRig)')
 if(surface){reading.surface=surface;reading.tip=surface.title;surface.title='Select a part to inspect'}
 inspectButton.setAttribute('aria-pressed','true')
 inspectButton.textContent='Done'
 inspectButton.title='Return to operation'
 toast('Inspect · tap a component or choose Equipment. Done returns to operation.')
}
function showReading(hit,x,y){
 if(!reading)return
 $('toast').hidden=true
 const selected=hit&&selection(i,p,hit.key,hit.detail)
 if(!selected)return toast('Select an instrument or use Equipment for the full list.')
 const rect=sceneBox.getBoundingClientRect()
 if(x!=null){
  spot.style.left=(x-rect.left)+'px';spot.style.top=(y-rect.top)+'px';spot.hidden=false
 }
 dialogBox.dataset.side=x==null?'center':innerWidth<740?(y>innerHeight/2?'top':'bottom'):x>innerWidth/2?'left':'right'
 equipmentList(selected.id,selected.control)
}
dialogBox.addEventListener('close',()=>{
 if(!dialogBox.open||!$('partsGrid')){spot.hidden=true;delete dialogBox.dataset.side}
})
$('geometryPanel').addEventListener('keydown',e=>{
 if(!reading||!e.target.closest('.geometryField')||e.key==='Tab'||e.key==='Escape')return
 e.preventDefault()
 if(['Enter',' '].includes(e.key))e.target.closest('.geometryField').click()
},true)
$('geometryPanel').addEventListener('beforeinput',e=>{if(reading)e.preventDefault()},true)
$('geometryPanel').addEventListener('click',e=>{
 const field=e.target.closest('.geometryField')
 if(!reading||!field)return
 e.preventDefault();e.stopImmediatePropagation()
 field.classList.add('inspectField')
 dialogBox.addEventListener('close',()=>field.classList.remove('inspectField'),{once:true})
 showReading({key:'inspect:scale'})
},true)
host.addEventListener('pointerdown',e=>{
 if(reading&&e.isPrimary)downAt=[e.clientX,e.clientY]
},true)
host.addEventListener('click',e=>{
 if(!reading)return
 e.preventDefault();e.stopImmediatePropagation()
 if(downAt&&e.detail&&Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])>7){downAt=null;return}
 downAt=null
 const pin=e.target.closest('.pin')
 const hit=pin?{key:pin.textContent}:e.target.id==='dimension'?{key:'inspect:scale'}:stage.pick?.(e)
 const b=host.getBoundingClientRect()
 showReading(hit,pin?b.left+parseFloat(pin.style.left):e.clientX,pin?b.top+parseFloat(pin.style.top):e.clientY)
},true)
host.addEventListener('keydown',e=>{
 if(!reading||e.target.tagName!=='CANVAS'||!['Enter',' '].includes(e.key))return
 e.preventDefault();e.stopImmediatePropagation()
 equipmentList()
},true)
document.addEventListener('keydown',e=>{
 if(reading&&e.key==='Escape'&&!dialogBox.open){e.preventDefault();stopReading()}
})
document.addEventListener('click',e=>{
 if(!reading||dialogBox.contains(e.target)||host.contains(e.target)||e.target.closest('#inspectPart,#equip,.tools,#overhead,#shortcuts,.geometryField'))return
 if(e.target.closest('#inset')){
  e.stopImmediatePropagation()
  showReading({key:'inspect:crystal'},e.clientX,e.clientY)
  return
 }
 if(e.target.closest('button,input,select,summary,a'))stopReading(!e.target.closest('#coachPlay,#pause'))
},true)
function equipmentList(initial,control=''){
 if(typeof initial!=='string')initial=null
 const enabled=!!reading,step=currentStep()
 const options={reading:enabled,control,clear:()=>spot.hidden=true,
  cut:!lessonRun&&!job&&view===0&&!(i===4&&p.train==='Periodic')?()=>{
   close();reading.cut=true;view=1;scene();drawScreen()
   toast('Conceptual cutaway · select an internal part. Done returns to the bench.')
  }:null,
  physics:id=>{close();stopReading();startPhysics(id)},
  trace:()=>{close();tracePanel(i,p,r,practical(),origin)},
  tutor:!job&&!busy?(x,info)=>{
   close()
   partHelp={name:x.name,text:[x.name,info.control,info.purpose,info.principle,info.usage,step?stepAdvice(step):info.context].filter(Boolean).join('\n')}
   stopReading(false)
   if(step&&!lessonRun.hint)courseHint()
   else help()
   partHelp=null
  }:null,
  replay:step&&!job?()=>{close();stopReading(false);visitStep(lessonRun.n,true)}:null}
 partsPanel(i,p,equipment,name=>{if(view!==0){view=0;scene()}interact(name)},()=>{controls();scene();update()},referenceList,!!job||!!busy,practical(),initial,options)
}
$('trace').onclick=()=>tracePanel(i,p,r,practical(),origin)
$('connection').onclick=()=>{
 const items=inventory(i,p),open=items.find(x=>p.unplugged?.includes(x.id)||x.id==='bias'&&p.biasOff)
 if(i===3&&!p.power&&p.mode==='SCA'&&!open)return equipmentList('psu')
 if(i===4&&!open&&(p.train==='Periodic'?p.pulserOff:p.detectorOff))return equipmentList(p.train==='Periodic'?'pulser':'hv')
 const patch=i===4?(!p.power?'psu':['in','shape','disc','logic'][p.wires.indexOf(false)]):null
 if(open||patch)return equipmentList(open?.id||patch)
 sockets(i,p,refreshCircuit,equipmentList,!!job||!!busy)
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
function renderFiles(exporting){
 if(job||busy)return toast('Stop the acquisition before managing records.')
 let saved=[]
 try{saved=JSON.parse(localStorage.getItem(key())||'[]')}catch{}
 const list=()=>saved.map((s,k)=>'Run '+(saved.length-k)+' · '+s.origin+' · '+s.r.length+' rows · '+s.p.distance+' cm · '+s.p.angle+'°')
 const root=workspace(exporting?'Export':'Lab notebook')
 root.innerHTML=exporting?
  '<div class="workspaceGrid"><section><h3>Data files</h3><div id="fileActions"></div><div id="pickExport"></div><p>Raw CSV includes all recorded rows. Table CSV uses the selected measurement table.</p></section><section><h3>Lab report</h3><div id="reports"></div><p>Includes settings, notes, results, calculations and graphs.</p><button id="toNotebook" class="soft">Notes &amp; saved runs</button></section></div><div id="msg" role="status"></div>':
  '<div class="workspaceGrid"><section class="notes"><h3>Prediction</h3><label for="draft"></label><textarea id="draft" maxlength="4000"></textarea><h3>Interpretation</h3><label for="reflection"></label><textarea id="reflection" maxlength="4000"></textarea><p>Notes stay with this experiment while this page is open. Save the run to keep a copy in this browser.</p><button class="soft" id="keepNote">Return to acquisition</button></section><section><h3>Current run</h3><div id="fileActions"></div><p id="msg" role="status"></p><div id="savedList"></div><div id="savedActions"></div><div id="comparison"></div><details id="recovery"><summary>Earlier runs in this tab</summary><div id="history"></div></details><details id="importData"><summary>Import measurements</summary><p>Use the raw CSV header and current gate settings. Importing replaces the displayed records. Use gross or background and a decimal point.</p><code></code><input aria-label="Import raw CSV" id="csv" type="file" accept=".csv,text/csv"></details><div id="erase"></div></section></div>'
 if(!exporting){
  root.querySelector('code').textContent=schemas[i].join(',')
  root.querySelector('[for=draft]').textContent=predictions[i]
  root.querySelector('[for=reflection]').textContent=interpretations[i]
  $('draft').value=responseNote
  $('reflection').value=reflection
  $('draft').oninput=e=>{responseNote=e.target.value}
  $('reflection').oninput=e=>{reflection=e.target.value}
  $('keepNote').onclick=()=>{page(0);goTo('acquisition')}
  if(track==='Guided'&&r.length&&origin!=='Demo')$('keepNote').after(btn('finishNotes','Export results',()=>page(9,true),'download','soft'))
 }
 function showList(){
  $('savedList').innerHTML=saved.length?'<h3>Saved in this browser</h3>'+select('savePick',list(),0):'<p>No locally saved runs yet.</p>'
  $('file1').disabled=!saved.length
  $('compareSaved').disabled=!saved.length
  $('comparison').replaceChildren()
  if($('compareSaved'))$('compareSaved').onclick=()=>{
   let s=saved[+$('savePick').value]
   if(blind()||s.track==='Practical'&&i===5&&s.submitted===null)return $('msg').textContent='Finish the blind estimate in both runs first.'
   let old=analyze(i,s.p,s.r,s.origin)
   $('comparison').innerHTML=tableHTML({head:['Metric','Current','Saved'],rows:data.L.map(([k,x],j)=>[k,String(x),String(old.L[j]?.[1]??'—')])})
  }
 }
 let name='lab-0'+i+'-'+origin.replace(/ /g,'-'),save=(suffix,rows)=>download(name+suffix+'.csv',rows.map(q=>q.map(x=>Number.isNaN(x)?'':x).join(',')).join('\n'),'text/csv')
 const report=(print=false)=>{let html='<!doctype html><meta charset="utf-8"><title>'+lesson().title+'</title><style>body{max-width:920px;margin:4% auto;font:16px/1.5 system-ui;color:#16315a}td,th{border:1px solid #ddd;text-align:right;padding:5px}table{border-collapse:collapse;font-size:12px}pre{white-space:pre-wrap}tr,svg,h3{break-inside:avoid}svg text{text-anchor:middle;font:11px Arial}text[text-anchor=end]{text-anchor:end}h1,h2,h3{color:#1455b9}table{width:100%}</style><header>Vibe Physics AI · Nuclear Virtual Lab · '+track+'</header><h1>'+lesson().title+'</h1>'+origin+' · '+r.length+' records · Manual pp. '+lesson().pages+'<p>'+lesson().goal+'</p>'+law()+'<p>'+symbols[i]+'</p><p>Prediction · '+escapeText(responseNote)+'</p><p>Interpretation · '+escapeText(reflection)+'</p><p>'+data.L.map(q=>q.join(' = ')).join(' · ')+'</p><strong>'+data.alert+'</strong><ol>'+data.calc.map(q=>'<li>'+q+'</li>').join('')+'</ol><p>'+data.discussion+'</p>'+data.charts.map((g,j)=>{let div=document.createElement('div');div.id='report'+j;div.style.cssText='width:800px;height:300px;position:absolute;left:-10000px';document.body.append(div);plot(div,g);let html='<h3>'+g.title+'</h3>'+g.series.map(a=>a.label).join(' / ')+(div.querySelector('svg')?.outerHTML||'');div.remove();return html}).join('')+'<h2>Settings</h2><pre>'+escapeText(JSON.stringify({...p,tau:blind()?'withheld':p.tau,streamStart:sequence},null,2))+'</pre>'+data.tables.map(t=>'<h3>'+t.name+'</h3>'+tableHTML(t)).join('')
 if(print){const frame=document.createElement('iframe');frame.style.cssText='position:fixed;left:-1500px;width:1000px;height:740px';frame.onload=()=>{frame.contentWindow.print();setTimeout(()=>frame.remove(),5000)};frame.srcdoc=html;document.body.append(frame)}
 else download(name+'.html',html,'text/html')
 }
 const operations=[
 ['Save locally',()=>{try{
   let next=[structuredClone(saveState()),...saved]
   localStorage.setItem(key(),JSON.stringify(next));saved=next;showList();$('msg').textContent='Saved in this browser.'
 }catch{$('msg').textContent='Storage unavailable. Export CSV instead.'}}],
 ['Restore',()=>{let obj=saved[+$('savePick')?.value];if(!obj)return $('msg').textContent='No saved run here.';if(!permit(true))return;obj.book.previous=book.previous;restore(obj);goTo('results')}],
 ['Replay',()=>{if(!r.length)return;archive();let a=r.slice(),j=0;tab=0;r=[];job={kind:'replay',full:a};actions();update();delay=setInterval(()=>{r.push(...a.slice(j,j+Math.ceil(a.length/34)));j=r.length;if(j>=a.length)stop();else update()},94)}],
 ['Raw CSV',()=>save('-raw',[schemas[i],...r.map(q=>q.row)])],
 ['Table CSV',()=>save('-analysis',[data.tables[table].head,...data.tables[table].rows])],
 ['Report HTML',()=>report()],['Clear records',()=>{if(permit(true)){tab=0;clear();goTo('acquisition')}}],['Print / PDF',()=>report(true)]
 ].map(([l,fn],j)=>btn('file'+j,l,fn,null,j===(exporting?3:0)?'main':'outline'))
 if(exporting){
  $('fileActions').append(operations[3],operations[4])
  if(book.sets.length&&!blind())$('fileActions').append(btn('exportSweeps','Scan CSV',()=>download('lab-0'+i+'-scans.csv',surveyCSV(i,book.sets),'text/csv'),null,'outline'))
  $('pickExport').innerHTML='<label>Table '+select('exportTable',data.tables.map(t=>t.name),table)+'</label>'
  $('exportTable').onchange=e=>{table=+e.target.value}
  $('reports').append(operations[5],operations[7])
  $('toNotebook').onclick=files
  return
 }
 $('fileActions').append(operations[0],operations[2])
 operations[2].disabled=!r.length
 $('savedActions').append(operations[1],btn('compareSaved','Compare',null,null,'outline'))
 $('erase').append(operations[6])
 $('recovery').hidden=!book.previous
 if(book.previous){
  const desc=o=>o.origin+' · '+o.r.length+' rows · '+o.p.gate+' s'
  $('history').append(btn('previousRun','Previous run · '+desc(book.previous),()=>previousRun(),null,'soft'))
  const earlier=historyByStation.get(i)||[]
  for(let j=earlier.length-1;j>=0;j--)$('history').append(btn('older'+j,desc(earlier[j]),()=>previousRun(j),null,'outline'))
 }
 showList()
 if(blind()){$('importData').hidden=true;$('csv').disabled=true;$('msg').textContent='Use Free mode for imported rates. Practical mode uses a simulated hidden recovery time.'}
 $('csv').onchange=async e=>{try{let file=e.target.files[0];if(!file)return;if(file.size>1000000)throw Error('CSV exceeds 1 MB.');const experiment=i,source=e.target;let text=await file.text();if(experiment!==i||!source.isConnected)return;let rows=parseCSV(i,text,p);if(!permit(true))return;emptyRun();r=rows;origin='Imported';tab=1;controls();scene();update();toast('Imported student measurements')}catch(e){if($('msg'))$('msg').textContent=e.message}}
}
async function renderTutor(){
 let t=tutor(i,p,data,r,origin,blind()?equipment.filter(e=>e.article!=='09005-00'):equipment)
 t.blocks.unshift(...inventory(i,p,equipment).map(x=>[x.name+' apparatus lead connection',x.name+' · '+x.role+'. '+x.link+'. '+x.ref+'.']))
 const faults=check(i,p)
 if(faults.length)t.blocks.unshift(['fault missing open setup troubleshoot power cable connection problem error invalid check','Open Connections and restore '+faults.join(', ')+'. Saved readings are from an earlier setup.'])
 if(practical())t.blocks.splice(0,t.blocks.length,...t.blocks.filter(([key])=>!/results current|uncertainty calculation|answer solution|manufacturer specs/.test(key)))
 if(practical())t.blocks.unshift(['results calculations answer solution values formula quiz hint',predictions[i]+' '+hints[i]])
 const step=currentStep()
 const part=partHelp
 if(part)t.blocks.unshift(['selected part component '+part.name,part.text])
 if(step)t.blocks.unshift(['current step procedure hint help next operation confused stuck where how what now',stepAdvice(step)])
 const root=workspace('Physics tutor')
 root.innerHTML='<div class="workspaceGrid"><section><h3>Ask about this run</h3><div id="quick" class="modalActions"></div><textarea id="question" placeholder="Ask about the apparatus or results…" aria-label="Your question"></textarea><div class="line"><span id="engine">Local programmed guidance</span><button id="ask" class="main">Ask tutor</button></div></section><section><h3>Explanation</h3><div class="answer" role="status" id="ans"></div></section></div>'
 let use=false,request=0
 const question=$('question')
 question.value=book.tutorQuestion||''
 question.oninput=()=>{book.tutorQuestion=question.value}
 function ask(q){
  const out=$('ans'),token=++request
  out.textContent='Checking this run…'
  t.reply(q,use).then(s=>{if(token===request)out.textContent=s})
 }
 $('quick').replaceChildren(...['Check setup','Calculations','Graph','Results','Quiz'].map((s,j)=>btn('quick'+j,s,()=>ask(s),null,'soft')))
 if(step)$('quick').prepend(btn('stepHelp','Current step',()=>{$('ans').textContent=stepAdvice(step)}),btn('repeatHint','Replay operation',()=>visitStep(lessonRun.n,true)))
 if(part)$('quick').prepend(btn('partHelp',part.physics?'Current process':'Selected part',()=>{$('ans').textContent=part.text}))
 $('ask').onclick=()=>ask($('question').value);if(part)$('ans').textContent=part.text;else if(step)$('ans').textContent=stepAdvice(step);else ask('Check setup')
 if(document.body.hasAttribute('data-local-server'))try{use=(await (await fetch('./tutor')).json()).available;if(use&&root.isConnected)$('engine').textContent='Local AI · constrained retrieval'}catch{}
}
for(let [id,txt,ic,fn] of [['manual','Manual','book'],['files','Notebook','files',files],['guide','Procedure','guide',guide],['reset','Reset experiment','reset',()=>{if(permit(true))switchTo(i,true)}],['tutor','Physics tutor','tutor',help],['equip','Equipment','info',equipmentList],['close','Close','close',close]])fill(id,txt,ic,fn)
function rendererTools(){
 $('overhead')?.remove()
 document.querySelector('.tools').replaceChildren()
 host.title='Tap the apparatus or use Instrument controls below.'
 host.dataset.renderer=stage.top?'3d':'2d'
 if(!stage.top){$('dragHint').hidden=true;$('inset').hidden=true}
if(stage.top){
 $('stage').title='Drag sources to move them. Drag knobs vertically or tap for precise settings. Tap cables to inspect.'
 const topBtn=btn('overhead',i===1||i===6&&p?.mount==='Upright'?'Front view':'Top view',()=>{if(view!==0){view=0;scene()}topBtn.textContent=stage.top()?'3D view':((i===1||i===6&&p.mount==='Upright')?'Front view':'Top view');$('inset').hidden=topBtn.textContent==='3D view'||i!==3||p.mode!=='SCA'},'cube')
 $('equip').after(topBtn)
}
for(let [ic,label,fn] of [['minus','Zoom out',()=>stage.zoom(1.15)],['plus','Zoom in',()=>stage.zoom(.86)],['home','Reset view',()=>{if($('overhead'))$('overhead').textContent='Top view';if(lessonRun?.physical&&view===0&&!lessonRun.done){stage.aim?.(currentStep());showApparatus()}else{stage.frame();scene()}}],['full','Full screen',toggleFullView]]){if(!stage.top&&ic!=='full')continue;let b=btn(ic,'',fn,ic,'icon');b.title=label;b.setAttribute('aria-label',label);document.querySelector('.tools').append(b)}

 const button=$('renderer')
 button.textContent=stage.top?'Use 2D':'Use 3D'
 button.title=stage.top?'Switch to interactive schematic':'Load the 3D bench'
 button.disabled=false
}
function showStage(){
 rendererTools()
 if(view===2)return
 stage.set(i,p,views()[view])
 $('inset').hidden=!stage.top||view!==0||i!==3||p.mode!=='SCA'
 $('dragHint').hidden=!stage.top||view!==0||(i===4&&p.train==='Periodic')||(i===5?p.position==='Background':p.source!=='Source on')||origin==='Imported'||origin==='Manual example'
 readout()
 if(view===1)stage.phase(lastPhase)
 if(lessonRun&&!lessonRun.loading){
  if(!stage.aim&&isScope(currentStep())&&view===0){view=2;scene();drawScreen()}
  focusStep();locateStep()
 }
}
function useDiagram(reason){
 stage.dispose?.()
 host.replaceChildren($('dimension'))
 host.style.background=''
 host.classList.remove('internal')
 $('dimension').hidden=true
 stage=fallback(host,interact,moveSource)
 showStage()
 if(reason)toast(reason)
}
async function useModel(){
 const button=$('renderer')
 button.disabled=true
 button.textContent='Loading 3D…'
 let gl
 try{
  const canvas=document.createElement('canvas')
  gl=canvas.getContext('webgl2',{antialias:devicePixelRatio<1.5,alpha:true})
  if(!gl){
   button.hidden=true
   if(location.search.includes('renderer=3d'))toast('WebGL unavailable. Interactive 2D is active.')
   return
  }
  let timeout
  const {bench}=await Promise.race([
   import('./bench.js'),
   new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('3D download timed out')),20000)})
  ]).finally(()=>clearTimeout(timeout))
  if(gl.isContextLost())throw Error('WebGL context unavailable')
  // Do not interrupt the first drag on the interactive startup schematic.
  while(stage.dragging?.())await new Promise(resolve=>setTimeout(resolve,100))
  const old=host.querySelector('canvas')
  const model=bench(host,interact,moveSource,gl,()=>{
   if(stage===model)useDiagram('3D stopped. Switched to interactive 2D with your data intact.')
  })
  stage=model
  if(view!==2){
   // Keep a fully painted bench over the backing buffer until the first WebGL draw.
   old.classList.add('previousRig')
   old.setAttribute('aria-hidden','true')
  }else old.remove()
  showStage()
 }catch(error){
  console.warn('3D unavailable',error)
  if(!stage.top)gl?.getExtension('WEBGL_lose_context')?.loseContext()
  useDiagram('3D unavailable. Continue in interactive 2D.')
 }
}
$('renderer').onclick=()=>stage.top?useDiagram():useModel()
rendererTools()
let resizeTimeout,layoutWidth=innerWidth
window.addEventListener('resize',()=>{
 if(layoutWidth===innerWidth)return
 layoutWidth=innerWidth
 clearTimeout(resizeTimeout)
 resizeTimeout=setTimeout(()=>{if(data&&tab<2&&!busy)update()},100)
})
// The rehearsal borrows the live bench. Keep the student's session out of
// the temporary run, including its history, data and notebook drafts.
import {protocol} from './training.js'
let lessonRun=null
const ribbon=document.createElement('section')
ribbon.id='coach';ribbon.hidden=true;ribbon.setAttribute('aria-label','Visual procedure')
$('work').before(ribbon)
const currentStep=()=>lessonRun?.steps[lessonRun.n]
function captureBench(){
 return structuredClone({...snapshot(),book,view,tab,chart,peak,table,speed:$('speed').value,tools:$('shortcuts').open,advanced:!!$('advancedSlot').querySelector('details[open]')})
}
function loadBench(saved){
 const q=lessonRun?structuredClone(saved):saved
 ;({p,r,origin,track,responseNote,reflection,submitted,sequence,trialSummary,trialRows,book,view,tab,chart,peak,table}=q)
 $('speed').value=q.speed
 if(!lessonRun)stage.frame()
 controls();scene();update()
 $('shortcuts').open=q.tools
 $('advancedSlot').querySelector('details').open=q.advanced
}
function beginCourse(watch){
 if(job||busy||lessonRun||practical())return
 const startState={...captureBench(),p,r,book}
 $('results').classList.remove('expanded')
 lessonRun={watch,steps:protocol(i),saved:startState,states:[],n:0}
 document.body.classList.add('inCourse')
 const initial=defaults(i)
 // Start with a few controls off target so practice requires a real change.
 if(i!==4)initial.gate=5
 if([1,3,5,6].includes(i))initial.distance=6
 if(i===1)initial.biasOff=true
 if(i===2||i===6)initial.source='Background'
 if(i===3){initial.kv=.89;initial.blv=.1;initial.unplugged=['disc']}
 if(i===4){initial.train='Periodic';initial.probe='Detector';initial.compare='Detector';initial.wires=[true,false,false,true]}
 if(i===5){initial.angle=30;initial.position='Background'}
 lessonRun.states[0]={...startState,p:initial,r:[],book:newBook(),sequence:0,origin:'Simulation',track:'Guided',view:0,tab:0,chart:0,table:-1,peak:0,speed:'fast',tools:false,advanced:false,trialSummary:'',trialRows:[],submitted:null,reflection:'',responseNote:''}
 visitStep(0)
}
function clearMark(){
 document.querySelectorAll('.coachAim').forEach(el=>el.classList.remove('coachAim'))
}
function endCourse(jump=true){
 closePhysics()
 stopReading(false)
 const c=lessonRun
 if(!c)return
 clearTimeout(c.timer);cancelAnimationFrame(c.frame);lessonRun=null
 if(job)stop()
 if(busy)endSweep()
 stage.aim?.(null);stage.guide?.(null)
 if(document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{})
 delete document.body.dataset.courseView
 clearMark();ribbon.hidden=true;ribbon.replaceChildren()
 $('full')?.removeAttribute('aria-pressed');document.body.classList.remove('inCourse','course3d','benchExpanded');document.body.style.removeProperty('--courseBar')
 loadBench(c.saved)
 if(jump)goTo('results')
}
function courseTarget(s=currentStep()){
 if(s.patch)return $('seatLead')
 if(s.id==='bias')return [...$('station').children].find(el=>el.textContent.includes('bias'))
 return $(s.id)
}
function locateStep(scroll=true){
 const c=lessonRun,s=currentStep()
 if(!s||c.hint)return
 if((c.physical||s.view!=null)&&!c.alternate){
  if(scroll)showApparatus()
  return
 }
 const target=job?$('live'):courseTarget()
 const box=target?.closest('.geometryField,label')||target
 if(!box)return
 if(!box.classList.contains('coachAim')){
  clearMark();box.classList.add('coachAim')
 }
 const details=box.closest('details')
 if(details)details.open=true
 if(!scroll||s.patch&&c.alternate)return
 if(c.alternate&&scroll){
  const el=s.id==='distance'||s.id==='angle'?$(s.id+'N'):target
  el?.focus({preventScroll:true})
 }
 const dest=s.tab!=null||s.id==='plotPick'?$('results'):s.view!=null&&!c.alternate?$('apparatus'):box
 const top=ribbon.getBoundingClientRect().height+14
 const room=innerHeight-top
 const y=dest.getBoundingClientRect()
 let offset=scrollY+y.top-top-Math.max(0,(room-y.height)*.36)
 if(!c.alternate&&innerWidth>850&&$('work').contains(dest)){
  const bench=$('work').getBoundingClientRect()
  offset=scrollY+Math.max(bench.top,y.bottom-room+12)-top
 }
 window.scrollTo({top:Math.max($('work').getBoundingClientRect().top+scrollY-top,offset),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
}
function visitStep(n,replay=false,paused=false){
 closePhysics()
 stopReading(false)
 const c=lessonRun
 clearTimeout(c.timer);cancelAnimationFrame(c.frame)
 c.loading=true;stage.aim?.(null);stage.guide?.(null)
 if(job)stop()
 if(busy)endSweep()
 if(!c.states[n])c.states[n]=captureBench()
 c.states.length=n+1
 Object.assign(c,{n,replay,paused,alternate:false,wrong:false,physical:false,animating:false,elapsed:0,done:false,fired:false,hint:false,finished:false})
 const step=c.steps[n]
 document.body.dataset.courseView=step.tab!=null||step.id==='plotPick'?'results':'bench'
 const saved=c.states[n]
 loadBench(step.tab==null&&step.id!=='plotPick'?{...saved,view:0}:saved)
 const s=currentStep()
 if(i===6&&s.id==='iso')c.sr=data.L.find(([k])=>k==='Intrinsic')?.[1]
 if(view!==0&&i!==4&&s.view==null){view=0;scene()}
 if(!stage.aim&&isScope(s)&&view!==2){view=2;scene();drawScreen()}
 if(s.tab!=null||s.id==='plotPick'){
  if(s.id==='plotPick')page(0)
  else if(s.tab!=null&&tab===s.tab)page(s.tab===0?1:0)
 }
 if(s.id==='bias'&&!stage.aim){$('shortcuts').open=true;courseTarget()?.classList.add('coachAim')}
 if(s.batch)actions()
 c.loading=false
 if(c.paused)motion?.freeze(true)
 ribbon.hidden=false
 ribbon.innerHTML='<div class="coachText"><div class="coachTop"><b id="coachCount"></b><strong id="coachTitle"></strong><span id="coachKind"></span><span id="coachStatus" role="status"></span></div><div id="coachAction"></div><div id="coachWhy"></div></div><div id="coachNav"></div><div class="courseLine"><div></div></div>'
 $('coachCount').textContent=(c.watch?'Watch':replay?'Replay':'Practice')+' · '+(n+1)+' / '+c.steps.length
 $('coachTitle').textContent=s.title
 $('coachAction').textContent=s.text
 $('coachWhy').textContent=s.why
 if(i===6&&p.iso==='Na-22'&&s.tab===2){
  const intrinsic=data.L.find(([k])=>k==='Intrinsic')?.[1]
  $('coachWhy').textContent='Sr-90 intrinsic '+c.sr+'. '+(intrinsic==='—'?'Na-22 is too close to background to resolve. A dash is not zero. A longer count can reduce uncertainty.':'Na-22 intrinsic '+intrinsic+'. Compare the yields and half-lives.')
 }
 ribbon.querySelector('.courseLine div').style.width=100*(n+1)/c.steps.length+'%'
 const nav=$('coachNav')
 nav.append(btn('coachBack','Previous',()=>visitStep(c.n-1,false,c.paused&&c.watch)),
  btn('coachPlay','Pause',pauseCourse),
  btn('coachNext','Next',nextStep,'','main'),
  btn('coachReplay','Replay',()=>visitStep(c.n,true)),
  btn('coachRestart','Restart',()=>visitStep(0)),
  btn('coachAlt','Controls',toggleAlternative),
  btn('coachHint','Tutor',courseHint,'','soft'),
  btn('coachExit','Exit',()=>endCourse()))
 if(s.patch)nav.prepend(btn('seatLead','Connect cable',()=>interact('operateCourse'),'','soft'))
 $('coachBack').disabled=!n
 $('coachPlay').hidden=!c.watch&&!replay
 focusStep()
 refreshCourse()
 locateStep()
 const current=$('coachCount')
 requestAnimationFrame(()=>{
  if(current===$('coachCount')&&!c.hint&&!c.alternate&&c.physical)showApparatus(false)
 })
 if((c.watch||replay)&&!paused)scheduleStep()
}
function pauseCourse(){
 const c=lessonRun
 if(c.paused)closePhysics(true)
 c.paused=!c.paused
 clearTimeout(c.timer);cancelAnimationFrame(c.frame)
 if(job&&!!job.paused!==c.paused)togglePause()
 else if(!job)motion?.freeze(c.paused)
 if(!c.paused){if(c.animating)performOperation(false,true);else scheduleStep()}
 refreshCourse()
}
function nextStep(){
 closePhysics(true)
 const c=lessonRun
 if(!c.done){
  if(c.animating){
   if(!c.paused||!c.watch)return
   c.animating=false
  }
  if(c.watch&&!job){clearTimeout(c.timer);cancelAnimationFrame(c.frame);performOperation(c.paused)}
  else locateStep()
  return
 }
 if(c.n===c.steps.length-1){
  if(c.finished){c.watch=false;visitStep(0);return}
  if(!c.watch){endCourse();return}
  c.finished=true;refreshCourse();return
 }
 visitStep(c.n+1,false,c.paused)
}
function courseHint(){
 const c=lessonRun
 if(!c.hint){
  if((c.watch||c.replay)&&!c.paused)pauseCourse()
  c.lastTab=tab;c.hint=true;clearMark();page(8)
  $('results').scrollIntoView({block:'start',behavior:'instant'})
  $('coachHint').textContent='Return'
 }else{
  c.hint=false;page(c.lastTab);$('coachHint').textContent='Tutor';locateStep()
 }
 refreshCourse()
}
function validSetup(){
 const s=currentStep(),c=lessonRun
 const allowed=new Set([s.id==='primary'?'probe':s.id])
 if(s.id==='bias')allowed.add('biasOff')
 if(s.id==='kv')allowed.add('centers')
 if(s.id==='iso'||s.id==='train'){if(p.source!=='Source on'&&p[s.id]===s.value)return false;allowed.add('source')}
 if(s.id==='train')allowed.add('pulserOff')
 if(s.patch)allowed.add(i===3?'unplugged':'wires')
 const before=c.states[c.n].p
 return Object.keys({...before,...p}).every(k=>allowed.has(k)||JSON.stringify(before[k])===JSON.stringify(p[k]))
}
function courseCorrect(){
 const s=currentStep(),c=lessonRun
 if(!s||job||busy||c.hint||!validSetup())return false
 if(s.patch){
  const before=c.states[c.n].p
  return i===3?JSON.stringify(p.unplugged)===JSON.stringify(before.unplugged.filter(id=>id!=='disc')):
   p.wires.every((on,j)=>on===(j===s.patch||before.wires[j]))
 }
 if(s.batch)return c.fired&&r.length===s.batch.from+s.batch.count
 if(s.view!=null)return (explorer?previousPhysicsView:view)===s.view
 if(s.tab!=null)return tab===s.tab
 if(s.id==='bias')return !p.biasOff
 if(s.id==='plotPick')return chart===s.value
 const k=s.id==='primary'?'probe':s.id
 return p[k]===s.value&&(k!=='distance'||i===5||p.angle===0)
}
function refreshCourse(){
 const c=lessonRun,s=currentStep()
 if(!c||c.loading||!$('coachStatus'))return
 if(!c.hint)c.done=courseCorrect()
 if(c.done&&c.physical){stage.aim?.(null);stage.guide?.(null)}
 if(!c.done&&c.physical&&view===0&&!c.alternate&&!c.animating&&!job&&!c.hint){
  if(!stage.aim&&host.querySelector('canvas')?.tabIndex===-1)stage.guide?.(s)
  $('coachAction').textContent=stage.aim?physicalText(s):diagramText(s)
 }
 if(!c.done&&!job&&!c.animating&&!c.hint&&!c.alternate&&c.physical&&view===0&&stage.aim&&!host.dataset.operation)stage.aim(s)
 $('coachKind').textContent=c.hint?'Step help':s.tab!=null||s.id==='plotPick'?'Analysis':view===1?'Concept · slow motion':view===2?(i===4?'Scope trace':'Event model'):s.view===1?'Concept preview':s.batch?'Fast timing':'Simulated bench'
 const away=c.physical&&view!==0&&!c.alternate&&!c.done
 $('coachAlt').hidden=!c.physical||c.done||c.watch||c.replay||c.hint||!!job||c.animating
 $('coachAlt').textContent=c.alternate||away?'Bench':'Controls'
 if($('seatLead'))$('seatLead').hidden=c.done||c.hint||c.watch||c.replay||(c.physical&&!c.alternate)
 let automatic=c.watch||c.replay
 $('coachStatus').textContent=c.finished?'Complete':c.hint?'Tutor':job?(job.paused?'Paused':job.pos+' / '+job.total+' gates'):c.done?'✓ Correct':c.paused?'Paused':automatic||c.animating?'Showing':away?'Return to bench':c.wrong?'Try again':c.physical&&!c.alternate?(stage.aim?'Tap the gold ring':'Tap the gold outline'):'Your turn'
 $('coachPlay').textContent=c.paused?'Play':'Pause'
 $('coachPlay').disabled=c.finished||c.hint
 $('coachHint').disabled=!!job||c.animating&&!automatic
 $('coachNext').disabled=!!job||c.animating&&!c.paused||c.hint||c.replay&&!c.watch||(!c.watch&&!c.done)
 $('coachNext').textContent=c.finished?'Try it yourself':c.n===c.steps.length-1&&c.done?'Finish':'Next'
 if(!job&&!c.hint&&!validSetup())$('coachStatus').textContent='Setup changed · Replay to reset'
 else if(c.wrong&&!c.done&&!job&&!c.animating&&!c.hint&&typeof s.value==='number'){
  const value=p[s.id],unit=({kv:' kV',gate:' s',blv:' V',distance:' cm',angle:'°',scale:' V/div',time:' µs/div',ca:' µs',cb:' µs',period:' µs'})[s.id]||''
  $('coachStatus').textContent=value+' → '+s.value+unit
 }
 if(c.done&&!c.hint&&s.view!=null)$('coachAction').textContent=s.view===1?'Follow the detector response. Motion is illustrative.':i===4?'Compare both amplitudes on the same grid.':'Read the accepted and missed event markers.'
 $('coachPlay').hidden=c.finished||!automatic
 if(c.paused&&!c.hint&&!c.finished&&validSetup())$('coachStatus').textContent='Paused'
 $('coachStatus').classList.toggle('passed',c.done)
 $('track').disabled=$('speed').disabled=$('reset').disabled=true
 if(!c.hint)locateStep(false)
}
function scheduleStep(){
 const c=lessonRun
 clearTimeout(c.timer)
 if(c.paused||job||c.finished||c.hint||(!c.watch&&!c.replay))return
 if(c.done){
  c.timer=setTimeout(()=>c.watch?nextStep():visitStep(c.n),currentStep().view!=null?6100:currentStep().batch?1950:2750)
 }else c.timer=setTimeout(()=>performOperation(false),1700)
}
function isScope(s){return i===4&&['primary','compare','scale','time','ca','cb'].includes(s.id)}
function physicalText(s){
 const k=s.value
 if(s.patch)return s.patch===1?'Connect PRE OUT to AMP IN.':'Connect AMP OUT to SCA IN.'
 if(s.view===1)return 'Select the detector to follow one event in slow motion.'
 if(s.view===2)return i===4?'Open the scope and sketch both traces on the same grid.':'Select the counter to inspect event timing.'
 const labels={
  bias:'Enable the HV switch on the GM bias unit.',
  gate:i>=5?'Use TIME + to increase the gate to 10 s.':'Set the marked timer to 10 s.',
  run:'Press '+(i===1?'RUN 100':i===2?'GATE':i>=5?'AUTO':'START')+' for '+s.batch?.count+' × '+p.gate+' s. Timing is accelerated.',
  distance:'Move the holder to '+k+' cm from the detector window.',
  angle:'Turn the arms to ±45° without changing their radius.',
  source:k==='Background'?'Return the source to storage for background counting.':'Transfer the source from storage to the holder.',
  iso:(p.source==='Background'?'Transfer from storage to the holder · ':'Exchange the mounted source for ')+k+'.',
  position:k==='Background'?'Return both sources to their case.':'Expose '+(k==='Both'?'both sources':k+' only')+'. Keep both mounts fixed.',
  kv:i===2?'Step the HV supply down to 800 V.':'Turn the rack bias dial to 900 V.',
  blv:'Turn the SCA baseline dial to 0.02 V.',
  train:k==='Random'?'Select DETECTOR for the Co-60 signal.':'Select PULSER to supply regular test pulses.',
  primary:'Select '+k+' with CH 1. Watch the yellow trace.',
  compare:'Select '+k+' with CH 2. Watch the cyan trace.',
  scale:'Turn V/DIV to '+k+' V per division.',
  time:'Turn µs/DIV to 10 µs per division.',
  period:'Set the pulse generator period to 40 µs.',
  ca:'Place cursor A at the 0 µs reference.',
  cb:'Move cursor B to 40 µs. Check Δt on the scope.'
 }
 return labels[s.id]||s.text
}
function diagramText(s){
 if(s.batch)return 'Start '+s.batch.count+' × '+p.gate+' s gates on the highlighted counter.'
 if(s.id==='bias')return 'Select the bias switch to enable the GM tube.'
 if(s.id==='gate')return 'Set the highlighted gate to 10 s.'
 if(s.id==='kv')return 'Set the supply to '+Math.round(s.value*1000)+' V.'
 return physicalText(s)
}
function stepAdvice(s){
 const c=lessonRun
 const device={
  bias:'GM bias switch',distance:i===5?'Two-source stand':'Source holder and distance scale',
  angle:'Protractor and both arms',gate:'Counter timer',source:'Source holder and storage tray',
  iso:'Isotope tray',position:'Two fixed source holders',kv:'Detector bias supply',blv:'SCA baseline',
  train:'Detector and test pulser',period:'Test pulser',views1:i===1?'GM tube':'NaI(Tl) crystal and photomultiplier',
  views2:i===4?'Oscilloscope':'GM counter',run:['','GM logger','Pulse scaler','SCA and scaler','Scaler','GM counter','GM counter'][i]
 }[s.id]||(s.patch?'Signal connection':isScope(s)?'Oscilloscope':'Recorded data')
 const action=s.tab!=null||s.id==='plotPick'?s.text:physicalText(s)
 const context=c.done?'You completed this step. Continue with Next.':!validSetup()?'Another setting changed. Replay restores the start of this step.':s.view===1?'The cutaway explains the physics in slow motion. It is not a physical lab operation.':c.physical&&!c.watch?'Tap the gold mark on the bench, or choose Controls for the alternative.':'Use Replay operation to see this step again.'
 return device+' · '+s.title+'\n'+action+'\n'+s.why+'\n'+context
}
function toggleAlternative(){
 const c=lessonRun,s=currentStep()
 if(!c||c.animating||job)return
 c.alternate=!c.alternate&&view===0
 clearMark()
 if(c.alternate){
  if(isScope(s)){view=2;scene();drawScreen()}
  if($('seatLead'))$('seatLead').hidden=false
  $('coachAction').textContent=s.text
  if(s.patch){$('seatLead').focus({preventScroll:true});return refreshCourse()}
 }else{
  if(view!==0&&!c.done||isScope(s)){view=0;scene();drawScreen()}
  if(!c.done)focusStep()
  if($('seatLead'))$('seatLead').hidden=c.physical
 }
 refreshCourse()
 locateStep()
}
function showApparatus(focus=true){
 const c=lessonRun
 if(!c)return
 const inset=ribbon.offsetHeight+10
 document.body.style.setProperty('--courseBar',ribbon.offsetHeight+'px')
 const top=scrollY+$('apparatus').getBoundingClientRect().top-inset
 window.scrollTo({top:Math.max(0,top),behavior:'instant'})
 if(focus){
  const surface=view===0&&c.physical&&!c.watch&&!c.replay&&!c.done?host.querySelector('canvas:not(.previousRig)'):null
  ;(surface||$('apparatus')).focus({preventScroll:true})
 }
}
function restoreFraming(){
 const c=lessonRun
 if(!c)return
 if(c.hint)$('results').scrollIntoView({block:'start'})
 else if(c.alternate||document.body.dataset.courseView==='results')locateStep()
 else showApparatus(false)
}
function toggleFullView(){
 if(document.fullscreenElement)return document.exitFullscreen()
 const target=lessonRun?document.documentElement:explorer?$('apparatus'):document.querySelector('.scene')
 const expand=()=>{
  if(!lessonRun)return
  document.body.classList.toggle('benchExpanded')
  $('full').setAttribute('aria-pressed',String(document.body.classList.contains('benchExpanded')))
  restoreFraming()
 }
 if(document.body.classList.contains('benchExpanded')||!target.requestFullscreen)return expand()
 target.requestFullscreen().catch(expand)
}
document.addEventListener('fullscreenchange',()=>{
 if($('full'))$('full').setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen')
 requestAnimationFrame(restoreFraming)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&document.body.classList.contains('benchExpanded'))toggleFullView()
})
new ResizeObserver(()=>{
 if(!lessonRun||ribbon.hidden)return
 const near=Math.abs($('apparatus').getBoundingClientRect().top-(parseFloat(document.body.style.getPropertyValue('--courseBar'))+10))<70
 document.body.style.setProperty('--courseBar',ribbon.offsetHeight+'px')
 if(near&&lessonRun.physical&&!lessonRun.alternate&&!lessonRun.hint)showApparatus(false)
}).observe(ribbon)
window.addEventListener('resize',()=>{if(lessonRun)requestAnimationFrame(restoreFraming)})


function focusStep(){
 const c=lessonRun,s=currentStep()
 if(!c||c.loading)return
 const physical=s.tab==null&&s.id!=='plotPick'
 c.physical=!!(physical&&view===0&&!c.done&&(stage.aim?stage.aim(s):stage.guide?.(s)))
 if(c.physical){clearMark();if(!stage.aim&&s.id==='bias')courseTarget()?.classList.add('coachAim')}
 ribbon.style.setProperty('--step',c.n)
 $('coachAction').textContent=c.physical?(stage.aim?physicalText(s):diagramText(s)):s.text
 $('coachAction').title=s.text
 if($('seatLead'))$('seatLead').hidden=c.physical&&!c.alternate
 document.body.classList.toggle('course3d',!!stage.aim)
 document.body.style.setProperty('--courseBar',ribbon.offsetHeight+'px')
}
function performOperation(instant,resume=false){
 const c=lessonRun,s=currentStep(),e=courseTarget()
 if(!c||job||c.hint||c.done||c.animating&&!resume)return
 if(c.physical&&view!==0&&!c.alternate&&!resume){
  view=0;scene();drawScreen();focusStep();showApparatus()
  if(!instant){scheduleStep();return}
 }
 if(!s.patch&&!isScope(s)&&(!e||e.disabled)){if(!c.paused)pauseCourse();return}
 const physical=c.physical&&view===0
 function commit(){
  c.animating=false;c.elapsed=0
  stage.aim?.(null);stage.guide?.(null)
  if(s.patch){
   if(i===3)p.unplugged=p.unplugged.filter(id=>id!=='disc')
   else p.wires[s.patch]=true
   refreshCircuit()
  }else if(isScope(s)&&view===0){
   p[s.id==='primary'?'probe':s.id]=s.value
   clampCursors();scene();update()
  }else if(s.value===undefined)e.click()
  else{
   e.value=s.id==='primary'||s.id==='compare'?probes.indexOf(s.value):s.value
   e.dispatchEvent(new Event('input',{bubbles:true}))
   e.dispatchEvent(new Event('change',{bubbles:true}))
  }
  refreshCourse()
  if(job){
   if(c.paused&&!job.paused)togglePause()
   return
  }
  if(!c.done){c.paused=c.watch||c.replay;refreshCourse();return}
  if(c.paused)motion?.freeze(true)
  if(s.tab!=null||s.view!=null||s.id==='plotPick')locateStep()
  else if(!physical&&innerWidth<=850&&!isScope(s))
   $('apparatus').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
  scheduleStep()
 }
 if(instant||matchMedia('(prefers-reduced-motion:reduce)').matches||(!physical&&e?.type!=='range')){commit();return}
 const numeric=typeof s.value==='number'&&typeof p[s.id]==='number'
 const from=p[s.id],duration=({kv:i===2?2050:1100,source:1550,iso:2350,position:2100,gate:1450,distance:1520,angle:1500})[s.id]||(s.patch?1280:numeric?1100:550)
 c.animating=true
 refreshCourse()
 let previous=performance.now()
 const tick=now=>{
  if(lessonRun!==c||c.paused||c.loading)return
  // Keep a press visible even when software rendering drops a frame.
  c.elapsed+=Math.max(0,Math.min(110,now-previous))
  previous=now
  const t=Math.min(1,c.elapsed/duration)
  let q
  if(numeric){
   const u=s.id==='gate'||s.id==='kv'&&i===2?t:t*t*(3-2*t)
   let value=from+(s.value-from)*u
   if(e?.type==='range'){
    e.value=value;value=Number(e.value)
    e.dispatchEvent(new Event('input',{bubbles:true}))
   }else value=+value.toFixed(3)
   q={...p,[s.id]:value}
   if(s.id==='distance'||s.id==='angle')showGeometry(q)
  }
  if(physical)stage.animateStep?.(t,q)
  if(t<1)c.frame=requestAnimationFrame(tick)
  else commit()
 }
 c.frame=requestAnimationFrame(tick)
}

function trainingEvent(event){
 const c=lessonRun
 if(!c||c.loading||ribbon.contains(event.target)||c.hint)return
 if(event.type==='change')c.wrong=true
 queueMicrotask(()=>{
  if(lessonRun!==c)return
  refreshCourse()
  if(c.done&&!c.watch&&!c.replay&&!job&&(currentStep().tab!=null||c.alternate)){
   if(c.alternate&&!isScope(currentStep())){c.alternate=false;clearMark();refreshCourse()}
   locateStep()
  }
 })
}
document.addEventListener('click',trainingEvent)
document.addEventListener('change',trainingEvent)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&lessonRun&&(lessonRun.watch||lessonRun.replay)&&!lessonRun.paused)pauseCourse()
})


function openExperiment(){
 const j=Math.max(1,Math.min(6,parseInt(location.hash.slice(1))||1))
 if(j!==i||!p)switchTo(j)
}
window.addEventListener('hashchange',openExperiment)
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog').open&&$('results').classList.contains('expanded'))$('expand').click()})
openExperiment()
$('boot')?.remove()
if(new URLSearchParams(location.search).has('procedure'))requestAnimationFrame(()=>guide())
else if(new URLSearchParams(location.search).has('physics'))requestAnimationFrame(()=>startPhysics())
$('renderer').hidden=false
if(!location.search.includes('renderer=2d')){
 // Give the first usable schematic a paint before WebGL initialization.
 $('renderer').disabled=true
 requestAnimationFrame(()=>requestAnimationFrame(useModel))
}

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
  e.onchange=()=>{moveSource({...p,[key]:+e.value},true);$(key).focus({preventScroll:true})}
  num.onchange=()=>{
   if(!num.value||!num.checkValidity()){num.value=p[key];toast('Allowed range '+limits[key][0]+' to '+limits[key][1]);return}
   moveSource({...p,[key]:+num.value},true)
  }
  num.onkeydown=e=>{if(e.key==='Enter')num.blur()}
 }
 $('surveyButton').onclick=()=>{if(!job&&!busy&&!blind()&&level()!=='Basic')page(4,true)}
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
 if(check(i,q).length){
  $('expectedRate').textContent='Offline';$('expectedRate').title='Restore connections'
  $('surveyButton').disabled=true;return
 }
 const a=expectation(i,q)
 $('expectedRate').closest('.prediction').hidden=practical();$('surveyButton').disabled=!!job||!!busy||blind()
 $('expectedRate').textContent=practical()?'':f(a.rate,a.rate<1?3:2)+' cps'
 $('expectedRate').title=practical()?'':context(i,q)+' · Window fraction '+f(a.geometry*100,4)+'% · '+f(a.rate*q.gate,2)+' counts per gate'
}
function moveSource(q,commit,cancel=false){
 if(cancel){showGeometry(p);stage.reposition(p);return}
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
 if(origin==='Demo')r=check(i,p).length?[]:series(i,p)
 else emptyRun()
 controls();scene();update()
}
function defaultLimits(axis){
 let spec=choices(i,p).find(v=>v[0]===axis)
 let [,,,lo,hi,h]=spec
 if(axis==='distance')return [i===5?2:1,10,1]
 if(axis==='angle')return i===5?[25,65,5]:[0,60,10]
 if(axis==='gate')return [5,30,5]
 if(axis==='channel')return p.iso==='Co-60'?[144,200,1]:[48,98,1]
 if(axis==='blv')return p.iso==='Co-60'?[2.3,3.1,.02]:[.8,1.4,.02]
 return [lo,hi,axis==='tau'?50:axis==='gain'?2:axis==='age'?5:axis==='rate'?1:h]
}
function surveyView(){
 if(i===3&&['channel','blv'].includes(book.axis)){
  const axis=p.mode==='MCA'?'channel':'blv'
  if(book.axis!==axis){book.axis=axis;book.limits=null;book.selected=null}
 }
 if(i===4&&p.train==='Periodic'&&['distance','angle'].includes(book.axis)){
  book.axis='gain';book.limits=null
 }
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
 if(i===4&&p.train==='Periodic'){
  for(const option of $('scanAxis').options)if(['distance','angle'].includes(specs[+option.value][0]))option.disabled=true
  $('conditions').textContent+=' · Choose Random input for a geometry scan.'
 }
 $('scanAxis').onchange=e=>{book.axis=specs[e.target.value][0];book.limits=null;book.selected=null;surveyView();investigations()}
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
 closePhysics()
 if(busy||job)return
 if(check(i,p).length)return toast('Restore open links before scanning.')
 const axis=book.axis,spec=choices(i,p).find(v=>v[0]===axis)
 const message=s=>$('scanStatus').textContent=s
 if(i===4&&p.lower>=p.upper)return message('Correct the discriminator limits first.')
 if(i===4&&p.train==='Periodic'&&['distance','angle'].includes(axis))return message('Switch to Random for a source geometry scan. The periodic test input bypasses the source.')
 if(!single&&['from','until','increment'].some(k=>!$(k).value||!$(k).checkValidity()))return message('Choose valid limits and a positive step within the control range.')
 let values
 try{values=single?[axis==='channel'?Math.floor(p.blv*64):p[axis]]:rangeOf(spec,...['from','until','increment'].map(k=>+$(k).value))}
 catch(e){return message(e.message)}
 const reps=+$('repeats').value
 if(!Number.isInteger(reps)||reps<2||reps>25)return message('Set 2 to 25 gates per point.')
 book.repeats=reps
 const signature=q=>JSON.stringify({...q,[axis]:null,...(axis==='channel'?{blv:null}:{})})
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
   let q=atSetting(p,axis,v.value)
   showGeometry(q);stage.reposition(q);stage.feed({q,n:v.counts.at(-1),records:v.counts.map(n=>({row:[n]}))})
  }
  message('Run '+scan.id+' · '+pos+' / '+values.length+' · '+v.value+' '+spec[2]+' · '+f(v.rate)+' ± '+f(v.u)+' cps')
  drawSurvey()
  if(pos===values.length){endSweep();return}
  busy.timer=setTimeout(step,Math.max(40,1900/values.length))
 }
 busy={};actions();journey()
 for(const id of ['study','compareMode','export','trace','tabs4'])if($(id))$(id).disabled=true
 step()
}
function endSweep(){
 if(!busy)return
 clearTimeout(busy.timer);busy=null;actions();showGeometry(p);stage.reposition(p);readout();journey()
 for(const id of ['study','compareMode','export','tabs4'])if($(id))$(id).disabled=false
 $('trace').disabled=!!check(i,p).length
 if($('scanPlot'))drawSurvey()
}
