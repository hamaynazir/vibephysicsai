import {inventory} from './inventory.js'
// Include the standby pulser on the detector rack without changing the acquisition circuit.
export function inspectionSet(i,p,db){
 const set=inventory(i,p,db)
 if(i===4&&p.train!=='Periodic'){
  const pulser=inventory(i,{...p,train:'Periodic'},db).find(x=>x.id==='pulser')
  set.push({...pulser,role:'Standby test input. Detector pulses are currently selected'})
 }
 return set
}
// Read-only interpretation of the existing inventory and bench actions.
// DDEP photon energies are emitted photons, beta energies are endpoints.
const dataLink=nuclide=>'https://www.lnhb.fr/nuclides/'+nuclide+'_tables.pdf'
const decay={
 'Na-22':['2.6029 y','Positron emission and electron capture feed Ne-22. The main positron spectrum ends at 546.44 keV. The daughter emits a 1274.537 keV γ ray. Positron annihilation usually produces two photons of about 511 keV each.'],
 'Co-60':['5.2711 y','β⁻ decay feeds excited Ni-60. The main beta endpoint is 317.32 keV. The 1173.228 and 1332.492 keV γ rays form a cascade.'],
 'Sr-90':['28.80 y','β⁻ decay to Y-90 has a 545.9 keV endpoint. Y-90 then decays to Zr-90 with a half-life of about 64 h and a main beta endpoint of 2278.7 keV. The daughter also contributes in an aged source.']
}
const guide={
 tube:['Ion pairs in the fill gas start an avalanche near the anode wire. Quenching ends the discharge. The tube loses sensitivity briefly after a pulse.','Mica entrance window, gas, cathode wall and central anode.','Count discharges. Pulse size cannot identify the incident particle energy.'],
 bias:['An electric field accelerates electrons toward the wire. The tube needs a stable operating region.','Regulated bias stage and pulse coupling in the counter.','The virtual bias switch enables the reference operating point.'],
 crystal:['Energy deposited in thallium-activated sodium iodide produces a flash. More deposited energy generally means more light.','Light-tight housing, scintillator and optical interface to the PMT.','Keep geometry fixed while comparing pulse heights. The crystal has no gain knob.'],
 pmt:['The photocathode releases electrons. Each dynode multiplies them by secondary emission. The anode collects a charge pulse.','Photocathode, dynodes, anode and external divider.','Bias controls multiplication. Changing gain can shift a peak without changing its photon energy.'],
 socket:['A voltage divider establishes successive dynode potentials. The signal is taken separately from the bias.','Divider, socket contacts and signal coupling.','Trace the bias and pulse paths separately. The base has no independent control.'],
 hv:['Regulated DC maintains the photomultiplier voltage. Small changes can produce large gain changes.','Regulator, output terminal and voltage readout.','Read the bias in volts or kV. The readout is a voltage, not a photon energy.'],
 pre:['The input stage collects charge and produces a proportional voltage step.','Input stage, feedback capacitor and discharge path in a charge-sensitive design.','PEAK sets the input amplitude in Electronics. Other benches use a fixed preamp stage.'],
 amp:['Pulse shaping filters the preamp output. Gain stretches the voltage scale until clipping begins.','Shaping filter, gain stage and output buffer.','GAIN scales the pulse. SHAPE changes its timing where available.'],
 window:['Comparators test pulse height. Accepted pulses generate a logic output for counting.','Threshold reference, comparator and logic output.','Set the lower and upper acceptance limits.'],
 mca:['Digitization assigns each pulse height to a channel. All channels share one exposure.','Pulse input, peak measurement, ADC, histogram memory and USB interface.','Start one spectrum, then inspect a channel. The simulation uses 256 bins.'],
 count:['Each accepted pulse increments the register while the gate is open.','Input conditioning, gate, counting register and display.','START records a gate. STOP ends acquisition. AUTO follows the experiment plan where available.'],
 timer:['A clock opens and closes the counting gate. Equal live intervals make counts comparable.','Time base, preset and gate logic.','Set the duration in seconds. Accelerated playback changes waiting time only.'],
 scope:['The scope samples voltage against time. A trigger aligns successive traces.','Two input channels, vertical amplifiers, sampling clock, trigger and display.','Select CH 1 and CH 2. Read amplitude with V/div and elapsed time with µs/div.'],
 tap:['A buffered tap lets the scope observe a stage with minimal loading. Attenuation reduces the displayed voltage.','Monitor buffer, attenuator and two outputs.','Compare Preamp with Attenuated PRE using identical vertical scales.'],
 pulser:['A clock produces repeatable pulses. Random radioactive arrivals have no fixed period.','Clock, pulse former and output stage.','Choose Periodic input to set the period. Return to Random for the detector chain.'],
 psu:['The bin distributes regulated low-voltage power to modules. Detector bias is a separate function.','Supply, backplane and power switch.','PWR controls the simulated bin. A dark display calls for a power check.'],
 rack:['Module guides hold connectors in line with the powered backplane.','Slots, rails and backplane.','Trace front-panel signal leads separately from bin power.'],
 logger:['The acquisition display plots data transferred from the scaler.','Readout and record buffer.','Check the gate and exposure labels before comparing stored readings.'],
 pc:['The computer reads binned counts through the acquisition link.','Interface, acquisition software and display.','Inspect the histogram after a common exposure.'],
 software:['Counts are accumulated by channel before an energy calibration is applied.','Channel array, calibration and display.','Select a channel to compare pulse height with energy.'],
 holder:['A reproducible source position fixes the angle subtended by the detector.','Carrier, seat and support.','Use the holder or Distance control. Removing a sample for background should leave the geometry unchanged.'],
 scale:['Distance is measured from the detector entrance plane to the source face. The on-screen scale is compressed.','Reference zero and graduations.','Read the indicated centimetres and degrees. Do not measure pixels.'],
 stand:['A common mechanical reference keeps the detector and sample aligned.','Base, supports and mounting points.','Check the detector axis before changing source distance.'],
 case:['Storage separates unused samples from the measurement position. A stored sample remains active.','Sample recesses and cover. Shielding performance is unspecified.','Use the virtual exposure control to select background.'],
 cap:['A mechanical cover protects the thin entrance window during storage.','Removable window cover.','The counter is shown with the window uncovered for measurement.'],
 jack:['A lift changes support height while preserving a level platform.','Base, linkage and upper plate.','Height is fixed in this teaching arrangement.'],
 forceps:['A long handle increases distance between a hand and the handled object.','Grip and jaws. Reference accessory only.','The virtual carrier moves via the source controls.'],
 watch:['A clock measures elapsed time between start and stop.','Time base and readout. Reference accessory only.','The virtual counter uses its integrated gate.'],
 paper:['A common calibrated grid allows trace shapes to be compared without rescaling.','Time and voltage divisions.','Save the scope grid and annotate units and channel settings.']
}
const mount=['Mechanical restraint prevents a change in alignment during counting.','Support, contact surfaces and fixing points.','A fixed accessory. Check the alignment before comparing readings.']
const cables={
 power:['Supplies electrical power independently of the signal path.','Insulated conductors, plug and equipment inlet.'],
 data:['Transfers digital measurements to a display or computer.','Data conductors and compatible interface connectors.'],
 signal:['A screened lead carries time-varying pulses while reducing electrical pickup.','Signal conductor, insulation, shield and end contacts.'],
 bias:['An insulated high-voltage path supplies the detector base.','Rated cable, insulation and dedicated high-voltage connectors.']
}
const equation={
 crystal:'Light output ∝ deposited energy, approximately.',pmt:'G ≈ δ₁ × δ₂ × … × δₙ for successive stage gains.',
 pre:'|ΔV| ≈ Q / Cꜰ for ideal charge integration.',amp:'Vout ≈ G × Vin in the linear region.',
 timer:'R = N / t in counts per second.',count:'R = N / t. For Poisson counts, σR ≈ √N / t.',
 mca:'E = a × channel + b after linear calibration.',scope:'Δt = divisions × time/div. For periodic pulses, f = 1 / T.',
 pulser:'f (kHz) = 1000 / T (µs).',tap:'Vmonitor = Vinput / attenuation factor.',logger:'Mean count = ΣNᵢ / n for n equal gates.'
}
const sourceSafety='Real sources require instructor supervision and authorized handling. Minimize exposure time, use distance and prescribed shielding, and follow local storage rules.'
const highSafety='Never connect or unplug live high-voltage equipment. A supervisor must isolate power and confirm discharge. Signal and bias connectors are not interchangeable.'
const mechanical='Keep the assembly stable. Ask the supervisor before moving loaded mounts. Never press on an entrance window.'
const task=[
 '', 'Compare the spread across identical gates.', 'Keep the threshold fixed when comparing bias settings.', 'Compare sodium with cobalt without changing gain.', 'Follow one signal from the input to the scaler.', 'Keep both source positions fixed through all four exposures.', 'Compare gross and background rates at the same distance.'
]
export function describePart(i,p,x,db,control=''){
 const cable=cables[x.shape],source=x.shape==='source'
 let [principle,inside,usage]=guide[x.id]||mount
 let formula=equation[x.id]||'',safety=mechanical,setting='',facts='',links=[]
 const article=x.article||({scope:'EAK-P-1335'}[x.id]||'')
 const cat=article&&db.find(q=>q.article===article)
 const partOf=['gmlead','cap','bias','pmt','crystal'].includes(x.id)
 const model=source?(decay[x.name.split(' ')[0]]?'Simulated isotope · T½ = '+decay[x.name.split(' ')[0]][0]:'Simulated source · isotope unspecified'):article?(partOf?'Assembly reference · ':'Catalogue reference · ')+'PHYWE '+article:'Teaching representation · model unconfirmed'
 if(cat){
  facts=[cat.characteristics,cat.dimensions].filter(Boolean).join(' · ')
  if(x.id==='cap')facts='Reference for the tube assembly. Cap dimensions are unverified.'
  if(x.id==='gmlead')facts='Fixed 500 mm coaxial cable with a BNC connector on the Type B tube.'
  if(x.id==='bias')facts='The reference counter provides 300–700 V at its tube connection. The simulator uses the 500 V Type B example.'
 }
 if(!cat&&article&&x.dimensions!=='Unverified')facts=x.dimensions
 if(x.id==='pmt'||x.id==='crystal')facts='Detector assembly · 600–1100 V. Crystal dimensions 38 × 50.8 mm, aluminium envelope 0.4 mm. The manual and PHYWE description identify thallium activation.'
 if(x.id==='count'&&article==='13609-99')facts='Reference counter · 300–700 V BNC tube connection, TTL input, 1, 10, 60, 100 and 300 s presets. Housing 230 × 105 × 50 mm.'
 if(x.id==='tube')facts='Type B · 500 V operating point, approximately 100 µs dead time, 15 mm tube diameter and 76 mm tube length. The fixed 500 mm lead has a BNC plug.'
 if(x.id==='scope')facts='Catalogue example · two channels, 20 MHz, up to 100 MS/s per channel and 5 mV to 5 V/div. These ratings do not define the simulator sampling rate.'
 if(x.url||cat?.url)links.push([cat?.url?.includes('phywe.com')?'PHYWE reference':x.ref,cat?.url||x.url])
 if(x.ref.startsWith('University'))links.push([x.ref,'../assets/manual.pdf#page='+x.ref.match(/\d+/)[0]])
 if(!links.length)links.push(['Course manual','../assets/manual.pdf#page='+[0,4,9,13,20,23,27][i]])
 if(!['holder','rod','base','rule','forceps','cap','jack','watch','paper'].includes(x.shape))safety='Check the input rating and connector type with your instructor. Use only the designated signal terminals.'
 if(cable){
  ;[principle,inside]=cable
  usage='Match both endpoints shown above. Use Connections to change the virtual lead.'
  if(x.id==='gmlead')principle='The same coaxial lead supplies tube bias and carries the discharge pulses back to the counter.'
  if(x.id==='usb')principle='USB transfers the channel histogram from the MCA to the computer.'
 }
 if(['psu','hv','hvlead','socket','bias','gmlead','pmt','rack'].includes(x.id)||x.shape==='power')safety=highSafety
 if(['crystal','tube','cap'].includes(x.id))safety='Keep the housing closed. Protect the thin window from contact. '+highSafety
 if(source||['holder','case','forceps'].includes(x.id))safety=sourceSafety
 if(source){
  const nuclide=x.name.split(' ')[0],d=decay[nuclide]
  principle=d?d[1]:'Individual decays are random. Independent arrivals at a stable rate produce approximately Poisson counts in equal gates.'
  inside='The marker represents a sample in a carrier. The real encapsulation and activity require a source certificate.'
  usage=i===5?'Select A, B, both or background. Keep both mounts fixed.':'Switch exposure or use the carrier. Preserve the distance for background measurements.'
  facts=d?'Half-life '+d[0]+' (DDEP). Beta energies are endpoints of continuous spectra.':'The manual does not identify this counting source. The β icon is illustrative. Half-life, energy and activity are unspecified.'
  if(d){
   links.unshift(['DDEP · '+nuclide,dataLink(nuclide)])
   if(nuclide==='Sr-90')links.push(['DDEP · Y-90',dataLink('Y-90')])
  }
  setting=i===6?'The efficiency model uses a '+(p.decay==='Manual'?'manual':'simulation')+' half-life of '+(nuclide==='Na-22'?(p.decay==='Manual'?2.6:2.6018):(p.decay==='Manual'?28.5:28.91))+' y. Activity is a simulation input.':'No certified activity is specified.'
  formula=d?'A(t) = A₀ × 2^(−t/T½). Activity is measured in Bq, or decays per second.':'For Poisson counts, variance = mean.'
 }
 if(x.id==='window'){
  usage=i===2?'Adjust the threshold to reject small pulses. Leave it fixed throughout a bias scan.':i===3?'BLV sets the lower edge. WIDTH sets the span. Scan one band at a time.':'LLD and ULD set the lower and upper pulse limits.'
  inside=i===2?'Reference level, comparator and logic output.':inside
  formula=i===2?'Accept pulses above the set threshold.':i===3?'BLV ≤ Vpeak < BLV + width.':'LLD < Vpeak < ULD.'
 }
 if(x.id==='count'||x.id==='timer')setting='Simulated gate · '+p.gate+' s'
 if(x.id==='hv')setting=i===4?'The detector bias is switched separately from the bin.':'Simulated bias setting · '+Math.round(p.kv*1000)+' V'
 if(x.id==='tube'&&i===5)formula='Nonparalyzable model only · m = n / (1 + nτ) for true rate n and observed rate m. The 400 µs teaching preset differs from the tube reference.'
 if(x.id==='scale'||x.id==='holder'){
  setting='Virtual geometry · '+p.distance+' cm · '+(i===5?'±':'')+p.angle+'°'
  if(i===6)formula='On axis, geometric fraction = (1 − d / √(d² + r²)) / 2 for a point source and circular window.'
  if(i===5)usage='Set both arms at equal radii and opposite angles. Change exposures without moving the arms.'
 }
 if(x.id==='amp')setting='Simulated gain · '+(i===2?p.amp:i===3?p.amplification:p.gain)+'×'
 if(x.id==='window')setting=i===2?'Relative threshold · '+p.threshold:i===3?'BLV · '+p.blv+' V · width '+p.window+' V':'LLD · '+p.lower+' V · ULD · '+p.upper+' V'
 if(x.id==='pre'&&i===4)setting='Input peak · '+p.pulse+' mV'
 if(x.id==='pulser'&&p.train==='Periodic')setting='Period · '+p.period+' µs'
 if(x.id==='scope')setting='Scope setting · '+p.scale+' V/div · '+p.time+' µs/div'
 if(x.id==='stand'&&i===1)usage='The board is upright. The GM tube axis is horizontal.'
 if(x.id==='stand'&&i===5)usage='The plate is horizontal. Read the angles from the detector axis.'
 if(x.id==='stand'&&i===6)usage=p.mount==='Upright'?'The optional upright frame points the tube down.':'The default rail holds the tube horizontally.'

 if(x.id==='scale')facts=(i===6?'Nominal one-metre rule. ':'')+'Read distance in cm and angle in degrees. The graphics are compressed.'
 if(x.id==='timer'&&[1,5,6].includes(i)){
  facts='The reference GM counter has 1, 10, 60, 100 and 300 s presets. The simulation permits additional gate lengths.'
  const counter=db.find(q=>q.article==='13609-99')
  if(counter)links.unshift(['PHYWE counter · 13609-99',counter.url])
 }
 const purpose=source?['','Supplies random events for the gate histogram.','Provides a fixed photon field during the bias scan.',x.id==='sample0'?'Provides two features for testing the cobalt calibration.':'Provides two known photon energies for calibration.','Supplies random detector pulses to the electronics chain.','Adds one independently selected contribution to the two-source measurement.',x.id==='sample0'?'Provides the beta measurement, including daughter events in an aged source.':'Provides the photon comparison for efficiency.'][i]:x.role
 return {model,purpose,principle,inside,usage,formula,safety,facts,links,setting,control,context:task[i]}
}


