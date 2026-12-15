# Yellowstone Wildlife Observations

Dataset version: v0.2.0
Publisher: U.S. National Park Service
Retrieval date: 2026-12-13

## Coverage

- Gray wolf: eight reported population observations.
- Gray wolf: eight age-specific observations.
- Elk: two Northern Yellowstone herd survey observations.
- Five original annual reports.
- Eighteen observations in total.

## Wolf population observations

| Year | Adults | Pups | Total |
|------|--------|------|-------|
| 2003 | NA | NA | 174 |
| 2005 | NA | NA | 118 |
| 2007 | NA | NA | 171 |
| 2008 | NA | NA | 124 |
| 2020 | 69 | 54 | 123 |
| 2022 | 68 | 40 | 108 |
| 2024 | 71 | 37 | 108 |
| 2025 | 67 | 17 | 84 |

## Elk survey observations

| Year | Reported survey count |
|------|-----------------------|
| 2024 | 5597 |
| 2025 | 7226 |

Elk observations refer to the Northern Yellowstone herd,
including animals outside the national park.

The reported 2025 percentage increase differs from the
percentage calculated using the two imported counts.
The original counts are retained without reconciliation.

## Reproducibility

The manually transcribed CSV is the canonical dataset.

1. Retrieve original reports using recorded source URLs.
2. Verify SHA-256 fingerprints.
3. Extract text using scripts/data/extract-pdf.swift.
4. Run python3 scripts/data/build-yellowstone.py.
5. Run automated dataset regression tests.

The generator checks numerical presence near recorded
source lines. It does not independently interpret tables.

Original PDFs and extracted text remain local because
redistribution permissions have not been verified.

## Limitations

Reported wolf counts may represent minimum abundance.
Survey detection uncertainty is not quantified here.
Missing years and age-specific counts are not fabricated.
Wolf and elk geographical scopes are not equivalent.
The observations are not sufficient to establish
predictive model accuracy.

Beaver abundance and demographic calibration remain pending.
