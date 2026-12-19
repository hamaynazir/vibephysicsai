// Local extractive tutor. Rank only grounded passages, never generate numbers.
import {lessons} from './lessons.js'
const words=s=>s.toLowerCase().replace(/[^a-z0-9α-ω]+/g,' ').split(' ').filter(w=>w.length>1&&!['what','are','the','is','why','this','my','of','how','to','it','for','can','me','and','in','explain','about','does','from'].includes(w)).map(x=>x.replace(/s$/,''))
function rank(question,blocks){
 const docs=blocks.map(([key,s])=>words(key+' '+key+' '+s)),query=words(question)
 return docs.map((doc,j)=>[j,query.reduce((v,w)=>v+Math.log1p(doc.filter(k=>w===k).length)*Math.log(1+docs.length/(1+docs.filter(d=>d.includes(w)).length)),0)/Math.pow(doc.length,.3)]).sort((a,b)=>b[1]-a[1])
}
export function tutor(i,p,data,records,origin,equipment){
 let l=lessons[i],last=records.at(-1)?.row
 let blocks=[
 ['angle geometry distance solid proximity radius position inverse square', i===4&&p.train==='Periodic'?'The test pulser bypasses the source. Select Random to study detector geometry.':'Source at '+p.distance+' cm, angle '+(i===5?'±':'')+p.angle+'° from the detector normal. For a distant source the intercepted fraction is approximately r² cos(θ)/(4d²). The model integrates over the circular window at close range. Background is independent of source position. Use Scan & compare to vary one setting while keeping the others fixed.'],
 ['next procedure steps guide begin start help',l.steps.join('\n')],
 ['check setup problem invalid wrong error troubleshoot mistake missing',data.alert||(!last?'No gates recorded. '+l.steps[0]:'No current domain warning. '+l.steps.at(-1))],
 ['results current values reading measurements mean last count',origin+' · '+records.length+' records. '+(last?'Last record: '+last.join(' / ')+'. ':'')+data.L.map(q=>q.join(' = ')).join('\n')],
 ['uncertainty calculation formula compute derive errors numbers',data.calc.join('\n')],
 ['graph interpret plot shape discuss relationship conclusion',data.discussion],
 ['theory mechanism equation principle definition physics objective',l.goal+' '+l.theory],
 ['configuration gate settings seed timer',p.gate+' s per gate. '+(origin==='Imported'?'The current parameters are user assumptions.':'Simulation seed '+p.seed+'.')+' '+l.steps[0]],
 ['quiz test question assess practice',l.quiz[0]],['answer solution quiz',l.quiz[1]],
 ...equipment.filter(e=>e.manufacturer).map(e=>['phywe manufacturer specs '+e.name+' '+e.article,e.name+' · '+e.article+'. '+(e.dimensions||'Dimensions unverified')+'. '+e.characteristics+' '+e.model+' See Equipment for its source.'])]
 return {blocks,reply:async(q,useAI)=>{
 let [[j,score]]=rank(q,blocks),source='Local retrieval'
 if(useAI){
 try{
 const res=await fetch('./tutor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,topics:blocks.map(a=>a[0])}),signal:AbortSignal.timeout(15000)})
 if(res.ok){let obj=await res.json();if(Number.isInteger(obj.topic)&&blocks[obj.topic]){j=obj.topic;score=1;source='Local AI selection'}}}catch{}
 }
 return source+' · Manual pp. '+l.pages+'\n'+(score?blocks[j][1]:'I cannot match that to a verified passage. Try “Check setup”, “Calculations”, “Graph” or a device name.')
 }}
}
