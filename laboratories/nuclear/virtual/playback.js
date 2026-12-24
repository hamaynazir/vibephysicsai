import {measure} from './acquire.js'
import {random} from './physics.js'

// Generate each gate exactly once. Only the active exposure retains cumulative
// time bins. Saving the run still stores compact event prefixes and exact totals.
const slices=2048
export function exposure(i,p,tasks,index){
 const selected=tasks.length===1?0:Math.floor(p.blv*64)
 const lost=new Uint32Array(slices+1)
 const tracks=tasks.map((task,k)=>{
  const counts=new Uint32Array(slices+1)
  const track=(s,ok)=>{(ok?counts:lost)[Math.min(slices,1+Math.floor(s/p.gate*slices))]++}
  const record=measure(i,p,task,index+k,65,track)
  if(i===4&&p.train==='Random'){
   // Conditional on the gate count, unordered Poisson times are uniform.
   const clock=random((p.seed+Math.imul(index+k,2654435761))^0xd9c0a15b)
   for(let j=0;j<record.row[2];j++)track(clock()*p.gate,true)
  }
  for(let j=1;j<=slices;j++)counts[j]+=counts[j-1]
  return {record,counts}
 })
 for(let j=1;j<=slices;j++)lost[j]+=lost[j-1]
 const records=tracks.map(t=>t.record)
 const active=records[selected]
 const q={...p},[a,b,c]=tasks[selected]
 if(i===2)q.kv=a
 if(i===3){q.iso=a;q.blv=b}
 if(i===5)q.position=a
 if(i===6)q.distance=a
 if([2,3,6].includes(i))q.source=(i===3?c:b)==='gross'?'Source on':'Background'
 function at(seconds){
  const j=Math.max(0,Math.min(slices,Math.floor(seconds/p.gate*slices)))
  const elapsed=j*p.gate/slices
  const n=i===4&&p.train==='Periodic'?Math.min(active.row[2],Math.floor(elapsed*(1e6/p.period))):tracks[selected].counts[j]
  const last={...active,row:[...active.row.slice(0,-1),n],events:active.events?.filter(([s])=>s<elapsed)}
  if(active.lost!=null)last.lost=lost[j]
  const bins=tracks.length>1?tracks.map(({record,counts})=>({row:[...record.row.slice(0,-1),counts[j]]})):null
  return {q,n,last,elapsed,bins}
 }
 return {records,at}
}
export function eventWindow(record,gate,blind=false){
 const events=(record?.events||[]).filter(([t,ok])=>!blind||ok)
 const truncated=!!record&&events.length<record.row.at(-1)+(blind?0:record.lost||0)
 const end=truncated&&events.length?events.at(-1)[0]:gate
 return {events,end,truncated}
}
export function prefix(events,time){
 let n=0,lost=0,acceptedAt=-Infinity
 for(const [s,ok] of events){
  if(s>time)break
  if(ok){n++;acceptedAt=s}else lost++
 }
 return {n,lost,acceptedAt}
}

// Shared transport for explanatory views and event replay. No simulation RNG.
export function player(host,{seconds=8,paint,auto=true,loop=false,start,steps=[],label='Illustration',id='playMotion',onFinish}){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 host.innerHTML='<div class="motionBar"><button class="soft" data-back aria-label="Previous step">‹</button><button class="main" id="'+id+'">Play</button><button class="soft" data-next aria-label="Next step">›</button><input type="range" min="0" max="10000" step="1" aria-label="Playback position"><select aria-label="Playback speed for animation"><option>0.25×</option><option>0.5×</option><option selected>1×</option><option>2×</option></select><button data-restart class="soft" aria-label="Replay from start">↺</button></div>'
 const find=s=>host.querySelector(s),play=find('#'+id),slider=find('input'),speed=find('select')
 let t=start??(reduced?.62:0),running=false,raf=0,last=0,disposed=false
 const points=[0,...steps,1]
 function draw(){
  slider.value=Math.round(t*10000);slider.setAttribute('aria-valuetext',label+' '+Math.round(100*t)+'%')
  play.textContent=running?'Pause':t===1?'Replay':'Play'
  paint(t,running)
 }
 function tick(ms){
  if(disposed||!running||!play.isConnected)return
  if(!document.hidden&&last&&ms-last<32){raf=requestAnimationFrame(tick);return}
  if(last&&!document.hidden)t+=Math.min(ms-last,180)*parseFloat(speed.value)/(seconds*1000)
  last=ms
  if(t>=1){if(loop)t%=1;else{t=1;running=false}}
  draw()
  if(running)raf=requestAnimationFrame(tick)
  else if(t===1)onFinish?.()
 }
 function seek(v,run=false){
  cancelAnimationFrame(raf);last=0
  t=Math.max(0,Math.min(1,v));running=run;draw()
  if(run)raf=requestAnimationFrame(tick)
 }
 play.onclick=()=>seek(t===1?0:t,!running)
 slider.oninput=()=>seek(+slider.value/10000)
 find('[data-restart]').onclick=()=>seek(0,true)
 find('[data-next]').onclick=()=>seek(points.find(v=>v>t+.000001)??1)
 find('[data-back]').onclick=()=>seek(points.findLast(v=>v<t-.000001)??0)
 seek(t,auto&&!reduced)
 let resume=false
 return {seek,freeze(paused){
  if(paused){resume=running;seek(t)}
  else if(resume){resume=false;seek(t,true)}
 },dispose(){disposed=true;cancelAnimationFrame(raf)}}
}
