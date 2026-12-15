# Species taxonomy and parameter provenance

Dataset version: 0.1.0
Retrieval date: 2026-12-13

## Taxonomy

Publisher: Global Biodiversity Information Facility (GBIF).

Eight initial temperate species were queried using the
GBIF species matching API.

Matched and accepted taxonomic identifiers are retained
separately to preserve synonym relationships.

GBIF matching confidence is not simulation accuracy.

## Occurrence evidence

Temporal coverage: 1995-2025.

Geographic coverage:
Longitude -111.2 to -109.8.
Latitude 44.1 to 45.2.

This bounding box is not the Yellowstone National Park boundary.

Queries select coordinate-bearing records reported as present
without flagged geospatial issues.

Occurrence counts are counts of matching records, not
individual animals, population estimates or carrying capacities.

Zero records do not demonstrate species absence.

The Grizzly Bear lookup represents species-level Ursus arctos,
not a separately resolved subspecies.

## Model parameters

Seven numerical parameters per existing species are inventoried.

All inherited numerical parameters remain classified as assumed.

No demographic parameters are inferred from occurrence counts.

Diet, habitat preferences and other categorical traits remain
provisional and require separate sourcing.

Parameter uncertainty bounds are not yet quantified.

## Reproduction

Raw API snapshots are retained locally.

Verify snapshots using:
shasum -a 256 -c docs/data/gbif-source-checksums.sha256

Generate the application dataset using:
python3 scripts/data/build-species.py

Run the automated regression tests.

Redistribution permissions have not been independently verified.
The registry contains derived metadata and aggregate record counts.

No live API integration or empirical calibration is claimed.

## Taxonomic resolution review

Matched rank and accepted rank are stored separately.

The GBIF match for Cervus canadensis resolves to
Cervus elaphus canadensis, accepted rank SUBSPECIES,
with the issue NAME_PARENT_MISMATCH.

The original 3967 matching occurrence records are retained
for auditability but excluded from usable species evidence.

Strict matching of Cervus canadensis nelsoni and
Cervus elaphus nelsoni returned no match.

NPS elk population surveys remain independent of this
unresolved GBIF mapping.

Seven of the eight retrieved mappings satisfy the current
species-level acceptance criteria.

These criteria are computational screening rules and do not
constitute independent expert taxonomic validation.

The application pipeline displays imported dataset coverage
and parameter provenance. Historical datasets are not yet
used as simulation forcing or calibrated demographic inputs.

## Refresh procedure

The consolidated fetch-gbif.py script retrieves taxonomy,
accepted synonym records and occurrence metadata.

By default it writes into data/raw/gbif/refresh.

New snapshots require scientific review, updated retrieval
metadata and checksum verification before replacing the
existing versioned dataset.
