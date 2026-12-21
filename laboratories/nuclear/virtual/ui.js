const paths={
book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
files:'M3 6a2 2 0 012-2h5l2 3h7a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2Z',
tutor:'M10 3Q9 11 2 12q7 1 8 9 1-8 8-9-7-1-8-9ZM19 2v6m-3-3h6',
reset:'M3 11a9 9 0 119 10 9 9 0 01-7-3M3 4v7h7',
guide:'M9 4H6a2 2 0 00-2 2v14h16V6a2 2 0 00-2-2h-3M9 2h6v5H9zM8 12h8m-8 4h6',
play:'M6 4l13 8-13 8Z',plus:'M12 5v14M5 12h14',minus:'M5 12h14',close:'M5 5l14 14M19 5L5 19',
full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
home:'M4 12a8 8 0 1016 0 8 8 0 10-16 0M12 1v6m0 10v6M1 12h6m10 0h6',
info:'M2 12a10 10 0 1020 0 10 10 0 10-20 0M12 11v5m0-9v.5',
cube:'M12 2l9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10',
inside:'M12 2a10 10 0 100 20 10 10 0 100-20ZM12 6a6 6 0 100 12V6Z',
wave:'M2 12h5l3-9 4 18 3-9h5',chart:'M3 3v18h18M6 15l5-6 4 4 6-8',
table:'M3 4h18v16H3ZM3 10h18M3 15h18M10 4v16',
calc:'M5 2h14v20H5ZM8 6h8M8 11h1m3 0h1m3 0h.1M8 15h1m3 0h1m3 0h.1M8 18h1m3 0h1',
download:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',
1:'M3 20V10m6 10V4m6 16V7m6 13v-6',2:'M14 2 4 14h7l-1 8 10-12h-7Z',
3:'M2 19h3l3-12 2 12h3l3-16 2 16h4',4:'M2 12h4l3-9 5 18 3-9h5',5:'M4 14a8 8 0 1016 0 8 8 0 10-16 0M12 14V9M9 2h6M12 2v4m6 2 2-2',6:'M3 12a9 9 0 1018 0 9 9 0 10-18 0M7 12a5 5 0 1010 0 5 5 0 10-10 0M11 12h2'}
export const icon=k=>k?'<svg viewBox="0 0 24 24" width="18" height="18" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>':''
export const $=id=>document.getElementById(id)
export function btn(id,label,fn,ic='',cl=''){
 let b=document.createElement('button');b.id=id;b.innerHTML=icon(ic)+label;b.className=cl;b.onclick=fn;return b
}
export function fill(id,txt,ic,fn){
 let b=$(id);b.title=txt;b.setAttribute('aria-label',txt);b.innerHTML=icon(ic)+(b.classList.contains('icon')?'':txt);if(fn)b.onclick=fn
}
export function seg(id,labels,selected,on,icons=[]){
 const active=$(id).contains(document.activeElement)?document.activeElement.id:null
 $(id).replaceChildren(...labels.map((s,j)=>{
 let b=btn(id+j,s,()=>on(j),icons[j],selected===j?'active':'')
 b.setAttribute('aria-pressed',selected===j);return b}))
 if(active)$(active)?.focus({preventScroll:true})
}
export function modal(t,html){
 $('modalTitle').textContent=t;$('modal').innerHTML=html;let d=document.querySelector('dialog');d.showModal();d.scrollTop=0
}
export function close(){document.querySelector('dialog').close()}
let timer
export function toast(s){clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=s;timer=setTimeout(()=>$('toast').hidden=true,3300)}
export function download(name,text,type='text/plain'){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
const labelFor={plotPick:'Graph',tablePick:'Measurement table',savePick:'Saved experiment',scanAxis:'Scan variable',peakPick:'Photopeak',primary:'Oscilloscope channel 1',compare:'Oscilloscope channel 2',exportTable:'Table to export'}
export const select=(id,items,j)=>'<select aria-label="'+(labelFor[id]||id)+'" id="'+id+'">'+items.map((q,k)=>'<option '+(k===j?'selected':'')+' value="'+k+'">'+q+'</option>').join('')+'</select>'
export function fields(i,p,free){
 let field=(k,title,a,b,step,unit='')=>{
 let id='id="'+k+'" data-key="'+k+'"',label='<span>'+title+'</span>'
 if(Array.isArray(a))return '<label class="line">'+label+'<select '+id+'>'+a.map(x=>'<option '+(x===p[k]?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'
 if(!step)return '<label class="line">'+label+'<input type="number" min="'+a+'" max="'+b+'" step="1" '+id+' value="'+p[k]+'"></label>'
 return '<label class="field"><span class="line">'+label+'<output>'+p[k]+' '+unit+'</output></span><input type="range" '+id+' value="'+p[k]+'" min="'+a+'" max="'+b+'" step="'+step+'" data-unit="'+unit+'"></label>'
 }
 let source=field('source','Exposure',['Source on','Background']),gate=field('gate','Gate duration',1,60,1,'s'),bg=field('bg','Background',0,5,.05,'cps'),preset=field('ref','Reference',['Manual','PHYWE']),tau=field('tau','Dead time',10,800,10,'µs'),q=[],adv=[]
 if(i===1){q=[source,field('rate','Rate at 3 cm, 0°',0,20,.1,'cps'),gate,bg];adv=[field('bins','Histogram bins',10,25,1),'<button class="outline" id="example">Load manual Table 2</button>']}
 if(i===2){q=[preset,field('kv','PMT bias',p.ref==='Manual'?.8:.6,p.ref==='Manual'?1:1.1,.01,'kV'),source,field('threshold','Relative threshold',.25,1.6,.05),gate];adv=[field('amp','Linear gain',.5,2,.05,'×'),field('cycles','Repeat scans',1,10,1),'09101-00 catalogue range 600–1100 V. The scan candidate depends on simulated threshold and noise.']}
 if(i===3){q=[field('iso','Source holder',['Na-22','Co-60']),field('mode','Analyzer',['SCA','MCA']),...(p.mode==='SCA'?[field('blv','Baseline (BLV)',.02,3.3,.02,'V'),field('window','Window width',.01,.1,.01,'V')]:[field('channel','MCA channel',0,255,1),'<p>256 simultaneous channels · 0–4 V</p>'])];q.push(source,gate);adv=[field('kv','Detector bias',.89,.91,.01,'kV'),field('amplification','Shaping gain',.95,1.05,.01,'×'),field('res','FWHM at 662 keV',4,10,.1,'%')]}
 if(i===4){q=[field('train','Input',['Random','Periodic']),...(p.train==='Random'?[source]:[]),'<button id="patch" class="soft">Patch panel · '+p.wires.filter(Boolean).length+'/4 linked</button>',field('gain','Amplifier gain',1,80,1,'×'),field('lower','Lower limit',0,5,.05,'V'),field('upper','Upper limit',.1,10,.05,'V'),gate];adv=[field('pad','Monitor attenuation',1,20,1,'×'),field('pulse','Preamp peak',5,120,5,'mV'),field('shape','Shaping time',.25,3,.25,'µs'),...(p.train==='Periodic'?[field('period','Pulser period',30,200,1,'µs')]:[])]}
 if(i===5){q=[field('position','Gate position',['Sr 1','Sr 2','Both','Background']),preset,tau,gate];adv=[field('r1','Sr 1 at 4 cm, 45°',1,1200,1,'cps'),field('r2','Sr 2 at 4 cm, 45°',1,1200,1,'cps'),bg]}
 if(i===6){q=[field('iso','Isotope',['Sr-90','Na-22' ]),source,preset,gate,field('age','Elapsed years',0,60,.01,'y')];adv=[field('mount','Fixture',['Rail','Upright']),'The optional upright stand is illustrative. The 6.75 mm radius is a manual assumption.',field('activity','Initial Bq',1,100000),field('uA','Activity uncertainty',0,20,.5,'%'),field('decay','Half-lives',['Manual','Evaluated']),field('emission','Quanta / decay',['Full yield','Single']),field('radius','Window radius',.1,1,.005,'cm'),tau,field('beta','β response',.1,100,.1,'%'),field('gamma','γ response',.1,15,.1,'%'),field('transmission','Window transmission',0,100,1,'%'),field('atten','Effective β attenuation',0,.5,.01,'cm⁻¹'),field('uTau','Recovery uncertainty',0,30,1,'µs'),field('ud','Distance uncertainty',0,.1,.005,'cm'),field('ur','Radius uncertainty',0,.05,.001,'cm'),field('uAngle','Angle uncertainty',0,5,.1,'°'),field('uAge','Age uncertainty',0,1,.001,'y'),field('uHalf','Half-life uncertainty',0,.2,.0001,'y'),field('uYield','Relative yield uncertainty',0,10,.01,'%'),bg]}
 return q.join('')+'<details class="advanced"><summary>Advanced settings</summary>'+adv.join('')+field('seed','Random seed',1,2147483647)+'</details>'
}


