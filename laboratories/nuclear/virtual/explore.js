import {player,eventWindow,prefix} from './playback.js'
import {chain,names,focusFor,explain,summary,fmt,onSource} from './process.js'
import {artwork} from './processArt.js'
import {energies,signal} from './physics.js'

// This layer follows the camera. Bright lines indicate the logical route,
// not the cable centreline or an additional pulse on the scaler.
function overlay(canvas,i,k,q,t,route,opt,timed){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 if(canvas.width!==w*2||canvas.height!==h*2){canvas.width=w*2;canvas.height=h*2}
 const g=canvas.getContext('2d')
 g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,w,h)
 if(!route||!opt.paths||q.offline&&i!==4)return
 const {face,rear,tail,sources,pulser,scope}=route
 const pin=(a,color,r=6)=>{
  g.lineWidth=2;g.strokeStyle='#fff';g.fillStyle=color;g.beginPath();g.arc(a[0]*w,a[1]*h,r,0,7);g.fill();g.stroke()
 }
 function show(nodes,color){
  if(!nodes.length)return
  if(nodes.length===1)return pin(nodes[0],color)
  g.beginPath();for(const [x,y] of nodes)g.lineTo(x*w,y*h)
  g.lineWidth=5;g.strokeStyle='#ffffffad';g.stroke()
  g.lineWidth=2.6;g.strokeStyle=color;g.stroke()
  if(['hist','loss','efficiency','curve','spectrum','calibrate'].includes(k))return
  if(k==='events'){
   const now=t*timed.end,hit=prefix(timed.events,now)
   if(!hit.n||now-hit.acceptedAt>timed.end*.014)return
   t=Math.min(1,(now-hit.acceptedAt)/(timed.end*.014))
  }
  const f=t*(nodes.length-1),j=Math.min(nodes.length-2,Math.floor(f))
  pin(nodes[0],color,3.5);pin(nodes.at(-1),color,3.5)
  pin(nodes[j].map((x,d)=>x+(f-j)*(nodes[j+1][d]-x)),color)
 }
 if(['decay','emission','flight','cone','capture'].includes(k)){
  if(onSource(i,q)&&!(i===4&&!signal(q).enabled))for(const src of sources)show(k==='decay'||k==='emission'?[src]:[src,face],'#bc590d')
 }else if(['light','deposit','ion','avalanche','recovery','gain','cathode'].includes(k)){
  if(i===4&&!signal(q).enabled)return
  const mid=face.map((x,d)=>x+.35*(rear[d]-x))
  show(['gain','cathode'].includes(k)?[mid,rear]:[face,mid],'#008572')
 }else if(i===4){
  const s=signal(q),entry=q.train==='Periodic'?pulser:rear
  if(k==='scope'){
   const j=({Detector:0,Preamp:1,'Attenuated PRE':1,Unipolar:2,Bipolar:2,Logic:3})[q.probe]
   if(s.enabled&&q.wires.slice(0,j).every(Boolean)&&!(j===3&&!s.pass)&&!q.unplugged.some(l=>l==='feed1'||l==='ch1'))show([[entry,...tail][j],scope],'#1859e4')
   return
  }
  const count={pulser:0,pre:1,shape:2,logic:3,output:s.pass?4:3}[k]
  const nodes=[entry]
  if(s.enabled)for(let j=0;j<count&&q.wires[j]&&tail[j];j++)nodes.push(tail[j])
  show(nodes,s.enabled&&nodes.length===count+1?'#1859e4':'#be4910')
 }else show([rear,...tail],'#1859e4')
}
export function explore(i,initial,api){
 const dock=document.getElementById('physicsDock'),rig=dock.parentNode
 const layer=document.createElement('canvas')
 layer.id='physicsLayer';layer.setAttribute('aria-hidden','true')
 rig.querySelector('.scene').append(layer)
 rig.classList.add('flowing')
 dock.hidden=false
 dock.innerHTML=`<div class="flowHead"><div id="processSteps" role="group" aria-label="Physical stages"></div><button id="exitPhysics" aria-label="Close physics overlay" title="Return to bench">×</button></div>
 <div id="processInfo"><div id="flowIntro"><b id="processKind"></b><span id="flowCount"></span></div>
 <canvas id="processArt" width="1520" height="480" role="img"></canvas>
 <div id="photonControls" hidden><select id="lineEnergy" aria-label="Photon energy"></select><select id="interaction" aria-label="Interaction example"><option value="">Full absorption</option><option value="45">Compton 45°</option><option value="90">Compton 90°</option><option value="135">Compton 135°</option><option value="180">Compton 180°</option></select></div>
 <div id="processData"></div></div>
 <p id="processStory" aria-live="polite"></p>
 <div id="physicsTransport"></div>
 <div class="flowTools"><button id="resetPhysics" title="Reset physics playback only">Reset</button><label><input type="checkbox" checked id="flowPaths"> Paths</label><label><input type="checkbox" checked id="flowLabels"> Labels</label><button aria-expanded="false" id="deepPhysics">Details</button><button id="askPhysics">Ask tutor</button></div>
 <div id="processTheory" hidden></div>`
 const el=id=>dock.querySelector('#'+id),small=matchMedia('(prefers-reduced-motion: reduce)').matches
 const opt={which:0,theta:null,labels:true,paths:true}
 let singleStage=false,timed,keys=[],key='',v,r,origin,practical,fits,draw,transport,time=0,playing=false,previous='',signature='',ref,closed=false
 const set=(id,s)=>{if(el(id).textContent!==s)el(id).textContent=s}
 function paint(t,run){
  time=t;playing=run
  if(!draw)return
  set('processData',draw(t))
  project()
 }
 function project(){
  if(closed)return
  overlay(layer,i,key,v.q,v.running&&key==='events'?1:time,api.route(),opt,timed)
 }
 function refresh(){
  const q=v.q
  timed=eventWindow(v.last,v.elapsed||q.gate,q.blind)
  const actual=['hist','spectrum','events','loss'].includes(key)
  const [short,long]=explain(key,i,q)
  const example=i===3&&['emission','flight','deposit','light','gain','cathode','window','calibrate'].includes(key)&&onSource(i,q)
  const showScatter=example&&!['emission','flight','calibrate'].includes(key)
  el('photonControls').hidden=!example;el('interaction').hidden=!showScatter
  if(example&&el('lineEnergy').dataset.iso!==q.iso){
   el('lineEnergy').dataset.iso=q.iso
   el('lineEnergy').replaceChildren(...energies[q.iso].map((e,j)=>new Option(q.iso+' · '+e+' keV',j)))
   el('lineEnergy').value=opt.which
  }
  const caption=actual?(v.running||v.bins?'Gate data':'Record replay')+' · '+origin:key==='curve'?'Scan + model':i===4&&!['light','cathode','gain','flight'].includes(key)?'Model waveform':['efficiency','threshold','window','calibrate'].includes(key)?'Model · illustrative scale':'Illustration · time & scale altered'
  set('processKind',caption)
  const prefix=([2,3,6].includes(i)&&!onSource(i,q)?'Background · ':'')+(i===3?(q.mode==='MCA'?'Ch '+Math.floor(q.blv*64):fmt(q.blv,3)+' V')+' · ':i===5?q.position+' · ':'')
  set('flowCount',q.offline?'Check connections':prefix+(v.n==null?'No matching gate':v.n+' counts / '+fmt(v.elapsed,3)+' s'))
  const problem=api.issue()
  const story=(problem?'Check '+problem+'. ':'')+(key==='events'&&q.blind?'Only the recorded total is available in Practical mode. Compare the four positions.':short)
  set('processStory',story)
  const details=long+(q.offline?'':'\n'+summary(i,v,r,practical,fits))
  set('processTheory',details)
  el('processArt').setAttribute('aria-label',names[key]+'. '+story)
  el('askPhysics').onclick=()=>{transport.seek(time);api.tutor(names[key],story+'\n'+el('processData').textContent+'\n'+details)}
  draw=artwork(el('processArt'),key,i,v,q.offline?[]:r,practical,fits,opt)
  paint(time,playing)
 }
 function choose(k,run=!small,seek=small?.66:0){
  singleStage=false;key=k
  dock.dataset.stage=key
  const j=keys.indexOf(k)
  ;[...el('processSteps').children].forEach((b,n)=>{
   b.setAttribute('aria-pressed',n===j)
   if(n===j)b.parentNode.scrollLeft=b.offsetLeft-b.parentNode.clientWidth/2+b.clientWidth/2
  })
  dock.querySelector('[data-back]').disabled=j===0
  dock.querySelector('[data-next]').disabled=j===keys.length-1
  refresh()
  transport.seek(seek,run)
 }
 function feed(snapshot,records,source,exam,fit){
  v=snapshot;r=records;origin=source;practical=exam;fits=fit
  const next=chain(i,v.q)
  const identity=JSON.stringify([v.q,v.n,v.elapsed,r.length,exam,origin,v.running])
  if(previous!==next.join()){
   previous=next.join();keys=next
   el('processSteps').replaceChildren(...keys.map((k,j)=>{
    const b=document.createElement('button')
    b.dataset.process=k;b.textContent=(j+1)+' '+names[k];b.onclick=()=>choose(k)
    return b
   }))
   choose(initial?focusFor(initial,keys):keys.includes(key)?key:keys[0])
   initial=null
  }else if(identity!==signature||ref!==r||v.bins)refresh()
  signature=identity;ref=r
 }
 transport=player(el('physicsTransport'),{seconds:6,paint,auto:false,label:'Physical explanation',id:'playPhysics',
  onFinish(){
   const next=keys[keys.indexOf(key)+1]
   if(!closed&&!singleStage&&next)choose(next,true,0)
  }
 })
 const replay=dock.querySelector('[data-restart]')
 replay.onclick=()=>{singleStage=true;transport.seek(0,true)}
 replay.title='Replay this stage only'
 el('playPhysics').title='Play or pause the sequence'
 el('playPhysics').addEventListener('click',()=>{singleStage=false})

 for(const [attr,delta] of [['back',-1],['next',1]]){
  const b=dock.querySelector('[data-'+attr+']')
  b.setAttribute('aria-label',delta<0?'Previous physical stage':'Next physical stage')
  b.onclick=()=>choose(keys[keys.indexOf(key)+delta])
 }
 dock.querySelector('[data-restart]').setAttribute('aria-label','Replay physical stage')
 el('lineEnergy').onchange=e=>{opt.which=+e.target.value;choose(key)}
 el('interaction').onchange=e=>{opt.theta=e.target.value?+e.target.value:null;choose(key)}
 el('flowPaths').onchange=e=>{opt.paths=e.target.checked;paint(time,playing)}
 el('flowLabels').onchange=e=>{opt.labels=e.target.checked;rig.classList.toggle('flowQuiet',!opt.labels);paint(time,playing)}
 el('deepPhysics').onclick=()=>{
  el('processTheory').hidden=!el('processTheory').hidden
  el('deepPhysics').setAttribute('aria-expanded',!el('processTheory').hidden)
 }
 el('resetPhysics').onclick=()=>{
  opt.theta=null;opt.which=0;el('interaction').value='';el('lineEnergy').value='0'
  el('physicsTransport').querySelector('select').value='1×'
  choose(keys[0],false,0)
 }
 el('exitPhysics').onclick=api.close
 const resize=new ResizeObserver(()=>{if(draw)paint(time,playing)})
 resize.observe(layer)
 const bench=document.getElementById('stage')
 bench.addEventListener('benchcamera',project)
 return {feed,select(id){choose(focusFor(id,keys))},dispose(){
  closed=true;bench.removeEventListener('benchcamera',project);resize.disconnect();transport.dispose()
  layer.remove();rig.classList.remove('flowing','flowQuiet');dock.hidden=true;dock.replaceChildren()
 }}
}