const knobs={
 kv:['hv','Bias · sets photomultiplier voltage.'],gate:['timer','Gate · selects the counting interval in seconds.'],
 amp:['amp','Gain · scales the shaped pulse.'],gain:['amp','Gain · multiplies the preamp signal.'],amplification:['amp','Gain · changes the spectrum voltage scale.'],
 shape:['amp','Shape · changes the pulse time profile.'],pulse:['pre','Peak · sets input amplitude in mV.'],
 blv:['window','BLV · moves the lower edge of the accepted band.'],lower:['window','LLD · rejects pulses below the lower limit.'],upper:['window','ULD · rejects pulses above the upper limit.'],
 window:['window','Width · sets the accepted pulse-height span.'],threshold:['window','Threshold · suppresses small noise pulses.'],
 period:['pulser','Period · sets the spacing between test pulses.'],scale:['scope','V/div · vertical voltage per division.'],time:['scope','µs/div · horizontal time per division.'],
 trigger:['scope','Trigger · sets the voltage for aligning sweeps.'],ca:['scope','Cursor A · timing reference.'],cb:['scope','Cursor B · second time marker.'],
 channel:['software','Channel · inspects one histogram bin.'],pad:['tap','Attenuation · reduces the monitor signal.']
}
export function identify(i,p,key){
 const gm=[1,5,6].includes(i),mca=i===3&&p.mode==='MCA',count=mca?'mca':'count'
 const active=i===3&&p.iso==='Co-60'||i===6&&p.iso==='Na-22'?'sample1':'sample0'
 const [cmd,arg,sign]=key.split(':')
 if(cmd==='inspect')return [arg]
 if(key==='tune:rate')return ['sample0','Rate · changes the simulated event rate, not a certified source activity.']
 if(key==='tune:tau')return ['tube','Dead time · the model recovery interval after an event.']
 if(key==='tune:activity')return [active,'Activity · simulated decays per second at the reference date.']
 if(key==='tune:radius')return ['tube','Window radius · changes the simulated solid angle.']
 if(cmd==='wire')return [['in','shape','disc','logic'][Number(arg)],'Signal connection · match the labeled output and input.']
 if(cmd==='sr')return ['sample'+(Number(arg)-1)]
 if(cmd==='isotope')return identify(i,p,arg)
 if(cmd==='step')return [arg==='kv'?'hv':mca?'mca':'timer',(+sign>0?'Increase':'Decrease')+(arg==='kv'?' detector bias.':' gate duration.')]
 if(cmd==='cursor')return knobs[arg]
 if(cmd==='tune')return arg==='gate'&&mca?['mca',knobs.gate[1]]:knobs[arg]
 const hit={
  'Na-22':i===6?'sample1':'sample0','Co-60':i===3?'sample1':'sample0','Sr-90':'sample0','Sr 1':'sample0','Sr 2':'sample1',
  Source:active,'β source':'sample0',expose:active,swap:[active==='sample0'?'sample1':'sample0','Swap isotope · exchanges the mounted sample.'],Geometry:'scale','Distance rail':'scale','GM tube B':'tube','GM sensor':'tube','NaI(Tl) · PMT':'crystal',
  inside:gm?'tube':'crystal',Detector:gm?'tube':'pmt',Window:'tube',Cathode:'tube','Gas volume':'tube','Anode wire':'tube','NaI(Tl)':'crystal',Photocathode:'pmt','PMT housing':'pmt',Dynodes:'pmt',Anode:'pmt',
  'GM counter':'count','Rate meter':'count','Count logger':'logger','HV supply':'hv','NIM rack':'rack',MCA:'mca','Spectrum monitor':'pc',Oscilloscope:'scope',
  START:[count,'Start · opens one acquisition gate.'],STOP:[count,'Stop · ends the current acquisition.'],AUTO:[count,'Auto · runs the programmed sequence.'],
  power:['psu','Power · controls the module supply.'],gmBias:'bias',detectorBias:'hv',paper:'paper',patch:'rack',
  signal:i===4?'scope':i===3?mca?'software':'logger':count,train:['pulser','Input selector · switches between the test pulser and detector.'],pulser:'pulser',
  probe:['scope','CH 1 · selects the first signal tap.'],compare:['scope','CH 2 · selects the second signal tap.'],polarity:['scope','UNI / BI · compares unipolar and bipolar outputs.'],
  zero:['count','Reset · clears the run.'],distanceScan:['count','Scan · measures at a series of distances.'],mode:mca?'mca':'window'
 }[key]
 return Array.isArray(hit)?hit:hit?[hit]:null
}
const internal={
 Window:'Thin entrance window · admits radiation into the gas.',Cathode:'Cathode · the outer electrode collects positive ions.',
 'Anode wire':'Anode wire · the intense field near this wire starts the avalanche.',
 'Gas volume':'Gas · ionizing events release electrons and positive ions.',
 Photocathode:'Photocathode · light liberates electrons.',Dynodes:'Dynodes · secondary emission multiplies electrons at successive stages.',Anode:'Anode · collects the amplified charge pulse.'
}
export function selection(i,p,key,detail=''){
 const hit=identify(i,p,key)
 if(!hit)return null
 return {id:hit[0],control:hit[1]||internal[key]||detail}
}


