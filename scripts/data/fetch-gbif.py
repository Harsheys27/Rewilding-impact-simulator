import argparse
import json
import time
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen, Request

ROOT = Path(__file__).resolve().parents[2]

SPECIES = {
    "Gray Wolf": "Canis lupus",
    "Elk": "Cervus canadensis",
    "Beaver": "Castor canadensis",
    "Grizzly Bear": "Ursus arctos",
    "Bison": "Bison bison",
    "Lynx": "Lynx canadensis",
    "Snowshoe Hare": "Lepus americanus",
    "Red Fox": "Vulpes vulpes",
}

GEOMETRY = (
    "POLYGON((-111.2 44.1,-109.8 44.1,"
    "-109.8 45.2,-111.2 45.2,-111.2 44.1))"
)

BASE = "https://api.gbif.org/v1/"


def fetch(endpoint, params=None):
    url = BASE + endpoint

    if params:
        url += "?" + urlencode(params)

    request = Request(
        url,
        headers={
            "User-Agent": "RewildingImpactSimulator/0.1"
        },
    )

    with urlopen(request, timeout=60) as response:
        data = json.load(response)

    time.sleep(0.5)
    return data, url


def save(path, data):
    path.write_text(
        json.dumps(data, indent=2) + "\n",
        encoding="utf-8",
    )


def main():
    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT / "data/raw/gbif/refresh",
    )

    args = parser.parse_args()
    raw = args.output

    if raw.exists() and any(raw.iterdir()):
        raise RuntimeError(
            f"Refusing to overwrite existing snapshots: {raw}"
        )

    raw.mkdir(parents=True, exist_ok=True)

    for common_name, scientific_name in SPECIES.items():
        slug = common_name.lower().replace(" ", "-")

        taxonomy, _ = fetch(
            "species/match",
            {
                "name": scientific_name,
                "rank": "SPECIES",
                "strict": "true",
            },
        )

        if taxonomy.get("matchType") != "EXACT":
            raise RuntimeError(
                f"Unresolved match: {scientific_name}"
            )

        if taxonomy.get("rank") != "SPECIES":
            raise RuntimeError(
                f"Unexpected matched rank: {scientific_name}"
            )

        key = (
            taxonomy.get("acceptedUsageKey")
            or taxonomy["usageKey"]
        )

        accepted = taxonomy

        if taxonomy["status"] == "SYNONYM":
            accepted, _ = fetch(f"species/{key}")

            save(
                raw / f"{slug}-accepted.json",
                accepted,
            )

        elif taxonomy["status"] != "ACCEPTED":
            raise RuntimeError(
                f"Unexpected status: {scientific_name}"
            )

        save(
            raw / f"{slug}-taxonomy.json",
            taxonomy,
        )

        params = {
            "taxonKey": key,
            "geometry": GEOMETRY,
            "year": "1995,2025",
            "hasCoordinate": "true",
            "hasGeospatialIssue": "false",
            "occurrenceStatus": "PRESENT",
            "limit": 0,
        }

        occurrence, url = fetch(
            "occurrence/search",
            params,
        )

        count = occurrence.get("count")

        if type(count) is not int or count < 0:
            raise RuntimeError(
                f"Invalid occurrence count: {common_name}"
            )

        save(
            raw / f"{slug}-occurrences.json",
            {
                "taxonKey": key,
                "query": params,
                "url": url,
                "response": occurrence,
            },
        )

        resolved = (
            accepted.get("rank") == "SPECIES"
            and accepted.get("canonicalName") == scientific_name
            and not accepted.get("issues")
        )

        print(
            f"{common_name} | "
            f"Accepted rank: {accepted.get('rank')} | "
            f"Records: {count} | "
            f"Resolved: {resolved}"
        )

    print(f"\nSnapshots saved to {raw}")


if __name__ == "__main__":
    main()
