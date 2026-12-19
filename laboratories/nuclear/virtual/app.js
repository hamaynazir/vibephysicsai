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
let book,busy
const newBook=()=>({sets:[],axis:'distance',serial:0,repeats:5})
const sessions={},stage=bench($('stage'),interact,moveSource),lesson=()=>lessons[i],key=()=> 'vibe.nuclear.v1.'+i
const views=()=>['Bench','Cutaway',i===4?'Scope':i===5?'Events':'Signal']
const law=()=>'<div class="law">'+renderToString(lesson().law,{output:'mathml',throwOnError:false})+'</div>'
function switchTo(j,reset=false){
 endSweep();stop()
 if(p)sessions[i]={p,r,origin,book}
 i=j
 if(reset||!sessions[i]){
  p=defaults(i);origin='Demo';r=series(i,p);book=reset&&book?{...book,limits:null,previous:null}:newBook()
 }else ({p,r,origin,book}=sessions[i])
 if($('overhead'))$('overhead').textContent='Top view'
 if(reset)stage.frame()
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
 stage.feed(v)
 if(job&&view===0)showGeometry(v.q)
}
function scene(){
 const parts=[1,5,6].includes(i)?['Window','Gas volume','Anode wire','Cathode']:['NaI(Tl)','Photocathode','Dynodes','Anode']
 const actions=view===1?parts.map(name=>[name,name]):shortcuts(i,p)
 $('station').replaceChildren(...actions.map(([title,name],j)=>btn('station'+j,title,()=>interact(name),j===0?'cube':'')))

 seg('views',views(),view,j=>{if(j!==view&&$('overhead'))$('overhead').textContent='Top view';view=j;scene();drawScreen()},['cube','inside','wave'])
 $('dragHint').hidden=!stage.top||view!==0||(i===4&&p.train==='Periodic')||(i===5?p.position==='Background':p.source!=='Source on')||origin==='Imported'||origin==='Manual example'
 $('screen').hidden=view!==2;$('stage').style.visibility=view===2?'hidden':'visible'
 if(view!==2){stage.set(i,p,views()[view]);readout()}
}
function tune(k){
 if(['time','scale'].includes(k))return interact('signal')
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
 if(name==='STOP')return busy?endSweep():stop()
 if(busy||job)return
 const [cmd,k,arg]=name.split(':')
 if(view===1){
  const descriptions={
   'Window':'The thin entrance window lets some radiation reach the gas. Window losses depend on particle type and energy.',
   'Cathode':'The cylindrical outer electrode surrounds the gas. Positive ions move toward this wall.',
   'Gas volume':'Radiation can ionize the gas. Electrons accelerate toward the central wire and initiate an avalanche. The blue and orange markers illustrate charge motion.',
   'Anode wire':'The electric field is strongest near the wire. The avalanche generates a pulse. A GM tube counts events but provides little energy information.'+(i===1?'':' The simulated recovery time is '+p.tau+' μs.'),
   'NaI(Tl)':'Energy deposited in thallium-doped sodium iodide produces a flash of light. The light yield is approximately proportional to deposited energy.',
   'Photocathode':'Some scintillation photons release electrons here. These photoelectrons enter the multiplication stages.',
   'PMT housing':'This cutaway shows one interaction in slow motion. Particle sizes and timing are illustrative.',
   'Dynodes':'Each stage releases secondary electrons. More bias increases multiplication.'+(i===2?' At '+Math.round(p.kv*1000)+' V the teaching model has relative gain '+f((p.kv/.9)**7,3)+'.':''),
   'Anode':'This electrode collects the multiplied electrons. The output charge feeds the next signal-processing stage.'
  }
  if(descriptions[name])return modal(name,'<p>'+descriptions[name]+'</p>')
 }

 const change=(key,val)=>{let e=$(key);e.value=val;e.onchange()}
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
  if(name==='power')p.power=!p.power
  else p.wires[+k]=!p.wires[+k]
  r=[];origin='Simulation';controls();scene();update()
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
  p.source='Source on';return change('iso',iso)
 }
 if(['Source','Co-60','Na-22','Sr-90','β source','expose'].includes(name)){
  if(i===4)return interact('train')
  return change('source',p.source==='Source on'?'Background':'Source on')
 }
 if(name==='Distance rail')return $('surveyButton').click()
 if(!stage.top){if(view!==0){view=0;scene()}return equipmentList()}
 if(view!==0){view=0;scene()}
 if($('overhead'))$('overhead').textContent='Top view'
 stage.frame(name);$('dragHint').hidden=true;toast(name+' · Use the reset view button to return')
}
function clear(){stop();r=[];origin='Simulation';update()}
function controls(){
 seg('learningMode',['Guided','Free'],+free,j=>{free=!!j;controls();if(!free)guide()},[])
 let opened=$('controls').querySelector('details')?.open
 $('controls').innerHTML=fields(i,p,free)
 $('controls').querySelector('details').open=!!opened
 for(let e of $('controls').querySelectorAll('[data-key]')){
  e.oninput=()=>{if(e.type==='range')e.previousElementSibling.querySelector('output').value=e.value+' '+e.dataset.unit}
  e.onchange=()=>{
   if(job)return
   let k=e.dataset.key
   if(e.tagName==='INPUT'&&(!e.checkValidity()||!e.value)){e.value=p[k];return}
   p[k]=e.tagName==='INPUT'?+e.value:e.value
   if(k==='ref'){book.limits=null;if(i===2)p.kv=.9;else{p.tau=p.ref==='Manual'?400:100;p.bg=p.ref==='Manual'?.35:.25}}
   if(k==='mode'){chart=table=0;stage.frame()}
   if(k==='iso'){peak=0;book.limits=null}
   let preserve=['bins','kv','position','blv'].includes(k)||k==='source'&&i!==1||k==='iso'&&i===3||k==='distance'&&i===6||['uA','decay','emission','activity','age','radius','tau'].includes(k)&&origin==='Imported'&&i===6
   if(!preserve){
    if(origin==='Demo')r=series(i,p)
    else{r=[];origin='Simulation'}
   }
   controls();scene();update()
  }
 }
 if($('patch'))$('patch').onclick=patch
 if($('example'))$('example').onclick=()=>{p.gate=10;r=sample();origin='Manual example';controls();update()}
 actions()
}
function actions(){
 setupGeometry()
 let a=$('actions')
 document.querySelectorAll('#controls input,#controls select,#controls button,#learningMode button').forEach(e=>e.disabled=!!job||!!busy)
 if(busy){a.replaceChildren(btn('cancelSweep','Stop scan',endSweep,null,'main'));return}
 let desc=['','Run 100 intervals','Scan voltage','Scan both spectra','Acquire 20 gates','Run two-source series','Run 10 pairs'][i]
 let auto=btn('run',desc,()=>start('auto'),'play','main')
 if(job){a.replaceChildren(btn('stop','Stop acquisition',stop,null,'main'));return}
 let single=btn('single',i===3&&p.mode==='MCA'?'Acquire MCA':'Single gate',()=>start('single'),null,'outline')
 let more=document.createElement('div');more.className='buttons';more.append(single,btn('again',i===6?'Scan distance':'New trial',()=>{if(i===6)start('scan');else{p.seed=p.seed%2147483647+1;controls();start('auto')}},null,'outline'))
 if(i===3&&p.mode==='MCA')single.remove()
 a.replaceChildren(...(free?[more,auto]:[auto,more]))
}
function stop(){
 if(!job)return
 clearInterval(delay);job=null;showGeometry(p);$('status').textContent='Stopped';document.querySelector('progress').hidden=true;actions();scene();update()
}
function start(kind){
 if(job||busy)return
 if(tab===4){tab=0;update()}
 if(i===4&&(p.lower>=p.upper||!p.power||p.wires.includes(false)))return toast('Check power, patch links and discriminator limits.')
 if(origin!=='Simulation'||kind!=='single')r=[]
 if(kind==='single'&&r.length>=6000)return toast('Save and clear this run first.')
 let tasks=plan(i,p,kind),pos=0,begin=performance.now(),period=kind==='single'?Math.min(1400,p.gate*100):Math.max(4,3600/tasks.length)
 origin='Simulation';job={kind};actions();readout()
 let bar=document.querySelector('progress');bar.hidden=false
 delay=setInterval(()=>{
  let count=Math.min(tasks.length,Math.floor((performance.now()-begin)/period))
  while(pos<count){let task=tasks[pos++];r.push(measure(i,p,task,r.length))}
  bar.value=pos/tasks.length
  $('status').textContent=pos+' / '+tasks.length
  if(pos===tasks.length){stop();toast('Acquisition complete · '+r.length+(r.length===1?' record':' records'));return}
  if(r.length&&performance.now()-last>145){last=performance.now();update()}
 },40)
}
function patch(){
 if(job)return
 modal('NIM signal patch panel','<p>Select an output and then a matching input. Click a connected input to unplug it. The scope probes are independent taps.</p><div class="patch"></div><div class="modalActions"><button id="power" class="outline"></button><button id="connect" class="soft">Connect all</button><button id="scope" class="main">View scope</button></div><p id="feedback"></p>')
 let pending=-1
 function wire(){
 let names=['PMT base','Preamp','Amplifier','SCA','Counter'],board=document.querySelector('.patch')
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
 function change(){r=[];origin='Simulation';wire();controls();scene();update()}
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
 el.innerHTML='<div class="scopeInputs">'+select('primary',probes,probes.indexOf(p.probe))+select('compare',probes,probes.indexOf(p.compare))+['time','scale','trigger','ca','cb'].map((k,j)=>'<label>'+['µs/div','V/div','Trig V','A µs','B µs'][j]+' <input type="number" step="any" min="'+[.1,.005,0,-p.time,-p.time][j]+'" max="'+[10,10,10,9*p.time,9*p.time][j]+'" id="'+k+'" value="'+p[k]+'"></label>').join('')+'</div><div class="chart" id="signalPlot"></div><div class="line">'+(s.found?'Triggered':'Free run')+' · Δt '+f(p.cb-p.ca)+' µs · ΔV '+f(s.dv,4)+' V</div>'
 for(let e of el.querySelectorAll('select,input'))e.onchange=()=>{
 if(e.tagName==='SELECT')p[e.id==='primary'?'probe':'compare']=probes[e.value]
 else if(e.checkValidity()&&e.value)p[e.id]=+e.value
 p.ca=Math.min(9*p.time,Math.max(-p.time,p.ca));p.cb=Math.min(9*p.time,Math.max(-p.time,p.cb))
 update()}
 plot($('signalPlot'),s.g)
 }else{
 el.innerHTML='<canvas id="pulse" width="900" height="270" style="width:100%;height:90%"></canvas><div id="eventText" class="line"></div>'
 }
}
function pulses(ms){
 requestAnimationFrame(pulses)
 if(view!==2||i===4||!$('pulse')||document.hidden)return
 let a=$('pulse').getContext('2d'),q=displayState(i,p,r,!!job).last,ev=q?.events
 a.clearRect(0,0,900,270);a.strokeStyle='#d6e1f0';a.lineWidth=1
 for(let j=0;j<900;j+=30){a.beginPath();a.moveTo(j,0);a.lineTo(j,270);a.moveTo(0,j);a.lineTo(900,j);a.stroke()}
 let end=ev?.at(-1)?.[0]||p.gate
 let count=q?.row.at(-1)||0
 if(!ev&&count&&origin!=='Imported'&&origin!=='Manual example'){
 ev=Array.from({length:Math.min(count,60)},(_,j)=>[((j*53.17+3.4)%61)/61*end,true])
 }
 let t=matchMedia('(prefers-reduced-motion: reduce)').matches?1:ms%6500/6500
 for(let [s,ok] of ev||[]){
 let x=s/end*885+2;a.strokeStyle=ok?'#1564ed':'#ed7229';a.lineWidth=2.8
 a.beginPath();a.moveTo(x,215);a.lineTo(x,ok?52:162);a.lineTo(x+6,215);a.stroke()
 if(ok&&i>=5){a.fillStyle='#ff9d1b40';a.fillRect(x,40,p.tau/1e6/end*885,180)}
 }
 a.fillStyle='#133c70';a.fillRect(885*t,0,2,245)
 $('eventText').textContent=!ev?'No event timestamps for this gate.':i>=5?'Blue detected · orange missed · '+f(end*1000*t,2)+' ms of '+f(end*1000)+' ms':'Illustrative pulse spacing · '+count+' counts in '+p.gate+' s · up to 60 shown'
}
requestAnimationFrame(pulses)
function tableHTML(t){
 return '<div class="scroll"><table><thead><tr>'+t.head.map(a=>'<th>'+a+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(row=>'<tr>'+t.head.map((_,j)=>'<td>'+(typeof row[j]==='string'?row[j]:f(row[j],5))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function update(){
 if(!job)$('status').textContent=origin==='Demo'?'Simulated demo':origin==='Simulation'?(r.length?r.length+(r.length===1?' record':' records'):'Ready'):origin
 readout()
 data=analyze(i,p,r,origin)
 if(chart>=data.charts.length)chart=0;if(table>=data.tables.length)table=0
 seg('tabs',['Overview','Data table','Calculations','Theory & quiz','Scan & compare'],tab,j=>{endSweep();tab=j;update()},['chart','table','calc','book','wave'])
 let spacer=document.createElement('span');spacer.className='spacer'
 $('tabs').append(spacer,btn('export','Export',files,'download'))
 if(tab===4){surveyView();if(view===2)drawScreen();return}
 if(origin==='Simulation'||origin==='Demo')data.calc.unshift('Source geometry · '+p.distance+' cm at '+(i===5?'±':'')+p.angle+'°. The modeled window intercepts '+f(100*expectation(i,p).geometry,4)+'% of isotropic emission. '+detail())
 let metrics='<div class="metrics">'+data.L.map(([k,v])=>'<div><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div>'
 let grid='<div class="row"><h3>Measurements</h3><div class="spacer"></div>'+select('tablePick',data.tables.map(t=>t.name),table)+'</div>'+tableHTML(data.tables[table])
 let pick=i===3&&chart===0
 let graph='<div class="row"><h3>Live plot</h3><div class="spacer"></div>'+select('plotPick',data.charts.map(q=>q.title),chart)+'</div><div id="plot" class="chart"></div>'+(pick?'<div class="line">'+select('peakPick',['Low peak','High peak'],peak)+' Select center on curve <button id="fitReset" class="soft">Refit</button></div>':'')
 let body=['<div class="split"><section>'+graph+'</section><section>'+grid+'</section></div>','<div class="pad">'+grid+'</div>','<div class="pad">'+law()+'<ol>'+data.calc.map(a=>'<li>'+a+'</li>').join('')+'</ol><h3>Discussion</h3><p>'+data.discussion+'</p></div>','<div class="pad"><h3>'+lesson().goal+'</h3><p>'+lesson().theory+'</p>'+law()+'<p>'+lesson().quiz[0]+'</p><details><summary>Check your answer</summary><p>'+lesson().quiz[1]+'</p></details><a target="_blank" href="'+$('manual').href+'">Manual · pp. '+lesson().pages+'</a></div>'][tab]
 $('data').innerHTML=metrics+(data.alert&&!job?'<div class="warn">'+data.alert+'</div>':'')+body
 if($('tablePick'))$('tablePick').onchange=e=>{table=+e.target.value;update()}
 if($('plot')){
 $('plotPick').onchange=e=>{chart=+e.target.value;update()}
 if(pick){$('peakPick').onchange=e=>peak=+e.target.value;$('fitReset').onclick=()=>{p.centers=defaults(3).centers;update()}}
 plot($('plot'),data.charts[chart],pick?x=>{let k=(p.iso==='Co-60'?0:2)+peak;p.centers[k]=x;update();toast(data.fits[k]?'Fit center '+f(data.fits[k].mu,4)+' V':'Fit unresolved. Select the center or use Refit.')}:null)
 }
 if(view===2)drawScreen()
}
function guide(){
 let l=lesson()
 modal('Experiment 0'+i+' · Guide','<h3>'+l.goal+'</h3><ol>'+l.steps.map(x=>'<li>'+x+'</li>').join('')+'</ol>'+law()+'<p>'+l.theory+'</p><div class="note">The demo is a seeded example. Drag the source in Top view, or adjust distance and angle under the bench. Scan & compare records repeated gates separately. A new automatic run replaces the main measurements. Single gates accumulate after the first acquisition. Save before changing physical parameters. Time is accelerated.</div><a href="'+$('manual').href+'" target="_blank">Read original pages '+l.pages+'</a>')
}
function equipmentList(){
 const ids=[null,[13,14],[4,0,11],p.mode==='SCA'?[9,0,5,6,7,8,11]:[3,0,4],[10,5,0,6,7,8,9,11],[15,1,2],[16,1,2]][i]
 const descriptions=[null,
 'A magnetic holder aligns a digital GM sensor with a generic beta sample. P7300269 informs this layout. The manual specifies counting intervals and leaves the isotope unspecified.',
 'A Na-22 sample faces the NaI(Tl) crystal. The red supply readout is in volts. The separate scaler counts pulses above threshold. The manual scan covers 800–1000 V.',
 p.mode==='SCA'?'Co-60 and Na-22 share a NaI(Tl) detector. The manual uses a single-channel analyzer with a moving baseline. The PHYWE P2524215 setup uses an MCA. Choose Compare MCA to see that alternative.':'An optional MCA replaces the SCA rack. The separate monitor displays a 256-bin spectrum. Bias and amplification are implicit in this view.',
 'Co-60 pulses pass through the PMT base, preamplifier, amplifier and SCA to the scaler. Tap the rack label for an unobstructed view of the sockets. The test pulser bypasses source geometry.',
 'The two Sr-90 carriers can be withdrawn separately. Compare each single source with both present and with background. The counter also shows simulated missed events.',
 'Choose Sr-90 or Na-22 on the tray. The manual window radius of 0.675 cm is an assumption independent of the PHYWE tube diameter. The reference preset changes recovery time and background.'][i]
 const link=(url,title)=>'<a target="_blank" rel="noopener" href="'+url+'">'+title+' ↗</a>'
 const entries=ids.map((id,j)=>{
  const e=equipment[id]
  return '<details '+(j?'':'open')+'><summary>'+e.name+' · '+(e.article||'Teaching model')+'</summary><p>'+(e.dimensions||'Dimensions unverified')+'. '+e.characteristics+'</p><p>'+e.model+'</p><p>'+e.verification+'</p>'+link(e.manufacturer?e.url:id===16?e.url:$('manual').href,e.manufacturer|| (id===16?'PHYWE comparison':'Lab manual'))+(e.photo?' · '+link(e.photo,'Setup or instrument photo'):'')+'</details>'
 }).join('')
 modal('Equipment · '+lesson().short,'<p>'+descriptions+'</p><p class="note">These original models use schematic dimensions and cable routes. The university equipment models have not been confirmed.</p>'+entries+'<p>'+link('equipment.json','Full database')+' · '+link($('manual').href,'Manual')+'</p>')
}
function files(){
 if(job||busy)return toast('Stop the acquisition before managing records.')
 modal('Lab notebook','<h3>'+lesson().title+' · '+r.length+' records</h3><p>'+origin+' · '+p.gate+' s gates · Seed '+p.seed+'</p><div class="modalActions" id="fileActions"></div><h3>Student measurements</h3><p>Import a raw CSV using the current settings and gate time. This replaces the displayed records. Save the current run first if needed.</p><div class="note">'+schemas[i].join(',')+'</div><p>Use the raw CSV export as a template. Modes are gross or background. Use a decimal point. No identifying information.</p><input id="csv" type="file" accept=".csv,text/csv"><p id="msg" role="status"></p>')
 let name='lab-0'+i+'-'+origin.replace(/ /g,'-'),save=(suffix,rows)=>download(name+suffix+'.csv',rows.map(q=>q.map(x=>Number.isNaN(x)?'':x).join(',')).join('\n'),'text/csv')
 const report=()=>download(name+'.html','<!doctype html><meta charset="utf-8"><title>'+lesson().title+'</title><style>body{max-width:920px;margin:4% auto;font:16px/1.5 system-ui;color:#16315a}td,th{border:1px solid #ddd;text-align:right;padding:5px}table{border-collapse:collapse;font-size:12px}pre{white-space:pre-wrap}tr{break-inside:avoid}</style><h1>'+lesson().title+'</h1>'+origin+' · '+r.length+' records · Manual pp. '+lesson().pages+'<p>'+lesson().goal+'</p>'+law()+'<p>'+data.L.map(q=>q.join(' = ')).join(' · ')+'</p><strong>'+data.alert+'</strong><ol>'+data.calc.map(q=>'<li>'+q+'</li>').join('')+'</ol><p>'+data.discussion+'</p>'+data.charts.map((g,j)=>{let div=document.createElement('div');div.id='report'+j;div.style.cssText='width:800px;height:300px;position:absolute;left:-10000px';document.body.append(div);plot(div,g);let html='<h3>'+g.title+'</h3>'+g.series.map(a=>a.label).join(' / ')+(div.querySelector('svg')?.outerHTML||'');div.remove();return html}).join('')+'<h2>Settings</h2><pre>'+JSON.stringify(p,null,2)+'</pre>'+data.tables.map(t=>'<h3>'+t.name+'</h3>'+tableHTML(t)).join(''),'text/html')
 $('fileActions').replaceChildren(...[
 ['Save locally',()=>{try{localStorage.setItem(key(),JSON.stringify({p,r,origin,book:{...book,previous:null}}));$('msg').textContent='Saved in this browser.'}catch{$('msg').textContent='Storage unavailable. Export CSV instead.'}}],
 ['Restore',()=>{let obj=JSON.parse(localStorage.getItem(key())||'null');if(!obj)return $('msg').textContent='No saved run here.';({p,r,origin}=obj);p={...defaults(i),...p};book=obj.book||newBook();close();controls();scene();update()}],
 ['Replay',()=>{let a=r.slice(),j=0;close();r=[];job={kind:'replay'};actions();delay=setInterval(()=>{r.push(...a.slice(j,j+Math.ceil(a.length/34)));j=r.length;if(j>=a.length)stop();else update()},94)}],
 ['Raw CSV',()=>save('-raw',[schemas[i],...r.map(q=>q.row)])],
 ['Table CSV',()=>save('-analysis',[data.tables[table].head,...data.tables[table].rows])],
 ['Report HTML',report],['Clear records',()=>{close();clear()}]
 ].map(([l,fn],j)=>btn('file'+j,l,fn,null,j===5?'main':'outline')))
 if(book.previous)$('fileActions').append(btn('previousRun','Previous geometry run',()=>{
  ;({p,r,origin}=book.previous);book.previous=null;close();tab=0;controls();scene();update()
 },null,'outline'))
 if(book.sets.length)$('fileActions').append(btn('exportSweeps','Scan CSV',()=>download('lab-0'+i+'-scans.csv',surveyCSV(i,book.sets),'text/csv'),null,'outline'))
 $('csv').onchange=async e=>{try{let file=e.target.files[0];if(!file)return;if(file.size>1000000)throw Error('CSV exceeds 1 MB.');r=parseCSV(i,await file.text());origin='Imported';close();update();toast('Imported student measurements')}catch(e){$('msg').textContent=e.message}}
}
async function help(){
 let t=tutor(i,p,data,r,origin,equipment)
 modal('Physics tutor','<p>'+lesson().title+' · '+origin+' · '+r.length+' records</p><div id="quick" class="modalActions"></div><textarea id="question" placeholder="Ask about this run…" aria-label="Your question"></textarea><div class="line"><span id="engine">Offline · local retrieval</span><button id="ask" class="main">Ask tutor</button></div><div class="answer" id="ans"></div><p>Answers use verified topics and the current calculation. Questions and measurements stay in this browser on the public site.</p>')
 let use=false
 function ask(q){let out=$('ans');out.textContent='Checking this run…';t.reply(q,use).then(s=>out.textContent=s)}
 $('quick').replaceChildren(...['Check setup','Calculations','Graph','Results','Quiz'].map((s,j)=>btn('quick'+j,s,()=>ask(s),null,'soft')))
 $('ask').onclick=()=>ask($('question').value);ask('Check setup')
 if(document.body.hasAttribute('data-local-server'))try{use=(await (await fetch('./tutor')).json()).available;if(use&&$('engine'))$('engine').textContent='Local AI · constrained retrieval'}catch{}
}
for(let [id,txt,ic,fn] of [['manual','Manual','book'],['files','Notebook','files',files],['guide','Lab guide','guide',guide],['reset','Reset to demo','reset',()=>switchTo(i,true)],['tutor','Physics tutor','tutor',help],['equip','Equipment','info',equipmentList],['close','Close','close',close]])fill(id,txt,ic,fn)
if(stage.top){
 $('stage').title='Drag the source to position it. Drag elsewhere to orbit.'
 const topBtn=btn('overhead','Top view',()=>{if(view!==0){view=0;scene()}topBtn.textContent=stage.top()?'3D view':'Top view'},'cube')
 $('equip').after(topBtn)
}
for(let [ic,label,fn] of [['minus','Zoom out',()=>stage.zoom(1.15)],['plus','Zoom in',()=>stage.zoom(.86)],['home','Reset view',()=>{if($('overhead'))$('overhead').textContent='Top view';stage.frame();scene()}],['full','Full screen',()=>document.fullscreenElement?document.exitFullscreen():document.querySelector('.scene').requestFullscreen?.()]]){if(!stage.top&&ic!=='full')continue;let b=btn(ic,'',fn,ic,'icon');b.title=label;b.setAttribute('aria-label',label);document.querySelector('.tools').append(b)}
window.addEventListener('resize',()=>{if(data)update()})
switchTo(Math.max(1,Math.min(6,parseInt(location.hash.slice(1))||1)))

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
 for(const e of bar.querySelectorAll('input'))e.disabled=!!job||!!busy||periodic
 $('surveyButton').disabled=!!job||!!busy
 if(periodic)bar.title='A periodic pulser bypasses source geometry.'
 else bar.title='Drag the source or edit the center distance and angle relative to the detector normal.'
 showGeometry(p)
}
function showGeometry(q){
 for(let k of ['distance','angle']){$(k).value=q[k];$(k+'N').value=q[k]}
 const a=expectation(i,q)
 $('expectedRate').textContent=f(a.rate,a.rate<1?3:2)+' cps'
 $('expectedRate').title=context(i,q)+' · Window fraction '+f(a.geometry*100,4)+'% · '+f(a.rate*q.gate,2)+' counts per gate'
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
  book.previous={p:structuredClone(p),r,origin}
  toast('Previous run kept in Notebook. Showing a simulated preview.')
 }
 p=next
 origin='Demo'
 r=series(i,p)
 update()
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
