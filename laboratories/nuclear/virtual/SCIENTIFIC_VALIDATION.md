> Public release V4.1 uses the build identified as V5 in the following pre-release review. Local files, comparisons and test runners referenced below belong to the offline review package.

# Nuclear Virtual Laboratory V5 | Scientific validation

**Task 6 · 21 December 2026 · Final local review**

The final build passed 110 Node tests and 48 separate numerical comparisons. The seven physics, analysis, acquisition, playback, timeline, survey and investigation modules match the saved Task 5 source byte for byte. This edition retains the Task 4 model audit and its reference register. The final review reran the calculations and browser workflows. No new real detector data were used. See [test results](TEST_RESULTS.md) for the environment, routes and V4 comparison.

## Decision

The six teaching simulations passed the numerical and workflow checks described below. The checks support the stated equations and their implementation within the tested ranges. They do not establish experimental accuracy for an individual instrument. No independently measured response curve, certificate of source activity, timing calibration, or set of raw student runs was supplied for comparison.

The primary teaching source is the 28-page University of Sulaimani *Nuclear Laboratory, Fourth Year, First Semester 2026–2027*, bundled as [manual.pdf](../index.html#page=1). Page numbers here count the PDF cover as page 1. Tables 2 and 3 of the first experiment contain numerical illustrations. The other procedure tables are templates. Blank cells, schematic peak locations and diagram scales have not been turned into measurements.

| Experiment | Manual pages | Main audit result | Independent check |
|---|---|---|---|
| Counting statistics | 3–7 | Table 2 agrees in all 100 cells. Table 3 disagrees with recounting. Added a 95% rate interval and a sparse-count dispersion test. | NumPy sample moments, SciPy Poisson and Gaussian probabilities and chi-square quantiles |
| Operating voltage | 8–10 | Use kV for bias and cps for net rate. Enforce 10 V adjacency and identify the operating candidate as a heuristic. | All 51 model points, unequal repeat counts and bias drift |
| Gamma spectroscopy | 11–16 | Fixed zero-energy integration, invalid peak assignments, shared-bin covariance and MCA scan coordinates. Added a weighted held-out check. | Adaptive quadrature, independent nonlinear least squares, covariance and weighted regression |
| Nuclear electronics | 17–21 | Replaced sampled width estimates with half-height roots. Fixed periodic pretrigger traces and the pile-up window display. | Numerical root finding for normal and clipped pulses, trigger timing and frequency |
| GM dead time | 22–24 | Retained the two manual estimates and separate background-inclusive inversion. Preserve failed trials and their seeds. | Independent root equation, parameter derivatives, two throughput laws and count dispersion |
| GM efficiency | 25–28 | Corrected the variance after dead-time inversion. Extended the uncertainty budget to source age, half-life, yield and angle. | Area integration of the aperture and finite differences of ten inputs |

## How to reproduce

The runtime directory is `V5/site/laboratories/nuclear/virtual`. From that directory run the following commands. The independent checks use the laboratory's numeric output and calculate reference values separately. The Python script does not import any JavaScript functions for its reference equations.

```powershell
node --test *.test.js
python -X utf8 -u review/independent4.py
node offline.mjs
$env:LAB_PORT='4280'
node server.mjs
```

Use [the final regression commands](TEST_RESULTS.md) in a second terminal. The original browser scenarios use historic ports. The final runners target port 4280 and the current standalone file.

- Environment used: Windows, Node 24.19.0, Python 3.14.0, NumPy 2.3.5, SciPy 1.16.3 and PyMuPDF 1.28.2. The browser scripts use Python Playwright and Chromium headless shell 1248 in the local Playwright cache. The browser executable path is environment-specific.
- **110/110 Node tests passed.** These include 89 regressions and 21 new tests in `validation4.test.js`. The new suite exercises 144 numerical acquisition endpoints one at a time, including alternatives, and checks the default graph series, measurement tables, scan means and scan standard errors at every station.
- **48/48 independent numerical comparisons passed.** Each comparison can cover many points. The maximum absolute error and preselected tolerance for each comparison are printed by `review/independent4.py`. The 48 comparisons are separate from the Node test count.
- Final evidence is in `review/task6`, including `tests.log` and `numerics.log`. The standalone file is `V5/Nuclear_Lab_V5_Final.html`. The original Task 4 build is retained separately.

## Data, dimensions and validity

**Demonstration** is a seeded simulation. **Simulation** identifies new synthetic acquisitions. **Manual example** means the 100 printed integers on PDF page 5. **Imported** means user-supplied counts of unknown provenance. Import alone cannot prove an experiment occurred. Scope traces, expected rates, response functions and the independent studies are models even when displayed with imported records. Raw CSV preserves the original column layout. Gate duration, geometry, analyzer settings and data origin must accompany a CSV outside the lab. Save the report for that context. Imported rows do not receive invented arrival histories.

Counts are integer event totals. Rates are per second. Bias is kV in stored rows, V where marked. Pulse amplitude is in V, source preamp amplitude in mV, and scope time in µs. Distances and radii are in cm. User angles are degrees from the face normal. Convert degrees to radians before integration. Activity is in Bq and elapsed time and half-life use the same year unit. Uncertainties are first-order standard uncertainties unless the display explicitly says 95%. An error on an efficiency given in percent is in percentage points.

The simulation uses gate lengths of 1–60 s and integer seeds of 1–2,147,483,647. Each recorded row uses its own reproducible pseudorandom stream. Multiplication for the seed index is explicitly 32-bit. Conditional on a Poisson total, arrival times are ordered uniform samples in the gate. A pulse train instead uses its configured period. The live display has 2,048 time subdivisions, the MCA animation has 128 intervals plus the initial frame, and event replay retains up to 65 arrival times. Final totals use the entire gate. Animated flight paths and PMT particle multiplicities are illustrative.

For independent scan points, 2–25 repeat gates give mean rate N̄/T and standard error s/(T√k). Up to 101 points may be compared per series. A zero empirical scatter is not evidence of zero population uncertainty. The 3D bench compresses distances for visibility. Scientific calculations use the numerical distance, never the rendered length. The two-source station uses 2–15 cm and 25–65° on opposite sides. Other source geometries use 0.5–15 cm and −65° to +65°. The response is scaled by the ratio of current to reference disc acceptance where specified below.

## 1. Counting statistics

For n independent gates of duration T with expected rate R, μ = RT, P(N=k) = exp(−μ) μᵏ/k!, E[N] = Var(N) = μ. Sample mean N̄ = ΣNᵢ/n, s² = Σ(Nᵢ−N̄)²/(n−1), u(N̄) = s/√n. At least two observations are needed for s. The fractional Poisson SD per gate is 1/√μ. Quadrupling T halves this quantity at fixed rate. FWHM = 2√(2 ln 2) √μ is the Gaussian approximation. The app suppresses the Gaussian comparison below mean 20, a display choice rather than a general theorem.

The default source contribution is 6 cps at 3 cm on axis, adjustable from 0 to 20 cps. Background is 0–5 cps, default 0.45 cps. Gross expected count at default geometry is 64.5 per 10 s. The source is treated as a stationary accepted Poisson process in this experiment. No additional GM recovery distortion is applied. The response model for counting losses belongs to stations 5 and 6.

- The 100 manual values sum to 6,133 counts. The mean is 61.33, sample SD 16.43847 and Poisson SD about 7.83135 counts. Their dispersion is much higher than a homogeneous Poisson model predicts. These are illustrative readings, not a calibration sample.
- With left-closed bins [20,30) through [90,100), the observed frequencies are **4, 7, 9, 25, 25, 17, 12, 1**. The printed table gives **3, 6, 10, 27, 24, 17, 12, 1**. Use the listed observations for reproduction. The interactive histogram offers 10–25 bins per the stated procedure. Poisson predictions sum discrete probabilities within each bin. The Gaussian integrates a density over half-integer boundaries. Tails outside the display are not renormalized.
- For total K and total live exposure S = nT, the central 95% rate limits are χ²(2K, 0.025)/(2S) and χ²(2K+2, 0.975)/(2S). For zero counts the lower limit is zero and the upper is −ln(0.025)/S. The numerical implementation inverts Poisson tails through K = 10,000. Larger samples use the explicitly labeled Wilson–Hilferty approximation. This is a model interval, not a confidence guarantee for drifting or overdispersed data.
- **Advanced study.** Absolute departure of s²/N̄ from one is compared with 199 seeded replicates of the last 100 gates or fewer. For totals up to 10,000 the conditional null distributes the fixed total uniformly across gates. This avoids assigning an artificial dispersion to all-zero resamples. Larger totals use a fitted Poisson bootstrap. The p value is (1 + number at least as extreme)/200. The minimum is 0.005. The interactive resampling cap is 5,000 mean counts per gate. This statistic alone cannot establish independence.

Graphs show observed and predicted bin frequencies, relative Poisson SD versus gate time, and counts versus interval. The independent check found a maximum Gaussian bin difference of 0.00121 expected events and a Poisson bin difference below 10⁻⁹.

## 2. Operating voltage

The manual procedure uses 0.80–1.00 kV at 0.01 kV increments. Its energy-unit wording is inconsistent with the voltage table. A single 10 s count difference must be divided by 10 s before labeling it cps. The PHYWE 09101-00 catalogue gives 600–1,100 V and a 38 × 50.8 mm crystal. The simulator treats 38 mm as the diameter, with a 1.9 cm nominal radius. The full-range option has 51 bias settings. Independent source and background gates make 42 or 102 rows per scan. Repetitions range from 1 to 10.

For gross and background mean counts N̄ and B̄ from r and s equal-time repeats, C = (N̄−B̄)/T and u(C) = √(N̄/r + B̄/s)/T. Unpaired rows are kept outside the inference. Negative net rates from noise are retained. The voltage plot displays gross, background and net cps, with ±1 standard uncertainty on the net points.

The representative gain is g = A(V/0.9)⁷ with V in kV, linear gain A from 0.5 to 2 and relative threshold h from 0.25 to 1.6. Source rate is 125/[1+exp(11(h−g))] cps times relative geometry. Noise b = 1.7 + exp[48(V−0.963)] cps. The relative width proxy is √[0.065²+(0.018/g)²+(0.002b)²]. The power-law dependence has a PMT basis. The exponent, rates, turn-on and width constants are pedagogical choices. The width curve is not a measured resolution.

A candidate must have positive net rate at least 90% of the largest net rate, background below 6% of gross and both neighbors exactly 10 V away within two combined standard errors. Select the lower middle qualifying point for an even count. A sparse, nonuniform or incomplete scan can remain unresolved. Repeat SD is the sample SD across resolved scan candidates, conditional on selection. The model candidate is not a manufacturer recommendation.

**Advanced study.** A positive drift of 0–20 V gives fractional shift (1+ΔV/V)⁷−1, compared with 7ΔV/V. Values outside the catalogue range are not extrapolated in the drift curve. Paired signal-to-noise ratio is s√[T/(s+2b)] for source rate s and independent background rate b. The separate Python implementation reproduced all 51 gain, noise, signal and width values within 10⁻¹⁰.

## 3. Gamma spectroscopy

Use the energy of the photon, not the excited-state level energy. The selected ENSDF references give Co-60 photon energies 1173.228 and 1332.492 keV, and the Ne-22 de-excitation photon at 1274.537 keV. The 510.999 keV peak follows positron annihilation. The latter is not evidence of pair production inside the detector. The Compton endpoint is E[1−1/(1+2E/511)] using a rounded electron rest energy in keV.

The manual geometry is 3 cm at 0.90 kV. The teaching controls span 0.89–0.91 kV, shaping multiplier 0.95–1.05, nominal resolution 4–10% at 662 keV, baseline 0.02–3.30 V and SCA width 0.01–0.10 V. The synthetic conversion is E = 470 V/g − 18 keV with pulse height V in volts and g = shaping multiplier × (bias/0.9 kV)⁷. This conversion generates samples. The analysis independently fits the measured centroids.

- **SCA.** Each gate integrates [BLV, BLV+width). The independent scan uses 165 lower levels per isotope per exposure type. A full paired series contains 660 rows. Wider windows can overlap in energy but are acquired at separate times.
- **MCA.** An exposure covers 256 disjoint channels simultaneously over [0,4) V. Channel j has lower edge j/64 V and center (j+0.5)/64 V. Paired exposures for both isotopes give 1,024 channel rows from four gates. Scan points and exports use integer channels 0–255. An individual-channel scan in Investigations samples the chosen bin at each setting. It is distinct from the full MCA acquisition.
- **Response.** Each line has σ = (resolution/100)√(662 Eline)/2.35482 keV. The synthetic full-peak area rates at reference geometry are 260 and 230 cps for Co, 360 and 160 cps for Na in ascending energy order. These are illustrative rates, not branching probabilities. The density adds an empirical continuum 0.85[0.8+0.6(E/Eedge)³] / {Eedge[1+exp((E−Eedge)/σ)]} per unit area. The flat background is 2.8 cps/V times window width. Geometry scales the source component. There is no event-by-event radiation transport, coincidence summing, escape-peak model or actual ADC transfer calibration.
- **Correction.** The previous eight-sample midpoint rule missed part of the first window crossing zero deposited energy. Its maximum Na-22 disagreement was 0.307901 cps. Clipping the physical integration domain before 12-point Gauss–Legendre quadrature reduced the maximum difference across all 165 windows to 2.17 × 10⁻¹³ cps against SciPy adaptive quadrature. The acceptance threshold stayed 0.01 cps.

**Fitting and uncertainty.** Subtract paired mean counts in each bin. Unlike the voltage experiment the vertical unit here is counts per gate. Fit a positive Gaussian with constant and linear continuum by local unweighted least squares within ±0.156 V. The usual starting centers are 2.53, 2.87, 1.13 and 2.75 V, or gain-adjusted positions. Require at least eight distinct bins. Reject a poorly localized peak, unreliable width, implausible σ outside 0.015–0.105 V, or amplitude below three residual standard deviations. Repeated, reversed or closer-than-0.1 V assignments in this particular two-isotope model cannot supply two independent line identifications.

The parameter influence matrix is H = (JᵀJ)⁻¹Jᵀ. The local covariance is H diag(max(1,uᵢ²)) Hᵀ. The one-count floor stabilizes low occupancy and is not a Poisson likelihood. Where two cobalt windows share a data point, the cross-covariance sums the products of the corresponding influences and point variances. Different acquisitions at the same voltage are not automatically correlated.

For cobalt centroids x₁ and x₂, m = (E₂−E₁)/(x₂−x₁), b = E₁−mx₁. This fixes the ambiguous sign and avoids imposing a zero intercept from the manual shorthand. For test centroid x and z = (x−x₁)/(x₂−x₁),

- E = mx+b. Its counting variance is m²[uₓ²+(1−z)²u₁²+z²u₂²+2z(1−z)cov₁₂]. The low Na line is an extrapolation. Cobalt anchor residuals are zero by construction.
- The measured width w in volts gives FWHM = mw in keV and resolution R = 100 mw/E percent. Propagation includes centroid–width covariance and the dependence of m on the anchors. For an independent test peak one can write R = 100w/D, where D = x−(1+q)x₁+qx₂ and q = E₁/(E₂−E₁). For the anchors, E is fixed and uncertainty propagates through mw. Nonpositive fitted energies have no reported resolution.
- Fit residuals use net counts minus fit. The scaled residuals divide by max(1 count, uᵢ). The energy-difference plot uses fit minus reference. No residual plot is a calibrated goodness-of-fit test. Estimated uncertainties omit reference-energy uncertainty, response mismatch, energy nonlinearity and drift. Width includes finite-window broadening.

**Advanced study.** A three-point ordinary least-squares energy fit is accompanied by a weighted inverse fit of V on reference E using inverse centroid-variance weights. Hold out the 1274.537 keV Na line. With slope β in V/keV, use Ehat = Ēw + (Vtest−V̄w)/β. Propagate all four centroid uncertainties with fixed weights. The weighted check declines shared fit windows. Adding a gain-drift sensitivity of 0–3% is a separate scenario. Equal-area Am-241 (59.5409 keV), Cs-137 (661.657 keV), Co and Na profiles illustrate overlap. Extra width of 0–15% adds in quadrature to the modeled FWHM. This does not alter the main gate data.

With seed 2027, the weighted held-out energies were **1275.15 ± 1.31 keV** for SCA and **1274.53 ± 1.26 keV** for MCA. These are synthetic checks. The independent numerical fit compared all eight centroids, widths and centroid uncertainties. The weighted prediction and standard uncertainty agreed to better than 10⁻⁶ keV. Do not interpret agreement on generated spectra as experimental traceability.

## 4. Nuclear electronics

The periodic input bypasses the source. The alternative detector mode uses a reference input rate of 120 cps times geometry for source-on, or zero when removed. Its single pulse is representative. There is no pulse-height distribution in this station. The manual's 74 kBq Co-60 source label is contextual, not a fitted detection-rate normalization.

The input peak A is 5–120 mV converted to volts. For t ≥ 0 in µs, the initial signal is 0.4A exp(−t/0.23), the preamp is A exp(−t/20) and the attenuated monitor divides it by 1–20. With x = t/τs, τs = 0.25–3 µs, the unipolar output is GA x² exp(2−x)/4 and the bipolar output multiplies that by (2−x)/0.85. Gain G spans 1–80. Both shapes clip at ±5 V. The unsaturated unipolar maximum and bipolar zero crossing occur at 2τs. The clipped half-height crossings now use bisection. For τs = 1 µs without clipping the width is about 3.39468 µs.

The simulated discriminator uses strict limits L < peak < U with L from 0–5 V and U from 0.1–10 V. The 1 V logic pulse starts at 2.1τs and lasts 0.8 µs. A disconnected stage prevents downstream delivery. Monitor lead faults mute the relevant channel without changing scaler input. A periodic train with period P = 30–200 µs has f = 10⁶/P Hz. The modeled gate uses floor(Tf) periods. The random source uses Poisson counts, with no defined train frequency. The isolated pulse width must not be inverted to obtain a repetition frequency.

The oscilloscope plots 1,001 samples over ten divisions at 0.1–10 µs/div, ±3 vertical divisions at 0.005–10 V/div, and a 0–10 V trigger. The trigger search step is 0.005τs. Cursors report B−A for time and primary-channel voltage. Periodic pretrigger samples now use the previous cycle. The model resets the waveform each cycle, without accumulated tails. The measurement table subsamples the display by five.

**Advanced study.** The two-pulse separation is 0.1–20 µs. Samples are 40 ns apart with independent Gaussian noise of 0–300 mV RMS. The filter is a trailing mean of up to nine samples. The trace extends at least ten shaping constants beyond the second pulse. Both thresholds are drawn. The window comparison is for the largest filtered excursion and does not count separately resolved peaks. This model is separate from the isolated-pulse scaler.

## 5. GM counter dead time

Maintain the horizontal geometry at ±45°, normally 4 cm. The source strengths at reference geometry default to 340 and 300 cps and vary independently from 1 to 1,200 cps. The four groups are first, second, both and background, each with ten gates by default. Only the selected sources contribute. The default manual teaching recovery is 400 µs. The PHYWE 09005-00 Type B data give approximately 100 µs, 500 V and about 15 background counts/min (0.25 cps). The teaching background defaults to 0.35 cps. Both recovery presets can be varied over 10–800 µs. The counter catalogue distinguishes fixed and manual gate times. The continuous virtual gate selector is a software convenience.

Convert group means to gross rates a, b, c and d in cps before inversion. Set x = a−d, y = b−d and z = c−d. Manual Eq. 1 is τ₁ = (x+y−z)/(2xy). Eq. 2 uses the stable equivalent τ₂ = (x+y−z)/[xy(1+√((z−x)(z−y)/(xy)))]. The first is a low-loss approximation. The second assumes negligible background in the dead-time process.

For a stationary non-extending counter m = n/(1+nτ). Its inverse is F(m) = m/(1−mτ) only if 0 ≤ mτ < 1. Solve F(a)+F(b)−F(c)−F(d)=0 below 1/c. Correct gross and background rates separately before subtraction. Reject nonpositive net singles, combined net rate ≤ either single, or combined net rate greater than their sum. Equality with the sum gives zero dead time. Do not clip a negative fitted time to zero.

With signs s = (+1,+1,−1,−1) the implicit derivative for rate mⱼ is −sⱼ/[(1−mⱼτ)² Σ sᵢF(mᵢ)²]. Combine four independent group standard errors in quadrature. A shared background is included once. Constant or insufficient repeats leave the uncertainty unresolved. A boundary root or a time not clearly separated from zero calls for more data. The 30-series study preserves actual trial numbers and seeds, lists unresolved roots, and computes bias and scatter on valid roots only. Such conditioning can bias the summary in weak-source regimes.

**Advanced study.** Use the same exponential arrival sequence under both rules. Extending recovery restarts on every event and gives m = n exp(−nτ), with maximum at n = 1/τ. Non-extending recovery starts only on accepted events and approaches 1/τ. Plots distinguish the curves and two simulated 2 s observations over 50–10,000 cps. The analytic curves are stationary limits. Simulated gates start ready. For 600 separate 3 s simulations at 1,500 cps and 400 µs the largest mean-rate discrepancy was 0.347 cps against a 4 cps test limit. The measured non-extending variance/mean was 0.3445 against 0.390625 asymptotically, inside the fixed 0.065 absolute tolerance. This tests one rate and gate regime.


## 6. GM efficiency

**Manual pp. 25–28.** Interpret 74,000 as initial activity in Bq on 3 September 2004. A count of nuclei would require a decay constant to convert it into activity. Elapsed time is an explicit input, frozen at 22.29 y by default for repeatability. Use A = A₀ 2^(−y/H), where y is age and H is half-life. The manual values for Sr-90 and Na-22 are 28.5 and 2.6 y. The selected ENSDF values are 28.91 and 2.6018 y. Results depend on the selection.

Y is the mean number of emissions of interest per parent decay. In secular equilibrium Sr-90 and Y-90 together give approximately two beta emissions per parent. For Na-22, 0.99940 + 2 × 0.89955 = 2.79850 photons per decay counts the nuclear line and annihilation photons. This approximation neglects escape of positrons before annihilation and coincidence summing. The single-emission teaching option uses Y = 1. Emission yield and probability of accepting an emission have distinct roles.

- Activity spans 1–100,000 Bq and age 0–60 y. The circular window has radius 0.1–1 cm. The default 0.675 cm is the manual aperture assumption. The tube outside diameter cannot determine the sensitive radius.
- The effective beta response defaults to 65% and includes a factor exp(−κd), κ in 0–0.5 cm⁻¹. The photon response defaults to 1.5%. Response controls span 0.1–100% for beta and 0.1–15% for photons. Window transmission spans 0–100%. These are teaching parameters, with no claim of a calibrated energy-dependent response.
- For an isotropic point source on the normal, G = Ω/(4π) = (1 − d/√(d² + r²))/2. For an offset source use h = d cos θ, b = d sin θ and L = √(d² + r² − 2rb cos φ). The rim integral is G = ½ meanφ[(r² − rb cos φ)/(L(L + h))] over 192 azimuths. The approximation r² cos θ/(4d²) requires d much larger than r. Independent surface integration gave maximum absolute error 8.16 × 10⁻¹⁵ in the tested cases.
- The signal expectation before counting losses is A Y G η with η the effective response. With the default manual half-life of 28.5 y, equilibrium Sr-90, 3 cm at 0°, unit transmission and zero attenuation, A ≈ 43,032 Bq, G ≈ 1.2195%, absolute efficiency ≈ 0.7927% and intrinsic efficiency 65%. With the evaluated 28.91 y option at the same age, the activity is 43,364 Bq.
- For gross and background observed rates a and b, apply the non-extending inverse F(m) = m/(1 − mτ) separately. The net rate is R = F(a) − F(b). Subtracting first changes this nonlinear correction. Absolute efficiency is ε = R/(A Y) per emitted particle. Intrinsic efficiency is ε/G. Saturation, nonpositive net signals, weak signals (R ≤ 2uR) and impossible efficiencies are flagged or withheld. The two-standard-uncertainty rule is a screening choice. Graphs compare efficiency components, geometric acceptance and measured estimates. Fractional errors scale by 100 for display in percentage points.

**Uncertainty.** For a long exposure S (repeats × gate) with stationary Poisson input n and non-extending dead time, successive accepted intervals have the form τ + Exp(n). Renewal theory gives Var(M) ≈ m S (1 − mτ)² for observed counts M. Propagating through F gives corrected rate variance m/[S(1 − mτ)²]. The earlier Poisson approximation for observed counts overstated that term at high occupancy. Add independent gross and background variances and the squared common timing contribution [(F(a)² − F(b)²)uτ]². A zero background count carries a one-sided 95% Poisson upper rate −ln(0.05)/S. The asymptotic approximation is unsuitable for a small number of accepted events.

With independent source inputs, relative source uncertainty q is the quadrature sum of uA₀/A₀, ln(2)uy/H, ln(2)y uH/H² and uY/Y. Propagate distance, radius and angle through G by partial derivatives. Combine uR/(A Y) and εq in quadrature for uε. For the intrinsic result combine uε/G and ε uG/G² in quadrature. Source activity uncertainty defaults to 2%. Other optional inputs default to fixed values. Ranges extend from zero to 20% for activity, 1 y for age, 0.2 y for half-life, 10% for yield, 5° for angle, 0.1 cm for distance, 0.05 cm for radius and 30 µs for timing.

**Independent check.** For a = 420 cps over 30 s, b = 0.45 cps over 20 s, τ = 400 µs, A₀ = 74,000 Bq, y = 22.29 y, H = 28.91 y, Y = 2, d = 3 cm, r = 0.675 cm and θ = 30°, the test budget gives R = 504.358 ± 4.940 cps, G = 0.0108004 ± 0.0002012, ε = 0.0058153 ± 0.0001427 and ε/G = 0.53844 ± 0.01659. Finite differences of ten inputs agreed to 1.21 × 10⁻¹⁰ maximum absolute difference.

**Advanced photon study.** Ideal narrow-beam transmission through aluminum is exp[−(μ/ρ)x], with mass thickness x from 0 to 10 g/cm² and total mass attenuation coefficient in cm²/g. All 12 tabulated coefficients from 0.10 to 2 MeV agree with NIST. Collection varies from 0 to 100%. This explores uncollided photons only. It excludes buildup, scattered radiation, beta range and a calibrated detector response.

## Reference register

### Apparatus and electronics

- [PHYWE 09005-00 Type B](https://www.phywe.com/physics/modern-physics/quantum-physics/geiger-mueller-counter-tube-type-b-bnc-cable-50-cm_1561_2492/) gives nominal 500 V operation and approximately 100 µs dead time. Its quoted background is condition-dependent. The 400 µs manual option is retained separately.
- [PHYWE 13609-99 GM counter](https://www.phywe.com/equipment-accessories/measurement-devices/radioactivity-counter-tubes/phywe-geiger-mueller-counter_2146_3077/) gives 300–700 V, preset timing and manual operation. Arbitrary simulated gate lengths extend the preset choices.
- [PHYWE 09101-00 gamma detector](https://www.phywe.com/physics/modern-physics/quantum-physics/gamma-detector_1676_2607/) gives a 600–1100 V range, 38 × 50.8 mm crystal and 0.4 mm aluminum enclosure. The text describes thallium activation. The manual's NaI(Tl) notation is used despite an inconsistent formula on the product page.
- [Hamamatsu PMT characteristics](https://www.hamamatsu.com/content/dam/hamamatsu-photonics/sites/documents/99_SALES_LIBRARY/etd/High_energy_PMT_TPMZ0003E.pdf) provides the basis for the gain power law. [ORTEC 590A](https://www.ortec-online.com/products/electronic-instruments/amplifiers/590a) and the [ORTEC electronics exercise](https://www.ortec-online.com/-/media/ametekortec/third-edition-experiments/1-introduction-electronic-signal-analysis-nuclear-radiation-measurements.pdf?hash=78AEDFFBA2C6385C07A6D2ACE8FA54CA&la=en&revision=4329fc8f-24b6-4df3-acbe-2be0206db525) describe signal conditioning, pulse measurement and analyzer operation. The simulated transfer functions are representative.

### Nuclear and atomic data

- [ENSDF Co-60 decay](https://www.nndc.bnl.gov/nudat3/getdecaydataset.jsp?dsid=60co+bM+decay+%281925.28+d%29&nucleus=60NI) supplies the 1173.228 and 1332.492 keV calibration lines. [ENSDF Na-22 decay](https://www.nndc.bnl.gov/ensnds/22/Ne/ec_decay.pdf) supplies the 1274.537 keV check line, branching data and half-life. [ENSDF Sr-90 decay](https://www.nndc.bnl.gov/nudat3/getdecaydataset.jsp?dsid=90sr+bM+decay+%2828.91+y%29&nucleus=90Y) identifies the specific 28.91 y evaluation used for comparison. Evaluations can be revised.
- [IAEA gamma standards](https://nds.iaea.org/xgamma_standards/energies1.htm) and [IAEA evaluated decay data](https://www-pub.iaea.org/mtcd/publications/pdf/pub1287_vol2_web.pdf) provide the Cs-137 and Am-241 reference energies. [NIST electron rest energy](https://physics.nist.gov/cgi-bin/cuu/Value?mec2mev=) supports the rounded 511 keV scale. [NIST aluminum table](https://physics.nist.gov/PhysRefData/XrayMassCoef/ElemTab/z13.html) supplies total mass attenuation coefficients.

### Statistics and limits

- [NIST Poisson distribution](https://www.itl.nist.gov/div898/handbook/eda/section3/eda366j.htm), [Fay and Feuer on gamma intervals](https://wonder.cdc.gov/controller/pdf/FayFeuerConfidenceIntervals.pdf), [NIST uncertainty propagation](https://www.nist.gov/pml/nist-technical-note-1297/nist-tn-1297-appendix-law-propagation-uncertainty) and [Pommé et al., Uncertainty of nuclear counting](https://www.nist.gov/publications/uncertainty-nuclear-counting) inform the statistical methods and their domains of validity.

## Limits of acceptance

The tests cover the documented reference examples, numerical boundaries and selected combined scenarios. They cannot exhaust all simultaneous input combinations. Browser verification used software rendering and emulated viewport sizes. Physical device, detector, pulser, power supply and source calibration remain unverified. Quantitative research use would require independent measurements, calibration records, uncertainty correlations and explicit checks of the model residuals for the actual apparatus. No live publication is part of this review.
