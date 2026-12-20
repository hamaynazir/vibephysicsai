# V4 technical results · 20 December 2026

All paths below are relative to site/laboratories/nuclear/virtual. Logs and captures are in review/v4. Numerical assertions include 50 earlier tests and 12 V4 tests. Independent calculations mean separate formulas and numerical approximations, without independent human certification.

|Run|Result|Evidence|
|---|---|---|
|Node test suite|62 passed, 0 failed or skipped|tests.log, *.test.js|
|V3.1 baseline, V4 WebGL, forced Canvas|Six stations each, no page errors|before.log, bench.log, fallback.log, station PNGs|
|Desktop WebGL at 1360 × 975|6 passed, cutaway, signal, view reset and one recorded gate|desktop.log|
|Chromium emulated phone at 390 × 844|6 passed, tabs, views, taps, no horizontal overflow in checked states|mobile.log|
|Emulated tablet at 820 × 1180|6 passed, exposed settings, graph and table selectors, four modes and generated report PDFs|controls.log|
|Guided and offline data workflows|6 passed, pause, replay, CSV, SVG, saved comparisons, tutor link, Practical concealment, trial series, keyboard and MCA|walk.log and offline.log|
|3D hands-on operations|Six distance and angle drags. Chrome panel hits for voltage, gain, power, input lead, trigger and two independent sources|drag.log and panel.log|
|Advanced studies|Six passed, levels, scans, expansion, export and geometry|studies.log|
|Inspector and circuits|9 configurations, both projections, lead and bias changes, restoration, no hidden constant in Practical walkthrough, scope file parses|check.log and verified.json|
|Control dispatch|9 configurations including amplitude after signal view. Numeric adjustments, focus, scope, power, patch panel and start/stop|operator.log|
|Additional WebGL paths|MCA, Random and Upright open, disconnect and restore. PRE adjustment verified|variants.log and matching PNGs|

Instrument checks exercise representative settings and transitions. Review passes covered baseline and inventory, rebuilt benches and controls, then targeted corrections and retests. Browser runs used Chromium 156.0.8078.4 with SwiftShader WebGL2 or disabled WebGL plus installed Chrome for front-panel targeting. One 1440 × 960 launch measured 2.35 s to the run control with WebGL and 0.96 s with fallback. These are single observations including startup. No device performance guarantee is inferred.

## Reproduction

Use Node.js and Python with Playwright Chromium installed. Reference browser scripts use the local Windows Playwright build 1248 where selected. Set executable_path to your installed browser or use Playwright defaults on another system. Keep node server.mjs running for checks that use HTTP. From the virtual directory run the following in order.

```text
node offline.mjs
node --test *.test.js
python review/render4.py before
python review/render4.py bench
python review/render4.py fallback
python review/walk4.py walk
python review/walk4.py desktop
python review/walk4.py mobile
python review/walk4.py offline
python review/controls4.py
python review/drag4.py
python review/panel4.py
python review/studies4.py canvas
python review/check4.py http
python review/operator4.py
python review/variants4.py
node review/report.mjs
python review/gallery.py
```

The instructor-facing matrix marks unverified topics explicitly. The test suite does not assert that every real instrument has been physically replicated.
