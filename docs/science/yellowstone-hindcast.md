# Yellowstone wolf historical hindcast

Status: Exploratory, uncalibrated experiment.

## Configuration

Initial year: 2003.
Initial population: 174 reported wolves.
Final year: 2025.
Simulation transitions: 22.
Monte Carlo runs: 200.
Default seed: 42.

The experiment uses a single-species model.
Explicit prey dynamics are not represented.

## Historical climate

Annual NASA POWER temperature estimates and precipitation
totals drive historical population transitions.

The precipitation reference is the mean annual total
during 1995-2002, preceding the initialization year.

The destination calendar year's climate is applied to
each annual transition.

Historical extreme events are not reconstructed.
The hypothetical extreme-event multiplier is disabled.

## Evaluation

Predictions use the Monte Carlo ensemble mean.
The constant initial population is the persistence baseline.

The initialization observation is excluded from scoring.
Missing wildlife observations are not interpolated.

Evaluation reports MAE, RMSE, signed bias, baseline error,
relative MAE skill and empirical simulation interval coverage.

## Limitations

NPS population counts may represent minimum detected abundance.
Observation uncertainty is not explicitly modeled.

Climate data represent a single gridded reference location.
Demographic parameters and genetic fitness remain provisional.

Simulation intervals are conditional on model assumptions.
They are not calibrated confidence intervals.

The historical climate inputs are known retrospectively.
This experiment does not establish future predictive accuracy.

No independent validation or parameter calibration is claimed.

## Uncalibrated benchmark — v0.1

Configuration:
- Species: Gray Wolf
- Historical period: 2003–2025
- Precipitation baseline: 1995–2002
- Initial reported population: 174
- Monte Carlo runs: 200
- Random seed: 42
- Post-initialization observations: 7

| Metric | Result |
|---|---:|
| MAE | 17.503571 |
| RMSE | 21.371530 |
| Signed bias | 5.426429 |
| Persistence baseline MAE | 54.571429 |
| Persistence baseline RMSE | 59.830714 |
| Relative MAE skill | 0.679254 |
| Empirical interval coverage | 0.714286 |
| Covered observations | 5 of 7 |
| Final reported count | 84 |
| Final ensemble mean | 103.87 |

The model reduces MAE by approximately 67.93% relative
to the constant-population persistence baseline in this
specific historical experiment.

This is not a general predictive accuracy percentage.
No parameter calibration or independent validation
has been performed.

The small evaluation sample, retrospective climate inputs,
provisional demographic parameters and observation uncertainty
limit the conclusions that can be drawn.

## Engineering verification

- 598 of 598 automated tests passed.
- All 22 test suites passed.
- ESLint and both TypeScript configurations passed.
- Production build passed.
- Bundle-size optimization remains pending.
