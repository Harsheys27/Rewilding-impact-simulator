# Demographic sensitivity analysis

## Status

Exploratory computational experiment.

## Method

One-at-a-time sensitivity analysis varies birth and
mortality multipliers independently.

Each parameter is evaluated at:

- 0.50
- 0.75
- 1.00
- 1.25
- 1.50

The other demographic multiplier remains at 1.00.

The original hindcast is the reference experiment.
All experiments share the same seed and ensemble size.

The application reports final ensemble mean population,
central 90% simulation intervals, absolute population
change, percentage change and training MAE.

Parameter sensitivity summaries report the difference
between maximum and minimum final simulated populations.

## Research dashboard

The dashboard computes calibration and sensitivity
experiments in a dedicated browser Web Worker.

Users can inspect historical observations, simulated
trajectories, uncertainty intervals, training and
retrospective holdout metrics, calibration error surfaces
and demographic sensitivity.

The experiment results can be exported as JSON.

## Limitations

One-at-a-time sensitivity analysis does not quantify
all parameter interactions.

The multiplier ranges are experimental choices rather
than empirically established confidence intervals.

The model is not independently scientifically validated.

The original demographic parameters remain the default.

Sensitivity of simulated outcomes does not establish
causal relationships in real ecosystems.
