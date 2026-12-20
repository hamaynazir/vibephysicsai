import {voltage,signal,spectrum,pulseScale,aperture} from './physics.js'
// Progressive reveal. Reuse real event records where available. Never reconstruct an imported timestamp.
export function timeline(c,i,p,r,practical){
 const g=c.getContext('2d'),blue='#1859cb',green='#008575',amber='#bb4a08',ink='#203651'
 const line=(x,y,u,v,col,w=2)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 const label=(t,x,y,col=ink)=>{g.fillStyle=col;g.font='bold 20px system-ui';g.fillText(t,x,y)}
 const dot=(x,y,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,5,0,7);g.fill()}
 let data=[],cap=''
 if(i===2)for(let j=0;j<=240;j++){let a=voltage(.6+j/480,p.threshold,p.amp);data.push([a.signal,a.noise])}
 if(i===3)for(let j=0;j<=255;j++)data.push([spectrum(p.iso,j/64,1/64,p.res,pulseScale(p)).signal])
 if(i===4){const a=signal(p);for(let j=0;j<=300;j++){let q=a.pulse(j*.03*p.shape);data.push([q[1],q[2],q[4]])}}
 const maxima=data.length?data[0].map((_,j)=>Math.max(.0001,...data.map(q=>q[j]))):[]
 const events=(i===5?r.findLast(x=>x.row[0]===p.position):r.at(-1))?.events?.slice(0,40)||[]
 const duration=events.at(-1)?.[0]||1
 return (k,t)=>{
 g.clearRect(0,0,720,215)
 line(30,167,690,167,'#b1c8e0')
 if(i===1||i===5){
 cap=events.length?'Recorded arrivals · first '+events.length:'No timed events here · run a gate'
 if(i===5&&practical){cap='Compare the four source configurations'}
 else for(let [s,ok] of events){
 const x=30+s/duration*655
 if(s>t*duration)break
 if(i===5&&ok&&k>0){g.fillStyle='#ffe3c4';g.fillRect(x,55,Math.min(690-x,p.tau/1e6/duration*655),110)}
 line(x,164,x,ok?79:134,ok?green:amber);dot(x,ok?79:134,ok?green:amber)
 }
 label(i===1?'One tick per detection':practical?'Use your measured rates':'Tall = accepted · short = lost',30,200,green)
 if(events.length&&!practical)label((duration*1000).toFixed(1)+' ms',528,200)
 }else if(i===6){
 cap='Window projection · schematic side view'
 const a=p.angle*Math.PI/180,d=292,x=385-d*Math.cos(a),y=109-d*.215*Math.sin(a),h=Math.min(73,60*p.radius/p.distance)
 line(385,109-h,385,109+h,green,9)
 dot(x,y,amber)
 for(let j=-2;j<=2;j++){let dy=109+h*j/2;line(x,y,385,dy,'#a0c7fb');dot(x+(385-x)*t,y+(dy-y)*t,blue)}
 label('Source',x-32,y+33);label('Aperture',404,81,green)
 label(practical?'Compare distances':(100*aperture(p.distance,p.radius,p.angle)).toFixed(3)+'% of 4π',404,119)
 label('Geometry only · selected distance and angle',30,200)
 }else{
 cap=i===2?'Accepted signal and background · cps':i===3?'Predicted pulse heights · relative intensity':'One pulse · normalized by stage'
 const chart=(j,col,max=maxima[j])=>{for(let n=1;n<data.length&&n<=t*(data.length-1);n++){const dx=650/(data.length-1);line(30+(n-1)*dx,165-110*data[n-1][j]/max,30+n*dx,165-110*data[n][j]/max,col,3)}}
 if(i===2){chart(0,blue,750);chart(1,amber,750);const x=30+(p.kv-.6)*1300;line(x,49,x,165,green);label('600 V',30,200);label('Signal',161,200,blue);label('Noise',276,200,amber);label('1100 V',594,200)}
 if(i===3){chart(0,blue);if(p.mode==='SCA'){const x=30+650*p.blv/4;line(x,54,x,166,amber,2);line(x+650*p.window/4,54,x+650*p.window/4,166,amber,2)}label('0 V',30,200);label(p.mode==='SCA'?'Selected window':'256 simultaneous bins',235,200,amber);label('4 V',641,200)}
 if(i===4){[blue,green,amber].forEach((col,j)=>{if(j<=k)chart(j,col);label(['Preamp','Unipolar','Logic'][j],30+j*157,200,col)});label((9*p.shape).toFixed(1)+' µs',584,200)}
 }
 label(cap,30,32)
 }
}
