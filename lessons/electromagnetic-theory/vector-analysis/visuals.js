import {evaluate,vectorField,gradient,potential,spherical,cylindrical,add,scale,norm} from './math.js?v=editorial-3';
export const moving=new Set(['addition','components','direction','position','gradient','divergence','curl','gradient-theorem','gauss','stokes','spherical','cylindrical','classification']);
const fmt=n=>Number(n.toPrecision(4)).toString();
export function draw(canvas,id,s,t){
 const W=760,H=440,pixel=Math.min(devicePixelRatio||1,2),g=canvas.getContext('2d');if(canvas.width!==Math.round(W*pixel)||canvas.height!==Math.round(H*pixel)){
  canvas.width=Math.round(W*pixel);canvas.height=Math.round(H*pixel);
 }
 g.setTransform(pixel,0,0,pixel,0,0);const dark=document.documentElement.dataset.theme==='dark',bg=dark?'#0a1730':'#f3f7ff',ink=dark?'#e3edf3':'#253a45',muted=dark?'#a9bdca':'#506580',teal=dark?'#67dbd3':'#007772',purple=dark?'#c0a1ef':'#7147c9',gold=dark?'#f1cc78':'#a95a00',red=dark?'#ef9d9c':'#c95c68';g.fillStyle=bg;g.fillRect(0,0,W,H);
 canvas.handles=[];const boxes=[];
 const text=(v,x,y,size=16,c=ink)=>{
  if(s.hideLabels)return;g.fillStyle=c;
  g.font=`500 ${Math.max(size,20)}px "Source Sans 3", sans-serif`;
  const width=g.measureText(v).width;
  const left=Math.max(8,Math.min(x,W-width-8));
  let baseline=y;
  for(const dy of [0,-22,22,-44,44,-66,66]){
   const row=y+dy;
   if(row<18||row>436)continue;
   if(!boxes.some(b=>left<b.right+4&&left+width>b.left-4&&Math.abs(row-b.row)<21)){
    baseline=row;break;
   }
  }
  boxes.push({left,right:left+width,row:baseline});
  g.fillText(v,left,baseline);
 };
 const line=(x,y,u,v,c=muted,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();};
 const dot=(x,y,c=purple,r=5)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();};
 const arrow=(x,y,u,v,c=teal,label='')=>{line(x,y,u,v,c,2);const a=Math.atan2(v-y,u-x),len=Math.hypot(v-y,u-x);if(len>3){
  const size=Math.min(12,len*.55);
  g.fillStyle=c;g.beginPath();g.moveTo(u,v);
  for(const b of [a-.42,a+.42])g.lineTo(u-size*Math.cos(b),v-size*Math.sin(b));
  g.fill();
 }if(label)text(label,u+7,v-6,16,c);};
 g.fillStyle=dark?'#315074':'#ccdaef';
 if(!s.hideGrid)for(let x=20;x<W;x+=24)for(let y=20;y<H;y+=24)g.fillRect(x,y,1.6,1.6);
 const r=evaluate(id,s),yaw=(s.viewYaw??-30)*Math.PI/180,pitch=(s.viewPitch??30)*Math.PI/180;
 let max=3;if(r.A)max=Math.max(max,norm(r.A),['addition','dot','cross'].includes(id)?norm(r.B):0,['addition','cross'].includes(id)?norm(r.sum):0,id==='cross'?norm(r.cross||[]):0,id==='addition'?norm(r.scaled||[]):0);if(r.point)max=Math.max(max,norm(r.point)+1.2);if(r.P)max=Math.max(max,norm(r.P),norm(r.Q),Math.abs(s.origin));if(r.displacement && id==='elements')max=Math.max(max,7*norm(r.displacement));
 if(r.lengths)max=Math.max(max,7*norm(r.lengths));
 if(id==='coordinates')max=Math.max(max,r.r);
 if(id==='cube')max=2.2;
 if(id==='cross')max=Math.max(max,norm([s.cx??0,s.cy??0,s.cz??1]));
 const k=168*(s.zoom??1)/max;
 const center=['overview','components','vectors'].includes(id)?414:380;
 const project=p=>[center+k*(Math.cos(yaw)*p[0]+Math.sin(yaw)*p[1]),212-k*(-Math.sin(yaw)*Math.sin(pitch)*p[0]+Math.cos(yaw)*Math.sin(pitch)*p[1]+Math.cos(pitch)*p[2])];
 const arr3=(p,q,c,label)=>{if(Math.hypot(...p.map((v,i)=>v-q[i]))<1e-10)return;const a=project(p),b=project(q);arrow(...a,...b,c,label);};
 const axes=(labels=['x','y','z'])=>{for(const [i,[v,c]] of [[[2.5,0,0],red],[[0,2.5,0],teal],[[0,0,2.5],gold]].entries())arr3([0,0,0],v,c,labels[i]);};
 const path=(points,fraction,c=purple)=>{const q=Math.max(0,Math.min(.999999,fraction))*(points.length-1),i=Math.floor(q),p=points[i].map((v,j)=>v+(points[i+1][j]-v)*(q-i));dot(...project(p),c,6);};
 const fieldAxes=()=>{line(160,222,600,222,muted,1);line(380,391,380,50,muted,1);text('x',610,226);text('y',390,45);};
 const xy=(x,y)=>[380+x*46,222-y*46];
 const field=(func)=>{fieldAxes();for(let x=-3;x<=3;x+=.75)for(let y=-2.25;y<=2.25;y+=.75){const v=func(x,y),length=Math.hypot(v[0],v[1]);if(length<1e-8){dot(...xy(x,y),muted,1);continue;}const d=.38*Math.tanh(length/2),e=xy(x+d*v[0]/length,y+d*v[1]/length);arrow(...xy(x,y),...e,teal);}};
 const handle=(keys,initial,c)=>{
  const [x,y]=project(initial);
  canvas.handles.push({keys,initial,k,yaw,pitch,x,y});
  dot(x,y,c+'33',12);dot(x,y,c,7);dot(x,y,bg,3);
 };
 if(r.point||id==='coordinates'){
  const [x,y,z]=r.point||[s.x,s.y,s.z],rho=Math.hypot(x,y);
  g.setLineDash([5,4]);
  for(let i=0;i<80;i++){
   const at=j=>project([rho*Math.cos(j*Math.PI/40),rho*Math.sin(j*Math.PI/40),z]);
   line(...at(i),...at(i+1),purple+'99',1.5);
  }
  line(...project([0,0,z]),...project([x,y,z]),purple,1.4);
  g.setLineDash([]);
 }
 switch(id){
 case 'overview':case 'vectors':case 'components':case 'addition':case 'dot':case 'cross':case 'cube':{
  const A=r.A,B=r.B;
  if(id==='cube'){
   const low=s.diagonal?-1:0;
   for(const x of [low,1])for(const y of [low,1])for(const z of [low,1]){
    const p=[x,y,z];
    p.forEach((v,i)=>{
     if(v!==low)return;
     const q=p.slice();q[i]=1;
     line(...project(p),...project(q),muted,1.3);
    });
   }
   if(s.diagonal)for(const v of [A,B])line(...project(scale(v,-1)),...project([0,0,0]),muted);
  }else axes();
  if(id==='dot' && norm(B)){
   const foot=scale(B,r.dot/norm(B)**2);
   g.setLineDash([6,5]);line(...project(A),...project(foot),gold,2);g.setLineDash([]);
   line(...project([0,0,0]),...project(foot),gold,7);
   dot(...project(foot),gold);
  }
  arr3([0,0,0],A,teal,'A');
  if(['addition','dot','cross','cube'].includes(id))arr3([0,0,0],B,purple,'B');
  if(id==='addition'){g.setLineDash([6,5]);arr3(B,A,ink,'A−B');g.setLineDash([]);arr3(A,add(A,B),purple,'B shifted');arr3([0,0,0],r.sum,gold,'A+B');arr3([0,0,0],r.scaled,red,'αA');path([[0,0,0],A,add(A,B)],t*.2%1);}
  if(['vectors','components','overview'].includes(id)){
   const legs=[[0,0,0],[A[0],0,0],[A[0],A[1],0],A];
   const colors=[red,teal,gold];
   for(let i=0;i<3;i++){
    arr3(legs[i],legs[i+1],colors[i]);
    text('xyz'[i]+' = '+fmt(A[i]),44,74+36*i,23,colors[i]);
   }
   if(id==='components')path(legs,t*.2%1);
  }
  if(id==='cross'){arr3([0,0,0],[s.cx??0,s.cy??0,s.cz??1],red,'C');arr3([0,0,0],r.cross,gold,'A×B');const points=[[0,0,0],A,add(A,B),B].map(project);g.fillStyle=dark?'#34606655':'#bde0da66';g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();text('Parallel vectors have zero cross product.',90,400,15,muted);}
  else if(id==='dot'||id==='cube')text(r.angle===null?'Angle undefined for a zero vector':`Angle between vectors = ${fmt(r.angle)}°`,80,385,21,gold);
  else if(id==='addition')text('Gold = sum    ·    Red = scaled A    ·    Violet = B',125,410,18,muted);
  else text('Length of A = '+fmt(r.magnitude),44,402,23,ink);break;
 }
 case 'direction':case 'position':{
  axes();arr3(r.origin,r.P,teal,'rP');
  if(id==='position'){
   dot(...project(r.origin),red,6);
   if(r.radial){
    arr3(r.origin,add(r.origin,r.radial),gold,'r̂');
    path([r.origin,r.P],t*.2%1);
   }
   text(r.radial?'Gold shows one unit along OP.':'At O the radial direction is undefined.',80,410,18,muted);
   break;
  }
  arr3(r.origin,r.Q,purple,'rQ');arr3(r.P,r.Q,gold,'Δr');dot(...project(r.origin),red,6);text('O',...project(r.origin).map((v,i)=>v+(i?20:5)),15,red);path([r.P,r.Q],t*.2%1);text('Points P and Q fixed · origin changes position, not displacement.',65,408,17,muted);break;
 }
 case 'elements':case 'spherical-elements':case 'cylindrical-elements':{
  axes(id==='spherical-elements'?['er','eθ','eφ']:id==='cylindrical-elements'?['eρ','eφ','ez']:undefined);const lengths=r.lengths||r.displacement,v=lengths.map(x=>x*7),points=[[0,0,0],[v[0],0,0],[v[0],v[1],0],[0,v[1],0],[0,0,v[2]],[v[0],0,v[2]],[v[0],v[1],v[2]],[0,v[1],v[2]]];
  g.beginPath();
  for(const i of [[1,2,6,5],[2,3,7,6],[4,5,6,7]][(s.face??1)-1])g.lineTo(...project(points[i]));
  g.closePath();g.fillStyle=purple+'55';g.fill();g.strokeStyle=purple;g.lineWidth=5;g.stroke();
  for(const [a,b] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]){line(...project(points[a]),...project(points[b]),teal,2);}text('Edge lengths enlarged sevenfold',70,28,18);text('Each face has its own area and outward normal.',55,405,17,muted);if(id!=='elements')text('Local approximation for small coordinate changes',65,430,14,muted);break;
 }
 case 'gradient':{
  // A scalar heatmap and arrows show a z=constant slice of T, not a 3D surface.
  for(let i=0;i<88;i++)for(let j=0;j<64;j++){const x=(i-43.5)/10,y=(31.5-j)/10,val=potential(x,y,s.z,s.a,s.b,s.c),a=.05+.18*(Math.tanh(val/4)+1)/2;g.fillStyle=dark?`rgba(40,220,204,${a})`:`rgba(8,142,146,${a})`;g.fillRect(380+(i-44)*4.6,222+(j-32)*4.6,4.7,4.7);}field((x,y)=>gradient(x,y,s.z,s.a,s.b,s.c));const p=xy(s.x,s.y),gr=r.gradient,heading=s.heading*Math.PI/180;
  const length=Math.hypot(gr[0],gr[1]);
  if(length>0)arrow(...p,...xy(s.x+.6*gr[0]/length,s.y+.6*gr[1]/length),purple);
  const h=s.stepSize??.5;
  const end=xy(s.x+h*Math.cos(heading),s.y+h*Math.sin(heading));
  line(...p,...end,gold,3);dot(...end,gold,7);dot(...end,bg,4);
  const wave=h*(.5-.5*Math.cos(t*1.5));
  dot(...xy(s.x+wave*Math.cos(heading),s.y+wave*Math.sin(heading)),gold,4);
  dot(...p,purple,6);arrow(...p,...xy(s.x+.7*Math.cos(heading),s.y+.7*Math.sin(heading)),gold,'u');text('Temperature at fixed z',65,28,17);text('The arrows show the horizontal part of the gradient.',55,426,16,muted);break;
 }
 case 'divergence':case 'curl':case 'classification':{
  field((x,y)=>vectorField(x,y,0,s.a,s.b,s.c));text('Field in the plane z = 0',65,28,17);for(let i=0;i<8;i++){
   const at=u=>{
    const rad=(.58+i*.09)*Math.exp(s.a*(u-.25)),phase=s.b*u+i*Math.PI/4;
    return xy(rad*Math.cos(phase),rad*Math.sin(phase));
   };
   for(let n=0;n<24;n++)line(...at(n/48),...at((n+1)/48),purple+'99',2);
   dot(...at((t*.24+i/8)% .5),purple,5);
  }
  text('∂Fz/∂z = '+fmt(s.c),550,28,18,purple);
  text(`div F = ${fmt(r.divergence)} · curl F = ${fmt(r.curl[2])} k`,150,420,21,gold);break;
 }
 case 'identities':{
  const bound=Math.max(1,...r.gradDiv.map(Math.abs));
  for(const [row,v] of [r.gradDiv,r.lapV,r.curlCurl].entries()){
   const y=166+row*65;
   line(640,y-21,640,y+21,muted,1);
   v.forEach((n,i)=>{const h=y+(i-1)*13;line(640,h,640+78*n/bound,h,[red,teal,gold][i],8)});
  }
  text('x',605,98,20,red);text('y',640,98,20,teal);text('z',675,98,20,gold);
  text('V = (x²y, xy², z²)',90,98,25,teal);const values=[['grad(div V)',r.gradDiv],['vector Laplacian',r.lapV],['curl(curl V)',r.curlCurl]];values.forEach(([label,v],i)=>{text(label,70,175+i*65,20);text('('+v.map(fmt).join(', ')+')',390,175+i*65,24,[teal,purple,gold][i]);});text('Subtract the second row from the first to get the third.',65,402,18,muted);break;
 }
 case 'gradient-theorem':{
  field((x,y)=>gradient(x,y,0,s.a,s.b,0));const start=r.start,end=r.end,bend=r.bend;line(...xy(start[0],start[1]),...xy(end[0],end[1]),gold,3);line(...xy(start[0],start[1]),...xy(bend[0],bend[1]),purple,2);line(...xy(bend[0],bend[1]),...xy(end[0],end[1]),purple,2);const u=t*.15%1,direct=start.map((v,i)=>v+(end[i]-v)*u);dot(...xy(direct[0],direct[1]),gold,6);const seg=u<.5?[start,bend,u*2]:[bend,end,(u-.5)*2],p=seg[0].map((v,i)=>v+(seg[1][i]-v)*seg[2]);dot(...xy(p[0],p[1]),purple,5);for(const [point,name,color] of [[bend,'Bend',purple],[end,'End',gold],[start,'Start',teal]]){const [px,py]=xy(point[0],point[1]);dot(px,py,color,7);text(name,px+9,py-8,15,color);}text(`Both analytic integrals = ${fmt(r.delta)}`,145,421,22,gold);break;
 }
 case 'gauss':{
  const rr=s.radius*40,cx=380,cy=235;const glow=g.createRadialGradient(cx,cy,0,cx,cy,rr||1);
  glow.addColorStop(0,teal+'09');glow.addColorStop(1,teal+'44');
  dot(cx,cy,glow,rr);g.strokeStyle=teal;g.lineWidth=3;g.beginPath();g.arc(cx,cy,rr,0,2*Math.PI);g.stroke();for(let i=0;i<16;i++){const a=i*Math.PI/8,x=cx+rr*Math.cos(a),y=cy+rr*Math.sin(a);arrow(x,y,x+20*Math.cos(a),y+20*Math.sin(a),purple);}for(let i=0;i<12;i++){
   const angle=i*Math.PI/6,x=Math.cos(angle),y=Math.sin(angle);
   arrow(cx+rr*x,cy-rr*y,cx+rr*x+14*s.a*x,cy-rr*y-14*s.b*y,teal);
  }
  const a=t*.7;dot(cx+rr*Math.cos(a),cy+rr*Math.sin(a),gold,6);text('Sphere cross-section · violet arrows = outward normals',60,76,18);text(`∮ F·dS = ∫ div F dV = ${fmt(r.flux)}`,100,415,23,gold);break;
 }
 case 'stokes':{
  const rr=s.radius*40,cx=380,cy=235;const glow=g.createRadialGradient(cx,cy,0,cx,cy,rr||1);
  glow.addColorStop(0,teal+'09');glow.addColorStop(1,teal+'44');
  dot(cx,cy,glow,rr);g.strokeStyle=teal;g.lineWidth=3;g.beginPath();g.arc(cx,cy,rr,0,2*Math.PI);g.stroke();for(let i=0;i<12;i++){
   const a=i*Math.PI/6,x=cx+rr*Math.cos(a),y=cy-rr*Math.sin(a);
   arrow(x,y,x-11*s.b*Math.sin(a),y-11*s.b*Math.cos(a),teal);
  }
  const phase=s.orientation*t*.7;dot(cx+rr*Math.cos(phase),cy-rr*Math.sin(phase),gold,7);text(s.orientation===1?'Normal +z  ·  Counterclockwise from above':'Normal −z  ·  Clockwise from above',95,72,20);text(s.orientation===1?'⊙':'⊗',cx-13,cy+12,40,purple);text(`Circulation = curl flux = ${fmt(r.flux)}`,120,418,23,gold);break;
 }
 case 'coordinates':{
  axes();const p=[s.x,s.y,s.z];arr3([0,0,0],p,gold,'P');arr3([0,0,0],[s.x,s.y,0],purple,'xy projection');text('r = distance from origin · ρ = distance from z-axis',70,28,18);text(`φ = ${r.phi===null?'undefined':fmt(r.phi)+'°'} · θ = ${r.theta===null?'undefined':fmt(r.theta)+'°'}`,140,411,22,teal);break;
 }
 case 'spherical':case 'cylindrical':{
  axes();arr3([0,0,0],r.point,gold,'Position');const labels=id==='spherical'?['er','eθ','eφ']:['eρ','eφ','ez'];r.basis.forEach((e,i)=>arr3(r.point,add(r.point,scale(e,1.1)),[teal,purple,red][i],labels[i]));dot(...project(r.point),gold,6);const u=t*.15%1,edge=add(r.point,scale(r.basis[0],u));dot(...project(edge),teal,4);text('The three unit vectors form a local basis at P.',50,400,17);text('Rotating the view leaves the components unchanged.',60,428,15,muted);break;
 }
 case 'summary':{
  const w=s.width,base=350,ceiling=Math.max(2,Math.ceil(1/w)),top=base-275/(w*ceiling);
  for(let i=1;i<=2;i++){
   const y=base-275*i/2;
   line(65,y,695,y,muted+'44',1);text(fmt(ceiling*i/2),25,y+6,18,muted);
  }
  line(60,base,700,base,muted);
  line(380,base,380,45,muted);
  const left=380-155*w,right=380+155*w;
  g.beginPath();g.moveTo(left,base);g.lineTo(380,top);g.lineTo(right,base);
  g.fillStyle=teal+'19';g.fill();
  const limit=155*Math.min(w,s.windowSize??.5);
  g.save();g.beginPath();g.rect(380-limit,top,2*limit,base-top);g.clip();
  g.beginPath();g.moveTo(left,base);g.lineTo(380,top);g.lineTo(right,base);g.fillStyle=purple+'77';g.fill();g.restore();
  line(left,base,380,top,teal,4);line(380,top,right,base,teal,4);
  text('p(x)   [m⁻¹]',55,42,21);
  text('Unit area',515,110,24,purple);
  text(fmt(1/w),395,top-8,21,teal);
  text('−'+fmt(w),left-33,383,19);text(fmt(w),right,383,19);
  text('x  [m]',682,380,18);text('Area under the curve = 1',230,423,17,muted);
  break;
 }
 }
 if(r.A&&id!=='cube')handle(['ax','ay','az'],r.A,teal);
 if(['addition','dot','cross'].includes(id))handle(['bx','by','bz'],r.B,purple);
 if(id==='coordinates')handle(['x','y','z'],[s.x,s.y,s.z],gold);
 if(r.P)handle(['x','y','z'],r.P,teal);
 if(id==='direction')handle(['bx','by','bz'],r.Q,purple);
 canvas.dataset.model=id;canvas.dataset.time=t.toFixed(4);
}
