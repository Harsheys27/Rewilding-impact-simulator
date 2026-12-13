import calendar
import csv
import hashlib
import json
import math
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

RAW = ROOT / "data/raw/climate/yellowstone-nasa-power.json"
OUTPUT = ROOT / "src/data/climate/yellowstone.generated.json"
CSV = ROOT / "data/processed/climate/yellowstone-annual.csv"

EXPECTED_HASH = (
    "d35bd659d687a1b5fa65eeaba8c803e5f"
    "5147b3b847083eb96379abf1f14fab5"
)

START_YEAR = 1995
END_YEAR = 2025

UNITS = {
    "T2M": "C",
    "T2M_MIN": "C",
    "T2M_MAX": "C",
    "PRECTOTCORR": "mm/day",
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique_object(pairs):
    result = {}

    for key, value in pairs:
        require(key not in result, f"Duplicate JSON key: {key}")
        result[key] = value

    return result


def dates_for_year(year):
    start = date(year, 1, 1)
    days = 366 if calendar.isleap(year) else 365

    return [
        (start + timedelta(days=i)).strftime("%Y%m%d")
        for i in range(days)
    ]


def aggregate(data):
    header = data["header"]
    parameters = data["properties"]["parameter"]

    require(header["start"] == "19950101", "Invalid start date")
    require(header["end"] == "20251231", "Invalid end date")
    require(header["time_standard"] == "LST", "Unexpected time standard")

    coordinates = data["geometry"]["coordinates"]

    require(data["geometry"]["type"] == "Point", "Invalid geometry")
    require(coordinates[:2] == [-110.5, 44.6], "Unexpected coordinates")

    fill = header["fill_value"]

    expected = {
        day
        for year in range(START_YEAR, END_YEAR + 1)
        for day in dates_for_year(year)
    }

    for name, unit in UNITS.items():
        require(
            data["parameters"][name]["units"] == unit,
            f"Unexpected units: {name}",
        )

        values = parameters[name]

        require(
            set(values) == expected,
            f"Incomplete or unexpected dates: {name}",
        )

        for day, value in values.items():
            require(
                type(value) in (int, float)
                and math.isfinite(value)
                and value != fill,
                f"Invalid value: {name} {day}",
            )

    annual = []

    for year in range(START_YEAR, END_YEAR + 1):
        days = dates_for_year(year)

        mean = [parameters["T2M"][day] for day in days]
        low = [parameters["T2M_MIN"][day] for day in days]
        high = [parameters["T2M_MAX"][day] for day in days]
        rain = [parameters["PRECTOTCORR"][day] for day in days]

        for i, day in enumerate(days):
            require(
                low[i] <= mean[i] <= high[i],
                f"Inconsistent temperatures: {day}",
            )

            require(
                rain[i] >= 0,
                f"Negative precipitation: {day}",
            )

        record = {
            "year": year,
            "days": len(days),
            "meanTemperatureC": round(math.fsum(mean) / len(days), 4),
            "meanDailyMinimumC": round(math.fsum(low) / len(days), 4),
            "meanDailyMaximumC": round(math.fsum(high) / len(days), 4),
            "minimumTemperatureC": min(low),
            "maximumTemperatureC": max(high),
            "totalPrecipitationMm": round(math.fsum(rain), 4),
            "freezingDays": sum(value < 0 for value in low),
            "wetDays": sum(value >= 1 for value in rain),
        }

        annual.append(record)

    return annual


def main():
    raw = RAW.read_bytes()
    checksum = hashlib.sha256(raw).hexdigest()

    require(checksum == EXPECTED_HASH, "Source checksum mismatch")

    data = json.loads(raw, object_pairs_hook=unique_object)
    annual = aggregate(data)

    dataset = {
        "version": "0.1.0",
        "source": {
            "id": "nasa-power-yellowstone-1995-2025",
            "organization": "NASA POWER",
            "url": (
                "https://power.larc.nasa.gov/api/temporal/daily/point"
                "?parameters=T2M,T2M_MIN,T2M_MAX,PRECTOTCORR"
                "&community=AG&longitude=-110.5&latitude=44.6"
                "&start=19950101&end=20251231&format=JSON"
            ),
            "retrievedAt": "2026-12-13",
            "apiVersion": data["header"]["api"]["version"],
            "sources": data["header"]["sources"],
            "sha256": checksum,
            "latitude": 44.6,
            "longitude": -110.5,
            "elevationM": data["geometry"]["coordinates"][2],
            "timeStandard": data["header"]["time_standard"],
            "inputEvidenceType": "estimated",
            "outputEvidenceType": "derived",
            "spatialScope": "Single NASA POWER grid reference location",
        },
        "annual": annual,
    }

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    CSV.parent.mkdir(parents=True, exist_ok=True)

    OUTPUT.write_text(
        json.dumps(dataset, indent=2, allow_nan=False) + "\n",
        encoding="utf-8",
    )

    with CSV.open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=list(annual[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(annual)

    for record in annual:
        print(
            f'{record["year"]}: '
            f'{record["meanTemperatureC"]:.2f} C | '
            f'{record["totalPrecipitationMm"]:.2f} mm | '
            f'{record["days"]} days'
        )

    print(f"\nGenerated {len(annual)} annual records.")
    print(f"Daily coverage: {sum(row['days'] for row in annual)}")
    print(f"JSON: {OUTPUT.relative_to(ROOT)}")
    print(f"CSV: {CSV.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
