import json
import hashlib
from pathlib import Path
from urllib.parse import urlencode

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data/raw/gbif"
OUTPUT = ROOT / "src/data/species/gbif.generated.json"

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

def read(path):
    return json.loads(path.read_text())

def fingerprint(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

records = []

for name, scientific_name in SPECIES.items():
    slug = name.lower().replace(" ", "-")

    taxonomy_path = RAW / f"{slug}-taxonomy.json"
    occurrence_path = RAW / f"{slug}-occurrences.json"

    taxonomy = read(taxonomy_path)
    occurrence = read(occurrence_path)

    assert taxonomy["matchType"] == "EXACT"
    assert taxonomy["rank"] == "SPECIES"
    assert taxonomy["canonicalName"] == scientific_name

    key = taxonomy.get("acceptedUsageKey") or taxonomy["usageKey"]

    assert occurrence["taxonKey"] == key
    assert int(occurrence["query"]["taxonKey"]) == key

    count = occurrence["response"]["count"]

    assert type(count) is int and count >= 0

    accepted = taxonomy
    accepted_path = taxonomy_path

    if taxonomy["status"] == "SYNONYM":
        accepted_path = RAW / f"{slug}-accepted.json"
        accepted = read(accepted_path)
        assert accepted["key"] == key
        assert accepted["taxonomicStatus"] == "ACCEPTED"
    else:
        assert taxonomy["status"] == "ACCEPTED"

    accepted_rank = accepted["rank"]
    issues = accepted.get("issues", [])
    mapping_resolved = (
        accepted_rank == "SPECIES"
        and not issues
        and accepted["canonicalName"] == scientific_name
    )

    record = {
        "acceptedRank": accepted_rank,
        "taxonomyIssues": issues,
        "mappingResolved": mapping_resolved,
        "occurrenceEvidenceUsable": mapping_resolved,
        "commonName": name,
        "queriedScientificName": scientific_name,
        "matchedScientificName": taxonomy["scientificName"],
        "acceptedScientificName": accepted["scientificName"],
        "acceptedCanonicalName": accepted["canonicalName"],
        "matchedTaxonKey": taxonomy["usageKey"],
        "acceptedTaxonKey": key,
        "taxonomicStatus": taxonomy["status"],
        "matchConfidence": taxonomy["confidence"],
        "rank": taxonomy["rank"],
        "kingdom": taxonomy["kingdom"],
        "phylum": taxonomy["phylum"],
        "class": taxonomy["class"],
        "order": taxonomy["order"],
        "family": taxonomy["family"],
        "genus": taxonomy["genus"],
        "occurrenceRecordCount": count,
        "occurrenceQuery": occurrence["query"],
        "occurrenceSourceUrl": occurrence["url"],
        "taxonomySourceUrl": (
            "https://api.gbif.org/v1/species/match?"
            + urlencode({
                "name": scientific_name,
                "rank": "SPECIES",
                "strict": "true",
            })
        ),
        "acceptedTaxonUrl": f"https://api.gbif.org/v1/species/{key}",
        "taxonomySha256": fingerprint(taxonomy_path),
        "acceptedSourceSha256": fingerprint(accepted_path),
        "occurrenceSha256": fingerprint(occurrence_path),
        "retrievedAt": "2026-12-13",
    }

    records.append(record)

    print(
        f"PASS: {name} | "
        f"{record['acceptedCanonicalName']} | "
        f"{count} records"
    )

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

OUTPUT.write_text(
    json.dumps(records, indent=2) + "\n",
    encoding="utf-8",
)

print(f"\nGenerated {len(records)} species records.")
print(f"Raw occurrence record sum: {sum(r['occurrenceRecordCount'] for r in records)}")
print(f"Usable occurrence record sum: {sum(r['occurrenceRecordCount'] for r in records if r['occurrenceEvidenceUsable'])}")
print(f"Resolved mappings: {sum(r['mappingResolved'] for r in records)}/{len(records)}")
