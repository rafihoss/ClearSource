"""Regenerate the ClearSource EDA from the consolidated product CSV."""

from collections import Counter
import csv
import json
from pathlib import Path
import re
import subprocess


ROOT = Path(__file__).resolve().parents[2]
PRODUCTS = ROOT / "data" / "product-observations.csv"
REPORT = Path(__file__).with_name("EDA.md")
STATUSES = ("Non-animal", "Animal-derived", "Unknown")
STYLES = (
    ("American or American-style", r"\bamerican\b"),
    ("Parmesan or Parmigiano Reggiano", r"\b(?:parmesan|parmigiano)\b"),
    ("Pepper Jack", r"\bpepper\s*jack\b"),
    ("Feta", r"\bfeta\b"),
    ("Mozzarella", r"\bmozzarella\b"),
    ("Gouda", r"\bgouda\b"),
    ("Cheddar", r"\bcheddar\b"),
)
QUERIES = (
    "American cheese",
    "Sargento American cheese",
    "Feta cheese",
    "Athenos traditional crumbled feta cheese",
    "Polly-O mozzarella",
    "PollyO mozzarella",
    "Happy Farms pepper jack",
    "Happy Farms pepperjack",
    "365 parmesan",
    "365 grated parmesan cheese 5 oz",
    "365 grated parmesan cheese 8 oz",
    "365 shredded parmesan cheese",
    "BelGioioso parmesan",
    "BelGioioso regular parmesan",
)


def load_products():
    with PRODUCTS.open(encoding="utf-8-sig", newline="") as file:
        rows = list(csv.DictReader(file))
    ids = {row["record_id"] for row in rows}
    if not rows or "" in ids or len(ids) != len(rows):
        raise ValueError("Expected one nonempty record ID per product row.")
    for row in rows:
        if row["status"] not in STATUSES or not row["source"].strip():
            raise ValueError(f"Check enzyme-origin status and source for {row['record_id']}.")
    return rows


def name_checks(rows):
    # Reuse the app's current matcher without starting the web server or database.
    program = """
const { readFileSync } = require('node:fs');
const { matchesProductSearch, normalizeProductName, productDisplayName } = require('./src/lib/product-name.ts');
const { rows, queries } = JSON.parse(readFileSync(0, 'utf8'));
for (const row of rows) row.name = productDisplayName(row.product_name, row.brand);
const duplicates = new Map();
for (const row of rows) {
  const name = normalizeProductName(row.name);
  duplicates.set(name, [...(duplicates.get(name) ?? []), row.record_id]);
}
const cheese = rows.filter(row => row.category === 'Cheese');
const results = queries.map(query => cheese.filter(row => matchesProductSearch(row.name, query, row.category)));
console.log(JSON.stringify({ duplicates: [...duplicates.values()].filter(ids => ids.length > 1), results }));
"""
    result = subprocess.run(
        ["node", "-r", "tsx/cjs", "-e", program],
        input=json.dumps({"rows": rows, "queries": QUERIES}),
        cwd=ROOT,
        encoding="utf-8",
        capture_output=True,
        timeout=60,
    )
    if result.returncode:
        raise RuntimeError(f"Could not run the app's name matcher. Check Node and installed dependencies.\n{result.stderr}")
    return json.loads(result.stdout)


def style(row):
    return next(
        (name for name, pattern in STYLES if re.search(pattern, row["product_name"], re.I)),
        "Other",
    )


def status_table(groups):
    table = ["| Group | Listings | Non-animal | Animal-derived | Unknown |",
             "| --- | ---: | ---: | ---: | ---: |"]
    for name, rows in groups.items():
        counts = Counter(row["status"] for row in rows)
        table.append(f"| {name} | {len(rows)} | " + " | ".join(str(counts[key]) for key in STATUSES) + " |")
    return "\n".join(table)


def grouped(rows, label):
    groups = {}
    for row in rows:
        groups.setdefault(label(row), []).append(row)
    return dict(sorted(groups.items(), key=lambda item: (-len(item[1]), item[0])))


