import {accessories} from './hardware.js'
import {position} from './geometry.js'
import {scope} from './analysis.js'

export function instruments(api,i,p){
 const {objects,group,box,cyl,cable,panel,text,shadow,label,knob,socket,screen,visual}=api
 const navy=0x162740,blue=0x164dac,cyan=0x008ca8,black=0x101922,white=0xe9eff7,steel=0xa2b1c2,orange=0xff8818,red=0xc42b25
 const live=[],arms=[],ink='#192d49',chalk='#f4faff'
 const gm=[1,5,6].includes(i),mca=i===3&&p.mode==='MCA'
 const unpowered=j=>p.unplugged?.includes('feed'+j)
 const rackOff=unpowered(0)||!p.power
 const isoColor=s=>s==='Co-60'?0x0a9488:s==='Na-22'?0x8253cc:orange
 function display(g,x,y,z,w,h,paint){
  const face=panel(g,x,y,z,w,h,()=>{})
  face.userData.display=true
  if((i===1&&y===.259)||(i===2&&y===.34))face.userData.part='timer'
  if(mca)face.userData.part='software'
  const map=face.material.map,c=map.image,a=c.getContext('2d')
  live.push(v=>{
   a.save();a.scale(c.width/600,c.height/(600*h/w));paint(a,600,600*h/w,v)
   a.restore();map.needsUpdate=true
  })
 }
 function write(a,s,x,y,size,color=chalk,width=570,align='left'){
  a.fillStyle=color;a.textAlign=align;a.textBaseline='middle'
  a.font='bold '+size+'px Arial';a.fillText(s,x,y,width)
 }
 function meter(g,x,y,z,w,h,read){
  box(g,x,y,z,w+.07,h+.07,.075,black,.032)
  display(g,x,y,z+.043,w,h,(a,W,H,v)=>{
   a.fillStyle='#101f30';a.fillRect(0,0,W,H);write(a,read(v),W/2,H/2,H*.81,'#5df1df',W-20,'center')
  })
 }
 function key(g,x,y,z,w,h,title,action,color=blue,fg=chalk){
  let b=group(g,x,y,z,action)
  b.userData.key=true
  box(b,0,0,0,w,h,.091,color,.039)
  const height=Math.min(.132,h*.62)
  if(action==='tune:gate'){
   // Gate duration changes independently of rack construction.
   display(b,0,0,.051,w*.87,height,(a,W,H,{q})=>{
    a.clearRect(0,0,W,H);write(a,q.gate+' s',W/2,H/2,H*.88,fg,W)
   })
  }else text(b,0,0,.051,w*.87,height,title,fg)
 }
 function dial(g,x,y,z,r,title,k){
  let d=group(g,x,y,z,'tune:'+k)
  knob(d,0,0,0,r);d.userData.dial=true
  const adjust=document.getElementById(k)
  const [lo,hi]=k==='scale'?[.005,10]:k==='time'?[.1,10]:[+(adjust?.min||0),+(adjust?.max||1)]
  d.userData.angle=value=>2.25-4.5*Math.min(1,Math.max(0,(value-lo)/(hi-lo)))
  const rotate=q=>d.rotation.z=d.userData.angle(q[k])
  rotate(p);live.push(({q})=>rotate(q))
  const units={upper:'V',window:'V',threshold:'',lower:'V',blv:'V'}
  const caption=k in units?k==='blv'||k==='lower'?title:title+' '+p[k]+units[k]:title
  text(g,x,y-r*1.52-.056,z,.57,.093,caption)
 }
 function port(g,x,y,z,color,action=''){
  const t=group(g,x,y,z,action);t.userData.connector=true;socket(t,0,0,0,color);return t
 }
 function feet(g,w,d){
  shadow(g,0,0,w*1.6,d*2.05,.44);shadow(g,0,.24,w*1.31,d*1.47,.62)
  for(let a of [-1,1])for(let b of [-1,1])box(g,a*(w/2-.22),.1,b*(d/2-.2),.28,.2,.29,black,.04)
 }
 function housing(g,w,h,d){
  feet(g,w,d);box(g,0,h/2+.16,0,w,h,d,blue,.096)
  box(g,0,h/2+.16,d/2,w-.18,h-.17,.105,white,.044)
  for(let s of [-1,1]){
   box(g,s*(w/2-.14),h/2+.15,d/2+.093,.088,h-.31,.18,black,.037)
   for(let y of [.34,h-.016])cyl(g,s*(w/2-.277),y,d/2+.058,.031,.018,steel,'z')
  }
  for(let j=-6;j<=6;j++)box(g,j*.114,h+.161,-.19,.048,.012,d*.39,navy)
 }
 function board(){
  const g=group(objects,-2.348,2.74,-.73,'Geometry')
  for(const x of [-2.32,2.32]){
   box(g,x,-2.636,0,.45,.2,2.16,navy,.06).userData.part='stand'
   cyl(g,x,-.11,-.141,.085,5.1,steel).userData.part='stand'
  }
  box(g,0,0,0,5.65,5.22,.22,navy,.073).userData.part='stand'
  box(g,0,0,.117,5.51,5.07,.031,steel).userData.part='stand'
  panel(g,0,0,.14,5.47,5.03,(a,w,h)=>{
   a.fillStyle='#e7eff3';a.fillRect(0,0,w,h)
   a.translate(w/2,h/2);a.strokeStyle='#bdcdd7';a.lineWidth=1
   for(let j=-13;j<=13;j++){a.beginPath();a.moveTo(j*37,-h/2);a.lineTo(j*37,h/2);a.moveTo(-w/2,j*37);a.lineTo(w/2,j*37);a.stroke()}
   a.lineWidth=2;a.strokeStyle='#789bad'
   for(let d of [1,2,3,5,10,15]){a.beginPath();a.arc(0,0,visual(d)*w/5.47,2.007,4.276);a.stroke()}
   a.fillStyle='#345976';a.font='bold 20px Arial';a.textAlign='center'
   for(let d of [1,2,3,5,10,15])a.fillText(d,-visual(d)*w/5.47*.71,visual(d)*w/5.47*.71)
   a.textAlign='left';a.fillText('cm',-461,409)
   a.fillStyle='#275778';a.font='bold 29px Arial';a.fillText('GM   /   COUNTING BOARD',-475,-398)
   a.fillStyle='#068b9b';a.fillRect(-493,-2,965,4)
  })
  const t=group(objects,-2.348,2.74,0,'GM tube B')
  for(let x of [.49,1.69]){
   cyl(t,x,0,-.489,.287,.206,black,'z').userData.part='clamp';box(t,x,0,-.205,.16,.23,.45,steel).userData.part='clamp'
   cyl(t,x,0,0,.237,.184,blue,'x').userData.part='clamp'
  }
  tube(t)
  if(!p.unplugged?.includes('gmlead'))cable(group(objects,0,0,0,'inspect:gmlead'),[[-.12,2.74,0],[.27,2.68,.13],[.39,.73,.15],[1.61,.08,.82],[2.218,.181,2.05],[2.923,.294,1.884]],.041,black)
  label('GM tube B',-1.03,3.04,.03)
  tablet(2.92,2.66,-.44,1.07)
  let c=group(objects,2.86,0,1.05,'Count logger');c.userData.part='count'
  housing(c,3.61,1.03,1.11);meter(c,-.74,.635,.656,1.52,.52,({n})=>n??'—')
  key(c,.583,.646,.674,.738,.38,'GATE','START',blue);key(c,1.3,.646,.674,.55,.38,'100','AUTO',cyan)
  text(c,-.77,.232,.696,1.68,.111,'GEIGER–MÜLLER',chalk)
  port(c,.063,.294,.642,navy,'inspect:gmlead')
  meter(c,.838,.259,.672,1.02,.19,({q})=>unpowered(0)?'OFF':q.gate+' s')
 }
 function tube(g){
  cyl(g,1,0,0,.195,2,steel,'x')
  for(let x of [.02,.139,1.89,1.99])cyl(g,x,0,0,.21,.053,black,'x')
  cyl(g,0,0,0,.186,.026,0xa5763e,'x')
  cyl(g,2.083,0,0,.152,.18,navy,'x')
  for(let j=0;j<6;j++)cyl(g,2.18+j*.036,0,0,.117-j*.01,.032,black,'x')
 }
 function polar(){
  const plate=group(objects,-2.348,.085,0,'Geometry')
  shadow(objects,-2.36,0,7.8,6.9,.44)
  if(i===1)box(plate,0,0,0,5.58,.15,5.53,black,.063).userData.part='stand'
  else cyl(plate,0,0,0,3.18,.15,navy).userData.part='stand'
  panel(plate,0,.079,0,6.33,6.33,(a,w,h)=>{
   a.translate(w/2,h/2);a.strokeStyle=i===1?'#95acbc':'#acc4d4';a.fillStyle=chalk
   a.lineWidth=2;a.textAlign='center';a.font='bold 23px Arial'
   for(let d of [1,2,3,5,10,15]){
    a.beginPath();a.arc(0,0,(visual(d)+.254)*w/6.33,0,2*Math.PI);a.stroke()
   }
   a.fillStyle='#e1f5ff'
   for(const d of [2,4,7,10,15])a.fillText(d+'',-(visual(d)+.254)*w/6.33,29)
   for(let j=0;j<360;j+=2){
    let t=j*Math.PI/180,r=j%10?449:88
    let x=-Math.cos(t),y=Math.sin(t)
    a.beginPath();a.moveTo(x*r,y*r);a.lineTo(471*x,471*y);a.stroke()
    if(j%10===0&&Math.abs(y)<.98)a.fillText(Math.min(j,360-j)+'°',493*x,493*y+8)
   }
   a.fillStyle='#45ccea';a.fillRect(-468,-3,936,6)
  },true)
  if(i===5){
   cyl(plate,0,.118,0,.23,.095,steel)
   for(let j=0;j<12;j++){
    let x=Math.cos(j*Math.PI/6)*3.088,z=Math.sin(j*Math.PI/6)*3.088
    cyl(plate,x,.091,z,.055,.034,steel)
    box(plate,x,.112,z,.067,.006,.009,black).rotation.y=j*Math.PI/6
   }
  }
 }
 function upright(){
  const g=group(objects,-2.33,0,0,'Distance rail')
  box(g,0,.13,-.38,5.71,.257,1.82,navy,.07).userData.part='stand'
  box(g,0,2.376,-.97,5.699,4.264,.166,steel,.063)
  panel(g,0,2.377,-.876,5.6,4.17,(a,w,h)=>{
   a.fillStyle='#eff3fa';a.fillRect(0,0,w,h)
   a.fillStyle=ink;a.font='bold 27px Arial';a.fillText('WINDOW DISTANCE   /   cm',30,51)
   a.translate(w/2,h/2-.753*w/5.6)
   for(let d of [1,2,3,5,10,15]){
    let R=visual(d)*w/5.6
    a.strokeStyle='#8fa6be';a.lineWidth=2;a.beginPath();a.arc(0,0,R,.43,2.71);a.stroke()
    a.fillText(d,-.79*R,.659*R)
   }
  })
  for(let x of [-2.61,2.61])cyl(g,x,2.456,-.71,.067,4.36,steel).userData.part='post'
  box(g,0,4.057,-.658,5.43,.207,.298,navy,.04).userData.part='stand'
  box(g,0,4.057,-.34,.327,.283,.75,blue).userData.part='clamp'
  const head=group(objects,-2.33,3.13,0,'GM tube B');head.rotation.z=Math.PI/2
  tube(head);cyl(head,.923,0,0,.246,.395,blue,'x').userData.part='clamp'
  label('GM tube B',-2.33,3.52,0)
  if(!p.unplugged?.includes('gmlead'))cable(group(objects,0,0,0,'inspect:gmlead'),[[-2.33,5.48,0],[-2.05,5.77,0],[.76,4.29,-1.12],[1.003,.52,-1.69],[2.48,.6,-1.12]],.045,black)
  const guide=group(g,0,3.13,-.643,'Distance rail')
  box(guide,0,-1.377,0,.132,2.798,.106,blue,.022)
  cyl(g,0,3.13,-.589,.17,.162,steel,'z')
  arms.push({guide})
 }
 function rail(){
  let g=group(objects,-2.348,0,0,'Distance rail')
  shadow(objects,-2.44,0,7,2,.45)
  box(g,1.19,.13,0,2.56,.2,1.14,navy,.05).userData.part='stand'
  let arm=group(g);arms.push({arm,side:1,rail:true})
  box(arm,-1.364,.136,0,2.94,.145,.95,steel,.035).userData.part='stand'
  for(let z of [-.28,.28])box(arm,-1.36,.22,z,2.91,.069,.056,navy)
  panel(arm,-1.366,.135,.482,2.94,.14,(a,w,h)=>{
   a.fillStyle='#f6fafc';a.fillRect(0,0,w,h);a.fillStyle=ink
   a.font='bold 35px Arial';a.textAlign='center'
   for(let n=0;n<=150;n++){
    let x=w*(2.836-visual(n/10)-.254)/2.94
    if(n%10===0&&[0,1,2,3,4,5,7,10,15].includes(n/10))a.fillText(n/10,x,h-6)
    a.fillRect(x,0,2,n%10?n%5?16:29:45)
   }
   a.fillText('cm',w-98,h*.67)
  })
  cyl(g,0,.255,0,.158,.08,blue)
  let read=group(objects,-1.397,0,1.18,'Distance rail')
  box(read,0,.329,0,2.527,.648,.587,navy,.069)
  display(read,0,.333,.301,2.34,.509,(a,w,h,{q})=>{
   a.fillStyle='#d5e9d6';a.fillRect(0,0,w,h)
   write(a,'FACE  →  SOURCE',17,27,21,ink);write(a,q.distance.toFixed(1)+' cm',17,88,55,ink)
   write(a,q.angle+'°',563,85,49,ink,168,'right')
  })
 }
 function carrier(g,name,side){
  if(i===1){
   cyl(g,0,0,-.49,.20,.21,navy,'z').userData.part='holder';cyl(g,0,0,-.23,.081,.4,steel,'z').userData.part='holder'
   cyl(g,-.068,0,0,.27,.13,orange,'x');cyl(g,0,0,0,.158,.02,steel,'x')
   text(g,-.06,0,.29,.33,.156,'β');return
  }
  if(i===6&&p.mount==='Upright'){
   cyl(g,0,-.087,0,.297,.16,isoColor(p.iso))
   cyl(g,0,0,0,.174,.031,orange)
   box(g,0,-.21,-.306,.381,.123,.979,navy,.03).userData.part='holder'
   text(g,0,-.101,.325,.54,.119,p.iso,ink)
   return
  }
  if(i===5){
   const col=side<0?cyan:blue
   const dock=group(objects,-2.348,.215,0,'sr:'+(side<0?1:2))
   dock.userData.part='holder'
   const arm=group(dock)
   box(arm,-.5,0,0,1,.072,.139,col,.017)
   const shoe=group(dock);shoe.userData.shoe=side
   cyl(shoe,0,.063,0,.321,.122,steel)
   cyl(shoe,0,.176,0,.224,.111,col)
   cyl(shoe,0,.595,0,.073,.86,steel)
   cyl(shoe,0,.759,0,.115,.174,black)
   cyl(shoe,0,.755,.131,.046,.166,steel,'z')
   cyl(shoe,0,.755,.233,.076,.052,col,'z')
   for(let j=0;j<4;j++)cyl(shoe,0,.26+j*.04,0,.077,.01,black)
   box(shoe,0,1.019,0,.177,.181,.265,steel,.021)
   cyl(shoe,0,1.217,0,.303,.16,navy,'x')
   cyl(shoe,.089,1.217,0,.244,.026,black,'x')
   text(shoe,0,.213,.248,.382,.143,side<0?'A':'B',ink)
   arms.push({dock,arm,shoe,side})
   if(!g)return
   g.userData.capsule=side
   cyl(g,.16,1.432,0,.249,.122,col,'x')
   cyl(g,.231,1.432,0,.201,.039,orange,'x')
   cyl(g,.254,1.432,0,.091,.012,steel,'x')
   return
  }
  g.userData.part='holder'
  const isotope=p.iso,color=isoColor(isotope)
  shadow(g,0,0,1.22,1.37)
  box(g,0,i===6?.337:i===3?.422:.126,0,.57,.236,.83,i===6?blue:navy,.053)
  if(i===3){
   cyl(g,0,.651,0,.139,.239,steel)
   cyl(g,0,.686,.162,.063,.189,black,'z')
   cyl(g,-.266,1.432,0,.073,.36,steel,'x')
   for(let k=0;k<6;k++)cyl(g,-.355-k*.022,1.432,0,.122,.022,k%2?steel:0x53575c,'x')
   for(let z of [-.32,.32])cyl(g,0,.556,z,.049,.046,steel)
  }
  cyl(g,0,.794,0,.066,1.075,steel);cyl(g,0,.5,0,.119,.26,black)
  if(!gm){
   cyl(g,0,1.432,0,.43,.25,navy,'x');cyl(g,.132,1.432,0,.374,.105,steel,'x')
  }else box(g,0,1.43,0,.143,.78,.82,steel,.044)
  if(api.training&&p.source!=='Source on')return
  const cap=group(g,.165,1.432,0);cap.userData.capsule=1;cap.userData.part='Source'
  cyl(cap,0,0,0,.31,.138,color,'x');cyl(cap,.072,0,0,.196,.022,0xf3c04c,'x')
  cyl(cap,.089,0,0,.087,.017,black,'x')
  if(i===3){
   cyl(g,0,1.432,.4,.097,.104,steel,'z')
   cyl(g,0,1.432,.464,.062,.038,black,'z')
   box(g,0,1.432,.485,.082,.016,.013,steel).rotation.z=.52
  }else{
   box(cap,-.215,-.014,.399,.5,.371,.081,color,.023)
   text(cap,-.215,-.002,.444,.445,.148,isotope,color===orange?ink:chalk)
  }
  if(i===6)text(g,0,.335,.42,.46,.114,isotope,chalk)
 }
 function tray(){
  const options=i===3?['Co-60','Na-22']:i===6?['Sr-90','Na-22']:i===5?['Sr 1','Sr 2']:null
  if(!options)return
  const g=group(objects,i===5?1.68:i===3?-.612:.986,0,i===5?2.08:i===3?1.56:1.92)
  shadow(g,0,.12,3,1.69);box(g,0,.17,0,2.06,.318,.91,navy,.055)
  g.userData.part='case'
  const lid=group(g,0,.358,-.44,'inspect:case');lid.rotation.x=-.99
  box(lid,0,.25,0,2.03,.483,.075,0x25435e,.032)
  for(let s of [-1,1])cyl(lid,s*.68,0,0,.063,.28,steel,'x')
  for(let j=0;j<2;j++){
   const title=options[j],a=j-.5,selected=i===5?p.position==='Both'||p.position===title:p.iso===title&&p.source==='Source on'
   const b=group(g,a,0,0,i===5?'sr:'+(j+1):'isotope:'+title)
   cyl(b,0,.347,0,.352,.075,steel);cyl(b,0,.39,0,.31,.048,black)
   if(!selected){const disc=group(b,0,.467,0);disc.userData.stored=title;cyl(disc,0,0,0,.273,.11,isoColor(title));cyl(disc,0,.062,0,.15,.012,steel)}
   else text(b,0,.427,0,.44,.118,'IN USE','#82fbe1',true)
   key(b,0,.178,.47,.88,.216,title,b.name,selected?cyan:blue)
  }
 }
 function detector(){
  const name=i===1?'GM sensor':gm?'GM tube B':'NaI(Tl) · PMT'
  const g=group(objects,-1.13,0,0,name)
  shadow(objects,-1.12,0,3.6,2.04,.52)
  if(i===3){
   const alloy=0xa2b1c2
   shadow(objects,-2.56,.04,6.985,2.7,.62)
   const pivot=group(objects,-2.348,0,0,'Distance rail')
   arms.push({arm:pivot,side:1,rail:true})
   for(const [part,x,l,foot] of [[pivot,-1.574,2.97,-2.84],[objects,-.978,2.27,-.085]]){
    box(part,x,.141,0,l,.18,1.09,alloy,.047).userData.part='stand'
    for(let z of [-.44,.44])cyl(part,foot,.047,z,.116,.094,black).userData.part='stand'
    for(let z of [-.35,.35])box(part,x,.234,z,l-.08,.008,.076,navy).userData.part='stand'
    for(let z of [-.46,-.21,.21,.46])cyl(part,x,.245,z,.058,l-.09,alloy,'x').userData.part='stand'
   }
   cyl(objects,-2.348,.147,0,.355,.218,navy).userData.part='stand'
   cyl(objects,-2.348,.274,0,.225,.046,blue).userData.part='stand'
   panel(pivot,-1.574,.149,.558,2.961,.127,(a,w,h)=>{
    a.fillStyle='#e5e8e9';a.fillRect(0,0,w,h);a.fillStyle='#374354'
    a.font='bold 31px Arial';a.textAlign='center'
    for(let k=5;k<=150;k++){
     const x=w*(3.0545-visual(k/10)-.254)/2.961
     a.fillRect(x,0,2,k%10?k%5?h*.32:h*.47:h*.58)
     if([10,20,30,50,80,100,150].includes(k))a.fillText(k/10,x,h-2)
    }
    a.fillText('cm',.85*w,h*.7)
   })
   for(let x of [-.89,.448]){
    box(g,x,.55,0,.257,.65,.841,black,.056).userData.part='clamp'
    cyl(g,x,.704,.438,.074,.069,alloy,'z').userData.part='clamp'
   }
   cyl(g,-.345,1.432,0,.566,1.715,alloy,'x')
   cyl(g,.795,1.432,0,.487,.701,black,'x').userData.part='pmt'
   for(let x of [-1.196,-1.129,.432,.519,1.135])cyl(g,x,1.432,0,x<.5?.584:.50,.047,x===.432?black:alloy,'x').userData.part=x<0?'crystal':'pmt'
   cyl(g,1.177,1.432,0,.316,.187,navy,'x').userData.part='socket'
   for(let k=0;k<8;k++)cyl(g,.875+.035*k,1.432,0,.493,.013,k%2?navy:black,'x').userData.part='pmt'
   for(let z of [-.17,.17])cyl(g,1.3,1.43,z,.106,.214,alloy,'x').userData.part='socket'
   text(g,-.37,1.655,.54,.61,.171,'NaI(Tl)')
   text(g,-.37,1.483,.583,1.29,.122,'Scintillator + PMT')
  }else if(!gm){
   box(g,.05,.121,-.27,1.46,.213,1.42,navy,.077).userData.part='stand'
   cyl(g,.16,1.41,-.68,.065,2.47,steel).userData.part='stand';cyl(g,.16,.365,-.68,.152,.31,blue).userData.part='stand'
   box(g,.16,1.43,-.649,.28,.34,.62,black,.045).userData.part='clamp'
   cyl(g,.16,1.43,-.991,.12,.2,blue,'z').userData.part='clamp'
   cyl(g,-.806,1.432,0,.504,.81,black,'x')
   cyl(g,.386,1.432,0,.418,1.59,0x1c2330,'x').userData.part='pmt'
   cyl(g,.967,1.432,0,.44,.5,0x133374,'x').userData.part='pmt'
   for(let x of [-1.191,-.432,-.389,.734,1.18])cyl(g,x,1.432,0,x<-.4?.511:.448,.037,steel,'x').userData.part=x<0?'crystal':'pmt'
   cyl(g,1.091,1.432,0,.445,.063,0xffce30,'x').userData.part='pmt'
   cyl(g,.152,1.432,0,.495,.192,blue,'x').userData.part='clamp'
   box(g,.152,1.136,.379,.245,.18,.183,black,.028).userData.part='clamp';cyl(g,.154,1.136,.51,.08,.152,steel,'z').userData.part='clamp'
   text(g,-.809,1.439,.51,.655,.147,'NaI(Tl)',chalk).userData.part='crystal';text(g,.494,1.44,.424,.35,.11,'PMT',chalk).userData.part='pmt'
   for(let z of [-.17,.17])cyl(g,1.3,1.43,z,.106,.214,steel,'x').userData.part='socket'
  }else{
   box(g,0,i===1?.38:.26,0,1.03,.2,.85,navy,.051).userData.part='stand'
   cyl(g,-.13,.78,0,.075,.92,steel).userData.part=i===6?'post':'clamp';cyl(g,-.13,.537,0,.118,.205,blue).userData.part='clamp'
   cyl(g,-.13,1.432,0,.278,.246,navy,'x').userData.part='clamp';cyl(g,-.13,1.224,.213,.076,.183,steel,'z').userData.part='clamp'
   cyl(g,-.205,1.432,0,.213,2,steel,'x')
   for(let a of [-1.194,-1.11,.456])cyl(g,a,1.432,0,.222,.043,black,'x')
   if(i===6&&p.radius>.675)cyl(g,-1.203,1.432,0,.019+.187*p.radius/.675,.05,steel,'x')
   cyl(g,-1.218,1.432,0,i===6?.187*p.radius/.675:.187,.013,0xb59961,'x')
   for(let dx of [-1.196,-1.164])cyl(g,dx,1.432,0,.229,.014,steel,'x')
   if(i===1){
    box(g,.937,1.432,0,1.266,.76,.747,blue,.094)
    box(g,.939,1.432,.37,1.148,.654,.067,0xcbd7e6,.044)
    text(g,.919,1.557,.41,.98,.113,'RADIOACTIVITY')
    cyl(g,.696,1.327,.416,.091,.035,cyan,'z')
    key(g,1.161,1.314,.423,.4,.22,'RUN','AUTO')
   }else{
    cyl(g,.704,1.432,0,.228,.485,navy,'x')
    for(let j=0;j<7;j++)cyl(g,.992+.06*j,1.432,0,.16-j*.015,.054,j<2?steel:black,'x').userData.part='gmlead'
    text(g,-.65,1.439,.218,.588,.112,'GM  /  B')
   }
  }
  label(name,i===3||i===4?-1.99:-1.14,gm?1.76:1.965,0)
 }
 function tablet(x,y,z,scale=1){
  const name=mca?'Spectrum monitor':'Count logger'
  let base=group(objects,x,0,z,name),g=group(base,0,y,0)
  base.rotation.y=-.125;g.rotation.x=-.31;g.scale.setScalar(scale)
  shadow(base,0,0,5.45,3.1);box(base,0,.095,-.13,2.75,.174,1.63,navy,.064)
  box(base,0,y*.5,-.49,1.11,y,.19,steel,.041)
  box(g,0,0,0,4.03,2.64,.173,steel,.076)
  box(g,0,0,.058,3.978,2.585,.137,black,.064)
  display(g,0,.175,.133,3.73,1.986,(a,w,h,{q,n,records})=>{
   if(unpowered(mca?2:0)){a.fillStyle='#152133';a.fillRect(0,0,w,h);return}
   const series=records.map(e=>e.row).filter(row=>!mca||row[0]===q.iso&&row[2]===(q.source==='Source on'?'gross':'background')).slice(mca?-256:-100)
   const values=series.map(row=>row.at(-1))
   a.fillStyle='#f4fbff';a.fillRect(0,0,w,h);a.fillStyle='#14365f';a.fillRect(0,0,w,55)
   write(a,mca?q.iso+'    /    MCA':'GATE HISTORY',21,28,26)
   write(a,q.gate+' s',575,28,26,'#76f7ed',120,'right')
   write(a,(n??'—')+' counts',20,101,44,ink,325)
   write(a,mca?'Channel '+Math.floor(q.blv*64):records.length+' gates',575,105,25,'#1158ad',192,'right')
   a.fillStyle='#d2e3f0'
   for(let k=0;k<4;k++)a.fillRect(24,148+k*46,550,2)
   let max=Math.max(...values,1),step=550/(mca?256:100)
   for(let j=0;j<values.length;j++){
    let ht=values[j]/max*138
    a.fillStyle=mca?'#058e9f':'#2162d2'
    a.fillRect(24+step*(mca?Math.round(series[j][1]*64):j),288-ht,step*.88,ht)
   }
  })
  key(g,-1.255,-.843,.152,1.2,.332,mca?'ACQUIRE':'RUN 100',mca?'START':'AUTO',cyan)
  key(g,0,-.843,.152,1.12,.332,'STOP','STOP')
  key(g,1.224,-.843,.152,1.1,.332,'GATE  ±','tune:gate',navy)
  label(name,x,y+1.22*scale,z)
 }
 function supply(){
  const g=group(objects,1.644,0,-.18,'HV supply')
  housing(g,2.61,1.87,1.95)
  text(g,0,1.756,1.039,1.92,.126,'HIGH VOLTAGE     DC')
  box(g,-.261,1.297,1.057,1.61,.668,.116,black,.042)
  let volts=screen(g,-.261,1.297,1.124,1.523,.595,'900')
  live.push(({q})=>volts(unpowered(0)?'':String(Math.round(q.kv*1000))))
  text(g,.754,1.305,1.041,.26,.28,'V')
  key(g,-.714,.681,1.085,.391,.332,'−','step:kv:-1',orange,ink)
  key(g,-.198,.681,1.085,.391,.332,'+','step:kv:1',orange,ink)
  text(g,-.474,.423,1.039,.691,.088,'10 V / STEP')
  port(g,.657,.666,1.082,red,'inspect:hvlead')
  if(!p.unplugged?.includes('hvlead'))cable(group(objects,0,0,0,'inspect:hvlead'),[[.27,1.43,-.17],[.431,1.22,.17],[.451,.298,1.15],[.91,.124,1.596],[2.22,.312,1.432],[2.301,.666,1.06]],.046,red)
  label(g.name,1.55,3.13,0)
  const s=group(objects,4.002,0,-.182,'Rate meter')
  housing(s,1.963,2.325,1.954)
  text(s,0,2.195,1.04,1.314,.135,'PULSE SCALER')
  meter(s,0,1.782,1.059,1.386,.409,({n})=>n??'—')
  dial(s,.352,1.09,1.063,.179,'THRESHOLD','threshold')
  key(s,-.373,1.142,1.082,.542,.289,'GATE','START')
  key(s,-.373,.69,1.082,.542,.27,p.source==='Source on'?'GROSS':'BKG','expose',cyan)
  port(s,.376,.523,1.072,navy,'inspect:disc')
  if(api.training)key(s,-.373,.34,1.08,.736,.218,'TIME','tune:gate',navy)
  else meter(s,-.373,.34,1.06,.744,.191,({q})=>unpowered(2)?'OFF':q.gate+' s')
  if(!p.unplugged?.includes('disc'))cable(group(objects,0,0,0,'inspect:disc'),[[1.8,2.253,1.043],[2.87,1.935,1.332],[2.924,.425,1.749],[3.519,.199,1.97],[4.268,.29,1.657],[4.378,.523,1.065]],.04,navy)
  let amp=group(objects,1.644,2.002,-.18,'tune:amp')
  housing(amp,2.61,1.012,1.95)
  text(amp,-.398,.865,1.041,1.461,.141,'LINEAR AMPLIFIER')
  meter(amp,-.535,.505,1.072,1.078,.366,({q})=>unpowered(1)?'OFF':(q.amp??1).toFixed(2)+'×')
  dial(amp,.682,.673,1.075,.181,'GAIN','amp')
  port(amp,-1.085,.251,1.073,navy,'inspect:shape')
  port(amp,.156,.251,1.073,navy,'inspect:disc')
  if(!p.unplugged?.includes('shape'))cable(group(objects,0,0,0,'inspect:shape'),[[.27,1.43,.17],[.42,1.123,1.34],[.559,2.253,1.043]],.038,black)
  label(s.name,3.99,2.48,0)
 }
 function rack(){
  const electronics=i===4,width=electronics?(p.train==="Periodic"?5.87:3.63):7.23
  let g=group(objects,electronics?(p.train==='Periodic'?-1.94:-.23):1.82,electronics?(p.train==='Periodic'?1.16:.24):.22,electronics?(p.train==='Periodic'?-.37:-2.1):-2.81,'NIM rack')
  if(electronics)box(g,0,-.12,0,width+.1,.24,1.68,steel,.03)
  if(!electronics){
   box(g,0,-.12,0,width+.17,.244,2.02,steel,.07).userData.part='psu'

   shadow(objects,g.position.x,g.position.z,width*1.32,4.6,.68)
  }
  feet(g,width,1.549)
  box(g,0,1.52,0,width,2.823,1.521,0x34475b,.074)
  for(let s of [-1,1]){
   box(g,s*(width/2-.125),1.52,.8,.153,2.79,.143,steel,.041)
   box(g,s*(width/2-.13),1.52,.964,.089,1.87,.187,blue,.041)
   for(let y of [.578,2.459])box(g,s*(width/2-.13),y,.863,.106,.119,.32,blue,.026)
  }
  for(let j=0;j<24;j++)box(g,(j-11.5)*.117,2.937,-.121,.05,.009,.827,black)
  for(let sign of [-1,1])for(let j=0;j<4;j++)box(g,sign*(width/2+.004),1.02+.23*j,0,.009,.099,.94,black)
  const pitch=(width-.52)/5
  const names=electronics?[p.train==='Periodic'?'POWER':'HV','PRE','AMP','SCA','COUNT']:['HV SUPPLY','PREAMP','SHAPING AMP','SCA','SCALER'],colors=[red,blue,cyan,0x6a42ad,blue]
  for(let j=0;j<5;j++){
   let b=group(g,(j-2)*pitch,0,0,electronics?'patch':'NIM rack')
   b.userData.part=[electronics&&p.train==='Periodic'?'psu':'hv','pre','amp','window','count'][j]
   if(!electronics)box(b,0,1.53,.816,pitch-.009,2.607,.088,steel,.031)
   box(b,0,1.53,.811,pitch-.049,2.577,.109,electronics?white:0xe3e4e4,.025)
   if(electronics){
    box(b,0,2.538,.867,pitch-.034,.292,.03,colors[j])
    text(b,0,2.539,.89,pitch-.082,.137,names[j],chalk)
   }else{
    text(b,0,2.584,.88,pitch-.18,.147,['High voltage','Preamplifier','Shaping amp','SCA','Scaler'][j],ink)
    box(b,0,2.409,.875,pitch-.175,.025,.012,colors[j])
   }
   for(let y of [.341,2.737])for(let sign of [-1,1]){
    let x=sign*(pitch*.5-.112)
    cyl(b,x,y,.878,.043,.028,steel,'z')
    box(b,x,y,.897,.057,.011,.006,navy).rotation.z=sign*.64
   }
   const field=(y,get)=>meter(b,0,y,.891,pitch-(electronics?.107:.231),electronics?.238:.314,v=>rackOff?'OFF':get(v))
   if(!j){
    field(2.112,({q})=>electronics?(q.power?'ON':'OFF'):Math.round(q.kv*1000)+' V')
    if(electronics)key(b,0,1.597,.917,pitch-.225,.263,'PWR','power',rackOff?navy:cyan)
    else{
     const bias=group(b,.223,1.549,.918,'tune:kv')
     knob(bias,0,0,0,.144);bias.userData.dial=true
     bias.userData.angle=value=>2.25-4.5*(value-.89)/.02
     live.push(({q})=>bias.rotation.z=bias.userData.angle(q.kv))
     cyl(b,-.362,1.552,.907,.075,.081,rackOff?navy:0x00b764,'z')
    }
    if(!electronics||p.train==='Periodic')text(b,0,1.204,.877,pitch-.104,.101,electronics?(p.train==='Periodic'?'NIM':'BIAS'):'DC   /   kV')
    if(electronics&&p.train==='Periodic')key(b,0,.68,.895,pitch-.25,.21,'RESET','zero',navy)
    else port(b,0,.68,.891,red,'inspect:hvlead')
    if(electronics&&p.train!=='Periodic')key(b,0,1.203,.924,pitch-.092,.181,rackOff||p.detectorOff?'HV OFF':'HV ON','detectorBias',rackOff||p.detectorOff?navy:cyan)
   }
   if(j===1||j===2){
    if(electronics){
     field(2.111,({q})=>j===1?q.pulse+' mV':q.gain+'×')
     dial(b,0,1.635,.889,.13,j===1?'PEAK':'GAIN',j===1?'pulse':'gain')
     if(j===2)key(b,0,1.13,.91,.471,.212,'SHAPE','tune:shape')
    }else{
     if(j===1){
      text(b,0,1.994,.893,1.05,.137,'CHARGE IN')
      cyl(b,0,1.572,.9,.066,.075,0x26cf87,'z')
      text(b,0,1.265,.889,.688,.116,'ACTIVE')
     }else{
      field(2.112,({q})=>q.amplification.toFixed(2)+'×')
      dial(b,0,1.524,.901,.196,'GAIN','amplification')
     }
    }
   }
   if(j===3){
    field(2.119,({q})=>(electronics?q.lower:q.blv).toFixed(2)+' V')
    dial(b,0,1.691,.886,.116,electronics?'LLD':'BLV',electronics?'lower':'blv')
    dial(b,0,1.144,.886,.114,electronics?'ULD':'WIDTH',electronics?'upper':'window')
   }
   if(j===4){
    field(2.112,({n})=>n??'—')
    key(b,0,1.672,.917,pitch-.114,.266,'START','START',cyan)
    key(b,0,1.284,.917,pitch-.114,.241,'STOP','STOP',navy)
    key(b,0,.963,.917,pitch-.114,.201,p.gate+' s','tune:gate')
   }
   if(j){
    let input=-pitch*.245,output=pitch*.245
    const jack=(x,k)=>port(b,x,.611,.888,colors[j],electronics?'wire:'+k:'inspect:'+['in','shape','disc','logic'][k]).scale.setScalar(.79)
    jack(input,j-1);text(b,input,.794,.873,.162,.074,'IN')
    if(j<4){
     jack(output,j);text(b,output,.794,.873,.198,.074,'OUT')
     const connected=electronics?p.wires[j]:!p.unplugged?.includes(['in','shape','disc','logic'][j])
     if(connected||api.training){
      const lead=group(b,0,0,0,electronics?'wire:'+j:'inspect:'+['in','shape','disc','logic'][j])
      lead.userData.patch=j
      lead.userData.mid=(output+pitch+input)/2
      if(!connected){lead.position.z=.53;lead.position.y=-.14}
      for(const x of [output,pitch+input]){
       cyl(lead,x,.611,1.094,.074,.146,steel,'z')
       cyl(lead,x,.611,1.183,.057,.068,black,'z')
      }
      cable(lead,[[output,.611,1.193],[output,.395,1.393],[pitch*.51,.235,1.481],[pitch+input,.39,1.41],[pitch+input,.611,1.193]],.032,electronics?(j%2?blue:orange):black)
     }
    }
   }
  }
  const end=g.position.x-pitch*1.245,z=g.position.z+1.025
  if(electronics&&p.train==='Periodic'){
   if(p.wires[0])cable(group(objects,0,0,0,'inspect:in'),[[-2.79,.734,.848],[-2.79,.807,1.064],[end,1.066,1.177],[end,.611+g.position.y,z]],.044,blue)
  }else{
  if(electronics?p.wires[0]:!p.unplugged?.includes("in"))cable(group(objects,0,0,0,'inspect:in'),[[.27,1.43,.17],[.375,1,.62],[.431,.299,1.221],[end,.268,z+.44],[end,.611+g.position.y,z]],.036,navy)
  if(!p.unplugged?.includes('hvlead'))cable(group(objects,0,0,0,'inspect:hvlead'),[[.27,1.43,-.17],[.328,1.12,.19],[.269,.473,.996],[g.position.x-2*pitch,.48,z+.323],[g.position.x-2*pitch,.68+g.position.y,z+.04]],.04,red)
  }
  label(g.name,g.position.x,2.95+g.position.y,g.position.z)
 }
 function analyzer(){
  let g=group(objects,1.53,0,-.343,'MCA')
  housing(g,2.334,1.583,1.843)
  text(g,0,1.409,.984,1.781,.132,'MULTICHANNEL')
  text(g,0,1.162,.984,1.71,.11,'ANALYZER')
  for(let j=-1;j<=1;j++){
   port(g,j*.598,.762,1.015,j?navy:blue,j===0?'START':j<0?'inspect:bnc':'inspect:usb')
   text(g,j*.598,.445,.986,.49,.096,['PULSE','START','DATA'][j+1])
  }
  if(!p.unplugged?.includes('bnc'))cable(group(objects,0,0,0,'inspect:bnc'),[[.27,1.43,.17],[.381,1,.81],[.53,.329,1.261],[.914,.441,1.319],[.932,.762,.844]],.045,navy)
  if(!p.unplugged?.includes('usb'))cable(group(objects,0,0,0,'inspect:usb'),[[2.128,.762,.844],[2.192,.327,1.341],[3.232,.098,1.551],[3.77,.128,.59],[3.88,.599,-.54]],.039,blue)
  const hv=group(objects,1.53,1.624,-.343,'tune:kv')
  box(hv,0,.386,0,2.21,.749,1.54,white,.049)
  meter(hv,-.19,.367,.789,1.42,.391,({q})=>unpowered(0)?'OFF':Math.round(q.kv*1000)+' V')
  port(hv,.837,.371,.806,red,'inspect:hvlead')
  if(!p.unplugged?.includes('hvlead'))cable(group(objects,0,0,0,'inspect:hvlead'),[[.27,1.43,-.17],[.222,1.99,.299],[1.197,2.44,.994],[2.31,2.28,.988],[2.367,1.995,.65]],.039,red)
  label('MCA',1.44,2.43,0)
  tablet(3.97,1.277,-.16,.616)
 }
 function oscilloscope(){
  const scopeUnit=group(objects,0,0,0,"Oscilloscope")
  const g=group(scopeUnit,3.343,0,.254,'Oscilloscope')
  feet(g,3.82,1.41)
  box(g,0,1.312,-.193,3.845,2.397,1.471,navy,.099)
  box(g,0,1.312,.557,3.905,2.415,.341,0xdce7ee,.098)
  box(g,-.519,1.363,.726,2.601,2.026,.137,black,.061)
  display(g,-.519,1.363,.8,2.462,1.878,(a,W,H,{q})=>{
   if(unpowered(1)){a.fillStyle='#071a2a';a.fillRect(0,0,W,H);return}
   const s=scope(q)
   a.fillStyle='#071a2a';a.fillRect(0,0,W,H)
   for(let j=0;j<=10;j++){
    a.fillStyle=j===5?'#52728c':'#244555';a.fillRect(j*60,49,2,360)
    if(j<7){a.fillStyle=j===3?'#52728c':'#244555';a.fillRect(0,49+j*60,W,2)}
   }
   a.save();a.beginPath();a.rect(0,49,W,360);a.clip()
   for(let j of [0,1]){
    a.strokeStyle=j?'#37effb':'#ffda42';a.lineWidth=5;a.beginPath()
    for(let [x,y] of s.g.series[j].points)a.lineTo((x/q.time+1)*60,229-y/q.scale*60)
    a.stroke()
   }
   a.setLineDash([8,6]);a.lineWidth=2;a.strokeStyle='#ecf4ff'
   for(const t of [q.ca,q.cb]){let x=(1+t/q.time)*60;a.beginPath();a.moveTo(x,49);a.lineTo(x,409);a.stroke()}
   a.restore()
   write(a,s.g.series[0].label,15,26,29,'#ffda42',226)
   write(a,s.g.series[1].label,276,26,29,'#37effb',195)
   write(a,s.found?'TRIG':'FREE',585,26,26,chalk,110,'right')
   if(api.training)write(a,'Δ '+Number((q.cb-q.ca).toFixed(2))+' µs',299,H-25,24,chalk,170,'center')
   write(a,q.scale+' V/div',14,H-25,27);write(a,q.time+' μs/div',578,H-25,27,chalk,236,'right')
  })
  if(api.training){
   for(const [j,k] of ['ca','cb'].entries())key(g,1.075+j*.51,2.388,.763,.45,.153,j?'B':'A','cursor:'+k,navy)
  }
  key(g,1.067,2.158,.761,.432,.227,'CH 1','probe',0xffc42c,ink)
  key(g,1.583,2.158,.761,.432,.227,'CH 2','compare',cyan)
  dial(g,1.079,1.71,.758,.146,'V/DIV','scale')
  dial(g,1.586,1.71,.758,.146,'μs/DIV','time')
  key(g,1.338,1.365,.766,.856,.151,p.probe==='Unipolar'?'CH1 UNI':p.probe==='Bipolar'?'CH1 BI':'UNI / BI','polarity',navy)
  key(g,1.339,1.134,.766,.856,.213,'TRIGGER','tune:trigger',blue)
  for(let j of [0,1]){
   let x=1.052+j*.52
   port(g,x,.665,.758,j?cyan:orange,'inspect:ch'+(j+1))
   const monitor=group(scopeUnit,1.217,0,1.541,'patch');monitor.userData.part='tap'
   if(j===0){
    box(monitor,0,.231,0,1.612,.443,.639,navy,.04)
    text(monitor,0,.457,0,1.387,.168,'MONITOR BUS',chalk,true)
   }
   const px=j?.388:-.388
   port(monitor,px,.179,.327,j?cyan:orange,'inspect:ch'+(j+1)).scale.setScalar(.63)
   text(monitor,px,.361,.334,.671,.107,[p.probe,p.compare][j]==='Detector'&&p.train==='Periodic'?'Pulser':[p.probe,p.compare][j],chalk)
   if(!p.unplugged?.includes("ch"+(j+1)))cable(group(scopeUnit,0,0,0,'inspect:ch'+(j+1)),[[x+3.343,.665,1.183],[x+3.343,.369,1.581],[3.873,.13,2.163+j*.26],[2.3,.101,2.42+j*.281],[1.217+px,.18,2.24],[1.217+px,.179,1.986]],.036,j?cyan:0xe99a12)
  }
  label(g.name,3.44,2.546,.41)
 }
 function counter(){
  let base=group(objects,i===5?3.07:2.77,0,-.12,'GM counter')
  const g=group(base,0,.987,.12)
  g.rotation.x=-.675
  feet(base,3.941,2.124)
  box(base,0,.215,-.12,3.858,.26,1.942,blue,.079)
  box(g,0,0,0,4.148,2.078,.652,0x083373,.128)
  box(g,0,.482,.319,4.017,.986,.089,white,.041)
  box(g,0,-.471,.318,4.003,.963,.091,0x104183,.045)
  for(let j of [-1,1])box(g,j*2.003,0,0,.17,2.018,.683,cyan,.068)
  text(g,-.68,.769,.374,2.114,.148,'GEIGER–MÜLLER')
  text(g,1.134,.766,.374,1.187,.122,'COUNTER')
  box(g,-.798,-.058,.393,2.063,1.142,.176,black,.068)
  display(g,-.798,-.058,.487,1.917,.999,(a,W,H,{q,n,last})=>{
   a.fillStyle='#c7d5c1';a.fillRect(0,0,W,H)
   if(unpowered(0)){a.fillStyle='#152133';a.fillRect(0,0,W,H);return}
   write(a,i===5?q.position:q.source==='Source on'?q.iso:'Background',20,46,43,ink,331)
   write(a,q.gate+' s',575,46,42,ink,185,'right')
   write(a,n??'—',576,159,158,'#162b2c',548,'right')
   write(a,i===5?(last?.lost!=null?last.lost+' missed':'Losses —'):q.distance+' cm   '+q.angle+'°',22,267,43,ink,548)
  })
  port(base,-.284,.591,-1.03,navy,'inspect:gmlead').rotation.y=Math.PI
  key(g,.591,.291,.411,.416,.352,'+','step:gate:1',blue)
  key(g,.591,-.313,.411,.416,.352,'−','step:gate:-1',navy)
  text(g,.59,.012,.409,.442,.111,'TIME','#3acbea')
  for(let [x,y,title,act,col] of [[1.105,.296,'AUTO','AUTO',blue],[1.626,.296,'STOP','STOP',navy],[1.382,-.342,'START','START',orange]]){
   let k=group(g,x,y,.415,act)
   k.userData.key=true
   cyl(k,0,0,0,.216,.102,col,'z')
   text(k,0,0,.054,.371,.101,title,col===orange?ink:chalk)
  }
  key(g,-.796,-.804,.419,1.955,.224,i===5?'VIEW  EVENTS':'SCAN  DISTANCE',i===5?'signal':'distanceScan',cyan)
  label('GM counter',base.position.x,1.947,-.304)
  if(!p.unplugged?.includes('gmlead')&&(i===5||p.mount!=='Upright'))cable(group(objects,0,0,0,'inspect:gmlead'),[[.282,1.432,0],[.611,1.205,-.26],[.656,.483,-.879],[.901,.179,-1.692],[2.292,.136,-1.822],[2.486,.589,-1.131]],.048,black)
 }
 function init(){
  accessories(api,i,p,display,write,isoColor)
  if(i===1){board();return}
  if(i===5){
   polar()
   for(const side of [-1,1])if(!['Both',side<0?'Sr 1':'Sr 2'].includes(p.position)){
    carrier(null,'',side)
   }
  }
  if(i===6&&p.mount==='Upright'){upright();counter();tray();return}
  if(i===6)rail()
  if(i!==4||p.train!=='Periodic')detector()
  if(i===1)tablet(2.836,1.466,0)
  if(i===2)supply()
  if(i===3){
   if(mca)analyzer()
   else{
    rack()
    const mon=group(objects,1.842,0,1.075,'signal')
    box(mon,0,.082,0,2.36,.155,.952,navy,.045)
    box(mon,0,.452,-.08,.64,.79,.12,steel,.05)
    const face=group(mon,0,.887,.038,'signal');face.rotation.x=-.38
    box(face,0,0,0,2.52,1.37,.166,navy,.068)
    display(face,0,0,.087,2.36,1.201,(a,w,h,{q,records})=>{
     a.fillStyle='#0d2136';a.fillRect(0,0,w,h)
     if(unpowered(1))return
     write(a,q.iso+'  /  '+(q.source==='Source on'?'GROSS':'BACKGROUND')+'   ·   SCA',18,31,25)
     const rows=records.map(r=>r.row).filter(r=>r[0]===q.iso&&r[2]===(q.source==='Source on'?'gross':'background'))
     const peak=Math.max(1,...rows.map(r=>r[3]))
     a.fillStyle='#294762'
     for(let j=0;j<5;j++)a.fillRect(20,58+49*j,560,1)
     a.fillStyle='#3ce1df'
     for(const r of rows){let v=r[3]/peak*191;a.fillRect(17+r[1]*169,255-v,3.6,v)}
     a.fillStyle='#ffb447';a.fillRect(17+q.blv*169,49,3,210)
     write(a,'0',16,276,18);write(a,'3.30 V',516,276,18)
    })
    port(objects,4.83,.834,-1.926,navy,'inspect:loggerData').scale.setScalar(.78)
    if(!p.unplugged?.includes('loggerData'))cable(group(objects,0,0,0,'inspect:loggerData'),[[1.842,.665,.951],[3.116,.17,.562],[4.69,.116,-.92],[4.83,.493,-1.439],[4.83,.834,-1.804]],.03,black)
   }
  }
  if(i===4){
   rack();oscilloscope()
   if(p.train==='Periodic'){
    const t=group(objects,-1.94,0,-.37,'train')
    housing(t,5.87,1.02,1.86)
    text(t,-2.024,.867,1.01,1.339,.145,'TEST PULSER')
    key(t,-2.29,.47,1.03,.714,.31,p.pulserOff||unpowered(2)?'OFF':'ON','pulser',p.pulserOff||unpowered(2)?navy:cyan)
    key(t,-1.566,.47,1.03,.666,.31,p.period+' µs','tune:period')
    if(api.training)key(t,1.77,.835,1.03,1.3,.18,'DETECTOR','train',navy)
    port(t,-.85,.734,1.03,blue,'wire:0')
    text(t,-.85,.344,1.029,.47,.112,'OUT')
    for(let j=0;j<4;j++){
     let x=-.22+j*.804
     key(t,x,.475,1.021,.54,.231,p.wires[j]?'LINK':'OPEN','wire:'+j,p.wires[j]?blue:red)
     text(t,x,.859,1.02,.62,.114,['INPUT','SHAPE','WINDOW','COUNT'][j])
     cyl(t,x+.225,.478,1.041,.05,.06,p.wires[j]?cyan:red,'z')
    }
   }else{
   const t=group(objects,-1.21,0,1.558,'train')
   shadow(t,0,0,3.06,1.34);box(t,0,.266,0,2.025,.502,.91,navy,.065)
   text(t,0,.529,0,1.56,.256,'TEST PULSER',chalk,true)
   key(t,-.512,.271,.49,.801,.263,p.train==='Periodic'?'ON':'OFF','train',p.train==='Periodic'?cyan:blue)
   key(t,.44,.271,.49,.882,.263,'PULSER','train',black)
  }
  }
  if(i>=5)counter()
  tray()
 }
 function place(q){
  for(let {arm,side,rail,dock,shoe,guide} of arms){
   if(guide){guide.rotation.z=q.angle*Math.PI/180;continue}
   if(dock){
    dock.rotation.y=side*q.angle*Math.PI/180
    arm.scale.x=visual(q.distance)+.254;shoe.position.x=-arm.scale.x
    continue
   }
   arm.rotation.y=side*q.angle*Math.PI/180
   if(!rail)arm.scale.x=visual(q.distance)
  }
 }
 return {init,carrier,place,focus(name){
  // Isolate a module in close-up so the detector cannot obscure its jacks.
  const solo=['NIM rack','Oscilloscope','MCA','Rate meter','HV supply','GM counter','Count logger','Spectrum monitor','GM tube B','GM sensor','NaI(Tl) · PMT'].includes(name)
  for(const part of objects.children)part.visible=!solo||part.name===name
 },feed(v){for(let fn of live)fn(v)}}
}
