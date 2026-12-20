# Nuclear Virtual Laboratory V4 · review decision

**Local review candidate. Production approval pending.** V3.1 remains separate. The course workflows passed the recorded tests. Full physical equivalence and external validation remain open.

|Course station|Listed units represented in both inspector views|Checked output|
|---|---:|---|
|1 · Counting statistics|17 / 17|100 gates, spread, histogram and event times|
|2 · Operating voltage|21 / 21|21 paired settings and repeated candidate selection|
|3 · Gamma spectroscopy|26 / 26|SCA acquisition, calibration, width and alternative MCA|
|4 · Nuclear electronics|29 / 29|Detector chain, periodic reference, patch panel, attenuation, common-grid traces|
|5 · Dead time|15 / 15|Four fixed-geometry groups, observed losses, repeated estimates|
|6 · Efficiency|17 / 17|Paired gates, isotope choice, angular acceptance, decay and rail geometry|

All 125 mapped units are represented, including subassemblies, inferred integration and accessories. Alternative setups were checked separately. See COMPLETENESS.md for the counting rules. The register does not establish that all units are distinct external instruments or exact replicas. No missing mapped component or blocking failure was found in the tested course workflows.

62 numerical and regression tests passed. The operator and inspector checks passed for nine configurations. Desktop, emulated touch layouts, disabled networking and fallback rendering were exercised. Review TEST_RESULTS.md for commands, logs and scope.

Before production, review the V4_Comparison and V4_Inspector galleries, the six scientific reports, MANUAL_MATRIX.md and LIMITATIONS.md. Exact university equipment identity, measured calibration, physical touch-device testing and detailed discussion-answer review remain unresolved. No production action was taken.

Release adjustment: efficiency bench stopwatch and forceps tray hidden in both renderers. The integrated gate timer and source controls retain their functionality. User explicitly approved publication.
