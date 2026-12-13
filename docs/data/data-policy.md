# Scientific Data Policy

## Scope

Yellowstone is the first ecosystem selected for
source-backed data integration.

## Evidence classifications

- Observed: directly reported measurements or counts.
- Estimated: statistically inferred quantities.
- Derived: calculated from documented source records.
- Assumed: provisional model parameters.
- Synthetic: artificial scenarios and test fixtures.

## Requirements

Every imported dataset must document:

- Original source and organization.
- Source URL and retrieval date.
- License or reuse restrictions.
- Temporal and geographical coverage.
- Measurement units and methodology.
- Known limitations and uncertainty.

## Reproducibility

Original records must be preserved when permitted.
Processed records must be reproducible through
documented transformations.

Missing observations must not be fabricated.
Occurrence records must not be treated as population counts.
Different geographical population scopes must not be
combined without explicit justification.

## Model limitations

Existing demographic, genetic, ecological and climate
parameters are provisional unless individually sourced.

Automated computational tests do not establish
real-world predictive accuracy.

External integrations must not be described as active
until ingestion and verification have been implemented.
