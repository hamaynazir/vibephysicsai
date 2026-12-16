# Vector Analysis · validation

Local source based on 3bed1ea. Tested on 16 December 2026.

| Check | Evidence | Result |
|---|---|---|
| Source preservation | Byte comparison with the archive before editing | Identical PDF |
| Repository suite | node --test tools/*.test.mjs with generated reading assets present | 119 passed, 0 failed |
| Science tests | tools/emt.test.mjs covers orthogonality, vector reconstruction, quadrants, zero inputs, finite differences, numerical flux, circulation and path integrals | Passed |
| Browser | Chrome 159 headless with local files supplied through Playwright request routing | All 36 slide images loaded and captured |
| Layout | 24 companion sections at 1440×980, 820×1060, 390×844 and 320×690, with both themes represented | No horizontal overflow detected in document, navigation, companion or model |
| Controls | 100 range inputs exercised at both endpoints, 24 presets, reset, compare, three explanation depths, 23 response graphs | No nonfinite readings observed |
| Motion | 13 sections stepped and restarted with reduced motion enabled | Clock advanced and reset |
| Interaction | Dragged endpoint from (2,1) to (1,0), toggled sync, turned pages, opened help, formula index and chapter map, enlarged diagram, entered and exited simulation view | Passed |
| Assessment | Submitted incorrect then correct choices in all 24 concepts and accepted the stored solutions for all 16 calculations | 24/24 and 16/16 persisted after reload |
| Boundary examples | At w = 1 the triangular pulse has height 1 and second moment 1/6. For w = 0.15 its second moment is 0.00375. The two diagonal angles are 60° and 70.5288°. | Analytical checks |

## Interpretation

The plots sample the same model functions used by the numerical readouts. The curves visualize one changing parameter at a time. Lengths in the vector scene are projected, field arrows use compressed magnitudes and pulse height rescales with width. The answer counter measures the latest response per item. A correct retry resolves an item.

The source slides retain original typesetting and wording. Extracted transcripts can lose mathematical notation. Browser checks cover the specified cases and cannot establish exhaustive mathematical correctness, real-device touch behavior, screen-reader compatibility or cross-browser parity. Production deployment is tracked separately by the GitHub Pages workflow.

## Reading edition

The text view pairs a title page and 35 edited entries with the corresponding original slides. Chrome rendered all 24 sections of the formula index. The mobile checks included 320 and 390 CSS pixels. The first narrow-screen pass identified long expressions on pages 19, 27 and 29. The revised edition separates terms across lines. Original slide images retain the source typography. Choose Slides to see the complete source or expand an individual original slide.
