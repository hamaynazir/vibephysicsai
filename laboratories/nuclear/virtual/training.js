// Steps address the existing bench, selectors, scope, tabs and acquisition plan.
// Each acquisition uses a contiguous slice of the station's own plan.
export function protocol(i){
 const action=(id,title,text,why,value,extra={})=>({id,title,text,why,value,...extra})
 const lead=(patch,title,why)=>action('lead'+patch,title,'Seat the signal cable between the two labeled BNC sockets.',why,undefined,{patch})
 const field=(id,value,title,text,why)=>action(id,title,text,why,value)
 const view=(n,title,text,why)=>action('views'+n,title,text,why,undefined,{view:n})
 const tab=(n,title,text,why)=>action('tabs'+n,title,text,why,undefined,{tab:n})
 const detail=(name,why)=>view(1,name,'Open Cutaway and follow the highlighted detector stages.',why)
 const gate=field('gate',10,'Set the timer','Set Gate duration to 10 s.','Equal gates let you compare counts directly. Divide by 10 s to get counts per second.')
 const distance=field('distance',3,'Align the holder','Drag the source or set Distance to 3 cm. Keep the angle at 0°.','Measure from the source to the detector window. A different distance changes the accepted solid angle.')
 const run=(label,from,count,why,reset=false)=>action('run',label,'Press “'+label+'” and watch the counter finish.',why,undefined,{batch:{from,count,reset}})
 const source=field('source','Source on','Expose the detector','Select Source on in Exposure.','The gross count includes radiation from the source and the room.')
 const bg=field('source','Background','Remove the source','Switch Exposure to Background without changing the geometry.','Repeat the same settings without the source contribution to estimate background.')
 const records=tab(1,'Check the table','Open Measurements and inspect the recorded gates.','Check the exposure labels, durations and count totals before interpreting the graph.')
 const graph=(text,why)=>tab(0,'Read the graph',text,why)
 const calc=(text,why)=>tab(2,'Interpret the result',text,why)
 const sc=(value,title,why)=>field('primary',value,title,'Set the first scope channel to '+value+'.',why)
 const efficiency=()=>[source,run('Count 10 gross gates',0,10,'Keep the window distance fixed for all ten readings.',true),bg,run('Count 10 backgrounds',10,10,'Subtract background using rates for the same gate duration.'),records,calc('Open Calculations. Compare absolute and intrinsic efficiency.','Correct gross and background separately. Use the decayed activity, emission yield and the fraction intercepted by the window.')]
 switch(i){
 case 1:return [
  action('bias','Power the GM counter','Choose Enable bias in Instrument controls.','The Type B reference uses 500 V. A live tube converts ionization into countable pulses.'),
  distance,detail('Look inside the tube','One avalanche produces a pulse. Its size does not tell you the particle energy.'),gate,
  run('Run 100 intervals',0,100,'Keep the geometry fixed so the spread reflects repeat counting.'),
  records,calc('Open Calculations. Compare the sample SD with √mean.','Random independent counts have Poisson variance equal to their mean. Inspect deviations and their squares.'),
  graph('Open Graphs. Read the histogram and compare both predicted shapes.','Compare the 12 observed frequencies with the Poisson and Gaussian predictions.')]
 case 2:return [
  detail('Inside the NaI(Tl) detector','The simulated supply starts on. The crystal emits light and the photomultiplier amplifies the signal.'),
  source,field('kv',.8,'Start at 0.80 kV','Set PMT bias to 0.80 kV. Leave the threshold fixed.','Bias controls gain. The table measures voltage in kV and count rate in cps.'),gate,
  run('Scan Na-22',0,21,'The scan steps from 0.80 to 1.00 kV in 0.01 kV increments.'),bg,
  run('Repeat voltage scan',21,21,'Repeat all 21 bias points for the background.'),records,
  graph('Open Graphs. Find the stable region in the net rate.','Subtract paired counts and divide by 10 s. A useful working point avoids rapid noise growth.'),
  calc('Open Calculations. Check the candidate bias against its neighbors.','This is a simulated operating point. A real detector needs its own calibration.')]
 case 3:return [
  lead(2,'Connect the amplifier to the SCA','Match the amplifier output to the analyzer input. The red high-voltage lead is separate.'),
  detail('Inside the gamma detector','NaI(Tl) → PMT → preamp → shaper → single-channel analyzer → scaler. The analyzer passes one pulse-height window.'),
  distance,field('kv',.9,'Set the detector bias','Set Detector bias to 0.90 kV for Na-22.','Keep gain and bias identical for both spectra.'),gate,
  field('blv',.02,'Set the first window','Set Baseline (BLV) to 0.02 V. Keep the 0.02 V window.','Each reading samples one narrow pulse-height band.'),
  run('Scan Na-22',0,165,'Watch the baseline advance in 0.02 V steps. Each window counts for 10 s.'),bg,
  run('Scan the Na-22 background',165,165,'Extra check · Count without the source at each of the same 165 settings.'),
  graph('Open Graphs and identify the two sodium peaks.','Record their window positions. The energy scale must wait for cobalt calibration.'),
  field('iso','Co-60','Change the source','Select Co-60 in Source holder. Keep 3 cm.','The two known cobalt energies determine slope and intercept.'),
  run('Scan Co-60',330,165,'Keep the sodium scan settings so the two spectra share a voltage scale.'),bg,
  run('Scan the Co-60 background',495,165,'Extra check · Use the same windows to estimate the background under the peaks.'),records,
  graph('Open Graphs and locate the two cobalt photopeaks.','Check both fitted centers before calibrating.'),
  field('plotPick',1,'Calibrate energy','Choose Energy calibration above the plot.','Use both cobalt anchors in E = mV + b. Apply the same line to the sodium centroids.'),
  calc('Open Calculations. Read both sodium energies and the resolution.','Convert FWHM to keV with the absolute slope, then divide by the peak energy for fractional resolution.')]

 case 4:return [
  field('train','Random','Select the detector input','Choose Random for the Co-60 detector input.','Start at the detector and preamp. The amplifier and analyzer leads are still open.'),
  sc('Attenuated PRE','Probe the monitor','The attenuated monitor reduces the preamp signal. Use identical graph divisions when sketching the traces.'),
  field('compare','Preamp','Compare both amplitudes','Set the second channel to Preamp.','Compare the raw pulse and the attenuated copy on the same axes.'),
  field('scale',.02,'Resolve the small pulse','Set V/div to 0.02. Inspect both peaks.','A finer scale reveals the 10× attenuation. Keep the time axis unchanged.'),
  view(2,'Inspect the scope','Open Scope to compare two probe points.','The scope taps the same signal chain that feeds the scaler.'),
  lead(1,'Connect PRE to AMP','The short coaxial lead takes the preamplifier output to the shaping amplifier.'),
  field('scale',1,'Prepare the amplifier view','Return to 1 V/div before comparing amplified pulses.','Hold the input pulse and amplifier gain fixed through the next two steps.'),
  sc('Unipolar','Observe one polarity','One main lobe is useful for pulse-height measurements. Sketch it on the same time grid.'),
  field('compare','Bipolar','Compare polarities','Set the second channel to Bipolar.','Compare the positive and negative lobes against the unipolar output at fixed gain.'),
  lead(2,'Connect AMP to SCA','The analyzer receives shaped analog pulses. The logic output feeds the scaler.'),
  sc('Logic','Inspect the SCA output','The SCA issues a standard logic pulse when the amplified peak is between its limits.'),
  field('train','Periodic','Use a timing reference','Switch Input to Periodic for the timing exercise.','A pulser gives a known interval for comparing like points. Do not assign a fixed frequency to radioactive arrivals.'),
  field('period',40,'Set the pulser','Set Pulser period to 40 µs.','Every stage receives the same repetition period when all pulses pass.'),
  field('time',10,'Read the horizontal scale','Set µs/div to 10. Find two matching pulse edges.','Four divisions × 10 µs/div = 40 µs. Pulse width and repetition period are different.'),
  field('ca',0,'Place cursor A','Set A to 0 µs at the reference time.','Take the same phase on consecutive pulses.'),
  field('cb',40,'Measure the period','Set B to 40 µs and check Δt.','For a periodic input, f = 1/T. With 40 µs between equivalent points, f = 25 kHz.'),
  sc('Unipolar','Verify the repetition rate','Compare the spacing of the unipolar and bipolar peaks. With unchanged timing both repeat at the pulser frequency.'),
  sc('Attenuated PRE','Check the input timing','The attenuated input repeats at the same rate. Use Save grid to keep a scaled drawing.'),
  sc('Logic','Return to the analyzer','Check that each passing input gives one logic pulse at the same spacing.'),
  run('Acquire 20 gates',0,20,'The scaler counts accepted logic pulses during equal gates.'),
  calc('Open Calculations. Compare the pulse height, window and timing.','Check the trace against your sketch. A vetoed pulse cannot advance the scaler.')]
 case 5:return [
  field('distance',4,'Fix the source radius','Set Distance to 4 cm on the horizontal stand.','Keep this 4 cm radius for all four runs. The manual also allows 5 cm.'),
  field('angle',45,'Match the two holders','Set Angle ± to 45°.','Use opposite sides of the same axis. Never move a holder between the four runs.'),gate,
  ...['Sr 1','Sr 2','Both','Background'].flatMap((v,j)=>[
   field('position',v,'Exposure '+(j+1)+' of 4','Select '+v+' in Gate position. Keep both holders fixed.',['Isolate the first source.','Isolate the second source at the same radius.','A pulse during recovery can be missed.','Record room background with neither source exposed.'][j]),
   run('Count '+v,10*j,10,'Record ten independent 10 s gates for this position.')]),
  records,view(2,'Inspect missed arrivals','Open Events to compare accepted and missed pulses.','Events inside the recovery interval are lost. The manual uses a 400 µs teaching preset.'),
  calc('Open Calculations. Compare the two estimates with the corrected rates.','Use rates in counts per second, subtract background consistently and report the time in µs.')]
 case 6:return [
  distance,gate,
  ...efficiency(),
  field('iso','Na-22','Repeat for gamma rays','Note the Sr-90 efficiencies, then select Na-22.','Keep the horizontal rail at 3 cm. Both examples start at 74,000 Bq on 3 September 2004. The half-lives differ.'),
  run('Count Na-22 gross',0,10,'Use ten 10 s gates for the second isotope.',true),bg,run('Count Na-22 background',10,10,'Use the same geometry and duration as the gross measurement.'),records,
  calc('Open Calculations. Compare Na-22 with the Sr-90 result.','Use the selected source age and half-life. Compare the finite window with the small-angle estimate at radius 0.675 cm.')]
 }
}
