# Yellowstone Historical Climate Dataset

Version: 0.1.0
Provider: NASA POWER
Source products: MERRA2 and POWER
API version: v2.10.5
Retrieval date: 2026-12-13

## Coverage

1995-01-01 through 2025-12-31.
11,323 daily records per parameter.
45,292 individual parameter values.

Reference coordinates: 44.6 N, 110.5 W.
Reported elevation: 2437.49 metres.
Time standard: Local Solar Time.

## Source parameters

- T2M: daily mean temperature, degrees Celsius.
- T2M_MIN: daily minimum temperature, degrees Celsius.
- T2M_MAX: daily maximum temperature, degrees Celsius.
- PRECTOTCORR: corrected daily precipitation, mm/day.

## Aggregation

Annual mean temperature is the arithmetic mean
of daily mean temperatures.

Annual precipitation is the sum of daily precipitation
amounts over the complete calendar year.

Annual minimum and maximum temperatures are the
extrema of the daily minimum and maximum series.

Freezing days have a daily minimum below zero Celsius.
Wet days have at least 1 mm of daily precipitation.

Leap years are retained.

## Quality control

The ingestion script verifies the original SHA-256
fingerprint, units, coordinates, calendar coverage,
duplicate JSON keys, missing-value indicators,
finite values, temperature ordering and
nonnegative precipitation.

Incomplete datasets are rejected rather than interpolated.

## Climate baseline

The default project baseline covers 1995-2024.

Temperature is weighted by the number of days per year.
Precipitation is the mean of annual precipitation totals.

This is a project-specific baseline, not an official
WMO standard climate normal.

## Evidence and limitations

Daily inputs are gridded meteorological estimates.
Annual aggregates and anomalies are derived values.

The reference location is not a park-wide spatial average
or a direct weather station measurement.

Grid resolution, elevation differences, reanalysis bias
and uncertainty can affect ecological applicability.

Wet days and freezing days are descriptive indicators,
not validated extreme-event probabilities.

Historical climate data is not a future climate projection.
Historical forcing is not yet connected to the simulator.

The raw source snapshot is retained locally.
Its redistribution terms have not been independently verified.

## Reproduction

1. Retrieve the NASA POWER response using the source URL.
2. Verify the stored SHA-256 fingerprint.
3. Run python3 scripts/data/build-climate.py.
4. Run the automated regression tests.

The source snapshot is pinned. Updated API responses
require explicit review and a new dataset version.
