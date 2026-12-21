// V4 pre-render audit. Each occurrence has its own location and quantity.
// Assemblies are intentionally split into their functional subassemblies.
export const sources={
 C:'University manual, PDF pp. 4–5',V:'University manual, PDF pp. 8–9',S:'University manual, PDF p. 13 Fig. 1 and p. 14',E:'University manual, PDF pp. 17–21',D:'University manual, PDF pp. 22–24',F:'University manual, PDF pp. 25–27',
 A:'P1314500 pp. 2–3',M:'P2524215 pp. 8–10',R:'P2524101 pp. 7–8',X:'Representative teaching integration'
}
export const refs={A:'https://pro-lehrsysteme.ch/assets/p1314500e.pdf.pdf#page=2',M:'https://phywe-itemservice.s3.eu-central-1.amazonaws.com/sites/DMS-Phywe/PROD/de-DE/item/phy_itemtestinstruction/P2/P2524215/P2524215_en.pdf#page=8',R:'https://phywe-itemservice.s3.eu-central-1.amazonaws.com/sites/DMS-Phywe/PROD/de-DE/item/phy_itemtestinstruction/P2/P2524101/P2524101_en.pdf#page=7'}
export const titles=['','Counting statistics','Operating voltage','Gamma spectroscopy','Nuclear electronics','Dead time','Efficiency']
export function inventory(i,p={},equipment=[]){
 const list=[],course=' CVSEDF'[i],gm=[1,5,6].includes(i),mca=i===3&&p.mode==='MCA',test=i===4&&p.train==='Periodic'
 const add=(id,name,shape,role,link,action='',article='',ref=course,qty=1,axis='Bench',old='partial')=>{
 const cat=article&&equipment.find(e=>e.article===article)
 list.push({id,name,shape,role,link,action,article,qty,axis,old,ref:sources[ref],url:cat?.url||refs[ref]||'',manufacturer:article?'PHYWE reference':'Unidentified',dimensions:({cap:'Unverified',pmt:'PMT dimensions unverified',bias:'Integrated · unverified',gmlead:'500 mm',scale:i===6?'1 m nominal · compressed':null})[id]||cat?.dimensions||({'02030-00':'100 mm','07542-11':'750 mm','02074-00':'160 × 130 mm'}[article])||'Unverified',status:article?'Representative · catalogue reference':'Representative · identity unresolved'})
 }
 const lead=(id,name,link,kind='signal',ref=course,article='',qty=1)=>add(id,name,kind,kind==='power'?'Energizes the receiving unit':kind==='bias'?'Supplies detector potential':kind==='data'?'Transfers digitized bins':'Carries pulses between stages',link,'',article,ref,qty,'Routed',kind==='power'?'absent':'partial')
 if(!test){
 const opts=[[],['Unspecified counting source'],['Na-22'],['Na-22','Co-60'],['Co-60'],['Sr-90 A','Sr-90 B'],['Sr-90','Na-22']][i]
 opts.forEach((s,k)=>add('sample'+k,s+' · simulated source','source',i===5?'Independent contribution at fixed offset':'Provides the selected radiation field','Carrier → detector face',i===5?'sr:'+(k+1):i===3||i===6?'isotope:'+s:'expose','',' CVSEDF'[i],1,i===5?(k?'Positive':'Negative')+' angle':'Facing window','present'))
 add('holder','Source holder'+(i===1?' on fixing magnet':''),'holder','Maintains position relative to the window','Sample → support','',i===1||mca||i===6?'09202-00':'',i===1?'A':mca?'M':i===6?'R':course,i===5?2:1,'Aligned with face')
 add('case','Covered storage case','case','Holds inactive samples. Shielding performance is unspecified.','Storage only','','','X',1,'Off axis','absent')
 add('stand',i===1?'Magnetic board and stand':i===5?'Indexed two-arm mounting plate':i===6&&p.mount==='Upright'?'Alternative support frame':i===6||mca?'Radioactivity base and distance rail':i===3?'Graduated detector rail':'Detector stand and base','base','Holds the apparatus at a common reference height','Bench → clamp','',i===1?'02150-00':i===6&&p.mount!=='Upright'||mca?'09200-00':'',i===1?'A':mca?'M':i===6&&p.mount!=='Upright'?'R':course,1,i===1||i===6&&p.mount==='Upright'?'Upright support':'Horizontal base','present')
 add('clamp',i===1?'Magnetic tube holder':'Detector clamp and saddle','holder','Locks the detector axis','Support → housing','',i===1||i===6&&p.mount!=='Upright'?'09201-00':'',i===1?'A':i===6&&p.mount!=='Upright'?'R':course,1,'Across detector')
 add('scale',i===6?'Metre rule':i===5?'Distance and angle scale':'Window distance scale','rule','Measures from active face. Scene spacing is compressed.','Zero at detector plane','distance','',i===6?'F':i===5?'D':'X',1,'Along measurement axis',i===6?'partial':'partial')
 if(i===1){
 add('rod','Counter support rod','rod','Supports the counter bracket','Clamp → small-case support','','02030-00','A',1,'Bracket axis','absent')
 add('jaw','Clamp on holder','holder','Locks the support rod','Stand → rod','','02164-00','A',1,'Across rod','absent')
 add('small','Small-case support clamp','holder','Supports counter case','Rod → counter','','02043-10','A',1,'Case underside','absent')
 }
 if(i===6){
 add('forceps','Handling forceps','forceps','Reference-only accessory. The virtual sample is moved with source controls','Case ↔ carrier','expose','','F',1,'Accessory tray','absent')
 add('watch','Stopwatch','watch','Reference-only accessory. Use the integrated gate timer and counter for acquisition','Gate start → elapsed time','START','','F',1,'Accessory tray','absent')
 add('post','Stand rod','rod','Supports the tube clamp','Base → clamp','','','F',1,'Vertical','present')
 }
 if(gm){
 add('tube','Geiger–Müller tube B','tube','Converts ionization into a discharge pulse','Mica window → anode','inside','09005-00',i===1?'A':'R',1,i===6&&p.mount==='Upright'?'Downward':'Horizontal','present')
 add('cap','Tube protective cap','cap','Stored separately during acquisition','Fits entrance end when stored','','09005-00','X',1,'Off window','absent')
 lead('gmlead','Fixed 500 mm coaxial lead','Tube ↔ counter BNC · combined bias and pulses','signal',i===1?'A':'R','09005-00')
 add('bias','Integrated GM bias stage','module','Enables the reference operating point','Counter → tube via combined lead','bias','13609-99','R')
 }else{
 add('crystal','NaI(Tl) scintillator','crystal','Converts deposited energy into light','Optical coupling → photocathode','inside','09101-00','M',1,'Horizontal','present')
 add('pmt','Photomultiplier tube','pmt','Multiplies photoelectrons at dynodes','Crystal → base','inside','09101-00','M',1,'Coaxial','present')
 add('socket','PMT base and divider','baseplug','Distributes bias and takes off the signal','Bias lead → PMT → signal lead','inside')
 add('hv','High-voltage supply','supply',i===4?'Fixed detector bias switched separately under NIM power. Pulse amplitude is set at PRE':'Sets photomultiplier gain','Supply → PMT base',i===4?'detectorBias':'tune:kv',mca||i===2?'09107-99':'',mca?'M':course)
 lead('hvlead','High-voltage lead','Bias output → base · dedicated HV path, isolated from signal sockets','bias',mca?'M':course,mca?'09101-10':'')
 }
 }
 if(i===4&&test)add('pulser','Periodic pulse generator','pulser','Supplies a fixed-period reference','Test output → preamp','pulser','','X')
 if(i===4||i===3&&!mca){
 add('rack','NIM bin','rack','Secures the modules','Slots → backplane',i===4?'patch':'','','E')
 add('psu','NIM power supply','supply','Provides shared module power','Power inlet → backplane → modules','power','','E')
 }
 if(i===2||i===4||i===3&&!mca){
 add('pre','Charge preamplifier','module','Converts input charge to a voltage pulse',(test?'Pulser':'PMT base')+' → preamplifier',i===4?'tune:pulse':'inside','',course,1,i===2?'Integrated at base':'Rack',i===2?'absent':'present')
 add('amp','Linear shaping amplifier','module','Shapes and scales the preamplifier pulse','Preamp → amplifier → analyzer','tune:'+(i===4?'gain':i===2?'amp':'amplification'))
 add('window',i===2?'Threshold discriminator':'Single-channel analyzer','module','Converts accepted pulse heights to logic','Shaper → discrimination → scaler','tune:'+(i===4?'lower':i===2?'threshold':'blv'))
 if(i!==2)lead('in','Input signal lead',(test?'Generator':'PMT base')+' → PRE IN')
 lead('shape','Amplifier input lead','PRE OUT → AMP IN')
 lead('disc','Analyzer input lead','AMP OUT → '+(i===2?'scaler threshold input':'SCA IN'))
 if(i!==2)lead('logic','Logic lead','SCA OUT → scaler input')
 }
 if(mca){
 add('mca','Multichannel analyzer','module','Sorts pulse heights simultaneously using the common acquisition gate timer','Detector → pulse input → USB','START','13727-99','M')
 add('jack','Laboratory jack','jack','Aligns the detector with the sample','Plate → detector support','','02074-00','M',1,'Level','absent')
 lead('bnc','Screened BNC cable','Detector signal → MCA pulse input','signal','M','07542-11')
 lead('usb','USB interface cable','MCA → computer','data','M')
 add('pc','Acquisition computer','pc','Displays binned pulse heights in the teaching software','USB → spectrum display','signal','','M')
 add('software','MCA acquisition software','pc','Virtual equivalent of acquisition and analysis functions','PC → channel histogram','START','14452-61','M')
 }else{
 add('count',gm?'GM counter and scaler':'Pulse scaler','counter','Registers accepted pulses during the gate',gm?'GM lead → counter':'Logic → count register','START',gm?'13609-99':'',gm?'R':course)
 add('timer','Electronic gate timer','module','Sets the acquisition interval','Internal clock → scaler enable','tune:gate','',' CVSEDF'[i],1,'Integrated','present')
 }
 if(i===4){
 add('scope','Two-channel oscilloscope','scope','Compares amplitude and time at selected taps','Buffered bus → CH1 and CH2','signal')
 add('tap','Buffered monitor and attenuator','module','Isolated scope taps with optional preamp attenuation','Stage outputs → monitor → scope','tune:pad','','E')
 lead('ch1','Channel 1 lead','Monitor A → CH1')
 lead('ch2','Channel 2 lead','Monitor B → CH2')
 add('paper','Graph paper','paper','Records traces on a common calibrated grid','Scope → printable trace','paper','','E',1,'Drawing surface','absent')
 }
 if(i===1||i===3&&!mca)add('logger','Acquisition display','pc','Plots recorded gates','Scaler → internal logger','signal','','X')
 if(i===3&&!mca)lead('loggerData','Scaler display lead','Scaler data out → logger input','data','X')
 const feeds=gm?['Counter']:i===2?['Bias supply','Amplifier','Scaler']:mca?['Bias supply','MCA','Computer']:i===3?['NIM bin','Display']:test?['NIM bin','Scope','Pulser']:['NIM bin','Scope']
 feeds.forEach((n,j)=>lead('feed'+j,n+' power lead','Supply bus → '+n+' inlet','power','X'))
 return list
}
export const openLinks=(i,p)=>inventory(i,p).filter(x=>(p.unplugged||[]).includes(x.id)||x.id==='bias'&&p.biasOff)

