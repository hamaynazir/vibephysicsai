# V4.2.3 — final local review, 24 December 2026

- Kept the example gamma pulse consistent between the spectrum marker and caption. SCA counts now stay with the selected gate even when another window would accept that pulse.
- Clarified background and ADC overflow labels. Corrected illustrated miss paths and the signs for single-source dead-time positions.
- Matched the PMT gain response and particle colors in the two cutaways. Cleared overlapping text on compact screens.
- Recorded 148 passing automated checks and 48 screenshots. See [final acceptance](FINAL_ACCEPTANCE_V4.2.3.md) for scope, procedures and limits.

## V4.2.3 — initial local review

- Added Follow the Physics to the existing bench, with 41 default stages across six experiments and a detector-input branch for electronics.
- Linked equipment inspection, demonstrations, guided steps and the local tutor to the same read-only physics views. Playback does not advance acquisition.
- Distinguished retained arrival times, full gate totals, derived rates and conceptual tracks. Added selectable gamma lines and scattering angles.
- Added 10 model and integration checks in process.test.js. See the [local screenshots and verification notes](review423/).

---

# V4.2 — 22 December 2026

- Added 81 guided steps across the existing six experiments, including 58 animated apparatus operations.
- Added camera close-ups, fullscreen, replay, direct practice and keyboard operation.
- Added selected cable connections, source transfers, holder movements, button presses and dial rotations.
- Preserved V4.1 physics and geometry, restoring the prior session when training ends.
- Verified 121 automated checks, all six 3D and 2D automatic rehearsals, desktop and emulated mobile practice. See [procedure verification](PROCEDURE_REVIEW.html) for scope and limitations.

---

> Public release V4.1 uses the build identified as V5 in the following pre-release review. Local files, comparisons and test runners referenced below belong to the offline review package.

# V5 final review | 21 December 2026

[Local laboratory](./?v=5#1) · [Screenshot comparison](https://github.com/hamaynazir/vibephysicsai/tree/backup/nuclear-before-v4-1-65bbd91/laboratories/nuclear/virtual) · [Final acceptance](FINAL_ACCEPTANCE.md) · [Test evidence](TEST_RESULTS.md)

The current local preview uses port 4280. The standalone file is `V5/Nuclear_Lab_V5_Final.html`. Earlier port numbers, filenames and test counts below belong to archived builds.

## Task 6 changes

- Compared six pairs of V4 and V5 benches in WebGL, 2D and full-page captures. Added a side-by-side gallery and checks for baseline controls, graph choices, field values, camera labels and screenshot loading.
- Restored the visible detector chain in the 2D electronics Random input. The compressed schematic now supports source movement, separate pulser and rack supply controls and both ends of all four patch leads.
- Fixed the first 3D camera label on the counting board. Replaced the redundant efficiency scan shortcut with direct isotope switching. Preserved horizontal geometry, the original distance scan and optional upright configuration.
- Rechecked all equipment identifiers and quantities against V4 and the course register. Added structured browser evidence, the complete coverage report and final regression runners.
- Rebuilt the offline file and versioned the local candidate. Allowed comparison PNGs under the local evidence route. No changes to the scientific modules since Task 5.
- Reran 110 automated tests and 48 separate independent comparisons. All passed. Real instrument calibration, hardware-specific performance and physical device testing remain open.

