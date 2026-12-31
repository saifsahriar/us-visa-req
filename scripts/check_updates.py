"""Prints a Markdown report if refusal data changed or new relevant Federal Register documents appeared; prints nothing otherwise."""
import json, subprocess, sys, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
policy = json.loads((ROOT / "src/data/policy.json").read_text())
report = []

subprocess.run([sys.executable, str(ROOT / "scripts/build_data.py")], check=True, stdout=sys.stderr)
diff = subprocess.run(["git", "diff", "--stat", "--", "src/data"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
if diff:
    report.append("### Refusal-rate data changed\nRun `python scripts/build_data.py`, review the diff and commit it. If a new fiscal year appeared, update `RATES_SOURCE` in `src/lib/visa.ts`.\n```\n" + diff + "\n```")

for term in ('"visa bond"', '"entry of foreign nationals"', '"visa integrity fee"', '"nonimmigrant visa" fee', '"visa waiver program" designation'):
    q = urllib.parse.urlencode({"conditions[term]": term, "conditions[publication_date][gte]": policy["reviewed"], "order": "newest", "per_page": 10,
        "fields[]": ["title", "publication_date", "html_url", "type"]}, doseq=True)
    q += "".join("&conditions%5Btype%5D%5B%5D=" + t for t in ("RULE", "PRORULE", "PRESDOCU"))
    docs = json.load(urllib.request.urlopen("https://www.federalregister.gov/api/v1/documents.json?" + q, timeout=60)).get("results", [])
    if docs:
        report.append(f"### Federal Register: {term}\n" + "\n".join(f"- {d['publication_date']} [{d['title']}]({d['html_url']})" for d in docs))

if report:
    print("\n\n".join(report) + "\n\nAfter reading these, update `src/data/policy.json` (lists and `reviewed` date), then run `python scripts/build_data.py --offline`.")
