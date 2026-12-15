# Simultaneous Population Updates

## 1. Purpose

Eliminate mixed-year population reads and species-order
bias in the ecological simulation engine.

## 2. Existing implementation

The legacy engine modifies each species population
immediately after calculating its annual update.

Subsequent species may therefore observe populations
from different simulation years.

This creates an artificial dependency on input ordering.

## 3. Mathematical formulation

Let N(t) represent the population vector at time t.

The next ecosystem state is defined as:

N(t+1) = F(N(t), parameters, stochastic inputs)

Every species update must depend exclusively on the
same starting population vector N(t).

No species may access another species' partially
updated population during the current annual interval.

## 4. Update architecture

Each annual update consists of three phases:

1. Capture an immutable population snapshot.
2. Calculate all next populations independently
   using the snapshot.
3. Commit all calculated populations together.

Population values remain continuous internally.
Rounding is restricted to output presentation.

## 5. Deterministic species ordering

Species must be processed in a canonical order
based on their unique identifiers.

Ordering must not depend on locale-specific
comparison behaviour.

Equivalent species configurations with different
input ordering must produce equivalent numerical
trajectories when using the same seed.

The original input array must not be mutated.

## 6. Stochastic inputs

Random-number assignment must be deterministic
for equivalent species configurations.

Canonical ordering will be used to remove
input permutation effects on random-number
assignment.

Independent species-specific random streams
may be considered in future redevelopment.

## 7. Numerical safeguards

All calculated populations must remain finite
and nonnegative.

Existing numerical overflow protections must
remain active.

No arbitrary upper population cap may be
introduced to conceal ecological instability.

## 8. Required verification

- Immutable starting population snapshots.
- Simultaneous population state transitions.
- Input array immutability.
- Species-order independence.
- Deterministic seeded trajectories.
- Zero population preservation.
- Single-species regression compatibility.
- Multi-species regression compatibility.
- Numerical error propagation.

## 9. Known limitations

Simultaneous population updates do not independently
correct unrealistic ecological interaction equations.

The legacy positive interaction multiplier caused
Gray Wolf population overflow during the annual
update from year 283 to year 284 in the 500-year
stress configuration.

Ecological interaction redevelopment is required
before long-duration numerical stability can
be established.

The existing stress test must be preserved.

## 10. Scientific status

This specification establishes a computational
architecture, not empirical ecological validity.

Species parameters and interaction coefficients
require independent scientific calibration.
