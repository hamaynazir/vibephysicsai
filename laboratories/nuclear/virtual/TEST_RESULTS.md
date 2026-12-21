> Public release V4.1 uses the build identified as V5 in the following pre-release review. Local files, comparisons and test runners referenced below belong to the offline review package.

# Nuclear Virtual Laboratory V5 | Final regression results

21 December 2026 · Local review candidate · No production changes

**Pass for the tested teaching workflows.** All six stations completed acquisition and analysis. The comparison used the archived standalone V4 release and the local V5 server. The two versions were opened with the same viewport, station defaults and reduced motion. Live production was outside the test.

## Results by station

| Experiment | Guided records | Documented units | Selected checks that passed | 2D / WebGL playback updates per second |
|---|---:|---:|---|---:|
| 1 · Statistics | 100 | 17/17 | Board front camera, gate control, event totals, histogram and uncertainty | 29.9 / 24.9 |
| 2 · Voltage | 42 | 21/21 | Bias, threshold, 21 pairs of source/background settings and scan candidate | 29.9 / 29.2 |
| 3 · Spectroscopy | 660 | 27/27 | Window controls, SCA acquisition, MCA switch, calibration and residuals | 30.0 / 29.8 |
| 4 · Electronics | 20 | 29/29 | Detector and pulser, NIM power, four patch leads, scope scales, trigger, cursor and trace | 30.0 / 28.7 |
| 5 · Dead time | 40 | 15/15 | Two fixed horizontal holders, four exposure states, timing losses and inversion | 30.0 / 24.7 |
| 6 · Efficiency | 20 | 17/17 | Horizontal rail, source selection, distance and angle, decay and efficiency | 30.0 / 24.6 |

The record column refers to the default automated student run. Inventory counts use the course protocols, including detector input in experiment 4. Playback sampling also used detector input there. The alternatives passed separately for MCA (21/21), periodic pulser (20/20) and upright mounting (17/17). See [equipment coverage](EQUIPMENT_COVERAGE.md) for the counting rule.

## Regression evidence

Raw logs, JSON data and screenshots are under `review/task6/` in the project.

