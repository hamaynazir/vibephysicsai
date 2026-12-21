> Public release V4.1 uses the build identified as V5 in the following pre-release review. Local files, comparisons and test runners referenced below belong to the offline review package.

# University of Sulaimani · Nuclear Laboratory 2026–2027

Page numbers count the PDF cover. The original is in ../index.html#page=1. AUDIT.md records the page-level scientific corrections. The full component names, quantities, leads and mounting details for each row below are in EQUIPMENT_INVENTORY.md. Each identifier is local to the indicated station. Verification applies to the stated simulation operation.

**E** = Existing and verified · **U** = Upgraded and verified · **N** = Newly implemented and verified · **I** = Incomplete · **?** = Unverified.

|PDF and task|Apparatus|Where and what to check|State and evidence|
|---|---|---|---|
|1–2 · identify course and locate a lab|Manual, six selectors|Manual and hash links, station title|E · original file, navigation and deep links|
|3–4 · constant exposure, mean, dispersion and distributions|1 · sample0, holder, clamp, tube, stand, scale|At 3 cm review mean rate, change angle and exposure, investigate expectation|U · drag, studies, v4 tests|
|4–5 · supply operating potential and collect 100 observations of 10 s|1 · bias, gmlead, feed0, count, timer, logger|Enable 500 V reference, run 100 intervals, replay individual gates and inspect arrivals|U · check, walk and operator|
|5 · Table 1, deviations, squared deviations and probabilities|1 · logger|Measurements and calculations, event train and histogram|U · stats and controls|
|5–6 · Tables 2–3, Figs. 1–2, ≥10 intervals and curve width|1 · logger|Compare original example and 12-bin run, keep incompatible printed frequencies separate|E · audit and rebin tests|
|7 · Q1–7|1 · counter, logger|Theory and tutor topics cover sampling, Poisson, normal limit, uncertainty and errors|? · individual answer quality not graded|
|8–9 · phototube, Fig. 1 multiplication and pulse transfer|2 · crystal, pmt, socket, hv, hvlead, pre, amp, window|Cutaway and Follow the signal, change bias, gain and discriminator|U · controls, operator and check|
|9 · setup and Table 1 with Na-22|2 · sample0, holder, stand, clamp, scaler, electronic timer|Choose Manual and 10 s. Scan 0.80 to 1.00 kV by 0.01 kV with paired background|E · plan, walk, voltage regression|
|9–10 · calculate net rates, Fig. 2 and select operating point|2 · scaler and logger view|Voltage response and uncertainty, repeat scans above one for candidate scatter|N · reproducible five-pass check|
|10 · Q1–9|2 · PMT and threshold controls|Discuss gain, width, bias, noise and BLV in theory and tutor|? · original schematic cannot validate numerical bias|
|11–12 · photon origins, interactions and calibrations|3 · Na-22, Co-60, NaI(Tl), PMT|Cutaway and signal sequence, synthetic spectrum, Compton edge, distinguish width from energy calibration|U · walkthrough and spectrum tests|
|13 · Fig. 1 apparatus, Table 1|3 · holder, rail, crystal, socket, hv, pre, amp, window, count, timer, leads, loggerData and rack|SCA, Na first, 3 cm, 0.9 kV, 10 s. Step BLV by 0.02 V, collect matching background|U · plan and browser scan|
|14 · Table 2, Fig. 2|3 · Co-60, same chain|Repeat scan, compare both gross and net spectra. Select and fit peaks|E · 660-row protocol and fits|
|15 · Fig. 3, Eqs. 1–2|3 · scaler and logger|Use both cobalt anchors to find slope and intercept, check residuals and infer Na energies|E · two-anchor and extrapolation tests|
|16 · FWHM, R and Q1–5|3 · logger|Convert width by absolute slope, divide by calibrated energy, inspect fit uncertainty|U · derivative checks. Individual discussion grading ?|
|Alternative to 13–16 · P2524215|3m · MCA, jack, BNC, HV, USB and PC|Switch to MCA in Equipment. Select a channel and take one 256-channel exposure or observe four full exposures with 256 bins each|U · check and 1024-row run|
|17–18 · build Co chain and observe pulses|4 · select Random. Source, detector, stand, PMT base, NIM power and bin, coax set, HV, shaper, analyzer, scaler, timer and scope|Check the dedicated bias enable, input and patch panel. Toggle supply and a patch, verify downstream inhibition|U · operator, check, panel and signal tests|
|18–20 · attenuate preamp output and draw on equivalent divisions|4 · tap, ch1, ch2, scope, paper|Compare Preamp and Attenuated PRE, set attenuation and volts/div, export the common grid as SVG|N · 20-fold test and parsed SVG traces|
|19–20 · fixed input and gain, uni/bipolar comparison|4 · pre, amp, scope|Set probes, keep common scales, use cursors for amplitude and elapsed time|U · scope tests and walk|
|19–21 · analyzer and count|4 · window, logic, count, timer|Change LLD and ULD, observe logic and compare counts for passed and vetoed pulses|E · clipped and threshold checks|
|21 · period and frequency, Q1–6|4p · periodic pulser, scope and timer|Set 40 µs and 10 µs/div. Measure like points four divisions apart. Compare random arrivals|U · periodic regression. Individual answers ?|
|22–23 · recovery and geometry|5 · tube, bias, gmlead, two holders, angle index, stand and scale|Keep horizontal. Set 4 or 5 cm and ±45°. Compare reference and manual recovery|U · rigid-frame, drag and timing tests|
|23 · four measurement conditions|5 · sample0, sample1, count, timer|First, second, both, then background. Ten 10 s gates each, positions held fixed|E · V3 gate snapshot and V3.1 position regression|
|23–24 · Eqs. 1–3 and Q1–7|5 · counter, event display|Convert means to cps. Compare estimates, correct gross and background, inspect blindness and missed arrivals, repeat trials|U · 100-run check, Jacobian, invalid-domain checks and practical trial. Q grading ?|
|25–26 · source handling, Fig. 1 geometry|6 · forceps, clamp, holder, tube, stand, post, rule, watch|Use the source controls to change exposure. Inspect forceps and watch under Equipment. Set 3 cm, compare aperture with small-angle approximation. Check gate clock|U · inspector and geometry tests|
|26–27 · paired gates|6 · Sr-90, scaler, timer and watch|10 pairs of 10 s. Compare gross and background, apply recovery separately|E · paired plan and acquisition checks|
|27 · activity, decay, solid angle and efficiencies|6 · rail and rule|Set 74000 Bq, elapsed years since 3 September 2004, half-life preset, branch convention, radius 0.675 cm. Compare yields and efficiency components|U · quadrature, one half-life and uncertainty tests|
|27–28 · repeat with Na-22, discuss Q1–10|6 · sample1, same holder and detector|Change isotope, run pairs again, compare gamma response with beta, vary angle and distance|U · controls and two-isotope tests. Q grading ?|
|All · physical matching|All|Exact installed models, full internal cable routing and dated calibration certificates|? · no university equipment serial list or measured traces|
|Optional manufacturer experiments|Absorber plates, calipers, extra sources and accessories for absorption studies|The extension models transmission numerically. Full P2524101 and P2524215 absorption kits are outside the six protocols|I · no complete separate absorption workstation|

The measurement tasks are available with numerical controls even on the fallback renderer. No independent university examiner, radiation-safety certification or real hardware validation is implied.
