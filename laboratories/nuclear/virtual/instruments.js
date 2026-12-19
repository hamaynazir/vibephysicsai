import {scope} from './analysis.js'

export function instruments(api,i,p){
 const {objects,group,box,cyl,cable,panel,text,shadow,label,knob,socket,screen,visual}=api
 const navy=0x162740,blue=0x164dac,cyan=0x008ca8,black=0x101922,white=0xe9eff7,steel=0xa2b1c2,orange=0xff8818,red=0xc42b25
 const live=[],arms=[],ink='#192d49',chalk='#f4faff'
 const gm=[1,5,6].includes(i),mca=i===3&&p.mode==='MCA'
 const isoColor=s=>s==='Co-60'?0x0a9488:s==='Na-22'?0x8253cc:orange
 function display(g,x,y,z,w,h,paint){
  const map=panel(g,x,y,z,w,h,()=>{}).material.map,c=map.image,a=c.getContext('2d')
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
  box(b,0,0,0,w,h,.091,color,.039)
  text(b,0,0,.051,w*.87,Math.min(.132,h*.62),title,fg)
 }
 function dial(g,x,y,z,r,title,k){
  let d=group(g,x,y,z,'tune:'+k)
  knob(d,0,0,0,r)
  const rotate=q=>d.rotation.z=2.25-4.5*Math.min(1,(k==='amplification'?(q[k]-.95)*10:q[k])/({gain:80,blv:3.3,window:.1,scale:10,time:10,lower:5,upper:10,threshold:1.6,gate:60,shape:3,pulse:120}[k]||1))
  rotate(p);live.push(({q})=>rotate(q))
  const units={upper:'V',window:'V',threshold:'',lower:'V',blv:'V'}
  const caption=k in units?k==='blv'||k==='lower'?title:title+' '+p[k]+units[k]:title
  text(g,x,y-r*1.52-.056,z,.57,.093,caption)
 }
 function port(g,x,y,z,color,action=''){
  const t=group(g,x,y,z,action);socket(t,0,0,0,color);return t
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
 function polar(){
  const plate=group(objects,-2.37,.085,0,'Geometry')
  shadow(objects,-2.36,0,7.8,6.9,.44)
  if(i===1)box(plate,0,0,0,5.58,.15,5.53,black,.063)
  else cyl(plate,0,0,0,2.78,.15,navy)
  panel(plate,0,.079,0,5.54,5.54,(a,w,h)=>{
   a.translate(w/2,h/2);a.strokeStyle=i===1?'#95acbc':'#acc4d4';a.fillStyle=chalk
   a.lineWidth=2;a.textAlign='center';a.font='bold 23px Arial'
   for(let d of [1,2,3,5,10,15]){
    a.beginPath();a.arc(0,0,visual(d)*w/5.54,0,2*Math.PI);a.stroke()
   }
   for(let j=0;j<360;j+=2){
    let t=j*Math.PI/180,r=j%10?449:88
    let x=-Math.cos(t),y=Math.sin(t)
    a.beginPath();a.moveTo(x*r,y*r);a.lineTo(471*x,471*y);a.stroke()
    if(j%10===0&&Math.abs(y)<.98)a.fillText(Math.min(j,360-j)+'°',493*x,493*y+8)
   }
   a.fillStyle='#45ccea';a.fillRect(-468,-3,936,6)
  },true)
  if(i===5)cyl(plate,0,.118,0,.23,.095,steel)
 }
 function rail(){
  let g=group(objects,-2.348,0,0,'Distance rail')
  shadow(objects,-2.44,0,7,2,.45)
  box(g,1.19,.13,0,2.56,.2,1.14,navy,.05)
  let arm=group(g);arms.push({arm,side:1,rail:true})
  box(arm,-1.364,.136,0,2.94,.145,.95,steel,.035)
  for(let z of [-.28,.28])box(arm,-1.36,.22,z,2.91,.069,.056,navy)
  panel(arm,-1.366,.135,.482,2.94,.14,(a,w,h)=>{
   a.fillStyle='#f6fafc';a.fillRect(0,0,w,h);a.fillStyle=ink
   a.font='bold 35px Arial';a.textAlign='center'
   for(let n=0;n<=150;n++){
    let x=w*(2.836-visual(n/10))/2.94
    if(n%10===0&&[0,1,2,3,4,5,7,10,15].includes(n/10))a.fillText(n/10,x,h-6)
    a.fillRect(x,0,2,n%10?n%5?16:29:45)
   }
   a.fillText('cm',w-98,h*.67)
  })
  cyl(g,0,.255,0,.158,.08,blue)
 }
 function carrier(g,name,side){
  const isotope=i===1?'β sample':i===5?'Sr-90':p.iso,color=isoColor(isotope)
  shadow(g,0,0,1.22,1.37)
  if(i===5){
   let arm=group(objects,-2.348,.218,0,name)
   box(arm,-.53,0,0,1,.085,.18,side<0?cyan:blue,.022)
   arms.push({arm,side});g.scale.z=.75
  }
  if(i===1||i===5)cyl(g,0,.266,0,.36,.193,steel)
  else box(g,0,i===6?.337:i===3?.422:.126,0,.57,.236,.83,i===6?blue:navy,.053)
  cyl(g,0,.794,0,.066,1.075,steel);cyl(g,0,.5,0,.119,.26,black)
  if(!gm){
   cyl(g,0,1.432,0,.43,.25,navy,'x');cyl(g,.132,1.432,0,.374,.105,steel,'x')
  }else box(g,0,1.43,0,.143,.78,.82,steel,.044)
  cyl(g,.165,1.432,0,.31,.138,color,'x');cyl(g,.237,1.432,0,.196,.022,0xf3c04c,'x')
  cyl(g,.254,1.432,0,.087,.017,black,'x')
  box(g,-.05,1.418,.399,.5,.371,.081,color,.023)
  text(g,-.05,1.43,.444,.445,.148,i===5?'Sr '+(side<0?1:2):isotope,color===orange?ink:chalk)
  if(i===6)text(g,0,.335,.42,.46,.114,isotope,chalk)
 }
 function tray(){
  const options=i===3?['Co-60','Na-22']:i===6?['Sr-90','Na-22']:i===5?['Sr 1','Sr 2']:null
  if(!options)return
  const g=group(objects,i===5?1.45:i===3?-1.43:-1.14,0,i===5?1.82:i===3?1.26:1.54)
  shadow(g,0,.12,3,1.69);box(g,0,.17,0,2.06,.318,.91,navy,.055)
  for(let j=0;j<2;j++){
   const title=options[j],a=j-.5,selected=i===5?p.position==='Both'||p.position===title:p.iso===title&&p.source==='Source on'
   const b=group(g,a,0,0,i===5?'sr:'+(j+1):'isotope:'+title)
   cyl(b,0,.347,0,.352,.075,steel);cyl(b,0,.39,0,.31,.048,black)
   if(!selected){cyl(b,0,.467,0,.273,.11,isoColor(title));cyl(b,0,.529,0,.15,.012,steel)}
   else text(b,0,.427,0,.44,.118,'IN USE','#82fbe1',true)
   key(b,0,.178,.47,.88,.216,title,b.name,selected?cyan:blue)
  }
 }
 function detector(){
  const name=i===1?'GM sensor':gm?'GM tube B':'NaI(Tl) · PMT'
  const g=group(objects,-1.13,0,0,name)
  shadow(objects,-1.12,0,3.6,2.04,.52)
  if(i===3&&!mca){
   const alloy=0xa2b1c2
   shadow(objects,-2.56,.04,6.985,2.7,.62)
   box(objects,-2.6,.141,0,5.55,.18,1.09,alloy,.047)
   for(let x of [-5.13,-.085])for(let z of [-.44,.44])cyl(objects,x,.047,z,.116,.094,black)
   for(let z of [-.35,.35])box(objects,-2.6,.234,z,5.43,.008,.076,navy)
   panel(objects,-3.13,.149,.558,4.02,.127,(a,w,h)=>{
    a.fillStyle='#e5e8e9';a.fillRect(0,0,w,h);a.fillStyle='#374354'
    a.font='bold 34px Arial';a.textAlign='center'
    for(let k=5;k<=150;k++){
     const x=w*(5.14-2.348-visual(k/10))/4.02
     a.fillRect(x,0,2,k%10?k%5?h*.32:h*.47:h*.58)
     if([10,20,30,50,80,100,150].includes(k))a.fillText(k/10,x,h-2)
    }
    a.fillText('cm',.805*w,h*.7)
   })
   for(let z of [-.46,-.21,.21,.46])cyl(objects,-2.6,.245,z,.058,5.39,alloy,'x')
   for(let x of [-.89,.448]){
    box(g,x,.55,0,.257,.65,.841,black,.056)
    cyl(g,x,.704,.438,.074,.069,alloy,'z')
   }
   cyl(g,-.345,1.432,0,.566,1.715,alloy,'x')
   cyl(g,.795,1.432,0,.487,.701,black,'x')
   for(let x of [-1.196,-1.129,.432,.519,1.135])cyl(g,x,1.432,0,x<.5?.584:.50,.047,x===.432?black:alloy,'x')
   cyl(g,1.177,1.432,0,.316,.187,navy,'x')
   for(let k=0;k<8;k++)cyl(g,.875+.035*k,1.432,0,.493,.013,k%2?navy:black,'x')
   for(let z of [-.17,.17])cyl(g,1.3,1.43,z,.106,.214,alloy,'x')
   text(g,-.37,1.655,.54,.61,.171,'NaI(Tl)')
   text(g,-.37,1.483,.583,1.29,.122,'Scintillator + PMT')
  }else if(!gm){
   box(g,.05,.121,-.27,1.46,.213,1.42,navy,.077)
   cyl(g,.16,1.41,-.68,.065,2.47,steel);cyl(g,.16,.365,-.68,.152,.31,blue)
   box(g,.16,1.43,-.649,.28,.34,.62,black,.045)
   cyl(g,.16,1.43,-.991,.12,.2,blue,'z')
   cyl(g,-.806,1.432,0,.504,.81,black,'x')
   cyl(g,.386,1.432,0,.418,1.59,0x1c2330,'x')
   cyl(g,.967,1.432,0,.44,.5,0x133374,'x')
   for(let x of [-1.191,-.432,-.389,.734,1.18])cyl(g,x,1.432,0,x<-.4?.511:.448,.037,steel,'x')
   cyl(g,1.091,1.432,0,.445,.063,0xffce30,'x')
   cyl(g,.152,1.432,0,.495,.192,blue,'x')
   box(g,.152,1.136,.379,.245,.18,.183,black,.028);cyl(g,.154,1.136,.51,.08,.152,steel,'z')
   text(g,-.809,1.439,.51,.655,.147,'NaI(Tl)',chalk);text(g,.494,1.44,.424,.35,.11,'PMT',chalk)
   for(let z of [-.17,.17])cyl(g,1.3,1.43,z,.106,.214,steel,'x')
  }else{
   box(g,0,i===1?.38:.26,0,1.03,.2,.85,navy,.051)
   cyl(g,-.13,.78,0,.075,.92,steel);cyl(g,-.13,.537,0,.118,.205,blue)
   cyl(g,-.13,1.432,0,.278,.246,navy,'x');cyl(g,-.13,1.224,.213,.076,.183,steel,'z')
   cyl(g,-.205,1.432,0,.213,2,steel,'x')
   for(let a of [-1.194,-1.11,.456])cyl(g,a,1.432,0,.222,.043,black,'x')
   if(i===6&&p.radius>.675)cyl(g,-1.203,1.432,0,.019+.187*p.radius/.675,.05,steel,'x')
   cyl(g,-1.231,1.432,0,i===6?.187*p.radius/.675:.188,.015,black,'x')
   if(i===1){
    box(g,.937,1.432,0,1.266,.76,.747,blue,.094)
    box(g,.939,1.432,.37,1.148,.654,.067,0xcbd7e6,.044)
    text(g,.919,1.557,.41,.98,.113,'RADIOACTIVITY')
    cyl(g,.696,1.327,.416,.091,.035,cyan,'z')
    key(g,1.161,1.314,.423,.4,.22,'RUN','AUTO')
   }else{
    cyl(g,.704,1.432,0,.228,.485,navy,'x')
    for(let j=0;j<7;j++)cyl(g,.992+.06*j,1.432,0,.16-j*.015,.054,j<2?steel:black,'x')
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
   const series=records.map(e=>e.row).filter(row=>!mca||row[0]===q.iso&&row[2]===(q.source==='Source on'?'gross':'background')).slice(mca?-256:-100)
   const values=series.map(row=>row.at(-1))
   a.fillStyle='#f4fbff';a.fillRect(0,0,w,h);a.fillStyle='#14365f';a.fillRect(0,0,w,55)
   write(a,mca?q.iso+'    /    MCA':'GATE HISTORY',21,28,26)
   write(a,q.gate+' s',575,28,26,'#76f7ed',120,'right')
   write(a,(n??'—')+' counts',20,101,44,ink,325)
   write(a,mca?'Bin '+(Math.floor(q.blv*64)+1):records.length+' gates',575,105,25,'#1158ad',192,'right')
   a.fillStyle='#d2e3f0'
   for(let k=0;k<4;k++)a.fillRect(24,148+k*46,550,2)
   let max=Math.max(...values,1),step=550/(mca?256:100)
   for(let j=0;j<values.length;j++){
    let ht=values[j]/max*138
    a.fillStyle=mca?'#058e9f':'#2162d2'
    a.fillRect(24+step*(mca?Math.round(series[j][1]*64):j),288-ht,step*.88,ht)
   }
  })
  key(g,-1.255,-.843,.152,1.2,.332,mca?'ACQUIRE':'RUN 100','AUTO',cyan)
  key(g,0,-.843,.152,1.12,.332,'STOP','STOP')
  key(g,1.224,-.843,.152,1.1,.332,'GATE  ±','tune:gate',navy)
  label(name,x,y+1.22*scale,z)
 }
 function supply(){
  const g=group(objects,1.644,0,-.18,'HV supply')
  housing(g,2.61,1.87,1.95)
  text(g,0,1.756,1.039,1.92,.126,'HIGH VOLTAGE     DC')
  box(g,-.261,1.297,1.057,1.38,.584,.116,black,.042)
  let volts=screen(g,-.261,1.297,1.124,1.291,.517,'900')
  live.push(({q})=>volts(String(Math.round(q.kv*1000))))
  text(g,.666,1.305,1.041,.26,.28,'V')
  key(g,-.714,.681,1.085,.391,.332,'−','step:kv:-1',orange,ink)
  key(g,-.198,.681,1.085,.391,.332,'+','step:kv:1',orange,ink)
  text(g,-.474,.423,1.039,.691,.088,'10 V / STEP')
  port(g,.657,.666,1.082,red,'tune:kv')
  cable(objects,[[.27,1.43,-.17],[.431,1.22,.17],[.451,.298,1.15],[.91,.124,1.596],[2.22,.312,1.432],[2.301,.666,1.06]],.046,red)
  label(g.name,1.55,2.05,0)
  const s=group(objects,4.002,0,-.182,'Rate meter')
  housing(s,1.963,2.325,1.954)
  text(s,0,2.195,1.04,1.314,.135,'PULSE SCALER')
  meter(s,0,1.782,1.059,1.386,.409,({n})=>n??'—')
  dial(s,.352,1.09,1.063,.179,'THRESHOLD','threshold')
  key(s,-.373,1.142,1.082,.542,.289,'GATE','START')
  key(s,-.373,.69,1.082,.542,.27,p.source==='Source on'?'GROSS':'BKG','expose',cyan)
  port(s,.376,.523,1.072,navy,'signal')
  cable(objects,[[.27,1.43,.17],[.307,.885,.645],[.248,.136,1.638],[2.36,.067,1.97],[4.268,.211,1.657],[4.378,.523,1.065]],.04,navy)
  label(s.name,3.99,2.48,0)
 }
 function rack(){
  const electronics=i===4,width=electronics?3.63:7.23
  let g=group(objects,electronics?-.23:1.82,electronics?.24:.22,electronics?-2.1:-2.81,'NIM rack')
  if(electronics)box(g,0,-.12,0,width+.1,.24,1.68,steel,.03)
  if(!electronics){
   box(g,0,-.12,0,width+.17,.244,2.02,steel,.07)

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
  const pitch=(width-.52)/5
  const names=electronics?['HV','PRE','AMP','SCA','COUNT']:['HV SUPPLY','PREAMP','SHAPING AMP','SCA','SCALER'],colors=[red,blue,cyan,0x6a42ad,blue]
  for(let j=0;j<5;j++){
   let b=group(g,(j-2)*pitch,0,0,electronics?'patch':'NIM rack')
   box(b,0,1.53,.811,pitch-.024,2.577,.102,white,.016)
   box(b,0,2.538,.867,pitch-.034,.292,.03,colors[j])
   text(b,0,2.539,.89,pitch-.082,electronics?.137:.161,names[j],chalk)
   for(let y of [.341,2.737])for(let sign of [-1,1]){
    let x=sign*(pitch*.5-.112)
    cyl(b,x,y,.878,.043,.028,steel,'z')
    box(b,x,y,.897,.057,.011,.006,navy).rotation.z=sign*.64
   }
   const field=(y,get)=>meter(b,0,y,.891,pitch-.107,.238,get)
   if(!j){
    field(2.112,({q})=>electronics?(q.power?'ON':'OFF'):Math.round(q.kv*1000)+' V')
    key(b,0,1.597,.917,pitch-.225,.263,electronics?'PWR':'BIAS ±',electronics?'power':'tune:kv',p.power?cyan:navy)
    text(b,0,1.204,.877,pitch-.104,.101,electronics?'BIAS':'DC   /   kV')
    port(b,0,.68,.891,red,electronics?'power':'NIM rack')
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
    const jack=(x,k)=>port(b,x,.611,.888,colors[j],electronics?'wire:'+k:'NIM rack').scale.setScalar(.79)
    jack(input,j-1);text(b,input,.794,.873,.162,.074,'IN')
    if(j<4){
     jack(output,j);text(b,output,.794,.873,.198,.074,'OUT')
     if(!electronics||p.wires[j])cable(group(b,0,0,0,electronics?'wire:'+j:''),[[output,.611,1.023],[output,.395,1.29],[pitch*.51,.286,1.381],[pitch+input,.39,1.31],[pitch+input,.611,1.023]],.031,j%2?blue:orange)
    }
   }
  }
  const end=g.position.x-pitch*1.245,z=g.position.z+1.025
  if(!electronics||p.wires[0])cable(objects,[[.27,1.43,.17],[.375,1,.62],[.431,.299,1.221],[end,.268,z+.44],[end,.611+g.position.y,z]],.036,navy)
  cable(objects,[[.27,1.43,-.17],[.328,1.12,.19],[.269,.473,.996],[g.position.x-2*pitch,.48,z+.323],[g.position.x-2*pitch,.68+g.position.y,z+.04]],.04,red)
  label(g.name,g.position.x,2.95+g.position.y,g.position.z)
 }
 function analyzer(){
  let g=group(objects,1.53,0,-.343,'MCA')
  housing(g,2.334,1.583,1.843)
  text(g,0,1.409,.984,1.781,.132,'MULTICHANNEL')
  text(g,0,1.162,.984,1.71,.11,'ANALYZER')
  for(let j=-1;j<=1;j++){
   port(g,j*.598,.762,1.015,j?navy:blue,j===0?'AUTO':'MCA')
   text(g,j*.598,.445,.986,.49,.096,['IN','START','OUT'][j+1])
  }
  cable(objects,[[.27,1.43,.17],[.381,1,.81],[.53,.329,1.261],[.914,.441,1.319],[.932,.762,.844]],.045,navy)
  cable(objects,[[2.128,.762,.844],[2.192,.327,1.341],[3.232,.098,1.551],[3.77,.128,.59],[3.88,.599,-.54]],.039,blue)
  label('MCA',1.44,1.78,0)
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
   a.restore()
   write(a,q.probe,15,26,29,'#ffda42',226)
   write(a,q.compare,276,26,29,'#37effb',195)
   write(a,s.found?'TRIG':'FREE',585,26,26,chalk,110,'right')
   write(a,q.scale+' V/div',14,H-25,27);write(a,q.time+' μs/div',578,H-25,27,chalk,236,'right')
  })
  key(g,1.067,2.158,.761,.432,.227,'CH 1','probe',0xffc42c,ink)
  key(g,1.583,2.158,.761,.432,.227,'CH 2','compare',cyan)
  dial(g,1.079,1.71,.758,.146,'V/DIV','scale')
  dial(g,1.586,1.71,.758,.146,'μs/DIV','time')
  key(g,1.339,1.134,.766,.856,.213,'TRIGGER','signal',blue)
  for(let j of [0,1]){
   let x=1.052+j*.52
   port(g,x,.665,.758,j?cyan:orange,j?'compare':'probe')
   cable(scopeUnit,[[x+3.343,.665,1.183],[x+3.343,.369,1.581],[3.873,.099,1.864+j*.239],[1.169,.089,1.877+j*.21],[.734-j*.28,.118,.343],[-.23+j*.62,.851,-1.075]],.036,j?cyan:0xe99a12)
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
   write(a,i===5?q.position:q.source==='Source on'?q.iso:'Background',20,46,43,ink,331)
   write(a,q.gate+' s',575,46,42,ink,185,'right')
   write(a,n??'—',576,159,158,'#162b2c',548,'right')
   write(a,i===5?(last?.lost!=null?last.lost+' missed':'Losses —'):q.distance+' cm   '+q.angle+'°',22,267,43,ink,548)
  })
  key(g,.591,.291,.411,.416,.352,'+','step:gate:1',blue)
  key(g,.591,-.313,.411,.416,.352,'−','step:gate:-1',navy)
  text(g,.59,.012,.409,.442,.111,'TIME','#3acbea')
  for(let [x,y,title,act,col] of [[1.105,.296,'AUTO','AUTO',blue],[1.626,.296,'STOP','STOP',navy],[1.382,-.342,'START','START',orange]]){
   let k=group(g,x,y,.415,act)
   cyl(k,0,0,0,.216,.102,col,'z')
   text(k,0,0,.054,.371,.101,title,col===orange?ink:chalk)
  }
  key(g,-.796,-.804,.419,1.955,.224,i===5?'VIEW  EVENTS':'SCAN  DISTANCE',i===5?'signal':'distanceScan',cyan)
  label('GM counter',base.position.x,1.947,-.304)
  cable(objects,[[.282,1.432,0],[.611,1.205,-.26],[.656,.483,-.879],[.901,.179,-1.692],[2.292,.136,-1.822],[2.486,.589,-1.131]],.048,black)
 }
 function init(){
  if(i===1||i===5)polar()
  if(i===6)rail()
  detector()
  if(i===1)tablet(2.836,1.466,0)
  if(i===2)supply()
  if(i===3)mca?analyzer():rack()
  if(i===4){
   rack();oscilloscope()
   const t=group(objects,-1.21,0,1.558,'train')
   shadow(t,0,0,3.06,1.34);box(t,0,.266,0,2.025,.502,.91,navy,.065)
   text(t,0,.529,0,1.56,.256,'TEST PULSER',chalk,true)
   key(t,-.512,.271,.49,.801,.263,p.train==='Periodic'?'ON':'OFF','train',p.train==='Periodic'?cyan:blue)
   key(t,.44,.271,.49,.882,.263,p.period+' μs','tune:period',black)
  }
  if(i>=5)counter()
  tray()
 }
 function place(q){
  for(let {arm,side,rail} of arms){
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
