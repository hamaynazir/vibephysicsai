import {scope} from './analysis.js'
// Canvas-only schematic. All controls remain available in the instrument strip.
export function fallback(host,click,onMove){
 const canvas=document.createElement('canvas'),a=canvas.getContext('2d')
 canvas.width=960;canvas.height=420;host.prepend(canvas)
 let i,p,n,records=[],mode,boxes=[],drag=null,skipClick=false
 const ink='#173359',blue='#255db5',teal='#008e91',gold='#ffac3a',grey='#a7b9ce',white='#fff'
 const rect=(x,y,w,h,c,k)=>{a.fillStyle=c;a.fillRect(x,y,w,h);if(k)boxes.push({x,y,w,h,k})}
 const txt=(s,x,y,size=20,c=ink)=>{a.font='bold '+size+'px Arial';a.textBaseline='middle';a.textAlign='center';a.fillStyle=c;a.fillText(s,x,y)}
 function key(x,y,w,s,k,c=blue){rect(x,y,w,38,c,k);txt(s,x+w/2,y+19,18,white)}
 function draw(){
  if(!i)return
  a.clearRect(0,0,960,420);boxes=[]
  const gm=[1,5,6].includes(i)
  const bg=a.createLinearGradient(0,76,0,360)
  bg.addColorStop(0,'#f9fcff');bg.addColorStop(1,'#d6e3f3')
  rect(0,0,960,420,bg)
  txt('2D   /   '+(mode==='Bench'?'Top view':'Internal view'),152,76,16,'#426789')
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
   return
  }
  const label=['','Digital GM sensor','NaI(Tl) + PMT','NaI(Tl) + PMT','NaI(Tl) + PMT','GM tube B','GM tube B'][i]
  if(i===1||i===5){
   a.strokeStyle='#a2bade'
   for(let radius=30;radius<=130;radius+=25){a.beginPath();a.arc(220,210,radius,0,2*Math.PI);a.stroke()}
  }
  if(i===6)for(let j=0;j<28;j++)rect(58+j*6,287,2,j%5?10:18,ink)
  const metal=a.createLinearGradient(0,gm?191:178,0,gm?229:242)
  ;['#6d8091','#e9eff3','#b1c0d3','#536580','#9aacc3'].forEach((v,k)=>metal.addColorStop(k/4,v))
  rect(220,gm?191:178,210,gm?38:64,metal,'inside')
  for(let x of [220,231,356,376])rect(x,gm?190:177,4,gm?40:66,ink)
  rect(212,gm?195:184,8,gm?30:52,'#bc9b6a','inside')
  for(let j=0;j<(gm?1:2);j++){
   a.strokeStyle=j?'#b34134':ink;a.lineWidth=5;a.beginPath();a.moveTo(440,200+j*20)
   a.bezierCurveTo(513,200+j*20,425,340+j*16,515,300+j*16);a.stroke()
  }
  rect(385,176,65,68,blue,'inside')
  rect(391,181,53,57,'#0c3874','inside')
  for(let j=0;j<4;j++)rect(397+j*11,189,5,42,'#6894c4')
  txt(label,350,148)
  const sources=i===5?['Sr 1','Sr 2'].filter(s=>p.position===s||p.position==='Both'):p.source==='Source on'&&!(i===4&&p.train==='Periodic')?[i===1?'β':p.iso]:[]
  for(let s of sources){
   let t=p.angle*Math.PI/180*(s==='Sr 1'?-1:1),d=50+6*p.distance
   let x=220-d*Math.cos(t),y=210+d*Math.sin(t)
   a.beginPath();a.moveTo(x,y);a.lineTo(212,gm?195:184);a.lineTo(212,gm?225:236);a.closePath()
   a.fillStyle='#1972ef28';a.fill()
   a.beginPath();a.moveTo(x,y);a.lineTo(215,210);a.strokeStyle=blue;a.lineWidth=2;a.setLineDash([4,4]);a.stroke();a.setLineDash([])
   rect(x-35,y-17,70,34,s==='Na-22'?'#794abc':teal,i===5?s:'Source');txt(s,x,y,17,white)
  }
  txt(p.distance+' cm   ·   '+p.angle+'°',330,313)
  if(sources.length)txt('Drag the source to adjust geometry',257,349,16,'#456182')
  rect(493,113,424,223,'#a0b3ca')
  rect(490,107,424,223,ink)
  rect(501,118,402,200,'#eef4fc')
  let value=n??'—'
  if(i===1||i===3&&p.mode==='MCA'){
   txt((i===1?'Gate history':p.iso+' MCA')+'   ·   '+value+' counts',702,141)
   const v=records.map(x=>x.row).filter(x=>i===1||x[0]===p.iso&&x[2]===(p.source==='Source on'?'gross':'background')).map(x=>x.at(-1)).slice(-256)
   const max=Math.max(...v,1)
   v.forEach((u,j)=>rect(518+j*364/v.length,252-u/max*86,Math.max(1,330/v.length),u/max*86,teal))
   key(528,265,163,'Acquire','AUTO');key(704,265,163,'Stop','STOP')
  }else if(i===2){
   txt('PMT supply',602,155);txt('Scaler',803,155)
   rect(521,181,165,65,ink);txt(Math.round(p.kv*1000)+' V',605,213,33,'#ff805a')
   txt(value,800,214,39)
   key(525,260,73,'−','step:kv:-1');key(610,260,73,'+','step:kv:1');key(728,260,145,'Gate','START',teal)
  }else if(i===3){
   for(let [j,k] of ['HV','PRE','AMP','SCA','Count'].entries()){
    let x=511+j*78
    rect(x,143,72,142,j%2?blue:ink);txt(k,x+36,168,18,white)
    txt([Math.round(p.kv*1000)+' V','Charge',p.amplification+'×',p.blv,value][j],x+36,212,16,white)
    key(x+3,239,66,['Bias','Pulse','Gain','BLV','Start'][j],['tune:kv','signal','tune:amplification','tune:blv','START'][j],teal)
    if(j>0&&j<4){
     const left=x+50
     a.beginPath();a.moveTo(left,278);a.bezierCurveTo(left,311,x+100,311,x+100,278);a.strokeStyle=j===2?'#d57127':blue;a.lineWidth=5;a.stroke()
    }
   }
  }else if(i===4){
   txt(p.probe+'  /  '+p.compare,701,136)
   rect(520,157,365,100,ink,'signal')
   a.save();a.beginPath();a.rect(520,157,365,100);a.clip()
   scope(p).g.series.slice(0,2).forEach(({points},j)=>{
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
 }
 const coords=e=>{
  const b=canvas.getBoundingClientRect()
  return [(e.clientX-b.left)*960/b.width,(e.clientY-b.top)*420/b.height]
 }
 canvas.onpointerdown=e=>{
  skipClick=false
  if(!onMove?.()||mode!=='Bench')return
  const [x,y]=coords(e)
  const hit=boxes.findLast(t=>['Source','Sr 1','Sr 2'].includes(t.k)&&x>=t.x&&x<t.x+t.w&&y>=t.y&&y<t.y+t.h)
  if(!hit)return
  drag={x,y,side:hit.k==='Sr 1'?-1:1,dx:hit.x+35-x,dy:hit.y+17-y}
  canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
  if(!drag)return
  const [x,y]=coords(e)
  if(Math.hypot(x-drag.x,y-drag.y)<4&&!skipClick)return
  const dx=Math.max(1,220-x-drag.dx),dy=y+drag.dy-210
  drag.value={distance:(Math.hypot(dx,dy)-50)/6,angle:drag.side*Math.atan2(dy,dx)*180/Math.PI}
  skipClick=true;onMove(drag.value,false)
 }
 canvas.onpointerup=canvas.onpointercancel=()=>{if(drag?.value)onMove(drag.value,true);drag=null}
 canvas.onclick=e=>{
  if(skipClick){skipClick=false;return}
  const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*960/b.width,y=(e.clientY-b.top)*420/b.height
  const hit=boxes.findLast(q=>x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h)
  if(hit)click(hit.k)
 }
 return {set(j,q,m){i=j;p=q;mode=m;draw()},feed(v){p=v.q;n=v.n;records=v.records;draw()},reposition(q){p=q;draw()},frame(){},zoom(){}}
}
