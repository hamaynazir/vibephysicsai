import {voltage} from './physics.js'
import {scope} from './analysis.js'
// Canvas-only schematic. All controls remain available in the instrument strip.
export function fallback(host,click,onMove){
 const canvas=document.createElement('canvas'),a=canvas.getContext('2d')
 canvas.setAttribute('aria-label','Interactive 2D apparatus. Keyboard controls are under Instrument controls.')
 canvas.width=960;canvas.height=420;host.prepend(canvas)
 let paths=[]
 let cue=null,target=null,progress=0
 canvas.tabIndex=-1
 canvas.onkeydown=e=>{
  if(target&&['Enter',' '].includes(e.key)){e.preventDefault();click('operateCourse')}
 }
 let flashes=[],phase=.4,i,p,n,elapsed=0,records=[],mode,boxes=[],drag=null,skipClick=false
 const ink='#173359',blue='#255db5',teal='#008e91',gold='#ffac3a',grey='#a7b9ce',white='#fff'
 const rect=(x,y,w,h,c,k)=>{a.fillStyle=c;a.fillRect(x,y,w,h);if(k)boxes.push({x,y,w,h,k})}
 const txt=(s,x,y,size=20,c=ink)=>{a.font='bold '+size+'px Arial';a.textBaseline='middle';a.textAlign='center';a.fillStyle=c;a.fillText(s,x,y)}
 function key(x,y,w,s,k,c=blue){rect(x,y,w,38,c,k);txt(s,x+w/2,y+19,18,white)}
 function draw(){
  target=null
  if(!cue||mode!=='Bench')canvas.removeAttribute('data-side')
  if(!i)return
  a.clearRect(0,0,960,420);boxes=[];paths=[]
  const gm=[1,5,6].includes(i)
  const connected=id=>!p.unplugged?.includes(id)
  const biasOn=!p.biasOff&&connected('feed0')
  const bg=a.createLinearGradient(0,76,0,360)
  bg.addColorStop(0,'#f9fcff');bg.addColorStop(1,'#d6e3f3')
  rect(0,0,960,420,bg)
  if(canvas.clientWidth>=620&&(i!==5||mode!=='Bench'))txt('2D   /   '+(mode==='Bench'?['','Board','Voltage','Spectrum','Electronics','Two sources','Rail'][i]:'Internal view'),i===4&&p.train!=='Periodic'?336:152,76,16,'#426789')
  if(mode==='Cutaway'){
   rect(85,139,790,150,ink);rect(97,151,766,126,'#d9effc',gm?'Gas volume':'PMT housing')
   if(gm){
    rect(100,151,15,126,gold,'Window');rect(112,209,748,10,gold,'Anode wire')
    txt('Gas volume',380,180);txt('Anode wire',585,245)
   }else{
    rect(98,151,186,126,'#67dae8','NaI(Tl)');txt('NaI(Tl)',190,213)
    rect(285,151,16,126,blue,'Photocathode')
    for(let j=0;j<8;j++)rect(315+62*j,j%2?168:246,40,13,gold,'Dynodes')
    txt('Dynodes',560,213);rect(830,166,13,97,teal,'Anode')
   }
   if(!p.offline&&!(i===4&&p.train==='Periodic')){
    const gain=gm||i===4?1:voltage(p.kv,p.threshold,i===2?p.amp:p.amplification).gain
    for(let j=0;j<26;j++){
     const u=Math.max(0,Math.min(1,(phase-.18-j*.002)/(j%2?.32:.63)))
     const x=gm?309+40*Math.sin(j):phase<.28?137+phase*530:290+Math.min(1,(phase-.28)/.67)*540
     const y=gm?214+Math.cos(j*2.4)*(j%2?46*(1-u):16+40*u):214+(phase<.28?36*Math.sin(j):34*Math.sin((x-299)/62*Math.PI)+7*Math.cos(j))
     if(gm?phase>.18&&u<1:phase<.95&&j<1+25*gain*Math.max(0,(phase-.28)/.67)**2||phase<.28)rect(x,y,7,7,gm?j%2?blue:gold:phase<.28?teal:blue)
    }
   }
   return
  }
  const vertical=i===6&&p.mount==='Upright'
  const [cx,cy]=vertical?[245,185]:[220,216]
  const wire=(x,y,u,v,color=ink)=>{
   const path=new Path2D();path.moveTo(x,y);path.bezierCurveTo(x+75,y+12,u-40,v+60,u,v)
   a.lineWidth=4;a.strokeStyle=color;a.stroke(path)
   paths.push([path,color!==ink?'hvlead':gm?'gmlead':i===2?'shape':p.mode==='MCA'?'bnc':'in'])
  }
  const metal=a.createLinearGradient(0,181,0,248)
  ;['#54677d','#e8f0fa','#97aabd','#384f65'].forEach((v,k)=>metal.addColorStop(k/3,v))
  if(i===4){
   const detector=p.train!=='Periodic',power=p.power&&connected('feed0')
   const inputOn=detector?power&&!p.detectorOff&&connected('hvlead'):connected('feed2')&&!p.pulserOff
   // The optional detector has its own compressed plan view. Keep its drag
   // transform inverse to the source projection, including at ±65 degrees.
   if(detector){
    const t=p.angle*Math.PI/180,d=40+.65*p.distance
    const x=161-d*Math.cos(t),y=133+d*Math.sin(t)
    rect(205,153,9,33,grey);rect(296,153,9,33,grey)
    rect(183,181,143,6,ink)
    rect(161,114,166,39,ink,'inside');rect(161,114,8,39,gold,'inside')
    txt('NaI(Tl) / PMT',245,133,17,white)
    if(connected('hvlead'))wire(323,130,359,118,'#bf462d')
    key(353,101,94,inputOn?'Bias on':'Bias off','detectorBias',inputOn?teal:ink)
    txt(p.distance+' cm  '+p.angle+'°',397,165,16)
    if(p.source==='Source on'){
     a.fillStyle='#2086ed40';a.beginPath();a.moveTo(x,y);a.lineTo(161,118);a.lineTo(161,148);a.closePath();a.fill()
     for(const e of flashes){
      const u=(performance.now()-e.start)/190
      if(u>=0&&u<1)rect(x+(161-x)*u-3,y+(133-y)*u-3,6,6,gold)
     }
     rect(x-30,y-16,60,32,blue,'Source');txt('Co-60',x,y,15,white)
    }else key(56,122,83,'Co-60','expose')
   }
   const top=detector?194:110,offset=detector?55:87
   rect(47,top-7,407,225-(top-110),ink,'patch')
   for(let j=0;j<5;j++){
    const x=56+78*j
    rect(x,top,72,316-top,'#eef5ff','patch');rect(x,top,72,detector?24:32,[blue,teal,blue,'#675bb6',ink][j])
    txt(['NIM','PRE','AMP','SCA','COUNT'][j],x+36,top+(detector?12:16),15,white)
    txt(!power?'OFF':['ON',p.pulse+'mV',p.gain+'×',p.lower+'V',n??'—'][j],x+36,top+(detector?39:60),15)
    key(x+4,top+offset,64,['Power','Peak','Gain','LLD','Gate'][j],['power','tune:pulse','tune:gain','tune:lower','START'][j])
   }
   // Paint both ends after the panels so the input jack remains clickable.
   for(let j=0;j<4;j++){
    const x=56+78*j,k='wire:'+j
    if(p.wires[j]){
     a.beginPath();a.moveTo(x+55,300);a.bezierCurveTo(x+55,322,x+95,322,x+95,300)
     a.strokeStyle=j%2?blue:'#ce721e';a.lineWidth=4;a.stroke()
    }
    rect(x+45,289,20,20,p.wires[j]?teal:'#b83422',k)
    rect(x+85,289,20,20,ink,k)
   }
   key(66,331,176,detector?'Use pulser':'Use detector','train')
   if(detector)key(250,331,188,'Patch · '+p.wires.filter(Boolean).length+'/4','patch',teal)
   else{
    key(250,331,112,inputOn?'Pulser on':'Pulser off','pulser',inputOn?teal:ink)
    key(370,331,83,p.period+' µs','tune:period')
   }
  }else{
   if(i===1){
    rect(39,95,417,245,ink);rect(45,101,405,232,'#eff7fa')
    for(let j=0;j<20;j++)rect(47+21*j,102,1,230,'#cbdbe8')
    for(let j=0;j<11;j++)rect(47,105+21*j,401,1,'#cbdbe8')
    for(let j of [79,367])rect(j,340,52,16,ink)
    txt('Magnetic board',338,128,17)
   }
   if(i===5){
    a.fillStyle='#e3ebf3';a.beginPath();a.arc(cx,cy,151,0,7);a.fill()
    for(const d of [2,4,7,10,15]){
     a.strokeStyle='#8faac0';a.lineWidth=1;a.beginPath();a.arc(cx,cy,50+6*d,Math.PI*.61,Math.PI*1.39);a.stroke()
    }
    for(const side of [-1,1]){
     const t=side*p.angle*Math.PI/180,d=50+6*p.distance,x=cx-d*Math.cos(t),y=cy+d*Math.sin(t)
     a.lineWidth=5;a.strokeStyle='#547598';a.beginPath();a.moveTo(cx,cy);a.lineTo(x,y);a.stroke()
     rect(x-32,y-18,64,36,ink,side<0?'sr:1':'sr:2');txt('Empty',x,y,15,white)
    }
    txt('2D  /  Plan view',369,103,17)
   }
   if(vertical){
    rect(60,349,370,15,ink);rect(81,106,11,243,grey);rect(404,106,11,243,grey)
    rect(81,118,334,13,blue);rect(226,78,38,107,ink,'inside')
    rect(219,110,52,33,teal,'inside');rect(230,178,30,7,gold,'Window')
    txt('GM',322,166);if(connected('gmlead'))wire(246,83,496,188)
   }else{
    if(i===2){
     rect(315,103,12,194,grey);rect(274,289,98,16,ink)
     rect(277,320,152,48,ink,'tune:amp');txt('Gain '+p.amp+'×',352,343,19,white)
    }
    if(i===2||i===3||i===6){
     if(i!==2)txt('cm',454,312,14)
    }
    if(i===3||i===6){
     rect(39,281,408,18,ink)
     for(let j=0;j<35;j++)rect(47+j*11,284,2,j%5?6:12,white)
     for(let j of [255,387])rect(j,227,17,54,blue)
     if(i===6)key(274,325,168,'Swap isotope','swap',teal)
    }
    rect(cx,cy-(gm?17:33),207,gm?34:66,metal,'inside')
    rect(cx,cy-(gm?15:31),8,gm?30:62,gold,'inside')
    for(let x of [232,352,415])rect(x,cy-(gm?18:34),6,gm?36:68,ink)
    rect(370,cy-21,51,42,blue,'inside')
    txt(gm?'GM tube B':'NaI(Tl)  /  PMT',334,168,20)
    const id=gm?'gmlead':i===2?'shape':p.mode==='MCA'?'bnc':'in'
    if(connected(id))wire(427,cy,498,233)
    rect(420,cy-6,13,13,connected(id)?teal:grey,'inspect:'+id)
    if(!gm&&connected('hvlead'))wire(427,cy+7,498,264,'#ba4839')
   }
   const sources=i===5?['Sr 1','Sr 2'].filter(s=>p.position===s||p.position==='Both'):p.source==='Source on'?[i===1?'β':p.iso]:[]
   for(let s of sources){
    let t=p.angle*Math.PI/180*(s==='Sr 1'?-1:1),d=50+6*p.distance
    let x=cx+d*(vertical?Math.sin(t):-Math.cos(t)),y=cy+d*(vertical?Math.cos(t):Math.sin(t))
    if(vertical){rect(x-6,y+12,12,349-y-12,grey);rect(x-32,y+14,64,8,ink)}
    a.beginPath();a.moveTo(x,y)
    for(let sign of [-1,1])a.lineTo(cx+(vertical?sign*16:0),cy+(vertical?0:sign*(gm?15:30)))
    a.closePath();a.fillStyle='#1972ef35';a.fill()
    for(const e of flashes){
     const u=(performance.now()-e.start)/190
     if(u>=0&&u<1&&sources[e.slot%sources.length]===s){
      a.fillStyle=e.lost?'#d54112':gold;a.beginPath()
      a.arc(x+(cx-x)*u,y+(cy-y)*u,5,0,7);a.fill()
     }
    }
    rect(x-30,y-16,60,32,s==='Sr 1'?teal:blue,i===5?s:'Source');txt(s,x,y,16,white)
   }
   txt(p.distance+' cm  ·  '+(i===5?'±':'')+p.angle+'°',vertical?378:cue?210:510,cue?319:355,19)
  }
  if(i===6&&!vertical)txt('m rule',365,376,15)

  if(i===4)key(676,351,182,'Save traces','paper',teal)
  if(i===3&&p.mode==='MCA')key(648,349,224,'Channel '+Math.floor(p.blv*64),'tune:channel')
  if(i===1||i===5)key(711,351,154,!biasOn?'Bias off':'500 V','inspect:bias',!biasOn?'#9d4316':ink)
  if(i===2)txt('PRE → AMP → threshold',696,371,17)
  rect(493,113,424,223,'#a0b3ca')
  rect(490,107,424,223,ink)
  rect(501,118,402,200,'#eef4fc')
  let value=n??'—'
  if(i===1||i===3&&p.mode==='MCA'){
   txt((i===1?'Gate history':p.iso+' MCA')+'   ·   '+value+' counts',702,141)
   const v=records.map(x=>x.row).filter(x=>i===1||x[0]===p.iso&&x[2]===(p.source==='Source on'?'gross':'background')).map(x=>x.at(-1)).slice(-256)
   const max=Math.max(...v,1)
   v.forEach((u,j)=>rect(518+j*364/v.length,252-u/max*86,Math.max(1,330/v.length),u/max*86,teal))
   key(528,265,163,'Acquire',i===3?'START':'AUTO');key(704,265,163,'Stop','STOP')
  }else if(i===2){
   txt('PMT supply',602,155);txt('Scaler',803,155)
   rect(521,181,165,65,ink);txt(connected('feed0')?Math.round(p.kv*1000)+' V':'OFF',605,213,33,'#ff805a')
   txt(value,800,214,39)
   key(525,260,73,'−','step:kv:-1');key(610,260,73,'+','step:kv:1');key(728,260,145,'Gate','START',teal)
  }else if(i===3){
   for(let [j,k] of ['HV','PRE','AMP','SCA','Count'].entries()){
    let x=511+j*78
    rect(x,143,72,142,j%2?blue:ink);txt(k,x+36,168,18,white)
    txt(!p.power||!connected('feed0')?'OFF':[Math.round(p.kv*1000)+' V','Charge',p.amplification+'×',p.blv,value][j],x+36,212,16,white)
    key(x+3,239,66,['Bias','Pulse','Gain','BLV','Start'][j],['tune:kv','signal','tune:amplification','tune:blv','START'][j],teal)
    if(j>0&&j<4&&connected(['in','shape','disc','logic'][j])){
     const left=x+50
     a.beginPath();a.moveTo(left,278);a.bezierCurveTo(left,311,x+100,311,x+100,278);a.strokeStyle=j===2?'#d57127':blue;a.lineWidth=5;a.stroke()
    }
   }
  }else if(i===4){
   txt(connected('feed1')?p.probe+'  /  '+p.compare:'Scope off',701,136)
   rect(520,157,365,100,ink,'signal')
   a.save();a.beginPath();a.rect(520,157,365,100);a.clip()
   if(connected('feed1'))scope(p).g.series.slice(0,2).forEach(({points},j)=>{
    a.beginPath();a.strokeStyle=j?'#35f0db':gold
    points.forEach(([x,y])=>a.lineTo(520+(x/p.time+1)*36,208-y/p.scale*16));a.stroke()
   })
   a.restore()
   key(533,267,154,'Patch','patch');key(716,267,154,'Scope','signal')
  }else{
   txt(i===5?'Dead time  ·  '+p.position:'Efficiency  ·  '+p.iso,705,153)
   rect(524,178,356,64,'#c9d5cb');txt(value+' / '+p.gate+' s',700,210,35)
   key(524,260,159,'Gate','START',teal);key(699,260,181,i===5?'Events':'Scan distance',i===5?'signal':'distanceScan')
  }
  if(cue){
   const {id,value,patch}=cue
   const k=({bias:'inspect:bias',run:i===1?'AUTO':'START',views1:'inside',views2:'signal',
    kv:i===2?'step:kv:-1':'tune:kv',blv:'tune:blv',train:'train',period:'tune:period',
    distance:i===5?'sr:2':'Source',angle:'sr:2',position:value==='Sr 2'?'sr:2':'sr:1',
    iso:i===6?'swap':'Source',source:'Source'})[id]
   target=k&&boxes.find(b=>b.k===k)
   if(patch&&i===4)target={x:56+78*patch+43,y:286,w:64,h:32}
   if(patch&&i===3){
    rect(712,274,11,11,blue);rect(762,274,11,11,blue)
    target={x:705,y:270,w:73,h:39}
   }
   if(!target&&['distance','source','iso'].includes(id)){
    const x=cx-50-6*p.distance
    rect(x-27,cy-15,54,30,grey);txt(id==='distance'?'Empty':id==='iso'?value:p.iso,x,cy,14)
    target={x:x-27,y:cy-15,w:54,h:30}
   }
   if(id==='gate'){
    key(580,318,111,p.gate+' s','tune:gate')
    target=boxes.at(-1)
   }
   if(target){
    const {x,y,w,h}=target
    // On a phone show the relevant half of the existing schematic at readable scale.
    const side=x+w/2<480?'left':'right'
    if(canvas.dataset.side!==side)canvas.dataset.side=side
    a.save();a.lineJoin='round'
    if(patch&&progress>0){
     const left=i===3?717:56+78*patch+55,top=i===3?278:300
     const right=left+(i===3?50:40),bottom=top+25*(1-progress)
     a.beginPath();a.moveTo(left,top);a.bezierCurveTo(left,top+25,right,bottom+25,right,bottom)
     a.strokeStyle=patch===1?blue:'#ce721e';a.lineWidth=5;a.stroke()
     rect(right-5,bottom-6,10,12,ink)
    }else if(progress>0){
     rect(x,y,w,h,'rgba(255,186,64,'+(.38*Math.sin(progress*Math.PI))+')')
    }
    for(const [line,color] of [[9,white],[5,'#ed9200']]){
     a.lineWidth=line;a.strokeStyle=color;a.strokeRect(x-5,y-5,w+10,h+10)
    }
    a.restore()
   }
  }
 }
 const coords=e=>{
  const b=canvas.getBoundingClientRect()
  return [(e.clientX-b.left)*960/b.width,(e.clientY-b.top)*420/b.height]
 }
 canvas.onpointerdown=e=>{
  if(host.dataset.inspect)return
  skipClick=false
  if(e.isPrimary===false||e.button!==0||!onMove?.()||mode!=='Bench')return
  const [x,y]=coords(e)
  const hit=boxes.findLast(t=>['Source','Sr 1','Sr 2'].includes(t.k)&&x>=t.x&&x<t.x+t.w&&y>=t.y&&y<t.y+t.h)
  if(!hit)return
  drag={id:e.pointerId,x,y,side:hit.k==='Sr 1'?-1:1,dx:hit.x+30-x,dy:hit.y+16-y}
  canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return
  const [x,y]=coords(e)
  if(Math.hypot(x-drag.x,y-drag.y)<4&&!skipClick)return
  const upright=i===6&&p.mount==='Upright',scale=i===4?.65:6
  const dx=Math.max(1/scale,(upright?y+drag.dy-185:(i===4?161:220)-x-drag.dx)/scale)
  const dy=(upright?x+drag.dx-245:y+drag.dy-(i===4?133:216))/scale
  drag.value={distance:Math.hypot(dx,dy)-(i===4?40:50)/scale,angle:drag.side*Math.atan2(dy,dx)*180/Math.PI}
  skipClick=true;onMove(drag.value,false)
 }
 canvas.onpointerup=e=>{if(e.pointerId!==drag?.id)return;const d=drag;drag=null;if(d.value)onMove(d.value,true)}
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===drag?.id){drag=null;skipClick=true;onMove(null,false,true)}}
 canvas.onclick=e=>{
  if(host.dataset.inspect)return
  if(skipClick){skipClick=false;return}
  const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*960/b.width,y=(e.clientY-b.top)*420/b.height
  if(target&&Math.abs(x-target.x-target.w/2)<target.w/2+13&&Math.abs(y-target.y-target.h/2)<target.h/2+13)return click('operateCourse')
  const hit=boxes.findLast(q=>x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h)
  if(hit)click(hit.k)
 }
 function pick(e){
  const [x,y]=coords(e)
  const hit=boxes.findLast(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h)
  const part=(id,detail)=>({key:'inspect:'+id,detail})
  const inside=(u,v,w,h)=>x>=u&&x<=u+w&&y>=v&&y<=v+h
  if(mode==='Cutaway')return hit?{key:hit.k}:inside(85,139,790,150)?{key:[1,5,6].includes(i)?'Cathode':'PMT housing'}:null
  if(hit&&!['inside','patch','signal'].includes(hit.k)){
   if(hit.k.startsWith('sr:'))return part('holder')
   return {key:hit.k}
  }
  for(const [path,id] of paths){
   a.save();a.lineWidth=15;const match=a.isPointInStroke(path,x,y);a.restore()
   if(match)return part(id)
  }
  if(hit?.k==='inside'){
   if([1,5,6].includes(i))return part('tube')
   return part(x<(i===4?224:301)?'crystal':x<(i===4?310:406)?'pmt':'socket')
  }
  if(i===4){
   const top=p.train==='Periodic'?110:194
   if(inside(47,top-7,407,234-(top-110))){
    for(let j=0;j<4;j++)if(inside(98+j*78,287,66,37))return {key:'wire:'+j}
    const j=Math.floor((x-56)/78)
    return part(['psu','pre','amp','window','count'][j]||'rack')
   }
   if(hit?.k==='patch')return part('rack')
   if(inside(490,107,424,223))return part('scope')
   if(p.train!=='Periodic'&&inside(177,151,160,39))return part('stand')
   if(p.train!=='Periodic'&&inside(333,149,123,34))return part('scale')
   return null
  }
  if(inside(490,107,424,223)){
   if(i===1)return part('logger')
   if(i===2)return part(x<700?'hv':'count')
   if(i===3){
    if(p.mode==='MCA')return part(y<160?'mca':'software')
    for(let j=1;j<=3;j++)if(inside(553+j*78,274,68,37))return part(['','shape','disc','logic'][j])
    return part(['hv','pre','amp','window','count'][Math.floor((x-511)/78)]||'rack')
   }
   return part('count')
  }
  if(i===2&&inside(560,346,285,46))return part(x<663?'pre':x<733?'amp':'window')
  if(i===5&&Math.hypot(x-220,y-216)<154)return part('scale')
  if(i===1&&inside(39,95,417,262))return part(y>325?'stand':'scale')
  if(i===6&&p.mount==='Upright'&&inside(55,98,382,273))return part('stand')
  if(inside(38,280,424,24)||inside(110,305,180,30)||inside(450,335,128,36))return part('scale')
  if(inside(230,225,173,64))return part('clamp')
  return null
 }
 function route(){
  const pt=(x,y)=>[x/960,y/420],up=i===6&&p.mount==='Upright'
  const [cx,cy]=i===4?[161,133]:up?[245,185]:[220,216]
  const sides=i===5?(p.position==='Both'?[-1,1]:[p.position==='Sr 1'?-1:1]):[1]
  const sources=sides.map(side=>{
   const a=side*p.angle*Math.PI/180,d=i===4?40+.65*p.distance:50+6*p.distance
   return pt(cx+d*(up?Math.sin(a):-Math.cos(a)),cy+d*(up?Math.cos(a):Math.sin(a)))
  })
  const tail=i===4?[1,2,3,4].map(j=>pt(92+78*j,189)):i===3&&p.mode==='SCA'?[1,2,3,4].map(j=>pt(547+78*j,282)):i===2?[pt(483,260),pt(701,260)]:[pt(499,233)]
  return {sources,face:pt(cx,cy),rear:up?pt(cx,73):pt(425,cy),tail,pulser:pt(92,188),scope:pt(701,172)}
 }
 return {pick,route,guide(s){
  if(!cue&&!s)return false
  cue=s;progress=0;draw()
  canvas.tabIndex=target?0:-1
  canvas.setAttribute('aria-label',s?s.title+'. Press Enter to operate the gold outline.':'Interactive 2D apparatus. Keyboard controls are under Instrument controls.')
  return !!target
 },animateStep(t,q){progress=t;if(q)p=q;draw()},dragging:()=>!!drag,phase(t){phase=t;draw()},set(j,q,m){i=j;p=q;mode=m;draw()},feed(v){flashes=v.flashes||[];p=v.q;n=v.n;elapsed=v.elapsed||0;records=v.records;draw()},reposition(q){p=q;draw()},frame(){},zoom(){}}
}
