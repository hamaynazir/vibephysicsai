# Apparatus review · V3.1

[Product photographs, technical references and dimensions](EQUIPMENT_SOURCES.md) · [Course manual](../assets/manual.pdf) · [Before and after](review/v31/compare.png)

Each plate below is an original WebGL capture. Product numbers describe references. A drawing of a fixture does not establish that a corresponding commercial unit exists. In horizontal stations the normal points out of the left end face toward the source. The source-to-window dimension terminates at the face center. The display compresses distance monotonically. Use the readout for physical units. Apparatus rotation changes the camera projection only.

## 1 · Gate counting

![Board and counter](review/v31/gpu-1.png)

P1314500 p. 3 and course pp. 3–7. An upright 02150-00 board holds the 09005-00 tube horizontally with a 09201-00 holder. The 09202-00 sample faces the end window. Radial markings and a software histogram augment the reference. A wired counter represents 13609-99. Select gate duration and repeat count using acquisition controls, then inspect observed frequencies and Poisson and Gaussian predictions. [Canvas](review/v31/fallback-1.png)

## 2 · Bias characterization

![Scintillator, supply, amplifier and scaler](review/v31/gpu-2.png)

Course pp. 8–10. Borrow the horizontal axis from P2524215 p. 7 for a representative bias scan. The source faces the scintillator end of a 09101-00 style head. Separate leads connect PMT bias and signal. The 09107-99 reference supply sits below the amplifier. The scaler accepts the amplifier output. Vary bias, gain and threshold and acquire gross and background gates at the same settings. The scan rule uses the acquired points. [Canvas](review/v31/fallback-2.png)

## 3 · Energy measurement

![SCA chain](review/v31/gpu-3.png)

Course pp. 11–16. The rail locates the source in front of the crystal. Rear bias and pulse paths are distinct. A preamplifier and shaping stage feed a swept SCA window and timed counter. The separate [MCA view](review/v31/chrome-mca.png) takes its horizontal arrangement from P2524215 p. 7. Its educational analyzer accumulates simultaneous bins and sends data to a display. The simulated bin count and processing time differ from the 13727-99. Calibration uses fitted cobalt anchors. [Canvas](review/v31/fallback-3.png)

## 4 · Electronics

![Electronics and monitor outputs](review/v31/gpu-4.png)

Course pp. 17–21 and ORTEC signal analysis. The pulser has no detector geometry. The selectable [detector source](review/v31/chrome-detector.png) has a horizontal scintillator. The modeled path is input → preamp → shaper → SCA → scaler. Two buffered monitor outputs route selected taps to a scope. Trigger, scale, timebase and channel actions open or update the working controls. The discriminator function is built into the SCA. Physical connector spacing, return paths and impedance are schematic. [Canvas](review/v31/fallback-4.png)

## 5 · Two-source dead time

![Horizontal end window and two carriers](review/v31/gpu-5.png)

Course pp. 22–24. One horizontal end window, two adjustable arms in the horizontal plane and a wired counter. The V2 polar fixture is a course model. The window normal bisects the source rays. At 4 cm and ±45° the horizontal offsets in the frame are −2.828 cm along x and ±2.828 cm along z. Changing exposure transfers the inserts between the plate and storage tray. The four measurement states retain the same sockets. The simulation treats a parked insert as absent. There is no shielding or scatter prediction. The downward V3 assembly is removed from this experiment.

[First](review/v31/holders-0.png) · [Second](review/v31/holders-1.png) · [Both](review/v31/holders-3.png) · [Background](review/v31/holders-2.png) · [Canvas plan](review/v31/fallback-5.png)

## 6 · Distance and efficiency

![GM distance rail](review/v31/gpu-6.png)

Course pp. 25–28 and P2524101 pp. 6–7. The movable source sits on a graduated horizontal rail. A reference support fixes the window center. The adjustable pivot and digital dimension are representative. The manual's 6.75 mm model radius and the listed GM tube diameter describe different quantities. The [optional stand](review/v31/chrome-upright.png) illustrates the downward orientation described in the Spectrum Techniques student manual p. 44. The sensitive window faces down and the sample faces up. The readout separates emission, angular acceptance, response, background and dead-time losses. [Canvas](review/v31/fallback-6.png)

## Review outcome

The three horizontal single-source stations share the physically motivated end-on arrangement. Distinctive elements are the bias stack, the SCA or MCA measurement chain and the GM distance rail. The counting board, rack and two-source plate serve different measurement tasks. [Maximum travel captures](review/v31/angle.png) cover 15 cm and 65°. Projection can hide small details at oblique angles. The view controls and numerical settings remain available. No mechanical safety or exact-scale fit is asserted.
