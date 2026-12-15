# Yellowstone wolf parameter calibration

Protocol version: 0.1.0

## Objective

Evaluate whether constrained adjustment of provisional demographic
parameters improves historical population reconstruction.

## Experimental design

Initialization: 2003, 174 reported wolves.

Training observations: 2005, 2007, 2008 and 2020.

Chronological holdout observations: 2022, 2024 and 2025.

Missing observations are not interpolated.

## Search procedure

A deterministic grid search evaluates 121 combinations of birth-rate
and mortality-rate multipliers between 0.5 and 1.5, in increments of 0.1.

Each candidate uses 200 Monte Carlo runs and seed 42.

The objective is minimum training mean absolute error.

Exact ties favor parameters closest to the original multipliers,
followed by deterministic numerical ordering.

The original species database remains unchanged.

Carrying capacity, climate response and other model parameters
remain fixed.

## Evaluation

Compare the selected candidate against the original model and
constant-population persistence baseline.

Report training and holdout MAE, RMSE, bias, relative baseline skill
and empirical simulation interval coverage separately.

Holdout metrics must not determine candidate selection.

## Scientific limitations

Only four training and three holdout observations are available.

The full historical record was examined before this protocol was
implemented. The holdout is therefore retrospective and is not an
untouched independent validation dataset.

The parameter bounds are experimental choices, not biological
confidence intervals.

Multiple parameter combinations may produce similar trajectories.
Fitted multipliers must not be interpreted as independently
measured demographic rates.

Retrospective climate inputs do not establish forecasting accuracy.

No independent scientific validation is claimed.

## Experimental results

- Candidates evaluated: 121
- Selected birth multiplier: 1.5
- Selected mortality multiplier: 1.3
- Training observations: 4
- Retrospective holdout observations: 3

| Metric | Original | Calibrated |
|---|---:|---:|
| Training MAE | 24.0600 | 21.2925 |
| Training RMSE | 26.3566 | 26.0054 |
| Holdout MAE | 8.7617 | 19.0717 |
| Holdout RMSE | 11.8112 | 22.4290 |
| Holdout interval coverage | 1.0000 | 0.6667 |

## Interpretation

Calibration reduced training MAE by approximately 11.5%
but increased retrospective holdout MAE by approximately 117.7%.

This is consistent with potential overfitting and limited
parameter identifiability.

The selected birth multiplier reached the upper search bound.

The original provisional parameters remain the default.
Calibrated parameters are retained for experimental comparison.

These results do not establish independent predictive validity.
The evaluation sample is small and was previously examined.

## Engineering verification

- 617 of 617 automated tests passed.
- All 23 test suites passed.
- ESLint passed.
- Both TypeScript configurations passed.
- Production build passed.
- Bundle-size optimization remains pending.
