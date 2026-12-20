# Manual audit and correction register

Source: University of Sulaimani, Fourth Year, First Semester, Nuclear Laboratory 2026–2027. PDF pages include the cover. The existing local manual (736,557 bytes) has SHA-256 58e84aed2ddd34aada8db50e8334a5c361f48670336c4fae79d927d0a1a18758. The supplied file has the same size and matching text and pagination. The original stays unchanged. The register covers the six workflows and their question themes. For all original questions open Manual. The app supplies one focused self-check per experiment and 44 review prompts.

| PDF page | Review and implemented interpretation |
|---|---|
| 1–2 | Cover, identifying fields and contents. Printed page labels are one lower. Neither a manufacturer inventory nor student measurements are provided. |
| 3 | Eq. 1 and deviation sum use n records indexed 1 through n. The printed 0 to n range would include an extra record. N is an integer for one gate. N/t has units s⁻¹. |
| 4 | Eq. 2 is the sample standard deviation with n−1 degrees of freedom. The theoretical width uses the square root of the expected count, estimated from the mean. Eq. 3 and Fig. 1 describe a density. A finite bin requires integration. The normal FWHM factor is 2√(2 ln 2). It is only a width approximation for Poisson counts. |
| 5 | Table 1 is implemented as observations plus Poisson masses and a Gaussian density. Table 2 has 100 illustrative counts, mean 61.33, range 21–99. It is available under Advanced settings. Its provenance is a printed illustration. |
| 6 | Table 3 has eight intervals despite the request for at least ten. Rebinning Table 2 into [20,30), …, [90,100) gives 4,7,9,25,25,17,12,1. The printed frequencies differ. The stated range conflicts with Table 2. Fig. 2 is qualitative. Use 12 bins by default. |
| 7 | Q1–7 concern spread, distributions, applications and errors. Counting noise remains even at constant intensity. Check for changes in background or source rate before attributing excess variance to random decay. |
| 8 | The activator is Tl, thallium. A deposited energy produces light through electronic excitations and activator states. Photoelectrons multiply at dynodes. Neither gain nor incident energy can be inferred from total counts alone. |
| 9 | Fig. 1 is a schematic chain. Use kV as in the table. The keV unit in the procedure is energy. Each of the 21 biases from 0.80 to 1.00 kV has a separate 10 s gross and background observation. Divide the difference by 10 for cps. |
| 10 | Fig. 2 gives no quantitative response function. Q1–9 address operating bias, BLV, width and multiplication. A maximum alone is insufficient. Apply the documented local stability heuristic and evaluate noise and width separately. |
| 11 | Correct the Na-22 daughter to Ne-22. Positron emission and electron capture populate excited neon. Co-60 undergoes beta-minus decay to Ni-60. The calibration uses evaluated energies rather than rounded peak labels. |
| 12 | Treat energy, efficiency and peak-width calibrations as distinct. Energy resolution is dimensionless. A smaller FWHM/E indicates better separation at that energy. |
| 13 | Fig. 1 and Table 1 prescribe the SCA chain with the Na-22 source first, at about 3 cm and 0.9 kV. Retain the scaler and the lower-level scan. The 3.30 V endpoint and default 0.02 V window are teaching choices. |
| 14 | Table 2 repeats the measurement with Co-60. Fig. 2 labels the low sodium feature as pair production. Its expected principal origin is annihilation of emitted positrons. A 511 keV feature alone cannot identify the parent uniquely. |
| 15 | Fig. 3 and Eq. 1 use inconsistent ordering. Use (E₂−E₁)/(V₂−V₁) in keV/V for increasing pulse heights. Reject reversed or unresolved anchors. Eq. 2 omits the intercept, so use E=mV+b. |
| 16 | The width transforms by absolute slope only, whereas the peak energy includes b. Do not divide the voltage width by the peak voltage when b is nonzero. Q1–5 concern calibration specificity, broadening and resolving power. Two anchors cannot test linearity. |
| 17–18 | The apparatus specifies a 74 kBq Co-60 reference on 4 September 2004. The electronics exercise uses fixed test pulses, without inferring a present-day detected rate from that activity. A preamplifier integrates and conditions charge. |
| 19 | Gain is a ratio of consistent amplitudes. The discriminator receives an analog input and produces logic. Use strict lower and upper limits on a positive peak. Bipolar and unipolar are separate outputs. |
| 20 | The waveform figure is schematic. Compare like traces at common units. Count standardized logic events with a scaler. The timer fixes exposure independently of trace scale. |
| 21 | Procedure 4 and Q1–6 require a time distinction. Use a defined periodic train for 1/T. An isolated pulse width is not an arrival period. A stochastic train has a mean rate. |
| 22 | Dead time is an effective system property depending on recovery and threshold. The reference model fixes a non-extending blind interval. Real partial recovery is excluded. |
| 23 | Two Sr-90 positions at nominal 45°, 4 or 5 cm. The table has four groups including background. Take ten independent gates for each. Eq. 1 is first order in losses. Eq. 2 uses a square root and assumes negligible background after subtraction. |
| 24 | Divide gate means by exposure before evaluating either equation. Apply Eq. 3 to gross and background separately for the physical inversion. Reject saturation, nonpositive singles and inconsistent rate ordering. Q1–7 cover recovery, actual rate and measurement bias. |
| 25 | Near-unit efficiency for entering charged particles is conditional. Losses at the window and in matter can matter. The virtual beta and photon responses are adjustable assumptions. |
| 26 | Fig. 1 assumes an on-axis point and circular aperture. πr²/d² approximates Ω in the far field. Use the exact disc formula. r = 0.675 cm is a manual assumption. The printed correction on a net rate is approximate. |
| 27 | Interpret 74,000 as initial Bq and 3/9/2004 as 3 September. Use elapsed years with half-lives in years. The duplicated decay constant is ln 2/T½. Manual half-lives 28.5 and 2.6 y are distinct from evaluated values 28.91 and 2.6018 y. Activity must be multiplied by radiation yield. Use 400 µs by default. |
| 28 | Q1–10 cover emission, geometry and material response. For this per-quantum model G is at most one half. A response outside [0,1] flags inconsistent data. Low net significance does not prove zero efficiency. |

