# Vector Analysis · audit
Reviewed 16 December 2026 against the local repository at 3bed1ea and the supplied 36-page lecture. The original PDF SHA-256 is `bdfd8fac34bff62ff40a07eb87832582333eb2a4f7a4409ff76736e791d46215`. Its bytes match the pre-edit archive.

## Scientific findings
- Pages 4–12. Scalars may carry signs. Projection onto a zero vector and the angle to it are undefined. The dot model now shows the projection foot. The face example gives 60°. Body diagonals give arccos(1/3) ≈ 70.53° for the selected orientation. Reversing one gives 109.47°. A centered wireframe represents the two lines.
- Pages 13–18. Select one signed face normal at a time. A stationary point can be a saddle. The heatmap used a different coordinate grid from the arrows. Both now sample the same plane. For the linear family the axial term c enters divergence even on the zero-height slice.
- Pages 19–23. Continuous mixed partials justify the zero identities. The second-derivative example uses dimensionless coordinates. The line integral uses exact segment midpoints for a linear gradient. The flux and circulation now use distinct surface and boundary expressions. Classical theorems require regular fields and consistent orientation.
- Pages 24–33. Use atan2 for the azimuth and exclude the axis for a unique horizontal basis. Both poles have zero azimuthal scale factor. Displayed cells use tangent-space lengths and differential products.
- Pages 34–36. Global potential and uniqueness claims require domain and boundary hypotheses. Uniformity and time independence are distinct. A normalized triangular density illustrates weak convergence, with a rescaled vertical axis.

## Evidence and scope
The detailed inventory is in CONTENT_COVERAGE.md and CHANGELOG.md. The code preserves the source document and displays corrections alongside it. The public repository base matched the local base during review. See VALIDATION_REPORT.md for the verification boundary.
