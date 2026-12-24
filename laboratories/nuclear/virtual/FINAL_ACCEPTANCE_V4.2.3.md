# Nuclear Virtual Laboratory V4.2.3

**24 December 2026 · Local acceptance review · Vibe Physics AI**

**Decision — Ready for student and instructor preview.** All six stations passed the checks below after corrections. Publication remains on hold for approval. The tests support use as a teaching simulation. They do not establish the calibration of real equipment or certify readiness for unsupervised laboratory work.

[Open local lab](http://127.0.0.1:4284/laboratories/nuclear/virtual/?physics=1#3) · [48 screenshots](review423/index.html) · [Changelog](CHANGELOG.md) · [University manual](../assets/manual.pdf)

## Results by experiment

The linked experiment names open the screenshot sets. Each set contains Bench, Cutaway, Signal and Follow the Physics on desktop and emulated mobile. Signal is called Scope on the electronics bench and Events for dead time. The captures show the apparatus region. Earlier images outside `review423/acceptance/` are excluded from the evidence count.

| Experiment | PDF pages | Protocol units | Inspector entries checked | 3D targets sampled | Guided / automatic steps passed | Physics stages | Result |
|---|---:|---:|---:|---:|---:|---:|---|
| [1 · Counting statistics](review423/index.html#lab1) | 3–7 | 17 | 17 | 15 | 8 / 8 | 6 | Pass |
| [2 · Scintillation operating voltage](review423/index.html#lab2) | 8–10 | 21 | 21 | 20 | 10 / 10 | 6 | Pass |
| [3 · Gamma spectroscopy](review423/index.html#lab3) | 11–16 | 27 | 27 | 24 | 18 / 18 | 9 | Pass |
| [4 · Nuclear electronics](review423/index.html#lab4) | 17–21 | 29 | 20 | 18 | 21 / 21 | 6 | Pass |
| [5 · GM dead time](review423/index.html#lab5) | 22–24 | 15 | 14 | 13 | 14 / 14 | 6 | Pass |
| [6 · Detector efficiency](review423/index.html#lab6) | 25–28 | 17 | 17 | 14 | 14 / 14 | 8 | Pass |

**How to read the counts.** The six primary configurations account for 126 functional units in the [equipment register](EQUIPMENT_COVERAGE.md). The register groups subassemblies and includes supporting connections. The inspector counts use the initial bench configuration. Electronics opens with a 20-unit pulser setup, while its detector protocol uses 29 units. The spectroscopy MCA alternative has 21 units. Dead time has two holders under one entry. The efficiency stopwatch and forceps remain reference accessories in Equipment. The integrated timer supplies the gate. The register does not establish an independently clickable 3D mesh for each accessory.

## Scientific and procedural findings

Each example below comes from a separate simulated 10 s acquisition. The checks compared the displayed gate with the corresponding simulation record. Random results vary between runs. Screenshot examples may use different settings or datasets.

1. **Counting statistics — pass.** Verified the GM detector, source position, equal gates, 100 × 10 s sequence, event pulses, histogram and statistical summary. Example gate 62 counts. Independent emissions cause fluctuations between equal gates. Poisson spread √μ and sample standard deviation have different meanings. The Gaussian curve is an approximation at larger means. Recount the manual's Table 2 values when its printed Table 3 frequencies disagree.
2. **Scintillation operating voltage — pass.** Checked 21 settings from 0.80 to 1.00 kV at 10 V intervals and corresponding background gates, threshold response, PMT gain and net curve. Example gate 1,246 counts. Bias changes electron multiplication after light production. The seventh-power relative gain and proposed working point are teaching approximations. The supply setting is a voltage in kV, even where the manual prints an energy unit.
3. **Gamma spectroscopy — pass after correction.** Na-22 and Co-60 retain the 3 cm geometry, 0.90 kV setting and 165 SCA positions in 0.02 V increments per scan. Matching background scans extend the manual. Checked partial energy deposition, photopeaks, the Compton edge, 511 keV annihilation radiation, SCA boundaries, calibration and resolution. The two Co-60 anchors are 1,173.228 and 1,332.492 keV. The separate MCA example recorded 592 counts in channel 72. Its 256 model bins span 0 to below 4 V. A selected example pulse can fall in a different bin from the displayed gate.
4. **Nuclear electronics — pass after correction.** Checked pulser input, preamplifier, gain, shaping, unipolar and bipolar traces, discriminator window, scope, scaler and interrupted signal path. A 50 µs period yields 20,000 pulses/s and 200,000 accepted pulses in 10 s when all pass. Frequency follows repetition period, not pulse width. The pulser bypasses radiation. The Cutaway screenshot uses the Co-60 detector branch after verifying bypass. The extra detector branch has nine stages.
5. **GM dead time — pass after correction.** Preserved horizontal sources at ±45° and 4 cm. Checked ten 10 s gates for each single source, both together and background. Both-source example 5,030 counts. The timeline distinguishes accepted and missed arrivals during recovery. For non-extending dead time, observed rate m = n/(1 + nτ), where n is the incident event rate. The 400 µs manual exercise and approximate 100 µs Type B reference remain distinct.
6. **Detector efficiency — pass.** Checked horizontal rail, 3 cm starting distance, 0.675 cm radius, Sr-90 and Na-22, elapsed time, source removal, angle, geometric acceptance and recorded rate. Example gate 5,312 counts. Geometric efficiency is Ω/(4π) for isotropic emission. Intrinsic efficiency uses incident particles and absolute efficiency uses emitted particles. The model accounts for yield when converting activity to emitted rate. Gross and background rates are corrected separately when dead-time correction is active. Manual and evaluated half-life settings have separate purposes.

## Cross-experiment checks

- **Automated suite.** 148 passed, zero failed, zero skipped. Includes three new regression cases for selected SCA gates, MCA mapping and overflow, and voltage background behavior. Earlier [scientific validation](SCIENTIFIC_VALIDATION.md) documents the derivations and prior independent numerical comparisons. Those historical comparison counts are excluded from this run.
- **V4.2.1 procedures.** All 85 steps completed in practice using keyboard and conventional controls, and all 85 in automatic demonstrations. Checked focus and scroll, step acceptance, navigation and replay. An initial polling test missed the transition at electronics step 12. The slower desktop rerun and event-based mobile check observed all 21 steps. Automated runs abbreviated reading delays.
- **V4.2.2 inspection.** Checked all 116 default entries for usable details and preserved state. Sampled 104 default 3D target or control selections plus 16 MCA and 25 detector-electronics selections. Tested return to operation, cutaway, tutor and procedure. Direct picks are a sample of accessible camera positions.
- **V4.2.3 physics.** Visited all 41 default stages at the start, midway and end on both browser profiles. Checked playback, acquisition, control changes and Practical mode. The physics clock leaves the measurement clock independent. Inspected the equipment, explanatory visual, waveform or event timeline and data readout together.
- **Workflow and usability.** All six passed recording, graphs, calculations, notebook, HTML export, local programmed tutor, level and investigation checks. Tested Chromium 156.0.8078.4 at 1350 × 930 with software WebGL and 390 × 930 with touch emulation and the interactive 2D fallback. Checked gallery layout at 1150 and 375 px. Screenshots and layout assertions caught the mobile electronics overlap. The source control and scope readout were rechecked after adjusting spacing.

## Changes made during review

- Corrected the gamma marker and caption, retained the selected SCA gate total and made ADC overflow and background labels explicit.
- Corrected illustrated miss trajectories and the side labels on the two-source stand. Aligned cutaway colors and PMT gain response across renderers.
- Cleared compact-screen label collisions and reserved space for the electronics selector, signal readout and overlay.
- Added regression tests and refreshed screenshot evidence. The existing apparatus layouts and acquisition engine were preserved.

## References and remaining limitations

The 28-page University of Sulaimani 2026–27 manual establishes the sequence and geometry. The [reference links](review423/index.html#references) cover PHYWE 09005-00, 13609-99, 09101-00 and 13727-99 and evaluated DDEP data. See also the [manufacturer register](EQUIPMENT_SOURCES.md), [manual matrix](MANUAL_MATRIX.md) and [NNDC Ne-22 evaluation](https://www.nndc.bnl.gov/ensnds/22/Ne/ec_decay.pdf).

- The PHYWE Type B tube and NaI(Tl) assembly are comparison references. The detector bias range and MCA capacity of up to 4,096 channels are hardware specifications. The simulated response, reduced channel count, activity presets and representative electronics lack individual instrument calibration.
- The replay retains up to 65 arrival times and the full simulated gate total. Imported totals cannot supply individual arrival times. Magnified tracks, dynode populations and routes illustrate physical relationships. An aggregate spectral bin cannot reconstruct a photon's actual history.
- Browser testing used emulation and reduced motion. Physical phones, hardware GPU performance, Safari, Firefox, screen readers, every possible camera angle and unscripted combinations remain unverified. Educational usefulness was reviewed against the manual and workflows. There was no student outcome study.
- Physical source handling and high-voltage work require local supervision and the laboratory's operating rules. No live deployment, push or remote synchronization was performed.

## Reproduce the principal checks

From the repository root, start `python -m http.server 4284 --bind 127.0.0.1`. In another terminal with Node, Python, Playwright and Chromium installed, run the following. Set `LAB_CHROMIUM` if using an existing Chromium executable. Capture commands refresh the corresponding screenshot files.

```powershell
Push-Location laboratories/nuclear/virtual
node --test
Pop-Location
python tools/nuclear-acceptance.py
python tools/nuclear-acceptance.py --mobile
python tools/nuclear-acceptance.py --mobile --watch
python tools/nuclear-acceptance.py --mobile --guided
git log -1 --format=%H -- laboratories/nuclear/virtual/FINAL_ACCEPTANCE_V4.2.3.md
```

The browser runner covers visualization stages, layout, captures, guided actions and automatic sequences. The individual acquisition comparisons, inspector sampling and export walkthroughs were additional review runs. The last command identifies the local commit containing this report.
