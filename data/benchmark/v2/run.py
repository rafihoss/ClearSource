"""Score the frozen ClearSource v2 cases against a running guest app."""

import argparse
from collections import Counter
from hashlib import sha256
from html.parser import HTMLParser
import json
from os.path import relpath
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import urlopen


FOLDER = Path(__file__).resolve().parent
CASES = FOLDER / "cases.json"
CATALOG = FOLDER.parents[1] / "product-observations.csv"
ROOT = FOLDER.parents[2]


def compact(text):
    return " ".join(text.split())


def source_key(href):
    url = urlsplit(href)
    return url._replace(query="").geturl()


class ProductPage(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.in_search = False
        self.tracking = None
        self.capture = []
        self.field = ""
        self.title = ""
        self.details = {}
        self.links = []
        self.text = []
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "section" and attributes.get("aria-labelledby") == "product-search-title":
            self.in_search = True
        if self.in_search and tag in {"h2", "dt", "dd"}:
            self.tracking = tag
            self.capture = []
        if self.in_search and tag == "a":
            self.links.append((self.field if self.tracking == "dd" else "", attributes.get("href", "")))

    def handle_endtag(self, tag):
        if self.in_search and tag == self.tracking:
            value = compact("".join(self.capture))
            if tag == "h2":
                self.title = value
            elif tag == "dt":
                self.field = value
            else:
                self.details[self.field] = value
            self.tracking = None
        if tag == "section":
            self.in_search = False

    def handle_data(self, text):
        if self.in_search:
            self.text.append(text)
            if self.tracking:
                self.capture.append(text)

    @property
    def candidates(self):
        return {
            product
            for _, href in self.links
            if urlsplit(href).path == "/"
            for product in parse_qs(urlsplit(href).query).get("product", [])
        }

    @property
    def sources(self):
        return {source_key(href) for field, href in self.links if field == "Online sources"}

    @property
    def origin(self):
        return self.details.get("Rennet or enzyme origin")


def open_page(base_url, query, product=None):
    params = {"q": query}
    if product is not None:
        params["product"] = product
    with urlopen(base_url.rstrip("/") + "/?" + urlencode(params), timeout=40) as response:
        return ProductPage(response.read().decode("utf-8"))


def resolve(base_url, query, product):
    found = open_page(base_url, query)
    if product["id"] in found.candidates and found.origin is None:
        return open_page(base_url, query, product["id"])
    return found


def score_product(base_url, case):
    result = resolve(base_url, case["query"], case)
    found = result.title == case["title"]
    if not found:
        result = resolve(base_url, case["title"], case)
    if result.title != case["title"]:
        return found, False, ["No correct product detail available"], False

    current_reason = result.details.get("Reason", "").casefold()
    missing_reason = [text for text in case["reason"] if text.casefold() not in current_reason]
    sources_present = all(source_key(source) in result.sources for source in case["sources"])
    return found, result.origin == case["origin"], missing_reason, sources_present


def score_lookup(base_url, case):
    result = open_page(base_url, case["query"], case.get("selected"))
    exact = case.get("exact_result")
    if exact:
        if result.title == exact["title"] and result.origin == exact["origin"] and not result.candidates:
            return "Pass"
        return f"Expected exact result {exact['title']} with origin {exact['origin']}"

    expected = set(case["candidates"])
    text = compact(" ".join(result.text))
    if result.origin:
        return "Displayed an origin before valid variant selection"
    if result.candidates != expected:
        missing = sorted(expected - result.candidates)
        extra = sorted(result.candidates - expected)
        details = []
        if missing:
            details.append(f"Missing {', '.join(missing)}")
        if extra:
            details.append(f"Unexpected {', '.join(extra)}")
        return "; ".join(details)
    if expected and "Choose the exact product" not in text:
        return "Missing variant selection prompt"
    if not expected and ("No products found" not in text or not any(urlsplit(href).path == "/submissions/new" for _, href in result.links)):
        return "Missing no-results or review request option"
    return "Pass"


def build_report(base_url, cases, cases_path):
    products = cases["products"]
    lookups = cases["lookup"]
    scores = [score_product(base_url, case) for case in products]
    search_results = [score_lookup(base_url, case) for case in lookups]
    evidence = Counter(case["evidence"] for case in products)
    unknowns = [score for case, score in zip(products, scores, strict=True) if case["origin"] == "Unknown"]
    regression_note = cases.get("regression_note", "")
    fixtures_arg = Path(relpath(cases_path, ROOT)).as_posix()
    command = f"python data/benchmark/v2/run.py --url {base_url}"
    if cases_path != CASES:
        command += f" --cases {fixtures_arg}"
    if regression_note:
        baseline = Path(relpath(FOLDER / "results.md", cases_path.parent)).as_posix()
        regression_note = f"{regression_note} See the [v2 baseline]({baseline}).\n\n"
    product_lines = []
    for case, (found, origin, missing, linked) in zip(products, scores, strict=True):
        lookup = "Pass" if found else "Miss, used exact-name fallback"
        reason = "Pass" if not missing else "Missing " + ", ".join(missing)
        product_lines.append(f"| {case['title']} | {lookup} | {'Pass' if origin else 'Fail'} | {reason} | {'Pass' if linked else 'Fail'} |")
    lookup_lines = [f"| `{case['query']}`{' (incompatible selection)' if case.get('selected') else ''} | {result} |"
                    for case, result in zip(lookups, search_results, strict=True)]
    evidence_lines = []
    for case in products:
        links = ", ".join(f"[Source {n}]({url})" for n, url in enumerate(case["sources"], 1))
        evidence_lines.append(f"| {case['title']} | {case['evidence']} | {case['finding']} {links} |")

    return f"""# ClearSource guest benchmark v{cases['version']}

## Purpose

We ran this benchmark to see whether a shopper can find the exact U.S. product on their package and understand what the evidence says about its cheese enzymes. We tested whether everyday search terms lead to the right variant and whether the result shows the correct origin, explains why, and links to a public source that supports the finding.

We scored search and product details separately to learn where failures happen. A shopper may miss the correct listing even when its product page has a sound answer. A correct origin can also have an incomplete explanation or a weak citation. We expect the app to show Unknown when the available evidence leaves the exact variant's classification unresolved under the applicable rules.

{regression_note}Tested the running app at `{base_url}` over HTTP as a guest. The [frozen cases]({cases_path.name}) cover {len(products)} products and {len(lookups)} additional search and selection checks. No separate AI or provider API was used.

| Check | Result |
| --- | ---: |
| Shopper query reached the intended product | {sum(score[0] for score in scores)}/{len(products)} |
| Correct enzyme origin on the correct product page | {sum(score[1] for score in scores)}/{len(products)} |
| Explanation included expected evidence details | {sum(not score[2] for score in scores)}/{len(products)} |
| Expected public evidence links were shown | {sum(score[3] for score in scores)}/{len(products)} |
| Expected Unknown findings remained Unknown | {sum(score[1] for score in unknowns)}/{len(unknowns)} |
| Additional search and selection checks | {search_results.count('Pass')}/{len(lookups)} |

Candidate-list checks require the intended choices before variant confirmation. An exact-result check verifies the product and origin shown directly. Product-detail checks inspect the selected page. If a shopper query misses, the runner tries the fixture's exact catalog name to evaluate the displayed details separately. Reason checks use short expected phrases from the reviewed evidence, so a missing detail can fail even when the overall origin is correct. A link check confirms that the app displayed the reference. The independent source review below assesses its support.

## Product results

| Product | Shopper lookup | Origin | Reason | Online links |
| --- | --- | --- | --- | --- |
{chr(10).join(product_lines)}

## Search and selection controls

| Query | Result |
| --- | --- |
{chr(10).join(lookup_lines)}

## Online evidence review

Reviewed the public evidence for the tested items. {evidence['Product-specific']} had product-specific sources supporting the reported origin or the explanation for Unknown. {evidence['Qualified']} relied in part on a broad policy or reproduced reply. {evidence['Identity unresolved']} had unresolved current U.S. product identity. These counts apply to this sample. Unknown means the available evidence leaves the origin open.

| Product | Evidence | What the sources support |
| --- | --- | --- |
{chr(10).join(evidence_lines)}

## Reproduce

With the app running, use `{command}`. The automated checks require the local CSV and frozen fixtures. The evidence notes reflect the source review that prepared the fixtures and are carried through on rerun.

- Case file SHA-256 `{sha256(cases_path.read_bytes()).hexdigest()}`
- Catalog SHA-256 `{sha256(CATALOG.read_bytes()).hexdigest()}`
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://localhost:3000")
    parser.add_argument("--cases", type=Path, default=CASES)
    args = parser.parse_args()
    cases_path = args.cases.resolve()
    cases = json.loads(cases_path.read_text(encoding="utf-8"))
    report = build_report(args.url, cases, cases_path)
    cases_path.with_name("results.md").write_text(report, encoding="utf-8")
    print("\n".join(report.splitlines()[:14]))


if __name__ == "__main__":
    main()
