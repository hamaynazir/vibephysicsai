> Public release V4.1 uses the build identified as V5 in the following pre-release review. Local files, comparisons and test runners referenced below belong to the offline review package.

# Nuclear Virtual Laboratory V5 | Final acceptance

**21 December 2026 · Accepted for local teaching review in the tested environment. Publication remains on hold.**

The six experiments passed the local regression checks. No critical regression was observed in the tested V4 workflows or equipment configurations. The evidence supports use as a teaching simulation. Experimental calibration and physical-device compatibility remain open.

[Open the local laboratory](./?v=5#1) · [Use 2D](./?renderer=2d#1) · [Compare screenshots](https://github.com/hamaynazir/vibephysicsai/tree/backup/nuclear-before-v4-1-65bbd91/laboratories/nuclear/virtual)

## Decision by requirement

| Requirement | Decision | Evidence and boundary |
|---|---|---|
| Documented apparatus | Pass for the course register | 126/126 required functional units for six main protocols. Three alternate configurations add 58/58 when repeated components are counted again. The detailed register distinguishes representative and referenced apparatus. |
| V4 continuity | Pass for compared features | All 125 V4 main-protocol units retained. One additional SCA monitor lead. Original geometric code and five regression files match. Defaults and graph menus compared in both renderers. The electronics table selector remains available under Measurements. |
| Orientation | Pass | Vertical counting support with horizontal tube, horizontal scintillation detectors, horizontal two-source dead-time bench and default horizontal efficiency rail. Upright efficiency remains optional. |
| Equipment operation | Pass for exercised controls | 46 connection cases across nine configurations. Detector and pulser paths, bias, threshold, counter, window, scope, power and patch controls exercised. Passive parts and integrated functions are counted by role. |
| Scientific animation | Pass for playback and data checks | Cutaway, signal, pause, seek and replay across all six. Acquisition and event totals checked where applicable. The explanatory timeline uses a separate time scale. |
| Student workflow | Pass | Six complete runs produced 100, 42, 660, 20, 40 and 20 records. Tested charts, calculations, guided instructions, local tutor, notebook, recovery, studies, reports and CSV. |
| Numerical results | Pass within stated assumptions | 110 automated tests and 48 independent numerical comparisons passed. See the scientific report for the manual discrepancy, equations, tolerances and model-specific limitations. |
| Rendering and resilience | Pass locally | Interactive 2D and software WebGL, offline file, retries, context loss, switching, keyboard, touch emulation and responsive layouts. Software 3D can take about a second to change stations. |

## Open limitations

- Across the nine setups, 136 of 183 inventory rows lack an exact catalogue article. The total includes repeated equipment. The manual and register establish function, while exact dimensions, internal wiring and manufacturer identity remain uncertain for representative items. Efficiency forceps and stopwatch are accessible through Equipment only, consistent with the requested clear bench.
- The source, detector and electronics models generate simulated observations. The voltage recommendation is a heuristic. Neither the reference dead time nor the 400 µs teaching preset constitutes a measurement of a particular tube. Physical calibration and comparison with independent real data are required for quantitative research.
- The tests used Windows Chromium with software WebGL and emulated mobile and tablet input. Real GPUs, sustained device performance, physical phones, Safari, Firefox and screen-reader operation are unverified. No formal accessibility conformance claim is made.
- The local programmed tutor was tested. A live AI backend was outside this audit. V4 notebook storage is separate. No automatic migration or live-site data transfer was performed.