| Area | Result | Evidence |
|---|---|---|
| Scientific tests | 110 passed, zero failed or skipped. All 48 independent comparisons were within tolerance. Checks included 100 manual count values and 144 one-at-a-time acquisition endpoints. | tests.log, numerics.log, [scientific validation](SCIENTIFIC_VALIDATION.md) |
| V4 comparison | Both renderers retained the recorded baseline instrument actions, graph options and shared field defaults. 3D pin labels matched. The electronics table selector moved to Measurements. Gates and Trace were exercised there. V4 geometry and five legacy test files were byte-identical. | comparison-2d.json, comparison-3d.json, parity.log, direct.log, [gallery](https://github.com/hamaynazir/vibephysicsai/tree/backup/nuclear-before-v4-1-65bbd91/laboratories/nuclear/virtual) |
| Equipment | 183 configuration-specific records inspected in two views. 46 connection cases across nine configurations, including repeats of shared links. Interrupt, explain and restore checks passed. | verified.json, apparatus.log |
| Controls | Source drags changed geometry and estimated rates at every station. Checked physical controls, start buttons, power, probe and cable operations, tablet controls and the three alternative setups. | physical.log, apparatus.log, direct.log |
| Student workflow | Guided steps, demonstrations, exploration, Practical restrictions, notebook recovery, local tutor, CSV, tables, plots, six print reports and advanced study exports. Online here means the loopback server. Also exercised the standalone build. | student.log, retest.log, apparatus.log |
| Animation | Six cutaway and signal sequences in desktop and mobile 2D plus software WebGL. Checked progress, pathway highlighting, seeking, replay, pausing, applicable event totals and preserved records. Microscopic imagery is explanatory. | student.log, physical.log, retest.log |
| Resilience | Initial failure and retry, optional 3D fetch failure, WebGL context loss during acquisition, restore, two renderer cycles, standalone startup, six hash routes and manual anchors. | compatibility.log, direct.log |
| Layout and input | 320, 390, 768, 1024 and 1440 CSS px layout and keyboard checks. Tablet portrait and landscape, touch, high pixel density, camera keys and focus recovery were sampled. | compatibility.log, apparatus.log, student.log |
| Gallery | 36 paired-view images decoded at 390 and 1440 CSS px with no page overflow. Additional electronics detector close-up provided. | captures.log, parity.log |

## Corrections and retest

1. The electronics schematic only named the detector input. Added the Co-60 holder and detector path with geometry controls, separated the pulser and supply, and exposed both ends of the four patch leads. Retested touch switching, patch interruption, dragging, cutaway selection, scope operation and acquisition.
2. The asynchronous 3D toolbar could show Top view for the counting board. Corrected initial and return labels. The camera cycle passed after a fresh WebGL load.
3. Replaced a duplicate efficiency scan shortcut with isotope selection. The original scan remains. Retested Na-22 selection and guided acquisition.
4. Adjusted inherited browser tests for current tab locations, renderer readiness and the final local port. A route test now starts each deep link in a fresh document so a previous empty Guided workspace cannot mask the default demonstration graph. The separate Guided tests still exercise empty and completed workspaces.

## Local performance

Windows · Playwright Chromium 156.0.8078.4 · WebGL via SwiftShader · local HTTP with no network throttling. Timing data are in performance.log and audit-*.json. These small samples are observations, with no assumed hardware performance guarantee.

| Probe | Interactive 2D | Software WebGL |
|---|---:|---:|
| First bench after two frame callbacks, 1440 × 960 | 404, 436, 1,943 ms (median 436 ms) | 1,079 ms initial bench, 3,041 ms to 3D indicator |
| Encoded resource bodies at startup, excluding navigation | 124,196 B | 638,785 B |
| Station switches 2–6 through two frame callbacks | 65–136 ms | 945–1,311 ms |
| Gate or distance change through two frame callbacks | 41–91 ms | 198–297 ms |
| Additional frame requests over one quiet second, reduced motion | 0 | 0 |
| Largest observed playback update gap | 42 ms | 106 ms |

The playback probe watched the timeline for approximately 1.6 s per station at 1280 × 940. It also counted WebGL draws grouped by frame. These values describe the observed playback updates. They do not measure display scanout or the physical event rate. The slower first load and software 3D switching remain visible performance costs. Use [interactive 2D](./?renderer=2d#1) on slower devices.

During 36 simulated phone station visits with forced collection in 2D, JS heap rose from 4,608,104 bytes after 12 visits to 4,696,072 after 36 (+87,968). This short run cannot exclude a slow leak, native memory growth or GPU retention. No physical tablet, phone, hardware GPU, screen reader, Safari or Firefox certification was performed.

## Reproduction

Start in `V5/site/laboratories/nuclear/virtual` in the original project. The scripts use Node 24, Python 3.14 with NumPy, SciPy, PyMuPDF and Playwright, and a Windows Chromium headless shell build 1248 path. Preserve the sibling V4 directory and Task5_source.zip for the baseline tests. The server binds to loopback only.

```powershell
$env:LAB_PORT='4280'
node server.mjs
```

From a second terminal in that directory, with the review evidence directory present, run the following. The capture and register commands refresh their respective evidence and reports.

```powershell
$env:LAB_PORT='4280'
node prepare.mjs --check
node launch.mjs --test
node --test *.test.js
python -X utf8 -u review/independent4.py
node offline.mjs
python -X utf8 -u review/regress6.py check5 operator5 routes3v4 controls3v4
node review/register6.mjs
python -X utf8 -u review/regress6.py workflowv4 studentv4 motion3v4 motion3v4:mobile final3v4
python -X utf8 -u review/regress6.py variants5 drag5 physical3v4 motion3v4:gpu
python -X utf8 -u review/regress6.py studies5:canvas final3v4 motion3v4:mobile
python -X utf8 -u review/accept6.py direct stability5 compat5 tablet5
python -X utf8 -u review/compare6.py
python -X utf8 -u review/parity6.py
python -X utf8 -u review/accept6.py perf cadence5
```

The audit covers named scenarios and representative settings. It cannot establish equivalence of every possible interaction sequence, renderer or parameter combination.
