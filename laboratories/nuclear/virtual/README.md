# Vibe Physics AI · Nuclear Virtual Laboratory V4

Open Nuclear_Lab_V4.html at the package root in a modern desktop browser. The file includes the manual, renderer and teaching logic. No account, upload, internet connection or installation is required. Nuclear_Lab_V3.1.html is the preserved baseline.

Choose a station across the top. Demonstration starts with synthetic data. Change to Guided, Free or Practical to work through a new measurement. Adjust distance and angle below the scene or drag a source in WebGL. Use Equipment to select and rotate individual parts, inspect references, adjust supported settings or export a station inventory. Connections opens the first faulty path or a lead. Follow the signal shows the explanatory sequence. A recorded arrival train needs a completed simulated gate. Explanatory animation runs on a separate clock.

1. Run 100 gates and compare the histogram with the predicted distributions.
2. To estimate repeatability, choose Instrument settings, raise Repeat scans above one, scan and inspect Repeated candidates.
3. Start in SCA for the manual procedure. Use MCA for simultaneous bins. Compare the two fitted cobalt anchors with the independent sodium peaks.
4. The initial periodic demonstration makes frequency measurable. Choose Random or Equipment → Use detector for the manual Co-60 chain. Select Attenuated PRE to use the monitor attenuator. Save traces through Equipment → Graph paper.
5. Keep the two horizontal holders fixed and switch the exposure. Choose the reference preset before the run. Practical withholds the recovery constant.
6. Start on the horizontal rail. Check age and emission assumptions, run ten pairs and compare isotopes. Upright is an optional illustrative mount.

Files provides saved runs, export, comparison and reports. Save before changes that reset observations. The standalone tutor uses local programmed guidance. Browser storage belongs to that browser and file location.

## Reproduce locally

From site with a current Node.js installation, run npm start and visit http://127.0.0.1:4274/laboratories/nuclear/virtual/?v=4#1. The service listens on loopback. Run npm test for the numerical regressions and npm run build to regenerate the single-file preview. No npm dependency download is required. See TEST_RESULTS.md for browser checks.

## Review guide

The top-level V4_Comparison, V4_Renderers and V4_Inspector galleries link to full frames. The source and evidence directory is site/laboratories/nuclear/virtual. Begin with FINAL_ACCEPTANCE.md, COMPLETENESS.md, MANUAL_MATRIX.md and LIMITATIONS.md. See EQUIPMENT_INVENTORY.md or the machine-readable JSON for individual items. The validation folder contains six reports. Old design notes, where included, describe earlier versions only.
