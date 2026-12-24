// Read-only projections of the same models used by acquisition and analysis.
import {energies,pulseScale,slope,offset,voltage,signal,correct,estimate,avg,stats,calibration} from './physics.js'
import {response} from './acquire.js'
import {taskFor} from './survey.js'
export const fmt=(v,d=2)=>Number.isFinite(v)?String(+v.toFixed(d)):'—'
export const onSource=(i,q)=>i===5?q.position!=='Background':q.source==='Source on'
export function photon(q,which=0,angle=null){
 const energy=energies[q.iso][which],scatter=angle!=null
 const escape=scatter?energy/(1+energy/511*(1-Math.cos(angle*Math.PI/180))):0
 const deposit=energy-escape,peak=(deposit-offset)*pulseScale(q)/slope
 const channel=peak>=0&&peak<4?Math.floor(64*peak):null
 const inside=q.mode==='MCA'?channel!==null:peak>=q.blv&&peak<q.blv+q.window
 return {energy,deposit,peak,escape,channel,inside,fwhm:q.res/100*Math.sqrt(662*energy)}
}
export function chain(i,q){
 const gas=['ion','avalanche'],light=['light','cathode','gain']
 return [null,['decay','flight',...gas,'events','hist'],
 ['flight',...light,'threshold','curve'],
 ['emission','flight','deposit',...light,'window','spectrum','calibrate'],
 [...(q.train==='Periodic'?['pulser']:['flight',...light]),'pre','shape','logic','output','scope'],
 ['flight',...gas,'recovery','events','loss'],
 ['emission','flight','cone','capture',...gas,'events','efficiency']][i]
}
export function focusFor(id,keys){
 if(keys.includes(id))return id
 if((id?.startsWith('sample')||id==='iso')&&keys.includes('emission'))return 'emission'
 const target=({kv:'gain',gate:'events',primary:'scope',compare:'scope',train:'pulser',blv:'window',distance:'flight',angle:'flight',iso:'flight',run:'events',logic:'output',ch1:'scope',ch2:'scope',tube:'ion',crystal:'light',pmt:'gain',socket:'cathode',hv:'gain',bias:'avalanche',amp:'shape',shape:'shape',window:'window',mca:'window',software:'spectrum',pre:'pre',in:'pre',out:'logic',pulser:'pulser',scope:'scope',scale:'cone',counter:'events',timer:'events',count:'events',gmlead:'events',disc:'threshold',hvlead:'gain',bnc:'window',usb:'spectrum',signal:'events',inside:'ion'})[id]
 for(const k of [target,...({ion:['light','pulser'],shape:['threshold','window'],window:['logic','threshold'],events:['curve','spectrum','logic'],gain:['pulser'],cone:['flight']})[target]||[]])if(keys.includes(k))return k
 return keys[0]
}
export const names={decay:'Decay',emission:'Emission',flight:'Flight',ion:'Ionization',avalanche:'Avalanche',events:'Pulses',hist:'Histogram',light:'Light',cathode:'Photocathode',gain:'PMT gain',threshold:'Threshold',curve:'Response',deposit:'Deposit',window:'Analysis',spectrum:'Spectrum',calibrate:'Calibration',pulser:'Pulser',pre:'Preamp',shape:'Shaping',logic:'SCA',output:'Logic',scope:'Scope',recovery:'Recovery',loss:'Rate loss',cone:'Solid angle',capture:'Detection',efficiency:'Efficiency'}
export function explain(k,i,q){
 const off=!onSource(i,q),m=q.mode==='MCA'
 const text={
 decay:['Individual decays are unpredictable. A steady source gives a stable average over many gates.','Independent decays at nearly constant activity give P(N = n) = exp(−μ) μⁿ / n! for an ideal counter. The gate model draws counts directly.'],
 emission:[off?'Insert the source to explore its emissions.':i===6?'Activity counts decays per second. Multiply by the selected radiation yield to predict emissions per second.':q.iso==='Na-22'?'The 511 keV line comes from positron annihilation. The higher energy photon comes from excited neon.':'After beta decay, excited nickel usually emits two gamma rays in succession. Select either line to follow it.',
 i===6?'A(t) = A₀ 2^(−t/T½). The single-emission convention counts one quantum per decay. The alternative assumes Sr-90 and Y-90 equilibrium or includes both Na-22 photon contributions. These are teaching settings.':'Annihilation after a positron slows typically produces two opposite photons. Cobalt photons form a cascade. The model treats lines independently and does not include coincidence summing.'],
 flight:[off?'The source is out. Background can still produce detector pulses.':i===5?'Each inserted source keeps its own direction. Only some emissions reach the window.':i===3?'Select a photon energy. A ray can miss the crystal or enter it and transfer energy.':'Only a fraction of emitted radiation intersects the detector face. Change the distance or angle.','The rays illustrate possible outcomes. Their number and spacing do not encode flux. The bench uses a compressed distance scale.'],
 ion:['An energetic charged particle frees electrons along a track in the gas, leaving positive ions.','A photon can first liberate a secondary electron in the wall or gas. The electric field separates the charges before they recombine.'],
 avalanche:['Electrons accelerate toward the thin wire. Collisions multiply them and trigger a Geiger discharge.','The electric field is strongest near the anode. Discharge spreads along the wire, so pulse size carries little information about deposited energy.'],
 recovery:['Positive ions screen the wire. Quenching stops the discharge and the electric field recovers.','The model treats recovery as a fixed blind interval τ. A missed arrival does not extend it. Real detectors can recover gradually.'],
 events:[i===1?'Each accepted pulse adds one count. Uneven gaps persist even with fixed settings.':'Green pulses count. Orange arrivals during recovery are lost. The cursor uses gate time.','Playback follows stored arrivals in seconds. The instrument shows the full matching gate or the current acquisition, independent of the replay cursor.'],
 hist:['Each gate adds one entry. Random fluctuations spread identical exposures across neighboring bins.','Poisson standard deviation is √μ. Relative uncertainty falls as 1/√μ. The orange Gaussian approximation is shown for means of at least 20. Curves use the full sample mean.'],
 light:['Charged particles excite NaI(Tl). The crystal emits light as those excitations relax.','More deposited energy generally produces more light. Changing PMT voltage affects multiplication downstream, while the initial light yield stays the same.'],
 cathode:['Some scintillation photons release photoelectrons from the photocathode.','Quantum efficiency limits conversion. Fluctuations in light collection and photoelectron number contribute to energy resolution.'],
 gain:['Dynodes release secondary electrons. The anode collects the multiplied charge as a pulse.',i===4?'The electronics model starts with a prescribed pulse amplitude. The internal multiplication is qualitative.':'The teaching model scales the pulse by (V / 900 V)⁷ and amplifier gain. Dot density is schematic and does not measure the dynode yield.'],
 threshold:['Compare the typical amplified pulse with the threshold. Small pulses can be rejected.','The acceptance curve is smooth because pulse heights vary. Relative gain G gives acceptance 1 / (1 + exp[11(threshold − G)]). Background noise rises at high bias.'],
 curve:['Compare equal-time source and background gates at each bias. Look for stable net counts before noise rises.','Points use mean counts divided by gate time. Net rate is gross minus matched background. The model line uses the current geometry, gain and threshold.'],
 deposit:['Full absorption retains the photon energy. A Compton photon can escape with part of it.','For a single scatter, E′ = E / [1 + (E / 511 keV)(1 − cos θ)]. The recoil electron deposits E − E′. Multiple interactions can also produce full absorption.'],
 window:[m?'The MCA bins pulse heights simultaneously. Follow the example pulse to its channel.':'The SCA counts pulses within one voltage window. Compare the example peak to its edges.','The nominal voltage uses the spectrum model calibration before broadening. Detector resolution spreads even identical deposits across different pulse heights.'],
 spectrum:['Full absorption builds peaks. Partial energy transfer contributes to the Compton continuum.',m?'A shared time history replays simultaneous acquisition when available. Otherwise the cursor inspects channels.':'The SCA scans successive baseline voltages. Each bar comes from a separate gate. The continuum model is an approximate density with a smoothed edge.'],
 calibrate:['Two cobalt peaks set the energy scale. A smaller peak width relative to energy means better resolution.','E = mV + b. The two fitted cobalt centroids determine m and b. Resolution is 100 × FWHM / E. The nominal width model scales as √E.'],
 pulser:['The pulser supplies regular electrical inputs. Follow one pulse through the connected rack.','The repetition rate is 10⁶ / period in microseconds. The single-pulse display uses its own time axis, independent of the repetition interval.'],
 pre:['The preamplifier converts a brief input to a longer pulse for the shaping amplifier.','The model uses a fast input and a 20 µs exponential preamp decay. Check the input lead and compare amplitudes on the two axes.'],
 shape:['Gain sets amplitude. Shaping sets the width. The bipolar output also crosses zero.','With x = t / shaping time, the unipolar response scales as x² exp(2 − x) / 4. The bipolar response changes sign at x = 2. Outputs clip at ±5 V.'],
 logic:['Only peaks between both limits produce a logic pulse. The output lead carries it to the counter.','The SCA uses the clipped unipolar peak, strict lower and upper bounds and a 0.8 µs logic pulse. A disconnected counter can miss a valid logic pulse.'],
 output:['A passing pulse triggers a fixed-height logic pulse. Check the final cable to see whether it reaches the scaler.','Logic timing follows the shaper. A pulse starts at 2.1 shaping times after the input and lasts 0.8 µs. When SCA output is disconnected, the scaler sees zero.'],
 scope:['Compare the selected probes on the scope. Time base spreads the waveform and volts per division sets its height.','The trace uses the same probe, trigger, scaling and coupling settings as Scope. Cursors measure differences in time and voltage.'],
 loss:['Compare arrivals with registered pulses over the whole gate. More arrivals during recovery increase the loss.','Nonparalyzable model: m = n / (1 + nτ). Recover n = m / (1 − mτ) only when mτ < 1. Use seconds for τ. The inverse is an estimate.'],
 cone:['The window subtends a smaller solid angle as distance increases. Tilt also changes acceptance.','For isotropic emission, g = Ω / 4π. On axis g = (1 − d / √(d² + r²)) / 2. The off-axis model integrates over the disk.'],
 capture:['A ray can miss, enter without a count, or produce a pulse. Only some pulses survive recovery.','The effective intrinsic response here includes transmission and any modeled path attenuation. The transport model does not track individual transmitted particles.'],
 efficiency:['Compare emission, interception and signal rates. Correct gross and background rates separately before subtracting.','Absolute efficiency = corrected net rate / emission rate. Intrinsic efficiency = absolute efficiency / g. Emission rate uses the selected age, half-life and yield.']
 }
 return text[k]
}
export function summary(i,v,r,practical,fits){
 const q=v.q, rows=r.map(a=>a.row)
 if(practical)return 'Practical · use your measurements to infer the result'
 if(i===1&&r.length){
  const s=stats(rows.map(a=>a[0]),q.bins)
  return 'Mean '+fmt(s.m)+'  ·  σ Poisson '+fmt(s.s)+'  ·  sample SD '+fmt(s.exp)+'  ·  relative σ '+fmt(s.m>0?100/s.s:NaN)+'%'
 }
 if(i===2){
  const a=voltage(q.kv,q.threshold,q.amp)
  return Math.round(q.kv*1000)+' V  ·  relative gain '+fmt(a.gain)+'  ·  acceptance '+fmt(a.signal/1.25,1)+'%  ·  noise '+fmt(a.noise)+' cps'
 }
 if(i===3){
  const cal=fits&&calibration(...fits)
  return cal?'Fitted scale  E = ('+fmt(cal.m)+' keV/V) × V '+(cal.c<0?'−':'+')+' '+fmt(Math.abs(cal.c))+' keV':'Acquire both cobalt peaks for a fitted scale'
 }
 if(i===4){
  const s=signal(q)
  return 'Peak '+fmt(s.peak,3)+' V  ·  '+(s.saturated?'clipped  ·  ':'')+(s.pass?'SCA passed':'SCA vetoed')+'  ·  '+(s.counted?'counter enabled':'no count')
 }
 if(i===5&&v.n!=null&&v.elapsed>0){
  const m=v.n/v.elapsed
  return 'Observed '+fmt(m)+' cps  ·  corrected '+fmt(correct(m,q.tau/1e6))+' cps  ·  τ '+q.tau+' µs'
 }
 if(i===6){
  const at=mode=>rows.filter(([d,m])=>d===q.distance&&m===mode).map(a=>a[2])
  const a=at('gross'),b=at('background')
  if(a.length&&b.length){
   const e=estimate(q,q.distance,a,b)
   return 'From gates · net '+fmt(e.net)+' cps  ·  absolute '+fmt(e.abs*100,4)+'%  ·  intrinsic '+fmt(e.intr*100,2)+'%'+(!e.valid?' · check uncertainty':'')
  }
  return 'Collect gross and background gates at this distance'
 }
 return 'Acquire a matching gate to compare the result'
}
export function voltageSeries(q,records){
 const pairs=new Map()
 for(const {row:[kv,mode,n]} of records){
  if(!pairs.has(kv))pairs.set(kv,{gross:[],background:[]})
  pairs.get(kv)[mode].push(n/q.gate)
 }
 return [...pairs].sort(([a],[b])=>a-b).map(([kv,g])=>[kv,avg(g.gross),avg(g.background),avg(g.gross)-avg(g.background)])
}
export const expected=(i,q)=>response(i,q,taskFor(i,q))
