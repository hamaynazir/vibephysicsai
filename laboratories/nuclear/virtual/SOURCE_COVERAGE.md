# V2 source map • before implementation

The 28 PDF pages include the cover and contents on pp. 1–2. Printed numbers lag by one. The supplied PDF matches the site copy. AUDIT.md records page-level findings. The approved Virtual gamma-ray spectroscopy lab.png guides the daylight bench, detector in foreground, separate controls, acquisition strip and paired plots. No numerical values are taken from its illustration.

|PDF requirements|Scientific interpretation|V1 files and V2 verification targets|Extensions|
|---|---|---|---|
|1 • pp. 3–7, Eqs. 1–3, Figs. 1–2, Tables 1–3, Q1–7. GM, 100 independent 10 s gates, deviations, probability, ≥10 intervals|Sample denominator n−1, discrete mass vs density, approximate Gaussian width. Recount printed Table 2 because Table 3 disagrees.|physics, acquire, analysis, plot • seed, moments, bin sums, zero input, individual gate events|Geometry trials, uncertainty vs exposure|
|2 • pp. 8–10, Figs. 1–2, Q1–9. Na-22, 21 paired 10 s steps 0.80–1.00 kV|Bias in kV, rates per second, independent background, stable low-noise region|physics, analysis, bench • paired repeats, PMT pulse and bias response|Gain and noise visualization|
|3 • pp. 11–16, Figs. 1–3, Tables 1–2, Eqs. 1–2, Q1–5. Na then Co at 3 cm and 0.9 kV, BLV steps 0.02 V|NNDC Co anchors increasing, free intercept, covariance, annihilation, Ne daughter, FWHM converted using slope|physics, analysis, instruments • fits, residuals, peak errors and extrapolation|P2524215 MCA comparison, unknown, adjustable gain|
|4 • pp. 17–21, waveform drawing, Q1–6. Co chain, PMT base, preamp, shaper, SCA, scope and scaler|Use separate unipolar and bipolar traces, voltage gain, width vs period|physics, front, app • routing, clipping, discrimination, cursors|Periodic test generator|
|5 • pp. 22–24, table, Eqs. 1–3, Q1–7. Two Sr sources ±45°, 4/5 cm, background and 3 source configurations ×10 gates|First order vs negligible-background vs gross non-extending inversion|physics, acquire, analysis • event recovery, impossible domains, repeats|Blind practical, estimator trials|
|6 • pp. 25–28, Fig. 1, Q1–10. Sr and Na, ten paired gates, 3 cm, radius 0.675 cm, 400 µs|Exact solid angle vs approximation, correct gross and background separately, activity × yield, Sr/Y equilibrium option|physics, survey, analysis • limits, distance, propagated errors|Window transmission, alternative data presets|

All six use lessons, tutor, app, ui, bench and schematic. Test access, workspace separation, export, replay and CPU fallback for each. PHYWE 13609-99 and 09005-00 guide GM benches, 09101-00 and 09107-99 guide NaI benches and 13727-99 is optional only. Generic electronics have no asserted university model.
