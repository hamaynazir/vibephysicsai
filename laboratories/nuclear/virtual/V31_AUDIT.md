# V3.1 pre-implementation decisions

The V2 source and captures, V3 source and FINAL_ACCEPTANCE.md, the manual page register and the manufacturer setup sheets were compared before editing. Preserve original acquisition records and tests. Store V3 separately. No deployment.

| Experiment | Observed issue | Planned correction |
|---|---|---|
| 1 | P1314500 p. 3 shows a board with a horizontal tube. V3 has the correct axis but lacks scale labels and a clear electrical termination. | Keep it. Mark radial distances and improve live counter and lead. |
| 2 | Horizontal PMT is appropriate. The supply is visually secondary and the candidate rule can be mistaken for the 09101-00 range. | Emphasize the bias reading and separate model response and catalogue limits. |
| 3 | P2524215 p. 7 depicts horizontal input and separate instruments. The V3 analyzer omits the bias unit. | Retain the course SCA and separate MCA. Add explicit bias, trace origins and uncertainty checks. |
| 4 | Test leads on the pulser end at arbitrary patch positions. Trigger opens the scope without focusing its control. | Map the selected probe to a labeled monitor output. Preserve the four signal links. |
| 5 | V3 overhead fixture superseded the V2 horizontal apparatus without evidence. The manual pp. 22–24 requires fixed positions. | Restore V2 plate, horizontal end-window tube, symmetric positions and stable empty holders. Preserve all V3 estimators and tests. |
| 6 | P2524101 pp. 6–7 supports the horizontal geometry. The upright option is not documented as a Type B fixture. | Keep horizontal default, identify the alternate as a generic educational model. Distinguish particle flow, response and counting losses. |

Recheck the previous release limits individually. The Spectrum Techniques student laboratory manual p. 44 illustrates a downward end window for an alternative efficiency setup. It does not establish compatibility with PHYWE hardware.