export function explainIn(container,x,info,practical){
 const add=(el,tag,words,klass='')=>{
  const node=document.createElement(tag)
  node.textContent=words;node.className=klass;el.append(node)
  return node
 }
 container.replaceChildren()
 if(!container.closest('.inspectOnly'))add(container,'h3',x.name+(x.qty>1?' × '+x.qty:''))
 add(container,'small',info.model+(x.qty>1?' · × '+x.qty:''),'partModel')
 add(container,'p',info.purpose.replace(/\.?$/,'.'))
 if(info.control)add(container,'p',info.control,'selectedControl')
 add(container,'p',x.link,'route')
 if(info.setting)add(container,'p',info.setting,'partSetting')
 const details=add(container,'details','','partScience')
 add(details,'summary','How it works & specifications')
 for(const [title,body] of [['Principle',info.principle],['Inside',info.inside],['Using the apparatus',info.usage],['In this experiment',info.context],
  ['Relationship',practical?'':info.formula],['Reference data',info.facts||'No confirmed hardware specifications for this teaching part.'],['Alignment',x.axis]]){
  if(body){add(details,'b',title);add(details,'p',body)}
 }
 const notes=add(container,'details','','partScience')
 add(notes,'summary','Safety & sources')
 add(notes,'p',info.safety)
 for(const [title,url] of info.links){
  const a=add(notes,'a',title+' ↗')
  a.href=url;a.target='_blank';a.rel='noopener noreferrer'
 }
}
