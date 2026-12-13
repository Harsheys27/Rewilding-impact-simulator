# Scientific Evaluation — Stage 06

## Status

Engineering implementation verified.
Independent scientific validation remains outstanding.

## Implemented capabilities

- Historical climate forcing
- Reproducible Monte Carlo hindcasting
- Observed wildlife population comparison
- Demographic parameter calibration
- Retrospective holdout evaluation
- One-at-a-time sensitivity analysis
- Conditional simulation uncertainty intervals
- Calibration error heatmap
- Background research computation
- JSON experiment export

## Additional baseline comparison

The last training observation was 123 wolves in 2020.

A constant population benchmark of 123 produces
absolute errors of 15, 15 and 39 wolves across the
2022, 2024 and 2025 holdout observations.

Mean absolute error: 23 wolves.
Root mean squared error: approximately 25.63 wolves.

| Model | Holdout MAE |
|---|---:|
| Original model | 8.7617 |
| Calibrated model | 19.0717 |
| Last training observation baseline | 23.0000 |
| Initial population baseline | 74.0000 |

## Scientific interpretation

The original model outperformed both persistence
benchmarks in this limited retrospective experiment.

Calibration improved training fit but worsened
holdout performance.

The selected birth multiplier reached the upper
search boundary. Similar training errors across
multiple parameter combinations indicate possible
parameter non-identifiability.

Original provisional parameters remain the default.

## Outstanding limitations

- Only four training and three holdout observations.
- Historical observations were previously examined.
- Climate forcing is retrospectively available.
- Calibration candidates use the full historical horizon.
- Shared seeds do not guarantee identical random draws
  across different population trajectories.
- Demographic parameters remain provisional.
- Explicit prey dynamics are absent from the hindcast.
- Observation uncertainty is not modeled.
- Multi-seed robustness and ensemble convergence
  require additional investigation.
- No independent predictive accuracy claim is supported.

## Engineering verification

- 629 automated tests passed.
- 24 test suites passed.
- ESLint passed.
- Both TypeScript configurations passed.
- Production build passed.
- All 12 manual browser acceptance checks passed.

## Technical debt

- Simulator bundle exceeds 500 kB after minification.
- Additional automated browser coverage is required.
- Server-side execution and persistence remain pending.
- The stronger persistence benchmark is documented
  but not yet integrated into the research dashboard.

## Conclusion

The platform supports reproducible exploratory
computational ecology experiments.

It is not yet a scientifically validated ecological
forecasting or conservation decision-making system.
