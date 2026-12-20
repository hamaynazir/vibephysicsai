// Orthographic solid model and orthogonal elevations share vertex data.
// Dimensions are illustrative. All faces use the same camera and depth order.
export function model(item){
 const ink='#203954',steel='#b5c8d7',blue='#2366bd',mint='#1aafaa',gold='#ffa936',snow='#f0f6fd',out=[]
 const box=(x,y,z,w,h,d,c=steel,tilt=0)=>{
 const p=[];for(let i=0;i<8;i++){let u=(i&1?.5:-.5)*w,v=(i&2?.5:-.5)*h;p.push([x+u*Math.cos(tilt)-v*Math.sin(tilt),y+v*Math.cos(tilt)+u*Math.sin(tilt),z+(i&4?.5:-.5)*d])}
 for(const q of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])out.push([c,q.map(k=>p[k])])
 }
 const cyl=(x,y,z,r,l,c,axis='z')=>{
 let face=s=>Array.from({length:32},(_,j)=>{let a=j*Math.PI/16,u=r*Math.cos(a),v=r*Math.sin(a);return axis==='x'?[x+s*l/2,y+u,z+v]:[x+u,y+v,z+s*l/2]})
 const a=face(-1),b=face(1);out.push([c,a],[c,b]);a.forEach((v,j)=>out.push([c,[v,a[(j+1)%32],b[(j+1)%32],b[j]]]))
 }
 const wire=(x,y,X,Y,r,c)=>box((x+X)/2,(y+Y)/2,0,Math.hypot(X-x,Y-y)+.025,r,r,c,Math.atan2(Y-y,X-x))
 const {shape:s,id}=item
 if(['signal','power','data','bias'].includes(s)){
 const color={signal:blue,bias:'#df5536',data:mint,power:ink}[s]
 for(let j=0;j<28;j++){let f=t=>[1.15*Math.cos(t),.53-.96*Math.sin(t)];wire(...f(j*Math.PI/28),...f((j+1)*Math.PI/28),.086,color)}
 for(let d of [-1,1]){
 box(d*1.31,.53,0,.34,.22,.24,ink)
 if(s==='data'||s==='power'){box(d*1.57,.53,0,.26,.29,.35,steel);box(d*1.71,.53,0,.04,.16,.23,ink)}
 else{cyl(d*1.55,.53,0,.18,.26,steel,'x');for(let k=0;k<4;k++)cyl(d*(1.48+k*.045),.53,0,.185,.012,ink,'x');cyl(d*1.73,.53,0,.055,.12,gold,'x')}
 }
 }else if(['pmt','tube','crystal','cap','baseplug','rod'].includes(s)){
 let h=s==='rod'?.105:s==='tube'?.31:.59,l=s==='rod'?3.35:s==='cap'?.55:s==='baseplug'?.72:s==='crystal'?1.48:2.65
 cyl(0,0,0,h,l,s==='crystal'?mint:s==='pmt'||s==='cap'?ink:steel,'x')
 if(s!=='rod'){
 for(let d of [-1,1])cyl(d*l*.47,0,0,h*1.06,.082,blue,'x')
 cyl(-l*.5-.02,0,0,h*.89,.04,s==='tube'?gold:snow,'x')
 if(s==='pmt')for(let j=-4;j<=4;j++)box(j*.235,j%2?.16:-.16,.604,.15,.32,.045,gold,j%2?-.48:.48)
 if(s==='baseplug'||s==='pmt')for(let d of [-1,1])cyl(l*.5+.12,d*.22,0,.12,.25,d>0?gold:steel,'x')
 }
 }else if(s==='watch'){
 cyl(0,0,0,.83,.36,ink);cyl(0,0,.195,.72,.07,steel);box(0,.85,0,.28,.22,.19,blue);box(0,0,.25,1.1,.47,.08,ink);for(let j=-2;j<=2;j++)box(j*.19,0,.31,.123,.26,.04,mint)
 }else if(s==='forceps'){for(let d of [-1,1]){wire(-1.6,0,1.15,d*.34,.12,steel);wire(1.15,d*.34,1.57,d*.24,.095,steel);for(let k=0;k<7;k++)box(-.71+k*.09,d*(.11+k*.011),.07,.036,.119,.039,ink)}}
 else if(s==='rule'||s==='base'||s==='paper'){
 const paper=s==='paper',base=s==='base';box(0,0,0,3.28,paper||base?1.65:.48,base?.22:.055,paper?snow:steel)
 if(!base)for(let j=-20;j<=20;j++)box(j*.078,paper?0:.142,.034,.012,paper?1.55:j%5?.115:.204,.01,paper?'#88b6de':ink)
 if(paper)for(let j=-9;j<=9;j++)box(0,j*.078,.034,3.12,.01,.01,'#88b6de')
 if(base)for(let d of [-1,1])box(0,d*.58,.14,3.21,.084,.08,ink)
 }else if(s==='case'||s==='source'){
 if(s==='case'){box(0,-.39,0,2.7,.52,1.2,ink);box(0,.44,-.55,2.7,1.1,.13,blue);for(let d of [-1,1])box(d*.65,-.08,0,.91,.12,.91,steel);box(0,-.36,.66,.48,.23,.11,gold)}
 else{cyl(0,0,0,.64,.3,blue);cyl(0,0,.17,.5,.12,gold);cyl(0,0,.25,.22,.06,steel)}
 }else if(s==='holder'||s==='jack'){
 box(0,-.77,0,1.97,.18,1,ink)
 if(s==='jack'){for(let d of [-1,1])box(0,-.03,d*.31,2.03,.104,.1,steel,d*.68);box(0,.72,0,2.2,.17,1.4,blue)}
 else{box(0,-.08,0,.155,1.24,.18,steel);cyl(0,.44,0,.574,.41,blue);cyl(0,.44,.21,.38,.02,ink);box(.627,.44,0,.32,.12,.18,steel);box(.819,.44,0,.106,.42,.23,ink)}
 }else if(s==='rack'){box(0,0,0,3,1.75,1.31,ink);for(let j=-2;j<=2;j++){box(j*.54,0,.689,.492,1.5,.105,steel);box(j*.54,.57,.76,.434,.19,.06,blue);cyl(j*.54,-.48,.78,.095,.13,ink)}}
 else if(['supply','counter','module','scope','pc','pulser'].includes(s)){
 const screen=s==='scope'||s==='pc',panel=s==='module',w=panel?1.32:2.79,h=panel?1.95:1.41
 box(0,0,0,w,h,screen?.7:1.21,blue);let z=screen?.39:.64
 box(0,0,z,w-.08,h-.09,.092,snow);box(panel?0:-.32,.16,z+.061,panel?1:1.72,screen?.86:.48,.083,ink)
 if(screen||s==='pulser')for(let j=-16;j<16;j++){let u=j/20;box(u-.32,.135+(screen?.35:.15)*Math.exp(-u*u*13),z+.12,.055,.045,.035,mint)}
 else for(let j=-2;j<=2;j++)box((panel?0:-.32)+j*.15,.16,z+.119,.093,.245,.022,s==='supply'?'#ff7141':mint)
 for(let j of [-1,1])cyl(panel?j*.292:1,j*(panel?0:.287)+(panel?-.51:0),z+.12,panel?.115:.187,.186,j===1?ink:blue)
 if(!screen&&!panel)for(let j=0;j<3;j++)cyl(-.93+j*.35,-.403,z+.094,.091,.112,j===0?gold:ink)
 if(panel)box(0,.72,z+.063,1.09,.179,.049,blue)
 if(screen){box(0,-.812,0,.297,.29,.21,ink);box(0,-.957,0,1.82,.092,.89,ink)}
 }else throw Error('Missing solid '+s)
 return out
}
export function drawPart(canvas,item,yaw,tilt,zoom=1){
 const a=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 a.clearRect(0,0,w,h)
 const project=([x,y,z])=>{let u=x*Math.cos(yaw)+z*Math.sin(yaw),v=z*Math.cos(yaw)-x*Math.sin(yaw)
 return [u,y*Math.cos(tilt)-v*Math.sin(tilt),y*Math.sin(tilt)+v*Math.cos(tilt)]}
 const faces=model(item).map(([c,f])=>{let pts=f.map(project);return [c,pts,pts.reduce((s,v)=>s+v[2],0)/pts.length]}).sort((a,b)=>a[2]-b[2])
 let scale=Math.min(w/4.35,h/2.95)*zoom
 for(let [color,pts] of faces){
 let [x,y]=pts[0],u=pts[1][0]-x,v=pts[1][1]-y
 let light=Math.min(.28,Math.abs(u*(pts[2][1]-y)-v*(pts[2][0]-x))*.12)
 a.beginPath();for(let [X,Y] of pts)a.lineTo(w/2+X*scale,h/2-Y*scale);a.closePath()
 a.fillStyle=color;a.fill();a.fillStyle='rgba(255,255,255,'+light+')';a.fill();a.strokeStyle='#0b284523';a.lineWidth=1;a.stroke()
 }
}

