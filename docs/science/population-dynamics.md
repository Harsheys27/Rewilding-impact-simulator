# Population Dynamics Model V2

## 1. Purpose

The population dynamics module provides a deterministic
baseline for modelling density-dependent reproduction
and mortality in ecological populations.

It is an experimental computational model, not a
scientifically validated forecasting system.

## 2. Mathematical formulation

The baseline continuous-time model is:

dN/dt = B(N) - D(N)

Where:

B(N) = b * N * max(0, 1 - N/K)

D(N) = d * N

Therefore:

dN/dt = N * (b * max(0, 1 - N/K) - d)

## 3. Parameters and units

| Parameter | Description | Unit |
|-----------|-------------|------|
| N | Population abundance | Individuals |
| b | Per-capita birth rate | Per year |
| d | Per-capita death rate | Per year |
| K | Density-dependence scale | Individuals |
| t | Simulation time | Years |
| dt | Numerical integration interval | Years |

All numerical inputs must be finite.

Population abundance and demographic rates must
be nonnegative.

K and dt must be strictly positive.

## 4. Model assumptions

- Populations are represented as continuous abundances.
- Individuals within a species are treated uniformly.
- Birth and death rates are constant within a baseline step.
- Reproduction decreases with population density.
- Reproduction cannot become negative.
- Mortality is proportional to population abundance.
- Migration is not included in the baseline model.
- Age structure and spatial heterogeneity are not modelled.
- A zero population remains zero without reintroduction.
- Population abundance is not artificially capped at K.

## 5. Equilibrium behaviour

For positive birth rates exceeding death rates,
the positive equilibrium is:

N* = K * (1 - d/b)

K is therefore a density-dependence scale rather
than necessarily the realised equilibrium abundance.

If death rates exceed or equal birth rates,
there is no positive equilibrium.

If both rates are zero, abundance remains constant.

## 6. Numerical requirements

The numerical implementation must:

- Preserve nonnegative population abundance.
- Reject invalid or nonfinite parameters.
- Detect numerical overflow.
- Preserve zero-population states.
- Support populations initially above K.
- Avoid arbitrary population caps.
- Produce deterministic results for identical inputs.
- Document its numerical integration method.
- Be independently testable.

## 7. Required mathematical tests

- Zero initial population.
- Zero birth and death rates.
- Positive growth at low population density.
- Population decline under excessive mortality.
- Density-dependent reproduction.
- Population above the density scale.
- Positive equilibrium preservation.
- Nonnegative population abundance.
- Invalid parameter rejection.
- Numerical overflow detection.
- Deterministic execution.

## 8. Scientific limitations

Existing species parameters are provisional and
have not been independently calibrated.

The existing carryingCapacity field will initially
represent the density-dependence scale K.

This interpretation must be reviewed during
real-world ecological data integration.

Passing numerical tests does not establish
real-world predictive accuracy.

## 9. Future extensions

- Simultaneous multispecies population updates.
- Predator-prey interactions.
- Interspecies competition.
- Climate-dependent demographic rates.
- Environmental stochasticity.
- Demographic stochasticity.
- Extinction and survival modelling.
- Parameter uncertainty.
- Empirical calibration and validation.

These extensions will be implemented and evaluated
in subsequent redevelopment milestones.