def evidence_metrics(rows):
    return [
        f"{sum('Workbook Products row ' in row['source'] for row in rows)} / {len(rows)}",
        f"{sum('Follow-up workbook row ' in row['source'] for row in rows)} / {len(rows)}",
        f"{sum('Combined PDF ' in row['source'] for row in rows)} / {len(rows)}",
        f"{sum(row['source'].count('https://') > 1 for row in rows)} / {len(rows)}",
        f"{sum(row['status'] == 'Unknown' for row in rows)} / {len(rows)}",
    ]


def build_report(rows, checks):
    cheese = [row for row in rows if row["category"] == "Cheese"]
    other = [row for row in rows if row["category"] != "Cheese"]
    categories = grouped(rows, lambda row: row["category"])
    styles = grouped(cheese, style)
    concentrated = len(styles.get("American or American-style", [])) + len(styles.get("Parmesan or Parmigiano Reggiano", []))
    evidence_labels = (
        "Listings citing the starting workbook",
        "Listings citing the follow-up workbook",
        "Listings citing the legacy PDF",
        "Listings with multiple supplied HTTPS links",
        "Listings with unknown enzyme origin",
    )
    evidence_lines = ["| Measure | All products | Cheese |", "| --- | ---: | ---: |"]
    for label, product_result, cheese_result in zip(evidence_labels, evidence_metrics(rows), evidence_metrics(cheese), strict=True):
        evidence_lines.append(f"| {label} | {product_result} | {cheese_result} |")

    query_lines = ["| Query | Candidates | Stored origin findings |", "| --- | ---: | --- |"]
    for query, matches in zip(QUERIES, checks["results"], strict=True):
        counts = Counter(row["status"] for row in matches)
        breakdown = ", ".join(f"{counts[status]} {status}" for status in STATUSES if counts[status])
        query_lines.append(f"| `{query}` | {len(matches)} | {breakdown or 'None'} |")

    return f"""# ClearSource exploratory data analysis

Generated by [analyze.py](analyze.py) from the [consolidated product CSV](../product-observations.csv). The inventory incorporates the starting workbook, follow-up research, and legacy source material. The report counts each catalog ID once and excludes general brand guidance. Package sizes share a record. Product forms have separate records.

## Coverage

{status_table({'All products': rows, 'Cheese': cheese, 'Foods containing cheese': other})}

The dataset has {len(categories)} categories. Standalone cheese is {len(cheese) / len(rows):.1%} of the listings. American and Parmesan account for {concentrated} of {len(cheese)} cheeses, using style terms in product names. The statuses are working findings for rennet or enzyme origin. Dietary suitability and formal certification require their own evidence.

### Cheese styles

{status_table(styles)}

### Product categories

{status_table(categories)}

## Evidence review

{chr(10).join(evidence_lines)}

Source counts can overlap. The linked content was not independently reviewed for this analysis. The Athenos retail crumbles still have unknown enzyme origin. The microbial finding in the follow-up workbook applies to a different foodservice block.

## Product-name search

These offline tests run the app's matcher across the standalone cheese rows in the CSV. The shopper search includes the entire local product CSV. The full CSV contains {len(checks['duplicates'])} groups with duplicate normalized brand and product names.

{chr(10).join(query_lines)}

The 365 grated Parmesan searches for 5 oz and 8 oz should resolve to the same catalog record. Shredded remains a separate result. Broad Sargento queries should ask the shopper to choose. The workbook adds regular BelGioioso Parmesan alongside Vegetarian Parmesan. The Polly-O and Happy Farms cases test normalization of punctuation and spacing.

## Benchmark follow-up

Keep the completed 12-cheese benchmark as a historical baseline. For a revised origin benchmark, include cheese-seasoned snacks, frozen pizza or pasta with multiple cheese ingredients, regular versus Vegetarian Parmesan, and entries with unknown enzyme origin. Use only shopper-visible identifiers for a blind research run. Treat the workbook and its links as private scoring material.
"""


def main():
    rows = load_products()
    REPORT.write_text(build_report(rows, name_checks(rows)), encoding="utf-8")
    print(f"Wrote {REPORT.relative_to(ROOT)} from {len(rows)} product listings.")


if __name__ == "__main__":
    main()
