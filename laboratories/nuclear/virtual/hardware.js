// Bench additions. Axes in scene units. No physical dimensions inferred.
export function accessories(api,i,p,display,write,isoColor){
 const {group,objects,box,cyl,cable,text,panel,shadow}=api
 const steel=0xa2b1c2,ink=0x15263c,blue=0x145dbc,teal=0x008d91,amber=0xffa121
 const off=p.unplugged?.includes('feed0')
 const test=i===4&&p.train==='Periodic',mca=i===3&&p.mode==='MCA'
 function pad(g,w,d){
  shadow(g,0,0,w*1.34,d*1.57,.55)
  box(g,0,.079,0,w,.146,d,ink,.051)
  box(g,0,.154,0,w-.086,.028,d-.074,0x475f7c,.011)
 }
 function socket(g,x,y,z){
  cyl(g,x,y,z,.096,.143,steel,'z')
  cyl(g,x,y,z+.074,.072,.1,ink,'z')
 }
 // Rear power bar with separate, selectable supply leads.
 const feeds=[[],[[2.91,.46,.45]],[[1.655,.56,-1.16],[1.67,2.48,-1.16],[4.06,.48,-1.18]],mca?[[1.49,2.04,-1.1],[1.77,.67,-1.26],[4.03,.65,-.48]]:[[1.84,.65,-3.58],[1.82,.78,.86]],[[test?-1.91:-.23,test?1.62:.72,test?-1.13:-2.86],[3.35,.75,-.69],...(test?[[-1.91,.55,-1.32]]:[])],[[3.18,.36,-1.16]],[[2.97,.38,-1.17]]][i]
 let z=i===3&&!mca?-4.16:i===4&&!test?-3.47:-2.22
 let bus=group(objects,3.68,0,z,'inspect:feed0')
 pad(bus,2.07,.44)
 for(let j=0;j<3;j++){
  let x=3.68+(j-1)*.58
  const outlet=feeds[j]?group(bus,0,0,0,'inspect:feed'+j):bus
  box(outlet,x-3.68,.178,0,.44,.03,.31,steel,.013)
  for(let a of [-1,1])cyl(outlet,x-3.68+a*.08,.197,0,.032,.013,ink)
  if(!feeds[j])continue
  let lead=group(objects,0,0,0,'inspect:feed'+j),[u,v,w]=feeds[j]
  box(lead,u,v,w,.25,.19,.182,ink,.027)
  if(!p.unplugged?.includes('feed'+j)){
   box(lead,x,.274,z,.331,.169,.255,ink,.033)
   cable(lead,[[x,.32,z],[x,.449,z+.22],[x-.47,.128,z+.48],[u+.31,.103,w-.44],[u,v,w-.18],[u,v,w]],.04,ink)
  }
 }
 if(i===1){
  // Clamp, rod and case saddle on the logger stand.
  let bracket=group(objects,2.9,0,.24,'inspect:small')
  box(bracket,0,.51,.03,1.03,.42,.26,blue,.044)
  cyl(bracket,0,.55,.214,.071,1.088,steel,'x').userData.part='rod'
  for(let d of [-1,1]){
   box(bracket,d*.53,.54,.148,.13,.51,.3,ink,.023).userData.part='jaw'
   cyl(bracket,d*.53,.812,.166,.12,.132,steel)
  }
  let bias=group(objects,1.598,1.211,1.23,'inspect:bias')
  if(api.training){const sw=group(bias,0,.46,0,'gmBias');sw.userData.key=true;box(sw,0,0,0,.47,.133,.39,p.biasOff?0xd87913:0x009676,.028);text(sw,0,0,.2,.385,.095,'HV','#ffffff')}
  box(bias,0,.194,0,.94,.386,.48,ink,.045)
  text(bias,0,.19,.244,.797,.174,p.biasOff||off?'HV OFF':'500 V',p.biasOff||off?'#ffb16b':'#83f6d6')
 }
 if(i===2){
  let pre=group(objects,-.145,1.432,.388,'inspect:pre')
  box(pre,0,0,0,.56,.362,.279,0x1b385a,.03)
  text(pre,0,0,.145,.483,.118,'PRE','#f1f8ff')
  cyl(pre,-.196,.105,.147,.021,.016,0x19d4a4,'z')
  let ruler=group(objects,-3.52,.059,.791,'inspect:scale')
  box(ruler,0,0,0,3.1,.086,.3,steel,.022)
  for(let j=0;j<=30;j++)box(ruler,j*.099-1.485,.046,.057,.012,.01,j%5?.076:.166,ink)
  text(ruler,0,.052,-.061,1.74,.09,'DISTANCE    /    cm','#102f52',true)
 }
 if(mca){
  const g=group(objects,-1.36,.26,0,'inspect:jack')
  box(g,0,.054,0,1.764,.106,1.24,blue,.032)
  for(let d of [-1,1])for(let j of [-1,1])box(g,0,.276,d*.506,1.566,.065,.064,steel).rotation.z=j*.223
  box(g,0,.503,0,1.765,.095,1.233,steel,.03)
  cyl(g,.804,.266,.064,.119,.38,ink,'x')
 }
 if(i===4){
  const pad=group(objects,test?-3.81:-3.73,0,test?1.64:1.78,'paper')
  pad.rotation.y=.136
  box(pad,0,.034,0,1.865,.047,1.413,blue,.015)
  panel(pad,0,.062,0,1.756,1.332,(a,w,h)=>{
   a.fillStyle='white';a.fillRect(0,0,w,h)
   for(let n=0;n<51;n++){a.fillStyle=n%5?'#cce2ed':'#90b2cc';a.fillRect(10+n*20,132,3,600);if(n<=30)a.fillRect(10,132+n*20,1000,3)}
   a.fillStyle='#154181';a.font='bold 73px Arial';a.fillText('SAVE TRACES',76,95)
  },true)
  cyl(pad,.36,.109,.166,.046,1.25,blue,'x').rotation.y=.47
  let ps=group(objects,test?-1.94:-.23,test?4.12:3.2,test?-.37:-2.1,'power')
  box(ps,0,.105,0,2.393,.208,.748,ink,.035)
  text(ps,0,.106,.38,2.02,.126,p.power&&!off?'NIM  /  SUPPLY ON':'NIM  /  POWER OFF',p.power&&!off?'#83f6d6':'#ffb16b')
 }
 if(i===5||i===6){
  let g=group(objects,i===5?4.24:3.75,0,1.834,'inspect:bias')
  pad(g,1.62,.876)
  const cover=group(g);cover.userData.part='cap'
  cyl(cover,-.456,.29,0,.245,.234,steel);cyl(cover,-.456,.419,0,.213,.036,ink)
  text(cover,-.456,.447,0,.318,.131,'CAP','#bfe2ff',true)
  box(g,.306,.195,0,.834,.052,.615,ink,.022)
  text(g,.306,.226,0,.734,.202,p.biasOff||off?'OFF':'500 V','#7ef6cb',true)
  text(g,.306,.226,-.206,.735,.105,'BIAS','#f3faff',true)
 }
 // Efficiency stopwatch and forceps are inspector-only accessories.
 // Storage slot for single-source configurations.
 if(i===1||i===2||i===4&&!test){
  let tray=group(objects,i===4?-3.57:-3.45,0,i===1?1.1:i===2?1.79:-1.65,'expose')
  tray.userData.part='case'
  pad(tray,1.74,.891)
  box(tray,0,.438,-.41,1.685,.634,.089,blue,.033).rotation.x=-.27
  text(tray,0,.45,-.35,1.397,.124,i===1?'SAMPLE':p.iso,'#ffffff')
  cyl(tray,0,.189,0,.32,.068,ink)
  if(p.source!=='Source on')cyl(tray,0,.262,0,.265,.116,api.training&&i===2?isoColor(p.iso):amber).userData.stored=p.iso
  if(i===1)cyl(tray,.584,.286,0,.174,.219,steel).userData.part='cap'
 }
}

