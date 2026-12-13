import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

RAW = ROOT / "data/raw/yellowstone"
CSV = ROOT / "data/processed/yellowstone/wildlife-observations.csv"
OUTPUT = ROOT / "src/data/ecology/yellowstone.generated.json"

with CSV.open(encoding="utf-8") as file:
    rows = list(csv.DictReader(file))

observations = []
keys = set()

for row in rows:
    year = int(row["year"])
    value = int(row["value"])

    if year <= 0 or value < 0:
        raise ValueError(f"Invalid observation: {row}")

    key = (
        year,
        row["species"],
        row["spatial_scope"],
        row["metric"],
    )

    if key in keys:
        raise ValueError(f"Duplicate observation: {key}")

    keys.add(key)

    source = RAW / row["source_file"]

    if not source.exists():
        raise FileNotFoundError(source)

    lines = source.with_suffix(".txt").read_text(
        encoding="utf-8"
    ).split("\n")

    index = int(row["source_text_line"]) - 1

    if not 0 <= index < len(lines):
        raise ValueError(f"Invalid source line: {key}")

    context = " ".join(
        lines[max(0, index - 2):index + 3]
    ).replace(",", "")

    if not re.search(rf"\b{value}\b", context):
        raise ValueError(f"Source value not found: {key}")

    source_year = re.fullmatch(
        r"nps-(\d{4})\.pdf",
        row["source_file"],
    )

    if source_year is None:
        raise ValueError("Invalid source filename")

    observations.append({
        "species": row["species"],
        "scientificName": row["scientific_name"],
        "location": "Yellowstone, USA",
        "spatialScope": row["spatial_scope"],
        "year": year,
        "metric": row["metric"],
        "value": value,
        "unit": row["unit"],
        "evidenceType": row["evidence_type"],
        "sourceId": f"nps-yellowstone-{source_year.group(1)}",
        "notes": (
            f'{row["notes"]}; '
            f'{row["source_file"]}, '
            f'extracted text line {index + 1}.'
        ),
    })

    print(f"PASS: {year} | {row['species']} | {row['metric']} | {value}")

for year in [2020, 2022, 2024, 2025]:
    counts = {
        item["metric"]: item["value"]
        for item in observations
        if item["year"] == year
        and item["species"] == "Gray Wolf"
    }

    if counts["adult_count"] + counts["pup_count"] != counts["population_count"]:
        raise ValueError(f"Inconsistent age counts: {year}")

observations.sort(
    key=lambda item: (
        item["species"],
        item["year"],
        item["metric"],
    )
)

OUTPUT.write_text(
    json.dumps(observations, indent=2) + "\n",
    encoding="utf-8",
)

print(f"\nGenerated {len(observations)} observations.")
print(OUTPUT.relative_to(ROOT))
